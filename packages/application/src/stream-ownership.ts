import {
  contextIdentityEquals,
  createContextIdentity,
  parseErrorCode,
  parseEvidenceReference,
  parseOperationId,
  parseStreamEpochId,
  parseStreamId,
  parseStreamOwnerId,
  type CanonicalParamsHash,
  type ContextIdentity,
  type ContextSnapshot,
  type ErrorCode,
  type EvidenceReference,
  type OperationId,
  type StreamEpochId,
  type StreamId,
  type StreamOwnerId,
} from "@defrastudio/domain";

import {
  validatePreparedParameterIdentity,
  type PreparedParameterAuthority,
  type PreparedParameterIdentity,
} from "./parameter-identity.ts";

declare const streamBufferPolicyBrand: unique symbol;
declare const streamEventTokenBrand: unique symbol;
declare const streamIngressLeaseBrand: unique symbol;
declare const streamLeaseBrand: unique symbol;

const authenticStreamOwnershipCoordinators = new WeakSet();
const streamDiagnosticLeaseSources = new WeakMap<
  object,
  Readonly<{
    readonly context: ContextSnapshot;
    readonly coordinator: object;
  }>
>();

export const defaultStreamItemLimit = 1_000;
export const defaultStreamApproximateByteLimit = 16 * 1024 * 1024;
export const defaultStreamEventApproximateByteLimit = 1024 * 1024;
export const maximumStreamEpochs = 64;
export const maximumStreamItems = 100_000;
export const maximumStreamApproximateBytes = 256 * 1024 * 1024;
export const maximumStreamEventApproximateBytes = 16 * 1024 * 1024;
export const maximumRetainedStreamEpochsPerCoordinator = 100_000;

export type StreamCloseContract =
  | "detach-only"
  | "subscription-context-cancel"
  | "transport-close"
  | "upstream-handle-close";

export type StreamOverflowPolicy = "drop-newest" | "pause-local";

export type StreamPhase =
  | "connecting"
  | "open"
  | "retry-wait"
  | "paused-local"
  | "close-requested"
  | "draining"
  | "detached-unconfirmed"
  | "closed"
  | "failed";

export type StreamStopReason =
  | "context-revoked"
  | "counter-exhausted"
  | "owner-disposed"
  | "retry-not-permitted"
  | "user-stop";

export type StreamTerminalReason =
  | "adapter-failed"
  | "cleanup-confirmed"
  | "cleanup-timeout"
  | "remote-complete"
  | "transport-closed";

export interface StreamBufferPolicyInput {
  readonly approximateByteLimit: number;
  readonly eventApproximateByteLimit: number;
  readonly itemLimit: number;
  readonly overflow: StreamOverflowPolicy;
}

export interface StreamBufferPolicy extends StreamBufferPolicyInput {
  readonly [streamBufferPolicyBrand]: "StreamBufferPolicy";
}

export type StreamBufferPolicyError = Readonly<{
  readonly code:
    | "event-limit-exceeds-total"
    | "exceeds-hard-limit"
    | "invalid-overflow-policy"
    | "not-positive-safe-integer";
  readonly field:
    | "approximateByteLimit"
    | "eventApproximateByteLimit"
    | "itemLimit"
    | "overflow";
}>;

export type StreamBufferPolicyResult =
  | Readonly<{ readonly ok: true; readonly value: StreamBufferPolicy }>
  | Readonly<{ readonly error: StreamBufferPolicyError; readonly ok: false }>;

export type StreamRetryPolicy =
  | Readonly<{ readonly kind: "never" }>
  | Readonly<{
      readonly kind: "bounded-manual";
      readonly maximumEpochs: number;
    }>;

export interface StreamLease {
  readonly [streamLeaseBrand]: "StreamLease";
  readonly bufferPolicy: StreamBufferPolicy;
  readonly closeContract: StreamCloseContract;
  readonly contextIdentity: ContextIdentity;
  readonly epochId: StreamEpochId;
  readonly generation: number;
  readonly operation: OperationId;
  readonly ownerId: StreamOwnerId;
  readonly paramsHash: CanonicalParamsHash;
  readonly retryPolicy: StreamRetryPolicy;
  readonly streamId: StreamId;
}

export interface StreamIngressLease {
  readonly [streamIngressLeaseBrand]: "StreamIngressLease";
  readonly epochId: StreamEpochId;
  readonly generation: number;
  readonly ownerId: StreamOwnerId;
  readonly streamId: StreamId;
}

export interface StreamEventToken {
  readonly [streamEventTokenBrand]: "StreamEventToken";
  readonly epochId: StreamEpochId;
  readonly ordinal: number;
  readonly streamId: StreamId;
}

export interface StreamBufferSnapshot {
  readonly approximateByteLimit: number;
  readonly droppedApproximateBytes: number;
  readonly droppedItems: number;
  readonly eventApproximateByteLimit: number;
  readonly gapped: boolean;
  readonly itemLimit: number;
  readonly overflow: StreamOverflowPolicy;
  readonly retainedApproximateBytes: number;
  readonly retainedItems: number;
}

export interface StreamOwnershipSnapshot {
  readonly buffer: StreamBufferSnapshot;
  readonly cleanupConfirmed: boolean;
  readonly closeContract: StreamCloseContract;
  readonly contextIdentity: ContextIdentity;
  readonly epochId: StreamEpochId;
  readonly epochNumber: number;
  readonly generation: number;
  readonly ingressClaimed: boolean;
  readonly lastCode?: ErrorCode;
  readonly operation: OperationId;
  readonly ownerId: StreamOwnerId;
  readonly paramsHash: CanonicalParamsHash;
  readonly phase: StreamPhase;
  readonly retryPolicy: StreamRetryPolicy;
  readonly streamId: StreamId;
  readonly terminalReason?: StreamTerminalReason;
}

type StreamEffectBase = Readonly<{
  readonly epochId: StreamEpochId;
  readonly ownerId: StreamOwnerId;
  readonly reason: StreamStopReason;
  readonly streamId: StreamId;
}>;

export type StreamEffect =
  | (StreamEffectBase & Readonly<{ readonly kind: "cancel-stream-context" }>)
  | (StreamEffectBase & Readonly<{ readonly kind: "close-transport" }>)
  | (StreamEffectBase & Readonly<{ readonly kind: "close-upstream-handle" }>)
  | (StreamEffectBase & Readonly<{ readonly kind: "detach-stream" }>)
  | (StreamEffectBase & Readonly<{ readonly kind: "discard-protected-buffer" }>)
  | (StreamEffectBase & Readonly<{ readonly kind: "start-drain" }>);

export interface StartStreamInput {
  readonly bufferPolicy: StreamBufferPolicy;
  readonly closeContract: StreamCloseContract;
  readonly context: ContextSnapshot;
  readonly epochId: StreamEpochId;
  readonly operation: OperationId;
  readonly ownerId: StreamOwnerId;
  readonly parameters: PreparedParameterIdentity;
  readonly retryPolicy: StreamRetryPolicy;
  readonly streamId: StreamId;
}

