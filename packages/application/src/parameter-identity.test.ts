import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import * as domainPackage from "@defrastudio/domain";
import {
  createContextSnapshot,
  evidence,
  parseActorFingerprint,
  parseApiContractRevision,
  parseCapabilityContractRevision,
  parseCapabilityProfileFingerprint,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeProfileKey,
  parseOperationId,
  parseProfileLabel,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type ParseResult,
} from "@defrastudio/domain";

import * as applicationPackage from "./index.ts";
import inspectParameterPreparationForDiagnostics, {
  createPreparedParameterAuthority,
  defaultPreparedIdentitiesPerAuthority,
  defaultRetainedParameterBytesPerAuthority,
  hashCanonicalJson,
  initializeSha256Service,
  makePreparedQueryKey,
  maximumCanonicalParameterBytes,
  maximumParameterContainerDepth,
  maximumParameterContainerMembers,
  maximumParameterObjectKeyLength,
  maximumParameterStringLength,
  maximumParameterValueNodes,
  parameterCanonicalizationRevision,
  parameterHashDomain,
  validatePreparedParameterIdentity,
  type CanonicalHashPurpose,
  type ParameterAuthorityLimits,
  type ParameterPreparationFailureReason,
  type ParameterPreparationResult,
  type PreparedParameterAuthority,
  type PreparedParameterIdentity,
  type Sha256Port,
  type Sha256Service,
} from "./parameter-identity.ts";
import { inspectRetainedParameterSnapshotForTesting } from "./parameter-snapshot-store.ts";

interface ParameterGolden {
  readonly domain: string;
  readonly revision: string;
  readonly vectors: readonly Readonly<{
    canonical: string;
    canonicalByteLength: number;
    hash: string;
    name: string;
    valueNodeCount: number;
  }>[];
}

const golden = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r03-parameter-canonicalization.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as ParameterGolden;
const queryKeyGolden: unknown = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r03-prepared-query-key-v2.json",
      import.meta.url,
    ),
    "utf8",
  ),
);
const legacyQueryKeyGolden: unknown = JSON.parse(
  readFileSync(
    new URL("../../../fixtures/golden/r03-query-key-v1.json", import.meta.url),
    "utf8",
  ),
);

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

function fingerprint(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const observedAt = must(parseIsoInstant("2026-08-04T12:34:56.789Z"));
const evidenceSource: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt,
  provenance: "reported",
});

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  const input: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(fingerprint("a"))),
      kind: "identified",
    },
    apiContract: evidence.known(
      must(parseApiContractRevision("api-v1")),
      evidenceSource,
    ),
    capabilityContract: evidence.known(
      must(parseCapabilityContractRevision("cap-v1")),
      evidenceSource,
    ),
    capabilityProfile: evidence.known(
      must(parseCapabilityProfileFingerprint(fingerprint("b"))),
      evidenceSource,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(fingerprint("c"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(fingerprint("d"))),
      },
      evidenceSource,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(fingerprint("e"))),
      evidenceSource,
    ),
    instanceId: must(parseContextInstanceId("context-a")),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(fingerprint("f"))),
        status: "enabled",
      },
      evidenceSource,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(fingerprint("1"))),
      evidenceSource,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Local node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
    ...overrides,
  };
  return createContextSnapshot(input);
}

function goldenContext(): ContextSnapshot {
  return context({
    actor: {
      fingerprint: must(parseActorFingerprint(fingerprint("c"))),
      kind: "identified",
    },
    capabilityProfile: evidence.known(
      must(parseCapabilityProfileFingerprint(fingerprint("e"))),
      evidenceSource,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(fingerprint("d"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(fingerprint("f"))),
      },
      evidenceSource,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(fingerprint("a"))),
      evidenceSource,
    ),
    instanceId: must(parseContextInstanceId("ctx-a")),
    mutationPolicy: "read-only",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(fingerprint("1"))),
        status: "enabled",
      },
      evidenceSource,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(fingerprint("b"))),
      evidenceSource,
    ),
  });
}

