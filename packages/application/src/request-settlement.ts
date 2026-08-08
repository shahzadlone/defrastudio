import {
  contextIdentityEquals,
  createContextIdentity,
  evidenceSourceIsTrusted,
  parseAttemptId,
  parseErrorCode,
  parseEvidenceReference,
  parseOperationId,
  parseRequestId,
  parseRequestOwnerId,
  parseTransactionFingerprint,
  type AttemptId,
  type CanonicalParamsHash,
  type ContextIdentity,
  type ContextSnapshot,
  type ErrorCode,
  type EvidenceReference,
  type OperationId,
  type NodeIdentityFingerprint,
  type RequestId,
  type RequestOwnerId,
  type TransactionFingerprint,
  type TransactionMode,
} from "@defrastudio/domain";

import {
  validatePreparedParameterIdentity,
  type PreparedParameterAuthority,
  type PreparedParameterIdentity,
} from "./parameter-identity.ts";
import {
  preparedParameterGatewayReservationMatches,
  type ParameterGatewayRegistration,
} from "./parameter-command-lifecycle.ts";
import {
  commandRequestGrantIssuerCanRevoke,
  isActiveCommandRequestGrantIssuer,
  isReservingCommandRequestGrantIssuer,
} from "./command-gateway.ts";
import {
  requestLossOutcome,
  requestNeedsOutcomeVerification,
  requestOwnerOccupancyFailure,
  requestRevocationOutcome,
} from "./request-settlement-policy.ts";

const objectFreezeIntrinsic = Object.freeze;
const reflectApplyIntrinsic = Reflect.apply;
const reflectGetOwnPropertyDescriptorIntrinsic =
  Reflect.getOwnPropertyDescriptor;
const reflectGetPrototypeOfIntrinsic = Reflect.getPrototypeOf;
const reflectPreventExtensionsIntrinsic = Reflect.preventExtensions;

declare const applicationValueBrand: unique symbol;

type ApplicationBrand<Value, Name extends string> = Value & {
  readonly [applicationValueBrand]: Name;
};

export type RequestOwnerGeneration = ApplicationBrand<
  number,
  "RequestOwnerGeneration"
>;

export const maximumRequestAttemptsPerCoordinator = 100_000;

export const requestClasses = Object.freeze([
  "read",
  "mutation",
  "authority-write",
  "transaction-control",
  "destructive",
] as const);

export type RequestClass = (typeof requestClasses)[number];
export type SideEffectRequestClass = Exclude<RequestClass, "read">;
export type ReplayPolicy = "never" | "safe-read-new-attempt";
export type ReadOwnerPolicy = "reject-occupied" | "replace-read";
export type TransactionEffect = "close-bound" | "none";

export type RequestCancellationContract =
  | Readonly<{ readonly kind: "detach-only" }>
  | Readonly<{ readonly kind: "client-abort" }>
  | Readonly<{ readonly kind: "server-cancel" }>;

interface RequestSpecBase {
  readonly attemptId: AttemptId;
  readonly cancellation: RequestCancellationContract;
  readonly context: ContextSnapshot;
  readonly operation: OperationId;
  readonly ownerId: RequestOwnerId;
  readonly parameters: PreparedParameterIdentity;
  readonly requestId: RequestId;
}

export interface ReadRequestSpec extends RequestSpecBase {
  readonly ownerPolicy: ReadOwnerPolicy;
  readonly replayPolicy: ReplayPolicy;
  readonly requestClass: "read";
}

interface SideEffectRequestSpecBase extends RequestSpecBase {
  readonly ownerPolicy: "reject-occupied";
  readonly replayPolicy: "never";
}

export interface NonTransactionSideEffectRequestSpec extends SideEffectRequestSpecBase {
  readonly requestClass: Exclude<SideEffectRequestClass, "transaction-control">;
  readonly transactionEffect: "none";
}

export interface TransactionControlRequestSpec extends SideEffectRequestSpecBase {
  readonly requestClass: "transaction-control";
  readonly transactionEffect: TransactionEffect;
}

export type SideEffectRequestSpec =
  NonTransactionSideEffectRequestSpec | TransactionControlRequestSpec;

export type RequestSpec = ReadRequestSpec | SideEffectRequestSpec;

const requestClassificationGrantBrand: unique symbol = Symbol(
  "DefraStudioRequestClassificationGrant",
);
const requestCoordinatorGatewayBindingPreparationBrand: unique symbol = Symbol(
  "DefraStudioRequestCoordinatorGatewayBindingPreparation",
);
const requestCoordinatorGatewayBindingBrand: unique symbol = Symbol(
  "DefraStudioRequestCoordinatorGatewayBinding",
);
const requestClassificationGrantActivationBrand: unique symbol = Symbol(
  "DefraStudioRequestClassificationGrantActivation",
);

/**
 * Opaque proof that one immutable request admission record was classified by a
 * package-internal authority for one exact coordinator.
 *
 * The runtime value has no public fields. It is intentionally not constructible
 * from the package root and is accepted at most once.
 */
export interface RequestClassificationGrant {
  readonly [requestClassificationGrantBrand]: true;
}

/** Package-internal two-phase command-gateway composition capability. */
export interface RequestCoordinatorGatewayBindingPreparation {
  readonly [requestCoordinatorGatewayBindingPreparationBrand]: true;
}

/** Package-internal permanent command-gateway/coordinator binding. */
export interface RequestCoordinatorGatewayBinding {
  readonly [requestCoordinatorGatewayBindingBrand]: true;
}

/** Package-internal prepared half of the joint parameter/grant seal commit. */
export interface RequestClassificationGrantActivation {
  readonly [requestClassificationGrantActivationBrand]: true;
}

export type TransportLossKind =
  "connection-lost" | "protocol-closed" | "adapter-unavailable";

export interface ServerCancellationReceipt {
  readonly attemptId: AttemptId;
  readonly evidence: EvidenceReference;
  readonly kind: "server-cancellation";
  readonly requestId: RequestId;
}

export type RequestTerminalObservation =
  | Readonly<{ readonly kind: "completed" }>
  | Readonly<{ readonly kind: "partial" }>
  | Readonly<{
      readonly errorCode: ErrorCode;
      readonly kind: "server-failure";
    }>
  | Readonly<{
      readonly kind: "transport-loss";
      readonly loss: TransportLossKind;
    }>
  | Readonly<{ readonly kind: "deadline" }>
  | Readonly<{
      readonly kind: "server-cancelled";
      readonly receipt: ServerCancellationReceipt;
    }>;

export type RequestRevocationReason =
  "context-mismatch" | "owner-replaced" | "owner-disposed" | "user-stop";

export type RequestOutcome =
  | Readonly<{ readonly kind: "pending" }>
  | Readonly<{
      readonly kind: "detached";
      readonly reason: RequestRevocationReason;
      readonly remoteOutcome: "unverified";
    }>
  | Readonly<{
      readonly kind: "cancelled-before-dispatch";
      readonly reason: RequestRevocationReason;
    }>
  | Readonly<{ readonly kind: "completed" }>
  | Readonly<{ readonly kind: "partial" }>
  | Readonly<{
      readonly errorCode: ErrorCode;
      readonly kind: "server-failure";
    }>
  | Readonly<{
      readonly cause:
        | "deadline"
        | "partial-response"
        | TransportLossKind
        | RequestRevocationReason;
      readonly kind: "outcome-unknown";
    }>
  | Readonly<{
      readonly cause: "deadline" | TransportLossKind;
      readonly kind: "read-failed";
    }>
  | Readonly<{
      readonly evidence: EvidenceReference;
      readonly kind: "server-cancelled-proven";
    }>;

export type RequestOwnership =
  | Readonly<{ readonly kind: "active" }>
  | Readonly<{
      readonly kind: "revoked";
      readonly reason: RequestRevocationReason;
    }>
  | Readonly<{ readonly kind: "released" }>;

export type RequestPhase = "prepared" | "dispatched" | "terminal";

export type RequestTransactionSnapshot =
  | Readonly<{ readonly kind: "none" }>
  | Readonly<{
      readonly fingerprint: TransactionFingerprint;
      readonly kind: "bound";
      readonly mode: TransactionMode;
      readonly serverBinding: "proved" | "unproved";
    }>;

export interface RequestLifecycleSnapshot {
  readonly attemptId: AttemptId;
  readonly cancellation: RequestCancellationContract["kind"];
  readonly contextIdentity: ContextIdentity;
  readonly generation: RequestOwnerGeneration;
  readonly operation: OperationId;
  readonly outcome: RequestOutcome;
  readonly ownerId: RequestOwnerId;
  readonly ownership: RequestOwnership;
  readonly paramsHash: CanonicalParamsHash;
  readonly phase: RequestPhase;
  readonly replayPolicy: ReplayPolicy;
  readonly requestClass: RequestClass;
  readonly requestId: RequestId;
  readonly transaction: RequestTransactionSnapshot;
  readonly transactionEffect: TransactionEffect;
}

