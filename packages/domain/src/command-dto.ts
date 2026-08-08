import { runtimeModes, type RuntimeMode } from "./context.ts";
import { evidenceStates, type EvidenceState } from "./evidence.ts";
import {
  commandAcknowledgementStates,
  commandCancellationMessageIds,
  commandCatalogRevision,
  commandIntentRevision,
  commandNoticeIds,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandPreparationStates,
  commandReceiptActorKinds,
  commandReceiptOmissionIds,
  commandRecoveryMessageIds,
  commandRequestClasses,
  commandReviewOmissionIds,
  commandReviewRevision,
  commandTerminationReasons,
  concurrencyScopes,
  confirmationCeremonies,
  confirmationClasses,
  evidencePostures,
  idempotencyEvidenceValues,
  maximumCommandConfirmationPhraseLength,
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
  commandReadWriteClasses,
  type ActorDidCandidate,
  type CommandAcknowledgementState,
  type CommandCancellationMessageId,
  type CommandKey,
  type CommandNoticeId,
  type CommandPreparationState,
  type CommandReadWriteClass,
  type CommandReceiptActorKind,
  type CommandRecoveryMessageId,
  type CommandRequestClass,
  type CommandTerminationReason,
  type ConcurrencyScope,
  type ConfirmationClass,
  type DocumentId,
  type EvidencePosture,
  type IdempotencyEvidence,
  type KeyEntryHandle,
  type PostconditionClass,
  type RetryPolicy,
  type Reversibility,
  type RiskFacet,
  type SensitivityClass,
  type SideEffectBoundary,
  type TemporalPosture,
  type TransactionPosture,
} from "./command-values.ts";
import {
  parseCollectionVersionId,
  parseNodeProfileKey,
  parseOperationId,
  parseTransactionId,
  type CollectionVersionId,
  type NodeProfileKey,
  type OperationId,
  type ParseResult,
  type TransactionId,
} from "./values.ts";

export type CommandApplicationValue =
  | null
  | boolean
  | number
  | string
  | readonly CommandApplicationValue[]
  | CommandApplicationObject;

// A recursive Record alias is rejected by TypeScript; the index signature is
// the intentional recursive JSON-object boundary.
export interface CommandApplicationObject {
  readonly [key: string]: CommandApplicationValue;
}

export type CommandApplicationIntent = CommandApplicationObject;

export interface DocumentCommandTarget {
  readonly collectionVersionId: CollectionVersionId;
  readonly documentId: DocumentId;
  readonly kind: "document";
}

export interface BoundTransactionCommandTarget {
  readonly kind: "bound-transaction";
  readonly transactionId: TransactionId;
}

export interface CollectionVersionCommandTarget {
  readonly collectionVersionId: CollectionVersionId;
  readonly kind: "collection-version";
}

export interface NacRelationCommandTarget {
  readonly actorDid: ActorDidCandidate;
  readonly authorityBinding: Readonly<{
    readonly contextGeneration: number;
    readonly kind: "current-node-authority";
  }>;
  readonly kind: "nac-relation";
  readonly relation: "admin";
}

export interface LocalNodeProfileCommandTarget {
  readonly kind: "local-node-profile";
  readonly profileKey: NodeProfileKey;
}

export interface KeyEntryCommandTarget {
  readonly keyHandle: KeyEntryHandle;
  readonly kind: "key-entry";
}

export type CommandTarget =
  | DocumentCommandTarget
  | BoundTransactionCommandTarget
  | CollectionVersionCommandTarget
  | NacRelationCommandTarget
  | LocalNodeProfileCommandTarget
  | KeyEntryCommandTarget;

export interface CommandSafeTargetSummary {
  readonly cardinality: "one";
  readonly identifiers: "withheld";
  readonly kind: CommandTarget["kind"];
}

export type CommandConfirmation =
  | Readonly<{
      readonly ceremony: "review-action";
      readonly class: ConfirmationClass;
    }>
  | Readonly<{
      readonly ceremony: "explicit-acknowledgement";
      readonly class: ConfirmationClass;
    }>
  | Readonly<{
      readonly ceremony: "typed-critical";
      readonly class: ConfirmationClass;
      readonly requiredPhrase: string;
    }>;