const nodeSha256Port: Sha256Port = Object.freeze({
  digest(input: Uint8Array): Promise<Uint8Array> {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});

async function service(
  port: Sha256Port = nodeSha256Port,
): Promise<Sha256Service> {
  const result = await initializeSha256Service(port);
  assert.equal(result.ok, true);
  return result.service;
}

async function authority(
  limits: Readonly<{
    maximumActiveIdentities?: number;
    maximumRetainedCanonicalBytes?: number;
  }> = {},
): Promise<PreparedParameterAuthority> {
  const created = createPreparedParameterAuthority(await service(), limits);
  assert.equal(created.ok, true);
  return created.authority;
}

async function prepare(
  selectedAuthority: PreparedParameterAuthority,
  value: unknown,
  selectedContext = context(),
): Promise<PreparedParameterIdentity> {
  const result = await selectedAuthority.prepare(selectedContext, value);
  assert.equal(result.ok, true);
  return result.identity;
}

function assertRecursivelyFrozen(value: unknown): void {
  if (typeof value !== "object" || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const nested of Object.values(value)) assertRecursivelyFrozen(nested);
}

function assertRejectedDiagnostic(
  selectedAuthority: PreparedParameterAuthority,
  result: ParameterPreparationResult,
  selectedContext: ContextSnapshot,
  reason: ParameterPreparationFailureReason,
): void {
  const inspection = inspectParameterPreparationForDiagnostics(
    selectedAuthority,
    result,
    selectedContext,
  );
  assert.ok(inspection);
  assert.equal(inspection.context, selectedContext);
  assert.deepEqual(inspection.outcome, { kind: "rejected", reason });
  assertRecursivelyFrozen(inspection);
}

void test("diagnostic inspection captures safe outcomes and reads current authority state", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const result = await selectedAuthority.prepare(selectedContext, {
    token: "Bearer raw-parameter-secret",
  });
  assert.equal(result.ok, true);

  const first = inspectParameterPreparationForDiagnostics(
    selectedAuthority,
    result,
    selectedContext,
  );
  assert.ok(first);
  assert.equal(first.context, selectedContext);
  assert.deepEqual(first.authority, {
    activeIdentities: 1,
    disposed: false,
    retainedCanonicalBytes: result.identity.canonicalByteLength,
  });
  assert.deepEqual(first.outcome, {
    kind: "accepted",
    canonicalizationRevision: parameterCanonicalizationRevision,
    canonicalByteLength: result.identity.canonicalByteLength,
    valueNodeCount: result.identity.valueNodeCount,
  });
  assertRecursivelyFrozen(first);
  const safeProjection = JSON.stringify({
    authority: first.authority,
    outcome: first.outcome,
  });
  assert.equal(safeProjection.includes("raw-parameter-secret"), false);
  assert.equal(safeProjection.includes("sha256:"), false);
  assert.equal(safeProjection.includes('"identity"'), false);

  const second = await selectedAuthority.prepare(selectedContext, null);
  assert.equal(second.ok, true);
  const current = inspectParameterPreparationForDiagnostics(
    selectedAuthority,
    result,
    selectedContext,
  );
  assert.ok(current);
  assert.deepEqual(current.authority, {
    activeIdentities: 2,
    disposed: false,
    retainedCanonicalBytes:
      result.identity.canonicalByteLength + second.identity.canonicalByteLength,
  });

  selectedAuthority.dispose();
  const disposed = inspectParameterPreparationForDiagnostics(
    selectedAuthority,
    result,
    selectedContext,
  );
  assert.ok(disposed);
  assert.deepEqual(disposed.authority, {
    activeIdentities: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
  });
});

void test("diagnostic inspection rejects cross-authority, forged, proxied, mismatched, and mutated inputs", async () => {
  const selectedContext = context();
  const otherContext = context();
  const selectedAuthority = await authority();
  const otherAuthority = await authority();
  const result = await selectedAuthority.prepare(selectedContext, null);
  assert.equal(result.ok, true);

  assert.equal(
    inspectParameterPreparationForDiagnostics(
      otherAuthority,
      result,
      selectedContext,
    ),
    null,
  );
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      selectedAuthority,
      Object.freeze({ ...result }),
      selectedContext,
    ),
    null,
  );
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      selectedAuthority,
      result,
      otherContext,
    ),
    null,
  );
  assert.equal(
    inspectParameterPreparationForDiagnostics(selectedAuthority, result, null),
    null,
  );

  let authorityTrapCalls = 0;
  let contextTrapCalls = 0;
  let resultTrapCalls = 0;
  const authorityProxy = new Proxy(selectedAuthority, {
    get() {
      authorityTrapCalls += 1;
      throw new Error("must-not-read-authority");
    },
  });
  const resultProxy = new Proxy(result, {
    get() {
      resultTrapCalls += 1;
      throw new Error("must-not-read-result");
    },
  });
  const contextProxy = new Proxy(selectedContext, {
    get() {
      contextTrapCalls += 1;
      throw new Error("must-not-read-context");
    },
  });
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      authorityProxy,
      result,
      selectedContext,
    ),
    null,
  );
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      selectedAuthority,
      resultProxy,
      selectedContext,
    ),
    null,
  );
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      selectedAuthority,
      result,
      contextProxy,
    ),
    null,
  );
  assert.equal(authorityTrapCalls, 0);
  assert.equal(contextTrapCalls, 0);
  assert.equal(resultTrapCalls, 0);

  assert.throws(() => {
    Object.defineProperty(result, "ok", { value: false });
  }, TypeError);
  assert.ok(
    inspectParameterPreparationForDiagnostics(
      selectedAuthority,
      result,
      selectedContext,
    ),
  );
  assert.equal(
    Object.hasOwn(
      applicationPackage,
      "inspectParameterPreparationForDiagnostics",
    ),
    false,
  );
  assert.equal(Object.hasOwn(applicationPackage, "default"), false);
});

void test("diagnostic provenance distinguishes no capture from later context loss", async () => {
  const invalidAuthority = await authority();
  const invalidContext = Object.freeze({}) as ContextSnapshot;
  const invalidResult = await invalidAuthority.prepare(invalidContext, null);
  assert.deepEqual(invalidResult, { ok: false, reason: "invalid-context" });
  const invalidInspection = inspectParameterPreparationForDiagnostics(
    invalidAuthority,
    invalidResult,
    null,
  );
  assert.ok(invalidInspection);
  assert.equal(invalidInspection.context, null);
  assert.deepEqual(invalidInspection.outcome, {
    kind: "rejected",
    reason: "invalid-context",
  });
  assert.equal(
    inspectParameterPreparationForDiagnostics(
      invalidAuthority,
      invalidResult,
      invalidContext,
    ),
    null,
  );

  const disposedAuthority = await authority();
  disposedAuthority.dispose();
  const disposedResult = await disposedAuthority.prepare(context(), null);
  assert.deepEqual(disposedResult, {
    ok: false,
    reason: "authority-disposed",
  });
  const disposedInspection = inspectParameterPreparationForDiagnostics(
    disposedAuthority,
    disposedResult,
    null,
  );
  assert.ok(disposedInspection);
  assert.equal(disposedInspection.context, null);
  assert.deepEqual(disposedInspection.authority, {
    activeIdentities: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
  });
});

