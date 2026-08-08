import assert from "node:assert/strict";
import { test } from "node:test";

import {
  commandCatalogRevision,
  commandIntentRevision,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandReviewRevision,
  createContextSnapshot,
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
  parseGlobalSchemaFingerprint,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeOverlayFingerprint,
  parseNodeProfileKey,
  parseProfileLabel,
  parseTemporalTargetFingerprint,
  parseTemporalTargetId,
  parseTransactionFingerprint,
  parseTransactionId,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type ParseResult,
} from "@defrastudio/domain";

import {
  classifyCommandIntent,
  commandCatalog,
  commandCatalogContract,
  commandContextFailure,
  resolveCommandDefinition,
} from "./command-catalog.ts";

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
const collectionId = must(parseCollectionVersionId("books-v1"));

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  const base: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(digest("a"))),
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
      must(parseCapabilityProfileFingerprint(digest("b"))),
      source,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(digest("c"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(digest("d"))),
      },
      source,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("e"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("context-a")),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(digest("f"))),
        status: "enabled",
      },
      source,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("1"))),
      source,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Node A")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("2")),
      ),
      collectionVersionId: collectionId,
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("3"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("4"))),
        source,
      ),
    },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
  };
  return createContextSnapshot({ ...base, ...overrides });
}

function definition(key: (typeof commandCatalog)[number]["commandKey"]) {
  const resolved = resolveCommandDefinition(key);
  if (resolved === null) assert.fail(`missing command definition: ${key}`);
  return resolved;
}

function recontext(
  base: ContextSnapshot,
  overrides: Partial<ContextSnapshotInput>,
): ContextSnapshot {
  return createContextSnapshot({ ...base, ...overrides });
}

function boundTransaction(
  id: string,
  mode: "read-only" | "read-write" = "read-write",
  serverBinding: "proved" | "unproved" = "proved",
): ContextSnapshotInput["transaction"] {
  return {
    fingerprint: must(parseTransactionFingerprint(digest("8"))),
    id: must(parseTransactionId(id)),
    kind: "bound",
    mode,
    serverBinding,
  };
}

function eligibilityRows() {
  const exactTransaction = boundTransaction("tx-a");
  return [
    {
      baseline: context(),
      input: Object.freeze({
        collectionVersionId: "books-v1",
        documentId: "bae-00000000-0000-0000-0000-000000000010",
        update: Object.freeze({ title: "Matrix update" }),
      }),
      key: "defradb.document.update-one",
    },
    {
      baseline: context({ transaction: exactTransaction }),
      input: Object.freeze({ transactionId: "tx-a" }),
      key: "defradb.transaction.commit",
    },
    {
      baseline: context(),
      input: Object.freeze({ collectionVersionId: "books-v1" }),
      key: "defradb.collection.truncate",
    },
    {
      baseline: context(),
      input: Object.freeze({
        actorDid: "did:example:matrix-actor",
        relation: "admin",
      }),
      key: "defradb.nac.admin.add",
    },
    {
      baseline: context({ runtime: "local-companion" }),
      input: Object.freeze({ profileKey: "node-a" }),
      key: "companion.node.stop-graceful",
    },
    {
      baseline: context({ runtime: "local-companion" }),
      input: Object.freeze({ profileKey: "node-a" }),
      key: "companion.node.kill-force",
    },
    {
      baseline: context({ runtime: "local-companion" }),
      input: Object.freeze({ keyHandle: "key-a", purpose: "reveal" }),
      key: "companion.keyring.secret-reveal",
    },
  ] as const;
}

function classifiedEligibilityRows() {
  return eligibilityRows().map((row) => {
    const catalogDefinition = definition(row.key);
    const result = classifyCommandIntent(
      catalogDefinition,
      row.input,
      row.baseline,
      11,
    );
    if (!result.ok) {
      assert.fail(`baseline classification failed for ${row.key}`);
    }
    assert.equal(
      commandContextFailure(catalogDefinition, result.intent, row.baseline),
      null,
      `baseline context failed for ${row.key}`,
    );
    return Object.freeze({
      ...row,
      definition: catalogDefinition,
      intent: result.intent,
    });
  });
}

