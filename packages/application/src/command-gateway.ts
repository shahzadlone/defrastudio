import {
  commandAdapterPreparationRevision,
  commandCatalogRevision,
  commandIntentRevision,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandReceiptOmissionIds,
  commandReviewOmissionIds,
  commandReviewRevision,
  parseAttemptId,
  parseCommandIntentReview,
  parseCommandPreparationReceipt,
  parseRequestId,
  parseRequestOwnerId,
  type AttemptId,
  type CommandAcknowledgementState,
  type CommandIntentReview,
  type CommandKey,
  type CommandPreparationReceipt,
  type CommandPreparationState,
  type CommandTarget,
  type CommandTerminationReason,
  type ContextSnapshot,
  type RequestId,
  type RequestOwnerId,
} from "@defrastudio/domain";

import {
  commitCommandCapabilityVerifierForCommandGateway,
  commitCurrentContextReaderForCommandGateway,
  commitDeploymentPolicyReaderForCommandGateway,
  currentContextPublicationIsCurrent,
  readCommandCapabilityForGateway,
  readCurrentContextForCommandGateway,
  readDeploymentPolicyForCommandGateway,
  reserveCommandCapabilityVerifierForCommandGateway,
  reserveCurrentContextReaderForCommandGateway,
  reserveDeploymentPolicyReaderForCommandGateway,
  rollbackCommandCapabilityVerifierGatewayReservation,
  rollbackCurrentContextReaderGatewayReservation,
  rollbackDeploymentPolicyReaderGatewayReservation,
  type CommandAuthorityGeneration,
  type CommandAuthorityInvalidationReason,
  type CommandCapabilityVerifier,
  type CurrentContextPublication,
  type CurrentContextReader,
  type DeploymentPolicyReader,
} from "./command-authorities.ts";
import {
  classifyCommandIntent,
  commandContextFailure,
  resolveCommandDefinition,
  type ClassifiedCommandIntent,
  type CommandCatalogEntry,
  type CommandEligibilityFailureReason,
} from "./command-catalog.ts";
import {
  createCommandResourceAuthority,
  type CommandResourceAuthority,
  type CommandResourceLease,
} from "./command-resource-authority.ts";
import {
  completeCurrentCommandParameterPreparation,
  commitPreparedParameterAuthorityForCommandGateway,
  disposeParameterLifecycleOwner,
  inspectCurrentCommandParameter,
  inspectSealedCommandParameterForTesting,
  releaseCurrentCommandParameter,
  releasePendingCommandParameterPreparation,
  releasePreparedParameterAuthorityGatewayReservation,
  releaseSealedCommandParameter,
  reserveCurrentCommandParameterPreparation,
  reservePreparedParameterAuthorityForCommandGateway,
  sealCurrentCommandParameter,
  type CurrentCommandParameter,
  type CurrentCommandParameterFailureReason,
  type ParameterGatewayRegistration,
  type ParameterGatewayPort,
  type ParameterLifecycleHandle,
  type ParameterLifecycleReason,
  type SealedCommandParameter,
} from "./parameter-command-lifecycle.ts";
import type {
  PreparedParameterAuthority,
  PreparedParameterIdentity,
  PreparedParameterMetadata,
} from "./parameter-identity.ts";
import {
  commitCommandRequestClassificationGrantActivation,
  commitRequestCoordinatorGatewayBinding,
  prepareCommandRequestClassificationGrantActivation,
  prepareRequestCoordinatorGatewayBinding,
  revokeCommandRequestClassificationGrant,
  stageCommandRequestClassificationGrant,
  type RequestClassificationGrant,
  type RequestCoordinatorGatewayBinding,
  type RequestSettlementCoordinator,
  type RequestSpec,
} from "./request-settlement.ts";

declare const commandGatewayBrand: unique symbol;

type CommandRequestGrantIssuerPhase =
  "aborted" | "active" | "disposed" | "disposing" | "reserving";

interface CommandRequestGrantIssuerRecord {
  readonly coordinator: RequestSettlementCoordinator;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly parameterRegistration: ParameterGatewayRegistration;
  parameterPort: ParameterGatewayPort | null;
  phase: CommandRequestGrantIssuerPhase;
  requestBinding: RequestCoordinatorGatewayBinding | null;
}

const commandRequestGrantIssuerRecords = new WeakMap<
  object,
  CommandRequestGrantIssuerRecord
>();

/** Package-internal friend predicate; it never mints or exposes an issuer. */
export function isReservingCommandRequestGrantIssuer(
  candidate: unknown,
  coordinator: unknown,
  parameterAuthority: unknown,
  parameterRegistration: unknown,
): boolean {
  if (typeof candidate !== "object" || candidate === null) return false;
  const record = commandRequestGrantIssuerRecords.get(candidate);
  return (
    record?.phase === "reserving" &&
    record.coordinator === coordinator &&
    record.parameterAuthority === parameterAuthority &&
    record.parameterRegistration === parameterRegistration
  );
}

/** Package-internal friend predicate; it never mints or exposes an issuer. */
export function isActiveCommandRequestGrantIssuer(
  candidate: unknown,
  binding: unknown,
): boolean {
  if (typeof candidate !== "object" || candidate === null) return false;
  const record = commandRequestGrantIssuerRecords.get(candidate);
  return record?.phase === "active" && record.requestBinding === binding;
}

/** Package-internal revocation predicate used during active disposal. */
export function commandRequestGrantIssuerCanRevoke(
  candidate: unknown,
  binding: unknown,
): boolean {
  if (typeof candidate !== "object" || candidate === null) return false;
  const record = commandRequestGrantIssuerRecords.get(candidate);
  return (
    (record?.phase === "active" || record?.phase === "disposing") &&
    record.requestBinding === binding
  );
}

export const defaultCommandAttemptCapacity = 10_000;
export const maximumCommandAttemptCapacity = 100_000;
export const defaultCurrentCommandParameterCapacity = 128;
export const maximumCurrentCommandParameterCapacity = 4_096;
export const defaultActiveCommandCapacity = 128;
export const maximumActiveCommandCapacity = 4_096;
export const defaultSealedCommandCapacity = 128;
export const maximumSealedCommandCapacity = 4_096;
export const defaultCommandCanonicalByteLimit = 1 * 1_024 * 1_024;
export const maximumCommandCanonicalByteLimit = 4 * 1_024 * 1_024;
export const defaultCommandRetainedCanonicalByteCapacity = 16 * 1_024 * 1_024;
export const maximumCommandRetainedCanonicalByteCapacity = 64 * 1_024 * 1_024;
export const defaultCommandClaimCapacity = 128;
export const maximumCommandClaimCapacity = 4_096;
export const defaultCommandReceiptCapacity = 1_000;
export const maximumCommandReceiptCapacity = 10_000;

export interface CommandGatewayLimits {
  readonly maximumAcceptedAttempts?: number;
  readonly maximumActiveCommands?: number;
  readonly maximumActiveResourceClaims?: number;
  readonly maximumCommandCanonicalBytes?: number;
  readonly maximumCurrentParameterBindings?: number;
  readonly maximumRetainedCommandCanonicalBytes?: number;
  readonly maximumRetainedPreparationReceipts?: number;
  readonly maximumSealedAdapterPreparations?: number;
}

export interface CommandGatewayOptions {
  readonly capabilityVerifier: CommandCapabilityVerifier;
  readonly currentContext: CurrentContextReader;
  readonly deploymentPolicy: DeploymentPolicyReader;
  readonly limits?: CommandGatewayLimits;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly requestCoordinator: RequestSettlementCoordinator;
}

export interface CurrentCommandParameterBinding {
  readonly [commandGatewayBrand]: "CurrentCommandParameterBinding";
}

export interface CommandReviewLease {
  readonly [commandGatewayBrand]: "CommandReviewLease";
}

export interface CommandAcknowledgementLease {
  readonly [commandGatewayBrand]: "CommandAcknowledgementLease";
}

export interface CommandCancellationLease {
  readonly [commandGatewayBrand]: "CommandCancellationLease";
}

export interface AdapterPreparationLease {
  readonly revision: typeof commandAdapterPreparationRevision;
  readonly [commandGatewayBrand]: "AdapterPreparationLease";
}

export interface PreparationRecordHandle {
  readonly [commandGatewayBrand]: "PreparationRecordHandle";
}

export type CommandCeremonyInput =
  | Readonly<{ readonly kind: "review-action" }>
  | Readonly<{
      readonly acknowledged: true;
      readonly kind: "explicit-acknowledgement";
    }>
  | Readonly<{ readonly kind: "typed-critical"; readonly phrase: string }>;

