import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parseCommandIntentReview,
  parseCommandPreparationReceipt,
  parseCommandTarget,
  type CommandIntentReview,
  type CommandPreparationReceipt,
  type CommandTarget,
} from "./command-dto.ts";
import {
  commandCatalogRevision,
  commandIntentRevision,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandReceiptOmissionIds,
  commandReviewOmissionIds,
  commandReviewRevision,
} from "./command-values.ts";
import { evidenceStates } from "./evidence.ts";

const documentId = "bae-12345678-1234-5678-9abc-123456789abc";

function reviewFixture(): Record<string, unknown> {
  return {
    applicationIntent: {
      collectionVersionId: "users-v1",
      documentId,
      update: { active: true, displayName: "Ada" },
    },
    authorizationStatus: "not-evaluated",
    baselineRiskFacets: ["mutation"],
    boundary: "defradb-transactional",
    cancellationMessageId: "known-local-before-request-admission",
    catalogRevision: commandCatalogRevision,
    commandKey: "defradb.document.update-one",
    concurrencyScope: "exact-document",
    confirmation: {
      ceremony: "review-action",
      class: "routine-mutation",
    },
    contextGeneration: 7,
    escalationReasonIds: [],
    evidencePosture: "remote-live",
    finalRiskFacets: ["mutation"],
    idempotency: "non-idempotent",
    intentRevision: commandIntentRevision,
    noticeIds: [
      "application-intent-not-wire-request",
      "role-provenance-pending",
      "external-authorization-pending",
      "automatic-retry-forbidden",
      "postcondition-required",
    ],
    omissionIds: [...commandReviewOmissionIds],
    operationId: "document-update-one",
    parameterBindingRevision: commandParameterBindingRevision,
    postconditionClass: "authoritative-normalized-result",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    redactionPosture: "protected-memory-only",
    requestClass: "mutation",
    retryPolicy: "manual-new-attempt-after-verification",
    reversibility: "conditionally-reversible",
    reviewRevision: commandReviewRevision,
    runtime: "hosted-direct",
    safeTargetSummary: {
      cardinality: "one",
      identifiers: "withheld",
      kind: "document",
    },
    sensitivityClasses: ["protected-input", "protected-result"],
    target: {
      collectionVersionId: "users-v1",
      documentId,
      kind: "document",
    },
    temporalPosture: "current-only",
    transactionPosture: "allow-none-or-exact-bound-read-write",
    wireStatus: "not-materialized",
  };
}

function receiptFixture(
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> {
  return {
    acknowledgement: "not-recorded",
    actorKind: "identified",
    boundary: "defradb-transactional",
    capabilityGeneration: 4,
    capabilityState: "supported",
    catalogRevision: commandCatalogRevision,
    commandKey: "defradb.document.update-one",
    concurrencyScope: "exact-document",
    confirmationClass: "routine-mutation",
    contextGeneration: 7,
    deploymentPolicyGeneration: 2,
    dispatch: "not-dispatched",
    externalAttempt: "not-attempted",
    idempotency: "non-idempotent",
    intentRevision: commandIntentRevision,
    nodeEvidenceState: "known",
    omissionIds: [...commandReceiptOmissionIds],
    operationId: "document-update-one",
    outcome: "unavailable",
    parameterBindingRevision: commandParameterBindingRevision,
    postconditionClass: "authoritative-normalized-result",
    readWriteClass: "write",
    receiptRevision: commandPreparationReceiptRevision,
    redactionPosture: "safe-local-summary",
    request: "not-admitted",
    requestClass: "mutation",
    retryPolicy: "manual-new-attempt-after-verification",
    reversibility: "conditionally-reversible",
    reviewRevision: commandReviewRevision,
    riskFacets: ["mutation"],
    state: "reviewed",
    target: {
      cardinality: "one",
      identifiers: "withheld",
      kind: "document",
    },
    terminationReason: "none",
    ...overrides,
  };
}

function withoutUndefined(
  input: Record<string, unknown>,
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) output[key] = value;
  }
  return output;
}

function assertDeepFrozen(value: unknown, seen = new Set<object>()): void {
  if (typeof value !== "object" || value === null || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true);
  for (const key of Reflect.ownKeys(value)) {
    assertDeepFrozen(Reflect.get(value, key), seen);
  }
}

