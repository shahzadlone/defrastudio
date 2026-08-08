import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  createContextSnapshot,
  bucketDiagnosticApproximateBytes,
  diagnosticEventSchemaRevision,
  diagnosticManifestRevision,
  diagnosticMessageCatalogRevision,
  diagnosticPolicyRevision,
  evidence,
  parseActorFingerprint,
  parseApiContractRevision,
  parseAttemptId,
  parseCapabilityContractRevision,
  parseCapabilityProfileFingerprint,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseErrorCode,
  parseEvidenceReference,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeProfileKey,
  parseOperationId,
  parseProfileLabel,
  parseRequestId,
  parseRequestOwnerId,
  parseStreamEpochId,
  parseStreamId,
  parseStreamOwnerId,
  parseTransactionFingerprint,
  parseTransactionId,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type DiagnosticEventV1,
  type DiagnosticManifestV1,
  type EvidenceSource,
  type IsoInstant,
  type ParseResult,
} from "@defrastudio/domain";

import * as applicationPackage from "./index.ts";
import {
  createDiagnosticAuthority,
  defaultDiagnosticEventCapacity,
  defaultDiagnosticRetainedByteCapacity,
  diagnosticInternalsForTests,
  diagnosticTerminalByteReserve,
  diagnosticTerminalEventReserve,
  maximumDiagnosticEventCapacity,
  maximumDiagnosticRetainedByteCapacity,
  type DiagnosticAuthority,
  type DiagnosticRecordResult,
} from "./diagnostics.ts";
import {
  createPreparedParameterAuthority,
  initializeSha256Service,
  type ParameterPreparationResult,
  type PreparedParameterAuthority,
  type Sha256Service,
} from "./parameter-identity.ts";
import {
  issueSyntheticReadClassificationGrantForTesting,
  RequestSettlementCoordinator,
  type RequestAdmissionResult,
  type RequestCancellationContract,
  type RequestClassificationGrant,
  type ReadRequestSpec,
} from "./request-settlement.ts";
import {
  resolveStudioBuildIdentity,
  type StudioBuildIdentityResolution,
  type StudioBuildMetadataPort,
} from "./studio-build-identity.ts";
import {
  createDefaultStreamBufferPolicy,
  StreamOwnershipCoordinator,
  type StreamCleanupReceipt,
  type StreamCloseContract,
  type StreamIngressLease,
  type StreamLease,
} from "./stream-ownership.ts";

interface DiagnosticManifestGolden {
  readonly canonicalByteLength: number;
  readonly manifest: DiagnosticManifestV1;
}

type RequestDiagnosticEvent = Extract<
  DiagnosticEventV1,
  { readonly event: "request-lifecycle" }
>;
type StreamDiagnosticEvent = Extract<
  DiagnosticEventV1,
  { readonly event: "stream-lifecycle" }
>;
type ParameterDiagnosticEvent = Extract<
  DiagnosticEventV1,
  { readonly event: "parameter-preparation" }
>;
type BuildDiagnosticEvent = Extract<
  DiagnosticEventV1,
  { readonly event: "studio-build-identity" }
>;

const eventKeys = [
  "schemaRevision",
  "sequence",
  "event",
  "source",
  "operation",
  "priority",
  "severity",
  "occurrence",
  "duration",
  "context",
  "correlation",
  "nodePseudonym",
  "result",
  "messageTemplate",
  "protectedDetail",
  "detail",
] as const;

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

function mustPresent<Value>(value: Value | null | undefined): Value {
  if (value === null || value === undefined) {
    assert.fail("expected an authentic package-internal capability");
  }
  return value;
}

function digest(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const evidenceSource: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt: must(parseIsoInstant("2026-08-04T12:34:56.789Z")),
  provenance: "reported",
});

let contextOrdinal = 0;

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  contextOrdinal += 1;
  const input: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(digest("c"))),
      kind: "identified",
    },
    apiContract: evidence.known(
      must(parseApiContractRevision("api-v1")),
      evidenceSource,
    ),
    capabilityContract: evidence.known(
      must(parseCapabilityContractRevision("cap-v1")),
      evidenceSource,
    ),
    capabilityProfile: evidence.known(
      must(parseCapabilityProfileFingerprint(digest("e"))),
      evidenceSource,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(digest("d"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(digest("f"))),
      },
      evidenceSource,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("a"))),
      evidenceSource,
    ),
    instanceId: must(
      parseContextInstanceId(`diagnostic-${String(contextOrdinal)}`),
    ),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(digest("1"))),
        status: "enabled",
      },
      evidenceSource,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("b"))),
      evidenceSource,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey(`node-${String(contextOrdinal)}`)),
      label: must(parseProfileLabel("Local diagnostic node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
    ...overrides,
  };
  return createContextSnapshot(input);
}

async function sha256Service(): Promise<Sha256Service> {
  const created = await initializeSha256Service(
    Object.freeze({
      digest(input: Uint8Array): Promise<Uint8Array> {
        return Promise.resolve(
          new Uint8Array(createHash("sha256").update(input).digest()),
        );
      },
    }),
  );
  assert.equal(created.ok, true);
  return created.service;
}

async function parameterAuthority(): Promise<PreparedParameterAuthority> {
  const created = createPreparedParameterAuthority(await sha256Service());
  assert.equal(created.ok, true);
  return created.authority;
}

async function prepare(
  authority: PreparedParameterAuthority,
  selectedContext: ContextSnapshot,
  value: unknown = { includeInactive: false, query: "private query text" },
): Promise<
  Extract<ParameterPreparationResult, Readonly<{ readonly ok: true }>>
> {
  const result = await authority.prepare(selectedContext, value);
  assert.equal(result.ok, true);
  return result;
}

let requestOrdinal = 0;

interface RequestFixture {
  readonly admission: Extract<RequestAdmissionResult, { readonly ok: true }>;
  readonly context: ContextSnapshot;
  readonly coordinator: RequestSettlementCoordinator;
  readonly parameterAuthority: PreparedParameterAuthority;
}

async function requestFixture(
  options: Readonly<{
    readonly cancellation?: RequestCancellationContract["kind"];
    readonly context?: ContextSnapshot;
  }> = {},
): Promise<RequestFixture> {
  requestOrdinal += 1;
  const selectedContext = options.context ?? context();
  const selectedAuthority = await parameterAuthority();
  const prepared = await prepare(selectedAuthority, selectedContext);
  const common = {
    attemptId: must(
      parseAttemptId(`attempt-diagnostic-${String(requestOrdinal)}`),
    ),
    cancellation: { kind: options.cancellation ?? "client-abort" },
    context: selectedContext,
    operation: must(parseOperationId("run-query")),
    ownerId: must(
      parseRequestOwnerId(`owner-diagnostic-${String(requestOrdinal)}`),
    ),
    ownerPolicy: "reject-occupied" as const,
    parameters: prepared.identity,
    replayPolicy: "never" as const,
    requestId: must(
      parseRequestId(`request-diagnostic-${String(requestOrdinal)}`),
    ),
  };
  const spec: ReadRequestSpec = { ...common, requestClass: "read" };
  const coordinator = new RequestSettlementCoordinator({
    parameterAuthority: selectedAuthority,
  });
  const grant: RequestClassificationGrant | null =
    issueSyntheticReadClassificationGrantForTesting(coordinator, spec);
  assert.notEqual(grant, null);
  const admission = coordinator.begin(mustPresent(grant));
  assert.equal(admission.ok, true);
  return {
    admission,
    context: selectedContext,
    coordinator,
    parameterAuthority: selectedAuthority,
  };
}