void test("golden canonical parameter vectors are exact and insertion-order independent", async () => {
  assert.equal(golden.revision, parameterCanonicalizationRevision);
  assert.equal(golden.domain, parameterHashDomain);
  const selectedAuthority = await authority();
  const inputs: Readonly<Record<string, unknown>> = {
    array: [0, true, null, "x"],
    null: null,
    "sorted-record": { b: 2, a: 1 },
    unicode: { text: "é漢", emoji: "😀" },
  };
  for (const vector of golden.vectors) {
    assert.equal(
      Buffer.byteLength(vector.canonical, "utf8"),
      vector.canonicalByteLength,
    );
    assert.equal(
      `sha256:${createHash("sha256")
        .update(
          `${parameterHashDomain}\u0000${parameterCanonicalizationRevision}\u0000${vector.canonical}`,
        )
        .digest("hex")}`,
      vector.hash,
    );
    const identity = await prepare(selectedAuthority, inputs[vector.name]);
    assert.deepEqual(
      {
        canonicalByteLength: identity.canonicalByteLength,
        hash: identity.hash,
        revision: identity.revision,
        valueNodeCount: identity.valueNodeCount,
      },
      {
        canonicalByteLength: vector.canonicalByteLength,
        hash: vector.hash,
        revision: golden.revision,
        valueNodeCount: vector.valueNodeCount,
      },
    );
  }
  const first = await prepare(selectedAuthority, { z: 3, a: 1, m: 2 });
  const second = await prepare(selectedAuthority, { m: 2, z: 3, a: 1 });
  assert.equal(first.hash, second.hash);
});

void test("canonical semantics preserve array order and Unicode while normalizing only negative zero", async () => {
  const selectedAuthority = await authority();
  const negativeZero = await prepare(selectedAuthority, [-0, "é", "é"]);
  const zero = await prepare(selectedAuthority, [0, "é", "é"]);
  const reordered = await prepare(selectedAuthority, ["é", 0, "é"]);
  const normalizedUnicode = await prepare(selectedAuthority, [0, "é", "é"]);
  assert.equal(negativeZero.hash, zero.hash);
  assert.notEqual(zero.hash, reordered.hash);
  assert.notEqual(zero.hash, normalizedUnicode.hash);
});

void test("unsupported and ambiguous host values fail with controlled reasons", async () => {
  class CustomArray extends Array<unknown> {}
  class CustomRecord {
    readonly value = 1;
  }
  const changedArrayPrototype = [1, 2];
  Object.setPrototypeOf(changedArrayPrototype, null);
  const cases: readonly Readonly<{ reason: string; value: unknown }>[] = [
    { reason: "unsupported-value", value: undefined },
    { reason: "unsupported-value", value: 1n },
    { reason: "unsupported-value", value: Symbol("secret") },
    { reason: "unsupported-value", value: () => "secret" },
    { reason: "invalid-number", value: Number.NaN },
    { reason: "invalid-number", value: Number.POSITIVE_INFINITY },
    { reason: "malformed-unicode", value: "\ud800" },
    { reason: "non-plain-object", value: new Date(0) },
    { reason: "non-plain-object", value: new Map() },
    { reason: "non-plain-object", value: new Uint8Array() },
    { reason: "non-plain-object", value: new CustomArray(1) },
    { reason: "non-plain-object", value: new CustomRecord() },
    { reason: "non-plain-object", value: changedArrayPrototype },
  ];
  for (const entry of cases) {
    const selectedAuthority = await authority();
    const selectedContext = context();
    const result = await selectedAuthority.prepare(
      selectedContext,
      entry.value,
    );
    assert.deepEqual(result, { ok: false, reason: entry.reason });
    assertRejectedDiagnostic(
      selectedAuthority,
      result,
      selectedContext,
      entry.reason as ParameterPreparationFailureReason,
    );
    assert.equal(JSON.stringify(result).includes("secret"), false);
  }

  const cycle: Record<string, unknown> = {};
  cycle["self"] = cycle;
  const selectedAuthority = await authority();
  const selectedContext = context();
  const cycleResult = await selectedAuthority.prepare(selectedContext, cycle);
  assert.deepEqual(cycleResult, {
    ok: false,
    reason: "cyclic-value",
  });
  assertRejectedDiagnostic(
    selectedAuthority,
    cycleResult,
    selectedContext,
    "cyclic-value",
  );
});

void test("descriptors, sparse arrays, custom properties, and reflection failures are rejected without invocation", async () => {
  let getterCalls = 0;
  let arrayGetTrapCalls = 0;
  const accessor = Object.defineProperty({}, "secret", {
    enumerable: true,
    get() {
      getterCalls += 1;
      return "must-not-run";
    },
  });
  const hidden = Object.defineProperty({}, "secret", {
    enumerable: false,
    value: "must-not-leak",
  });
  const symbolic = { safe: true };
  Object.defineProperty(symbolic, Symbol("secret"), {
    enumerable: true,
    value: "must-not-leak",
  });
  const sparse = new Array(2);
  sparse[1] = true;
  const custom = [true];
  Object.defineProperty(custom, "custom", { enumerable: true, value: 1 });
  const reflectionFailure = new Proxy(
    {},
    {
      ownKeys() {
        throw new Error("Bearer super-secret");
      },
    },
  );
  const reflectedArray = new Proxy([true], {
    get() {
      arrayGetTrapCalls += 1;
      throw new Error("must-not-read-through-proxy");
    },
  });
  const cases: readonly [unknown, string][] = [
    [accessor, "accessor-property"],
    [hidden, "non-enumerable-property"],
    [symbolic, "symbol-property"],
    [sparse, "sparse-array"],
    [custom, "sparse-array"],
    [reflectionFailure, "reflection-failed"],
  ];
  for (const [value, reason] of cases) {
    const selectedAuthority = await authority();
    const selectedContext = context();
    const result = await selectedAuthority.prepare(selectedContext, value);
    assert.deepEqual(result, { ok: false, reason });
    assertRejectedDiagnostic(
      selectedAuthority,
      result,
      selectedContext,
      reason as ParameterPreparationFailureReason,
    );
    assert.equal(JSON.stringify(result).includes("secret"), false);
  }
  assert.equal(
    (await (await authority()).prepare(context(), reflectedArray)).ok,
    true,
  );
  assert.equal(getterCalls, 0);
  assert.equal(arrayGetTrapCalls, 0);
});

