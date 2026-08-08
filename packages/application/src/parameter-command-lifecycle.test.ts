import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import {
  createContextSnapshot,
  evidence,
  parseActorFingerprint,
  parseApiContractRevision,
  parseCapabilityContractRevision,
  parseCapabilityProfileFingerprint,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseIsoInstant,
  parseNacAuthorityFingerprint,
  parseNodeIdentityFingerprint,
  parseNodeProfileKey,
  parseProfileLabel,
  type ContextSnapshot,
  type ContextSnapshotInput,
  type EvidenceSource,
  type ParseResult,
} from "@defrastudio/domain";

import * as applicationPackage from "./index.ts";
import {
  createCurrentContextAuthority,
  type CurrentContextPublication,
} from "./command-authorities.ts";
import {
  commitPreparedParameterAuthorityForCommandGateway,
  commitSealedCommandParameterSuccessor,
  disposeParameterLifecycleOwner,
  inspectCurrentCommandParameter,
  inspectSealedCommandParameterForTesting,
  maximumParameterLifecycleAssociations,
  prepareCurrentCommandParameter,
  releaseCurrentCommandParameter,
  releasePreparedParameterAuthorityGatewayReservation,
  releaseSealedCommandParameter,
  releaseSealedCommandParameterSuccessorReservation,
  reservePreparedParameterAuthorityForCommandGateway,
  reserveSealedCommandParameterSuccessor,
  sealCurrentCommandParameter,
  type CurrentCommandParameter,
  type ParameterGatewayLifecycleDispatcher,
  type ParameterGatewayPort,
  type ParameterLifecycleHandle,
  type ParameterLifecycleReason,
  type ParameterSuccessorReservation,
  type ParameterSuccessorPort,
  type SealedCommandParameter,
} from "./parameter-command-lifecycle.ts";
import {
  createPreparedParameterAuthority,
  initializeSha256Service,
  validatePreparedParameterIdentity,
  type PreparedParameterAuthority,
  type PreparedParameterIdentity,
  type ParameterPreparationResult,
  type Sha256Port,
  type Sha256Service,
} from "./parameter-identity.ts";

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

function fingerprint(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const observedAt = must(parseIsoInstant("2026-08-04T12:34:56.789Z"));
const evidenceSource: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt,
  provenance: "reported",
});

function context(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  return createContextSnapshot({
    actor: {
      fingerprint: must(parseActorFingerprint(fingerprint("a"))),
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
      must(parseCapabilityProfileFingerprint(fingerprint("b"))),
      evidenceSource,
    ),
    credential: {
      fingerprint: must(parseCredentialFingerprint(fingerprint("c"))),
      kind: "bound",
    },
    dacAuthority: evidence.known(
      {
        backend: "local",
        fingerprint: must(parseDacAuthorityFingerprint(fingerprint("d"))),
      },
      evidenceSource,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(fingerprint("e"))),
      evidenceSource,
    ),
    instanceId: must(parseContextInstanceId("context-a")),
    mutationPolicy: "reviewed-mutations",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(fingerprint("f"))),
        status: "enabled",
      },
      evidenceSource,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(fingerprint("1"))),
      evidenceSource,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Local node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
    ...overrides,
  });
}

const nodeSha256Port: Sha256Port = Object.freeze({
  digest(input: Uint8Array): Promise<Uint8Array> {
    return Promise.resolve(
      new Uint8Array(createHash("sha256").update(input).digest()),
    );
  },
});

async function service(
  port: Sha256Port = nodeSha256Port,
): Promise<Sha256Service> {
  const initialized = await initializeSha256Service(port);
  assert.equal(initialized.ok, true);
  return initialized.service;
}

async function authority(
  port: Sha256Port = nodeSha256Port,
): Promise<PreparedParameterAuthority> {
  const created = createPreparedParameterAuthority(await service(port));
  assert.equal(created.ok, true);
  return created.authority;
}