let streamOrdinal = 0;

interface StreamFixture {
  readonly context: ContextSnapshot;
  readonly coordinator: StreamOwnershipCoordinator;
  readonly lease: StreamLease;
  readonly parameterAuthority: PreparedParameterAuthority;
}

async function streamFixture(
  options: Readonly<{
    readonly closeContract?: StreamCloseContract;
    readonly context?: ContextSnapshot;
    readonly retry?: "bounded-manual" | "never";
  }> = {},
): Promise<StreamFixture> {
  streamOrdinal += 1;
  const selectedContext = options.context ?? context();
  const selectedAuthority = await parameterAuthority();
  const prepared = await prepare(selectedAuthority, selectedContext);
  const coordinator = new StreamOwnershipCoordinator({
    parameterAuthority: selectedAuthority,
  });
  const started = coordinator.start({
    bufferPolicy: createDefaultStreamBufferPolicy(),
    closeContract: options.closeContract ?? "transport-close",
    context: selectedContext,
    epochId: must(
      parseStreamEpochId(`epoch-diagnostic-${String(streamOrdinal)}`),
    ),
    operation: must(parseOperationId("subscribe-query")),
    ownerId: must(
      parseStreamOwnerId(`owner-diagnostic-${String(streamOrdinal)}`),
    ),
    parameters: prepared.identity,
    retryPolicy:
      options.retry === "bounded-manual"
        ? { kind: "bounded-manual", maximumEpochs: 2 }
        : { kind: "never" },
    streamId: must(parseStreamId(`stream-diagnostic-${String(streamOrdinal)}`)),
  });
  assert.equal(started.kind, "started");
  return {
    context: selectedContext,
    coordinator,
    lease: started.lease,
    parameterAuthority: selectedAuthority,
  };
}

function openStream(fixture: StreamFixture): StreamIngressLease {
  const claimed = fixture.coordinator.claimIngress(fixture.lease);
  assert.equal(claimed.kind, "claimed");
  const opened = fixture.coordinator.markOpen(claimed.ingress, fixture.context);
  assert.equal(opened.kind, "transitioned");
  return claimed.ingress;
}

function cleanupReceipt(lease: StreamLease): StreamCleanupReceipt {
  return Object.freeze({
    closeContract: lease.closeContract,
    epochId: lease.epochId,
    evidence: must(parseEvidenceReference(digest("7"))),
    kind: "stream-cleanup",
    ownerId: lease.ownerId,
    streamId: lease.streamId,
  });
}

function releaseDescriptor(complete = true): Readonly<Record<string, unknown>> {
  return {
    artifact: complete ? "studio" : "component-workbench",
    channel: "release",
    compatibility: {
      audit: "audited",
      manifestFingerprint: digest("3"),
      state: "known",
    },
    contractRevision: "defrastudio-studio-build-v1",
    packageLockFingerprint: digest("2"),
    product: "defrastudio",
    productVersion: "0.0.0",
    source: {
      cleanliness: "clean",
      inventoryFingerprint: digest("1"),
      revision: "4".repeat(40),
      state: "known",
    },
    toolchain: {
      node: "24.13.1",
      npm: "11.17.0",
      typescript: "6.0.3",
      vite: "8.0.16",
    },
  };
}

function metadataPort(input: unknown): StudioBuildMetadataPort {
  return Object.freeze({
    loadDescriptor(): Promise<unknown> {
      return Promise.resolve(input);
    },
  });
}

async function buildResolution(
  state: "complete" | "incomplete" | "invalid" | "unavailable" = "complete",
): Promise<StudioBuildIdentityResolution> {
  const service = await sha256Service();
  if (state === "unavailable") {
    return resolveStudioBuildIdentity(
      service,
      Object.freeze({}) as StudioBuildMetadataPort,
    );
  }
  const descriptor: Readonly<Record<string, unknown>> =
    state === "invalid"
      ? { ...releaseDescriptor(), extraPrivateValue: "Bearer secret" }
      : releaseDescriptor(state === "complete");
  return resolveStudioBuildIdentity(service, metadataPort(descriptor));
}

function authority(
  limits?: Readonly<{
    readonly eventCapacity: number;
    readonly retainedByteCapacity: number;
  }>,
): DiagnosticAuthority {
  const created = createDiagnosticAuthority(limits);
  assert.equal(created.ok, true);
  assert.deepEqual(Object.keys(created), ["authority", "ok"]);
  return created.authority;
}

function occurrence(state: "known" | "unavailable" = "unavailable"):
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{
      readonly instant: IsoInstant;
      readonly state: "known";
    }> {
  return state === "known"
    ? {
        instant: must(parseIsoInstant("2026-08-04T18:02:03.004Z")),
        state: "known",
      }
    : { state: "unavailable" };
}

const unavailableDuration = Object.freeze({ state: "unavailable" as const });

function retained(result: DiagnosticRecordResult): DiagnosticEventV1 {
  assert.equal(result.ok, true);
  assert.equal(result.disposition, "retained");
  assert.deepEqual(Object.keys(result), ["disposition", "event", "ok"]);
  return result.event;
}

function recordRequest(
  selectedAuthority: DiagnosticAuthority,
  fixture: RequestFixture,
  selectedOccurrence: ReturnType<typeof occurrence> = occurrence(),
  milliseconds = 12.5,
): RequestDiagnosticEvent {
  return retained(
    selectedAuthority.recordRequest({
      context: fixture.context,
      coordinator: fixture.coordinator,
      duration: { milliseconds, state: "known" },
      lease: fixture.admission.ownerLease,
      occurrence: selectedOccurrence,
    }),
  ) as RequestDiagnosticEvent;
}

function recordStream(
  selectedAuthority: DiagnosticAuthority,
  fixture: StreamFixture,
  selectedOccurrence: ReturnType<typeof occurrence> = occurrence(),
  milliseconds = 1_250,
): StreamDiagnosticEvent {
  return retained(
    selectedAuthority.recordStream({
      context: fixture.context,
      coordinator: fixture.coordinator,
      duration: { milliseconds, state: "known" },
      lease: fixture.lease,
      occurrence: selectedOccurrence,
    }),
  ) as StreamDiagnosticEvent;
}