function mustReview(input: unknown): CommandIntentReview {
  const parsed = parseCommandIntentReview(input);
  assert.equal(parsed.ok, true);
  return parsed.value;
}

function mustReceipt(input: unknown): CommandPreparationReceipt {
  const parsed = parseCommandPreparationReceipt(input);
  assert.equal(parsed.ok, true);
  return parsed.value;
}

void test("all six protected command target shapes parse exactly", () => {
  const targets = [
    {
      collectionVersionId: "users-v1",
      documentId,
      kind: "document",
    },
    { kind: "bound-transaction", transactionId: "txn-1" },
    { collectionVersionId: "users-v1", kind: "collection-version" },
    {
      actorDid: "did:key:z6MkTarget",
      authorityBinding: {
        contextGeneration: 7,
        kind: "current-node-authority",
      },
      kind: "nac-relation",
      relation: "admin",
    },
    { kind: "local-node-profile", profileKey: "local_node-1" },
    { keyHandle: "signing_key-1", kind: "key-entry" },
  ];

  for (const target of targets) {
    const parsed = parseCommandTarget(target);
    assert.equal(parsed.ok, true, target.kind);
    assertDeepFrozen(parsed);
  }
});

void test("target parsing rejects aliases, extra fields, and wrong semantic roles", () => {
  for (const target of [
    { collectionVersionId: "users-v1", documentId, kind: "Document" },
    {
      collectionVersionId: "users-v1",
      documentId: documentId.toUpperCase(),
      kind: "document",
    },
    {
      actorDid: "*",
      authorityBinding: {
        contextGeneration: 1,
        kind: "current-node-authority",
      },
      kind: "nac-relation",
      relation: "admin",
    },
    {
      actorDid: "did:key:z6MkTarget",
      authorityBinding: {
        contextGeneration: 1,
        kind: "current-node-authority",
      },
      kind: "nac-relation",
      relation: "owner",
    },
    { keyHandle: "../../secret", kind: "key-entry" },
    { kind: "local-node-profile", path: "/tmp/node", profileKey: "node-1" },
  ]) {
    assert.deepEqual(parseCommandTarget(target), {
      error: { code: "invalid-format", field: "commandTarget" },
      ok: false,
    });
  }
});

void test("intent review capture is exact, detached, and recursively frozen", () => {
  const input = reviewFixture();
  const applicationIntent = input["applicationIntent"] as {
    update: { displayName: string };
  };
  const review = mustReview(input);
  applicationIntent.update.displayName = "changed after capture";

  assert.equal(
    (
      review.applicationIntent["update"] as Readonly<{
        displayName: string;
      }>
    ).displayName,
    "Ada",
  );
  assert.equal(review.safeTargetSummary.kind, review.target.kind);
  assert.deepEqual(review.escalationReasonIds, []);
  assert.deepEqual(review.omissionIds, commandReviewOmissionIds);
  assertDeepFrozen(review);
});

void test("nontransactional reviews include the exact non-atomicity notice", () => {
  const input = reviewFixture();
  input["boundary"] = "companion-host";
  input["noticeIds"] = [
    "application-intent-not-wire-request",
    "role-provenance-pending",
    "external-authorization-pending",
    "effect-outside-defradb-transaction",
    "automatic-retry-forbidden",
    "postcondition-required",
  ];
  const review = mustReview(input);
  assert.equal(review.noticeIds[3], "effect-outside-defradb-transaction");

  input["noticeIds"] = (input["noticeIds"] as unknown[]).filter(
    (value) => value !== "effect-outside-defradb-transaction",
  );
  assert.equal(parseCommandIntentReview(input).ok, false);
});

void test("review parser rejects semantic-array drift and target-summary mismatch", () => {
  const mutations: ((value: Record<string, unknown>) => void)[] = [
    (value) => {
      value["baselineRiskFacets"] = ["consequential", "mutation"];
      value["finalRiskFacets"] = ["consequential", "mutation"];
    },
    (value) => {
      value["finalRiskFacets"] = ["mutation", "consequential"];
    },
    (value) => {
      value["escalationReasonIds"] = ["invented-reason"];
    },
    (value) => {
      value["sensitivityClasses"] = ["protected-result", "protected-input"];
    },
    (value) => {
      value["omissionIds"] = [...commandReviewOmissionIds].reverse();
    },
    (value) => {
      value["safeTargetSummary"] = {
        cardinality: "one",
        identifiers: "withheld",
        kind: "collection-version",
      };
    },
  ];

  for (const mutate of mutations) {
    const input = reviewFixture();
    mutate(input);
    assert.equal(parseCommandIntentReview(input).ok, false);
  }
});

