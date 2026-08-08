import assert from "node:assert/strict";
import { test } from "node:test";

import {
  commandCapabilitySnapshotRevision,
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

import {
  commitCurrentContextReaderForCommandGateway,
  commitCommandCapabilityVerifierForCommandGateway,
  commitDeploymentPolicyReaderForCommandGateway,
  createCommandCapabilityAuthority,
  createCurrentContextAuthority,
  createDeploymentPolicyAuthority,
  currentContextPublicationIsCurrent,
  inspectCurrentContextPublication,
  readCommandCapabilityForGateway,
  readCurrentContextForCommandGateway,
  readDeploymentPolicyForCommandGateway,
  reserveCommandCapabilityVerifierForCommandGateway,
  reserveCurrentContextReaderForCommandGateway,
  reserveDeploymentPolicyReaderForCommandGateway,
  rollbackCommandCapabilityVerifierGatewayReservation,
  rollbackCurrentContextReaderGatewayReservation,
  rollbackDeploymentPolicyReaderGatewayReservation,
  type CommandAuthorityInvalidationReason,
} from "./command-authorities.ts";

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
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
    instanceId: must(parseContextInstanceId("context-a")),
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
      label: must(parseProfileLabel("Node A")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
  };
  return createContextSnapshot({ ...base, ...overrides });
}

function dispatcher(log: CommandAuthorityInvalidationReason[]) {
  return Object.freeze({
    revoke(reason: CommandAuthorityInvalidationReason): void {
      log.push(reason);
    },
  });
}

