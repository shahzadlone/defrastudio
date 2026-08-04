import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  attestSafeMessage,
  createContextSnapshot,
  evidence,
  parseActorFingerprint,
  parseAttemptId,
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
  parseRequestId,
  parseRequestOwnerId,
  parseTemporalTargetFingerprint,
  parseTemporalTargetId,
  parseTransactionFingerprint,
  parseTransactionId,
  type AttemptId,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type ParseResult,
  type RequestOwnerId,
  type TransactionFingerprint,
} from "@defrastudio/domain";

import {
  maximumRequestAttemptsPerCoordinator,
  RequestSettlementCoordinator,
  type ReadRequestSpec,
  type RequestCancellationContract,
  type RequestClass,
  type RequestEffect,
  type RequestIngressLease,
  type RequestOwnerLease,
  type RequestSpec,
  type RequestTerminalObservation,
  type SideEffectRequestClass,
  type SideEffectRequestSpec,
  type TransactionResolutionReceipt,
} from "./request-settlement.ts";

interface RequestStreamGoldenContract {
  readonly revision: string;
  readonly request: {
    readonly afterDispatch: Readonly<
      Record<RequestCancellationContract["kind"], readonly string[]>
    >;
    readonly beforeDispatch: readonly string[];
    readonly sideEffectUncertainty: string;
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

const observedAt = must(parseIsoInstant("2026-08-04T12:34:56.789Z"));
const source: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt,
  provenance: "reported",
});
const safeReason = must(attestSafeMessage("The normalized request stopped."));
const operation = must(parseOperationId("run-query"));
const paramsHash = must(parseParamsHash(digest("2")));
const normalizedError = must(parseErrorCode("normalized-failure"));
const receiptEvidence = must(parseEvidenceReference(digest("7")));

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
    instanceId: must(parseContextInstanceId("context-a")),
    mutationPolicy: "reviewed-mutations",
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

function requestIds(label: string): {
  readonly attemptId: AttemptId;
  readonly ownerId: RequestOwnerId;
  readonly requestId: ReturnType<typeof mustRequestId>;
} {
  return {
    attemptId: must(parseAttemptId(`attempt-${label}`)),
    ownerId: must(parseRequestOwnerId(`owner-${label}`)),
    requestId: mustRequestId(`request-${label}`),
  };
}

function mustRequestId(value: string) {
  return must(parseRequestId(value));
}

function readSpec(
  label: string,
  selectedContext = context(),
  options: Readonly<{
    cancellation?: RequestCancellationContract;
    ownerId?: RequestOwnerId;
    ownerPolicy?: ReadRequestSpec["ownerPolicy"];
    replayPolicy?: ReadRequestSpec["replayPolicy"];
  }> = {},
): ReadRequestSpec {
  const ids = requestIds(label);
  return {
    ...ids,
    cancellation: options.cancellation ?? { kind: "client-abort" },
    context: selectedContext,
    operation,
    ownerId: options.ownerId ?? ids.ownerId,
    ownerPolicy: options.ownerPolicy ?? "reject-occupied",
    paramsHash,
    replayPolicy: options.replayPolicy ?? "never",
    requestClass: "read",
  };
}

function sideEffectSpec(
  label: string,
  requestClass: SideEffectRequestClass = "mutation",
  selectedContext = context(),
  options: Readonly<{
    cancellation?: RequestCancellationContract;
    ownerId?: RequestOwnerId;
  }> = {},
): SideEffectRequestSpec {
  const ids = requestIds(label);
  const base = {
    ...ids,
    cancellation: options.cancellation ?? { kind: "client-abort" },
    context: selectedContext,
    operation,
    ownerId: options.ownerId ?? ids.ownerId,
    ownerPolicy: "reject-occupied" as const,
    paramsHash,
    replayPolicy: "never" as const,
  };
  return requestClass === "transaction-control"
    ? {
        ...base,
        requestClass,
        transactionEffect:
          selectedContext.transaction.kind === "bound" ? "close-bound" : "none",
      }
    : { ...base, requestClass, transactionEffect: "none" };
}

function admitted(
  coordinator: RequestSettlementCoordinator,
  spec: RequestSpec,
) {
  const result = coordinator.begin(spec);
  assert.equal(result.ok, true);
  return result;
}

function effectKinds(effects: readonly RequestEffect[]): readonly string[] {
  return effects.map(({ kind }) => kind);
}

function assertDeepFrozen(value: unknown): void {
  if (typeof value !== "object" || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const nested of Object.values(value)) assertDeepFrozen(nested);
}

function transactionContext(
  fingerprint: TransactionFingerprint,
  mode: "read-only" | "read-write" = "read-write",
): ContextSnapshot {
  return context({
    transaction: {
      fingerprint,
      id: must(parseTransactionId("opaque-transaction-id")),
      kind: "bound",
      mode,
      serverBinding: "proved",
    },
  });
}

void test("domain request IDs are bounded and path safe", () => {
  assert.equal(parseAttemptId("attempt_A-1").ok, true);
  assert.equal(parseRequestOwnerId("owner_A-1").ok, true);
  for (const value of [
    undefined,
    "",
    " owner",
    "owner/path",
    "x".repeat(129),
  ]) {
    assert.equal(parseAttemptId(value).ok, false);
    assert.equal(parseRequestOwnerId(value).ok, false);
  }
});

void test("admission mints distinct opaque immutable owner and ingress leases", () => {
  const coordinator = new RequestSettlementCoordinator();
  const spec = readSpec("leases");
  const result = admitted(coordinator, spec);

  assert.notEqual(result.ownerLease, result.ingressLease);
  assertDeepFrozen(result);
  assertDeepFrozen(result.snapshot);
  assert.equal(result.snapshot.phase, "prepared");
  assert.equal(result.snapshot.generation, 1);

  const duplicate = coordinator.begin({
    ...readSpec("leases-duplicate"),
    attemptId: spec.attemptId,
  });
  assert.deepEqual(duplicate, {
    effects: [],
    ok: false,
    reason: "attempt-already-used",
  });
});

