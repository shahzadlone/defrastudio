import type {
  StudioBuildArtifact,
  StudioBuildChannel,
  StudioBuildReleaseEvidenceGap,
} from "./build-identity.ts";
import type { EnvironmentKind, RuntimeMode } from "./context.ts";
import { attestSafeMessage, type SafeMessage } from "./values.ts";

export const diagnosticEventSchemaRevision =
  "defrastudio-diagnostic-event-v1" as const;
export const diagnosticPolicyRevision =
  "defrastudio-diagnostic-policy-v1" as const;
export const diagnosticManifestRevision =
  "defrastudio-diagnostic-manifest-v1" as const;
export const diagnosticMessageCatalogRevision =
  "defrastudio-safe-message-catalog-v1" as const;

export const diagnosticPolicyVerbs = Object.freeze([
  "forbid",
  "omit",
  "project",
  "bucket",
  "local-alias",
  "export-alias",
  "catalog-id",
  "self-reported",
] as const);

export type DiagnosticPolicyVerb = (typeof diagnosticPolicyVerbs)[number];

export const diagnosticSensitivityClasses = Object.freeze([
  "absolute-secrets",
  "query-and-document-content",
  "raw-error-and-host-metadata",
  "endpoint-and-identity",
  "operation-identifiers",
  "structural-context-identifiers",
  "stable-fingerprints-and-digests",
  "source-and-host-identifiers",
  "runtime-and-environment",
  "actor",
  "contract-evidence",
  "authority-and-context-content",
  "lifecycle-state",
  "exact-numeric-measurement",
  "exact-occurrence-time",
  "studio-build-summary",
  "studio-build-correlators",
  "message-text",
  "protected-detail",
  "unknown-or-extra-field",
] as const);

export type DiagnosticSensitivityClass =
  (typeof diagnosticSensitivityClasses)[number];

export type DiagnosticSensitivityOverrideV1 =
  "never" | "none" | "new-contract-and-revision-required";

export interface DiagnosticSensitivityRuleV1 {
  readonly sourceClass: DiagnosticSensitivityClass;
  readonly sessionEvent: readonly DiagnosticPolicyVerb[];
  readonly defaultManifest: readonly DiagnosticPolicyVerb[];
  readonly r03Override: DiagnosticSensitivityOverrideV1;
  readonly unknownInput: "not-applicable" | "reject-before-admission";
}

function verbs(
  ...values: readonly DiagnosticPolicyVerb[]
): readonly DiagnosticPolicyVerb[] {
  return Object.freeze(values);
}

function sensitivityRule(
  sourceClass: DiagnosticSensitivityClass,
  sessionEvent: readonly DiagnosticPolicyVerb[],
  defaultManifest: readonly DiagnosticPolicyVerb[],
  r03Override: DiagnosticSensitivityOverrideV1 = "none",
  unknownInput: DiagnosticSensitivityRuleV1["unknownInput"] = "not-applicable",
): DiagnosticSensitivityRuleV1 {
  return Object.freeze({
    sourceClass,
    sessionEvent,
    defaultManifest,
    r03Override,
    unknownInput,
  });
}

/**
 * The ordered, closed R03.4 sensitivity/exposure policy from contract section
 * 4. Values are policy metadata only; this is not a generic redaction API.
 */
