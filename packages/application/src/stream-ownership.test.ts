import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  createContextSnapshot,
  diagnosticMessageCatalog,
  evidence,
  parseActorFingerprint,
  parseApiContractRevision,
  parseCapabilityContractRevision,
  parseCapabilityProfileFingerprint,
  parseCollectionVersionFingerprint,
  parseCollectionVersionId,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseErrorCode,
  parseEvidenceReference,
  parseGlobalSchemaFingerprint,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeOverlayFingerprint,
  parseNodeProfileKey,
  parseOperationId,
  parseParamsHash,
  parseProfileLabel,
  parseStreamEpochId,
  parseStreamId,
  parseStreamOwnerId,
  parseTemporalTargetFingerprint,
  parseTemporalTargetId,
  parseTransactionFingerprint,
  parseTransactionId,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type ErrorCode,
  type EvidenceSource,
  type ParseResult,
} from "@defrastudio/domain";

import {
  createPreparedParameterAuthority,
  initializeSha256Service,
  validatePreparedParameterIdentity,
  type PreparedParameterAuthority,
  type PreparedParameterIdentity,
} from "./parameter-identity.ts";

import {
  createDefaultStreamBufferPolicy,
  createStreamBufferPolicy,
  defaultStreamApproximateByteLimit,
  defaultStreamEventApproximateByteLimit,
  defaultStreamItemLimit,
  inspectStreamLifecycleForDiagnostics,
  maximumRetainedStreamEpochsPerCoordinator,
  maximumStreamApproximateBytes,
  maximumStreamEventApproximateBytes,
  maximumStreamItems,
  StreamOwnershipCoordinator,
  type StartStreamInput,
  type StreamBufferPolicy,
  type StreamBufferPolicyInput,
  type StreamCleanupReceipt,
  type StreamCloseObservation,
  type StreamCloseContract,
  type StreamEffect,
  type StreamIngressLease,
  type StreamLease,
  type StreamOwnershipCoordinatorOptions,
} from "./stream-ownership.ts";

interface RequestStreamGoldenContract {
  readonly revision: string;
  readonly stream: {
    readonly browserWasmSubscription: "unavailable";
    readonly bufferDefaults: StreamBufferPolicyInput;
    readonly close: Readonly<Record<StreamCloseContract, readonly string[]>>;
    readonly transactionBoundSubscription: "unsupported";
  };
}

const goldenContract = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r03-request-stream-contract.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as RequestStreamGoldenContract;

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

function digest(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const source: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt: must(parseIsoInstant("2026-08-04T12:34:56.789Z")),
  provenance: "reported",
});

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  const base: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(digest("c"))),
      kind: "identified",
    },
    apiContract: evidence.known(
      must(parseApiContractRevision("api-v1")),
      source,
    ),
    capabilityContract: evidence.known(
      must(parseCapabilityContractRevision("cap-v1")),
      source,
    ),
    capabilityProfile: evidence.known(
      must(parseCapabilityProfileFingerprint(digest("e"))),
      source,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(digest("d"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(digest("f"))),
      },
      source,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("a"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("ctx-a")),
    mutationPolicy: "read-only",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(digest("1"))),
        status: "enabled",
      },
      source,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("b"))),
      source,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Toronto local node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
  };
  return createContextSnapshot({ ...base, ...overrides });
}

const sha256ServiceCreation = await initializeSha256Service({
  digest(input) {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});
assert.equal(sha256ServiceCreation.ok, true);
const sha256Service = sha256ServiceCreation.service;

function createParameterAuthority(): PreparedParameterAuthority {
  const creation = createPreparedParameterAuthority(sha256Service);
  assert.equal(creation.ok, true);
  return creation.authority;
}

async function prepareParameters(
  authority: PreparedParameterAuthority,
  selectedContext: ContextSnapshot,
  parameters: unknown = { includeInactive: false, limit: 50 },
): Promise<PreparedParameterIdentity> {
  const preparation = await authority.prepare(selectedContext, parameters);
  assert.equal(preparation.ok, true);
  return preparation.identity;
}

const parameterAuthority = createParameterAuthority();
const defaultParameters = await prepareParameters(
  parameterAuthority,
  context(),
);

function streamCoordinator(
  options: Omit<StreamOwnershipCoordinatorOptions, "parameterAuthority"> = {},
): StreamOwnershipCoordinator {
  return new StreamOwnershipCoordinator({
    ...options,
    parameterAuthority,
  });
}

function constructorWithoutParameterAuthorityDoesNotCompile(): void {
  // @ts-expect-error A stream coordinator cannot validate parameters without its issuing authority.
  const coordinator = new StreamOwnershipCoordinator();
  void coordinator;
}
void constructorWithoutParameterAuthorityDoesNotCompile;

function structurallyDistinctContexts(): readonly ContextSnapshot[] {
  return [
    context({ instanceId: must(parseContextInstanceId("ctx-b")) }),
    context({ revision: must(parseContextRevision(2)) }),
    context({
      profile: {
        environment: "development",
        key: must(parseNodeProfileKey("node-b")),
        label: must(parseProfileLabel("Toronto local node")),
      },
    }),
    context({
      endpoint: evidence.known(
        must(parseEndpointFingerprint(digest("3"))),
        source,
      ),
    }),
    context({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("3"))),
        source,
      ),
    }),
    context({ runtime: "hosted-direct" }),
    context({
      actor: {
        fingerprint: must(parseActorFingerprint(digest("3"))),
        kind: "identified",
      },
    }),
    context({
      credential: {
        fingerprint: must(parseCredentialFingerprint(digest("3"))),
        kind: "bound",
      },
    }),
    context({
      apiContract: evidence.known(
        must(parseApiContractRevision("api-v2")),
        source,
      ),
    }),
    context({
      capabilityContract: evidence.known(
        must(parseCapabilityContractRevision("cap-v2")),
        source,
      ),
    }),
    context({
      capabilityProfile: evidence.known(
        must(parseCapabilityProfileFingerprint(digest("3"))),
        source,
      ),
    }),
    context({
      dacAuthority: evidence.known(
        {
          backend: "sourcehub",
          fingerprint: must(parseDacAuthorityFingerprint(digest("3"))),
        },
        source,
      ),
    }),
    context({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("3"))),
          status: "disabled-temporarily",
        },
        source,
      ),
    }),
    context({
      transaction: {
        fingerprint: must(parseTransactionFingerprint(digest("3"))),
        id: must(parseTransactionId("opaque-transaction-b")),
        kind: "bound",
        mode: "read-only",
        serverBinding: "proved",
      },
    }),
    context({
      schema: {
        collectionVersionFingerprint: must(
          parseCollectionVersionFingerprint(digest("3")),
        ),
        collectionVersionId: must(parseCollectionVersionId("version-b")),
        globalSchemaFingerprint: must(
          parseGlobalSchemaFingerprint(digest("4")),
        ),
        kind: "selected",
        nodeOverlay: evidence.known(
          must(parseNodeOverlayFingerprint(digest("5"))),
          source,
        ),
      },
    }),
    context({
      temporal: {
        fingerprint: must(parseTemporalTargetFingerprint(digest("6"))),
        kind: "historical",
        targetId: must(parseTemporalTargetId("history-b")),
      },
    }),
    context({ mutationPolicy: "reviewed-mutations" }),
  ];
}

function policy(
  overrides: Partial<{
    approximateByteLimit: number;
    eventApproximateByteLimit: number;
    itemLimit: number;
    overflow: "drop-newest" | "pause-local";
  }> = {},
): StreamBufferPolicy {
  const result = createStreamBufferPolicy({
    approximateByteLimit: 100,
    eventApproximateByteLimit: 60,
    itemLimit: 2,
    overflow: "drop-newest",
    ...overrides,
  });
  assert.equal(result.ok, true);
  return result.value;
}

function startInput(
  closeContract: StreamCloseContract = "subscription-context-cancel",
  overrides: Partial<StartStreamInput> = {},
): StartStreamInput {
  return {
    bufferPolicy: policy(),
    closeContract,
    context: context(),
    epochId: must(parseStreamEpochId("epoch-1")),
    operation: must(parseOperationId("subscribe-users")),
    ownerId: must(parseStreamOwnerId("query-pane-1")),
    parameters: defaultParameters,
    retryPolicy: { kind: "never" },
    streamId: must(parseStreamId("stream-1")),
    ...overrides,
  };
}

function startAndOpen(
  coordinator: StreamOwnershipCoordinator,
  input = startInput(),
): {
  ingress: NonNullable<
    Extract<
      ReturnType<typeof coordinator.claimIngress>,
      { kind: "claimed" }
    >["ingress"]
  >;
  lease: Extract<
    ReturnType<typeof coordinator.start>,
    { kind: "started" }
  >["lease"];
} {
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");
  const claimed = coordinator.claimIngress(started.lease);
  assert.equal(claimed.kind, "claimed");
  assert.equal(
    coordinator.markOpen(claimed.ingress, input.context).kind,
    "transitioned",
  );
  return { ingress: claimed.ingress, lease: started.lease };
}

function effectKinds(effects: readonly StreamEffect[]): string[] {
  return effects.map(({ kind }) => kind);
}

function cleanupReceipt(
  lease: StreamLease,
  overrides: Partial<StreamCleanupReceipt> = {},
): StreamCleanupReceipt {
  return {
    closeContract: lease.closeContract,
    epochId: lease.epochId,
    evidence: must(parseEvidenceReference(digest("7"))),
    kind: "stream-cleanup",
    ownerId: lease.ownerId,
    streamId: lease.streamId,
    ...overrides,
  };
}

