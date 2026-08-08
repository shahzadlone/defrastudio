import {
  contextIdentityEquals,
  createContextIdentity,
  parseOperationId,
  resolveCacheScope,
  type CanonicalParamsHash,
  type ContextIdentity,
  type ContextKeyPart,
  type ContextSnapshot,
  type OperationId,
} from "@defrastudio/domain";

import {
  inspectPreparedParameterSnapshotForCommandLifecycle,
  releasePreparedParameterSnapshot,
  retainPreparedParameterSnapshot,
  takePreparedParameterSnapshot,
  type CanonicalParameterValue,
} from "./parameter-snapshot-store.ts";
import {
  notifyPreparedParameterAuthorityDisposal,
  notifyPreparedParameterContextRelease,
  notifyPreparedParameterIdentityRelease,
  registerPreparedParameterAuthorityKernel,
} from "./parameter-command-lifecycle.ts";

export type { CanonicalParameterValue } from "./parameter-snapshot-store.ts";

declare const preparedParameterIdentityBrand: unique symbol;
declare const sha256ServiceBrand: unique symbol;

export const parameterCanonicalizationRevision = "defrastudio-json-v1";
export const parameterHashDomain = "defrastudio.params";

export const maximumParameterContainerDepth = 64;
export const maximumParameterValueNodes = 100_000;
export const maximumParameterContainerMembers = 10_000;
export const maximumParameterObjectKeyLength = 1_024;
export const maximumParameterStringLength = 1_048_576;
export const maximumCanonicalParameterBytes = 16 * 1_024 * 1_024;
export const maximumPreparedIdentitiesPerAuthority = 100_000;
export const maximumRetainedParameterBytesPerAuthority = 256 * 1_024 * 1_024;
export const defaultPreparedIdentitiesPerAuthority = 1_000;
export const defaultRetainedParameterBytesPerAuthority = 64 * 1_024 * 1_024;

export interface Sha256Port {
  readonly digest: (input: Uint8Array) => Promise<Uint8Array>;
}

export interface Sha256Service {
  readonly [sha256ServiceBrand]: "Sha256Service";
}

export type Sha256ServiceInitialization =
  | Readonly<{ readonly ok: true; readonly service: Sha256Service }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "hash-provider-unavailable";
    }>;

export interface PreparedParameterIdentity {
  readonly canonicalByteLength: number;
  readonly hash: CanonicalParamsHash;
  readonly revision: typeof parameterCanonicalizationRevision;
  readonly valueNodeCount: number;
  readonly [preparedParameterIdentityBrand]: "PreparedParameterIdentity";
}

export type ParameterCanonicalizationFailure =
  | "accessor-property"
  | "canonical-byte-limit-exceeded"
  | "container-depth-limit-exceeded"
  | "container-member-limit-exceeded"
  | "cyclic-value"
  | "invalid-number"
  | "malformed-unicode"
  | "non-enumerable-property"
  | "non-plain-object"
  | "object-key-limit-exceeded"
  | "reflection-failed"
  | "sparse-array"
  | "string-limit-exceeded"
  | "symbol-property"
  | "unsupported-value"
  | "value-node-limit-exceeded";

export type ParameterPreparationFailureReason =
  | ParameterCanonicalizationFailure
  | "authority-byte-capacity-exhausted"
  | "authority-capacity-exhausted"
  | "authority-disposed"
  | "hash-provider-unavailable"
  | "invalid-context";

export interface CanonicalHashPurpose {
  readonly domain: "defrastudio.studio-build";
  readonly revision: "defrastudio-studio-build-v1";
}

export type CanonicalHashResult =
  | Readonly<{
      readonly canonicalByteLength: number;
      readonly digest: `sha256:${string}`;
      readonly ok: true;
      readonly valueNodeCount: number;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | ParameterCanonicalizationFailure
        | "hash-provider-unavailable"
        | "invalid-hash-purpose"
        | "invalid-hash-service";
    }>;

export type PreparedIdentityFailureReason =
  | "authority-disposed"
  | "forged-identity"
  | "identity-released"
  | "invalid-context"
  | "wrong-authority"
  | "wrong-context";

export type ParameterPreparationResult =
  | Readonly<{
      readonly identity: PreparedParameterIdentity;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ParameterPreparationFailureReason;
    }>;

export type PreparedIdentityResult<Value> =
  | Readonly<{ readonly ok: true; readonly value: Value }>
  | Readonly<{
      readonly ok: false;
      readonly reason: PreparedIdentityFailureReason;
    }>;

export interface ParameterAuthorityLimits {
  readonly maximumActiveIdentities?: number;
  readonly maximumRetainedCanonicalBytes?: number;
}

export interface ParameterAuthoritySnapshot {
  readonly activeIdentities: number;
  readonly disposed: boolean;
  readonly retainedCanonicalBytes: number;
}

export interface ContextReleaseResult {
  readonly releasedCanonicalBytes: number;
  readonly releasedIdentities: number;
}

export interface PreparedParameterAuthority {
  readonly dispose: () => ContextReleaseResult;
  readonly prepare: (
    context: ContextSnapshot,
    parameters: unknown,
  ) => Promise<ParameterPreparationResult>;
  readonly release: (
    identity: PreparedParameterIdentity,
    context: ContextSnapshot,
  ) => PreparedIdentityResult<true>;
  readonly releaseContext: (context: ContextSnapshot) => ContextReleaseResult;
  readonly snapshot: () => ParameterAuthoritySnapshot;
}

