import assert from "node:assert/strict";
import { test } from "node:test";

import * as domainRoot from "./index.ts";
import {
  bucketDiagnosticApproximateBytes,
  bucketDiagnosticCount,
  bucketDiagnosticDurationMilliseconds,
  diagnosticAliasNamespaces,
  diagnosticByteBuckets,
  diagnosticCountBuckets,
  diagnosticDurationBuckets,
  diagnosticEventNames,
  diagnosticEventSchemaRevision,
  diagnosticEvidenceStates,
  diagnosticManifestRevision,
  diagnosticMessageCatalog,
  diagnosticMessageCatalogRevision,
  diagnosticMessageTemplateIds,
  diagnosticNodePseudonymUnavailable,
  diagnosticOperations,
  diagnosticParameterPreparationFailureReasons,
  diagnosticPolicyRevision,
  diagnosticPolicyVerbs,
  diagnosticPriorities,
  diagnosticProtectedDetailUnavailable,
  diagnosticReplayPolicies,
  diagnosticRequestCancellations,
  diagnosticRequestClasses,
  diagnosticRequestPhases,
  diagnosticRequestResults,
  diagnosticRequestRevocationReasons,
  diagnosticSensitivityClasses,
  diagnosticSensitivityMatrixV1,
  diagnosticSeverities,
  diagnosticStreamCloseContracts,
  diagnosticStreamOverflowPolicies,
  diagnosticStreamPhases,
  diagnosticStreamResults,
  diagnosticStreamTerminalReasons,
  diagnosticUnavailableContextReasons,
  type DiagnosticEventV1,
  type DiagnosticMessageTemplateId,
} from "./diagnostics.ts";
import { maximumSafeMessageLength } from "./values.ts";

function assertDeepFrozen(value: unknown, seen = new Set<object>()): void {
  if (typeof value !== "object" || value === null || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true);
  for (const key of Reflect.ownKeys(value)) {
    assertDeepFrozen(Reflect.get(value, key), seen);
  }
}