const requestOwnerLeaseBrand: unique symbol = Symbol(
  "DefraStudioRequestOwnerLease",
);
const requestIngressLeaseBrand: unique symbol = Symbol(
  "DefraStudioRequestIngressLease",
);

const authenticRequestSettlementCoordinators = new WeakSet();
const directRequestSettlementCoordinators = new WeakSet();
const requestCoordinatorParameterAuthorities = new WeakMap<
  object,
  PreparedParameterAuthority
>();
const requestDiagnosticLeaseSources = new WeakMap<
  object,
  Readonly<{
    readonly context: ContextSnapshot;
    readonly coordinator: object;
  }>
>();

export interface RequestOwnerLease {
  readonly attemptId: AttemptId;
  readonly generation: RequestOwnerGeneration;
  readonly ownerId: RequestOwnerId;
  readonly requestId: RequestId;
  readonly [requestOwnerLeaseBrand]: true;
}

export interface RequestIngressLease {
  readonly attemptId: AttemptId;
  readonly generation: RequestOwnerGeneration;
  readonly ownerId: RequestOwnerId;
  readonly requestId: RequestId;
  readonly [requestIngressLeaseBrand]: true;
}

interface RequestEffectBase {
  readonly attemptId: AttemptId;
  readonly generation: RequestOwnerGeneration;
  readonly ownerId: RequestOwnerId;
  readonly requestId: RequestId;
}

export type RequestEffect =
  | Readonly<
      RequestEffectBase & {
        readonly kind: "discard-protected";
        readonly reason: RequestRevocationReason;
      }
    >
  | Readonly<
      RequestEffectBase & {
        readonly kind: "detach-local";
        readonly reason: RequestRevocationReason;
      }
    >
  | Readonly<
      RequestEffectBase & {
        readonly kind: "abort-client";
        readonly reason: RequestRevocationReason;
      }
    >
  | Readonly<
      RequestEffectBase & {
        readonly kind: "request-server-cancel";
        readonly reason: RequestRevocationReason;
      }
    >
  | Readonly<
      RequestEffectBase & {
        readonly cause:
          | "deadline"
          | "partial-response"
          | TransportLossKind
          | RequestRevocationReason;
        readonly kind: "verify-uncertain-outcome";
        readonly transaction: RequestTransactionSnapshot;
      }
    >;

export type RequestPublication = "none" | "completed" | "partial";

export type RequestTransitionReason =
  | "accepted"
  | "context-current"
  | "duplicate-dispatch"
  | "invalid-ingress-lease"
  | "invalid-observation"
  | "invalid-owner-lease"
  | "not-dispatched"
  | "owner-already-revoked"
  | "receipt-mismatch"
  | "server-cancel-not-requested"
  | "terminal-already-accepted";

export interface RequestTransition {
  readonly effects: readonly RequestEffect[];
  readonly publication: RequestPublication;
  readonly reason: RequestTransitionReason;
  readonly snapshot: RequestLifecycleSnapshot | null;
  readonly status: "accepted" | "ignored" | "rejected";
}

export type RequestAdmissionFailureReason =
  | "attempt-already-used"
  | "coordinator-capacity-exhausted"
  | "generation-exhausted"
  | "invalid-classification-grant"
  | "invalid-parameters"
  | "invalid-policy"
  | "owner-occupied"
  | "read-only-transaction-side-effect"
  | "transaction-closed"
  | "transaction-occupied"
  | "transaction-scope-unproved"
  | "transaction-uncertain"
  | "transactional-read-replacement-unsupported";

export type RequestAdmissionResult =
  | Readonly<{
      readonly effects: readonly RequestEffect[];
      readonly ingressLease: RequestIngressLease;
      readonly ok: true;
      readonly ownerLease: RequestOwnerLease;
      readonly snapshot: RequestLifecycleSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly [];
      readonly ok: false;
      readonly reason: RequestAdmissionFailureReason;
    }>;

export type TransactionResolutionReceipt =
  | Readonly<{
      readonly attemptId: AttemptId;
      readonly evidence: EvidenceReference;
      readonly fingerprint: TransactionFingerprint;
      readonly kind: "transaction-active-proven";
      readonly requestId: RequestId;
    }>
  | Readonly<{
      readonly attemptId: AttemptId;
      readonly disposition: "committed" | "discarded" | "not-found";
      readonly evidence: EvidenceReference;
      readonly fingerprint: TransactionFingerprint;
      readonly kind: "transaction-closed-proven";
      readonly requestId: RequestId;
    }>;

export type TransactionResolutionResult =
  | Readonly<{
      readonly evidence: EvidenceReference;
      readonly fingerprint: TransactionFingerprint;
      readonly ok: true;
      readonly state: "available" | "closed";
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | "invalid-owner-lease"
        | "invalid-receipt"
        | "receipt-mismatch"
        | "transaction-not-uncertain"
        | "transaction-state-missing";
    }>;

export interface RequestSettlementCoordinatorOptions {
  readonly initialOwnerGeneration?: number;
  readonly maximumAttempts?: number;
  readonly parameterAuthority: PreparedParameterAuthority;
}

interface MutableRequestRecord {
  readonly attemptId: AttemptId;
  readonly cancellation: RequestCancellationContract;
  readonly contextIdentity: ContextIdentity;
  readonly generation: RequestOwnerGeneration;
  readonly ingressLease: RequestIngressLease;
  readonly operation: OperationId;
  readonly ownerId: RequestOwnerId;
  readonly ownerLease: RequestOwnerLease;
  readonly paramsHash: CanonicalParamsHash;
  readonly replayPolicy: ReplayPolicy;
  readonly requestClass: RequestClass;
  readonly requestId: RequestId;
  readonly transaction: RequestTransactionSnapshot;
  readonly transactionEffect: TransactionEffect;
  readonly transactionScope: TransactionScopeIdentity | undefined;
  cleanupRequested: boolean;
  ownership: RequestOwnership;
  outcome: RequestOutcome;
  phase: RequestPhase;
  serverCancelRequested: boolean;
  terminalAccepted: boolean;
  uncertaintyEffectEmitted: boolean;
}

type TransactionRegistryState =
  | Readonly<{
      readonly kind: "active";
      readonly record: MutableRequestRecord;
    }>
  | Readonly<{
      readonly attemptId: AttemptId;
      readonly kind: "uncertain";
      readonly requestId: RequestId;
    }>
  | Readonly<{ readonly kind: "closed" }>;

interface TransactionRegistryEntry {
  readonly scope: TransactionScopeIdentity;
  state: TransactionRegistryState;
}

interface TransactionScopeIdentity {
  readonly fingerprint: TransactionFingerprint;
  readonly nodeIdentityFingerprint: NodeIdentityFingerprint;
}

function deepFreeze<Value>(value: Value): Value {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) {
    return value;
  }
  for (const nested of Object.values(value)) deepFreeze(nested);
  return Object.freeze(value);
}

type OwnDataPropertyResult =
  | Readonly<{ readonly ok: true; readonly value: unknown }>
  | Readonly<{ readonly ok: false }>;

function readOwnDataProperty(
  source: unknown,
  key: PropertyKey,
): OwnDataPropertyResult {
  if (typeof source !== "object" || source === null) {
    return Object.freeze({ ok: false });
  }
  try {
    const descriptor = reflectGetOwnPropertyDescriptorIntrinsic(source, key);
    return descriptor !== undefined && "value" in descriptor
      ? Object.freeze({ ok: true, value: descriptor.value as unknown })
      : Object.freeze({ ok: false });
  } catch {
    return Object.freeze({ ok: false });
  }
}

function captureCancellation(
  source: unknown,
): RequestCancellationContract | null {
  const kind = readOwnDataProperty(source, "kind");
  if (
    !kind.ok ||
    (kind.value !== "detach-only" &&
      kind.value !== "client-abort" &&
      kind.value !== "server-cancel")
  ) {
    return null;
  }
  return Object.freeze({ kind: kind.value });
}

type RequestSpecCaptureResult =
  | Readonly<{
      readonly contextIdentity: ContextIdentity;
      readonly ok: true;
      readonly spec: RequestSpec;
      readonly transaction: RequestTransactionSnapshot;
      readonly transactionScope: TransactionScopeIdentity | undefined;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-parameters" | "invalid-policy";
    }>;