export type StartStreamRejection =
  | "browser-wasm-subscription-unavailable"
  | "duplicate-epoch"
  | "coordinator-capacity-exhausted"
  | "generation-exhausted"
  | "invalid-buffer-policy"
  | "invalid-close-contract"
  | "invalid-identifiers"
  | "invalid-parameters"
  | "invalid-retry-policy"
  | "owner-busy"
  | "owner-cleanup-unconfirmed"
  | "stream-busy"
  | "stream-cleanup-unconfirmed"
  | "transaction-bound-stream-unsupported";

export type StartStreamResult =
  | Readonly<{
      readonly kind: "started";
      readonly lease: StreamLease;
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason: StartStreamRejection;
    }>;

export type ClaimStreamIngressResult =
  | Readonly<{
      readonly ingress: StreamIngressLease;
      readonly kind: "claimed";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "already-claimed"
        | "lease-obsolete"
        | "not-connecting"
        | "stream-terminal"
        | "unknown-lease";
    }>;

export type StreamTransitionResult =
  | Readonly<{
      readonly kind: "transitioned";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "suppressed";
      readonly reason: "stale-context";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "already-in-state"
        | "illegal-transition"
        | "ingress-obsolete"
        | "lease-obsolete"
        | "stream-terminal"
        | "unknown-ingress"
        | "unknown-lease";
    }>;

export type StreamEventAdmissionResult =
  | Readonly<{
      readonly kind: "admitted";
      readonly snapshot: StreamOwnershipSnapshot;
      readonly token: StreamEventToken;
    }>
  | Readonly<{
      readonly kind: "dropped";
      readonly reason: "event-too-large" | "local-pause" | "total-capacity";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "failed-closed";
      readonly reason: "counter-exhausted" | "ordinal-exhausted";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "suppressed";
      readonly reason: "stale-context";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "event-size-invalid"
        | "ingress-obsolete"
        | "stream-not-open"
        | "stream-terminal"
        | "unknown-ingress";
    }>;

export type ReleaseStreamEventResult =
  | Readonly<{
      readonly kind: "released";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "ignored";
      readonly reason: "already-released" | "unknown-token";
    }>;

export type StopStreamResult =
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "stopping";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "duplicate";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason: "lease-obsolete" | "unknown-lease";
    }>;

export interface StreamCleanupReceipt {
  readonly closeContract: StreamCloseContract;
  readonly epochId: StreamEpochId;
  readonly evidence: EvidenceReference;
  readonly kind: "stream-cleanup";
  readonly ownerId: StreamOwnerId;
  readonly streamId: StreamId;
}

export type StreamCloseObservation =
  | Readonly<{ readonly kind: "remote-complete" }>
  | Readonly<{ readonly kind: "transport-closed" }>
  | Readonly<{
      readonly kind: "cleanup-confirmed";
      readonly receipt: StreamCleanupReceipt;
    }>
  | Readonly<{ readonly code: ErrorCode; readonly kind: "adapter-failed" }>
  | Readonly<{ readonly code: ErrorCode; readonly kind: "cleanup-timeout" }>;

export type ObserveStreamCloseResult =
  | Readonly<{
      readonly kind: "terminal";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "cleanup-confirmed";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "duplicate";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "ingress-obsolete"
        | "invalid-observation"
        | "receipt-mismatch"
        | "unknown-ingress";
    }>;

export type ConfirmStreamCleanupResult =
  | Readonly<{
      readonly kind: "confirmed";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "duplicate";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "cleanup-not-requested"
        | "lease-obsolete"
        | "receipt-mismatch"
        | "unknown-lease";
    }>;

export type MarkStreamRetryResult =
  | Readonly<{
      readonly kind: "waiting";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "closed";
      readonly reason:
        "epoch-limit-reached" | "invalid-error-code" | "retry-disabled";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "suppressed";
      readonly reason: "stale-context";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "ingress-obsolete"
        | "receipt-mismatch"
        | "stream-closing"
        | "stream-terminal"
        | "unknown-ingress";
    }>;

export type ReconnectStreamResult =
  | Readonly<{
      readonly kind: "reconnected";
      readonly lease: StreamLease;
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly effects: readonly StreamEffect[];
      readonly kind: "suppressed";
      readonly reason: "stale-context";
      readonly snapshot: StreamOwnershipSnapshot;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason:
        | "duplicate-epoch"
        | "coordinator-capacity-exhausted"
        | "epoch-limit-reached"
        | "invalid-epoch-id"
        | "lease-obsolete"
        | "not-waiting"
        | "retry-disabled"
        | "unknown-lease";
    }>;

interface StreamRecord {
  cleanupConfirmed: boolean;
  closeRequested: boolean;
  droppedApproximateBytes: number;
  droppedItems: number;
  epochNumber: number;
  eventTokens: Set<StreamEventToken>;
  gapped: boolean;
  ingress: StreamIngressLease | undefined;
  lastCode: ErrorCode | undefined;
  lease: StreamLease;
  nextOrdinal: number;
  phase: StreamPhase;
  retainedApproximateBytes: number;
  retainedItems: number;
  terminal: boolean;
  terminalReason: StreamTerminalReason | undefined;
}

interface StreamEventRecord {
  active: boolean;
  approximateBytes: number;
  record: StreamRecord;
}

export interface StreamOwnershipCoordinatorOptions {
  readonly maximumAccountingValue?: number;
  readonly maximumRetainedEpochs?: number;
  readonly parameterAuthority: PreparedParameterAuthority;
}

function frozen<const Value extends object>(value: Value): Readonly<Value> {
  return Object.freeze(value);
}

function frozenEffects(effects: StreamEffect[]): readonly StreamEffect[] {
  return Object.freeze(effects.map((effect) => Object.freeze(effect)));
}

function positiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type OwnDataPropertyResult =
  | Readonly<{ readonly ok: true; readonly value: unknown }>
  | Readonly<{ readonly ok: false }>;

function readOwnDataProperty(
  source: unknown,
  key: PropertyKey,
): OwnDataPropertyResult {
  if (typeof source !== "object" || source === null) {
    return frozen({ ok: false });
  }
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(source, key);
    return descriptor !== undefined && "value" in descriptor
      ? frozen({ ok: true, value: descriptor.value as unknown })
      : frozen({ ok: false });
  } catch {
    return frozen({ ok: false });
  }
}

function captureRetryPolicy(source: unknown): StreamRetryPolicy | null {
  const kind = readOwnDataProperty(source, "kind");
  if (!kind.ok) return null;
  if (kind.value === "never") return frozen({ kind: "never" });
  if (kind.value !== "bounded-manual") return null;
  const maximumEpochs = readOwnDataProperty(source, "maximumEpochs");
  if (
    !maximumEpochs.ok ||
    !positiveSafeInteger(maximumEpochs.value) ||
    maximumEpochs.value < 2 ||
    maximumEpochs.value > maximumStreamEpochs
  ) {
    return null;
  }
  return frozen({
    kind: "bounded-manual",
    maximumEpochs: maximumEpochs.value,
  });
}