void test("dispatch ingress is accepted once and settlement requires dispatch", () => {
  const selected = context();
  const coordinator = new RequestSettlementCoordinator();
  const prepared = admitted(coordinator, readSpec("dispatch", selected));

  const premature = coordinator.settle(prepared.ingressLease, selected, {
    kind: "completed",
  });
  assert.equal(premature.status, "rejected");
  assert.equal(premature.reason, "not-dispatched");

  assert.equal(
    coordinator.dispatch(prepared.ingressLease, selected).status,
    "accepted",
  );
  const duplicate = coordinator.dispatch(prepared.ingressLease, selected);
  assert.equal(duplicate.status, "ignored");
  assert.equal(duplicate.reason, "duplicate-dispatch");
});

void test("context reconciliation precedes duplicate, phase, and receipt checks", () => {
  const selected = context();
  const changed = context({ revision: must(parseContextRevision(2)) });

  const preparedCoordinator = new RequestSettlementCoordinator();
  const prepared = admitted(
    preparedCoordinator,
    readSpec("stale-prepared-invalid", selected),
  );
  const stalePrepared = preparedCoordinator.settle(
    prepared.ingressLease,
    changed,
    { kind: "malformed" } as unknown as RequestTerminalObservation,
  );
  assert.equal(stalePrepared.status, "accepted");
  assert.deepEqual(effectKinds(stalePrepared.effects), [
    "discard-protected",
    "detach-local",
  ]);
  assert.equal(stalePrepared.snapshot?.phase, "terminal");
  assert.equal(
    stalePrepared.snapshot.outcome.kind,
    "cancelled-before-dispatch",
  );

  const duplicateCoordinator = new RequestSettlementCoordinator();
  const duplicateRequest = admitted(
    duplicateCoordinator,
    sideEffectSpec("stale-duplicate", "mutation", selected, {
      cancellation: { kind: "server-cancel" },
    }),
  );
  duplicateCoordinator.dispatch(duplicateRequest.ingressLease, selected);
  const staleDuplicate = duplicateCoordinator.dispatch(
    duplicateRequest.ingressLease,
    changed,
  );
  assert.equal(staleDuplicate.status, "accepted");
  assert.deepEqual(effectKinds(staleDuplicate.effects), [
    "discard-protected",
    "detach-local",
    "request-server-cancel",
    "verify-uncertain-outcome",
  ]);
  assert.equal(staleDuplicate.snapshot?.ownership.kind, "revoked");

  const receiptCoordinator = new RequestSettlementCoordinator();
  const receiptRequest = admitted(
    receiptCoordinator,
    sideEffectSpec("stale-receipt", "mutation", selected, {
      cancellation: { kind: "server-cancel" },
    }),
  );
  receiptCoordinator.dispatch(receiptRequest.ingressLease, selected);
  const staleReceipt = receiptCoordinator.settle(
    receiptRequest.ingressLease,
    changed,
    {
      kind: "server-cancelled",
      receipt: {
        attemptId: must(parseAttemptId("attempt-not-the-request")),
        evidence: receiptEvidence,
        kind: "server-cancellation",
        requestId: receiptRequest.snapshot.requestId,
      },
    },
  );
  assert.equal(staleReceipt.status, "rejected");
  assert.equal(staleReceipt.reason, "receipt-mismatch");
  assert.deepEqual(effectKinds(staleReceipt.effects), [
    "discard-protected",
    "detach-local",
    "request-server-cancel",
    "verify-uncertain-outcome",
  ]);
  assert.equal(staleReceipt.snapshot?.outcome.kind, "outcome-unknown");
});

void test("runtime-malformed terminal observations fail closed", () => {
  const selected = context();
  const coordinator = new RequestSettlementCoordinator();
  const request = admitted(
    coordinator,
    readSpec("runtime-observation", selected),
  );
  coordinator.dispatch(request.ingressLease, selected);

  const malformed = coordinator.settle(request.ingressLease, selected, {
    kind: "server-cancelled",
    receipt: {
      attemptId: request.snapshot.attemptId,
      evidence: receiptEvidence,
      kind: "not-a-server-cancellation",
      requestId: request.snapshot.requestId,
    },
  } as unknown as RequestTerminalObservation);
  assert.equal(malformed.status, "rejected");
  assert.equal(malformed.reason, "invalid-observation");
  assert.equal(malformed.snapshot?.phase, "dispatched");

  const valid = coordinator.settle(request.ingressLease, selected, {
    kind: "completed",
  });
  assert.equal(valid.status, "accepted");
  assert.equal(valid.publication, "completed");
});

