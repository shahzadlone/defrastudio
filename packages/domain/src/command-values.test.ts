import assert from "node:assert/strict";
import { test } from "node:test";

import * as domainRoot from "./index.ts";
import {
  commandAcknowledgementStates,
  commandAdapterPreparationRevision,
  commandCancellationMessageIds,
  commandCapabilityDecisionStates,
  commandCapabilitySnapshotRevision,
  commandCatalogRevision,
  commandIntentRevision,
  commandKeys,
  commandNoticeIds,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandPreparationStates,
  commandReadWriteClasses,
  commandReceiptActorKinds,
  commandReceiptOmissionIds,
  commandRecoveryMessageIds,
  commandRequestClasses,
  commandResourceClaimModes,
  commandReviewOmissionIds,
  commandReviewRevision,
  commandTargetKinds,
  commandTerminationReasons,
  concurrencyScopes,
  confirmationCeremonies,
  confirmationClasses,
  evidencePostures,
  idempotencyEvidenceValues,
  maximumActorDidCandidateLength,
  maximumKeyEntryHandleLength,
  parseActorDidCandidate,
  parseCommandKey,
  parseDocumentId,
  parseKeyEntryHandle,
  postconditionClasses,
  retryPolicies,
  reversibilities,
  riskFacets,
  sensitivityClasses,
  sideEffectBoundaries,
  temporalPostures,
  transactionPostures,
  type ActorDidCandidate,
  type DocumentId,
  type KeyEntryHandle,
} from "./command-values.ts";
import type { CollectionVersionId, NodeProfileKey } from "./values.ts";

function assertDeepFrozen(value: unknown, seen = new Set<object>()): void {
  if (typeof value !== "object" || value === null || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true);
  for (const key of Reflect.ownKeys(value)) {
    assertDeepFrozen(Reflect.get(value, key), seen);
  }
}

void test("command revisions and command-key order are exact and root-exported", () => {
  assert.equal(commandCatalogRevision, "defrastudio-command-catalog-v1");
  assert.equal(commandIntentRevision, "defrastudio-command-intent-v1");
  assert.equal(
    commandParameterBindingRevision,
    "defrastudio-command-parameter-binding-v1",
  );
  assert.equal(
    commandCapabilitySnapshotRevision,
    "defrastudio-command-capability-snapshot-v1",
  );
  assert.equal(commandReviewRevision, "defrastudio-command-review-v1");
  assert.equal(
    commandAdapterPreparationRevision,
    "defrastudio-command-adapter-preparation-v1",
  );
  assert.equal(
    commandPreparationReceiptRevision,
    "defrastudio-command-preparation-receipt-v1",
  );
  assert.deepEqual(commandKeys, [
    "defradb.document.update-one",
    "defradb.transaction.commit",
    "defradb.collection.truncate",
    "defradb.nac.admin.add",
    "companion.node.stop-graceful",
    "companion.node.kill-force",
    "companion.keyring.secret-reveal",
  ]);
  assert.equal(domainRoot.commandKeys, commandKeys);
  assert.equal(domainRoot.parseDocumentId, parseDocumentId);
  assertDeepFrozen(commandKeys);
});

