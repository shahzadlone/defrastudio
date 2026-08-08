import {
  commandCancellationMessageIds,
  commandCatalogRevision,
  commandIntentRevision,
  commandNoticeIds,
  commandParameterBindingRevision,
  commandPreparationReceiptRevision,
  commandReceiptOmissionIds,
  commandReviewOmissionIds,
  commandReviewRevision,
  evidenceSourceIsTrusted,
  parseActorDidCandidate,
  parseCapabilityId,
  parseCollectionVersionId,
  parseDocumentId,
  parseKeyEntryHandle,
  parseNodeProfileKey,
  parseOperationId,
  parseTransactionId,
  type CapabilityId,
  type CommandApplicationIntent,
  type CommandCancellationMessageId,
  type CommandConfirmation,
  type CommandKey,
  type CommandNoticeId,
  type CommandReadWriteClass,
  type CommandRecoveryMessageId,
  type CommandRequestClass,
  type CommandSafeTargetSummary,
  type CommandTarget,
  type ConcurrencyScope,
  type ConfirmationCeremony,
  type ConfirmationClass,
  type ContextSnapshot,
  type EvidencePosture,
  type IdempotencyEvidence,
  type OperationId,
  type PostconditionClass,
  type RetryPolicy,
  type Reversibility,
  type RiskFacet,
  type RuntimeMode,
  type SensitivityClass,
  type SideEffectBoundary,
  type TemporalPosture,
  type TransactionPosture,
} from "@defrastudio/domain";

import {
  commandResourceRevision,
  type CommandResourceClaim,
  type CommandResourceKey,
} from "./command-resource-authority.ts";
import type { CanonicalParameterValue } from "./parameter-snapshot-store.ts";
import type {
  RequestCancellationContract,
  TransactionEffect,
} from "./request-settlement.ts";

export interface CommandCatalogEntry {
  readonly baselineRiskFacets: readonly RiskFacet[];
  readonly boundary: SideEffectBoundary;
  readonly cancellation: RequestCancellationContract["kind"];
  readonly cancellationMessageId: CommandCancellationMessageId;
  readonly capabilityId: CapabilityId;
  readonly commandKey: CommandKey;
  readonly concurrencyScope: ConcurrencyScope;
  readonly confirmationCeremony: ConfirmationCeremony;
  readonly confirmationClass: ConfirmationClass;
  readonly evidencePosture: EvidencePosture;
  readonly idempotency: IdempotencyEvidence;
  readonly noticeIds: readonly CommandNoticeId[];
  readonly operationId: OperationId;
  readonly ownerPolicy: "reject-occupied";
  readonly postconditionClass: PostconditionClass;
  readonly readWriteClass: CommandReadWriteClass;
  readonly receiptRevision: typeof commandPreparationReceiptRevision;
  readonly recoveryMessageId: CommandRecoveryMessageId;
  readonly replayPolicy: "never";
  readonly requestClass: CommandRequestClass;
  readonly reversibility: Reversibility;
  readonly retryPolicy: RetryPolicy;
  readonly runtimeModes: readonly RuntimeMode[];
  readonly sensitivityClasses: readonly SensitivityClass[];
  readonly temporalPosture: TemporalPosture;
  readonly transactionEffect: TransactionEffect;
  readonly transactionPosture: TransactionPosture;
}

export interface ClassifiedCommandIntent {
  readonly applicationIntent: CommandApplicationIntent;
  readonly claims: readonly CommandResourceClaim[];
  readonly confirmation: CommandConfirmation;
  readonly finalRiskFacets: readonly RiskFacet[];
  readonly safeTargetSummary: CommandSafeTargetSummary;
  readonly target: CommandTarget;
}

export type CommandEligibilityFailureReason =
  | "actor-precondition"
  | "credential-precondition"
  | "historical-context-prohibited"
  | "invalid-intent"
  | "nac-authority-unavailable"
  | "nac-wildcard-prohibited"
  | "read-only-policy"
  | "remote-evidence-unavailable"
  | "schema-precondition"
  | "transaction-mismatch"
  | "transaction-prohibited"
  | "transaction-required"
  | "transaction-scope-unproved"
  | "unsupported-runtime";

const remoteRuntimeModes = Object.freeze([
  "embedded-same-origin",
  "hosted-direct",
  "browser-wasm",
  "local-companion",
] as const);
const companionRuntimeModes = Object.freeze(["local-companion"] as const);

