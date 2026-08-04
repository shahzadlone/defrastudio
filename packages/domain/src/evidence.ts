import type {
  CapabilityId,
  ErrorCode,
  EvidenceContractRevision,
  EvidenceReference,
  IsoInstant,
  SafeMessage,
} from "./values.ts";

export const evidenceStates = Object.freeze([
  "known",
  "absent",
  "unknown",
  "unsupported",
  "not-authorized",
  "not-applicable",
  "partial",
  "stale",
  "error",
] as const);

export type EvidenceState = (typeof evidenceStates)[number];
export type ProvenanceKind = "reported" | "derived" | "inferred" | "user-input";

type NonEmptyReadonlyArray<Value> = readonly [Value, ...Value[]];
type Defined<Value> = Exclude<Value, undefined>;

function cloneNonEmpty<Value>(
  values: NonEmptyReadonlyArray<Value>,
): NonEmptyReadonlyArray<Value> {
  const [first, ...rest] = values;
  return Object.freeze([first, ...rest]);
}

interface TimedSource {
  readonly contractRevision?: EvidenceContractRevision;
  readonly observedAt: IsoInstant;
}

export type EvidenceSource =
  | Readonly<
      TimedSource & {
        readonly kind: "server";
        readonly provenance: "reported";
      }
    >
  | Readonly<
      TimedSource & {
        readonly basis: NonEmptyReadonlyArray<EvidenceReference>;
        readonly kind: "client-observation";
        readonly provenance: "derived";
      }
    >
  | Readonly<
      TimedSource & {
        readonly basis: NonEmptyReadonlyArray<EvidenceReference>;
        readonly kind: "derived";
        readonly provenance: "derived" | "inferred";
      }
    >
  | Readonly<{
      readonly kind: "user-input";
      readonly observedAt: IsoInstant;
      readonly provenance: "user-input";
    }>;

export interface EvidenceGap {
  readonly kind:
    "unknown" | "unsupported" | "not-authorized" | "stale" | "error";
  readonly reason: SafeMessage;
}

export interface KnownEvidence<Value> {
  readonly source: EvidenceSource;
  readonly state: "known";
  readonly value: Defined<Value>;
}

export interface AbsentEvidence {
  readonly source: EvidenceSource;
  readonly state: "absent";
}

export interface UnknownEvidence {
  readonly reason: SafeMessage;
  readonly source?: EvidenceSource;
  readonly state: "unknown";
}

export interface UnsupportedEvidence {
  readonly capability: CapabilityId;
  readonly requiredVersion?: EvidenceContractRevision;
  readonly state: "unsupported";
}

export interface NotAuthorizedEvidence {
  readonly reason: SafeMessage;
  readonly source?: EvidenceSource;
  readonly state: "not-authorized";
}

export interface NotApplicableEvidence {
  readonly reason: SafeMessage;
  readonly state: "not-applicable";
}

export interface PartialEvidence<Value> {
  readonly gaps: NonEmptyReadonlyArray<EvidenceGap>;
  readonly source: EvidenceSource;
  readonly state: "partial";
  readonly value?: Defined<Value>;
}

export interface StaleEvidence<Value> {
  readonly observedAt: IsoInstant;
  readonly reason: SafeMessage;
  readonly source: EvidenceSource;
  readonly state: "stale";
  readonly value?: Defined<Value>;
}

export interface ErrorEvidence {
  readonly code: ErrorCode;
  readonly retryable: boolean;
  readonly safeMessage: SafeMessage;
  readonly source?: EvidenceSource;
  readonly state: "error";
}

export type Evidence<Value> =
  | KnownEvidence<Value>
  | AbsentEvidence
  | UnknownEvidence
  | UnsupportedEvidence
  | NotAuthorizedEvidence
  | NotApplicableEvidence
  | PartialEvidence<Value>
  | StaleEvidence<Value>
  | ErrorEvidence;

