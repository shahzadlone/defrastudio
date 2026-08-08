import {
  parseNodeProfileKey,
  type NodeProfileKey,
} from "@defrastudio/domain/node-profile-key";

export const shellRouteContractRevision = "defrastudio-shell-route-v1" as const;
export const shellProfileDirectoryContractRevision =
  "defrastudio-shell-profile-directory-v1" as const;

export const maximumShellRoutePathLength = 142;
export const maximumShellProfileDirectoryEntries = 256;
export const maximumShellProfileDirectoryKeyCodeUnits = 32_768;

export const shellWorkspaceIds = Object.freeze([
  "overview",
  "data",
  "query",
  "history",
  "network",
  "access",
  "operations",
  "settings",
] as const);

export type ShellWorkspaceId = (typeof shellWorkspaceIds)[number];

export type ShellRoute =
  | Readonly<{
      readonly kind: "landing";
      readonly revision: typeof shellRouteContractRevision;
    }>
  | Readonly<{
      readonly kind: "workspace";
      readonly nodeProfileKey: NodeProfileKey;
      readonly revision: typeof shellRouteContractRevision;
      readonly workspace: ShellWorkspaceId;
    }>;

export const shellRouteInvalidReasons = Object.freeze([
  "not-string",
  "empty",
  "too-long",
  "control-character",
  "non-ascii",
  "query-or-fragment-forbidden",
  "encoded-input-forbidden",
  "backslash-forbidden",
  "absolute-path-required",
  "non-canonical-path",
  "invalid-node-profile-key",
  "unknown-workspace",
] as const);

export type ShellRouteInvalidReason = (typeof shellRouteInvalidReasons)[number];

export type ShellRouteParseResult =
  | Readonly<{ readonly ok: true; readonly route: ShellRoute }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ShellRouteInvalidReason;
    }>;

export const shellRouteSerializationFailures = Object.freeze([
  "invalid-route",
  "unsupported-revision",
] as const);

export type ShellRouteSerializationFailure =
  (typeof shellRouteSerializationFailures)[number];

export type ShellRouteSerializationResult =
  | Readonly<{ readonly ok: true; readonly path: string }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ShellRouteSerializationFailure;
    }>;

export const shellProfileDirectorySourceUnavailableReasons = Object.freeze([
  "not-loaded",
  "source-unavailable",
  "invalid-source",
] as const);

export type ShellProfileDirectorySourceUnavailableReason =
  (typeof shellProfileDirectorySourceUnavailableReasons)[number];

export const shellProfileDirectoryResolutionReasons = Object.freeze([
  "not-loaded",
  "source-unavailable",
  "unsupported-revision",
  "invalid-source",
] as const);

export type ShellProfileDirectoryResolutionReason =
  (typeof shellProfileDirectoryResolutionReasons)[number];

export type ShellProfileDirectorySnapshot =
  | Readonly<{
      readonly profileKeys: readonly NodeProfileKey[];
      readonly revision: typeof shellProfileDirectoryContractRevision;
      readonly state: "available";
    }>
  | Readonly<{
      readonly reason: ShellProfileDirectorySourceUnavailableReason;
      readonly revision: typeof shellProfileDirectoryContractRevision;
      readonly state: "unavailable";
    }>;

type LandingShellRoute = Extract<ShellRoute, { readonly kind: "landing" }>;
type WorkspaceShellRoute = Extract<ShellRoute, { readonly kind: "workspace" }>;

export type ShellRouteResolution =
  | Readonly<{
      readonly route: LandingShellRoute;
      readonly state: "resolved";
    }>
  | Readonly<{
      readonly route: WorkspaceShellRoute;
      readonly state: "resolved";
    }>
  | Readonly<{
      readonly route: WorkspaceShellRoute;
      readonly state: "profile-missing";
    }>
  | Readonly<{
      readonly reason: ShellProfileDirectoryResolutionReason;
      readonly route: WorkspaceShellRoute;
      readonly state: "profile-directory-unavailable";
    }>
  | Readonly<{
      readonly reason: ShellRouteInvalidReason;
      readonly state: "invalid-route";
    }>;

type CapturedDescriptors = Readonly<
  Record<PropertyKey, PropertyDescriptor | undefined>
>;

interface CapturedObject {
  readonly descriptors: CapturedDescriptors;
  readonly prototype: object | null;
}