const commonNoticeIds = Object.freeze([
  "application-intent-not-wire-request",
  "role-provenance-pending",
  "external-authorization-pending",
  "automatic-retry-forbidden",
  "postcondition-required",
] as const satisfies readonly CommandNoticeId[]);
const outsideTransactionNoticeIds = Object.freeze([
  "application-intent-not-wire-request",
  "role-provenance-pending",
  "external-authorization-pending",
  "effect-outside-defradb-transaction",
  "automatic-retry-forbidden",
  "postcondition-required",
] as const satisfies readonly CommandNoticeId[]);

function required<Value>(value: Value | undefined): Value {
  if (value === undefined) throw new TypeError("invalid-command-catalog");
  return value;
}

function capabilityId(value: string): CapabilityId {
  const parsed = parseCapabilityId(value);
  if (!parsed.ok) throw new TypeError("invalid-command-catalog");
  return parsed.value;
}

function operationId(value: string): OperationId {
  const parsed = parseOperationId(value);
  if (!parsed.ok) throw new TypeError("invalid-command-catalog");
  return parsed.value;
}

function entry(
  value: Omit<
    CommandCatalogEntry,
    | "cancellation"
    | "cancellationMessageId"
    | "ownerPolicy"
    | "receiptRevision"
    | "replayPolicy"
    | "temporalPosture"
  >,
): CommandCatalogEntry {
  return Object.freeze({
    ...value,
    baselineRiskFacets: Object.freeze([...value.baselineRiskFacets]),
    cancellation: "detach-only" as const,
    cancellationMessageId: required(commandCancellationMessageIds[0]),
    noticeIds: Object.freeze([...value.noticeIds]),
    ownerPolicy: "reject-occupied" as const,
    receiptRevision: commandPreparationReceiptRevision,
    replayPolicy: "never" as const,
    runtimeModes: Object.freeze([...value.runtimeModes]),
    sensitivityClasses: Object.freeze([...value.sensitivityClasses]),
    temporalPosture: "current-only" as const,
  });
}

