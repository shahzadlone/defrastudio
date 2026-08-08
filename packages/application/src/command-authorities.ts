import {
  commandCapabilityDecisionStates,
  commandCapabilitySnapshotRevision,
  commandKeys,
  contextSnapshotIsAuthentic,
  createContextIdentity,
  environmentKinds,
  evidenceStates,
  maximumSafeMessageLength,
  nacStatuses,
  parseActorFingerprint,
  parseApiContractRevision,
  parseCapabilityContractRevision,
  parseCapabilityId,
  parseCapabilityProfileFingerprint,
  parseCollectionVersionId,
  parseCollectionVersionFingerprint,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseErrorCode,
  parseEvidenceContractRevision,
  parseEvidenceReference,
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
  runtimeModes,
  type ContextIdentity,
  type ContextSnapshot,
  type CapabilityId,
  type CommandCapabilityDecisionState,
  type CommandKey,
} from "@defrastudio/domain";

import { resolveCommandDefinition } from "./command-catalog.ts";

declare const commandAuthorityBrand: unique symbol;

export type CommandAuthorityGeneration = number & {
  readonly [commandAuthorityBrand]: "CommandAuthorityGeneration";
};

export interface CurrentContextPublication {
  readonly generation: CommandAuthorityGeneration;
  readonly [commandAuthorityBrand]: "CurrentContextPublication";
}

export interface CurrentContextController {
  readonly clear: () => CommandAuthorityClearResult;
  readonly publish: (context: ContextSnapshot) => CurrentContextPublishResult;
}

export interface CurrentContextReader {
  readonly [commandAuthorityBrand]: "CurrentContextReader";
}

export type CurrentContextPublishResult = Readonly<
  | {
      readonly ok: true;
      readonly publication: CurrentContextPublication;
    }
  | {
      readonly ok: false;
      readonly reason: "counter-exhausted" | "invalid-publication";
    }
>;

export type CommandAuthorityClearResult = Readonly<
  | { readonly generation: CommandAuthorityGeneration; readonly ok: true }
  | { readonly ok: false; readonly reason: "counter-exhausted" }
>;

export interface CurrentContextAuthority {
  readonly controller: CurrentContextController;
  readonly reader: CurrentContextReader;
}

export type DeploymentPolicyState = "locked" | "unlocked";

export interface DeploymentPolicyController {
  readonly clear: () => CommandAuthorityClearResult;
  readonly publish: (
    state: DeploymentPolicyState,
  ) => DeploymentPolicyPublishResult;
}

export interface DeploymentPolicyReader {
  readonly [commandAuthorityBrand]: "DeploymentPolicyReader";
}

export interface DeploymentPolicyPublication {
  readonly generation: CommandAuthorityGeneration;
  readonly state: DeploymentPolicyState;
  readonly [commandAuthorityBrand]: "DeploymentPolicyPublication";
}

export type DeploymentPolicyPublishResult = Readonly<
  | {
      readonly ok: true;
      readonly publication: DeploymentPolicyPublication;
    }
  | {
      readonly ok: false;
      readonly reason: "counter-exhausted" | "invalid-deployment-policy";
    }
>;

export interface DeploymentPolicyAuthority {
  readonly controller: DeploymentPolicyController;
  readonly reader: DeploymentPolicyReader;
}

export interface CommandCapabilityDecision {
  readonly capabilityId: CapabilityId;
  readonly commandKey: CommandKey;
  readonly state: CommandCapabilityDecisionState;
}

export interface CommandCapabilitySnapshotInput {
  readonly contextPublication: CurrentContextPublication;
  readonly decisions: readonly CommandCapabilityDecision[];
  readonly revision: typeof commandCapabilitySnapshotRevision;
}

export interface CommandCapabilityPublication {
  readonly generation: CommandAuthorityGeneration;
  readonly [commandAuthorityBrand]: "CommandCapabilityPublication";
}

export interface CommandCapabilityController {
  readonly clear: () => CommandAuthorityClearResult;
  readonly publishCapabilitySnapshot: (
    input: CommandCapabilitySnapshotInput,
  ) => CommandCapabilityPublishResult;
}

export interface CommandCapabilityVerifier {
  readonly [commandAuthorityBrand]: "CommandCapabilityVerifier";
}

export interface CommandCapabilityAuthority {
  readonly controller: CommandCapabilityController;
  readonly verifier: CommandCapabilityVerifier;
}

