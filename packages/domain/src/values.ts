declare const domainBrand: unique symbol;

type Brand<Value, Name extends string> = Value & {
  readonly [domainBrand]: Name;
};

export type ActorFingerprint = Brand<string, "ActorFingerprint">;
export type AttemptId = Brand<string, "AttemptId">;
export type ApiContractRevision = Brand<string, "ApiContractRevision">;
export type CapabilityContractRevision = Brand<
  string,
  "CapabilityContractRevision"
>;
export type CapabilityId = Brand<string, "CapabilityId">;
export type CapabilityProfileFingerprint = Brand<
  string,
  "CapabilityProfileFingerprint"
>;
export type CanonicalParamsHash = Brand<string, "CanonicalParamsHash">;
export type CollectionVersionId = Brand<string, "CollectionVersionId">;
export type CollectionVersionFingerprint = Brand<
  string,
  "CollectionVersionFingerprint"
>;
export type ContextInstanceId = Brand<string, "ContextInstanceId">;
export type ContextRevision = Brand<number, "ContextRevision">;
export type CredentialFingerprint = Brand<string, "CredentialFingerprint">;
export type DacAuthorityFingerprint = Brand<string, "DacAuthorityFingerprint">;
export type EndpointFingerprint = Brand<string, "EndpointFingerprint">;
export type ErrorCode = Brand<string, "ErrorCode">;
export type EvidenceContractRevision = Brand<
  string,
  "EvidenceContractRevision"
>;
export type EvidenceReference = Brand<string, "EvidenceReference">;
export type GlobalSchemaFingerprint = Brand<string, "GlobalSchemaFingerprint">;
export type IsoInstant = Brand<string, "IsoInstant">;
export type NodeIdentityFingerprint = Brand<string, "NodeIdentityFingerprint">;
export type NacAuthorityFingerprint = Brand<string, "NacAuthorityFingerprint">;
export type NodeOverlayFingerprint = Brand<string, "NodeOverlayFingerprint">;
export type NodeProfileKey = Brand<string, "NodeProfileKey">;
export type OperationId = Brand<string, "OperationId">;
export type ParamsHash = Brand<string, "ParamsHash">;
export type ProfileLabel = Brand<string, "ProfileLabel">;
export type RequestId = Brand<string, "RequestId">;
export type RequestOwnerId = Brand<string, "RequestOwnerId">;
export type SafeMessage = Brand<string, "SafeMessage">;
export type StreamEpochId = Brand<string, "StreamEpochId">;
export type StreamId = Brand<string, "StreamId">;
export type StreamOwnerId = Brand<string, "StreamOwnerId">;
export type TemporalTargetFingerprint = Brand<
  string,
  "TemporalTargetFingerprint"
>;
export type TemporalTargetId = Brand<string, "TemporalTargetId">;
export type TransactionFingerprint = Brand<string, "TransactionFingerprint">;
export type TransactionId = Brand<string, "TransactionId">;

export type ParseErrorCode =
  | "control-character"
  | "empty"
  | "invalid-format"
  | "not-number"
  | "not-string"
  | "out-of-range"
  | "surrounding-whitespace"
  | "too-long";

export interface ParseError {
  readonly code: ParseErrorCode;
  readonly field: string;
}

export type ParseResult<Value> =
  | Readonly<{ readonly ok: true; readonly value: Value }>
  | Readonly<{ readonly error: ParseError; readonly ok: false }>;

export const maximumLocalKeyLength = 128;
export const maximumOpaqueIdentifierLength = 512;
export const maximumProfileLabelLength = 120;
export const maximumSafeMessageLength = 1_000;

const localKeyPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/u;
const fingerprintPattern = /^sha256:[0-9a-f]{64}$/u;
const canonicalInstantPattern =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u;
const controlCharacterPattern = /[\u0000-\u001f\u007f-\u009f]/u;
const unicodeLineSeparatorPattern = /[\u2028\u2029]/u;

function success<Value>(value: Value): ParseResult<Value> {
  return Object.freeze({ ok: true, value });
}

function failure(field: string, code: ParseErrorCode): ParseResult<never> {
  return Object.freeze({
    error: Object.freeze({ code, field }),
    ok: false,
  });
}