interface Notification {
  readonly handle: ParameterLifecycleHandle;
  readonly reason: ParameterLifecycleReason;
}

function dispatcher(
  notifications: Notification[],
  effect?: (
    handle: ParameterLifecycleHandle,
    reason: ParameterLifecycleReason,
  ) => void,
): ParameterGatewayLifecycleDispatcher {
  return Object.freeze({
    revoke(
      handle: ParameterLifecycleHandle,
      reason: ParameterLifecycleReason,
    ): void {
      notifications.push(Object.freeze({ handle, reason }));
      effect?.(handle, reason);
    },
  });
}

function register(
  selectedAuthority: PreparedParameterAuthority,
  selectedDispatcher: ParameterGatewayLifecycleDispatcher,
): ParameterGatewayPort {
  const reserved = reservePreparedParameterAuthorityForCommandGateway(
    selectedAuthority,
    selectedDispatcher,
  );
  assert.equal(reserved.ok, true);
  const committed = commitPreparedParameterAuthorityForCommandGateway(
    reserved.registration,
  );
  assert.equal(committed.ok, true);
  return committed.port;
}

function publishCurrentContext(
  selectedContext: ContextSnapshot,
): CurrentContextPublication {
  const authority = createCurrentContextAuthority();
  const published = authority.controller.publish(selectedContext);
  assert.equal(published.ok, true);
  return published.publication;
}

async function currentParameter(
  port: ParameterGatewayPort,
  selectedContext: ContextSnapshot,
  publication: CurrentContextPublication,
  value: unknown,
): Promise<
  Readonly<{
    readonly handle: CurrentCommandParameter;
    readonly lifecycle: ParameterLifecycleHandle;
  }>
> {
  const prepared = await prepareCurrentCommandParameter(
    port,
    selectedContext,
    publication,
    value,
  );
  assert.equal(prepared.ok, true);
  return Object.freeze({
    handle: prepared.handle,
    lifecycle: prepared.lifecycle,
  });
}

function seal(
  port: ParameterGatewayPort,
  handle: CurrentCommandParameter,
  selectedContext: ContextSnapshot,
  publication: CurrentContextPublication,
): SealedCommandParameter {
  const result = sealCurrentCommandParameter(
    port,
    handle,
    selectedContext,
    publication,
  );
  assert.equal(result.ok, true);
  return result.sealed;
}

void test("gateway registration authenticates, rolls back, and stays permanently exclusive after commit", async () => {
  const selectedAuthority = await authority();
  const notifications: Notification[] = [];
  let authorityTrapCalls = 0;
  const proxy = new Proxy(selectedAuthority, {
    get() {
      authorityTrapCalls += 1;
      throw new Error("must-not-read-authority");
    },
  });
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      proxy,
      dispatcher(notifications),
    ),
    { ok: false, reason: "invalid-parameter-authority" },
  );
  assert.equal(authorityTrapCalls, 0);

  const invalidDispatcher = Object.defineProperty({}, "revoke", {
    enumerable: true,
    get() {
      throw new Error("must-not-escape");
    },
  });
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      selectedAuthority,
      invalidDispatcher,
    ),
    { ok: false, reason: "invalid-lifecycle-dispatcher" },
  );

  const first = reservePreparedParameterAuthorityForCommandGateway(
    selectedAuthority,
    dispatcher(notifications),
  );
  assert.equal(first.ok, true);
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      selectedAuthority,
      dispatcher(notifications),
    ),
    { ok: false, reason: "parameter-authority-occupied" },
  );
  assert.equal(
    releasePreparedParameterAuthorityGatewayReservation(first.registration),
    true,
  );
  assert.equal(
    releasePreparedParameterAuthorityGatewayReservation(first.registration),
    false,
  );

  const second = reservePreparedParameterAuthorityForCommandGateway(
    selectedAuthority,
    dispatcher(notifications),
  );
  assert.equal(second.ok, true);
  const copied = Object.freeze({ ...second.registration });
  assert.deepEqual(commitPreparedParameterAuthorityForCommandGateway(copied), {
    ok: false,
    reason: "invalid-registration",
  });
  const committed = commitPreparedParameterAuthorityForCommandGateway(
    second.registration,
  );
  assert.equal(committed.ok, true);
  assert.deepEqual(
    commitPreparedParameterAuthorityForCommandGateway(second.registration),
    { ok: false, reason: "invalid-registration" },
  );
  selectedAuthority.dispose();
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      selectedAuthority,
      dispatcher(notifications),
    ),
    { ok: false, reason: "parameter-authority-disposed" },
  );
});

