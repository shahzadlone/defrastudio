import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import type { StudioBuildFingerprint } from "@defrastudio/domain";

import {
  initializeSha256Service,
  type Sha256Port,
  type Sha256Service,
} from "./parameter-identity.ts";
import {
  resolveStudioBuildIdentity,
  type StudioBuildIdentity,
  type StudioBuildMetadataPort,
} from "./studio-build-identity.ts";

interface StudioBuildGolden {
  readonly contractRevision: string;
  readonly descriptor: Readonly<Record<string, unknown>>;
  readonly fingerprint: string;
  readonly releaseEvidenceComplete: boolean;
  readonly releaseEvidenceGaps: readonly string[];
}

const golden = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r03-studio-build-identity.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as StudioBuildGolden;

const digestA = `sha256:${"a".repeat(64)}`;
const digestB = `sha256:${"b".repeat(64)}`;
const digestC = `sha256:${"c".repeat(64)}`;
const digestD = `sha256:${"d".repeat(64)}`;

function releaseDescriptor(): Record<string, unknown> {
  return {
    artifact: "studio",
    channel: "release",
    compatibility: {
      audit: "audited",
      manifestFingerprint: digestC,
      state: "known",
    },
    contractRevision: "defrastudio-studio-build-v1",
    packageLockFingerprint: digestB,
    product: "defrastudio",
    productVersion: "0.0.0",
    source: {
      cleanliness: "clean",
      inventoryFingerprint: digestA,
      revision: "1".repeat(40),
      state: "known",
    },
    toolchain: {
      node: "24.13.1",
      npm: "11.17.0",
      typescript: "6.0.3",
      vite: "8.0.16",
    },
  };
}