function captureRequestSpec(source: unknown): RequestSpecCaptureResult {
  const requestClassProperty = readOwnDataProperty(source, "requestClass");
  const attemptIdProperty = readOwnDataProperty(source, "attemptId");
  const cancellationProperty = readOwnDataProperty(source, "cancellation");
  const contextProperty = readOwnDataProperty(source, "context");
  const operationProperty = readOwnDataProperty(source, "operation");
  const ownerIdProperty = readOwnDataProperty(source, "ownerId");
  const ownerPolicyProperty = readOwnDataProperty(source, "ownerPolicy");
  const replayPolicyProperty = readOwnDataProperty(source, "replayPolicy");
  const requestIdProperty = readOwnDataProperty(source, "requestId");
  const parametersProperty = readOwnDataProperty(source, "parameters");

  if (
    !requestClassProperty.ok ||
    !attemptIdProperty.ok ||
    !cancellationProperty.ok ||
    !operationProperty.ok ||
    !ownerIdProperty.ok ||
    !ownerPolicyProperty.ok ||
    !replayPolicyProperty.ok ||
    !requestIdProperty.ok
  ) {
    return Object.freeze({ ok: false, reason: "invalid-policy" });
  }
  if (!contextProperty.ok || !parametersProperty.ok) {
    return Object.freeze({ ok: false, reason: "invalid-parameters" });
  }

  const attemptId = parseAttemptId(attemptIdProperty.value);
  const operation = parseOperationId(operationProperty.value);
  const ownerId = parseRequestOwnerId(ownerIdProperty.value);
  const requestId = parseRequestId(requestIdProperty.value);
  const cancellation = captureCancellation(cancellationProperty.value);
  if (
    !attemptId.ok ||
    !operation.ok ||
    !ownerId.ok ||
    !requestId.ok ||
    cancellation === null
  ) {
    return Object.freeze({ ok: false, reason: "invalid-policy" });
  }

  const context = contextProperty.value as ContextSnapshot;
  let contextIdentity: ContextIdentity;
  let transaction: RequestTransactionSnapshot;
  let transactionScope: TransactionScopeIdentity | undefined;
  try {
    contextIdentity = createContextIdentity(context);
    transaction = transactionSnapshot(context);
    transactionScope = transactionScopeIdentity(context);
  } catch {
    return Object.freeze({ ok: false, reason: "invalid-parameters" });
  }

  const requestClass = requestClassProperty.value;
  const parameters = parametersProperty.value as PreparedParameterIdentity;
  if (requestClass === "read") {
    if (
      (ownerPolicyProperty.value !== "reject-occupied" &&
        ownerPolicyProperty.value !== "replace-read") ||
      (replayPolicyProperty.value !== "never" &&
        replayPolicyProperty.value !== "safe-read-new-attempt")
    ) {
      return Object.freeze({ ok: false, reason: "invalid-policy" });
    }
    return Object.freeze({
      contextIdentity,
      ok: true,
      spec: Object.freeze({
        attemptId: attemptId.value,
        cancellation,
        context,
        operation: operation.value,
        ownerId: ownerId.value,
        ownerPolicy: ownerPolicyProperty.value,
        parameters,
        replayPolicy: replayPolicyProperty.value,
        requestClass,
        requestId: requestId.value,
      }),
      transaction,
      transactionScope,
    });
  }

  if (
    requestClass !== "mutation" &&
    requestClass !== "authority-write" &&
    requestClass !== "transaction-control" &&
    requestClass !== "destructive"
  ) {
    return Object.freeze({ ok: false, reason: "invalid-policy" });
  }
  const transactionEffectProperty = readOwnDataProperty(
    source,
    "transactionEffect",
  );
  const expectedTransactionEffect =
    requestClass === "transaction-control" && transaction.kind === "bound"
      ? "close-bound"
      : "none";
  if (
    !transactionEffectProperty.ok ||
    transactionEffectProperty.value !== expectedTransactionEffect ||
    ownerPolicyProperty.value !== "reject-occupied" ||
    replayPolicyProperty.value !== "never"
  ) {
    return Object.freeze({ ok: false, reason: "invalid-policy" });
  }
  const spec: SideEffectRequestSpec =
    requestClass === "transaction-control"
      ? Object.freeze({
          attemptId: attemptId.value,
          cancellation,
          context,
          operation: operation.value,
          ownerId: ownerId.value,
          ownerPolicy: "reject-occupied",
          parameters,
          replayPolicy: "never",
          requestClass,
          requestId: requestId.value,
          transactionEffect: expectedTransactionEffect,
        })
      : Object.freeze({
          attemptId: attemptId.value,
          cancellation,
          context,
          operation: operation.value,
          ownerId: ownerId.value,
          ownerPolicy: "reject-occupied",
          parameters,
          replayPolicy: "never",
          requestClass,
          requestId: requestId.value,
          transactionEffect: "none",
        });
  return Object.freeze({
    contextIdentity,
    ok: true,
    spec,
    transaction,
    transactionScope,
  });
}

function transactionSnapshot(
  context: ContextSnapshot,
): RequestTransactionSnapshot {
  return context.transaction.kind === "none"
    ? Object.freeze({ kind: "none" })
    : Object.freeze({
        fingerprint: context.transaction.fingerprint,
        kind: "bound",
        mode: context.transaction.mode,
        serverBinding: context.transaction.serverBinding,
      });
}

function effectBase(record: MutableRequestRecord): RequestEffectBase {
  return {
    attemptId: record.attemptId,
    generation: record.generation,
    ownerId: record.ownerId,
    requestId: record.requestId,
  };
}

function freezeEffects(effects: RequestEffect[]): readonly RequestEffect[] {
  for (const effect of effects) deepFreeze(effect);
  return Object.freeze(effects);
}

function failedAdmission(
  reason: RequestAdmissionFailureReason,
): RequestAdmissionResult {
  return Object.freeze({
    effects: Object.freeze([] as const),
    ok: false,
    reason,
  });
}

function generationFromNumber(value: number): RequestOwnerGeneration {
  return value as RequestOwnerGeneration;
}

function transactionFingerprint(
  transaction: RequestTransactionSnapshot,
): TransactionFingerprint | undefined {
  return transaction.kind === "bound" ? transaction.fingerprint : undefined;
}

function transactionScopeIdentity(
  context: ContextSnapshot,
): TransactionScopeIdentity | undefined {
  if (context.transaction.kind === "none") return undefined;
  if (
    context.transaction.serverBinding !== "proved" ||
    context.endpoint.state !== "known" ||
    context.nodeIdentity.state !== "known" ||
    !evidenceSourceIsTrusted(context.nodeIdentity.source, "observed-proof")
  ) {
    return undefined;
  }
  return Object.freeze({
    fingerprint: context.transaction.fingerprint,
    nodeIdentityFingerprint: context.nodeIdentity.value,
  });
}

