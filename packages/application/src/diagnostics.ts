import {
  bucketDiagnosticApproximateBytes,
  bucketDiagnosticCount,
  bucketDiagnosticDurationMilliseconds,
  diagnosticEventSchemaRevision,
  diagnosticManifestRevision,
  diagnosticMessageCatalogRevision,
  diagnosticNodePseudonymUnavailable,
  diagnosticPolicyRevision,
  diagnosticProtectedDetailUnavailable,
  parseIsoInstant,
  type DiagnosticBuildDetailV1,
  type DiagnosticBuildOutcome,
  type DiagnosticByteBucket,
  type DiagnosticCapacityLossV1,
  type DiagnosticContext,
  type DiagnosticCountBucket,
  type DiagnosticDurationBucket,
  type DiagnosticEventV1,
  type DiagnosticExportAlias,
  type DiagnosticLocalAlias,
  type DiagnosticManifestV1,
  type DiagnosticMessageTemplateId,
  type DiagnosticOccurrence,
  type DiagnosticParameterDetailV1,
  type DiagnosticRequestDetailV1,
  type DiagnosticRequestOutcome,
  type DiagnosticRequestResult,
  type DiagnosticSaturatingCountV1,
  type DiagnosticSeverity,
  type DiagnosticStreamDetailV1,
  type DiagnosticStreamResult,
  type DiagnosticUnavailableContext,
  type ContextSnapshot,
  type IsoInstant,
} from "@defrastudio/domain";

import inspectParameterPreparationForDiagnostics from "./parameter-identity.ts";
import {
  inspectRequestLifecycleForDiagnostics,
  type RequestLifecycleSnapshot,
  type RequestOwnerLease,
  type RequestOutcome,
  type RequestSettlementCoordinator,
} from "./request-settlement.ts";
import inspectStudioBuildResolutionForDiagnostics, {
  type StudioBuildIdentityResolution,
} from "./studio-build-identity.ts";
import {
  inspectStreamLifecycleForDiagnostics,
  type StreamLease,
  type StreamOwnershipCoordinator,
  type StreamOwnershipSnapshot,
} from "./stream-ownership.ts";
import type {
  ParameterPreparationResult,
  PreparedParameterAuthority,
} from "./parameter-identity.ts";

export {
  diagnosticEventSchemaRevision,
  diagnosticManifestRevision,
  diagnosticMessageCatalogRevision,
  diagnosticPolicyRevision,
} from "@defrastudio/domain";

export const defaultDiagnosticEventCapacity = 2_000;
export const maximumDiagnosticEventCapacity = 10_000;
export const defaultDiagnosticRetainedByteCapacity = 2 * 1_024 * 1_024;
export const maximumDiagnosticRetainedByteCapacity = 16 * 1_024 * 1_024;
export const maximumDiagnosticEventCanonicalBytes = 4 * 1_024;
export const defaultDiagnosticAliasCapacity =
  defaultDiagnosticEventCapacity * 2;
export const maximumDiagnosticAliasCapacity =
  maximumDiagnosticEventCapacity * 2;
export const diagnosticTerminalEventReserve = 32;
export const diagnosticTerminalByteReserve = 128 * 1_024;
export const maximumDiagnosticManifestEvents = maximumDiagnosticEventCapacity;
export const maximumDiagnosticManifestBytes =
  maximumDiagnosticRetainedByteCapacity;

export type DiagnosticOccurrenceInput =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{ readonly state: "known"; readonly instant: IsoInstant }>;

export type DiagnosticDurationInput =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{ readonly state: "known"; readonly milliseconds: number }>;