void test("stream buffer policies are bounded, exact, and immutable", () => {
  const defaults = createDefaultStreamBufferPolicy();
  assert.equal(goldenContract.revision, "r03-request-stream-v1");
  assert.deepEqual(
    {
      approximateByteLimit: defaults.approximateByteLimit,
      eventApproximateByteLimit: defaults.eventApproximateByteLimit,
      itemLimit: defaults.itemLimit,
      overflow: defaults.overflow,
    },
    goldenContract.stream.bufferDefaults,
  );
  assert.equal(defaults.itemLimit, defaultStreamItemLimit);
  assert.equal(
    defaults.approximateByteLimit,
    defaultStreamApproximateByteLimit,
  );
  assert.equal(
    defaults.eventApproximateByteLimit,
    defaultStreamEventApproximateByteLimit,
  );
  assert.equal(
    createStreamBufferPolicy({
      approximateByteLimit: 10,
      eventApproximateByteLimit: 11,
      itemLimit: 1,
      overflow: "drop-newest",
    }).ok,
    false,
  );
  assert.deepEqual(
    createStreamBufferPolicy({
      approximateByteLimit: 10,
      eventApproximateByteLimit: 5,
      itemLimit: 1,
      overflow: "invalid" as StreamBufferPolicyInput["overflow"],
    }),
    {
      error: { code: "invalid-overflow-policy", field: "overflow" },
      ok: false,
    },
  );
  for (const value of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(
      createStreamBufferPolicy({
        approximateByteLimit: 10,
        eventApproximateByteLimit: 5,
        itemLimit: value,
        overflow: "pause-local",
      }).ok,
      false,
    );
  }
  assert.equal(Object.isFrozen(policy()), true);
});

void test("stream admission validates and clones runtime policy inputs", () => {
  const coordinator = streamCoordinator();
  const mutablePolicy = {
    approximateByteLimit: 100,
    eventApproximateByteLimit: 60,
    itemLimit: 2,
    overflow: "drop-newest" as const,
  };

  assert.deepEqual(
    coordinator.start(
      startInput("invalid" as StreamCloseContract, {
        bufferPolicy: mutablePolicy as StreamBufferPolicy,
      }),
    ),
    { kind: "rejected", reason: "invalid-close-contract" },
  );
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        bufferPolicy: {
          ...mutablePolicy,
          itemLimit: 0,
        } as StreamBufferPolicy,
      }),
    ),
    { kind: "rejected", reason: "invalid-buffer-policy" },
  );
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        bufferPolicy: mutablePolicy as StreamBufferPolicy,
        retryPolicy: null as unknown as StartStreamInput["retryPolicy"],
      }),
    ),
    { kind: "rejected", reason: "invalid-retry-policy" },
  );

  const started = coordinator.start(
    startInput("transport-close", {
      bufferPolicy: mutablePolicy as StreamBufferPolicy,
    }),
  );
  assert.equal(started.kind, "started");
  mutablePolicy.itemLimit = 99;
  assert.equal(started.lease.bufferPolicy.itemLimit, 2);
  assert.equal(Object.isFrozen(started.lease.bufferPolicy), true);
});

void test("stream admission requires a live exact-context parameter identity without consuming ownership on rejection", async () => {
  const selectedContext = context();
  const released = await prepareParameters(
    parameterAuthority,
    selectedContext,
    { case: "released" },
  );
  assert.equal(parameterAuthority.release(released, selectedContext).ok, true);

  const foreignAuthority = createParameterAuthority();
  const foreign = await prepareParameters(foreignAuthority, selectedContext, {
    case: "foreign",
  });
  const wrongContext = await prepareParameters(
    parameterAuthority,
    context({ revision: must(parseContextRevision(2)) }),
    { case: "wrong-context" },
  );
  const copied = Object.freeze({
    ...defaultParameters,
  }) as PreparedParameterIdentity;
  const bareHash = must(parseParamsHash(digest("2")));

  const compileTimeBareHashRejection: StartStreamInput = {
    ...startInput("transport-close"),
    // @ts-expect-error A parsed digest is not an authority-issued parameter identity.
    parameters: bareHash,
  };
  void compileTimeBareHashRejection;
  const compileTimeCallerHashRejection: StartStreamInput = {
    ...startInput("transport-close"),
    // @ts-expect-error StartStreamInput has no caller-controlled paramsHash field.
    paramsHash: bareHash,
  };
  void compileTimeCallerHashRejection;

  const cases = [
    null as unknown as PreparedParameterIdentity,
    Object.freeze({}) as PreparedParameterIdentity,
    copied,
    released,
    foreign,
    wrongContext,
    bareHash as unknown as PreparedParameterIdentity,
  ] as const;

  for (const parameters of cases) {
    const coordinator = streamCoordinator();
    const invalidInput = startInput("transport-close", { parameters });
    assert.deepEqual(coordinator.start(invalidInput), {
      kind: "rejected",
      reason: "invalid-parameters",
    });
    assert.equal(coordinator.ownedCount, 0);

    const validInput = startInput("transport-close");
    const started = coordinator.start(validInput);
    assert.equal(started.kind, "started");
    assert.equal(started.lease.epochId, invalidInput.epochId);
    assert.equal(started.lease.generation, 1);
    const validation = validatePreparedParameterIdentity(
      parameterAuthority,
      defaultParameters,
      validInput.context,
    );
    assert.equal(validation.ok, true);
    assert.equal(started.lease.paramsHash, validation.metadata.hash);
    assert.equal(started.snapshot.paramsHash, validation.metadata.hash);
  }
});

void test("stream admission never invokes accessors and revalidates after proxy side effects", async () => {
  const selected = context();
  const accessorIdentity = await prepareParameters(
    parameterAuthority,
    selected,
    { case: "accessor-context" },
  );
  const accessorBase = startInput("transport-close", {
    context: selected,
    parameters: accessorIdentity,
  });
  let contextGetterCalls = 0;
  const accessorInput = { ...accessorBase } as unknown as Record<
    string,
    unknown
  >;
  Object.defineProperty(accessorInput, "context", {
    configurable: true,
    enumerable: true,
    get() {
      contextGetterCalls += 1;
      return contextGetterCalls === 1
        ? selected
        : context({ revision: must(parseContextRevision(2)) });
    },
  });
  const accessorCoordinator = streamCoordinator();
  assert.deepEqual(
    accessorCoordinator.start(accessorInput as unknown as StartStreamInput),
    { kind: "rejected", reason: "invalid-parameters" },
  );
  assert.equal(contextGetterCalls, 0);
  assert.equal(accessorCoordinator.ownedCount, 0);
  const accessorRecovery = accessorCoordinator.start(accessorBase);
  assert.equal(accessorRecovery.kind, "started");
  assert.equal(accessorRecovery.lease.generation, 1);

  const retryBase = startInput("transport-close");
  let retryGetterCalls = 0;
  const retryPolicy = {};
  Object.defineProperty(retryPolicy, "kind", {
    configurable: true,
    enumerable: true,
    get() {
      retryGetterCalls += 1;
      return "never";
    },
  });
  const retryCoordinator = streamCoordinator();
  assert.deepEqual(
    retryCoordinator.start({
      ...retryBase,
      retryPolicy,
    } as StartStreamInput),
    { kind: "rejected", reason: "invalid-retry-policy" },
  );
  assert.equal(retryGetterCalls, 0);
  assert.equal(retryCoordinator.start(retryBase).kind, "started");

  const bufferBase = startInput("transport-close");
  let bufferGetterCalls = 0;
  const bufferPolicy = {
    approximateByteLimit: 100,
    eventApproximateByteLimit: 60,
    overflow: "drop-newest",
  };
  Object.defineProperty(bufferPolicy, "itemLimit", {
    configurable: true,
    enumerable: true,
    get() {
      bufferGetterCalls += 1;
      return 2;
    },
  });
  const bufferCoordinator = streamCoordinator();
  assert.deepEqual(
    bufferCoordinator.start({
      ...bufferBase,
      bufferPolicy,
    } as unknown as StartStreamInput),
    { kind: "rejected", reason: "invalid-buffer-policy" },
  );
  assert.equal(bufferGetterCalls, 0);
  assert.equal(bufferCoordinator.start(bufferBase).kind, "started");

  const ignoredExtraBase = startInput("transport-close");
  let ignoredExtraGetterCalls = 0;
  const ignoredExtraInput = { ...ignoredExtraBase } as StartStreamInput & {
    readonly rawPayload?: unknown;
  };
  Object.defineProperty(ignoredExtraInput, "rawPayload", {
    configurable: true,
    enumerable: true,
    get() {
      ignoredExtraGetterCalls += 1;
      throw new Error("ignored raw payload getter must not run");
    },
  });
  const ignoredExtraCoordinator = streamCoordinator();
  assert.equal(
    ignoredExtraCoordinator.start(ignoredExtraInput).kind,
    "started",
  );
  assert.equal(ignoredExtraGetterCalls, 0);

  const releaseAuthority = createParameterAuthority();
  const releaseIdentity = await prepareParameters(releaseAuthority, selected, {
    case: "release-during-capture",
  });
  const releaseBase = startInput("transport-close", {
    context: selected,
    parameters: releaseIdentity,
  });
  let released = false;
  const releaseProxy = new Proxy(releaseBase, {
    getOwnPropertyDescriptor(target, property) {
      if (property === "parameters" && !released) {
        released = true;
        assert.equal(
          releaseAuthority.release(releaseIdentity, selected).ok,
          true,
        );
      }
      return Reflect.getOwnPropertyDescriptor(target, property);
    },
  });
  const releaseCoordinator = new StreamOwnershipCoordinator({
    parameterAuthority: releaseAuthority,
  });
  assert.deepEqual(releaseCoordinator.start(releaseProxy), {
    kind: "rejected",
    reason: "invalid-parameters",
  });
  assert.equal(releaseCoordinator.ownedCount, 0);
  const replacement = await prepareParameters(releaseAuthority, selected, {
    case: "replacement-after-release",
  });
  const releaseRecovery = releaseCoordinator.start({
    ...releaseBase,
    parameters: replacement,
  });
  assert.equal(releaseRecovery.kind, "started");
  assert.equal(releaseRecovery.lease.generation, 1);

  const disposeAuthority = createParameterAuthority();
  const disposeIdentity = await prepareParameters(disposeAuthority, selected, {
    case: "dispose-during-capture",
  });
  const disposeBase = startInput("transport-close", {
    context: selected,
    parameters: disposeIdentity,
  });
  let disposed = false;
  const disposeProxy = new Proxy(disposeBase, {
    getOwnPropertyDescriptor(target, property) {
      if (property === "parameters" && !disposed) {
        disposed = true;
        disposeAuthority.dispose();
      }
      return Reflect.getOwnPropertyDescriptor(target, property);
    },
  });
  const disposeCoordinator = new StreamOwnershipCoordinator({
    parameterAuthority: disposeAuthority,
  });
  assert.deepEqual(disposeCoordinator.start(disposeProxy), {
    kind: "rejected",
    reason: "invalid-parameters",
  });
  assert.equal(disposeCoordinator.ownedCount, 0);
  assert.deepEqual(disposeCoordinator.start(disposeBase), {
    kind: "rejected",
    reason: "invalid-parameters",
  });
});