function transactionScopeEquals(
  left: TransactionScopeIdentity,
  right: TransactionScopeIdentity,
): boolean {
  return (
    left.fingerprint === right.fingerprint &&
    left.nodeIdentityFingerprint === right.nodeIdentityFingerprint
  );
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function terminalObservationIsValid(
  observation: unknown,
): observation is RequestTerminalObservation {
  if (!isRecord(observation)) return false;
  switch (observation["kind"]) {
    case "completed":
    case "deadline":
    case "partial":
      return true;
    case "server-failure":
      return parseErrorCode(observation["errorCode"]).ok;
    case "transport-loss":
      return (
        observation["loss"] === "connection-lost" ||
        observation["loss"] === "protocol-closed" ||
        observation["loss"] === "adapter-unavailable"
      );
    case "server-cancelled": {
      const receipt = observation["receipt"];
      return (
        isRecord(receipt) &&
        receipt["kind"] === "server-cancellation" &&
        parseAttemptId(receipt["attemptId"]).ok &&
        parseEvidenceReference(receipt["evidence"]).ok &&
        parseRequestId(receipt["requestId"]).ok
      );
    }
    default:
      return false;
  }
}

function transactionResolutionReceiptIsValid(
  receipt: unknown,
): receipt is TransactionResolutionReceipt {
  if (
    !isRecord(receipt) ||
    !parseAttemptId(receipt["attemptId"]).ok ||
    !parseEvidenceReference(receipt["evidence"]).ok ||
    !parseTransactionFingerprint(receipt["fingerprint"]).ok ||
    !parseRequestId(receipt["requestId"]).ok
  ) {
    return false;
  }
  if (receipt["kind"] === "transaction-active-proven") return true;
  return (
    receipt["kind"] === "transaction-closed-proven" &&
    (receipt["disposition"] === "committed" ||
      receipt["disposition"] === "discarded" ||
      receipt["disposition"] === "not-found")
  );
}

export class RequestSettlementCoordinator {
  readonly #attempts = new Set<AttemptId>();
  readonly #generationSeed: number;
  readonly #maximumAttempts: number;
  readonly #generations = new Map<RequestOwnerId, RequestOwnerGeneration>();
  readonly #ingressRecords = new WeakMap<
    RequestIngressLease,
    MutableRequestRecord
  >();
  readonly #ownerRecords = new WeakMap<
    RequestOwnerLease,
    MutableRequestRecord
  >();
  readonly #owners = new Map<RequestOwnerId, MutableRequestRecord>();
  readonly #transactions = new Map<
    TransactionFingerprint,
    Map<NodeIdentityFingerprint, TransactionRegistryEntry>
  >();

  constructor(options: RequestSettlementCoordinatorOptions) {
    const seed = options.initialOwnerGeneration ?? 0;
    const maximumAttempts =
      options.maximumAttempts ?? maximumRequestAttemptsPerCoordinator;
    if (!Number.isSafeInteger(seed) || seed < 0) {
      throw new TypeError(
        "The initial request-owner generation must be a non-negative safe integer.",
      );
    }
    if (
      !Number.isSafeInteger(maximumAttempts) ||
      maximumAttempts <= 0 ||
      maximumAttempts > maximumRequestAttemptsPerCoordinator
    ) {
      throw new TypeError(
        `The request coordinator attempt limit must be a positive safe integer no greater than ${String(maximumRequestAttemptsPerCoordinator)}.`,
      );
    }
    this.#generationSeed = seed;
    this.#maximumAttempts = maximumAttempts;
    authenticRequestSettlementCoordinators.add(this);
    requestCoordinatorParameterAuthorities.set(
      this,
      options.parameterAuthority,
    );
    if (new.target === RequestSettlementCoordinator) {
      directRequestSettlementCoordinators.add(this);
    }
  }

  begin(grant: RequestClassificationGrant): RequestAdmissionResult {
    const admission = consumeRequestClassificationGrant(this, grant);
    if (admission === null) {
      return failedAdmission("invalid-classification-grant");
    }
    const captured = admission.spec;
    if (this.#attempts.has(captured.attemptId)) {
      return failedAdmission("attempt-already-used");
    }
    if (this.#attempts.size >= this.#maximumAttempts) {
      return failedAdmission("coordinator-capacity-exhausted");
    }

    const currentGeneration =
      this.#generations.get(captured.ownerId) ??
      generationFromNumber(this.#generationSeed);
    if (currentGeneration >= Number.MAX_SAFE_INTEGER) {
      return failedAdmission("generation-exhausted");
    }
    const generation = generationFromNumber(currentGeneration + 1);
    const { contextIdentity, transaction, transactionScope } = admission;

    if (transaction.kind === "bound" && transactionScope === undefined) {
      return failedAdmission("transaction-scope-unproved");
    }

    if (
      transaction.kind === "bound" &&
      transaction.mode === "read-only" &&
      captured.requestClass !== "read" &&
      captured.requestClass !== "transaction-control"
    ) {
      return failedAdmission("read-only-transaction-side-effect");
    }

    const transactionFailure =
      this.#transactionAdmissionFailure(transactionScope);
    if (transactionFailure !== undefined) {
      return failedAdmission(transactionFailure);
    }

    const occupied = this.#owners.get(captured.ownerId);
    if (occupied !== undefined) {
      const occupancyFailure = requestOwnerOccupancyFailure(
        captured.requestClass,
        captured.ownerPolicy,
        transaction.kind,
        occupied.requestClass,
        occupied.transaction.kind,
      );
      if (occupancyFailure !== null) return failedAdmission(occupancyFailure);
    }

    const replacementEffects =
      occupied === undefined
        ? Object.freeze([] as const)
        : this.#revoke(occupied, "owner-replaced");

    const ownerLease = Object.freeze({
      attemptId: captured.attemptId,
      generation,
      ownerId: captured.ownerId,
      requestId: captured.requestId,
      [requestOwnerLeaseBrand]: true as const,
    });
    const ingressLease = Object.freeze({
      attemptId: captured.attemptId,
      generation,
      ownerId: captured.ownerId,
      requestId: captured.requestId,
      [requestIngressLeaseBrand]: true as const,
    });
    const record: MutableRequestRecord = {
      attemptId: captured.attemptId,
      cancellation: captured.cancellation,
      cleanupRequested: false,
      contextIdentity,
      generation,
      ingressLease,
      operation: captured.operation,
      outcome: Object.freeze({ kind: "pending" }),
      ownerId: captured.ownerId,
      ownerLease,
      ownership: Object.freeze({ kind: "active" }),
      paramsHash: admission.paramsHash,
      phase: "prepared",
      replayPolicy: captured.replayPolicy,
      requestClass: captured.requestClass,
      requestId: captured.requestId,
      serverCancelRequested: false,
      terminalAccepted: false,
      transaction,
      transactionEffect:
        captured.requestClass === "read" ? "none" : captured.transactionEffect,
      transactionScope,
      uncertaintyEffectEmitted: false,
    };

    this.#attempts.add(captured.attemptId);
    this.#generations.set(captured.ownerId, generation);
    this.#ingressRecords.set(ingressLease, record);
    this.#ownerRecords.set(ownerLease, record);
    this.#owners.set(captured.ownerId, record);
    requestDiagnosticLeaseSources.set(
      ownerLease,
      Object.freeze({ context: captured.context, coordinator: this }),
    );
    const fingerprint = transactionFingerprint(transaction);
    if (fingerprint !== undefined && transactionScope !== undefined) {
      this.#setTransactionState(transactionScope, {
        kind: "active",
        record,
      });
    }

    return deepFreeze({
      effects: replacementEffects,
      ingressLease,
      ok: true as const,
      ownerLease,
      snapshot: this.#snapshot(record),
    });
  }

  dispatch(
    ingressLease: RequestIngressLease,
    currentContext: ContextSnapshot,
  ): RequestTransition {
    const record = this.#ingressRecords.get(ingressLease);
    if (record === undefined) {
      return this.#transition("rejected", "invalid-ingress-lease", null);
    }
    if (record.phase === "terminal") {
      return this.#transition("ignored", "terminal-already-accepted", record);
    }
    const reconciliationEffects = this.#reconcileAtEntry(
      record,
      currentContext,
    );
    if (reconciliationEffects.length > 0) {
      return this.#transition(
        "accepted",
        "accepted",
        record,
        reconciliationEffects,
      );
    }
    if (record.phase === "dispatched") {
      return this.#transition("ignored", "duplicate-dispatch", record);
    }
    if (record.ownership.kind !== "active") {
      return this.#transition("ignored", "owner-already-revoked", record);
    }
    record.phase = "dispatched";
    return this.#transition("accepted", "accepted", record);
  }

  settle(
    ingressLease: RequestIngressLease,
    currentContext: ContextSnapshot,
    observation: RequestTerminalObservation,
  ): RequestTransition {
    const record = this.#ingressRecords.get(ingressLease);
    if (record === undefined) {
      return this.#transition("rejected", "invalid-ingress-lease", null);
    }
    if (record.terminalAccepted || record.phase === "terminal") {
      return this.#transition("ignored", "terminal-already-accepted", record);
    }
    const phaseAtEntry = record.phase;
    const reconciliationEffects = this.#reconcileAtEntry(
      record,
      currentContext,
    );
    if (reconciliationEffects.length > 0 && phaseAtEntry === "prepared") {
      return this.#transition(
        "accepted",
        "accepted",
        record,
        reconciliationEffects,
      );
    }
    if (record.phase !== "dispatched") {
      return this.#transition(
        "rejected",
        "not-dispatched",
        record,
        reconciliationEffects,
      );
    }
    if (!terminalObservationIsValid(observation)) {
      return this.#transition(
        "rejected",
        "invalid-observation",
        record,
        reconciliationEffects,
      );
    }
    const receiptFailure = this.#receiptFailure(record, observation);
    if (receiptFailure !== undefined) {
      return this.#transition(
        "rejected",
        receiptFailure,
        record,
        reconciliationEffects,
      );
    }

    const effects: RequestEffect[] = [...reconciliationEffects];

    const mayPublish = record.ownership.kind === "active";
    const ambiguousClosePartial =
      mayPublish &&
      observation.kind === "partial" &&
      record.transactionEffect === "close-bound";
    if (ambiguousClosePartial) {
      record.outcome = Object.freeze({
        cause: "partial-response",
        kind: "outcome-unknown",
      });
    } else if (mayPublish || observation.kind === "server-cancelled") {
      record.outcome = this.#outcomeFor(record, observation);
    }
    record.phase = "terminal";
    record.terminalAccepted = true;
    if (record.ownership.kind === "active") {
      record.ownership = Object.freeze({ kind: "released" });
    }
    this.#releaseOwner(record);

    if (ambiguousClosePartial) {
      this.#markTransactionUncertain(record);
      this.#appendVerificationEffect(record, "partial-response", effects);
    } else if (
      observation.kind === "transport-loss" ||
      observation.kind === "deadline"
    ) {
      const cause =
        observation.kind === "deadline" ? "deadline" : observation.loss;
      this.#markTransactionUncertain(record);
      this.#appendVerificationEffect(record, cause, effects);
    } else if (observation.kind === "server-cancelled") {
      this.#releaseTransactionAfterProvedCancellation(record);
    } else if (
      observation.kind === "completed" &&
      record.transactionEffect === "close-bound"
    ) {
      this.#closeTransactionIfActive(record);
    } else {
      this.#releaseTransactionIfActive(record);
    }

    const publication =
      mayPublish && !ambiguousClosePartial
        ? observation.kind === "completed"
          ? "completed"
          : observation.kind === "partial"
            ? "partial"
            : "none"
        : "none";
    return this.#transition(
      "accepted",
      "accepted",
      record,
      freezeEffects(effects),
      publication,
    );
  }

  stop(ownerLease: RequestOwnerLease): RequestTransition {
    return this.#revokeByLease(ownerLease, "user-stop");
  }

  dispose(ownerLease: RequestOwnerLease): RequestTransition {
    return this.#revokeByLease(ownerLease, "owner-disposed");
  }

  revalidate(
    ownerLease: RequestOwnerLease,
    currentContext: ContextSnapshot,
  ): RequestTransition {
    const record = this.#ownerRecords.get(ownerLease);
    if (record === undefined) {
      return this.#transition("rejected", "invalid-owner-lease", null);
    }
    if (record.ownership.kind !== "active") {
      return this.#transition("ignored", "owner-already-revoked", record);
    }
    if (this.#contextMatches(record, currentContext)) {
      return this.#transition("ignored", "context-current", record);
    }
    const effects = this.#revoke(record, "context-mismatch");
    return this.#transition("accepted", "accepted", record, effects);
  }

  snapshot(
    lease: RequestOwnerLease | RequestIngressLease,
  ): RequestLifecycleSnapshot | null {
    const record =
      this.#ownerRecords.get(lease as RequestOwnerLease) ??
      this.#ingressRecords.get(lease as RequestIngressLease);
    return record === undefined ? null : this.#snapshot(record);
  }

  resolveTransaction(
    ownerLease: RequestOwnerLease,
    receipt: TransactionResolutionReceipt,
  ): TransactionResolutionResult {
    if (!transactionResolutionReceiptIsValid(receipt)) {
      return Object.freeze({ ok: false, reason: "invalid-receipt" });
    }
    const record = this.#ownerRecords.get(ownerLease);
    if (record === undefined) {
      return Object.freeze({ ok: false, reason: "invalid-owner-lease" });
    }
    const scope = record.transactionScope;
    if (scope?.fingerprint !== receipt.fingerprint) {
      return Object.freeze({ ok: false, reason: "receipt-mismatch" });
    }
    const entry = this.#transactionEntry(scope);
    if (entry === undefined) {
      return Object.freeze({
        ok: false,
        reason: "transaction-state-missing",
      });
    }
    if (entry.state.kind !== "uncertain") {
      return Object.freeze({
        ok: false,
        reason: "transaction-not-uncertain",
      });
    }
    if (
      entry.state.attemptId !== receipt.attemptId ||
      entry.state.requestId !== receipt.requestId
    ) {
      return Object.freeze({ ok: false, reason: "receipt-mismatch" });
    }

    if (receipt.kind === "transaction-active-proven") {
      this.#deleteTransactionEntry(entry);
      return Object.freeze({
        evidence: receipt.evidence,
        fingerprint: receipt.fingerprint,
        ok: true,
        state: "available",
      });
    }
    entry.state = Object.freeze({ kind: "closed" });
    return Object.freeze({
      evidence: receipt.evidence,
      fingerprint: receipt.fingerprint,
      ok: true,
      state: "closed",
    });
  }

  #appendVerificationEffect(
    record: MutableRequestRecord,
    cause:
      | "deadline"
      | "partial-response"
      | TransportLossKind
      | RequestRevocationReason,
    effects: RequestEffect[],
  ): void {
    if (
      record.uncertaintyEffectEmitted ||
      !requestNeedsOutcomeVerification(
        record.requestClass,
        record.transaction.kind,
      )
    ) {
      return;
    }
    record.uncertaintyEffectEmitted = true;
    effects.push({
      ...effectBase(record),
      cause,
      kind: "verify-uncertain-outcome",
      transaction: record.transaction,
    });
  }

  #contextMatches(
    record: MutableRequestRecord,
    currentContext: ContextSnapshot,
  ): boolean {
    return contextIdentityEquals(
      record.contextIdentity,
      createContextIdentity(currentContext),
    );
  }

  #markTransactionUncertain(record: MutableRequestRecord): void {
    const scope = record.transactionScope;
    if (scope === undefined) return;
    const entry = this.#transactionEntry(scope);
    if (entry?.state.kind === "active" && entry.state.record === record) {
      entry.state = Object.freeze({
        attemptId: record.attemptId,
        kind: "uncertain",
        requestId: record.requestId,
      });
    }
  }

  #outcomeFor(
    record: MutableRequestRecord,
    observation: RequestTerminalObservation,
  ): RequestOutcome {
    switch (observation.kind) {
      case "completed":
        return Object.freeze({ kind: "completed" });
      case "partial":
        return Object.freeze({ kind: "partial" });
      case "server-failure":
        return Object.freeze({
          errorCode: observation.errorCode,
          kind: "server-failure",
        });
      case "server-cancelled":
        return Object.freeze({
          evidence: observation.receipt.evidence,
          kind: "server-cancelled-proven",
        });
      case "deadline":
        return requestLossOutcome(
          record.requestClass,
          record.transaction.kind,
        ) === "outcome-unknown"
          ? Object.freeze({ cause: "deadline", kind: "outcome-unknown" })
          : Object.freeze({ cause: "deadline", kind: "read-failed" });
      case "transport-loss":
        return requestLossOutcome(
          record.requestClass,
          record.transaction.kind,
        ) === "outcome-unknown"
          ? Object.freeze({
              cause: observation.loss,
              kind: "outcome-unknown",
            })
          : Object.freeze({
              cause: observation.loss,
              kind: "read-failed",
            });
    }
  }

  #receiptFailure(
    record: MutableRequestRecord,
    observation: RequestTerminalObservation,
  ): "receipt-mismatch" | "server-cancel-not-requested" | undefined {
    if (observation.kind !== "server-cancelled") return undefined;
    if (
      observation.receipt.attemptId !== record.attemptId ||
      observation.receipt.requestId !== record.requestId
    ) {
      return "receipt-mismatch";
    }
    return record.serverCancelRequested
      ? undefined
      : "server-cancel-not-requested";
  }

  #releaseOwner(record: MutableRequestRecord): void {
    if (this.#owners.get(record.ownerId) === record) {
      this.#owners.delete(record.ownerId);
    }
  }

  #releaseTransactionIfActive(record: MutableRequestRecord): void {
    const scope = record.transactionScope;
    if (scope === undefined) return;
    const entry = this.#transactionEntry(scope);
    if (entry?.state.kind === "active" && entry.state.record === record) {
      this.#deleteTransactionEntry(entry);
    }
  }

  #releaseTransactionAfterProvedCancellation(
    record: MutableRequestRecord,
  ): void {
    const scope = record.transactionScope;
    if (scope === undefined) return;
    const entry = this.#transactionEntry(scope);
    if (
      (entry?.state.kind === "active" && entry.state.record === record) ||
      (entry?.state.kind === "uncertain" &&
        entry.state.attemptId === record.attemptId &&
        entry.state.requestId === record.requestId)
    ) {
      this.#deleteTransactionEntry(entry);
    }
  }

  #closeTransactionIfActive(record: MutableRequestRecord): void {
    const scope = record.transactionScope;
    if (scope === undefined) return;
    const entry = this.#transactionEntry(scope);
    if (entry?.state.kind === "active" && entry.state.record === record) {
      entry.state = Object.freeze({ kind: "closed" });
    }
  }

  #reconcileAtEntry(
    record: MutableRequestRecord,
    currentContext: ContextSnapshot,
  ): readonly RequestEffect[] {
    if (
      record.phase === "terminal" ||
      record.ownership.kind !== "active" ||
      this.#contextMatches(record, currentContext)
    ) {
      return Object.freeze([]);
    }
    return this.#revoke(record, "context-mismatch");
  }

  #revoke(
    record: MutableRequestRecord,
    reason: RequestRevocationReason,
  ): readonly RequestEffect[] {
    if (record.ownership.kind !== "active") return Object.freeze([]);

    record.ownership = Object.freeze({ kind: "revoked", reason });
    this.#releaseOwner(record);
    const effects: RequestEffect[] = [
      { ...effectBase(record), kind: "discard-protected", reason },
      { ...effectBase(record), kind: "detach-local", reason },
    ];

    if (record.phase === "prepared") {
      record.outcome = Object.freeze({
        kind: "cancelled-before-dispatch",
        reason,
      });
      record.phase = "terminal";
      record.terminalAccepted = true;
      this.#releaseTransactionIfActive(record);
      return freezeEffects(effects);
    }

    if (!record.cleanupRequested) {
      record.cleanupRequested = true;
      if (record.cancellation.kind === "client-abort") {
        effects.push({
          ...effectBase(record),
          kind: "abort-client",
          reason,
        });
      } else if (record.cancellation.kind === "server-cancel") {
        record.serverCancelRequested = true;
        effects.push({
          ...effectBase(record),
          kind: "request-server-cancel",
          reason,
        });
      }
    }

    const revocationOutcome = requestRevocationOutcome(
      record.requestClass,
      record.transaction.kind,
      record.phase,
    );
    record.outcome =
      revocationOutcome === "outcome-unknown"
        ? Object.freeze({ cause: reason, kind: "outcome-unknown" })
        : Object.freeze({
            kind: "detached",
            reason,
            remoteOutcome: "unverified",
          });
    this.#markTransactionUncertain(record);
    this.#appendVerificationEffect(record, reason, effects);
    return freezeEffects(effects);
  }

  #revokeByLease(
    ownerLease: RequestOwnerLease,
    reason: RequestRevocationReason,
  ): RequestTransition {
    const record = this.#ownerRecords.get(ownerLease);
    if (record === undefined) {
      return this.#transition("rejected", "invalid-owner-lease", null);
    }
    if (record.phase === "terminal") {
      return this.#transition("ignored", "terminal-already-accepted", record);
    }
    if (record.ownership.kind !== "active") {
      return this.#transition("ignored", "owner-already-revoked", record);
    }
    const effects = this.#revoke(record, reason);
    return this.#transition("accepted", "accepted", record, effects);
  }

  #snapshot(record: MutableRequestRecord): RequestLifecycleSnapshot {
    return deepFreeze({
      attemptId: record.attemptId,
      cancellation: record.cancellation.kind,
      contextIdentity: record.contextIdentity,
      generation: record.generation,
      operation: record.operation,
      outcome: { ...record.outcome },
      ownerId: record.ownerId,
      ownership: { ...record.ownership },
      paramsHash: record.paramsHash,
      phase: record.phase,
      replayPolicy: record.replayPolicy,
      requestClass: record.requestClass,
      requestId: record.requestId,
      transaction: { ...record.transaction },
      transactionEffect: record.transactionEffect,
    });
  }

  #transactionAdmissionFailure(
    scope: TransactionScopeIdentity | undefined,
  ):
    | "transaction-closed"
    | "transaction-occupied"
    | "transaction-uncertain"
    | undefined {
    if (scope === undefined) return undefined;
    const entry = this.#transactionEntry(scope);
    switch (entry?.state.kind) {
      case undefined:
        return undefined;
      case "active":
        return "transaction-occupied";
      case "uncertain":
        return "transaction-uncertain";
      case "closed":
        return "transaction-closed";
    }
  }

  #transactionEntry(
    scope: TransactionScopeIdentity,
  ): TransactionRegistryEntry | undefined {
    const entry = this.#transactions
      .get(scope.fingerprint)
      ?.get(scope.nodeIdentityFingerprint);
    return entry !== undefined && transactionScopeEquals(entry.scope, scope)
      ? entry
      : undefined;
  }

  #setTransactionState(
    scope: TransactionScopeIdentity,
    state: TransactionRegistryState,
  ): void {
    const entries = this.#transactions.get(scope.fingerprint);
    const key = scope.nodeIdentityFingerprint;
    const entry = entries?.get(key);
    if (entry !== undefined) {
      entry.state = state;
      return;
    }
    const nextEntry: TransactionRegistryEntry = {
      scope,
      state,
    };
    if (entries === undefined) {
      this.#transactions.set(scope.fingerprint, new Map([[key, nextEntry]]));
    } else {
      entries.set(key, nextEntry);
    }
  }

  #deleteTransactionEntry(entry: TransactionRegistryEntry): void {
    const entries = this.#transactions.get(entry.scope.fingerprint);
    if (entries === undefined) return;
    const key = entry.scope.nodeIdentityFingerprint;
    if (entries.get(key) === entry) entries.delete(key);
    if (entries.size === 0) this.#transactions.delete(entry.scope.fingerprint);
  }

  #transition(
    status: RequestTransition["status"],
    reason: RequestTransitionReason,
    record: MutableRequestRecord | null,
    effects: readonly RequestEffect[] = Object.freeze([]),
    publication: RequestPublication = "none",
  ): RequestTransition {
    return deepFreeze({
      effects,
      publication,
      reason,
      snapshot: record === null ? null : this.#snapshot(record),
      status,
    });
  }
}