export interface RequestDiagnosticInput {
  readonly coordinator: RequestSettlementCoordinator;
  readonly lease: RequestOwnerLease;
  readonly context: ContextSnapshot;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

export interface StreamDiagnosticInput {
  readonly coordinator: StreamOwnershipCoordinator;
  readonly lease: StreamLease;
  readonly context: ContextSnapshot;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

export interface ParameterDiagnosticInput {
  readonly authority: PreparedParameterAuthority;
  readonly result: ParameterPreparationResult;
  readonly context: ContextSnapshot | null;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

export interface StudioBuildDiagnosticInput {
  readonly resolution: StudioBuildIdentityResolution;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

export interface DiagnosticAuthorityLimits {
  readonly eventCapacity: number;
  readonly retainedByteCapacity: number;
}

export type DiagnosticRecordResult =
  | Readonly<{
      readonly disposition: "retained";
      readonly event: DiagnosticEventV1;
      readonly ok: true;
    }>
  | Readonly<{
      readonly disposition: "rejected";
      readonly ok: false;
      readonly reason:
        | "authority-disposed"
        | "invalid-diagnostic-input"
        | "invalid-source"
        | "event-too-large"
        | "sequence-exhausted"
        | "alias-capacity-exhausted";
    }>
  | Readonly<{
      readonly disposition: "dropped";
      readonly ok: false;
      readonly reason:
        | "terminal-reserve-protected"
        | "event-capacity-exhausted"
        | "byte-capacity-exhausted";
    }>;

export interface DiagnosticAuthoritySnapshot {
  readonly eventSchemaRevision: typeof diagnosticEventSchemaRevision;
  readonly policyRevision: typeof diagnosticPolicyRevision;
  readonly disposed: boolean;
  readonly acceptedEventCount: number;
  readonly retainedCanonicalBytes: number;
  readonly capacityLoss: DiagnosticCapacityLossV1;
  readonly terminalReserve: Readonly<{
    readonly eventSlotsRemain: boolean;
    readonly bytesRemain: boolean;
  }>;
  readonly partial: boolean;
}

export interface DiagnosticDisposeResult {
  readonly alreadyDisposed: boolean;
  readonly releasedEvents: DiagnosticCountBucket;
  readonly releasedCanonicalBytes: DiagnosticByteBucket;
}

export type DiagnosticManifestPreviewResult =
  | Readonly<{
      readonly canonicalByteLength: number;
      readonly manifest: DiagnosticManifestV1;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "authority-disposed" | "export-scope-exhausted";
    }>;

export interface DiagnosticAuthority {
  readonly recordRequest: (
    input: RequestDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordStream: (
    input: StreamDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordParameter: (
    input: ParameterDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordStudioBuild: (
    input: StudioBuildDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly snapshot: () => DiagnosticAuthoritySnapshot;
  readonly previewManifest: () => DiagnosticManifestPreviewResult;
  readonly dispose: () => DiagnosticDisposeResult;
}

export type DiagnosticAuthorityCreation =
  | Readonly<{ readonly authority: DiagnosticAuthority; readonly ok: true }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-diagnostic-options";
    }>;

interface CapturedObservation {
  readonly occurrence: DiagnosticOccurrence;
  readonly duration: DiagnosticDurationBucket;
}

type CandidateContext =
  | Readonly<{
      readonly state: "known";
      readonly source: ContextSnapshot;
      readonly runtime: ContextSnapshot["runtime"];
      readonly environment: ContextSnapshot["profile"]["environment"];
      readonly actorKind: ContextSnapshot["actor"]["kind"];
      readonly apiState: ContextSnapshot["apiContract"]["state"];
      readonly capabilityState: ContextSnapshot["capabilityContract"]["state"];
    }>
  | DiagnosticUnavailableContext;

interface CandidateBase {
  readonly context: CandidateContext;
  readonly correlationSource: object;
  readonly duration: DiagnosticDurationBucket;
  readonly occurrence: DiagnosticOccurrence;
  readonly priority: "ordinary" | "terminal";
  readonly severity: DiagnosticSeverity;
}

type DiagnosticCandidate =
  | (CandidateBase &
      Readonly<{
        readonly event: "request-lifecycle";
        readonly result: DiagnosticRequestResult;
        readonly detail: DiagnosticRequestDetailV1;
      }>)
  | (CandidateBase &
      Readonly<{
        readonly event: "stream-lifecycle";
        readonly result: DiagnosticStreamResult;
        readonly detail: DiagnosticStreamDetailV1;
      }>)
  | (CandidateBase &
      Readonly<{
        readonly event: "parameter-preparation";
        readonly result: "accepted" | "rejected";
        readonly detail: DiagnosticParameterDetailV1;
      }>)
  | (CandidateBase &
      Readonly<{
        readonly event: "studio-build-identity";
        readonly result: "resolved" | "unavailable" | "invalid";
        readonly detail: DiagnosticBuildDetailV1;
      }>);

interface RetainedDiagnosticEvent {
  readonly canonicalByteLength: number;
  readonly event: DiagnosticEventV1;
}

interface MutableSaturatingCount {
  saturated: boolean;
  value: number;
}

type CapacityReason =
  | "terminal-reserve-protected"
  | "event-capacity-exhausted"
  | "byte-capacity-exhausted";

interface ProspectiveAlias {
  readonly alias: DiagnosticLocalAlias;
  readonly commit: () => void;
  readonly isNew: boolean;
}

interface AliasState {
  build: WeakMap<object, DiagnosticLocalAlias>;
  context: WeakMap<object, DiagnosticLocalAlias>;
  parameter: WeakMap<object, DiagnosticLocalAlias>;
  request: WeakMap<object, DiagnosticLocalAlias>;
  stream: WeakMap<object, DiagnosticLocalAlias>;
  buildOrdinal: number;
  contextOrdinal: number;
  parameterOrdinal: number;
  requestOrdinal: number;
  streamOrdinal: number;
}

type ExactRecord = Readonly<Record<string, unknown>>;

function freeze<Value>(value: Value): Readonly<Value> {
  return Object.freeze(value);
}

function inspectExactRecord(
  input: unknown,
  expectedKeys: readonly string[],
): ExactRecord | null {
  return inspectExactRecordVariant(input, [expectedKeys]);
}

function inspectExactRecordVariant(
  input: unknown,
  expectedVariants: readonly (readonly string[])[],
): ExactRecord | null {
  if (typeof input !== "object" || input === null) return null;
  try {
    const prototype = Reflect.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(input);
    if (keys.some((key) => typeof key !== "string")) return null;
    const expectedKeys = expectedVariants.find(
      (variant) =>
        variant.length === keys.length &&
        keys.every((key) => variant.includes(key as string)),
    );
    if (expectedKeys === undefined) return null;
    const values = Object.create(null) as Record<string, unknown>;
    for (const key of expectedKeys) {
      const descriptor = Reflect.getOwnPropertyDescriptor(input, key);
      if (
        descriptor === undefined ||
        !("value" in descriptor) ||
        descriptor.enumerable !== true
      ) {
        return null;
      }
      values[key] = descriptor.value;
    }
    return freeze(values);
  } catch {
    return null;
  }
}

function captureOccurrence(input: unknown): DiagnosticOccurrence | null {
  const record = inspectExactRecordVariant(input, [
    ["state"],
    ["state", "instant"],
  ]);
  if (
    record !== null &&
    Object.keys(record).length === 1 &&
    record["state"] === "unavailable"
  ) {
    return freeze({ state: "unavailable" as const });
  }
  if (record?.["state"] !== "known" || Object.keys(record).length !== 2) {
    return null;
  }
  if (!parseIsoInstant(record["instant"]).ok) return null;
  return freeze({
    state: "known-withheld" as const,
    source: "supplied" as const,
  });
}

function captureDuration(input: unknown): DiagnosticDurationBucket | null {
  const record = inspectExactRecordVariant(input, [
    ["state"],
    ["state", "milliseconds"],
  ]);
  if (
    record !== null &&
    Object.keys(record).length === 1 &&
    record["state"] === "unavailable"
  ) {
    return "unavailable";
  }
  if (record?.["state"] !== "known" || Object.keys(record).length !== 2) {
    return null;
  }
  const bucketed = bucketDiagnosticDurationMilliseconds(record["milliseconds"]);
  return bucketed.ok ? bucketed.value : null;
}

function captureObservation(
  occurrence: unknown,
  duration: unknown,
): CapturedObservation | null {
  const capturedOccurrence = captureOccurrence(occurrence);
  if (capturedOccurrence === null) return null;
  const capturedDuration = captureDuration(duration);
  return capturedDuration === null
    ? null
    : freeze({ occurrence: capturedOccurrence, duration: capturedDuration });
}

function requiredCountBucket(value: number): DiagnosticCountBucket {
  const bucketed = bucketDiagnosticCount(value);
  if (!bucketed.ok) throw new Error("invalid-internal-diagnostic-count");
  return bucketed.value;
}

function requiredByteBucket(value: number): DiagnosticByteBucket {
  const bucketed = bucketDiagnosticApproximateBytes(value);
  if (!bucketed.ok) throw new Error("invalid-internal-diagnostic-bytes");
  return bucketed.value;
}

function createAliasState(): AliasState {
  return {
    build: new WeakMap(),
    context: new WeakMap(),
    parameter: new WeakMap(),
    request: new WeakMap(),
    stream: new WeakMap(),
    buildOrdinal: 0,
    contextOrdinal: 0,
    parameterOrdinal: 0,
    requestOrdinal: 0,
    streamOrdinal: 0,
  };
}

function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const first = value.charCodeAt(index);
    if (first <= 0x7f) {
      bytes += 1;
    } else if (first <= 0x7ff) {
      bytes += 2;
    } else if (first >= 0xd800 && first <= 0xdbff && index + 1 < value.length) {
      const second = value.charCodeAt(index + 1);
      if (second >= 0xdc00 && second <= 0xdfff) {
        bytes += 4;
        index += 1;
      } else {
        bytes += 3;
      }
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

function compactDiagnosticJson(
  value: DiagnosticEventV1 | DiagnosticManifestV1,
): Readonly<{ readonly bytes: number; readonly json: string }> {
  const json = JSON.stringify(value);
  return freeze({ bytes: utf8ByteLength(json), json });
}

function cloneSaturatingCount(
  value: MutableSaturatingCount,
): DiagnosticSaturatingCountV1 {
  return freeze({ value: value.value, saturated: value.saturated });
}

function incrementSaturatingCount(value: MutableSaturatingCount): void {
  if (value.value === Number.MAX_SAFE_INTEGER) {
    value.saturated = true;
    return;
  }
  value.value += 1;
}

function createMutableCounter(): MutableSaturatingCount {
  return { saturated: false, value: 0 };
}

function capacityLossSnapshot(
  counts: Readonly<{
    terminalReserveProtected: MutableSaturatingCount;
    eventCapacityExhausted: MutableSaturatingCount;
    byteCapacityExhausted: MutableSaturatingCount;
  }>,
): DiagnosticCapacityLossV1 {
  return freeze({
    terminalReserveProtected: cloneSaturatingCount(
      counts.terminalReserveProtected,
    ),
    eventCapacityExhausted: cloneSaturatingCount(counts.eventCapacityExhausted),
    byteCapacityExhausted: cloneSaturatingCount(counts.byteCapacityExhausted),
  });
}

function capacityLossExists(loss: DiagnosticCapacityLossV1): boolean {
  return (
    loss.terminalReserveProtected.value > 0 ||
    loss.terminalReserveProtected.saturated ||
    loss.eventCapacityExhausted.value > 0 ||
    loss.eventCapacityExhausted.saturated ||
    loss.byteCapacityExhausted.value > 0 ||
    loss.byteCapacityExhausted.saturated
  );
}

function capacityLossIsSaturated(loss: DiagnosticCapacityLossV1): boolean {
  return (
    loss.terminalReserveProtected.saturated ||
    loss.eventCapacityExhausted.saturated ||
    loss.byteCapacityExhausted.saturated
  );
}

function isDiagnosticRuntime(
  value: unknown,
): value is ContextSnapshot["runtime"] {
  switch (value) {
    case "embedded-same-origin":
    case "hosted-direct":
    case "browser-wasm":
    case "local-companion":
      return true;
    default:
      return false;
  }
}

function isDiagnosticEnvironment(
  value: unknown,
): value is ContextSnapshot["profile"]["environment"] {
  switch (value) {
    case "development":
    case "testing":
    case "staging":
    case "production":
    case "custom":
      return true;
    default:
      return false;
  }
}

function isDiagnosticActorKind(
  value: unknown,
): value is ContextSnapshot["actor"]["kind"] {
  switch (value) {
    case "anonymous":
    case "identified":
    case "unresolved":
      return true;
    default:
      return false;
  }
}

function isDiagnosticEvidenceState(
  value: unknown,
): value is ContextSnapshot["apiContract"]["state"] {
  switch (value) {
    case "known":
    case "absent":
    case "unknown":
    case "unsupported":
    case "not-authorized":
    case "not-applicable":
    case "partial":
    case "stale":
    case "error":
      return true;
    default:
      return false;
  }
}

function isDiagnosticTransactionMode(
  value: unknown,
): value is "read-only" | "read-write" {
  return value === "read-only" || value === "read-write";
}

function isDiagnosticServerBinding(
  value: unknown,
): value is "proved" | "unproved" {
  return value === "proved" || value === "unproved";
}

function captureKnownContext(source: ContextSnapshot): CandidateContext | null {
  let runtime: unknown;
  let environment: unknown;
  let actorKind: unknown;
  let apiState: unknown;
  let capabilityState: unknown;
  try {
    runtime = source.runtime;
    environment = source.profile.environment;
    actorKind = source.actor.kind;
    apiState = source.apiContract.state;
    capabilityState = source.capabilityContract.state;
  } catch {
    return null;
  }
  if (
    !isDiagnosticRuntime(runtime) ||
    !isDiagnosticEnvironment(environment) ||
    !isDiagnosticActorKind(actorKind) ||
    !isDiagnosticEvidenceState(apiState) ||
    !isDiagnosticEvidenceState(capabilityState)
  ) {
    return null;
  }
  return freeze({
    state: "known" as const,
    source,
    runtime,
    environment,
    actorKind,
    apiState,
    capabilityState,
  });
}

function projectKnownContext(
  source: Extract<CandidateContext, { readonly state: "known" }>,
  alias: DiagnosticLocalAlias,
): DiagnosticContext<DiagnosticLocalAlias> {
  return freeze({
    state: "known" as const,
    runtime: source.runtime,
    environment: source.environment,
    actor: freeze({ kind: source.actorKind }),
    contracts: freeze({
      api: freeze({ state: source.apiState }),
      capability: freeze({ state: source.capabilityState }),
    }),
    contextEpoch: alias,
  });
}

function projectRequestOwnership(
  snapshot: RequestLifecycleSnapshot,
): DiagnosticRequestDetailV1["ownership"] {
  return snapshot.ownership.kind === "revoked"
    ? freeze({
        kind: "revoked" as const,
        reason: snapshot.ownership.reason,
      })
    : freeze({ kind: snapshot.ownership.kind });
}

function projectRequestOutcome(
  outcome: RequestOutcome,
): DiagnosticRequestOutcome {
  switch (outcome.kind) {
    case "pending":
    case "completed":
    case "partial":
    case "server-cancelled-proven":
      return freeze({ kind: outcome.kind });
    case "server-failure":
      return freeze({ kind: "server-failure" as const });
    case "detached":
      return freeze({
        kind: "detached" as const,
        reason: outcome.reason,
        remoteOutcome: "unverified" as const,
      });
    case "cancelled-before-dispatch":
      return freeze({
        kind: "cancelled-before-dispatch" as const,
        reason: outcome.reason,
      });
    case "outcome-unknown":
      return freeze({
        kind: "outcome-unknown" as const,
        cause: outcome.cause,
      });
    case "read-failed":
      return freeze({ kind: "read-failed" as const, cause: outcome.cause });
  }
}

function requestResult(outcome: RequestOutcome): DiagnosticRequestResult {
  switch (outcome.kind) {
    case "pending":
      return "pending";
    case "completed":
      return "completed";
    case "partial":
      return "partial";
    case "server-failure":
    case "read-failed":
      return "failed";
    case "cancelled-before-dispatch":
      return "cancelled";
    case "server-cancelled-proven":
      return "cancelled-proven";
    case "detached":
      return "outcome-unverified";
    case "outcome-unknown":
      return "outcome-unknown";
  }
}

function requestSeverity(result: DiagnosticRequestResult): DiagnosticSeverity {
  switch (result) {
    case "pending":
    case "completed":
    case "cancelled-proven":
      return "information";
    case "partial":
    case "cancelled":
    case "outcome-unverified":
      return "warning";
    case "failed":
    case "outcome-unknown":
      return "error";
  }
}

function projectRequestDetail(
  snapshot: RequestLifecycleSnapshot,
): DiagnosticRequestDetailV1 | null {
  let transaction: DiagnosticRequestDetailV1["transaction"];
  if (snapshot.transaction.kind === "none") {
    transaction = freeze({ kind: "none" as const, effect: "none" as const });
  } else {
    const mode: unknown = snapshot.transaction.mode;
    const serverBinding: unknown = snapshot.transaction.serverBinding;
    if (
      !isDiagnosticTransactionMode(mode) ||
      !isDiagnosticServerBinding(serverBinding)
    ) {
      return null;
    }
    transaction = freeze({
      kind: "bound" as const,
      mode,
      serverBinding,
      effect: snapshot.transactionEffect,
    });
  }
  return freeze({
    requestClass: snapshot.requestClass,
    phase: snapshot.phase,
    cancellation: snapshot.cancellation,
    ownership: projectRequestOwnership(snapshot),
    replayPolicy: snapshot.replayPolicy,
    transaction,
    outcome: projectRequestOutcome(snapshot.outcome),
  });
}

function streamResult(
  snapshot: StreamOwnershipSnapshot,
): DiagnosticStreamResult {
  switch (snapshot.phase) {
    case "connecting":
      return "pending";
    case "open":
      return "active";
    case "retry-wait":
      return "retrying-with-gap";
    case "paused-local":
      return "paused-local";
    case "close-requested":
    case "draining":
      return "closing";
    case "detached-unconfirmed":
      return "cleanup-unconfirmed";
    case "closed":
      return snapshot.buffer.gapped ? "closed-with-gap" : "closed";
    case "failed":
      return "failed";
  }
}

function streamSeverity(result: DiagnosticStreamResult): DiagnosticSeverity {
  switch (result) {
    case "failed":
      return "error";
    case "retrying-with-gap":
    case "paused-local":
    case "cleanup-unconfirmed":
    case "closed-with-gap":
      return "warning";
    case "pending":
    case "active":
    case "closing":
    case "closed":
      return "information";
  }
}

function projectStreamDetail(
  snapshot: StreamOwnershipSnapshot,
): DiagnosticStreamDetailV1 {
  return freeze({
    phase: snapshot.phase,
    closeContract: snapshot.closeContract,
    retry:
      snapshot.retryPolicy.kind === "never"
        ? freeze({ kind: "never" as const })
        : freeze({
            kind: "bounded-manual" as const,
            maximumEpochs: requiredCountBucket(
              snapshot.retryPolicy.maximumEpochs,
            ),
          }),
    terminal:
      snapshot.terminalReason === undefined
        ? freeze({ state: "unavailable" as const })
        : freeze({
            state: "known" as const,
            reason: snapshot.terminalReason,
          }),
    cleanupConfirmed: snapshot.cleanupConfirmed,
    ingressClaimed: snapshot.ingressClaimed,
    epochCount: requiredCountBucket(snapshot.epochNumber),
    buffer: freeze({
      overflow: snapshot.buffer.overflow,
      gapped: snapshot.buffer.gapped,
      retainedItems: requiredCountBucket(snapshot.buffer.retainedItems),
      droppedItems: requiredCountBucket(snapshot.buffer.droppedItems),
      retainedApproximateBytes: requiredByteBucket(
        snapshot.buffer.retainedApproximateBytes,
      ),
      droppedApproximateBytes: requiredByteBucket(
        snapshot.buffer.droppedApproximateBytes,
      ),
      itemLimit: requiredCountBucket(snapshot.buffer.itemLimit),
      approximateByteLimit: requiredByteBucket(
        snapshot.buffer.approximateByteLimit,
      ),
      eventApproximateByteLimit: requiredByteBucket(
        snapshot.buffer.eventApproximateByteLimit,
      ),
    }),
  });
}

function messageTemplateFor(
  candidate: DiagnosticCandidate,
): DiagnosticMessageTemplateId {
  switch (candidate.event) {
    case "request-lifecycle":
      return `request-lifecycle:${candidate.result}`;
    case "stream-lifecycle":
      return `stream-lifecycle:${candidate.result}`;
    case "parameter-preparation":
      return `parameter-preparation:${candidate.result}`;
    case "studio-build-identity":
      return `studio-build-identity:${candidate.result}`;
  }
}

function correlationNamespace(
  event: DiagnosticCandidate["event"],
): Exclude<DiagnosticLocalAlias["namespace"], "context"> {
  switch (event) {
    case "request-lifecycle":
      return "request";
    case "stream-lifecycle":
      return "stream";
    case "parameter-preparation":
      return "parameter-result";
    case "studio-build-identity":
      return "build-result";
  }
}

function constructEvent(
  candidate: DiagnosticCandidate,
  sequence: number,
  context: DiagnosticContext<DiagnosticLocalAlias>,
  correlation: DiagnosticLocalAlias,
): DiagnosticEventV1 {
  const common = {
    schemaRevision: diagnosticEventSchemaRevision,
    sequence,
    source: "studio-application" as const,
    priority: candidate.priority,
    severity: candidate.severity,
    occurrence: candidate.occurrence,
    duration: candidate.duration,
    context,
    correlation,
    nodePseudonym: diagnosticNodePseudonymUnavailable,
    messageTemplate: messageTemplateFor(candidate),
    protectedDetail: diagnosticProtectedDetailUnavailable,
  };
  switch (candidate.event) {
    case "request-lifecycle":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "request-lifecycle" as const,
        source: common.source,
        operation: "request" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: candidate.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: candidate.detail,
      });
    case "stream-lifecycle":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "stream-lifecycle" as const,
        source: common.source,
        operation: "stream" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: candidate.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: candidate.detail,
      });
    case "parameter-preparation":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "parameter-preparation" as const,
        source: common.source,
        operation: "parameter-preparation" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: candidate.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: candidate.detail,
      });
    case "studio-build-identity":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "studio-build-identity" as const,
        source: common.source,
        operation: "studio-build" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: candidate.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: candidate.detail,
      });
  }
}

