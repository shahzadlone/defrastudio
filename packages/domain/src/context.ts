import {
  cloneEvidence,
  type Evidence,
  type EvidenceSource,
  type EvidenceState,
} from "./evidence.ts";
import type {
  ActorFingerprint,
  ApiContractRevision,
  CapabilityContractRevision,
  CapabilityProfileFingerprint,
  CollectionVersionFingerprint,
  CollectionVersionId,
  ContextInstanceId,
  ContextRevision,
  CredentialFingerprint,
  DacAuthorityFingerprint,
  EndpointFingerprint,
  GlobalSchemaFingerprint,
  NacAuthorityFingerprint,
  NodeIdentityFingerprint,
  NodeOverlayFingerprint,
  NodeProfileKey,
  ProfileLabel,
  TemporalTargetFingerprint,
  TemporalTargetId,
  TransactionFingerprint,
  TransactionId,
} from "./values.ts";

declare const contextSnapshotBrand: unique symbol;
declare const contextIdentityBrand: unique symbol;

const authenticContextSnapshots = new WeakSet();

export const runtimeModes = Object.freeze([
  "embedded-same-origin",
  "hosted-direct",
  "browser-wasm",
  "local-companion",
] as const);

export const environmentKinds = Object.freeze([
  "development",
  "testing",
  "staging",
  "production",
  "custom",
] as const);

export const nacStatuses = Object.freeze([
  "not-configured",
  "enabled",
  "disabled-temporarily",
] as const);

export type RuntimeMode = (typeof runtimeModes)[number];
export type EnvironmentKind = (typeof environmentKinds)[number];
export type NacStatus = (typeof nacStatuses)[number];
export type StudioMutationPolicy = "read-only" | "reviewed-mutations";
export type TransactionMode = "read-only" | "read-write";

export type ActorContext =
  | Readonly<{ readonly kind: "anonymous" }>
  | Readonly<{
      readonly fingerprint: ActorFingerprint;
      readonly kind: "identified";
    }>
  | Readonly<{
      readonly evidence: Evidence<ActorFingerprint>;
      readonly kind: "unresolved";
    }>;

export type CredentialContext =
  | Readonly<{ readonly kind: "none" }>
  | Readonly<{
      readonly fingerprint: CredentialFingerprint;
      readonly kind: "bound";
    }>
  | Readonly<{
      readonly evidence: Evidence<CredentialFingerprint>;
      readonly kind: "unresolved";
    }>;

export interface DacAuthorityState {
  readonly backend: "local" | "sourcehub";
  readonly fingerprint: DacAuthorityFingerprint;
}

export interface NacAuthorityState {
  readonly fingerprint: NacAuthorityFingerprint;
  readonly status: NacStatus;
}

export type TransactionContext =
  | Readonly<{ readonly kind: "none" }>
  | Readonly<{
      readonly fingerprint: TransactionFingerprint;
      readonly id: TransactionId;
      readonly kind: "bound";
      readonly mode: TransactionMode;
      readonly serverBinding: "proved" | "unproved";
    }>;

export type SchemaContext =
  | Readonly<{ readonly kind: "not-applicable" }>
  | Readonly<{
      readonly collectionVersionFingerprint: CollectionVersionFingerprint;
      readonly collectionVersionId: CollectionVersionId;
      readonly globalSchemaFingerprint: GlobalSchemaFingerprint;
      readonly kind: "selected";
      readonly nodeOverlay: Evidence<NodeOverlayFingerprint>;
    }>;

export type TemporalContext =
  | Readonly<{ readonly kind: "current" }>
  | Readonly<{
      readonly fingerprint: TemporalTargetFingerprint;
      readonly kind: "historical";
      readonly targetId: TemporalTargetId;
    }>;

export interface NodeProfileContext {
  readonly environment: EnvironmentKind;
  readonly key: NodeProfileKey;
  readonly label: ProfileLabel;
}

export interface ContextSnapshotInput {
  readonly actor: ActorContext;
  readonly apiContract: Evidence<ApiContractRevision>;
  readonly capabilityContract: Evidence<CapabilityContractRevision>;
  readonly capabilityProfile: Evidence<CapabilityProfileFingerprint>;
  readonly credential: CredentialContext;
  readonly dacAuthority: Evidence<DacAuthorityState>;
  readonly endpoint: Evidence<EndpointFingerprint>;
  readonly instanceId: ContextInstanceId;
  readonly mutationPolicy: StudioMutationPolicy;
  readonly nacAuthority: Evidence<NacAuthorityState>;
  readonly nodeIdentity: Evidence<NodeIdentityFingerprint>;
  readonly profile: NodeProfileContext;
  readonly revision: ContextRevision;
  readonly runtime: RuntimeMode;
  readonly schema: SchemaContext;
  readonly temporal: TemporalContext;
  readonly transaction: TransactionContext;
}