void test("catalog revisions and seven fixed definitions are exact and immutable", () => {
  assert.deepEqual(commandCatalogContract, {
    catalogRevision: commandCatalogRevision,
    intentRevision: commandIntentRevision,
    noticeIds: [
      "application-intent-not-wire-request",
      "role-provenance-pending",
      "external-authorization-pending",
      "effect-outside-defradb-transaction",
      "automatic-retry-forbidden",
      "postcondition-required",
    ],
    parameterBindingRevision: commandParameterBindingRevision,
    preparationReceiptRevision: commandPreparationReceiptRevision,
    receiptOmissionIds: [
      "exact-parameters-withheld",
      "stable-identifiers-withheld",
      "wire-request-unavailable",
      "role-provenance-unverified",
      "external-authorization-unverified",
      "external-outcome-unavailable",
      "wall-clock-unavailable",
    ],
    reviewOmissionIds: [
      "wire-request-unavailable",
      "role-provenance-unverified",
      "external-authorization-unverified",
      "human-presence-unproved",
      "external-outcome-unavailable",
      "wall-clock-unavailable",
    ],
    reviewRevision: commandReviewRevision,
  });
  assert.deepEqual(
    commandCatalog.map(({ commandKey }) => commandKey),
    [
      "defradb.document.update-one",
      "defradb.transaction.commit",
      "defradb.collection.truncate",
      "defradb.nac.admin.add",
      "companion.node.stop-graceful",
      "companion.node.kill-force",
      "companion.keyring.secret-reveal",
    ],
  );
  assert.equal(Object.isFrozen(commandCatalog), true);
  for (const item of commandCatalog) {
    assert.equal(Object.isFrozen(item), true);
    assert.equal(Object.isFrozen(item.baselineRiskFacets), true);
    assert.equal(Object.isFrozen(item.noticeIds), true);
    assert.equal(Object.isFrozen(item.runtimeModes), true);
    assert.equal(Object.isFrozen(item.sensitivityClasses), true);
  }
  assert.equal(resolveCommandDefinition("unlisted-command"), null);
});

void test("catalog keeps orthogonal classification and retry policy exact", () => {
  assert.deepEqual(
    commandCatalog.map((item) => ({
      boundary: item.boundary,
      ceremony: item.confirmationCeremony,
      class: item.requestClass,
      command: item.commandKey,
      retry: item.retryPolicy,
    })),
    [
      {
        boundary: "defradb-transactional",
        ceremony: "review-action",
        class: "mutation",
        command: "defradb.document.update-one",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "defradb-transactional",
        ceremony: "explicit-acknowledgement",
        class: "transaction-control",
        command: "defradb.transaction.commit",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "defradb-immediate",
        ceremony: "typed-critical",
        class: "destructive",
        command: "defradb.collection.truncate",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "defradb-immediate",
        ceremony: "explicit-acknowledgement",
        class: "authority-write",
        command: "defradb.nac.admin.add",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "companion-host",
        ceremony: "explicit-acknowledgement",
        class: "mutation",
        command: "companion.node.stop-graceful",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "companion-host",
        ceremony: "typed-critical",
        class: "destructive",
        command: "companion.node.kill-force",
        retry: "manual-new-attempt-after-verification",
      },
      {
        boundary: "companion-host",
        ceremony: "typed-critical",
        class: "destructive",
        command: "companion.keyring.secret-reveal",
        retry: "never",
      },
    ],
  );
});