export const commandCatalog = Object.freeze([
  entry({
    baselineRiskFacets: ["mutation"],
    boundary: "defradb-transactional",
    capabilityId: capabilityId("document-update"),
    commandKey: "defradb.document.update-one",
    concurrencyScope: "exact-document",
    confirmationCeremony: "review-action",
    confirmationClass: "routine-mutation",
    evidencePosture: "remote-live",
    idempotency: "non-idempotent",
    noticeIds: commonNoticeIds,
    operationId: operationId("document-update-one"),
    postconditionClass: "authoritative-normalized-result",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "mutation",
    reversibility: "conditionally-reversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: remoteRuntimeModes,
    sensitivityClasses: ["protected-input", "protected-result"],
    transactionEffect: "none",
    transactionPosture: "allow-none-or-exact-bound-read-write",
  }),
  entry({
    baselineRiskFacets: ["mutation", "consequential", "irreversible"],
    boundary: "defradb-transactional",
    capabilityId: capabilityId("transaction-commit"),
    commandKey: "defradb.transaction.commit",
    concurrencyScope: "exact-bound-transaction",
    confirmationCeremony: "explicit-acknowledgement",
    confirmationClass: "irreversible",
    evidencePosture: "remote-live",
    idempotency: "unknown",
    noticeIds: commonNoticeIds,
    operationId: operationId("transaction-commit"),
    postconditionClass: "transaction-close-proof",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "transaction-control",
    reversibility: "irreversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: remoteRuntimeModes,
    sensitivityClasses: ["protected-target", "protected-result"],
    transactionEffect: "close-bound",
    transactionPosture: "require-exact-bound-read-write-close",
  }),
  entry({
    baselineRiskFacets: ["mutation", "destructive", "irreversible"],
    boundary: "defradb-immediate",
    capabilityId: capabilityId("collection-truncate"),
    commandKey: "defradb.collection.truncate",
    concurrencyScope: "selected-collection-version",
    confirmationCeremony: "typed-critical",
    confirmationClass: "irreversible",
    evidencePosture: "remote-live",
    idempotency: "unknown",
    noticeIds: outsideTransactionNoticeIds,
    operationId: operationId("collection-truncate"),
    postconditionClass: "collection-truncate-proof",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "destructive",
    reversibility: "irreversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: remoteRuntimeModes,
    sensitivityClasses: ["protected-target", "protected-result"],
    transactionEffect: "none",
    transactionPosture: "require-none",
  }),
  entry({
    baselineRiskFacets: ["mutation", "consequential", "authority-changing"],
    boundary: "defradb-immediate",
    capabilityId: capabilityId("nac-admin-add"),
    commandKey: "defradb.nac.admin.add",
    concurrencyScope: "current-node-authority",
    confirmationCeremony: "explicit-acknowledgement",
    confirmationClass: "authority-changing",
    evidencePosture: "remote-live",
    idempotency: "idempotent",
    noticeIds: outsideTransactionNoticeIds,
    operationId: operationId("nac-admin-add"),
    postconditionClass: "relationship-add-proof",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "authority-write",
    reversibility: "reversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: remoteRuntimeModes,
    sensitivityClasses: ["protected-actor", "protected-authority"],
    transactionEffect: "none",
    transactionPosture: "require-none",
  }),
  entry({
    baselineRiskFacets: ["mutation", "consequential", "privileged-host"],
    boundary: "companion-host",
    capabilityId: capabilityId("node-stop-graceful"),
    commandKey: "companion.node.stop-graceful",
    concurrencyScope: "local-node-profile",
    confirmationCeremony: "explicit-acknowledgement",
    confirmationClass: "consequential",
    evidencePosture: "local-profile",
    idempotency: "unknown",
    noticeIds: outsideTransactionNoticeIds,
    operationId: operationId("node-stop-graceful"),
    postconditionClass: "process-stopped-proof",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "mutation",
    reversibility: "conditionally-reversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: companionRuntimeModes,
    sensitivityClasses: ["protected-profile", "protected-result"],
    transactionEffect: "none",
    transactionPosture: "require-none",
  }),
  entry({
    baselineRiskFacets: [
      "mutation",
      "consequential",
      "destructive",
      "privileged-host",
    ],
    boundary: "companion-host",
    capabilityId: capabilityId("node-kill-force"),
    commandKey: "companion.node.kill-force",
    concurrencyScope: "local-node-profile",
    confirmationCeremony: "typed-critical",
    confirmationClass: "destructive",
    evidencePosture: "local-profile",
    idempotency: "unknown",
    noticeIds: outsideTransactionNoticeIds,
    operationId: operationId("node-kill-force"),
    postconditionClass: "process-absent-proof",
    readWriteClass: "write",
    recoveryMessageId: "verify-before-new-attempt",
    requestClass: "destructive",
    reversibility: "conditionally-reversible",
    retryPolicy: "manual-new-attempt-after-verification",
    runtimeModes: companionRuntimeModes,
    sensitivityClasses: ["protected-profile", "protected-result"],
    transactionEffect: "none",
    transactionPosture: "require-none",
  }),
  entry({
    baselineRiskFacets: [
      "consequential",
      "secret",
      "privileged-host",
      "destructive-read",
    ],
    boundary: "companion-host",
    capabilityId: capabilityId("keyring-secret-reveal"),
    commandKey: "companion.keyring.secret-reveal",
    concurrencyScope: "opaque-key-entry",
    confirmationCeremony: "typed-critical",
    confirmationClass: "secret",
    evidencePosture: "local-profile",
    idempotency: "unknown",
    noticeIds: outsideTransactionNoticeIds,
    operationId: operationId("keyring-secret-reveal"),
    postconditionClass: "protected-secret-result",
    readWriteClass: "sensitive-read",
    recoveryMessageId: "retry-prohibited",
    requestClass: "destructive",
    reversibility: "irreversible",
    retryPolicy: "never",
    runtimeModes: companionRuntimeModes,
    sensitivityClasses: ["protected-handle", "secret-result"],
    transactionEffect: "none",
    transactionPosture: "require-none",
  }),
] as const satisfies readonly CommandCatalogEntry[]);

const catalogByKey = new Map(
  commandCatalog.map((definition) => [definition.commandKey, definition]),
);
const classifiedCommandDefinitions = new WeakMap<object, CommandCatalogEntry>();

export function resolveCommandDefinition(
  commandKey: unknown,
): CommandCatalogEntry | null {
  return typeof commandKey === "string"
    ? (catalogByKey.get(commandKey as CommandKey) ?? null)
    : null;
}