export interface CommandIntentReview {
  readonly catalogRevision: typeof commandCatalogRevision;
  readonly intentRevision: typeof commandIntentRevision;
  readonly parameterBindingRevision: typeof commandParameterBindingRevision;
  readonly reviewRevision: typeof commandReviewRevision;
  readonly commandKey: CommandKey;
  readonly operationId: OperationId;
  readonly contextGeneration: number;
  readonly runtime: RuntimeMode;
  readonly boundary: SideEffectBoundary;
  readonly readWriteClass: CommandReadWriteClass;
  readonly requestClass: CommandRequestClass;
  readonly applicationIntent: CommandApplicationIntent;
  readonly target: CommandTarget;
  readonly safeTargetSummary: CommandSafeTargetSummary;
  readonly baselineRiskFacets: readonly RiskFacet[];
  readonly finalRiskFacets: readonly RiskFacet[];
  readonly escalationReasonIds: readonly [];
  readonly reversibility: Reversibility;
  readonly idempotency: IdempotencyEvidence;
  readonly retryPolicy: RetryPolicy;
  readonly concurrencyScope: ConcurrencyScope;
  readonly sensitivityClasses: readonly SensitivityClass[];
  readonly transactionPosture: TransactionPosture;
  readonly evidencePosture: EvidencePosture;
  readonly temporalPosture: TemporalPosture;
  readonly confirmation: CommandConfirmation;
  readonly postconditionClass: PostconditionClass;
  readonly noticeIds: readonly CommandNoticeId[];
  readonly recoveryMessageId: CommandRecoveryMessageId;
  readonly cancellationMessageId: CommandCancellationMessageId;
  readonly omissionIds: typeof commandReviewOmissionIds;
  readonly redactionPosture: "protected-memory-only";
  readonly wireStatus: "not-materialized";
  readonly authorizationStatus: "not-evaluated";
}

export interface CommandPreparationReceipt {
  readonly receiptRevision: typeof commandPreparationReceiptRevision;
  readonly catalogRevision: typeof commandCatalogRevision;
  readonly intentRevision: typeof commandIntentRevision;
  readonly parameterBindingRevision: typeof commandParameterBindingRevision;
  readonly reviewRevision: typeof commandReviewRevision;
  readonly commandKey: CommandKey;
  readonly operationId: OperationId;
  readonly boundary: SideEffectBoundary;
  readonly readWriteClass: CommandReadWriteClass;
  readonly requestClass: CommandRequestClass;
  readonly contextGeneration: number;
  readonly deploymentPolicyGeneration: number;
  readonly capabilityGeneration: number;
  readonly actorKind: CommandReceiptActorKind;
  readonly nodeEvidenceState: EvidenceState;
  readonly capabilityState: "supported";
  readonly target: CommandSafeTargetSummary;
  readonly riskFacets: readonly RiskFacet[];
  readonly confirmationClass: ConfirmationClass;
  readonly acknowledgement: CommandAcknowledgementState;
  readonly reversibility: Reversibility;
  readonly idempotency: IdempotencyEvidence;
  readonly retryPolicy: RetryPolicy;
  readonly concurrencyScope: ConcurrencyScope;
  readonly postconditionClass: PostconditionClass;
  readonly state: CommandPreparationState;
  readonly terminationReason: CommandTerminationReason;
  readonly request: "not-admitted";
  readonly dispatch: "not-dispatched";
  readonly externalAttempt: "not-attempted";
  readonly outcome: "unavailable";
  readonly omissionIds: typeof commandReceiptOmissionIds;
  readonly redactionPosture: "safe-local-summary";
}

class InvalidCommandDtoError extends Error {}
const controlCharacterPattern = /[\u0000-\u001f\u007f-\u009f]/u;
const maximumCanonicalContainerDepth = 64;
const maximumCanonicalValueNodes = 100_000;
const maximumCanonicalContainerMembers = 10_000;
const maximumCanonicalObjectKeyLength = 1_024;
const maximumCanonicalStringLength = 1_048_576;

interface CapturedRecord {
  readonly keys: readonly string[];
  readonly values: Readonly<Record<string, unknown>>;
}

function reject(): never {
  throw new InvalidCommandDtoError("invalid-command-dto");
}

function success<Value>(value: Value): ParseResult<Value> {
  return Object.freeze({ ok: true, value });
}

function failure(field: string): ParseResult<never> {
  return Object.freeze({
    error: Object.freeze({ code: "invalid-format" as const, field }),
    ok: false,
  });
}

function wellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return false;
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function captureRecord(input: unknown): CapturedRecord {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return reject();
  }
  const prototype = Reflect.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) return reject();
  const ownKeys = Reflect.ownKeys(input);
  if (ownKeys.length > maximumCanonicalContainerMembers) return reject();
  const keys: string[] = [];
  const values: Record<string, unknown> = Object.create(null) as Record<
    string,
    unknown
  >;
  for (const key of ownKeys) {
    if (typeof key !== "string") return reject();
    const descriptor = Reflect.getOwnPropertyDescriptor(input, key);
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      !descriptor.enumerable
    ) {
      return reject();
    }
    keys.push(key);
    Object.defineProperty(values, key, {
      configurable: false,
      enumerable: true,
      value: descriptor.value,
      writable: false,
    });
  }
  return Object.freeze({
    keys: Object.freeze(keys),
    values: Object.freeze(values),
  });
}

function exactRecord(
  input: unknown,
  expectedKeys: readonly string[],
): Readonly<Record<string, unknown>> {
  const captured = captureRecord(input);
  if (captured.keys.length !== expectedKeys.length) return reject();
  const actual = new Set(captured.keys);
  if (actual.size !== expectedKeys.length) return reject();
  for (const key of expectedKeys) {
    if (!actual.has(key)) return reject();
  }
  return captured.values;
}

function field(
  record: Readonly<Record<string, unknown>>,
  key: string,
): unknown {
  const descriptor = Reflect.getOwnPropertyDescriptor(record, key);
  return descriptor !== undefined && "value" in descriptor
    ? descriptor.value
    : reject();
}

function captureArray(input: unknown): readonly unknown[] {
  if (!Array.isArray(input)) return reject();
  if (Reflect.getPrototypeOf(input) !== Array.prototype) return reject();
  const lengthDescriptor = Reflect.getOwnPropertyDescriptor(input, "length");
  if (
    lengthDescriptor === undefined ||
    !("value" in lengthDescriptor) ||
    !Number.isSafeInteger(lengthDescriptor.value) ||
    lengthDescriptor.value < 0 ||
    lengthDescriptor.value > maximumCanonicalContainerMembers
  ) {
    return reject();
  }
  const length = lengthDescriptor.value;
  const ownKeys = Reflect.ownKeys(input);
  if (ownKeys.length !== length + 1) return reject();
  const output: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Reflect.getOwnPropertyDescriptor(input, String(index));
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      !descriptor.enumerable
    ) {
      return reject();
    }
    output.push(descriptor.value);
  }
  for (const key of ownKeys) {
    if (typeof key !== "string") return reject();
    if (key === "length") continue;
    if (!/^(?:0|[1-9][0-9]*)$/u.test(key)) return reject();
    const index = Number(key);
    if (!Number.isSafeInteger(index) || index < 0 || index >= length) {
      return reject();
    }
  }
  return Object.freeze(output);
}

function captureLiteral<Value extends string>(
  input: unknown,
  value: Value,
): Value {
  return input === value ? value : reject();
}

function captureClosed<const Values extends readonly string[]>(
  input: unknown,
  values: Values,
): Values[number] {
  return typeof input === "string" &&
    (values as readonly string[]).includes(input)
    ? input
    : reject();
}

function captureGeneration(input: unknown): number {
  return typeof input === "number" && Number.isSafeInteger(input) && input >= 0
    ? input
    : reject();
}

function requireParsed<Value>(result: ParseResult<Value>): Value {
  return result.ok ? result.value : reject();
}

function captureCanonicalValue(
  input: unknown,
  depth: number,
  ancestors: WeakSet<object>,
  counters: { nodes: number },
): CommandApplicationValue {
  counters.nodes += 1;
  if (counters.nodes > maximumCanonicalValueNodes) return reject();
  if (input === null || typeof input === "boolean") return input;
  if (typeof input === "number") {
    if (!Number.isFinite(input)) return reject();
    return Object.is(input, -0) ? 0 : input;
  }
  if (typeof input === "string") {
    if (
      input.length > maximumCanonicalStringLength ||
      !wellFormedUnicode(input)
    ) {
      return reject();
    }
    return input;
  }
  if (typeof input !== "object") return reject();
  if (depth >= maximumCanonicalContainerDepth || ancestors.has(input)) {
    return reject();
  }
  ancestors.add(input);
  try {
    if (Array.isArray(input)) {
      return Object.freeze(
        captureArray(input).map((value) =>
          captureCanonicalValue(value, depth + 1, ancestors, counters),
        ),
      );
    }
    const captured = captureRecord(input);
    const sortedKeys = [...captured.keys].sort();
    const output: Record<string, CommandApplicationValue> = {};
    for (const key of sortedKeys) {
      if (
        key.length > maximumCanonicalObjectKeyLength ||
        !wellFormedUnicode(key)
      ) {
        return reject();
      }
      Object.defineProperty(output, key, {
        configurable: false,
        enumerable: true,
        value: captureCanonicalValue(
          field(captured.values, key),
          depth + 1,
          ancestors,
          counters,
        ),
        writable: false,
      });
    }
    return Object.freeze(output);
  } finally {
    ancestors.delete(input);
  }
}

