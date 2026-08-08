import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import * as domainPackage from "@defrastudio/domain";
import {
  createContextSnapshot,
  evidence,
  parseAttemptId,
  parseErrorCode,
  parseIsoInstant,
  parseOperationId,
  parseRequestId,
  parseRequestOwnerId,
  parseStreamEpochId,
  parseStreamId,
  parseStreamOwnerId,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type IsoInstant,
  type ParseResult,
  type SafeMessage,
} from "@defrastudio/domain";

import * as applicationPackage from "./index.ts";
import {
  createDiagnosticAuthority,
  diagnosticInternalsForTests,
  type DiagnosticAuthority,
  type DiagnosticAuthorityLimits,
  type DiagnosticDurationInput,
  type DiagnosticOccurrenceInput,
  type DiagnosticRecordResult,
  type ParameterDiagnosticInput,
  type RequestDiagnosticInput,
  type StreamDiagnosticInput,
  type StudioBuildDiagnosticInput,
} from "./diagnostics.ts";
import {
  createPreparedParameterAuthority,
  initializeSha256Service,
  type ParameterPreparationResult,
  type PreparedParameterAuthority,
  type Sha256Service,
} from "./parameter-identity.ts";
import {
  issueSyntheticReadClassificationGrantForTesting,
  RequestSettlementCoordinator,
  type ReadRequestSpec,
  type RequestOwnerLease,
} from "./request-settlement.ts";
import {
  resolveStudioBuildIdentity,
  type StudioBuildIdentityResolution,
} from "./studio-build-identity.ts";
import {
  createDefaultStreamBufferPolicy,
  StreamOwnershipCoordinator,
  type StreamLease,
} from "./stream-ownership.ts";

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- Test-only hostile brand injection proves that compile-time brands are not redaction.
function asType<Value>(value: unknown): Value {
  return value as Value;
}

function syntheticFingerprint(character: string): `sha256:${string}` {
  return `sha256:${character.repeat(64)}`;
}

const syntheticAbsoluteSecrets = Object.freeze([
  "Bearer SYNTHETIC_R034_ACCESS_TOKEN_7kW9",
  "Proxy-Authorization: Basic U1lOVEhFVElDLVIwMzQ=",
  "Cookie: synthetic_r034_session=not-a-real-cookie",
  "refresh_token=SYNTHETIC_R034_REFRESH_ONLY",
  "api_key=SYNTHETIC_R034_API_KEY_ONLY",
  "password=SYNTHETIC_R034_PASSWORD_ONLY",
  "passphrase=SYNTHETIC_R034_PASSPHRASE_ONLY",
  "-----BEGIN SYNTHETIC PRIVATE KEY-----\\nR034_NOT_KEY_MATERIAL",
  "seed=SYNTHETIC_R034_SEED_ONLY",
  "mnemonic=abandon ability synthetic r034 never real material",
  "signer://SYNTHETIC_R034_SIGNER_HANDLE",
  "vault://SYNTHETIC_R034_DECRYPTED_KEY_HANDLE",
] as const);

const syntheticProtectedValues = Object.freeze([
  "https://r034-node.privacy-test.invalid:9181/api/v1",
  "did:key:z6MkSYNTHETICR034ACTOR",
  "node-r034-protected-id",
  "peer-r034-protected-id",
  "credential-r034-protected-id",
  "document-r034-protected-id",
  "request-r034-protected-id",
  "stream-r034-protected-id",
  "operation-r034-protected-id",
  "query { SyntheticSecretDocument { protectedValue } }",
  "variables={syntheticProtected:true}",
  "policy synthetic_r034_policy permits protected relation",
  "schema SyntheticR034 { protectedValue: String }",
  "lens synthetic_r034_lens transform protectedValue",
  "raw synthetic r034 provider failure and stack detail",
  "/synthetic/home/r034/.defradb/private-path",
  "SYNTHETIC_R034_HOST=protected-host.invalid",
  "--synthetic-r034-cli-protected-argument",
  "2026-08-04T23:59:58.123Z",
  "sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "SYNTHETIC\\u202eR034_ESCAPED_BIDI",
  "SYNTHETIC_R034_\u202eBIDI\u202c_VALUE",
  "SYNTHETIC_R034_\u2028LINE_SEPARATOR",
  "SYNTHETIC_R034_P\u0410SSWORD_LOOKALIKE",
] as const);

const syntheticCorpus = Object.freeze([
  ...syntheticAbsoluteSecrets,
  ...syntheticProtectedValues,
]);

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function forbiddenRepresentations(
  values: readonly string[],
): readonly string[] {
  const representations = new Set<string>();
  for (const value of values) {
    representations.add(value);
    representations.add(JSON.stringify(value).slice(1, -1));
    const digest = sha256(value);
    representations.add(digest);
    representations.add(`sha256:${digest}`);
  }
  return Object.freeze(
    [...representations].filter((value) => value.length > 0),
  );
}

function assertClosedFrozenJsonTree(
  value: unknown,
  seen: Set<object> = new Set<object>(),
): void {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return;
  }
  if (typeof value === "number") {
    assert.equal(Number.isFinite(value), true);
    assert.equal(Object.is(value, -0), false);
    return;
  }
  assert.equal(typeof value, "object");
  const object = value as object;
  assert.equal(seen.has(object), false, "diagnostic output must be acyclic");
  seen.add(object);
  assert.equal(Object.isFrozen(object), true);

  if (Array.isArray(object)) {
    assert.equal(
      Object.keys(object).length,
      object.length,
      "diagnostic arrays must be dense",
    );
    for (const item of object) assertClosedFrozenJsonTree(item, seen);
    seen.delete(object);
    return;
  }

  const prototype = Reflect.getPrototypeOf(object);
  assert.equal(
    prototype === Object.prototype || prototype === null,
    true,
    "diagnostic records must use a plain prototype",
  );
  for (const key of Reflect.ownKeys(object)) {
    assert.equal(typeof key, "string", "diagnostic records reject symbols");
    const descriptor = Reflect.getOwnPropertyDescriptor(object, key);
    if (descriptor === undefined || !("value" in descriptor)) {
      assert.fail("diagnostic records must contain own data properties only");
    }
    assert.equal(descriptor.enumerable, true);
    assertClosedFrozenJsonTree(descriptor.value, seen);
  }
  seen.delete(object);
}