function captureBufferPolicyInput(
  source: unknown,
): StreamBufferPolicyInput | null {
  const approximateByteLimit = readOwnDataProperty(
    source,
    "approximateByteLimit",
  );
  const eventApproximateByteLimit = readOwnDataProperty(
    source,
    "eventApproximateByteLimit",
  );
  const itemLimit = readOwnDataProperty(source, "itemLimit");
  const overflow = readOwnDataProperty(source, "overflow");
  if (
    !approximateByteLimit.ok ||
    !eventApproximateByteLimit.ok ||
    !itemLimit.ok ||
    !overflow.ok
  ) {
    return null;
  }
  return frozen({
    approximateByteLimit: approximateByteLimit.value as number,
    eventApproximateByteLimit: eventApproximateByteLimit.value as number,
    itemLimit: itemLimit.value as number,
    overflow: overflow.value as StreamOverflowPolicy,
  });
}

function cloneRetryPolicy(policy: StreamRetryPolicy): StreamRetryPolicy {
  return policy.kind === "never"
    ? frozen({ kind: "never" })
    : frozen({
        kind: "bounded-manual",
        maximumEpochs: policy.maximumEpochs,
      });
}

type StartStreamCaptureResult =
  | Readonly<{
      readonly contextIdentity: ContextIdentity;
      readonly input: StartStreamInput;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: StartStreamRejection;
    }>;

function captureStartStreamInput(source: unknown): StartStreamCaptureResult {
  const epochIdProperty = readOwnDataProperty(source, "epochId");
  const operationProperty = readOwnDataProperty(source, "operation");
  const ownerIdProperty = readOwnDataProperty(source, "ownerId");
  const streamIdProperty = readOwnDataProperty(source, "streamId");
  if (
    !epochIdProperty.ok ||
    !operationProperty.ok ||
    !ownerIdProperty.ok ||
    !streamIdProperty.ok
  ) {
    return frozen({ ok: false, reason: "invalid-identifiers" });
  }
  const epochId = parseStreamEpochId(epochIdProperty.value);
  const operation = parseOperationId(operationProperty.value);
  const ownerId = parseStreamOwnerId(ownerIdProperty.value);
  const streamId = parseStreamId(streamIdProperty.value);
  if (!epochId.ok || !operation.ok || !ownerId.ok || !streamId.ok) {
    return frozen({ ok: false, reason: "invalid-identifiers" });
  }

  const contextProperty = readOwnDataProperty(source, "context");
  if (!contextProperty.ok) {
    return frozen({ ok: false, reason: "invalid-parameters" });
  }
  const context = contextProperty.value as ContextSnapshot;
  let contextIdentity: ContextIdentity;
  try {
    contextIdentity = createContextIdentity(context);
  } catch {
    return frozen({ ok: false, reason: "invalid-parameters" });
  }
  if (context.runtime === "browser-wasm") {
    return frozen({
      ok: false,
      reason: "browser-wasm-subscription-unavailable",
    });
  }
  if (context.transaction.kind === "bound") {
    return frozen({
      ok: false,
      reason: "transaction-bound-stream-unsupported",
    });
  }

  const retryPolicyProperty = readOwnDataProperty(source, "retryPolicy");
  const retryPolicy = retryPolicyProperty.ok
    ? captureRetryPolicy(retryPolicyProperty.value)
    : null;
  if (retryPolicy === null) {
    return frozen({ ok: false, reason: "invalid-retry-policy" });
  }

  const closeContractProperty = readOwnDataProperty(source, "closeContract");
  const closeContract = closeContractProperty.ok
    ? closeContractProperty.value
    : undefined;
  if (
    closeContract !== "detach-only" &&
    closeContract !== "subscription-context-cancel" &&
    closeContract !== "transport-close" &&
    closeContract !== "upstream-handle-close"
  ) {
    return frozen({ ok: false, reason: "invalid-close-contract" });
  }

  const bufferPolicyProperty = readOwnDataProperty(source, "bufferPolicy");
  const bufferPolicyInput = bufferPolicyProperty.ok
    ? captureBufferPolicyInput(bufferPolicyProperty.value)
    : null;
  if (bufferPolicyInput === null) {
    return frozen({ ok: false, reason: "invalid-buffer-policy" });
  }
  const bufferPolicy = createStreamBufferPolicy(bufferPolicyInput);
  if (!bufferPolicy.ok) {
    return frozen({ ok: false, reason: "invalid-buffer-policy" });
  }

  const parametersProperty = readOwnDataProperty(source, "parameters");
  if (!parametersProperty.ok) {
    return frozen({ ok: false, reason: "invalid-parameters" });
  }
  return frozen({
    contextIdentity,
    input: frozen({
      bufferPolicy: bufferPolicy.value,
      closeContract,
      context,
      epochId: epochId.value,
      operation: operation.value,
      ownerId: ownerId.value,
      parameters: parametersProperty.value as PreparedParameterIdentity,
      retryPolicy,
      streamId: streamId.value,
    }),
    ok: true,
  });
}

export function createStreamBufferPolicy(
  input: StreamBufferPolicyInput,
): StreamBufferPolicyResult {
  const overflow = (input as unknown as Readonly<Record<string, unknown>>)[
    "overflow"
  ];
  if (overflow !== "drop-newest" && overflow !== "pause-local") {
    return frozen({
      error: frozen({ code: "invalid-overflow-policy", field: "overflow" }),
      ok: false,
    });
  }
  for (const field of [
    "itemLimit",
    "approximateByteLimit",
    "eventApproximateByteLimit",
  ] as const) {
    if (!positiveSafeInteger(input[field])) {
      return frozen({
        error: frozen({ code: "not-positive-safe-integer", field }),
        ok: false,
      });
    }
  }

  const hardLimits = {
    approximateByteLimit: maximumStreamApproximateBytes,
    eventApproximateByteLimit: maximumStreamEventApproximateBytes,
    itemLimit: maximumStreamItems,
  } as const;
  for (const field of [
    "itemLimit",
    "approximateByteLimit",
    "eventApproximateByteLimit",
  ] as const) {
    if (input[field] > hardLimits[field]) {
      return frozen({
        error: frozen({ code: "exceeds-hard-limit", field }),
        ok: false,
      });
    }
  }

  if (input.eventApproximateByteLimit > input.approximateByteLimit) {
    return frozen({
      error: frozen({
        code: "event-limit-exceeds-total",
        field: "eventApproximateByteLimit",
      }),
      ok: false,
    });
  }

  return frozen({
    ok: true,
    value: frozen({
      approximateByteLimit: input.approximateByteLimit,
      eventApproximateByteLimit: input.eventApproximateByteLimit,
      itemLimit: input.itemLimit,
      overflow,
    }) as StreamBufferPolicy,
  });
}

export function createDefaultStreamBufferPolicy(): StreamBufferPolicy {
  const result = createStreamBufferPolicy({
    approximateByteLimit: defaultStreamApproximateByteLimit,
    eventApproximateByteLimit: defaultStreamEventApproximateByteLimit,
    itemLimit: defaultStreamItemLimit,
    overflow: "drop-newest",
  });
  if (!result.ok)
    throw new Error("The static stream buffer policy is invalid.");
  return result.value;
}