function recordParameter(
  selectedDiagnosticAuthority: DiagnosticAuthority,
  selectedParameterAuthority: PreparedParameterAuthority,
  result: ParameterPreparationResult,
  selectedContext: ContextSnapshot | null,
  selectedOccurrence: ReturnType<typeof occurrence> = occurrence(),
): ParameterDiagnosticEvent {
  return retained(
    selectedDiagnosticAuthority.recordParameter({
      authority: selectedParameterAuthority,
      context: selectedContext,
      duration: unavailableDuration,
      occurrence: selectedOccurrence,
      result,
    }),
  ) as ParameterDiagnosticEvent;
}

function recordBuild(
  selectedAuthority: DiagnosticAuthority,
  resolution: StudioBuildIdentityResolution,
  selectedOccurrence: ReturnType<typeof occurrence> = occurrence(),
): BuildDiagnosticEvent {
  return retained(
    selectedAuthority.recordStudioBuild({
      duration: unavailableDuration,
      occurrence: selectedOccurrence,
      resolution,
    }),
  ) as BuildDiagnosticEvent;
}

function assertRecursivelyFrozen(value: unknown): void {
  if (typeof value !== "object" || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const nested of Object.values(value)) assertRecursivelyFrozen(nested);
}

function assertEventBase(
  event: DiagnosticEventV1,
  expected: Readonly<{
    readonly event: DiagnosticEventV1["event"];
    readonly operation: DiagnosticEventV1["operation"];
    readonly priority: DiagnosticEventV1["priority"];
    readonly result: DiagnosticEventV1["result"];
    readonly severity: DiagnosticEventV1["severity"];
  }>,
): void {
  assert.deepEqual(Object.keys(event), eventKeys);
  assert.equal(event.schemaRevision, diagnosticEventSchemaRevision);
  assert.equal(event.event, expected.event);
  assert.equal(event.operation, expected.operation);
  assert.equal(event.priority, expected.priority);
  assert.equal(event.result, expected.result);
  assert.equal(event.severity, expected.severity);
  assert.equal(event.source, "studio-application");
  assert.equal(event.messageTemplate, `${event.event}:${event.result}`);
  assert.deepEqual(event.nodePseudonym, {
    state: "unavailable",
    reason: "keyed-session-service-unavailable",
  });
  assert.deepEqual(event.protectedDetail, {
    state: "unavailable",
    reason: "not-captured-by-diagnostic-v1",
  });
  assertRecursivelyFrozen(event);
}

void test("creates a bounded authority with exact revisioned empty state", () => {
  const selected = authority();
  assert.deepEqual(Object.keys(selected), [
    "recordRequest",
    "recordStream",
    "recordParameter",
    "recordStudioBuild",
    "snapshot",
    "previewManifest",
    "dispose",
  ]);
  assert.equal(Object.isFrozen(selected), true);
  const snapshot = selected.snapshot();
  assert.deepEqual(Object.keys(snapshot), [
    "eventSchemaRevision",
    "policyRevision",
    "disposed",
    "acceptedEventCount",
    "retainedCanonicalBytes",
    "capacityLoss",
    "terminalReserve",
    "partial",
  ]);
  assert.deepEqual(snapshot, {
    eventSchemaRevision: diagnosticEventSchemaRevision,
    policyRevision: diagnosticPolicyRevision,
    disposed: false,
    acceptedEventCount: 0,
    retainedCanonicalBytes: 0,
    capacityLoss: {
      terminalReserveProtected: { value: 0, saturated: false },
      eventCapacityExhausted: { value: 0, saturated: false },
      byteCapacityExhausted: { value: 0, saturated: false },
    },
    terminalReserve: { eventSlotsRemain: true, bytesRemain: true },
    partial: false,
  });
  assert.equal(defaultDiagnosticEventCapacity, 2_000);
  assert.equal(defaultDiagnosticRetainedByteCapacity, 2 * 1024 * 1024);
  assert.equal(maximumDiagnosticEventCapacity, 10_000);
  assert.equal(maximumDiagnosticRetainedByteCapacity, 16 * 1024 * 1024);
  assert.equal(diagnosticTerminalEventReserve, 32);
  assert.equal(diagnosticTerminalByteReserve, 128 * 1024);

  const preview = selected.previewManifest();
  assert.equal(preview.ok, true);
  assert.equal(preview.manifest.manifestRevision, diagnosticManifestRevision);
  assert.deepEqual(preview.manifest.events, []);
  assert.deepEqual(preview.manifest.summary, {
    retainedEventCount: 0,
    includedEventCount: 0,
    truncatedEventCount: 0,
    gappedEventCount: 0,
    capacityDropped: {
      terminalReserveProtected: { value: 0, saturated: false },
      eventCapacityExhausted: { value: 0, saturated: false },
      byteCapacityExhausted: { value: 0, saturated: false },
    },
    saturated: false,
    partial: false,
    gapped: false,
  });
  assertRecursivelyFrozen(preview);
});

void test("projects all four authentic source families into exact closed events", async () => {
  const selected = authority();
  const request = await requestFixture();
  const requestEvent = recordRequest(selected, request, occurrence("known"));
  assertEventBase(requestEvent, {
    event: "request-lifecycle",
    operation: "request",
    priority: "ordinary",
    result: "pending",
    severity: "information",
  });
  assert.deepEqual(requestEvent.occurrence, {
    state: "known-withheld",
    source: "supplied",
  });
  assert.equal(
    JSON.stringify(requestEvent).includes("2026-08-04T18:02:03.004Z"),
    false,
  );
  assert.equal(requestEvent.duration, "10-49-ms");
  assert.equal(requestEvent.context.state, "known");
  assert.deepEqual(requestEvent.context.actor, { kind: "identified" });
  assert.deepEqual(requestEvent.context.contracts, {
    api: { state: "known" },
    capability: { state: "known" },
  });
  assert.equal(requestEvent.context.contextEpoch.namespace, "context");
  assert.deepEqual(requestEvent.detail, {
    requestClass: "read",
    phase: "prepared",
    cancellation: "client-abort",
    ownership: { kind: "active" },
    replayPolicy: "never",
    transaction: { kind: "none", effect: "none" },
    outcome: { kind: "pending" },
  });

  const stream = await streamFixture();
  openStream(stream);
  const streamEvent = recordStream(selected, stream);
  assertEventBase(streamEvent, {
    event: "stream-lifecycle",
    operation: "stream",
    priority: "ordinary",
    result: "active",
    severity: "information",
  });
  assert.equal(streamEvent.duration, "1-4-seconds");
  assert.equal(streamEvent.detail.phase, "open");
  assert.equal(streamEvent.detail.buffer.gapped, false);
  assert.equal(streamEvent.detail.buffer.itemLimit, "1k-9k");
  assert.equal(
    streamEvent.detail.buffer.approximateByteLimit,
    "16-mib-or-more",
  );

  const selectedParameterAuthority = await parameterAuthority();
  const parameterContext = context();
  const preparation = await selectedParameterAuthority.prepare(
    parameterContext,
    { protectedDocument: "must never enter diagnostics" },
  );
  assert.equal(preparation.ok, true);
  const parameterEvent = recordParameter(
    selected,
    selectedParameterAuthority,
    preparation,
    parameterContext,
  );
  assertEventBase(parameterEvent, {
    event: "parameter-preparation",
    operation: "parameter-preparation",
    priority: "terminal",
    result: "accepted",
    severity: "information",
  });
  assert.deepEqual(parameterEvent.detail.outcome, {
    kind: "accepted",
    canonicalizationRevision: "defrastudio-json-v1",
    canonicalBytes: "under-1-kib",
    valueNodes: "2-9",
  });
  assert.equal(
    parameterEvent.detail.authority.pendingProviderWork,
    "unobserved",
  );

  const buildEvent = recordBuild(selected, await buildResolution("complete"));
  assertEventBase(buildEvent, {
    event: "studio-build-identity",
    operation: "studio-build",
    priority: "terminal",
    result: "resolved",
    severity: "information",
  });
  assert.deepEqual(buildEvent.context, {
    state: "unavailable",
    reason: "source-has-no-context",
  });
  assert.deepEqual(buildEvent.detail.outcome, {
    kind: "resolved",
    product: "defrastudio",
    productVersion: { state: "known-withheld" },
    artifact: "studio",
    channel: "release",
    contractRevision: "defrastudio-studio-build-v1",
    evidenceStrength: "self-reported-structural",
    releaseEvidenceComplete: true,
    releaseEvidenceGaps: [],
  });

  assert.equal(JSON.stringify(selected.snapshot()).includes("private"), false);
});