export const diagnosticSensitivityMatrixV1 = Object.freeze([
  sensitivityRule(
    "absolute-secrets",
    verbs("forbid"),
    verbs("forbid"),
    "never",
  ),
  sensitivityRule(
    "query-and-document-content",
    verbs("omit", "project"),
    verbs("omit", "project"),
  ),
  sensitivityRule(
    "raw-error-and-host-metadata",
    verbs("omit", "project"),
    verbs("omit", "project"),
  ),
  sensitivityRule(
    "endpoint-and-identity",
    verbs("omit", "project"),
    verbs("omit"),
  ),
  sensitivityRule(
    "operation-identifiers",
    verbs("local-alias"),
    verbs("export-alias"),
  ),
  sensitivityRule(
    "structural-context-identifiers",
    verbs("local-alias", "project"),
    verbs("export-alias", "project"),
  ),
  sensitivityRule(
    "stable-fingerprints-and-digests",
    verbs("omit"),
    verbs("omit"),
  ),
  sensitivityRule("source-and-host-identifiers", verbs("omit"), verbs("omit")),
  sensitivityRule(
    "runtime-and-environment",
    verbs("project"),
    verbs("project"),
  ),
  sensitivityRule("actor", verbs("project"), verbs("project")),
  sensitivityRule(
    "contract-evidence",
    verbs("project", "omit"),
    verbs("project", "omit"),
  ),
  sensitivityRule(
    "authority-and-context-content",
    verbs("omit", "project"),
    verbs("omit", "project"),
  ),
  sensitivityRule("lifecycle-state", verbs("project"), verbs("project")),
  sensitivityRule(
    "exact-numeric-measurement",
    verbs("bucket"),
    verbs("bucket"),
  ),
  sensitivityRule(
    "exact-occurrence-time",
    verbs("omit", "project"),
    verbs("omit", "project"),
  ),
  sensitivityRule(
    "studio-build-summary",
    verbs("self-reported", "project", "omit"),
    verbs("self-reported", "project", "omit"),
  ),
  sensitivityRule("studio-build-correlators", verbs("omit"), verbs("omit")),
  sensitivityRule("message-text", verbs("catalog-id"), verbs("catalog-id")),
  sensitivityRule(
    "protected-detail",
    verbs("project"),
    verbs("project"),
    "new-contract-and-revision-required",
  ),
  sensitivityRule(
    "unknown-or-extra-field",
    verbs(),
    verbs(),
    "none",
    "reject-before-admission",
  ),
] as const satisfies readonly DiagnosticSensitivityRuleV1[]);

export const diagnosticEvidenceStates = Object.freeze([
  "known",
  "absent",
  "unknown",
  "unsupported",
  "not-authorized",
  "not-applicable",
  "partial",
  "stale",
  "error",
] as const);

export type DiagnosticEvidenceState = (typeof diagnosticEvidenceStates)[number];

export const diagnosticDurationBuckets = Object.freeze([
  "unavailable",
  "under-1-ms",
  "1-9-ms",
  "10-49-ms",
  "50-99-ms",
  "100-249-ms",
  "250-499-ms",
  "500-999-ms",
  "1-4-seconds",
  "5-29-seconds",
  "30-seconds-or-more",
] as const);

export type DiagnosticDurationBucket =
  (typeof diagnosticDurationBuckets)[number];

export const diagnosticCountBuckets = Object.freeze([
  "unavailable",
  "zero",
  "one",
  "2-9",
  "10-99",
  "100-999",
  "1k-9k",
  "10k-or-more",
] as const);

export type DiagnosticCountBucket = (typeof diagnosticCountBuckets)[number];

export const diagnosticByteBuckets = Object.freeze([
  "unavailable",
  "zero",
  "under-1-kib",
  "1-15-kib",
  "16-255-kib",
  "256-kib-under-1-mib",
  "1-15-mib",
  "16-mib-or-more",
] as const);

export type DiagnosticByteBucket = (typeof diagnosticByteBuckets)[number];

export type DiagnosticBucketField =
  "durationMilliseconds" | "count" | "approximateBytes";

export type DiagnosticBucketErrorCode =
  "negative" | "not-finite" | "not-integer" | "not-number" | "out-of-range";

export interface DiagnosticBucketError {
  readonly code: DiagnosticBucketErrorCode;
  readonly field: DiagnosticBucketField;
}

export type DiagnosticBucketResult<Value> =
  | Readonly<{ readonly ok: true; readonly value: Value }>
  | Readonly<{
      readonly error: DiagnosticBucketError;
      readonly ok: false;
    }>;

type AvailableDiagnosticDurationBucket = Exclude<
  DiagnosticDurationBucket,
  "unavailable"
>;
type AvailableDiagnosticCountBucket = Exclude<
  DiagnosticCountBucket,
  "unavailable"
>;
type AvailableDiagnosticByteBucket = Exclude<
  DiagnosticByteBucket,
  "unavailable"
>;

