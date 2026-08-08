import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import {
  commandCapabilitySnapshotRevision,
  createContextSnapshot,
  evidence,
  parseActorFingerprint,
  parseApiContractRevision,
  parseAttemptId,
  parseCapabilityContractRevision,
  parseCapabilityProfileFingerprint,
  parseCollectionVersionFingerprint,
  parseCollectionVersionId,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseGlobalSchemaFingerprint,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeOverlayFingerprint,
  parseNodeProfileKey,
  parseProfileLabel,
  parseRequestId,
  parseRequestOwnerId,
  parseTransactionFingerprint,
  parseTransactionId,
  type CommandIntentReview,
  type CommandCapabilityDecisionState,
  type CommandKey,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type ParseResult,
} from "@defrastudio/domain";

import * as applicationPackage from "./index.ts";
import {
  createCommandCapabilityAuthority,
  createCurrentContextAuthority,
  createDeploymentPolicyAuthority,
  type CommandCapabilityAuthority,
  type CurrentContextAuthority,
  type CurrentContextPublication,
  type DeploymentPolicyAuthority,
} from "./command-authorities.ts";
import { commandCatalog } from "./command-catalog.ts";
import {
  commandRequestGrantIssuerCanRevoke,
  createCommandGateway,
  inspectAdapterPreparationForTesting,
  inspectTerminalPreparationRecordForTesting,
  isActiveCommandRequestGrantIssuer,
  isReservingCommandRequestGrantIssuer,
  type CommandAcknowledgementFailureReason,
  type CommandCeremonyInput,
  type CommandGateway,
  type CommandGatewayCreation,
  type CommandGatewayLimits,
  type CommandSealFailureReason,
  type CommandStageFailureReason,
  type CommandStageResult,
  type CurrentCommandParameterBinding,
} from "./command-gateway.ts";
import {
  releasePreparedParameterAuthorityGatewayReservation,
  reservePreparedParameterAuthorityForCommandGateway,
} from "./parameter-command-lifecycle.ts";
import {
  createPreparedParameterAuthority,
  initializeSha256Service,
  type ParameterAuthorityLimits,
  type PreparedParameterAuthority,
  type Sha256Port,
  type Sha256Service,
} from "./parameter-identity.ts";
import {
  commitCommandRequestClassificationGrantActivation,
  prepareCommandRequestClassificationGrantActivation,
  prepareRequestCoordinatorGatewayBinding,
  revokeCommandRequestClassificationGrant,
  stageCommandRequestClassificationGrant,
  RequestSettlementCoordinator,
} from "./request-settlement.ts";

type Equal<Left, Right> = [Left] extends [Right]
  ? [Right] extends [Left]
    ? true
    : false
  : false;

type FailureReason<Result> =
  Result extends Readonly<{
    readonly ok: false;
    readonly reason: infer Reason;
  }>
    ? Reason
    : never;

function must<Value>(result: ParseResult<Value>): Value {
  if (!result.ok) assert.fail("expected a valid branded test value");
  return result.value;
}

function mustAt<Value>(values: readonly Value[], index: number): Value {
  const value = values[index];
  if (value === undefined) throw new RangeError("missing test fixture");
  return value;
}

function expectOk<Result extends Readonly<{ readonly ok: boolean }>>(
  result: Result,
): Extract<Result, Readonly<{ readonly ok: true }>> {
  if (!result.ok) {
    assert.fail(
      `expected success, received ${String(
        (result as Readonly<{ readonly reason?: unknown }>).reason,
      )}`,
    );
  }
  return result as Extract<Result, Readonly<{ readonly ok: true }>>;
}

function digest(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const observedAt = must(parseIsoInstant("2026-08-04T12:34:56.789Z"));
const source: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt,
  provenance: "reported",
});
const collectionVersionId = must(parseCollectionVersionId("books-v1"));
const transactionId = must(parseTransactionId("tx-a"));

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  const base: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(digest("a"))),
      kind: "identified",
    },
    apiContract: evidence.known(
      must(parseApiContractRevision("api-v1")),
      source,
    ),
    capabilityContract: evidence.known(
      must(parseCapabilityContractRevision("cap-v1")),
      source,
    ),
    capabilityProfile: evidence.known(
      must(parseCapabilityProfileFingerprint(digest("b"))),
      source,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(digest("c"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(digest("d"))),
      },
      source,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("e"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("context-command-gateway")),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(digest("f"))),
        status: "enabled",
      },
      source,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("1"))),
      source,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Synthetic local node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("2")),
      ),
      collectionVersionId,
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("3"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("4"))),
        source,
      ),
    },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
  };
  return createContextSnapshot({ ...base, ...overrides });
}