export interface ContextSnapshot extends ContextSnapshotInput {
  readonly [contextSnapshotBrand]: "ContextSnapshot";
}

export type ContextGapField =
  | "actor"
  | "api-contract"
  | "capability-contract"
  | "capability-profile"
  | "credential"
  | "dac-authority"
  | "endpoint"
  | "nac-authority"
  | "node-identity"
  | "node-overlay"
  | "transaction";

export interface ContextGap {
  readonly field: ContextGapField;
  readonly state:
    | EvidenceState
    | "inconsistent"
    | "unproved"
    | "unresolved"
    | "untrusted-source";
}

export type ContextKeyPart = string | number | readonly ContextKeyPart[];

export type ContextIdentity = readonly ContextKeyPart[] & {
  readonly [contextIdentityBrand]: "ContextIdentity";
};

export interface ReusableCacheScope {
  readonly gaps: readonly [];
  readonly key: readonly ContextKeyPart[];
  readonly kind: "reusable";
  readonly persistence: "context-bound";
}

export interface IsolatedCacheScope {
  readonly gaps: readonly [ContextGap, ...ContextGap[]];
  readonly key: readonly ContextKeyPart[];
  readonly kind: "isolated";
  readonly persistence: "memory-only";
}

export type CacheScope = ReusableCacheScope | IsolatedCacheScope;

export type EvidenceSourceTrust = "endpoint-input" | "observed-proof";

function freezeTuple<Values extends readonly ContextKeyPart[]>(
  values: Values,
): Values {
  return Object.freeze(values);
}

function freezeRecord<Value extends Readonly<Record<string, unknown>>>(
  value: Value,
): Value {
  return Object.freeze(value);
}

function optionalKey(
  value: ContextKeyPart | undefined,
): readonly ContextKeyPart[] {
  return value === undefined
    ? freezeTuple(["absent"])
    : freezeTuple(["present", value]);
}

function sourceKey(source: EvidenceSource): readonly ContextKeyPart[] {
  return freezeTuple([
    source.kind,
    source.provenance,
    optionalKey(
      "contractRevision" in source ? source.contractRevision : undefined,
    ),
  ]);
}

function optionalSourceKey(
  source: EvidenceSource | undefined,
): readonly ContextKeyPart[] {
  return source === undefined
    ? freezeTuple(["absent"])
    : freezeTuple(["present", sourceKey(source)]);
}

function carriedValueKey<Value>(
  input: { readonly value?: Value },
  encodeValue: (value: Value) => ContextKeyPart,
): readonly ContextKeyPart[] {
  return "value" in input
    ? freezeTuple(["present", encodeValue(input.value)])
    : freezeTuple(["absent"]);
}

function evidenceKey<Value>(
  input: Evidence<Value>,
  encodeValue: (value: Exclude<Value, undefined>) => ContextKeyPart,
): readonly ContextKeyPart[] {
  switch (input.state) {
    case "known":
      return freezeTuple([
        "known",
        encodeValue(input.value),
        sourceKey(input.source),
      ]);
    case "absent":
      return freezeTuple(["absent", sourceKey(input.source)]);
    case "unknown":
      return freezeTuple(["unknown", optionalSourceKey(input.source)]);
    case "unsupported":
      return freezeTuple([
        "unsupported",
        input.capability,
        optionalKey(input.requiredVersion),
      ]);
    case "not-authorized":
      return freezeTuple(["not-authorized", optionalSourceKey(input.source)]);
    case "not-applicable":
      return freezeTuple(["not-applicable"]);
    case "partial":
      return freezeTuple([
        "partial",
        carriedValueKey(input, encodeValue),
        freezeTuple(input.gaps.map(({ kind }) => kind)),
        sourceKey(input.source),
      ]);
    case "stale":
      return freezeTuple([
        "stale",
        carriedValueKey(input, encodeValue),
        input.observedAt,
        sourceKey(input.source),
      ]);
    case "error":
      return freezeTuple([
        "error",
        input.code,
        input.retryable ? "retryable" : "terminal",
        optionalSourceKey(input.source),
      ]);
  }
}

function stringEvidenceKey<Value extends string>(
  input: Evidence<Value>,
): readonly ContextKeyPart[] {
  return evidenceKey(input, (value) => value);
}

function dacEvidenceKey(
  input: Evidence<DacAuthorityState>,
): readonly ContextKeyPart[] {
  return evidenceKey(input, (value) =>
    freezeTuple([value.backend, value.fingerprint]),
  );
}

function nacEvidenceKey(
  input: Evidence<NacAuthorityState>,
): readonly ContextKeyPart[] {
  return evidenceKey(input, (value) =>
    freezeTuple([value.status, value.fingerprint]),
  );
}

