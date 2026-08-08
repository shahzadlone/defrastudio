import {
  contextIdentityEquals,
  type ContextIdentity,
  type ContextSnapshot,
} from "@defrastudio/domain";

import {
  inspectCurrentContextPublication,
  type CurrentContextPublication,
} from "./command-authorities.ts";
import type {
  ParameterPreparationFailureReason,
  ParameterPreparationResult,
  PreparedParameterAuthority,
  PreparedParameterIdentity,
  PreparedParameterMetadata,
} from "./parameter-identity.ts";
import type { CanonicalParameterValue } from "./parameter-snapshot-store.ts";

declare const parameterGatewayPortBrand: unique symbol;
declare const parameterGatewayRegistrationBrand: unique symbol;
declare const parameterLifecycleHandleBrand: unique symbol;
declare const currentCommandParameterBrand: unique symbol;
declare const sealedCommandParameterBrand: unique symbol;
declare const parameterSuccessorReservationBrand: unique symbol;
declare const parameterSuccessorPortBrand: unique symbol;

export const maximumParameterLifecycleAssociations = 8_192;

export type ParameterLifecycleReason =
  "parameter-authority-disposed" | "parameter-released";

export interface ParameterLifecycleHandle {
  readonly [parameterLifecycleHandleBrand]: "ParameterLifecycleHandle";
}

export interface ParameterGatewayLifecycleDispatcher {
  readonly revoke: (
    handle: ParameterLifecycleHandle,
    reason: ParameterLifecycleReason,
  ) => void;
}

export interface ParameterGatewayRegistration {
  readonly [parameterGatewayRegistrationBrand]: "ParameterGatewayRegistration";
}

export interface ParameterGatewayPort {
  readonly [parameterGatewayPortBrand]: "ParameterGatewayPort";
}

export interface CurrentCommandParameter {
  readonly [currentCommandParameterBrand]: "CurrentCommandParameter";
}

export interface SealedCommandParameter {
  readonly [sealedCommandParameterBrand]: "SealedCommandParameter";
}

export interface ParameterSuccessorReservation {
  readonly [parameterSuccessorReservationBrand]: "ParameterSuccessorReservation";
}

export interface ParameterSuccessorPort {
  readonly [parameterSuccessorPortBrand]: "ParameterSuccessorPort";
}

export type ParameterGatewayRegistrationFailureReason =
  | "invalid-lifecycle-dispatcher"
  | "invalid-parameter-authority"
  | "parameter-authority-disposed"
  | "parameter-authority-occupied";

export type ParameterGatewayRegistrationResult =
  | Readonly<{
      readonly ok: true;
      readonly registration: ParameterGatewayRegistration;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ParameterGatewayRegistrationFailureReason;
    }>;

export type ParameterGatewayCommitResult =
  | Readonly<{ readonly ok: true; readonly port: ParameterGatewayPort }>
  | Readonly<{ readonly ok: false; readonly reason: "invalid-registration" }>;

export type CurrentCommandParameterFailureReason =
  | ParameterPreparationFailureReason
  | "association-capacity-exhausted"
  | "invalid-current-parameter"
  | "invalid-parameter-gateway"
  | "invalid-publication"
  | "stale-current-parameter";

export type CurrentCommandParameterPreparationResult =
  | Readonly<{
      readonly handle: CurrentCommandParameter;
      readonly lifecycle: ParameterLifecycleHandle;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: CurrentCommandParameterFailureReason;
    }>;

export type CurrentCommandParameterPreparationReservationResult =
  | Readonly<{
      readonly lifecycle: ParameterLifecycleHandle;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: CurrentCommandParameterFailureReason;
    }>;

export type CurrentCommandParameterInspectionResult =
  | Readonly<{
      readonly identity: PreparedParameterIdentity;
      readonly metadata: PreparedParameterMetadata;
      readonly ok: true;
      readonly snapshot: CanonicalParameterValue;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | "invalid-current-parameter"
        | "invalid-parameter-gateway"
        | "invalid-publication"
        | "stale-current-parameter";
    }>;

export type CurrentCommandParameterReleaseResult = Readonly<{
  readonly released: boolean;
}>;