type CandidateProjection =
  | Readonly<{ readonly candidate: DiagnosticCandidate; readonly ok: true }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-diagnostic-input" | "invalid-source";
    }>;

function invalidProjection(
  reason: "invalid-diagnostic-input" | "invalid-source",
): CandidateProjection {
  return freeze({ ok: false as const, reason });
}

function projectRequestCandidate(input: unknown): CandidateProjection {
  const record = inspectExactRecord(input, [
    "coordinator",
    "lease",
    "context",
    "occurrence",
    "duration",
  ]);
  if (record === null) return invalidProjection("invalid-diagnostic-input");
  const observation = captureObservation(
    record["occurrence"],
    record["duration"],
  );
  if (observation === null) {
    return invalidProjection("invalid-diagnostic-input");
  }
  const snapshot = inspectRequestLifecycleForDiagnostics(
    record["coordinator"],
    record["lease"],
    record["context"],
  );
  if (
    snapshot === null ||
    typeof record["lease"] !== "object" ||
    record["lease"] === null
  ) {
    return invalidProjection("invalid-source");
  }
  const context = captureKnownContext(record["context"] as ContextSnapshot);
  if (context === null) return invalidProjection("invalid-source");
  const result = requestResult(snapshot.outcome);
  const detail = projectRequestDetail(snapshot);
  if (detail === null) return invalidProjection("invalid-source");
  return freeze({
    ok: true as const,
    candidate: freeze({
      event: "request-lifecycle" as const,
      context,
      correlationSource: record["lease"],
      duration: observation.duration,
      occurrence: observation.occurrence,
      priority: snapshot.phase === "terminal" ? "terminal" : "ordinary",
      severity: requestSeverity(result),
      result,
      detail,
    }),
  });
}