export interface CommandStageInput {
  readonly attemptId: AttemptId;
  readonly commandKey: CommandKey;
  readonly ownerId: RequestOwnerId;
  readonly parameters: CurrentCommandParameterBinding;
  readonly requestId: RequestId;
}

export type CommandGatewayFailureReason =
  | "active-preparation-record"
  | "actor-precondition"
  | "attempt-already-used"
  | "capability-authority-mismatch"
  | "capability-error"
  | "capability-inspection-denied"
  | "capability-missing"
  | "capability-stale"
  | "capability-unknown"
  | "capability-unsupported"
  | "concurrency-occupied"
  | "counter-exhausted"
  | "credential-precondition"
  | "current-context-stale"
  | "deployment-policy-locked"
  | "deployment-policy-missing"
  | "deployment-policy-stale"
  | "gateway-capacity-exhausted"
  | "gateway-disposed"
  | "historical-context-prohibited"
  | "invalid-acknowledgement-lease"
  | "invalid-cancellation-lease"
  | "invalid-capability-snapshot"
  | "invalid-ceremony"
  | "invalid-current-context"
  | "invalid-deployment-policy"
  | "invalid-gateway-options"
  | "invalid-intent"
  | "invalid-parameter-binding"
  | "invalid-preparation-lease"
  | "invalid-preparation-record"
  | "invalid-publication"
  | "invalid-review-lease"
  | "nac-authority-unavailable"
  | "nac-wildcard-prohibited"
  | "no-current-context"
  | "parameter-binding-capacity-exhausted"
  | "parameter-byte-capacity-exhausted"
  | "parameter-preparation-rejected"
  | "parameter-seal-failed"
  | "read-only-policy"
  | "remote-evidence-unavailable"
  | "schema-precondition"
  | "stale-parameter-binding"
  | "transaction-mismatch"
  | "transaction-prohibited"
  | "transaction-required"
  | "transaction-scope-unproved"
  | "unknown-command"
  | "unsupported-runtime";

type CommandCapabilityFailureReason =
  | "capability-authority-mismatch"
  | "capability-error"
  | "capability-inspection-denied"
  | "capability-stale"
  | "capability-unknown"
  | "capability-unsupported";

type CommandStageAuthorityFailureReason =
  | CommandCapabilityFailureReason
  | "capability-missing"
  | "deployment-policy-locked"
  | "deployment-policy-missing"
  | "gateway-disposed"
  | "no-current-context";

type CommandRecordRevalidationFailureReason =
  | CommandCapabilityFailureReason
  | CommandEligibilityFailureReason
  | "capability-missing"
  | "current-context-stale"
  | "deployment-policy-locked"
  | "deployment-policy-missing"
  | "deployment-policy-stale"
  | "stale-parameter-binding";

export type CommandStageFailureReason =
  | CommandEligibilityFailureReason
  | CommandStageAuthorityFailureReason
  | "attempt-already-used"
  | "concurrency-occupied"
  | "counter-exhausted"
  | "gateway-capacity-exhausted"
  | "invalid-parameter-binding"
  | "stale-parameter-binding"
  | "unknown-command";

export type CommandAcknowledgementFailureReason =
  | CommandRecordRevalidationFailureReason
  | "gateway-disposed"
  | "invalid-ceremony"
  | "invalid-review-lease";

export type CommandSealFailureReason =
  | CommandRecordRevalidationFailureReason
  | "gateway-capacity-exhausted"
  | "gateway-disposed"
  | "invalid-acknowledgement-lease"
  | "parameter-seal-failed";

export type CommandGatewayCreation = Readonly<
  | { readonly gateway: CommandGateway; readonly ok: true }
  | {
      readonly ok: false;
      readonly reason: "invalid-gateway-options";
    }
>;

export type CurrentCommandParameterBindingResult = Readonly<
  | { readonly binding: CurrentCommandParameterBinding; readonly ok: true }
  | {
      readonly ok: false;
      readonly reason:
        | "gateway-disposed"
        | "no-current-context"
        | "parameter-binding-capacity-exhausted"
        | "parameter-byte-capacity-exhausted"
        | "parameter-preparation-rejected"
        | "stale-parameter-binding";
    }
>;

export type CurrentCommandParameterReleaseResult = Readonly<
  | { readonly ok: true; readonly released: true }
  | {
      readonly ok: false;
      readonly reason: "gateway-disposed" | "invalid-parameter-binding";
    }
>;

export type CommandStageResult = Readonly<
  | {
      readonly cancellationLease: CommandCancellationLease;
      readonly ok: true;
      readonly preparationRecordHandle: PreparationRecordHandle;
      readonly receipt: CommandPreparationReceipt;
      readonly review: CommandIntentReview;
      readonly reviewLease: CommandReviewLease;
    }
  | {
      readonly ok: false;
      readonly reason: CommandStageFailureReason;
    }
>;

export type CommandAcknowledgementResult = Readonly<
  | {
      readonly acknowledgementLease: CommandAcknowledgementLease;
      readonly ok: true;
      readonly receipt: CommandPreparationReceipt;
    }
  | {
      readonly ok: false;
      readonly reason: CommandAcknowledgementFailureReason;
    }
>;

export type CommandSealResult = Readonly<
  | {
      readonly adapterPreparationLease: AdapterPreparationLease;
      readonly ok: true;
      readonly receipt: CommandPreparationReceipt;
    }
  | {
      readonly ok: false;
      readonly reason: CommandSealFailureReason;
    }
>;

export type CommandCancelResult = Readonly<
  | { readonly ok: true; readonly receipt: CommandPreparationReceipt }
  | {
      readonly ok: false;
      readonly reason: "gateway-disposed" | "invalid-cancellation-lease";
    }
>;

export type PreparationReceiptSnapshotResult = Readonly<
  | { readonly ok: true; readonly receipt: CommandPreparationReceipt }
  | {
      readonly ok: false;
      readonly reason: "gateway-disposed" | "invalid-preparation-record";
    }
>;

export type PreparationReceiptReleaseResult = Readonly<
  | { readonly ok: true; readonly released: true }
  | {
      readonly ok: false;
      readonly reason:
        | "active-preparation-record"
        | "gateway-disposed"
        | "invalid-preparation-record";
    }
>;

export interface CommandGatewaySnapshot {
  readonly acceptedAttempts: number;
  readonly activeCommands: number;
  readonly currentParameterBindings: number;
  readonly disposed: boolean;
  readonly retainedCanonicalBytes: number;
  readonly retainedPreparationReceipts: number;
  readonly resourceClaims: number;
  readonly sealedAdapterPreparations: number;
}

export interface CommandGatewayDisposeResult {
  readonly releasedActiveCommands: number;
  readonly releasedCanonicalBytes: number;
  readonly releasedParameterBindings: number;
  readonly releasedPreparationReceipts: number;
  readonly releasedResourceClaims: number;
  readonly releasedSealedPreparations: number;
}

export interface CommandGateway {
  readonly acknowledge: (
    reviewLease: CommandReviewLease,
    ceremony: CommandCeremonyInput,
  ) => CommandAcknowledgementResult;
  readonly cancel: (
    cancellationLease: CommandCancellationLease,
  ) => CommandCancelResult;
  readonly dispose: () => CommandGatewayDisposeResult;
  readonly prepareCurrentParameters: (
    parameters: unknown,
  ) => Promise<CurrentCommandParameterBindingResult>;
  readonly releaseCurrentParameters: (
    binding: CurrentCommandParameterBinding,
  ) => CurrentCommandParameterReleaseResult;
  readonly releasePreparationReceipt: (
    handle: PreparationRecordHandle,
  ) => PreparationReceiptReleaseResult;
  readonly sealForAdapterPreparation: (
    acknowledgementLease: CommandAcknowledgementLease,
  ) => CommandSealResult;
  readonly snapshot: () => CommandGatewaySnapshot;
  readonly snapshotPreparationReceipt: (
    handle: PreparationRecordHandle,
  ) => PreparationReceiptSnapshotResult;
  readonly stage: (input: CommandStageInput) => CommandStageResult;
  readonly [commandGatewayBrand]: "CommandGateway";
}

interface CapturedCommandGatewayLimits {
  readonly maximumAcceptedAttempts: number;
  readonly maximumActiveCommands: number;
  readonly maximumActiveResourceClaims: number;
  readonly maximumCommandCanonicalBytes: number;
  readonly maximumCurrentParameterBindings: number;
  readonly maximumRetainedCommandCanonicalBytes: number;
  readonly maximumRetainedPreparationReceipts: number;
  readonly maximumSealedAdapterPreparations: number;
}