function bucketSuccess<Value>(value: Value): DiagnosticBucketResult<Value> {
  return Object.freeze({ ok: true, value });
}

function bucketFailure(
  field: DiagnosticBucketField,
  code: DiagnosticBucketErrorCode,
): DiagnosticBucketResult<never> {
  return Object.freeze({
    error: Object.freeze({ code, field }),
    ok: false,
  });
}

function validateFiniteNonNegativeNumber(
  input: unknown,
  field: DiagnosticBucketField,
): DiagnosticBucketResult<number> {
  if (typeof input !== "number") return bucketFailure(field, "not-number");
  if (!Number.isFinite(input)) return bucketFailure(field, "not-finite");
  if (input < 0) return bucketFailure(field, "negative");
  if (input > Number.MAX_SAFE_INTEGER) {
    return bucketFailure(field, "out-of-range");
  }
  return bucketSuccess(input);
}

function validateNonNegativeSafeInteger(
  input: unknown,
  field: DiagnosticBucketField,
): DiagnosticBucketResult<number> {
  const numeric = validateFiniteNonNegativeNumber(input, field);
  if (!numeric.ok) return numeric;
  if (!Number.isInteger(numeric.value)) {
    return bucketFailure(field, "not-integer");
  }
  return numeric;
}

export function bucketDiagnosticDurationMilliseconds(
  input: unknown,
): DiagnosticBucketResult<AvailableDiagnosticDurationBucket> {
  const numeric = validateFiniteNonNegativeNumber(
    input,
    "durationMilliseconds",
  );
  if (!numeric.ok) return numeric;
  const value = numeric.value;
  if (value < 1) return bucketSuccess("under-1-ms");
  if (value < 10) return bucketSuccess("1-9-ms");
  if (value < 50) return bucketSuccess("10-49-ms");
  if (value < 100) return bucketSuccess("50-99-ms");
  if (value < 250) return bucketSuccess("100-249-ms");
  if (value < 500) return bucketSuccess("250-499-ms");
  if (value < 1_000) return bucketSuccess("500-999-ms");
  if (value < 5_000) return bucketSuccess("1-4-seconds");
  if (value < 30_000) return bucketSuccess("5-29-seconds");
  return bucketSuccess("30-seconds-or-more");
}

export function bucketDiagnosticCount(
  input: unknown,
): DiagnosticBucketResult<AvailableDiagnosticCountBucket> {
  const numeric = validateNonNegativeSafeInteger(input, "count");
  if (!numeric.ok) return numeric;
  const value = numeric.value;
  if (value === 0) return bucketSuccess("zero");
  if (value === 1) return bucketSuccess("one");
  if (value < 10) return bucketSuccess("2-9");
  if (value < 100) return bucketSuccess("10-99");
  if (value < 1_000) return bucketSuccess("100-999");
  if (value < 10_000) return bucketSuccess("1k-9k");
  return bucketSuccess("10k-or-more");
}

export function bucketDiagnosticApproximateBytes(
  input: unknown,
): DiagnosticBucketResult<AvailableDiagnosticByteBucket> {
  const numeric = validateNonNegativeSafeInteger(input, "approximateBytes");
  if (!numeric.ok) return numeric;
  const value = numeric.value;
  if (value === 0) return bucketSuccess("zero");
  if (value < 1_024) return bucketSuccess("under-1-kib");
  if (value < 16_384) return bucketSuccess("1-15-kib");
  if (value < 262_144) return bucketSuccess("16-255-kib");
  if (value < 1_048_576) return bucketSuccess("256-kib-under-1-mib");
  if (value < 16_777_216) return bucketSuccess("1-15-mib");
  return bucketSuccess("16-mib-or-more");
}

export interface DiagnosticSaturatingCountV1 {
  readonly value: number;
  readonly saturated: boolean;
}

export interface DiagnosticCapacityLossV1 {
  readonly terminalReserveProtected: DiagnosticSaturatingCountV1;
  readonly eventCapacityExhausted: DiagnosticSaturatingCountV1;
  readonly byteCapacityExhausted: DiagnosticSaturatingCountV1;
}

export type DiagnosticOccurrence =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{
      readonly state: "known-withheld";
      readonly source: "supplied";
    }>;