function assertPrivacySafe(
  value: unknown,
  extraForbidden: readonly string[] = [],
): void {
  assertClosedFrozenJsonTree(value);
  const json = JSON.stringify(value);
  assert.notEqual(json, undefined);
  for (const forbidden of forbiddenRepresentations([
    ...syntheticCorpus,
    ...extraForbidden,
  ])) {
    assert.equal(
      json.includes(forbidden),
      false,
      `diagnostic output contained forbidden synthetic sentinel ${JSON.stringify(forbidden)}`,
    );
  }
}

const suppliedInstant = must(parseIsoInstant("2026-08-04T23:59:58.123Z"));

function knownOccurrence(): DiagnosticOccurrenceInput {
  return { state: "known", instant: suppliedInstant };
}

function knownDuration(): DiagnosticDurationInput {
  return { state: "known", milliseconds: 987.654 };
}

const evidenceSource: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt: suppliedInstant,
  provenance: "reported",
});

function protectedContext(
  options: {
    readonly transaction?: "bound" | "none";
  } = {},
): ContextSnapshot {
  const safeMessage = syntheticAbsoluteSecrets[0] as SafeMessage;
  const input: ContextSnapshotInput = {
    actor: {
      fingerprint: asType(syntheticProtectedValues[1]),
      kind: "identified",
    },
    apiContract: evidence.error(
      asType("synthetic-r034-api-error"),
      safeMessage,
      false,
      evidenceSource,
    ),
    capabilityContract: evidence.known(
      asType(syntheticProtectedValues[10]),
      evidenceSource,
    ),
    capabilityProfile: evidence.known(
      asType(syntheticFingerprint("a")),
      evidenceSource,
    ),
    credential: {
      fingerprint: asType(syntheticProtectedValues[4]),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "sourcehub",
        fingerprint: asType(syntheticFingerprint("b")),
      },
      evidenceSource,
    ),
    endpoint: evidence.known(
      asType(syntheticProtectedValues[0]),
      evidenceSource,
    ),
    instanceId: asType("context-r034-protected-id"),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: asType(syntheticFingerprint("c")),
        status: "enabled",
      },
      evidenceSource,
    ),
    nodeIdentity: evidence.known(
      asType(syntheticProtectedValues[2]),
      evidenceSource,
    ),
    profile: {
      environment: "custom",
      key: asType("profile-r034-protected-key"),
      label: asType(syntheticCorpus.join(" | ")),
    },
    revision: asType(340034),
    runtime: "local-companion",
    schema: {
      collectionVersionFingerprint: asType(syntheticFingerprint("d")),
      collectionVersionId: asType("collection-version-r034-protected"),
      globalSchemaFingerprint: asType(syntheticFingerprint("e")),
      kind: "selected",
      nodeOverlay: evidence.known(
        asType(syntheticFingerprint("f")),
        evidenceSource,
      ),
    },
    temporal: {
      fingerprint: asType(syntheticFingerprint("7")),
      kind: "historical",
      targetId: asType("temporal-r034-protected-target"),
    },
    transaction:
      options.transaction === "bound"
        ? {
            fingerprint: asType(syntheticFingerprint("8")),
            id: asType("transaction-r034-protected-id"),
            kind: "bound",
            mode: "read-only",
            serverBinding: "proved",
          }
        : { kind: "none" },
  };
  return createContextSnapshot(input);
}

