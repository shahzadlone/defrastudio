import {
  assessStudioBuildReleaseEvidence,
  parseStudioBuildDescriptorV1,
  type StudioBuildDescriptorParseError,
  type StudioBuildDescriptorV1,
  type StudioBuildFingerprint,
  type StudioBuildReleaseEvidenceGap,
} from "@defrastudio/domain";

import {
  hashCanonicalJson,
  type CanonicalHashPurpose,
  type Sha256Service,
} from "./parameter-identity.ts";

export interface StudioBuildMetadataPort {
  readonly loadDescriptor: () => Promise<unknown>;
}

export interface StudioBuildIdentity {
  readonly descriptor: StudioBuildDescriptorV1;
  readonly fingerprint: StudioBuildFingerprint;
  readonly releaseEvidenceComplete: boolean;
  readonly releaseEvidenceGaps: readonly StudioBuildReleaseEvidenceGap[];
}

export type StudioBuildIdentityResolution =
  | Readonly<{ readonly identity: StudioBuildIdentity; readonly ok: true }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "build-metadata-provider-unavailable";
    }>
  | Readonly<{
      readonly error: StudioBuildDescriptorParseError;
      readonly ok: false;
      readonly reason: "invalid-build-descriptor";
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "build-fingerprint-unavailable";
    }>;

type StudioBuildDiagnosticOutcome =
  | Readonly<{
      readonly kind: "resolved";
      readonly product: "defrastudio";
      readonly productVersion: Readonly<{ readonly state: "known-withheld" }>;
      readonly artifact: StudioBuildDescriptorV1["artifact"];
      readonly channel: StudioBuildDescriptorV1["channel"];
      readonly contractRevision: "defrastudio-studio-build-v1";
      readonly evidenceStrength: "self-reported-structural";
      readonly releaseEvidenceComplete: boolean;
      readonly releaseEvidenceGaps: readonly StudioBuildReleaseEvidenceGap[];
    }>
  | Readonly<{
      readonly kind: "unavailable";
      readonly reason:
        "build-metadata-provider-unavailable" | "build-fingerprint-unavailable";
    }>
  | Readonly<{
      readonly kind: "invalid";
      readonly reason: "invalid-build-descriptor";
    }>;

const authenticStudioBuildIdentities = new WeakSet();
const studioBuildDiagnosticOutcomes = new WeakMap<
  object,
  StudioBuildDiagnosticOutcome
>();

function registerDiagnosticOutcome<
  Result extends StudioBuildIdentityResolution,
>(result: Result, outcome: StudioBuildDiagnosticOutcome): Result {
  studioBuildDiagnosticOutcomes.set(result, outcome);
  return result;
}

const studioBuildHashPurpose: CanonicalHashPurpose = Object.freeze({
  domain: "defrastudio.studio-build",
  revision: "defrastudio-studio-build-v1",
});

function metadataLoader(port: unknown): Readonly<{
  readonly load: () => Promise<unknown>;
  readonly receiver: object;
}> | null {
  if (typeof port !== "object" || port === null) return null;
  try {
    if (Reflect.getPrototypeOf(port) !== Object.prototype) return null;
    const keys = Reflect.ownKeys(port);
    if (
      keys.length !== 1 ||
      keys[0] !== "loadDescriptor" ||
      typeof keys[0] !== "string"
    ) {
      return null;
    }
    const descriptor = Reflect.getOwnPropertyDescriptor(port, "loadDescriptor");
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true ||
      typeof descriptor.value !== "function"
    ) {
      return null;
    }
    return Object.freeze({
      load: descriptor.value as () => Promise<unknown>,
      receiver: port,
    });
  } catch {
    return null;
  }
}

export async function resolveStudioBuildIdentity(
  service: Sha256Service,
  port: StudioBuildMetadataPort,
): Promise<StudioBuildIdentityResolution> {
  const loader = metadataLoader(port);
  if (loader === null) {
    return registerDiagnosticOutcome(
      Object.freeze({
        ok: false,
        reason: "build-metadata-provider-unavailable",
      }),
      Object.freeze({
        kind: "unavailable",
        reason: "build-metadata-provider-unavailable",
      }),
    );
  }

  let input: unknown;
  try {
    input = await Reflect.apply(loader.load, loader.receiver, []);
  } catch {
    return registerDiagnosticOutcome(
      Object.freeze({
        ok: false,
        reason: "build-metadata-provider-unavailable",
      }),
      Object.freeze({
        kind: "unavailable",
        reason: "build-metadata-provider-unavailable",
      }),
    );
  }

  const parsed = parseStudioBuildDescriptorV1(input);
  if (!parsed.ok) {
    return registerDiagnosticOutcome(
      Object.freeze({
        error: parsed.error,
        ok: false,
        reason: "invalid-build-descriptor",
      }),
      Object.freeze({
        kind: "invalid",
        reason: "invalid-build-descriptor",
      }),
    );
  }

  const hashed = await hashCanonicalJson(
    service,
    studioBuildHashPurpose,
    parsed.value,
  );
  if (!hashed.ok) {
    return registerDiagnosticOutcome(
      Object.freeze({
        ok: false,
        reason: "build-fingerprint-unavailable",
      }),
      Object.freeze({
        kind: "unavailable",
        reason: "build-fingerprint-unavailable",
      }),
    );
  }

  const assessment = assessStudioBuildReleaseEvidence(parsed.value);
  const identity: StudioBuildIdentity = Object.freeze({
    descriptor: parsed.value,
    fingerprint: hashed.digest as StudioBuildFingerprint,
    releaseEvidenceComplete: assessment.releaseEvidenceComplete,
    releaseEvidenceGaps: assessment.releaseEvidenceGaps,
  });
  authenticStudioBuildIdentities.add(identity);
  return registerDiagnosticOutcome(
    Object.freeze({ identity, ok: true }),
    Object.freeze({
      kind: "resolved",
      product: "defrastudio",
      productVersion: Object.freeze({ state: "known-withheld" }),
      artifact: parsed.value.artifact,
      channel: parsed.value.channel,
      contractRevision: "defrastudio-studio-build-v1",
      evidenceStrength: "self-reported-structural",
      releaseEvidenceComplete: assessment.releaseEvidenceComplete,
      releaseEvidenceGaps: Object.freeze([...assessment.releaseEvidenceGaps]),
    }),
  );
}

export default function inspectStudioBuildResolutionForDiagnostics(
  resolution: unknown,
): Readonly<{ readonly outcome: StudioBuildDiagnosticOutcome }> | null {
  if (typeof resolution !== "object" || resolution === null) return null;
  const outcome = studioBuildDiagnosticOutcomes.get(resolution);
  return outcome === undefined ? null : Object.freeze({ outcome });
}