void test("current context publication mints generations and invalidates before replacement", () => {
  const authority = createCurrentContextAuthority();
  const events: CommandAuthorityInvalidationReason[] = [];
  const reservation = reserveCurrentContextReaderForCommandGateway(
    authority.reader,
    dispatcher(events),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(commitCurrentContextReaderForCommandGateway(reservation), true);

  const firstContext = context();
  const first = authority.controller.publish(firstContext);
  assert.equal(first.ok, true);
  assert.equal(first.publication.generation, 1);
  assert.equal(currentContextPublicationIsCurrent(first.publication), true);
  assert.equal(
    readCurrentContextForCommandGateway(authority.reader)?.context,
    firstContext,
  );

  const secondContext = context({ revision: must(parseContextRevision(2)) });
  const second = authority.controller.publish(secondContext);
  assert.equal(second.ok, true);
  assert.deepEqual(events, ["context-replaced"]);
  assert.equal(second.publication.generation, 2);
  assert.equal(currentContextPublicationIsCurrent(first.publication), false);
  assert.equal(currentContextPublicationIsCurrent(second.publication), true);
  assert.equal(inspectCurrentContextPublication(first.publication), null);
  assert.equal(
    inspectCurrentContextPublication(second.publication)?.context,
    secondContext,
  );
});

void test("same-object republication is a distinct stale boundary", () => {
  const authority = createCurrentContextAuthority();
  const events: CommandAuthorityInvalidationReason[] = [];
  const reservation = reserveCurrentContextReaderForCommandGateway(
    authority.reader,
    dispatcher(events),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(commitCurrentContextReaderForCommandGateway(reservation), true);
  const selected = context();
  const first = authority.controller.publish(selected);
  const second = authority.controller.publish(selected);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.deepEqual(events, ["context-republished"]);
  assert.notEqual(first.publication, second.publication);
  assert.equal(currentContextPublicationIsCurrent(first.publication), false);
  assert.equal(currentContextPublicationIsCurrent(second.publication), true);
});

void test("clear invalidates before removing current publication", () => {
  const authority = createCurrentContextAuthority();
  const observations: boolean[] = [];
  const reservation = reserveCurrentContextReaderForCommandGateway(
    authority.reader,
    Object.freeze({
      revoke(): void {
        observations.push(
          readCurrentContextForCommandGateway(authority.reader) !== null,
        );
      },
    }),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  commitCurrentContextReaderForCommandGateway(reservation);
  assert.equal(authority.controller.publish(context()).ok, true);
  assert.deepEqual(authority.controller.clear(), { generation: 2, ok: true });
  assert.deepEqual(observations, [true]);
  assert.equal(readCurrentContextForCommandGateway(authority.reader), null);
});

void test("runtime-invalid authentic contexts and actor-node collisions reject", () => {
  const authority = createCurrentContextAuthority();
  const invalidRuntime = context({
    runtime: "future-runtime" as ContextSnapshotInput["runtime"],
  });
  assert.deepEqual(authority.controller.publish(invalidRuntime), {
    ok: false,
    reason: "invalid-publication",
  });
  const node = must(parseNodeIdentityFingerprint(digest("7")));
  const collision = context({
    actor: {
      fingerprint: must(parseActorFingerprint(digest("7"))),
      kind: "identified",
    },
    nodeIdentity: evidence.known(node, source),
  });
  assert.deepEqual(authority.controller.publish(collision), {
    ok: false,
    reason: "invalid-publication",
  });
});

void test("authentic-but-cast context values and extra fields fail closed", () => {
  const malformedNode = context({
    actor: { kind: "anonymous" },
    nodeIdentity: evidence.known("not-a-node-fingerprint" as never, source),
  });
  const malformedEndpoint = context({
    endpoint: evidence.known("not-an-endpoint-fingerprint" as never, source),
  });
  const malformedDac = context({
    dacAuthority: evidence.known(
      {
        backend: "remote",
        fingerprint: digest("d"),
      } as never,
      source,
    ),
  });
  const extraRootField = createContextSnapshot({
    ...context(),
    hostileExtra: "must-not-publish",
  } as never);

  for (const selected of [
    malformedNode,
    malformedEndpoint,
    malformedDac,
    extraRootField,
  ]) {
    const authority = createCurrentContextAuthority();
    assert.deepEqual(authority.controller.publish(selected), {
      ok: false,
      reason: "invalid-publication",
    });
    assert.equal(readCurrentContextForCommandGateway(authority.reader), null);
  }
});

void test("current reader reservation is exclusive and rollback is exact", () => {
  const authority = createCurrentContextAuthority();
  const first = reserveCurrentContextReaderForCommandGateway(
    authority.reader,
    dispatcher([]),
  );
  assert.notEqual(first, null);
  assert.equal(
    reserveCurrentContextReaderForCommandGateway(
      authority.reader,
      dispatcher([]),
    ),
    null,
  );
  if (first === null) return;
  rollbackCurrentContextReaderGatewayReservation(first);
  const second = reserveCurrentContextReaderForCommandGateway(
    authority.reader,
    dispatcher([]),
  );
  assert.notEqual(second, null);
  if (second === null) return;
  assert.equal(commitCurrentContextReaderForCommandGateway(second), true);
  assert.equal(
    reserveCurrentContextReaderForCommandGateway(
      authority.reader,
      dispatcher([]),
    ),
    null,
  );
});

void test("deployment publication keeps lock and replacement reasons distinct", () => {
  const authority = createDeploymentPolicyAuthority();
  const events: CommandAuthorityInvalidationReason[] = [];
  const reservation = reserveDeploymentPolicyReaderForCommandGateway(
    authority.reader,
    dispatcher(events),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(
    commitDeploymentPolicyReaderForCommandGateway(reservation),
    true,
  );
  assert.equal(authority.controller.publish("unlocked").ok, true);
  assert.equal(
    readDeploymentPolicyForCommandGateway(authority.reader)?.state,
    "unlocked",
  );
  assert.equal(authority.controller.publish("locked").ok, true);
  assert.equal(authority.controller.publish("unlocked").ok, true);
  assert.deepEqual(authority.controller.clear(), { generation: 4, ok: true });
  assert.deepEqual(events, [
    "deployment-locked",
    "deployment-replaced",
    "deployment-cleared",
  ]);
  assert.equal(readDeploymentPolicyForCommandGateway(authority.reader), null);
});

void test("deployment reader reservation is bind-once", () => {
  const authority = createDeploymentPolicyAuthority();
  const first = reserveDeploymentPolicyReaderForCommandGateway(
    authority.reader,
    dispatcher([]),
  );
  assert.notEqual(first, null);
  if (first === null) return;
  rollbackDeploymentPolicyReaderGatewayReservation(first);
  const second = reserveDeploymentPolicyReaderForCommandGateway(
    authority.reader,
    dispatcher([]),
  );
  assert.notEqual(second, null);
  if (second === null) return;
  commitDeploymentPolicyReaderForCommandGateway(second);
  assert.equal(
    reserveDeploymentPolicyReaderForCommandGateway(
      authority.reader,
      dispatcher([]),
    ),
    null,
  );
});

void test("capability snapshots validate exact rows and normalize catalog order", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const result = capability.controller.publishCapabilitySnapshot({
    contextPublication: publishedContext.publication,
    decisions: [
      {
        capabilityId: "keyring-secret-reveal" as never,
        commandKey: "companion.keyring.secret-reveal",
        state: "unknown",
      },
      {
        capabilityId: "document-update" as never,
        commandKey: "defradb.document.update-one",
        state: "supported",
      },
    ],
    revision: commandCapabilitySnapshotRevision,
  });
  assert.equal(result.ok, true);
  const state = readCommandCapabilityForGateway(capability.verifier);
  if (state === null) assert.fail("expected published capability state");
  assert.deepEqual(
    [...state.decisions.keys()],
    ["defradb.document.update-one", "companion.keyring.secret-reveal"],
  );
  assert.equal(
    state.decisions.get("defradb.document.update-one")?.state,
    "supported",
  );
  assert.equal(state.decisions.has("defradb.transaction.commit"), false);
});

void test("published capability decisions expose no in-place mutation surface", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const decision = {
    capabilityId: "document-update" as never,
    commandKey: "defradb.document.update-one" as const,
    state: "supported" as const,
  };
  assert.equal(
    capability.controller.publishCapabilitySnapshot({
      contextPublication: publishedContext.publication,
      decisions: [decision],
      revision: commandCapabilitySnapshotRevision,
    }).ok,
    true,
  );
  const state = readCommandCapabilityForGateway(capability.verifier);
  assert.notEqual(state, null);
  if (state === null) return;
  assert.equal(Object.isFrozen(state.decisions), true);
  assert.equal("set" in state.decisions, false);
  assert.throws(() => {
    (state.decisions as unknown as Map<unknown, unknown>).set(
      "defradb.transaction.commit",
      { state: "supported" },
    );
  }, TypeError);
  assert.equal(state.decisions.has("defradb.transaction.commit"), false);
  assert.equal(
    state.decisions.get("defradb.document.update-one")?.state,
    "supported",
  );
});

void test("throwing capability-array reflection collapses to a fixed failure", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const decisions = new Proxy([], {
    getPrototypeOf(): object | null {
      throw new Error("hostile-capability-reflection-sentinel");
    },
  });
  assert.doesNotThrow(() => {
    assert.deepEqual(
      capability.controller.publishCapabilitySnapshot({
        contextPublication: publishedContext.publication,
        decisions,
        revision: commandCapabilitySnapshotRevision,
      }),
      { ok: false, reason: "invalid-capability-snapshot" },
    );
  });
  assert.equal(readCommandCapabilityForGateway(capability.verifier), null);
});

void test("capability-array reflection cannot publish after replacing its context", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const events: CommandAuthorityInvalidationReason[] = [];
  const reservation = reserveCommandCapabilityVerifierForCommandGateway(
    capability.verifier,
    dispatcher(events),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(
    commitCommandCapabilityVerifierForCommandGateway(reservation),
    true,
  );
  const decision = {
    capabilityId: "document-update" as never,
    commandKey: "defradb.document.update-one" as const,
    state: "supported" as const,
  };
  assert.equal(
    capability.controller.publishCapabilitySnapshot({
      contextPublication: publishedContext.publication,
      decisions: [decision],
      revision: commandCapabilitySnapshotRevision,
    }).ok,
    true,
  );
  const before = readCommandCapabilityForGateway(capability.verifier);
  assert.notEqual(before, null);
  const replacement: {
    value: ReturnType<typeof current.controller.publish> | null;
  } = { value: null };
  let reflected = false;
  const decisions = new Proxy([decision], {
    getPrototypeOf(target): object | null {
      if (!reflected) {
        reflected = true;
        replacement.value = current.controller.publish(
          context({ revision: must(parseContextRevision(2)) }),
        );
      }
      return Reflect.getPrototypeOf(target);
    },
  });

  assert.deepEqual(
    capability.controller.publishCapabilitySnapshot({
      contextPublication: publishedContext.publication,
      decisions,
      revision: commandCapabilitySnapshotRevision,
    }),
    { ok: false, reason: "invalid-capability-snapshot" },
  );
  assert.equal(reflected, true);
  assert.equal(replacement.value?.ok, true);
  assert.equal(readCommandCapabilityForGateway(capability.verifier), before);
  assert.equal(before?.generation, 1);
  assert.deepEqual(events, []);
});

void test("capability-row reflection cannot publish after clearing its context", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const events: CommandAuthorityInvalidationReason[] = [];
  const reservation = reserveCommandCapabilityVerifierForCommandGateway(
    capability.verifier,
    dispatcher(events),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(
    commitCommandCapabilityVerifierForCommandGateway(reservation),
    true,
  );
  const decision = {
    capabilityId: "document-update" as never,
    commandKey: "defradb.document.update-one" as const,
    state: "supported" as const,
  };
  assert.equal(
    capability.controller.publishCapabilitySnapshot({
      contextPublication: publishedContext.publication,
      decisions: [decision],
      revision: commandCapabilitySnapshotRevision,
    }).ok,
    true,
  );
  const before = readCommandCapabilityForGateway(capability.verifier);
  assert.notEqual(before, null);
  const clearResult: {
    value: ReturnType<typeof current.controller.clear> | null;
  } = { value: null };
  let reflected = false;
  const reflectedDecision = new Proxy(decision, {
    ownKeys(target): ArrayLike<string | symbol> {
      if (!reflected) {
        reflected = true;
        clearResult.value = current.controller.clear();
      }
      return Reflect.ownKeys(target);
    },
  });

  assert.deepEqual(
    capability.controller.publishCapabilitySnapshot({
      contextPublication: publishedContext.publication,
      decisions: [reflectedDecision],
      revision: commandCapabilitySnapshotRevision,
    }),
    { ok: false, reason: "invalid-capability-snapshot" },
  );
  assert.equal(reflected, true);
  assert.equal(clearResult.value?.ok, true);
  assert.equal(readCommandCapabilityForGateway(capability.verifier), before);
  assert.equal(before?.generation, 1);
  assert.deepEqual(events, []);
});

void test("revoked capability snapshot, decisions, and rows fail closed", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const validDecision = {
    capabilityId: "document-update" as never,
    commandKey: "defradb.document.update-one" as const,
    state: "supported" as const,
  };
  const revoked = <Value extends object>(value: Value): Value => {
    const revocable = Proxy.revocable(value, {});
    revocable.revoke();
    return revocable.proxy;
  };
  const candidates = [
    revoked({}),
    {
      contextPublication: publishedContext.publication,
      decisions: revoked([validDecision]),
      revision: commandCapabilitySnapshotRevision,
    },
    {
      contextPublication: publishedContext.publication,
      decisions: [revoked(validDecision)],
      revision: commandCapabilitySnapshotRevision,
    },
  ];
  for (const candidate of candidates) {
    assert.doesNotThrow(() => {
      assert.deepEqual(
        capability.controller.publishCapabilitySnapshot(candidate as never),
        { ok: false, reason: "invalid-capability-snapshot" },
      );
    });
  }
  assert.equal(readCommandCapabilityForGateway(capability.verifier), null);
});