void test("diagnostic revisions and ordered vocabularies match the v1 contract", () => {
  assert.equal(
    diagnosticEventSchemaRevision,
    "defrastudio-diagnostic-event-v1",
  );
  assert.equal(diagnosticPolicyRevision, "defrastudio-diagnostic-policy-v1");
  assert.equal(
    diagnosticManifestRevision,
    "defrastudio-diagnostic-manifest-v1",
  );
  assert.equal(
    diagnosticMessageCatalogRevision,
    "defrastudio-safe-message-catalog-v1",
  );

  assert.deepEqual(diagnosticPolicyVerbs, [
    "forbid",
    "omit",
    "project",
    "bucket",
    "local-alias",
    "export-alias",
    "catalog-id",
    "self-reported",
  ]);
  assert.deepEqual(diagnosticEvidenceStates, [
    "known",
    "absent",
    "unknown",
    "unsupported",
    "not-authorized",
    "not-applicable",
    "partial",
    "stale",
    "error",
  ]);
  assert.deepEqual(diagnosticAliasNamespaces, [
    "context",
    "request",
    "stream",
    "parameter-result",
    "build-result",
  ]);
  assert.deepEqual(diagnosticUnavailableContextReasons, [
    "invalid-source-context",
    "source-context-not-captured",
    "source-has-no-context",
  ]);
  assert.deepEqual(diagnosticEventNames, [
    "request-lifecycle",
    "stream-lifecycle",
    "parameter-preparation",
    "studio-build-identity",
  ]);
  assert.deepEqual(diagnosticOperations, [
    "request",
    "stream",
    "parameter-preparation",
    "studio-build",
  ]);
  assert.deepEqual(diagnosticPriorities, ["ordinary", "terminal"]);
  assert.deepEqual(diagnosticSeverities, ["information", "warning", "error"]);
  assert.deepEqual(diagnosticRequestClasses, [
    "read",
    "mutation",
    "authority-write",
    "transaction-control",
    "destructive",
  ]);
  assert.deepEqual(diagnosticRequestPhases, [
    "prepared",
    "dispatched",
    "terminal",
  ]);
  assert.deepEqual(diagnosticRequestCancellations, [
    "detach-only",
    "client-abort",
    "server-cancel",
  ]);
  assert.deepEqual(diagnosticReplayPolicies, [
    "never",
    "safe-read-new-attempt",
  ]);
  assert.deepEqual(diagnosticRequestRevocationReasons, [
    "context-mismatch",
    "owner-replaced",
    "owner-disposed",
    "user-stop",
  ]);
  assert.deepEqual(diagnosticStreamPhases, [
    "connecting",
    "open",
    "retry-wait",
    "paused-local",
    "close-requested",
    "draining",
    "detached-unconfirmed",
    "closed",
    "failed",
  ]);
  assert.deepEqual(diagnosticStreamCloseContracts, [
    "detach-only",
    "subscription-context-cancel",
    "transport-close",
    "upstream-handle-close",
  ]);
  assert.deepEqual(diagnosticStreamTerminalReasons, [
    "adapter-failed",
    "cleanup-confirmed",
    "cleanup-timeout",
    "remote-complete",
    "transport-closed",
  ]);
  assert.deepEqual(diagnosticStreamOverflowPolicies, [
    "drop-newest",
    "pause-local",
  ]);
  assert.deepEqual(diagnosticRequestResults, [
    "pending",
    "completed",
    "partial",
    "failed",
    "cancelled",
    "cancelled-proven",
    "outcome-unverified",
    "outcome-unknown",
  ]);
  assert.deepEqual(diagnosticStreamResults, [
    "pending",
    "active",
    "retrying-with-gap",
    "paused-local",
    "closing",
    "cleanup-unconfirmed",
    "closed",
    "closed-with-gap",
    "failed",
  ]);
  assert.deepEqual(diagnosticParameterPreparationFailureReasons, [
    "accessor-property",
    "canonical-byte-limit-exceeded",
    "container-depth-limit-exceeded",
    "container-member-limit-exceeded",
    "cyclic-value",
    "invalid-number",
    "malformed-unicode",
    "non-enumerable-property",
    "non-plain-object",
    "object-key-limit-exceeded",
    "reflection-failed",
    "sparse-array",
    "string-limit-exceeded",
    "symbol-property",
    "unsupported-value",
    "value-node-limit-exceeded",
    "authority-byte-capacity-exhausted",
    "authority-capacity-exhausted",
    "authority-disposed",
    "hash-provider-unavailable",
    "invalid-context",
  ]);

  for (const value of [
    diagnosticPolicyVerbs,
    diagnosticEvidenceStates,
    diagnosticAliasNamespaces,
    diagnosticUnavailableContextReasons,
    diagnosticEventNames,
    diagnosticOperations,
    diagnosticPriorities,
    diagnosticSeverities,
    diagnosticRequestClasses,
    diagnosticRequestPhases,
    diagnosticRequestCancellations,
    diagnosticReplayPolicies,
    diagnosticRequestRevocationReasons,
    diagnosticStreamPhases,
    diagnosticStreamCloseContracts,
    diagnosticStreamTerminalReasons,
    diagnosticStreamOverflowPolicies,
    diagnosticRequestResults,
    diagnosticStreamResults,
    diagnosticParameterPreparationFailureReasons,
  ]) {
    assert.equal(Object.isFrozen(value), true);
    assert.equal(new Set(value).size, value.length);
  }
});