export const diagnosticAliasNamespaces = Object.freeze([
  "context",
  "request",
  "stream",
  "parameter-result",
  "build-result",
] as const);

export type DiagnosticAliasNamespace =
  (typeof diagnosticAliasNamespaces)[number];

export type DiagnosticLocalAlias = Readonly<{
  readonly namespace: DiagnosticAliasNamespace;
  readonly ordinal: number;
}>;

export type DiagnosticExportAlias = Readonly<{
  readonly scope: number;
  readonly namespace: DiagnosticLocalAlias["namespace"];
  readonly ordinal: number;
}>;

export type DiagnosticKnownContext<Alias> = Readonly<{
  readonly state: "known";
  readonly runtime: RuntimeMode;
  readonly environment: EnvironmentKind;
  readonly actor: Readonly<{
    readonly kind: "anonymous" | "identified" | "unresolved";
  }>;
  readonly contracts: Readonly<{
    readonly api: Readonly<{ readonly state: DiagnosticEvidenceState }>;
    readonly capability: Readonly<{
      readonly state: DiagnosticEvidenceState;
    }>;
  }>;
  readonly contextEpoch: Alias;
}>;

export const diagnosticUnavailableContextReasons = Object.freeze([
  "invalid-source-context",
  "source-context-not-captured",
  "source-has-no-context",
] as const);

export type DiagnosticUnavailableContextReason =
  (typeof diagnosticUnavailableContextReasons)[number];

export type DiagnosticUnavailableContext = Readonly<{
  readonly state: "unavailable";
  readonly reason: DiagnosticUnavailableContextReason;
}>;

export type DiagnosticContext<Alias> =
  DiagnosticKnownContext<Alias> | DiagnosticUnavailableContext;

export type DiagnosticNodePseudonym = Readonly<{
  readonly state: "unavailable";
  readonly reason: "keyed-session-service-unavailable";
}>;

export type DiagnosticProtectedDetail = Readonly<{
  readonly state: "unavailable";
  readonly reason: "not-captured-by-diagnostic-v1";
}>;

export const diagnosticNodePseudonymUnavailable: DiagnosticNodePseudonym =
  Object.freeze({
    state: "unavailable",
    reason: "keyed-session-service-unavailable",
  });

export const diagnosticProtectedDetailUnavailable: DiagnosticProtectedDetail =
  Object.freeze({
    state: "unavailable",
    reason: "not-captured-by-diagnostic-v1",
  });

export const diagnosticRequestRevocationReasons = Object.freeze([
  "context-mismatch",
  "owner-replaced",
  "owner-disposed",
  "user-stop",
] as const);

export type DiagnosticRequestRevocationReason =
  (typeof diagnosticRequestRevocationReasons)[number];

export type DiagnosticRequestOwnership =
  | Readonly<{ readonly kind: "active" | "released" }>
  | Readonly<{
      readonly kind: "revoked";
      readonly reason: DiagnosticRequestRevocationReason;
    }>;

export const diagnosticRequestClasses = Object.freeze([
  "read",
  "mutation",
  "authority-write",
  "transaction-control",
  "destructive",
] as const);

export type DiagnosticRequestClass = (typeof diagnosticRequestClasses)[number];

export const diagnosticRequestPhases = Object.freeze([
  "prepared",
  "dispatched",
  "terminal",
] as const);

export type DiagnosticRequestPhase = (typeof diagnosticRequestPhases)[number];

export const diagnosticRequestCancellations = Object.freeze([
  "detach-only",
  "client-abort",
  "server-cancel",
] as const);

export type DiagnosticRequestCancellation =
  (typeof diagnosticRequestCancellations)[number];

export const diagnosticReplayPolicies = Object.freeze([
  "never",
  "safe-read-new-attempt",
] as const);

export type DiagnosticReplayPolicy = (typeof diagnosticReplayPolicies)[number];

export type DiagnosticRequestTransaction =
  | Readonly<{ readonly kind: "none"; readonly effect: "none" }>
  | Readonly<{
      readonly kind: "bound";
      readonly mode: "read-only" | "read-write";
      readonly serverBinding: "proved" | "unproved";
      readonly effect: "close-bound" | "none";
    }>;