void test("stream posture and policy precedence survive forged parameters without consuming ownership", () => {
  const forged = Object.freeze({}) as PreparedParameterIdentity;
  const cases = [
    {
      input: startInput("invalid" as StreamCloseContract, {
        parameters: forged,
      }),
      reason: "invalid-close-contract",
    },
    {
      input: startInput("transport-close", {
        parameters: forged,
        retryPolicy: null as unknown as StartStreamInput["retryPolicy"],
      }),
      reason: "invalid-retry-policy",
    },
    {
      input: startInput("transport-close", {
        bufferPolicy: {
          approximateByteLimit: 100,
          eventApproximateByteLimit: 60,
          itemLimit: 0,
          overflow: "drop-newest",
        } as StreamBufferPolicy,
        parameters: forged,
      }),
      reason: "invalid-buffer-policy",
    },
  ] as const;
  for (const testCase of cases) {
    const coordinator = streamCoordinator();
    assert.deepEqual(coordinator.start(testCase.input), {
      kind: "rejected",
      reason: testCase.reason,
    });
    assert.equal(coordinator.ownedCount, 0);
    const accepted = coordinator.start(startInput("transport-close"));
    assert.equal(accepted.kind, "started");
    assert.equal(accepted.lease.generation, 1);
  }
});

void test("one owner and one ingress capability control an epoch", () => {
  const coordinator = streamCoordinator();
  const input = startInput();
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");
  assert.equal(Object.isFrozen(started.lease), true);
  assert.equal(Object.isFrozen(started.snapshot), true);
  assert.equal(Object.isFrozen(started.snapshot.buffer), true);

  assert.deepEqual(coordinator.start(input), {
    kind: "rejected",
    reason: "duplicate-epoch",
  });
  const occupied = coordinator.start(
    startInput("transport-close", {
      epochId: must(parseStreamEpochId("epoch-2")),
    }),
  );
  assert.deepEqual(occupied, { kind: "rejected", reason: "owner-busy" });

  const claimed = coordinator.claimIngress(started.lease);
  assert.equal(claimed.kind, "claimed");
  assert.deepEqual(coordinator.claimIngress(started.lease), {
    kind: "rejected",
    reason: "already-claimed",
  });
});

void test("retained epoch lifetime limits validate constructor boundaries", () => {
  for (const maximumRetainedEpochs of [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    maximumRetainedStreamEpochsPerCoordinator + 1,
  ]) {
    assert.throws(() => streamCoordinator({ maximumRetainedEpochs }), {
      message: `The retained stream-epoch limit must be a positive safe integer no greater than ${String(maximumRetainedStreamEpochsPerCoordinator)}.`,
      name: "TypeError",
    });
  }

  const maximum = streamCoordinator({
    maximumRetainedEpochs: maximumRetainedStreamEpochsPerCoordinator,
  });
  assert.equal(maximum.start(startInput()).kind, "started");
});

void test("stream accounting ceilings validate constructor boundaries", () => {
  for (const maximumAccountingValue of [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    assert.throws(() => streamCoordinator({ maximumAccountingValue }), {
      message: "The stream accounting ceiling must be a positive safe integer.",
      name: "TypeError",
    });
  }

  const maximum = streamCoordinator({
    maximumAccountingValue: Number.MAX_SAFE_INTEGER,
  });
  assert.equal(maximum.start(startInput()).kind, "started");
});

void test("retained epoch exhaustion is lifetime-bounded and duplicate-first", () => {
  const coordinator = streamCoordinator({
    maximumRetainedEpochs: 1,
  });
  const first = coordinator.start(startInput("transport-close"));
  assert.equal(first.kind, "started");

  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        ownerId: must(parseStreamOwnerId("query-pane-duplicate-probe")),
        streamId: must(parseStreamId("stream-duplicate-probe")),
      }),
    ),
    { kind: "rejected", reason: "duplicate-epoch" },
  );
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId("epoch-over-lifetime-cap")),
        ownerId: must(parseStreamOwnerId("query-pane-over-lifetime-cap")),
        streamId: must(parseStreamId("stream-over-lifetime-cap")),
      }),
    ),
    { kind: "rejected", reason: "coordinator-capacity-exhausted" },
  );

  assert.equal(coordinator.stop(first.lease).kind, "stopping");
  assert.equal(
    coordinator.confirmCleanup(first.lease, cleanupReceipt(first.lease)).kind,
    "confirmed",
  );
  assert.equal(coordinator.ownedCount, 0);
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId("epoch-after-release-at-cap")),
      }),
    ),
    { kind: "rejected", reason: "coordinator-capacity-exhausted" },
  );
});

void test("reconnect capacity exhaustion is atomic and locally stoppable", () => {
  const coordinator = streamCoordinator({
    maximumRetainedEpochs: 1,
  });
  const input = startInput("upstream-handle-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.equal(
    coordinator.markRetryWaiting(
      ingress,
      input.context,
      must(parseErrorCode("transport_lost")),
      cleanupReceipt(lease),
    ).kind,
    "waiting",
  );

  assert.deepEqual(
    coordinator.reconnect(
      lease,
      must(parseStreamEpochId("epoch-reconnect-over-lifetime-cap")),
      input.context,
    ),
    { kind: "rejected", reason: "coordinator-capacity-exhausted" },
  );
  const unchanged = coordinator.snapshot(lease);
  assert.notEqual(unchanged, undefined);
  if (unchanged === undefined) throw new Error("missing retained stream");
  assert.equal(unchanged.epochId, lease.epochId);
  assert.equal(unchanged.epochNumber, 1);
  assert.equal(unchanged.phase, "retry-wait");
  assert.equal(unchanged.cleanupConfirmed, true);
  assert.equal(unchanged.buffer.gapped, true);
  assert.equal(coordinator.ownedCount, 1);

  const stopped = coordinator.stop(lease);
  assert.equal(stopped.kind, "stopping");
  assert.deepEqual(effectKinds(stopped.effects), [
    "discard-protected-buffer",
    "detach-stream",
  ]);
  assert.equal(stopped.snapshot.phase, "closed");
  assert.equal(stopped.snapshot.cleanupConfirmed, true);
  assert.equal(coordinator.ownedCount, 0);
  assert.equal(coordinator.stop(lease).kind, "duplicate");
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId("epoch-same-coordinator-exhausted")),
      }),
    ),
    { kind: "rejected", reason: "coordinator-capacity-exhausted" },
  );

  const freshCoordinator = streamCoordinator({
    maximumRetainedEpochs: 1,
  });
  const reused = freshCoordinator.start(
    startInput("transport-close", {
      epochId: must(parseStreamEpochId("epoch-reused-after-cap")),
      ownerId: lease.ownerId,
      streamId: lease.streamId,
    }),
  );
  assert.equal(reused.kind, "started");
  assert.equal(reused.lease.ownerId, lease.ownerId);
  assert.equal(reused.lease.streamId, lease.streamId);
});

void test("one logical stream id is exclusive across owners and epochs", () => {
  const coordinator = streamCoordinator();
  const first = coordinator.start(startInput("detach-only"));
  assert.equal(first.kind, "started");

  const competing = startInput("transport-close", {
    epochId: must(parseStreamEpochId("epoch-competing")),
    ownerId: must(parseStreamOwnerId("query-pane-competing")),
  });
  assert.deepEqual(coordinator.start(competing), {
    kind: "rejected",
    reason: "stream-busy",
  });

  assert.equal(coordinator.stop(first.lease).kind, "stopping");
  assert.deepEqual(coordinator.start(competing), {
    kind: "rejected",
    reason: "stream-cleanup-unconfirmed",
  });
  assert.equal(
    coordinator.confirmCleanup(first.lease, cleanupReceipt(first.lease)).kind,
    "confirmed",
  );

  const reused = coordinator.start(competing);
  assert.equal(reused.kind, "started");
  assert.equal(reused.lease.streamId, first.lease.streamId);
  assert.notEqual(reused.lease.ownerId, first.lease.ownerId);
  assert.notEqual(reused.lease.epochId, first.lease.epochId);
});

void test("browser WASM subscriptions reject before claiming ownership", () => {
  const coordinator = streamCoordinator();
  const browserInput = startInput("transport-close", {
    context: context({ runtime: "browser-wasm" }),
    parameters: Object.freeze({}) as PreparedParameterIdentity,
  });
  assert.deepEqual(coordinator.start(browserInput), {
    kind: "rejected",
    reason: "browser-wasm-subscription-unavailable",
  });
  assert.equal(coordinator.ownedCount, 0);

  const nativeInput = startInput("transport-close");
  const started = coordinator.start(nativeInput);
  assert.equal(started.kind, "started");
  assert.equal(started.lease.epochId, browserInput.epochId);
});

void test("explicit transaction-bound subscriptions fail closed", () => {
  assert.equal(
    goldenContract.stream.transactionBoundSubscription,
    "unsupported",
  );
  assert.equal(goldenContract.stream.browserWasmSubscription, "unavailable");
  const coordinator = streamCoordinator();
  const transactionContext = context({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("8"))),
      id: must(parseTransactionId("raw-txn-1")),
      kind: "bound",
      mode: "read-only",
      serverBinding: "proved",
    },
  });
  assert.deepEqual(
    coordinator.start(
      startInput("subscription-context-cancel", {
        context: transactionContext,
        parameters: Object.freeze({}) as PreparedParameterIdentity,
      }),
    ),
    {
      kind: "rejected",
      reason: "transaction-bound-stream-unsupported",
    },
  );
  assert.equal(coordinator.ownedCount, 0);
  const native = coordinator.start(startInput("subscription-context-cancel"));
  assert.equal(native.kind, "started");
  assert.equal(native.lease.generation, 1);
});

void test("context changes revoke publication before cleanup", () => {
  const coordinator = streamCoordinator();
  const { ingress, lease } = startAndOpen(coordinator);
  const stale = coordinator.admitEvent(
    ingress,
    context({ revision: must(parseContextRevision(2)) }),
    12,
  );
  assert.equal(stale.kind, "suppressed");
  assert.equal(stale.reason, "stale-context");
  assert.deepEqual(effectKinds(stale.effects), [
    "discard-protected-buffer",
    "detach-stream",
    "cancel-stream-context",
    "start-drain",
  ]);
  assert.equal(coordinator.snapshot(lease)?.phase, "draining");
  assert.deepEqual(coordinator.admitEvent(ingress, context(), 1), {
    kind: "rejected",
    reason: "stream-not-open",
  });
});