void test("gateway registration revalidates exclusivity and disposal after hostile dispatcher reflection", async () => {
  const reentrantAuthority = await authority();
  let nestedPort: ParameterGatewayPort | null = null;
  let reentered = false;
  const reentrantDispatcher = new Proxy(dispatcher([]), {
    getPrototypeOf(target) {
      if (!reentered) {
        reentered = true;
        const nested = reservePreparedParameterAuthorityForCommandGateway(
          reentrantAuthority,
          dispatcher([]),
        );
        assert.equal(nested.ok, true);
        const committed = commitPreparedParameterAuthorityForCommandGateway(
          nested.registration,
        );
        assert.equal(committed.ok, true);
        nestedPort = committed.port;
      }
      return Reflect.getPrototypeOf(target);
    },
  });
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      reentrantAuthority,
      reentrantDispatcher,
    ),
    { ok: false, reason: "parameter-authority-occupied" },
  );
  assert.equal(reentered, true);
  assert.ok(nestedPort);

  const disposedAuthority = await authority();
  let disposedDuringCapture = false;
  const disposingDispatcher = new Proxy(dispatcher([]), {
    getPrototypeOf(target) {
      if (!disposedDuringCapture) {
        disposedDuringCapture = true;
        disposedAuthority.dispose();
      }
      return Reflect.getPrototypeOf(target);
    },
  });
  assert.deepEqual(
    reservePreparedParameterAuthorityForCommandGateway(
      disposedAuthority,
      disposingDispatcher,
    ),
    { ok: false, reason: "parameter-authority-disposed" },
  );
});

void test("only an exact publication-bound internal handle can inspect, release, or seal", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const port = register(selectedAuthority, dispatcher([]));
  const rawBeforePublication = await selectedAuthority.prepare(
    selectedContext,
    { raw: "prepublication" },
  );
  assert.equal(rawBeforePublication.ok, true);
  assert.deepEqual(
    await prepareCurrentCommandParameter(
      port,
      selectedContext,
      Object.freeze({}),
      { forged: true },
    ),
    { ok: false, reason: "invalid-publication" },
  );

  const contextAuthority = createCurrentContextAuthority();
  const firstPublished = contextAuthority.controller.publish(selectedContext);
  assert.equal(firstPublished.ok, true);
  const firstPublication = firstPublished.publication;
  const original = { nested: { value: "before" } };
  const prepared = await currentParameter(
    port,
    selectedContext,
    firstPublication,
    original,
  );
  original.nested.value = "after";

  const inspection = inspectCurrentCommandParameter(
    port,
    prepared.handle,
    selectedContext,
    firstPublication,
  );
  assert.equal(inspection.ok, true);
  assert.deepEqual(inspection.snapshot, { nested: { value: "before" } });
  assert.equal(Object.isFrozen(inspection.snapshot), true);
  const repeatedInspection = inspectCurrentCommandParameter(
    port,
    prepared.handle,
    selectedContext,
    firstPublication,
  );
  assert.equal(repeatedInspection.ok, true);
  assert.equal(repeatedInspection.identity, inspection.identity);
  assert.equal(
    validatePreparedParameterIdentity(
      selectedAuthority,
      inspection.identity,
      selectedContext,
    ).ok,
    true,
  );

  const republished = contextAuthority.controller.publish(selectedContext);
  assert.equal(republished.ok, true);
  assert.deepEqual(
    inspectCurrentCommandParameter(
      port,
      prepared.handle,
      selectedContext,
      firstPublication,
    ),
    { ok: false, reason: "invalid-publication" },
  );
  assert.deepEqual(
    inspectCurrentCommandParameter(
      port,
      prepared.handle,
      selectedContext,
      republished.publication,
    ),
    { ok: false, reason: "stale-current-parameter" },
  );

  assert.deepEqual(
    inspectCurrentCommandParameter(
      port,
      rawBeforePublication.identity,
      selectedContext,
      republished.publication,
    ),
    { ok: false, reason: "invalid-current-parameter" },
  );
  assert.deepEqual(
    sealCurrentCommandParameter(
      port,
      rawBeforePublication.identity,
      selectedContext,
      republished.publication,
    ),
    { ok: false, reason: "invalid-current-parameter" },
  );
  assert.equal(
    releaseCurrentCommandParameter(port, rawBeforePublication.identity)
      .released,
    false,
  );
  assert.equal(
    selectedAuthority.release(rawBeforePublication.identity, selectedContext)
      .ok,
    true,
  );
  assert.deepEqual(releaseCurrentCommandParameter(port, prepared.handle), {
    released: true,
  });
  assert.deepEqual(
    validatePreparedParameterIdentity(
      selectedAuthority,
      inspection.identity,
      selectedContext,
    ),
    { ok: false, reason: "identity-released" },
  );
  assert.deepEqual(releaseCurrentCommandParameter(port, prepared.handle), {
    released: false,
  });
});