type CapturedRequestAdmissionRecord = Readonly<{
  readonly contextIdentity: ContextIdentity;
  readonly paramsHash: CanonicalParamsHash;
  readonly spec: RequestSpec;
  readonly transaction: RequestTransactionSnapshot;
  readonly transactionScope: TransactionScopeIdentity | undefined;
}>;

type RequestClassificationSource = "command-gateway" | "synthetic-read-test";
type RequestClassificationGrantState =
  "active" | "consumed" | "inactive" | "revoked";

interface RequestClassificationGrantRecord {
  activation: RequestClassificationGrantActivation | null;
  readonly admission: CapturedRequestAdmissionRecord;
  readonly binding: RequestCoordinatorGatewayBinding | undefined;
  readonly commandIdentity: object | undefined;
  readonly coordinator: RequestSettlementCoordinator;
  readonly issuer: object | undefined;
  readonly source: RequestClassificationSource;
  state: RequestClassificationGrantState;
}

interface RequestCoordinatorGatewayBindingRecord {
  readonly binding: RequestCoordinatorGatewayBinding;
  readonly coordinator: RequestSettlementCoordinator;
  readonly issuer: object;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly parameterRegistration: ParameterGatewayRegistration;
}

interface RequestCoordinatorGatewayBindingPreparationRecord {
  readonly binding: RequestCoordinatorGatewayBinding;
  readonly bindingRecord: RequestCoordinatorGatewayBindingRecord;
  readonly coordinator: RequestSettlementCoordinator;
  readonly issuer: object;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly parameterRegistration: ParameterGatewayRegistration;
  consumed: boolean;
}

