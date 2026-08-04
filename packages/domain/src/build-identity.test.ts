import assert from "node:assert/strict";
import { test } from "node:test";

import {
  assessStudioBuildReleaseEvidence,
  parseStudioBuildDescriptorV1,
  studioBuildContractRevision,
  type EmittedArtifactFingerprint,
  type NodeBuildFingerprint,
  type PackageLockFingerprint,
  type SourceInventoryFingerprint,
  type StudioBuildDescriptorV1,
  type StudioBuildFingerprint,
  type UpstreamCompatibilityFingerprint,
} from "./build-identity.ts";

const digestA = `sha256:${"a".repeat(64)}`;
const digestB = `sha256:${"b".repeat(64)}`;
const digestC = `sha256:${"c".repeat(64)}`;

function knownReleaseInput(): Record<string, unknown> {
  return {
    artifact: "studio",
    channel: "release",
    compatibility: {
      audit: "audited",
      manifestFingerprint: digestC,
      state: "known",
    },
    contractRevision: studioBuildContractRevision,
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

function cloneInput(): Record<string, unknown> {
  return structuredClone(knownReleaseInput());
}

function requireDescriptor(input: unknown): StudioBuildDescriptorV1 {
  const parsed = parseStudioBuildDescriptorV1(input);
  assert.equal(parsed.ok, true);
  return parsed.value;
}

void test("parses the exact v1 descriptor and both source evidence states", () => {
  const known = requireDescriptor(knownReleaseInput());
  assert.deepEqual(known, knownReleaseInput());

  for (const cleanliness of ["clean", "dirty"] as const) {
    const input = cloneInput();
    input["source"] = {
      cleanliness,
      inventoryFingerprint: digestA,
      revision: "2".repeat(64),
      state: "known",
    };
    assert.equal(parseStudioBuildDescriptorV1(input).ok, true);
  }

  for (const reason of [
    "git-unavailable",
    "revision-unavailable",
    "source-inventory-unavailable",
  ] as const) {
    const input = cloneInput();
    input["source"] = { reason, state: "unavailable" };
    assert.deepEqual(requireDescriptor(input).source, {
      reason,
      state: "unavailable",
    });
  }
});

void test("parses both compatibility states and every artifact/channel", () => {
  for (const reason of [
    "manifest-unavailable",
    "manifest-unaudited",
  ] as const) {
    const input = cloneInput();
    input["compatibility"] = { reason, state: "unavailable" };
    assert.deepEqual(requireDescriptor(input).compatibility, {
      reason,
      state: "unavailable",
    });
  }

  for (const artifact of ["studio", "component-workbench"] as const) {
    for (const channel of [
      "development",
      "test",
      "preview",
      "release",
    ] as const) {
      const input = cloneInput();
      input["artifact"] = artifact;
      input["channel"] = channel;
      const descriptor = requireDescriptor(input);
      assert.equal(descriptor.artifact, artifact);
      assert.equal(descriptor.channel, channel);
    }
  }
});

void test("accepts full canonical SemVer 2.0 and rejects malformed versions", () => {
  const accepted = [
    "0.0.0",
    "1.2.3-alpha",
    "1.2.3-alpha.1",
    "1.2.3-0A.0-1+build.01",
    "999999999999999999.2.3+build-7",
  ];
  for (const version of accepted) {
    const input = cloneInput();
    input["productVersion"] = version;
    assert.equal(parseStudioBuildDescriptorV1(input).ok, true, version);
  }

  const rejected = [
    "v1.2.3",
    "01.2.3",
    "1.02.3",
    "1.2.03",
    "1.2",
    "1.2.3-01",
    "1.2.3-",
    "1.2.3+",
    "1.2.3 alpha",
    "1.2.3\n",
    "1.2.3+build..1",
    "1.2.3+build_1",
    "1".repeat(129),
  ];
  for (const version of rejected) {
    const input = cloneInput();
    input["productVersion"] = version;
    const parsed = parseStudioBuildDescriptorV1(input);
    assert.deepEqual(parsed, {
      error: { code: "invalid-format", field: "descriptor.productVersion" },
      ok: false,
    });
  }

  for (const field of ["node", "npm", "typescript", "vite"]) {
    const input = cloneInput();
    const toolchain = input["toolchain"] as Record<string, unknown>;
    toolchain[field] = "v1.2.3";
    assert.equal(parseStudioBuildDescriptorV1(input).ok, false, field);
  }
});

void test("requires exact revision and role-specific fingerprint shapes", () => {
  for (const revision of ["a".repeat(40), "b".repeat(64)]) {
    const input = cloneInput();
    const source = input["source"] as Record<string, unknown>;
    source["revision"] = revision;
    assert.equal(parseStudioBuildDescriptorV1(input).ok, true);
  }
  for (const revision of [
    "a".repeat(39),
    "a".repeat(41),
    "A".repeat(40),
    "g".repeat(40),
    `sha256:${"a".repeat(64)}`,
  ]) {
    const input = cloneInput();
    const source = input["source"] as Record<string, unknown>;
    source["revision"] = revision;
    assert.equal(parseStudioBuildDescriptorV1(input).ok, false, revision);
  }

  const fingerprintPaths = [
    ["packageLockFingerprint"],
    ["source", "inventoryFingerprint"],
    ["compatibility", "manifestFingerprint"],
  ] as const;
  for (const path of fingerprintPaths) {
    for (const malformed of [
      "a".repeat(64),
      `sha256:${"A".repeat(64)}`,
      `sha256:${"a".repeat(63)}`,
      `sha512:${"a".repeat(64)}`,
    ]) {
      const input = cloneInput();
      const parent =
        path.length === 1 ? input : (input[path[0]] as Record<string, unknown>);
      parent[path.at(-1) as string] = malformed;
      assert.equal(parseStudioBuildDescriptorV1(input).ok, false);
    }
  }
});

void test("rejects missing, extra, invalid-literal, and wrong-type fields", () => {
  const missingRoot = cloneInput();
  delete missingRoot["product"];
  assert.deepEqual(parseStudioBuildDescriptorV1(missingRoot), {
    error: { code: "missing-key", field: "descriptor.product" },
    ok: false,
  });

  const missingNested = cloneInput();
  delete (missingNested["toolchain"] as Record<string, unknown>)["vite"];
  assert.deepEqual(parseStudioBuildDescriptorV1(missingNested), {
    error: {
      code: "missing-key",
      field: "descriptor.toolchain.vite",
    },
    ok: false,
  });

  for (const [field, value] of [
    ["contractRevision", "defrastudio-studio-build-v2"],
    ["product", "other-product"],
    ["artifact", "bundle"],
    ["channel", "stable"],
  ] as const) {
    const input = cloneInput();
    input[field] = value;
    assert.equal(parseStudioBuildDescriptorV1(input).ok, false);
  }

  for (const input of [null, [], new Date(), "descriptor", 7]) {
    assert.equal(parseStudioBuildDescriptorV1(input).ok, false);
  }

  const extra = cloneInput();
  extra["Bearer raw-secret-value"] = "another-raw-secret";
  const extraResult = parseStudioBuildDescriptorV1(extra);
  assert.deepEqual(extraResult, {
    error: { code: "unexpected-key", field: "descriptor" },
    ok: false,
  });
  assert.equal(JSON.stringify(extraResult).includes("secret"), false);

  const nestedExtra = cloneInput();
  (nestedExtra["toolchain"] as Record<string, unknown>)["branch"] =
    "private-branch";
  assert.deepEqual(parseStudioBuildDescriptorV1(nestedExtra), {
    error: { code: "unexpected-key", field: "descriptor.toolchain" },
    ok: false,
  });
});

void test("never invokes accessors and maps hostile reflection to fixed errors", () => {
  let getterInvoked = false;
  const accessorInput = cloneInput();
  Object.defineProperty(accessorInput, "product", {
    enumerable: true,
    get() {
      getterInvoked = true;
      return "defrastudio";
    },
  });
  const accessorResult = parseStudioBuildDescriptorV1(accessorInput);
  assert.equal(accessorResult.ok, false);
  assert.equal(getterInvoked, false);
  assert.equal(JSON.stringify(accessorResult).includes("defrastudio"), false);

  const hostile = new Proxy(Object.create(null) as object, {
    ownKeys() {
      throw new Error("Bearer reflection-secret");
    },
  });
  const hostileResult = parseStudioBuildDescriptorV1(hostile);
  assert.deepEqual(hostileResult, {
    error: { code: "reflection-failed", field: "descriptor" },
    ok: false,
  });
  assert.equal(JSON.stringify(hostileResult).includes("secret"), false);

  const nestedHostile = cloneInput();
  nestedHostile["source"] = new Proxy(Object.create(null) as object, {
    getOwnPropertyDescriptor() {
      throw new Error("private-path-or-token");
    },
    ownKeys() {
      return ["state"];
    },
  });
  assert.deepEqual(parseStudioBuildDescriptorV1(nestedHostile), {
    error: { code: "reflection-failed", field: "descriptor.source" },
    ok: false,
  });
});

void test("rejects symbol and non-enumerable properties at every record seam", () => {
  const symbolInput = cloneInput();
  Object.defineProperty(symbolInput, Symbol("secret"), {
    enumerable: true,
    value: "raw-secret",
  });
  assert.deepEqual(parseStudioBuildDescriptorV1(symbolInput), {
    error: { code: "unexpected-key", field: "descriptor" },
    ok: false,
  });

  const hiddenInput = cloneInput();
  Object.defineProperty(hiddenInput["toolchain"] as object, "hidden", {
    enumerable: false,
    value: "raw-secret",
  });
  assert.deepEqual(parseStudioBuildDescriptorV1(hiddenInput), {
    error: { code: "unexpected-key", field: "descriptor.toolchain" },
    ok: false,
  });
});

void test("returns a detached recursively frozen canonical descriptor", () => {
  const input = knownReleaseInput();
  const descriptor = requireDescriptor(input);

  assert.equal(Object.isFrozen(descriptor), true);
  assert.equal(Object.isFrozen(descriptor.source), true);
  assert.equal(Object.isFrozen(descriptor.compatibility), true);
  assert.equal(Object.isFrozen(descriptor.toolchain), true);

  (input["source"] as Record<string, unknown>)["revision"] = "f".repeat(40);
  (input["toolchain"] as Record<string, unknown>)["vite"] = "8.0.3";
  assert.equal(
    descriptor.source.state === "known" && descriptor.source.revision,
    "1".repeat(40),
  );
  assert.equal(descriptor.toolchain.vite, "8.0.16");

  assert.throws(() => {
    (descriptor.toolchain as { vite: string }).vite = "8.0.3";
  }, TypeError);
});

void test("reports exact necessary release-evidence gaps", () => {
  const parsedComplete = requireDescriptor(knownReleaseInput());
  const complete = assessStudioBuildReleaseEvidence(parsedComplete);
  assert.deepEqual(complete, {
    releaseEvidenceComplete: true,
    releaseEvidenceGaps: [],
  });
  assert.equal(Object.isFrozen(complete), true);
  assert.equal(Object.isFrozen(complete.releaseEvidenceGaps), true);

  let forgedGetterCalls = 0;
  const forged = Object.defineProperty(
    {
      ...knownReleaseInput(),
      product: "attacker-product",
    },
    "source",
    {
      enumerable: true,
      get() {
        forgedGetterCalls += 1;
        return { cleanliness: "clean", state: "known" };
      },
    },
  ) as unknown as StudioBuildDescriptorV1;
  for (const descriptor of [
    forged,
    { ...parsedComplete } as StudioBuildDescriptorV1,
  ]) {
    assert.throws(() => assessStudioBuildReleaseEvidence(descriptor), {
      message: "The Studio build descriptor is not parser-issued.",
      name: "TypeError",
    });
  }
  assert.equal(forgedGetterCalls, 0);

  const input = cloneInput();
  input["artifact"] = "component-workbench";
  input["channel"] = "preview";
  input["source"] = {
    cleanliness: "dirty",
    inventoryFingerprint: digestA,
    revision: "1".repeat(40),
    state: "known",
  };
  input["compatibility"] = {
    reason: "manifest-unaudited",
    state: "unavailable",
  };
  input["toolchain"] = {
    node: "24.13.0",
    npm: "11.16.0",
    typescript: "6.0.2",
    vite: "8.0.3",
  };
  assert.deepEqual(assessStudioBuildReleaseEvidence(requireDescriptor(input)), {
    releaseEvidenceGaps: [
      "artifact-not-studio",
      "channel-not-release",
      "source-dirty",
      "compatibility-unavailable",
      "node-version-mismatch",
      "npm-version-mismatch",
      "typescript-version-mismatch",
      "vite-version-mismatch",
    ],
    releaseEvidenceComplete: false,
  });

  const unavailable = cloneInput();
  unavailable["source"] = {
    reason: "git-unavailable",
    state: "unavailable",
  };
  assert.deepEqual(
    assessStudioBuildReleaseEvidence(requireDescriptor(unavailable)),
    {
      releaseEvidenceComplete: false,
      releaseEvidenceGaps: ["source-unavailable"],
    },
  );
});

void test("keeps Studio, artifact, node, and upstream fingerprints distinct", () => {
  const studio = digestA as StudioBuildFingerprint;
  const artifact = digestA as EmittedArtifactFingerprint;
  const node = digestA as NodeBuildFingerprint;
  const upstream = digestA as UpstreamCompatibilityFingerprint;
  const lockfile = digestA as PackageLockFingerprint;
  const inventory = digestA as SourceInventoryFingerprint;

  // @ts-expect-error Emitted artifact evidence is not Studio build identity.
  const studioFromArtifact: StudioBuildFingerprint = artifact;
  // @ts-expect-error Node evidence is not Studio build identity.
  const studioFromNode: StudioBuildFingerprint = node;
  // @ts-expect-error Upstream combination evidence is not Studio identity.
  const studioFromUpstream: StudioBuildFingerprint = upstream;
  // @ts-expect-error Lockfile and source-inventory roles cannot be exchanged.
  const inventoryFromLockfile: SourceInventoryFingerprint = lockfile;

  assert.equal(studioFromArtifact, artifact);
  assert.equal(studioFromNode, node);
  assert.equal(studioFromUpstream, upstream);
  assert.equal(inventoryFromLockfile, lockfile);
  assert.equal(typeof studio, "string");
  assert.equal(typeof inventory, "string");
});