void test("detaches retained events and manifests from mutable observation wrappers", async () => {
  const selected = authority();
  const request = await requestFixture();
  const suppliedOccurrence = {
    instant: must(parseIsoInstant("2026-08-04T18:02:03.004Z")),
    state: "known" as const,
  };
  const suppliedDuration = { milliseconds: 9.5, state: "known" as const };
  const input = {
    context: request.context,
    coordinator: request.coordinator,
    duration: suppliedDuration,
    lease: request.admission.ownerLease,
    occurrence: suppliedOccurrence,
  };
  const event = retained(selected.recordRequest(input));
  const before = diagnosticInternalsForTests.canonicalJson(event);

  suppliedDuration.milliseconds = 30_000;
  suppliedOccurrence.instant = must(
    parseIsoInstant("2026-08-04T23:59:59.999Z"),
  );
  Object.assign(input, {
    context: context(),
    rawError: "Bearer synthetic-post-admission-secret",
  });

  assert.equal(diagnosticInternalsForTests.canonicalJson(event), before);
  assert.equal(event.duration, "1-9-ms");
  assert.deepEqual(event.occurrence, {
    state: "known-withheld",
    source: "supplied",
  });
  const preview = selected.previewManifest();
  assert.equal(preview.ok, true);
  assert.equal(
    diagnosticInternalsForTests
      .canonicalJson(preview.manifest)
      .includes("synthetic-post-admission-secret"),
    false,
  );
  assertRecursivelyFrozen(preview);
});

void test("derives every request result, priority, severity, and template from authentic lifecycle state", async () => {
  const cases: readonly Readonly<{
    readonly expected: readonly [
      DiagnosticEventV1["result"],
      DiagnosticEventV1["priority"],
      DiagnosticEventV1["severity"],
    ];
    readonly prepare: (fixture: RequestFixture) => void;
  }>[] = [
    {
      expected: ["pending", "ordinary", "information"],
      prepare: () => undefined,
    },
    {
      expected: ["completed", "terminal", "information"],
      prepare(fixture) {
        assert.equal(
          fixture.coordinator.dispatch(
            fixture.admission.ingressLease,
            fixture.context,
          ).status,
          "accepted",
        );
        assert.equal(
          fixture.coordinator.settle(
            fixture.admission.ingressLease,
            fixture.context,
            { kind: "completed" },
          ).status,
          "accepted",
        );
      },
    },
    {
      expected: ["partial", "terminal", "warning"],
      prepare(fixture) {
        fixture.coordinator.dispatch(
          fixture.admission.ingressLease,
          fixture.context,
        );
        fixture.coordinator.settle(
          fixture.admission.ingressLease,
          fixture.context,
          { kind: "partial" },
        );
      },
    },
    {
      expected: ["failed", "terminal", "error"],
      prepare(fixture) {
        fixture.coordinator.dispatch(
          fixture.admission.ingressLease,
          fixture.context,
        );
        fixture.coordinator.settle(
          fixture.admission.ingressLease,
          fixture.context,
          {
            errorCode: must(parseErrorCode("safe_failure")),
            kind: "server-failure",
          },
        );
      },
    },
    {
      expected: ["cancelled", "terminal", "warning"],
      prepare(fixture) {
        fixture.coordinator.stop(fixture.admission.ownerLease);
      },
    },
    {
      expected: ["outcome-unverified", "ordinary", "warning"],
      prepare(fixture) {
        fixture.coordinator.dispatch(
          fixture.admission.ingressLease,
          fixture.context,
        );
        fixture.coordinator.stop(fixture.admission.ownerLease);
      },
    },
    {
      expected: ["outcome-unknown", "ordinary", "error"],
      prepare(fixture) {
        fixture.coordinator.dispatch(
          fixture.admission.ingressLease,
          fixture.context,
        );
        fixture.coordinator.stop(fixture.admission.ownerLease);
      },
    },
    {
      expected: ["cancelled-proven", "terminal", "information"],
      prepare(fixture) {
        fixture.coordinator.dispatch(
          fixture.admission.ingressLease,
          fixture.context,
        );
        fixture.coordinator.stop(fixture.admission.ownerLease);
        const receipt = {
          attemptId: fixture.admission.snapshot.attemptId,
          evidence: must(parseEvidenceReference(digest("8"))),
          kind: "server-cancellation" as const,
          requestId: fixture.admission.snapshot.requestId,
        };
        fixture.coordinator.settle(
          fixture.admission.ingressLease,
          fixture.context,
          { kind: "server-cancelled", receipt },
        );
      },
    },
  ];

  for (const [index, selectedCase] of cases.entries()) {
    const selected = authority();
    const fixture = await requestFixture({
      cancellation: index === 7 ? "server-cancel" : "client-abort",
      ...(index === 6
        ? {
            context: context({
              transaction: {
                fingerprint: must(parseTransactionFingerprint(digest("7"))),
                id: must(parseTransactionId("diagnostic-transaction")),
                kind: "bound",
                mode: "read-write",
                serverBinding: "proved",
              },
            }),
          }
        : {}),
    });
    selectedCase.prepare(fixture);
    const event = recordRequest(selected, fixture);
    assert.deepEqual(
      [event.result, event.priority, event.severity],
      selectedCase.expected,
    );
    assert.equal(event.messageTemplate, `request-lifecycle:${event.result}`);
  }
});