function projectStreamCandidate(input: unknown): CandidateProjection {
  const record = inspectExactRecord(input, [
    "coordinator",
    "lease",
    "context",
    "occurrence",
    "duration",
  ]);
  if (record === null) return invalidProjection("invalid-diagnostic-input");
  const observation = captureObservation(
    record["occurrence"],
    record["duration"],
  );
  if (observation === null) {
    return invalidProjection("invalid-diagnostic-input");
  }
  const snapshot = inspectStreamLifecycleForDiagnostics(
    record["coordinator"],
    record["lease"],
    record["context"],
  );
  if (
    snapshot === null ||
    typeof record["lease"] !== "object" ||
    record["lease"] === null
  ) {
    return invalidProjection("invalid-source");
  }
  const context = captureKnownContext(record["context"] as ContextSnapshot);
  if (context === null) return invalidProjection("invalid-source");
  const result = streamResult(snapshot);
  return freeze({
    ok: true as const,
    candidate: freeze({
      event: "stream-lifecycle" as const,
      context,
      correlationSource: record["lease"],
      duration: observation.duration,
      occurrence: observation.occurrence,
      priority:
        snapshot.phase === "detached-unconfirmed" ||
        snapshot.phase === "closed" ||
        snapshot.phase === "failed"
          ? "terminal"
          : "ordinary",
      severity: streamSeverity(result),
      result,
      detail: projectStreamDetail(snapshot),
    }),
  });
}