void test("reentrant canonicalization cannot outlive context release or authority disposal", async () => {
  let digestCalls = 0;
  const verified = await service({
    digest(input: Uint8Array): Promise<Uint8Array> {
      digestCalls += 1;
      return Promise.resolve(
        new Uint8Array(createHash("sha256").update(input).digest()),
      );
    },
  });
  assert.equal(digestCalls, 5);
  const selectedContext = context();

  const releasedCreation = createPreparedParameterAuthority(verified);
  assert.equal(releasedCreation.ok, true);
  const releasedInput = new Proxy(
    { safe: true },
    {
      ownKeys(target) {
        releasedCreation.authority.releaseContext(selectedContext);
        return Reflect.ownKeys(target);
      },
    },
  );
  const releasedResult = await releasedCreation.authority.prepare(
    selectedContext,
    releasedInput,
  );
  assert.deepEqual(releasedResult, {
    ok: false,
    reason: "invalid-context",
  });
  assertRejectedDiagnostic(
    releasedCreation.authority,
    releasedResult,
    selectedContext,
    "invalid-context",
  );
  assert.equal(digestCalls, 5);
  assert.deepEqual(releasedCreation.authority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });

  const disposedCreation = createPreparedParameterAuthority(verified);
  assert.equal(disposedCreation.ok, true);
  const disposedInput = new Proxy(
    { safe: true },
    {
      ownKeys(target) {
        disposedCreation.authority.dispose();
        return Reflect.ownKeys(target);
      },
    },
  );
  const disposedResult = await disposedCreation.authority.prepare(
    selectedContext,
    disposedInput,
  );
  assert.deepEqual(disposedResult, {
    ok: false,
    reason: "authority-disposed",
  });
  assertRejectedDiagnostic(
    disposedCreation.authority,
    disposedResult,
    selectedContext,
    "authority-disposed",
  );
  assert.equal(digestCalls, 5);
  assert.deepEqual(disposedCreation.authority.snapshot(), {
    activeIdentities: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
  });
});

void test("all canonicalization hard ceilings fail closed", async () => {
  let nested: unknown = null;
  for (let index = 0; index <= maximumParameterContainerDepth; index += 1) {
    nested = [nested];
  }
  const tooManyMembers = Array.from(
    { length: maximumParameterContainerMembers + 1 },
    () => null,
  );
  const excessiveNodes = Array.from({ length: 10 }, () =>
    Array.from({ length: maximumParameterContainerMembers }, () => null),
  );
  const excessiveBytes = Array.from({ length: 16 }, () =>
    "x".repeat(maximumParameterStringLength),
  );
  const cases: readonly [unknown, string][] = [
    [nested, "container-depth-limit-exceeded"],
    [tooManyMembers, "container-member-limit-exceeded"],
    [
      { ["k".repeat(maximumParameterObjectKeyLength + 1)]: true },
      "object-key-limit-exceeded",
    ],
    ["x".repeat(maximumParameterStringLength + 1), "string-limit-exceeded"],
    [excessiveNodes, "value-node-limit-exceeded"],
    [excessiveBytes, "canonical-byte-limit-exceeded"],
  ];
  for (const [value, reason] of cases) {
    const selectedAuthority = await authority();
    const selectedContext = context();
    const result = await selectedAuthority.prepare(selectedContext, value);
    assert.deepEqual(result, {
      ok: false,
      reason,
    });
    assertRejectedDiagnostic(
      selectedAuthority,
      result,
      selectedContext,
      reason as ParameterPreparationFailureReason,
    );
  }
});

void test("canonicalization accepts exact hard boundaries before rejecting one over", async () => {
  const selectedAuthority = await authority();
  let exactDepth: unknown = null;
  for (let index = 0; index < maximumParameterContainerDepth; index += 1) {
    exactDepth = [exactDepth];
  }
  assert.equal(
    (await selectedAuthority.prepare(context(), exactDepth)).ok,
    true,
  );

  const exactMembers = Array.from(
    { length: maximumParameterContainerMembers },
    () => null,
  );
  assert.equal(
    (await selectedAuthority.prepare(context(), exactMembers)).ok,
    true,
  );
  assert.equal(
    (
      await selectedAuthority.prepare(context(), {
        ["k".repeat(maximumParameterObjectKeyLength)]: true,
      })
    ).ok,
    true,
  );
  assert.equal(
    (
      await selectedAuthority.prepare(
        context(),
        "x".repeat(maximumParameterStringLength),
      )
    ).ok,
    true,
  );

  const exactNodeChildren = Array.from({ length: 10 }, (_, index) =>
    Array.from(
      {
        length: index === 9 ? maximumParameterContainerMembers - 11 : 10_000,
      },
      () => null,
    ),
  );
  const exactNodes = await selectedAuthority.prepare(
    context(),
    exactNodeChildren,
  );
  assert.equal(exactNodes.ok, true);
  assert.equal(exactNodes.identity.valueNodeCount, maximumParameterValueNodes);

  const exactByteStrings = Array.from({ length: 16 }, (_, index) =>
    "x".repeat(
      index === 15
        ? maximumParameterStringLength - 49
        : maximumParameterStringLength,
    ),
  );
  const exactBytes = await selectedAuthority.prepare(
    context(),
    exactByteStrings,
  );
  assert.equal(exactBytes.ok, true);
  assert.equal(
    exactBytes.identity.canonicalByteLength,
    maximumCanonicalParameterBytes,
  );
  selectedAuthority.dispose();
});