void test("derives every stream result, priority, severity, and gap posture from authentic lifecycle state", async () => {
  const cases: readonly Readonly<{
    readonly expected: readonly [
      DiagnosticEventV1["result"],
      DiagnosticEventV1["priority"],
      DiagnosticEventV1["severity"],
    ];
    readonly options?: Readonly<{
      readonly closeContract?: StreamCloseContract;
      readonly retry?: "bounded-manual" | "never";
    }>;
    readonly prepare: (fixture: StreamFixture) => void;
  }>[] = [
    {
      expected: ["pending", "ordinary", "information"],
      prepare: () => undefined,
    },
    {
      expected: ["active", "ordinary", "information"],
      prepare: (fixture) => void openStream(fixture),
    },
    {
      expected: ["retrying-with-gap", "ordinary", "warning"],
      options: { retry: "bounded-manual" },
      prepare(fixture) {
        const ingress = openStream(fixture);
        const result = fixture.coordinator.markRetryWaiting(
          ingress,
          fixture.context,
          must(parseErrorCode("transport_lost")),
          cleanupReceipt(fixture.lease),
        );
        assert.equal(result.kind, "waiting");
      },
    },
    {
      expected: ["paused-local", "ordinary", "warning"],
      prepare(fixture) {
        openStream(fixture);
        assert.equal(
          fixture.coordinator.pauseLocal(fixture.lease, fixture.context).kind,
          "transitioned",
        );
      },
    },
    {
      expected: ["closing", "ordinary", "information"],
      prepare(fixture) {
        openStream(fixture);
        assert.equal(fixture.coordinator.stop(fixture.lease).kind, "stopping");
      },
    },
    {
      expected: ["cleanup-unconfirmed", "terminal", "warning"],
      options: { closeContract: "detach-only" },
      prepare(fixture) {
        openStream(fixture);
        assert.equal(fixture.coordinator.stop(fixture.lease).kind, "stopping");
      },
    },
    {
      expected: ["closed", "terminal", "information"],
      prepare(fixture) {
        openStream(fixture);
        fixture.coordinator.stop(fixture.lease);
        assert.equal(
          fixture.coordinator.confirmCleanup(
            fixture.lease,
            cleanupReceipt(fixture.lease),
          ).kind,
          "confirmed",
        );
      },
    },
    {
      expected: ["closed-with-gap", "terminal", "warning"],
      prepare(fixture) {
        const ingress = openStream(fixture);
        assert.equal(
          fixture.coordinator.admitEvent(
            ingress,
            fixture.context,
            fixture.lease.bufferPolicy.eventApproximateByteLimit + 1,
          ).kind,
          "dropped",
        );
        fixture.coordinator.stop(fixture.lease);
        fixture.coordinator.confirmCleanup(
          fixture.lease,
          cleanupReceipt(fixture.lease),
        );
      },
    },
    {
      expected: ["failed", "terminal", "error"],
      prepare(fixture) {
        const ingress = openStream(fixture);
        const terminal = fixture.coordinator.observeClosed(ingress, {
          code: must(parseErrorCode("adapter_failed")),
          kind: "adapter-failed",
        });
        assert.equal(terminal.kind, "terminal");
      },
    },
  ];

  for (const selectedCase of cases) {
    const selected = authority();
    const fixture = await streamFixture(selectedCase.options);
    selectedCase.prepare(fixture);
    const event = recordStream(selected, fixture);
    assert.deepEqual(
      [event.result, event.priority, event.severity],
      selectedCase.expected,
    );
    assert.equal(event.messageTemplate, `stream-lifecycle:${event.result}`);
    assert.equal(
      event.detail.buffer.gapped,
      event.result === "retrying-with-gap" ||
        event.result === "closed-with-gap" ||
        event.result === "failed",
    );
  }
});

void test("preserves parameter context provenance and build evidence strength without raw values", async () => {
  const selected = authority();
  const selectedParameterAuthority = await parameterAuthority();
  const selectedContext = context();
  const accepted = await selectedParameterAuthority.prepare(selectedContext, {
    token: "Bearer synthetic-hostile-candidate",
  });
  assert.equal(accepted.ok, true);
  const acceptedEvent = recordParameter(
    selected,
    selectedParameterAuthority,
    accepted,
    selectedContext,
    occurrence("known"),
  );
  assert.equal(acceptedEvent.result, "accepted");
  assert.equal(acceptedEvent.severity, "information");
  assert.equal(acceptedEvent.context.state, "known");

  const invalidContext = Object.freeze({}) as ContextSnapshot;
  const rejected = await selectedParameterAuthority.prepare(
    invalidContext,
    null,
  );
  assert.deepEqual(rejected, { ok: false, reason: "invalid-context" });
  const rejectedEvent = recordParameter(
    selected,
    selectedParameterAuthority,
    rejected,
    null,
  );
  assert.equal(rejectedEvent.result, "rejected");
  assert.equal(rejectedEvent.severity, "warning");
  assert.deepEqual(rejectedEvent.context, {
    state: "unavailable",
    reason: "invalid-source-context",
  });

  const disposedAuthority = await parameterAuthority();
  disposedAuthority.dispose();
  const disposedResult = await disposedAuthority.prepare(context(), null);
  assert.deepEqual(disposedResult, {
    ok: false,
    reason: "authority-disposed",
  });
  const disposedEvent = recordParameter(
    selected,
    disposedAuthority,
    disposedResult,
    null,
  );
  assert.deepEqual(disposedEvent.context, {
    state: "unavailable",
    reason: "source-context-not-captured",
  });
  assert.equal(disposedEvent.detail.authority.state, "disposed");

  const complete = recordBuild(selected, await buildResolution("complete"));
  const incomplete = recordBuild(selected, await buildResolution("incomplete"));
  const unavailable = recordBuild(
    selected,
    await buildResolution("unavailable"),
  );
  const invalid = recordBuild(selected, await buildResolution("invalid"));
  assert.deepEqual(
    [
      complete.severity,
      incomplete.severity,
      unavailable.severity,
      invalid.severity,
    ],
    ["information", "warning", "warning", "error"],
  );
  assert.deepEqual(
    [complete.result, incomplete.result, unavailable.result, invalid.result],
    ["resolved", "resolved", "unavailable", "invalid"],
  );
  const serialized = JSON.stringify([
    acceptedEvent,
    rejectedEvent,
    disposedEvent,
    complete,
    incomplete,
    unavailable,
    invalid,
  ]);
  for (const omitted of [
    "synthetic-hostile-candidate",
    "0.0.0",
    digest("1"),
    digest("2"),
    digest("3"),
    "4".repeat(40),
    "24.13.1",
    "11.17.0",
    "6.0.3",
    "8.0.16",
  ]) {
    assert.equal(serialized.includes(omitted), false);
  }
});