const sha256Initialization = await initializeSha256Service({
  digest(input): Promise<Uint8Array> {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});
assert.equal(sha256Initialization.ok, true);
const sha256Service: Sha256Service = sha256Initialization.service;

function parameterAuthority(): PreparedParameterAuthority {
  const creation = createPreparedParameterAuthority(sha256Service);
  assert.equal(creation.ok, true);
  return creation.authority;
}

function diagnosticAuthority(): DiagnosticAuthority {
  const creation = createDiagnosticAuthority();
  assert.equal(creation.ok, true);
  return creation.authority;
}

interface RequestFixture {
  readonly context: ContextSnapshot;
  readonly coordinator: RequestSettlementCoordinator;
  readonly lease: RequestOwnerLease;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly parameterHash: string;
}

async function requestFixture(
  Coordinator: typeof RequestSettlementCoordinator = RequestSettlementCoordinator,
  context: ContextSnapshot = protectedContext(),
): Promise<RequestFixture> {
  const selectedParameterAuthority = parameterAuthority();
  const parameters = await selectedParameterAuthority.prepare(context, {
    allSyntheticSecrets: [...syntheticAbsoluteSecrets],
    allSyntheticProtectedValues: [...syntheticProtectedValues],
  });
  assert.equal(parameters.ok, true);
  const coordinator = new Coordinator({
    parameterAuthority: selectedParameterAuthority,
  });
  const spec: ReadRequestSpec = {
    attemptId: must(parseAttemptId("attempt-r034-protected-id")),
    cancellation: { kind: "client-abort" },
    context,
    operation: must(parseOperationId("operation-r034-protected-id")),
    ownerId: must(parseRequestOwnerId("owner-r034-protected-id")),
    ownerPolicy: "reject-occupied",
    parameters: parameters.identity,
    replayPolicy: "never",
    requestClass: "read",
    requestId: must(parseRequestId("request-r034-protected-id")),
  };
  const grant = issueSyntheticReadClassificationGrantForTesting(
    coordinator,
    spec,
  );
  assert.notEqual(grant, null);
  if (grant === null) assert.fail("expected a synthetic read grant");
  const admitted = coordinator.begin(grant);
  assert.equal(admitted.ok, true);
  assert.equal(
    coordinator.dispatch(admitted.ingressLease, context).status,
    "accepted",
  );
  const settled = coordinator.settle(admitted.ingressLease, context, {
    errorCode: must(parseErrorCode("synthetic-r034-server-failure")),
    kind: "server-failure",
  });
  assert.equal(settled.status, "accepted");
  return {
    context,
    coordinator,
    lease: admitted.ownerLease,
    parameterAuthority: selectedParameterAuthority,
    parameterHash: parameters.identity.hash,
  };
}

interface StreamFixture {
  readonly context: ContextSnapshot;
  readonly coordinator: StreamOwnershipCoordinator;
  readonly lease: StreamLease;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly parameterHash: string;
}

async function streamFixture(
  Coordinator: typeof StreamOwnershipCoordinator = StreamOwnershipCoordinator,
  context: ContextSnapshot = protectedContext(),
): Promise<StreamFixture> {
  const selectedParameterAuthority = parameterAuthority();
  const parameters = await selectedParameterAuthority.prepare(context, {
    query: syntheticProtectedValues[9],
    secret: syntheticAbsoluteSecrets[2],
  });
  assert.equal(parameters.ok, true);
  const coordinator = new Coordinator({
    parameterAuthority: selectedParameterAuthority,
  });
  const started = coordinator.start({
    bufferPolicy: createDefaultStreamBufferPolicy(),
    closeContract: "subscription-context-cancel",
    context,
    epochId: must(parseStreamEpochId("epoch-r034-protected-id")),
    operation: must(parseOperationId("operation-r034-stream")),
    ownerId: must(parseStreamOwnerId("owner-r034-protected-id")),
    parameters: parameters.identity,
    retryPolicy: { kind: "never" },
    streamId: must(parseStreamId("stream-r034-protected-id")),
  });
  assert.equal(started.kind, "started");
  const claimed = coordinator.claimIngress(started.lease);
  assert.equal(claimed.kind, "claimed");
  assert.equal(
    coordinator.markOpen(claimed.ingress, context).kind,
    "transitioned",
  );
  const closed = coordinator.observeClosed(claimed.ingress, {
    code: must(parseErrorCode("synthetic-r034-adapter-failure")),
    kind: "adapter-failed",
  });
  assert.equal(closed.kind, "terminal");
  return {
    context,
    coordinator,
    lease: started.lease,
    parameterAuthority: selectedParameterAuthority,
    parameterHash: parameters.identity.hash,
  };
}

interface ParameterFixture {
  readonly authority: PreparedParameterAuthority;
  readonly context: ContextSnapshot;
  readonly parameterHash: string;
  readonly result: ParameterPreparationResult;
}

async function parameterFixture(
  context: ContextSnapshot = protectedContext({ transaction: "bound" }),
): Promise<ParameterFixture> {
  const authority = parameterAuthority();
  const result = await authority.prepare(context, {
    nested: {
      absolute: [...syntheticAbsoluteSecrets],
      protected: [...syntheticProtectedValues],
    },
  });
  assert.equal(result.ok, true);
  return {
    authority,
    context,
    parameterHash: result.identity.hash,
    result,
  };
}

function releaseDescriptor(): Record<string, unknown> {
  return {
    artifact: "studio",
    channel: "release",
    compatibility: {
      audit: "audited",
      manifestFingerprint: syntheticFingerprint("3"),
      state: "known",
    },
    contractRevision: "defrastudio-studio-build-v1",
    packageLockFingerprint: syntheticFingerprint("4"),
    product: "defrastudio",
    productVersion: "934.34.1-r034privacy",
    source: {
      cleanliness: "clean",
      inventoryFingerprint: syntheticFingerprint("5"),
      revision: "6".repeat(40),
      state: "known",
    },
    toolchain: {
      node: "934.34.1",
      npm: "934.34.2",
      typescript: "934.34.3",
      vite: "934.34.4",
    },
  };
}

async function buildResolution(): Promise<StudioBuildIdentityResolution> {
  return resolveStudioBuildIdentity(sha256Service, {
    loadDescriptor(): Promise<unknown> {
      return Promise.resolve(releaseDescriptor());
    },
  });
}

function requestInput(fixture: RequestFixture): RequestDiagnosticInput {
  return {
    context: fixture.context,
    coordinator: fixture.coordinator,
    duration: knownDuration(),
    lease: fixture.lease,
    occurrence: knownOccurrence(),
  };
}

function streamInput(fixture: StreamFixture): StreamDiagnosticInput {
  return {
    context: fixture.context,
    coordinator: fixture.coordinator,
    duration: knownDuration(),
    lease: fixture.lease,
    occurrence: knownOccurrence(),
  };
}

function parameterInput(fixture: ParameterFixture): ParameterDiagnosticInput {
  return {
    authority: fixture.authority,
    context: fixture.context,
    duration: knownDuration(),
    occurrence: knownOccurrence(),
    result: fixture.result,
  };
}

function buildInput(
  resolution: StudioBuildIdentityResolution,
): StudioBuildDiagnosticInput {
  return {
    duration: knownDuration(),
    occurrence: knownOccurrence(),
    resolution,
  };
}

function assertFixedRejection(
  result: DiagnosticRecordResult,
  reason: "invalid-diagnostic-input" | "invalid-source",
): void {
  assert.deepEqual(result, {
    disposition: "rejected",
    ok: false,
    reason,
  });
  assertPrivacySafe(result);
}

function assertRejectedWithoutAuthorityMutation(
  authority: DiagnosticAuthority,
  record: () => DiagnosticRecordResult,
  reason: "invalid-diagnostic-input" | "invalid-source",
): void {
  const before = authority.snapshot();
  const result = record();
  assertFixedRejection(result, reason);
  assert.deepEqual(authority.snapshot(), before);
}

void test("package roots quarantine generic diagnostic and private provenance seams", () => {
  const applicationExports = Object.keys(applicationPackage);
  const domainExports = Object.keys(domainPackage);
  for (const forbidden of [
    "attestSafeMessage",
    "default",
    "diagnosticInternalsForTests",
    "inspectParameterPreparationForDiagnostics",
    "inspectRequestLifecycleForDiagnostics",
    "inspectStreamLifecycleForDiagnostics",
    "inspectStudioBuildResolutionForDiagnostics",
  ]) {
    assert.equal(applicationExports.includes(forbidden), false);
    assert.equal(domainExports.includes(forbidden), false);
  }
  for (const exported of [...applicationExports, ...domainExports]) {
    if (
      exported === "serializeShellRoutePath" ||
      exported === "shellRouteSerializationFailures"
    ) {
      continue;
    }
    assert.doesNotMatch(
      exported,
      /(?:redact|logger|serializ|raw-detail|raw-event|arbitrary-event|attest-safe-message)/iu,
    );
  }

  const authority = diagnosticAuthority();
  assert.deepEqual(Object.keys(authority).sort(), [
    "dispose",
    "previewManifest",
    "recordParameter",
    "recordRequest",
    "recordStream",
    "recordStudioBuild",
    "snapshot",
  ]);
});

void test("hostile authority options reject with one non-echoing result", () => {
  let getterCalls = 0;
  let toJsonCalls = 0;
  let coercionCalls = 0;
  const valid = {
    eventCapacity: 32,
    retainedByteCapacity: 128 * 1024,
  };
  const accessor = Object.defineProperty(
    { retainedByteCapacity: valid.retainedByteCapacity },
    "eventCapacity",
    {
      enumerable: true,
      get() {
        getterCalls += 1;
        throw new Error(syntheticAbsoluteSecrets[0]);
      },
    },
  );
  const symbol = { ...valid };
  Object.defineProperty(symbol, Symbol(syntheticAbsoluteSecrets[1]), {
    enumerable: true,
    value: syntheticAbsoluteSecrets[1],
  });
  const nonEnumerable = { ...valid };
  Object.defineProperty(nonEnumerable, syntheticAbsoluteSecrets[2], {
    enumerable: false,
    value: syntheticAbsoluteSecrets[2],
  });
  const cyclic: Record<string, unknown> = { ...valid };
  cyclic[syntheticAbsoluteSecrets[3]] = cyclic;
  const deep: Record<string, unknown> = {};
  let cursor = deep;
  for (let depth = 0; depth < 256; depth += 1) {
    const next: Record<string, unknown> = {};
    cursor["nested"] = next;
    cursor = next;
  }
  const wide = Object.fromEntries(
    Array.from({ length: 512 }, (_, index) => [
      `field-${String(index)}`,
      index,
    ]),
  );
  const hostileHook = {
    [Symbol.toPrimitive]() {
      coercionCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[4]);
    },
    toJSON() {
      toJsonCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[5]);
    },
  };
  const throwingProxy = new Proxy(valid, {
    getPrototypeOf() {
      throw new Error(syntheticAbsoluteSecrets[6]);
    },
  });
  const customPrototype = Object.assign(
    Object.create({ inherited: true }) as Record<string, unknown>,
    valid,
  );
  const hostile: unknown[] = [
    null,
    true,
    1,
    "options",
    [],
    {},
    { eventCapacity: 32 },
    { retainedByteCapacity: 128 * 1024 },
    { ...valid, extra: syntheticAbsoluteSecrets[7] },
    accessor,
    symbol,
    nonEnumerable,
    cyclic,
    { ...valid, deep },
    { ...valid, wide },
    { ...valid, hostileHook },
    throwingProxy,
    customPrototype,
    { ...valid, eventCapacity: 31 },
    { ...valid, eventCapacity: 10_001 },
    { ...valid, eventCapacity: 32.5 },
    { ...valid, retainedByteCapacity: 128 * 1024 - 1 },
    { ...valid, retainedByteCapacity: 16 * 1024 * 1024 + 1 },
    { ...valid, retainedByteCapacity: Number.MAX_SAFE_INTEGER + 1 },
  ];
  for (const sentinel of syntheticCorpus) {
    hostile.push({ ...valid, [sentinel]: sentinel });
  }

  for (const input of hostile) {
    const result = createDiagnosticAuthority(
      input as DiagnosticAuthorityLimits,
    );
    assert.deepEqual(result, {
      ok: false,
      reason: "invalid-diagnostic-options",
    });
    assertPrivacySafe(result);
  }
  assert.equal(getterCalls, 0);
  assert.equal(toJsonCalls, 0);
  assert.equal(coercionCalls, 0);
});