void test("every modeled structural context axis suppresses stream events", () => {
  const original = context();
  for (const changed of structurallyDistinctContexts()) {
    const coordinator = streamCoordinator();
    const input = startInput("subscription-context-cancel", {
      context: original,
    });
    const { ingress } = startAndOpen(coordinator, input);
    const stale = coordinator.admitEvent(ingress, changed, 1);
    assert.equal(stale.kind, "suppressed");
    assert.equal(stale.reason, "stale-context");
    assert.deepEqual(effectKinds(stale.effects), [
      "discard-protected-buffer",
      "detach-stream",
      "cancel-stream-context",
      "start-drain",
    ]);
  }
});

void test("every close contract emits one truthful idempotent cleanup plan", () => {
  const cases = Object.entries(
    goldenContract.stream.close,
  ) as readonly (readonly [StreamCloseContract, readonly string[]])[];

  for (const [contract, expected] of cases) {
    const coordinator = streamCoordinator();
    const input = startInput(contract, {
      epochId: must(parseStreamEpochId(`epoch-${contract}`)),
    });
    const { lease } = startAndOpen(coordinator, input);
    const first = coordinator.stop(lease);
    assert.equal(first.kind, "stopping");
    assert.deepEqual(effectKinds(first.effects), expected);
    for (const effect of first.effects)
      assert.equal(Object.isFrozen(effect), true);
    assert.equal(Object.isFrozen(first.effects), true);
    assert.equal(coordinator.stop(lease).kind, "duplicate");
  }
});

void test("public stop ignores forged causes and records only user-stop", () => {
  const forgedReasons: readonly unknown[] = [
    "invalid-stop",
    "",
    {},
    "Bearer raw-token-secret",
  ];

  for (const phase of ["open", "retry-wait"] as const) {
    for (const forgedReason of forgedReasons) {
      const coordinator = streamCoordinator();
      const input = startInput("upstream-handle-close", {
        retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
      });
      const { ingress, lease } = startAndOpen(coordinator, input);
      if (phase === "retry-wait") {
        assert.equal(
          coordinator.markRetryWaiting(
            ingress,
            input.context,
            must(parseErrorCode("transport_lost")),
            cleanupReceipt(lease),
          ).kind,
          "waiting",
        );
      }

      const stopFromUntypedCaller = coordinator.stop.bind(coordinator) as (
        target: typeof lease,
        untrustedCause: unknown,
      ) => ReturnType<typeof coordinator.stop>;
      const stopped = stopFromUntypedCaller(lease, forgedReason);
      assert.equal(stopped.kind, "stopping");
      assert.deepEqual(
        effectKinds(stopped.effects),
        phase === "open"
          ? [
              "discard-protected-buffer",
              "detach-stream",
              "close-upstream-handle",
              "start-drain",
            ]
          : ["discard-protected-buffer", "detach-stream"],
      );
      for (const effect of stopped.effects) {
        assert.equal(effect.reason, "user-stop");
      }
      assert.doesNotMatch(JSON.stringify(stopped), /raw-token-secret/);
      assert.equal(coordinator.stop(lease).kind, "duplicate");
    }
  }
});

void test("unconfirmed cleanup quarantines owner reuse until typed proof", () => {
  const coordinator = streamCoordinator();
  const input = startInput("detach-only");
  const { lease } = startAndOpen(coordinator, input);
  assert.equal(coordinator.stop(lease).kind, "stopping");
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId("epoch-next")),
      }),
    ),
    { kind: "rejected", reason: "owner-cleanup-unconfirmed" },
  );
  assert.deepEqual(
    coordinator.confirmCleanup(
      lease,
      cleanupReceipt(lease, {
        epochId: must(parseStreamEpochId("epoch-wrong-proof")),
      }),
    ),
    { kind: "rejected", reason: "receipt-mismatch" },
  );
  assert.equal(coordinator.ownedCount, 1);
  assert.equal(
    coordinator.confirmCleanup(lease, cleanupReceipt(lease)).kind,
    "confirmed",
  );
  const restarted = coordinator.start(
    startInput("transport-close", {
      epochId: must(parseStreamEpochId("epoch-after-proof")),
    }),
  );
  assert.equal(restarted.kind, "started");
  assert.equal(restarted.lease.generation, 2);
});

void test("event admission enforces item, byte, and per-event caps", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    bufferPolicy: policy(),
  });
  const { ingress } = startAndOpen(coordinator, input);
  const first = coordinator.admitEvent(ingress, input.context, 40);
  const second = coordinator.admitEvent(ingress, input.context, 60);
  assert.equal(first.kind, "admitted");
  assert.equal(second.kind, "admitted");
  const full = coordinator.admitEvent(ingress, input.context, 1);
  assert.equal(full.kind, "dropped");
  assert.equal(full.reason, "total-capacity");
  assert.equal(full.snapshot.buffer.retainedItems, 2);
  assert.equal(full.snapshot.buffer.retainedApproximateBytes, 100);
  assert.equal(full.snapshot.buffer.droppedItems, 1);
  assert.equal(full.snapshot.buffer.gapped, true);
  assert.equal(coordinator.releaseEvent(first.token).kind, "released");
  assert.equal(coordinator.releaseEvent(first.token).kind, "ignored");
  const overEvent = coordinator.admitEvent(ingress, input.context, 61);
  assert.equal(overEvent.kind, "dropped");
  assert.equal(overEvent.reason, "event-too-large");
});

void test("bounded admission corpus preserves counters and overflow semantics", () => {
  const cases = [
    {
      droppedApproximateBytes: 142,
      droppedItems: 2,
      expected: ["admitted", "admitted", "dropped", "admitted"],
      overflow: "drop-newest" as const,
      retainedApproximateBytes: 40,
      retainedItems: 2,
      sizes: [0, 60, 41, 40],
    },
    {
      droppedApproximateBytes: 182,
      droppedItems: 3,
      expected: ["admitted", "admitted", "dropped", "dropped"],
      overflow: "pause-local" as const,
      retainedApproximateBytes: 0,
      retainedItems: 1,
      sizes: [0, 60, 41, 40],
    },
  ] as const;

  for (const corpus of cases) {
    const coordinator = streamCoordinator();
    const input = startInput("transport-close", {
      bufferPolicy: policy({ overflow: corpus.overflow }),
    });
    const { ingress, lease } = startAndOpen(coordinator, input);
    const retained: Extract<
      ReturnType<typeof coordinator.admitEvent>,
      { readonly kind: "admitted" }
    >["token"][] = [];

    for (const [index, size] of corpus.sizes.entries()) {
      if (index === 3) {
        const token = retained.at(1);
        assert.notEqual(token, undefined);
        if (token === undefined) throw new Error("missing retained token");
        assert.equal(coordinator.releaseEvent(token).kind, "released");
      }
      const result = coordinator.admitEvent(ingress, input.context, size);
      assert.equal(result.kind, corpus.expected[index]);
      if (result.kind === "admitted") retained.push(result.token);
    }

    assert.equal(
      coordinator.snapshot(lease)?.buffer.retainedItems,
      corpus.retainedItems,
    );

    const final = coordinator.admitEvent(ingress, input.context, 101);
    assert.equal(final.kind, "dropped");
    assert.equal(final.snapshot.buffer.droppedItems, corpus.droppedItems);
    assert.equal(
      final.snapshot.buffer.droppedApproximateBytes,
      corpus.droppedApproximateBytes,
    );
    assert.equal(final.snapshot.buffer.gapped, true);
    assert.equal(final.snapshot.buffer.retainedItems, corpus.retainedItems);
    assert.equal(
      final.snapshot.buffer.retainedApproximateBytes,
      corpus.retainedApproximateBytes,
    );
  }
});

void test("event size boundary corpus rejects malformed sizes and accounts limits", () => {
  const malformed = [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY];
  for (const size of malformed) {
    const coordinator = streamCoordinator();
    const input = startInput("transport-close");
    const { ingress } = startAndOpen(coordinator, input);
    assert.deepEqual(coordinator.admitEvent(ingress, input.context, size), {
      kind: "rejected",
      reason: "event-size-invalid",
    });
  }

  for (const size of [0, 1, 59, 60, 61, 100, 101]) {
    const coordinator = streamCoordinator();
    const input = startInput("transport-close");
    const { ingress } = startAndOpen(coordinator, input);
    const result = coordinator.admitEvent(ingress, input.context, size);
    assert.equal(result.kind, size <= 60 ? "admitted" : "dropped");
    if (result.kind === "admitted") {
      assert.equal(result.snapshot.buffer.retainedItems, 1);
      assert.equal(result.snapshot.buffer.retainedApproximateBytes, size);
      assert.equal(coordinator.releaseEvent(result.token).kind, "released");
    } else {
      assert.equal(result.reason, "event-too-large");
      assert.equal(result.snapshot.buffer.droppedItems, 1);
      assert.equal(result.snapshot.buffer.droppedApproximateBytes, size);
    }
  }
});

void test("local pause keeps draining by dropping and accounting events", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    bufferPolicy: policy({ overflow: "pause-local" }),
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.equal(
    coordinator.pauseLocal(lease, input.context).kind,
    "transitioned",
  );
  const dropped = coordinator.admitEvent(ingress, input.context, 10);
  assert.equal(dropped.kind, "dropped");
  assert.equal(dropped.reason, "local-pause");
  assert.equal(dropped.snapshot.phase, "paused-local");
  assert.equal(dropped.snapshot.buffer.droppedItems, 1);
  assert.equal(dropped.snapshot.buffer.gapped, true);
  assert.equal(
    coordinator.resumeLocal(lease, input.context).kind,
    "transitioned",
  );
  assert.equal(
    coordinator.admitEvent(ingress, input.context, 10).kind,
    "admitted",
  );
});