const nodeSha256Port: Sha256Port = Object.freeze({
  digest(input: Uint8Array): Promise<Uint8Array> {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});

const sha256Initialization = await initializeSha256Service(nodeSha256Port);
if (!sha256Initialization.ok) {
  throw new TypeError("test SHA-256 service failed conformance initialization");
}
const sha256Service = sha256Initialization.service;

function parameterAuthority(
  service: Sha256Service = sha256Service,
  limits: ParameterAuthorityLimits = {},
): PreparedParameterAuthority {
  const created = createPreparedParameterAuthority(service, limits);
  if (!created.ok) assert.fail("expected a prepared-parameter authority");
  return created.authority;
}

interface GatewayParts {
  readonly capability: CommandCapabilityAuthority;
  readonly context: ContextSnapshot;
  readonly current: CurrentContextAuthority;
  readonly deployment: DeploymentPolicyAuthority;
  readonly parameterAuthority: PreparedParameterAuthority;
  readonly publication: CurrentContextPublication;
  readonly requestCoordinator: RequestSettlementCoordinator;
}

interface GatewayFixture extends GatewayParts {
  readonly gateway: CommandGateway;
}

function publishSupportedCapabilities(
  capability: CommandCapabilityAuthority,
  publication: CurrentContextPublication,
): void {
  const published = capability.controller.publishCapabilitySnapshot({
    contextPublication: publication,
    decisions: commandCatalog.map((definition) => ({
      capabilityId: definition.capabilityId,
      commandKey: definition.commandKey,
      state: "supported" as const,
    })),
    revision: commandCapabilitySnapshotRevision,
  });
  assert.equal(published.ok, true);
}

function gatewayParts(
  selectedContext: ContextSnapshot = context(),
  selectedParameterAuthority: PreparedParameterAuthority = parameterAuthority(),
): GatewayParts {
  const current = createCurrentContextAuthority();
  const published = current.controller.publish(selectedContext);
  if (!published.ok) assert.fail("expected a current-context publication");
  const deployment = createDeploymentPolicyAuthority();
  assert.equal(deployment.controller.publish("unlocked").ok, true);
  const capability = createCommandCapabilityAuthority();
  publishSupportedCapabilities(capability, published.publication);
  return Object.freeze({
    capability,
    context: selectedContext,
    current,
    deployment,
    parameterAuthority: selectedParameterAuthority,
    publication: published.publication,
    requestCoordinator: new RequestSettlementCoordinator({
      parameterAuthority: selectedParameterAuthority,
    }),
  });
}

function gatewayOptions(
  parts: GatewayParts,
  limits?: CommandGatewayLimits,
): Parameters<typeof createCommandGateway>[0] {
  return limits === undefined
    ? {
        capabilityVerifier: parts.capability.verifier,
        currentContext: parts.current.reader,
        deploymentPolicy: parts.deployment.reader,
        parameterAuthority: parts.parameterAuthority,
        requestCoordinator: parts.requestCoordinator,
      }
    : {
        capabilityVerifier: parts.capability.verifier,
        currentContext: parts.current.reader,
        deploymentPolicy: parts.deployment.reader,
        limits,
        parameterAuthority: parts.parameterAuthority,
        requestCoordinator: parts.requestCoordinator,
      };
}

function expectGateway(created: CommandGatewayCreation): CommandGateway {
  if (!created.ok) assert.fail(`gateway creation failed: ${created.reason}`);
  return created.gateway;
}

function fixture(
  selectedContext: ContextSnapshot = context(),
  limits?: CommandGatewayLimits,
  selectedParameterAuthority: PreparedParameterAuthority = parameterAuthority(),
): GatewayFixture {
  const parts = gatewayParts(selectedContext, selectedParameterAuthority);
  const gateway = expectGateway(
    createCommandGateway(gatewayOptions(parts, limits)),
  );
  return Object.freeze({ ...parts, gateway });
}

type CatalogCommandKey = (typeof commandCatalog)[number]["commandKey"];

interface CommandCase {
  readonly ceremony: CommandCeremonyInput["kind"];
  readonly commandKey: CatalogCommandKey;
  readonly context: ContextSnapshot;
  readonly parameters: unknown;
  readonly phrase?: string;
  readonly targetKind: CommandIntentReview["target"]["kind"];
}

const commandCases: readonly CommandCase[] = Object.freeze([
  Object.freeze({
    ceremony: "review-action",
    commandKey: "defradb.document.update-one",
    context: context(),
    parameters: Object.freeze({
      collectionVersionId: "books-v1",
      documentId: "bae-00000000-0000-0000-0000-000000000001",
      update: Object.freeze({ title: "Synthetic title" }),
    }),
    targetKind: "document",
  }),
  Object.freeze({
    ceremony: "explicit-acknowledgement",
    commandKey: "defradb.transaction.commit",
    context: context({
      transaction: {
        fingerprint: must(parseTransactionFingerprint(digest("8"))),
        id: transactionId,
        kind: "bound",
        mode: "read-write",
        serverBinding: "proved",
      },
    }),
    parameters: Object.freeze({ transactionId: "tx-a" }),
    targetKind: "bound-transaction",
  }),
  Object.freeze({
    ceremony: "typed-critical",
    commandKey: "defradb.collection.truncate",
    context: context(),
    parameters: Object.freeze({ collectionVersionId: "books-v1" }),
    phrase: "TRUNCATE books-v1",
    targetKind: "collection-version",
  }),
  Object.freeze({
    ceremony: "explicit-acknowledgement",
    commandKey: "defradb.nac.admin.add",
    context: context(),
    parameters: Object.freeze({
      actorDid: "did:example:synthetic-actor",
      relation: "admin",
    }),
    targetKind: "nac-relation",
  }),
  Object.freeze({
    ceremony: "explicit-acknowledgement",
    commandKey: "companion.node.stop-graceful",
    context: context({ runtime: "local-companion" }),
    parameters: Object.freeze({ profileKey: "node-a" }),
    targetKind: "local-node-profile",
  }),
  Object.freeze({
    ceremony: "typed-critical",
    commandKey: "companion.node.kill-force",
    context: context({ runtime: "local-companion" }),
    parameters: Object.freeze({ profileKey: "node-a" }),
    phrase: "FORCE KILL node-a",
    targetKind: "local-node-profile",
  }),
  Object.freeze({
    ceremony: "typed-critical",
    commandKey: "companion.keyring.secret-reveal",
    context: context({ runtime: "local-companion" }),
    parameters: Object.freeze({ keyHandle: "key-a", purpose: "export" }),
    phrase: "EXPORT KEY key-a",
    targetKind: "key-entry",
  }),
]);
const documentCommand = mustAt(commandCases, 0);
const truncateCommand = mustAt(commandCases, 2);

function ceremonyFor(review: CommandIntentReview): CommandCeremonyInput {
  switch (review.confirmation.ceremony) {
    case "review-action":
      return Object.freeze({ kind: "review-action" });
    case "explicit-acknowledgement":
      return Object.freeze({
        acknowledged: true,
        kind: "explicit-acknowledgement",
      });
    case "typed-critical":
      return Object.freeze({
        kind: "typed-critical",
        phrase: review.confirmation.requiredPhrase,
      });
  }
}

function stageInput(
  commandKey: CommandKey,
  parameters: CurrentCommandParameterBinding,
  label: string,
) {
  return Object.freeze({
    attemptId: must(parseAttemptId(`attempt-${label}`)),
    commandKey,
    ownerId: must(parseRequestOwnerId(`owner-${label}`)),
    parameters,
    requestId: must(parseRequestId(`request-${label}`)),
  });
}

async function prepareAndStage(
  selected: GatewayFixture,
  command: CommandCase,
  label: string,
): Promise<Extract<CommandStageResult, Readonly<{ readonly ok: true }>>> {
  const prepared = expectOk(
    await selected.gateway.prepareCurrentParameters(command.parameters),
  );
  return expectOk(
    selected.gateway.stage(
      stageInput(command.commandKey, prepared.binding, label),
    ),
  );
}

void test("public stage, acknowledgement, and seal failures expose exact closed unions", () => {
  const exactFailureUnions: readonly [
    Equal<
      FailureReason<ReturnType<CommandGateway["stage"]>>,
      CommandStageFailureReason
    >,
    Equal<
      FailureReason<ReturnType<CommandGateway["acknowledge"]>>,
      CommandAcknowledgementFailureReason
    >,
    Equal<
      FailureReason<ReturnType<CommandGateway["sealForAdapterPreparation"]>>,
      CommandSealFailureReason
    >,
  ] = [true, true, true];

  assert.deepEqual(exactFailureUnions, [true, true, true]);
});

void test("all seven catalog rows stage, acknowledge, seal, and cancel without request admission", async () => {
  assert.equal(commandCases.length, 7);
  assert.deepEqual(
    commandCases.map(({ commandKey }) => commandKey),
    commandCatalog.map(({ commandKey }) => commandKey),
  );

  for (const [index, command] of commandCases.entries()) {
    const selected = fixture(command.context);
    const prepared = expectOk(
      await selected.gateway.prepareCurrentParameters(command.parameters),
    );
    assert.deepEqual(Object.keys(prepared), ["binding", "ok"]);
    assert.equal(Object.isFrozen(prepared.binding), true);
    assert.deepEqual(Object.keys(prepared.binding), []);

    const staged = expectOk(
      selected.gateway.stage(
        stageInput(
          command.commandKey,
          prepared.binding,
          `seven-${String(index)}`,
        ),
      ),
    );
    assert.deepEqual(Object.keys(staged).sort(), [
      "cancellationLease",
      "ok",
      "preparationRecordHandle",
      "receipt",
      "review",
      "reviewLease",
    ]);
    assert.equal(staged.review.commandKey, command.commandKey);
    assert.deepEqual(staged.review.applicationIntent, command.parameters);
    assert.equal(staged.review.target.kind, command.targetKind);
    assert.equal(staged.review.safeTargetSummary.kind, command.targetKind);
    assert.equal(staged.review.confirmation.ceremony, command.ceremony);
    if (command.phrase !== undefined) {
      assert.equal(
        staged.review.confirmation.ceremony === "typed-critical"
          ? staged.review.confirmation.requiredPhrase
          : null,
        command.phrase,
      );
    }
    assert.equal(Object.isFrozen(staged.review), true);
    assert.equal(Object.isFrozen(staged.review.applicationIntent), true);
    assert.equal(staged.receipt.state, "reviewed");
    assert.equal(staged.receipt.request, "not-admitted");
    assert.equal(staged.receipt.dispatch, "not-dispatched");
    assert.equal(staged.receipt.externalAttempt, "not-attempted");
    assert.equal(staged.receipt.outcome, "unavailable");
    const retainedReviewReceipt = staged.receipt;

    const acknowledged = expectOk(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    assert.equal(acknowledged.receipt.state, "acknowledged");
    assert.equal(acknowledged.receipt.acknowledgement, "recorded");
    assert.equal(retainedReviewReceipt.state, "reviewed");

    const sealed = expectOk(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
    );
    assert.equal(sealed.receipt.state, "adapter-preparation-ready");
    assert.deepEqual(Object.keys(sealed.adapterPreparationLease), ["revision"]);
    assert.deepEqual(
      inspectAdapterPreparationForTesting(
        selected.gateway,
        sealed.adapterPreparationLease,
      ),
      {
        grantSealed: true,
        parameterSnapshotPresent: true,
        requestNotAdmitted: true,
      },
    );
    assert.deepEqual(selected.parameterAuthority.snapshot(), {
      activeIdentities: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
    });
    const sealedSnapshot = selected.gateway.snapshot();
    assert.equal(sealedSnapshot.activeCommands, 1);
    assert.equal(sealedSnapshot.currentParameterBindings, 0);
    assert.equal(sealedSnapshot.sealedAdapterPreparations, 1);
    assert.equal(sealedSnapshot.retainedPreparationReceipts, 1);
    assert.ok(sealedSnapshot.resourceClaims > 0);
    assert.ok(sealedSnapshot.retainedCanonicalBytes > 0);

    const cancelled = expectOk(
      selected.gateway.cancel(staged.cancellationLease),
    );
    assert.equal(cancelled.receipt.state, "cancelled-before-request-admission");
    assert.equal(cancelled.receipt.terminationReason, "explicit-cancel");
    assert.equal(cancelled.receipt.request, "not-admitted");
    assert.equal(
      inspectAdapterPreparationForTesting(
        selected.gateway,
        sealed.adapterPreparationLease,
      ),
      null,
    );
    assert.deepEqual(selected.gateway.cancel(staged.cancellationLease), {
      ok: false,
      reason: "invalid-cancellation-lease",
    });
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 1,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 1,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
    assert.deepEqual(
      selected.gateway.snapshotPreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: true, receipt: cancelled.receipt },
    );
    assert.deepEqual(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: true, released: true },
    );
    assert.deepEqual(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: false, reason: "invalid-preparation-record" },
    );
    assert.equal(selected.gateway.snapshot().retainedPreparationReceipts, 0);
    selected.gateway.dispose();
  }
});

void test("valid remote command parameters retain the explicit unavailable-evidence failure", async () => {
  const selected = fixture(context({ nodeIdentity: evidence.absent(source) }));
  const prepared = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );

  assert.deepEqual(
    selected.gateway.stage(
      stageInput(
        documentCommand.commandKey,
        prepared.binding,
        "remote-evidence-unavailable",
      ),
    ),
    { ok: false, reason: "remote-evidence-unavailable" },
  );
  const rejected = selected.gateway.snapshot();
  assert.equal(rejected.acceptedAttempts, 0);
  assert.equal(rejected.activeCommands, 0);
  assert.equal(rejected.currentParameterBindings, 1);
  assert.ok(rejected.retainedCanonicalBytes > 0);
  assert.equal(rejected.retainedPreparationReceipts, 0);
  assert.equal(rejected.resourceClaims, 0);
  expectOk(selected.gateway.releaseCurrentParameters(prepared.binding));
  assert.equal(selected.gateway.snapshot().retainedCanonicalBytes, 0);
});