export type DiagnosticRequestOutcome =
  | Readonly<{ readonly kind: "pending" }>
  | Readonly<{
      readonly kind: "detached";
      readonly reason: DiagnosticRequestRevocationReason;
      readonly remoteOutcome: "unverified";
    }>
  | Readonly<{
      readonly kind: "cancelled-before-dispatch";
      readonly reason: DiagnosticRequestRevocationReason;
    }>
  | Readonly<{ readonly kind: "completed" }>
  | Readonly<{ readonly kind: "partial" }>
  | Readonly<{ readonly kind: "server-failure" }>
  | Readonly<{
      readonly kind: "outcome-unknown";
      readonly cause:
        | "deadline"
        | "partial-response"
        | "connection-lost"
        | "protocol-closed"
        | "adapter-unavailable"
        | DiagnosticRequestRevocationReason;
    }>
  | Readonly<{
      readonly kind: "read-failed";
      readonly cause:
        | "deadline"
        | "connection-lost"
        | "protocol-closed"
        | "adapter-unavailable";
    }>
  | Readonly<{ readonly kind: "server-cancelled-proven" }>;

export interface DiagnosticRequestDetailV1 {
  readonly requestClass: DiagnosticRequestClass;
  readonly phase: DiagnosticRequestPhase;
  readonly cancellation: DiagnosticRequestCancellation;
  readonly ownership: DiagnosticRequestOwnership;
  readonly replayPolicy: DiagnosticReplayPolicy;
  readonly transaction: DiagnosticRequestTransaction;
  readonly outcome: DiagnosticRequestOutcome;
}

export type DiagnosticStreamRetry =
  | Readonly<{ readonly kind: "never" }>
  | Readonly<{
      readonly kind: "bounded-manual";
      readonly maximumEpochs: DiagnosticCountBucket;
    }>;

export type DiagnosticStreamTerminal =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{
      readonly state: "known";
      readonly reason: DiagnosticStreamTerminalReason;
    }>;

export const diagnosticStreamPhases = Object.freeze([
  "connecting",
  "open",
  "retry-wait",
  "paused-local",
  "close-requested",
  "draining",
  "detached-unconfirmed",
  "closed",
  "failed",
] as const);

export type DiagnosticStreamPhase = (typeof diagnosticStreamPhases)[number];

export const diagnosticStreamCloseContracts = Object.freeze([
  "detach-only",
  "subscription-context-cancel",
  "transport-close",
  "upstream-handle-close",
] as const);

export type DiagnosticStreamCloseContract =
  (typeof diagnosticStreamCloseContracts)[number];

export const diagnosticStreamTerminalReasons = Object.freeze([
  "adapter-failed",
  "cleanup-confirmed",
  "cleanup-timeout",
  "remote-complete",
  "transport-closed",
] as const);

export type DiagnosticStreamTerminalReason =
  (typeof diagnosticStreamTerminalReasons)[number];

export const diagnosticStreamOverflowPolicies = Object.freeze([
  "drop-newest",
  "pause-local",
] as const);

export type DiagnosticStreamOverflowPolicy =
  (typeof diagnosticStreamOverflowPolicies)[number];

export interface DiagnosticStreamBufferV1 {
  readonly overflow: DiagnosticStreamOverflowPolicy;
  readonly gapped: boolean;
  readonly retainedItems: DiagnosticCountBucket;
  readonly droppedItems: DiagnosticCountBucket;
  readonly retainedApproximateBytes: DiagnosticByteBucket;
  readonly droppedApproximateBytes: DiagnosticByteBucket;
  readonly itemLimit: DiagnosticCountBucket;
  readonly approximateByteLimit: DiagnosticByteBucket;
  readonly eventApproximateByteLimit: DiagnosticByteBucket;
}

export interface DiagnosticStreamDetailV1 {
  readonly phase: DiagnosticStreamPhase;
  readonly closeContract: DiagnosticStreamCloseContract;
  readonly retry: DiagnosticStreamRetry;
  readonly terminal: DiagnosticStreamTerminal;
  readonly cleanupConfirmed: boolean;
  readonly ingressClaimed: boolean;
  readonly epochCount: DiagnosticCountBucket;
  readonly buffer: DiagnosticStreamBufferV1;
}