function projectParameterCandidate(input: unknown): CandidateProjection {
  const record = inspectExactRecord(input, [
    "authority",
    "result",
    "context",
    "occurrence",
    "duration",
  ]);
  if (record === null) return invalidProjection("invalid-diagnostic-input");
  const observation = captureObservation(
    record["occurrence"],
    record["duration"],
  );
  if (observation === null) {
    return invalidProjection("invalid-diagnostic-input");
  }
  const inspection = inspectParameterPreparationForDiagnostics(
    record["authority"],
    record["result"],
    record["context"],
  );
  if (
    inspection === null ||
    typeof record["result"] !== "object" ||
    record["result"] === null
  ) {
    return invalidProjection("invalid-source");
  }
  const accepted = inspection.outcome.kind === "accepted";
  const detail: DiagnosticParameterDetailV1 = freeze({
    outcome: accepted
      ? freeze({
          kind: "accepted" as const,
          canonicalizationRevision: inspection.outcome.canonicalizationRevision,
          canonicalBytes: requiredByteBucket(
            inspection.outcome.canonicalByteLength,
          ),
          valueNodes: requiredCountBucket(inspection.outcome.valueNodeCount),
        })
      : freeze({
          kind: "rejected" as const,
          reason: inspection.outcome.reason,
        }),
    authority: freeze({
      state: inspection.authority.disposed ? "disposed" : "active",
      activeIdentities: requiredCountBucket(
        inspection.authority.activeIdentities,
      ),
      retainedCanonicalBytes: requiredByteBucket(
        inspection.authority.retainedCanonicalBytes,
      ),
      pendingProviderWork: "unobserved" as const,
    }),
  });
  const unavailableReason: DiagnosticUnavailableContext["reason"] =
    inspection.outcome.kind === "rejected" &&
    inspection.outcome.reason === "invalid-context"
      ? "invalid-source-context"
      : "source-context-not-captured";
  const context: CandidateContext | null =
    inspection.context === null
      ? freeze({ state: "unavailable" as const, reason: unavailableReason })
      : captureKnownContext(inspection.context);
  if (context === null) return invalidProjection("invalid-source");
  return freeze({
    ok: true as const,
    candidate: freeze({
      event: "parameter-preparation" as const,
      context,
      correlationSource: record["result"],
      duration: observation.duration,
      occurrence: observation.occurrence,
      priority: "terminal" as const,
      severity: accepted ? "information" : "warning",
      result: accepted ? "accepted" : "rejected",
      detail,
    }),
  });
}

function cloneBuildOutcome(
  outcome: DiagnosticBuildOutcome,
): DiagnosticBuildOutcome {
  switch (outcome.kind) {
    case "resolved":
      return freeze({
        kind: "resolved" as const,
        product: "defrastudio" as const,
        productVersion: freeze({ state: "known-withheld" as const }),
        artifact: outcome.artifact,
        channel: outcome.channel,
        contractRevision: outcome.contractRevision,
        evidenceStrength: "self-reported-structural" as const,
        releaseEvidenceComplete: outcome.releaseEvidenceComplete,
        releaseEvidenceGaps: freeze([...outcome.releaseEvidenceGaps]),
      });
    case "unavailable":
      return freeze({ kind: "unavailable" as const, reason: outcome.reason });
    case "invalid":
      return freeze({ kind: "invalid" as const, reason: outcome.reason });
  }
}

function projectStudioBuildCandidate(input: unknown): CandidateProjection {
  const record = inspectExactRecord(input, [
    "resolution",
    "occurrence",
    "duration",
  ]);
  if (record === null) return invalidProjection("invalid-diagnostic-input");
  const observation = captureObservation(
    record["occurrence"],
    record["duration"],
  );
  if (observation === null) {
    return invalidProjection("invalid-diagnostic-input");
  }
  const inspection = inspectStudioBuildResolutionForDiagnostics(
    record["resolution"],
  );
  if (
    inspection === null ||
    typeof record["resolution"] !== "object" ||
    record["resolution"] === null
  ) {
    return invalidProjection("invalid-source");
  }
  const outcome = cloneBuildOutcome(inspection.outcome);
  const severity: DiagnosticSeverity =
    outcome.kind === "invalid"
      ? "error"
      : outcome.kind === "unavailable" || !outcome.releaseEvidenceComplete
        ? "warning"
        : "information";
  return freeze({
    ok: true as const,
    candidate: freeze({
      event: "studio-build-identity" as const,
      context: freeze({
        state: "unavailable" as const,
        reason: "source-has-no-context" as const,
      }),
      correlationSource: record["resolution"],
      duration: observation.duration,
      occurrence: observation.occurrence,
      priority: "terminal" as const,
      severity,
      result: outcome.kind,
      detail: freeze({ outcome }),
    }),
  });
}

function aliasMap(
  state: AliasState,
  namespace: DiagnosticLocalAlias["namespace"],
): WeakMap<object, DiagnosticLocalAlias> {
  switch (namespace) {
    case "context":
      return state.context;
    case "request":
      return state.request;
    case "stream":
      return state.stream;
    case "parameter-result":
      return state.parameter;
    case "build-result":
      return state.build;
  }
}

function currentAliasOrdinal(
  state: AliasState,
  namespace: DiagnosticLocalAlias["namespace"],
): number {
  switch (namespace) {
    case "context":
      return state.contextOrdinal;
    case "request":
      return state.requestOrdinal;
    case "stream":
      return state.streamOrdinal;
    case "parameter-result":
      return state.parameterOrdinal;
    case "build-result":
      return state.buildOrdinal;
  }
}

function setAliasOrdinal(
  state: AliasState,
  namespace: DiagnosticLocalAlias["namespace"],
  value: number,
): void {
  switch (namespace) {
    case "context":
      state.contextOrdinal = value;
      return;
    case "request":
      state.requestOrdinal = value;
      return;
    case "stream":
      state.streamOrdinal = value;
      return;
    case "parameter-result":
      state.parameterOrdinal = value;
      return;
    case "build-result":
      state.buildOrdinal = value;
  }
}

function prospectiveAlias(
  state: AliasState,
  namespace: DiagnosticLocalAlias["namespace"],
  source: object,
): ProspectiveAlias | null {
  const map = aliasMap(state, namespace);
  const existing = map.get(source);
  if (existing !== undefined) {
    return freeze({ alias: existing, commit: () => undefined, isNew: false });
  }
  const current = currentAliasOrdinal(state, namespace);
  if (current >= Number.MAX_SAFE_INTEGER) return null;
  const ordinal = current + 1;
  const alias = freeze({ namespace, ordinal });
  return freeze({
    alias,
    isNew: true,
    commit: (): void => {
      map.set(source, alias);
      setAliasOrdinal(state, namespace, ordinal);
    },
  });
}

interface ExportAliasState {
  readonly aliases: Map<DiagnosticLocalAlias, DiagnosticExportAlias>;
  readonly ordinals: Record<DiagnosticLocalAlias["namespace"], number>;
  readonly scope: number;
}

function createExportAliasState(scope: number): ExportAliasState {
  return {
    aliases: new Map(),
    ordinals: {
      context: 0,
      request: 0,
      stream: 0,
      "parameter-result": 0,
      "build-result": 0,
    },
    scope,
  };
}

function exportAlias(
  state: ExportAliasState,
  local: DiagnosticLocalAlias,
): DiagnosticExportAlias {
  const existing = state.aliases.get(local);
  if (existing !== undefined) return existing;
  const ordinal = state.ordinals[local.namespace] + 1;
  state.ordinals[local.namespace] = ordinal;
  const alias = freeze({
    scope: state.scope,
    namespace: local.namespace,
    ordinal,
  });
  state.aliases.set(local, alias);
  return alias;
}

function exportContext(
  context: DiagnosticContext<DiagnosticLocalAlias>,
  aliases: ExportAliasState,
): DiagnosticContext<DiagnosticExportAlias> {
  if (context.state === "unavailable") {
    return freeze({ state: "unavailable" as const, reason: context.reason });
  }
  return freeze({
    state: "known" as const,
    runtime: context.runtime,
    environment: context.environment,
    actor: freeze({ kind: context.actor.kind }),
    contracts: freeze({
      api: freeze({ state: context.contracts.api.state }),
      capability: freeze({ state: context.contracts.capability.state }),
    }),
    contextEpoch: exportAlias(aliases, context.contextEpoch),
  });
}