void test("bounded generated corpus is permutation-stable and leaf-sensitive", async () => {
  const selectedAuthority = await authority({ maximumActiveIdentities: 500 });
  let seed = 0x5eed1234;
  const next = (): number => {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed;
  };
  for (let index = 0; index < 100; index += 1) {
    const leaf = next() % 1_000_000;
    const left = { z: [index, Boolean(next() & 1)], a: { leaf } };
    const right = { a: { leaf }, z: [index, Boolean(seed & 1)] };
    const changed = { a: { leaf: leaf + 1 }, z: [index, Boolean(seed & 1)] };
    const leftIdentity = await prepare(selectedAuthority, left);
    const rightIdentity = await prepare(selectedAuthority, right);
    const changedIdentity = await prepare(selectedAuthority, changed);
    assert.equal(leftIdentity.hash, rightIdentity.hash);
    assert.notEqual(leftIdentity.hash, changedIdentity.hash);
  }
});

void test("provider conformance rejects throwing, rejecting, mutating, malformed, incorrect, and aliased providers", async () => {
  let accessorCalls = 0;
  const accessorProvider: Sha256Port = {
    get digest() {
      accessorCalls += 1;
      return (input: Uint8Array) =>
        Promise.resolve(
          new Uint8Array(createHash("sha256").update(input).digest()),
        );
    },
  };
  const throwing = {
    digest(): Promise<Uint8Array> {
      throw new Error("secret");
    },
  };
  const rejecting = {
    digest(): Promise<Uint8Array> {
      return Promise.reject(new Error("secret"));
    },
  };
  const mutating = {
    digest(input: Uint8Array): Promise<Uint8Array> {
      input[0] = (input[0] ?? 0) ^ 1;
      return Promise.resolve(new Uint8Array(32));
    },
  };
  const short = {
    digest(): Promise<Uint8Array> {
      return Promise.resolve(new Uint8Array(31));
    },
  };
  const wrong = {
    digest(): Promise<Uint8Array> {
      return Promise.resolve(new Uint8Array(32));
    },
  };
  const shared = new Uint8Array(32);
  const aliased = {
    digest(input: Uint8Array): Promise<Uint8Array> {
      shared.set(createHash("sha256").update(input).digest());
      return Promise.resolve(shared);
    },
  };
  for (const port of [
    throwing,
    rejecting,
    mutating,
    short,
    wrong,
    aliased,
    accessorProvider,
  ]) {
    const result = await initializeSha256Service(port);
    assert.deepEqual(result, {
      ok: false,
      reason: "hash-provider-unavailable",
    });
    assert.equal(JSON.stringify(result).includes("secret"), false);
  }
  assert.equal(accessorCalls, 0);
});

void test("every real digest gets an isolated disposable input and mutation fails closed", async () => {
  let calls = 0;
  const port: Sha256Port = {
    digest(input: Uint8Array): Promise<Uint8Array> {
      calls += 1;
      const digest = new Uint8Array(
        createHash("sha256").update(input).digest(),
      );
      if (calls > 5) input.fill(0);
      return Promise.resolve(digest);
    },
  };
  const verified = await service(port);
  const created = createPreparedParameterAuthority(verified);
  assert.equal(created.ok, true);
  const selectedContext = context();
  const result = await created.authority.prepare(selectedContext, {
    safe: true,
  });
  assert.deepEqual(result, {
    ok: false,
    reason: "hash-provider-unavailable",
  });
  assertRejectedDiagnostic(
    created.authority,
    result,
    selectedContext,
    "hash-provider-unavailable",
  );
  assert.deepEqual(created.authority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
  assert.deepEqual(createPreparedParameterAuthority(verified), {
    ok: false,
    reason: "invalid-hash-service",
  });
});

void test("provider output buffers must remain fresh after conformance", async () => {
  let calls = 0;
  let reused: Uint8Array | undefined;
  const port: Sha256Port = {
    digest(input: Uint8Array): Promise<Uint8Array> {
      calls += 1;
      if (calls <= 5) {
        return Promise.resolve(
          new Uint8Array(createHash("sha256").update(input).digest()),
        );
      }
      reused ??= new Uint8Array(createHash("sha256").update(input).digest());
      return Promise.resolve(reused);
    },
  };
  const verified = await service(port);
  const created = createPreparedParameterAuthority(verified);
  assert.equal(created.ok, true);
  assert.equal((await created.authority.prepare(context(), null)).ok, true);
  assert.deepEqual(await created.authority.prepare(context(), true), {
    ok: false,
    reason: "hash-provider-unavailable",
  });
});

void test("retained snapshots are detached, recursively frozen, and removed on release or disposal", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const original = { nested: { value: "before" }, list: [1, 2] };
  const identity = await prepare(selectedAuthority, original, selectedContext);
  const expected = await prepare(
    selectedAuthority,
    { nested: { value: "before" }, list: [1, 2] },
    selectedContext,
  );
  const retained = inspectRetainedParameterSnapshotForTesting(identity);
  assert.deepEqual(retained, {
    list: [1, 2],
    nested: { value: "before" },
  });
  assertRecursivelyFrozen(retained);
  original.nested.value = "after";
  original.list.push(3);
  assert.deepEqual(retained, {
    list: [1, 2],
    nested: { value: "before" },
  });
  const mutated = await prepare(selectedAuthority, original, selectedContext);
  assert.equal(identity.hash, expected.hash);
  assert.notEqual(identity.hash, mutated.hash);
  assert.deepEqual(selectedAuthority.release(identity, selectedContext), {
    ok: true,
    value: true,
  });
  assert.equal(inspectRetainedParameterSnapshotForTesting(identity), undefined);
  assert.notEqual(
    inspectRetainedParameterSnapshotForTesting(expected),
    undefined,
  );
  selectedAuthority.dispose();
  assert.equal(inspectRetainedParameterSnapshotForTesting(expected), undefined);
  assert.equal(inspectRetainedParameterSnapshotForTesting(mutated), undefined);
});