void test("reuses aliases only for exact objects and rotates every successful manifest scope", async () => {
  const selected = authority();
  const sharedContext = context();
  const firstRequest = await requestFixture({ context: sharedContext });
  const secondRequest = await requestFixture({ context: sharedContext });
  const equalButDistinctContext = context({
    instanceId: sharedContext.instanceId,
    profile: sharedContext.profile,
  });
  const thirdRequest = await requestFixture({
    context: equalButDistinctContext,
  });

  const first = recordRequest(selected, firstRequest);
  const repeated = recordRequest(selected, firstRequest);
  const second = recordRequest(selected, secondRequest);
  const third = recordRequest(selected, thirdRequest);
  assert.deepEqual(first.correlation, repeated.correlation);
  assert.notDeepEqual(first.correlation, second.correlation);
  assert.equal(first.context.state, "known");
  assert.equal(repeated.context.state, "known");
  assert.equal(second.context.state, "known");
  assert.equal(third.context.state, "known");
  assert.deepEqual(first.context.contextEpoch, repeated.context.contextEpoch);
  assert.deepEqual(first.context.contextEpoch, second.context.contextEpoch);
  assert.notDeepEqual(first.context.contextEpoch, third.context.contextEpoch);

  const firstPreview = selected.previewManifest();
  const secondPreview = selected.previewManifest();
  assert.equal(firstPreview.ok, true);
  assert.equal(secondPreview.ok, true);
  assert.equal(firstPreview.manifest.scope.ordinal, 1);
  assert.equal(secondPreview.manifest.scope.ordinal, 2);
  assert.notDeepEqual(
    firstPreview.manifest.events[0]?.correlation,
    secondPreview.manifest.events[0]?.correlation,
  );
  assert.deepEqual(
    firstPreview.manifest.events.map(({ sequence }) => sequence),
    [1, 2, 3, 4],
  );

  const other = authority();
  recordRequest(other, firstRequest);
  const otherPreview = other.previewManifest();
  assert.equal(otherPreview.ok, true);
  assert.equal(otherPreview.manifest.scope.ordinal, 1);
  assert.deepEqual(
    firstPreview.manifest.events[0]?.correlation,
    otherPreview.manifest.events[0]?.correlation,
  );
});

void test("enforces reserve, event, and byte capacity with exact precedence and accounting", async () => {
  const resolved = await buildResolution("complete");

  const reserveAuthority = authority({
    eventCapacity: diagnosticTerminalEventReserve + 1,
    retainedByteCapacity: maximumDiagnosticRetainedByteCapacity,
  });
  recordBuild(reserveAuthority, resolved);
  const ordinary = await requestFixture();
  const reserveDrop = reserveAuthority.recordRequest({
    context: ordinary.context,
    coordinator: ordinary.coordinator,
    duration: unavailableDuration,
    lease: ordinary.admission.ownerLease,
    occurrence: occurrence(),
  });
  assert.deepEqual(reserveDrop, {
    disposition: "dropped",
    ok: false,
    reason: "terminal-reserve-protected",
  });
  assert.equal(
    reserveAuthority.snapshot().capacityLoss.terminalReserveProtected.value,
    1,
  );

  const eventAuthority = authority({
    eventCapacity: diagnosticTerminalEventReserve,
    retainedByteCapacity: maximumDiagnosticRetainedByteCapacity,
  });
  for (let index = 0; index < diagnosticTerminalEventReserve; index += 1) {
    recordBuild(eventAuthority, resolved);
  }
  const eventDrop = eventAuthority.recordStudioBuild({
    duration: unavailableDuration,
    occurrence: occurrence(),
    resolution: resolved,
  });
  assert.deepEqual(eventDrop, {
    disposition: "dropped",
    ok: false,
    reason: "event-capacity-exhausted",
  });
  const eventSnapshot = eventAuthority.snapshot();
  assert.equal(
    eventSnapshot.acceptedEventCount,
    diagnosticTerminalEventReserve,
  );
  assert.deepEqual(eventSnapshot.capacityLoss, {
    terminalReserveProtected: { value: 0, saturated: false },
    eventCapacityExhausted: { value: 1, saturated: false },
    byteCapacityExhausted: { value: 0, saturated: false },
  });

  const simultaneousOrdinary = await requestFixture();
  const precedence = eventAuthority.recordRequest({
    context: simultaneousOrdinary.context,
    coordinator: simultaneousOrdinary.coordinator,
    duration: unavailableDuration,
    lease: simultaneousOrdinary.admission.ownerLease,
    occurrence: occurrence(),
  });
  assert.deepEqual(precedence, {
    disposition: "dropped",
    ok: false,
    reason: "terminal-reserve-protected",
  });
  assert.equal(
    eventAuthority.snapshot().capacityLoss.terminalReserveProtected.value,
    1,
  );
  assert.equal(
    eventAuthority.snapshot().capacityLoss.eventCapacityExhausted.value,
    1,
  );
  const capacityPreview = eventAuthority.previewManifest();
  assert.equal(capacityPreview.ok, true);
  assert.equal(
    capacityPreview.manifest.summary.retainedEventCount,
    diagnosticTerminalEventReserve,
  );
  assert.equal(
    capacityPreview.manifest.summary.includedEventCount +
      capacityPreview.manifest.summary.truncatedEventCount,
    capacityPreview.manifest.summary.retainedEventCount,
  );
  assert.deepEqual(capacityPreview.manifest.summary.capacityDropped, {
    terminalReserveProtected: { value: 1, saturated: false },
    eventCapacityExhausted: { value: 1, saturated: false },
    byteCapacityExhausted: { value: 0, saturated: false },
  });
  assert.equal(capacityPreview.manifest.summary.partial, true);
  assert.equal(capacityPreview.manifest.summary.gapped, true);

  const byteAuthority = authority({
    eventCapacity: maximumDiagnosticEventCapacity,
    retainedByteCapacity: diagnosticTerminalByteReserve,
  });
  let byteDrop: DiagnosticRecordResult | undefined;
  for (let index = 0; index < 1_000; index += 1) {
    const candidate = byteAuthority.recordStudioBuild({
      duration: unavailableDuration,
      occurrence: occurrence(),
      resolution: resolved,
    });
    if (!candidate.ok) {
      byteDrop = candidate;
      break;
    }
  }
  assert.deepEqual(byteDrop, {
    disposition: "dropped",
    ok: false,
    reason: "byte-capacity-exhausted",
  });
  assert.equal(
    byteAuthority.snapshot().capacityLoss.byteCapacityExhausted.value,
    1,
  );
  assert.equal(byteAuthority.snapshot().partial, true);
});