void test("active receipts cannot be released and terminal retention drops every protected command record", async () => {
  const selected = fixture();
  const payload = "x".repeat(128 * 1_024);

  for (let ordinal = 1; ordinal <= 12; ordinal += 1) {
    const command: CommandCase = Object.freeze({
      ...documentCommand,
      parameters: Object.freeze({
        collectionVersionId: "books-v1",
        documentId: `bae-00000000-0000-0000-0000-${String(ordinal).padStart(12, "0")}`,
        update: Object.freeze({ payload }),
      }),
    });
    const staged = await prepareAndStage(
      selected,
      command,
      `terminal-retention-${String(ordinal)}`,
    );

    assert.deepEqual(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: false, reason: "active-preparation-record" },
    );
    assert.equal(
      inspectTerminalPreparationRecordForTesting(
        selected.gateway,
        staged.preparationRecordHandle,
      ),
      null,
    );
    assert.ok(selected.gateway.snapshot().retainedCanonicalBytes > 128 * 1_024);

    const cancelled = expectOk(
      selected.gateway.cancel(staged.cancellationLease),
    );
    assert.deepEqual(
      inspectTerminalPreparationRecordForTesting(
        selected.gateway,
        staged.preparationRecordHandle,
      ),
      {
        activeCommandRecords: 0,
        retainedRecordKeys: ["kind", "receipt"],
      },
    );
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: ordinal,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 1,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
    assert.deepEqual(
      selected.gateway.snapshotPreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: true, receipt: cancelled.receipt },
    );
    assert.deepEqual(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
      { ok: true, released: true },
    );
    assert.equal(selected.gateway.snapshot().retainedPreparationReceipts, 0);
  }

  assert.deepEqual(selected.parameterAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("same-publication replacement and every bound authority revoke live or sealed work synchronously", async () => {
  {
    const selected = fixture();
    const prepared = expectOk(
      await selected.gateway.prepareCurrentParameters(
        documentCommand.parameters,
      ),
    );
    assert.equal(
      selected.current.controller.publish(selected.context).ok,
      true,
    );
    assert.deepEqual(
      selected.gateway.releaseCurrentParameters(prepared.binding),
      { ok: false, reason: "invalid-parameter-binding" },
    );
    assert.deepEqual(
      selected.gateway.stage(
        stageInput(
          documentCommand.commandKey,
          prepared.binding,
          "stale-binding",
        ),
      ),
      { ok: false, reason: "invalid-parameter-binding" },
    );
    assert.equal(selected.gateway.snapshot().currentParameterBindings, 0);
  }

  {
    const selected = fixture();
    const staged = await prepareAndStage(
      selected,
      documentCommand,
      "capability-revoke",
    );
    publishSupportedCapabilities(selected.capability, selected.publication);
    const receipt = expectOk(
      selected.gateway.snapshotPreparationReceipt(
        staged.preparationRecordHandle,
      ),
    ).receipt;
    assert.equal(receipt.state, "revoked-before-request-admission");
    assert.equal(receipt.terminationReason, "capability-replaced");
    assert.deepEqual(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
      { ok: false, reason: "invalid-review-lease" },
    );
    assert.equal(selected.gateway.snapshot().activeCommands, 0);
    assert.equal(selected.gateway.snapshot().resourceClaims, 0);
  }

  {
    const selected = fixture();
    const staged = await prepareAndStage(
      selected,
      documentCommand,
      "deployment-revoke",
    );
    const acknowledged = expectOk(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    assert.equal(selected.deployment.controller.publish("locked").ok, true);
    const receipt = expectOk(
      selected.gateway.snapshotPreparationReceipt(
        staged.preparationRecordHandle,
      ),
    ).receipt;
    assert.equal(receipt.terminationReason, "deployment-locked");
    assert.deepEqual(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
      { ok: false, reason: "invalid-acknowledgement-lease" },
    );
  }

  for (const disposeAuthority of [false, true]) {
    const selected = fixture();
    const staged = await prepareAndStage(
      selected,
      documentCommand,
      `sealed-parameter-revoke-${String(disposeAuthority)}`,
    );
    const acknowledged = expectOk(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    const sealed = expectOk(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
    );
    const release = disposeAuthority
      ? selected.parameterAuthority.dispose()
      : selected.parameterAuthority.releaseContext(selected.context);
    assert.deepEqual(release, {
      releasedCanonicalBytes: 0,
      releasedIdentities: 0,
    });
    const receipt = expectOk(
      selected.gateway.snapshotPreparationReceipt(
        staged.preparationRecordHandle,
      ),
    ).receipt;
    assert.equal(
      receipt.terminationReason,
      disposeAuthority ? "parameter-authority-disposed" : "parameter-released",
    );
    assert.equal(
      inspectAdapterPreparationForTesting(
        selected.gateway,
        sealed.adapterPreparationLease,
      ),
      null,
    );
    assert.equal(selected.gateway.snapshot().sealedAdapterPreparations, 0);
    assert.equal(selected.gateway.snapshot().retainedCanonicalBytes, 0);
  }
});

void test("an in-flight parameter hash cannot survive same-object republication", async () => {
  let blocked = false;
  const control: { releaseDigest?: () => void } = {};
  let markStarted: () => void = () => undefined;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const delayedPort: Sha256Port = Object.freeze({
    digest(input: Uint8Array): Promise<Uint8Array> {
      const output = new Uint8Array(
        createHash("sha256").update(input).digest(),
      );
      if (!blocked) return Promise.resolve(output);
      markStarted();
      return new Promise((resolve) => {
        control.releaseDigest = () => {
          resolve(output);
        };
      });
    },
  });
  const initialized = await initializeSha256Service(delayedPort);
  if (!initialized.ok) return;
  blocked = true;
  const selected = fixture(
    context(),
    { maximumCurrentParameterBindings: 1 },
    parameterAuthority(initialized.service, { maximumActiveIdentities: 1 }),
  );
  const pending = selected.gateway.prepareCurrentParameters(
    documentCommand.parameters,
  );
  await started;
  assert.equal(selected.current.controller.publish(selected.context).ok, true);
  assert.equal(selected.gateway.snapshot().currentParameterBindings, 0);
  blocked = false;
  const replacement = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );
  assert.equal(selected.gateway.snapshot().currentParameterBindings, 1);
  expectOk(selected.gateway.releaseCurrentParameters(replacement.binding));
  assert.equal(selected.gateway.snapshot().currentParameterBindings, 0);
  const release = control.releaseDigest;
  if (release === undefined) assert.fail("expected a pending digest release");
  release();
  assert.deepEqual(await pending, {
    ok: false,
    reason: "stale-parameter-binding",
  });
  assert.deepEqual(selected.gateway.snapshot(), {
    acceptedAttempts: 0,
    activeCommands: 0,
    currentParameterBindings: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
    retainedPreparationReceipts: 0,
    resourceClaims: 0,
    sealedAdapterPreparations: 0,
  });
  assert.equal(selected.parameterAuthority.snapshot().activeIdentities, 0);
});

void test("disposal releases a never-resolving preparation synchronously and late completion cannot double-settle", async () => {
  let blocked = false;
  const control: { releaseDigest?: () => void } = {};
  let markStarted: () => void = () => undefined;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const delayedPort: Sha256Port = Object.freeze({
    digest(input: Uint8Array): Promise<Uint8Array> {
      const output = new Uint8Array(
        createHash("sha256").update(input).digest(),
      );
      if (!blocked) return Promise.resolve(output);
      markStarted();
      return new Promise((resolve) => {
        control.releaseDigest = () => {
          resolve(output);
        };
      });
    },
  });
  const initialized = await initializeSha256Service(delayedPort);
  if (!initialized.ok) return;
  blocked = true;
  const selected = fixture(
    context(),
    { maximumCurrentParameterBindings: 1 },
    parameterAuthority(initialized.service),
  );
  const pending = selected.gateway.prepareCurrentParameters(
    documentCommand.parameters,
  );
  await started;
  assert.equal(selected.gateway.snapshot().currentParameterBindings, 1);
  assert.equal(selected.gateway.dispose().releasedParameterBindings, 1);
  assert.deepEqual(selected.gateway.snapshot(), {
    acceptedAttempts: 0,
    activeCommands: 0,
    currentParameterBindings: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
    retainedPreparationReceipts: 0,
    resourceClaims: 0,
    sealedAdapterPreparations: 0,
  });
  const release = control.releaseDigest;
  if (release === undefined) assert.fail("expected a pending digest release");
  release();
  assert.deepEqual(await pending, {
    ok: false,
    reason: "gateway-disposed",
  });
  assert.equal(selected.gateway.snapshot().currentParameterBindings, 0);
  assert.deepEqual(selected.parameterAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("binding count and retained-byte capacities reserve, reject, and refill exactly", async () => {
  const countBounded = fixture(context(), {
    maximumCurrentParameterBindings: 1,
  });
  const first = expectOk(
    await countBounded.gateway.prepareCurrentParameters(null),
  );
  assert.deepEqual(await countBounded.gateway.prepareCurrentParameters(null), {
    ok: false,
    reason: "parameter-binding-capacity-exhausted",
  });
  assert.deepEqual(
    countBounded.gateway.releaseCurrentParameters(first.binding),
    {
      ok: true,
      released: true,
    },
  );
  const refill = expectOk(
    await countBounded.gateway.prepareCurrentParameters(null),
  );
  assert.deepEqual(
    countBounded.gateway.releaseCurrentParameters(refill.binding),
    { ok: true, released: true },
  );

  const byteBounded = fixture(context(), {
    maximumCurrentParameterBindings: 2,
    maximumRetainedCommandCanonicalBytes: 4,
  });
  const exact = expectOk(
    await byteBounded.gateway.prepareCurrentParameters(null),
  );
  assert.equal(byteBounded.gateway.snapshot().retainedCanonicalBytes, 4);
  assert.deepEqual(await byteBounded.gateway.prepareCurrentParameters(null), {
    ok: false,
    reason: "parameter-byte-capacity-exhausted",
  });
  byteBounded.gateway.releaseCurrentParameters(exact.binding);
  const afterRelease = expectOk(
    await byteBounded.gateway.prepareCurrentParameters(null),
  );
  byteBounded.gateway.releaseCurrentParameters(afterRelease.binding);
  assert.equal(byteBounded.gateway.snapshot().retainedCanonicalBytes, 0);

  const oneCommandByte = fixture(context(), {
    maximumCommandCanonicalBytes: 4,
  });
  assert.deepEqual(
    await oneCommandByte.gateway.prepareCurrentParameters("oversized"),
    { ok: false, reason: "parameter-byte-capacity-exhausted" },
  );
  assert.equal(
    oneCommandByte.parameterAuthority.snapshot().activeIdentities,
    0,
  );
});

void test("failed staging burns no attempt or binding and exact resource conflicts release on cancellation", async () => {
  const selected = fixture();
  const firstParameters = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );
  const firstInput = stageInput(
    documentCommand.commandKey,
    firstParameters.binding,
    "resource-first",
  );
  assert.deepEqual(
    selected.gateway.stage({
      ...firstInput,
      commandKey: "unknown-command" as CommandKey,
    }),
    { ok: false, reason: "unknown-command" },
  );
  const first = expectOk(selected.gateway.stage(firstInput));

  const secondParameters = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );
  const secondInput = stageInput(
    documentCommand.commandKey,
    secondParameters.binding,
    "resource-second",
  );
  assert.deepEqual(selected.gateway.stage(secondInput), {
    ok: false,
    reason: "concurrency-occupied",
  });
  assert.equal(selected.gateway.snapshot().acceptedAttempts, 1);
  expectOk(selected.gateway.cancel(first.cancellationLease));
  const second = expectOk(selected.gateway.stage(secondInput));
  assert.equal(selected.gateway.snapshot().acceptedAttempts, 2);
  expectOk(selected.gateway.cancel(second.cancellationLease));

  const truncateParameters = expectOk(
    await selected.gateway.prepareCurrentParameters(truncateCommand.parameters),
  );
  const truncate = expectOk(
    selected.gateway.stage(
      stageInput(
        truncateCommand.commandKey,
        truncateParameters.binding,
        "truncate-conflict",
      ),
    ),
  );
  const documentParameters = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );
  assert.deepEqual(
    selected.gateway.stage(
      stageInput(
        documentCommand.commandKey,
        documentParameters.binding,
        "document-after-truncate",
      ),
    ),
    { ok: false, reason: "concurrency-occupied" },
  );
  expectOk(selected.gateway.cancel(truncate.cancellationLease));
  selected.gateway.releaseCurrentParameters(documentParameters.binding);
});

void test("collection and document claims conflict in both staging orders and refill after cancellation", async () => {
  const orderings = Object.freeze([
    Object.freeze([documentCommand, truncateCommand] as const),
    Object.freeze([truncateCommand, documentCommand] as const),
  ]);

  for (const [index, ordering] of orderings.entries()) {
    const selected = fixture();
    const firstCommand = mustAt(ordering, 0);
    const secondCommand = mustAt(ordering, 1);
    const first = await prepareAndStage(
      selected,
      firstCommand,
      `bidirectional-${String(index)}-first`,
    );
    const secondParameters = expectOk(
      await selected.gateway.prepareCurrentParameters(secondCommand.parameters),
    );
    const secondInput = stageInput(
      secondCommand.commandKey,
      secondParameters.binding,
      `bidirectional-${String(index)}-second`,
    );

    assert.deepEqual(selected.gateway.stage(secondInput), {
      ok: false,
      reason: "concurrency-occupied",
    });
    assert.equal(selected.gateway.snapshot().acceptedAttempts, 1);
    expectOk(selected.gateway.cancel(first.cancellationLease));

    const second = expectOk(selected.gateway.stage(secondInput));
    assert.equal(selected.gateway.snapshot().acceptedAttempts, 2);
    expectOk(selected.gateway.cancel(second.cancellationLease));
    expectOk(
      selected.gateway.releasePreparationReceipt(first.preparationRecordHandle),
    );
    expectOk(
      selected.gateway.releasePreparationReceipt(
        second.preparationRecordHandle,
      ),
    );
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 2,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 0,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
  }
});

void test("cancellation invalidates acknowledgement and sealed adapter capabilities at either phase", async () => {
  {
    const selected = fixture();
    const staged = await prepareAndStage(
      selected,
      documentCommand,
      "cancel-acknowledged",
    );
    const acknowledged = expectOk(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    const cancelled = expectOk(
      selected.gateway.cancel(staged.cancellationLease),
    );

    assert.equal(cancelled.receipt.state, "cancelled-before-request-admission");
    assert.deepEqual(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
      { ok: false, reason: "invalid-acknowledgement-lease" },
    );
    assert.deepEqual(
      inspectTerminalPreparationRecordForTesting(
        selected.gateway,
        staged.preparationRecordHandle,
      ),
      {
        activeCommandRecords: 0,
        retainedRecordKeys: ["kind", "receipt"],
      },
    );
    expectOk(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
    );
  }

  {
    const selected = fixture();
    const staged = await prepareAndStage(
      selected,
      documentCommand,
      "cancel-sealed",
    );
    const acknowledged = expectOk(
      selected.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    const sealed = expectOk(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
    );
    expectOk(selected.gateway.cancel(staged.cancellationLease));

    assert.equal(
      inspectAdapterPreparationForTesting(
        selected.gateway,
        sealed.adapterPreparationLease,
      ),
      null,
    );
    assert.deepEqual(
      selected.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
      { ok: false, reason: "invalid-acknowledgement-lease" },
    );
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 1,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 1,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
    expectOk(
      selected.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
    );
  }
});

void test("attempt, active-record, claim, receipt, and sealed capacities are independent", async () => {
  {
    const selected = fixture(context(), { maximumAcceptedAttempts: 1 });
    const first = await prepareAndStage(
      selected,
      documentCommand,
      "attempt-cap-one",
    );
    expectOk(selected.gateway.cancel(first.cancellationLease));
    selected.gateway.releasePreparationReceipt(first.preparationRecordHandle);
    const nextBinding = expectOk(
      await selected.gateway.prepareCurrentParameters({
        ...(documentCommand.parameters as object),
        documentId: "bae-00000000-0000-0000-0000-000000000002",
      }),
    );
    assert.deepEqual(
      selected.gateway.stage(
        stageInput(
          documentCommand.commandKey,
          nextBinding.binding,
          "attempt-cap-two",
        ),
      ),
      { ok: false, reason: "counter-exhausted" },
    );
    selected.gateway.releaseCurrentParameters(nextBinding.binding);
  }

  {
    const selected = fixture(context(), {
      maximumActiveCommands: 1,
      maximumRetainedPreparationReceipts: 1,
    });
    const first = await prepareAndStage(
      selected,
      documentCommand,
      "active-cap-one",
    );
    const otherParameters = expectOk(
      await selected.gateway.prepareCurrentParameters({
        collectionVersionId: "books-v1",
        documentId: "bae-00000000-0000-0000-0000-000000000002",
        update: { title: "Other" },
      }),
    );
    const otherInput = stageInput(
      documentCommand.commandKey,
      otherParameters.binding,
      "active-cap-two",
    );
    assert.deepEqual(selected.gateway.stage(otherInput), {
      ok: false,
      reason: "gateway-capacity-exhausted",
    });
    expectOk(selected.gateway.cancel(first.cancellationLease));
    assert.deepEqual(selected.gateway.stage(otherInput), {
      ok: false,
      reason: "gateway-capacity-exhausted",
    });
    selected.gateway.releasePreparationReceipt(first.preparationRecordHandle);
    const second = expectOk(selected.gateway.stage(otherInput));
    expectOk(selected.gateway.cancel(second.cancellationLease));
  }

  {
    const selected = fixture(context(), { maximumActiveResourceClaims: 1 });
    const binding = expectOk(
      await selected.gateway.prepareCurrentParameters(
        documentCommand.parameters,
      ),
    );
    assert.deepEqual(
      selected.gateway.stage(
        stageInput(documentCommand.commandKey, binding.binding, "claim-cap"),
      ),
      { ok: false, reason: "counter-exhausted" },
    );
    assert.equal(selected.gateway.snapshot().acceptedAttempts, 0);
    selected.gateway.releaseCurrentParameters(binding.binding);
  }

  {
    const selected = fixture(context(), {
      maximumActiveCommands: 2,
      maximumSealedAdapterPreparations: 1,
    });
    const first = await prepareAndStage(
      selected,
      documentCommand,
      "seal-cap-one",
    );
    const secondCommand: CommandCase = Object.freeze({
      ...documentCommand,
      parameters: Object.freeze({
        collectionVersionId: "books-v1",
        documentId: "bae-00000000-0000-0000-0000-000000000002",
        update: Object.freeze({ title: "Other" }),
      }),
    });
    const second = await prepareAndStage(
      selected,
      secondCommand,
      "seal-cap-two",
    );
    const firstAck = expectOk(
      selected.gateway.acknowledge(
        first.reviewLease,
        ceremonyFor(first.review),
      ),
    );
    const secondAck = expectOk(
      selected.gateway.acknowledge(
        second.reviewLease,
        ceremonyFor(second.review),
      ),
    );
    expectOk(
      selected.gateway.sealForAdapterPreparation(firstAck.acknowledgementLease),
    );
    assert.deepEqual(
      selected.gateway.sealForAdapterPreparation(
        secondAck.acknowledgementLease,
      ),
      { ok: false, reason: "gateway-capacity-exhausted" },
    );
    expectOk(selected.gateway.cancel(first.cancellationLease));
    expectOk(
      selected.gateway.sealForAdapterPreparation(
        secondAck.acknowledgementLease,
      ),
    );
    expectOk(selected.gateway.cancel(second.cancellationLease));
  }
});

void test("gateway composition is permanent, bind-once, direct-base-only, and rollback-safe", () => {
  const firstParts = gatewayParts();
  const options = gatewayOptions(firstParts);
  const first = expectGateway(createCommandGateway(options));
  assert.deepEqual(createCommandGateway(options), {
    ok: false,
    reason: "invalid-gateway-options",
  });
  first.dispose();
  assert.deepEqual(createCommandGateway(options), {
    ok: false,
    reason: "invalid-gateway-options",
  });

  const parameterA = parameterAuthority();
  const parameterB = parameterAuthority();
  const mismatched = gatewayParts(context(), parameterB);
  const coordinatorForA = new RequestSettlementCoordinator({
    parameterAuthority: parameterA,
  });
  assert.deepEqual(
    createCommandGateway({
      ...gatewayOptions(mismatched),
      requestCoordinator: coordinatorForA,
    }),
    { ok: false, reason: "invalid-gateway-options" },
  );
  const recovered = expectGateway(
    createCommandGateway(gatewayOptions(mismatched)),
  );
  recovered.dispose();

  class DerivedCoordinator extends RequestSettlementCoordinator {}
  const subclassParameter = parameterAuthority();
  const subclassParts = gatewayParts(context(), subclassParameter);
  const subclass = new DerivedCoordinator({
    parameterAuthority: subclassParameter,
  });
  assert.deepEqual(
    createCommandGateway({
      ...gatewayOptions(subclassParts),
      requestCoordinator: subclass,
    }),
    { ok: false, reason: "invalid-gateway-options" },
  );
  const direct = new RequestSettlementCoordinator({
    parameterAuthority: subclassParameter,
  });
  const recoveredFromSubclass = expectGateway(
    createCommandGateway({
      ...gatewayOptions(subclassParts),
      requestCoordinator: direct,
    }),
  );
  recoveredFromSubclass.dispose();
});

void test("package-internal binding and grant seams reject missing provenance and forged issuers", () => {
  const authority = parameterAuthority();
  const coordinator = new RequestSettlementCoordinator({
    parameterAuthority: authority,
  });
  const reservation = expectOk(
    reservePreparedParameterAuthorityForCommandGateway(
      authority,
      Object.freeze({
        revoke: () => undefined,
      }),
    ),
  );
  const forgedIssuer = Object.freeze({});
  const forgedBinding = Object.freeze({});
  const forgedCommandIdentity = Object.freeze({});
  const forgedGrant = Object.freeze({});

  assert.equal(
    isReservingCommandRequestGrantIssuer(
      forgedIssuer,
      coordinator,
      authority,
      reservation.registration,
    ),
    false,
  );
  assert.equal(
    prepareRequestCoordinatorGatewayBinding(
      coordinator,
      authority,
      reservation.registration,
      forgedIssuer,
    ),
    null,
  );
  assert.equal(
    Reflect.apply(prepareRequestCoordinatorGatewayBinding, undefined, [
      coordinator,
      authority,
      reservation.registration,
    ]),
    null,
  );
  assert.equal(
    Reflect.apply(prepareRequestCoordinatorGatewayBinding, undefined, [
      coordinator,
      authority,
      forgedIssuer,
    ]),
    null,
  );
  assert.equal(
    Reflect.apply(prepareRequestCoordinatorGatewayBinding, undefined, [
      coordinator,
      authority,
      undefined,
      forgedIssuer,
    ]),
    null,
  );
  assert.equal(
    stageCommandRequestClassificationGrant(
      forgedBinding as never,
      forgedIssuer,
      forgedCommandIdentity,
      Object.freeze({}) as never,
    ),
    null,
  );
  assert.equal(
    Reflect.apply(stageCommandRequestClassificationGrant, undefined, [
      forgedBinding,
      undefined,
      forgedCommandIdentity,
      Object.freeze({}),
    ]),
    null,
  );
  assert.equal(
    prepareCommandRequestClassificationGrantActivation(
      forgedBinding as never,
      forgedIssuer,
      forgedCommandIdentity,
      forgedGrant as never,
    ),
    null,
  );
  assert.equal(
    revokeCommandRequestClassificationGrant(
      forgedBinding as never,
      forgedIssuer,
      forgedCommandIdentity,
      forgedGrant as never,
    ),
    false,
  );
  commitCommandRequestClassificationGrantActivation(forgedGrant as never);
  assert.equal(
    isActiveCommandRequestGrantIssuer(forgedIssuer, forgedBinding),
    false,
  );
  assert.equal(
    commandRequestGrantIssuerCanRevoke(forgedIssuer, forgedBinding),
    false,
  );

  assert.equal(
    releasePreparedParameterAuthorityGatewayReservation(
      reservation.registration,
    ),
    true,
  );
  const recovered = fixture(context(), undefined, authority);
  assert.equal(recovered.gateway.snapshot().disposed, false);
  recovered.gateway.dispose();
});

void test("accessors, copied values, raw identities, cross-gateway leases, and repeated transitions fail closed", async () => {
  const first = fixture();
  const second = fixture();
  const command = documentCommand;
  const binding = expectOk(
    await first.gateway.prepareCurrentParameters(command.parameters),
  );
  const bindingCopy = Object.freeze({ ...binding.binding });
  assert.deepEqual(
    first.gateway.stage(
      stageInput(command.commandKey, bindingCopy, "copied-binding"),
    ),
    { ok: false, reason: "invalid-parameter-binding" },
  );
  assert.deepEqual(
    second.gateway.stage(
      stageInput(command.commandKey, binding.binding, "foreign-binding"),
    ),
    { ok: false, reason: "invalid-parameter-binding" },
  );

  const rawPrepared = expectOk(
    await first.parameterAuthority.prepare(first.context, command.parameters),
  );
  assert.deepEqual(
    first.gateway.stage(
      stageInput(
        command.commandKey,
        rawPrepared.identity as unknown as CurrentCommandParameterBinding,
        "raw-identity",
      ),
    ),
    { ok: false, reason: "invalid-parameter-binding" },
  );
  expectOk(
    first.parameterAuthority.release(rawPrepared.identity, first.context),
  );

  let accessorReads = 0;
  const hostileStage: Record<string, unknown> = {
    commandKey: command.commandKey,
    ownerId: must(parseRequestOwnerId("owner-hostile-stage")),
    parameters: binding.binding,
    requestId: must(parseRequestId("request-hostile-stage")),
  };
  Object.defineProperty(hostileStage, "attemptId", {
    enumerable: true,
    get(): unknown {
      accessorReads += 1;
      return must(parseAttemptId("attempt-hostile-stage"));
    },
  });
  assert.deepEqual(first.gateway.stage(hostileStage as never), {
    ok: false,
    reason: "invalid-intent",
  });
  assert.equal(accessorReads, 0);

  const staged = expectOk(
    first.gateway.stage(
      stageInput(command.commandKey, binding.binding, "one-shot"),
    ),
  );
  assert.deepEqual(
    first.gateway.stage(
      stageInput(command.commandKey, binding.binding, "binding-reuse"),
    ),
    { ok: false, reason: "invalid-parameter-binding" },
  );
  assert.deepEqual(first.gateway.releaseCurrentParameters(binding.binding), {
    ok: false,
    reason: "invalid-parameter-binding",
  });
  assert.deepEqual(
    second.gateway.acknowledge(staged.reviewLease, ceremonyFor(staged.review)),
    { ok: false, reason: "invalid-review-lease" },
  );
  assert.deepEqual(
    first.gateway.acknowledge(
      Object.freeze({ ...staged.reviewLease }),
      ceremonyFor(staged.review),
    ),
    { ok: false, reason: "invalid-review-lease" },
  );
  let phraseReads = 0;
  const hostileCeremony = Object.defineProperty(
    { kind: "typed-critical" },
    "phrase",
    {
      enumerable: true,
      get(): string {
        phraseReads += 1;
        return "hostile";
      },
    },
  );
  assert.deepEqual(
    first.gateway.acknowledge(staged.reviewLease, hostileCeremony as never),
    { ok: false, reason: "invalid-ceremony" },
  );
  assert.equal(phraseReads, 0);

  const acknowledged = expectOk(
    first.gateway.acknowledge(staged.reviewLease, ceremonyFor(staged.review)),
  );
  assert.deepEqual(
    first.gateway.acknowledge(staged.reviewLease, ceremonyFor(staged.review)),
    { ok: false, reason: "invalid-review-lease" },
  );
  assert.deepEqual(
    second.gateway.sealForAdapterPreparation(acknowledged.acknowledgementLease),
    { ok: false, reason: "invalid-acknowledgement-lease" },
  );
  const sealed = expectOk(
    first.gateway.sealForAdapterPreparation(acknowledged.acknowledgementLease),
  );
  assert.deepEqual(
    first.gateway.sealForAdapterPreparation(acknowledged.acknowledgementLease),
    { ok: false, reason: "invalid-acknowledgement-lease" },
  );
  assert.equal(
    inspectAdapterPreparationForTesting(
      first.gateway,
      Object.freeze({ ...sealed.adapterPreparationLease }),
    ),
    null,
  );
  assert.deepEqual(second.gateway.cancel(staged.cancellationLease), {
    ok: false,
    reason: "invalid-cancellation-lease",
  });
  expectOk(first.gateway.cancel(staged.cancellationLease));
  assert.deepEqual(first.gateway.cancel(staged.cancellationLease), {
    ok: false,
    reason: "invalid-cancellation-lease",
  });
  assert.deepEqual(
    second.gateway.snapshotPreparationReceipt(staged.preparationRecordHandle),
    { ok: false, reason: "invalid-preparation-record" },
  );
  assert.deepEqual(
    first.gateway.releasePreparationReceipt(staged.preparationRecordHandle),
    { ok: true, released: true },
  );
  assert.deepEqual(
    first.gateway.snapshotPreparationReceipt(staged.preparationRecordHandle),
    { ok: false, reason: "invalid-preparation-record" },
  );
});

void test("stage reflection cannot continue after reentrant gateway disposal", async () => {
  const selected = fixture(context());
  const binding = expectOk(
    await selected.gateway.prepareCurrentParameters(documentCommand.parameters),
  );
  const target = stageInput(
    documentCommand.commandKey,
    binding.binding,
    "stage-dispose-reentry",
  );
  let disposed = false;
  const hostile = new Proxy(target, {
    getPrototypeOf(): object | null {
      if (!disposed) {
        disposed = true;
        selected.gateway.dispose();
      }
      return Object.prototype;
    },
  });
  assert.deepEqual(selected.gateway.stage(hostile), {
    ok: false,
    reason: "gateway-disposed",
  });
  assert.deepEqual(selected.gateway.snapshot(), {
    acceptedAttempts: 0,
    activeCommands: 0,
    currentParameterBindings: 0,
    disposed: true,
    retainedCanonicalBytes: 0,
    retainedPreparationReceipts: 0,
    resourceClaims: 0,
    sealedAdapterPreparations: 0,
  });
});

void test("ceremony reflection reentrancy cannot acknowledge one review twice", async () => {
  const selected = fixture();
  const staged = await prepareAndStage(
    selected,
    documentCommand,
    "ceremony-reentrancy",
  );
  const control: {
    inner?: ReturnType<CommandGateway["acknowledge"]>;
  } = {};
  const ceremony = new Proxy(
    { kind: "review-action" as const },
    {
      getPrototypeOf(target): object | null {
        control.inner = selected.gateway.acknowledge(
          staged.reviewLease,
          Object.freeze({ kind: "review-action" }),
        );
        return Reflect.getPrototypeOf(target);
      },
    },
  );
  const outer = selected.gateway.acknowledge(staged.reviewLease, ceremony);
  const inner = control.inner;
  if (inner === undefined)
    assert.fail("expected the reflection trap to re-enter");
  const acknowledged = expectOk(inner);
  assert.deepEqual(outer, { ok: false, reason: "invalid-review-lease" });
  assert.equal(selected.gateway.snapshot().activeCommands, 1);
  assert.deepEqual(
    selected.gateway.sealForAdapterPreparation(
      acknowledged.acknowledgementLease,
    ).ok,
    true,
  );
  expectOk(selected.gateway.cancel(staged.cancellationLease));
});

void test("disposal revokes mixed bindings, reviews, acknowledgements, sealed work, and receipts without skips", async () => {
  const selected = fixture();
  const parameters = (ordinal: number) =>
    Object.freeze({
      collectionVersionId: "books-v1",
      documentId: `bae-00000000-0000-0000-0000-${String(ordinal).padStart(12, "0")}`,
      update: Object.freeze({ ordinal }),
    });

  const liveBinding = expectOk(
    await selected.gateway.prepareCurrentParameters(parameters(11)),
  );
  const reviewed = await prepareAndStage(
    selected,
    { ...documentCommand, parameters: parameters(12) },
    "dispose-reviewed",
  );
  const acknowledged = await prepareAndStage(
    selected,
    { ...documentCommand, parameters: parameters(13) },
    "dispose-acknowledged",
  );
  const acknowledgement = expectOk(
    selected.gateway.acknowledge(
      acknowledged.reviewLease,
      ceremonyFor(acknowledged.review),
    ),
  );
  const sealed = await prepareAndStage(
    selected,
    { ...documentCommand, parameters: parameters(14) },
    "dispose-sealed",
  );
  const sealedAcknowledgement = expectOk(
    selected.gateway.acknowledge(
      sealed.reviewLease,
      ceremonyFor(sealed.review),
    ),
  );
  const sealedResult = expectOk(
    selected.gateway.sealForAdapterPreparation(
      sealedAcknowledgement.acknowledgementLease,
    ),
  );
  const terminal = await prepareAndStage(
    selected,
    { ...documentCommand, parameters: parameters(15) },
    "dispose-terminal",
  );
  expectOk(selected.gateway.cancel(terminal.cancellationLease));

  const before = selected.gateway.snapshot();
  assert.equal(before.currentParameterBindings, 1);
  assert.equal(before.activeCommands, 3);
  assert.equal(before.sealedAdapterPreparations, 1);
  assert.equal(before.retainedPreparationReceipts, 4);
  const disposed = selected.gateway.dispose();
  assert.deepEqual(disposed, {
    releasedActiveCommands: before.activeCommands,
    releasedCanonicalBytes: before.retainedCanonicalBytes,
    releasedParameterBindings: before.currentParameterBindings,
    releasedPreparationReceipts: before.retainedPreparationReceipts,
    releasedResourceClaims: before.resourceClaims,
    releasedSealedPreparations: before.sealedAdapterPreparations,
  });
  assert.deepEqual(selected.gateway.dispose(), {
    releasedActiveCommands: 0,
    releasedCanonicalBytes: 0,
    releasedParameterBindings: 0,
    releasedPreparationReceipts: 0,
    releasedResourceClaims: 0,
    releasedSealedPreparations: 0,
  });
  const after = selected.gateway.snapshot();
  assert.equal(after.acceptedAttempts, 0);
  assert.equal(after.disposed, true);
  assert.equal(after.activeCommands, 0);
  assert.equal(after.currentParameterBindings, 0);
  assert.equal(after.retainedCanonicalBytes, 0);
  assert.equal(after.retainedPreparationReceipts, 0);
  assert.equal(after.resourceClaims, 0);
  assert.equal(after.sealedAdapterPreparations, 0);
  assert.deepEqual(
    selected.gateway.releaseCurrentParameters(liveBinding.binding),
    { ok: false, reason: "gateway-disposed" },
  );
  assert.deepEqual(
    selected.gateway.acknowledge(
      reviewed.reviewLease,
      ceremonyFor(reviewed.review),
    ),
    { ok: false, reason: "gateway-disposed" },
  );
  assert.deepEqual(
    selected.gateway.sealForAdapterPreparation(
      acknowledgement.acknowledgementLease,
    ),
    { ok: false, reason: "gateway-disposed" },
  );
  assert.equal(
    inspectAdapterPreparationForTesting(
      selected.gateway,
      sealedResult.adapterPreparationLease,
    ),
    null,
  );
  assert.deepEqual(
    selected.gateway.snapshotPreparationReceipt(
      terminal.preparationRecordHandle,
    ),
    { ok: false, reason: "gateway-disposed" },
  );
  assert.deepEqual(selected.parameterAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("public command composition is exported while trusted lifecycle and sealed-state internals stay quarantined", () => {
  assert.equal(applicationPackage.createCommandGateway, createCommandGateway);
  const forbidden = [
    "activateCommandRequestClassificationGrant",
    "beginClassifiedRequest",
    "commandRequestGrantIssuerCanRevoke",
    "commitCommandRequestClassificationGrantActivation",
    "commitPreparedParameterAuthorityForCommandGateway",
    "commitRequestCoordinatorGatewayBinding",
    "completeCurrentCommandParameterPreparation",
    "createCommandResourceAuthority",
    "inspectAdapterPreparationForTesting",
    "inspectPreparedParameterSnapshotForCommandLifecycle",
    "inspectSealedCommandParameterForTesting",
    "inspectTerminalPreparationRecordForTesting",
    "isActiveCommandRequestGrantIssuer",
    "isReservingCommandRequestGrantIssuer",
    "preparedParameterGatewayReservationMatches",
    "prepareCommandRequestClassificationGrantActivation",
    "prepareCurrentCommandParameter",
    "prepareRequestCoordinatorGatewayBinding",
    "releasePreparedParameterAuthorityGatewayReservation",
    "releaseSealedCommandParameter",
    "releasePendingCommandParameterPreparation",
    "revokeCommandRequestClassificationGrant",
    "reserveCurrentCommandParameterPreparation",
    "reservePreparedParameterAuthorityForCommandGateway",
    "sealCurrentCommandParameter",
    "stageCommandRequestClassificationGrant",
    "takePreparedParameterSnapshot",
  ] as const;
  for (const exportName of forbidden) {
    assert.equal(
      Object.hasOwn(applicationPackage, exportName),
      false,
      exportName,
    );
  }
});

void test("gateway limit defaults and hard maxima accept while every invalid numeric shape rejects without consuming authorities", () => {
  const defaults = Object.freeze({
    maximumAcceptedAttempts: applicationPackage.defaultCommandAttemptCapacity,
    maximumActiveCommands: applicationPackage.defaultActiveCommandCapacity,
    maximumActiveResourceClaims: applicationPackage.defaultCommandClaimCapacity,
    maximumCommandCanonicalBytes:
      applicationPackage.defaultCommandCanonicalByteLimit,
    maximumCurrentParameterBindings:
      applicationPackage.defaultCurrentCommandParameterCapacity,
    maximumRetainedCommandCanonicalBytes:
      applicationPackage.defaultCommandRetainedCanonicalByteCapacity,
    maximumRetainedPreparationReceipts:
      applicationPackage.defaultCommandReceiptCapacity,
    maximumSealedAdapterPreparations:
      applicationPackage.defaultSealedCommandCapacity,
  }) satisfies Readonly<Record<keyof CommandGatewayLimits, number>>;
  const maxima = Object.freeze({
    maximumAcceptedAttempts: applicationPackage.maximumCommandAttemptCapacity,
    maximumActiveCommands: applicationPackage.maximumActiveCommandCapacity,
    maximumActiveResourceClaims: applicationPackage.maximumCommandClaimCapacity,
    maximumCommandCanonicalBytes:
      applicationPackage.maximumCommandCanonicalByteLimit,
    maximumCurrentParameterBindings:
      applicationPackage.maximumCurrentCommandParameterCapacity,
    maximumRetainedCommandCanonicalBytes:
      applicationPackage.maximumCommandRetainedCanonicalByteCapacity,
    maximumRetainedPreparationReceipts:
      applicationPackage.maximumCommandReceiptCapacity,
    maximumSealedAdapterPreparations:
      applicationPackage.maximumSealedCommandCapacity,
  }) satisfies Readonly<Record<keyof CommandGatewayLimits, number>>;

  for (const key of Object.keys(maxima) as (keyof CommandGatewayLimits)[]) {
    assert.equal(Number.isSafeInteger(defaults[key]), true, key);
    assert.ok(defaults[key] > 0, key);
    assert.ok(defaults[key] <= maxima[key], key);
  }

  const defaultParts = gatewayParts();
  const defaultGateway = expectGateway(
    createCommandGateway(gatewayOptions(defaultParts)),
  );
  assert.deepEqual(defaultGateway.snapshot(), {
    acceptedAttempts: 0,
    activeCommands: 0,
    currentParameterBindings: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
    retainedPreparationReceipts: 0,
    resourceClaims: 0,
    sealedAdapterPreparations: 0,
  });
  defaultGateway.dispose();

  const emptyLimitParts = gatewayParts();
  expectGateway(
    createCommandGateway(gatewayOptions(emptyLimitParts, Object.freeze({}))),
  ).dispose();

  const maximumParts = gatewayParts();
  expectGateway(
    createCommandGateway(gatewayOptions(maximumParts, maxima)),
  ).dispose();

  function rejectAndRecover(limits: unknown): void {
    const parts = gatewayParts();
    let rejected: CommandGatewayCreation | undefined;
    assert.doesNotThrow(() => {
      rejected = createCommandGateway({
        ...gatewayOptions(parts),
        limits,
      } as Parameters<typeof createCommandGateway>[0]);
    });
    assert.deepEqual(rejected, {
      ok: false,
      reason: "invalid-gateway-options",
    });
    expectGateway(createCommandGateway(gatewayOptions(parts))).dispose();
  }

  for (const key of Object.keys(maxima) as (keyof CommandGatewayLimits)[]) {
    for (const invalid of [0, -1, 1.5, Number.NaN, maxima[key] + 1]) {
      rejectAndRecover(Object.freeze({ [key]: invalid }));
    }
  }

  rejectAndRecover(Object.freeze({ unexpectedLimit: 1 }));
  rejectAndRecover(Object.freeze({ [Symbol("limit")]: 1 }));

  let getterCalls = 0;
  const accessorLimits = Object.defineProperty({}, "maximumAcceptedAttempts", {
    enumerable: true,
    get(): number {
      getterCalls += 1;
      return 1;
    },
  });
  rejectAndRecover(accessorLimits);
  assert.equal(getterCalls, 0);

  let proxyTrapCalls = 0;
  const proxyLimits = new Proxy(
    {},
    {
      getPrototypeOf(): object {
        proxyTrapCalls += 1;
        throw new Error("private proxy sentinel");
      },
    },
  );
  rejectAndRecover(proxyLimits);
  assert.equal(proxyTrapCalls, 1);
});

void test("gateway composition rejects crossed, wrapped, rewritten, and shadowed coordinator provenance with exact recovery", () => {
  const sharedParameterAuthority = parameterAuthority();
  const firstSharedParts = gatewayParts(context(), sharedParameterAuthority);
  const firstSharedGateway = expectGateway(
    createCommandGateway(gatewayOptions(firstSharedParts)),
  );
  const secondSharedParts = gatewayParts(context(), sharedParameterAuthority);
  assert.deepEqual(createCommandGateway(gatewayOptions(secondSharedParts)), {
    ok: false,
    reason: "invalid-gateway-options",
  });
  firstSharedGateway.dispose();
  assert.deepEqual(createCommandGateway(gatewayOptions(secondSharedParts)), {
    ok: false,
    reason: "invalid-gateway-options",
  });

  const authorityA = parameterAuthority();
  const authorityB = parameterAuthority();
  const partsA = gatewayParts(context(), authorityA);
  const partsB = gatewayParts(context(), authorityB);
  assert.deepEqual(
    createCommandGateway({
      ...gatewayOptions(partsA),
      parameterAuthority: authorityB,
    }),
    { ok: false, reason: "invalid-gateway-options" },
  );
  const recoveredA = expectGateway(
    createCommandGateway(gatewayOptions(partsA)),
  );
  const recoveredB = expectGateway(
    createCommandGateway(gatewayOptions(partsB)),
  );
  recoveredA.dispose();
  recoveredB.dispose();

  const proxyParts = gatewayParts();
  assert.deepEqual(
    createCommandGateway({
      ...gatewayOptions(proxyParts),
      requestCoordinator: new Proxy(proxyParts.requestCoordinator, {}),
    }),
    { ok: false, reason: "invalid-gateway-options" },
  );
  const recoveredFromProxy = expectGateway(
    createCommandGateway(gatewayOptions(proxyParts)),
  );
  assert.equal(Object.isExtensible(proxyParts.requestCoordinator), false);
  assert.equal(
    Reflect.setPrototypeOf(proxyParts.requestCoordinator, Object.prototype),
    false,
  );
  assert.equal(
    Reflect.defineProperty(proxyParts.requestCoordinator, "begin", {
      value: () => undefined,
    }),
    false,
  );
  recoveredFromProxy.dispose();

  const alternatePrototypeParts = gatewayParts();
  const alternatePrototype = Object.create(
    RequestSettlementCoordinator.prototype,
  ) as object;
  assert.equal(
    Reflect.setPrototypeOf(
      alternatePrototypeParts.requestCoordinator,
      alternatePrototype,
    ),
    true,
  );
  assert.deepEqual(
    createCommandGateway(gatewayOptions(alternatePrototypeParts)),
    { ok: false, reason: "invalid-gateway-options" },
  );
  assert.equal(
    Reflect.setPrototypeOf(
      alternatePrototypeParts.requestCoordinator,
      RequestSettlementCoordinator.prototype,
    ),
    true,
  );
  expectGateway(
    createCommandGateway(gatewayOptions(alternatePrototypeParts)),
  ).dispose();

  const shadowParts = gatewayParts();
  assert.equal(
    Reflect.defineProperty(shadowParts.requestCoordinator, "begin", {
      configurable: true,
      value: () => undefined,
    }),
    true,
  );
  assert.deepEqual(createCommandGateway(gatewayOptions(shadowParts)), {
    ok: false,
    reason: "invalid-gateway-options",
  });
  assert.equal(
    Reflect.deleteProperty(shadowParts.requestCoordinator, "begin"),
    true,
  );
  expectGateway(createCommandGateway(gatewayOptions(shadowParts))).dispose();

  const subclassAuthority = parameterAuthority();
  const subclassParts = gatewayParts(context(), subclassAuthority);
  class RewrittenDerivedCoordinator extends RequestSettlementCoordinator {}
  const rewrittenSubclass = new RewrittenDerivedCoordinator({
    parameterAuthority: subclassAuthority,
  });
  assert.equal(
    Reflect.setPrototypeOf(
      rewrittenSubclass,
      RequestSettlementCoordinator.prototype,
    ),
    true,
  );
  assert.deepEqual(
    createCommandGateway({
      ...gatewayOptions(subclassParts),
      requestCoordinator: rewrittenSubclass,
    }),
    { ok: false, reason: "invalid-gateway-options" },
  );
  expectGateway(createCommandGateway(gatewayOptions(subclassParts))).dispose();
});

void test("equal safe summaries cannot exchange review or acknowledgement authority across protected payloads", async () => {
  const sharedContext = context();
  const first = fixture(sharedContext);
  const second = fixture(sharedContext);
  const base = {
    collectionVersionId: "books-v1",
    documentId: "bae-00000000-0000-0000-0000-000000000001",
  } as const;
  const firstParameters = Object.freeze({
    ...base,
    update: Object.freeze({ title: "Protected alpha" }),
  });
  const secondParameters = Object.freeze({
    ...base,
    update: Object.freeze({ title: "Protected beta" }),
  });
  const firstBinding = expectOk(
    await first.gateway.prepareCurrentParameters(firstParameters),
  );
  const secondBinding = expectOk(
    await second.gateway.prepareCurrentParameters(secondParameters),
  );
  const firstStaged = expectOk(
    first.gateway.stage(
      stageInput(
        documentCommand.commandKey,
        firstBinding.binding,
        "equal-summary-alpha",
      ),
    ),
  );
  const secondStaged = expectOk(
    second.gateway.stage(
      stageInput(
        documentCommand.commandKey,
        secondBinding.binding,
        "equal-summary-beta",
      ),
    ),
  );

  assert.deepEqual(
    firstStaged.review.safeTargetSummary,
    secondStaged.review.safeTargetSummary,
  );
  assert.notDeepEqual(
    firstStaged.review.applicationIntent,
    secondStaged.review.applicationIntent,
  );
  assert.notStrictEqual(firstStaged.review, secondStaged.review);
  assert.notStrictEqual(firstStaged.reviewLease, secondStaged.reviewLease);
  assert.deepEqual(
    first.gateway.acknowledge(
      secondStaged.reviewLease,
      ceremonyFor(secondStaged.review),
    ),
    { ok: false, reason: "invalid-review-lease" },
  );
  assert.deepEqual(
    second.gateway.acknowledge(
      firstStaged.reviewLease,
      ceremonyFor(firstStaged.review),
    ),
    { ok: false, reason: "invalid-review-lease" },
  );

  const firstAcknowledged = expectOk(
    first.gateway.acknowledge(
      firstStaged.reviewLease,
      ceremonyFor(firstStaged.review),
    ),
  );
  const secondAcknowledged = expectOk(
    second.gateway.acknowledge(
      secondStaged.reviewLease,
      ceremonyFor(secondStaged.review),
    ),
  );
  assert.notStrictEqual(
    firstAcknowledged.acknowledgementLease,
    secondAcknowledged.acknowledgementLease,
  );
  assert.deepEqual(
    first.gateway.sealForAdapterPreparation(
      secondAcknowledged.acknowledgementLease,
    ),
    { ok: false, reason: "invalid-acknowledgement-lease" },
  );
  assert.deepEqual(
    second.gateway.sealForAdapterPreparation(
      firstAcknowledged.acknowledgementLease,
    ),
    { ok: false, reason: "invalid-acknowledgement-lease" },
  );

  expectOk(first.gateway.cancel(firstStaged.cancellationLease));
  expectOk(second.gateway.cancel(secondStaged.cancellationLease));
  first.gateway.dispose();
  second.gateway.dispose();
});

void test("gateway resource claims serialize transaction close in both orders and preserve independent document work", async () => {
  const boundContext = context({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("8"))),
      id: transactionId,
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const boundUpdate: CommandCase = Object.freeze({
    ...documentCommand,
    context: boundContext,
    parameters: Object.freeze({
      collectionVersionId: "books-v1",
      documentId: "bae-00000000-0000-0000-0000-000000000009",
      update: Object.freeze({ title: "Bound update" }),
    }),
  });
  const boundCommit: CommandCase = Object.freeze({
    ...mustAt(commandCases, 1),
    context: boundContext,
  });

  const transactionOrderings = Object.freeze([
    Object.freeze([boundUpdate, boundCommit] as const),
    Object.freeze([boundCommit, boundUpdate] as const),
  ]);
  for (const [ordinal, ordering] of transactionOrderings.entries()) {
    const firstCommand = mustAt(ordering, 0);
    const secondCommand = mustAt(ordering, 1);
    const selected = fixture(boundContext);
    const first = await prepareAndStage(
      selected,
      firstCommand,
      `transaction-order-${String(ordinal)}-first`,
    );
    const secondParameters = expectOk(
      await selected.gateway.prepareCurrentParameters(secondCommand.parameters),
    );
    const secondInput = stageInput(
      secondCommand.commandKey,
      secondParameters.binding,
      `transaction-order-${String(ordinal)}-second`,
    );

    assert.deepEqual(selected.gateway.stage(secondInput), {
      ok: false,
      reason: "concurrency-occupied",
    });
    assert.equal(
      selected.gateway.snapshot().resourceClaims,
      firstCommand.commandKey === "defradb.document.update-one" ? 3 : 1,
    );

    expectOk(selected.gateway.cancel(first.cancellationLease));
    assert.equal(selected.gateway.snapshot().resourceClaims, 0);
    assert.equal(selected.gateway.snapshot().currentParameterBindings, 1);
    const second = expectOk(selected.gateway.stage(secondInput));
    assert.equal(
      selected.gateway.snapshot().resourceClaims,
      secondCommand.commandKey === "defradb.document.update-one" ? 3 : 1,
    );
    expectOk(selected.gateway.cancel(second.cancellationLease));
    expectOk(
      selected.gateway.releasePreparationReceipt(first.preparationRecordHandle),
    );
    expectOk(
      selected.gateway.releasePreparationReceipt(
        second.preparationRecordHandle,
      ),
    );
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 2,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 0,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
  }

  const coexist = fixture();
  const firstDocument = await prepareAndStage(
    coexist,
    documentCommand,
    "different-document-first",
  );
  const secondDocument = await prepareAndStage(
    coexist,
    Object.freeze({
      ...documentCommand,
      parameters: Object.freeze({
        collectionVersionId: "books-v1",
        documentId: "bae-00000000-0000-0000-0000-000000000002",
        update: Object.freeze({ title: "Independent document" }),
      }),
    }),
    "different-document-second",
  );
  assert.equal(coexist.gateway.snapshot().activeCommands, 2);
  assert.equal(coexist.gateway.snapshot().resourceClaims, 4);
  expectOk(coexist.gateway.cancel(firstDocument.cancellationLease));
  assert.equal(coexist.gateway.snapshot().resourceClaims, 2);
  expectOk(coexist.gateway.cancel(secondDocument.cancellationLease));
  expectOk(
    coexist.gateway.releasePreparationReceipt(
      firstDocument.preparationRecordHandle,
    ),
  );
  expectOk(
    coexist.gateway.releasePreparationReceipt(
      secondDocument.preparationRecordHandle,
    ),
  );
  assert.deepEqual(coexist.gateway.snapshot(), {
    acceptedAttempts: 2,
    activeCommands: 0,
    currentParameterBindings: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
    retainedPreparationReceipts: 0,
    resourceClaims: 0,
    sealedAdapterPreparations: 0,
  });
});

void test("gateway resource claims conflict for one NAC authority, process, and key while equal remote IDs remain node-scoped", async () => {
  const nacAlternate: CommandCase = Object.freeze({
    ...mustAt(commandCases, 3),
    parameters: Object.freeze({
      actorDid: "did:example:second-synthetic-actor",
      relation: "admin",
    }),
  });
  const keyReveal: CommandCase = Object.freeze({
    ...mustAt(commandCases, 6),
    parameters: Object.freeze({ keyHandle: "key-a", purpose: "reveal" }),
    phrase: "REVEAL KEY key-a",
  });
  const conflictCases = Object.freeze([
    Object.freeze({
      context: context(),
      first: mustAt(commandCases, 3),
      second: nacAlternate,
    }),
    Object.freeze({
      context: context({ runtime: "local-companion" }),
      first: mustAt(commandCases, 4),
      second: mustAt(commandCases, 5),
    }),
    Object.freeze({
      context: context({ runtime: "local-companion" }),
      first: mustAt(commandCases, 6),
      second: keyReveal,
    }),
  ]);

  for (const [ordinal, selectedCase] of conflictCases.entries()) {
    const selected = fixture(selectedCase.context);
    const first = await prepareAndStage(
      selected,
      selectedCase.first,
      `singleton-resource-${String(ordinal)}-first`,
    );
    const secondParameters = expectOk(
      await selected.gateway.prepareCurrentParameters(
        selectedCase.second.parameters,
      ),
    );
    const secondInput = stageInput(
      selectedCase.second.commandKey,
      secondParameters.binding,
      `singleton-resource-${String(ordinal)}-second`,
    );
    assert.deepEqual(selected.gateway.stage(secondInput), {
      ok: false,
      reason: "concurrency-occupied",
    });
    assert.equal(selected.gateway.snapshot().resourceClaims, 1);
    expectOk(selected.gateway.cancel(first.cancellationLease));
    const second = expectOk(selected.gateway.stage(secondInput));
    assert.equal(selected.gateway.snapshot().resourceClaims, 1);
    expectOk(selected.gateway.cancel(second.cancellationLease));
    expectOk(
      selected.gateway.releasePreparationReceipt(first.preparationRecordHandle),
    );
    expectOk(
      selected.gateway.releasePreparationReceipt(
        second.preparationRecordHandle,
      ),
    );
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 2,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 0,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
  }

  const firstNode = fixture(
    context({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("1"))),
        source,
      ),
    }),
  );
  const secondNode = fixture(
    context({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("9"))),
        source,
      ),
    }),
  );
  const firstNodeCommand = await prepareAndStage(
    firstNode,
    documentCommand,
    "node-scope-first",
  );
  const secondNodeCommand = await prepareAndStage(
    secondNode,
    documentCommand,
    "node-scope-second",
  );
  assert.deepEqual(
    firstNodeCommand.review.target,
    secondNodeCommand.review.target,
  );
  assert.equal(firstNode.gateway.snapshot().resourceClaims, 2);
  assert.equal(secondNode.gateway.snapshot().resourceClaims, 2);
  expectOk(firstNode.gateway.cancel(firstNodeCommand.cancellationLease));
  expectOk(secondNode.gateway.cancel(secondNodeCommand.cancellationLease));
  expectOk(
    firstNode.gateway.releasePreparationReceipt(
      firstNodeCommand.preparationRecordHandle,
    ),
  );
  expectOk(
    secondNode.gateway.releasePreparationReceipt(
      secondNodeCommand.preparationRecordHandle,
    ),
  );
  assert.equal(firstNode.gateway.snapshot().retainedPreparationReceipts, 0);
  assert.equal(secondNode.gateway.snapshot().retainedPreparationReceipts, 0);
  assert.equal(firstNode.gateway.snapshot().resourceClaims, 0);
  assert.equal(secondNode.gateway.snapshot().resourceClaims, 0);
});

void test("every authority and parameter invalidation has one exact winner against seal in both orders", async () => {
  const invalidations = Object.freeze([
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(selected.current.controller.clear().ok, true);
      },
      label: "context-clear",
      reason: "context-cleared",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(
          selected.current.controller.publish(
            context({ revision: must(parseContextRevision(2)) }),
          ).ok,
          true,
        );
      },
      label: "context-replace",
      reason: "context-replaced",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(
          selected.current.controller.publish(selected.context).ok,
          true,
        );
      },
      label: "context-republish",
      reason: "context-republished",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(selected.deployment.controller.clear().ok, true);
      },
      label: "deployment-clear",
      reason: "deployment-cleared",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(
          selected.deployment.controller.publish("unlocked").ok,
          true,
        );
      },
      label: "deployment-replace",
      reason: "deployment-replaced",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        assert.equal(selected.capability.controller.clear().ok, true);
      },
      label: "capability-clear",
      reason: "capability-cleared",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        publishSupportedCapabilities(selected.capability, selected.publication);
      },
      label: "capability-replace",
      reason: "capability-replaced",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        selected.parameterAuthority.releaseContext(selected.context);
      },
      label: "parameter-release",
      reason: "parameter-released",
    }),
    Object.freeze({
      invalidate(selected: GatewayFixture): void {
        selected.parameterAuthority.dispose();
      },
      label: "parameter-dispose",
      reason: "parameter-authority-disposed",
    }),
  ] as const);

  const assertTerminalAccounting = (selected: GatewayFixture): void => {
    assert.deepEqual(selected.gateway.snapshot(), {
      acceptedAttempts: 1,
      activeCommands: 0,
      currentParameterBindings: 0,
      disposed: false,
      retainedCanonicalBytes: 0,
      retainedPreparationReceipts: 1,
      resourceClaims: 0,
      sealedAdapterPreparations: 0,
    });
  };

  for (const invalidation of invalidations) {
    const revokeFirst = fixture();
    const staged = await prepareAndStage(
      revokeFirst,
      documentCommand,
      `${invalidation.label}-before-seal`,
    );
    const acknowledged = expectOk(
      revokeFirst.gateway.acknowledge(
        staged.reviewLease,
        ceremonyFor(staged.review),
      ),
    );
    assert.equal(revokeFirst.gateway.snapshot().resourceClaims, 2);
    assert.ok(revokeFirst.gateway.snapshot().retainedCanonicalBytes > 0);
    assert.equal(
      inspectAdapterPreparationForTesting(
        revokeFirst.gateway,
        acknowledged.acknowledgementLease,
      ),
      null,
    );

    invalidation.invalidate(revokeFirst);
    assert.deepEqual(
      revokeFirst.gateway.sealForAdapterPreparation(
        acknowledged.acknowledgementLease,
      ),
      { ok: false, reason: "invalid-acknowledgement-lease" },
    );
    assert.equal(
      expectOk(
        revokeFirst.gateway.snapshotPreparationReceipt(
          staged.preparationRecordHandle,
        ),
      ).receipt.terminationReason,
      invalidation.reason,
    );
    assertTerminalAccounting(revokeFirst);
    expectOk(
      revokeFirst.gateway.releasePreparationReceipt(
        staged.preparationRecordHandle,
      ),
    );
    assert.equal(revokeFirst.gateway.snapshot().retainedPreparationReceipts, 0);

    const sealFirst = fixture();
    const stagedForSeal = await prepareAndStage(
      sealFirst,
      documentCommand,
      `${invalidation.label}-after-seal`,
    );
    const acknowledgedForSeal = expectOk(
      sealFirst.gateway.acknowledge(
        stagedForSeal.reviewLease,
        ceremonyFor(stagedForSeal.review),
      ),
    );
    assert.equal(
      inspectAdapterPreparationForTesting(
        sealFirst.gateway,
        acknowledgedForSeal.acknowledgementLease,
      ),
      null,
    );
    const sealed = expectOk(
      sealFirst.gateway.sealForAdapterPreparation(
        acknowledgedForSeal.acknowledgementLease,
      ),
    );
    assert.deepEqual(
      inspectAdapterPreparationForTesting(
        sealFirst.gateway,
        sealed.adapterPreparationLease,
      ),
      {
        grantSealed: true,
        parameterSnapshotPresent: true,
        requestNotAdmitted: true,
      },
    );
    const sealedSnapshot = sealFirst.gateway.snapshot();
    assert.equal(sealedSnapshot.activeCommands, 1);
    assert.equal(sealedSnapshot.currentParameterBindings, 0);
    assert.ok(sealedSnapshot.retainedCanonicalBytes > 0);
    assert.equal(sealedSnapshot.resourceClaims, 2);
    assert.equal(sealedSnapshot.sealedAdapterPreparations, 1);

    invalidation.invalidate(sealFirst);
    assert.equal(
      expectOk(
        sealFirst.gateway.snapshotPreparationReceipt(
          stagedForSeal.preparationRecordHandle,
        ),
      ).receipt.terminationReason,
      invalidation.reason,
    );
    assert.equal(
      inspectAdapterPreparationForTesting(
        sealFirst.gateway,
        sealed.adapterPreparationLease,
      ),
      null,
    );
    assert.deepEqual(
      sealFirst.gateway.cancel(stagedForSeal.cancellationLease),
      { ok: false, reason: "invalid-cancellation-lease" },
    );
    assertTerminalAccounting(sealFirst);
    expectOk(
      sealFirst.gateway.releasePreparationReceipt(
        stagedForSeal.preparationRecordHandle,
      ),
    );
    assert.equal(sealFirst.gateway.snapshot().retainedPreparationReceipts, 0);
  }
});