interface RequestClassificationGrantActivationRecord {
  readonly activation: RequestClassificationGrantActivation;
  readonly binding: RequestCoordinatorGatewayBinding;
  readonly commandIdentity: object;
  readonly grant: RequestClassificationGrant;
  readonly grantRecord: RequestClassificationGrantRecord;
  readonly issuer: object;
  phase: "committed" | "reserved" | "revoked";
}

const requestClassificationGrantRecords = new WeakMap<
  object,
  RequestClassificationGrantRecord
>();
const requestClassificationGrantActivationRecords = new WeakMap<
  object,
  RequestClassificationGrantActivationRecord
>();
const requestCoordinatorGatewayBindingRecords = new WeakMap<
  object,
  RequestCoordinatorGatewayBindingRecord
>();
const requestCoordinatorGatewayBindings = new WeakMap<
  object,
  RequestCoordinatorGatewayBindingRecord
>();
const requestCoordinatorGatewayBindingPreparations = new WeakMap<
  object,
  RequestCoordinatorGatewayBindingPreparationRecord
>();

const requestSettlementCoordinatorPrototype =
  RequestSettlementCoordinator.prototype;
const requestLifecycleCriticalNames = objectFreezeIntrinsic([
  "begin",
  "dispatch",
  "settle",
  "stop",
  "dispose",
  "revalidate",
  "snapshot",
  "resolveTransaction",
] as const);
type RequestLifecycleCriticalName =
  (typeof requestLifecycleCriticalNames)[number];