void test("ordered metadata vocabularies preserve the contract golden", () => {
  assert.deepEqual(commandReadWriteClasses, ["write", "sensitive-read"]);
  assert.deepEqual(sideEffectBoundaries, [
    "defradb-transactional",
    "defradb-immediate",
    "local-acp-immediate",
    "sourcehub-transaction",
    "p2p-distributed",
    "companion-host",
    "external-provider",
  ]);
  assert.deepEqual(riskFacets, [
    "mutation",
    "consequential",
    "destructive",
    "irreversible",
    "authority-changing",
    "secret",
    "privileged-host",
    "destructive-read",
  ]);
  assert.deepEqual(confirmationClasses, [
    "routine-mutation",
    "consequential",
    "destructive",
    "irreversible",
    "secret",
    "authority-changing",
  ]);
  assert.deepEqual(confirmationCeremonies, [
    "review-action",
    "explicit-acknowledgement",
    "typed-critical",
  ]);
  assert.deepEqual(sensitivityClasses, [
    "protected-input",
    "protected-target",
    "protected-actor",
    "protected-authority",
    "protected-profile",
    "protected-handle",
    "protected-result",
    "secret-result",
  ]);
  assert.deepEqual(concurrencyScopes, [
    "exact-document",
    "exact-bound-transaction",
    "selected-collection-version",
    "current-node-authority",
    "local-node-profile",
    "opaque-key-entry",
  ]);
  assert.deepEqual(commandTargetKinds, [
    "document",
    "bound-transaction",
    "collection-version",
    "nac-relation",
    "local-node-profile",
    "key-entry",
  ]);
  assert.deepEqual(postconditionClasses, [
    "authoritative-normalized-result",
    "transaction-close-proof",
    "collection-truncate-proof",
    "relationship-add-proof",
    "process-stopped-proof",
    "process-absent-proof",
    "protected-secret-result",
  ]);
  assert.deepEqual(transactionPostures, [
    "allow-none-or-exact-bound-read-write",
    "require-exact-bound-read-write-close",
    "require-none",
  ]);
  assert.deepEqual(evidencePostures, ["remote-live", "local-profile"]);
  assert.deepEqual(temporalPostures, ["current-only"]);
  assert.deepEqual(reversibilities, [
    "reversible",
    "conditionally-reversible",
    "irreversible",
    "not-applicable",
    "unknown",
  ]);
  assert.deepEqual(idempotencyEvidenceValues, [
    "idempotent",
    "content-addressed",
    "idempotent-with-key",
    "non-idempotent",
    "unknown",
  ]);
  assert.deepEqual(retryPolicies, [
    "manual-new-attempt-after-verification",
    "never",
  ]);
  assert.deepEqual(commandRequestClasses, [
    "mutation",
    "authority-write",
    "transaction-control",
    "destructive",
  ]);

  for (const tuple of [
    commandReadWriteClasses,
    sideEffectBoundaries,
    riskFacets,
    confirmationClasses,
    confirmationCeremonies,
    sensitivityClasses,
    concurrencyScopes,
    commandTargetKinds,
    postconditionClasses,
    transactionPostures,
    evidencePostures,
    temporalPostures,
    reversibilities,
    idempotencyEvidenceValues,
    retryPolicies,
    commandRequestClasses,
  ]) {
    assertDeepFrozen(tuple);
  }
});

void test("message, omission, capability, and receipt vocabularies are closed", () => {
  assert.deepEqual(commandNoticeIds, [
    "application-intent-not-wire-request",
    "role-provenance-pending",
    "external-authorization-pending",
    "effect-outside-defradb-transaction",
    "automatic-retry-forbidden",
    "postcondition-required",
  ]);
  assert.deepEqual(commandRecoveryMessageIds, [
    "verify-before-new-attempt",
    "retry-prohibited",
  ]);
  assert.deepEqual(commandCancellationMessageIds, [
    "known-local-before-request-admission",
  ]);
  assert.deepEqual(commandReviewOmissionIds, [
    "wire-request-unavailable",
    "role-provenance-unverified",
    "external-authorization-unverified",
    "human-presence-unproved",
    "external-outcome-unavailable",
    "wall-clock-unavailable",
  ]);
  assert.deepEqual(commandReceiptOmissionIds, [
    "exact-parameters-withheld",
    "stable-identifiers-withheld",
    "wire-request-unavailable",
    "role-provenance-unverified",
    "external-authorization-unverified",
    "external-outcome-unavailable",
    "wall-clock-unavailable",
  ]);
  assert.deepEqual(commandCapabilityDecisionStates, [
    "supported",
    "unsupported",
    "unknown",
    "stale",
    "not-authorized-to-inspect",
    "error",
  ]);
  assert.deepEqual(commandResourceClaimModes, ["shared", "exclusive"]);
  assert.deepEqual(commandReceiptActorKinds, [
    "anonymous",
    "identified",
    "unresolved",
  ]);
  assert.deepEqual(commandAcknowledgementStates, ["not-recorded", "recorded"]);
  assert.deepEqual(commandPreparationStates, [
    "reviewed",
    "acknowledged",
    "adapter-preparation-ready",
    "cancelled-before-request-admission",
    "revoked-before-request-admission",
  ]);
  assert.deepEqual(commandTerminationReasons, [
    "none",
    "explicit-cancel",
    "context-cleared",
    "context-replaced",
    "context-republished",
    "deployment-cleared",
    "deployment-locked",
    "deployment-replaced",
    "capability-cleared",
    "capability-replaced",
    "parameter-released",
    "parameter-authority-disposed",
    "gateway-disposed",
  ]);

  for (const tuple of [
    commandNoticeIds,
    commandRecoveryMessageIds,
    commandCancellationMessageIds,
    commandReviewOmissionIds,
    commandReceiptOmissionIds,
    commandCapabilityDecisionStates,
    commandResourceClaimModes,
    commandReceiptActorKinds,
    commandAcknowledgementStates,
    commandPreparationStates,
    commandTerminationReasons,
  ]) {
    assertDeepFrozen(tuple);
  }
});