void test("the seven-row catalog is an exact all-field golden", () => {
  assert.deepEqual(commandCatalog, [
    {
      baselineRiskFacets: ["mutation"],
      boundary: "defradb-transactional",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "document-update",
      commandKey: "defradb.document.update-one",
      concurrencyScope: "exact-document",
      confirmationCeremony: "review-action",
      confirmationClass: "routine-mutation",
      evidencePosture: "remote-live",
      idempotency: "non-idempotent",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "document-update-one",
      ownerPolicy: "reject-occupied",
      postconditionClass: "authoritative-normalized-result",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "mutation",
      reversibility: "conditionally-reversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: [
        "embedded-same-origin",
        "hosted-direct",
        "browser-wasm",
        "local-companion",
      ],
      sensitivityClasses: ["protected-input", "protected-result"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "allow-none-or-exact-bound-read-write",
    },
    {
      baselineRiskFacets: ["mutation", "consequential", "irreversible"],
      boundary: "defradb-transactional",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "transaction-commit",
      commandKey: "defradb.transaction.commit",
      concurrencyScope: "exact-bound-transaction",
      confirmationCeremony: "explicit-acknowledgement",
      confirmationClass: "irreversible",
      evidencePosture: "remote-live",
      idempotency: "unknown",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "transaction-commit",
      ownerPolicy: "reject-occupied",
      postconditionClass: "transaction-close-proof",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "transaction-control",
      reversibility: "irreversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: [
        "embedded-same-origin",
        "hosted-direct",
        "browser-wasm",
        "local-companion",
      ],
      sensitivityClasses: ["protected-target", "protected-result"],
      temporalPosture: "current-only",
      transactionEffect: "close-bound",
      transactionPosture: "require-exact-bound-read-write-close",
    },
    {
      baselineRiskFacets: ["mutation", "destructive", "irreversible"],
      boundary: "defradb-immediate",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "collection-truncate",
      commandKey: "defradb.collection.truncate",
      concurrencyScope: "selected-collection-version",
      confirmationCeremony: "typed-critical",
      confirmationClass: "irreversible",
      evidencePosture: "remote-live",
      idempotency: "unknown",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "effect-outside-defradb-transaction",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "collection-truncate",
      ownerPolicy: "reject-occupied",
      postconditionClass: "collection-truncate-proof",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "destructive",
      reversibility: "irreversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: [
        "embedded-same-origin",
        "hosted-direct",
        "browser-wasm",
        "local-companion",
      ],
      sensitivityClasses: ["protected-target", "protected-result"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "require-none",
    },
    {
      baselineRiskFacets: ["mutation", "consequential", "authority-changing"],
      boundary: "defradb-immediate",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "nac-admin-add",
      commandKey: "defradb.nac.admin.add",
      concurrencyScope: "current-node-authority",
      confirmationCeremony: "explicit-acknowledgement",
      confirmationClass: "authority-changing",
      evidencePosture: "remote-live",
      idempotency: "idempotent",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "effect-outside-defradb-transaction",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "nac-admin-add",
      ownerPolicy: "reject-occupied",
      postconditionClass: "relationship-add-proof",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "authority-write",
      reversibility: "reversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: [
        "embedded-same-origin",
        "hosted-direct",
        "browser-wasm",
        "local-companion",
      ],
      sensitivityClasses: ["protected-actor", "protected-authority"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "require-none",
    },
    {
      baselineRiskFacets: ["mutation", "consequential", "privileged-host"],
      boundary: "companion-host",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "node-stop-graceful",
      commandKey: "companion.node.stop-graceful",
      concurrencyScope: "local-node-profile",
      confirmationCeremony: "explicit-acknowledgement",
      confirmationClass: "consequential",
      evidencePosture: "local-profile",
      idempotency: "unknown",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "effect-outside-defradb-transaction",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "node-stop-graceful",
      ownerPolicy: "reject-occupied",
      postconditionClass: "process-stopped-proof",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "mutation",
      reversibility: "conditionally-reversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: ["local-companion"],
      sensitivityClasses: ["protected-profile", "protected-result"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "require-none",
    },
    {
      baselineRiskFacets: [
        "mutation",
        "consequential",
        "destructive",
        "privileged-host",
      ],
      boundary: "companion-host",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "node-kill-force",
      commandKey: "companion.node.kill-force",
      concurrencyScope: "local-node-profile",
      confirmationCeremony: "typed-critical",
      confirmationClass: "destructive",
      evidencePosture: "local-profile",
      idempotency: "unknown",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "effect-outside-defradb-transaction",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "node-kill-force",
      ownerPolicy: "reject-occupied",
      postconditionClass: "process-absent-proof",
      readWriteClass: "write",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "verify-before-new-attempt",
      replayPolicy: "never",
      requestClass: "destructive",
      reversibility: "conditionally-reversible",
      retryPolicy: "manual-new-attempt-after-verification",
      runtimeModes: ["local-companion"],
      sensitivityClasses: ["protected-profile", "protected-result"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "require-none",
    },
    {
      baselineRiskFacets: [
        "consequential",
        "secret",
        "privileged-host",
        "destructive-read",
      ],
      boundary: "companion-host",
      cancellation: "detach-only",
      cancellationMessageId: "known-local-before-request-admission",
      capabilityId: "keyring-secret-reveal",
      commandKey: "companion.keyring.secret-reveal",
      concurrencyScope: "opaque-key-entry",
      confirmationCeremony: "typed-critical",
      confirmationClass: "secret",
      evidencePosture: "local-profile",
      idempotency: "unknown",
      noticeIds: [
        "application-intent-not-wire-request",
        "role-provenance-pending",
        "external-authorization-pending",
        "effect-outside-defradb-transaction",
        "automatic-retry-forbidden",
        "postcondition-required",
      ],
      operationId: "keyring-secret-reveal",
      ownerPolicy: "reject-occupied",
      postconditionClass: "protected-secret-result",
      readWriteClass: "sensitive-read",
      receiptRevision: commandPreparationReceiptRevision,
      recoveryMessageId: "retry-prohibited",
      replayPolicy: "never",
      requestClass: "destructive",
      reversibility: "irreversible",
      retryPolicy: "never",
      runtimeModes: ["local-companion"],
      sensitivityClasses: ["protected-handle", "secret-result"],
      temporalPosture: "current-only",
      transactionEffect: "none",
      transactionPosture: "require-none",
    },
  ]);
});

void test("document update derives exact shared and exclusive resource claims", () => {
  const selected = context();
  const classified = classifyCommandIntent(
    definition("defradb.document.update-one"),
    Object.freeze({
      collectionVersionId: "books-v1",
      documentId: "bae-00000000-0000-0000-0000-000000000001",
      update: Object.freeze({ title: "A" }),
    }),
    selected,
    7,
  );
  assert.equal(classified.ok, true);
  assert.deepEqual(classified.intent.target, {
    collectionVersionId: "books-v1",
    documentId: "bae-00000000-0000-0000-0000-000000000001",
    kind: "document",
  });
  assert.deepEqual(classified.intent.claims, [
    {
      key: [
        "defrastudio-command-resource-v1",
        "remote-node",
        digest("1"),
        "collection-contents",
        "books-v1",
      ],
      mode: "shared",
    },
    {
      key: [
        "defrastudio-command-resource-v1",
        "remote-node",
        digest("1"),
        "document",
        "books-v1",
        "bae-00000000-0000-0000-0000-000000000001",
      ],
      mode: "exclusive",
    },
  ]);
});

void test("transaction-bound update and commit share the exact transaction key", () => {
  const transactionId = must(parseTransactionId("tx-a"));
  const selected = context({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("8"))),
      id: transactionId,
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const update = classifyCommandIntent(
    definition("defradb.document.update-one"),
    Object.freeze({
      collectionVersionId: "books-v1",
      documentId: "bae-00000000-0000-0000-0000-000000000002",
      update: Object.freeze({ title: "B" }),
    }),
    selected,
    1,
  );
  const commit = classifyCommandIntent(
    definition("defradb.transaction.commit"),
    Object.freeze({ transactionId: "tx-a" }),
    selected,
    1,
  );
  assert.equal(update.ok, true);
  assert.equal(commit.ok, true);
  assert.deepEqual(update.intent.claims[0]?.key, commit.intent.claims[0]?.key);
  assert.equal(update.intent.claims[0]?.mode, "shared");
  assert.equal(commit.intent.claims[0]?.mode, "exclusive");
  assert.equal(
    commandContextFailure(
      definition("defradb.transaction.commit"),
      commit.intent,
      selected,
    ),
    null,
  );
});

void test("critical families derive exact non-normalized phrases", () => {
  const local = context({ runtime: "local-companion" });
  const cases = [
    [
      "defradb.collection.truncate",
      Object.freeze({ collectionVersionId: "books-v1" }),
      "TRUNCATE books-v1",
    ],
    [
      "companion.node.kill-force",
      Object.freeze({ profileKey: "node-a" }),
      "FORCE KILL node-a",
    ],
    [
      "companion.keyring.secret-reveal",
      Object.freeze({ keyHandle: "key-a", purpose: "export" }),
      "EXPORT KEY key-a",
    ],
  ] as const;
  for (const [key, input, phrase] of cases) {
    const result = classifyCommandIntent(definition(key), input, local, 3);
    assert.equal(result.ok, true);
    assert.equal(result.intent.confirmation.ceremony, "typed-critical");
    assert.equal(result.intent.confirmation.requiredPhrase, phrase);
  }
});

void test("NAC classification rejects wildcard before DID parsing and binds publication", () => {
  const definitionValue = definition("defradb.nac.admin.add");
  assert.deepEqual(
    classifyCommandIntent(
      definitionValue,
      Object.freeze({ actorDid: "*", relation: "admin" }),
      context(),
      9,
    ),
    { ok: false, reason: "nac-wildcard-prohibited" },
  );
  const accepted = classifyCommandIntent(
    definitionValue,
    Object.freeze({ actorDid: "did:example:actor-a", relation: "admin" }),
    context(),
    9,
  );
  assert.equal(accepted.ok, true);
  assert.deepEqual(accepted.intent.target, {
    actorDid: "did:example:actor-a",
    authorityBinding: {
      contextGeneration: 9,
      kind: "current-node-authority",
    },
    kind: "nac-relation",
    relation: "admin",
  });
});

void test("every exact family rejects extra, missing, and malformed intent", () => {
  const selected = context({ runtime: "local-companion" });
  const cases = [
    [
      "defradb.document.update-one",
      {
        collectionVersionId: "books-v1",
        documentId: "not-a-doc",
        update: { title: "A" },
      },
    ],
    ["defradb.transaction.commit", { transactionId: "tx-a", extra: true }],
    ["defradb.collection.truncate", {}],
    [
      "defradb.nac.admin.add",
      { actorDid: "did:example:a", relation: "reader" },
    ],
    ["companion.node.stop-graceful", { profileKey: "../node" }],
    ["companion.node.kill-force", { profileKey: "node-a", timeout: 1 }],
    [
      "companion.keyring.secret-reveal",
      { keyHandle: "key-a", purpose: "print" },
    ],
  ] as const;
  for (const [key, input] of cases) {
    assert.deepEqual(
      classifyCommandIntent(definition(key), input, selected, 1),
      { ok: false, reason: "invalid-intent" },
    );
  }
});

void test("valid remote intents preserve unavailable node evidence as a context failure", () => {
  const withoutNodeEvidence = context({
    nodeIdentity: evidence.absent(source),
  });
  const remoteCases = [
    [
      "defradb.document.update-one",
      {
        collectionVersionId: "books-v1",
        documentId: "bae-00000000-0000-0000-0000-000000000003",
        update: { title: "A" },
      },
    ],
    ["defradb.transaction.commit", { transactionId: "tx-a" }],
    ["defradb.collection.truncate", { collectionVersionId: "books-v1" }],
    ["defradb.nac.admin.add", { actorDid: "did:example:a", relation: "admin" }],
  ] as const;

  for (const [key, input] of remoteCases) {
    assert.deepEqual(
      classifyCommandIntent(definition(key), input, withoutNodeEvidence, 1),
      { ok: false, reason: "remote-evidence-unavailable" },
    );
  }

  assert.deepEqual(
    classifyCommandIntent(
      definition("defradb.document.update-one"),
      Object.freeze({ collectionVersionId: "books-v1" }),
      withoutNodeEvidence,
      1,
    ),
    { ok: false, reason: "invalid-intent" },
  );
});

void test("fabricated definitions and copied classified intents cannot downgrade safety", () => {
  const fixed = definition("defradb.collection.truncate");
  const selected = context();
  const fabricated = Object.freeze({
    ...fixed,
    baselineRiskFacets: Object.freeze(["mutation"] as const),
    confirmationCeremony: "review-action" as const,
    confirmationClass: "routine-mutation" as const,
  });
  assert.deepEqual(
    classifyCommandIntent(
      fabricated,
      Object.freeze({ collectionVersionId: "books-v1" }),
      selected,
      1,
    ),
    { ok: false, reason: "invalid-intent" },
  );

  const classified = classifyCommandIntent(
    fixed,
    Object.freeze({ collectionVersionId: "books-v1" }),
    selected,
    1,
  );
  assert.equal(classified.ok, true);
  const revokedDefinition = Proxy.revocable(fixed, {});
  revokedDefinition.revoke();
  assert.doesNotThrow(() => {
    assert.deepEqual(
      classifyCommandIntent(
        revokedDefinition.proxy,
        Object.freeze({ collectionVersionId: "books-v1" }),
        selected,
        1,
      ),
      { ok: false, reason: "invalid-intent" },
    );
    assert.equal(
      commandContextFailure(
        revokedDefinition.proxy,
        classified.intent,
        selected,
      ),
      "invalid-intent",
    );
  });
  assert.equal(
    commandContextFailure(
      fixed,
      Object.freeze({ ...classified.intent }),
      selected,
    ),
    "invalid-intent",
  );
  assert.equal(commandContextFailure(fixed, classified.intent, selected), null);
});

void test("all seven rows enforce the exact runtime, temporal, and read-only guard matrix", () => {
  const rows = classifiedEligibilityRows();
  const runtimes = [
    "embedded-same-origin",
    "hosted-direct",
    "browser-wasm",
    "local-companion",
  ] as const;
  const historical = {
    fingerprint: must(parseTemporalTargetFingerprint(digest("9"))),
    kind: "historical" as const,
    targetId: must(parseTemporalTargetId("matrix-past")),
  };

  assert.equal(rows.length, 7);
  for (const row of rows) {
    for (const runtime of runtimes) {
      const expected =
        row.definition.evidencePosture === "local-profile" &&
        runtime !== "local-companion"
          ? "unsupported-runtime"
          : null;
      assert.equal(
        commandContextFailure(
          row.definition,
          row.intent,
          recontext(row.baseline, { runtime }),
        ),
        expected,
        `${row.key} at ${runtime}`,
      );
    }
    assert.equal(
      commandContextFailure(
        row.definition,
        row.intent,
        recontext(row.baseline, { temporal: historical }),
      ),
      "historical-context-prohibited",
      `${row.key} historical`,
    );
    assert.equal(
      commandContextFailure(
        row.definition,
        row.intent,
        recontext(row.baseline, { mutationPolicy: "read-only" }),
      ),
      "read-only-policy",
      `${row.key} read-only`,
    );
  }
});

void test("remote-live evidence fails closed while local-profile rows need no remote node", () => {
  const rows = classifiedEligibilityRows();
  const remoteRows = rows.filter(
    (row) => row.definition.evidencePosture === "remote-live",
  );
  const localRows = rows.filter(
    (row) => row.definition.evidencePosture === "local-profile",
  );
  const userInputSource: EvidenceSource = Object.freeze({
    kind: "user-input",
    observedAt,
    provenance: "user-input",
  });
  const unavailableRemoteAxes = [
    ["endpoint", { endpoint: evidence.absent(source) }],
    ["node identity", { nodeIdentity: evidence.absent(source) }],
    ["API contract", { apiContract: evidence.absent(source) }],
    ["capability contract", { capabilityContract: evidence.absent(source) }],
    ["capability profile", { capabilityProfile: evidence.absent(source) }],
  ] as const satisfies readonly (readonly [
    string,
    Partial<ContextSnapshotInput>,
  ])[];
  const untrustedObservedAxes = [
    [
      "node identity",
      {
        nodeIdentity: evidence.known(
          must(parseNodeIdentityFingerprint(digest("1"))),
          userInputSource,
        ),
      },
    ],
    [
      "API contract",
      {
        apiContract: evidence.known(
          must(parseApiContractRevision("api-v1")),
          userInputSource,
        ),
      },
    ],
    [
      "capability contract",
      {
        capabilityContract: evidence.known(
          must(parseCapabilityContractRevision("cap-v1")),
          userInputSource,
        ),
      },
    ],
    [
      "capability profile",
      {
        capabilityProfile: evidence.known(
          must(parseCapabilityProfileFingerprint(digest("b"))),
          userInputSource,
        ),
      },
    ],
  ] as const satisfies readonly (readonly [
    string,
    Partial<ContextSnapshotInput>,
  ])[];

  assert.equal(remoteRows.length, 4);
  assert.equal(localRows.length, 3);
  for (const row of remoteRows) {
    for (const [axis, overrides] of unavailableRemoteAxes) {
      assert.equal(
        commandContextFailure(
          row.definition,
          row.intent,
          recontext(row.baseline, overrides),
        ),
        "remote-evidence-unavailable",
        `${row.key} missing ${axis}`,
      );
    }
    for (const [axis, overrides] of untrustedObservedAxes) {
      assert.equal(
        commandContextFailure(
          row.definition,
          row.intent,
          recontext(row.baseline, overrides),
        ),
        "remote-evidence-unavailable",
        `${row.key} untrusted ${axis}`,
      );
    }
    assert.equal(
      commandContextFailure(
        row.definition,
        row.intent,
        recontext(row.baseline, {
          endpoint: evidence.known(
            must(parseEndpointFingerprint(digest("e"))),
            userInputSource,
          ),
        }),
      ),
      null,
      `${row.key} accepts explicit endpoint input as endpoint evidence`,
    );
  }

  const absentRemoteEvidence: Partial<ContextSnapshotInput> = {
    apiContract: evidence.absent(source),
    capabilityContract: evidence.absent(source),
    capabilityProfile: evidence.absent(source),
    endpoint: evidence.absent(source),
    nodeIdentity: evidence.absent(source),
  };
  for (const row of localRows) {
    const withoutRemoteEvidence = recontext(row.baseline, absentRemoteEvidence);
    const classified = classifyCommandIntent(
      row.definition,
      row.input,
      withoutRemoteEvidence,
      12,
    );
    if (!classified.ok) assert.fail(`local classification failed: ${row.key}`);
    assert.equal(
      commandContextFailure(
        row.definition,
        classified.intent,
        withoutRemoteEvidence,
      ),
      null,
      `${row.key} does not require remote-live evidence`,
    );
  }
});

void test("actor, credential, NAC, schema, and local-profile guards keep distinct meanings", () => {
  const rows = classifiedEligibilityRows();
  const nac = rows.find((row) => row.key === "defradb.nac.admin.add");
  if (nac === undefined) assert.fail("missing NAC row");

  assert.equal(
    commandContextFailure(
      nac.definition,
      nac.intent,
      recontext(nac.baseline, { actor: { kind: "anonymous" } }),
    ),
    "actor-precondition",
  );
  assert.equal(
    commandContextFailure(
      nac.definition,
      nac.intent,
      recontext(nac.baseline, { credential: { kind: "none" } }),
    ),
    "credential-precondition",
  );
  assert.equal(
    commandContextFailure(
      nac.definition,
      nac.intent,
      recontext(nac.baseline, { nacAuthority: evidence.absent(source) }),
    ),
    "nac-authority-unavailable",
  );
  for (const status of ["not-configured", "disabled-temporarily"] as const) {
    assert.equal(
      commandContextFailure(
        nac.definition,
        nac.intent,
        recontext(nac.baseline, {
          nacAuthority: evidence.known(
            {
              fingerprint: must(parseNacAuthorityFingerprint(digest("f"))),
              status,
            },
            source,
          ),
        }),
      ),
      "nac-authority-unavailable",
      `NAC ${status}`,
    );
  }
  assert.equal(
    commandContextFailure(
      nac.definition,
      nac.intent,
      recontext(nac.baseline, {
        nacAuthority: evidence.known(
          {
            fingerprint: must(parseNacAuthorityFingerprint(digest("f"))),
            status: "enabled",
          },
          Object.freeze({
            kind: "user-input",
            observedAt,
            provenance: "user-input",
          }),
        ),
      }),
    ),
    "nac-authority-unavailable",
  );

  const wrongCollection = must(parseCollectionVersionId("authors-v1"));
  const wrongSchema: ContextSnapshotInput["schema"] = {
    collectionVersionFingerprint: must(
      parseCollectionVersionFingerprint(digest("5")),
    ),
    collectionVersionId: wrongCollection,
    globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("6"))),
    kind: "selected",
    nodeOverlay: evidence.known(
      must(parseNodeOverlayFingerprint(digest("7"))),
      source,
    ),
  };
  const wrongProfile: ContextSnapshotInput["profile"] = {
    environment: "development",
    key: must(parseNodeProfileKey("node-b")),
    label: must(parseProfileLabel("Node B")),
  };
  const targetGuardCases = rows.map((row) => {
    switch (row.key) {
      case "defradb.document.update-one":
      case "defradb.collection.truncate":
        return [row, { schema: wrongSchema }, "schema-precondition"] as const;
      case "companion.node.stop-graceful":
      case "companion.node.kill-force":
        return [row, { profile: wrongProfile }, "schema-precondition"] as const;
      case "defradb.transaction.commit":
      case "defradb.nac.admin.add":
      case "companion.keyring.secret-reveal":
        return [row, { schema: { kind: "not-applicable" } }, null] as const;
    }
  });
  assert.equal(targetGuardCases.length, 7);
  for (const [row, overrides, expected] of targetGuardCases) {
    assert.equal(
      commandContextFailure(
        row.definition,
        row.intent,
        recontext(row.baseline, overrides),
      ),
      expected,
      `${row.key} target guard`,
    );
  }
});