function cloneRequestDiagnosticOutcome(
  outcome: DiagnosticRequestOutcome,
): DiagnosticRequestOutcome {
  switch (outcome.kind) {
    case "pending":
    case "completed":
    case "partial":
    case "server-failure":
    case "server-cancelled-proven":
      return freeze({ kind: outcome.kind });
    case "detached":
      return freeze({
        kind: "detached" as const,
        reason: outcome.reason,
        remoteOutcome: "unverified" as const,
      });
    case "cancelled-before-dispatch":
      return freeze({
        kind: "cancelled-before-dispatch" as const,
        reason: outcome.reason,
      });
    case "outcome-unknown":
      return freeze({
        kind: "outcome-unknown" as const,
        cause: outcome.cause,
      });
    case "read-failed":
      return freeze({ kind: "read-failed" as const, cause: outcome.cause });
  }
}

function cloneRequestDetail(
  detail: DiagnosticRequestDetailV1,
): DiagnosticRequestDetailV1 {
  return freeze({
    requestClass: detail.requestClass,
    phase: detail.phase,
    cancellation: detail.cancellation,
    ownership:
      detail.ownership.kind === "revoked"
        ? freeze({
            kind: "revoked" as const,
            reason: detail.ownership.reason,
          })
        : freeze({ kind: detail.ownership.kind }),
    replayPolicy: detail.replayPolicy,
    transaction:
      detail.transaction.kind === "none"
        ? freeze({ kind: "none" as const, effect: "none" as const })
        : freeze({
            kind: "bound" as const,
            mode: detail.transaction.mode,
            serverBinding: detail.transaction.serverBinding,
            effect: detail.transaction.effect,
          }),
    outcome: cloneRequestDiagnosticOutcome(detail.outcome),
  });
}

function cloneStreamDetail(
  detail: DiagnosticStreamDetailV1,
): DiagnosticStreamDetailV1 {
  return freeze({
    phase: detail.phase,
    closeContract: detail.closeContract,
    retry:
      detail.retry.kind === "never"
        ? freeze({ kind: "never" as const })
        : freeze({
            kind: "bounded-manual" as const,
            maximumEpochs: detail.retry.maximumEpochs,
          }),
    terminal:
      detail.terminal.state === "unavailable"
        ? freeze({ state: "unavailable" as const })
        : freeze({
            state: "known" as const,
            reason: detail.terminal.reason,
          }),
    cleanupConfirmed: detail.cleanupConfirmed,
    ingressClaimed: detail.ingressClaimed,
    epochCount: detail.epochCount,
    buffer: freeze({
      overflow: detail.buffer.overflow,
      gapped: detail.buffer.gapped,
      retainedItems: detail.buffer.retainedItems,
      droppedItems: detail.buffer.droppedItems,
      retainedApproximateBytes: detail.buffer.retainedApproximateBytes,
      droppedApproximateBytes: detail.buffer.droppedApproximateBytes,
      itemLimit: detail.buffer.itemLimit,
      approximateByteLimit: detail.buffer.approximateByteLimit,
      eventApproximateByteLimit: detail.buffer.eventApproximateByteLimit,
    }),
  });
}

function cloneParameterDetail(
  detail: DiagnosticParameterDetailV1,
): DiagnosticParameterDetailV1 {
  return freeze({
    outcome:
      detail.outcome.kind === "accepted"
        ? freeze({
            kind: "accepted" as const,
            canonicalizationRevision: detail.outcome.canonicalizationRevision,
            canonicalBytes: detail.outcome.canonicalBytes,
            valueNodes: detail.outcome.valueNodes,
          })
        : freeze({
            kind: "rejected" as const,
            reason: detail.outcome.reason,
          }),
    authority: freeze({
      state: detail.authority.state,
      activeIdentities: detail.authority.activeIdentities,
      retainedCanonicalBytes: detail.authority.retainedCanonicalBytes,
      pendingProviderWork: "unobserved" as const,
    }),
  });
}

function cloneBuildDetail(
  detail: DiagnosticBuildDetailV1,
): DiagnosticBuildDetailV1 {
  return freeze({ outcome: cloneBuildOutcome(detail.outcome) });
}

function exportEvent(
  source: DiagnosticEventV1,
  sequence: number,
  aliases: ExportAliasState,
): DiagnosticEventV1<DiagnosticExportAlias> {
  const context = exportContext(source.context, aliases);
  const correlation = exportAlias(aliases, source.correlation);
  const common = {
    schemaRevision: diagnosticEventSchemaRevision,
    sequence,
    source: "studio-application" as const,
    priority: source.priority,
    severity: source.severity,
    occurrence:
      source.occurrence.state === "unavailable"
        ? freeze({ state: "unavailable" as const })
        : freeze({
            state: "known-withheld" as const,
            source: "supplied" as const,
          }),
    duration: source.duration,
    context,
    correlation,
    nodePseudonym: diagnosticNodePseudonymUnavailable,
    messageTemplate: source.messageTemplate,
    protectedDetail: diagnosticProtectedDetailUnavailable,
  };
  switch (source.event) {
    case "request-lifecycle":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "request-lifecycle" as const,
        source: common.source,
        operation: "request" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: source.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: cloneRequestDetail(source.detail),
      });
    case "stream-lifecycle":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "stream-lifecycle" as const,
        source: common.source,
        operation: "stream" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: source.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: cloneStreamDetail(source.detail),
      });
    case "parameter-preparation":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "parameter-preparation" as const,
        source: common.source,
        operation: "parameter-preparation" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: source.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: cloneParameterDetail(source.detail),
      });
    case "studio-build-identity":
      return freeze({
        schemaRevision: common.schemaRevision,
        sequence: common.sequence,
        event: "studio-build-identity" as const,
        source: common.source,
        operation: "studio-build" as const,
        priority: common.priority,
        severity: common.severity,
        occurrence: common.occurrence,
        duration: common.duration,
        context: common.context,
        correlation: common.correlation,
        nodePseudonym: common.nodePseudonym,
        result: source.result,
        messageTemplate: common.messageTemplate,
        protectedDetail: common.protectedDetail,
        detail: cloneBuildDetail(source.detail),
      });
  }
}

function buildManifest(
  retained: readonly RetainedDiagnosticEvent[],
  includedCount: number,
  scope: number,
  capacityDropped: DiagnosticCapacityLossV1,
): DiagnosticManifestV1 {
  const aliases = createExportAliasState(scope);
  const events = freeze(
    retained
      .slice(0, includedCount)
      .map((entry, index) => exportEvent(entry.event, index + 1, aliases)),
  );
  const truncatedEventCount = retained.length - events.length;
  const gappedEventCount = events.reduce(
    (count, event) =>
      event.event === "stream-lifecycle" &&
      (event.detail.buffer.gapped ||
        event.result === "retrying-with-gap" ||
        event.result === "closed-with-gap")
        ? count + 1
        : count,
    0,
  );
  const capacityGapped = capacityLossExists(capacityDropped);
  const gapped =
    gappedEventCount > 0 || truncatedEventCount > 0 || capacityGapped;
  return freeze({
    manifestRevision: diagnosticManifestRevision,
    eventSchemaRevision: diagnosticEventSchemaRevision,
    policyRevision: diagnosticPolicyRevision,
    messageCatalogRevision: diagnosticMessageCatalogRevision,
    source: freeze({
      product: "defrastudio" as const,
      evidenceStrength: "self-reported" as const,
    }),
    scope: freeze({ ordinal: scope, correlation: "re-aliased" as const }),
    occurrence: freeze({ state: "unavailable" as const }),
    summary: freeze({
      retainedEventCount: retained.length,
      includedEventCount: events.length,
      truncatedEventCount,
      gappedEventCount,
      capacityDropped,
      saturated: capacityLossIsSaturated(capacityDropped),
      partial: gapped || events.length > 0,
      gapped,
    }),
    privacy: freeze({
      posture: "safe-default-only" as const,
      absoluteSecretsIncluded: false as const,
      protectedContentIncluded: false as const,
      rawDetailIncluded: false as const,
      plainDigestsIncluded: false as const,
      stableIdentifiersIncluded: false as const,
      exactOccurrencesIncluded: false as const,
    }),
    transforms: freeze([
      "schema-projection",
      "numeric-bucketing",
      "catalog-message-id",
      "correlation-realias",
      "exact-occurrence-omission",
      "protected-content-omission",
    ] as const),
    events,
  });
}