void test("the sensitivity matrix is exact, ordered, unique, and deeply frozen", () => {
  assert.deepEqual(diagnosticSensitivityClasses, [
    "absolute-secrets",
    "query-and-document-content",
    "raw-error-and-host-metadata",
    "endpoint-and-identity",
    "operation-identifiers",
    "structural-context-identifiers",
    "stable-fingerprints-and-digests",
    "source-and-host-identifiers",
    "runtime-and-environment",
    "actor",
    "contract-evidence",
    "authority-and-context-content",
    "lifecycle-state",
    "exact-numeric-measurement",
    "exact-occurrence-time",
    "studio-build-summary",
    "studio-build-correlators",
    "message-text",
    "protected-detail",
    "unknown-or-extra-field",
  ]);
  assert.deepEqual(diagnosticSensitivityMatrixV1, [
    {
      sourceClass: "absolute-secrets",
      sessionEvent: ["forbid"],
      defaultManifest: ["forbid"],
      r03Override: "never",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "query-and-document-content",
      sessionEvent: ["omit", "project"],
      defaultManifest: ["omit", "project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "raw-error-and-host-metadata",
      sessionEvent: ["omit", "project"],
      defaultManifest: ["omit", "project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "endpoint-and-identity",
      sessionEvent: ["omit", "project"],
      defaultManifest: ["omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "operation-identifiers",
      sessionEvent: ["local-alias"],
      defaultManifest: ["export-alias"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "structural-context-identifiers",
      sessionEvent: ["local-alias", "project"],
      defaultManifest: ["export-alias", "project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "stable-fingerprints-and-digests",
      sessionEvent: ["omit"],
      defaultManifest: ["omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "source-and-host-identifiers",
      sessionEvent: ["omit"],
      defaultManifest: ["omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "runtime-and-environment",
      sessionEvent: ["project"],
      defaultManifest: ["project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "actor",
      sessionEvent: ["project"],
      defaultManifest: ["project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "contract-evidence",
      sessionEvent: ["project", "omit"],
      defaultManifest: ["project", "omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "authority-and-context-content",
      sessionEvent: ["omit", "project"],
      defaultManifest: ["omit", "project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "lifecycle-state",
      sessionEvent: ["project"],
      defaultManifest: ["project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "exact-numeric-measurement",
      sessionEvent: ["bucket"],
      defaultManifest: ["bucket"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "exact-occurrence-time",
      sessionEvent: ["omit", "project"],
      defaultManifest: ["omit", "project"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "studio-build-summary",
      sessionEvent: ["self-reported", "project", "omit"],
      defaultManifest: ["self-reported", "project", "omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "studio-build-correlators",
      sessionEvent: ["omit"],
      defaultManifest: ["omit"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "message-text",
      sessionEvent: ["catalog-id"],
      defaultManifest: ["catalog-id"],
      r03Override: "none",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "protected-detail",
      sessionEvent: ["project"],
      defaultManifest: ["project"],
      r03Override: "new-contract-and-revision-required",
      unknownInput: "not-applicable",
    },
    {
      sourceClass: "unknown-or-extra-field",
      sessionEvent: [],
      defaultManifest: [],
      r03Override: "none",
      unknownInput: "reject-before-admission",
    },
  ]);
  assert.deepEqual(
    diagnosticSensitivityMatrixV1.map((rule) => rule.sourceClass),
    diagnosticSensitivityClasses,
  );
  assert.equal(
    new Set(diagnosticSensitivityClasses).size,
    diagnosticSensitivityClasses.length,
  );
  assertDeepFrozen(diagnosticSensitivityClasses);
  assertDeepFrozen(diagnosticSensitivityMatrixV1);
});

void test("the message catalog has the exact IDs, order, and attested prose", () => {
  const expected = {
    "request-lifecycle:pending": "The request is still pending.",
    "request-lifecycle:completed": "The request completed.",
    "request-lifecycle:partial": "The request returned partial evidence.",
    "request-lifecycle:failed": "The request ended with a failure.",
    "request-lifecycle:cancelled": "The request was cancelled before dispatch.",
    "request-lifecycle:cancelled-proven":
      "The server proved request cancellation.",
    "request-lifecycle:outcome-unverified":
      "The client detached; the remote outcome is unverified.",
    "request-lifecycle:outcome-unknown": "The request outcome is unknown.",
    "stream-lifecycle:pending": "The stream is connecting.",
    "stream-lifecycle:active": "The stream is open.",
    "stream-lifecycle:retrying-with-gap":
      "The stream is waiting to retry with a continuity gap.",
    "stream-lifecycle:paused-local": "The stream is paused locally.",
    "stream-lifecycle:closing": "The stream is closing.",
    "stream-lifecycle:cleanup-unconfirmed":
      "Stream cleanup is not yet confirmed.",
    "stream-lifecycle:closed": "The stream closed.",
    "stream-lifecycle:closed-with-gap":
      "The stream closed with a continuity gap.",
    "stream-lifecycle:failed": "The stream ended with a failure.",
    "parameter-preparation:accepted": "Parameter preparation completed.",
    "parameter-preparation:rejected": "Parameter preparation was rejected.",
    "studio-build-identity:resolved": "Studio build identity resolved.",
    "studio-build-identity:unavailable":
      "Studio build identity is unavailable.",
    "studio-build-identity:invalid": "Studio build identity is invalid.",
  } satisfies Record<DiagnosticMessageTemplateId, string>;

  assert.deepEqual(diagnosticMessageTemplateIds, Object.keys(expected));
  assert.deepEqual(diagnosticMessageCatalog, expected);
  assert.deepEqual(Object.keys(diagnosticMessageCatalog), [
    ...diagnosticMessageTemplateIds,
  ]);
  for (const message of Object.values(diagnosticMessageCatalog)) {
    assert.equal(message.length <= maximumSafeMessageLength, true);
    assert.equal(message.trim(), message);
    assert.doesNotMatch(message, /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u);
  }
  assertDeepFrozen(diagnosticMessageTemplateIds);
  assertDeepFrozen(diagnosticMessageCatalog);
});

void test("bucket vocabularies are exact and immutable", () => {
  assert.deepEqual(diagnosticDurationBuckets, [
    "unavailable",
    "under-1-ms",
    "1-9-ms",
    "10-49-ms",
    "50-99-ms",
    "100-249-ms",
    "250-499-ms",
    "500-999-ms",
    "1-4-seconds",
    "5-29-seconds",
    "30-seconds-or-more",
  ]);
  assert.deepEqual(diagnosticCountBuckets, [
    "unavailable",
    "zero",
    "one",
    "2-9",
    "10-99",
    "100-999",
    "1k-9k",
    "10k-or-more",
  ]);
  assert.deepEqual(diagnosticByteBuckets, [
    "unavailable",
    "zero",
    "under-1-kib",
    "1-15-kib",
    "16-255-kib",
    "256-kib-under-1-mib",
    "1-15-mib",
    "16-mib-or-more",
  ]);
  for (const buckets of [
    diagnosticDurationBuckets,
    diagnosticCountBuckets,
    diagnosticByteBuckets,
  ]) {
    assert.equal(Object.isFrozen(buckets), true);
    assert.equal(new Set(buckets).size, buckets.length);
  }
});

void test("duration bucketing covers every boundary without truncation", () => {
  const cases = [
    [0, "under-1-ms"],
    [Number.MIN_VALUE, "under-1-ms"],
    [0.999_999, "under-1-ms"],
    [1, "1-9-ms"],
    [1.5, "1-9-ms"],
    [9.999_999, "1-9-ms"],
    [10, "10-49-ms"],
    [49.999_999, "10-49-ms"],
    [50, "50-99-ms"],
    [99.999_999, "50-99-ms"],
    [100, "100-249-ms"],
    [249.999_999, "100-249-ms"],
    [250, "250-499-ms"],
    [499.999_999, "250-499-ms"],
    [500, "500-999-ms"],
    [999.999_999, "500-999-ms"],
    [1_000, "1-4-seconds"],
    [4_999.999_999, "1-4-seconds"],
    [5_000, "5-29-seconds"],
    [29_999.999_999, "5-29-seconds"],
    [30_000, "30-seconds-or-more"],
    [Number.MAX_SAFE_INTEGER, "30-seconds-or-more"],
  ] as const;

  for (const [input, expected] of cases) {
    const result = bucketDiagnosticDurationMilliseconds(input);
    assert.deepEqual(result, {
      ok: true,
      value: expected,
    });
    assertDeepFrozen(result);
  }
});

void test("count bucketing covers every exact integer edge", () => {
  const cases = [
    [0, "zero"],
    [-0, "zero"],
    [1, "one"],
    [2, "2-9"],
    [9, "2-9"],
    [10, "10-99"],
    [99, "10-99"],
    [100, "100-999"],
    [999, "100-999"],
    [1_000, "1k-9k"],
    [9_999, "1k-9k"],
    [10_000, "10k-or-more"],
    [Number.MAX_SAFE_INTEGER, "10k-or-more"],
  ] as const;

  for (const [input, expected] of cases) {
    const result = bucketDiagnosticCount(input);
    assert.deepEqual(result, {
      ok: true,
      value: expected,
    });
    assertDeepFrozen(result);
  }
});

void test("approximate-byte bucketing covers every exact integer edge", () => {
  const cases = [
    [0, "zero"],
    [1, "under-1-kib"],
    [1_023, "under-1-kib"],
    [1_024, "1-15-kib"],
    [16_383, "1-15-kib"],
    [16_384, "16-255-kib"],
    [262_143, "16-255-kib"],
    [262_144, "256-kib-under-1-mib"],
    [1_048_575, "256-kib-under-1-mib"],
    [1_048_576, "1-15-mib"],
    [16_777_215, "1-15-mib"],
    [16_777_216, "16-mib-or-more"],
    [Number.MAX_SAFE_INTEGER, "16-mib-or-more"],
  ] as const;

  for (const [input, expected] of cases) {
    const result = bucketDiagnosticApproximateBytes(input);
    assert.deepEqual(result, {
      ok: true,
      value: expected,
    });
    assertDeepFrozen(result);
  }
});

void test("invalid bucket input returns fixed frozen non-echoing errors", () => {
  const cases = [
    [
      bucketDiagnosticDurationMilliseconds,
      undefined,
      "durationMilliseconds",
      "not-number",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      null,
      "durationMilliseconds",
      "not-number",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      "1",
      "durationMilliseconds",
      "not-number",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      Number.NaN,
      "durationMilliseconds",
      "not-finite",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      Number.POSITIVE_INFINITY,
      "durationMilliseconds",
      "not-finite",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      -1,
      "durationMilliseconds",
      "negative",
    ],
    [
      bucketDiagnosticDurationMilliseconds,
      Number.MAX_SAFE_INTEGER + 1,
      "durationMilliseconds",
      "out-of-range",
    ],
    [bucketDiagnosticCount, undefined, "count", "not-number"],
    [bucketDiagnosticCount, Number.NaN, "count", "not-finite"],
    [bucketDiagnosticCount, -1, "count", "negative"],
    [bucketDiagnosticCount, 1.5, "count", "not-integer"],
    [
      bucketDiagnosticCount,
      Number.MAX_SAFE_INTEGER + 1,
      "count",
      "out-of-range",
    ],
    [bucketDiagnosticApproximateBytes, {}, "approximateBytes", "not-number"],
    [
      bucketDiagnosticApproximateBytes,
      Number.NEGATIVE_INFINITY,
      "approximateBytes",
      "not-finite",
    ],
    [bucketDiagnosticApproximateBytes, -1, "approximateBytes", "negative"],
    [bucketDiagnosticApproximateBytes, 0.5, "approximateBytes", "not-integer"],
    [
      bucketDiagnosticApproximateBytes,
      Number.MAX_SAFE_INTEGER + 1,
      "approximateBytes",
      "out-of-range",
    ],
  ] as const;

  for (const [bucket, input, field, code] of cases) {
    const result = bucket(input);
    assert.deepEqual(result, {
      error: { code, field },
      ok: false,
    });
    assertDeepFrozen(result);
    assert.doesNotMatch(JSON.stringify(result), /undefined|\[object Object\]/u);
  }
});

void test("fixed unavailable meanings are deeply frozen and non-retrieving", () => {
  assert.deepEqual(diagnosticNodePseudonymUnavailable, {
    state: "unavailable",
    reason: "keyed-session-service-unavailable",
  });
  assert.deepEqual(diagnosticProtectedDetailUnavailable, {
    state: "unavailable",
    reason: "not-captured-by-diagnostic-v1",
  });
  assertDeepFrozen(diagnosticNodePseudonymUnavailable);
  assertDeepFrozen(diagnosticProtectedDetailUnavailable);
});

void test("DTOs are closed at compile time and expose no event constructor", () => {
  const message: DiagnosticMessageTemplateId = "request-lifecycle:pending";
  assert.equal(message, "request-lifecycle:pending");

  const event = {
    schemaRevision: diagnosticEventSchemaRevision,
    sequence: 1,
    event: "request-lifecycle",
    source: "studio-application",
    operation: "request",
    priority: "ordinary",
    severity: "information",
    occurrence: { state: "unavailable" },
    duration: "unavailable",
    context: {
      state: "unavailable",
      reason: "invalid-source-context",
    },
    correlation: { namespace: "request", ordinal: 1 },
    nodePseudonym: diagnosticNodePseudonymUnavailable,
    result: "pending",
    messageTemplate: "request-lifecycle:pending",
    protectedDetail: diagnosticProtectedDetailUnavailable,
    detail: {
      requestClass: "read",
      phase: "prepared",
      cancellation: "detach-only",
      ownership: { kind: "active" },
      replayPolicy: "safe-read-new-attempt",
      transaction: { kind: "none", effect: "none" },
      outcome: { kind: "pending" },
    },
  } as const satisfies DiagnosticEventV1;
  assert.equal(event.result, "pending");

  // @ts-expect-error Arbitrary event names are not part of the closed union.
  const invalidMessage: DiagnosticMessageTemplateId = "custom:message";
  assert.equal(invalidMessage, "custom:message");

  const rejectedMutation = (): void => {
    // @ts-expect-error Every DTO property is readonly.
    event.detail.phase = "terminal";
  };
  assert.equal(typeof rejectedMutation, "function");
  assert.equal(event.detail.phase, "prepared");

  assert.equal("createDiagnosticEvent" in domainRoot, false);
});

void test("the package root preserves value APIs but omits the bare attester", () => {
  const expectedValueRuntimeExports = [
    "maximumLocalKeyLength",
    "maximumOpaqueIdentifierLength",
    "maximumProfileLabelLength",
    "maximumSafeMessageLength",
    "nextContextRevision",
    "parseActorFingerprint",
    "parseApiContractRevision",
    "parseAttemptId",
    "parseCapabilityContractRevision",
    "parseCapabilityId",
    "parseCapabilityProfileFingerprint",
    "parseCollectionVersionFingerprint",
    "parseCollectionVersionId",
    "parseContextInstanceId",
    "parseContextRevision",
    "parseCredentialFingerprint",
    "parseDacAuthorityFingerprint",
    "parseEndpointFingerprint",
    "parseErrorCode",
    "parseEvidenceContractRevision",
    "parseEvidenceReference",
    "parseGlobalSchemaFingerprint",
    "parseIsoInstant",
    "parseNacAuthorityFingerprint",
    "parseNodeIdentityFingerprint",
    "parseNodeOverlayFingerprint",
    "parseNodeProfileKey",
    "parseOperationId",
    "parseParamsHash",
    "parseProfileLabel",
    "parseRequestId",
    "parseRequestOwnerId",
    "parseStreamEpochId",
    "parseStreamId",
    "parseStreamOwnerId",
    "parseTemporalTargetFingerprint",
    "parseTemporalTargetId",
    "parseTransactionFingerprint",
    "parseTransactionId",
  ];

  for (const name of expectedValueRuntimeExports) {
    assert.equal(Object.hasOwn(domainRoot, name), true, name);
  }
  assert.equal(Object.hasOwn(domainRoot, "attestSafeMessage"), false);
  // @ts-expect-error The arbitrary-string attester is intentionally absent.
  assert.equal(typeof domainRoot.attestSafeMessage, "undefined");
  assert.equal(domainRoot.diagnosticMessageCatalog, diagnosticMessageCatalog);
});