void test("runtime-forged request identifiers and diagnostics are rejected", () => {
  const coordinator = new RequestSettlementCoordinator();
  const invalidAttempt = coordinator.begin({
    ...readSpec("invalid-attempt"),
    attemptId: "unsafe/attempt" as AttemptId,
  });
  assert.deepEqual(invalidAttempt, {
    effects: [],
    ok: false,
    reason: "invalid-policy",
  });

  const selected = context();
  const request = admitted(
    coordinator,
    readSpec("invalid-diagnostic", selected),
  );
  coordinator.dispatch(request.ingressLease, selected);
  const unsafeCode = coordinator.settle(request.ingressLease, selected, {
    errorCode: "Bearer raw-token-secret\nstack" as typeof normalizedError,
    kind: "server-failure",
  });
  assert.equal(unsafeCode.status, "rejected");
  assert.equal(unsafeCode.reason, "invalid-observation");

  for (const unsafeEvidence of [
    "x".repeat(513),
    "Bearer raw-token-secret",
    "https://secret.invalid/path?token=raw-secret",
  ]) {
    const rejectedEvidence = coordinator.settle(
      request.ingressLease,
      selected,
      {
        kind: "server-cancelled",
        receipt: {
          attemptId: request.snapshot.attemptId,
          evidence: unsafeEvidence as typeof receiptEvidence,
          kind: "server-cancellation",
          requestId: request.snapshot.requestId,
        },
      },
    );
    assert.equal(rejectedEvidence.status, "rejected");
    assert.equal(rejectedEvidence.reason, "invalid-observation");
  }
  assert.doesNotMatch(
    JSON.stringify(coordinator.snapshot(request.ownerLease)),
    /raw-token-secret|stack/,
  );
});

void test("newer replaceable reads own publication regardless of completion order", () => {
  for (const order of ["older-first", "newer-first"] as const) {
    const selected = context();
    const ownerId = must(parseRequestOwnerId(`owner-reverse-${order}`));
    const coordinator = new RequestSettlementCoordinator();
    const older = admitted(
      coordinator,
      readSpec(`older-${order}`, selected, {
        ownerId,
        ownerPolicy: "replace-read",
      }),
    );
    coordinator.dispatch(older.ingressLease, selected);

    const newer = admitted(
      coordinator,
      readSpec(`newer-${order}`, selected, {
        ownerId,
        ownerPolicy: "replace-read",
      }),
    );
    assert.deepEqual(effectKinds(newer.effects), [
      "discard-protected",
      "detach-local",
      "abort-client",
    ]);
    assert.equal(newer.snapshot.generation, 2);
    coordinator.dispatch(newer.ingressLease, selected);

    const settleOlder = () =>
      coordinator.settle(older.ingressLease, selected, { kind: "completed" });
    const settleNewer = () =>
      coordinator.settle(newer.ingressLease, selected, { kind: "completed" });
    const first = order === "older-first" ? settleOlder() : settleNewer();
    const second = order === "older-first" ? settleNewer() : settleOlder();
    const olderResult = order === "older-first" ? first : second;
    const newerResult = order === "older-first" ? second : first;

    assert.equal(olderResult.publication, "none");
    assert.equal(newerResult.publication, "completed");
    assert.equal(
      coordinator.snapshot(older.ingressLease)?.ownership.kind,
      "revoked",
    );
    assert.equal(
      coordinator.snapshot(older.ingressLease)?.outcome.kind,
      "detached",
    );
    assert.equal(
      coordinator.snapshot(newer.ingressLease)?.ownership.kind,
      "released",
    );
  }
});

void test("occupied side effects reject replacement from either direction", () => {
  const selected = context();
  const ownerId = must(parseRequestOwnerId("owner-side-effect-occupied"));
  const coordinator = new RequestSettlementCoordinator();
  admitted(
    coordinator,
    sideEffectSpec("occupied-mutation", "mutation", selected, { ownerId }),
  );
  const replacingRead = coordinator.begin(
    readSpec("occupied-read", selected, {
      ownerId,
      ownerPolicy: "replace-read",
    }),
  );
  assert.equal(replacingRead.ok, false);
  assert.equal(replacingRead.reason, "owner-occupied");

  const secondCoordinator = new RequestSettlementCoordinator();
  admitted(
    secondCoordinator,
    readSpec("occupied-first-read", selected, { ownerId }),
  );
  const sideEffect = secondCoordinator.begin(
    sideEffectSpec("occupied-second-mutation", "mutation", selected, {
      ownerId,
    }),
  );
  assert.equal(sideEffect.ok, false);
  assert.equal(sideEffect.reason, "owner-occupied");
});

void test("owner generations advance monotonically and exhaustion fails closed", () => {
  const selected = context();
  const ownerId = must(parseRequestOwnerId("owner-generation"));
  const coordinator = new RequestSettlementCoordinator({
    initialOwnerGeneration: Number.MAX_SAFE_INTEGER - 1,
  });
  const maximum = admitted(
    coordinator,
    readSpec("generation-max", selected, { ownerId }),
  );
  assert.equal(maximum.snapshot.generation, Number.MAX_SAFE_INTEGER);
  coordinator.stop(maximum.ownerLease);

  const exhausted = coordinator.begin(
    readSpec("generation-overflow", selected, { ownerId }),
  );
  assert.deepEqual(exhausted, {
    effects: [],
    ok: false,
    reason: "generation-exhausted",
  });
  assert.throws(
    () =>
      new RequestSettlementCoordinator({ initialOwnerGeneration: Infinity }),
    /non-negative safe integer/,
  );
});

void test("request coordinator lifetime state has an explicit hard ceiling", () => {
  assert.throws(
    () => new RequestSettlementCoordinator({ maximumAttempts: 0 }),
    TypeError,
  );
  assert.throws(
    () =>
      new RequestSettlementCoordinator({
        maximumAttempts: maximumRequestAttemptsPerCoordinator + 1,
      }),
    TypeError,
  );

  const coordinator = new RequestSettlementCoordinator({ maximumAttempts: 2 });
  const first = admitted(coordinator, readSpec("capacity-first"));
  coordinator.stop(first.ownerLease);
  const second = admitted(coordinator, readSpec("capacity-second"));
  coordinator.stop(second.ownerLease);

  const exhausted = coordinator.begin(readSpec("capacity-third"));
  assert.deepEqual(exhausted, {
    effects: [],
    ok: false,
    reason: "coordinator-capacity-exhausted",
  });
  const duplicate = coordinator.begin({
    ...readSpec("capacity-duplicate"),
    attemptId: first.snapshot.attemptId,
  });
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.reason, "attempt-already-used");
});