export interface EvidenceMatcher<Value, Result> {
  readonly absent: (evidence: AbsentEvidence) => Result;
  readonly error: (evidence: ErrorEvidence) => Result;
  readonly known: (evidence: KnownEvidence<Value>) => Result;
  readonly notApplicable: (evidence: NotApplicableEvidence) => Result;
  readonly notAuthorized: (evidence: NotAuthorizedEvidence) => Result;
  readonly partial: (evidence: PartialEvidence<Value>) => Result;
  readonly stale: (evidence: StaleEvidence<Value>) => Result;
  readonly unknown: (evidence: UnknownEvidence) => Result;
  readonly unsupported: (evidence: UnsupportedEvidence) => Result;
}

export type DerivedEvidenceStatus<Result> =
  | Readonly<{ readonly state: "known"; readonly value: Result }>
  | Readonly<{
      readonly state: Exclude<EvidenceState, "known">;
    }>;

function freezeSource(source: EvidenceSource): EvidenceSource {
  return "basis" in source
    ? Object.freeze({
        ...source,
        basis: cloneNonEmpty(source.basis),
      })
    : Object.freeze({ ...source });
}

function withOptionalSource<Value extends Readonly<Record<string, unknown>>>(
  value: Value,
  source: EvidenceSource | undefined,
): Value & {
  readonly source?: EvidenceSource;
} {
  return source === undefined
    ? Object.freeze(value)
    : Object.freeze({ ...value, source: freezeSource(source) });
}

function requireDefined<Value>(value: Value): Defined<Value> {
  if (value === undefined) {
    throw new TypeError("Evidence values cannot be undefined.");
  }
  return value as Defined<Value>;
}

export const evidence = Object.freeze({
  absent(source: EvidenceSource): AbsentEvidence {
    return Object.freeze({ source: freezeSource(source), state: "absent" });
  },

  error(
    code: ErrorCode,
    safeMessage: SafeMessage,
    retryable: boolean,
    source?: EvidenceSource,
  ): ErrorEvidence {
    return withOptionalSource(
      { code, retryable, safeMessage, state: "error" as const },
      source,
    );
  },

  known<Value>(
    value: Defined<Value>,
    source: EvidenceSource,
  ): KnownEvidence<Value> {
    return Object.freeze({
      source: freezeSource(source),
      state: "known",
      value: requireDefined(value),
    });
  },

  notApplicable(reason: SafeMessage): NotApplicableEvidence {
    return Object.freeze({ reason, state: "not-applicable" });
  },

  notAuthorized(
    reason: SafeMessage,
    source?: EvidenceSource,
  ): NotAuthorizedEvidence {
    return withOptionalSource(
      { reason, state: "not-authorized" as const },
      source,
    );
  },

  partial<Value>(input: {
    readonly gaps: NonEmptyReadonlyArray<EvidenceGap>;
    readonly source: EvidenceSource;
    readonly value?: Defined<Value>;
  }): PartialEvidence<Value> {
    if (input.gaps.length === 0) {
      throw new TypeError("Partial evidence requires at least one gap.");
    }
    const gaps = Object.freeze(
      input.gaps.map((gap) => Object.freeze({ ...gap })),
    ) as NonEmptyReadonlyArray<EvidenceGap>;
    const base = {
      gaps,
      source: freezeSource(input.source),
      state: "partial" as const,
    };
    return "value" in input
      ? Object.freeze({ ...base, value: requireDefined(input.value) })
      : Object.freeze(base);
  },

  stale<Value>(input: {
    readonly observedAt: IsoInstant;
    readonly reason: SafeMessage;
    readonly source: EvidenceSource;
    readonly value?: Defined<Value>;
  }): StaleEvidence<Value> {
    const base = {
      observedAt: input.observedAt,
      reason: input.reason,
      source: freezeSource(input.source),
      state: "stale" as const,
    };
    return "value" in input
      ? Object.freeze({ ...base, value: requireDefined(input.value) })
      : Object.freeze(base);
  },

  unknown(reason: SafeMessage, source?: EvidenceSource): UnknownEvidence {
    return withOptionalSource({ reason, state: "unknown" as const }, source);
  },

  unsupported(
    capability: CapabilityId,
    requiredVersion?: EvidenceContractRevision,
  ): UnsupportedEvidence {
    return requiredVersion === undefined
      ? Object.freeze({ capability, state: "unsupported" })
      : Object.freeze({ capability, requiredVersion, state: "unsupported" });
  },
});