export const diagnosticParameterPreparationFailureReasons = Object.freeze([
  "accessor-property",
  "canonical-byte-limit-exceeded",
  "container-depth-limit-exceeded",
  "container-member-limit-exceeded",
  "cyclic-value",
  "invalid-number",
  "malformed-unicode",
  "non-enumerable-property",
  "non-plain-object",
  "object-key-limit-exceeded",
  "reflection-failed",
  "sparse-array",
  "string-limit-exceeded",
  "symbol-property",
  "unsupported-value",
  "value-node-limit-exceeded",
  "authority-byte-capacity-exhausted",
  "authority-capacity-exhausted",
  "authority-disposed",
  "hash-provider-unavailable",
  "invalid-context",
] as const);

export type DiagnosticParameterPreparationFailureReason =
  (typeof diagnosticParameterPreparationFailureReasons)[number];

export type DiagnosticParameterOutcome =
  | Readonly<{
      readonly kind: "accepted";
      readonly canonicalizationRevision: "defrastudio-json-v1";
      readonly canonicalBytes: DiagnosticByteBucket;
      readonly valueNodes: DiagnosticCountBucket;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason: DiagnosticParameterPreparationFailureReason;
    }>;

export interface DiagnosticParameterDetailV1 {
  readonly outcome: DiagnosticParameterOutcome;
  readonly authority: Readonly<{
    readonly state: "active" | "disposed";
    readonly activeIdentities: DiagnosticCountBucket;
    readonly retainedCanonicalBytes: DiagnosticByteBucket;
    readonly pendingProviderWork: "unobserved";
  }>;
}

export type DiagnosticBuildOutcome =
  | Readonly<{
      readonly kind: "resolved";
      readonly product: "defrastudio";
      readonly productVersion: Readonly<{
        readonly state: "known-withheld";
      }>;
      readonly artifact: StudioBuildArtifact;
      readonly channel: StudioBuildChannel;
      readonly contractRevision: "defrastudio-studio-build-v1";
      readonly evidenceStrength: "self-reported-structural";
      readonly releaseEvidenceComplete: boolean;
      readonly releaseEvidenceGaps: readonly StudioBuildReleaseEvidenceGap[];
    }>
  | Readonly<{
      readonly kind: "unavailable";
      readonly reason:
        "build-metadata-provider-unavailable" | "build-fingerprint-unavailable";
    }>
  | Readonly<{
      readonly kind: "invalid";
      readonly reason: "invalid-build-descriptor";
    }>;

export interface DiagnosticBuildDetailV1 {
  readonly outcome: DiagnosticBuildOutcome;
}

export const diagnosticRequestResults = Object.freeze([
  "pending",
  "completed",
  "partial",
  "failed",
  "cancelled",
  "cancelled-proven",
  "outcome-unverified",
  "outcome-unknown",
] as const);

export type DiagnosticRequestResult = (typeof diagnosticRequestResults)[number];

export const diagnosticStreamResults = Object.freeze([
  "pending",
  "active",
  "retrying-with-gap",
  "paused-local",
  "closing",
  "cleanup-unconfirmed",
  "closed",
  "closed-with-gap",
  "failed",
] as const);

export type DiagnosticStreamResult = (typeof diagnosticStreamResults)[number];

export type DiagnosticResult =
  | DiagnosticRequestResult
  | DiagnosticStreamResult
  | "accepted"
  | "rejected"
  | "resolved"
  | "unavailable"
  | "invalid";

export type DiagnosticMessageTemplateId =
  | `request-lifecycle:${DiagnosticRequestResult}`
  | `stream-lifecycle:${DiagnosticStreamResult}`
  | "parameter-preparation:accepted"
  | "parameter-preparation:rejected"
  | "studio-build-identity:resolved"
  | "studio-build-identity:unavailable"
  | "studio-build-identity:invalid";