void test("hard buffer limits keep drop accounting arithmetic bounded", () => {
  const exactMaximum = createStreamBufferPolicy({
    approximateByteLimit: maximumStreamApproximateBytes,
    eventApproximateByteLimit: maximumStreamEventApproximateBytes,
    itemLimit: maximumStreamItems,
    overflow: "drop-newest",
  });
  assert.equal(exactMaximum.ok, true);
  assert.equal(
    exactMaximum.value.approximateByteLimit,
    maximumStreamApproximateBytes,
  );
  assert.equal(
    exactMaximum.value.eventApproximateByteLimit,
    maximumStreamEventApproximateBytes,
  );
  assert.equal(exactMaximum.value.itemLimit, maximumStreamItems);

  assert.deepEqual(
    createStreamBufferPolicy({
      approximateByteLimit: maximumStreamApproximateBytes + 1,
      eventApproximateByteLimit: maximumStreamEventApproximateBytes,
      itemLimit: maximumStreamItems,
      overflow: "drop-newest",
    }),
    {
      error: { code: "exceeds-hard-limit", field: "approximateByteLimit" },
      ok: false,
    },
  );
  assert.deepEqual(
    createStreamBufferPolicy({
      approximateByteLimit: maximumStreamApproximateBytes,
      eventApproximateByteLimit: maximumStreamEventApproximateBytes + 1,
      itemLimit: maximumStreamItems,
      overflow: "drop-newest",
    }),
    {
      error: {
        code: "exceeds-hard-limit",
        field: "eventApproximateByteLimit",
      },
      ok: false,
    },
  );
  assert.deepEqual(
    createStreamBufferPolicy({
      approximateByteLimit: maximumStreamApproximateBytes,
      eventApproximateByteLimit: maximumStreamEventApproximateBytes,
      itemLimit: maximumStreamItems + 1,
      overflow: "drop-newest",
    }),
    {
      error: { code: "exceeds-hard-limit", field: "itemLimit" },
      ok: false,
    },
  );

  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    bufferPolicy: policy({
      approximateByteLimit: maximumStreamApproximateBytes,
      eventApproximateByteLimit: maximumStreamEventApproximateBytes,
      itemLimit: 1,
    }),
  });
  const { ingress } = startAndOpen(coordinator, input);
  assert.equal(
    coordinator.admitEvent(
      ingress,
      input.context,
      maximumStreamEventApproximateBytes,
    ).kind,
    "admitted",
  );
  const dropped = coordinator.admitEvent(
    ingress,
    input.context,
    maximumStreamEventApproximateBytes,
  );
  assert.equal(dropped.kind, "dropped");
  assert.equal(dropped.snapshot.buffer.droppedItems, 1);
  assert.equal(
    dropped.snapshot.buffer.droppedApproximateBytes,
    maximumStreamEventApproximateBytes,
  );
});

void test("drop-accounting exhaustion fails closed with one cleanup plan", () => {
  const coordinator = streamCoordinator({
    maximumAccountingValue: 3,
  });
  const input = startInput("upstream-handle-close", {
    bufferPolicy: policy({ itemLimit: 1 }),
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  const retained = coordinator.admitEvent(ingress, input.context, 1);
  assert.equal(retained.kind, "admitted");
  const firstDrop = coordinator.admitEvent(ingress, input.context, 2);
  assert.equal(firstDrop.kind, "dropped");
  assert.equal(firstDrop.snapshot.buffer.droppedItems, 1);
  assert.equal(firstDrop.snapshot.buffer.droppedApproximateBytes, 2);

  const exhausted = coordinator.admitEvent(ingress, input.context, 2);
  assert.equal(exhausted.kind, "failed-closed");
  assert.equal(exhausted.reason, "counter-exhausted");
  assert.equal("token" in exhausted, false);
  assert.equal(exhausted.snapshot.buffer.gapped, true);
  assert.equal(exhausted.snapshot.buffer.retainedItems, 0);
  assert.equal(exhausted.snapshot.buffer.retainedApproximateBytes, 0);
  assert.deepEqual(effectKinds(exhausted.effects), [
    "discard-protected-buffer",
    "detach-stream",
    "close-upstream-handle",
    "start-drain",
  ]);
  for (const effect of exhausted.effects) {
    assert.equal(effect.reason, "counter-exhausted");
  }
  assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-not-open",
  });
  assert.equal(coordinator.stop(lease).kind, "duplicate");
  assert.deepEqual(coordinator.releaseEvent(retained.token), {
    kind: "ignored",
    reason: "already-released",
  });
});

void test("event ordinal exhaustion fails closed with one cleanup plan", () => {
  const coordinator = streamCoordinator({
    maximumAccountingValue: 1,
  });
  const input = startInput("upstream-handle-close");
  const { ingress, lease } = startAndOpen(coordinator, input);
  const first = coordinator.admitEvent(ingress, input.context, 1);
  assert.equal(first.kind, "admitted");
  assert.equal(coordinator.releaseEvent(first.token).kind, "released");

  const exhausted = coordinator.admitEvent(ingress, input.context, 1);
  assert.equal(exhausted.kind, "failed-closed");
  assert.equal(exhausted.reason, "ordinal-exhausted");
  assert.equal("token" in exhausted, false);
  assert.equal(exhausted.snapshot.buffer.gapped, true);
  assert.equal(exhausted.snapshot.buffer.retainedItems, 0);
  assert.equal(exhausted.snapshot.buffer.retainedApproximateBytes, 0);
  assert.deepEqual(effectKinds(exhausted.effects), [
    "discard-protected-buffer",
    "detach-stream",
    "close-upstream-handle",
    "start-drain",
  ]);
  for (const effect of exhausted.effects) {
    assert.equal(effect.reason, "counter-exhausted");
  }
  assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-not-open",
  });
  assert.equal(coordinator.stop(lease).kind, "duplicate");
});

void test("manual reconnect mints a new epoch and permanently records a gap", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  const code = must(parseErrorCode("transport_lost"));
  assert.deepEqual(
    coordinator.markRetryWaiting(
      ingress,
      input.context,
      code,
      cleanupReceipt(lease, {
        epochId: must(parseStreamEpochId("epoch-wrong-retry-proof")),
      }),
    ),
    { kind: "rejected", reason: "receipt-mismatch" },
  );
  const waiting = coordinator.markRetryWaiting(
    ingress,
    input.context,
    code,
    cleanupReceipt(lease),
  );
  assert.equal(waiting.kind, "waiting");
  assert.equal(waiting.snapshot.phase, "retry-wait");
  assert.equal(waiting.snapshot.cleanupConfirmed, true);
  assert.equal(waiting.snapshot.buffer.gapped, true);

  const reconnected = coordinator.reconnect(
    lease,
    must(parseStreamEpochId("epoch-2")),
    input.context,
  );
  assert.equal(reconnected.kind, "reconnected");
  assert.equal(reconnected.snapshot.epochNumber, 2);
  assert.equal(reconnected.snapshot.cleanupConfirmed, false);
  assert.equal(reconnected.snapshot.buffer.gapped, true);
  assert.equal(coordinator.snapshot(lease), undefined);
  assert.deepEqual(coordinator.claimIngress(lease), {
    kind: "rejected",
    reason: "stream-terminal",
  });
  const nextIngress = coordinator.claimIngress(reconnected.lease);
  assert.equal(nextIngress.kind, "claimed");
  const epochLimited = coordinator.markRetryWaiting(
    nextIngress.ingress,
    input.context,
    code,
    cleanupReceipt(reconnected.lease),
  );
  assert.equal(epochLimited.kind, "closed");
  assert.equal(epochLimited.reason, "epoch-limit-reached");
  assert.deepEqual(effectKinds(epochLimited.effects), [
    "discard-protected-buffer",
    "detach-stream",
  ]);
  assert.equal(epochLimited.snapshot.cleanupConfirmed, true);
  assert.equal(coordinator.ownedCount, 0);
});

void test("post-admission release keeps reconnect correlation without re-dispatching parameters", async () => {
  const selected = context();
  const parameters = await prepareParameters(parameterAuthority, selected, {
    filter: "Bearer raw-reconnect-secret",
  });
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    context: selected,
    parameters,
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  const correlationHash = lease.paramsHash;
  assert.deepEqual(parameterAuthority.release(parameters, selected), {
    ok: true,
    value: true,
  });

  const waiting = coordinator.markRetryWaiting(
    ingress,
    selected,
    must(parseErrorCode("transport_lost")),
    cleanupReceipt(lease),
  );
  assert.equal(waiting.kind, "waiting");
  const reconnected = coordinator.reconnect(
    lease,
    must(parseStreamEpochId("epoch-after-parameter-release")),
    selected,
  );
  assert.equal(reconnected.kind, "reconnected");
  assert.equal(reconnected.lease.paramsHash, correlationHash);
  assert.equal(reconnected.snapshot.paramsHash, correlationHash);
  assert.doesNotMatch(JSON.stringify(reconnected), /raw-reconnect-secret/);
});

void test("exact retry cleanup closes safely when retry is not permitted", () => {
  for (const reason of [
    "epoch-limit-reached",
    "invalid-error-code",
    "retry-disabled",
  ] as const) {
    const coordinator = streamCoordinator();
    const input = startInput("upstream-handle-close", {
      retryPolicy:
        reason === "retry-disabled"
          ? { kind: "never" }
          : {
              kind: "bounded-manual",
              maximumEpochs: reason === "epoch-limit-reached" ? 2 : 3,
            },
    });
    const opened = startAndOpen(coordinator, input);
    let activeIngress: StreamIngressLease = opened.ingress;
    let activeLease = opened.lease;

    if (reason === "epoch-limit-reached") {
      assert.equal(
        coordinator.markRetryWaiting(
          activeIngress,
          input.context,
          must(parseErrorCode("transport_lost")),
          cleanupReceipt(activeLease),
        ).kind,
        "waiting",
      );
      const reconnected = coordinator.reconnect(
        activeLease,
        must(parseStreamEpochId("epoch-limit-final")),
        input.context,
      );
      assert.equal(reconnected.kind, "reconnected");
      activeLease = reconnected.lease;
      const claimed = coordinator.claimIngress(activeLease);
      assert.equal(claimed.kind, "claimed");
      activeIngress = claimed.ingress;
      assert.equal(
        coordinator.markOpen(activeIngress, input.context).kind,
        "transitioned",
      );
    }

    const code =
      reason === "invalid-error-code"
        ? ("bad\ncode" as ErrorCode)
        : must(parseErrorCode("transport_lost"));
    const closed = coordinator.markRetryWaiting(
      activeIngress,
      input.context,
      code,
      cleanupReceipt(activeLease),
    );
    assert.equal(closed.kind, "closed");
    assert.equal(closed.reason, reason);
    assert.deepEqual(effectKinds(closed.effects), [
      "discard-protected-buffer",
      "detach-stream",
    ]);
    for (const effect of closed.effects) {
      assert.equal(effect.reason, "retry-not-permitted");
    }
    assert.equal(closed.snapshot.phase, "closed");
    assert.equal(closed.snapshot.cleanupConfirmed, true);
    assert.equal(closed.snapshot.buffer.gapped, true);
    assert.equal(closed.snapshot.terminalReason, "cleanup-confirmed");
    assert.equal(coordinator.ownedCount, 0);
    assert.equal(coordinator.stop(activeLease).kind, "duplicate");
    assert.deepEqual(
      coordinator.markRetryWaiting(
        activeIngress,
        input.context,
        must(parseErrorCode("transport_lost")),
        cleanupReceipt(activeLease),
      ),
      { kind: "rejected", reason: "stream-terminal" },
    );

    const reused = coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId(`epoch-reuse-${reason}`)),
        ownerId: activeLease.ownerId,
        streamId: activeLease.streamId,
      }),
    );
    assert.equal(reused.kind, "started");
    assert.equal(reused.lease.ownerId, activeLease.ownerId);
    assert.equal(reused.lease.streamId, activeLease.streamId);
    assert.equal(reused.lease.generation, 2);
  }
});