void test("hostile outer diagnostic records reject before state or hooks are consumed", async () => {
  const fixture = await requestFixture();
  const authority = diagnosticAuthority();
  const base = requestInput(fixture);
  let getterCalls = 0;
  let toJsonCalls = 0;
  let coercionCalls = 0;
  const accessor = { ...base } as Record<string, unknown>;
  Object.defineProperty(accessor, "duration", {
    enumerable: true,
    get() {
      getterCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
  });
  const symbol = { ...base } as Record<PropertyKey, unknown>;
  symbol[Symbol(syntheticAbsoluteSecrets[1])] = syntheticAbsoluteSecrets[1];
  const nonEnumerable = { ...base } as Record<string, unknown>;
  Object.defineProperty(nonEnumerable, syntheticAbsoluteSecrets[2], {
    enumerable: false,
    value: syntheticAbsoluteSecrets[2],
  });
  const cycle: Record<string, unknown> = { ...base };
  cycle["cycle"] = cycle;
  const deep: Record<string, unknown> = {};
  let cursor = deep;
  for (let depth = 0; depth < 256; depth += 1) {
    cursor["nested"] = {};
    cursor = cursor["nested"] as Record<string, unknown>;
  }
  const hooks = {
    [Symbol.toPrimitive]() {
      coercionCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[3]);
    },
    toJSON() {
      toJsonCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[4]);
    },
  };
  const customPrototype = Object.assign(
    Object.create({ inherited: true }) as Record<string, unknown>,
    base,
  );
  const throwingProxy = new Proxy(base, {
    ownKeys() {
      throw new Error(syntheticAbsoluteSecrets[5]);
    },
  });
  const invalid: unknown[] = [
    null,
    undefined,
    true,
    34,
    "record",
    [],
    {},
    { ...base, occurrence: undefined },
    { ...base, extra: syntheticAbsoluteSecrets[6] },
    accessor,
    symbol,
    nonEnumerable,
    cycle,
    { ...base, deep },
    {
      ...base,
      wide: Object.fromEntries(
        Array.from({ length: 512 }, (_, index) => [`k${String(index)}`, index]),
      ),
    },
    { ...base, hooks },
    customPrototype,
    throwingProxy,
    {
      ...base,
      occurrence: { state: "known", instant: syntheticAbsoluteSecrets[7] },
    },
    {
      ...base,
      occurrence: { state: "unavailable", extra: syntheticAbsoluteSecrets[8] },
    },
    { ...base, duration: { state: "known", milliseconds: -1 } },
    { ...base, duration: { state: "known", milliseconds: Number.NaN } },
    {
      ...base,
      duration: { state: "known", milliseconds: Number.POSITIVE_INFINITY },
    },
    {
      ...base,
      duration: { state: "known", milliseconds: Number.MAX_SAFE_INTEGER + 1 },
    },
  ];
  for (const sentinel of syntheticCorpus) {
    invalid.push({ ...base, [sentinel]: { echoed: sentinel } });
  }

  for (const input of invalid) {
    assertRejectedWithoutAuthorityMutation(
      authority,
      () => authority.recordRequest(input as RequestDiagnosticInput),
      "invalid-diagnostic-input",
    );
  }
  assert.equal(getterCalls, 0);
  assert.equal(toJsonCalls, 0);
  assert.equal(coercionCalls, 0);

  const firstAccepted = authority.recordRequest(base);
  assert.equal(firstAccepted.ok, true);
  assert.equal(firstAccepted.event.sequence, 1);
  assert.equal(firstAccepted.event.correlation.ordinal, 1);
  assert.equal(firstAccepted.event.context.state, "known");
  assert.equal(firstAccepted.event.context.contextEpoch.ordinal, 1);
});