interface ParameterBindingRecord {
  readonly binding: CurrentCommandParameterBinding;
  readonly context: ContextSnapshot;
  readonly current: CurrentCommandParameter;
  readonly lifecycle: ParameterLifecycleHandle;
  readonly metadata: PreparedParameterMetadata;
  readonly publication: CurrentContextPublication;
  readonly resourceLease: CommandResourceLease;
  state: "available" | "released" | "staged";
}

interface PendingParameterPreparationRecord {
  active: boolean;
  readonly lifecycle: ParameterLifecycleHandle;
}

type CommandRecordPhase =
  "acknowledged" | "adapter-preparation-ready" | "reviewed" | "terminal";

interface CommandRecord {
  readonly attemptId: AttemptId;
  acknowledgementLease: CommandAcknowledgementLease | null;
  adapterPreparationLease: AdapterPreparationLease | null;
  readonly cancellationLease: CommandCancellationLease;
  readonly capabilityGeneration: CommandAuthorityGeneration;
  readonly classifiedIntent: ClassifiedCommandIntent;
  readonly commandIdentity: object;
  readonly context: ContextSnapshot;
  readonly contextPublication: CurrentContextPublication;
  readonly currentParameter: CurrentCommandParameter;
  readonly definition: CommandCatalogEntry;
  readonly deploymentGeneration: CommandAuthorityGeneration;
  grant: RequestClassificationGrant | null;
  readonly lifecycle: ParameterLifecycleHandle;
  readonly metadata: PreparedParameterMetadata;
  readonly ownerId: RequestOwnerId;
  phase: CommandRecordPhase;
  readonly preparationRecordHandle: PreparationRecordHandle;
  receipt: CommandPreparationReceipt;
  readonly requestId: RequestId;
  readonly resourceLease: CommandResourceLease;
  readonly review: CommandIntentReview;
  reviewLease: CommandReviewLease | null;
  sealedParameter: SealedCommandParameter | null;
  readonly target: CommandTarget;
}

type PreparationReceiptRecord =
  | Readonly<{
      readonly command: CommandRecord;
      readonly kind: "active";
    }>
  | Readonly<{
      readonly kind: "terminal";
      readonly receipt: CommandPreparationReceipt;
    }>;

interface CommandGatewayState {
  acceptedAttempts: Set<AttemptId>;
  activeCommands: number;
  readonly bindingRecords: WeakMap<object, ParameterBindingRecord>;
  readonly cancellationRecords: WeakMap<object, CommandRecord>;
  readonly capabilityVerifier: CommandCapabilityVerifier;
  readonly commands: Set<CommandRecord>;
  currentParameterBindings: number;
  readonly currentContext: CurrentContextReader;
  readonly deploymentPolicy: DeploymentPolicyReader;
  disposed: boolean;
  readonly limits: CapturedCommandGatewayLimits;
  readonly lifecycleRecords: WeakMap<
    object,
    ParameterBindingRecord | CommandRecord
  >;
  readonly liveBindings: Set<ParameterBindingRecord>;
  parameterPort: ParameterGatewayPort | null;
  readonly pendingPreparations: Map<
    ParameterLifecycleHandle,
    PendingParameterPreparationRecord
  >;
  readonly preparationLeaseRecords: WeakMap<object, CommandRecord>;
  readonly receiptRecords: WeakMap<object, PreparationReceiptRecord>;
  readonly retainedReceiptHandles: Set<PreparationRecordHandle>;
  readonly resourceAuthority: CommandResourceAuthority;
  readonly resourceOwner: object;
  readonly reviewRecords: WeakMap<object, CommandRecord>;
  readonly acknowledgementRecords: WeakMap<object, CommandRecord>;
  requestBinding: RequestCoordinatorGatewayBinding | null;
  requestIssuer: object | null;
  retainedPreparationReceipts: number;
  sealedAdapterPreparations: number;
}

const maximumByLimit = Object.freeze({
  maximumAcceptedAttempts: maximumCommandAttemptCapacity,
  maximumActiveCommands: maximumActiveCommandCapacity,
  maximumActiveResourceClaims: maximumCommandClaimCapacity,
  maximumCommandCanonicalBytes: maximumCommandCanonicalByteLimit,
  maximumCurrentParameterBindings: maximumCurrentCommandParameterCapacity,
  maximumRetainedCommandCanonicalBytes:
    maximumCommandRetainedCanonicalByteCapacity,
  maximumRetainedPreparationReceipts: maximumCommandReceiptCapacity,
  maximumSealedAdapterPreparations: maximumSealedCommandCapacity,
});

const defaultsByLimit = Object.freeze({
  maximumAcceptedAttempts: defaultCommandAttemptCapacity,
  maximumActiveCommands: defaultActiveCommandCapacity,
  maximumActiveResourceClaims: defaultCommandClaimCapacity,
  maximumCommandCanonicalBytes: defaultCommandCanonicalByteLimit,
  maximumCurrentParameterBindings: defaultCurrentCommandParameterCapacity,
  maximumRetainedCommandCanonicalBytes:
    defaultCommandRetainedCanonicalByteCapacity,
  maximumRetainedPreparationReceipts: defaultCommandReceiptCapacity,
  maximumSealedAdapterPreparations: defaultSealedCommandCapacity,
});

function capturedDataRecord(
  input: unknown,
  requiredKeys: readonly string[],
  optionalKeys: readonly string[] = Object.freeze([]),
): Readonly<Record<string, unknown>> | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return null;
  }
  try {
    if (Reflect.getPrototypeOf(input) !== Object.prototype) return null;
    const keys = Reflect.ownKeys(input);
    if (keys.some((key) => typeof key !== "string")) return null;
    const allowed = new Set([...requiredKeys, ...optionalKeys]);
    if (
      keys.length < requiredKeys.length ||
      keys.length > requiredKeys.length + optionalKeys.length ||
      keys.some((key) => !allowed.has(key as string)) ||
      requiredKeys.some((key) => !keys.includes(key))
    ) {
      return null;
    }
    const captured: Record<string, unknown> = Object.create(null) as Record<
      string,
      unknown
    >;
    for (const key of keys as string[]) {
      const descriptor = Reflect.getOwnPropertyDescriptor(input, key);
      if (
        descriptor === undefined ||
        !("value" in descriptor) ||
        !descriptor.enumerable
      ) {
        return null;
      }
      captured[key] = descriptor.value;
    }
    return Object.freeze(captured);
  } catch {
    return null;
  }
}

function captureLimits(input: unknown): CapturedCommandGatewayLimits | null {
  if (input === undefined) return defaultsByLimit;
  const captured = capturedDataRecord(input, [], Object.keys(defaultsByLimit));
  if (captured === null) return null;
  const result: Record<string, number> = {};
  for (const key of Object.keys(
    defaultsByLimit,
  ) as (keyof CapturedCommandGatewayLimits)[]) {
    const selected = Object.hasOwn(captured, key)
      ? captured[key]
      : defaultsByLimit[key];
    if (
      typeof selected !== "number" ||
      !Number.isSafeInteger(selected) ||
      selected <= 0 ||
      selected > maximumByLimit[key]
    ) {
      return null;
    }
    result[key] = selected;
  }
  return Object.freeze(result as unknown as CapturedCommandGatewayLimits);
}

function failed<Reason extends CommandGatewayFailureReason>(
  reason: Reason,
): Readonly<{ readonly ok: false; readonly reason: Reason }> {
  return Object.freeze({ ok: false as const, reason });
}

function opaque(): object {
  return Object.freeze({});
}

function asObjectKey(input: unknown): object | null {
  return typeof input === "object" && input !== null ? input : null;
}

function gatewayIsDisposed(state: CommandGatewayState): boolean {
  return state.disposed;
}

type ParameterPreparationGatewayFailureReason =
  | "parameter-binding-capacity-exhausted"
  | "parameter-byte-capacity-exhausted"
  | "parameter-preparation-rejected"
  | "stale-parameter-binding";

function parameterPreparationFailure(
  reason: CurrentCommandParameterFailureReason,
): ParameterPreparationGatewayFailureReason {
  switch (reason) {
    case "association-capacity-exhausted":
    case "authority-capacity-exhausted":
      return "parameter-binding-capacity-exhausted";
    case "authority-byte-capacity-exhausted":
    case "canonical-byte-limit-exceeded":
      return "parameter-byte-capacity-exhausted";
    case "invalid-publication":
    case "stale-current-parameter":
      return "stale-parameter-binding";
    default:
      return "parameter-preparation-rejected";
  }
}