export type CommandCapabilityPublishResult = Readonly<
  | {
      readonly ok: true;
      readonly publication: CommandCapabilityPublication;
    }
  | {
      readonly ok: false;
      readonly reason: "counter-exhausted" | "invalid-capability-snapshot";
    }
>;

export type CommandAuthorityInvalidationReason =
  | "context-cleared"
  | "context-replaced"
  | "context-republished"
  | "deployment-cleared"
  | "deployment-locked"
  | "deployment-replaced"
  | "capability-cleared"
  | "capability-replaced";

export interface CommandAuthorityInvalidationDispatcher {
  readonly revoke: (reason: CommandAuthorityInvalidationReason) => void;
}

interface CurrentContextRecord {
  current: CurrentContextState | null;
  dispatcher: CommandAuthorityInvalidationDispatcher | null;
  generation: number;
  reserved: boolean;
}

interface CurrentContextState {
  readonly context: ContextSnapshot;
  readonly identity: ContextIdentity;
  readonly publication: CurrentContextPublication;
}

interface DeploymentPolicyRecord {
  current: DeploymentPolicyPublication | null;
  dispatcher: CommandAuthorityInvalidationDispatcher | null;
  generation: number;
  reserved: boolean;
}

interface CommandCapabilityRecord {
  current: CommandCapabilityState | null;
  dispatcher: CommandAuthorityInvalidationDispatcher | null;
  generation: number;
  reserved: boolean;
}

interface CommandCapabilityState {
  readonly contextPublication: CurrentContextPublication;
  readonly decisions: CommandCapabilityDecisionIndex;
  readonly generation: CommandAuthorityGeneration;
  readonly publication: CommandCapabilityPublication;
}

interface CommandCapabilityDecisionIndex {
  readonly get: (
    commandKey: CommandKey,
  ) => CommandCapabilityDecision | undefined;
  readonly has: (commandKey: CommandKey) => boolean;
  readonly keys: () => IterableIterator<CommandKey>;
  readonly size: number;
}

interface CurrentContextBindingReservation {
  readonly __currentContextBindingReservation: never;
}

interface DeploymentPolicyBindingReservation {
  readonly __deploymentPolicyBindingReservation: never;
}

interface CommandCapabilityBindingReservation {
  readonly __commandCapabilityBindingReservation: never;
}

const currentReaders = new WeakMap<object, CurrentContextRecord>();
const currentPublications = new WeakMap<object, CurrentContextRecord>();
const currentReservations = new WeakMap<
  object,
  Readonly<{
    readonly dispatcher: CommandAuthorityInvalidationDispatcher;
    readonly record: CurrentContextRecord;
  }>
>();
const deploymentReaders = new WeakMap<object, DeploymentPolicyRecord>();
const deploymentReservations = new WeakMap<
  object,
  Readonly<{
    readonly dispatcher: CommandAuthorityInvalidationDispatcher;
    readonly record: DeploymentPolicyRecord;
  }>
>();
const capabilityVerifiers = new WeakMap<object, CommandCapabilityRecord>();
const capabilityReservations = new WeakMap<
  object,
  Readonly<{
    readonly dispatcher: CommandAuthorityInvalidationDispatcher;
    readonly record: CommandCapabilityRecord;
  }>
>();

function generation(value: number): CommandAuthorityGeneration {
  return value as CommandAuthorityGeneration;
}

function nextGeneration(value: number): CommandAuthorityGeneration | null {
  return value >= Number.MAX_SAFE_INTEGER ? null : generation(value + 1);
}

const missingDataProperty = Symbol("missing-data-property");
const unsafeMessageCharacterPattern =
  /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u;

type ValueValidator = (value: unknown) => boolean;

function ownDataProperty(input: unknown, key: string): unknown {
  if (typeof input !== "object" || input === null) {
    return missingDataProperty;
  }
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(input, key);
    return descriptor !== undefined &&
      "value" in descriptor &&
      descriptor.enumerable
      ? descriptor.value
      : missingDataProperty;
  } catch {
    return missingDataProperty;
  }
}

function captureExactRecordVariant(
  input: unknown,
  variants: readonly (readonly string[])[],
): Readonly<Record<string, unknown>> | null {
  for (const keys of variants) {
    const captured = captureExactRecord(input, keys);
    if (captured !== null) return captured;
  }
  return null;
}