type DirectoryParseResult =
  | Readonly<{
      readonly ok: true;
      readonly snapshot: ShellProfileDirectorySnapshot;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ShellProfileDirectoryResolutionReason;
    }>;

const ordinaryObjectPrototype = Object.prototype;
const ordinaryArrayPrototype = Array.prototype;
const getPrototypeOf = Reflect.getPrototypeOf;
const getOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const hasOwn = Object.hasOwn;
const ownKeys = Reflect.ownKeys;
const isArray = Array.isArray;
const freezeObject = Object.freeze;

function freeze<Value extends object>(value: Value): Readonly<Value> {
  return freezeObject(value);
}

function captureObject(input: unknown): CapturedObject | undefined {
  if (
    input === null ||
    (typeof input !== "object" && typeof input !== "function")
  ) {
    return undefined;
  }

  try {
    const prototype = getPrototypeOf(input);
    const descriptors = getOwnPropertyDescriptors(input) as CapturedDescriptors;
    return { descriptors, prototype };
  } catch {
    return undefined;
  }
}

function hasOrdinaryRecordPrototype(capture: CapturedObject): boolean {
  return (
    capture.prototype === ordinaryObjectPrototype || capture.prototype === null
  );
}

function hasExactKeys(
  descriptors: CapturedDescriptors,
  expected: readonly string[],
): boolean {
  const keys = ownKeys(descriptors);
  if (keys.length !== expected.length) return false;

  for (const key of keys) {
    if (typeof key !== "string") return false;
  }

  for (const key of expected) {
    if (!hasOwn(descriptors, key)) return false;
  }

  return true;
}

function readDataValue(
  descriptors: CapturedDescriptors,
  key: string,
): Readonly<{ readonly ok: true; readonly value: unknown }> | undefined {
  const descriptor = descriptors[key];
  if (descriptor === undefined || !hasOwn(descriptor, "value")) {
    return undefined;
  }
  return { ok: true, value: descriptor.value as unknown };
}

function hasOnlyDataDescriptors(
  descriptors: CapturedDescriptors,
  keys: readonly string[],
): boolean {
  for (const key of keys) {
    if (readDataValue(descriptors, key) === undefined) return false;
  }
  return true;
}

function isWorkspaceId(input: string): input is ShellWorkspaceId {
  for (const workspace of shellWorkspaceIds) {
    if (workspace === input) return true;
  }
  return false;
}

function isDirectorySourceUnavailableReason(
  input: string,
): input is ShellProfileDirectorySourceUnavailableReason {
  for (const reason of shellProfileDirectorySourceUnavailableReasons) {
    if (reason === input) {
      return true;
    }
  }
  return false;
}

function parseFailure(reason: ShellRouteInvalidReason): ShellRouteParseResult {
  return freeze({ ok: false, reason });
}

function serializationFailure(
  reason: ShellRouteSerializationFailure,
): ShellRouteSerializationResult {
  return freeze({ ok: false, reason });
}

function directoryFailure(
  reason: ShellProfileDirectoryResolutionReason,
): DirectoryParseResult {
  return freeze({ ok: false, reason });
}

function containsForbiddenControl(input: string): boolean {
  for (let index = 0; index < input.length; index += 1) {
    const codeUnit = input.charCodeAt(index);
    if (
      codeUnit <= 0x1f ||
      (codeUnit >= 0x7f && codeUnit <= 0x9f) ||
      codeUnit === 0x2028 ||
      codeUnit === 0x2029
    ) {
      return true;
    }
  }
  return false;
}

function containsNonAscii(input: string): boolean {
  for (let index = 0; index < input.length; index += 1) {
    if (input.charCodeAt(index) > 0x7f) return true;
  }
  return false;
}

function isEmptyOrDotSegment(input: string): boolean {
  return input === "" || input === "." || input === "..";
}