void test("stale retry accepts exact cleanup truth without closing upstream twice", () => {
  const coordinator = streamCoordinator();
  const input = startInput("upstream-handle-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  const code = must(parseErrorCode("transport_lost"));
  const changed = context({ revision: must(parseContextRevision(2)) });

  const suppressed = coordinator.markRetryWaiting(
    ingress,
    changed,
    code,
    cleanupReceipt(lease),
  );
  assert.equal(suppressed.kind, "suppressed");
  assert.equal(suppressed.reason, "stale-context");
  assert.deepEqual(effectKinds(suppressed.effects), [
    "discard-protected-buffer",
    "detach-stream",
  ]);
  assert.equal(suppressed.snapshot.phase, "closed");
  assert.equal(suppressed.snapshot.cleanupConfirmed, true);
  assert.equal(suppressed.snapshot.buffer.gapped, true);
  assert.equal(suppressed.snapshot.lastCode, code);
  assert.equal(suppressed.snapshot.terminalReason, "cleanup-confirmed");
  assert.equal(coordinator.ownedCount, 0);

  assert.deepEqual(
    coordinator.markRetryWaiting(
      ingress,
      input.context,
      code,
      cleanupReceipt(lease),
    ),
    { kind: "rejected", reason: "stream-terminal" },
  );
  assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-terminal",
  });

  const reused = coordinator.start(
    startInput("transport-close", {
      epochId: must(parseStreamEpochId("epoch-after-stale-retry")),
      ownerId: must(parseStreamOwnerId("query-pane-after-stale-retry")),
    }),
  );
  assert.equal(reused.kind, "started");
  assert.equal(reused.lease.streamId, lease.streamId);
});

void test("stale retry latches revocation before ordinary retry validation", () => {
  const cases = [
    {
      expectedEffects: ["discard-protected-buffer", "detach-stream"],
      expectedTailReason: "stream-terminal",
      kind: "invalid-code",
    },
    {
      expectedEffects: [
        "discard-protected-buffer",
        "detach-stream",
        "close-upstream-handle",
        "start-drain",
      ],
      expectedTailReason: "stream-not-open",
      kind: "mismatched-receipt",
    },
    {
      expectedEffects: ["discard-protected-buffer", "detach-stream"],
      expectedTailReason: "stream-terminal",
      kind: "retry-disabled-with-exact-proof",
    },
  ] as const;

  for (const testCase of cases) {
    const coordinator = streamCoordinator();
    const input = startInput("upstream-handle-close", {
      retryPolicy:
        testCase.kind === "retry-disabled-with-exact-proof"
          ? { kind: "never" }
          : { kind: "bounded-manual", maximumEpochs: 2 },
    });
    const { ingress, lease } = startAndOpen(coordinator, input);
    const validCode = must(parseErrorCode("transport_lost"));
    const code =
      testCase.kind === "invalid-code" ? ("bad\ncode" as ErrorCode) : validCode;
    const receipt = cleanupReceipt(
      lease,
      testCase.kind === "mismatched-receipt"
        ? { epochId: must(parseStreamEpochId("epoch-mismatched")) }
        : {},
    );

    const suppressed = coordinator.markRetryWaiting(
      ingress,
      context({ revision: must(parseContextRevision(2)) }),
      code,
      receipt,
    );
    assert.equal(suppressed.kind, "suppressed");
    assert.equal(suppressed.reason, "stale-context");
    assert.deepEqual(effectKinds(suppressed.effects), testCase.expectedEffects);
    assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
      kind: "rejected",
      reason: testCase.expectedTailReason,
    });
    assert.deepEqual(
      coordinator.markRetryWaiting(
        ingress,
        input.context,
        validCode,
        cleanupReceipt(lease),
      ),
      {
        kind: "rejected",
        reason:
          testCase.kind === "mismatched-receipt"
            ? "stream-closing"
            : "stream-terminal",
      },
    );

    if (testCase.kind !== "mismatched-receipt") {
      assert.equal(suppressed.snapshot.phase, "closed");
      assert.equal(suppressed.snapshot.cleanupConfirmed, true);
      assert.equal(suppressed.snapshot.buffer.gapped, true);
      assert.equal(
        suppressed.snapshot.lastCode,
        testCase.kind === "invalid-code" ? undefined : validCode,
      );
      assert.equal(coordinator.ownedCount, 0);
    } else {
      assert.equal(suppressed.snapshot.phase, "draining");
      assert.equal(suppressed.snapshot.cleanupConfirmed, false);
      assert.equal(coordinator.ownedCount, 1);
      assert.equal(
        coordinator.confirmCleanup(lease, cleanupReceipt(lease)).kind,
        "confirmed",
      );
    }
  }
});

void test("every stale retry-wait control closes locally and releases reuse", () => {
  for (const action of ["pause", "reconnect", "resume"] as const) {
    const coordinator = streamCoordinator();
    const input = startInput("upstream-handle-close", {
      retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
    });
    const { ingress, lease } = startAndOpen(coordinator, input);
    assert.equal(
      coordinator.markRetryWaiting(
        ingress,
        input.context,
        must(parseErrorCode("transport_lost")),
        cleanupReceipt(lease),
      ).kind,
      "waiting",
    );
    assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
      kind: "rejected",
      reason: "ingress-obsolete",
    });

    const changed = context({ revision: must(parseContextRevision(2)) });
    const result =
      action === "pause"
        ? coordinator.pauseLocal(lease, changed)
        : action === "resume"
          ? coordinator.resumeLocal(lease, changed)
          : coordinator.reconnect(
              lease,
              must(parseStreamEpochId("epoch-stale-reconnect")),
              changed,
            );
    assert.equal(result.kind, "suppressed");
    assert.equal(result.reason, "stale-context");
    assert.deepEqual(effectKinds(result.effects), [
      "discard-protected-buffer",
      "detach-stream",
    ]);
    assert.equal(result.snapshot.phase, "closed");
    assert.equal(result.snapshot.cleanupConfirmed, true);
    assert.equal(result.snapshot.buffer.gapped, true);
    assert.equal(coordinator.ownedCount, 0);
    assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
      kind: "rejected",
      reason: "stream-terminal",
    });

    const reused = coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId(`epoch-after-stale-${action}`)),
      }),
    );
    assert.equal(reused.kind, "started");
    assert.equal(reused.lease.ownerId, lease.ownerId);
    assert.equal(reused.lease.streamId, lease.streamId);
    assert.equal(reused.lease.generation, 2);
  }
});

void test("stopping a cleaned retry wait does not close the old source twice", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  const waiting = coordinator.markRetryWaiting(
    ingress,
    input.context,
    must(parseErrorCode("transport_lost")),
    cleanupReceipt(lease),
  );
  assert.equal(waiting.kind, "waiting");

  const stopped = coordinator.stop(lease);
  assert.equal(stopped.kind, "stopping");
  assert.deepEqual(effectKinds(stopped.effects), [
    "discard-protected-buffer",
    "detach-stream",
  ]);
  assert.equal(stopped.snapshot.phase, "closed");
  assert.equal(stopped.snapshot.cleanupConfirmed, true);
  assert.equal(coordinator.ownedCount, 0);
  assert.equal(coordinator.stop(lease).kind, "duplicate");
});

void test("an old epoch cannot reclaim or control ingress across reconnect", () => {
  const coordinator = streamCoordinator();
  const input = startInput("upstream-handle-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const first = startAndOpen(coordinator, input);
  const waiting = coordinator.markRetryWaiting(
    first.ingress,
    input.context,
    must(parseErrorCode("source_closed")),
    cleanupReceipt(first.lease),
  );
  assert.equal(waiting.kind, "waiting");
  assert.deepEqual(coordinator.claimIngress(first.lease), {
    kind: "rejected",
    reason: "not-connecting",
  });

  const reconnected = coordinator.reconnect(
    first.lease,
    must(parseStreamEpochId("epoch-reconnected")),
    input.context,
  );
  assert.equal(reconnected.kind, "reconnected");
  const next = coordinator.claimIngress(reconnected.lease);
  assert.equal(next.kind, "claimed");
  assert.equal(
    coordinator.markOpen(next.ingress, input.context).kind,
    "transitioned",
  );
  assert.deepEqual(coordinator.markOpen(first.ingress, input.context), {
    kind: "rejected",
    reason: "ingress-obsolete",
  });

  assert.equal(coordinator.stop(reconnected.lease).kind, "stopping");
  const failed = coordinator.observeClosed(next.ingress, {
    code: must(parseErrorCode("close_failed")),
    kind: "adapter-failed",
  });
  assert.equal(failed.kind, "terminal");
  assert.equal(failed.snapshot.cleanupConfirmed, false);
  assert.deepEqual(
    coordinator.observeClosed(first.ingress, { kind: "remote-complete" }),
    { kind: "rejected", reason: "ingress-obsolete" },
  );
  assert.equal(coordinator.ownedCount, 1);
  assert.equal(
    coordinator.confirmCleanup(
      reconnected.lease,
      cleanupReceipt(reconnected.lease),
    ).kind,
    "confirmed",
  );
});

void test("a closing stream cannot re-enter retry or reconnect", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.equal(coordinator.stop(lease).kind, "stopping");
  assert.deepEqual(
    coordinator.markRetryWaiting(
      ingress,
      input.context,
      must(parseErrorCode("transport_lost")),
      cleanupReceipt(lease),
    ),
    { kind: "rejected", reason: "stream-closing" },
  );
  assert.deepEqual(
    coordinator.reconnect(
      lease,
      must(parseStreamEpochId("epoch-after-stop")),
      input.context,
    ),
    { kind: "rejected", reason: "not-waiting" },
  );
});

