declare const studioBuildIdentityBrand: unique symbol;

type StudioBuildBrand<Value, Name extends string> = Value & {
  readonly [studioBuildIdentityBrand]: Name;
};

export type StudioProductVersion = StudioBuildBrand<
  string,
  "StudioProductVersion"
>;
export type NodeToolVersion = StudioBuildBrand<string, "NodeToolVersion">;
export type NpmToolVersion = StudioBuildBrand<string, "NpmToolVersion">;
export type TypeScriptToolVersion = StudioBuildBrand<
  string,
  "TypeScriptToolVersion"
>;
export type ViteToolVersion = StudioBuildBrand<string, "ViteToolVersion">;
export type GitRevision = StudioBuildBrand<string, "GitRevision">;
export type SourceInventoryFingerprint = StudioBuildBrand<
  string,
  "SourceInventoryFingerprint"
>;
export type PackageLockFingerprint = StudioBuildBrand<
  string,
  "PackageLockFingerprint"
>;
export type CompatibilityManifestFingerprint = StudioBuildBrand<
  string,
  "CompatibilityManifestFingerprint"
>;

/**
 * A computed fingerprint of a validated Studio descriptor. The application
 * layer is the only layer allowed to mint this type after domain-separated
 * hashing; this module deliberately exports no parser or cast helper for it.
 */
export type StudioBuildFingerprint = StudioBuildBrand<
  string,
  "StudioBuildFingerprint"
>;

/** Distinct evidence roles which must never be substituted for Studio identity. */
export type EmittedArtifactFingerprint = StudioBuildBrand<
  string,
  "EmittedArtifactFingerprint"
>;
export type NodeBuildFingerprint = StudioBuildBrand<
  string,
  "NodeBuildFingerprint"
>;
export type UpstreamCompatibilityFingerprint = StudioBuildBrand<
  string,
  "UpstreamCompatibilityFingerprint"
>;

export const studioBuildContractRevision =
  "defrastudio-studio-build-v1" as const;

export const studioBuildArtifacts = Object.freeze([
  "studio",
  "component-workbench",
] as const);

export const studioBuildChannels = Object.freeze([
  "development",
  "test",
  "preview",
  "release",
] as const);

export const studioSourceUnavailableReasons = Object.freeze([
  "git-unavailable",
  "revision-unavailable",
  "source-inventory-unavailable",
] as const);

export const studioCompatibilityUnavailableReasons = Object.freeze([
  "manifest-unavailable",
  "manifest-unaudited",
] as const);

export type StudioBuildArtifact = (typeof studioBuildArtifacts)[number];
export type StudioBuildChannel = (typeof studioBuildChannels)[number];
export type StudioSourceUnavailableReason =
  (typeof studioSourceUnavailableReasons)[number];
export type StudioCompatibilityUnavailableReason =
  (typeof studioCompatibilityUnavailableReasons)[number];

export interface KnownStudioSourceEvidence {
  readonly cleanliness: "clean" | "dirty";
  readonly inventoryFingerprint: SourceInventoryFingerprint;
  readonly revision: GitRevision;
  readonly state: "known";
}

export interface UnavailableStudioSourceEvidence {
  readonly reason: StudioSourceUnavailableReason;
  readonly state: "unavailable";
}

export type StudioSourceEvidence =
  KnownStudioSourceEvidence | UnavailableStudioSourceEvidence;

export interface KnownStudioCompatibilityEvidence {
  readonly audit: "audited";
  readonly manifestFingerprint: CompatibilityManifestFingerprint;
  readonly state: "known";
}

export interface UnavailableStudioCompatibilityEvidence {
  readonly reason: StudioCompatibilityUnavailableReason;
  readonly state: "unavailable";
}

export type StudioCompatibilityEvidence =
  KnownStudioCompatibilityEvidence | UnavailableStudioCompatibilityEvidence;

export interface StudioBuildToolchainV1 {
  readonly node: NodeToolVersion;
  readonly npm: NpmToolVersion;
  readonly typescript: TypeScriptToolVersion;
  readonly vite: ViteToolVersion;
}

/**
 * Deterministic Studio source/build inputs only. Artifact digests, node build
 * evidence, upstream combination evidence, and external attestations belong to
 * separate contracts and cannot inhabit this descriptor.
 */
export interface StudioBuildDescriptorV1 {
  readonly artifact: StudioBuildArtifact;
  readonly channel: StudioBuildChannel;
  readonly compatibility: StudioCompatibilityEvidence;
  readonly contractRevision: typeof studioBuildContractRevision;
  readonly packageLockFingerprint: PackageLockFingerprint;
  readonly product: "defrastudio";
  readonly productVersion: StudioProductVersion;
  readonly source: StudioSourceEvidence;
  readonly toolchain: StudioBuildToolchainV1;
}