void test("every modeled structural context axis revokes before dispatch", () => {
  const original = context();
  const variants: readonly ContextSnapshot[] = [
    context({ instanceId: must(parseContextInstanceId("context-b")) }),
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
    context({ mutationPolicy: "read-only" }),
  ];

  variants.forEach((changed, index) => {
    const coordinator = new RequestSettlementCoordinator();
    const request = admitted(
      coordinator,
      readSpec(`context-axis-${String(index)}`, original),
    );
    const result = coordinator.dispatch(request.ingressLease, changed);
    assert.equal(result.status, "accepted");
    assert.equal(result.publication, "none");
    assert.deepEqual(effectKinds(result.effects), [
      "discard-protected",
      "detach-local",
    ]);
    assert.equal(result.snapshot?.phase, "terminal");
    assert.equal(result.snapshot.outcome.kind, "cancelled-before-dispatch");
  });
});

void test("first terminal observation wins for every pair permutation", () => {
  const observations: readonly RequestTerminalObservation[] = [
    { kind: "completed" },
    { kind: "partial" },
    { errorCode: normalizedError, kind: "server-failure" },
    { kind: "transport-loss", loss: "connection-lost" },
    { kind: "deadline" },
  ];

  observations.forEach((firstObservation, firstIndex) => {
    observations.forEach((secondObservation, secondIndex) => {
      if (firstIndex === secondIndex) return;
      const selected = context();
      const coordinator = new RequestSettlementCoordinator();
      const request = admitted(
        coordinator,
        readSpec(
          `terminal-${String(firstIndex)}-${String(secondIndex)}`,
          selected,
        ),
      );
      coordinator.dispatch(request.ingressLease, selected);
      const first = coordinator.settle(
        request.ingressLease,
        selected,
        firstObservation,
      );
      const acceptedOutcome = first.snapshot?.outcome;
      const second = coordinator.settle(
        request.ingressLease,
        selected,
        secondObservation,
      );

      assert.equal(first.status, "accepted");
      assert.equal(second.status, "ignored");
      assert.equal(second.reason, "terminal-already-accepted");
      assert.deepEqual(second.snapshot?.outcome, acceptedOutcome);
    });
  });
});

void test("stop effect matrix is truthful before and after dispatch", () => {
  const contracts: readonly RequestCancellationContract[] = [
    { kind: "detach-only" },
    { kind: "client-abort" },
    { kind: "server-cancel" },
  ];
  assert.equal(goldenContract.revision, "r03-request-stream-v1");

  contracts.forEach((cancellation, index) => {
    const selected = context();
    const beforeCoordinator = new RequestSettlementCoordinator();
    const before = admitted(
      beforeCoordinator,
      readSpec(`stop-before-${String(index)}`, selected, { cancellation }),
    );
    const stoppedBefore = beforeCoordinator.stop(before.ownerLease);
    assert.deepEqual(
      effectKinds(stoppedBefore.effects),
      goldenContract.request.beforeDispatch,
    );
    assert.equal(
      stoppedBefore.snapshot?.outcome.kind,
      "cancelled-before-dispatch",
    );

    for (const requestClass of ["read", "mutation"] as const) {
      const coordinator = new RequestSettlementCoordinator();
      const spec =
        requestClass === "read"
          ? readSpec(`stop-${requestClass}-${String(index)}`, selected, {
              cancellation,
            })
          : sideEffectSpec(
              `stop-${requestClass}-${String(index)}`,
              requestClass,
              selected,
              { cancellation },
            );
      const request = admitted(coordinator, spec);
      coordinator.dispatch(request.ingressLease, selected);
      const stopped = coordinator.stop(request.ownerLease);
      const kinds = effectKinds(stopped.effects);
      const expected = [
        ...goldenContract.request.afterDispatch[cancellation.kind],
        ...(requestClass === "mutation"
          ? [goldenContract.request.sideEffectUncertainty]
          : []),
      ];
      assert.deepEqual(kinds, expected);
      assert.equal(
        kinds.includes("verify-uncertain-outcome"),
        requestClass === "mutation",
      );
      assert.equal(
        stopped.snapshot?.outcome.kind,
        requestClass === "mutation" ? "outcome-unknown" : "detached",
      );

      const repeated = coordinator.stop(request.ownerLease);
      assert.equal(repeated.status, "ignored");
      assert.deepEqual(repeated.effects, []);
    }
  });
});

void test("proved server cancellation requires a matching requested receipt", () => {
  const selected = context();
  const coordinator = new RequestSettlementCoordinator();
  const request = admitted(
    coordinator,
    sideEffectSpec("server-cancel", "mutation", selected, {
      cancellation: { kind: "server-cancel" },
    }),
  );
  coordinator.dispatch(request.ingressLease, selected);
  coordinator.stop(request.ownerLease);

  const mismatched = coordinator.settle(request.ingressLease, selected, {
    kind: "server-cancelled",
    receipt: {
      attemptId: must(parseAttemptId("attempt-wrong-receipt")),
      evidence: receiptEvidence,
      kind: "server-cancellation",
      requestId: request.snapshot.requestId,
    },
  });
  assert.equal(mismatched.status, "rejected");
  assert.equal(mismatched.reason, "receipt-mismatch");

  const accepted = coordinator.settle(request.ingressLease, selected, {
    kind: "server-cancelled",
    receipt: {
      attemptId: request.snapshot.attemptId,
      evidence: receiptEvidence,
      kind: "server-cancellation",
      requestId: request.snapshot.requestId,
    },
  });
  assert.equal(accepted.status, "accepted");
  assert.equal(accepted.publication, "none");
  assert.equal(accepted.snapshot?.outcome.kind, "server-cancelled-proven");

  const withoutRequestCoordinator = new RequestSettlementCoordinator();
  const withoutRequest = admitted(
    withoutRequestCoordinator,
    readSpec("server-cancel-not-requested", selected, {
      cancellation: { kind: "server-cancel" },
    }),
  );
  withoutRequestCoordinator.dispatch(withoutRequest.ingressLease, selected);
  const rejected = withoutRequestCoordinator.settle(
    withoutRequest.ingressLease,
    selected,
    {
      kind: "server-cancelled",
      receipt: {
        attemptId: withoutRequest.snapshot.attemptId,
        evidence: receiptEvidence,
        kind: "server-cancellation",
        requestId: withoutRequest.snapshot.requestId,
      },
    },
  );
  assert.equal(rejected.reason, "server-cancel-not-requested");
});