void test("authentic contexts with runtime-invalid projected enums fail closed without disclosure", async () => {
  const sentinel = "SYNTHETIC_R034_INVALID_CONTEXT_ENUM_SECRET";
  const base = protectedContext();
  const hostileInputs: readonly ContextSnapshotInput[] = [
    { ...base, runtime: asType(sentinel) },
    {
      ...base,
      profile: { ...base.profile, environment: asType(sentinel) },
    },
  ];

  for (const input of hostileInputs) {
    const hostileContext = createContextSnapshot(input);
    const fixture = await requestFixture(
      RequestSettlementCoordinator,
      hostileContext,
    );
    const authority = diagnosticAuthority();
    const before = authority.snapshot();
    const result = authority.recordRequest(requestInput(fixture));
    assertFixedRejection(result, "invalid-source");
    assert.deepEqual(authority.snapshot(), before);
    assertPrivacySafe(result, [sentinel]);
  }

  let toJsonCalls = 0;
  let accessorCalls = 0;
  const hostileActorKind: Record<string, unknown> = {
    toJSON() {
      toJsonCalls += 1;
      return sentinel;
    },
  };
  hostileActorKind["cycle"] = hostileActorKind;
  Object.defineProperty(hostileActorKind, "protected", {
    enumerable: true,
    get() {
      accessorCalls += 1;
      return sentinel;
    },
  });
  const requestContext = createContextSnapshot({
    ...base,
    runtime: asType(sentinel),
  });
  const streamContext = createContextSnapshot({
    ...base,
    profile: { ...base.profile, environment: asType(sentinel) },
  });
  const parameterContext = createContextSnapshot({
    ...base,
    actor: asType({ ...base.actor, kind: hostileActorKind }),
  });
  hostileActorKind["postMintMutation"] = sentinel;
  const boundBase = protectedContext({ transaction: "bound" });
  assert.equal(boundBase.transaction.kind, "bound");
  const transactionContext = createContextSnapshot({
    ...boundBase,
    transaction: {
      ...boundBase.transaction,
      mode: asType(sentinel),
    },
  });
  const request = await requestFixture(
    RequestSettlementCoordinator,
    requestContext,
  );
  const stream = await streamFixture(StreamOwnershipCoordinator, streamContext);
  const parameter = await parameterFixture(parameterContext);
  const transactionRequest = await requestFixture(
    RequestSettlementCoordinator,
    transactionContext,
  );
  const authority = diagnosticAuthority();
  const before = authority.snapshot();
  for (const record of [
    () => authority.recordRequest(requestInput(request)),
    () => authority.recordStream(streamInput(stream)),
    () => authority.recordParameter(parameterInput(parameter)),
    () => authority.recordRequest(requestInput(transactionRequest)),
  ]) {
    const result = record();
    assertFixedRejection(result, "invalid-source");
    assert.deepEqual(authority.snapshot(), before);
    assertPrivacySafe(result, [sentinel]);
  }
  assert.equal(toJsonCalls, 0);
  assert.equal(accessorCalls, 0);
});

void test("observation unions are captured once and invalid occurrence short-circuits duration", async () => {
  const authority = diagnosticAuthority();
  const resolution = await buildResolution();
  const input = buildInput(resolution);
  let prototypeCalls = 0;
  let ownKeyCalls = 0;
  let descriptorCalls = 0;
  const occurrence = new Proxy(knownOccurrence(), {
    getOwnPropertyDescriptor(target, property) {
      descriptorCalls += 1;
      return Reflect.getOwnPropertyDescriptor(target, property);
    },
    getPrototypeOf(target) {
      prototypeCalls += 1;
      return Reflect.getPrototypeOf(target);
    },
    ownKeys(target) {
      ownKeyCalls += 1;
      return Reflect.ownKeys(target);
    },
  });
  const retained = authority.recordStudioBuild({ ...input, occurrence });
  assert.equal(retained.ok, true);
  assert.equal(prototypeCalls, 1);
  assert.equal(ownKeyCalls, 1);
  assert.equal(descriptorCalls, 2);

  let durationTraps = 0;
  const duration = new Proxy(knownDuration(), {
    getOwnPropertyDescriptor(target, property) {
      durationTraps += 1;
      return Reflect.getOwnPropertyDescriptor(target, property);
    },
    getPrototypeOf(target) {
      durationTraps += 1;
      return Reflect.getPrototypeOf(target);
    },
    ownKeys(target) {
      durationTraps += 1;
      return Reflect.ownKeys(target);
    },
  });
  const before = authority.snapshot();
  const rejected = authority.recordStudioBuild({
    ...input,
    duration,
    occurrence: asType<DiagnosticOccurrenceInput>({ state: "invalid" }),
  });
  assertFixedRejection(rejected, "invalid-diagnostic-input");
  assert.equal(durationTraps, 0);
  assert.deepEqual(authority.snapshot(), before);
});