void test("root package exports quarantine retained content and the legacy bare-hash assembler", () => {
  assert.deepEqual(Object.keys(applicationPackage).sort(), [
    "RequestSettlementCoordinator",
    "StreamOwnershipCoordinator",
    "commandCatalog",
    "commandCatalogContract",
    "createCommandCapabilityAuthority",
    "createCommandGateway",
    "createCurrentContextAuthority",
    "createDefaultStreamBufferPolicy",
    "createDeploymentPolicyAuthority",
    "createDiagnosticAuthority",
    "createPreparedParameterAuthority",
    "createStreamBufferPolicy",
    "defaultActiveCommandCapacity",
    "defaultCommandAttemptCapacity",
    "defaultCommandCanonicalByteLimit",
    "defaultCommandClaimCapacity",
    "defaultCommandReceiptCapacity",
    "defaultCommandRetainedCanonicalByteCapacity",
    "defaultCurrentCommandParameterCapacity",
    "defaultDiagnosticAliasCapacity",
    "defaultDiagnosticEventCapacity",
    "defaultDiagnosticRetainedByteCapacity",
    "defaultPreparedIdentitiesPerAuthority",
    "defaultRetainedParameterBytesPerAuthority",
    "defaultSealedCommandCapacity",
    "defaultStreamApproximateByteLimit",
    "defaultStreamEventApproximateByteLimit",
    "defaultStreamItemLimit",
    "diagnosticEventSchemaRevision",
    "diagnosticManifestRevision",
    "diagnosticMessageCatalogRevision",
    "diagnosticPolicyRevision",
    "diagnosticTerminalByteReserve",
    "diagnosticTerminalEventReserve",
    "hashCanonicalJson",
    "initializeSha256Service",
    "makePreparedQueryKey",
    "maximumActiveCommandCapacity",
    "maximumCanonicalParameterBytes",
    "maximumCommandAttemptCapacity",
    "maximumCommandCanonicalByteLimit",
    "maximumCommandClaimCapacity",
    "maximumCommandReceiptCapacity",
    "maximumCommandRetainedCanonicalByteCapacity",
    "maximumCurrentCommandParameterCapacity",
    "maximumDiagnosticAliasCapacity",
    "maximumDiagnosticEventCanonicalBytes",
    "maximumDiagnosticEventCapacity",
    "maximumDiagnosticManifestBytes",
    "maximumDiagnosticManifestEvents",
    "maximumDiagnosticRetainedByteCapacity",
    "maximumParameterContainerDepth",
    "maximumParameterContainerMembers",
    "maximumParameterObjectKeyLength",
    "maximumParameterStringLength",
    "maximumParameterValueNodes",
    "maximumPreparedIdentitiesPerAuthority",
    "maximumRequestAttemptsPerCoordinator",
    "maximumRetainedParameterBytesPerAuthority",
    "maximumRetainedStreamEpochsPerCoordinator",
    "maximumSealedCommandCapacity",
    "maximumShellProfileDirectoryEntries",
    "maximumShellProfileDirectoryKeyCodeUnits",
    "maximumShellRoutePathLength",
    "maximumStreamApproximateBytes",
    "maximumStreamEpochs",
    "maximumStreamEventApproximateBytes",
    "maximumStreamItems",
    "parameterCanonicalizationRevision",
    "parameterHashDomain",
    "parseShellRoutePath",
    "requestClasses",
    "resolveShellRoute",
    "resolveStudioBuildIdentity",
    "serializeShellRoutePath",
    "shellProfileDirectoryContractRevision",
    "shellProfileDirectoryResolutionReasons",
    "shellProfileDirectorySourceUnavailableReasons",
    "shellRouteContractRevision",
    "shellRouteInvalidReasons",
    "shellRouteSerializationFailures",
    "shellWorkspaceIds",
    "validatePreparedParameterIdentity",
  ]);
  assert.equal(Object.hasOwn(domainPackage, "makeQueryKey"), false);
});