void test("proved cancellation releases only its exact uncertain transaction", () => {
  const fingerprint = must(parseTransactionFingerprint(digest("4")));
  const selected = transactionContext(fingerprint);
  const coordinator = new RequestSettlementCoordinator();
  const request = admitted(
    coordinator,
    sideEffectSpec("transaction-proved-cancel", "mutation", selected, {
      cancellation: { kind: "server-cancel" },
    }),
  );
  coordinator.dispatch(request.ingressLease, selected);
  coordinator.stop(request.ownerLease);
  const uncertain = coordinator.begin(
    readSpec("transaction-before-cancel-proof", selected),
  );
  assert.equal(uncertain.ok, false);
  assert.equal(uncertain.reason, "transaction-uncertain");

  const proved = coordinator.settle(request.ingressLease, selected, {
    kind: "server-cancelled",
    receipt: {
      attemptId: request.snapshot.attemptId,
      evidence: receiptEvidence,
      kind: "server-cancellation",
      requestId: request.snapshot.requestId,
    },
  });
  assert.equal(proved.snapshot?.outcome.kind, "server-cancelled-proven");
  assert.equal(
    coordinator.begin(readSpec("transaction-after-cancel-proof", selected)).ok,
    true,
  );
});

void test("late results after local stop cannot replace the truthful remote outcome", () => {
  const selected = context();
  const observations: readonly RequestTerminalObservation[] = [
    { kind: "completed" },
    { kind: "partial" },
    { errorCode: normalizedError, kind: "server-failure" },
    { kind: "deadline" },
    { kind: "transport-loss", loss: "connection-lost" },
  ];

  for (const [index, observation] of observations.entries()) {
    const coordinator = new RequestSettlementCoordinator();
    const request = admitted(
      coordinator,
      sideEffectSpec(`late-stop-${String(index)}`, "mutation", selected),
    );
    coordinator.dispatch(request.ingressLease, selected);
    const stopped = coordinator.stop(request.ownerLease);
    assert.equal(stopped.snapshot?.outcome.kind, "outcome-unknown");

    const late = coordinator.settle(
      request.ingressLease,
      selected,
      observation,
    );
    assert.equal(late.status, "accepted");
    assert.equal(late.publication, "none");
    assert.equal(late.snapshot?.outcome.kind, "outcome-unknown");
  }
});

void test("context revocation blocks late side-effect publication before cleanup", () => {
  const selected = context();
  const changed = context({
    actor: {
      fingerprint: must(parseActorFingerprint(digest("3"))),
      kind: "identified",
    },
  });
  const coordinator = new RequestSettlementCoordinator();
  const request = admitted(
    coordinator,
    sideEffectSpec("stale-mutation", "mutation", selected),
  );
  coordinator.dispatch(request.ingressLease, selected);

  const revoked = coordinator.revalidate(request.ownerLease, changed);
  assert.deepEqual(effectKinds(revoked.effects), [
    "discard-protected",
    "detach-local",
    "abort-client",
    "verify-uncertain-outcome",
  ]);
  assert.equal(revoked.snapshot?.ownership.kind, "revoked");
  assert.equal(revoked.snapshot.outcome.kind, "outcome-unknown");

  const late = coordinator.settle(request.ingressLease, changed, {
    kind: "completed",
  });
  assert.equal(late.status, "accepted");
  assert.equal(late.publication, "none");
  assert.equal(late.snapshot?.outcome.kind, "outcome-unknown");
});

void test("stale-context settlement latches the first valid terminal without publication", () => {
  const firstObservations: readonly RequestTerminalObservation[] = [
    { kind: "completed" },
    { kind: "partial" },
    { errorCode: normalizedError, kind: "server-failure" },
    { kind: "deadline" },
    { kind: "transport-loss", loss: "connection-lost" },
  ];
  const selected = context();
  const changed = context({ revision: must(parseContextRevision(2)) });

  firstObservations.forEach((observation, index) => {
    const coordinator = new RequestSettlementCoordinator();
    const request = admitted(
      coordinator,
      sideEffectSpec(`stale-terminal-${String(index)}`, "mutation", selected),
    );
    coordinator.dispatch(request.ingressLease, selected);
    const first = coordinator.settle(
      request.ingressLease,
      changed,
      observation,
    );
    assert.equal(first.status, "accepted");
    assert.equal(first.publication, "none");
    assert.equal(first.snapshot?.phase, "terminal");
    assert.equal(first.snapshot.outcome.kind, "outcome-unknown");
    assert.deepEqual(effectKinds(first.effects).slice(0, 3), [
      "discard-protected",
      "detach-local",
      "abort-client",
    ]);

    const second = coordinator.settle(request.ingressLease, changed, {
      kind: observation.kind === "completed" ? "partial" : "completed",
    });
    assert.equal(second.status, "ignored");
    assert.equal(second.reason, "terminal-already-accepted");
    if (second.snapshot === null) assert.fail("expected request snapshot");
    assert.deepEqual(second.snapshot.outcome, first.snapshot.outcome);
  });
});