function commandDefinitionIsAuthentic(
  value: unknown,
): value is CommandCatalogEntry {
  if (typeof value !== "object" || value === null) return false;
  try {
    return (
      resolveCommandDefinition((value as CommandCatalogEntry).commandKey) ===
      value
    );
  } catch {
    return false;
  }
}

function canonicalObject(
  value: CanonicalParameterValue,
): Readonly<Record<string, CanonicalParameterValue>> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, CanonicalParameterValue>>)
    : null;
}

function exactObject(
  value: CanonicalParameterValue,
  expected: readonly string[],
): Readonly<Record<string, CanonicalParameterValue>> | null {
  const record = canonicalObject(value);
  if (record === null) return null;
  const keys = Object.keys(record);
  return keys.length === expected.length &&
    expected.every((key) => Object.hasOwn(record, key))
    ? record
    : null;
}

function resourceKey(...parts: string[]): CommandResourceKey {
  return Object.freeze([commandResourceRevision, ...parts]);
}

function claim(
  mode: CommandResourceClaim["mode"],
  ...parts: string[]
): CommandResourceClaim {
  return Object.freeze({ key: resourceKey(...parts), mode });
}

function safeTargetSummary(target: CommandTarget): CommandSafeTargetSummary {
  return Object.freeze({
    cardinality: "one" as const,
    identifiers: "withheld" as const,
    kind: target.kind,
  });
}

function confirmation(
  definition: CommandCatalogEntry,
  requiredPhrase?: string,
): CommandConfirmation {
  if (definition.confirmationCeremony === "typed-critical") {
    if (requiredPhrase === undefined || requiredPhrase.length > 1_024) {
      throw new TypeError("invalid-command-intent");
    }
    return Object.freeze({
      ceremony: "typed-critical" as const,
      class: definition.confirmationClass,
      requiredPhrase,
    });
  }
  return Object.freeze({
    ceremony: definition.confirmationCeremony,
    class: definition.confirmationClass,
  });
}

function remoteNodeIdentity(context: ContextSnapshot): string | null {
  return context.nodeIdentity.state === "known"
    ? context.nodeIdentity.value
    : null;
}

export function classifyCommandIntent(
  definition: CommandCatalogEntry,
  snapshot: CanonicalParameterValue,
  context: ContextSnapshot,
  contextGeneration: number,
): Readonly<
  | { readonly intent: ClassifiedCommandIntent; readonly ok: true }
  | {
      readonly ok: false;
      readonly reason:
        | "invalid-intent"
        | "nac-wildcard-prohibited"
        | "remote-evidence-unavailable";
    }