export type CurrentCommandParameterSealResult =
  | Readonly<{
      readonly ok: true;
      readonly sealed: SealedCommandParameter;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | "invalid-current-parameter"
        | "invalid-parameter-gateway"
        | "invalid-publication"
        | "stale-current-parameter";
    }>;

export type ParameterSuccessorReservationResult =
  | Readonly<{
      readonly ok: true;
      readonly reservation: ParameterSuccessorReservation;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | "invalid-lifecycle-dispatcher"
        | "invalid-owner"
        | "invalid-sealed-parameter"
        | "successor-already-reserved";
    }>;

export type ParameterSuccessorCommitResult =
  | Readonly<{
      readonly lifecycle: ParameterLifecycleHandle;
      readonly ok: true;
      readonly port: ParameterSuccessorPort;
      readonly sealed: SealedCommandParameter;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-successor-reservation";
    }>;

interface CapturedDispatcher {
  readonly invoke: ParameterGatewayLifecycleDispatcher["revoke"];
  readonly receiver: ParameterGatewayLifecycleDispatcher;
}

interface PreparedParameterKernelInspection {
  readonly metadata: PreparedParameterMetadata;
  readonly snapshot: CanonicalParameterValue;
}

type PreparedParameterKernelTransfer = PreparedParameterKernelInspection;

interface PreparedParameterKernelReservation {
  readonly __preparedParameterKernelReservation: never;
}

interface PreparedParameterAuthorityKernel {
  readonly cancelPreparation: (
    reservation: PreparedParameterKernelReservation,
  ) => boolean;
  readonly completePreparation: (
    reservation: PreparedParameterKernelReservation,
    parameters: unknown,
  ) => Promise<ParameterPreparationResult>;
  readonly inspect: (
    identity: PreparedParameterIdentity,
    context: ContextSnapshot,
  ) => PreparedParameterKernelInspection | null;
  readonly isDisposed: () => boolean;
  readonly reservePreparation: (context: ContextSnapshot) =>
    | Readonly<{
        readonly ok: true;
        readonly reservation: PreparedParameterKernelReservation;
      }>
    | Readonly<{
        readonly ok: false;
        readonly reason: ParameterPreparationFailureReason;
      }>;
  readonly releaseForCommand: (identity: PreparedParameterIdentity) => boolean;
  readonly transferForCommand: (
    identity: PreparedParameterIdentity,
    context: ContextSnapshot,
  ) => PreparedParameterKernelTransfer | null;
}

interface AuthorityLifecycleRecord {
  readonly associations: Set<ParameterAssociationRecord>;
  readonly authority: PreparedParameterAuthority;
  readonly kernel: PreparedParameterAuthorityKernel;
  registration: GatewayRegistrationRecord | null;
}

interface OwnerRecord {
  readonly associations: Set<ParameterAssociationRecord>;
  readonly dispatcher: CapturedDispatcher;
  disposed: boolean;
  readonly kind: "gateway" | "successor";
}

type ParameterAssociationPhase =
  | "pending-reserved"
  | "pending-preparing"
  | "live"
  | "sealed"
  | "internal-release"
  | "internal-transfer"
  | "external-revocation"
  | "released";

interface ParameterAssociationRecord {
  readonly authority: AuthorityLifecycleRecord;
  readonly context: ContextSnapshot;
  readonly contextIdentity: ContextIdentity;
  currentHandle: CurrentCommandParameter | null;
  identity: PreparedParameterIdentity | null;
  lifecycleHandle: ParameterLifecycleHandle;
  metadata: PreparedParameterMetadata | null;
  owner: OwnerRecord;
  phase: ParameterAssociationPhase;
  preparationReservation: PreparedParameterKernelReservation | null;
  readonly publication: CurrentContextPublication;
  sealedHandle: SealedCommandParameter | null;
  sealedSnapshot: CanonicalParameterValue | undefined;
  successorReservation: SuccessorReservationRecord | null;
}

interface GatewayRegistrationRecord {
  readonly authority: AuthorityLifecycleRecord;
  readonly dispatcher: CapturedDispatcher;
  phase: "reserved" | "committed" | "released";
  port: ParameterGatewayPort | null;
  readonly registration: ParameterGatewayRegistration;
}

interface GatewayPortRecord extends OwnerRecord {
  readonly authority: AuthorityLifecycleRecord;
  readonly kind: "gateway";
  readonly port: ParameterGatewayPort;
}