void test("NAC review targets bind the exact current context generation", () => {
  const input = reviewFixture();
  input["target"] = {
    actorDid: "did:key:z6MkTarget",
    authorityBinding: {
      contextGeneration: 7,
      kind: "current-node-authority",
    },
    kind: "nac-relation",
    relation: "admin",
  };
  input["safeTargetSummary"] = {
    cardinality: "one",
    identifiers: "withheld",
    kind: "nac-relation",
  };
  assert.equal(parseCommandIntentReview(input).ok, true);

  (
    input["target"] as {
      authorityBinding: { contextGeneration: number };
    }
  ).authorityBinding.contextGeneration = 8;
  assert.equal(parseCommandIntentReview(input).ok, false);
});

void test("typed confirmation capture is bounded and exact", () => {
  const input = reviewFixture();
  input["confirmation"] = {
    ceremony: "typed-critical",
    class: "irreversible",
    requiredPhrase: "TRUNCATE users-v1",
  };
  const review = mustReview(input);
  assert.equal(review.confirmation.ceremony, "typed-critical");
  assert.equal(review.confirmation.requiredPhrase, "TRUNCATE users-v1");

  input["confirmation"] = {
    ceremony: "typed-critical",
    class: "irreversible",
    requiredPhrase: "x".repeat(1_025),
  };
  assert.equal(parseCommandIntentReview(input).ok, false);
  input["confirmation"] = {
    ceremony: "review-action",
    class: "routine-mutation",
    requiredPhrase: "unexpected",
  };
  assert.equal(parseCommandIntentReview(input).ok, false);
});

void test("review parser never invokes accessors and collapses hostile reflection", () => {
  let getterCalls = 0;
  const accessor = reviewFixture();
  Object.defineProperty(accessor, "commandKey", {
    enumerable: true,
    get: () => {
      getterCalls += 1;
      return "defradb.document.update-one";
    },
  });
  assert.equal(parseCommandIntentReview(accessor).ok, false);
  assert.equal(getterCalls, 0);

  const proxy = new Proxy(reviewFixture(), {
    ownKeys: () => {
      throw new Error("secret reflection detail");
    },
  });
  const parsedProxy = parseCommandIntentReview(proxy);
  assert.deepEqual(parsedProxy, {
    error: { code: "invalid-format", field: "commandIntentReview" },
    ok: false,
  });
  assert.equal(JSON.stringify(parsedProxy).includes("secret"), false);
  assertDeepFrozen(parsedProxy);
});

void test("review parser rejects cyclic, symbolic, sparse, and non-plain inputs", () => {
  const cyclicIntent: Record<string, unknown> = {};
  cyclicIntent["self"] = cyclicIntent;
  const cyclic = reviewFixture();
  cyclic["applicationIntent"] = cyclicIntent;

  const symbolicIntent = { update: true };
  Object.defineProperty(symbolicIntent, Symbol("protected"), {
    enumerable: true,
    value: "secret",
  });
  const symbolic = reviewFixture();
  symbolic["applicationIntent"] = symbolicIntent;

  const sparse = reviewFixture();
  sparse["baselineRiskFacets"] = new Array(1);

  class NonPlainIntent {
    readonly value = true;
  }
  const nonPlain = reviewFixture();
  nonPlain["applicationIntent"] = new NonPlainIntent();

  const extra = reviewFixture();
  extra["unreviewed"] = true;

  for (const input of [cyclic, symbolic, sparse, nonPlain, extra]) {
    assert.equal(parseCommandIntentReview(input).ok, false);
  }
});

void test("preparation receipts contain only the safe exact projection", () => {
  const receipt = mustReceipt(withoutUndefined(receiptFixture()));
  assert.equal(receipt.state, "reviewed");
  assert.equal(receipt.terminationReason, "none");
  assert.deepEqual(receipt.omissionIds, commandReceiptOmissionIds);
  assert.equal(JSON.stringify(receipt).includes(documentId), false);
  assert.equal("applicationIntent" in receipt, false);
  assertDeepFrozen(receipt);
});