export type PreparedQueryKey = readonly [
  "defrastudio-query",
  2,
  readonly ContextKeyPart[],
  OperationId,
  typeof parameterCanonicalizationRevision,
  CanonicalParamsHash,
];

export type PreparedParameterMetadata = Readonly<{
  readonly canonicalByteLength: number;
  readonly hash: CanonicalParamsHash;
  readonly revision: typeof parameterCanonicalizationRevision;
  readonly valueNodeCount: number;
}>;

export type PreparedParameterValidationResult =
  | Readonly<{
      readonly metadata: PreparedParameterMetadata;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: PreparedIdentityFailureReason | "invalid-authority";
    }>;

export type PreparedQueryKeyResult =
  | Readonly<{ readonly key: PreparedQueryKey; readonly ok: true }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | PreparedIdentityFailureReason
        | "invalid-authority"
        | "invalid-operation";
    }>;

export type ParameterAuthorityCreation =
  | Readonly<{
      readonly authority: PreparedParameterAuthority;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-authority-limits" | "invalid-hash-service";
    }>;

interface Sha256ServiceRecord {
  available: boolean;
  readonly digest: (input: Uint8Array) => Promise<Uint8Array>;
  readonly receiver: Sha256Port;
  readonly seenProviderOutputBuffers: WeakSet<object>;
}

interface CanonicalizedParameters {
  readonly canonicalByteLength: number;
  readonly bytes: Uint8Array;
  readonly snapshot: CanonicalParameterValue;
  readonly valueNodeCount: number;
}

interface PreparedParameterRecord {
  readonly canonicalByteLength: number;
  readonly contextIdentity: ContextIdentity;
}

interface AuthorityState {
  activeIdentities: number;
  disposed: boolean;
  lifecycleMutation: boolean;
  pendingBytes: number;
  pendingIdentities: number;
  readonly pendingReservations: Set<PendingReservation>;
  readonly records: Map<PreparedParameterIdentity, PreparedParameterRecord>;
  retainedBytes: number;
}

type ParameterPreparationDiagnosticOutcome =
  | Readonly<{
      readonly kind: "accepted";
      readonly canonicalizationRevision: typeof parameterCanonicalizationRevision;
      readonly canonicalByteLength: number;
      readonly valueNodeCount: number;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason: ParameterPreparationFailureReason;
    }>;

interface ParameterPreparationDiagnosticRecord {
  readonly authorityToken: object;
  readonly context: ContextSnapshot | null;
  readonly outcome: ParameterPreparationDiagnosticOutcome;
}

interface ParameterDiagnosticAuthorityRecord {
  readonly authorityToken: object;
  readonly readSnapshot: () => ParameterAuthoritySnapshot;
}

interface PendingReservation {
  active: boolean;
  canonicalByteLength: number;
  readonly contextIdentity: ContextIdentity;
  revoked: boolean;
}

interface ParameterPreparationWork {
  readonly context: ContextSnapshot;
  readonly contextIdentity: ContextIdentity;
  readonly reservation: PendingReservation;
}

interface KernelPreparationRecord {
  phase: "cancelled" | "preparing" | "reserved";
  readonly work: ParameterPreparationWork;
}

const sha256Services = new WeakMap<object, Sha256ServiceRecord>();
const identityOwners = new WeakMap<object, object>();
const parameterDiagnosticAuthorities = new WeakMap<
  object,
  ParameterDiagnosticAuthorityRecord
>();
const parameterDiagnosticResults = new WeakMap<
  object,
  ParameterPreparationDiagnosticRecord
>();
const authorityValidators = new WeakMap<
  object,
  (
    identity: PreparedParameterIdentity,
    context: ContextSnapshot,
  ) =>
    | Readonly<{
        readonly metadata: PreparedParameterMetadata;
        readonly ok: true;
      }>
    | Readonly<{
        readonly ok: false;
        readonly reason: PreparedIdentityFailureReason;
      }>
>();

class CanonicalizationError extends Error {
  readonly reason: ParameterCanonicalizationFailure;

  constructor(reason: ParameterCanonicalizationFailure) {
    super("parameter-canonicalization-failed");
    this.name = "CanonicalizationError";
    this.reason = reason;
  }
}

function bytesEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function digestServiceIsAvailable(record: Sha256ServiceRecord): boolean {
  return record.available;
}

function wellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      if (index + 1 >= value.length) return false;
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function utf8ByteLength(value: string): number {
  let length = 0;
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit <= 0x7f) {
      length += 1;
    } else if (unit <= 0x7ff) {
      length += 2;
    } else if (unit >= 0xd800 && unit <= 0xdbff) {
      length += 4;
      index += 1;
    } else {
      length += 3;
    }
  }
  return length;
}

function encodeUtf8(value: string): Uint8Array {
  const result = new Uint8Array(utf8ByteLength(value));
  let offset = 0;
  for (let index = 0; index < value.length; index += 1) {
    let codePoint = value.charCodeAt(index);
    if (codePoint <= 0x7f) {
      result[offset] = codePoint;
      offset += 1;
    } else if (codePoint <= 0x7ff) {
      result[offset] = 0xc0 | (codePoint >> 6);
      result[offset + 1] = 0x80 | (codePoint & 0x3f);
      offset += 2;
    } else if (codePoint >= 0xd800 && codePoint <= 0xdbff) {
      const low = value.charCodeAt(index + 1);
      codePoint = 0x10000 + ((codePoint - 0xd800) << 10) + (low - 0xdc00);
      result[offset] = 0xf0 | (codePoint >> 18);
      result[offset + 1] = 0x80 | ((codePoint >> 12) & 0x3f);
      result[offset + 2] = 0x80 | ((codePoint >> 6) & 0x3f);
      result[offset + 3] = 0x80 | (codePoint & 0x3f);
      offset += 4;
      index += 1;
    } else {
      result[offset] = 0xe0 | (codePoint >> 12);
      result[offset + 1] = 0x80 | ((codePoint >> 6) & 0x3f);
      result[offset + 2] = 0x80 | (codePoint & 0x3f);
      offset += 3;
    }
  }
  return result;
}