interface SuccessorPortRecord extends OwnerRecord {
  readonly authority: AuthorityLifecycleRecord;
  readonly kind: "successor";
  readonly port: ParameterSuccessorPort;
}

interface SuccessorReservationRecord {
  readonly association: ParameterAssociationRecord;
  readonly dispatcher: CapturedDispatcher;
  phase: "reserved" | "committed" | "released";
  readonly reservation: ParameterSuccessorReservation;
}

const authorityLifecycleRecords = new WeakMap<
  object,
  AuthorityLifecycleRecord
>();
const gatewayRegistrationRecords = new WeakMap<
  object,
  GatewayRegistrationRecord
>();
const gatewayPortRecords = new WeakMap<object, GatewayPortRecord>();
const successorPortRecords = new WeakMap<object, SuccessorPortRecord>();
const currentParameterRecords = new WeakMap<
  object,
  ParameterAssociationRecord
>();
const sealedParameterRecords = new WeakMap<
  object,
  ParameterAssociationRecord
>();
const lifecycleHandleRecords = new WeakMap<
  object,
  ParameterAssociationRecord
>();
const identityAssociationRecords = new WeakMap<
  object,
  ParameterAssociationRecord
>();
const successorReservationRecords = new WeakMap<
  object,
  SuccessorReservationRecord
>();

function capturedDispatcher(input: unknown): CapturedDispatcher | null {
  if (typeof input !== "object" || input === null) return null;
  try {
    if (Reflect.getPrototypeOf(input) !== Object.prototype) return null;
    const keys = Reflect.ownKeys(input);
    if (keys.length !== 1 || keys[0] !== "revoke") return null;
    const descriptor = Reflect.getOwnPropertyDescriptor(input, "revoke");
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      !descriptor.enumerable ||
      typeof descriptor.value !== "function"
    ) {
      return null;
    }
    return Object.freeze({
      invoke: descriptor.value as ParameterGatewayLifecycleDispatcher["revoke"],
      receiver: input as ParameterGatewayLifecycleDispatcher,
    });
  } catch {
    return null;
  }
}

function contextMatches(
  left: ContextIdentity,
  right: ContextIdentity,
): boolean {
  try {
    return contextIdentityEquals(left, right);
  } catch {
    return false;
  }
}

function inspectExactCurrentPublication(
  publication: unknown,
  context: ContextSnapshot,
): Readonly<{
  readonly identity: ContextIdentity;
  readonly publication: CurrentContextPublication;
}> | null {
  const inspection = inspectCurrentContextPublication(publication);
  if (inspection?.context !== context) return null;
  return Object.freeze({
    identity: inspection.identity,
    publication: publication as CurrentContextPublication,
  });
}

function invokeRevocation(
  owner: OwnerRecord,
  lifecycle: ParameterLifecycleHandle,
  reason: ParameterLifecycleReason,
): void {
  try {
    Reflect.apply(owner.dispatcher.invoke, owner.dispatcher.receiver, [
      lifecycle,
      reason,
    ]);
  } catch {
    // The package-private dispatcher is required to be total. Containment here
    // preserves public parameter release/disposal even if trusted code regresses.
  }
}

function unlinkAssociation(record: ParameterAssociationRecord): void {
  record.authority.associations.delete(record);
  record.owner.associations.delete(record);
  lifecycleHandleRecords.delete(record.lifecycleHandle);
  if (record.currentHandle !== null) {
    currentParameterRecords.delete(record.currentHandle);
    record.currentHandle = null;
  }
  if (record.sealedHandle !== null) {
    sealedParameterRecords.delete(record.sealedHandle);
    record.sealedHandle = null;
  }
  if (record.identity !== null) {
    identityAssociationRecords.delete(record.identity);
    record.identity = null;
  }
  const successor = record.successorReservation;
  if (successor !== null) {
    successor.phase = "released";
    successorReservationRecords.delete(successor.reservation);
    record.successorReservation = null;
  }
}

function finishAssociationRelease(record: ParameterAssociationRecord): void {
  record.phase = "released";
  record.sealedSnapshot = undefined;
  record.metadata = null;
  record.preparationReservation = null;
  unlinkAssociation(record);
}