const nodeSha256Port: Sha256Port = Object.freeze({
  digest(input: Uint8Array): Promise<Uint8Array> {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});

async function sha256Service(): Promise<Sha256Service> {
  const initialized = await initializeSha256Service(nodeSha256Port);
  assert.equal(initialized.ok, true);
  return initialized.service;
}

function metadataPort(input: unknown): StudioBuildMetadataPort {
  return {
    loadDescriptor(): Promise<unknown> {
      return Promise.resolve(input);
    },
  };
}

async function resolve(
  input: unknown,
  service?: Sha256Service,
): Promise<StudioBuildIdentity> {
  const result = await resolveStudioBuildIdentity(
    service ?? (await sha256Service()),
    metadataPort(input),
  );
  assert.equal(result.ok, true);
  return result.identity;
}

void test("resolves the exact deterministic Studio build golden", async () => {
  const identity = await resolve(releaseDescriptor());
  assert.deepEqual(
    {
      contractRevision: identity.descriptor.contractRevision,
      descriptor: identity.descriptor,
      fingerprint: identity.fingerprint,
      releaseEvidenceComplete: identity.releaseEvidenceComplete,
      releaseEvidenceGaps: identity.releaseEvidenceGaps,
    },
    golden,
  );
  assert.equal(Object.isFrozen(identity), true);
  assert.equal(Object.isFrozen(identity.descriptor), true);
  assert.equal(Object.isFrozen(identity.releaseEvidenceGaps), true);
});

void test("every accepted source/build field participates in the fingerprint", async () => {
  const selectedService = await sha256Service();
  const inputs: Record<string, unknown>[] = [];
  const add = (mutate: (input: Record<string, unknown>) => void): void => {
    const input = structuredClone(releaseDescriptor());
    mutate(input);
    inputs.push(input);
  };

  add((input) => {
    input["productVersion"] = "0.0.1";
  });
  add((input) => {
    input["artifact"] = "component-workbench";
  });
  add((input) => {
    input["channel"] = "preview";
  });
  add((input) => {
    (input["source"] as Record<string, unknown>)["revision"] = "2".repeat(40);
  });
  add((input) => {
    (input["source"] as Record<string, unknown>)["cleanliness"] = "dirty";
  });
  add((input) => {
    (input["source"] as Record<string, unknown>)["inventoryFingerprint"] =
      digestD;
  });
  for (const reason of [
    "git-unavailable",
    "revision-unavailable",
    "source-inventory-unavailable",
  ] as const) {
    add((input) => {
      input["source"] = { reason, state: "unavailable" };
    });
  }
  add((input) => {
    input["packageLockFingerprint"] = digestD;
  });
  for (const field of ["node", "npm", "typescript", "vite"] as const) {
    add((input) => {
      (input["toolchain"] as Record<string, unknown>)[field] = "1.2.3";
    });
  }
  add((input) => {
    (input["compatibility"] as Record<string, unknown>)["manifestFingerprint"] =
      digestD;
  });
  for (const reason of [
    "manifest-unavailable",
    "manifest-unaudited",
  ] as const) {
    add((input) => {
      input["compatibility"] = { reason, state: "unavailable" };
    });
  }

  const base = await resolve(releaseDescriptor(), selectedService);
  const fingerprints: StudioBuildFingerprint[] = [base.fingerprint];
  for (const input of inputs) {
    fingerprints.push((await resolve(input, selectedService)).fingerprint);
  }
  assert.equal(new Set(fingerprints).size, fingerprints.length);
});

void test("release assessment remains structural and reports explicit gaps", async () => {
  const candidate = releaseDescriptor();
  candidate["artifact"] = "component-workbench";
  (candidate["toolchain"] as Record<string, unknown>)["vite"] = "8.0.3";
  const candidateIdentity = await resolve(candidate);
  assert.deepEqual(candidateIdentity.releaseEvidenceGaps, [
    "artifact-not-studio",
    "vite-version-mismatch",
  ]);
  assert.equal(candidateIdentity.releaseEvidenceComplete, false);

  const unavailable = releaseDescriptor();
  unavailable["source"] = {
    reason: "git-unavailable",
    state: "unavailable",
  };
  const unavailableIdentity = await resolve(unavailable);
  assert.deepEqual(unavailableIdentity.releaseEvidenceGaps, [
    "source-unavailable",
  ]);
  assert.equal(unavailableIdentity.releaseEvidenceComplete, false);
});

void test("provider failures and hostile provider shapes return one fixed result", async () => {
  const selectedService = await sha256Service();
  let getterInvoked = false;
  const accessor = Object.defineProperty({}, "loadDescriptor", {
    enumerable: true,
    get() {
      getterInvoked = true;
      return () => Promise.resolve(releaseDescriptor());
    },
  }) as StudioBuildMetadataPort;
  const throwing: StudioBuildMetadataPort = {
    loadDescriptor(): Promise<unknown> {
      throw new Error("Bearer raw-provider-secret");
    },
  };
  const rejecting: StudioBuildMetadataPort = {
    loadDescriptor(): Promise<unknown> {
      return Promise.reject(new Error("private-build-path"));
    },
  };
  const extra = {
    loadDescriptor: () => Promise.resolve(releaseDescriptor()),
    secret: "Bearer raw-provider-secret",
  } as unknown as StudioBuildMetadataPort;

  for (const port of [accessor, throwing, rejecting, extra]) {
    const result = await resolveStudioBuildIdentity(selectedService, port);
    assert.deepEqual(result, {
      ok: false,
      reason: "build-metadata-provider-unavailable",
    });
    assert.equal(JSON.stringify(result).includes("secret"), false);
  }
  assert.equal(getterInvoked, false);
});

void test("malformed metadata is rejected without echoing caller content", async () => {
  const input = releaseDescriptor();
  input["Bearer raw-build-secret"] = "/private/worktree/path";
  const result = await resolveStudioBuildIdentity(
    await sha256Service(),
    metadataPort(input),
  );
  assert.deepEqual(result, {
    error: { code: "unexpected-key", field: "descriptor" },
    ok: false,
    reason: "invalid-build-descriptor",
  });
  assert.equal(JSON.stringify(result).includes("secret"), false);
  assert.equal(JSON.stringify(result).includes("private"), false);
});

void test("invalid hash services cannot mint Studio build identities", async () => {
  const result = await resolveStudioBuildIdentity(
    Object.freeze({}) as Sha256Service,
    metadataPort(releaseDescriptor()),
  );
  assert.deepEqual(result, {
    ok: false,
    reason: "build-fingerprint-unavailable",
  });
});

void test("resolved descriptors break caller aliases and are recursively frozen", async () => {
  const input = releaseDescriptor();
  const identity = await resolve(input);
  (input["source"] as Record<string, unknown>)["revision"] = "f".repeat(40);
  (input["toolchain"] as Record<string, unknown>)["vite"] = "8.0.3";
  assert.equal(
    identity.descriptor.source.state === "known" &&
      identity.descriptor.source.revision,
    "1".repeat(40),
  );
  assert.equal(identity.descriptor.toolchain.vite, "8.0.16");
  assert.throws(() => {
    (identity.descriptor.toolchain as { vite: string }).vite = "8.0.3";
  }, TypeError);
});