function decodeHex(value: string): Uint8Array {
  const result = new Uint8Array(value.length / 2);
  for (let index = 0; index < result.length; index += 1) {
    result[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return result;
}

function encodeHex(value: Uint8Array): string {
  let result = "";
  for (const byte of value) result += byte.toString(16).padStart(2, "0");
  return result;
}

function concatenateBytes(left: Uint8Array, right: Uint8Array): Uint8Array {
  const result = new Uint8Array(left.length + right.length);
  result.set(left, 0);
  result.set(right, left.length);
  return result;
}

const conformanceVectors = Object.freeze([
  Object.freeze({
    expected:
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    input: "",
  }),
  Object.freeze({
    expected:
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    input: "abc",
  }),
  Object.freeze({
    expected:
      "59b271ae1bbcb1d31d41929817f4b16fb439eb4f31520b5ad1d5ce98920a7138",
    input: "a\u0000b",
  }),
  Object.freeze({
    expected:
      "3ba0cfb6375ec7f89cbc6db1796df175f359576a44a64538b9189402291da6f9",
    input: "é漢",
  }),
  Object.freeze({
    expected:
      "f0443a342c5ef54783a111b51ba56c938e474c32324d90c3a60c9c8e3a37e2d9",
    input: "😀",
  }),
]);

async function checkedDigest(
  record: Sha256ServiceRecord,
  source: Uint8Array,
): Promise<Uint8Array | null> {
  if (!record.available) return null;
  const input = new Uint8Array(source);
  const expectedInput = new Uint8Array(input);
  try {
    const untrusted = await Reflect.apply(record.digest, record.receiver, [
      input,
    ]);
    if (
      !digestServiceIsAvailable(record) ||
      !bytesEqual(input, expectedInput) ||
      !(untrusted instanceof Uint8Array) ||
      untrusted.buffer === input.buffer ||
      record.seenProviderOutputBuffers.has(untrusted.buffer)
    ) {
      record.available = false;
      return null;
    }
    record.seenProviderOutputBuffers.add(untrusted.buffer);
    const result = new Uint8Array(untrusted);
    if (result.length !== 32) {
      record.available = false;
      return null;
    }
    return result;
  } catch {
    record.available = false;
    return null;
  }
}

export async function initializeSha256Service(
  port: Sha256Port,
): Promise<Sha256ServiceInitialization> {
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(port, "digest");
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      typeof descriptor.value !== "function"
    ) {
      return Object.freeze({ ok: false, reason: "hash-provider-unavailable" });
    }
    const record: Sha256ServiceRecord = {
      available: true,
      digest: descriptor.value,
      receiver: port,
      seenProviderOutputBuffers: new WeakSet(),
    };
    const outputs: Uint8Array[] = [];
    for (const vector of conformanceVectors) {
      const output = await checkedDigest(record, encodeUtf8(vector.input));
      if (
        output === null ||
        !bytesEqual(output, decodeHex(vector.expected)) ||
        outputs.some((previous) => previous.buffer === output.buffer)
      ) {
        return Object.freeze({
          ok: false,
          reason: "hash-provider-unavailable",
        });
      }
      outputs.push(output);
    }
    const service = Object.freeze({}) as Sha256Service;
    sha256Services.set(service, record);
    return Object.freeze({ ok: true, service });
  } catch {
    return Object.freeze({ ok: false, reason: "hash-provider-unavailable" });
  }
}

class CanonicalWriter {
  readonly #parts: string[] = [];
  #byteLength = 0;

  get canonicalByteLength(): number {
    return this.#byteLength;
  }

  append(value: string): void {
    const addition = utf8ByteLength(value);
    if (addition > maximumCanonicalParameterBytes - this.#byteLength) {
      throw new CanonicalizationError("canonical-byte-limit-exceeded");
    }
    this.#byteLength += addition;
    this.#parts.push(value);
  }