export type StudioBuildDescriptorParseErrorCode =
  | "invalid-format"
  | "invalid-literal"
  | "invalid-type"
  | "missing-key"
  | "non-plain-object"
  | "reflection-failed"
  | "unexpected-key";

export interface StudioBuildDescriptorParseError {
  readonly code: StudioBuildDescriptorParseErrorCode;
  /** A fixed schema field path; caller-controlled property names are omitted. */
  readonly field: string;
}

export type StudioBuildDescriptorParseResult =
  | Readonly<{ readonly ok: true; readonly value: StudioBuildDescriptorV1 }>
  | Readonly<{
      readonly error: StudioBuildDescriptorParseError;
      readonly ok: false;
    }>;

type StudioBuildDescriptorParseFailure = Extract<
  StudioBuildDescriptorParseResult,
  { readonly ok: false }
>;

export type StudioBuildReleaseEvidenceGap =
  | "artifact-not-studio"
  | "channel-not-release"
  | "source-dirty"
  | "source-unavailable"
  | "compatibility-unavailable"
  | "node-version-mismatch"
  | "npm-version-mismatch"
  | "typescript-version-mismatch"
  | "vite-version-mismatch";

/**
 * Structural completeness of self-reported release metadata only. This result
 * is not origin proof, an attestation, an authorization decision, or a command
 * capability.
 */
export interface StudioBuildReleaseEvidenceAssessment {
  readonly releaseEvidenceGaps: readonly StudioBuildReleaseEvidenceGap[];
  readonly releaseEvidenceComplete: boolean;
}

interface InspectedRecord {
  readonly values: Readonly<Record<string, unknown>>;
}

const semanticVersionPattern =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/u;
const gitRevisionPattern = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;
const fingerprintPattern = /^sha256:[0-9a-f]{64}$/u;
const maximumSemanticVersionLength = 128;
const authenticStudioBuildDescriptors = new WeakSet();

function success(
  value: StudioBuildDescriptorV1,
): StudioBuildDescriptorParseResult {
  authenticStudioBuildDescriptors.add(value);
  return Object.freeze({ ok: true, value });
}

function failure(
  field: string,
  code: StudioBuildDescriptorParseErrorCode,
): StudioBuildDescriptorParseFailure {
  return Object.freeze({
    error: Object.freeze({ code, field }),
    ok: false,
  });
}

function inspectExactRecord(
  input: unknown,
  field: string,
  expectedKeys: readonly string[],
): InspectedRecord | StudioBuildDescriptorParseFailure {
  if (typeof input !== "object" || input === null) {
    return failure(field, "invalid-type");
  }

  try {
    const prototype = Reflect.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) {
      return failure(field, "non-plain-object");
    }

    const keys = Reflect.ownKeys(input);
    if (keys.some((key) => typeof key !== "string")) {
      return failure(field, "unexpected-key");
    }

    const expected = new Set(expectedKeys);
    const values: Record<string, unknown> = Object.create(null) as Record<
      string,
      unknown
    >;
    for (const key of keys as string[]) {
      if (!expected.has(key)) {
        return failure(field, "unexpected-key");
      }
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (
        descriptor === undefined ||
        !("value" in descriptor) ||
        descriptor.enumerable !== true
      ) {
        return failure(field, "unexpected-key");
      }
      values[key] = descriptor.value;
    }

    for (const key of expectedKeys) {
      if (!Object.hasOwn(values, key)) {
        return failure(`${field}.${key}`, "missing-key");
      }
    }
    return Object.freeze({ values: Object.freeze(values) });
  } catch {
    return failure(field, "reflection-failed");
  }
}

function isParseFailure(
  value: InspectedRecord | StudioBuildDescriptorParseFailure,
): value is StudioBuildDescriptorParseFailure {
  return "ok" in value;
}

function readValue(record: InspectedRecord, key: string): unknown {
  return record.values[key];
}

function parseLiteral<Value extends string>(
  input: unknown,
  allowed: readonly Value[],
): Value | undefined {
  return typeof input === "string" && allowed.includes(input as Value)
    ? (input as Value)
    : undefined;
}

function parseSemanticVersion<Name extends string>(
  input: unknown,
): StudioBuildBrand<string, Name> | undefined {
  if (
    typeof input !== "string" ||
    input.length === 0 ||
    input.length > maximumSemanticVersionLength ||
    !semanticVersionPattern.test(input)
  ) {
    return undefined;
  }
  return input as StudioBuildBrand<string, Name>;
}