function externallyRevokeAssociation(
  record: ParameterAssociationRecord,
  reason: ParameterLifecycleReason,
): void {
  if (
    record.phase === "released" ||
    record.phase === "external-revocation" ||
    record.phase === "internal-release" ||
    record.phase === "internal-transfer"
  ) {
    return;
  }
  if (record.preparationReservation !== null) {
    record.authority.kernel.cancelPreparation(record.preparationReservation);
  }
  record.phase = "external-revocation";
  invokeRevocation(record.owner, record.lifecycleHandle, reason);
  finishAssociationRelease(record);
}

function ownerForPort(input: unknown): OwnerRecord | null {
  if (typeof input !== "object" || input === null) return null;
  return (
    gatewayPortRecords.get(input) ?? successorPortRecords.get(input) ?? null
  );
}

function ownerIsDisposed(owner: OwnerRecord): boolean {
  return owner.disposed;
}

function associationPhase(
  record: ParameterAssociationRecord,
): ParameterAssociationPhase {
  return record.phase;
}

function authorityRegistrationIsOccupied(
  record: AuthorityLifecycleRecord,
): boolean {
  return record.registration !== null;
}

function successorReservationIsOccupied(
  record: ParameterAssociationRecord,
): boolean {
  return record.successorReservation !== null;
}

function activeAssociationForCurrent(
  port: unknown,
  handle: unknown,
): ParameterAssociationRecord | null {
  const owner = ownerForPort(port);
  if (
    owner === null ||
    owner.disposed ||
    typeof handle !== "object" ||
    handle === null
  ) {
    return null;
  }
  const record = currentParameterRecords.get(handle);
  return record?.owner === owner && record.phase === "live" ? record : null;
}

function activeAssociationForPending(
  port: unknown,
  lifecycle: unknown,
): ParameterAssociationRecord | null {
  const owner = ownerForPort(port);
  if (
    owner === null ||
    owner.disposed ||
    typeof lifecycle !== "object" ||
    lifecycle === null
  ) {
    return null;
  }
  const record = lifecycleHandleRecords.get(lifecycle);
  return record?.owner === owner &&
    (record.phase === "pending-reserved" ||
      record.phase === "pending-preparing")
    ? record
    : null;
}

function activeAssociationForSealed(
  port: unknown,
  handle: unknown,
): ParameterAssociationRecord | null {
  const owner = ownerForPort(port);
  if (
    owner === null ||
    owner.disposed ||
    typeof handle !== "object" ||
    handle === null
  ) {
    return null;
  }
  const record = sealedParameterRecords.get(handle);
  return record?.owner === owner && record.phase === "sealed" ? record : null;
}

export function registerPreparedParameterAuthorityKernel(
  authority: PreparedParameterAuthority,
  kernel: PreparedParameterAuthorityKernel,
): void {
  if (authorityLifecycleRecords.has(authority)) return;
  authorityLifecycleRecords.set(authority, {
    associations: new Set(),
    authority,
    kernel,
    registration: null,
  });
}

export function reservePreparedParameterAuthorityForCommandGateway(
  authority: unknown,
  dispatcher: unknown,
): ParameterGatewayRegistrationResult {
  if (typeof authority !== "object" || authority === null) {
    return Object.freeze({ ok: false, reason: "invalid-parameter-authority" });
  }
  const authorityRecord = authorityLifecycleRecords.get(authority);
  if (authorityRecord === undefined) {
    return Object.freeze({ ok: false, reason: "invalid-parameter-authority" });
  }
  if (authorityRecord.kernel.isDisposed()) {
    return Object.freeze({ ok: false, reason: "parameter-authority-disposed" });
  }
  if (authorityRegistrationIsOccupied(authorityRecord)) {
    return Object.freeze({ ok: false, reason: "parameter-authority-occupied" });
  }
  const captured = capturedDispatcher(dispatcher);
  if (captured === null) {
    return Object.freeze({ ok: false, reason: "invalid-lifecycle-dispatcher" });
  }
  if (authorityRecord.kernel.isDisposed()) {
    return Object.freeze({ ok: false, reason: "parameter-authority-disposed" });
  }
  if (authorityRegistrationIsOccupied(authorityRecord)) {
    return Object.freeze({ ok: false, reason: "parameter-authority-occupied" });
  }
  const registration = Object.freeze({}) as ParameterGatewayRegistration;
  const record: GatewayRegistrationRecord = {
    authority: authorityRecord,
    dispatcher: captured,
    phase: "reserved",
    port: null,
    registration,
  };
  authorityRecord.registration = record;
  gatewayRegistrationRecords.set(registration, record);
  return Object.freeze({ ok: true, registration });
}