function capabilityFailure(
  state: string,
): CommandCapabilityFailureReason | null {
  switch (state) {
    case "supported":
      return null;
    case "unsupported":
      return "capability-unsupported";
    case "unknown":
      return "capability-unknown";
    case "stale":
      return "capability-stale";
    case "not-authorized-to-inspect":
      return "capability-inspection-denied";
    case "error":
      return "capability-error";
    default:
      return "capability-authority-mismatch";
  }
}

function currentAuthorities(
  state: CommandGatewayState,
  definition: CommandCatalogEntry,
): Readonly<
  | {
      readonly capabilityGeneration: CommandAuthorityGeneration;
      readonly context: ContextSnapshot;
      readonly contextPublication: CurrentContextPublication;
      readonly deploymentGeneration: CommandAuthorityGeneration;
      readonly ok: true;
    }
  | { readonly ok: false; readonly reason: CommandStageAuthorityFailureReason }
> {
  if (state.disposed) return failed("gateway-disposed");
  const current = readCurrentContextForCommandGateway(state.currentContext);
  if (current === null) return failed("no-current-context");
  const deployment = readDeploymentPolicyForCommandGateway(
    state.deploymentPolicy,
  );
  if (deployment === null) return failed("deployment-policy-missing");
  if (deployment.state === "locked") return failed("deployment-policy-locked");
  const capability = readCommandCapabilityForGateway(state.capabilityVerifier);
  if (capability === null) return failed("capability-missing");
  if (
    capability.contextPublication !== current.publication ||
    !currentContextPublicationIsCurrent(current.publication)
  ) {
    return failed("capability-authority-mismatch");
  }
  const decision = capability.decisions.get(definition.commandKey);
  if (decision === undefined) return failed("capability-missing");
  const capabilityReason = capabilityFailure(decision.state);
  if (capabilityReason !== null) return failed(capabilityReason);
  return Object.freeze({
    capabilityGeneration: capability.generation,
    context: current.context,
    contextPublication: current.publication,
    deploymentGeneration: deployment.generation,
    ok: true as const,
  });
}

function mapEligibilityFailure(
  reason: CommandEligibilityFailureReason,
): CommandEligibilityFailureReason {
  return reason;
}

function buildReview(
  definition: CommandCatalogEntry,
  intent: ClassifiedCommandIntent,
  context: ContextSnapshot,
  contextGeneration: CommandAuthorityGeneration,
): CommandIntentReview | null {
  const parsed = parseCommandIntentReview({
    applicationIntent: intent.applicationIntent,
    authorizationStatus: "not-evaluated",
    baselineRiskFacets: definition.baselineRiskFacets,
    boundary: definition.boundary,
    cancellationMessageId: definition.cancellationMessageId,
    catalogRevision: commandCatalogRevision,
    commandKey: definition.commandKey,
    concurrencyScope: definition.concurrencyScope,
    confirmation: intent.confirmation,
    contextGeneration,
    escalationReasonIds: [],
    evidencePosture: definition.evidencePosture,
    finalRiskFacets: intent.finalRiskFacets,
    idempotency: definition.idempotency,
    intentRevision: commandIntentRevision,
    noticeIds: definition.noticeIds,
    omissionIds: commandReviewOmissionIds,
    operationId: definition.operationId,
    parameterBindingRevision: commandParameterBindingRevision,
    postconditionClass: definition.postconditionClass,
    readWriteClass: definition.readWriteClass,
    recoveryMessageId: definition.recoveryMessageId,
    redactionPosture: "protected-memory-only",
    requestClass: definition.requestClass,
    retryPolicy: definition.retryPolicy,
    reversibility: definition.reversibility,
    reviewRevision: commandReviewRevision,
    runtime: context.runtime,
    safeTargetSummary: intent.safeTargetSummary,
    sensitivityClasses: definition.sensitivityClasses,
    target: intent.target,
    temporalPosture: definition.temporalPosture,
    transactionPosture: definition.transactionPosture,
    wireStatus: "not-materialized",
  });
  return parsed.ok ? parsed.value : null;
}

function buildReceipt(
  record: Readonly<{
    readonly capabilityGeneration: CommandAuthorityGeneration;
    readonly context: ContextSnapshot;
    readonly contextGeneration: CommandAuthorityGeneration;
    readonly definition: CommandCatalogEntry;
    readonly deploymentGeneration: CommandAuthorityGeneration;
    readonly target: CommandTarget;
  }>,
  state: CommandPreparationState,
  acknowledgement: CommandAcknowledgementState,
  terminationReason: CommandTerminationReason,
): CommandPreparationReceipt | null {
  const parsed = parseCommandPreparationReceipt({
    acknowledgement,
    actorKind: record.context.actor.kind,
    boundary: record.definition.boundary,
    capabilityGeneration: record.capabilityGeneration,
    capabilityState: "supported",
    catalogRevision: commandCatalogRevision,
    commandKey: record.definition.commandKey,
    concurrencyScope: record.definition.concurrencyScope,
    confirmationClass: record.definition.confirmationClass,
    contextGeneration: record.contextGeneration,
    deploymentPolicyGeneration: record.deploymentGeneration,
    dispatch: "not-dispatched",
    externalAttempt: "not-attempted",
    idempotency: record.definition.idempotency,
    intentRevision: commandIntentRevision,
    nodeEvidenceState: record.context.nodeIdentity.state,
    omissionIds: commandReceiptOmissionIds,
    operationId: record.definition.operationId,
    outcome: "unavailable",
    parameterBindingRevision: commandParameterBindingRevision,
    postconditionClass: record.definition.postconditionClass,
    readWriteClass: record.definition.readWriteClass,
    receiptRevision: commandPreparationReceiptRevision,
    redactionPosture: "safe-local-summary",
    request: "not-admitted",
    requestClass: record.definition.requestClass,
    retryPolicy: record.definition.retryPolicy,
    reversibility: record.definition.reversibility,
    reviewRevision: commandReviewRevision,
    riskFacets: record.definition.baselineRiskFacets,
    state,
    target: {
      cardinality: "one",
      identifiers: "withheld",
      kind: record.target.kind,
    },
    terminationReason,
  });
  return parsed.ok ? parsed.value : null;
}

function captureStageInput(input: unknown): Readonly<{
  readonly attemptId: AttemptId;
  readonly commandKey: unknown;
  readonly ownerId: RequestOwnerId;
  readonly parameters: unknown;
  readonly requestId: RequestId;
}> | null {
  const captured = capturedDataRecord(input, [
    "attemptId",
    "commandKey",
    "ownerId",
    "parameters",
    "requestId",
  ]);
  if (captured === null) return null;
  const attempt = parseAttemptId(captured["attemptId"]);
  const owner = parseRequestOwnerId(captured["ownerId"]);
  const request = parseRequestId(captured["requestId"]);
  if (!attempt.ok || !owner.ok || !request.ok) return null;
  return Object.freeze({
    attemptId: attempt.value,
    commandKey: captured["commandKey"],
    ownerId: owner.value,
    parameters: captured["parameters"],
    requestId: request.value,
  });
}

function captureCeremony(input: unknown): CommandCeremonyInput | null {
  const kindRecord = capturedDataRecord(
    input,
    ["kind"],
    ["acknowledged", "phrase"],
  );
  if (kindRecord === null) return null;
  switch (kindRecord["kind"]) {
    case "review-action":
      return Object.keys(kindRecord).length === 1
        ? Object.freeze({ kind: "review-action" })
        : null;
    case "explicit-acknowledgement":
      return Object.keys(kindRecord).length === 2 &&
        kindRecord["acknowledged"] === true
        ? Object.freeze({
            acknowledged: true,
            kind: "explicit-acknowledgement",
          })
        : null;
    case "typed-critical":
      return Object.keys(kindRecord).length === 2 &&
        typeof kindRecord["phrase"] === "string"
        ? Object.freeze({
            kind: "typed-critical",
            phrase: kindRecord["phrase"],
          })
        : null;
    default:
      return null;
  }
}

function ceremonyMatches(
  expected: CommandIntentReview["confirmation"],
  actual: CommandCeremonyInput,
): boolean {
  if (expected.ceremony !== actual.kind) return false;
  if (expected.ceremony === "typed-critical") {
    return (
      actual.kind === "typed-critical" &&
      actual.phrase === expected.requiredPhrase
    );
  }
  return (
    expected.ceremony === "review-action" ||
    (actual.kind === "explicit-acknowledgement" && actual.acknowledged)
  );
}