void test("forged, copied, proxied, and cross-authority sources reject without reflection or state", async () => {
  const authority = diagnosticAuthority();
  const request = await requestFixture();
  const otherRequest = await requestFixture();
  const stream = await streamFixture();
  const otherStream = await streamFixture();
  const parameter = await parameterFixture();
  const otherParameter = await parameterFixture();
  const resolution = await buildResolution();
  assert.equal(resolution.ok, true);

  let requestProxyTraps = 0;
  const requestCoordinatorProxy = new Proxy(request.coordinator, {
    get() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
    getOwnPropertyDescriptor() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
    getPrototypeOf() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
  });
  const requestContextProxy = new Proxy(request.context, {
    get() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
    getOwnPropertyDescriptor() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
    getPrototypeOf() {
      requestProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[0]);
    },
  });
  const copiedRequestLease = { ...request.lease } as RequestOwnerLease;
  const clonedRequestContext = createContextSnapshot(request.context);
  for (const input of [
    { ...requestInput(request), coordinator: {} },
    { ...requestInput(request), coordinator: requestCoordinatorProxy },
    { ...requestInput(request), lease: copiedRequestLease },
    { ...requestInput(request), context: requestContextProxy },
    { ...requestInput(request), context: clonedRequestContext },
    {
      ...requestInput(request),
      coordinator: otherRequest.coordinator,
    },
    { ...requestInput(request), lease: otherRequest.lease },
  ]) {
    assertRejectedWithoutAuthorityMutation(
      authority,
      () => authority.recordRequest(input as RequestDiagnosticInput),
      "invalid-source",
    );
  }
  assert.equal(requestProxyTraps, 0);

  let streamProxyTraps = 0;
  const streamCoordinatorProxy = new Proxy(stream.coordinator, {
    get() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
    getOwnPropertyDescriptor() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
    getPrototypeOf() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
  });
  const streamLeaseProxy = new Proxy(stream.lease, {
    get() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
    getOwnPropertyDescriptor() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
    getPrototypeOf() {
      streamProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[1]);
    },
  });
  const clonedStreamContext = createContextSnapshot(stream.context);
  for (const input of [
    { ...streamInput(stream), coordinator: {} },
    { ...streamInput(stream), coordinator: streamCoordinatorProxy },
    { ...streamInput(stream), lease: { ...stream.lease } },
    { ...streamInput(stream), lease: streamLeaseProxy },
    { ...streamInput(stream), context: clonedStreamContext },
    { ...streamInput(stream), coordinator: otherStream.coordinator },
    { ...streamInput(stream), lease: otherStream.lease },
  ]) {
    assertRejectedWithoutAuthorityMutation(
      authority,
      () => authority.recordStream(input as StreamDiagnosticInput),
      "invalid-source",
    );
  }
  assert.equal(streamProxyTraps, 0);

  let parameterProxyTraps = 0;
  const parameterAuthorityProxy = new Proxy(parameter.authority, {
    get() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
    getOwnPropertyDescriptor() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
    getPrototypeOf() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
  });
  const parameterResultProxy = new Proxy(parameter.result, {
    get() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
    getOwnPropertyDescriptor() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
    getPrototypeOf() {
      parameterProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[2]);
    },
  });
  for (const input of [
    { ...parameterInput(parameter), authority: {} },
    { ...parameterInput(parameter), authority: parameterAuthorityProxy },
    { ...parameterInput(parameter), authority: otherParameter.authority },
    { ...parameterInput(parameter), result: { ...parameter.result } },
    { ...parameterInput(parameter), result: parameterResultProxy },
    {
      ...parameterInput(parameter),
      context: createContextSnapshot(parameter.context),
    },
  ]) {
    assertRejectedWithoutAuthorityMutation(
      authority,
      () => authority.recordParameter(input as ParameterDiagnosticInput),
      "invalid-source",
    );
  }
  assert.equal(parameterProxyTraps, 0);

  let buildProxyTraps = 0;
  const resolutionProxy = new Proxy(resolution, {
    get() {
      buildProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[3]);
    },
    getOwnPropertyDescriptor() {
      buildProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[3]);
    },
    getPrototypeOf() {
      buildProxyTraps += 1;
      throw new Error(syntheticAbsoluteSecrets[3]);
    },
  });
  for (const input of [
    { ...buildInput(resolution), resolution: { ...resolution } },
    { ...buildInput(resolution), resolution: resolutionProxy },
  ]) {
    assertRejectedWithoutAuthorityMutation(
      authority,
      () => authority.recordStudioBuild(input),
      "invalid-source",
    );
  }
  assert.equal(buildProxyTraps, 0);

  const firstAccepted = authority.recordRequest(requestInput(request));
  assert.equal(firstAccepted.ok, true);
  assert.equal(firstAccepted.event.sequence, 1);
  assert.equal(firstAccepted.event.correlation.ordinal, 1);
});