export const diagnosticMessageTemplateIds = Object.freeze([
  "request-lifecycle:pending",
  "request-lifecycle:completed",
  "request-lifecycle:partial",
  "request-lifecycle:failed",
  "request-lifecycle:cancelled",
  "request-lifecycle:cancelled-proven",
  "request-lifecycle:outcome-unverified",
  "request-lifecycle:outcome-unknown",
  "stream-lifecycle:pending",
  "stream-lifecycle:active",
  "stream-lifecycle:retrying-with-gap",
  "stream-lifecycle:paused-local",
  "stream-lifecycle:closing",
  "stream-lifecycle:cleanup-unconfirmed",
  "stream-lifecycle:closed",
  "stream-lifecycle:closed-with-gap",
  "stream-lifecycle:failed",
  "parameter-preparation:accepted",
  "parameter-preparation:rejected",
  "studio-build-identity:resolved",
  "studio-build-identity:unavailable",
  "studio-build-identity:invalid",
] as const satisfies readonly DiagnosticMessageTemplateId[]);

function catalogMessage(input: string): SafeMessage {
  const attested = attestSafeMessage(input);
  if (!attested.ok) {
    throw new Error("invalid-diagnostic-message-catalog");
  }
  return attested.value;
}

export const diagnosticMessageCatalog: Readonly<
  Record<DiagnosticMessageTemplateId, SafeMessage>
> = Object.freeze({
  "request-lifecycle:pending": catalogMessage("The request is still pending."),
  "request-lifecycle:completed": catalogMessage("The request completed."),
  "request-lifecycle:partial": catalogMessage(
    "The request returned partial evidence.",
  ),
  "request-lifecycle:failed": catalogMessage(
    "The request ended with a failure.",
  ),
  "request-lifecycle:cancelled": catalogMessage(
    "The request was cancelled before dispatch.",
  ),
  "request-lifecycle:cancelled-proven": catalogMessage(
    "The server proved request cancellation.",
  ),
  "request-lifecycle:outcome-unverified": catalogMessage(
    "The client detached; the remote outcome is unverified.",
  ),
  "request-lifecycle:outcome-unknown": catalogMessage(
    "The request outcome is unknown.",
  ),
  "stream-lifecycle:pending": catalogMessage("The stream is connecting."),
  "stream-lifecycle:active": catalogMessage("The stream is open."),
  "stream-lifecycle:retrying-with-gap": catalogMessage(
    "The stream is waiting to retry with a continuity gap.",
  ),
  "stream-lifecycle:paused-local": catalogMessage(
    "The stream is paused locally.",
  ),
  "stream-lifecycle:closing": catalogMessage("The stream is closing."),
  "stream-lifecycle:cleanup-unconfirmed": catalogMessage(
    "Stream cleanup is not yet confirmed.",
  ),
  "stream-lifecycle:closed": catalogMessage("The stream closed."),
  "stream-lifecycle:closed-with-gap": catalogMessage(
    "The stream closed with a continuity gap.",
  ),
  "stream-lifecycle:failed": catalogMessage("The stream ended with a failure."),
  "parameter-preparation:accepted": catalogMessage(
    "Parameter preparation completed.",
  ),
  "parameter-preparation:rejected": catalogMessage(
    "Parameter preparation was rejected.",
  ),
  "studio-build-identity:resolved": catalogMessage(
    "Studio build identity resolved.",
  ),
  "studio-build-identity:unavailable": catalogMessage(
    "Studio build identity is unavailable.",
  ),
  "studio-build-identity:invalid": catalogMessage(
    "Studio build identity is invalid.",
  ),
});

export const diagnosticEventNames = Object.freeze([
  "request-lifecycle",
  "stream-lifecycle",
  "parameter-preparation",
  "studio-build-identity",
] as const);

export type DiagnosticEventName = (typeof diagnosticEventNames)[number];

export const diagnosticOperations = Object.freeze([
  "request",
  "stream",
  "parameter-preparation",
  "studio-build",
] as const);

export type DiagnosticOperation = (typeof diagnosticOperations)[number];

export const diagnosticPriorities = Object.freeze([
  "ordinary",
  "terminal",
] as const);

export type DiagnosticPriority = (typeof diagnosticPriorities)[number];