function captureDenseArray(
  input: unknown,
  maximumLength = Number.MAX_SAFE_INTEGER,
): readonly unknown[] | null {
  try {
    if (!Array.isArray(input)) return null;
    if (Reflect.getPrototypeOf(input) !== Array.prototype) return null;
    const lengthDescriptor = Reflect.getOwnPropertyDescriptor(input, "length");
    if (
      lengthDescriptor === undefined ||
      !("value" in lengthDescriptor) ||
      !Number.isSafeInteger(lengthDescriptor.value) ||
      lengthDescriptor.value < 0 ||
      lengthDescriptor.value > maximumLength
    ) {
      return null;
    }
    const length = lengthDescriptor.value;
    const ownKeys = Reflect.ownKeys(input);
    if (ownKeys.length !== length + 1) return null;
    const values: unknown[] = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Reflect.getOwnPropertyDescriptor(input, String(index));
      if (
        descriptor === undefined ||
        !("value" in descriptor) ||
        !descriptor.enumerable
      ) {
        return null;
      }
      values.push(descriptor.value);
    }
    for (const key of ownKeys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(?:0|[1-9][0-9]*)$/u.test(key)) {
        return null;
      }
      const index = Number(key);
      if (!Number.isSafeInteger(index) || index < 0 || index >= length) {
        return null;
      }
    }
    return Object.freeze(values);
  } catch {
    return null;
  }
}

function safeMessageIsValid(value: unknown): boolean {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maximumSafeMessageLength &&
    value.trim() === value &&
    !unsafeMessageCharacterPattern.test(value)
  );
}

function evidenceSourceIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  const common = (record: Readonly<Record<string, unknown>>): boolean =>
    parseIsoInstant(record["observedAt"]).ok &&
    (!("contractRevision" in record) ||
      parseEvidenceContractRevision(record["contractRevision"]).ok);

  if (kind === "server") {
    const record = captureExactRecordVariant(input, [
      ["kind", "observedAt", "provenance"],
      ["kind", "observedAt", "provenance", "contractRevision"],
    ]);
    return (
      record !== null && record["provenance"] === "reported" && common(record)
    );
  }
  if (kind === "user-input") {
    const record = captureExactRecord(input, [
      "kind",
      "observedAt",
      "provenance",
    ]);
    return (
      record !== null && record["provenance"] === "user-input" && common(record)
    );
  }
  if (kind === "client-observation" || kind === "derived") {
    const record = captureExactRecordVariant(input, [
      ["basis", "kind", "observedAt", "provenance"],
      ["basis", "kind", "observedAt", "provenance", "contractRevision"],
    ]);
    const basis = captureDenseArray(record?.["basis"]);
    const provenance = record?.["provenance"];
    return (
      record !== null &&
      basis !== null &&
      basis.length > 0 &&
      basis.every((reference) => parseEvidenceReference(reference).ok) &&
      (kind === "client-observation"
        ? provenance === "derived"
        : provenance === "derived" || provenance === "inferred") &&
      common(record)
    );
  }
  return false;
}

function evidenceGapIsValid(input: unknown): boolean {
  const record = captureExactRecord(input, ["kind", "reason"]);
  return (
    record !== null &&
    (record["kind"] === "unknown" ||
      record["kind"] === "unsupported" ||
      record["kind"] === "not-authorized" ||
      record["kind"] === "stale" ||
      record["kind"] === "error") &&
    safeMessageIsValid(record["reason"])
  );
}