function contextGap(
  field: ContextGapField,
  state: ContextGap["state"],
): ContextGap {
  return Object.freeze({ field, state });
}

export function evidenceSourceIsTrusted(
  source: EvidenceSource,
  trust: EvidenceSourceTrust,
): boolean {
  if (source.provenance === "inferred") return false;
  if (trust === "endpoint-input") return true;
  return source.provenance === "reported" || source.provenance === "derived";
}

function requireTrustedKnown<Value>(
  input: Evidence<Value>,
  field: ContextGapField,
  trust: EvidenceSourceTrust,
  gaps: ContextGap[],
): void {
  if (input.state !== "known") {
    gaps.push(contextGap(field, input.state));
  } else if (!evidenceSourceIsTrusted(input.source, trust)) {
    gaps.push(contextGap(field, "untrusted-source"));
  }
}

function actorKey(actor: ActorContext): readonly ContextKeyPart[] {
  switch (actor.kind) {
    case "anonymous":
      return freezeTuple(["anonymous"]);
    case "identified":
      return freezeTuple(["identified", actor.fingerprint]);
    case "unresolved":
      return freezeTuple(["unresolved", stringEvidenceKey(actor.evidence)]);
  }
}

function credentialKey(
  credential: CredentialContext,
): readonly ContextKeyPart[] {
  switch (credential.kind) {
    case "none":
      return freezeTuple(["none"]);
    case "bound":
      return freezeTuple(["bound", credential.fingerprint]);
    case "unresolved":
      return freezeTuple([
        "unresolved",
        stringEvidenceKey(credential.evidence),
      ]);
  }
}

function transactionKey(
  transaction: TransactionContext,
): readonly ContextKeyPart[] {
  return transaction.kind === "none"
    ? freezeTuple(["none"])
    : freezeTuple([
        "bound",
        transaction.fingerprint,
        transaction.mode,
        transaction.serverBinding,
      ]);
}

function schemaKey(schema: SchemaContext): readonly ContextKeyPart[] {
  return schema.kind === "not-applicable"
    ? freezeTuple(["not-applicable"])
    : freezeTuple([
        "selected",
        schema.collectionVersionFingerprint,
        schema.globalSchemaFingerprint,
        stringEvidenceKey(schema.nodeOverlay),
      ]);
}

function temporalKey(temporal: TemporalContext): readonly ContextKeyPart[] {
  return temporal.kind === "current"
    ? freezeTuple(["current"])
    : freezeTuple(["historical", temporal.fingerprint]);
}

function contextStructuralKey(
  context: ContextSnapshot,
): readonly ContextKeyPart[] {
  return freezeTuple([
    "context-v1",
    context.instanceId,
    context.revision,
    context.profile.key,
    stringEvidenceKey(context.endpoint),
    stringEvidenceKey(context.nodeIdentity),
    context.runtime,
    actorKey(context.actor),
    credentialKey(context.credential),
    stringEvidenceKey(context.apiContract),
    stringEvidenceKey(context.capabilityContract),
    stringEvidenceKey(context.capabilityProfile),
    dacEvidenceKey(context.dacAuthority),
    nacEvidenceKey(context.nacAuthority),
    transactionKey(context.transaction),
    schemaKey(context.schema),
    temporalKey(context.temporal),
    context.mutationPolicy,
  ]);
}

function equalContextKeyPart(
  left: ContextKeyPart,
  right: ContextKeyPart,
): boolean {
  if (typeof left === "object") {
    if (typeof right !== "object" || left.length !== right.length) return false;
    return left.every((part, index) => {
      const rightPart = right[index];
      return rightPart !== undefined && equalContextKeyPart(part, rightPart);
    });
  }
  return typeof right !== "object" && left === right;
}

function cloneStringEvidence<Value extends string>(
  input: Evidence<Value>,
): Evidence<Value> {
  return cloneEvidence(input, (value) => value);
}

function cloneActor(actor: ActorContext): ActorContext {
  return actor.kind === "unresolved"
    ? freezeRecord({
        evidence: cloneStringEvidence(actor.evidence),
        kind: "unresolved",
      })
    : freezeRecord({ ...actor });
}

function cloneCredential(credential: CredentialContext): CredentialContext {
  return credential.kind === "unresolved"
    ? freezeRecord({
        evidence: cloneStringEvidence(credential.evidence),
        kind: "unresolved",
      })
    : freezeRecord({ ...credential });
}

function cloneDacEvidence(
  input: Evidence<DacAuthorityState>,
): Evidence<DacAuthorityState> {
  return cloneEvidence(input, (value) => freezeRecord({ ...value }));
}

function cloneNacEvidence(
  input: Evidence<NacAuthorityState>,
): Evidence<NacAuthorityState> {
  return cloneEvidence(input, (value) => freezeRecord({ ...value }));
}