void test("deadline and transport loss make every side effect unknown without replay", () => {
  const sideEffects: readonly SideEffectRequestClass[] = [
    "mutation",
    "authority-write",
    "transaction-control",
    "destructive",
  ];
  const terminalCases: readonly RequestTerminalObservation[] = [
    { kind: "deadline" },
    { kind: "transport-loss", loss: "connection-lost" },
    { kind: "transport-loss", loss: "protocol-closed" },
    { kind: "transport-loss", loss: "adapter-unavailable" },
  ];

  sideEffects.forEach((requestClass, classIndex) => {
    terminalCases.forEach((terminal, terminalIndex) => {
      const selected = context();
      const coordinator = new RequestSettlementCoordinator();
      const request = admitted(
        coordinator,
        sideEffectSpec(
          `unknown-${String(classIndex)}-${String(terminalIndex)}`,
          requestClass,
          selected,
        ),
      );
      coordinator.dispatch(request.ingressLease, selected);
      const result = coordinator.settle(
        request.ingressLease,
        selected,
        terminal,
      );
      assert.equal(result.snapshot?.outcome.kind, "outcome-unknown");
      assert.deepEqual(effectKinds(result.effects), [
        "verify-uncertain-outcome",
      ]);
      assert.equal(
        result.effects.some(({ kind }) => (kind as string) === "replay"),
        false,
      );
    });
  });
});