void test("phase and obsolete-capability transition matrix fails closed", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");
  assert.deepEqual(coordinator.pauseLocal(started.lease, input.context), {
    kind: "rejected",
    reason: "illegal-transition",
  });
  const claimed = coordinator.claimIngress(started.lease);
  assert.equal(claimed.kind, "claimed");
  assert.equal(
    coordinator.markOpen(claimed.ingress, input.context).kind,
    "transitioned",
  );
  assert.deepEqual(coordinator.markOpen(claimed.ingress, input.context), {
    kind: "rejected",
    reason: "already-in-state",
  });
  assert.equal(
    coordinator.pauseLocal(started.lease, input.context).kind,
    "transitioned",
  );
  assert.deepEqual(coordinator.markOpen(claimed.ingress, input.context), {
    kind: "rejected",
    reason: "illegal-transition",
  });
  assert.equal(
    coordinator.resumeLocal(started.lease, input.context).kind,
    "transitioned",
  );

  assert.equal(
    coordinator.markRetryWaiting(
      claimed.ingress,
      input.context,
      must(parseErrorCode("transport_lost")),
      cleanupReceipt(started.lease),
    ).kind,
    "waiting",
  );
  const reconnected = coordinator.reconnect(
    started.lease,
    must(parseStreamEpochId("epoch-matrix-next")),
    input.context,
  );
  assert.equal(reconnected.kind, "reconnected");

  const obsoleteMatrix = [
    coordinator.pauseLocal(started.lease, input.context),
    coordinator.stop(started.lease),
    coordinator.markOpen(claimed.ingress, input.context),
    coordinator.admitEvent(claimed.ingress, input.context, 1),
  ] as const;
  assert.deepEqual(
    obsoleteMatrix.map((result) =>
      result.kind === "rejected" ? result.reason : result.kind,
    ),
    [
      "lease-obsolete",
      "lease-obsolete",
      "ingress-obsolete",
      "ingress-obsolete",
    ],
  );

  assert.deepEqual(coordinator.pauseLocal(reconnected.lease, input.context), {
    kind: "rejected",
    reason: "illegal-transition",
  });
  const current = coordinator.claimIngress(reconnected.lease);
  assert.equal(current.kind, "claimed");
  assert.equal(
    coordinator.markOpen(current.ingress, input.context).kind,
    "transitioned",
  );
  assert.equal(coordinator.stop(reconnected.lease).kind, "stopping");
  assert.deepEqual(coordinator.admitEvent(current.ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-not-open",
  });
  assert.deepEqual(coordinator.pauseLocal(reconnected.lease, input.context), {
    kind: "rejected",
    reason: "illegal-transition",
  });
  assert.equal(
    coordinator.observeClosed(current.ingress, { kind: "transport-closed" })
      .kind,
    "terminal",
  );
  assert.deepEqual(coordinator.admitEvent(current.ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-terminal",
  });
  assert.deepEqual(coordinator.markOpen(current.ingress, input.context), {
    kind: "rejected",
    reason: "stream-terminal",
  });
  assert.deepEqual(coordinator.pauseLocal(reconnected.lease, input.context), {
    kind: "rejected",
    reason: "stream-terminal",
  });
  assert.equal(coordinator.stop(reconnected.lease).kind, "duplicate");
});

void test("events after stop or terminal are never admitted", () => {
  for (const terminalFirst of [false, true]) {
    const coordinator = streamCoordinator();
    const input = startInput("transport-close");
    const { ingress, lease } = startAndOpen(coordinator, input);
    if (terminalFirst) {
      assert.equal(
        coordinator.observeClosed(ingress, { kind: "remote-complete" }).kind,
        "terminal",
      );
      for (const size of [0, 1, 60, 61]) {
        assert.deepEqual(coordinator.admitEvent(ingress, input.context, size), {
          kind: "rejected",
          reason: "stream-terminal",
        });
      }
    } else {
      assert.equal(coordinator.stop(lease).kind, "stopping");
      for (const size of [0, 1, 60, 61]) {
        assert.deepEqual(coordinator.admitEvent(ingress, input.context, size), {
          kind: "rejected",
          reason: "stream-not-open",
        });
      }
    }
  }
});

void test("terminal close clears capacity and suppresses every later event", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close");
  const { ingress } = startAndOpen(coordinator, input);
  const admitted = coordinator.admitEvent(ingress, input.context, 10);
  assert.equal(admitted.kind, "admitted");
  const terminal = coordinator.observeClosed(ingress, {
    kind: "remote-complete",
  });
  assert.equal(terminal.kind, "terminal");
  assert.equal(terminal.snapshot.phase, "closed");
  assert.equal(terminal.snapshot.buffer.retainedItems, 0);
  assert.equal(
    coordinator.observeClosed(ingress, { kind: "remote-complete" }).kind,
    "duplicate",
  );
  assert.deepEqual(coordinator.admitEvent(ingress, input.context, 1), {
    kind: "rejected",
    reason: "stream-terminal",
  });
  assert.deepEqual(coordinator.releaseEvent(admitted.token), {
    kind: "ignored",
    reason: "already-released",
  });
});

void test("cleanup failure is terminal but keeps owner quarantined", () => {
  const coordinator = streamCoordinator();
  const input = startInput("upstream-handle-close");
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.equal(coordinator.stop(lease).kind, "stopping");
  const failed = coordinator.observeClosed(ingress, {
    code: must(parseErrorCode("close_failed")),
    kind: "adapter-failed",
  });
  assert.equal(failed.kind, "terminal");
  assert.equal(failed.snapshot.phase, "failed");
  assert.equal(failed.snapshot.cleanupConfirmed, false);
  assert.equal(failed.snapshot.buffer.gapped, true);
  assert.equal(coordinator.ownedCount, 1);
  assert.deepEqual(
    coordinator.start(
      startInput("transport-close", {
        epochId: must(parseStreamEpochId("epoch-after-failure")),
      }),
    ),
    { kind: "rejected", reason: "owner-cleanup-unconfirmed" },
  );
  assert.equal(
    coordinator.confirmCleanup(
      lease,
      cleanupReceipt(lease, {
        evidence: must(parseEvidenceReference(digest("8"))),
      }),
    ).kind,
    "confirmed",
  );
  assert.equal(coordinator.ownedCount, 0);
});

void test("close observations prove only their matching cleanup contract", () => {
  const coordinator = streamCoordinator();
  const input = startInput("upstream-handle-close");
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.equal(coordinator.stop(lease).kind, "stopping");

  const transportOnly = coordinator.observeClosed(ingress, {
    kind: "transport-closed",
  });
  assert.equal(transportOnly.kind, "terminal");
  assert.equal(transportOnly.snapshot.phase, "failed");
  assert.equal(transportOnly.snapshot.cleanupConfirmed, false);
  assert.equal(transportOnly.snapshot.buffer.gapped, true);
  assert.equal(coordinator.ownedCount, 1);

  assert.deepEqual(
    coordinator.observeClosed(ingress, {
      kind: "cleanup-confirmed",
      receipt: cleanupReceipt(lease, {
        streamId: must(parseStreamId("stream-wrong-proof")),
      }),
    }),
    { kind: "rejected", reason: "receipt-mismatch" },
  );
  const proved = coordinator.observeClosed(ingress, {
    kind: "cleanup-confirmed",
    receipt: cleanupReceipt(lease),
  });
  assert.equal(proved.kind, "cleanup-confirmed");
  assert.equal(proved.snapshot.terminalReason, "transport-closed");
  assert.equal(proved.snapshot.cleanupConfirmed, true);
  assert.equal(coordinator.ownedCount, 0);
});

void test("runtime-malformed close observations and receipts fail closed", () => {
  const coordinator = streamCoordinator();
  const input = startInput("transport-close");
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.deepEqual(
    coordinator.observeClosed(ingress, {
      kind: "cleanup-timeout",
    } as unknown as StreamCloseObservation),
    { kind: "rejected", reason: "invalid-observation" },
  );
  assert.equal(coordinator.snapshot(lease)?.phase, "open");
  assert.deepEqual(
    coordinator.confirmCleanup(lease, null as unknown as StreamCleanupReceipt),
    { kind: "rejected", reason: "receipt-mismatch" },
  );

  assert.equal(coordinator.stop(lease).kind, "stopping");
  assert.deepEqual(
    coordinator.observeClosed(ingress, {
      kind: "cleanup-confirmed",
      receipt: null,
    } as unknown as StreamCloseObservation),
    { kind: "rejected", reason: "invalid-observation" },
  );
  assert.equal(coordinator.ownedCount, 1);
  assert.equal(
    coordinator.confirmCleanup(lease, cleanupReceipt(lease)).kind,
    "confirmed",
  );
});