void test("subclasses and own snapshot overrides cannot supply request or stream diagnostic truth", async () => {
  class RequestSubclass extends RequestSettlementCoordinator {}
  class StreamSubclass extends StreamOwnershipCoordinator {}

  const authority = diagnosticAuthority();
  const authenticRequest = await requestFixture();
  const subclassRequest: RequestFixture = {
    ...authenticRequest,
    coordinator: new RequestSubclass({
      parameterAuthority: authenticRequest.parameterAuthority,
    }),
  };
  const subclassStream = await streamFixture(StreamSubclass);
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordRequest(requestInput(subclassRequest)),
    "invalid-source",
  );
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordStream(streamInput(subclassStream)),
    "invalid-source",
  );

  const alternateRequest = await requestFixture();
  const alternateStream = await streamFixture();
  Object.setPrototypeOf(
    alternateRequest.coordinator,
    Object.create(RequestSettlementCoordinator.prototype) as object,
  );
  Object.setPrototypeOf(
    alternateStream.coordinator,
    Object.create(StreamOwnershipCoordinator.prototype) as object,
  );
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordRequest(requestInput(alternateRequest)),
    "invalid-source",
  );
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordStream(streamInput(alternateStream)),
    "invalid-source",
  );

  const request = await requestFixture();
  const stream = await streamFixture();
  let ownGetterCalls = 0;
  Object.defineProperty(request.coordinator, "snapshot", {
    configurable: true,
    get() {
      ownGetterCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[4]);
    },
  });
  Object.defineProperty(stream.coordinator, "snapshot", {
    configurable: true,
    get() {
      ownGetterCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[5]);
    },
  });
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordRequest(requestInput(request)),
    "invalid-source",
  );
  assertRejectedWithoutAuthorityMutation(
    authority,
    () => authority.recordStream(streamInput(stream)),
    "invalid-source",
  );
  assert.equal(ownGetterCalls, 0);
});

void test("module-captured request and stream snapshot intrinsics ignore later prototype replacement", async () => {
  const request = await requestFixture();
  const stream = await streamFixture();
  const authority = diagnosticAuthority();
  const originalRequestSnapshot = Reflect.getOwnPropertyDescriptor(
    RequestSettlementCoordinator.prototype,
    "snapshot",
  );
  const originalStreamSnapshot = Reflect.getOwnPropertyDescriptor(
    StreamOwnershipCoordinator.prototype,
    "snapshot",
  );
  if (
    originalRequestSnapshot === undefined ||
    originalStreamSnapshot === undefined
  ) {
    assert.fail("coordinator snapshot descriptors must exist");
  }
  let replacementCalls = 0;
  try {
    Object.defineProperty(RequestSettlementCoordinator.prototype, "snapshot", {
      ...originalRequestSnapshot,
      value() {
        replacementCalls += 1;
        throw new Error(syntheticAbsoluteSecrets[6]);
      },
    });
    Object.defineProperty(StreamOwnershipCoordinator.prototype, "snapshot", {
      ...originalStreamSnapshot,
      value() {
        replacementCalls += 1;
        throw new Error(syntheticAbsoluteSecrets[7]);
      },
    });
    const requestResult = authority.recordRequest(requestInput(request));
    const streamResult = authority.recordStream(streamInput(stream));
    assert.equal(requestResult.ok, true);
    assert.equal(streamResult.ok, true);
    assertPrivacySafe(requestResult, [request.parameterHash]);
    assertPrivacySafe(streamResult, [stream.parameterHash]);
    assert.equal(replacementCalls, 0);
  } finally {
    Object.defineProperty(
      RequestSettlementCoordinator.prototype,
      "snapshot",
      originalRequestSnapshot,
    );
    Object.defineProperty(
      StreamOwnershipCoordinator.prototype,
      "snapshot",
      originalStreamSnapshot,
    );
  }
});

void test("retained events detach from mutable observations and previews never reread sources", async () => {
  const request = await requestFixture();
  const authority = diagnosticAuthority();
  const occurrence: { instant: IsoInstant; state: "known" } = {
    instant: suppliedInstant,
    state: "known",
  };
  const duration: { milliseconds: number; state: "known" } = {
    milliseconds: 49.75,
    state: "known",
  };
  const input: RequestDiagnosticInput = {
    ...requestInput(request),
    duration,
    occurrence,
  };
  const retained = authority.recordRequest(input);
  assert.equal(retained.ok, true);
  const canonicalBefore = diagnosticInternalsForTests.canonicalJson(
    retained.event,
  );

  occurrence.instant = syntheticAbsoluteSecrets[10] as IsoInstant;
  duration.milliseconds = 30_001;
  let rereadCalls = 0;
  Object.defineProperty(request.coordinator, "snapshot", {
    configurable: true,
    get() {
      rereadCalls += 1;
      throw new Error(syntheticAbsoluteSecrets[11]);
    },
  });

  assert.equal(
    diagnosticInternalsForTests.canonicalJson(retained.event),
    canonicalBefore,
  );
  const preview = authority.previewManifest();
  assert.equal(preview.ok, true);
  assert.equal(rereadCalls, 0);
  assertPrivacySafe(retained, [request.parameterHash]);
  assertPrivacySafe(preview, [request.parameterHash]);
});