void test("explicit transactions serialize and uncertainty needs a matching receipt", () => {
  const fingerprint = must(parseTransactionFingerprint(digest("7")));
  const selected = transactionContext(fingerprint);
  const coordinator = new RequestSettlementCoordinator();
  const first = admitted(
    coordinator,
    sideEffectSpec("transaction-first", "mutation", selected),
  );

  const occupied = coordinator.begin(
    readSpec("transaction-occupied", selected),
  );
  assert.equal(occupied.ok, false);
  assert.equal(occupied.reason, "transaction-occupied");

  coordinator.dispatch(first.ingressLease, selected);
  const lost = coordinator.settle(first.ingressLease, selected, {
    kind: "transport-loss",
    loss: "connection-lost",
  });
  assert.equal(lost.snapshot?.outcome.kind, "outcome-unknown");
  assert.equal(lost.effects[0]?.kind, "verify-uncertain-outcome");

  const uncertain = coordinator.begin(
    readSpec("transaction-uncertain", selected),
  );
  assert.equal(uncertain.ok, false);
  assert.equal(uncertain.reason, "transaction-uncertain");

  const revisedSameInstance = context({
    instanceId: selected.instanceId,
    revision: must(parseContextRevision(2)),
    transaction: selected.transaction,
  });
  const uncertainAfterRevision = coordinator.begin(
    readSpec("transaction-uncertain-revision", revisedSameInstance),
  );
  assert.equal(uncertainAfterRevision.ok, false);
  assert.equal(uncertainAfterRevision.reason, "transaction-uncertain");

  const sameServerDifferentInstance = context({
    instanceId: must(parseContextInstanceId("context-independent")),
    transaction: selected.transaction,
  });
  const crossInstanceUncertain = coordinator.begin(
    readSpec(
      "transaction-same-server-new-instance",
      sameServerDifferentInstance,
    ),
  );
  assert.equal(crossInstanceUncertain.ok, false);
  assert.equal(crossInstanceUncertain.reason, "transaction-uncertain");

  const endpointAlias = context({
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("9"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("context-endpoint-alias")),
    transaction: selected.transaction,
  });
  const aliasUncertain = coordinator.begin(
    readSpec("transaction-same-node-endpoint-alias", endpointAlias),
  );
  assert.equal(aliasUncertain.ok, false);
  assert.equal(aliasUncertain.reason, "transaction-uncertain");

  const independentServer = context({
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("9"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("context-independent-server")),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("9"))),
      source,
    ),
    transaction: selected.transaction,
  });
  const independent = admitted(
    coordinator,
    readSpec("transaction-independent", independentServer),
  );
  assert.equal(independent.snapshot.transaction.kind, "bound");
  coordinator.stop(independent.ownerLease);

  assert.deepEqual(
    coordinator.resolveTransaction(first.ownerLease, {
      attemptId: first.snapshot.attemptId,
      evidence: receiptEvidence,
      fingerprint,
      kind: "not-a-resolution",
      requestId: first.snapshot.requestId,
    } as unknown as TransactionResolutionReceipt),
    { ok: false, reason: "invalid-receipt" },
  );
  for (const unsafeEvidence of [
    "Bearer raw-token-secret",
    "https://secret.invalid/path?token=raw-secret",
  ]) {
    assert.deepEqual(
      coordinator.resolveTransaction(first.ownerLease, {
        attemptId: first.snapshot.attemptId,
        evidence: unsafeEvidence as typeof receiptEvidence,
        fingerprint,
        kind: "transaction-active-proven",
        requestId: first.snapshot.requestId,
      }),
      { ok: false, reason: "invalid-receipt" },
    );
  }

  const wrongReceipt: TransactionResolutionReceipt = {
    attemptId: must(parseAttemptId("attempt-wrong-transaction")),
    evidence: receiptEvidence,
    fingerprint,
    kind: "transaction-active-proven",
    requestId: first.snapshot.requestId,
  };
  assert.deepEqual(
    coordinator.resolveTransaction(first.ownerLease, wrongReceipt),
    {
      ok: false,
      reason: "receipt-mismatch",
    },
  );

  assert.deepEqual(
    coordinator.resolveTransaction(first.ownerLease, {
      attemptId: first.snapshot.attemptId,
      evidence: "unsafe\nreceipt" as typeof receiptEvidence,
      fingerprint,
      kind: "transaction-active-proven",
      requestId: first.snapshot.requestId,
    }),
    { ok: false, reason: "invalid-receipt" },
  );

  const foreignCoordinator = new RequestSettlementCoordinator();
  const foreign = admitted(
    foreignCoordinator,
    readSpec("transaction-foreign-owner"),
  );

  const activeReceipt: TransactionResolutionReceipt = {
    attemptId: first.snapshot.attemptId,
    evidence: receiptEvidence,
    fingerprint,
    kind: "transaction-active-proven",
    requestId: first.snapshot.requestId,
  };
  assert.deepEqual(
    coordinator.resolveTransaction(foreign.ownerLease, activeReceipt),
    { ok: false, reason: "invalid-owner-lease" },
  );
  assert.deepEqual(
    coordinator.resolveTransaction(first.ownerLease, activeReceipt),
    {
      evidence: receiptEvidence,
      fingerprint,
      ok: true,
      state: "available",
    },
  );

  const resumed = admitted(
    coordinator,
    readSpec("transaction-resumed", selected),
  );
  coordinator.dispatch(resumed.ingressLease, selected);
  coordinator.settle(resumed.ingressLease, selected, {
    kind: "transport-loss",
    loss: "protocol-closed",
  });
  const closedReceipt: TransactionResolutionReceipt = {
    attemptId: resumed.snapshot.attemptId,
    disposition: "discarded",
    evidence: receiptEvidence,
    fingerprint,
    kind: "transaction-closed-proven",
    requestId: resumed.snapshot.requestId,
  };
  assert.equal(
    coordinator.resolveTransaction(resumed.ownerLease, closedReceipt).ok,
    true,
  );
  const closed = coordinator.begin(readSpec("transaction-closed", selected));
  assert.equal(closed.ok, false);
  assert.equal(closed.reason, "transaction-closed");

  const readOnly = transactionContext(
    must(parseTransactionFingerprint(digest("8"))),
    "read-only",
  );
  const blocked = new RequestSettlementCoordinator().begin(
    sideEffectSpec("transaction-read-only", "mutation", readOnly),
  );
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "read-only-transaction-side-effect");

  const readOnlyCoordinator = new RequestSettlementCoordinator();
  const control = admitted(
    readOnlyCoordinator,
    sideEffectSpec(
      "transaction-read-only-control",
      "transaction-control",
      readOnly,
    ),
  );
  assert.equal(control.snapshot.transactionEffect, "close-bound");
  readOnlyCoordinator.dispatch(control.ingressLease, readOnly);
  const closedByControl = readOnlyCoordinator.settle(
    control.ingressLease,
    readOnly,
    { kind: "completed" },
  );
  assert.equal(closedByControl.snapshot?.outcome.kind, "completed");
  const staleClosed = readOnlyCoordinator.begin(
    readSpec("transaction-stale-after-close", readOnly),
  );
  assert.equal(staleClosed.ok, false);
  assert.equal(staleClosed.reason, "transaction-closed");

  const invalidEffect = new RequestSettlementCoordinator().begin({
    ...sideEffectSpec(
      "transaction-invalid-effect",
      "transaction-control",
      readOnly,
    ),
    transactionEffect: "none",
  });
  assert.equal(invalidEffect.ok, false);
  assert.equal(invalidEffect.reason, "invalid-policy");

  if (readOnly.transaction.kind !== "bound") {
    assert.fail("expected a bound transaction context");
  }
  const unproved = context({
    transaction: {
      ...readOnly.transaction,
      serverBinding: "unproved",
    },
  });
  const unprovedAdmission = new RequestSettlementCoordinator().begin(
    readSpec("transaction-unproved-scope", unproved),
  );
  assert.equal(unprovedAdmission.ok, false);
  assert.equal(unprovedAdmission.reason, "transaction-scope-unproved");

  const inferredSource: EvidenceSource = {
    basis: [receiptEvidence],
    kind: "derived",
    observedAt,
    provenance: "inferred",
  };
  const inferredNode = context({
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("a"))),
      inferredSource,
    ),
    transaction: readOnly.transaction,
  });
  const inferredAdmission = new RequestSettlementCoordinator().begin(
    readSpec("transaction-inferred-node", inferredNode),
  );
  assert.equal(inferredAdmission.ok, false);
  assert.equal(inferredAdmission.reason, "transaction-scope-unproved");
});

void test("partial transaction close becomes uncertain while proved failure remains reusable", () => {
  const fingerprint = must(parseTransactionFingerprint(digest("9")));
  const selected = transactionContext(fingerprint);
  const partialCoordinator = new RequestSettlementCoordinator();
  const partial = admitted(
    partialCoordinator,
    sideEffectSpec(
      "transaction-close-partial",
      "transaction-control",
      selected,
    ),
  );
  partialCoordinator.dispatch(partial.ingressLease, selected);
  const ambiguous = partialCoordinator.settle(partial.ingressLease, selected, {
    kind: "partial",
  });
  assert.equal(ambiguous.publication, "none");
  assert.deepEqual(ambiguous.snapshot?.outcome, {
    cause: "partial-response",
    kind: "outcome-unknown",
  });
  assert.deepEqual(effectKinds(ambiguous.effects), [
    "verify-uncertain-outcome",
  ]);
  const blocked = partialCoordinator.begin(
    readSpec("transaction-after-partial", selected),
  );
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "transaction-uncertain");

  const failedCoordinator = new RequestSettlementCoordinator();
  const failed = admitted(
    failedCoordinator,
    sideEffectSpec("transaction-close-failed", "transaction-control", selected),
  );
  failedCoordinator.dispatch(failed.ingressLease, selected);
  failedCoordinator.settle(failed.ingressLease, selected, {
    errorCode: normalizedError,
    kind: "server-failure",
  });
  const reusable = failedCoordinator.begin(
    readSpec("transaction-after-failure", selected),
  );
  assert.equal(reusable.ok, true);
});