void test("seal removes live authority accounting while releaseContext still revokes the sealed owner", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const notifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(notifications));
  const publication = publishCurrentContext(selectedContext);
  const prepared = await currentParameter(port, selectedContext, publication, {
    command: "sealed",
  });
  const liveInspection = inspectCurrentCommandParameter(
    port,
    prepared.handle,
    selectedContext,
    publication,
  );
  assert.equal(liveInspection.ok, true);
  const before = selectedAuthority.snapshot();
  assert.equal(before.activeIdentities, 1);
  const sealed = seal(port, prepared.handle, selectedContext, publication);
  assert.deepEqual(
    inspectCurrentCommandParameter(
      port,
      prepared.handle,
      selectedContext,
      publication,
    ),
    { ok: false, reason: "invalid-current-parameter" },
  );
  assert.deepEqual(
    validatePreparedParameterIdentity(
      selectedAuthority,
      liveInspection.identity,
      selectedContext,
    ),
    { ok: false, reason: "identity-released" },
  );
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
  assert.ok(inspectSealedCommandParameterForTesting(port, sealed));

  assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  assert.deepEqual(notifications, [
    { handle: prepared.lifecycle, reason: "parameter-released" },
  ]);
  assert.equal(inspectSealedCommandParameterForTesting(port, sealed), null);
  assert.deepEqual(releaseSealedCommandParameter(port, sealed), {
    released: false,
  });
});

void test("a canonical null snapshot transfers without aliasing the absent-snapshot sentinel", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const port = register(selectedAuthority, dispatcher([]));
  const publication = publishCurrentContext(selectedContext);
  const prepared = await currentParameter(
    port,
    selectedContext,
    publication,
    null,
  );
  const inspection = inspectCurrentCommandParameter(
    port,
    prepared.handle,
    selectedContext,
    publication,
  );
  assert.equal(inspection.ok, true);
  assert.equal(inspection.snapshot, null);
  const sealed = seal(port, prepared.handle, selectedContext, publication);
  assert.ok(inspectSealedCommandParameterForTesting(port, sealed));
  assert.deepEqual(releaseSealedCommandParameter(port, sealed), {
    released: true,
  });
});