void test("opaque identities enforce authority, context, release, disposal, and nonserialization", async () => {
  const selectedContext = context();
  const changedContext = context({ revision: must(parseContextRevision(2)) });
  const first = await authority();
  const second = await authority();
  const identity = await prepare(
    first,
    { token: "Bearer raw-secret" },
    selectedContext,
  );
  type SnapshotReaderMustStayPrivate =
    "readPreparedSnapshot" extends keyof PreparedParameterAuthority
      ? never
      : true;
  const snapshotReaderMustStayPrivate: SnapshotReaderMustStayPrivate = true;
  void snapshotReaderMustStayPrivate;
  const forged = Object.freeze({ ...identity }) as PreparedParameterIdentity;
  const operation = must(parseOperationId("run-query"));
  assert.equal(Object.isFrozen(identity), true);
  assert.equal(JSON.stringify(identity).includes("raw-secret"), false);
  const metadata = validatePreparedParameterIdentity(
    first,
    identity,
    selectedContext,
  );
  assert.equal(metadata.ok, true);
  assert.equal(Object.isFrozen(metadata), true);
  assert.equal(Object.isFrozen(metadata.metadata), true);
  assert.equal(metadata.metadata.hash, identity.hash);
  assert.equal(JSON.stringify(metadata).includes("raw-secret"), false);
  assert.deepEqual(
    makePreparedQueryKey(second, identity, selectedContext, operation),
    { ok: false, reason: "wrong-authority" },
  );
  assert.deepEqual(
    makePreparedQueryKey(first, forged, selectedContext, operation),
    { ok: false, reason: "forged-identity" },
  );
  assert.deepEqual(
    makePreparedQueryKey(first, identity, changedContext, operation),
    { ok: false, reason: "wrong-context" },
  );
  assert.deepEqual(first.release(identity, selectedContext), {
    ok: true,
    value: true,
  });
  assert.deepEqual(first.release(identity, selectedContext), {
    ok: false,
    reason: "identity-released",
  });
  assert.deepEqual(first.dispose(), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  assert.deepEqual(
    makePreparedQueryKey(first, identity, selectedContext, operation),
    { ok: false, reason: "authority-disposed" },
  );
});

void test("prepared query keys are versioned, context-bound, and runtime-proven", async () => {
  const selectedContext = goldenContext();
  const selectedAuthority = await authority();
  const identity = await prepare(
    selectedAuthority,
    { limit: 10 },
    selectedContext,
  );
  const operation = must(parseOperationId("run-query"));
  const result = makePreparedQueryKey(
    selectedAuthority,
    identity,
    selectedContext,
    operation,
  );
  assert.equal(result.ok, true);
  assert.equal(Object.isFrozen(result.key), true);
  assert.equal(result.key[0], "defrastudio-query");
  assert.equal(result.key[1], 2);
  assert.equal(result.key[3], operation);
  assert.equal(result.key[4], parameterCanonicalizationRevision);
  assert.equal(result.key[5], identity.hash);
  assert.deepEqual(result.key, queryKeyGolden);
  assert.deepEqual(legacyQueryKeyGolden, [
    "defrastudio-query",
    1,
    result.key[2],
    operation,
    `sha256:${"2".repeat(64)}`,
  ]);
  assert.equal((legacyQueryKeyGolden as readonly unknown[]).length, 5);
  assert.equal(result.key.length, 6);
  assert.notDeepEqual(result.key, legacyQueryKeyGolden);
  assert.deepEqual(
    makePreparedQueryKey(
      Object.freeze({}) as PreparedParameterAuthority,
      identity,
      selectedContext,
      operation,
    ),
    { ok: false, reason: "invalid-authority" },
  );
  assert.deepEqual(
    makePreparedQueryKey(
      selectedAuthority,
      identity,
      selectedContext,
      "Bearer raw-secret" as typeof operation,
    ),
    { ok: false, reason: "invalid-operation" },
  );
});

void test("capacity is explicit, never evicts, and releases exact accounting", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority({
    maximumActiveIdentities: 2,
    maximumRetainedCanonicalBytes: 9,
  });
  const first = await prepare(selectedAuthority, null, selectedContext);
  const second = await prepare(selectedAuthority, true, selectedContext);
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 2,
    disposed: false,
    retainedCanonicalBytes: 8,
  });
  const capacityResult = await selectedAuthority.prepare(
    selectedContext,
    false,
  );
  assert.deepEqual(capacityResult, {
    ok: false,
    reason: "authority-capacity-exhausted",
  });
  assertRejectedDiagnostic(
    selectedAuthority,
    capacityResult,
    selectedContext,
    "authority-capacity-exhausted",
  );
  assert.deepEqual(selectedAuthority.release(first, selectedContext), {
    ok: true,
    value: true,
  });
  const replacement = await prepare(selectedAuthority, false, selectedContext);
  assert.notEqual(
    inspectRetainedParameterSnapshotForTesting(second),
    undefined,
  );
  assert.notEqual(
    inspectRetainedParameterSnapshotForTesting(replacement),
    undefined,
  );
  assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
    releasedCanonicalBytes: 9,
    releasedIdentities: 2,
  });
  assert.equal(inspectRetainedParameterSnapshotForTesting(second), undefined);
  assert.equal(
    inspectRetainedParameterSnapshotForTesting(replacement),
    undefined,
  );
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
  assert.deepEqual(selectedAuthority.release(second, selectedContext), {
    ok: false,
    reason: "identity-released",
  });

  const byteLimited = await authority({ maximumRetainedCanonicalBytes: 4 });
  await prepare(byteLimited, null, selectedContext);
  const byteResult = await byteLimited.prepare(selectedContext, true);
  assert.deepEqual(byteResult, {
    ok: false,
    reason: "authority-byte-capacity-exhausted",
  });
  assertRejectedDiagnostic(
    byteLimited,
    byteResult,
    selectedContext,
    "authority-byte-capacity-exhausted",
  );
});