export function releasePreparedParameterAuthorityGatewayReservation(
  registration: unknown,
): boolean {
  if (typeof registration !== "object" || registration === null) return false;
  const record = gatewayRegistrationRecords.get(registration);
  if (record?.phase !== "reserved") return false;
  record.phase = "released";
  record.authority.registration = null;
  gatewayRegistrationRecords.delete(record.registration);
  return true;
}

/**
 * Package-internal composition proof. It reveals no port or lifecycle state;
 * it only confirms that one exact authority still owns one exact uncommitted
 * gateway reservation.
 */
export function preparedParameterGatewayReservationMatches(
  registration: unknown,
  authority: unknown,
): boolean {
  if (
    typeof registration !== "object" ||
    registration === null ||
    typeof authority !== "object" ||
    authority === null
  ) {
    return false;
  }
  const record = gatewayRegistrationRecords.get(registration);
  return (
    record?.phase === "reserved" && record.authority.authority === authority
  );
}

export function commitPreparedParameterAuthorityForCommandGateway(
  registration: unknown,
): ParameterGatewayCommitResult {
  if (typeof registration !== "object" || registration === null) {
    return Object.freeze({ ok: false, reason: "invalid-registration" });
  }
  const registrationRecord = gatewayRegistrationRecords.get(registration);
  if (registrationRecord?.phase !== "reserved") {
    return Object.freeze({ ok: false, reason: "invalid-registration" });
  }
  const port = Object.freeze({}) as ParameterGatewayPort;
  const portRecord: GatewayPortRecord = {
    associations: new Set(),
    authority: registrationRecord.authority,
    dispatcher: registrationRecord.dispatcher,
    disposed: false,
    kind: "gateway",
    port,
  };
  registrationRecord.phase = "committed";
  registrationRecord.port = port;
  gatewayPortRecords.set(port, portRecord);
  return Object.freeze({ ok: true, port });
}

export function reserveCurrentCommandParameterPreparation(
  port: unknown,
  context: ContextSnapshot,
  publication: unknown,
): CurrentCommandParameterPreparationReservationResult {
  const portRecord =
    typeof port === "object" && port !== null
      ? gatewayPortRecords.get(port)
      : undefined;
  if (portRecord === undefined || portRecord.disposed) {
    return Object.freeze({ ok: false, reason: "invalid-parameter-gateway" });
  }
  const currentPublication = inspectExactCurrentPublication(
    publication,
    context,
  );
  if (currentPublication === null) {
    return Object.freeze({ ok: false, reason: "invalid-publication" });
  }
  if (
    portRecord.authority.associations.size >=
    maximumParameterLifecycleAssociations
  ) {
    return Object.freeze({
      ok: false,
      reason: "association-capacity-exhausted",
    });
  }
  const preparation = portRecord.authority.kernel.reservePreparation(context);
  if (!preparation.ok) return preparation;

  const lifecycleHandle = Object.freeze({}) as ParameterLifecycleHandle;
  const record: ParameterAssociationRecord = {
    authority: portRecord.authority,
    context,
    contextIdentity: currentPublication.identity,
    currentHandle: null,
    identity: null,
    lifecycleHandle,
    metadata: null,
    owner: portRecord,
    phase: "pending-reserved",
    preparationReservation: preparation.reservation,
    publication: currentPublication.publication,
    sealedHandle: null,
    sealedSnapshot: undefined,
    successorReservation: null,
  };
  portRecord.authority.associations.add(record);
  portRecord.associations.add(record);
  lifecycleHandleRecords.set(lifecycleHandle, record);

  return Object.freeze({ lifecycle: lifecycleHandle, ok: true });
}