export function parseShellRoutePath(input: unknown): ShellRouteParseResult {
  if (typeof input !== "string") return parseFailure("not-string");
  if (input.length === 0) return parseFailure("empty");
  if (input.length > maximumShellRoutePathLength) {
    return parseFailure("too-long");
  }
  if (containsForbiddenControl(input)) {
    return parseFailure("control-character");
  }
  if (containsNonAscii(input)) return parseFailure("non-ascii");
  if (input.includes("?") || input.includes("#")) {
    return parseFailure("query-or-fragment-forbidden");
  }
  if (input.includes("%")) return parseFailure("encoded-input-forbidden");
  if (input.includes("\\")) return parseFailure("backslash-forbidden");
  if (!input.startsWith("/")) return parseFailure("absolute-path-required");

  if (input === "/") {
    const route: LandingShellRoute = freeze({
      kind: "landing",
      revision: shellRouteContractRevision,
    });
    return freeze({ ok: true, route });
  }

  const segments = input.split("/");
  const leading = segments[0];
  const prefix = segments[1];
  const nodeProfileKeyInput = segments[2];
  const workspaceInput = segments[3];
  if (
    segments.length !== 4 ||
    leading !== "" ||
    prefix !== "n" ||
    nodeProfileKeyInput === undefined ||
    workspaceInput === undefined ||
    isEmptyOrDotSegment(nodeProfileKeyInput) ||
    isEmptyOrDotSegment(workspaceInput)
  ) {
    return parseFailure("non-canonical-path");
  }

  const parsedNodeProfileKey = parseNodeProfileKey(nodeProfileKeyInput);
  if (!parsedNodeProfileKey.ok) {
    return parseFailure("invalid-node-profile-key");
  }
  if (!isWorkspaceId(workspaceInput)) {
    return parseFailure("unknown-workspace");
  }

  const route: WorkspaceShellRoute = freeze({
    kind: "workspace",
    nodeProfileKey: parsedNodeProfileKey.value,
    revision: shellRouteContractRevision,
    workspace: workspaceInput,
  });
  return freeze({ ok: true, route });
}

export function serializeShellRoutePath(
  input: unknown,
): ShellRouteSerializationResult {
  const capture = captureObject(input);
  if (capture === undefined || !hasOrdinaryRecordPrototype(capture)) {
    return serializationFailure("invalid-route");
  }

  const kindCapture = readDataValue(capture.descriptors, "kind");
  if (
    kindCapture === undefined ||
    (kindCapture.value !== "landing" && kindCapture.value !== "workspace")
  ) {
    return serializationFailure("invalid-route");
  }

  const expectedKeys =
    kindCapture.value === "landing"
      ? (["kind", "revision"] as const)
      : (["kind", "nodeProfileKey", "revision", "workspace"] as const);
  if (
    !hasExactKeys(capture.descriptors, expectedKeys) ||
    !hasOnlyDataDescriptors(capture.descriptors, expectedKeys)
  ) {
    return serializationFailure("invalid-route");
  }

  const revisionCapture = readDataValue(capture.descriptors, "revision");
  if (
    revisionCapture === undefined ||
    typeof revisionCapture.value !== "string"
  ) {
    return serializationFailure("invalid-route");
  }
  if (revisionCapture.value !== shellRouteContractRevision) {
    return serializationFailure("unsupported-revision");
  }

  if (kindCapture.value === "landing") {
    return freeze({ ok: true, path: "/" });
  }

  const keyCapture = readDataValue(capture.descriptors, "nodeProfileKey");
  const workspaceCapture = readDataValue(capture.descriptors, "workspace");
  if (
    keyCapture === undefined ||
    typeof keyCapture.value !== "string" ||
    keyCapture.value.length > 128 ||
    workspaceCapture === undefined ||
    typeof workspaceCapture.value !== "string"
  ) {
    return serializationFailure("invalid-route");
  }

  const parsedNodeProfileKey = parseNodeProfileKey(keyCapture.value);
  if (!parsedNodeProfileKey.ok || !isWorkspaceId(workspaceCapture.value)) {
    return serializationFailure("invalid-route");
  }

  return freeze({
    ok: true,
    path: `/n/${parsedNodeProfileKey.value}/${workspaceCapture.value}`,
  });
}