void test("does not consume sequence or aliases for a capacity drop", async () => {
  const selected = authority({
    eventCapacity: diagnosticTerminalEventReserve + 2,
    retainedByteCapacity: maximumDiagnosticRetainedByteCapacity,
  });
  const firstRequest = await requestFixture();
  const droppedRequest = await requestFixture();
  const terminalRequest = await requestFixture();
  recordBuild(selected, await buildResolution("complete"));
  const first = recordRequest(selected, firstRequest);
  const dropped = selected.recordRequest({
    context: droppedRequest.context,
    coordinator: droppedRequest.coordinator,
    duration: unavailableDuration,
    lease: droppedRequest.admission.ownerLease,
    occurrence: occurrence(),
  });
  assert.deepEqual(dropped, {
    disposition: "dropped",
    ok: false,
    reason: "terminal-reserve-protected",
  });
  terminalRequest.coordinator.stop(terminalRequest.admission.ownerLease);
  const terminal = recordRequest(selected, terminalRequest);
  assert.equal(first.sequence, 2);
  assert.equal(terminal.sequence, 3);
  assert.deepEqual(first.correlation, { namespace: "request", ordinal: 1 });
  assert.deepEqual(terminal.correlation, { namespace: "request", ordinal: 2 });
});

void test("reports exact snapshot equations and idempotently destroys retained diagnostic state", async () => {
  const selected = authority();
  const request = await requestFixture();
  const first = recordRequest(selected, request);
  const second = recordBuild(selected, await buildResolution("complete"));
  const snapshot = selected.snapshot();
  assert.equal(snapshot.acceptedEventCount, 2);
  assert.equal(
    snapshot.retainedCanonicalBytes,
    diagnosticInternalsForTests.canonicalByteLength(first) +
      diagnosticInternalsForTests.canonicalByteLength(second),
  );
  assert.equal(
    snapshot.terminalReserve.eventSlotsRemain,
    defaultDiagnosticEventCapacity - snapshot.acceptedEventCount >=
      diagnosticTerminalEventReserve,
  );
  assert.equal(
    snapshot.terminalReserve.bytesRemain,
    defaultDiagnosticRetainedByteCapacity - snapshot.retainedCanonicalBytes >=
      diagnosticTerminalByteReserve,
  );

  const disposed = selected.dispose();
  const releasedByteBucket = bucketDiagnosticApproximateBytes(
    snapshot.retainedCanonicalBytes,
  );
  assert.equal(releasedByteBucket.ok, true);
  assert.deepEqual(disposed, {
    alreadyDisposed: false,
    releasedEvents: "2-9",
    releasedCanonicalBytes: releasedByteBucket.value,
  });
  assert.deepEqual(selected.snapshot(), {
    eventSchemaRevision: diagnosticEventSchemaRevision,
    policyRevision: diagnosticPolicyRevision,
    disposed: true,
    acceptedEventCount: 0,
    retainedCanonicalBytes: 0,
    capacityLoss: {
      terminalReserveProtected: { value: 0, saturated: false },
      eventCapacityExhausted: { value: 0, saturated: false },
      byteCapacityExhausted: { value: 0, saturated: false },
    },
    terminalReserve: { eventSlotsRemain: false, bytesRemain: false },
    partial: false,
  });
  assert.deepEqual(selected.dispose(), {
    alreadyDisposed: true,
    releasedEvents: "zero",
    releasedCanonicalBytes: "zero",
  });
  assert.deepEqual(selected.previewManifest(), {
    ok: false,
    reason: "authority-disposed",
  });
  assert.deepEqual(
    selected.recordRequest({
      context: request.context,
      coordinator: request.coordinator,
      duration: unavailableDuration,
      lease: request.admission.ownerLease,
      occurrence: occurrence(),
    }),
    {
      disposition: "rejected",
      ok: false,
      reason: "authority-disposed",
    },
  );
});

void test("builds a fresh immutable manifest with exact arithmetic, gap, privacy, and transform truth", async () => {
  const selected = authority();
  const stream = await streamFixture();
  const ingress = openStream(stream);
  assert.equal(
    stream.coordinator.admitEvent(
      ingress,
      stream.context,
      stream.lease.bufferPolicy.eventApproximateByteLimit + 1,
    ).kind,
    "dropped",
  );
  stream.coordinator.stop(stream.lease);
  stream.coordinator.confirmCleanup(stream.lease, cleanupReceipt(stream.lease));
  recordStream(selected, stream, occurrence("known"));
  recordBuild(selected, await buildResolution("complete"));

  const preview = selected.previewManifest();
  assert.equal(preview.ok, true);
  const { manifest } = preview;
  assert.deepEqual(Object.keys(manifest), [
    "manifestRevision",
    "eventSchemaRevision",
    "policyRevision",
    "messageCatalogRevision",
    "source",
    "scope",
    "occurrence",
    "summary",
    "privacy",
    "transforms",
    "events",
  ]);
  assert.equal(manifest.manifestRevision, diagnosticManifestRevision);
  assert.equal(manifest.eventSchemaRevision, diagnosticEventSchemaRevision);
  assert.equal(manifest.policyRevision, diagnosticPolicyRevision);
  assert.equal(
    manifest.messageCatalogRevision,
    diagnosticMessageCatalogRevision,
  );
  assert.deepEqual(manifest.summary, {
    retainedEventCount: 2,
    includedEventCount: 2,
    truncatedEventCount: 0,
    gappedEventCount: 1,
    capacityDropped: {
      terminalReserveProtected: { value: 0, saturated: false },
      eventCapacityExhausted: { value: 0, saturated: false },
      byteCapacityExhausted: { value: 0, saturated: false },
    },
    saturated: false,
    partial: true,
    gapped: true,
  });
  assert.deepEqual(manifest.privacy, {
    posture: "safe-default-only",
    absoluteSecretsIncluded: false,
    protectedContentIncluded: false,
    rawDetailIncluded: false,
    plainDigestsIncluded: false,
    stableIdentifiersIncluded: false,
    exactOccurrencesIncluded: false,
  });
  assert.deepEqual(manifest.transforms, [
    "schema-projection",
    "numeric-bucketing",
    "catalog-message-id",
    "correlation-realias",
    "exact-occurrence-omission",
    "protected-content-omission",
  ]);
  assert.equal(
    manifest.summary.includedEventCount + manifest.summary.truncatedEventCount,
    manifest.summary.retainedEventCount,
  );
  assert.equal(
    preview.canonicalByteLength,
    Buffer.byteLength(diagnosticInternalsForTests.canonicalJson(manifest)),
  );
  for (const event of manifest.events) {
    assert.deepEqual(Object.keys(event), eventKeys);
    assert.equal(event.correlation.scope, manifest.scope.ordinal);
    if (event.context.state === "known") {
      assert.equal(event.context.contextEpoch.scope, manifest.scope.ordinal);
    }
  }
  assertRecursivelyFrozen(preview);
});