function parseFingerprint<Name extends string>(
  input: unknown,
): StudioBuildBrand<string, Name> | undefined {
  return typeof input === "string" && fingerprintPattern.test(input)
    ? (input as StudioBuildBrand<string, Name>)
    : undefined;
}

function parseSource(
  input: unknown,
): StudioSourceEvidence | StudioBuildDescriptorParseFailure {
  const stateRecord = inspectExactRecord(input, "descriptor.source", ["state"]);
  if (isParseFailure(stateRecord)) {
    if (stateRecord.error.code !== "unexpected-key") return stateRecord;
  }

  let state: unknown;
  try {
    const descriptor =
      typeof input === "object" && input !== null
        ? Object.getOwnPropertyDescriptor(input, "state")
        : undefined;
    state =
      descriptor !== undefined && "value" in descriptor
        ? descriptor.value
        : undefined;
  } catch {
    return failure("descriptor.source", "reflection-failed");
  }

  if (state === "known") {
    const record = inspectExactRecord(input, "descriptor.source", [
      "cleanliness",
      "inventoryFingerprint",
      "revision",
      "state",
    ]);
    if (isParseFailure(record)) return record;
    const cleanliness = parseLiteral(readValue(record, "cleanliness"), [
      "clean",
      "dirty",
    ] as const);
    const revision =
      typeof readValue(record, "revision") === "string" &&
      gitRevisionPattern.test(readValue(record, "revision") as string)
        ? (readValue(record, "revision") as GitRevision)
        : undefined;
    const inventoryFingerprint = parseFingerprint<"SourceInventoryFingerprint">(
      readValue(record, "inventoryFingerprint"),
    );
    if (cleanliness === undefined) {
      return failure("descriptor.source.cleanliness", "invalid-literal");
    }
    if (revision === undefined) {
      return failure("descriptor.source.revision", "invalid-format");
    }
    if (inventoryFingerprint === undefined) {
      return failure(
        "descriptor.source.inventoryFingerprint",
        "invalid-format",
      );
    }
    return Object.freeze({
      cleanliness,
      inventoryFingerprint,
      revision,
      state: "known",
    });
  }

  if (state === "unavailable") {
    const record = inspectExactRecord(input, "descriptor.source", [
      "reason",
      "state",
    ]);
    if (isParseFailure(record)) return record;
    const reason = parseLiteral(
      readValue(record, "reason"),
      studioSourceUnavailableReasons,
    );
    if (reason === undefined) {
      return failure("descriptor.source.reason", "invalid-literal");
    }
    return Object.freeze({ reason, state: "unavailable" });
  }

  return failure("descriptor.source.state", "invalid-literal");
}

function parseCompatibility(
  input: unknown,
): StudioCompatibilityEvidence | StudioBuildDescriptorParseFailure {
  let state: unknown;
  try {
    if (typeof input !== "object" || input === null) {
      return failure("descriptor.compatibility", "invalid-type");
    }
    const descriptor = Object.getOwnPropertyDescriptor(input, "state");
    state =
      descriptor !== undefined && "value" in descriptor
        ? descriptor.value
        : undefined;
  } catch {
    return failure("descriptor.compatibility", "reflection-failed");
  }

  if (state === "known") {
    const record = inspectExactRecord(input, "descriptor.compatibility", [
      "audit",
      "manifestFingerprint",
      "state",
    ]);
    if (isParseFailure(record)) return record;
    if (readValue(record, "audit") !== "audited") {
      return failure("descriptor.compatibility.audit", "invalid-literal");
    }
    const manifestFingerprint =
      parseFingerprint<"CompatibilityManifestFingerprint">(
        readValue(record, "manifestFingerprint"),
      );
    if (manifestFingerprint === undefined) {
      return failure(
        "descriptor.compatibility.manifestFingerprint",
        "invalid-format",
      );
    }
    return Object.freeze({
      audit: "audited",
      manifestFingerprint,
      state: "known",
    });
  }

  if (state === "unavailable") {
    const record = inspectExactRecord(input, "descriptor.compatibility", [
      "reason",
      "state",
    ]);
    if (isParseFailure(record)) return record;
    const reason = parseLiteral(
      readValue(record, "reason"),
      studioCompatibilityUnavailableReasons,
    );
    if (reason === undefined) {
      return failure("descriptor.compatibility.reason", "invalid-literal");
    }
    return Object.freeze({ reason, state: "unavailable" });
  }

  return failure("descriptor.compatibility.state", "invalid-literal");
}