function evidenceStateIsValid(
  input: unknown,
  validateValue: ValueValidator,
): boolean {
  const state = ownDataProperty(input, "state");
  if (
    typeof state !== "string" ||
    !evidenceStates.includes(state as (typeof evidenceStates)[number])
  ) {
    return false;
  }
  switch (state) {
    case "known": {
      const record = captureExactRecord(input, ["source", "state", "value"]);
      return (
        record !== null &&
        evidenceSourceIsValid(record["source"]) &&
        validateValue(record["value"])
      );
    }
    case "absent": {
      const record = captureExactRecord(input, ["source", "state"]);
      return record !== null && evidenceSourceIsValid(record["source"]);
    }
    case "unknown":
    case "not-authorized": {
      const record = captureExactRecordVariant(input, [
        ["reason", "state"],
        ["reason", "source", "state"],
      ]);
      return (
        record !== null &&
        safeMessageIsValid(record["reason"]) &&
        (!("source" in record) || evidenceSourceIsValid(record["source"]))
      );
    }
    case "unsupported": {
      const record = captureExactRecordVariant(input, [
        ["capability", "state"],
        ["capability", "requiredVersion", "state"],
      ]);
      return (
        record !== null &&
        parseCapabilityId(record["capability"]).ok &&
        (!("requiredVersion" in record) ||
          parseEvidenceContractRevision(record["requiredVersion"]).ok)
      );
    }
    case "not-applicable": {
      const record = captureExactRecord(input, ["reason", "state"]);
      return record !== null && safeMessageIsValid(record["reason"]);
    }
    case "partial": {
      const record = captureExactRecordVariant(input, [
        ["gaps", "source", "state"],
        ["gaps", "source", "state", "value"],
      ]);
      const gaps = captureDenseArray(record?.["gaps"]);
      return (
        record !== null &&
        gaps !== null &&
        gaps.length > 0 &&
        gaps.every(evidenceGapIsValid) &&
        evidenceSourceIsValid(record["source"]) &&
        (!("value" in record) || validateValue(record["value"]))
      );
    }
    case "stale": {
      const record = captureExactRecordVariant(input, [
        ["observedAt", "reason", "source", "state"],
        ["observedAt", "reason", "source", "state", "value"],
      ]);
      return (
        record !== null &&
        parseIsoInstant(record["observedAt"]).ok &&
        safeMessageIsValid(record["reason"]) &&
        evidenceSourceIsValid(record["source"]) &&
        (!("value" in record) || validateValue(record["value"]))
      );
    }
    case "error": {
      const record = captureExactRecordVariant(input, [
        ["code", "retryable", "safeMessage", "state"],
        ["code", "retryable", "safeMessage", "source", "state"],
      ]);
      return (
        record !== null &&
        parseErrorCode(record["code"]).ok &&
        typeof record["retryable"] === "boolean" &&
        safeMessageIsValid(record["safeMessage"]) &&
        (!("source" in record) || evidenceSourceIsValid(record["source"]))
      );
    }
  }
  return false;
}

function actorIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  if (kind === "anonymous") {
    return captureExactRecord(input, ["kind"]) !== null;
  }
  if (kind === "identified") {
    const record = captureExactRecord(input, ["fingerprint", "kind"]);
    return record !== null && parseActorFingerprint(record["fingerprint"]).ok;
  }
  if (kind === "unresolved") {
    const record = captureExactRecord(input, ["evidence", "kind"]);
    return (
      record !== null &&
      evidenceStateIsValid(
        record["evidence"],
        (value) => parseActorFingerprint(value).ok,
      )
    );
  }
  return false;
}

function credentialIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  if (kind === "none") return captureExactRecord(input, ["kind"]) !== null;
  if (kind === "bound") {
    const record = captureExactRecord(input, ["fingerprint", "kind"]);
    return (
      record !== null && parseCredentialFingerprint(record["fingerprint"]).ok
    );
  }
  if (kind === "unresolved") {
    const record = captureExactRecord(input, ["evidence", "kind"]);
    return (
      record !== null &&
      evidenceStateIsValid(
        record["evidence"],
        (value) => parseCredentialFingerprint(value).ok,
      )
    );
  }
  return false;
}

function dacAuthorityValueIsValid(input: unknown): boolean {
  const record = captureExactRecord(input, ["backend", "fingerprint"]);
  return (
    record !== null &&
    (record["backend"] === "local" || record["backend"] === "sourcehub") &&
    parseDacAuthorityFingerprint(record["fingerprint"]).ok
  );
}

function nacAuthorityValueIsValid(input: unknown): boolean {
  const record = captureExactRecord(input, ["fingerprint", "status"]);
  return (
    record !== null &&
    typeof record["status"] === "string" &&
    nacStatuses.includes(record["status"] as (typeof nacStatuses)[number]) &&
    parseNacAuthorityFingerprint(record["fingerprint"]).ok
  );
}

function profileIsValid(input: unknown): boolean {
  const record = captureExactRecord(input, ["environment", "key", "label"]);
  return (
    record !== null &&
    typeof record["environment"] === "string" &&
    environmentKinds.includes(
      record["environment"] as (typeof environmentKinds)[number],
    ) &&
    parseNodeProfileKey(record["key"]).ok &&
    parseProfileLabel(record["label"]).ok
  );
}

function transactionIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  if (kind === "none") return captureExactRecord(input, ["kind"]) !== null;
  if (kind !== "bound") return false;
  const record = captureExactRecord(input, [
    "fingerprint",
    "id",
    "kind",
    "mode",
    "serverBinding",
  ]);
  return (
    record !== null &&
    parseTransactionFingerprint(record["fingerprint"]).ok &&
    parseTransactionId(record["id"]).ok &&
    (record["mode"] === "read-only" || record["mode"] === "read-write") &&
    (record["serverBinding"] === "proved" ||
      record["serverBinding"] === "unproved")
  );
}

function schemaIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  if (kind === "not-applicable") {
    return captureExactRecord(input, ["kind"]) !== null;
  }
  if (kind !== "selected") return false;
  const record = captureExactRecord(input, [
    "collectionVersionFingerprint",
    "collectionVersionId",
    "globalSchemaFingerprint",
    "kind",
    "nodeOverlay",
  ]);
  return (
    record !== null &&
    parseCollectionVersionFingerprint(record["collectionVersionFingerprint"])
      .ok &&
    parseCollectionVersionId(record["collectionVersionId"]).ok &&
    parseGlobalSchemaFingerprint(record["globalSchemaFingerprint"]).ok &&
    evidenceStateIsValid(
      record["nodeOverlay"],
      (value) => parseNodeOverlayFingerprint(value).ok,
    )
  );
}

function temporalIsValid(input: unknown): boolean {
  const kind = ownDataProperty(input, "kind");
  if (kind === "current") return captureExactRecord(input, ["kind"]) !== null;
  if (kind !== "historical") return false;
  const record = captureExactRecord(input, ["fingerprint", "kind", "targetId"]);
  return (
    record !== null &&
    parseTemporalTargetFingerprint(record["fingerprint"]).ok &&
    parseTemporalTargetId(record["targetId"]).ok
  );
}

function currentContextIsValid(context: unknown): context is ContextSnapshot {
  if (!contextSnapshotIsAuthentic(context)) return false;
  try {
    const record = captureExactRecord(context, [
      "actor",
      "apiContract",
      "capabilityContract",
      "capabilityProfile",
      "credential",
      "dacAuthority",
      "endpoint",
      "instanceId",
      "mutationPolicy",
      "nacAuthority",
      "nodeIdentity",
      "profile",
      "revision",
      "runtime",
      "schema",
      "temporal",
      "transaction",
    ]);
    if (
      record === null ||
      !actorIsValid(record["actor"]) ||
      !evidenceStateIsValid(
        record["apiContract"],
        (value) => parseApiContractRevision(value).ok,
      ) ||
      !evidenceStateIsValid(
        record["capabilityContract"],
        (value) => parseCapabilityContractRevision(value).ok,
      ) ||
      !evidenceStateIsValid(
        record["capabilityProfile"],
        (value) => parseCapabilityProfileFingerprint(value).ok,
      ) ||
      !credentialIsValid(record["credential"]) ||
      !evidenceStateIsValid(record["dacAuthority"], dacAuthorityValueIsValid) ||
      !evidenceStateIsValid(
        record["endpoint"],
        (value) => parseEndpointFingerprint(value).ok,
      ) ||
      !parseContextInstanceId(record["instanceId"]).ok ||
      (record["mutationPolicy"] !== "read-only" &&
        record["mutationPolicy"] !== "reviewed-mutations") ||
      !evidenceStateIsValid(record["nacAuthority"], nacAuthorityValueIsValid) ||
      !evidenceStateIsValid(
        record["nodeIdentity"],
        (value) => parseNodeIdentityFingerprint(value).ok,
      ) ||
      !profileIsValid(record["profile"]) ||
      !parseContextRevision(record["revision"]).ok ||
      typeof record["runtime"] !== "string" ||
      !runtimeModes.includes(
        record["runtime"] as (typeof runtimeModes)[number],
      ) ||
      !schemaIsValid(record["schema"]) ||
      !temporalIsValid(record["temporal"]) ||
      !transactionIsValid(record["transaction"])
    ) {
      return false;
    }
    if (
      context.actor.kind === "identified" &&
      context.nodeIdentity.state === "known" &&
      (context.actor.fingerprint as string) ===
        (context.nodeIdentity.value as string)
    ) {
      return false;
    }
    createContextIdentity(context);
    return true;
  } catch {
    return false;
  }
}

function invalidate(
  dispatcher: CommandAuthorityInvalidationDispatcher | null,
  reason: CommandAuthorityInvalidationReason,
): boolean {
  if (dispatcher === null) return true;
  try {
    Reflect.apply(dispatcher.revoke, dispatcher, [reason]);
    return true;
  } catch {
    return false;
  }
}