void test("covers oversize rejection, manifest truncation, saturated loss, and export-scope exhaustion through root-hidden controls", async () => {
  const resolved = await buildResolution("complete");
  const emptyCreation = diagnosticInternalsForTests.createAuthorityForTests();
  assert.equal(emptyCreation.ok, true);
  const emptyPreview = emptyCreation.authority.previewManifest();
  assert.equal(emptyPreview.ok, true);

  const manifestCanonicalByteLimit = emptyPreview.canonicalByteLength + 1_500;
  const truncatedCreation = diagnosticInternalsForTests.createAuthorityForTests(
    {
      manifestCanonicalByteLimit,
    },
  );
  assert.equal(truncatedCreation.ok, true);
  for (let index = 0; index < 8; index += 1) {
    recordBuild(truncatedCreation.authority, resolved);
  }
  const beforePreview = truncatedCreation.authority.snapshot();
  const truncatedPreview = truncatedCreation.authority.previewManifest();
  assert.equal(truncatedPreview.ok, true);
  assert.ok(truncatedPreview.canonicalByteLength <= manifestCanonicalByteLimit);
  assert.ok(truncatedPreview.manifest.summary.includedEventCount > 0);
  assert.ok(truncatedPreview.manifest.summary.truncatedEventCount > 0);
  assert.equal(
    truncatedPreview.manifest.summary.includedEventCount +
      truncatedPreview.manifest.summary.truncatedEventCount,
    truncatedPreview.manifest.summary.retainedEventCount,
  );
  assert.equal(truncatedPreview.manifest.summary.partial, true);
  assert.equal(truncatedPreview.manifest.summary.gapped, true);
  assert.deepEqual(truncatedCreation.authority.snapshot(), beforePreview);
  const secondTruncatedPreview = truncatedCreation.authority.previewManifest();
  assert.equal(secondTruncatedPreview.ok, true);
  assert.equal(
    secondTruncatedPreview.manifest.scope.ordinal,
    truncatedPreview.manifest.scope.ordinal + 1,
  );
  assert.deepEqual(
    secondTruncatedPreview.manifest.summary,
    truncatedPreview.manifest.summary,
  );

  const oversizeCreation = diagnosticInternalsForTests.createAuthorityForTests({
    eventCanonicalByteLimit: 1,
  });
  assert.equal(oversizeCreation.ok, true);
  assert.deepEqual(
    oversizeCreation.authority.recordStudioBuild({
      duration: unavailableDuration,
      occurrence: occurrence(),
      resolution: resolved,
    }),
    {
      disposition: "rejected",
      ok: false,
      reason: "event-too-large",
    },
  );
  assert.equal(oversizeCreation.authority.snapshot().acceptedEventCount, 0);
  assert.equal(oversizeCreation.authority.snapshot().partial, false);

  const saturatedCreation = diagnosticInternalsForTests.createAuthorityForTests(
    {
      initialCapacityLoss: {
        terminalReserveProtected: {
          value: Number.MAX_SAFE_INTEGER,
          saturated: false,
        },
        eventCapacityExhausted: { value: 0, saturated: false },
        byteCapacityExhausted: { value: 0, saturated: false },
      },
      limits: {
        eventCapacity: diagnosticTerminalEventReserve,
        retainedByteCapacity: maximumDiagnosticRetainedByteCapacity,
      },
    },
  );
  assert.equal(saturatedCreation.ok, true);
  const ordinary = await requestFixture();
  assert.deepEqual(
    saturatedCreation.authority.recordRequest({
      context: ordinary.context,
      coordinator: ordinary.coordinator,
      duration: unavailableDuration,
      lease: ordinary.admission.ownerLease,
      occurrence: occurrence(),
    }),
    {
      disposition: "dropped",
      ok: false,
      reason: "terminal-reserve-protected",
    },
  );
  assert.deepEqual(
    saturatedCreation.authority.snapshot().capacityLoss
      .terminalReserveProtected,
    { value: Number.MAX_SAFE_INTEGER, saturated: true },
  );
  const saturatedPreview = saturatedCreation.authority.previewManifest();
  assert.equal(saturatedPreview.ok, true);
  assert.equal(saturatedPreview.manifest.summary.saturated, true);
  assert.equal(saturatedPreview.manifest.summary.partial, true);
  assert.equal(saturatedPreview.manifest.summary.gapped, true);

  const exhaustedCreation = diagnosticInternalsForTests.createAuthorityForTests(
    {
      initialExportScope: Number.MAX_SAFE_INTEGER,
    },
  );
  assert.equal(exhaustedCreation.ok, true);
  const exhaustedBefore = exhaustedCreation.authority.snapshot();
  assert.deepEqual(exhaustedCreation.authority.previewManifest(), {
    ok: false,
    reason: "export-scope-exhausted",
  });
  assert.deepEqual(exhaustedCreation.authority.snapshot(), exhaustedBefore);
});

void test("matches the exact compact canonical manifest golden", async () => {
  const selected = authority();
  const sharedContext = context({
    instanceId: must(parseContextInstanceId("golden-context")),
    profile: {
      environment: "testing",
      key: must(parseNodeProfileKey("golden-node")),
      label: must(parseProfileLabel("Golden node")),
    },
    runtime: "local-companion",
  });
  const request = await requestFixture({ context: sharedContext });
  recordRequest(selected, request, occurrence("known"), 0.5);

  const stream = await streamFixture({ context: sharedContext });
  openStream(stream);
  recordStream(selected, stream, occurrence(), 5_000);

  const selectedParameterAuthority = await parameterAuthority();
  const parameterContext = context({
    actor: { kind: "anonymous" },
    instanceId: must(parseContextInstanceId("golden-parameter-context")),
  });
  const prepared = await selectedParameterAuthority.prepare(parameterContext, {
    limit: 1,
  });
  assert.equal(prepared.ok, true);
  recordParameter(
    selected,
    selectedParameterAuthority,
    prepared,
    parameterContext,
  );
  recordBuild(selected, await buildResolution("complete"), occurrence("known"));

  const preview = selected.previewManifest();
  assert.equal(preview.ok, true);
  const golden = JSON.parse(
    readFileSync(
      new URL(
        "../../../fixtures/golden/r03-diagnostic-manifest-v1.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ) as DiagnosticManifestGolden;
  const canonical = diagnosticInternalsForTests.canonicalJson(preview.manifest);
  assert.deepEqual(preview.manifest, golden.manifest);
  assert.equal(canonical, JSON.stringify(golden.manifest));
  assert.equal(preview.canonicalByteLength, golden.canonicalByteLength);
  assert.equal(Buffer.byteLength(canonical), golden.canonicalByteLength);
});

void test("keeps diagnostic implementation-only seams and generic logging surfaces out of the package root", () => {
  assert.equal(
    Object.hasOwn(applicationPackage, "createDiagnosticAuthority"),
    true,
  );
  for (const forbidden of [
    "diagnosticInternalsForTests",
    "canonicalJson",
    "redact",
    "redactor",
    "serializeDiagnostic",
    "recordDiagnostic",
    "log",
    "logger",
    "inspectRequestLifecycleForDiagnostics",
    "inspectStreamLifecycleForDiagnostics",
    "inspectParameterPreparationForDiagnostics",
    "inspectStudioBuildResolutionForDiagnostics",
  ]) {
    assert.equal(Object.hasOwn(applicationPackage, forbidden), false);
  }
});