void test("gateway stage preserves every capability and deployment authority decision", async () => {
  const scenarios = Object.freeze([
    Object.freeze({
      capability: "supported",
      deployment: "unlocked",
      label: "supported",
      reason: null,
    }),
    Object.freeze({
      capability: "unsupported",
      deployment: "unlocked",
      label: "unsupported",
      reason: "capability-unsupported",
    }),
    Object.freeze({
      capability: "unknown",
      deployment: "unlocked",
      label: "unknown",
      reason: "capability-unknown",
    }),
    Object.freeze({
      capability: "stale",
      deployment: "unlocked",
      label: "stale",
      reason: "capability-stale",
    }),
    Object.freeze({
      capability: "not-authorized-to-inspect",
      deployment: "unlocked",
      label: "inspection-denied",
      reason: "capability-inspection-denied",
    }),
    Object.freeze({
      capability: "error",
      deployment: "unlocked",
      label: "error",
      reason: "capability-error",
    }),
    Object.freeze({
      capability: "missing-snapshot",
      deployment: "unlocked",
      label: "missing-snapshot",
      reason: "capability-missing",
    }),
    Object.freeze({
      capability: "context-mismatch",
      deployment: "unlocked",
      label: "context-mismatch",
      reason: "capability-authority-mismatch",
    }),
    Object.freeze({
      capability: "supported",
      deployment: "missing",
      label: "deployment-missing",
      reason: "deployment-policy-missing",
    }),
    Object.freeze({
      capability: "supported",
      deployment: "locked",
      label: "deployment-locked",
      reason: "deployment-policy-locked",
    }),
  ] as const);

  for (const scenario of scenarios) {
    const selectedContext = context();
    const current = createCurrentContextAuthority();
    const publishedCurrent = current.controller.publish(selectedContext);
    if (!publishedCurrent.ok) assert.fail("expected context publication");

    const deployment = createDeploymentPolicyAuthority();
    if (scenario.deployment !== "missing") {
      assert.equal(deployment.controller.publish(scenario.deployment).ok, true);
    }

    const capability = createCommandCapabilityAuthority();
    if (scenario.capability !== "missing-snapshot") {
      let capabilityContext = publishedCurrent.publication;
      if (scenario.capability === "context-mismatch") {
        const foreignCurrent = createCurrentContextAuthority();
        const foreignPublication = foreignCurrent.controller.publish(
          context({
            nodeIdentity: evidence.known(
              must(parseNodeIdentityFingerprint(digest("7"))),
              source,
            ),
          }),
        );
        if (!foreignPublication.ok) {
          assert.fail("expected foreign context publication");
        }
        capabilityContext = foreignPublication.publication;
      }

      let selectedState: CommandCapabilityDecisionState = "supported";
      switch (scenario.capability) {
        case "error":
        case "not-authorized-to-inspect":
        case "stale":
        case "unknown":
        case "unsupported":
          selectedState = scenario.capability;
          break;
        case "context-mismatch":
        case "supported":
          break;
      }
      const decisions = commandCatalog.map((definition) =>
        Object.freeze({
          capabilityId: definition.capabilityId,
          commandKey: definition.commandKey,
          state:
            definition.commandKey === documentCommand.commandKey
              ? selectedState
              : ("supported" as const),
        }),
      );
      assert.equal(
        capability.controller.publishCapabilitySnapshot({
          contextPublication: capabilityContext,
          decisions,
          revision: commandCapabilitySnapshotRevision,
        }).ok,
        true,
      );
    }

    const selectedParameters = parameterAuthority();
    const coordinator = new RequestSettlementCoordinator({
      parameterAuthority: selectedParameters,
    });
    const gateway = expectGateway(
      createCommandGateway({
        capabilityVerifier: capability.verifier,
        currentContext: current.reader,
        deploymentPolicy: deployment.reader,
        parameterAuthority: selectedParameters,
        requestCoordinator: coordinator,
      }),
    );
    const prepared = expectOk(
      await gateway.prepareCurrentParameters(documentCommand.parameters),
    );
    const result = gateway.stage(
      stageInput(
        documentCommand.commandKey,
        prepared.binding,
        `authority-decision-${scenario.label}`,
      ),
    );

    if (scenario.reason === null) {
      const staged = expectOk(result);
      assert.equal(gateway.snapshot().acceptedAttempts, 1);
      assert.equal(gateway.snapshot().currentParameterBindings, 0);
      assert.equal(gateway.snapshot().resourceClaims, 2);
      expectOk(gateway.cancel(staged.cancellationLease));
      expectOk(
        gateway.releasePreparationReceipt(staged.preparationRecordHandle),
      );
      assert.equal(gateway.snapshot().retainedCanonicalBytes, 0);
      assert.equal(gateway.snapshot().resourceClaims, 0);
    } else {
      assert.deepEqual(result, { ok: false, reason: scenario.reason });
      const rejected = gateway.snapshot();
      assert.equal(rejected.acceptedAttempts, 0);
      assert.equal(rejected.activeCommands, 0);
      assert.equal(rejected.currentParameterBindings, 1);
      assert.ok(rejected.retainedCanonicalBytes > 0);
      assert.equal(rejected.retainedPreparationReceipts, 0);
      assert.equal(rejected.resourceClaims, 0);
      assert.equal(rejected.sealedAdapterPreparations, 0);
      expectOk(gateway.releaseCurrentParameters(prepared.binding));
      assert.deepEqual(gateway.snapshot(), {
        acceptedAttempts: 0,
        activeCommands: 0,
        currentParameterBindings: 0,
        disposed: false,
        retainedCanonicalBytes: 0,
        retainedPreparationReceipts: 0,
        resourceClaims: 0,
        sealedAdapterPreparations: 0,
      });
    }
    gateway.dispose();
  }
});