function parseToolchain(
  input: unknown,
): StudioBuildToolchainV1 | StudioBuildDescriptorParseFailure {
  const record = inspectExactRecord(input, "descriptor.toolchain", [
    "node",
    "npm",
    "typescript",
    "vite",
  ]);
  if (isParseFailure(record)) return record;

  const node = parseSemanticVersion<"NodeToolVersion">(
    readValue(record, "node"),
  );
  const npm = parseSemanticVersion<"NpmToolVersion">(readValue(record, "npm"));
  const typescript = parseSemanticVersion<"TypeScriptToolVersion">(
    readValue(record, "typescript"),
  );
  const vite = parseSemanticVersion<"ViteToolVersion">(
    readValue(record, "vite"),
  );
  if (node === undefined) {
    return failure("descriptor.toolchain.node", "invalid-format");
  }
  if (npm === undefined) {
    return failure("descriptor.toolchain.npm", "invalid-format");
  }
  if (typescript === undefined) {
    return failure("descriptor.toolchain.typescript", "invalid-format");
  }
  if (vite === undefined) {
    return failure("descriptor.toolchain.vite", "invalid-format");
  }
  return Object.freeze({
    node,
    npm,
    typescript,
    vite,
  });
}

export function parseStudioBuildDescriptorV1(
  input: unknown,
): StudioBuildDescriptorParseResult {
  const record = inspectExactRecord(input, "descriptor", [
    "artifact",
    "channel",
    "compatibility",
    "contractRevision",
    "packageLockFingerprint",
    "product",
    "productVersion",
    "source",
    "toolchain",
  ]);
  if (isParseFailure(record)) return record;

  if (readValue(record, "contractRevision") !== studioBuildContractRevision) {
    return failure("descriptor.contractRevision", "invalid-literal");
  }
  if (readValue(record, "product") !== "defrastudio") {
    return failure("descriptor.product", "invalid-literal");
  }
  const artifact = parseLiteral(
    readValue(record, "artifact"),
    studioBuildArtifacts,
  );
  if (artifact === undefined) {
    return failure("descriptor.artifact", "invalid-literal");
  }
  const channel = parseLiteral(
    readValue(record, "channel"),
    studioBuildChannels,
  );
  if (channel === undefined) {
    return failure("descriptor.channel", "invalid-literal");
  }
  const productVersion = parseSemanticVersion<"StudioProductVersion">(
    readValue(record, "productVersion"),
  );
  if (productVersion === undefined) {
    return failure("descriptor.productVersion", "invalid-format");
  }
  const packageLockFingerprint = parseFingerprint<"PackageLockFingerprint">(
    readValue(record, "packageLockFingerprint"),
  );
  if (packageLockFingerprint === undefined) {
    return failure("descriptor.packageLockFingerprint", "invalid-format");
  }

  const source = parseSource(readValue(record, "source"));
  if ("ok" in source) return source;
  const compatibility = parseCompatibility(readValue(record, "compatibility"));
  if ("ok" in compatibility) return compatibility;
  const toolchain = parseToolchain(readValue(record, "toolchain"));
  if ("ok" in toolchain) return toolchain;

  return success(
    Object.freeze({
      artifact,
      channel,
      compatibility,
      contractRevision: studioBuildContractRevision,
      packageLockFingerprint,
      product: "defrastudio",
      productVersion,
      source,
      toolchain,
    }),
  );
}

export function assessStudioBuildReleaseEvidence(
  descriptor: StudioBuildDescriptorV1,
): StudioBuildReleaseEvidenceAssessment {
  if (!authenticStudioBuildDescriptors.has(descriptor)) {
    throw new TypeError("The Studio build descriptor is not parser-issued.");
  }
  const gaps: StudioBuildReleaseEvidenceGap[] = [];
  if (descriptor.artifact !== "studio") gaps.push("artifact-not-studio");
  if (descriptor.channel !== "release") gaps.push("channel-not-release");
  if (descriptor.source.state === "unavailable") {
    gaps.push("source-unavailable");
  } else if (descriptor.source.cleanliness === "dirty") {
    gaps.push("source-dirty");
  }
  if (descriptor.compatibility.state === "unavailable") {
    gaps.push("compatibility-unavailable");
  }
  if (descriptor.toolchain.node !== "24.13.1") {
    gaps.push("node-version-mismatch");
  }
  if (descriptor.toolchain.npm !== "11.17.0") {
    gaps.push("npm-version-mismatch");
  }
  if (descriptor.toolchain.typescript !== "6.0.3") {
    gaps.push("typescript-version-mismatch");
  }
  if (descriptor.toolchain.vite !== "8.0.16") {
    gaps.push("vite-version-mismatch");
  }
  return Object.freeze({
    releaseEvidenceGaps: Object.freeze(gaps),
    releaseEvidenceComplete: gaps.length === 0,
  });
}