export async function completeCurrentCommandParameterPreparation(
  port: unknown,
  lifecycle: unknown,
  parameters: unknown,
): Promise<CurrentCommandParameterPreparationResult> {
  const record = activeAssociationForPending(port, lifecycle);
  if (record?.phase !== "pending-reserved") {
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }
  record.phase = "pending-preparing";
  const reservation = record.preparationReservation;
  if (reservation === null) {
    finishAssociationRelease(record);
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }

  const prepared = await record.authority.kernel.completePreparation(
    reservation,
    parameters,
  );
  if (!prepared.ok) {
    if (associationPhase(record) !== "released") {
      finishAssociationRelease(record);
    }
    return prepared;
  }
  if (
    associationPhase(record) !== "pending-preparing" ||
    ownerIsDisposed(record.owner) ||
    record.authority.kernel.isDisposed()
  ) {
    record.authority.kernel.releaseForCommand(prepared.identity);
    if (associationPhase(record) !== "released") {
      finishAssociationRelease(record);
    }
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  const confirmedPublication = inspectExactCurrentPublication(
    record.publication,
    record.context,
  );
  if (
    confirmedPublication?.publication !== record.publication ||
    !contextMatches(record.contextIdentity, confirmedPublication.identity)
  ) {
    record.authority.kernel.releaseForCommand(prepared.identity);
    finishAssociationRelease(record);
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  const inspection = record.authority.kernel.inspect(
    prepared.identity,
    record.context,
  );
  if (inspection === null) {
    record.authority.kernel.releaseForCommand(prepared.identity);
    finishAssociationRelease(record);
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }

  const currentHandle = Object.freeze({}) as CurrentCommandParameter;
  record.currentHandle = currentHandle;
  record.identity = prepared.identity;
  record.metadata = inspection.metadata;
  record.phase = "live";
  record.preparationReservation = null;
  currentParameterRecords.set(currentHandle, record);
  identityAssociationRecords.set(prepared.identity, record);
  return Object.freeze({
    handle: currentHandle,
    lifecycle: record.lifecycleHandle,
    ok: true,
  });
}

export function releasePendingCommandParameterPreparation(
  port: unknown,
  lifecycle: unknown,
): CurrentCommandParameterReleaseResult {
  const record = activeAssociationForPending(port, lifecycle);
  if (record === null) return Object.freeze({ released: false });
  record.phase = "internal-release";
  if (record.preparationReservation !== null) {
    record.authority.kernel.cancelPreparation(record.preparationReservation);
  }
  finishAssociationRelease(record);
  return Object.freeze({ released: true });
}

export async function prepareCurrentCommandParameter(
  port: unknown,
  context: ContextSnapshot,
  publication: unknown,
  parameters: unknown,
): Promise<CurrentCommandParameterPreparationResult> {
  const reserved = reserveCurrentCommandParameterPreparation(
    port,
    context,
    publication,
  );
  return reserved.ok
    ? completeCurrentCommandParameterPreparation(
        port,
        reserved.lifecycle,
        parameters,
      )
    : reserved;
}

export function inspectCurrentCommandParameter(
  port: unknown,
  handle: unknown,
  context: ContextSnapshot,
  publication: unknown,
): CurrentCommandParameterInspectionResult {
  const record = activeAssociationForCurrent(port, handle);
  if (record === null) {
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }
  const currentPublication = inspectExactCurrentPublication(
    publication,
    context,
  );
  if (currentPublication === null) {
    return Object.freeze({ ok: false, reason: "invalid-publication" });
  }
  if (
    currentPublication.publication !== record.publication ||
    !contextMatches(record.contextIdentity, currentPublication.identity)
  ) {
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  const identity = record.identity;
  if (identity === null) {
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }
  const inspection = record.authority.kernel.inspect(identity, context);
  if (inspection === null) {
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  return Object.freeze({
    identity,
    metadata: inspection.metadata,
    ok: true,
    snapshot: inspection.snapshot,
  });
}

export function releaseCurrentCommandParameter(
  port: unknown,
  handle: unknown,
): CurrentCommandParameterReleaseResult {
  const record = activeAssociationForCurrent(port, handle);
  if (record === null) return Object.freeze({ released: false });
  const identity = record.identity;
  if (identity === null) return Object.freeze({ released: false });
  record.phase = "internal-release";
  const released = record.authority.kernel.releaseForCommand(identity);
  finishAssociationRelease(record);
  return Object.freeze({ released });
}

export function sealCurrentCommandParameter(
  port: unknown,
  handle: unknown,
  context: ContextSnapshot,
  publication: unknown,
): CurrentCommandParameterSealResult {
  const record = activeAssociationForCurrent(port, handle);
  if (record === null) {
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }
  const currentPublication = inspectExactCurrentPublication(
    publication,
    context,
  );
  if (currentPublication === null) {
    return Object.freeze({ ok: false, reason: "invalid-publication" });
  }
  if (
    currentPublication.publication !== record.publication ||
    !contextMatches(record.contextIdentity, currentPublication.identity)
  ) {
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  const identity = record.identity;
  if (identity === null) {
    return Object.freeze({ ok: false, reason: "invalid-current-parameter" });
  }
  const sealed = Object.freeze({}) as SealedCommandParameter;
  const success = Object.freeze({ ok: true as const, sealed });
  record.phase = "internal-transfer";
  const transferred = record.authority.kernel.transferForCommand(
    identity,
    context,
  );
  if (transferred === null) {
    record.phase = "live";
    return Object.freeze({ ok: false, reason: "stale-current-parameter" });
  }
  if (record.currentHandle !== null) {
    currentParameterRecords.delete(record.currentHandle);
    record.currentHandle = null;
  }
  identityAssociationRecords.delete(identity);
  record.identity = null;
  record.metadata = transferred.metadata;
  record.sealedHandle = sealed;
  record.sealedSnapshot = transferred.snapshot;
  record.phase = "sealed";
  sealedParameterRecords.set(sealed, record);
  return success;
}

export function releaseSealedCommandParameter(
  port: unknown,
  sealed: unknown,
): CurrentCommandParameterReleaseResult {
  const record = activeAssociationForSealed(port, sealed);
  if (record === null) return Object.freeze({ released: false });
  record.phase = "internal-release";
  finishAssociationRelease(record);
  return Object.freeze({ released: true });
}

export function reserveSealedCommandParameterSuccessor(
  port: unknown,
  sealed: unknown,
  dispatcher: unknown,
): ParameterSuccessorReservationResult {
  const record = activeAssociationForSealed(port, sealed);
  if (record === null) {
    return Object.freeze({ ok: false, reason: "invalid-sealed-parameter" });
  }
  if (successorReservationIsOccupied(record)) {
    return Object.freeze({ ok: false, reason: "successor-already-reserved" });
  }
  const owner = ownerForPort(port);
  if (owner === null || owner !== record.owner) {
    return Object.freeze({ ok: false, reason: "invalid-owner" });
  }
  const captured = capturedDispatcher(dispatcher);
  if (captured === null) {
    return Object.freeze({ ok: false, reason: "invalid-lifecycle-dispatcher" });
  }
  const confirmedAssociation = activeAssociationForSealed(port, sealed);
  if (confirmedAssociation !== record) {
    return Object.freeze({ ok: false, reason: "invalid-sealed-parameter" });
  }
  if (successorReservationIsOccupied(record)) {
    return Object.freeze({ ok: false, reason: "successor-already-reserved" });
  }
  const confirmedOwner = ownerForPort(port);
  if (confirmedOwner === null || confirmedOwner !== record.owner) {
    return Object.freeze({ ok: false, reason: "invalid-owner" });
  }
  const reservation = Object.freeze({}) as ParameterSuccessorReservation;
  const successorRecord: SuccessorReservationRecord = {
    association: record,
    dispatcher: captured,
    phase: "reserved",
    reservation,
  };
  record.successorReservation = successorRecord;
  successorReservationRecords.set(reservation, successorRecord);
  return Object.freeze({ ok: true, reservation });
}

export function releaseSealedCommandParameterSuccessorReservation(
  reservation: unknown,
): boolean {
  if (typeof reservation !== "object" || reservation === null) return false;
  const record = successorReservationRecords.get(reservation);
  if (record?.phase !== "reserved") return false;
  record.phase = "released";
  record.association.successorReservation = null;
  successorReservationRecords.delete(record.reservation);
  return true;
}

export function commitSealedCommandParameterSuccessor(
  port: unknown,
  sealed: unknown,
  reservation: unknown,
): ParameterSuccessorCommitResult {
  const association = activeAssociationForSealed(port, sealed);
  if (
    association === null ||
    typeof reservation !== "object" ||
    reservation === null
  ) {
    return Object.freeze({
      ok: false,
      reason: "invalid-successor-reservation",
    });
  }
  const successor = successorReservationRecords.get(reservation);
  if (
    successor?.phase !== "reserved" ||
    successor.association !== association ||
    association.successorReservation !== successor
  ) {
    return Object.freeze({
      ok: false,
      reason: "invalid-successor-reservation",
    });
  }

  const successorPort = Object.freeze({}) as ParameterSuccessorPort;
  const successorOwner: SuccessorPortRecord = {
    associations: new Set(),
    authority: association.authority,
    dispatcher: successor.dispatcher,
    disposed: false,
    kind: "successor",
    port: successorPort,
  };
  const successorLifecycle = Object.freeze({}) as ParameterLifecycleHandle;
  const successorSealed = Object.freeze({}) as SealedCommandParameter;
  const success = Object.freeze({
    lifecycle: successorLifecycle,
    ok: true as const,
    port: successorPort,
    sealed: successorSealed,
  });

  successor.phase = "committed";
  successorReservationRecords.delete(successor.reservation);
  association.successorReservation = null;
  association.owner.associations.delete(association);
  lifecycleHandleRecords.delete(association.lifecycleHandle);
  if (association.sealedHandle !== null) {
    sealedParameterRecords.delete(association.sealedHandle);
  }
  association.owner = successorOwner;
  association.lifecycleHandle = successorLifecycle;
  association.sealedHandle = successorSealed;
  successorOwner.associations.add(association);
  successorPortRecords.set(successorPort, successorOwner);
  lifecycleHandleRecords.set(successorLifecycle, association);
  sealedParameterRecords.set(successorSealed, association);

  return success;
}

export function disposeParameterLifecycleOwner(
  port: unknown,
): Readonly<{ readonly releasedAssociations: number }> {
  const owner = ownerForPort(port);
  if (owner === null || owner.disposed) {
    return Object.freeze({ releasedAssociations: 0 });
  }
  owner.disposed = true;
  let releasedAssociations = 0;
  const worklist = [...owner.associations];
  for (const record of worklist) {
    if (record.owner !== owner || record.phase === "released") continue;
    if (record.phase === "live" && record.identity !== null) {
      record.phase = "internal-release";
      record.authority.kernel.releaseForCommand(record.identity);
    } else {
      record.phase = "internal-release";
      if (record.preparationReservation !== null) {
        record.authority.kernel.cancelPreparation(
          record.preparationReservation,
        );
      }
    }
    finishAssociationRelease(record);
    releasedAssociations += 1;
  }
  return Object.freeze({ releasedAssociations });
}

export function notifyPreparedParameterIdentityRelease(
  authority: PreparedParameterAuthority,
  identity: PreparedParameterIdentity,
  reason: ParameterLifecycleReason,
): void {
  const authorityRecord = authorityLifecycleRecords.get(authority);
  const association = identityAssociationRecords.get(identity);
  if (
    authorityRecord === undefined ||
    association?.authority !== authorityRecord
  ) {
    return;
  }
  externallyRevokeAssociation(association, reason);
}

export function notifyPreparedParameterContextRelease(
  authority: PreparedParameterAuthority,
  selectedContext: ContextIdentity,
): void {
  const authorityRecord = authorityLifecycleRecords.get(authority);
  if (authorityRecord === undefined) return;
  const worklist = [...authorityRecord.associations].filter((record) =>
    contextMatches(record.contextIdentity, selectedContext),
  );
  for (const record of worklist) {
    externallyRevokeAssociation(record, "parameter-released");
  }
}

export function notifyPreparedParameterAuthorityDisposal(
  authority: PreparedParameterAuthority,
): void {
  const authorityRecord = authorityLifecycleRecords.get(authority);
  if (authorityRecord === undefined) return;
  const worklist = [...authorityRecord.associations];
  for (const record of worklist) {
    externallyRevokeAssociation(record, "parameter-authority-disposed");
  }
}

export function inspectSealedCommandParameterForTesting(
  port: unknown,
  sealed: unknown,
): Readonly<{
  readonly metadata: PreparedParameterMetadata;
  readonly snapshotPresent: true;
}> | null {
  const record = activeAssociationForSealed(port, sealed);
  if (record === null) return null;
  if (record.metadata === null || record.sealedSnapshot === undefined)
    return null;
  return Object.freeze({
    metadata: record.metadata,
    snapshotPresent: true,
  });
}