void test("sealed-only authority disposal reports zero while recording lifecycle revocation", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const notifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(notifications));
  const publication = publishCurrentContext(selectedContext);
  const prepared = await currentParameter(port, selectedContext, publication, {
    command: "dispose-sealed",
  });
  const sealed = seal(port, prepared.handle, selectedContext, publication);

  assert.deepEqual(selectedAuthority.dispose(), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  assert.deepEqual(notifications, [
    {
      handle: prepared.lifecycle,
      reason: "parameter-authority-disposed",
    },
  ]);
  assert.equal(inspectSealedCommandParameterForTesting(port, sealed), null);
});

void test("mixed releaseContext counts only live-map identities and revokes every association once", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const notifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(notifications));
  const publication = publishCurrentContext(selectedContext);
  const live = await currentParameter(port, selectedContext, publication, {
    state: "live",
  });
  const sealedSource = await currentParameter(
    port,
    selectedContext,
    publication,
    { state: "sealed" },
  );
  const sealed = seal(port, sealedSource.handle, selectedContext, publication);
  const raw = await selectedAuthority.prepare(selectedContext, {
    state: "raw",
  });
  assert.equal(raw.ok, true);
  const liveInspection = inspectCurrentCommandParameter(
    port,
    live.handle,
    selectedContext,
    publication,
  );
  assert.equal(liveInspection.ok, true);
  const expectedBytes =
    raw.identity.canonicalByteLength +
    liveInspection.metadata.canonicalByteLength;

  const released = selectedAuthority.releaseContext(selectedContext);
  assert.equal(released.releasedIdentities, 2);
  assert.equal(released.releasedCanonicalBytes, expectedBytes);
  assert.deepEqual(
    new Set(notifications.map((entry) => entry.handle)),
    new Set([live.lifecycle, sealedSource.lifecycle]),
  );
  assert.deepEqual(releaseCurrentCommandParameter(port, live.handle), {
    released: false,
  });
  assert.deepEqual(releaseSealedCommandParameter(port, sealed), {
    released: false,
  });
});

void test("the independent association registry rejects exactly beyond its hard ceiling", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const port = register(selectedAuthority, dispatcher([]));
  const publication = publishCurrentContext(selectedContext);

  for (
    let index = 0;
    index < maximumParameterLifecycleAssociations;
    index += 1
  ) {
    const prepared = await currentParameter(
      port,
      selectedContext,
      publication,
      { bounded: true },
    );
    seal(port, prepared.handle, selectedContext, publication);
  }
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
  assert.deepEqual(
    await prepareCurrentCommandParameter(port, selectedContext, publication, {
      over: true,
    }),
    { ok: false, reason: "association-capacity-exhausted" },
  );
  assert.deepEqual(disposeParameterLifecycleOwner(port), {
    releasedAssociations: maximumParameterLifecycleAssociations,
  });
});

void test("dispose snapshots its worklist and contains throwing reentrant dispatchers without skips", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const publication = publishCurrentContext(selectedContext);
  const notifications: Notification[] = [];
  const currentByLifecycle = new Map<
    ParameterLifecycleHandle,
    CurrentCommandParameter
  >();
  const sealedByLifecycle = new Map<
    ParameterLifecycleHandle,
    SealedCommandParameter
  >();
  const port = register(
    selectedAuthority,
    dispatcher(notifications, (handle) => {
      const current = currentByLifecycle.get(handle);
      if (current !== undefined) {
        assert.deepEqual(releaseCurrentCommandParameter(port, current), {
          released: false,
        });
      }
      const sealed = sealedByLifecycle.get(handle);
      if (sealed !== undefined) {
        assert.deepEqual(releaseSealedCommandParameter(port, sealed), {
          released: false,
        });
      }
      assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
        releasedCanonicalBytes: 0,
        releasedIdentities: 0,
      });
      throw new Error("trusted-dispatcher-regression");
    }),
  );

  const first = await currentParameter(port, selectedContext, publication, {
    index: 1,
  });
  const second = await currentParameter(port, selectedContext, publication, {
    index: 2,
  });
  const third = await currentParameter(port, selectedContext, publication, {
    index: 3,
  });
  currentByLifecycle.set(first.lifecycle, first.handle);
  currentByLifecycle.set(second.lifecycle, second.handle);
  const sealed = seal(port, third.handle, selectedContext, publication);
  sealedByLifecycle.set(third.lifecycle, sealed);

  const liveBytes = selectedAuthority.snapshot().retainedCanonicalBytes;
  assert.deepEqual(selectedAuthority.dispose(), {
    releasedCanonicalBytes: liveBytes,
    releasedIdentities: 2,
  });
  assert.equal(notifications.length, 3);
  assert.equal(new Set(notifications.map((entry) => entry.handle)).size, 3);
  assert.deepEqual(selectedAuthority.dispose(), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
});