function cloneSchema(schema: SchemaContext): SchemaContext {
  return schema.kind === "not-applicable"
    ? freezeRecord({ kind: "not-applicable" })
    : freezeRecord({
        ...schema,
        nodeOverlay: cloneStringEvidence(schema.nodeOverlay),
      });
}

export function createContextSnapshot(
  input: ContextSnapshotInput,
): ContextSnapshot {
  const snapshot = Object.freeze({
    ...input,
    actor: cloneActor(input.actor),
    apiContract: cloneStringEvidence(input.apiContract),
    capabilityContract: cloneStringEvidence(input.capabilityContract),
    capabilityProfile: cloneStringEvidence(input.capabilityProfile),
    credential: cloneCredential(input.credential),
    dacAuthority: cloneDacEvidence(input.dacAuthority),
    endpoint: cloneStringEvidence(input.endpoint),
    nacAuthority: cloneNacEvidence(input.nacAuthority),
    nodeIdentity: cloneStringEvidence(input.nodeIdentity),
    profile: freezeRecord({ ...input.profile }),
    schema: cloneSchema(input.schema),
    temporal: freezeRecord({ ...input.temporal }),
    transaction: freezeRecord({ ...input.transaction }),
  }) as ContextSnapshot;
  authenticContextSnapshots.add(snapshot);
  return snapshot;
}

export function contextSnapshotIsAuthentic(
  value: unknown,
): value is ContextSnapshot {
  return (
    typeof value === "object" &&
    value !== null &&
    authenticContextSnapshots.has(value)
  );
}

function requireAuthenticContextSnapshot(
  context: ContextSnapshot,
): ContextSnapshot {
  if (!contextSnapshotIsAuthentic(context)) {
    throw new TypeError("The context snapshot is not Studio-issued.");
  }
  return context;
}

export function createContextIdentity(
  context: ContextSnapshot,
): ContextIdentity {
  return contextStructuralKey(
    requireAuthenticContextSnapshot(context),
  ) as ContextIdentity;
}

export function contextIdentityEquals(
  left: ContextIdentity,
  right: ContextIdentity,
): boolean {
  return equalContextKeyPart(left, right);
}

export function resolveCacheScope(context: ContextSnapshot): CacheScope {
  requireAuthenticContextSnapshot(context);
  const gaps: ContextGap[] = [];

  requireTrustedKnown(context.endpoint, "endpoint", "endpoint-input", gaps);
  requireTrustedKnown(
    context.nodeIdentity,
    "node-identity",
    "observed-proof",
    gaps,
  );
  requireTrustedKnown(
    context.apiContract,
    "api-contract",
    "observed-proof",
    gaps,
  );
  requireTrustedKnown(
    context.capabilityContract,
    "capability-contract",
    "observed-proof",
    gaps,
  );
  requireTrustedKnown(
    context.capabilityProfile,
    "capability-profile",
    "observed-proof",
    gaps,
  );
  requireTrustedKnown(
    context.dacAuthority,
    "dac-authority",
    "observed-proof",
    gaps,
  );
  requireTrustedKnown(
    context.nacAuthority,
    "nac-authority",
    "observed-proof",
    gaps,
  );

  if (context.actor.kind === "unresolved") {
    gaps.push(contextGap("actor", "unresolved"));
  }
  if (context.credential.kind === "unresolved") {
    gaps.push(contextGap("credential", "unresolved"));
  }
  if (
    context.actor.kind === "anonymous" &&
    context.credential.kind === "bound"
  ) {
    gaps.push(contextGap("credential", "inconsistent"));
  }
  if (
    context.transaction.kind === "bound" &&
    context.transaction.serverBinding === "unproved"
  ) {
    gaps.push(contextGap("transaction", "unproved"));
  }
  if (context.schema.kind === "selected") {
    if (
      context.schema.nodeOverlay.state !== "known" &&
      context.schema.nodeOverlay.state !== "absent"
    ) {
      gaps.push(contextGap("node-overlay", context.schema.nodeOverlay.state));
    } else if (
      !evidenceSourceIsTrusted(
        context.schema.nodeOverlay.source,
        "observed-proof",
      )
    ) {
      gaps.push(contextGap("node-overlay", "untrusted-source"));
    }
  }

  const structuralKey = contextStructuralKey(context);
  if (gaps.length === 0) {
    const noGaps: readonly [] = Object.freeze([]);
    return Object.freeze({
      gaps: noGaps,
      key: freezeTuple(["reusable", structuralKey]),
      kind: "reusable",
      persistence: "context-bound",
    });
  }

  return Object.freeze({
    gaps: Object.freeze(gaps) as readonly [ContextGap, ...ContextGap[]],
    key: freezeTuple(["isolated", structuralKey]),
    kind: "isolated",
    persistence: "memory-only",
  });
}