function parseProfileKeyArray(
  input: unknown,
): readonly NodeProfileKey[] | undefined {
  try {
    if (!isArray(input)) return undefined;
  } catch {
    return undefined;
  }

  const capture = captureObject(input);
  if (capture?.prototype !== ordinaryArrayPrototype) {
    return undefined;
  }

  const lengthCapture = readDataValue(capture.descriptors, "length");
  if (
    lengthCapture === undefined ||
    typeof lengthCapture.value !== "number" ||
    !Number.isInteger(lengthCapture.value) ||
    lengthCapture.value < 0 ||
    lengthCapture.value > maximumShellProfileDirectoryEntries
  ) {
    return undefined;
  }

  const length = lengthCapture.value;
  const expectedKeys = ["length"];
  for (let index = 0; index < length; index += 1) {
    expectedKeys.push(String(index));
  }
  if (!hasExactKeys(capture.descriptors, expectedKeys)) return undefined;

  const capturedValues: string[] = [];
  for (let index = 0; index < length; index += 1) {
    const itemCapture = readDataValue(capture.descriptors, String(index));
    if (
      itemCapture === undefined ||
      typeof itemCapture.value !== "string" ||
      itemCapture.value.length > 128
    ) {
      return undefined;
    }
    capturedValues.push(itemCapture.value);
  }

  const parsedKeys: NodeProfileKey[] = [];
  for (const capturedValue of capturedValues) {
    const parsed = parseNodeProfileKey(capturedValue);
    if (!parsed.ok) return undefined;
    for (const existing of parsedKeys) {
      if (existing === parsed.value) return undefined;
    }
    parsedKeys.push(parsed.value);
  }

  return freeze(parsedKeys);
}

function parseProfileDirectory(input: unknown): DirectoryParseResult {
  const capture = captureObject(input);
  if (capture === undefined || !hasOrdinaryRecordPrototype(capture)) {
    return directoryFailure("invalid-source");
  }

  const revisionCapture = readDataValue(capture.descriptors, "revision");
  if (
    revisionCapture === undefined ||
    typeof revisionCapture.value !== "string"
  ) {
    return directoryFailure("invalid-source");
  }
  if (revisionCapture.value !== shellProfileDirectoryContractRevision) {
    return directoryFailure("unsupported-revision");
  }

  const stateCapture = readDataValue(capture.descriptors, "state");
  if (stateCapture === undefined) return directoryFailure("invalid-source");

  if (stateCapture.value === "available") {
    const expectedKeys = ["profileKeys", "revision", "state"] as const;
    if (
      !hasExactKeys(capture.descriptors, expectedKeys) ||
      !hasOnlyDataDescriptors(capture.descriptors, expectedKeys)
    ) {
      return directoryFailure("invalid-source");
    }

    const profileKeysCapture = readDataValue(
      capture.descriptors,
      "profileKeys",
    );
    const profileKeys =
      profileKeysCapture === undefined
        ? undefined
        : parseProfileKeyArray(profileKeysCapture.value);
    if (profileKeys === undefined) return directoryFailure("invalid-source");

    const snapshot: ShellProfileDirectorySnapshot = freeze({
      profileKeys,
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    });
    return freeze({ ok: true, snapshot });
  }

  if (stateCapture.value === "unavailable") {
    const expectedKeys = ["reason", "revision", "state"] as const;
    if (
      !hasExactKeys(capture.descriptors, expectedKeys) ||
      !hasOnlyDataDescriptors(capture.descriptors, expectedKeys)
    ) {
      return directoryFailure("invalid-source");
    }

    const reasonCapture = readDataValue(capture.descriptors, "reason");
    if (
      reasonCapture === undefined ||
      typeof reasonCapture.value !== "string" ||
      !isDirectorySourceUnavailableReason(reasonCapture.value)
    ) {
      return directoryFailure("invalid-source");
    }

    const snapshot: ShellProfileDirectorySnapshot = freeze({
      reason: reasonCapture.value,
      revision: shellProfileDirectoryContractRevision,
      state: "unavailable",
    });
    return freeze({ ok: true, snapshot });
  }

  return directoryFailure("invalid-source");
}

export function resolveShellRoute(
  path: unknown,
  directory: unknown,
): ShellRouteResolution {
  const parsed = parseShellRoutePath(path);
  if (!parsed.ok) {
    return freeze({ reason: parsed.reason, state: "invalid-route" });
  }
  if (parsed.route.kind === "landing") {
    return freeze({ route: parsed.route, state: "resolved" });
  }

  const parsedDirectory = parseProfileDirectory(directory);
  if (!parsedDirectory.ok) {
    return freeze({
      reason: parsedDirectory.reason,
      route: parsed.route,
      state: "profile-directory-unavailable",
    });
  }
  if (parsedDirectory.snapshot.state === "unavailable") {
    return freeze({
      reason: parsedDirectory.snapshot.reason,
      route: parsed.route,
      state: "profile-directory-unavailable",
    });
  }

  for (const profileKey of parsedDirectory.snapshot.profileKeys) {
    if (profileKey === parsed.route.nodeProfileKey) {
      return freeze({ route: parsed.route, state: "resolved" });
    }
  }
  return freeze({ route: parsed.route, state: "profile-missing" });
}