function createStreamLease(
  input: StartStreamInput,
  bufferPolicy: StreamBufferPolicy,
  contextIdentity: ContextIdentity,
  generation: number,
  paramsHash: CanonicalParamsHash,
): StreamLease {
  return frozen({
    bufferPolicy,
    closeContract: input.closeContract,
    contextIdentity,
    epochId: input.epochId,
    generation,
    operation: input.operation,
    ownerId: input.ownerId,
    paramsHash,
    retryPolicy: cloneRetryPolicy(input.retryPolicy),
    streamId: input.streamId,
  }) as StreamLease;
}

function createReconnectedLease(
  previous: StreamLease,
  epochId: StreamEpochId,
): StreamLease {
  return frozen({ ...previous, epochId });
}

function contextIsCurrent(
  lease: StreamLease,
  current: ContextSnapshot,
): boolean {
  return contextIdentityEquals(
    lease.contextIdentity,
    createContextIdentity(current),
  );
}

function ingressMatchesLease(
  ingress: StreamIngressLease,
  lease: StreamLease,
): boolean {
  return (
    ingress.epochId === lease.epochId &&
    ingress.generation === lease.generation &&
    ingress.ownerId === lease.ownerId &&
    ingress.streamId === lease.streamId
  );
}

function cleanupReceiptMatches(
  lease: StreamLease,
  receipt: unknown,
): receipt is StreamCleanupReceipt {
  if (!isRecord(receipt)) return false;
  return (
    receipt["kind"] === "stream-cleanup" &&
    receipt["closeContract"] === lease.closeContract &&
    parseStreamEpochId(receipt["epochId"]).ok &&
    receipt["epochId"] === lease.epochId &&
    parseEvidenceReference(receipt["evidence"]).ok &&
    parseStreamOwnerId(receipt["ownerId"]).ok &&
    receipt["ownerId"] === lease.ownerId &&
    parseStreamId(receipt["streamId"]).ok &&
    receipt["streamId"] === lease.streamId
  );
}

function streamCloseObservationIsValid(
  observation: unknown,
): observation is StreamCloseObservation {
  if (!isRecord(observation)) return false;
  switch (observation["kind"]) {
    case "remote-complete":
    case "transport-closed":
      return true;
    case "adapter-failed":
    case "cleanup-timeout":
      return parseErrorCode(observation["code"]).ok;
    case "cleanup-confirmed":
      return isRecord(observation["receipt"]);
    default:
      return false;
  }
}

export class StreamOwnershipCoordinator {
  readonly #byOwner = new Map<StreamOwnerId, StreamRecord>();
  readonly #byStream = new Map<StreamId, StreamRecord>();
  readonly #eventRecords = new WeakMap<StreamEventToken, StreamEventRecord>();
  readonly #generations = new Map<StreamOwnerId, number>();
  readonly #ingressRecords = new WeakMap<StreamIngressLease, StreamRecord>();
  readonly #leaseRecords = new WeakMap<StreamLease, StreamRecord>();
  readonly #seenEpochs = new Set<StreamEpochId>();
  readonly #terminalIngress = new WeakSet<StreamIngressLease>();
  readonly #terminalLeases = new WeakSet<StreamLease>();
  readonly #maximumAccountingValue: number;
  readonly #maximumRetainedEpochs: number;
  readonly #parameterAuthority: PreparedParameterAuthority;

  constructor(options: StreamOwnershipCoordinatorOptions) {
    const maximumAccountingValue =
      options.maximumAccountingValue ?? Number.MAX_SAFE_INTEGER;
    const maximumRetainedEpochs =
      options.maximumRetainedEpochs ??
      maximumRetainedStreamEpochsPerCoordinator;
    if (
      !Number.isSafeInteger(maximumAccountingValue) ||
      maximumAccountingValue <= 0
    ) {
      throw new TypeError(
        "The stream accounting ceiling must be a positive safe integer.",
      );
    }
    if (
      !Number.isSafeInteger(maximumRetainedEpochs) ||
      maximumRetainedEpochs <= 0 ||
      maximumRetainedEpochs > maximumRetainedStreamEpochsPerCoordinator
    ) {
      throw new TypeError(
        `The retained stream-epoch limit must be a positive safe integer no greater than ${String(maximumRetainedStreamEpochsPerCoordinator)}.`,
      );
    }
    this.#maximumAccountingValue = maximumAccountingValue;
    this.#maximumRetainedEpochs = maximumRetainedEpochs;
    this.#parameterAuthority = options.parameterAuthority;
    authenticStreamOwnershipCoordinators.add(this);
  }