export function isKnownEvidence<Value>(
  candidate: Evidence<Value>,
): candidate is KnownEvidence<Value> {
  return candidate.state === "known";
}

export function mapEvidenceValue<Input, Output>(
  input: Evidence<Input>,
  map: (value: Defined<Input>) => Defined<Output>,
): Evidence<Output> {
  switch (input.state) {
    case "known":
      return evidence.known(requireDefined(map(input.value)), input.source);
    case "partial":
      return "value" in input
        ? evidence.partial({
            gaps: input.gaps,
            source: input.source,
            value: requireDefined(map(input.value)),
          })
        : evidence.partial({ gaps: input.gaps, source: input.source });
    case "stale":
      return "value" in input
        ? evidence.stale({
            observedAt: input.observedAt,
            reason: input.reason,
            source: input.source,
            value: requireDefined(map(input.value)),
          })
        : evidence.stale({
            observedAt: input.observedAt,
            reason: input.reason,
            source: input.source,
          });
    case "absent":
    case "unknown":
    case "unsupported":
    case "not-authorized":
    case "not-applicable":
    case "error":
      return input;
  }
}

export function cloneEvidence<Input, Output>(
  input: Evidence<Input>,
  cloneValue: (value: Defined<Input>) => Defined<Output>,
): Evidence<Output> {
  switch (input.state) {
    case "known":
      return evidence.known(cloneValue(input.value), input.source);
    case "absent":
      return evidence.absent(input.source);
    case "unknown":
      return evidence.unknown(input.reason, input.source);
    case "unsupported":
      return evidence.unsupported(input.capability, input.requiredVersion);
    case "not-authorized":
      return evidence.notAuthorized(input.reason, input.source);
    case "not-applicable":
      return evidence.notApplicable(input.reason);
    case "partial":
      return "value" in input
        ? evidence.partial({
            gaps: input.gaps,
            source: input.source,
            value: cloneValue(input.value),
          })
        : evidence.partial({ gaps: input.gaps, source: input.source });
    case "stale":
      return "value" in input
        ? evidence.stale({
            observedAt: input.observedAt,
            reason: input.reason,
            source: input.source,
            value: cloneValue(input.value),
          })
        : evidence.stale({
            observedAt: input.observedAt,
            reason: input.reason,
            source: input.source,
          });
    case "error":
      return evidence.error(
        input.code,
        input.safeMessage,
        input.retryable,
        input.source,
      );
  }
}

export function deriveKnownStatus<Value, Result>(
  input: Evidence<Value>,
  derive: (value: Defined<Value>) => Result,
): DerivedEvidenceStatus<Result> {
  if (input.state === "known") {
    return Object.freeze({ state: "known", value: derive(input.value) });
  }
  return Object.freeze({ state: input.state });
}

export function matchEvidence<Value, Result>(
  input: Evidence<Value>,
  matcher: EvidenceMatcher<Value, Result>,
): Result {
  switch (input.state) {
    case "known":
      return matcher.known(input);
    case "absent":
      return matcher.absent(input);
    case "unknown":
      return matcher.unknown(input);
    case "unsupported":
      return matcher.unsupported(input);
    case "not-authorized":
      return matcher.notAuthorized(input);
    case "not-applicable":
      return matcher.notApplicable(input);
    case "partial":
      return matcher.partial(input);
    case "stale":
      return matcher.stale(input);
    case "error":
      return matcher.error(input);
  }
}