type CapturedLifecycleMethodDescriptor = Readonly<{
  readonly configurable: boolean;
  readonly enumerable: boolean;
  readonly name: RequestLifecycleCriticalName;
  readonly value: (...args: never[]) => unknown;
  readonly writable: boolean;
}>;

function captureLifecycleMethodDescriptor(
  name: RequestLifecycleCriticalName,
): CapturedLifecycleMethodDescriptor {
  const descriptor = reflectGetOwnPropertyDescriptorIntrinsic(
    requestSettlementCoordinatorPrototype,
    name,
  );
  if (
    descriptor === undefined ||
    !("value" in descriptor) ||
    typeof descriptor.value !== "function"
  ) {
    throw new TypeError(`The request lifecycle ${name} intrinsic is missing.`);
  }
  return objectFreezeIntrinsic({
    configurable: descriptor.configurable ?? false,
    enumerable: descriptor.enumerable ?? false,
    name,
    value: descriptor.value,
    writable: descriptor.writable ?? false,
  });
}

const requestLifecycleMethodDescriptors = objectFreezeIntrinsic(
  requestLifecycleCriticalNames.map(captureLifecycleMethodDescriptor),
);

function capturedLifecycleMethod(
  name: RequestLifecycleCriticalName,
): (...args: never[]) => unknown {
  const descriptor = requestLifecycleMethodDescriptors.find(
    (candidate) => candidate.name === name,
  );
  if (descriptor === undefined) {
    throw new TypeError(`The request lifecycle ${name} intrinsic is missing.`);
  }
  return descriptor.value;
}

const requestLifecycleSnapshotIntrinsic = capturedLifecycleMethod(
  "snapshot",
) as (
  this: RequestSettlementCoordinator,
  lease: RequestOwnerLease | RequestIngressLease,
) => RequestLifecycleSnapshot | null;

function opaqueCapability(): object {
  return objectFreezeIntrinsic({});
}

function requestCoordinatorCompositionIsValid(
  coordinator: unknown,
  parameterAuthority: unknown,
): coordinator is RequestSettlementCoordinator {
  if (
    typeof coordinator !== "object" ||
    coordinator === null ||
    !directRequestSettlementCoordinators.has(coordinator) ||
    requestCoordinatorParameterAuthorities.get(coordinator) !==
      parameterAuthority ||
    requestCoordinatorGatewayBindings.has(coordinator)
  ) {
    return false;
  }

  try {
    if (
      reflectGetPrototypeOfIntrinsic(coordinator) !==
      requestSettlementCoordinatorPrototype
    ) {
      return false;
    }
    // Avoid a shared Array iterator lookup on this privileged reflection path.
    // eslint-disable-next-line @typescript-eslint/prefer-for-of
    for (
      let index = 0;
      index < requestLifecycleMethodDescriptors.length;
      index += 1
    ) {
      const captured = requestLifecycleMethodDescriptors[index];
      if (captured === undefined) return false;
      if (
        reflectGetOwnPropertyDescriptorIntrinsic(coordinator, captured.name) !==
        undefined
      ) {
        return false;
      }
      const current = reflectGetOwnPropertyDescriptorIntrinsic(
        requestSettlementCoordinatorPrototype,
        captured.name,
      );
      if (
        current === undefined ||
        !("value" in current) ||
        current.value !== captured.value ||
        (current.configurable ?? false) !== captured.configurable ||
        (current.enumerable ?? false) !== captured.enumerable ||
        (current.writable ?? false) !== captured.writable
      ) {
        return false;
      }
    }
  } catch {
    return false;
  }
  return true;
}

function captureClassifiedAdmission(
  coordinator: unknown,
  spec: unknown,
  expectedSource: RequestClassificationSource,
): CapturedRequestAdmissionRecord | null {
  if (
    typeof coordinator !== "object" ||
    coordinator === null ||
    !directRequestSettlementCoordinators.has(coordinator)
  ) {
    return null;
  }
  try {
    if (
      reflectGetPrototypeOfIntrinsic(coordinator) !==
      requestSettlementCoordinatorPrototype
    ) {
      return null;
    }
  } catch {
    return null;
  }

  const parameterAuthority =
    requestCoordinatorParameterAuthorities.get(coordinator);
  if (parameterAuthority === undefined) return null;
  const capture = captureRequestSpec(spec);
  if (!capture.ok) return null;
  const isRead = capture.spec.requestClass === "read";
  if (
    (expectedSource === "synthetic-read-test" && !isRead) ||
    (expectedSource === "command-gateway" && isRead)
  ) {
    return null;
  }
  const parameters = validatePreparedParameterIdentity(
    parameterAuthority,
    capture.spec.parameters,
    capture.spec.context,
  );
  if (!parameters.ok) return null;
  return objectFreezeIntrinsic({
    contextIdentity: capture.contextIdentity,
    paramsHash: parameters.metadata.hash,
    spec: capture.spec,
    transaction: capture.transaction,
    transactionScope: capture.transactionScope,
  });
}

function consumeRequestClassificationGrant(
  coordinator: RequestSettlementCoordinator,
  grant: unknown,
): CapturedRequestAdmissionRecord | null {
  if (typeof grant !== "object" || grant === null) return null;
  const record = requestClassificationGrantRecords.get(grant);
  if (
    record?.coordinator !== coordinator ||
    record.state !== "active" ||
    (record.source === "synthetic-read-test" &&
      record.admission.spec.requestClass !== "read") ||
    (record.source === "command-gateway" &&
      (record.admission.spec.requestClass === "read" ||
        record.binding === undefined ||
        record.issuer === undefined ||
        !isActiveCommandRequestGrantIssuer(record.issuer, record.binding)))
  ) {
    return null;
  }
  record.state = "consumed";
  return record.admission;
}

/**
 * Package-internal, validation-only half of permanent command-gateway binding.
 * It is deliberately omitted from the package root.
 */
export function prepareRequestCoordinatorGatewayBinding(
  coordinator: unknown,
  parameterAuthority: unknown,
  parameterRegistration: unknown,
  issuer: unknown,
): RequestCoordinatorGatewayBindingPreparation | null {
  if (
    !requestCoordinatorCompositionIsValid(coordinator, parameterAuthority) ||
    !preparedParameterGatewayReservationMatches(
      parameterRegistration,
      parameterAuthority,
    ) ||
    !isReservingCommandRequestGrantIssuer(
      issuer,
      coordinator,
      parameterAuthority,
      parameterRegistration,
    )
  ) {
    return null;
  }
  const preparation =
    opaqueCapability() as RequestCoordinatorGatewayBindingPreparation;
  const binding = opaqueCapability() as RequestCoordinatorGatewayBinding;
  const bindingRecord = objectFreezeIntrinsic({
    binding,
    coordinator,
    issuer: issuer as object,
    parameterAuthority: parameterAuthority as PreparedParameterAuthority,
    parameterRegistration:
      parameterRegistration as ParameterGatewayRegistration,
  });
  requestCoordinatorGatewayBindingPreparations.set(preparation, {
    binding,
    bindingRecord,
    consumed: false,
    coordinator,
    issuer: issuer as object,
    parameterAuthority: parameterAuthority as PreparedParameterAuthority,
    parameterRegistration:
      parameterRegistration as ParameterGatewayRegistration,
  });
  return preparation;
}

/**
 * Package-internal commit half. For an immediately preceding authentic
 * preparation in one callback-free synchronous factory section, this is a
 * total no-throw operation and returns the permanent binding.
 */
export function commitRequestCoordinatorGatewayBinding(
  preparation: RequestCoordinatorGatewayBindingPreparation,
): RequestCoordinatorGatewayBinding | null {
  const preparationValue: unknown = preparation;
  if (typeof preparationValue !== "object" || preparationValue === null) {
    return null;
  }
  const record =
    requestCoordinatorGatewayBindingPreparations.get(preparationValue);
  if (record === undefined || record.consumed) return null;
  record.consumed = true;
  if (
    !requestCoordinatorCompositionIsValid(
      record.coordinator,
      record.parameterAuthority,
    ) ||
    !preparedParameterGatewayReservationMatches(
      record.parameterRegistration,
      record.parameterAuthority,
    ) ||
    !isReservingCommandRequestGrantIssuer(
      record.issuer,
      record.coordinator,
      record.parameterAuthority,
      record.parameterRegistration,
    )
  ) {
    return null;
  }

  // A direct-base, non-proxy ordinary instance cannot reject this operation.
  // Keeping it before registration prevents a partially visible binding even
  // if the platform violates that invariant.
  try {
    if (!reflectPreventExtensionsIntrinsic(record.coordinator)) return null;
  } catch {
    return null;
  }
  requestCoordinatorGatewayBindings.set(
    record.coordinator,
    record.bindingRecord,
  );
  requestCoordinatorGatewayBindingRecords.set(
    record.binding,
    record.bindingRecord,
  );
  return record.binding;
}