> {
  const fail = (
    reason:
      | "invalid-intent"
      | "nac-wildcard-prohibited"
      | "remote-evidence-unavailable",
  ) => Object.freeze({ ok: false as const, reason });
  try {
    if (!commandDefinitionIsAuthentic(definition)) {
      return fail("invalid-intent");
    }
    const nodeIdentity = remoteNodeIdentity(context);
    let applicationIntent: CommandApplicationIntent;
    let claims: readonly CommandResourceClaim[];
    let requiredPhrase: string | undefined;
    let target: CommandTarget;

    switch (definition.commandKey) {
      case "defradb.document.update-one": {
        const value = exactObject(snapshot, [
          "collectionVersionId",
          "documentId",
          "update",
        ]);
        if (value === null) return fail("invalid-intent");
        const collection = parseCollectionVersionId(
          value["collectionVersionId"],
        );
        const document = parseDocumentId(value["documentId"]);
        const update = canonicalObject(value["update"] ?? null);
        if (
          !collection.ok ||
          !document.ok ||
          update === null ||
          Object.keys(update).length === 0
        ) {
          return fail("invalid-intent");
        }
        if (nodeIdentity === null) return fail("remote-evidence-unavailable");
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          collectionVersionId: collection.value,
          documentId: document.value,
          kind: "document" as const,
        });
        const transactionClaim =
          context.transaction.kind === "bound"
            ? [
                claim(
                  "shared",
                  "remote-node",
                  nodeIdentity,
                  "transaction",
                  context.transaction.id,
                ),
              ]
            : [];
        claims = Object.freeze([
          ...transactionClaim,
          claim(
            "shared",
            "remote-node",
            nodeIdentity,
            "collection-contents",
            collection.value,
          ),
          claim(
            "exclusive",
            "remote-node",
            nodeIdentity,
            "document",
            collection.value,
            document.value,
          ),
        ]);
        break;
      }
      case "defradb.transaction.commit": {
        const value = exactObject(snapshot, ["transactionId"]);
        const transaction = parseTransactionId(value?.["transactionId"]);
        if (value === null || !transaction.ok) {
          return fail("invalid-intent");
        }
        if (nodeIdentity === null) return fail("remote-evidence-unavailable");
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          kind: "bound-transaction" as const,
          transactionId: transaction.value,
        });
        claims = Object.freeze([
          claim(
            "exclusive",
            "remote-node",
            nodeIdentity,
            "transaction",
            transaction.value,
          ),
        ]);
        break;
      }
      case "defradb.collection.truncate": {
        const value = exactObject(snapshot, ["collectionVersionId"]);
        const collection = parseCollectionVersionId(
          value?.["collectionVersionId"],
        );
        if (value === null || !collection.ok) {
          return fail("invalid-intent");
        }
        if (nodeIdentity === null) return fail("remote-evidence-unavailable");
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          collectionVersionId: collection.value,
          kind: "collection-version" as const,
        });
        requiredPhrase = `TRUNCATE ${collection.value}`;
        claims = Object.freeze([
          claim(
            "exclusive",
            "remote-node",
            nodeIdentity,
            "collection-contents",
            collection.value,
          ),
        ]);
        break;
      }
      case "defradb.nac.admin.add": {
        const value = exactObject(snapshot, ["actorDid", "relation"]);
        if (value === null || value["actorDid"] === "*") {
          return fail(
            value?.["actorDid"] === "*"
              ? "nac-wildcard-prohibited"
              : "invalid-intent",
          );
        }
        const actorDid = parseActorDidCandidate(value["actorDid"]);
        if (!actorDid.ok || value["relation"] !== "admin") {
          return fail("invalid-intent");
        }
        if (nodeIdentity === null) return fail("remote-evidence-unavailable");
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          actorDid: actorDid.value,
          authorityBinding: Object.freeze({
            contextGeneration,
            kind: "current-node-authority" as const,
          }),
          kind: "nac-relation" as const,
          relation: "admin" as const,
        });
        claims = Object.freeze([
          claim("exclusive", "remote-node", nodeIdentity, "nac-authority"),
        ]);
        break;
      }
      case "companion.node.stop-graceful":
      case "companion.node.kill-force": {
        const value = exactObject(snapshot, ["profileKey"]);
        const profile = parseNodeProfileKey(value?.["profileKey"]);
        if (value === null || !profile.ok) return fail("invalid-intent");
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          kind: "local-node-profile" as const,
          profileKey: profile.value,
        });
        if (definition.commandKey === "companion.node.kill-force") {
          requiredPhrase = `FORCE KILL ${profile.value}`;
        }
        claims = Object.freeze([
          claim("exclusive", "local-profile", profile.value, "node-process"),
        ]);
        break;
      }
      case "companion.keyring.secret-reveal": {
        const value = exactObject(snapshot, ["keyHandle", "purpose"]);
        const keyHandle = parseKeyEntryHandle(value?.["keyHandle"]);
        const purpose = value?.["purpose"];
        if (
          value === null ||
          !keyHandle.ok ||
          (purpose !== "reveal" && purpose !== "export")
        ) {
          return fail("invalid-intent");
        }
        applicationIntent = snapshot as CommandApplicationIntent;
        target = Object.freeze({
          keyHandle: keyHandle.value,
          kind: "key-entry" as const,
        });
        requiredPhrase = `${purpose.toUpperCase()} KEY ${keyHandle.value}`;
        claims = Object.freeze([
          claim(
            "exclusive",
            "local-profile",
            context.profile.key,
            "key-entry",
            keyHandle.value,
          ),
        ]);
        break;
      }
    }

    const intent = Object.freeze({
      applicationIntent,
      claims,
      confirmation: confirmation(definition, requiredPhrase),
      finalRiskFacets: definition.baselineRiskFacets,
      safeTargetSummary: safeTargetSummary(target),
      target,
    });
    classifiedCommandDefinitions.set(intent, definition);
    return Object.freeze({ intent, ok: true as const });
  } catch {
    return fail("invalid-intent");
  }
}