  start(input: StartStreamInput): StartStreamResult {
    const capture = captureStartStreamInput(input);
    if (!capture.ok) {
      return frozen({ kind: "rejected", reason: capture.reason });
    }
    const captured = capture.input;
    if (this.#seenEpochs.has(captured.epochId)) {
      return frozen({ kind: "rejected", reason: "duplicate-epoch" });
    }
    if (this.#seenEpochs.size >= this.#maximumRetainedEpochs) {
      return frozen({
        kind: "rejected",
        reason: "coordinator-capacity-exhausted",
      });
    }

    const occupied = this.#byOwner.get(captured.ownerId);
    if (occupied !== undefined) {
      return frozen({
        kind: "rejected",
        reason:
          !occupied.cleanupConfirmed &&
          (occupied.closeRequested || occupied.terminal)
            ? "owner-cleanup-unconfirmed"
            : "owner-busy",
      });
    }
    const occupiedStream = this.#byStream.get(captured.streamId);
    if (occupiedStream !== undefined) {
      return frozen({
        kind: "rejected",
        reason:
          !occupiedStream.cleanupConfirmed &&
          (occupiedStream.closeRequested || occupiedStream.terminal)
            ? "stream-cleanup-unconfirmed"
            : "stream-busy",
      });
    }

    const previousGeneration = this.#generations.get(captured.ownerId) ?? 0;
    if (previousGeneration >= Number.MAX_SAFE_INTEGER) {
      return frozen({ kind: "rejected", reason: "generation-exhausted" });
    }
    const generation = previousGeneration + 1;
    const validatedParameters = validatePreparedParameterIdentity(
      this.#parameterAuthority,
      captured.parameters,
      captured.context,
    );
    if (!validatedParameters.ok) {
      return frozen({ kind: "rejected", reason: "invalid-parameters" });
    }
    const lease = createStreamLease(
      captured,
      captured.bufferPolicy,
      capture.contextIdentity,
      generation,
      validatedParameters.metadata.hash,
    );
    const record: StreamRecord = {
      cleanupConfirmed: false,
      closeRequested: false,
      droppedApproximateBytes: 0,
      droppedItems: 0,
      epochNumber: 1,
      eventTokens: new Set(),
      gapped: false,
      ingress: undefined,
      lastCode: undefined,
      lease,
      nextOrdinal: 0,
      phase: "connecting",
      retainedApproximateBytes: 0,
      retainedItems: 0,
      terminal: false,
      terminalReason: undefined,
    };

    this.#generations.set(captured.ownerId, generation);
    this.#seenEpochs.add(captured.epochId);
    this.#byOwner.set(captured.ownerId, record);
    this.#byStream.set(captured.streamId, record);
    this.#leaseRecords.set(lease, record);
    streamDiagnosticLeaseSources.set(
      lease,
      frozen({ context: captured.context, coordinator: this }),
    );
    return frozen({ kind: "started", lease, snapshot: this.#snapshot(record) });
  }

  claimIngress(lease: StreamLease): ClaimStreamIngressResult {
    const record = this.#leaseRecords.get(lease);
    if (record === undefined) {
      return frozen({ kind: "rejected", reason: "unknown-lease" });
    }
    if (record.terminal || this.#terminalLeases.has(lease)) {
      return frozen({ kind: "rejected", reason: "stream-terminal" });
    }
    if (record.lease !== lease) {
      return frozen({ kind: "rejected", reason: "lease-obsolete" });
    }
    if (record.phase !== "connecting") {
      return frozen({ kind: "rejected", reason: "not-connecting" });
    }
    if (record.ingress !== undefined) {
      return frozen({ kind: "rejected", reason: "already-claimed" });
    }

    const ingress = frozen({
      epochId: lease.epochId,
      generation: lease.generation,
      ownerId: lease.ownerId,
      streamId: lease.streamId,
    }) as StreamIngressLease;
    record.ingress = ingress;
    this.#ingressRecords.set(ingress, record);
    return frozen({
      ingress,
      kind: "claimed",
      snapshot: this.#snapshot(record),
    });
  }

  markOpen(
    ingress: StreamIngressLease,
    current: ContextSnapshot,
  ): StreamTransitionResult {
    const resolved = this.#resolveIngress(ingress);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (!contextIsCurrent(record.lease, current)) {
      return this.#staleTransition(record);
    }
    if (record.phase === "open") {
      return frozen({ kind: "rejected", reason: "already-in-state" });
    }
    if (record.phase !== "connecting") {
      return frozen({ kind: "rejected", reason: "illegal-transition" });
    }
    record.phase = "open";
    return frozen({ kind: "transitioned", snapshot: this.#snapshot(record) });
  }

  pauseLocal(
    lease: StreamLease,
    current: ContextSnapshot,
  ): StreamTransitionResult {
    const resolved = this.#resolveLease(lease);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (!contextIsCurrent(record.lease, current)) {
      return this.#staleTransition(record);
    }
    if (record.phase === "paused-local") {
      return frozen({ kind: "rejected", reason: "already-in-state" });
    }
    if (record.phase !== "open") {
      return frozen({ kind: "rejected", reason: "illegal-transition" });
    }
    record.phase = "paused-local";
    return frozen({ kind: "transitioned", snapshot: this.#snapshot(record) });
  }

  resumeLocal(
    lease: StreamLease,
    current: ContextSnapshot,
  ): StreamTransitionResult {
    const resolved = this.#resolveLease(lease);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (!contextIsCurrent(record.lease, current)) {
      return this.#staleTransition(record);
    }
    if (record.phase === "open") {
      return frozen({ kind: "rejected", reason: "already-in-state" });
    }
    if (record.phase !== "paused-local") {
      return frozen({ kind: "rejected", reason: "illegal-transition" });
    }
    record.phase = "open";
    return frozen({ kind: "transitioned", snapshot: this.#snapshot(record) });
  }

  admitEvent(
    ingress: StreamIngressLease,
    current: ContextSnapshot,
    approximateBytes: number,
  ): StreamEventAdmissionResult {
    const resolved = this.#resolveIngressForEvent(ingress);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (!contextIsCurrent(record.lease, current)) {
      const effects = this.#contextRevocationEffects(record);
      return frozen({
        effects,
        kind: "suppressed",
        reason: "stale-context",
        snapshot: this.#snapshot(record),
      });
    }
    if (!Number.isSafeInteger(approximateBytes) || approximateBytes < 0) {
      return frozen({ kind: "rejected", reason: "event-size-invalid" });
    }
    if (record.phase !== "open" && record.phase !== "paused-local") {
      return frozen({ kind: "rejected", reason: "stream-not-open" });
    }

    const policy = record.lease.bufferPolicy;
    const overEventLimit = approximateBytes > policy.eventApproximateByteLimit;
    const overItemLimit = record.retainedItems >= policy.itemLimit;
    const overByteLimit =
      record.retainedApproximateBytes >
      policy.approximateByteLimit - approximateBytes;
    const paused = record.phase === "paused-local";

    if (paused || overEventLimit || overItemLimit || overByteLimit) {
      if (!this.#recordDrop(record, approximateBytes)) {
        record.gapped = true;
        const effects = this.#beginClose(record, "counter-exhausted");
        return frozen({
          effects,
          kind: "failed-closed",
          reason: "counter-exhausted",
          snapshot: this.#snapshot(record),
        });
      }
      if (policy.overflow === "pause-local") record.phase = "paused-local";
      return frozen({
        kind: "dropped",
        reason: paused
          ? "local-pause"
          : overEventLimit
            ? "event-too-large"
            : "total-capacity",
        snapshot: this.#snapshot(record),
      });
    }

    if (record.nextOrdinal >= this.#maximumAccountingValue) {
      record.gapped = true;
      const effects = this.#beginClose(record, "counter-exhausted");
      return frozen({
        effects,
        kind: "failed-closed",
        reason: "ordinal-exhausted",
        snapshot: this.#snapshot(record),
      });
    }

    record.nextOrdinal += 1;
    record.retainedItems += 1;
    record.retainedApproximateBytes += approximateBytes;
    const token = frozen({
      epochId: record.lease.epochId,
      ordinal: record.nextOrdinal,
      streamId: record.lease.streamId,
    }) as StreamEventToken;
    record.eventTokens.add(token);
    this.#eventRecords.set(token, {
      active: true,
      approximateBytes,
      record,
    });
    return frozen({
      kind: "admitted",
      snapshot: this.#snapshot(record),
      token,
    });
  }

  releaseEvent(token: StreamEventToken): ReleaseStreamEventResult {
    const eventRecord = this.#eventRecords.get(token);
    if (eventRecord === undefined) {
      return frozen({ kind: "ignored", reason: "unknown-token" });
    }
    if (!eventRecord.active) {
      return frozen({ kind: "ignored", reason: "already-released" });
    }

    eventRecord.active = false;
    const record = eventRecord.record;
    record.eventTokens.delete(token);
    record.retainedItems -= 1;
    record.retainedApproximateBytes -= eventRecord.approximateBytes;
    return frozen({ kind: "released", snapshot: this.#snapshot(record) });
  }

  markRetryWaiting(
    ingress: StreamIngressLease,
    current: ContextSnapshot,
    code: ErrorCode,
    cleanupReceipt: StreamCleanupReceipt,
  ): MarkStreamRetryResult {
    const resolved = this.#resolveIngressForRetry(ingress);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (record.closeRequested) {
      return frozen({ kind: "rejected", reason: "stream-closing" });
    }
    if (!contextIsCurrent(record.lease, current)) {
      const cleanupProved = cleanupReceiptMatches(record.lease, cleanupReceipt);
      if (cleanupProved) {
        record.cleanupConfirmed = true;
        record.gapped = true;
        const parsedCode = parseErrorCode(code);
        if (parsedCode.ok) record.lastCode = parsedCode.value;
      }
      const effects = cleanupProved
        ? this.#finishCleanRetryWait(record, "context-revoked")
        : this.#contextRevocationEffects(record);
      return frozen({
        effects,
        kind: "suppressed",
        reason: "stale-context",
        snapshot: this.#snapshot(record),
      });
    }
    if (!cleanupReceiptMatches(record.lease, cleanupReceipt)) {
      return frozen({ kind: "rejected", reason: "receipt-mismatch" });
    }
    record.cleanupConfirmed = true;
    record.gapped = true;
    const parsedCode = parseErrorCode(code);
    if (parsedCode.ok) record.lastCode = parsedCode.value;
    const closeReason = !parsedCode.ok
      ? "invalid-error-code"
      : record.lease.retryPolicy.kind === "never"
        ? "retry-disabled"
        : record.epochNumber >= record.lease.retryPolicy.maximumEpochs
          ? "epoch-limit-reached"
          : undefined;
    if (closeReason !== undefined) {
      const effects = this.#finishCleanRetryWait(record, "retry-not-permitted");
      return frozen({
        effects,
        kind: "closed",
        reason: closeReason,
        snapshot: this.#snapshot(record),
      });
    }

    this.#clearBuffer(record);
    record.phase = "retry-wait";
    record.ingress = undefined;
    this.#terminalIngress.add(ingress);
    return frozen({ kind: "waiting", snapshot: this.#snapshot(record) });
  }

  reconnect(
    lease: StreamLease,
    epochId: StreamEpochId,
    current: ContextSnapshot,
  ): ReconnectStreamResult {
    const resolved = this.#resolveLeaseForReconnect(lease);
    if (resolved.kind === "rejected") return resolved;
    const record = resolved.record;
    if (!contextIsCurrent(record.lease, current)) {
      const effects = this.#contextRevocationEffects(record);
      return frozen({
        effects,
        kind: "suppressed",
        reason: "stale-context",
        snapshot: this.#snapshot(record),
      });
    }
    if (record.lease.retryPolicy.kind === "never") {
      return frozen({ kind: "rejected", reason: "retry-disabled" });
    }
    if (!parseStreamEpochId(epochId).ok) {
      return frozen({ kind: "rejected", reason: "invalid-epoch-id" });
    }
    if (record.phase !== "retry-wait") {
      return frozen({ kind: "rejected", reason: "not-waiting" });
    }
    if (record.epochNumber >= record.lease.retryPolicy.maximumEpochs) {
      return frozen({ kind: "rejected", reason: "epoch-limit-reached" });
    }
    if (this.#seenEpochs.has(epochId)) {
      return frozen({ kind: "rejected", reason: "duplicate-epoch" });
    }
    if (this.#seenEpochs.size >= this.#maximumRetainedEpochs) {
      return frozen({
        kind: "rejected",
        reason: "coordinator-capacity-exhausted",
      });
    }

    const previousLease = record.lease;
    const nextLease = createReconnectedLease(previousLease, epochId);
    if (record.ingress !== undefined) {
      this.#terminalIngress.add(record.ingress);
    }
    record.ingress = undefined;
    record.lease = nextLease;
    record.cleanupConfirmed = false;
    record.epochNumber += 1;
    record.phase = "connecting";
    record.lastCode = undefined;
    this.#seenEpochs.add(epochId);
    this.#terminalLeases.add(previousLease);
    this.#leaseRecords.set(nextLease, record);
    streamDiagnosticLeaseSources.delete(previousLease);
    streamDiagnosticLeaseSources.set(
      nextLease,
      frozen({ context: current, coordinator: this }),
    );
    return frozen({
      kind: "reconnected",
      lease: nextLease,
      snapshot: this.#snapshot(record),
    });
  }

  stop(lease: StreamLease): StopStreamResult {
    return this.#stopWithReason(lease, "user-stop");
  }

  #stopWithReason(
    lease: StreamLease,
    reason: StreamStopReason,
  ): StopStreamResult {
    const record = this.#leaseRecords.get(lease);
    if (record === undefined) {
      return frozen({ kind: "rejected", reason: "unknown-lease" });
    }
    if (record.lease !== lease) {
      return frozen({ kind: "rejected", reason: "lease-obsolete" });
    }
    if (record.closeRequested || record.terminal) {
      return frozen({ kind: "duplicate", snapshot: this.#snapshot(record) });
    }
    if (record.phase === "retry-wait" && record.cleanupConfirmed) {
      const effects = this.#finishCleanRetryWait(record, reason);
      return frozen({
        effects,
        kind: "stopping",
        snapshot: this.#snapshot(record),
      });
    }
    const effects = this.#beginClose(record, reason);
    return frozen({
      effects,
      kind: "stopping",
      snapshot: this.#snapshot(record),
    });
  }

  reconcileOwner(
    ownerId: StreamOwnerId,
    current: ContextSnapshot,
  ): StopStreamResult | Readonly<{ readonly kind: "current" }> {
    const record = this.#byOwner.get(ownerId);
    if (record === undefined || contextIsCurrent(record.lease, current)) {
      return frozen({ kind: "current" });
    }
    return this.#stopWithReason(record.lease, "context-revoked");
  }

  disposeOwner(ownerId: StreamOwnerId):
    | StopStreamResult
    | Readonly<{
        readonly kind: "absent";
      }> {
    const record = this.#byOwner.get(ownerId);
    return record === undefined
      ? frozen({ kind: "absent" })
      : this.#stopWithReason(record.lease, "owner-disposed");
  }

  observeClosed(
    ingress: StreamIngressLease,
    observation: StreamCloseObservation,
  ): ObserveStreamCloseResult {
    const record = this.#ingressRecords.get(ingress);
    if (record === undefined) {
      return frozen({
        kind: "rejected",
        reason: this.#terminalIngress.has(ingress)
          ? "ingress-obsolete"
          : "unknown-ingress",
      });
    }
    if (
      record.ingress !== ingress ||
      !ingressMatchesLease(ingress, record.lease)
    ) {
      return frozen({ kind: "rejected", reason: "ingress-obsolete" });
    }
    if (!streamCloseObservationIsValid(observation)) {
      return frozen({ kind: "rejected", reason: "invalid-observation" });
    }
    if (
      observation.kind === "cleanup-confirmed" &&
      !cleanupReceiptMatches(record.lease, observation.receipt)
    ) {
      return frozen({ kind: "rejected", reason: "receipt-mismatch" });
    }

    const cleanupProved =
      observation.kind === "cleanup-confirmed" ||
      observation.kind === "remote-complete" ||
      (observation.kind === "transport-closed" &&
        record.lease.closeContract === "transport-close");
    if (record.terminal) {
      if (!record.cleanupConfirmed && cleanupProved) {
        record.cleanupConfirmed = true;
        this.#releaseOwnership(record);
        return frozen({
          kind: "cleanup-confirmed",
          snapshot: this.#snapshot(record),
        });
      }
      return frozen({ kind: "duplicate", snapshot: this.#snapshot(record) });
    }

    if (
      observation.kind === "adapter-failed" ||
      observation.kind === "cleanup-timeout" ||
      (observation.kind === "transport-closed" &&
        (!record.closeRequested ||
          record.lease.closeContract !== "transport-close"))
    ) {
      record.gapped = true;
    }
    if (
      observation.kind === "adapter-failed" ||
      observation.kind === "cleanup-timeout"
    ) {
      record.lastCode = observation.code;
    }
    record.cleanupConfirmed = cleanupProved;
    record.phase = cleanupProved ? "closed" : "failed";
    record.terminal = true;
    record.terminalReason = observation.kind;
    this.#clearBuffer(record);
    this.#terminalIngress.add(ingress);
    this.#terminalLeases.add(record.lease);
    if (cleanupProved) this.#releaseOwnership(record);
    return frozen({ kind: "terminal", snapshot: this.#snapshot(record) });
  }

  confirmCleanup(
    lease: StreamLease,
    receipt: StreamCleanupReceipt,
  ): ConfirmStreamCleanupResult {
    const record = this.#leaseRecords.get(lease);
    if (record === undefined) {
      return frozen({ kind: "rejected", reason: "unknown-lease" });
    }
    if (record.lease !== lease) {
      return frozen({ kind: "rejected", reason: "lease-obsolete" });
    }
    if (!cleanupReceiptMatches(record.lease, receipt)) {
      return frozen({ kind: "rejected", reason: "receipt-mismatch" });
    }
    if (record.cleanupConfirmed) {
      return frozen({ kind: "duplicate", snapshot: this.#snapshot(record) });
    }
    if (!record.closeRequested && !record.terminal) {
      return frozen({ kind: "rejected", reason: "cleanup-not-requested" });
    }

    record.cleanupConfirmed = true;
    if (!record.terminal) {
      record.phase = "closed";
      record.terminal = true;
      record.terminalReason = "cleanup-confirmed";
      this.#clearBuffer(record);
      this.#terminalLeases.add(record.lease);
      if (record.ingress !== undefined) {
        this.#terminalIngress.add(record.ingress);
      }
    }
    this.#releaseOwnership(record);
    return frozen({ kind: "confirmed", snapshot: this.#snapshot(record) });
  }

  snapshot(lease: StreamLease): StreamOwnershipSnapshot | undefined {
    const record = this.#leaseRecords.get(lease);
    return record?.lease !== lease ? undefined : this.#snapshot(record);
  }

  get ownedCount(): number {
    return this.#byOwner.size;
  }

  #beginClose(
    record: StreamRecord,
    reason: StreamStopReason,
  ): readonly StreamEffect[] {
    if (record.closeRequested) return Object.freeze([]);
    record.closeRequested = true;
    this.#clearBuffer(record);

    const base = {
      epochId: record.lease.epochId,
      ownerId: record.lease.ownerId,
      reason,
      streamId: record.lease.streamId,
    };
    const effects: StreamEffect[] = [
      { ...base, kind: "discard-protected-buffer" },
      { ...base, kind: "detach-stream" },
    ];

    switch (record.lease.closeContract) {
      case "detach-only":
        record.phase = "detached-unconfirmed";
        break;
      case "transport-close":
        record.phase = "close-requested";
        effects.push({ ...base, kind: "close-transport" });
        break;
      case "subscription-context-cancel":
        record.phase = "close-requested";
        effects.push({ ...base, kind: "cancel-stream-context" });
        break;
      case "upstream-handle-close":
        record.phase = "close-requested";
        effects.push({ ...base, kind: "close-upstream-handle" });
        break;
    }
    effects.push({ ...base, kind: "start-drain" });
    if (record.phase === "close-requested") record.phase = "draining";
    return frozenEffects(effects);
  }

  #finishCleanRetryWait(
    record: StreamRecord,
    reason: StreamStopReason,
  ): readonly StreamEffect[] {
    record.closeRequested = true;
    this.#clearBuffer(record);
    record.phase = "closed";
    record.terminal = true;
    record.terminalReason = "cleanup-confirmed";
    this.#terminalLeases.add(record.lease);
    if (record.ingress !== undefined) {
      this.#terminalIngress.add(record.ingress);
      record.ingress = undefined;
    }
    this.#releaseOwnership(record);
    const base = {
      epochId: record.lease.epochId,
      ownerId: record.lease.ownerId,
      reason,
      streamId: record.lease.streamId,
    };
    return frozenEffects([
      { ...base, kind: "discard-protected-buffer" },
      { ...base, kind: "detach-stream" },
    ]);
  }

  #clearBuffer(record: StreamRecord): void {
    for (const token of record.eventTokens) {
      const eventRecord = this.#eventRecords.get(token);
      if (eventRecord !== undefined) eventRecord.active = false;
    }
    record.eventTokens.clear();
    record.retainedApproximateBytes = 0;
    record.retainedItems = 0;
  }

  #recordDrop(record: StreamRecord, approximateBytes: number): boolean {
    if (
      record.droppedItems >= this.#maximumAccountingValue ||
      record.droppedApproximateBytes >
        this.#maximumAccountingValue - approximateBytes
    ) {
      return false;
    }
    record.droppedItems += 1;
    record.droppedApproximateBytes += approximateBytes;
    record.gapped = true;
    return true;
  }

  #releaseOwnership(record: StreamRecord): void {
    if (this.#byOwner.get(record.lease.ownerId) === record) {
      this.#byOwner.delete(record.lease.ownerId);
    }
    if (this.#byStream.get(record.lease.streamId) === record) {
      this.#byStream.delete(record.lease.streamId);
    }
  }

  #resolveIngress(
    ingress: StreamIngressLease,
  ):
    | Readonly<{ readonly kind: "resolved"; readonly record: StreamRecord }>
    | Extract<StreamTransitionResult, { readonly kind: "rejected" }> {
    const record = this.#ingressRecords.get(ingress);
    if (record === undefined) {
      return frozen({
        kind: "rejected",
        reason: this.#terminalIngress.has(ingress)
          ? "ingress-obsolete"
          : "unknown-ingress",
      });
    }
    if (record.terminal) {
      return frozen({ kind: "rejected", reason: "stream-terminal" });
    }
    if (
      record.ingress !== ingress ||
      !ingressMatchesLease(ingress, record.lease)
    ) {
      return frozen({ kind: "rejected", reason: "ingress-obsolete" });
    }
    return frozen({ kind: "resolved", record });
  }

  #resolveIngressForEvent(
    ingress: StreamIngressLease,
  ):
    | Readonly<{ readonly kind: "resolved"; readonly record: StreamRecord }>
    | Extract<StreamEventAdmissionResult, { readonly kind: "rejected" }> {
    const record = this.#ingressRecords.get(ingress);
    if (record === undefined) {
      return frozen({
        kind: "rejected",
        reason: this.#terminalIngress.has(ingress)
          ? "ingress-obsolete"
          : "unknown-ingress",
      });
    }
    if (record.terminal) {
      return frozen({ kind: "rejected", reason: "stream-terminal" });
    }
    if (
      record.ingress !== ingress ||
      !ingressMatchesLease(ingress, record.lease)
    ) {
      return frozen({ kind: "rejected", reason: "ingress-obsolete" });
    }
    return frozen({ kind: "resolved", record });
  }

  #resolveIngressForRetry(
    ingress: StreamIngressLease,
  ):
    | Readonly<{ readonly kind: "resolved"; readonly record: StreamRecord }>
    | Extract<MarkStreamRetryResult, { readonly kind: "rejected" }> {
    const record = this.#ingressRecords.get(ingress);
    if (record === undefined) {
      return frozen({
        kind: "rejected",
        reason: this.#terminalIngress.has(ingress)
          ? "ingress-obsolete"
          : "unknown-ingress",
      });
    }
    if (record.terminal) {
      return frozen({ kind: "rejected", reason: "stream-terminal" });
    }
    if (
      record.ingress !== ingress ||
      !ingressMatchesLease(ingress, record.lease)
    ) {
      return frozen({ kind: "rejected", reason: "ingress-obsolete" });
    }
    return frozen({ kind: "resolved", record });
  }

  #resolveLease(
    lease: StreamLease,
  ):
    | Readonly<{ readonly kind: "resolved"; readonly record: StreamRecord }>
    | Extract<StreamTransitionResult, { readonly kind: "rejected" }> {
    const record = this.#leaseRecords.get(lease);
    if (record === undefined) {
      return frozen({ kind: "rejected", reason: "unknown-lease" });
    }
    if (record.terminal) {
      return frozen({ kind: "rejected", reason: "stream-terminal" });
    }
    if (record.lease !== lease) {
      return frozen({ kind: "rejected", reason: "lease-obsolete" });
    }
    return frozen({ kind: "resolved", record });
  }

  #resolveLeaseForReconnect(
    lease: StreamLease,
  ):
    | Readonly<{ readonly kind: "resolved"; readonly record: StreamRecord }>
    | Extract<ReconnectStreamResult, { readonly kind: "rejected" }> {
    const record = this.#leaseRecords.get(lease);
    if (record === undefined) {
      return frozen({ kind: "rejected", reason: "unknown-lease" });
    }
    if (record.lease !== lease || this.#terminalLeases.has(lease)) {
      return frozen({ kind: "rejected", reason: "lease-obsolete" });
    }
    return frozen({ kind: "resolved", record });
  }

  #snapshot(record: StreamRecord): StreamOwnershipSnapshot {
    const buffer = frozen({
      approximateByteLimit: record.lease.bufferPolicy.approximateByteLimit,
      droppedApproximateBytes: record.droppedApproximateBytes,
      droppedItems: record.droppedItems,
      eventApproximateByteLimit:
        record.lease.bufferPolicy.eventApproximateByteLimit,
      gapped: record.gapped,
      itemLimit: record.lease.bufferPolicy.itemLimit,
      overflow: record.lease.bufferPolicy.overflow,
      retainedApproximateBytes: record.retainedApproximateBytes,
      retainedItems: record.retainedItems,
    });
    const base = {
      buffer,
      cleanupConfirmed: record.cleanupConfirmed,
      closeContract: record.lease.closeContract,
      contextIdentity: record.lease.contextIdentity,
      epochId: record.lease.epochId,
      epochNumber: record.epochNumber,
      generation: record.lease.generation,
      ingressClaimed: record.ingress !== undefined,
      operation: record.lease.operation,
      ownerId: record.lease.ownerId,
      paramsHash: record.lease.paramsHash,
      phase: record.phase,
      retryPolicy: record.lease.retryPolicy,
      streamId: record.lease.streamId,
    };
    return frozen({
      ...base,
      ...(record.lastCode === undefined ? {} : { lastCode: record.lastCode }),
      ...(record.terminalReason === undefined
        ? {}
        : { terminalReason: record.terminalReason }),
    });
  }

  #staleTransition(
    record: StreamRecord,
  ): Extract<StreamTransitionResult, { readonly kind: "suppressed" }> {
    const effects = this.#contextRevocationEffects(record);
    return frozen({
      effects,
      kind: "suppressed",
      reason: "stale-context",
      snapshot: this.#snapshot(record),
    });
  }

  #contextRevocationEffects(record: StreamRecord): readonly StreamEffect[] {
    return record.phase === "retry-wait" && record.cleanupConfirmed
      ? this.#finishCleanRetryWait(record, "context-revoked")
      : this.#beginClose(record, "context-revoked");
  }
}

const streamOwnershipCoordinatorPrototype =
  StreamOwnershipCoordinator.prototype;
const streamOwnershipSnapshotDescriptor = Reflect.getOwnPropertyDescriptor(
  streamOwnershipCoordinatorPrototype,
  "snapshot",
);
const streamOwnershipSnapshotCandidate: unknown =
  streamOwnershipSnapshotDescriptor?.value;
if (typeof streamOwnershipSnapshotCandidate !== "function") {
  throw new TypeError("The stream ownership snapshot intrinsic is missing.");
}
const streamOwnershipSnapshotIntrinsic = streamOwnershipSnapshotCandidate as (
  this: StreamOwnershipCoordinator,
  lease: StreamLease,
) => StreamOwnershipSnapshot | undefined;

/**
 * Package-internal diagnostic provenance seam.
 *
 * This is intentionally omitted from the package root. It returns one
 * coordinator-owned lifecycle snapshot only when the exact base coordinator,
 * current stream lease, and captured context object are presented together.
 */
export function inspectStreamLifecycleForDiagnostics(
  coordinator: unknown,
  lease: unknown,
  context: unknown,
): StreamOwnershipSnapshot | null {
  if (
    typeof coordinator !== "object" ||
    coordinator === null ||
    !authenticStreamOwnershipCoordinators.has(coordinator)
  ) {
    return null;
  }

  try {
    if (
      Reflect.getPrototypeOf(coordinator) !==
        streamOwnershipCoordinatorPrototype ||
      Reflect.getOwnPropertyDescriptor(coordinator, "snapshot") !== undefined
    ) {
      return null;
    }
  } catch {
    return null;
  }

  if (typeof lease !== "object" || lease === null) return null;
  const source = streamDiagnosticLeaseSources.get(lease);
  if (source?.coordinator !== coordinator || source.context !== context) {
    return null;
  }

  try {
    return (
      Reflect.apply(
        streamOwnershipSnapshotIntrinsic,
        coordinator as StreamOwnershipCoordinator,
        [lease as StreamLease],
      ) ?? null
    );
  } catch {
    return null;
  }
}