void test("authority limits reject accessors, reflection failures, and values above the current policy ceiling", async () => {
  const verified = await service();
  let getterCalls = 0;
  const accessorLimits = Object.defineProperty({}, "maximumActiveIdentities", {
    enumerable: true,
    get() {
      getterCalls += 1;
      throw new Error("Bearer raw-limit-secret");
    },
  }) as ParameterAuthorityLimits;
  const hostileLimits = new Proxy(
    Object.create(null) as ParameterAuthorityLimits,
    {
      getOwnPropertyDescriptor() {
        throw new Error("private-limit-path");
      },
    },
  );
  for (const limits of [
    accessorLimits,
    hostileLimits,
    { maximumActiveIdentities: 0 },
    { maximumActiveIdentities: 1.5 },
    {
      maximumActiveIdentities: defaultPreparedIdentitiesPerAuthority + 1,
    },
    { maximumRetainedCanonicalBytes: 0 },
    {
      maximumRetainedCanonicalBytes:
        defaultRetainedParameterBytesPerAuthority + 1,
    },
  ] satisfies readonly ParameterAuthorityLimits[]) {
    assert.deepEqual(createPreparedParameterAuthority(verified, limits), {
      ok: false,
      reason: "invalid-authority-limits",
    });
  }
  assert.equal(getterCalls, 0);
});

interface DeferredDigest {
  readonly input: Uint8Array;
  readonly resolve: (value: Uint8Array) => void;
}

function deferredProvider(): {
  readonly pending: DeferredDigest[];
  readonly port: Sha256Port;
  readonly startDeferring: () => void;
} {
  let defer = false;
  const pending: DeferredDigest[] = [];
  return {
    pending,
    port: {
      async digest(input: Uint8Array): Promise<Uint8Array> {
        if (!defer) {
          return new Uint8Array(createHash("sha256").update(input).digest());
        }
        return await new Promise<Uint8Array>((resolve) => {
          pending.push({ input: new Uint8Array(input), resolve });
        });
      },
    },
    startDeferring() {
      defer = true;
    },
  };
}

function resolveDeferred(entry: DeferredDigest): void {
  entry.resolve(
    new Uint8Array(createHash("sha256").update(entry.input).digest()),
  );
}

void test("in-flight reservations close capacity races and context revocation prevents late mint", async () => {
  const deferred = deferredProvider();
  const verified = await service(deferred.port);
  const created = createPreparedParameterAuthority(verified, {
    maximumActiveIdentities: 1,
    maximumRetainedCanonicalBytes: 4,
  });
  assert.equal(created.ok, true);
  deferred.startDeferring();
  const selectedContext = context();
  const inFlight = created.authority.prepare(selectedContext, null);
  await Promise.resolve();
  assert.equal(deferred.pending.length, 1);
  const capacityResult = await created.authority.prepare(selectedContext, null);
  assert.deepEqual(capacityResult, {
    ok: false,
    reason: "authority-capacity-exhausted",
  });
  assertRejectedDiagnostic(
    created.authority,
    capacityResult,
    selectedContext,
    "authority-capacity-exhausted",
  );
  assert.deepEqual(created.authority.releaseContext(selectedContext), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  const replacement = created.authority.prepare(selectedContext, null);
  await Promise.resolve();
  assert.equal(deferred.pending.length, 2);
  const revokedPending = deferred.pending[0];
  const replacementPending = deferred.pending[1];
  assert.ok(revokedPending);
  assert.ok(replacementPending);
  resolveDeferred(revokedPending);
  resolveDeferred(replacementPending);
  const revokedResult = await inFlight;
  assert.deepEqual(revokedResult, { ok: false, reason: "invalid-context" });
  assertRejectedDiagnostic(
    created.authority,
    revokedResult,
    selectedContext,
    "invalid-context",
  );
  const replacementResult = await replacement;
  assert.equal(replacementResult.ok, true);
  assert.deepEqual(created.authority.snapshot(), {
    activeIdentities: 1,
    disposed: false,
    retainedCanonicalBytes: 4,
  });
  assert.deepEqual(
    created.authority.release(replacementResult.identity, selectedContext),
    { ok: true, value: true },
  );
  assert.deepEqual(created.authority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("authority disposal during an in-flight digest releases reservation and prevents late mint", async () => {
  const deferred = deferredProvider();
  const verified = await service(deferred.port);
  const created = createPreparedParameterAuthority(verified, {
    maximumActiveIdentities: 1,
    maximumRetainedCanonicalBytes: 4,
  });
  assert.equal(created.ok, true);
  deferred.startDeferring();
  const selectedContext = context();
  const inFlight = created.authority.prepare(selectedContext, null);
  await Promise.resolve();
  assert.equal(deferred.pending.length, 1);
  assert.deepEqual(created.authority.dispose(), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  const pending = deferred.pending[0];
  assert.ok(pending);
  resolveDeferred(pending);
  const disposedResult = await inFlight;
  assert.deepEqual(disposedResult, {
    ok: false,
    reason: "authority-disposed",
  });
  assertRejectedDiagnostic(
    created.authority,
    disposedResult,
    selectedContext,
    "authority-disposed",
  );
  assert.deepEqual(created.authority.snapshot(), {
    activeIdentities: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
  });
});

void test("controlled canonical hashing is narrow, deterministic, and domain-separated", async () => {
  const verified = await service();
  const purpose: CanonicalHashPurpose = {
    domain: "defrastudio.studio-build",
    revision: "defrastudio-studio-build-v1",
  };
  const build = await hashCanonicalJson(verified, purpose, { a: 1, b: 2 });
  assert.equal(build.ok, true);
  const selectedAuthority = await authority();
  const parameters = await prepare(selectedAuthority, { a: 1, b: 2 });
  assert.notEqual(build.digest, parameters.hash);
  assert.deepEqual(
    await hashCanonicalJson(
      verified,
      {
        ...purpose,
        domain: "attacker-controlled",
      } as unknown as CanonicalHashPurpose,
      { token: "Bearer raw-secret" },
    ),
    { ok: false, reason: "invalid-hash-purpose" },
  );
});