function dispatcherIsValid(
  dispatcher: unknown,
): dispatcher is CommandAuthorityInvalidationDispatcher {
  if (typeof dispatcher !== "object" || dispatcher === null) return false;
  try {
    const keys = Reflect.ownKeys(dispatcher);
    if (keys.length !== 1 || keys[0] !== "revoke") return false;
    const descriptor = Reflect.getOwnPropertyDescriptor(dispatcher, "revoke");
    return (
      descriptor !== undefined &&
      "value" in descriptor &&
      typeof descriptor.value === "function"
    );
  } catch {
    return false;
  }
}

function captureExactRecord(
  input: unknown,
  expected: readonly string[],
): Readonly<Record<string, unknown>> | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      return null;
    }
    if (Reflect.getPrototypeOf(input) !== Object.prototype) return null;
    const keys = Reflect.ownKeys(input);
    if (
      keys.length !== expected.length ||
      keys.some((key) => typeof key !== "string")
    ) {
      return null;
    }
    const captured: Record<string, unknown> = Object.create(null) as Record<
      string,
      unknown
    >;
    for (const key of expected) {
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

function captureCapabilitySnapshot(input: unknown): Readonly<{
  readonly contextPublication: CurrentContextPublication;
  readonly decisions: CommandCapabilityDecisionIndex;
}> | null {
  const snapshot = captureExactRecord(input, [
    "revision",
    "contextPublication",
    "decisions",
  ]);
  if (
    snapshot?.["revision"] !== commandCapabilitySnapshotRevision ||
    typeof snapshot["contextPublication"] !== "object" ||
    snapshot["contextPublication"] === null ||
    !currentContextPublicationIsCurrent(snapshot["contextPublication"])
  ) {
    return null;
  }
  try {
    const decisionsInput = captureDenseArray(
      snapshot["decisions"],
      commandKeys.length,
    );
    if (decisionsInput === null) return null;
    const decisions = new Map<CommandKey, CommandCapabilityDecision>();
    for (const inputDecision of decisionsInput) {
      const decision = captureExactRecord(inputDecision, [
        "commandKey",
        "capabilityId",
        "state",
      ]);
      const definition = resolveCommandDefinition(decision?.["commandKey"]);
      if (
        decision === null ||
        definition === null ||
        decision["capabilityId"] !== definition.capabilityId ||
        typeof decision["state"] !== "string" ||
        !commandCapabilityDecisionStates.includes(
          decision["state"] as CommandCapabilityDecisionState,
        ) ||
        decisions.has(definition.commandKey)
      ) {
        return null;
      }
      decisions.set(
        definition.commandKey,
        Object.freeze({
          capabilityId: definition.capabilityId,
          commandKey: definition.commandKey,
          state: decision["state"] as CommandCapabilityDecisionState,
        }),
      );
    }
    const normalized: CommandCapabilityDecision[] = [];
    for (const key of commandKeys) {
      const decision = decisions.get(key);
      if (decision !== undefined) normalized.push(decision);
    }
    return Object.freeze({
      contextPublication: snapshot[
        "contextPublication"
      ] as CurrentContextPublication,
      decisions: createCapabilityDecisionIndex(normalized),
    });
  } catch {
    return null;
  }
}

function createCapabilityDecisionIndex(
  decisions: readonly CommandCapabilityDecision[],
): CommandCapabilityDecisionIndex {
  const byKey = new Map(
    decisions.map((decision) => [decision.commandKey, decision] as const),
  );
  return Object.freeze({
    get: (commandKey: CommandKey) => byKey.get(commandKey),
    has: (commandKey: CommandKey) => byKey.has(commandKey),
    keys: () => byKey.keys(),
    size: byKey.size,
  });
}

export function createCurrentContextAuthority(): CurrentContextAuthority {
  const record: CurrentContextRecord = {
    current: null,
    dispatcher: null,
    generation: 0,
    reserved: false,
  };
  const reader = Object.freeze({}) as CurrentContextReader;
  const controller: CurrentContextController = Object.freeze({
    clear(): CommandAuthorityClearResult {
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      if (!invalidate(record.dispatcher, "context-cleared")) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      record.current = null;
      record.generation = next;
      return Object.freeze({ generation: next, ok: true });
    },
    publish(context: ContextSnapshot): CurrentContextPublishResult {
      if (!currentContextIsValid(context)) {
        return Object.freeze({ ok: false, reason: "invalid-publication" });
      }
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      const reason =
        record.current?.context === context
          ? "context-republished"
          : "context-replaced";
      if (record.current !== null && !invalidate(record.dispatcher, reason)) {
        return Object.freeze({ ok: false, reason: "invalid-publication" });
      }
      const publication = Object.freeze({
        generation: next,
      }) as CurrentContextPublication;
      record.current = Object.freeze({
        context,
        identity: createContextIdentity(context),
        publication,
      });
      record.generation = next;
      currentPublications.set(publication, record);
      return Object.freeze({ ok: true, publication });
    },
  });
  currentReaders.set(reader, record);
  return Object.freeze({ controller, reader });
}

export function createDeploymentPolicyAuthority(): DeploymentPolicyAuthority {
  const record: DeploymentPolicyRecord = {
    current: null,
    dispatcher: null,
    generation: 0,
    reserved: false,
  };
  const reader = Object.freeze({}) as DeploymentPolicyReader;
  const controller: DeploymentPolicyController = Object.freeze({
    clear(): CommandAuthorityClearResult {
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      if (!invalidate(record.dispatcher, "deployment-cleared")) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      record.current = null;
      record.generation = next;
      return Object.freeze({ generation: next, ok: true });
    },
    publish(state: DeploymentPolicyState): DeploymentPolicyPublishResult {
      const candidate: unknown = state;
      if (candidate !== "locked" && candidate !== "unlocked") {
        return Object.freeze({
          ok: false,
          reason: "invalid-deployment-policy",
        });
      }
      const capturedState: DeploymentPolicyState = candidate;
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      const reason: CommandAuthorityInvalidationReason =
        capturedState === "locked"
          ? "deployment-locked"
          : "deployment-replaced";
      if (record.current !== null && !invalidate(record.dispatcher, reason)) {
        return Object.freeze({
          ok: false,
          reason: "invalid-deployment-policy",
        });
      }
      const publication = Object.freeze({
        generation: next,
        state: capturedState,
      }) as DeploymentPolicyPublication;
      record.current = publication;
      record.generation = next;
      return Object.freeze({ ok: true, publication });
    },
  });
  deploymentReaders.set(reader, record);
  return Object.freeze({ controller, reader });
}

export function createCommandCapabilityAuthority(): CommandCapabilityAuthority {
  const record: CommandCapabilityRecord = {
    current: null,
    dispatcher: null,
    generation: 0,
    reserved: false,
  };
  const verifier = Object.freeze({}) as CommandCapabilityVerifier;
  const controller: CommandCapabilityController = Object.freeze({
    clear(): CommandAuthorityClearResult {
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      if (
        record.current !== null &&
        !invalidate(record.dispatcher, "capability-cleared")
      ) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      record.current = null;
      record.generation = next;
      return Object.freeze({ generation: next, ok: true });
    },
    publishCapabilitySnapshot(
      input: CommandCapabilitySnapshotInput,
    ): CommandCapabilityPublishResult {
      const captured = captureCapabilitySnapshot(input);
      if (captured === null) {
        return Object.freeze({
          ok: false,
          reason: "invalid-capability-snapshot",
        });
      }
      const next = nextGeneration(record.generation);
      if (next === null) {
        return Object.freeze({ ok: false, reason: "counter-exhausted" });
      }
      if (!currentContextPublicationIsCurrent(captured.contextPublication)) {
        return Object.freeze({
          ok: false,
          reason: "invalid-capability-snapshot",
        });
      }
      if (
        record.current !== null &&
        !invalidate(record.dispatcher, "capability-replaced")
      ) {
        return Object.freeze({
          ok: false,
          reason: "invalid-capability-snapshot",
        });
      }
      const publication = Object.freeze({
        generation: next,
      }) as CommandCapabilityPublication;
      record.current = Object.freeze({
        contextPublication: captured.contextPublication,
        decisions: captured.decisions,
        generation: next,
        publication,
      });
      record.generation = next;
      return Object.freeze({ ok: true, publication });
    },
  });
  capabilityVerifiers.set(verifier, record);
  return Object.freeze({ controller, verifier });
}

export function reserveCurrentContextReaderForCommandGateway(
  reader: unknown,
  dispatcher: unknown,
): CurrentContextBindingReservation | null {
  if (
    typeof reader !== "object" ||
    reader === null ||
    !dispatcherIsValid(dispatcher)
  ) {
    return null;
  }
  const record = currentReaders.get(reader);
  if (record === undefined || record.reserved || record.dispatcher !== null) {
    return null;
  }
  const reservation = Object.freeze({}) as CurrentContextBindingReservation;
  record.reserved = true;
  currentReservations.set(reservation, Object.freeze({ dispatcher, record }));
  return reservation;
}

export function commitCurrentContextReaderForCommandGateway(
  reservation: CurrentContextBindingReservation,
): boolean {
  const pending = currentReservations.get(reservation);
  if (!pending?.record.reserved) return false;
  pending.record.dispatcher = pending.dispatcher;
  pending.record.reserved = false;
  currentReservations.delete(reservation);
  return true;
}

export function rollbackCurrentContextReaderGatewayReservation(
  reservation: CurrentContextBindingReservation,
): void {
  const pending = currentReservations.get(reservation);
  if (pending === undefined) return;
  pending.record.reserved = false;
  currentReservations.delete(reservation);
}

export function reserveDeploymentPolicyReaderForCommandGateway(
  reader: unknown,
  dispatcher: unknown,
): DeploymentPolicyBindingReservation | null {
  if (
    typeof reader !== "object" ||
    reader === null ||
    !dispatcherIsValid(dispatcher)
  ) {
    return null;
  }
  const record = deploymentReaders.get(reader);
  if (record === undefined || record.reserved || record.dispatcher !== null) {
    return null;
  }
  const reservation = Object.freeze({}) as DeploymentPolicyBindingReservation;
  record.reserved = true;
  deploymentReservations.set(
    reservation,
    Object.freeze({ dispatcher, record }),
  );
  return reservation;
}

export function commitDeploymentPolicyReaderForCommandGateway(
  reservation: DeploymentPolicyBindingReservation,
): boolean {
  const pending = deploymentReservations.get(reservation);
  if (!pending?.record.reserved) return false;
  pending.record.dispatcher = pending.dispatcher;
  pending.record.reserved = false;
  deploymentReservations.delete(reservation);
  return true;
}

export function rollbackDeploymentPolicyReaderGatewayReservation(
  reservation: DeploymentPolicyBindingReservation,
): void {
  const pending = deploymentReservations.get(reservation);
  if (pending === undefined) return;
  pending.record.reserved = false;
  deploymentReservations.delete(reservation);
}

export function reserveCommandCapabilityVerifierForCommandGateway(
  verifier: unknown,
  dispatcher: unknown,
): CommandCapabilityBindingReservation | null {
  if (
    typeof verifier !== "object" ||
    verifier === null ||
    !dispatcherIsValid(dispatcher)
  ) {
    return null;
  }
  const record = capabilityVerifiers.get(verifier);
  if (record === undefined || record.reserved || record.dispatcher !== null) {
    return null;
  }
  const reservation = Object.freeze({}) as CommandCapabilityBindingReservation;
  record.reserved = true;
  capabilityReservations.set(
    reservation,
    Object.freeze({ dispatcher, record }),
  );
  return reservation;
}

export function commitCommandCapabilityVerifierForCommandGateway(
  reservation: CommandCapabilityBindingReservation,
): boolean {
  const pending = capabilityReservations.get(reservation);
  if (!pending?.record.reserved) return false;
  pending.record.dispatcher = pending.dispatcher;
  pending.record.reserved = false;
  capabilityReservations.delete(reservation);
  return true;
}

export function rollbackCommandCapabilityVerifierGatewayReservation(
  reservation: CommandCapabilityBindingReservation,
): void {
  const pending = capabilityReservations.get(reservation);
  if (pending === undefined) return;
  pending.record.reserved = false;
  capabilityReservations.delete(reservation);
}

export function readCurrentContextForCommandGateway(
  reader: CurrentContextReader,
): CurrentContextState | null {
  return currentReaders.get(reader)?.current ?? null;
}

export function readDeploymentPolicyForCommandGateway(
  reader: DeploymentPolicyReader,
): DeploymentPolicyPublication | null {
  return deploymentReaders.get(reader)?.current ?? null;
}

export function readCommandCapabilityForGateway(
  verifier: CommandCapabilityVerifier,
): CommandCapabilityState | null {
  return capabilityVerifiers.get(verifier)?.current ?? null;
}

export function currentContextPublicationIsCurrent(
  publication: unknown,
): boolean {
  if (typeof publication !== "object" || publication === null) return false;
  const record = currentPublications.get(publication);
  return record?.current?.publication === publication;
}

export function inspectCurrentContextPublication(
  publication: unknown,
): Readonly<{
  readonly context: ContextSnapshot;
  readonly generation: CommandAuthorityGeneration;
  readonly identity: ContextIdentity;
}> | null {
  if (typeof publication !== "object" || publication === null) return null;
  const record = currentPublications.get(publication);
  if (record?.current?.publication !== publication) return null;
  return Object.freeze({
    context: record.current.context,
    generation: record.current.publication.generation,
    identity: record.current.identity,
  });
}