function requestSpec(
  record: CommandRecord,
  identity: PreparedParameterIdentity,
): RequestSpec {
  const base = {
    attemptId: record.attemptId,
    cancellation: Object.freeze({ kind: record.definition.cancellation }),
    context: record.context,
    operation: record.definition.operationId,
    ownerId: record.ownerId,
    ownerPolicy: "reject-occupied" as const,
    parameters: identity,
    replayPolicy: "never" as const,
    requestId: record.requestId,
  };
  return record.definition.requestClass === "transaction-control"
    ? Object.freeze({
        ...base,
        requestClass: "transaction-control" as const,
        transactionEffect: record.definition.transactionEffect,
      })
    : Object.freeze({
        ...base,
        requestClass: record.definition.requestClass,
        transactionEffect: "none" as const,
      });
}

function receiptAcknowledgement(
  phase: CommandRecordPhase,
): CommandAcknowledgementState {
  return phase === "reviewed" ? "not-recorded" : "recorded";
}

function removeTransitionLeases(
  state: CommandGatewayState,
  record: CommandRecord,
): void {
  if (record.reviewLease !== null) {
    state.reviewRecords.delete(record.reviewLease);
    record.reviewLease = null;
  }
  if (record.acknowledgementLease !== null) {
    state.acknowledgementRecords.delete(record.acknowledgementLease);
    record.acknowledgementLease = null;
  }
  if (record.adapterPreparationLease !== null) {
    state.preparationLeaseRecords.delete(record.adapterPreparationLease);
    record.adapterPreparationLease = null;
  }
  state.cancellationRecords.delete(record.cancellationLease);
}

function terminateCommand(
  state: CommandGatewayState,
  record: CommandRecord,
  reason: CommandTerminationReason,
  externallyReleasedParameter: boolean,
): CommandPreparationReceipt | null {
  if (record.phase === "terminal") return record.receipt;
  const priorPhase = record.phase;
  const nextReceipt = buildReceipt(
    {
      capabilityGeneration: record.capabilityGeneration,
      context: record.context,
      contextGeneration: record.contextPublication.generation,
      definition: record.definition,
      deploymentGeneration: record.deploymentGeneration,
      target: record.target,
    },
    reason === "explicit-cancel"
      ? "cancelled-before-request-admission"
      : "revoked-before-request-admission",
    receiptAcknowledgement(priorPhase),
    reason,
  );
  if (nextReceipt === null) return null;
  record.phase = "terminal";
  removeTransitionLeases(state, record);
  if (
    record.grant !== null &&
    state.requestBinding !== null &&
    state.requestIssuer !== null
  ) {
    revokeCommandRequestClassificationGrant(
      state.requestBinding,
      state.requestIssuer,
      record.commandIdentity,
      record.grant,
    );
    record.grant = null;
  }
  if (!externallyReleasedParameter && state.parameterPort !== null) {
    if (record.sealedParameter !== null) {
      releaseSealedCommandParameter(
        state.parameterPort,
        record.sealedParameter,
      );
    } else {
      releaseCurrentCommandParameter(
        state.parameterPort,
        record.currentParameter,
      );
    }
  }
  record.sealedParameter = null;
  state.lifecycleRecords.delete(record.lifecycle);
  state.resourceAuthority.release(record.resourceLease, state.resourceOwner);
  state.activeCommands -= 1;
  if (priorPhase === "adapter-preparation-ready") {
    state.sealedAdapterPreparations -= 1;
  }
  record.receipt = nextReceipt;
  state.commands.delete(record);
  state.receiptRecords.set(
    record.preparationRecordHandle,
    Object.freeze({ kind: "terminal", receipt: nextReceipt }),
  );
  return nextReceipt;
}

function releaseBindingRecord(
  state: CommandGatewayState,
  record: ParameterBindingRecord,
  externallyReleasedParameter: boolean,
): boolean {
  if (record.state !== "available") return false;
  record.state = "released";
  state.bindingRecords.delete(record.binding);
  state.lifecycleRecords.delete(record.lifecycle);
  if (!externallyReleasedParameter && state.parameterPort !== null) {
    releaseCurrentCommandParameter(state.parameterPort, record.current);
  }
  state.resourceAuthority.release(record.resourceLease, state.resourceOwner);
  state.currentParameterBindings -= 1;
  return true;
}

function settlePendingPreparation(
  state: CommandGatewayState,
  record: PendingParameterPreparationRecord,
): boolean {
  if (!record.active) return false;
  record.active = false;
  state.pendingPreparations.delete(record.lifecycle);
  state.currentParameterBindings -= 1;
  return true;
}

function promotePendingPreparation(
  state: CommandGatewayState,
  record: PendingParameterPreparationRecord,
): boolean {
  if (!record.active) return false;
  record.active = false;
  state.pendingPreparations.delete(record.lifecycle);
  return true;
}

function revokePendingPreparations(state: CommandGatewayState): void {
  const port = state.parameterPort;
  for (const record of [...state.pendingPreparations.values()]) {
    if (!settlePendingPreparation(state, record)) continue;
    if (port !== null) {
      releasePendingCommandParameterPreparation(port, record.lifecycle);
    }
  }
}

function revokeForAuthority(
  state: CommandGatewayState,
  reason: CommandAuthorityInvalidationReason,
): void {
  revokePendingPreparations(state);
  const bindings = [...state.commands];
  for (const record of bindings) {
    if (record.phase !== "terminal") {
      terminateCommand(state, record, reason, false);
    }
  }
  // WeakMap bindings are not iterable. Current bindings are also represented
  // by the parameter lifecycle owner, whose disposal/release paths are exact;
  // track live binding records through lifecycle callback ownership below.
  for (const record of [...state.liveBindings]) {
    state.liveBindings.delete(record);
    releaseBindingRecord(state, record, false);
  }
}