void test("malformed runtime identifiers, error codes, and evidence fail closed", () => {
  const invalidIdentifierInputs: readonly Partial<StartStreamInput>[] = [
    { epochId: "bad\nepoch" as StartStreamInput["epochId"] },
    { operation: "bad operation" as StartStreamInput["operation"] },
    { ownerId: "bad\nowner" as StartStreamInput["ownerId"] },
    { streamId: "bad\nstream" as StartStreamInput["streamId"] },
  ];
  for (const malformed of invalidIdentifierInputs) {
    const coordinator = streamCoordinator();
    assert.deepEqual(
      coordinator.start(startInput("transport-close", malformed)),
      {
        kind: "rejected",
        reason: "invalid-identifiers",
      },
    );
    assert.equal(coordinator.ownedCount, 0);
    assert.equal(
      coordinator.start(startInput("transport-close")).kind,
      "started",
    );
  }

  const identifierFirst = streamCoordinator();
  assert.deepEqual(
    identifierFirst.start(
      startInput("transport-close", {
        context: context({ runtime: "browser-wasm" }),
        epochId: "bad\nepoch" as StartStreamInput["epochId"],
        parameters: Object.freeze({}) as PreparedParameterIdentity,
      }),
    ),
    { kind: "rejected", reason: "invalid-identifiers" },
  );
  assert.equal(identifierFirst.ownedCount, 0);

  const invalidCodeCoordinator = streamCoordinator();
  const invalidCodeInput = startInput("transport-close", {
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const invalidCodeStream = startAndOpen(
    invalidCodeCoordinator,
    invalidCodeInput,
  );
  const invalidCodeClosed = invalidCodeCoordinator.markRetryWaiting(
    invalidCodeStream.ingress,
    invalidCodeInput.context,
    "bad\ncode" as ErrorCode,
    cleanupReceipt(invalidCodeStream.lease),
  );
  assert.equal(invalidCodeClosed.kind, "closed");
  assert.equal(invalidCodeClosed.reason, "invalid-error-code");
  assert.equal(invalidCodeClosed.snapshot.cleanupConfirmed, true);
  assert.equal(invalidCodeClosed.snapshot.phase, "closed");
  assert.equal(invalidCodeCoordinator.ownedCount, 0);

  const coordinator = streamCoordinator();
  const input = startInput("transport-close");
  const { ingress, lease } = startAndOpen(coordinator, input);
  assert.deepEqual(
    coordinator.observeClosed(ingress, {
      code: "bad\ncode",
      kind: "adapter-failed",
    } as unknown as StreamCloseObservation),
    { kind: "rejected", reason: "invalid-observation" },
  );
  assert.deepEqual(
    coordinator.confirmCleanup(
      lease,
      cleanupReceipt(lease, {
        evidence: "bad\nevidence" as StreamCleanupReceipt["evidence"],
      }),
    ),
    { kind: "rejected", reason: "receipt-mismatch" },
  );
  assert.equal(coordinator.ownedCount, 1);
});

void test("owner disposal revokes only that owner", () => {
  const coordinator = streamCoordinator();
  const first = startAndOpen(coordinator, startInput("transport-close"));
  const secondInput = startInput("transport-close", {
    epochId: must(parseStreamEpochId("epoch-other")),
    ownerId: must(parseStreamOwnerId("query-pane-2")),
    streamId: must(parseStreamId("stream-other")),
  });
  const second = startAndOpen(coordinator, secondInput);
  assert.equal(coordinator.ownedCount, 2);
  assert.equal(coordinator.disposeOwner(first.lease.ownerId).kind, "stopping");
  assert.equal(
    coordinator.admitEvent(second.ingress, secondInput.context, 1).kind,
    "admitted",
  );
  assert.equal(coordinator.ownedCount, 2);
  assert.equal(coordinator.stop(second.lease).kind, "stopping");
});

void test("stream metadata contains no raw context or payload material", async () => {
  const coordinator = streamCoordinator();
  const secret = "https://secret.invalid/path?token=raw-secret";
  const secretContext = context({
    profile: {
      environment: "custom",
      key: must(parseNodeProfileKey("secret-profile")),
      label: must(parseProfileLabel(secret)),
    },
  });
  const started = coordinator.start(
    startInput("transport-close", {
      context: secretContext,
      parameters: await prepareParameters(parameterAuthority, secretContext, {
        filter: secret,
      }),
    }),
  );
  assert.equal(started.kind, "started");
  assert.doesNotMatch(JSON.stringify(started), /raw-secret|secret\.invalid/);
});

void test("leases and ingress capabilities cannot be forged or interchanged", () => {
  const coordinator = streamCoordinator();
  const started = coordinator.start(startInput());
  assert.equal(started.kind, "started");
  const claimed = coordinator.claimIngress(started.lease);
  assert.equal(claimed.kind, "claimed");

  // @ts-expect-error An owner lease is not an ingress capability.
  const forgedIngress: Parameters<typeof coordinator.markOpen>[0] =
    started.lease;
  // @ts-expect-error An ingress capability cannot control owner teardown.
  const forgedLease: Parameters<typeof coordinator.stop>[0] = claimed.ingress;
  assert.notEqual(forgedIngress, claimed.ingress);
  assert.notEqual(forgedLease, started.lease);
});

void test("safe cleanup evidence is typed before it reaches the coordinator", () => {
  const safe = diagnosticMessageCatalog["stream-lifecycle:closed"];
  assert.equal(safe.length > 0, true);
  const evidenceReference = must(parseEvidenceReference(digest("9")));
  // @ts-expect-error Generic evidence is not an epoch-bound cleanup receipt.
  const invalidReceipt: StreamCleanupReceipt = evidenceReference;
  assert.equal(evidenceReference.length > 0, true);
  void invalidReceipt;
});

void test("diagnostic inspection authenticates exact current stream leases and retained terminal state", async () => {
  const selected = context();
  const input = startInput("transport-close", {
    context: selected,
    parameters: await prepareParameters(parameterAuthority, selected),
  });
  const coordinator = streamCoordinator();
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");

  assert.deepEqual(
    inspectStreamLifecycleForDiagnostics(coordinator, started.lease, selected),
    started.snapshot,
  );
  assert.equal(
    inspectStreamLifecycleForDiagnostics(
      coordinator,
      { ...started.lease },
      selected,
    ),
    null,
  );
  assert.equal(
    inspectStreamLifecycleForDiagnostics(coordinator, started.lease, context()),
    null,
  );
  assert.equal(
    inspectStreamLifecycleForDiagnostics(
      streamCoordinator(),
      started.lease,
      selected,
    ),
    null,
  );

  assert.equal(coordinator.stop(started.lease).kind, "stopping");
  const terminal = coordinator.confirmCleanup(
    started.lease,
    cleanupReceipt(started.lease),
  );
  assert.equal(terminal.kind, "confirmed");
  assert.equal(terminal.snapshot.phase, "closed");
  assert.deepEqual(
    inspectStreamLifecycleForDiagnostics(coordinator, started.lease, selected),
    terminal.snapshot,
  );
});

void test("diagnostic stream inspection rotates exact context provenance on reconnect", async () => {
  const initialContext = context();
  const reconnectContext = context();
  assert.notEqual(initialContext, reconnectContext);
  const input = startInput("transport-close", {
    context: initialContext,
    parameters: await prepareParameters(parameterAuthority, initialContext),
    retryPolicy: { kind: "bounded-manual", maximumEpochs: 2 },
  });
  const coordinator = streamCoordinator();
  const { ingress, lease } = startAndOpen(coordinator, input);
  const waiting = coordinator.markRetryWaiting(
    ingress,
    initialContext,
    must(parseErrorCode("transport_lost")),
    cleanupReceipt(lease),
  );
  assert.equal(waiting.kind, "waiting");
  const reconnected = coordinator.reconnect(
    lease,
    must(parseStreamEpochId("epoch-diagnostic-reconnect")),
    reconnectContext,
  );
  assert.equal(reconnected.kind, "reconnected");

  assert.equal(
    inspectStreamLifecycleForDiagnostics(coordinator, lease, initialContext),
    null,
  );
  assert.equal(
    inspectStreamLifecycleForDiagnostics(
      coordinator,
      reconnected.lease,
      initialContext,
    ),
    null,
  );
  assert.deepEqual(
    inspectStreamLifecycleForDiagnostics(
      coordinator,
      reconnected.lease,
      reconnectContext,
    ),
    reconnected.snapshot,
  );
});

void test("diagnostic stream inspection rejects proxy, subclass, alternate prototype, and own override sources", async () => {
  const selected = context();
  const input = startInput("transport-close", {
    context: selected,
    parameters: await prepareParameters(parameterAuthority, selected),
  });
  const coordinator = streamCoordinator();
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");

  let proxyTrapCalls = 0;
  const proxy = new Proxy(coordinator, {
    getOwnPropertyDescriptor() {
      proxyTrapCalls += 1;
      throw new Error("Bearer proxy-secret");
    },
    getPrototypeOf() {
      proxyTrapCalls += 1;
      throw new Error("Bearer proxy-secret");
    },
  });
  assert.equal(
    inspectStreamLifecycleForDiagnostics(proxy, started.lease, selected),
    null,
  );
  assert.equal(proxyTrapCalls, 0);

  class StreamCoordinatorSubclass extends StreamOwnershipCoordinator {}
  const subclass = new StreamCoordinatorSubclass({ parameterAuthority });
  const subclassStarted = subclass.start(
    startInput("transport-close", {
      context: selected,
      epochId: must(parseStreamEpochId("epoch-diagnostic-subclass")),
      ownerId: must(parseStreamOwnerId("owner-diagnostic-subclass")),
      parameters: input.parameters,
      streamId: must(parseStreamId("stream-diagnostic-subclass")),
    }),
  );
  assert.equal(subclassStarted.kind, "started");
  assert.equal(
    inspectStreamLifecycleForDiagnostics(
      subclass,
      subclassStarted.lease,
      selected,
    ),
    null,
  );

  class AlternateStreamCoordinator {
    readonly alternate = true;
  }
  const alternate = Reflect.construct(
    StreamOwnershipCoordinator,
    [{ parameterAuthority }],
    AlternateStreamCoordinator,
  );
  assert.equal(
    inspectStreamLifecycleForDiagnostics(alternate, started.lease, selected),
    null,
  );

  let ownSnapshotReads = 0;
  Object.defineProperty(coordinator, "snapshot", {
    configurable: true,
    get() {
      ownSnapshotReads += 1;
      throw new Error("Bearer own-snapshot-secret");
    },
  });
  assert.equal(
    inspectStreamLifecycleForDiagnostics(coordinator, started.lease, selected),
    null,
  );
  assert.equal(ownSnapshotReads, 0);
});

void test("diagnostic stream inspection uses its captured snapshot intrinsic after prototype replacement", async () => {
  const selected = context();
  const input = startInput("transport-close", {
    context: selected,
    parameters: await prepareParameters(parameterAuthority, selected),
  });
  const coordinator = streamCoordinator();
  const started = coordinator.start(input);
  assert.equal(started.kind, "started");

  const descriptor = Reflect.getOwnPropertyDescriptor(
    StreamOwnershipCoordinator.prototype,
    "snapshot",
  );
  assert.notEqual(descriptor, undefined);
  Object.defineProperty(StreamOwnershipCoordinator.prototype, "snapshot", {
    ...descriptor,
    value: () => undefined,
  });
  try {
    assert.deepEqual(
      inspectStreamLifecycleForDiagnostics(
        coordinator,
        started.lease,
        selected,
      ),
      started.snapshot,
    );
  } finally {
    Object.defineProperty(
      StreamOwnershipCoordinator.prototype,
      "snapshot",
      descriptor as PropertyDescriptor,
    );
  }
});