void test("authentic secret-bearing sources project safe frozen events and manifests only", async () => {
  const request = await requestFixture();
  const stream = await streamFixture();
  const parameter = await parameterFixture();
  const resolution = await buildResolution();
  assert.equal(resolution.ok, true);
  const dynamicForbidden = [
    request.parameterHash,
    stream.parameterHash,
    parameter.parameterHash,
    syntheticFingerprint("3"),
    syntheticFingerprint("4"),
    syntheticFingerprint("5"),
    "6".repeat(40),
    "934.34.1-r034privacy",
    "934.34.1",
    "934.34.2",
    "934.34.3",
    "934.34.4",
    resolution.identity.fingerprint,
  ];
  const authority = diagnosticAuthority();
  const requestBefore = request.coordinator.snapshot(request.lease);
  const streamBefore = stream.coordinator.snapshot(stream.lease);
  const parameterBefore = parameter.authority.snapshot();

  const retained = [
    authority.recordRequest(requestInput(request)),
    authority.recordStream(streamInput(stream)),
    authority.recordParameter(parameterInput(parameter)),
    authority.recordStudioBuild(buildInput(resolution)),
  ];
  for (const result of retained) {
    assert.equal(result.ok, true);
    assertPrivacySafe(result, dynamicForbidden);
    assertPrivacySafe(
      diagnosticInternalsForTests.canonicalJson(result.event),
      dynamicForbidden,
    );
    assert.equal(
      Buffer.byteLength(
        diagnosticInternalsForTests.canonicalJson(result.event),
        "utf8",
      ),
      diagnosticInternalsForTests.canonicalByteLength(result.event),
    );
  }

  const providerFailure = await resolveStudioBuildIdentity(sha256Service, {
    loadDescriptor(): Promise<unknown> {
      throw new Error(
        `${syntheticAbsoluteSecrets[8]} ${syntheticProtectedValues[14]}`,
      );
    },
  });
  assert.equal(providerFailure.ok, false);
  const unavailable = authority.recordStudioBuild(buildInput(providerFailure));
  assert.equal(unavailable.ok, true);
  assertPrivacySafe(unavailable, dynamicForbidden);

  const malformedDescriptor = releaseDescriptor();
  malformedDescriptor[syntheticAbsoluteSecrets[9]] =
    syntheticProtectedValues[14];
  const invalidResolution = await resolveStudioBuildIdentity(sha256Service, {
    loadDescriptor(): Promise<unknown> {
      return Promise.resolve(malformedDescriptor);
    },
  });
  assert.equal(invalidResolution.ok, false);
  const invalidBuild = authority.recordStudioBuild(
    buildInput(invalidResolution),
  );
  assert.equal(invalidBuild.ok, true);
  assertPrivacySafe(invalidBuild, dynamicForbidden);

  assert.deepEqual(request.coordinator.snapshot(request.lease), requestBefore);
  assert.deepEqual(stream.coordinator.snapshot(stream.lease), streamBefore);
  assert.deepEqual(parameter.authority.snapshot(), parameterBefore);

  const snapshot = authority.snapshot();
  assertPrivacySafe(snapshot, dynamicForbidden);
  const firstPreview = authority.previewManifest();
  const secondPreview = authority.previewManifest();
  assert.equal(firstPreview.ok, true);
  assert.equal(secondPreview.ok, true);
  assertPrivacySafe(firstPreview, dynamicForbidden);
  assertPrivacySafe(secondPreview, dynamicForbidden);
  assertPrivacySafe(
    diagnosticInternalsForTests.canonicalJson(firstPreview.manifest),
    dynamicForbidden,
  );
  assert.notEqual(
    firstPreview.manifest.scope.ordinal,
    secondPreview.manifest.scope.ordinal,
  );
  assert.equal(
    Buffer.byteLength(JSON.stringify(firstPreview.manifest), "utf8"),
    firstPreview.canonicalByteLength,
  );

  const disposed = authority.dispose();
  assertPrivacySafe(disposed, dynamicForbidden);
  const disposedSnapshot = authority.snapshot();
  assertPrivacySafe(disposedSnapshot, dynamicForbidden);
  assert.equal(disposedSnapshot.acceptedEventCount, 0);
  assert.equal(disposedSnapshot.retainedCanonicalBytes, 0);
  const rejectedPreview = authority.previewManifest();
  assert.deepEqual(rejectedPreview, {
    ok: false,
    reason: "authority-disposed",
  });
  assertPrivacySafe(rejectedPreview, dynamicForbidden);
});

void test("disposed authorities return a fixed rejection without inspecting hostile records", () => {
  const authority = diagnosticAuthority();
  authority.dispose();
  let traps = 0;
  const hostile = new Proxy(
    {},
    {
      get() {
        traps += 1;
        throw new Error(syntheticAbsoluteSecrets[9]);
      },
      getOwnPropertyDescriptor() {
        traps += 1;
        throw new Error(syntheticAbsoluteSecrets[9]);
      },
      getPrototypeOf() {
        traps += 1;
        throw new Error(syntheticAbsoluteSecrets[9]);
      },
      ownKeys() {
        traps += 1;
        throw new Error(syntheticAbsoluteSecrets[9]);
      },
    },
  );
  const before = authority.snapshot();
  const result = authority.recordStudioBuild(
    hostile as StudioBuildDiagnosticInput,
  );
  assert.deepEqual(result, {
    disposition: "rejected",
    ok: false,
    reason: "authority-disposed",
  });
  assert.equal(traps, 0);
  assert.deepEqual(authority.snapshot(), before);
  assertPrivacySafe(result);
});

void test("reflection-time disposal cannot resurrect diagnostic state", async () => {
  const authority = diagnosticAuthority();
  const resolution = await buildResolution();
  const input = buildInput(resolution);
  let traps = 0;
  const reentrant = new Proxy(input, {
    getPrototypeOf(target) {
      traps += 1;
      authority.dispose();
      return Reflect.getPrototypeOf(target);
    },
  });

  const result = authority.recordStudioBuild(reentrant);
  assert.deepEqual(result, {
    disposition: "rejected",
    ok: false,
    reason: "authority-disposed",
  });
  assert.equal(traps, 1);
  assert.deepEqual(authority.snapshot(), {
    eventSchemaRevision: "defrastudio-diagnostic-event-v1",
    policyRevision: "defrastudio-diagnostic-policy-v1",
    disposed: true,
    acceptedEventCount: 0,
    retainedCanonicalBytes: 0,
    capacityLoss: {
      terminalReserveProtected: { value: 0, saturated: false },
      eventCapacityExhausted: { value: 0, saturated: false },
      byteCapacityExhausted: { value: 0, saturated: false },
    },
    terminalReserve: { eventSlotsRemain: false, bytesRemain: false },
    partial: false,
  });
  assert.deepEqual(authority.dispose(), {
    alreadyDisposed: true,
    releasedEvents: "zero",
    releasedCanonicalBytes: "zero",
  });
  assertPrivacySafe(result);
});