export function createCommandGateway(
  options: CommandGatewayOptions,
): CommandGatewayCreation {
  const captured = capturedDataRecord(
    options,
    [
      "capabilityVerifier",
      "currentContext",
      "deploymentPolicy",
      "parameterAuthority",
      "requestCoordinator",
    ],
    ["limits"],
  );
  const limits = captureLimits(captured?.["limits"]);
  if (captured === null || limits === null) {
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }
  const state: CommandGatewayState = {
    acceptedAttempts: new Set<AttemptId>(),
    acknowledgementRecords: new WeakMap<object, CommandRecord>(),
    activeCommands: 0,
    bindingRecords: new WeakMap<object, ParameterBindingRecord>(),
    cancellationRecords: new WeakMap<object, CommandRecord>(),
    capabilityVerifier: captured[
      "capabilityVerifier"
    ] as CommandCapabilityVerifier,
    commands: new Set<CommandRecord>(),
    currentContext: captured["currentContext"] as CurrentContextReader,
    currentParameterBindings: 0,
    deploymentPolicy: captured["deploymentPolicy"] as DeploymentPolicyReader,
    disposed: false,
    lifecycleRecords: new WeakMap<
      object,
      ParameterBindingRecord | CommandRecord
    >(),
    limits,
    liveBindings: new Set<ParameterBindingRecord>(),
    parameterPort: null,
    pendingPreparations: new Map<
      ParameterLifecycleHandle,
      PendingParameterPreparationRecord
    >(),
    preparationLeaseRecords: new WeakMap<object, CommandRecord>(),
    receiptRecords: new WeakMap<object, PreparationReceiptRecord>(),
    retainedReceiptHandles: new Set<PreparationRecordHandle>(),
    requestBinding: null,
    requestIssuer: null,
    resourceAuthority: createCommandResourceAuthority(
      limits.maximumActiveResourceClaims,
      limits.maximumRetainedCommandCanonicalBytes,
    ),
    resourceOwner: Object.freeze({}),
    retainedPreparationReceipts: 0,
    reviewRecords: new WeakMap<object, CommandRecord>(),
    sealedAdapterPreparations: 0,
  };

  const authorityDispatcher = Object.freeze({
    revoke(reason: CommandAuthorityInvalidationReason): void {
      try {
        revokeForAuthority(state, reason);
      } catch {
        // Bound authority dispatch is total and never leaks into publication.
      }
    },
  });
  const parameterDispatcher = Object.freeze({
    revoke(
      lifecycle: ParameterLifecycleHandle,
      reason: ParameterLifecycleReason,
    ): void {
      try {
        const pending = state.pendingPreparations.get(lifecycle);
        if (pending !== undefined) {
          settlePendingPreparation(state, pending);
          return;
        }
        const record = state.lifecycleRecords.get(lifecycle);
        if (record === undefined) return;
        if ("binding" in record) {
          state.liveBindings.delete(record);
          releaseBindingRecord(state, record, true);
        } else {
          terminateCommand(state, record, reason, true);
        }
      } catch {
        // Parameter release/disposal must remain total even if this code regresses.
      }
    },
  });

  const parameterReservation =
    reservePreparedParameterAuthorityForCommandGateway(
      captured["parameterAuthority"],
      parameterDispatcher,
    );
  if (!parameterReservation.ok) {
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }
  const requestIssuer = Object.freeze({});
  const requestIssuerRecord: CommandRequestGrantIssuerRecord = {
    coordinator: captured["requestCoordinator"] as RequestSettlementCoordinator,
    parameterAuthority: captured[
      "parameterAuthority"
    ] as PreparedParameterAuthority,
    parameterPort: null,
    parameterRegistration: parameterReservation.registration,
    phase: "reserving",
    requestBinding: null,
  };
  commandRequestGrantIssuerRecords.set(requestIssuer, requestIssuerRecord);
  state.requestIssuer = requestIssuer;
  const requestPreparation = prepareRequestCoordinatorGatewayBinding(
    captured["requestCoordinator"],
    captured["parameterAuthority"],
    parameterReservation.registration,
    requestIssuer,
  );
  const currentReservation = reserveCurrentContextReaderForCommandGateway(
    captured["currentContext"],
    authorityDispatcher,
  );
  const deploymentReservation = reserveDeploymentPolicyReaderForCommandGateway(
    captured["deploymentPolicy"],
    authorityDispatcher,
  );
  const capabilityReservation =
    reserveCommandCapabilityVerifierForCommandGateway(
      captured["capabilityVerifier"],
      authorityDispatcher,
    );
  if (
    requestPreparation === null ||
    currentReservation === null ||
    deploymentReservation === null ||
    capabilityReservation === null
  ) {
    if (currentReservation !== null)
      rollbackCurrentContextReaderGatewayReservation(currentReservation);
    if (deploymentReservation !== null)
      rollbackDeploymentPolicyReaderGatewayReservation(deploymentReservation);
    if (capabilityReservation !== null)
      rollbackCommandCapabilityVerifierGatewayReservation(
        capabilityReservation,
      );
    releasePreparedParameterAuthorityGatewayReservation(
      parameterReservation.registration,
    );
    requestIssuerRecord.phase = "aborted";
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }

  const requestBinding =
    commitRequestCoordinatorGatewayBinding(requestPreparation);
  if (requestBinding === null) {
    rollbackCurrentContextReaderGatewayReservation(currentReservation);
    rollbackDeploymentPolicyReaderGatewayReservation(deploymentReservation);
    rollbackCommandCapabilityVerifierGatewayReservation(capabilityReservation);
    releasePreparedParameterAuthorityGatewayReservation(
      parameterReservation.registration,
    );
    requestIssuerRecord.phase = "aborted";
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }
  const parameterCommit = commitPreparedParameterAuthorityForCommandGateway(
    parameterReservation.registration,
  );
  if (!parameterCommit.ok) {
    requestIssuerRecord.phase = "aborted";
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }
  if (
    !commitCurrentContextReaderForCommandGateway(currentReservation) ||
    !commitDeploymentPolicyReaderForCommandGateway(deploymentReservation) ||
    !commitCommandCapabilityVerifierForCommandGateway(capabilityReservation)
  ) {
    requestIssuerRecord.phase = "aborted";
    return Object.freeze({ ok: false, reason: "invalid-gateway-options" });
  }
  state.requestBinding = requestBinding;
  state.parameterPort = parameterCommit.port;
  requestIssuerRecord.parameterPort = parameterCommit.port;
  requestIssuerRecord.requestBinding = requestBinding;
  requestIssuerRecord.phase = "active";

  const gateway = Object.freeze({
    acknowledge(
      reviewLease: CommandReviewLease,
      ceremony: CommandCeremonyInput,
    ): CommandAcknowledgementResult {
      if (state.disposed) return failed("gateway-disposed");
      const capturedCeremony = captureCeremony(ceremony);
      if (capturedCeremony === null) return failed("invalid-ceremony");
      if (gatewayIsDisposed(state)) return failed("gateway-disposed");
      const reviewKey = asObjectKey(reviewLease);
      if (reviewKey === null) return failed("invalid-review-lease");
      const record = state.reviewRecords.get(reviewKey);
      if (record?.phase !== "reviewed" || record.reviewLease !== reviewKey) {
        return failed("invalid-review-lease");
      }
      if (!ceremonyMatches(record.review.confirmation, capturedCeremony)) {
        return failed("invalid-ceremony");
      }
      const guard = revalidateCommandRecord(state, record, true);
      if (guard !== null) return failed(guard);
      const acknowledgementLease = opaque() as CommandAcknowledgementLease;
      const receipt = buildReceipt(
        {
          capabilityGeneration: record.capabilityGeneration,
          context: record.context,
          contextGeneration: record.contextPublication.generation,
          definition: record.definition,
          deploymentGeneration: record.deploymentGeneration,
          target: record.target,
        },
        "acknowledged",
        "recorded",
        "none",
      );
      if (receipt === null) return failed("invalid-ceremony");
      state.reviewRecords.delete(reviewKey);
      record.reviewLease = null;
      record.acknowledgementLease = acknowledgementLease;
      record.phase = "acknowledged";
      record.receipt = receipt;
      state.acknowledgementRecords.set(acknowledgementLease, record);
      return Object.freeze({ acknowledgementLease, ok: true, receipt });
    },

    cancel(cancellationLease: CommandCancellationLease): CommandCancelResult {
      if (state.disposed) return failed("gateway-disposed");
      const cancellationKey = asObjectKey(cancellationLease);
      if (cancellationKey === null) return failed("invalid-cancellation-lease");
      const record = state.cancellationRecords.get(cancellationKey);
      if (
        record?.cancellationLease !== cancellationKey ||
        record.phase === "terminal"
      ) {
        return failed("invalid-cancellation-lease");
      }
      const receipt = terminateCommand(state, record, "explicit-cancel", false);
      return receipt === null
        ? failed("invalid-cancellation-lease")
        : Object.freeze({ ok: true, receipt });
    },

    dispose(): CommandGatewayDisposeResult {
      if (state.disposed) {
        return Object.freeze({
          releasedActiveCommands: 0,
          releasedCanonicalBytes: 0,
          releasedParameterBindings: 0,
          releasedPreparationReceipts: 0,
          releasedResourceClaims: 0,
          releasedSealedPreparations: 0,
        });
      }
      const before = gateway.snapshot();
      state.disposed = true;
      const requestIssuer = state.requestIssuer;
      const requestIssuerRecord =
        requestIssuer === null
          ? undefined
          : commandRequestGrantIssuerRecords.get(requestIssuer);
      if (requestIssuerRecord?.phase === "active") {
        requestIssuerRecord.phase = "disposing";
      }
      revokePendingPreparations(state);
      for (const binding of [...state.liveBindings]) {
        state.liveBindings.delete(binding);
        releaseBindingRecord(state, binding, false);
      }
      for (const record of [...state.commands]) {
        if (record.phase !== "terminal") {
          terminateCommand(state, record, "gateway-disposed", false);
        }
      }
      for (const handle of state.retainedReceiptHandles) {
        state.receiptRecords.delete(handle);
      }
      disposeParameterLifecycleOwner(state.parameterPort);
      state.resourceAuthority.disposeOwned(state.resourceOwner);
      state.acceptedAttempts.clear();
      state.commands.clear();
      state.retainedReceiptHandles.clear();
      state.retainedPreparationReceipts = 0;
      if (requestIssuerRecord !== undefined) {
        requestIssuerRecord.phase = "disposed";
      }
      return Object.freeze({
        releasedActiveCommands: before.activeCommands,
        releasedCanonicalBytes: before.retainedCanonicalBytes,
        releasedParameterBindings: before.currentParameterBindings,
        releasedPreparationReceipts: before.retainedPreparationReceipts,
        releasedResourceClaims: before.resourceClaims,
        releasedSealedPreparations: before.sealedAdapterPreparations,
      });
    },

    async prepareCurrentParameters(
      parameters: unknown,
    ): Promise<CurrentCommandParameterBindingResult> {
      if (state.disposed) return failed("gateway-disposed");
      const current = readCurrentContextForCommandGateway(state.currentContext);
      if (current === null) return failed("no-current-context");
      if (
        state.currentParameterBindings >=
        state.limits.maximumCurrentParameterBindings
      ) {
        return failed("parameter-binding-capacity-exhausted");
      }
      const port = state.parameterPort;
      if (port === null) return failed("gateway-disposed");
      const parameterReservation = reserveCurrentCommandParameterPreparation(
        port,
        current.context,
        current.publication,
      );
      if (!parameterReservation.ok) {
        return failed(parameterPreparationFailure(parameterReservation.reason));
      }
      const pending: PendingParameterPreparationRecord = {
        active: true,
        lifecycle: parameterReservation.lifecycle,
      };
      state.pendingPreparations.set(pending.lifecycle, pending);
      state.currentParameterBindings += 1;
      const prepared = await completeCurrentCommandParameterPreparation(
        port,
        pending.lifecycle,
        parameters,
      );
      if (!prepared.ok) {
        const wasActive = settlePendingPreparation(state, pending);
        if (!wasActive) {
          return gatewayIsDisposed(state)
            ? failed("gateway-disposed")
            : failed("stale-parameter-binding");
        }
        return gatewayIsDisposed(state)
          ? failed("gateway-disposed")
          : failed(parameterPreparationFailure(prepared.reason));
      }
      const stillCurrent = readCurrentContextForCommandGateway(
        state.currentContext,
      );
      const inspected = inspectCurrentCommandParameter(
        port,
        prepared.handle,
        current.context,
        current.publication,
      );
      if (
        gatewayIsDisposed(state) ||
        stillCurrent?.publication !== current.publication ||
        !inspected.ok ||
        !pending.active
      ) {
        settlePendingPreparation(state, pending);
        releaseCurrentCommandParameter(port, prepared.handle);
        return gatewayIsDisposed(state)
          ? failed("gateway-disposed")
          : failed("stale-parameter-binding");
      }
      if (
        inspected.metadata.canonicalByteLength >
        state.limits.maximumCommandCanonicalBytes
      ) {
        settlePendingPreparation(state, pending);
        releaseCurrentCommandParameter(port, prepared.handle);
        return failed("parameter-byte-capacity-exhausted");
      }
      const reserved = state.resourceAuthority.reserveBytes(
        inspected.metadata.canonicalByteLength,
        state.resourceOwner,
      );
      if (!reserved.ok) {
        settlePendingPreparation(state, pending);
        releaseCurrentCommandParameter(port, prepared.handle);
        return failed("parameter-byte-capacity-exhausted");
      }
      if (!promotePendingPreparation(state, pending)) {
        state.resourceAuthority.release(reserved.lease, state.resourceOwner);
        releaseCurrentCommandParameter(port, prepared.handle);
        return gatewayIsDisposed(state)
          ? failed("gateway-disposed")
          : failed("stale-parameter-binding");
      }
      const binding = opaque() as CurrentCommandParameterBinding;
      const record: ParameterBindingRecord = {
        binding,
        context: current.context,
        current: prepared.handle,
        lifecycle: prepared.lifecycle,
        metadata: inspected.metadata,
        publication: current.publication,
        resourceLease: reserved.lease,
        state: "available",
      };
      state.bindingRecords.set(binding, record);
      state.lifecycleRecords.set(prepared.lifecycle, record);
      state.liveBindings.add(record);
      return Object.freeze({ binding, ok: true });
    },

    releaseCurrentParameters(
      binding: CurrentCommandParameterBinding,
    ): CurrentCommandParameterReleaseResult {
      if (state.disposed) return failed("gateway-disposed");
      const bindingKey = asObjectKey(binding);
      if (bindingKey === null) return failed("invalid-parameter-binding");
      const record = state.bindingRecords.get(bindingKey);
      if (record?.state !== "available") {
        return failed("invalid-parameter-binding");
      }
      state.liveBindings.delete(record);
      return releaseBindingRecord(state, record, false)
        ? Object.freeze({ ok: true, released: true })
        : failed("invalid-parameter-binding");
    },

    releasePreparationReceipt(
      handle: PreparationRecordHandle,
    ): PreparationReceiptReleaseResult {
      if (state.disposed) return failed("gateway-disposed");
      const handleKey = asObjectKey(handle);
      if (handleKey === null) return failed("invalid-preparation-record");
      const record = state.receiptRecords.get(handleKey);
      if (record === undefined) {
        return failed("invalid-preparation-record");
      }
      if (record.kind === "active") {
        return failed("active-preparation-record");
      }
      state.receiptRecords.delete(handleKey);
      state.retainedReceiptHandles.delete(handle);
      state.retainedPreparationReceipts -= 1;
      return Object.freeze({ ok: true, released: true });
    },

    sealForAdapterPreparation(
      acknowledgementLease: CommandAcknowledgementLease,
    ): CommandSealResult {
      if (state.disposed) return failed("gateway-disposed");
      const acknowledgementKey = asObjectKey(acknowledgementLease);
      if (acknowledgementKey === null) {
        return failed("invalid-acknowledgement-lease");
      }
      const record = state.acknowledgementRecords.get(acknowledgementKey);
      if (
        record?.phase !== "acknowledged" ||
        record.acknowledgementLease !== acknowledgementKey
      ) {
        return failed("invalid-acknowledgement-lease");
      }
      if (
        state.sealedAdapterPreparations >=
        state.limits.maximumSealedAdapterPreparations
      ) {
        return failed("gateway-capacity-exhausted");
      }
      const guard = revalidateCommandRecord(state, record, true);
      if (guard !== null) return failed(guard);
      const port = state.parameterPort;
      const requestBinding = state.requestBinding;
      const requestIssuer = state.requestIssuer;
      if (port === null || requestBinding === null || requestIssuer === null)
        return failed("gateway-disposed");
      const inspection = inspectCurrentCommandParameter(
        port,
        record.currentParameter,
        record.context,
        record.contextPublication,
      );
      if (!inspection.ok) return failed("parameter-seal-failed");
      const grant = stageCommandRequestClassificationGrant(
        requestBinding,
        requestIssuer,
        record.commandIdentity,
        requestSpec(record, inspection.identity),
      );
      if (grant === null) return failed("parameter-seal-failed");
      const receipt = buildReceipt(
        {
          capabilityGeneration: record.capabilityGeneration,
          context: record.context,
          contextGeneration: record.contextPublication.generation,
          definition: record.definition,
          deploymentGeneration: record.deploymentGeneration,
          target: record.target,
        },
        "adapter-preparation-ready",
        "recorded",
        "none",
      );
      if (receipt === null) {
        revokeCommandRequestClassificationGrant(
          requestBinding,
          requestIssuer,
          record.commandIdentity,
          grant,
        );
        return failed("parameter-seal-failed");
      }
      const adapterPreparationLease = Object.freeze({
        revision: commandAdapterPreparationRevision,
      }) as AdapterPreparationLease;
      const grantActivation =
        prepareCommandRequestClassificationGrantActivation(
          requestBinding,
          requestIssuer,
          record.commandIdentity,
          grant,
        );
      if (grantActivation === null) {
        revokeCommandRequestClassificationGrant(
          requestBinding,
          requestIssuer,
          record.commandIdentity,
          grant,
        );
        return failed("parameter-seal-failed");
      }
      const sealed = sealCurrentCommandParameter(
        port,
        record.currentParameter,
        record.context,
        record.contextPublication,
      );
      if (!sealed.ok) {
        revokeCommandRequestClassificationGrant(
          requestBinding,
          requestIssuer,
          record.commandIdentity,
          grant,
        );
        return failed("parameter-seal-failed");
      }
      commitCommandRequestClassificationGrantActivation(grantActivation);
      state.acknowledgementRecords.delete(acknowledgementKey);
      record.acknowledgementLease = null;
      record.adapterPreparationLease = adapterPreparationLease;
      record.grant = grant;
      record.phase = "adapter-preparation-ready";
      record.receipt = receipt;
      record.sealedParameter = sealed.sealed;
      state.preparationLeaseRecords.set(adapterPreparationLease, record);
      state.sealedAdapterPreparations += 1;
      return Object.freeze({ adapterPreparationLease, ok: true, receipt });
    },

    snapshot(): CommandGatewaySnapshot {
      const resources = state.resourceAuthority.snapshot();
      return Object.freeze({
        acceptedAttempts: state.acceptedAttempts.size,
        activeCommands: state.activeCommands,
        currentParameterBindings: state.currentParameterBindings,
        disposed: state.disposed,
        retainedCanonicalBytes: resources.retainedCanonicalBytes,
        retainedPreparationReceipts: state.retainedPreparationReceipts,
        resourceClaims: resources.activeClaims,
        sealedAdapterPreparations: state.sealedAdapterPreparations,
      });
    },

    snapshotPreparationReceipt(
      handle: PreparationRecordHandle,
    ): PreparationReceiptSnapshotResult {
      if (state.disposed) return failed("gateway-disposed");
      const handleKey = asObjectKey(handle);
      if (handleKey === null) return failed("invalid-preparation-record");
      const record = state.receiptRecords.get(handleKey);
      if (record === undefined) return failed("invalid-preparation-record");
      return Object.freeze({
        ok: true,
        receipt:
          record.kind === "active" ? record.command.receipt : record.receipt,
      });
    },

    stage(input: CommandStageInput): CommandStageResult {
      if (state.disposed) return failed("gateway-disposed");
      const stageInput = captureStageInput(input);
      if (stageInput === null) return failed("invalid-intent");
      if (gatewayIsDisposed(state)) return failed("gateway-disposed");
      const definition = resolveCommandDefinition(stageInput.commandKey);
      if (definition === null) return failed("unknown-command");
      const parameterKey = asObjectKey(stageInput.parameters);
      if (parameterKey === null) {
        return failed("invalid-parameter-binding");
      }
      const binding = state.bindingRecords.get(parameterKey);
      if (binding?.state !== "available") {
        return failed("invalid-parameter-binding");
      }
      const authorities = currentAuthorities(state, definition);
      if (!authorities.ok) return authorities;
      if (
        authorities.contextPublication !== binding.publication ||
        authorities.context !== binding.context
      ) {
        return failed("stale-parameter-binding");
      }
      const port = state.parameterPort;
      if (port === null) return failed("gateway-disposed");
      const inspection = inspectCurrentCommandParameter(
        port,
        binding.current,
        binding.context,
        binding.publication,
      );
      if (!inspection.ok) return failed("stale-parameter-binding");
      const classified = classifyCommandIntent(
        definition,
        inspection.snapshot,
        authorities.context,
        authorities.contextPublication.generation,
      );
      if (!classified.ok) return failed(classified.reason);
      const contextFailure = commandContextFailure(
        definition,
        classified.intent,
        authorities.context,
      );
      if (contextFailure !== null)
        return failed(mapEligibilityFailure(contextFailure));
      if (state.acceptedAttempts.has(stageInput.attemptId)) {
        return failed("attempt-already-used");
      }
      if (state.acceptedAttempts.size >= state.limits.maximumAcceptedAttempts) {
        return failed("counter-exhausted");
      }
      if (state.activeCommands >= state.limits.maximumActiveCommands) {
        return failed("gateway-capacity-exhausted");
      }
      if (
        state.retainedPreparationReceipts >=
        state.limits.maximumRetainedPreparationReceipts
      ) {
        return failed("gateway-capacity-exhausted");
      }
      const review = buildReview(
        definition,
        classified.intent,
        authorities.context,
        authorities.contextPublication.generation,
      );
      if (review === null) return failed("invalid-intent");
      const receipt = buildReceipt(
        {
          capabilityGeneration: authorities.capabilityGeneration,
          context: authorities.context,
          contextGeneration: authorities.contextPublication.generation,
          definition,
          deploymentGeneration: authorities.deploymentGeneration,
          target: classified.intent.target,
        },
        "reviewed",
        "not-recorded",
        "none",
      );
      if (receipt === null) return failed("invalid-intent");
      const extended = state.resourceAuthority.extendClaims(
        binding.resourceLease,
        state.resourceOwner,
        classified.intent.claims,
      );
      if (!extended.ok) {
        return failed(
          extended.reason === "invalid-resource-lease"
            ? "gateway-capacity-exhausted"
            : extended.reason,
        );
      }
      const reviewLease = opaque() as CommandReviewLease;
      const cancellationLease = opaque() as CommandCancellationLease;
      const preparationRecordHandle = opaque() as PreparationRecordHandle;
      const commandIdentity = Object.freeze({});
      const record: CommandRecord = {
        acknowledgementLease: null,
        adapterPreparationLease: null,
        attemptId: stageInput.attemptId,
        cancellationLease,
        capabilityGeneration: authorities.capabilityGeneration,
        classifiedIntent: classified.intent,
        commandIdentity,
        context: authorities.context,
        contextPublication: authorities.contextPublication,
        currentParameter: binding.current,
        definition,
        deploymentGeneration: authorities.deploymentGeneration,
        grant: null,
        lifecycle: binding.lifecycle,
        metadata: binding.metadata,
        ownerId: stageInput.ownerId,
        phase: "reviewed",
        preparationRecordHandle,
        receipt,
        requestId: stageInput.requestId,
        resourceLease: binding.resourceLease,
        review,
        reviewLease,
        sealedParameter: null,
        target: classified.intent.target,
      };
      binding.state = "staged";
      state.bindingRecords.delete(binding.binding);
      state.liveBindings.delete(binding);
      state.currentParameterBindings -= 1;
      state.lifecycleRecords.set(binding.lifecycle, record);
      state.acceptedAttempts.add(stageInput.attemptId);
      state.activeCommands += 1;
      state.retainedPreparationReceipts += 1;
      state.commands.add(record);
      state.reviewRecords.set(reviewLease, record);
      state.cancellationRecords.set(cancellationLease, record);
      state.receiptRecords.set(
        preparationRecordHandle,
        Object.freeze({ command: record, kind: "active" }),
      );
      state.retainedReceiptHandles.add(preparationRecordHandle);
      return Object.freeze({
        cancellationLease,
        ok: true,
        preparationRecordHandle,
        receipt,
        review,
        reviewLease,
      });
    },
  }) as CommandGateway;

  gatewayStates.set(gateway, state);
  return Object.freeze({ gateway, ok: true });
}