void test("DocumentId accepts only the audited canonical round-trip spelling", () => {
  const canonical = "bae-00000000-0000-0000-0000-000000000000";
  const allBits = "bae-ffffffff-ffff-ffff-ffff-ffffffffffff";
  assert.equal(parseDocumentId(canonical).ok, true);
  assert.equal(parseDocumentId(allBits).ok, true);

  for (const alias of [
    canonical.toUpperCase(),
    canonical.replaceAll("-", ""),
    `{${canonical}}`,
    `urn:uuid:${canonical}`,
    canonical.replace("bae-", "f"),
    ` ${canonical}`,
    `${canonical} `,
    `${canonical}\u0000`,
    "bae-00000000-0000-0000-0000-00000000000g",
  ]) {
    assert.equal(parseDocumentId(alias).ok, false, alias);
  }
  assert.deepEqual(parseDocumentId(7), {
    error: { code: "not-string", field: "documentId" },
    ok: false,
  });
  assertDeepFrozen(parseDocumentId(7));
});

void test("ActorDidCandidate is bounded shape evidence, not DID authorization", () => {
  const maximum = `did:${"a".repeat(maximumActorDidCandidateLength - 4)}`;
  assert.equal(parseActorDidCandidate("did:key:z6MkExample").ok, true);
  assert.equal(parseActorDidCandidate("did:").ok, true);
  assert.equal(parseActorDidCandidate(maximum).ok, true);

  for (const value of [
    "DID:key:z6MkExample",
    "key:z6MkExample",
    " did:key:z6MkExample",
    "did:key:z6MkExample ",
    "did:key:\u007f",
    `${maximum}a`,
    "",
    null,
  ]) {
    assert.equal(parseActorDidCandidate(value).ok, false);
  }
});

void test("KeyEntryHandle uses the bounded local-key grammar under its own brand", () => {
  assert.equal(parseKeyEntryHandle("vault_key-7").ok, true);
  assert.equal(
    parseKeyEntryHandle("a".repeat(maximumKeyEntryHandleLength)).ok,
    true,
  );
  for (const value of [
    " key",
    "key ",
    "key/path",
    "key.value",
    "key value",
    "key\nvalue",
    "_key",
    `a${"b".repeat(maximumKeyEntryHandleLength)}`,
  ]) {
    assert.equal(parseKeyEntryHandle(value).ok, false);
  }
});

void test("command identifiers retain distinct compile-time roles", () => {
  const parsedDocument = parseDocumentId(
    "bae-12345678-1234-1234-1234-123456789abc",
  );
  const parsedActor = parseActorDidCandidate("did:key:z6MkExample");
  const parsedKey = parseKeyEntryHandle("key-1");
  assert.equal(parsedDocument.ok, true);
  assert.equal(parsedActor.ok, true);
  assert.equal(parsedKey.ok, true);
  const documentId: DocumentId = parsedDocument.value;
  const actorDid: ActorDidCandidate = parsedActor.value;
  const keyHandle: KeyEntryHandle = parsedKey.value;
  // @ts-expect-error Document IDs cannot be used as actor DID candidates.
  const actorFromDocument: ActorDidCandidate = documentId;
  // @ts-expect-error Actor DID candidates cannot be used as key handles.
  const keyFromActor: KeyEntryHandle = actorDid;
  // @ts-expect-error Key-entry handles are distinct from local profile keys.
  const profileFromKey: NodeProfileKey = keyHandle;
  // @ts-expect-error DocIDs are distinct from collection-version IDs.
  const collectionFromDocument: CollectionVersionId = documentId;
  assert.equal(actorFromDocument, documentId);
  assert.equal(keyFromActor, actorDid);
  assert.equal(profileFromKey, keyHandle);
  assert.equal(collectionFromDocument, documentId);
});

void test("command-key parsing rejects aliases and remains immutable", () => {
  assert.deepEqual(parseCommandKey("defradb.document.update-one"), {
    ok: true,
    value: "defradb.document.update-one",
  });
  assert.equal(parseCommandKey("DefraDB.document.update-one").ok, false);
  assert.equal(parseCommandKey("defradb.document.update-one ").ok, false);
  assert.equal(parseCommandKey("defradb.document.delete-one").ok, false);
  assert.equal(parseCommandKey({ toString: () => commandKeys[0] }).ok, false);
  assertDeepFrozen(parseCommandKey("defradb.document.update-one"));
});