  finish(): Uint8Array {
    return encodeUtf8(this.#parts.join(""));
  }
}

function isArrayIndex(key: string, length: number): boolean {
  if (!/^(?:0|[1-9][0-9]*)$/u.test(key)) return false;
  const index = Number(key);
  return Number.isSafeInteger(index) && index >= 0 && index < length;
}

function descriptorFor(value: object, key: PropertyKey): PropertyDescriptor {
  const descriptor = Reflect.getOwnPropertyDescriptor(value, key);
  if (descriptor === undefined)
    throw new CanonicalizationError("reflection-failed");
  return descriptor;
}

function canonicalizeParameters(
  input: unknown,
): CanonicalizedParameters | ParameterCanonicalizationFailure {
  const writer = new CanonicalWriter();
  const ancestors = new WeakSet();
  let valueNodeCount = 0;

  const visit = (
    value: unknown,
    containerDepth: number,
  ): CanonicalParameterValue => {
    valueNodeCount += 1;
    if (valueNodeCount > maximumParameterValueNodes) {
      throw new CanonicalizationError("value-node-limit-exceeded");
    }
    if (value === null) {
      writer.append("null");
      return null;
    }
    if (typeof value === "boolean") {
      writer.append(value ? "true" : "false");
      return value;
    }
    if (typeof value === "number") {
      if (!Number.isFinite(value))
        throw new CanonicalizationError("invalid-number");
      const serialized = JSON.stringify(value);
      writer.append(serialized);
      return Object.is(value, -0) ? 0 : value;
    }
    if (typeof value === "string") {
      if (value.length > maximumParameterStringLength) {
        throw new CanonicalizationError("string-limit-exceeded");
      }
      if (!wellFormedUnicode(value))
        throw new CanonicalizationError("malformed-unicode");
      const serialized = JSON.stringify(value);
      writer.append(serialized);
      return value;
    }
    if (typeof value !== "object") {
      throw new CanonicalizationError("unsupported-value");
    }
    if (containerDepth >= maximumParameterContainerDepth) {
      throw new CanonicalizationError("container-depth-limit-exceeded");
    }
    if (ancestors.has(value)) throw new CanonicalizationError("cyclic-value");
    ancestors.add(value);
    try {
      const keys = Reflect.ownKeys(value);
      if (Array.isArray(value)) {
        if (Reflect.getPrototypeOf(value) !== Array.prototype) {
          throw new CanonicalizationError("non-plain-object");
        }
        const lengthDescriptor = Reflect.getOwnPropertyDescriptor(
          value,
          "length",
        );
        if (
          lengthDescriptor === undefined ||
          !("value" in lengthDescriptor) ||
          !Number.isSafeInteger(lengthDescriptor.value) ||
          lengthDescriptor.value < 0
        ) {
          throw new CanonicalizationError("reflection-failed");
        }
        const length = lengthDescriptor.value;
        if (length > maximumParameterContainerMembers) {
          throw new CanonicalizationError("container-member-limit-exceeded");
        }
        for (const key of keys) {
          if (typeof key === "symbol")
            throw new CanonicalizationError("symbol-property");
          if (key === "length") continue;
          if (!isArrayIndex(key, length)) {
            throw new CanonicalizationError("sparse-array");
          }
        }
        const result: CanonicalParameterValue[] = [];
        writer.append("[");
        for (let index = 0; index < length; index += 1) {
          const descriptor = Reflect.getOwnPropertyDescriptor(
            value,
            String(index),
          );
          if (descriptor === undefined) {
            throw new CanonicalizationError("sparse-array");
          }
          if (!("value" in descriptor)) {
            throw new CanonicalizationError("accessor-property");
          }
          if (!descriptor.enumerable) {
            throw new CanonicalizationError("non-enumerable-property");
          }
          if (index > 0) writer.append(",");
          result.push(visit(descriptor.value, containerDepth + 1));
        }
        writer.append("]");
        return Object.freeze(result);
      }

      const prototype = Reflect.getPrototypeOf(value);
      if (prototype !== Object.prototype && prototype !== null) {
        throw new CanonicalizationError("non-plain-object");
      }
      if (keys.length > maximumParameterContainerMembers) {
        throw new CanonicalizationError("container-member-limit-exceeded");
      }
      const stringKeys: string[] = [];
      const descriptors = new Map<string, PropertyDescriptor>();
      for (const key of keys) {
        if (typeof key === "symbol")
          throw new CanonicalizationError("symbol-property");
        if (key.length > maximumParameterObjectKeyLength) {
          throw new CanonicalizationError("object-key-limit-exceeded");
        }
        if (!wellFormedUnicode(key))
          throw new CanonicalizationError("malformed-unicode");
        const descriptor = descriptorFor(value, key);
        if (!("value" in descriptor))
          throw new CanonicalizationError("accessor-property");
        if (!descriptor.enumerable) {
          throw new CanonicalizationError("non-enumerable-property");
        }
        stringKeys.push(key);
        descriptors.set(key, descriptor);
      }
      stringKeys.sort();
      const result: Record<string, CanonicalParameterValue> = {};
      writer.append("{");
      for (let index = 0; index < stringKeys.length; index += 1) {
        const key = stringKeys[index];
        if (key === undefined)
          throw new CanonicalizationError("reflection-failed");
        const descriptor = descriptors.get(key);
        if (descriptor === undefined || !("value" in descriptor)) {
          throw new CanonicalizationError("reflection-failed");
        }
        if (index > 0) writer.append(",");
        writer.append(JSON.stringify(key));
        writer.append(":");
        Object.defineProperty(result, key, {
          configurable: false,
          enumerable: true,
          value: visit(descriptor.value, containerDepth + 1),
          writable: false,
        });
      }
      writer.append("}");
      return Object.freeze(result);
    } finally {
      ancestors.delete(value);
    }
  };

  try {
    const snapshot = visit(input, 0);
    const bytes = writer.finish();
    return Object.freeze({
      canonicalByteLength: writer.canonicalByteLength,
      bytes,
      snapshot,
      valueNodeCount,
    });
  } catch (error) {
    return error instanceof CanonicalizationError
      ? error.reason
      : "reflection-failed";
  }
}

function validLimit(
  value: number | undefined,
  fallback: number,
): number | null {
  if (value === undefined) return fallback;
  return Number.isSafeInteger(value) && value > 0 && value <= fallback
    ? value
    : null;
}

interface CapturedAuthorityLimits {
  readonly maximumActiveIdentities: number | undefined;
  readonly maximumRetainedCanonicalBytes: number | undefined;
}

function captureAuthorityLimits(
  input: unknown,
): CapturedAuthorityLimits | null {
  if (typeof input !== "object" || input === null) return null;
  try {
    const active = Reflect.getOwnPropertyDescriptor(
      input,
      "maximumActiveIdentities",
    );
    const retained = Reflect.getOwnPropertyDescriptor(
      input,
      "maximumRetainedCanonicalBytes",
    );
    if (
      (active !== undefined && !("value" in active)) ||
      (retained !== undefined && !("value" in retained))
    ) {
      return null;
    }
    return Object.freeze({
      maximumActiveIdentities:
        active !== undefined && "value" in active
          ? (active.value as number | undefined)
          : undefined,
      maximumRetainedCanonicalBytes:
        retained !== undefined && "value" in retained
          ? (retained.value as number | undefined)
          : undefined,
    });
  } catch {
    return null;
  }
}

function contextIdentity(context: ContextSnapshot): ContextIdentity | null {
  try {
    return createContextIdentity(context);
  } catch {
    return null;
  }
}

function authorityIsDisposed(state: AuthorityState): boolean {
  return state.disposed;
}

function reservationIsRevoked(reservation: PendingReservation): boolean {
  return reservation.revoked;
}

function reservationIsActive(reservation: PendingReservation): boolean {
  return reservation.active;
}

function parameterEnvelope(canonicalBytes: Uint8Array): Uint8Array {
  return concatenateBytes(
    encodeUtf8(
      `${parameterHashDomain}\u0000${parameterCanonicalizationRevision}\u0000`,
    ),
    canonicalBytes,
  );
}

function controlledHashEnvelope(
  purpose: unknown,
  canonicalBytes: Uint8Array,
): Uint8Array | null {
  try {
    if (typeof purpose !== "object" || purpose === null) return null;
    const keys = Reflect.ownKeys(purpose);
    const domain = Reflect.getOwnPropertyDescriptor(purpose, "domain");
    const revision = Reflect.getOwnPropertyDescriptor(purpose, "revision");
    if (
      keys.length !== 2 ||
      domain === undefined ||
      !("value" in domain) ||
      domain.value !== "defrastudio.studio-build" ||
      revision === undefined ||
      !("value" in revision) ||
      revision.value !== "defrastudio-studio-build-v1"
    ) {
      return null;
    }
  } catch {
    return null;
  }
  return concatenateBytes(
    encodeUtf8(
      "defrastudio.studio-build\u0000defrastudio-studio-build-v1\u0000",
    ),
    canonicalBytes,
  );
}

export async function hashCanonicalJson(
  service: Sha256Service,
  purpose: CanonicalHashPurpose,
  value: unknown,
): Promise<CanonicalHashResult> {
  const serviceRecord = sha256Services.get(service);
  if (serviceRecord?.available !== true) {
    return Object.freeze({ ok: false, reason: "invalid-hash-service" });
  }
  let envelope: Uint8Array | null;
  try {
    envelope = controlledHashEnvelope(purpose, new Uint8Array());
  } catch {
    envelope = null;
  }
  if (envelope === null) {
    return Object.freeze({ ok: false, reason: "invalid-hash-purpose" });
  }
  const canonicalized = canonicalizeParameters(value);
  if (typeof canonicalized === "string") {
    return Object.freeze({ ok: false, reason: canonicalized });
  }
  envelope = controlledHashEnvelope(purpose, canonicalized.bytes);
  if (envelope === null) {
    return Object.freeze({ ok: false, reason: "invalid-hash-purpose" });
  }
  const digest = await checkedDigest(serviceRecord, envelope);
  if (digest === null) {
    return Object.freeze({ ok: false, reason: "hash-provider-unavailable" });
  }
  return Object.freeze({
    canonicalByteLength: canonicalized.canonicalByteLength,
    digest: `sha256:${encodeHex(digest)}`,
    ok: true,
    valueNodeCount: canonicalized.valueNodeCount,
  });
}

export function createPreparedParameterAuthority(
  service: Sha256Service,
  limits: ParameterAuthorityLimits = {},
): ParameterAuthorityCreation {
  const serviceRecord = sha256Services.get(service);
  if (serviceRecord?.available !== true) {
    return Object.freeze({ ok: false, reason: "invalid-hash-service" });
  }
  const capturedLimits = captureAuthorityLimits(limits);
  if (capturedLimits === null) {
    return Object.freeze({ ok: false, reason: "invalid-authority-limits" });
  }
  const maximumActiveIdentities = validLimit(
    capturedLimits.maximumActiveIdentities,
    defaultPreparedIdentitiesPerAuthority,
  );
  const maximumRetainedCanonicalBytes = validLimit(
    capturedLimits.maximumRetainedCanonicalBytes,
    defaultRetainedParameterBytesPerAuthority,
  );
  if (
    maximumActiveIdentities === null ||
    maximumRetainedCanonicalBytes === null
  ) {
    return Object.freeze({ ok: false, reason: "invalid-authority-limits" });
  }

  const authorityToken = Object.freeze({});
  const state: AuthorityState = {
    activeIdentities: 0,
    disposed: false,
    lifecycleMutation: false,
    pendingBytes: 0,
    pendingIdentities: 0,
    pendingReservations: new Set(),
    records: new Map(),
    retainedBytes: 0,
  };
  const kernelPreparationRecords = new WeakMap<
    object,
    KernelPreparationRecord
  >();

  const fail = <Reason extends ParameterPreparationFailureReason>(
    reason: Reason,
    capturedContext: ContextSnapshot | null,
  ): Readonly<{ readonly ok: false; readonly reason: Reason }> => {
    const result = Object.freeze({ ok: false as const, reason });
    parameterDiagnosticResults.set(
      result,
      Object.freeze({
        authorityToken,
        context: capturedContext,
        outcome: Object.freeze({ kind: "rejected" as const, reason }),
      }),
    );
    return result;
  };

  const readAuthoritySnapshot = (): ParameterAuthoritySnapshot =>
    Object.freeze({
      activeIdentities: state.activeIdentities,
      disposed: state.disposed,
      retainedCanonicalBytes: state.retainedBytes,
    });

  const releaseRecord = (
    identity: PreparedParameterIdentity,
    record: PreparedParameterRecord,
  ): boolean => {
    if (state.records.get(identity) !== record) return false;
    state.records.delete(identity);
    releasePreparedParameterSnapshot(identity);
    state.activeIdentities -= 1;
    state.retainedBytes -= record.canonicalByteLength;
    return true;
  };

  const transferRecord = (
    identity: PreparedParameterIdentity,
    record: PreparedParameterRecord,
  ): CanonicalParameterValue | undefined => {
    if (state.records.get(identity) !== record) return undefined;
    const snapshot = takePreparedParameterSnapshot(identity);
    if (snapshot === undefined) return undefined;
    state.records.delete(identity);
    state.activeIdentities -= 1;
    state.retainedBytes -= record.canonicalByteLength;
    return snapshot;
  };

  const releaseReservation = (reservation: PendingReservation): void => {
    if (!reservation.active) return;
    reservation.active = false;
    state.pendingReservations.delete(reservation);
    state.pendingIdentities -= 1;
    state.pendingBytes -= reservation.canonicalByteLength;
  };

  const reserveParameterPreparation = (
    context: ContextSnapshot,
  ):
    | Readonly<{ readonly ok: true; readonly work: ParameterPreparationWork }>
    | Extract<ParameterPreparationResult, Readonly<{ readonly ok: false }>> => {
    if (authorityIsDisposed(state)) return fail("authority-disposed", null);
    if (state.lifecycleMutation) return fail("invalid-context", null);
    const capturedContext = contextIdentity(context);
    if (capturedContext === null) return fail("invalid-context", null);
    if (
      state.activeIdentities + state.pendingIdentities >=
      maximumActiveIdentities
    ) {
      return fail("authority-capacity-exhausted", context);
    }
    const reservation: PendingReservation = {
      active: true,
      canonicalByteLength: 0,
      contextIdentity: capturedContext,
      revoked: false,
    };
    state.pendingReservations.add(reservation);
    state.pendingIdentities += 1;
    return Object.freeze({
      ok: true,
      work: Object.freeze({
        context,
        contextIdentity: capturedContext,
        reservation,
      }),
    });
  };

  const completeParameterPreparation = async (
    work: ParameterPreparationWork,
    parameters: unknown,
  ): Promise<ParameterPreparationResult> => {
    const { context, contextIdentity: capturedContext, reservation } = work;
    if (!reservation.active || reservation.revoked) {
      releaseReservation(reservation);
      return fail("invalid-context", context);
    }
    const canonicalized = canonicalizeParameters(parameters);
    if (typeof canonicalized === "string") {
      releaseReservation(reservation);
      return fail(canonicalized, context);
    }
    if (authorityIsDisposed(state)) {
      releaseReservation(reservation);
      return fail("authority-disposed", context);
    }
    if (
      reservationIsRevoked(reservation) ||
      !reservationIsActive(reservation)
    ) {
      releaseReservation(reservation);
      return fail("invalid-context", context);
    }
    if (
      canonicalized.canonicalByteLength >
      maximumRetainedCanonicalBytes - state.retainedBytes - state.pendingBytes
    ) {
      releaseReservation(reservation);
      return fail("authority-byte-capacity-exhausted", context);
    }
    reservation.canonicalByteLength = canonicalized.canonicalByteLength;
    state.pendingBytes += canonicalized.canonicalByteLength;
    const digest = await checkedDigest(
      serviceRecord,
      parameterEnvelope(canonicalized.bytes),
    );
    releaseReservation(reservation);
    if (digest === null) return fail("hash-provider-unavailable", context);
    if (authorityIsDisposed(state)) return fail("authority-disposed", context);
    if (reservationIsRevoked(reservation)) {
      return fail("invalid-context", context);
    }

    const hash = `sha256:${encodeHex(digest)}` as CanonicalParamsHash;
    const identity = Object.freeze({
      canonicalByteLength: canonicalized.canonicalByteLength,
      hash,
      revision: parameterCanonicalizationRevision,
      valueNodeCount: canonicalized.valueNodeCount,
    }) as PreparedParameterIdentity;
    const record: PreparedParameterRecord = Object.freeze({
      canonicalByteLength: canonicalized.canonicalByteLength,
      contextIdentity: capturedContext,
    });
    state.records.set(identity, record);
    retainPreparedParameterSnapshot(identity, canonicalized.snapshot);
    identityOwners.set(identity, authorityToken);
    state.activeIdentities += 1;
    state.retainedBytes += canonicalized.canonicalByteLength;
    const result = Object.freeze({ identity, ok: true as const });
    parameterDiagnosticResults.set(
      result,
      Object.freeze({
        authorityToken,
        context,
        outcome: Object.freeze({
          kind: "accepted" as const,
          canonicalizationRevision: parameterCanonicalizationRevision,
          canonicalByteLength: canonicalized.canonicalByteLength,
          valueNodeCount: canonicalized.valueNodeCount,
        }),
      }),
    );
    return result;
  };

  const validateIdentity = (
    identity: unknown,
    context: ContextSnapshot,
  ):
    | Readonly<{ readonly ok: true; readonly record: PreparedParameterRecord }>
    | Readonly<{
        readonly ok: false;
        readonly reason: PreparedIdentityFailureReason;
      }> => {
    if (state.disposed)
      return Object.freeze({ ok: false, reason: "authority-disposed" });
    if (typeof identity !== "object" || identity === null) {
      return Object.freeze({ ok: false, reason: "forged-identity" });
    }
    const validIdentity = identity as PreparedParameterIdentity;
    const owner = identityOwners.get(validIdentity);
    if (owner === undefined) {
      return Object.freeze({ ok: false, reason: "forged-identity" });
    }
    if (owner !== authorityToken) {
      return Object.freeze({ ok: false, reason: "wrong-authority" });
    }
    const record = state.records.get(validIdentity);
    if (record === undefined) {
      return Object.freeze({ ok: false, reason: "identity-released" });
    }
    const currentIdentity = contextIdentity(context);
    if (currentIdentity === null) {
      return Object.freeze({ ok: false, reason: "invalid-context" });
    }
    try {
      if (!contextIdentityEquals(record.contextIdentity, currentIdentity)) {
        return Object.freeze({ ok: false, reason: "wrong-context" });
      }
    } catch {
      return Object.freeze({ ok: false, reason: "invalid-context" });
    }
    return Object.freeze({ ok: true, record });
  };

  const authority: PreparedParameterAuthority = Object.freeze({
    dispose(): ContextReleaseResult {
      if (state.disposed || state.lifecycleMutation) {
        return Object.freeze({
          releasedCanonicalBytes: 0,
          releasedIdentities: 0,
        });
      }
      state.disposed = true;
      state.lifecycleMutation = true;
      const liveWorklist = [...state.records];
      notifyPreparedParameterAuthorityDisposal(authority);
      let releasedCanonicalBytes = 0;
      let releasedIdentities = 0;
      for (const [identity, record] of liveWorklist) {
        if (releaseRecord(identity, record)) {
          releasedCanonicalBytes += record.canonicalByteLength;
          releasedIdentities += 1;
        }
      }
      for (const reservation of [...state.pendingReservations]) {
        reservation.revoked = true;
        releaseReservation(reservation);
      }
      state.lifecycleMutation = false;
      return Object.freeze({ releasedCanonicalBytes, releasedIdentities });
    },

    async prepare(
      context: ContextSnapshot,
      parameters: unknown,
    ): Promise<ParameterPreparationResult> {
      const reserved = reserveParameterPreparation(context);
      return reserved.ok
        ? completeParameterPreparation(reserved.work, parameters)
        : reserved;
    },

    release(
      identity: PreparedParameterIdentity,
      context: ContextSnapshot,
    ): PreparedIdentityResult<true> {
      if (state.lifecycleMutation) {
        return Object.freeze({ ok: false, reason: "identity-released" });
      }
      const validation = validateIdentity(identity, context);
      if (!validation.ok) return validation;
      state.lifecycleMutation = true;
      try {
        notifyPreparedParameterIdentityRelease(
          authority,
          identity,
          "parameter-released",
        );
        return releaseRecord(identity, validation.record)
          ? Object.freeze({ ok: true, value: true })
          : Object.freeze({ ok: false, reason: "identity-released" });
      } finally {
        state.lifecycleMutation = false;
      }
    },

    releaseContext(context: ContextSnapshot): ContextReleaseResult {
      if (state.disposed || state.lifecycleMutation) {
        return Object.freeze({
          releasedCanonicalBytes: 0,
          releasedIdentities: 0,
        });
      }
      const selected = contextIdentity(context);
      if (selected === null) {
        return Object.freeze({
          releasedCanonicalBytes: 0,
          releasedIdentities: 0,
        });
      }
      state.lifecycleMutation = true;
      let releasedCanonicalBytes = 0;
      let releasedIdentities = 0;
      const liveWorklist = [...state.records].filter(([, record]) =>
        contextIdentityEquals(record.contextIdentity, selected),
      );
      for (const reservation of [...state.pendingReservations]) {
        if (contextIdentityEquals(reservation.contextIdentity, selected)) {
          reservation.revoked = true;
          releaseReservation(reservation);
        }
      }
      notifyPreparedParameterContextRelease(authority, selected);
      for (const [identity, record] of liveWorklist) {
        if (releaseRecord(identity, record)) {
          releasedCanonicalBytes += record.canonicalByteLength;
          releasedIdentities += 1;
        }
      }
      state.lifecycleMutation = false;
      return Object.freeze({ releasedCanonicalBytes, releasedIdentities });
    },

    snapshot(): ParameterAuthoritySnapshot {
      return readAuthoritySnapshot();
    },
  });

  parameterDiagnosticAuthorities.set(
    authority,
    Object.freeze({ authorityToken, readSnapshot: readAuthoritySnapshot }),
  );

  authorityValidators.set(authority, (identity, context) => {
    const validation = validateIdentity(identity, context);
    return validation.ok
      ? Object.freeze({
          metadata: Object.freeze({
            canonicalByteLength: identity.canonicalByteLength,
            hash: identity.hash,
            revision: identity.revision,
            valueNodeCount: identity.valueNodeCount,
          }),
          ok: true,
        })
      : Object.freeze({ ok: false, reason: validation.reason });
  });

  registerPreparedParameterAuthorityKernel(authority, {
    cancelPreparation(reservation) {
      const record = kernelPreparationRecords.get(reservation);
      if (
        record === undefined ||
        (record.phase !== "reserved" && record.phase !== "preparing")
      ) {
        return false;
      }
      record.phase = "cancelled";
      record.work.reservation.revoked = true;
      releaseReservation(record.work.reservation);
      kernelPreparationRecords.delete(reservation);
      return true;
    },
    async completePreparation(reservation, parameters) {
      const record = kernelPreparationRecords.get(reservation);
      if (record?.phase !== "reserved") {
        return fail("invalid-context", null);
      }
      record.phase = "preparing";
      try {
        return await completeParameterPreparation(record.work, parameters);
      } finally {
        kernelPreparationRecords.delete(reservation);
      }
    },
    inspect(identity, context) {
      const validation = validateIdentity(identity, context);
      if (!validation.ok) return null;
      const snapshot =
        inspectPreparedParameterSnapshotForCommandLifecycle(identity);
      if (snapshot === undefined) return null;
      return Object.freeze({
        metadata: Object.freeze({
          canonicalByteLength: identity.canonicalByteLength,
          hash: identity.hash,
          revision: identity.revision,
          valueNodeCount: identity.valueNodeCount,
        }),
        snapshot,
      });
    },
    isDisposed: () => state.disposed,
    reservePreparation(context) {
      const reserved = reserveParameterPreparation(context);
      if (!reserved.ok) return reserved;
      const reservation = Object.freeze({});
      kernelPreparationRecords.set(reservation, {
        phase: "reserved",
        work: reserved.work,
      });
      return Object.freeze({
        ok: true,
        reservation: reservation as never,
      });
    },
    releaseForCommand(identity) {
      const record = state.records.get(identity);
      if (record === undefined) return false;
      const ownsLifecycleMutation = !state.lifecycleMutation;
      if (ownsLifecycleMutation) state.lifecycleMutation = true;
      try {
        notifyPreparedParameterIdentityRelease(
          authority,
          identity,
          "parameter-released",
        );
        return releaseRecord(identity, record);
      } finally {
        if (ownsLifecycleMutation) state.lifecycleMutation = false;
      }
    },
    transferForCommand(identity, context) {
      const validation = validateIdentity(identity, context);
      if (!validation.ok) return null;
      const snapshot =
        inspectPreparedParameterSnapshotForCommandLifecycle(identity);
      if (snapshot === undefined) return null;
      const transfer = Object.freeze({
        metadata: Object.freeze({
          canonicalByteLength: identity.canonicalByteLength,
          hash: identity.hash,
          revision: identity.revision,
          valueNodeCount: identity.valueNodeCount,
        }),
        snapshot,
      });
      const ownsLifecycleMutation = !state.lifecycleMutation;
      if (ownsLifecycleMutation) state.lifecycleMutation = true;
      try {
        notifyPreparedParameterIdentityRelease(
          authority,
          identity,
          "parameter-released",
        );
        const transferred = transferRecord(identity, validation.record);
        return transferred !== undefined && transferred === snapshot
          ? transfer
          : null;
      } finally {
        if (ownsLifecycleMutation) state.lifecycleMutation = false;
      }
    },
  });

  return Object.freeze({ authority, ok: true });
}

export function validatePreparedParameterIdentity(
  authority: PreparedParameterAuthority,
  identity: PreparedParameterIdentity,
  context: ContextSnapshot,
): PreparedParameterValidationResult {
  const authorityValue: unknown = authority;
  if (typeof authorityValue !== "object" || authorityValue === null) {
    return Object.freeze({ ok: false, reason: "invalid-authority" });
  }
  const validate = authorityValidators.get(authorityValue);
  if (validate === undefined) {
    return Object.freeze({ ok: false, reason: "invalid-authority" });
  }
  return validate(identity, context);
}

export function makePreparedQueryKey(
  authority: PreparedParameterAuthority,
  identity: PreparedParameterIdentity,
  context: ContextSnapshot,
  operation: OperationId,
): PreparedQueryKeyResult {
  const parsedOperation = parseOperationId(operation);
  if (!parsedOperation.ok) {
    return Object.freeze({ ok: false, reason: "invalid-operation" });
  }
  const validation = validatePreparedParameterIdentity(
    authority,
    identity,
    context,
  );
  if (!validation.ok) return validation;
  let scopeKey: readonly ContextKeyPart[];
  try {
    scopeKey = resolveCacheScope(context).key;
  } catch {
    return Object.freeze({ ok: false, reason: "invalid-context" });
  }
  const key: PreparedQueryKey = Object.freeze([
    "defrastudio-query",
    2,
    scopeKey,
    parsedOperation.value,
    parameterCanonicalizationRevision,
    validation.metadata.hash,
  ]);
  return Object.freeze({ key, ok: true });
}

export default function inspectParameterPreparationForDiagnostics(
  authority: unknown,
  result: unknown,
  context: unknown,
): Readonly<{
  readonly authority: ParameterAuthoritySnapshot;
  readonly context: ContextSnapshot | null;
  readonly outcome: ParameterPreparationDiagnosticOutcome;
}> | null {
  if (
    typeof authority !== "object" ||
    authority === null ||
    typeof result !== "object" ||
    result === null
  ) {
    return null;
  }
  const authorityRecord = parameterDiagnosticAuthorities.get(authority);
  const resultRecord = parameterDiagnosticResults.get(result);
  if (authorityRecord === undefined || resultRecord === undefined) {
    return null;
  }
  if (authorityRecord.authorityToken !== resultRecord.authorityToken) {
    return null;
  }
  if (
    resultRecord.context === null
      ? context !== null
      : context !== resultRecord.context
  ) {
    return null;
  }
  return Object.freeze({
    authority: authorityRecord.readSnapshot(),
    context: resultRecord.context,
    outcome: resultRecord.outcome,
  });
}