function remoteEvidenceIsAvailable(context: ContextSnapshot): boolean {
  return (
    context.endpoint.state === "known" &&
    evidenceSourceIsTrusted(context.endpoint.source, "endpoint-input") &&
    context.nodeIdentity.state === "known" &&
    evidenceSourceIsTrusted(context.nodeIdentity.source, "observed-proof") &&
    context.apiContract.state === "known" &&
    evidenceSourceIsTrusted(context.apiContract.source, "observed-proof") &&
    context.capabilityContract.state === "known" &&
    evidenceSourceIsTrusted(
      context.capabilityContract.source,
      "observed-proof",
    ) &&
    context.capabilityProfile.state === "known" &&
    evidenceSourceIsTrusted(context.capabilityProfile.source, "observed-proof")
  );
}

export function commandContextFailure(
  definition: CommandCatalogEntry,
  intent: ClassifiedCommandIntent,
  context: ContextSnapshot,
): CommandEligibilityFailureReason | null {
  const candidateIntent: unknown = intent;
  if (
    !commandDefinitionIsAuthentic(definition) ||
    typeof candidateIntent !== "object" ||
    candidateIntent === null ||
    classifiedCommandDefinitions.get(candidateIntent) !== definition
  ) {
    return "invalid-intent";
  }
  if (!definition.runtimeModes.includes(context.runtime)) {
    return "unsupported-runtime";
  }
  if (context.temporal.kind !== "current") {
    return "historical-context-prohibited";
  }
  if (context.mutationPolicy === "read-only") return "read-only-policy";
  if (
    definition.evidencePosture === "remote-live" &&
    !remoteEvidenceIsAvailable(context)
  ) {
    return "remote-evidence-unavailable";
  }
  if (
    definition.evidencePosture === "local-profile" &&
    context.runtime !== "local-companion"
  ) {
    return "unsupported-runtime";
  }

  switch (definition.transactionPosture) {
    case "require-none":
      if (context.transaction.kind !== "none") return "transaction-prohibited";
      break;
    case "require-exact-bound-read-write-close":
      if (context.transaction.kind !== "bound") return "transaction-required";
      if (context.transaction.mode !== "read-write")
        return "transaction-mismatch";
      if (context.transaction.serverBinding !== "proved") {
        return "transaction-scope-unproved";
      }
      if (
        intent.target.kind !== "bound-transaction" ||
        intent.target.transactionId !== context.transaction.id
      ) {
        return "transaction-mismatch";
      }
      break;
    case "allow-none-or-exact-bound-read-write":
      if (context.transaction.kind === "bound") {
        if (context.transaction.mode !== "read-write") {
          return "transaction-mismatch";
        }
        if (context.transaction.serverBinding !== "proved") {
          return "transaction-scope-unproved";
        }
      }
      break;
  }

  if (
    intent.target.kind === "document" ||
    intent.target.kind === "collection-version"
  ) {
    if (
      context.schema.kind !== "selected" ||
      context.schema.collectionVersionId !== intent.target.collectionVersionId
    ) {
      return "schema-precondition";
    }
  }
  if (intent.target.kind === "nac-relation") {
    if (intent.target.actorDid === ("*" as typeof intent.target.actorDid)) {
      return "nac-wildcard-prohibited";
    }
    if (context.actor.kind !== "identified") return "actor-precondition";
    if (context.credential.kind !== "bound") return "credential-precondition";
    if (
      context.nacAuthority.state !== "known" ||
      context.nacAuthority.value.status !== "enabled" ||
      !evidenceSourceIsTrusted(context.nacAuthority.source, "observed-proof")
    ) {
      return "nac-authority-unavailable";
    }
  }
  if (
    intent.target.kind === "local-node-profile" &&
    intent.target.profileKey !== context.profile.key
  ) {
    return "schema-precondition";
  }
  return null;
}

export const commandCatalogContract = Object.freeze({
  catalogRevision: commandCatalogRevision,
  intentRevision: commandIntentRevision,
  noticeIds: commandNoticeIds,
  parameterBindingRevision: commandParameterBindingRevision,
  preparationReceiptRevision: commandPreparationReceiptRevision,
  receiptOmissionIds: commandReceiptOmissionIds,
  reviewOmissionIds: commandReviewOmissionIds,
  reviewRevision: commandReviewRevision,
});