void test("receipt state, acknowledgement, and termination truth is enforced", () => {
  const accepted = [
    {
      acknowledgement: "not-recorded",
      state: "reviewed",
      terminationReason: "none",
    },
    {
      acknowledgement: "recorded",
      state: "acknowledged",
      terminationReason: "none",
    },
    {
      acknowledgement: "recorded",
      state: "adapter-preparation-ready",
      terminationReason: "none",
    },
    {
      acknowledgement: "not-recorded",
      state: "cancelled-before-request-admission",
      terminationReason: "explicit-cancel",
    },
    {
      acknowledgement: "recorded",
      state: "revoked-before-request-admission",
      terminationReason: "context-replaced",
    },
  ];
  for (const state of accepted) {
    assert.equal(
      parseCommandPreparationReceipt(withoutUndefined(receiptFixture(state)))
        .ok,
      true,
    );
  }

  const rejected = [
    {
      acknowledgement: "recorded",
      state: "reviewed",
      terminationReason: "none",
    },
    {
      acknowledgement: "not-recorded",
      state: "adapter-preparation-ready",
      terminationReason: "none",
    },
    {
      acknowledgement: "recorded",
      state: "cancelled-before-request-admission",
      terminationReason: "context-replaced",
    },
    {
      acknowledgement: "recorded",
      state: "revoked-before-request-admission",
      terminationReason: "explicit-cancel",
    },
  ];
  for (const state of rejected) {
    assert.equal(
      parseCommandPreparationReceipt(withoutUndefined(receiptFixture(state)))
        .ok,
      false,
    );
  }
});

void test("receipt evidence/actor vocabularies are closed and support every exact state", () => {
  for (const nodeEvidenceState of evidenceStates) {
    assert.equal(
      parseCommandPreparationReceipt(
        withoutUndefined(receiptFixture({ nodeEvidenceState })),
      ).ok,
      true,
      nodeEvidenceState,
    );
  }
  for (const actorKind of ["anonymous", "identified", "unresolved"] as const) {
    assert.equal(
      parseCommandPreparationReceipt(
        withoutUndefined(receiptFixture({ actorKind })),
      ).ok,
      true,
      actorKind,
    );
  }
  for (const capabilityState of [
    "unsupported",
    "unknown",
    "stale",
    "not-authorized-to-inspect",
    "error",
  ]) {
    assert.equal(
      parseCommandPreparationReceipt(
        withoutUndefined(receiptFixture({ capabilityState })),
      ).ok,
      false,
      capabilityState,
    );
  }
});

void test("receipt parser rejects extra protected detail and hostile properties", () => {
  const withProtectedDetail = withoutUndefined(
    receiptFixture({ documentId, rawRequest: { documentId } }),
  );
  assert.equal(parseCommandPreparationReceipt(withProtectedDetail).ok, false);

  const wrongOmissions = withoutUndefined(
    receiptFixture({ omissionIds: [...commandReceiptOmissionIds].slice(1) }),
  );
  assert.equal(parseCommandPreparationReceipt(wrongOmissions).ok, false);

  let getterCalls = 0;
  const accessor = withoutUndefined(receiptFixture());
  Object.defineProperty(accessor, "outcome", {
    enumerable: true,
    get: () => {
      getterCalls += 1;
      return "unavailable";
    },
  });
  assert.equal(parseCommandPreparationReceipt(accessor).ok, false);
  assert.equal(getterCalls, 0);
});

void test("closed DTO types reject broadened capability and target meanings", () => {
  type CapabilityState = CommandPreparationReceipt["capabilityState"];
  const supported: CapabilityState = "supported";
  // @ts-expect-error A preparation receipt cannot claim an unsupported command.
  const unsupported: CapabilityState = "unsupported";
  const documentTarget = parseCommandTarget({
    collectionVersionId: "users-v1",
    documentId,
    kind: "document",
  });
  assert.equal(documentTarget.ok, true);
  const target: CommandTarget = documentTarget.value;
  // @ts-expect-error Reserved remote-node targets are not in the v1 union.
  const futureTarget: CommandTarget = { kind: "remote-node" };
  assert.equal(supported, "supported");
  assert.equal(unsupported, "unsupported");
  assert.equal(target.kind, "document");
  assert.equal(futureTarget.kind, "remote-node");
});