/**
 * Package-internal command-classifier seam. It captures a live prepared
 * identity and immutable non-read admission record but returns an inactive
 * grant until the parameter-transfer commit succeeds.
 */
export function stageCommandRequestClassificationGrant(
  binding: RequestCoordinatorGatewayBinding,
  issuer: object,
  commandIdentity: object,
  spec: RequestSpec,
): RequestClassificationGrant | null {
  const bindingValue: unknown = binding;
  const issuerValue: unknown = issuer;
  const commandIdentityValue: unknown = commandIdentity;
  if (
    typeof bindingValue !== "object" ||
    bindingValue === null ||
    typeof issuerValue !== "object" ||
    issuerValue === null ||
    typeof commandIdentityValue !== "object" ||
    commandIdentityValue === null
  ) {
    return null;
  }
  const bindingRecord =
    requestCoordinatorGatewayBindingRecords.get(bindingValue);
  if (bindingRecord?.issuer !== issuerValue) {
    return null;
  }
  if (!isActiveCommandRequestGrantIssuer(issuerValue, bindingRecord.binding)) {
    return null;
  }
  const admission = captureClassifiedAdmission(
    bindingRecord.coordinator,
    spec,
    "command-gateway",
  );
  if (admission === null) return null;
  const grant = opaqueCapability() as RequestClassificationGrant;
  requestClassificationGrantRecords.set(grant, {
    activation: null,
    admission,
    binding: bindingRecord.binding,
    commandIdentity: commandIdentityValue,
    coordinator: bindingRecord.coordinator,
    issuer: issuerValue,
    source: "command-gateway",
    state: "inactive",
  });
  return grant;
}

/**
 * Prepare the grant half of one joint parameter-transfer/activation commit.
 * Every fallible lookup occurs here, before parameter ownership can move.
 */
export function prepareCommandRequestClassificationGrantActivation(
  binding: RequestCoordinatorGatewayBinding,
  issuer: object,
  commandIdentity: object,
  grant: RequestClassificationGrant,
): RequestClassificationGrantActivation | null {
  const bindingValue: unknown = binding;
  const issuerValue: unknown = issuer;
  const commandIdentityValue: unknown = commandIdentity;
  const grantValue: unknown = grant;
  if (
    typeof bindingValue !== "object" ||
    bindingValue === null ||
    typeof issuerValue !== "object" ||
    issuerValue === null ||
    typeof commandIdentityValue !== "object" ||
    commandIdentityValue === null ||
    typeof grantValue !== "object" ||
    grantValue === null
  ) {
    return null;
  }
  const bindingRecord =
    requestCoordinatorGatewayBindingRecords.get(bindingValue);
  const grantRecord = requestClassificationGrantRecords.get(grantValue);
  if (bindingRecord?.issuer !== issuerValue) {
    return null;
  }
  if (
    !isActiveCommandRequestGrantIssuer(issuerValue, bindingRecord.binding) ||
    grantRecord?.binding !== bindingRecord.binding ||
    grantRecord.coordinator !== bindingRecord.coordinator ||
    grantRecord.issuer !== issuerValue ||
    grantRecord.commandIdentity !== commandIdentityValue ||
    grantRecord.source !== "command-gateway" ||
    grantRecord.state !== "inactive" ||
    grantRecord.activation !== null
  ) {
    return null;
  }
  const activation = opaqueCapability() as RequestClassificationGrantActivation;
  const activationRecord: RequestClassificationGrantActivationRecord = {
    activation,
    binding: bindingRecord.binding,
    commandIdentity: commandIdentityValue,
    grant,
    grantRecord,
    issuer: issuerValue,
    phase: "reserved",
  };
  grantRecord.activation = activation;
  requestClassificationGrantActivationRecords.set(activation, activationRecord);
  return activation;
}

/**
 * Total commit for the exact reservation returned above. The gateway calls it
 * only after the parameter transfer succeeds, with no callback or await in
 * between; it has no failure result and performs no reflection.
 */
export function commitCommandRequestClassificationGrantActivation(
  activation: RequestClassificationGrantActivation,
): void {
  const activationValue: unknown = activation;
  if (typeof activationValue !== "object" || activationValue === null) return;
  const record =
    requestClassificationGrantActivationRecords.get(activationValue);
  if (record?.phase !== "reserved") return;
  record.phase = "committed";
  record.grantRecord.activation = null;
  record.grantRecord.state = "active";
  requestClassificationGrantActivationRecords.delete(record.activation);
}

/** Revoke one authentic inactive or active command grant exactly once. */
export function revokeCommandRequestClassificationGrant(
  binding: RequestCoordinatorGatewayBinding,
  issuer: object,
  commandIdentity: object,
  grant: RequestClassificationGrant,
): boolean {
  const bindingValue: unknown = binding;
  const issuerValue: unknown = issuer;
  const commandIdentityValue: unknown = commandIdentity;
  const grantValue: unknown = grant;
  if (
    typeof bindingValue !== "object" ||
    bindingValue === null ||
    typeof issuerValue !== "object" ||
    issuerValue === null ||
    typeof commandIdentityValue !== "object" ||
    commandIdentityValue === null ||
    typeof grantValue !== "object" ||
    grantValue === null
  ) {
    return false;
  }
  const bindingRecord =
    requestCoordinatorGatewayBindingRecords.get(bindingValue);
  const grantRecord = requestClassificationGrantRecords.get(grantValue);
  if (bindingRecord?.issuer !== issuerValue) {
    return false;
  }
  if (
    !commandRequestGrantIssuerCanRevoke(issuerValue, bindingRecord.binding) ||
    grantRecord?.binding !== bindingRecord.binding ||
    grantRecord.coordinator !== bindingRecord.coordinator ||
    grantRecord.issuer !== issuerValue ||
    grantRecord.commandIdentity !== commandIdentityValue ||
    grantRecord.source !== "command-gateway" ||
    (grantRecord.state !== "inactive" && grantRecord.state !== "active")
  ) {
    return false;
  }
  if (grantRecord.activation !== null) {
    const activation = requestClassificationGrantActivationRecords.get(
      grantRecord.activation,
    );
    if (activation?.phase === "reserved") activation.phase = "revoked";
    requestClassificationGrantActivationRecords.delete(grantRecord.activation);
    grantRecord.activation = null;
  }
  grantRecord.state = "revoked";
  return true;
}

/**
 * Package-internal synthetic read classifier used only by R03.2/R03.4 tests.
 * Production modules and the package root do not import or export this issuer.
 */
export function issueSyntheticReadClassificationGrantForTesting(
  coordinator: RequestSettlementCoordinator,
  spec: ReadRequestSpec,
): RequestClassificationGrant | null {
  const admission = captureClassifiedAdmission(
    coordinator,
    spec,
    "synthetic-read-test",
  );
  if (admission === null) return null;
  const grant = opaqueCapability() as RequestClassificationGrant;
  requestClassificationGrantRecords.set(grant, {
    activation: null,
    admission,
    binding: undefined,
    commandIdentity: undefined,
    coordinator,
    issuer: undefined,
    source: "synthetic-read-test",
    state: "active",
  });
  return grant;
}

/**
 * Package-internal diagnostic provenance seam.
 *
 * This is intentionally omitted from the package root. It returns one
 * coordinator-owned lifecycle snapshot only when the exact base coordinator,
 * owner lease, and captured context object are presented together.
 */
export function inspectRequestLifecycleForDiagnostics(
  coordinator: unknown,
  lease: unknown,
  context: unknown,
): RequestLifecycleSnapshot | null {
  if (
    typeof coordinator !== "object" ||
    coordinator === null ||
    !authenticRequestSettlementCoordinators.has(coordinator)
  ) {
    return null;
  }

  try {
    if (
      reflectGetPrototypeOfIntrinsic(coordinator) !==
        requestSettlementCoordinatorPrototype ||
      reflectGetOwnPropertyDescriptorIntrinsic(coordinator, "snapshot") !==
        undefined
    ) {
      return null;
    }
  } catch {
    return null;
  }

  if (typeof lease !== "object" || lease === null) return null;
  const source = requestDiagnosticLeaseSources.get(lease);
  if (source?.coordinator !== coordinator || source.context !== context) {
    return null;
  }

  try {
    return reflectApplyIntrinsic(
      requestLifecycleSnapshotIntrinsic,
      coordinator as RequestSettlementCoordinator,
      [lease as RequestOwnerLease],
    );
  } catch {
    return null;
  }
}