export const diagnosticSeverities = Object.freeze([
  "information",
  "warning",
  "error",
] as const);

export type DiagnosticSeverity = (typeof diagnosticSeverities)[number];

export interface DiagnosticEventBaseV1<Alias, Result extends DiagnosticResult> {
  readonly schemaRevision: typeof diagnosticEventSchemaRevision;
  readonly sequence: number;
  readonly event: DiagnosticEventName;
  readonly source: "studio-application";
  readonly operation: DiagnosticOperation;
  readonly priority: DiagnosticPriority;
  readonly severity: DiagnosticSeverity;
  readonly occurrence: DiagnosticOccurrence;
  readonly duration: DiagnosticDurationBucket;
  readonly context: DiagnosticContext<Alias>;
  readonly correlation: Alias;
  readonly nodePseudonym: DiagnosticNodePseudonym;
  readonly result: Result;
  readonly messageTemplate: DiagnosticMessageTemplateId;
  readonly protectedDetail: DiagnosticProtectedDetail;
}

export type DiagnosticEventV1<Alias = DiagnosticLocalAlias> =
  | (DiagnosticEventBaseV1<Alias, DiagnosticRequestResult> &
      Readonly<{
        readonly event: "request-lifecycle";
        readonly operation: "request";
        readonly result: DiagnosticRequestResult;
        readonly detail: DiagnosticRequestDetailV1;
      }>)
  | (DiagnosticEventBaseV1<Alias, DiagnosticStreamResult> &
      Readonly<{
        readonly event: "stream-lifecycle";
        readonly operation: "stream";
        readonly result: DiagnosticStreamResult;
        readonly detail: DiagnosticStreamDetailV1;
      }>)
  | (DiagnosticEventBaseV1<Alias, "accepted" | "rejected"> &
      Readonly<{
        readonly event: "parameter-preparation";
        readonly operation: "parameter-preparation";
        readonly result: "accepted" | "rejected";
        readonly detail: DiagnosticParameterDetailV1;
      }>)
  | (DiagnosticEventBaseV1<Alias, "resolved" | "unavailable" | "invalid"> &
      Readonly<{
        readonly event: "studio-build-identity";
        readonly operation: "studio-build";
        readonly result: "resolved" | "unavailable" | "invalid";
        readonly detail: DiagnosticBuildDetailV1;
      }>);

export type DiagnosticManifestEventV1 =
  DiagnosticEventV1<DiagnosticExportAlias>;

export interface DiagnosticManifestV1 {
  readonly manifestRevision: typeof diagnosticManifestRevision;
  readonly eventSchemaRevision: typeof diagnosticEventSchemaRevision;
  readonly policyRevision: typeof diagnosticPolicyRevision;
  readonly messageCatalogRevision: typeof diagnosticMessageCatalogRevision;
  readonly source: Readonly<{
    readonly product: "defrastudio";
    readonly evidenceStrength: "self-reported";
  }>;
  readonly scope: Readonly<{
    readonly ordinal: number;
    readonly correlation: "re-aliased";
  }>;
  readonly occurrence: Readonly<{ readonly state: "unavailable" }>;
  readonly summary: Readonly<{
    readonly retainedEventCount: number;
    readonly includedEventCount: number;
    readonly truncatedEventCount: number;
    readonly gappedEventCount: number;
    readonly capacityDropped: DiagnosticCapacityLossV1;
    readonly saturated: boolean;
    readonly partial: boolean;
    readonly gapped: boolean;
  }>;
  readonly privacy: Readonly<{
    readonly posture: "safe-default-only";
    readonly absoluteSecretsIncluded: false;
    readonly protectedContentIncluded: false;
    readonly rawDetailIncluded: false;
    readonly plainDigestsIncluded: false;
    readonly stableIdentifiersIncluded: false;
    readonly exactOccurrencesIncluded: false;
  }>;
  readonly transforms: readonly [
    "schema-projection",
    "numeric-bucketing",
    "catalog-message-id",
    "correlation-realias",
    "exact-occurrence-omission",
    "protected-content-omission",
  ];
  readonly events: readonly DiagnosticManifestEventV1[];
}