void test("public identity release blocks reentrant authority mutation and revokes once", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const publication = publishCurrentContext(selectedContext);
  const notifications: Notification[] = [];
  let currentHandle: CurrentCommandParameter | null = null;
  let currentIdentity: PreparedParameterIdentity | null = null;
  let currentLifecycle: ParameterLifecycleHandle | null = null;
  let secondaryHandle: CurrentCommandParameter | null = null;
  let reentrantPreparation: Promise<ParameterPreparationResult> | null = null;
  const port = register(
    selectedAuthority,
    dispatcher(notifications, (handle) => {
      assert.ok(currentHandle);
      assert.ok(currentIdentity);
      assert.equal(handle, currentLifecycle);
      assert.deepEqual(releaseCurrentCommandParameter(port, currentHandle), {
        released: false,
      });
      assert.ok(secondaryHandle);
      assert.deepEqual(releaseCurrentCommandParameter(port, secondaryHandle), {
        released: true,
      });
      assert.deepEqual(
        selectedAuthority.release(currentIdentity, selectedContext),
        { ok: false, reason: "identity-released" },
      );
      assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
        releasedCanonicalBytes: 0,
        releasedIdentities: 0,
      });
      assert.deepEqual(selectedAuthority.dispose(), {
        releasedCanonicalBytes: 0,
        releasedIdentities: 0,
      });
      reentrantPreparation = selectedAuthority.prepare(selectedContext, {
        reentrant: true,
      });
    }),
  );
  const prepared = await currentParameter(port, selectedContext, publication, {
    release: "public",
  });
  const secondary = await currentParameter(port, selectedContext, publication, {
    release: "nested-internal",
  });
  currentHandle = prepared.handle;
  currentLifecycle = prepared.lifecycle;
  secondaryHandle = secondary.handle;
  const inspection = inspectCurrentCommandParameter(
    port,
    prepared.handle,
    selectedContext,
    publication,
  );
  assert.equal(inspection.ok, true);
  currentIdentity = inspection.identity;

  assert.deepEqual(
    selectedAuthority.release(inspection.identity, selectedContext),
    { ok: true, value: true },
  );
  const capturedPreparation =
    reentrantPreparation as unknown as Promise<ParameterPreparationResult>;
  assert.ok(capturedPreparation);
  assert.deepEqual(await capturedPreparation, {
    ok: false,
    reason: "invalid-context",
  });
  assert.equal(notifications.length, 1);
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("successor transfer has no lifecycle-notification gap and old-owner disposal cannot release it", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const gatewayNotifications: Notification[] = [];
  const successorNotifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(gatewayNotifications));
  const publication = publishCurrentContext(selectedContext);
  const prepared = await currentParameter(port, selectedContext, publication, {
    command: "future-transfer",
  });
  const sealed = seal(port, prepared.handle, selectedContext, publication);
  let nestedReservation: ParameterSuccessorReservation | null = null;
  let reentered = false;
  const reentrantDispatcher = new Proxy(dispatcher(successorNotifications), {
    getPrototypeOf(target) {
      if (!reentered) {
        reentered = true;
        const nested = reserveSealedCommandParameterSuccessor(
          port,
          sealed,
          dispatcher([]),
        );
        assert.equal(nested.ok, true);
        nestedReservation = nested.reservation;
      }
      return Reflect.getPrototypeOf(target);
    },
  });
  assert.deepEqual(
    reserveSealedCommandParameterSuccessor(port, sealed, reentrantDispatcher),
    { ok: false, reason: "successor-already-reserved" },
  );
  const capturedNestedReservation =
    nestedReservation as unknown as ParameterSuccessorReservation;
  assert.ok(capturedNestedReservation);
  assert.equal(
    releaseSealedCommandParameterSuccessorReservation(
      capturedNestedReservation,
    ),
    true,
  );
  const reserved = reserveSealedCommandParameterSuccessor(
    port,
    sealed,
    dispatcher(successorNotifications),
  );
  assert.equal(reserved.ok, true);
  const committed = commitSealedCommandParameterSuccessor(
    port,
    sealed,
    reserved.reservation,
  );
  assert.equal(committed.ok, true);
  const successorPort: ParameterSuccessorPort = committed.port;

  assert.deepEqual(releaseSealedCommandParameter(port, sealed), {
    released: false,
  });
  assert.deepEqual(disposeParameterLifecycleOwner(port), {
    releasedAssociations: 0,
  });
  assert.ok(
    inspectSealedCommandParameterForTesting(successorPort, committed.sealed),
  );
  assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  assert.deepEqual(gatewayNotifications, []);
  assert.deepEqual(successorNotifications, [
    { handle: committed.lifecycle, reason: "parameter-released" },
  ]);
  assert.deepEqual(
    releaseSealedCommandParameter(successorPort, committed.sealed),
    { released: false },
  );
});