function parseString(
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

function parseLocalKey<Name extends string>(
  input: unknown,
  field: string,
): ParseResult<Brand<string, Name>> {
  const parsed = parseString(input, field, maximumLocalKeyLength);
  if (!parsed.ok) return parsed;
  if (!localKeyPattern.test(parsed.value)) {
    return failure(field, "invalid-format");
  }
  return success(parsed.value as Brand<string, Name>);
}

function parseOpaqueIdentifier<Name extends string>(
  input: unknown,
  field: string,
): ParseResult<Brand<string, Name>> {
  const parsed = parseString(input, field, maximumOpaqueIdentifierLength);
  return parsed.ok ? success(parsed.value as Brand<string, Name>) : parsed;
}

function parseFingerprint<Name extends string>(
  input: unknown,
  field: string,
): ParseResult<Brand<string, Name>> {
  const parsed = parseString(input, field, "sha256:".length + 64);
  if (!parsed.ok) return parsed;
  if (!fingerprintPattern.test(parsed.value)) {
    return failure(field, "invalid-format");
  }
  return success(parsed.value as Brand<string, Name>);
}

export function parseActorFingerprint(
  input: unknown,
): ParseResult<ActorFingerprint> {
  return parseFingerprint(input, "actorFingerprint");
}

export function parseAttemptId(input: unknown): ParseResult<AttemptId> {
  return parseLocalKey(input, "attemptId");
}

export function parseApiContractRevision(
  input: unknown,
): ParseResult<ApiContractRevision> {
  return parseOpaqueIdentifier(input, "apiContractRevision");
}

export function parseDacAuthorityFingerprint(
  input: unknown,
): ParseResult<DacAuthorityFingerprint> {
  return parseFingerprint(input, "dacAuthorityFingerprint");
}

export function parseCapabilityContractRevision(
  input: unknown,
): ParseResult<CapabilityContractRevision> {
  return parseOpaqueIdentifier(input, "capabilityContractRevision");
}

export function parseCapabilityId(input: unknown): ParseResult<CapabilityId> {
  return parseLocalKey(input, "capabilityId");
}

export function parseCapabilityProfileFingerprint(
  input: unknown,
): ParseResult<CapabilityProfileFingerprint> {
  return parseFingerprint(input, "capabilityProfileFingerprint");
}

export function parseCollectionVersionId(
  input: unknown,
): ParseResult<CollectionVersionId> {
  return parseOpaqueIdentifier(input, "collectionVersionId");
}

export function parseCollectionVersionFingerprint(
  input: unknown,
): ParseResult<CollectionVersionFingerprint> {
  return parseFingerprint(input, "collectionVersionFingerprint");
}

export function parseContextInstanceId(
  input: unknown,
): ParseResult<ContextInstanceId> {
  return parseLocalKey(input, "contextInstanceId");
}

export function parseContextRevision(
  input: unknown,
): ParseResult<ContextRevision> {
  if (typeof input !== "number" || Number.isNaN(input)) {
    return failure("contextRevision", "not-number");
  }
  if (!Number.isSafeInteger(input) || input < 0) {
    return failure("contextRevision", "out-of-range");
  }
  return success(input as ContextRevision);
}

export function nextContextRevision(
  current: ContextRevision,
): ParseResult<ContextRevision> {
  if (current >= Number.MAX_SAFE_INTEGER) {
    return failure("contextRevision", "out-of-range");
  }
  return success((current + 1) as ContextRevision);
}

export function parseCredentialFingerprint(
  input: unknown,
): ParseResult<CredentialFingerprint> {
  return parseFingerprint(input, "credentialFingerprint");
}

export function parseEndpointFingerprint(
  input: unknown,
): ParseResult<EndpointFingerprint> {
  return parseFingerprint(input, "endpointFingerprint");
}

export function parseErrorCode(input: unknown): ParseResult<ErrorCode> {
  return parseLocalKey(input, "errorCode");
}

export function parseEvidenceContractRevision(
  input: unknown,
): ParseResult<EvidenceContractRevision> {
  return parseOpaqueIdentifier(input, "evidenceContractRevision");
}

export function parseEvidenceReference(
  input: unknown,
): ParseResult<EvidenceReference> {
  return parseFingerprint(input, "evidenceReference");
}

export function parseGlobalSchemaFingerprint(
  input: unknown,
): ParseResult<GlobalSchemaFingerprint> {
  return parseFingerprint(input, "globalSchemaFingerprint");
}

export function parseIsoInstant(input: unknown): ParseResult<IsoInstant> {
  const parsed = parseString(input, "isoInstant", 24);
  if (!parsed.ok) return parsed;
  if (!canonicalInstantPattern.test(parsed.value)) {
    return failure("isoInstant", "invalid-format");
  }
  const instant = new Date(parsed.value);
  if (
    Number.isNaN(instant.valueOf()) ||
    instant.toISOString() !== parsed.value
  ) {
    return failure("isoInstant", "invalid-format");
  }
  return success(parsed.value as IsoInstant);
}

export function parseNodeIdentityFingerprint(
  input: unknown,
): ParseResult<NodeIdentityFingerprint> {
  return parseFingerprint(input, "nodeIdentityFingerprint");
}

export function parseNacAuthorityFingerprint(
  input: unknown,
): ParseResult<NacAuthorityFingerprint> {
  return parseFingerprint(input, "nacAuthorityFingerprint");
}

export function parseNodeOverlayFingerprint(
  input: unknown,
): ParseResult<NodeOverlayFingerprint> {
  return parseFingerprint(input, "nodeOverlayFingerprint");
}

export function parseNodeProfileKey(
  input: unknown,
): ParseResult<NodeProfileKey> {
  return parseLocalKey(input, "nodeProfileKey");
}

export function parseOperationId(input: unknown): ParseResult<OperationId> {
  return parseLocalKey(input, "operationId");
}

export function parseParamsHash(input: unknown): ParseResult<ParamsHash> {
  return parseFingerprint(input, "paramsHash");
}

export function parseProfileLabel(input: unknown): ParseResult<ProfileLabel> {
  const parsed = parseString(input, "profileLabel", maximumProfileLabelLength);
  return parsed.ok ? success(parsed.value as ProfileLabel) : parsed;
}

export function parseRequestId(input: unknown): ParseResult<RequestId> {
  return parseLocalKey(input, "requestId");
}

export function parseRequestOwnerId(
  input: unknown,
): ParseResult<RequestOwnerId> {
  return parseLocalKey(input, "requestOwnerId");
}

/**
 * Package-internal final shape assertion for audited fixed catalog literals
 * and colocated domain test scaffolding. Shape does not prove content safety.
 * This function is deliberately absent from the package-root API and must
 * never be used as a redactor or diagnostic ingress constructor.
 *
 * @internal
 */
export function attestSafeMessage(input: unknown): ParseResult<SafeMessage> {
  const parsed = parseString(input, "safeMessage", maximumSafeMessageLength);
  if (!parsed.ok) return parsed;
  if (unicodeLineSeparatorPattern.test(parsed.value)) {
    return failure("safeMessage", "control-character");
  }
  return success(parsed.value as SafeMessage);
}

export function parseStreamId(input: unknown): ParseResult<StreamId> {
  return parseLocalKey(input, "streamId");
}

export function parseStreamEpochId(input: unknown): ParseResult<StreamEpochId> {
  return parseLocalKey(input, "streamEpochId");
}

export function parseStreamOwnerId(input: unknown): ParseResult<StreamOwnerId> {
  return parseLocalKey(input, "streamOwnerId");
}

export function parseTemporalTargetFingerprint(
  input: unknown,
): ParseResult<TemporalTargetFingerprint> {
  return parseFingerprint(input, "temporalTargetFingerprint");
}

export function parseTemporalTargetId(
  input: unknown,
): ParseResult<TemporalTargetId> {
  return parseOpaqueIdentifier(input, "temporalTargetId");
}

export function parseTransactionFingerprint(
  input: unknown,
): ParseResult<TransactionFingerprint> {
  return parseFingerprint(input, "transactionFingerprint");
}

export function parseTransactionId(input: unknown): ParseResult<TransactionId> {
  return parseOpaqueIdentifier(input, "transactionId");
}