void test("capability replacement and clear invalidate before visibility", () => {
  const current = createCurrentContextAuthority();
  const publishedContext = current.controller.publish(context());
  assert.equal(publishedContext.ok, true);
  const capability = createCommandCapabilityAuthority();
  const observations: readonly (readonly [
    CommandAuthorityInvalidationReason,
    number | null,
  ])[] = [];
  const mutableObservations = observations as (readonly [
    CommandAuthorityInvalidationReason,
    number | null,
  ])[];
  const reservation = reserveCommandCapabilityVerifierForCommandGateway(
    capability.verifier,
    Object.freeze({
      revoke(reason: CommandAuthorityInvalidationReason): void {
        mutableObservations.push([
          reason,
          readCommandCapabilityForGateway(capability.verifier)?.generation ??
            null,
        ]);
      },
    }),
  );
  assert.notEqual(reservation, null);
  if (reservation === null) return;
  assert.equal(
    commitCommandCapabilityVerifierForCommandGateway(reservation),
    true,
  );
  const input = {
    contextPublication: publishedContext.publication,
    decisions: [
      {
        capabilityId: "document-update" as never,
        commandKey: "defradb.document.update-one" as const,
        state: "supported" as const,
      },
    ],
    revision: commandCapabilitySnapshotRevision,
  };
  assert.equal(capability.controller.publishCapabilitySnapshot(input).ok, true);
  assert.equal(capability.controller.publishCapabilitySnapshot(input).ok, true);
  assert.deepEqual(capability.controller.clear(), { generation: 3, ok: true });
  assert.deepEqual(observations, [
    ["capability-replaced", 1],
    ["capability-cleared", 2],
  ]);
  assert.equal(readCommandCapabilityForGateway(capability.verifier), null);
});