function fitManifest(
  retained: readonly RetainedDiagnosticEvent[],
  scope: number,
  capacityDropped: DiagnosticCapacityLossV1,
  byteLimit: number,
): Readonly<{
  readonly canonicalByteLength: number;
  readonly manifest: DiagnosticManifestV1;
}> {
  const maximumIncluded = Math.min(
    retained.length,
    maximumDiagnosticManifestEvents,
  );
  let selected = buildManifest(
    retained,
    maximumIncluded,
    scope,
    capacityDropped,
  );
  let encoded = compactDiagnosticJson(selected);
  if (encoded.bytes <= byteLimit) {
    return freeze({ canonicalByteLength: encoded.bytes, manifest: selected });
  }
  let low = 0;
  let high = maximumIncluded - 1;
  let best = buildManifest(retained, 0, scope, capacityDropped);
  let bestBytes = compactDiagnosticJson(best).bytes;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    selected = buildManifest(retained, middle, scope, capacityDropped);
    encoded = compactDiagnosticJson(selected);
    if (encoded.bytes <= byteLimit) {
      best = selected;
      bestBytes = encoded.bytes;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return freeze({ canonicalByteLength: bestBytes, manifest: best });
}

interface InternalAuthorityConfiguration {
  readonly eventCanonicalByteLimit: number;
  readonly initialCapacityLoss: DiagnosticCapacityLossV1;
  readonly initialExportScope: number;
  readonly limits: DiagnosticAuthorityLimits;
  readonly manifestCanonicalByteLimit: number;
}

export interface DiagnosticAuthorityTestOptions {
  readonly eventCanonicalByteLimit?: number;
  readonly initialCapacityLoss?: DiagnosticCapacityLossV1;
  readonly initialExportScope?: number;
  readonly limits?: DiagnosticAuthorityLimits;
  readonly manifestCanonicalByteLimit?: number;
}

function zeroCapacityLoss(): DiagnosticCapacityLossV1 {
  return freeze({
    terminalReserveProtected: freeze({ value: 0, saturated: false }),
    eventCapacityExhausted: freeze({ value: 0, saturated: false }),
    byteCapacityExhausted: freeze({ value: 0, saturated: false }),
  });
}

function captureLimits(input: unknown): DiagnosticAuthorityLimits | null {
  if (input === undefined) {
    return freeze({
      eventCapacity: defaultDiagnosticEventCapacity,
      retainedByteCapacity: defaultDiagnosticRetainedByteCapacity,
    });
  }
  const record = inspectExactRecord(input, [
    "eventCapacity",
    "retainedByteCapacity",
  ]);
  if (record === null) return null;
  const eventCapacity = record["eventCapacity"];
  const retainedByteCapacity = record["retainedByteCapacity"];
  if (
    typeof eventCapacity !== "number" ||
    !Number.isSafeInteger(eventCapacity) ||
    eventCapacity < diagnosticTerminalEventReserve ||
    eventCapacity > maximumDiagnosticEventCapacity ||
    typeof retainedByteCapacity !== "number" ||
    !Number.isSafeInteger(retainedByteCapacity) ||
    retainedByteCapacity < diagnosticTerminalByteReserve ||
    retainedByteCapacity > maximumDiagnosticRetainedByteCapacity
  ) {
    return null;
  }
  return freeze({ eventCapacity, retainedByteCapacity });
}

function validSaturatingCount(input: DiagnosticSaturatingCountV1): boolean {
  return (
    Number.isSafeInteger(input.value) &&
    input.value >= 0 &&
    typeof input.saturated === "boolean"
  );
}

function validCapacityLoss(input: DiagnosticCapacityLossV1): boolean {
  return (
    validSaturatingCount(input.terminalReserveProtected) &&
    validSaturatingCount(input.eventCapacityExhausted) &&
    validSaturatingCount(input.byteCapacityExhausted)
  );
}

function mutableCapacityLoss(seed: DiagnosticCapacityLossV1): {
  terminalReserveProtected: MutableSaturatingCount;
  eventCapacityExhausted: MutableSaturatingCount;
  byteCapacityExhausted: MutableSaturatingCount;
} {
  return {
    terminalReserveProtected: {
      value: seed.terminalReserveProtected.value,
      saturated: seed.terminalReserveProtected.saturated,
    },
    eventCapacityExhausted: {
      value: seed.eventCapacityExhausted.value,
      saturated: seed.eventCapacityExhausted.saturated,
    },
    byteCapacityExhausted: {
      value: seed.byteCapacityExhausted.value,
      saturated: seed.byteCapacityExhausted.saturated,
    },
  };
}

function createAuthorityFromConfiguration(
  configuration: InternalAuthorityConfiguration,
): DiagnosticAuthorityCreation {
  const { limits } = configuration;
  let disposed = false;
  let retained: RetainedDiagnosticEvent[] = [];
  let retainedCanonicalBytes = 0;
  let aliasState = createAliasState();
  let aliasCount = 0;
  let exportScope = configuration.initialExportScope;
  let capacityCounts = mutableCapacityLoss(configuration.initialCapacityLoss);
  const authorityIsDisposed = (): boolean => disposed;

  const rejected = (
    reason: Extract<
      DiagnosticRecordResult,
      { readonly disposition: "rejected" }
    >["reason"],
  ): DiagnosticRecordResult =>
    freeze({ disposition: "rejected" as const, ok: false as const, reason });

  const dropped = (reason: CapacityReason): DiagnosticRecordResult => {
    switch (reason) {
      case "terminal-reserve-protected":
        incrementSaturatingCount(capacityCounts.terminalReserveProtected);
        break;
      case "event-capacity-exhausted":
        incrementSaturatingCount(capacityCounts.eventCapacityExhausted);
        break;
      case "byte-capacity-exhausted":
        incrementSaturatingCount(capacityCounts.byteCapacityExhausted);
        break;
    }
    return freeze({
      disposition: "dropped" as const,
      ok: false as const,
      reason,
    });
  };

  const admit = (candidate: DiagnosticCandidate): DiagnosticRecordResult => {
    if (retained.length >= Number.MAX_SAFE_INTEGER) {
      return rejected("sequence-exhausted");
    }
    const correlation = prospectiveAlias(
      aliasState,
      correlationNamespace(candidate.event),
      candidate.correlationSource,
    );
    if (correlation === null) return rejected("alias-capacity-exhausted");
    const contextAlias =
      candidate.context.state === "known"
        ? prospectiveAlias(aliasState, "context", candidate.context.source)
        : null;
    if (candidate.context.state === "known" && contextAlias === null) {
      return rejected("alias-capacity-exhausted");
    }
    const newAliases =
      (correlation.isNew ? 1 : 0) + (contextAlias?.isNew === true ? 1 : 0);
    const selectedAliasCapacity = Math.min(
      maximumDiagnosticAliasCapacity,
      limits.eventCapacity * 2,
    );
    if (aliasCount + newAliases > selectedAliasCapacity) {
      return rejected("alias-capacity-exhausted");
    }
    const context: DiagnosticContext<DiagnosticLocalAlias> =
      candidate.context.state === "known" && contextAlias !== null
        ? projectKnownContext(candidate.context, contextAlias.alias)
        : freeze({
            state: "unavailable" as const,
            reason: (candidate.context as DiagnosticUnavailableContext).reason,
          });
    const event = constructEvent(
      candidate,
      retained.length + 1,
      context,
      correlation.alias,
    );
    const encoded = compactDiagnosticJson(event);
    if (encoded.bytes > configuration.eventCanonicalByteLimit) {
      return rejected("event-too-large");
    }
    const nextEventCount = retained.length + 1;
    const nextByteCount = retainedCanonicalBytes + encoded.bytes;
    if (
      candidate.priority === "ordinary" &&
      (limits.eventCapacity - nextEventCount < diagnosticTerminalEventReserve ||
        limits.retainedByteCapacity - nextByteCount <
          diagnosticTerminalByteReserve)
    ) {
      return dropped("terminal-reserve-protected");
    }
    if (nextEventCount > limits.eventCapacity) {
      return dropped("event-capacity-exhausted");
    }
    if (nextByteCount > limits.retainedByteCapacity) {
      return dropped("byte-capacity-exhausted");
    }
    correlation.commit();
    contextAlias?.commit();
    aliasCount += newAliases;
    retained.push(freeze({ canonicalByteLength: encoded.bytes, event }));
    retainedCanonicalBytes = nextByteCount;
    return freeze({
      disposition: "retained" as const,
      event,
      ok: true as const,
    });
  };

  const record = (
    input: unknown,
    projector: (value: unknown) => CandidateProjection,
  ): DiagnosticRecordResult => {
    if (authorityIsDisposed()) return rejected("authority-disposed");
    const projection = projector(input);
    if (authorityIsDisposed()) return rejected("authority-disposed");
    return projection.ok
      ? admit(projection.candidate)
      : rejected(projection.reason);
  };

  const authority: DiagnosticAuthority = freeze({
    recordRequest: (input: RequestDiagnosticInput): DiagnosticRecordResult =>
      record(input, projectRequestCandidate),
    recordStream: (input: StreamDiagnosticInput): DiagnosticRecordResult =>
      record(input, projectStreamCandidate),
    recordParameter: (
      input: ParameterDiagnosticInput,
    ): DiagnosticRecordResult => record(input, projectParameterCandidate),
    recordStudioBuild: (
      input: StudioBuildDiagnosticInput,
    ): DiagnosticRecordResult => record(input, projectStudioBuildCandidate),
    snapshot: (): DiagnosticAuthoritySnapshot => {
      const capacityLoss = capacityLossSnapshot(capacityCounts);
      return freeze({
        eventSchemaRevision: diagnosticEventSchemaRevision,
        policyRevision: diagnosticPolicyRevision,
        disposed,
        acceptedEventCount: retained.length,
        retainedCanonicalBytes,
        capacityLoss,
        terminalReserve: freeze({
          eventSlotsRemain:
            !disposed &&
            limits.eventCapacity - retained.length >=
              diagnosticTerminalEventReserve,
          bytesRemain:
            !disposed &&
            limits.retainedByteCapacity - retainedCanonicalBytes >=
              diagnosticTerminalByteReserve,
        }),
        partial: capacityLossExists(capacityLoss),
      });
    },
    previewManifest: (): DiagnosticManifestPreviewResult => {
      if (disposed) {
        return freeze({
          ok: false as const,
          reason: "authority-disposed" as const,
        });
      }
      if (exportScope >= Number.MAX_SAFE_INTEGER) {
        return freeze({
          ok: false as const,
          reason: "export-scope-exhausted" as const,
        });
      }
      const prospectiveScope = exportScope + 1;
      const preview = fitManifest(
        retained,
        prospectiveScope,
        capacityLossSnapshot(capacityCounts),
        configuration.manifestCanonicalByteLimit,
      );
      if (
        preview.canonicalByteLength > configuration.manifestCanonicalByteLimit
      ) {
        throw new Error("diagnostic-manifest-envelope-exceeds-limit");
      }
      exportScope = prospectiveScope;
      return freeze({
        canonicalByteLength: preview.canonicalByteLength,
        manifest: preview.manifest,
        ok: true as const,
      });
    },
    dispose: (): DiagnosticDisposeResult => {
      if (disposed) {
        return freeze({
          alreadyDisposed: true,
          releasedEvents: "zero" as const,
          releasedCanonicalBytes: "zero" as const,
        });
      }
      const releasedEvents = requiredCountBucket(retained.length);
      const releasedCanonicalBytes = requiredByteBucket(retainedCanonicalBytes);
      retained = [];
      retainedCanonicalBytes = 0;
      aliasState = createAliasState();
      aliasCount = 0;
      exportScope = 0;
      capacityCounts = {
        terminalReserveProtected: createMutableCounter(),
        eventCapacityExhausted: createMutableCounter(),
        byteCapacityExhausted: createMutableCounter(),
      };
      disposed = true;
      return freeze({
        alreadyDisposed: false,
        releasedEvents,
        releasedCanonicalBytes,
      });
    },
  });
  return freeze({ authority, ok: true as const });
}

export function createDiagnosticAuthority(
  limits?: DiagnosticAuthorityLimits,
): DiagnosticAuthorityCreation {
  const capturedLimits = captureLimits(limits);
  if (capturedLimits === null) {
    return freeze({
      ok: false as const,
      reason: "invalid-diagnostic-options" as const,
    });
  }
  return createAuthorityFromConfiguration({
    eventCanonicalByteLimit: maximumDiagnosticEventCanonicalBytes,
    initialCapacityLoss: zeroCapacityLoss(),
    initialExportScope: 0,
    limits: capturedLimits,
    manifestCanonicalByteLimit: maximumDiagnosticManifestBytes,
  });
}

function createAuthorityForTests(
  options: DiagnosticAuthorityTestOptions = {},
): DiagnosticAuthorityCreation {
  const limits = captureLimits(options.limits);
  const eventCanonicalByteLimit =
    options.eventCanonicalByteLimit ?? maximumDiagnosticEventCanonicalBytes;
  const manifestCanonicalByteLimit =
    options.manifestCanonicalByteLimit ?? maximumDiagnosticManifestBytes;
  const initialCapacityLoss = options.initialCapacityLoss ?? zeroCapacityLoss();
  const initialExportScope = options.initialExportScope ?? 0;
  if (
    limits === null ||
    !Number.isSafeInteger(eventCanonicalByteLimit) ||
    eventCanonicalByteLimit <= 0 ||
    eventCanonicalByteLimit > maximumDiagnosticEventCanonicalBytes ||
    !Number.isSafeInteger(manifestCanonicalByteLimit) ||
    manifestCanonicalByteLimit <= 0 ||
    manifestCanonicalByteLimit > maximumDiagnosticManifestBytes ||
    !Number.isSafeInteger(initialExportScope) ||
    initialExportScope < 0 ||
    !validCapacityLoss(initialCapacityLoss)
  ) {
    return freeze({
      ok: false as const,
      reason: "invalid-diagnostic-options" as const,
    });
  }
  return createAuthorityFromConfiguration({
    eventCanonicalByteLimit,
    initialCapacityLoss,
    initialExportScope,
    limits,
    manifestCanonicalByteLimit,
  });
}

export const diagnosticInternalsForTests = freeze({
  canonicalJson: (value: DiagnosticEventV1 | DiagnosticManifestV1): string =>
    compactDiagnosticJson(value).json,
  canonicalByteLength: (
    value: DiagnosticEventV1 | DiagnosticManifestV1,
  ): number => compactDiagnosticJson(value).bytes,
  createAuthorityForTests,
});
