import type { ParseErrorCode, ParseResult } from "./values.ts";

declare const commandValueBrand: unique symbol;

type CommandBrand<Value, Name extends string> = Value & {
  readonly [commandValueBrand]: Name;
};

export type DocumentId = CommandBrand<string, "DocumentId">;
export type ActorDidCandidate = CommandBrand<string, "ActorDidCandidate">;
export type KeyEntryHandle = CommandBrand<string, "KeyEntryHandle">;

export const commandCatalogRevision = "defrastudio-command-catalog-v1" as const;
export const commandIntentRevision = "defrastudio-command-intent-v1" as const;
export const commandParameterBindingRevision =
  "defrastudio-command-parameter-binding-v1" as const;
export const commandCapabilitySnapshotRevision =
  "defrastudio-command-capability-snapshot-v1" as const;
export const commandReviewRevision = "defrastudio-command-review-v1" as const;
export const commandAdapterPreparationRevision =
  "defrastudio-command-adapter-preparation-v1" as const;
export const commandPreparationReceiptRevision =
  "defrastudio-command-preparation-receipt-v1" as const;

export const commandKeys = Object.freeze([
  "defradb.document.update-one",
  "defradb.transaction.commit",
  "defradb.collection.truncate",
  "defradb.nac.admin.add",
  "companion.node.stop-graceful",
  "companion.node.kill-force",
  "companion.keyring.secret-reveal",
] as const);

export const commandReadWriteClasses = Object.freeze([
  "write",
  "sensitive-read",
] as const);

export const sideEffectBoundaries = Object.freeze([
  "defradb-transactional",
  "defradb-immediate",
  "local-acp-immediate",
  "sourcehub-transaction",
  "p2p-distributed",
  "companion-host",
  "external-provider",
] as const);

export const riskFacets = Object.freeze([
  "mutation",
  "consequential",
  "destructive",
  "irreversible",
  "authority-changing",
  "secret",
  "privileged-host",
  "destructive-read",
] as const);

export const confirmationClasses = Object.freeze([
  "routine-mutation",
  "consequential",
  "destructive",
  "irreversible",
  "secret",
  "authority-changing",
] as const);

export const confirmationCeremonies = Object.freeze([
  "review-action",
  "explicit-acknowledgement",
  "typed-critical",
] as const);

export const sensitivityClasses = Object.freeze([
  "protected-input",
  "protected-target",
  "protected-actor",
  "protected-authority",
  "protected-profile",
  "protected-handle",
  "protected-result",
  "secret-result",
] as const);

export const concurrencyScopes = Object.freeze([
  "exact-document",
  "exact-bound-transaction",
  "selected-collection-version",
  "current-node-authority",
  "local-node-profile",
  "opaque-key-entry",
] as const);

export const commandTargetKinds = Object.freeze([
  "document",
  "bound-transaction",
  "collection-version",
  "nac-relation",
  "local-node-profile",
  "key-entry",
] as const);

export const postconditionClasses = Object.freeze([
  "authoritative-normalized-result",
  "transaction-close-proof",
  "collection-truncate-proof",
  "relationship-add-proof",
  "process-stopped-proof",
  "process-absent-proof",
  "protected-secret-result",
] as const);

export const transactionPostures = Object.freeze([
  "allow-none-or-exact-bound-read-write",
  "require-exact-bound-read-write-close",
  "require-none",
] as const);

export const evidencePostures = Object.freeze([
  "remote-live",
  "local-profile",
] as const);

export const temporalPostures = Object.freeze(["current-only"] as const);

export const reversibilities = Object.freeze([
  "reversible",
  "conditionally-reversible",
  "irreversible",
  "not-applicable",
  "unknown",
] as const);

export const idempotencyEvidenceValues = Object.freeze([
  "idempotent",
  "content-addressed",
  "idempotent-with-key",
  "non-idempotent",
  "unknown",
] as const);

export const retryPolicies = Object.freeze([
  "manual-new-attempt-after-verification",
  "never",
] as const);

export const commandRequestClasses = Object.freeze([
  "mutation",
  "authority-write",
  "transaction-control",
  "destructive",
] as const);

export const commandNoticeIds = Object.freeze([
  "application-intent-not-wire-request",
  "role-provenance-pending",
  "external-authorization-pending",
  "effect-outside-defradb-transaction",
  "automatic-retry-forbidden",
  "postcondition-required",
] as const);

export const commandRecoveryMessageIds = Object.freeze([
  "verify-before-new-attempt",
  "retry-prohibited",
] as const);

export const commandCancellationMessageIds = Object.freeze([
  "known-local-before-request-admission",
] as const);

export const commandReviewOmissionIds = Object.freeze([
  "wire-request-unavailable",
  "role-provenance-unverified",
  "external-authorization-unverified",
  "human-presence-unproved",
  "external-outcome-unavailable",
  "wall-clock-unavailable",
] as const);

export const commandReceiptOmissionIds = Object.freeze([
  "exact-parameters-withheld",
  "stable-identifiers-withheld",
  "wire-request-unavailable",
  "role-provenance-unverified",
  "external-authorization-unverified",
  "external-outcome-unavailable",
  "wall-clock-unavailable",
] as const);

export const commandCapabilityDecisionStates = Object.freeze([
  "supported",
  "unsupported",
  "unknown",
  "stale",
  "not-authorized-to-inspect",
  "error",
] as const);