void test("invalid, stale, duplicate and mismatched capability snapshots change nothing", () => {
  const current = createCurrentContextAuthority();
  const first = current.controller.publish(context());
  assert.equal(first.ok, true);
  const second = current.controller.publish(
    context({ revision: must(parseContextRevision(2)) }),
  );
  assert.equal(second.ok, true);
  const capability = createCommandCapabilityAuthority();
  const invalid = [
    {
      contextPublication: first.publication,
      decisions: [],
      revision: commandCapabilitySnapshotRevision,
    },
    {
      contextPublication: second.publication,
      decisions: [
        {
          capabilityId: "wrong",
          commandKey: "defradb.document.update-one",
          state: "supported",
        },
      ],
      revision: commandCapabilitySnapshotRevision,
    },
    {
      contextPublication: second.publication,
      decisions: [
        {
          capabilityId: "document-update",
          commandKey: "defradb.document.update-one",
          state: "supported",
        },
        {
          capabilityId: "document-update",
          commandKey: "defradb.document.update-one",
          state: "unknown",
        },
      ],
      revision: commandCapabilitySnapshotRevision,
    },
    {
      contextPublication: second.publication,
      decisions: [
        {
          capabilityId: "document-update",
          commandKey: "unknown",
          state: "supported",
        },
      ],
      revision: commandCapabilitySnapshotRevision,
    },
  ];
  for (const input of invalid) {
    assert.deepEqual(
      capability.controller.publishCapabilitySnapshot(input as never),
      { ok: false, reason: "invalid-capability-snapshot" },
    );
  }
  assert.equal(readCommandCapabilityForGateway(capability.verifier), null);
});

void test("capability verifier reservation is exclusive and rollback-safe", () => {
  const capability = createCommandCapabilityAuthority();
  const first = reserveCommandCapabilityVerifierForCommandGateway(
    capability.verifier,
    dispatcher([]),
  );
  assert.notEqual(first, null);
  assert.equal(
    reserveCommandCapabilityVerifierForCommandGateway(
      capability.verifier,
      dispatcher([]),
    ),
    null,
  );
  if (first === null) return;
  rollbackCommandCapabilityVerifierGatewayReservation(first);
  const second = reserveCommandCapabilityVerifierForCommandGateway(
    capability.verifier,
    dispatcher([]),
  );
  assert.notEqual(second, null);
  if (second === null) return;
  assert.equal(commitCommandCapabilityVerifierForCommandGateway(second), true);
});