void test("privacy corpus cannot enter snapshots, transitions, or effects", () => {
  const sentinels = [
    "RAW_PROFILE_SECRET",
    "RAW_TRANSACTION_SECRET",
    "RAW_SCHEMA_SECRET",
    "RAW_TEMPORAL_SECRET",
    "Bearer raw-token-secret",
  ];
  const protectedContext = context({
    profile: {
      environment: "production",
      key: must(parseNodeProfileKey("safe-profile-key")),
      label: must(parseProfileLabel(sentinels[0] ?? "profile")),
    },
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(
        parseCollectionVersionId(sentinels[2] ?? "schema"),
      ),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.absent(source),
    },
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("5"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId(sentinels[3] ?? "temporal")),
    },
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("6"))),
      id: must(parseTransactionId(sentinels[1] ?? "transaction")),
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const coordinator = new RequestSettlementCoordinator();
  const forgedSpec = {
    ...sideEffectSpec("privacy", "mutation", protectedContext),
    headers: { authorization: sentinels[4] },
    payload: { raw: sentinels[2] },
    variables: { secret: sentinels[1] },
  } as unknown as RequestSpec;
  const request = admitted(coordinator, forgedSpec);
  const dispatch = coordinator.dispatch(request.ingressLease, protectedContext);
  const stopped = coordinator.stop(request.ownerLease);
  const settled = coordinator.settle(request.ingressLease, protectedContext, {
    kind: "deadline",
    queryDocument: sentinels[3],
    rawError: { message: sentinels[4], stack: sentinels[0] },
  } as RequestTerminalObservation);
  const serialized = JSON.stringify({ dispatch, request, settled, stopped });

  for (const sentinel of sentinels)
    assert.doesNotMatch(serialized, new RegExp(sentinel));
  assert.doesNotMatch(
    serialized,
    /"(?:stack|headers|variables|payload|rawError|queryDocument)"\s*:/i,
  );
  assertDeepFrozen(request);
  assertDeepFrozen(dispatch);
  assertDeepFrozen(stopped);
});

void test("bounded property corpus preserves publication and effect invariants", () => {
  const classes: readonly RequestClass[] = [
    "read",
    "mutation",
    "authority-write",
    "transaction-control",
    "destructive",
  ];
  const cancellations: readonly RequestCancellationContract[] = [
    { kind: "detach-only" },
    { kind: "client-abort" },
    { kind: "server-cancel" },
  ];
  const observations: readonly RequestTerminalObservation[] = [
    { kind: "completed" },
    { kind: "partial" },
    { errorCode: normalizedError, kind: "server-failure" },
    { kind: "deadline" },
    { kind: "transport-loss", loss: "connection-lost" },
  ];

  let corpusIndex = 0;
  for (const requestClass of classes) {
    for (const cancellation of cancellations) {
      for (const observation of observations) {
        corpusIndex += 1;
        const selected = context();
        const coordinator = new RequestSettlementCoordinator();
        const spec =
          requestClass === "read"
            ? readSpec(`property-${String(corpusIndex)}`, selected, {
                cancellation,
              })
            : sideEffectSpec(
                `property-${String(corpusIndex)}`,
                requestClass,
                selected,
                { cancellation },
              );
        const request = admitted(coordinator, spec);
        coordinator.dispatch(request.ingressLease, selected);
        const terminal = coordinator.settle(
          request.ingressLease,
          selected,
          observation,
        );
        assert.equal(terminal.status, "accepted");
        assert.equal(
          terminal.publication !== "none",
          observation.kind === "completed" || observation.kind === "partial",
        );
        if (
          requestClass !== "read" &&
          (observation.kind === "deadline" ||
            observation.kind === "transport-loss")
        ) {
          assert.equal(terminal.snapshot?.outcome.kind, "outcome-unknown");
          assert.deepEqual(effectKinds(terminal.effects), [
            "verify-uncertain-outcome",
          ]);
        }
        assertDeepFrozen(terminal);
      }
    }
  }
  assert.equal(corpusIndex, 75);
});

void test("compile-time contracts reject forged leases, payloads, and unsafe replacement", () => {
  const ids = requestIds("compile-contract");

  // @ts-expect-error Owner leases require a module-private capability brand.
  const forgedOwner: RequestOwnerLease = { ...ids, generation: 1 };
  // @ts-expect-error Ingress leases require a distinct private capability brand.
  const forgedIngress: RequestIngressLease = { ...ids, generation: 1 };
  const payloadObservation: RequestTerminalObservation = {
    kind: "completed",
    // @ts-expect-error Settlement observations never accept protected payloads.
    payload: { secret: true },
  };
  const rawErrorObservation: RequestTerminalObservation = {
    // @ts-expect-error Settlement observations never accept raw Error objects.
    error: new Error("Bearer raw-token-secret"),
    errorCode: normalizedError,
    kind: "server-failure",
  };
  // @ts-expect-error Side-effecting requests cannot opt into replacement.
  const replacingMutation: RequestSpec = {
    ...sideEffectSpec("compile-mutation"),
    ownerPolicy: "replace-read",
  };
  // @ts-expect-error Side-effecting requests cannot opt into replay.
  const replayingMutation: RequestSpec = {
    ...sideEffectSpec("compile-replay"),
    replayPolicy: "safe-read-new-attempt",
  };

  void forgedOwner;
  void forgedIngress;
  void payloadObservation;
  void rawErrorObservation;
  void replacingMutation;
  void replayingMutation;
  void safeReason;
});