void test("all seven rows enforce their exact transaction posture outcomes", () => {
  const rows = classifiedEligibilityRows();
  const noTransaction = { kind: "none" } as const;
  const exactTransaction = boundTransaction("tx-a");
  const otherTransaction = boundTransaction("tx-b");
  const readOnlyTransaction = boundTransaction("tx-a", "read-only");
  const unprovedTransaction = boundTransaction(
    "tx-a",
    "read-write",
    "unproved",
  );

  for (const row of rows) {
    switch (row.definition.transactionPosture) {
      case "allow-none-or-exact-bound-read-write":
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: noTransaction }),
          ),
          null,
          `${row.key} no transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: exactTransaction }),
          ),
          null,
          `${row.key} proved read-write transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: readOnlyTransaction }),
          ),
          "transaction-mismatch",
          `${row.key} read-only transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: unprovedTransaction }),
          ),
          "transaction-scope-unproved",
          `${row.key} unproved transaction`,
        );
        break;
      case "require-exact-bound-read-write-close":
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: noTransaction }),
          ),
          "transaction-required",
          `${row.key} missing transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: exactTransaction }),
          ),
          null,
          `${row.key} exact transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: otherTransaction }),
          ),
          "transaction-mismatch",
          `${row.key} wrong transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: readOnlyTransaction }),
          ),
          "transaction-mismatch",
          `${row.key} read-only transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: unprovedTransaction }),
          ),
          "transaction-scope-unproved",
          `${row.key} unproved transaction`,
        );
        break;
      case "require-none":
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: noTransaction }),
          ),
          null,
          `${row.key} no transaction`,
        );
        assert.equal(
          commandContextFailure(
            row.definition,
            row.intent,
            recontext(row.baseline, { transaction: exactTransaction }),
          ),
          "transaction-prohibited",
          `${row.key} bound transaction`,
        );
        break;
    }
  }
});