function revalidateCommandRecord(
  state: CommandGatewayState,
  record: CommandRecord,
  requireLiveParameter: boolean,
): CommandRecordRevalidationFailureReason | null {
  const current = readCurrentContextForCommandGateway(state.currentContext);
  if (current === null) return "current-context-stale";
  if (
    current.publication !== record.contextPublication ||
    current.context !== record.context
  ) {
    return "current-context-stale";
  }
  const deployment = readDeploymentPolicyForCommandGateway(
    state.deploymentPolicy,
  );
  if (deployment === null) return "deployment-policy-missing";
  if (deployment.generation !== record.deploymentGeneration) {
    return "deployment-policy-stale";
  }
  if (deployment.state === "locked") return "deployment-policy-locked";
  const capability = readCommandCapabilityForGateway(state.capabilityVerifier);
  if (capability === null) return "capability-missing";
  if (
    capability.generation !== record.capabilityGeneration ||
    capability.contextPublication !== record.contextPublication
  ) {
    return "capability-stale";
  }
  const decision = capability.decisions.get(record.definition.commandKey);
  if (decision === undefined) return "capability-missing";
  const capabilityReason = capabilityFailure(decision.state);
  if (capabilityReason !== null) return capabilityReason;
  const contextFailure = commandContextFailure(
    record.definition,
    record.classifiedIntent,
    record.context,
  );
  if (contextFailure !== null) return contextFailure;
  if (requireLiveParameter) {
    const port = state.parameterPort;
    if (port === null) return "stale-parameter-binding";
    const inspected = inspectCurrentCommandParameter(
      port,
      record.currentParameter,
      record.context,
      record.contextPublication,
    );
    if (!inspected.ok) return "stale-parameter-binding";
  }
  return null;
}