function captureApplicationIntent(input: unknown): CommandApplicationIntent {
  const value = captureCanonicalValue(input, 0, new WeakSet(), { nodes: 0 });
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    Reflect.ownKeys(value).length === 0
  ) {
    return reject();
  }
  return value as CommandApplicationIntent;
}

function captureCanonicalOrderedSet<const Values extends readonly string[]>(
  input: unknown,
  order: Values,
  allowEmpty: boolean,
): readonly Values[number][] {
  const values = captureArray(input);
  if (!allowEmpty && values.length === 0) return reject();
  const output: Values[number][] = [];
  let previousIndex = -1;
  for (const value of values) {
    const captured = captureClosed(value, order);
    const index = (order as readonly string[]).indexOf(captured);
    if (index <= previousIndex) return reject();
    previousIndex = index;
    output.push(captured);
  }
  return Object.freeze(output);
}

function captureExactTuple<const Values extends readonly string[]>(
  input: unknown,
  expected: Values,
): Values {
  const values = captureArray(input);
  if (values.length !== expected.length) return reject();
  for (let index = 0; index < expected.length; index += 1) {
    if (values[index] !== expected[index]) return reject();
  }
  return Object.freeze([...expected]) as unknown as Values;
}

function sameValues(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

function captureCommandTarget(input: unknown): CommandTarget {
  const captured = captureRecord(input);
  const kind = field(captured.values, "kind");
  switch (kind) {
    case "document": {
      const value = exactCapturedRecord(captured, [
        "kind",
        "collectionVersionId",
        "documentId",
      ]);
      return Object.freeze({
        collectionVersionId: requireParsed(
          parseCollectionVersionId(field(value, "collectionVersionId")),
        ),
        documentId: requireParsed(parseDocumentId(field(value, "documentId"))),
        kind,
      });
    }
    case "bound-transaction": {
      const value = exactCapturedRecord(captured, ["kind", "transactionId"]);
      return Object.freeze({
        kind,
        transactionId: requireParsed(
          parseTransactionId(field(value, "transactionId")),
        ),
      });
    }
    case "collection-version": {
      const value = exactCapturedRecord(captured, [
        "kind",
        "collectionVersionId",
      ]);
      return Object.freeze({
        collectionVersionId: requireParsed(
          parseCollectionVersionId(field(value, "collectionVersionId")),
        ),
        kind,
      });
    }
    case "nac-relation": {
      const value = exactCapturedRecord(captured, [
        "kind",
        "actorDid",
        "relation",
        "authorityBinding",
      ]);
      const authority = exactRecord(field(value, "authorityBinding"), [
        "kind",
        "contextGeneration",
      ]);
      return Object.freeze({
        actorDid: requireParsed(
          parseActorDidCandidate(field(value, "actorDid")),
        ),
        authorityBinding: Object.freeze({
          contextGeneration: captureGeneration(
            field(authority, "contextGeneration"),
          ),
          kind: captureLiteral(
            field(authority, "kind"),
            "current-node-authority",
          ),
        }),
        kind,
        relation: captureLiteral(field(value, "relation"), "admin"),
      });
    }
    case "local-node-profile": {
      const value = exactCapturedRecord(captured, ["kind", "profileKey"]);
      return Object.freeze({
        kind,
        profileKey: requireParsed(
          parseNodeProfileKey(field(value, "profileKey")),
        ),
      });
    }
    case "key-entry": {
      const value = exactCapturedRecord(captured, ["kind", "keyHandle"]);
      return Object.freeze({
        keyHandle: requireParsed(
          parseKeyEntryHandle(field(value, "keyHandle")),
        ),
        kind,
      });
    }
    default:
      return reject();
  }
}

function exactCapturedRecord(
  captured: CapturedRecord,
  expectedKeys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (captured.keys.length !== expectedKeys.length) return reject();
  const actual = new Set(captured.keys);
  if (
    actual.size !== expectedKeys.length ||
    expectedKeys.some((key) => !actual.has(key))
  ) {
    return reject();
  }
  return captured.values;
}

function captureSafeTargetSummary(input: unknown): CommandSafeTargetSummary {
  const value = exactRecord(input, ["kind", "cardinality", "identifiers"]);
  return Object.freeze({
    cardinality: captureLiteral(field(value, "cardinality"), "one"),
    identifiers: captureLiteral(field(value, "identifiers"), "withheld"),
    kind: captureClosed(field(value, "kind"), [
      "document",
      "bound-transaction",
      "collection-version",
      "nac-relation",
      "local-node-profile",
      "key-entry",
    ] as const),
  });
}

function captureConfirmation(input: unknown): CommandConfirmation {
  const captured = captureRecord(input);
  const ceremony = captureClosed(
    field(captured.values, "ceremony"),
    confirmationCeremonies,
  );
  const confirmationClass = captureClosed(
    field(captured.values, "class"),
    confirmationClasses,
  );
  if (ceremony === "typed-critical") {
    const value = exactCapturedRecord(captured, [
      "class",
      "ceremony",
      "requiredPhrase",
    ]);
    const phrase = field(value, "requiredPhrase");
    if (
      typeof phrase !== "string" ||
      phrase.length === 0 ||
      phrase.length > maximumCommandConfirmationPhraseLength ||
      controlCharacterPattern.test(phrase) ||
      !wellFormedUnicode(phrase)
    ) {
      return reject();
    }
    return Object.freeze({
      ceremony,
      class: confirmationClass,
      requiredPhrase: phrase,
    });
  }
  exactCapturedRecord(captured, ["class", "ceremony"]);
  return Object.freeze({ ceremony, class: confirmationClass });
}

function captureNoticeIds(
  input: unknown,
  boundary: SideEffectBoundary,
): readonly CommandNoticeId[] {
  const expected =
    boundary === "defradb-transactional"
      ? commandNoticeIds.filter(
          (value) => value !== "effect-outside-defradb-transaction",
        )
      : [...commandNoticeIds];
  return captureExactTuple(input, expected);
}

function validTermination(
  state: CommandPreparationState,
  reason: CommandTerminationReason,
): boolean {
  if (
    state === "reviewed" ||
    state === "acknowledged" ||
    state === "adapter-preparation-ready"
  ) {
    return reason === "none";
  }
  if (state === "cancelled-before-request-admission") {
    return reason === "explicit-cancel";
  }
  return reason !== "none" && reason !== "explicit-cancel";
}

function validAcknowledgement(
  state: CommandPreparationState,
  acknowledgement: CommandAcknowledgementState,
): boolean {
  if (state === "reviewed") return acknowledgement === "not-recorded";
  if (state === "acknowledged" || state === "adapter-preparation-ready") {
    return acknowledgement === "recorded";
  }
  return true;
}

export function parseCommandTarget(input: unknown): ParseResult<CommandTarget> {
  try {
    return success(captureCommandTarget(input));
  } catch {
    return failure("commandTarget");
  }
}

export function parseCommandIntentReview(
  input: unknown,
): ParseResult<CommandIntentReview> {
  try {
    const value = exactRecord(input, [
      "catalogRevision",
      "intentRevision",
      "parameterBindingRevision",
      "reviewRevision",
      "commandKey",
      "operationId",
      "contextGeneration",
      "runtime",
      "boundary",
      "readWriteClass",
      "requestClass",
      "applicationIntent",
      "target",
      "safeTargetSummary",
      "baselineRiskFacets",
      "finalRiskFacets",
      "escalationReasonIds",
      "reversibility",
      "idempotency",
      "retryPolicy",
      "concurrencyScope",
      "sensitivityClasses",
      "transactionPosture",
      "evidencePosture",
      "temporalPosture",
      "confirmation",
      "postconditionClass",
      "noticeIds",
      "recoveryMessageId",
      "cancellationMessageId",
      "omissionIds",
      "redactionPosture",
      "wireStatus",
      "authorizationStatus",
    ]);
    const boundary = captureClosed(
      field(value, "boundary"),
      sideEffectBoundaries,
    );
    const target = captureCommandTarget(field(value, "target"));
    const safeTargetSummary = captureSafeTargetSummary(
      field(value, "safeTargetSummary"),
    );
    if (target.kind !== safeTargetSummary.kind) return reject();
    const contextGeneration = captureGeneration(
      field(value, "contextGeneration"),
    );
    if (
      target.kind === "nac-relation" &&
      target.authorityBinding.contextGeneration !== contextGeneration
    ) {
      return reject();
    }
    const baselineRiskFacets = captureCanonicalOrderedSet(
      field(value, "baselineRiskFacets"),
      riskFacets,
      false,
    );
    const finalRiskFacets = captureCanonicalOrderedSet(
      field(value, "finalRiskFacets"),
      riskFacets,
      false,
    );
    if (!sameValues(baselineRiskFacets, finalRiskFacets)) return reject();
    const review = Object.freeze({
      applicationIntent: captureApplicationIntent(
        field(value, "applicationIntent"),
      ),
      authorizationStatus: captureLiteral(
        field(value, "authorizationStatus"),
        "not-evaluated",
      ),
      baselineRiskFacets,
      boundary,
      cancellationMessageId: captureClosed(
        field(value, "cancellationMessageId"),
        commandCancellationMessageIds,
      ),
      catalogRevision: captureLiteral(
        field(value, "catalogRevision"),
        commandCatalogRevision,
      ),
      commandKey: requireParsed(parseCommandKey(field(value, "commandKey"))),
      concurrencyScope: captureClosed(
        field(value, "concurrencyScope"),
        concurrencyScopes,
      ),
      confirmation: captureConfirmation(field(value, "confirmation")),
      contextGeneration,
      escalationReasonIds: captureExactTuple(
        field(value, "escalationReasonIds"),
        [] as const,
      ),
      evidencePosture: captureClosed(
        field(value, "evidencePosture"),
        evidencePostures,
      ),
      finalRiskFacets,
      idempotency: captureClosed(
        field(value, "idempotency"),
        idempotencyEvidenceValues,
      ),
      intentRevision: captureLiteral(
        field(value, "intentRevision"),
        commandIntentRevision,
      ),
      noticeIds: captureNoticeIds(field(value, "noticeIds"), boundary),
      omissionIds: captureExactTuple(
        field(value, "omissionIds"),
        commandReviewOmissionIds,
      ),
      operationId: requireParsed(parseOperationId(field(value, "operationId"))),
      parameterBindingRevision: captureLiteral(
        field(value, "parameterBindingRevision"),
        commandParameterBindingRevision,
      ),
      postconditionClass: captureClosed(
        field(value, "postconditionClass"),
        postconditionClasses,
      ),
      readWriteClass: captureClosed(
        field(value, "readWriteClass"),
        commandReadWriteClasses,
      ),
      recoveryMessageId: captureClosed(
        field(value, "recoveryMessageId"),
        commandRecoveryMessageIds,
      ),
      redactionPosture: captureLiteral(
        field(value, "redactionPosture"),
        "protected-memory-only",
      ),
      requestClass: captureClosed(
        field(value, "requestClass"),
        commandRequestClasses,
      ),
      retryPolicy: captureClosed(field(value, "retryPolicy"), retryPolicies),
      reversibility: captureClosed(
        field(value, "reversibility"),
        reversibilities,
      ),
      reviewRevision: captureLiteral(
        field(value, "reviewRevision"),
        commandReviewRevision,
      ),
      runtime: captureClosed(field(value, "runtime"), runtimeModes),
      safeTargetSummary,
      sensitivityClasses: captureCanonicalOrderedSet(
        field(value, "sensitivityClasses"),
        sensitivityClasses,
        false,
      ),
      target,
      temporalPosture: captureClosed(
        field(value, "temporalPosture"),
        temporalPostures,
      ),
      transactionPosture: captureClosed(
        field(value, "transactionPosture"),
        transactionPostures,
      ),
      wireStatus: captureLiteral(
        field(value, "wireStatus"),
        "not-materialized",
      ),
    } satisfies CommandIntentReview);
    return success(review);
  } catch {
    return failure("commandIntentReview");
  }
}

export function parseCommandPreparationReceipt(
  input: unknown,
): ParseResult<CommandPreparationReceipt> {
  try {
    const value = exactRecord(input, [
      "receiptRevision",
      "catalogRevision",
      "intentRevision",
      "parameterBindingRevision",
      "reviewRevision",
      "commandKey",
      "operationId",
      "boundary",
      "readWriteClass",
      "requestClass",
      "contextGeneration",
      "deploymentPolicyGeneration",
      "capabilityGeneration",
      "actorKind",
      "nodeEvidenceState",
      "capabilityState",
      "target",
      "riskFacets",
      "confirmationClass",
      "acknowledgement",
      "reversibility",
      "idempotency",
      "retryPolicy",
      "concurrencyScope",
      "postconditionClass",
      "state",
      "terminationReason",
      "request",
      "dispatch",
      "externalAttempt",
      "outcome",
      "omissionIds",
      "redactionPosture",
    ]);
    const state = captureClosed(
      field(value, "state"),
      commandPreparationStates,
    );
    const terminationReason = captureClosed(
      field(value, "terminationReason"),
      commandTerminationReasons,
    );
    const acknowledgement = captureClosed(
      field(value, "acknowledgement"),
      commandAcknowledgementStates,
    );
    if (
      !validTermination(state, terminationReason) ||
      !validAcknowledgement(state, acknowledgement)
    ) {
      return reject();
    }
    const receipt = Object.freeze({
      acknowledgement,
      actorKind: captureClosed(
        field(value, "actorKind"),
        commandReceiptActorKinds,
      ),
      boundary: captureClosed(field(value, "boundary"), sideEffectBoundaries),
      capabilityGeneration: captureGeneration(
        field(value, "capabilityGeneration"),
      ),
      capabilityState: captureLiteral(
        field(value, "capabilityState"),
        "supported",
      ),
      catalogRevision: captureLiteral(
        field(value, "catalogRevision"),
        commandCatalogRevision,
      ),
      commandKey: requireParsed(parseCommandKey(field(value, "commandKey"))),
      concurrencyScope: captureClosed(
        field(value, "concurrencyScope"),
        concurrencyScopes,
      ),
      confirmationClass: captureClosed(
        field(value, "confirmationClass"),
        confirmationClasses,
      ),
      contextGeneration: captureGeneration(field(value, "contextGeneration")),
      deploymentPolicyGeneration: captureGeneration(
        field(value, "deploymentPolicyGeneration"),
      ),
      dispatch: captureLiteral(field(value, "dispatch"), "not-dispatched"),
      externalAttempt: captureLiteral(
        field(value, "externalAttempt"),
        "not-attempted",
      ),
      idempotency: captureClosed(
        field(value, "idempotency"),
        idempotencyEvidenceValues,
      ),
      intentRevision: captureLiteral(
        field(value, "intentRevision"),
        commandIntentRevision,
      ),
      nodeEvidenceState: captureClosed(
        field(value, "nodeEvidenceState"),
        evidenceStates,
      ),
      omissionIds: captureExactTuple(
        field(value, "omissionIds"),
        commandReceiptOmissionIds,
      ),
      operationId: requireParsed(parseOperationId(field(value, "operationId"))),
      outcome: captureLiteral(field(value, "outcome"), "unavailable"),
      parameterBindingRevision: captureLiteral(
        field(value, "parameterBindingRevision"),
        commandParameterBindingRevision,
      ),
      postconditionClass: captureClosed(
        field(value, "postconditionClass"),
        postconditionClasses,
      ),
      readWriteClass: captureClosed(
        field(value, "readWriteClass"),
        commandReadWriteClasses,
      ),
      receiptRevision: captureLiteral(
        field(value, "receiptRevision"),
        commandPreparationReceiptRevision,
      ),
      redactionPosture: captureLiteral(
        field(value, "redactionPosture"),
        "safe-local-summary",
      ),
      request: captureLiteral(field(value, "request"), "not-admitted"),
      requestClass: captureClosed(
        field(value, "requestClass"),
        commandRequestClasses,
      ),
      retryPolicy: captureClosed(field(value, "retryPolicy"), retryPolicies),
      reversibility: captureClosed(
        field(value, "reversibility"),
        reversibilities,
      ),
      reviewRevision: captureLiteral(
        field(value, "reviewRevision"),
        commandReviewRevision,
      ),
      riskFacets: captureCanonicalOrderedSet(
        field(value, "riskFacets"),
        riskFacets,
        false,
      ),
      state,
      target: captureSafeTargetSummary(field(value, "target")),
      terminationReason,
    } satisfies CommandPreparationReceipt);
    return success(receipt);
  } catch {
    return failure("commandPreparationReceipt");
  }
}