void test("revocation before successor commit keeps the old owner and invalidates the reservation", async () => {
  const selectedContext = context();
  const selectedAuthority = await authority();
  const gatewayNotifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(gatewayNotifications));
  const publication = publishCurrentContext(selectedContext);
  const prepared = await currentParameter(port, selectedContext, publication, {
    command: "cancel-transfer",
  });
  const sealed = seal(port, prepared.handle, selectedContext, publication);
  const reserved = reserveSealedCommandParameterSuccessor(
    port,
    sealed,
    dispatcher([]),
  );
  assert.equal(reserved.ok, true);
  selectedAuthority.releaseContext(selectedContext);
  assert.deepEqual(
    commitSealedCommandParameterSuccessor(port, sealed, reserved.reservation),
    { ok: false, reason: "invalid-successor-reservation" },
  );
  assert.equal(
    releaseSealedCommandParameterSuccessorReservation(reserved.reservation),
    false,
  );
  assert.deepEqual(gatewayNotifications, [
    { handle: prepared.lifecycle, reason: "parameter-released" },
  ]);
});

void test("in-flight context release cannot mint a late command parameter association", async () => {
  let delayed = false;
  let delayedInput: Uint8Array | null = null;
  let resolveDigest: ((value: Uint8Array) => void) | null = null;
  const controlledPort: Sha256Port = Object.freeze({
    digest(input: Uint8Array): Promise<Uint8Array> {
      if (!delayed) {
        return Promise.resolve(
          new Uint8Array(createHash("sha256").update(input).digest()),
        );
      }
      delayedInput = new Uint8Array(input);
      return new Promise<Uint8Array>((resolve) => {
        resolveDigest = resolve;
      });
    },
  });
  const selectedAuthority = await authority(controlledPort);
  const notifications: Notification[] = [];
  const port = register(selectedAuthority, dispatcher(notifications));
  const selectedContext = context();
  const publication = publishCurrentContext(selectedContext);
  delayed = true;
  const pending = prepareCurrentCommandParameter(
    port,
    selectedContext,
    publication,
    { delayed: true },
  );
  await Promise.resolve();
  assert.ok(delayedInput);
  assert.deepEqual(selectedAuthority.releaseContext(selectedContext), {
    releasedCanonicalBytes: 0,
    releasedIdentities: 0,
  });
  assert.ok(resolveDigest);
  const completeDigest = resolveDigest as unknown as (
    value: Uint8Array,
  ) => void;
  completeDigest(
    new Uint8Array(createHash("sha256").update(delayedInput).digest()),
  );
  assert.deepEqual(await pending, { ok: false, reason: "invalid-context" });
  assert.equal(notifications.length, 1);
  const notification = notifications[0];
  assert.notEqual(notification, undefined);
  if (notification === undefined) return;
  assert.equal(notification.reason, "parameter-released");
  assert.equal(Object.isFrozen(notification.handle), true);
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("same-object republication while hashing releases the late identity instead of minting a binding", async () => {
  let delayed = false;
  let delayedInput: Uint8Array | null = null;
  let resolveDigest: ((value: Uint8Array) => void) | null = null;
  const controlledPort: Sha256Port = Object.freeze({
    digest(input: Uint8Array): Promise<Uint8Array> {
      if (!delayed) {
        return Promise.resolve(
          new Uint8Array(createHash("sha256").update(input).digest()),
        );
      }
      delayedInput = new Uint8Array(input);
      return new Promise<Uint8Array>((resolve) => {
        resolveDigest = resolve;
      });
    },
  });
  const selectedAuthority = await authority(controlledPort);
  const port = register(selectedAuthority, dispatcher([]));
  const selectedContext = context();
  const contextAuthority = createCurrentContextAuthority();
  const firstPublished = contextAuthority.controller.publish(selectedContext);
  assert.equal(firstPublished.ok, true);

  delayed = true;
  const pending = prepareCurrentCommandParameter(
    port,
    selectedContext,
    firstPublished.publication,
    { delayed: "republish" },
  );
  await Promise.resolve();
  assert.ok(delayedInput);
  const republished = contextAuthority.controller.publish(selectedContext);
  assert.equal(republished.ok, true);
  assert.ok(resolveDigest);
  const completeDigest = resolveDigest as unknown as (
    value: Uint8Array,
  ) => void;
  completeDigest(
    new Uint8Array(createHash("sha256").update(delayedInput).digest()),
  );

  assert.deepEqual(await pending, {
    ok: false,
    reason: "stale-current-parameter",
  });
  assert.deepEqual(selectedAuthority.snapshot(), {
    activeIdentities: 0,
    disposed: false,
    retainedCanonicalBytes: 0,
  });
});

void test("package root exposes no parameter lifecycle, snapshot, transfer, or dispatcher seam", () => {
  for (const name of [
    "commitPreparedParameterAuthorityForCommandGateway",
    "commitSealedCommandParameterSuccessor",
    "completeCurrentCommandParameterPreparation",
    "disposeParameterLifecycleOwner",
    "inspectCurrentCommandParameter",
    "inspectSealedCommandParameterForTesting",
    "maximumParameterLifecycleAssociations",
    "notifyPreparedParameterAuthorityDisposal",
    "notifyPreparedParameterContextRelease",
    "notifyPreparedParameterIdentityRelease",
    "prepareCurrentCommandParameter",
    "registerPreparedParameterAuthorityKernel",
    "releaseCurrentCommandParameter",
    "releasePendingCommandParameterPreparation",
    "releasePreparedParameterAuthorityGatewayReservation",
    "releaseSealedCommandParameter",
    "releaseSealedCommandParameterSuccessorReservation",
    "reservePreparedParameterAuthorityForCommandGateway",
    "reserveCurrentCommandParameterPreparation",
    "reserveSealedCommandParameterSuccessor",
    "sealCurrentCommandParameter",
    "takePreparedParameterSnapshot",
  ]) {
    assert.equal(Object.hasOwn(applicationPackage, name), false, name);
  }
});