export const commandResourceClaimModes = Object.freeze([
  "shared",
  "exclusive",
] as const);

export const commandReceiptActorKinds = Object.freeze([
  "anonymous",
  "identified",
  "unresolved",
] as const);

export const commandAcknowledgementStates = Object.freeze([
  "not-recorded",
  "recorded",
] as const);

export const commandPreparationStates = Object.freeze([
  "reviewed",
  "acknowledged",
  "adapter-preparation-ready",
  "cancelled-before-request-admission",
  "revoked-before-request-admission",
] as const);

export const commandTerminationReasons = Object.freeze([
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
] as const);

export const maximumCommandConfirmationPhraseLength = 1_024;
export const maximumActorDidCandidateLength = 512;
export const maximumKeyEntryHandleLength = 128;

export type CommandKey = (typeof commandKeys)[number];
export type CommandReadWriteClass = (typeof commandReadWriteClasses)[number];
export type SideEffectBoundary = (typeof sideEffectBoundaries)[number];
export type RiskFacet = (typeof riskFacets)[number];
export type ConfirmationClass = (typeof confirmationClasses)[number];
export type ConfirmationCeremony = (typeof confirmationCeremonies)[number];
export type SensitivityClass = (typeof sensitivityClasses)[number];
export type ConcurrencyScope = (typeof concurrencyScopes)[number];
export type CommandTargetKind = (typeof commandTargetKinds)[number];
export type PostconditionClass = (typeof postconditionClasses)[number];
export type TransactionPosture = (typeof transactionPostures)[number];
export type EvidencePosture = (typeof evidencePostures)[number];
export type TemporalPosture = (typeof temporalPostures)[number];
export type Reversibility = (typeof reversibilities)[number];
export type IdempotencyEvidence = (typeof idempotencyEvidenceValues)[number];
export type RetryPolicy = (typeof retryPolicies)[number];
export type CommandRequestClass = (typeof commandRequestClasses)[number];
export type CommandNoticeId = (typeof commandNoticeIds)[number];
export type CommandRecoveryMessageId =
  (typeof commandRecoveryMessageIds)[number];
export type CommandCancellationMessageId =
  (typeof commandCancellationMessageIds)[number];
export type CommandReviewOmissionId = (typeof commandReviewOmissionIds)[number];
export type CommandReceiptOmissionId =
  (typeof commandReceiptOmissionIds)[number];
export type CommandCapabilityDecisionState =
  (typeof commandCapabilityDecisionStates)[number];
export type CommandResourceClaimMode =
  (typeof commandResourceClaimModes)[number];
export type CommandReceiptActorKind = (typeof commandReceiptActorKinds)[number];
export type CommandAcknowledgementState =
  (typeof commandAcknowledgementStates)[number];
export type CommandPreparationState = (typeof commandPreparationStates)[number];
export type CommandTerminationReason =
  (typeof commandTerminationReasons)[number];

const documentIdPattern =
  /^bae-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;
const localKeyPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/u;
const controlCharacterPattern = /[\u0000-\u001f\u007f-\u009f]/u;

function success<Value>(value: Value): ParseResult<Value> {
  return Object.freeze({ ok: true, value });
}

function failure(field: string, code: ParseErrorCode): ParseResult<never> {
  return Object.freeze({
    error: Object.freeze({ code, field }),
    ok: false,
  });
}

function parseBoundedString(
  input: unknown,
  field: string,
  maximumLength: number,
): ParseResult<string> {
  if (typeof input !== "string") return failure(field, "not-string");
  if (input.length === 0) return failure(field, "empty");
  if (input.trim() !== input) {
    return failure(field, "surrounding-whitespace");
  }
  if (input.length > maximumLength) return failure(field, "too-long");
  if (controlCharacterPattern.test(input)) {
    return failure(field, "control-character");
  }
  return success(input);
}

export function parseDocumentId(input: unknown): ParseResult<DocumentId> {
  const parsed = parseBoundedString(input, "documentId", 40);
  if (!parsed.ok) return parsed;
  return documentIdPattern.test(parsed.value)
    ? success(parsed.value as DocumentId)
    : failure("documentId", "invalid-format");
}

export function parseActorDidCandidate(
  input: unknown,
): ParseResult<ActorDidCandidate> {
  const parsed = parseBoundedString(
    input,
    "actorDid",
    maximumActorDidCandidateLength,
  );
  if (!parsed.ok) return parsed;
  return parsed.value.startsWith("did:")
    ? success(parsed.value as ActorDidCandidate)
    : failure("actorDid", "invalid-format");
}

export function parseKeyEntryHandle(
  input: unknown,
): ParseResult<KeyEntryHandle> {
  const parsed = parseBoundedString(
    input,
    "keyHandle",
    maximumKeyEntryHandleLength,
  );
  if (!parsed.ok) return parsed;
  return localKeyPattern.test(parsed.value)
    ? success(parsed.value as KeyEntryHandle)
    : failure("keyHandle", "invalid-format");
}

export function parseCommandKey(input: unknown): ParseResult<CommandKey> {
  return typeof input === "string" &&
    (commandKeys as readonly string[]).includes(input)
    ? success(input as CommandKey)
    : failure(
        "commandKey",
        typeof input === "string" ? "invalid-format" : "not-string",
      );
}