export function inspectAdapterPreparationForTesting(
  gateway: unknown,
  lease: unknown,
): Readonly<{
  readonly grantSealed: true;
  readonly parameterSnapshotPresent: true;
  readonly requestNotAdmitted: true;
}> | null {
  if (
    typeof gateway !== "object" ||
    gateway === null ||
    typeof lease !== "object" ||
    lease === null
  ) {
    return null;
  }
  const state = gatewayStates.get(gateway);
  if (state?.parameterPort == null) return null;
  const record = state.preparationLeaseRecords.get(lease);
  if (
    record?.phase !== "adapter-preparation-ready" ||
    record.sealedParameter === null ||
    record.grant === null ||
    inspectSealedCommandParameterForTesting(
      state.parameterPort,
      record.sealedParameter,
    ) === null
  ) {
    return null;
  }
  return Object.freeze({
    grantSealed: true,
    parameterSnapshotPresent: true,
    requestNotAdmitted: true,
  });
}

export function inspectTerminalPreparationRecordForTesting(
  gateway: unknown,
  handle: unknown,
): Readonly<{
  readonly activeCommandRecords: number;
  readonly retainedRecordKeys: readonly ["kind", "receipt"];
}> | null {
  if (
    typeof gateway !== "object" ||
    gateway === null ||
    typeof handle !== "object" ||
    handle === null
  ) {
    return null;
  }
  const state = gatewayStates.get(gateway);
  const record = state?.receiptRecords.get(handle);
  if (state === undefined || record?.kind !== "terminal") return null;
  const keys = Object.freeze(
    Object.keys(record).sort(),
  ) as unknown as readonly ["kind", "receipt"];
  return Object.freeze({
    activeCommandRecords: state.commands.size,
    retainedRecordKeys: keys,
  });
}

const gatewayStates = new WeakMap<object, CommandGatewayState>();
