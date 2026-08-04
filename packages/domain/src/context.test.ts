import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  contextIdentityEquals,
  createContextIdentity,
  createContextSnapshot,
  makeQueryKey,
  resolveCacheScope,
  type ActorContext,
  type ContextKeyPart,
  type ContextSnapshot,
  type ContextSnapshotInput,
} from "./context.ts";
import { evidence, type EvidenceSource } from "./evidence.ts";
import {
  attestSafeMessage,
  parseActorFingerprint,
  parseApiContractRevision,
  parseCapabilityContractRevision,
  parseCapabilityId,
  parseCapabilityProfileFingerprint,
  parseCollectionVersionFingerprint,
  parseCollectionVersionId,
  parseContextInstanceId,
  parseContextRevision,
  parseCredentialFingerprint,
  parseDacAuthorityFingerprint,
  parseEndpointFingerprint,
  parseEvidenceContractRevision,
  parseGlobalSchemaFingerprint,
  parseIsoInstant,
  parseNodeIdentityFingerprint,
  parseNacAuthorityFingerprint,
  parseNodeOverlayFingerprint,
  parseNodeProfileKey,
  parseOperationId,
  parseParamsHash,
  parseProfileLabel,
  parseTemporalTargetFingerprint,
  parseTemporalTargetId,
  parseTransactionFingerprint,
  parseTransactionId,
  type ParseResult,
} from "./values.ts";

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
const userInputSource: EvidenceSource = Object.freeze({
  kind: "user-input",
  observedAt,
  provenance: "user-input",
});
const reason = must(
  attestSafeMessage("No compatible observation is available."),
);
const capability = must(parseCapabilityId("context_probe"));
const operation = must(parseOperationId("run-query"));
const paramsHash = must(parseParamsHash(digest("2")));

function snapshot(
  overrides: Partial<ContextSnapshotInput> = {},
): ContextSnapshot {
  const base: ContextSnapshotInput = {
    actor: {
      fingerprint: must(parseActorFingerprint(digest("c"))),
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
      must(parseCapabilityProfileFingerprint(digest("e"))),
      source,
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
      source,
    ),
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("a"))),
      source,
    ),
    instanceId: must(parseContextInstanceId("ctx-a")),
    mutationPolicy: "read-only",
    nacAuthority: evidence.known(
      {
        fingerprint: must(parseNacAuthorityFingerprint(digest("1"))),
        status: "enabled",
      },
      source,
    ),
    nodeIdentity: evidence.known(
      must(parseNodeIdentityFingerprint(digest("b"))),
      source,
    ),
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Toronto local node")),
    },
    revision: must(parseContextRevision(1)),
    runtime: "embedded-same-origin",
    schema: { kind: "not-applicable" },
    temporal: { kind: "current" },
    transaction: { kind: "none" },
  };
  return createContextSnapshot({ ...base, ...overrides });
}

function serializedKey(
  context: ContextSnapshot,
  hash = paramsHash,
  operationId = operation,
): string {
  return JSON.stringify(makeQueryKey(context, operationId, hash));
}

void test("complete security context creates a deterministic context-bound key", () => {
  const first = snapshot();
  const second = snapshot();
  const scope = resolveCacheScope(first);

  assert.equal(scope.kind, "reusable");
  assert.equal(scope.persistence, "context-bound");
  assert.deepEqual(scope.gaps, []);
  assert.equal(serializedKey(first), serializedKey(second));
  assert.equal(Object.isFrozen(scope), true);
  assert.equal(Object.isFrozen(scope.key), true);
});

void test("context identities are structural, recursively frozen, and deterministic", () => {
  const first = createContextIdentity(snapshot());
  const second = createContextIdentity(snapshot());

  assert.notEqual(first, second);
  assert.equal(contextIdentityEquals(first, second), true);

  function assertRecursivelyFrozen(value: ContextKeyPart): void {
    if (typeof value !== "object") return;
    assert.equal(Object.isFrozen(value), true);
    for (const part of value) assertRecursivelyFrozen(part);
  }

  assertRecursivelyFrozen(first);
});

void test("context identity covers every structural isolation dimension", () => {
  const base = createContextIdentity(snapshot());
  const alternatives: readonly ContextSnapshot[] = [
    snapshot({ instanceId: must(parseContextInstanceId("ctx-b")) }),
    snapshot({ revision: must(parseContextRevision(2)) }),
    snapshot({
      profile: {
        environment: "development",
        key: must(parseNodeProfileKey("node-b")),
        label: must(parseProfileLabel("Toronto local node")),
      },
    }),
    snapshot({
      endpoint: evidence.known(
        must(parseEndpointFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({ runtime: "hosted-direct" }),
    snapshot({
      actor: {
        fingerprint: must(parseActorFingerprint(digest("3"))),
        kind: "identified",
      },
    }),
    snapshot({
      credential: {
        fingerprint: must(parseCredentialFingerprint(digest("3"))),
        kind: "bound",
      },
    }),
    snapshot({
      apiContract: evidence.known(
        must(parseApiContractRevision("api-v2")),
        source,
      ),
    }),
    snapshot({
      capabilityContract: evidence.known(
        must(parseCapabilityContractRevision("cap-v2")),
        source,
      ),
    }),
    snapshot({
      capabilityProfile: evidence.known(
        must(parseCapabilityProfileFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({
      dacAuthority: evidence.known(
        {
          backend: "sourcehub",
          fingerprint: must(parseDacAuthorityFingerprint(digest("3"))),
        },
        source,
      ),
    }),
    snapshot({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("3"))),
          status: "disabled-temporarily",
        },
        source,
      ),
    }),
    snapshot({
      transaction: {
        fingerprint: must(parseTransactionFingerprint(digest("3"))),
        id: must(parseTransactionId("raw-transaction-7")),
        kind: "bound",
        mode: "read-only",
        serverBinding: "proved",
      },
    }),
    snapshot({
      schema: {
        collectionVersionFingerprint: must(
          parseCollectionVersionFingerprint(digest("3")),
        ),
        collectionVersionId: must(parseCollectionVersionId("raw-version-id")),
        globalSchemaFingerprint: must(
          parseGlobalSchemaFingerprint(digest("4")),
        ),
        kind: "selected",
        nodeOverlay: evidence.absent(source),
      },
    }),
    snapshot({
      temporal: {
        fingerprint: must(parseTemporalTargetFingerprint(digest("3"))),
        kind: "historical",
        targetId: must(parseTemporalTargetId("raw-history-cid")),
      },
    }),
    snapshot({ mutationPolicy: "reviewed-mutations" }),
  ];

  for (const alternative of alternatives) {
    assert.equal(
      contextIdentityEquals(base, createContextIdentity(alternative)),
      false,
    );
  }
});

void test("context identity excludes labels and raw upstream IDs", () => {
  const first = snapshot({
    profile: {
      environment: "development",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("First presentation label")),
    },
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("raw-version-one")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.absent(source),
    },
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("5"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId("raw-temporal-one")),
    },
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("6"))),
      id: must(parseTransactionId("raw-transaction-one")),
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const second = snapshot({
    profile: {
      environment: "production",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Second presentation label")),
    },
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("raw-version-two")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.absent(source),
    },
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("5"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId("raw-temporal-two")),
    },
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("6"))),
      id: must(parseTransactionId("raw-transaction-two")),
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });

  const firstIdentity = createContextIdentity(first);
  assert.equal(
    contextIdentityEquals(firstIdentity, createContextIdentity(second)),
    true,
  );
  const serialized = JSON.stringify(firstIdentity);
  assert.doesNotMatch(serialized, /First presentation label/);
  assert.doesNotMatch(serialized, /raw-(version|temporal|transaction)-one/);
});

void test("context identity can only be minted from an opaque snapshot", () => {
  const scope = resolveCacheScope(snapshot());
  // @ts-expect-error Context identity cannot be minted from a cache scope.
  const invalidContext: Parameters<typeof createContextIdentity>[0] = scope;
  assert.equal(invalidContext, scope);
});

void test("the canonical complete-context key matches its golden contract", async () => {
  const fixtureUrl = new URL(
    "../../../fixtures/golden/r03-context-key.json",
    import.meta.url,
  );
  const golden: unknown = JSON.parse(await readFile(fixtureUrl, "utf8"));
  assert.deepEqual(makeQueryKey(snapshot(), operation, paramsHash), golden);
});

void test("every modeled isolation dimension changes the protected query key", () => {
  const base = serializedKey(snapshot());
  const alternatives: readonly ContextSnapshot[] = [
    snapshot({
      profile: {
        environment: "development",
        key: must(parseNodeProfileKey("node-b")),
        label: must(parseProfileLabel("Toronto local node")),
      },
    }),
    snapshot({
      endpoint: evidence.known(
        must(parseEndpointFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({ runtime: "hosted-direct" }),
    snapshot({
      actor: {
        fingerprint: must(parseActorFingerprint(digest("3"))),
        kind: "identified",
      },
    }),
    snapshot({
      credential: {
        fingerprint: must(parseCredentialFingerprint(digest("3"))),
        kind: "bound",
      },
    }),
    snapshot({
      apiContract: evidence.known(
        must(parseApiContractRevision("api-v2")),
        source,
      ),
    }),
    snapshot({
      capabilityContract: evidence.known(
        must(parseCapabilityContractRevision("cap-v2")),
        source,
      ),
    }),
    snapshot({
      capabilityProfile: evidence.known(
        must(parseCapabilityProfileFingerprint(digest("3"))),
        source,
      ),
    }),
    snapshot({
      dacAuthority: evidence.known(
        {
          backend: "sourcehub",
          fingerprint: must(parseDacAuthorityFingerprint(digest("3"))),
        },
        source,
      ),
    }),
    snapshot({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("3"))),
          status: "disabled-temporarily",
        },
        source,
      ),
    }),
    snapshot({
      transaction: {
        fingerprint: must(parseTransactionFingerprint(digest("3"))),
        id: must(parseTransactionId("raw-transaction-7")),
        kind: "bound",
        mode: "read-only",
        serverBinding: "proved",
      },
    }),
    snapshot({
      schema: {
        collectionVersionFingerprint: must(
          parseCollectionVersionFingerprint(digest("3")),
        ),
        collectionVersionId: must(parseCollectionVersionId("raw-version-id")),
        globalSchemaFingerprint: must(
          parseGlobalSchemaFingerprint(digest("4")),
        ),
        kind: "selected",
        nodeOverlay: evidence.absent(source),
      },
    }),
    snapshot({
      temporal: {
        fingerprint: must(parseTemporalTargetFingerprint(digest("3"))),
        kind: "historical",
        targetId: must(parseTemporalTargetId("raw-history-cid")),
      },
    }),
    snapshot({ mutationPolicy: "reviewed-mutations" }),
    snapshot({ revision: must(parseContextRevision(2)) }),
    snapshot({ instanceId: must(parseContextInstanceId("ctx-b")) }),
  ];

  for (const alternative of alternatives) {
    assert.notEqual(serializedKey(alternative), base);
  }
  assert.notEqual(
    serializedKey(snapshot(), must(parseParamsHash(digest("3")))),
    base,
  );
});

void test("profile presentation changes do not enter the cache key", () => {
  const changedPresentation = snapshot({
    profile: {
      environment: "production",
      key: must(parseNodeProfileKey("node-a")),
      label: must(parseProfileLabel("Renamed production node")),
    },
  });
  assert.equal(serializedKey(changedPresentation), serializedKey(snapshot()));
});

void test("unknown authority and identity evidence is quarantined in memory", () => {
  const cases: readonly ContextSnapshot[] = [
    snapshot({ endpoint: evidence.unknown(reason) }),
    snapshot({ nodeIdentity: evidence.absent(source) }),
    snapshot({ apiContract: evidence.unknown(reason) }),
    snapshot({ capabilityContract: evidence.unsupported(capability) }),
    snapshot({ capabilityProfile: evidence.unknown(reason) }),
    snapshot({ dacAuthority: evidence.notAuthorized(reason) }),
    snapshot({ nacAuthority: evidence.unknown(reason) }),
    snapshot({
      actor: {
        evidence: evidence.unknown(reason),
        kind: "unresolved",
      },
    }),
    snapshot({
      credential: {
        evidence: evidence.unknown(reason),
        kind: "unresolved",
      },
    }),
  ];

  for (const context of cases) {
    const scope = resolveCacheScope(context);
    assert.equal(scope.kind, "isolated");
    assert.equal(scope.persistence, "memory-only");
    assert.ok(scope.gaps.length > 0);
  }
});

void test("anonymous, unresolved, and identified actor contexts never collide", () => {
  const identified = snapshot();
  const anonymous = snapshot({
    actor: { kind: "anonymous" },
    credential: { kind: "none" },
  });
  const unresolved = snapshot({
    actor: { evidence: evidence.unknown(reason), kind: "unresolved" },
    credential: { kind: "none" },
  });

  const keys = new Set([
    serializedKey(identified),
    serializedKey(anonymous),
    serializedKey(unresolved),
  ]);
  assert.equal(keys.size, 3);
  assert.equal(resolveCacheScope(anonymous).kind, "reusable");
  assert.equal(resolveCacheScope(unresolved).kind, "isolated");
});

void test("inconsistent credentials and unproved transactions fail closed", () => {
  const anonymousWithCredential = snapshot({
    actor: { kind: "anonymous" },
  });
  const unprovedTransaction = snapshot({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("3"))),
      id: must(parseTransactionId("raw-transaction-7")),
      kind: "bound",
      mode: "read-write",
      serverBinding: "unproved",
    },
  });

  assert.equal(resolveCacheScope(anonymousWithCredential).kind, "isolated");
  assert.equal(resolveCacheScope(unprovedTransaction).kind, "isolated");
});

void test("query keys exclude labels and raw upstream identifiers", () => {
  const context = snapshot({
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("raw-version-secret")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("5"))),
        source,
      ),
    },
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("6"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId("raw-temporal-secret")),
    },
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("7"))),
      id: must(parseTransactionId("raw-transaction-secret")),
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const key = serializedKey(context);

  assert.doesNotMatch(key, /Toronto local node/);
  assert.doesNotMatch(key, /raw-version-secret/);
  assert.doesNotMatch(key, /raw-temporal-secret/);
  assert.doesNotMatch(key, /raw-transaction-secret/);
});

void test("different evidence states remain distinct in isolated scopes", () => {
  const unknownKey = serializedKey(
    snapshot({ endpoint: evidence.unknown(reason) }),
  );
  const unsupportedKey = serializedKey(
    snapshot({ endpoint: evidence.unsupported(capability) }),
  );
  const unauthorizedKey = serializedKey(
    snapshot({ endpoint: evidence.notAuthorized(reason) }),
  );
  assert.equal(new Set([unknownKey, unsupportedKey, unauthorizedKey]).size, 3);
});

void test("untrusted known proof is isolated while user-entered endpoint input is explicit", () => {
  const userEndpoint = snapshot({
    endpoint: evidence.known(
      must(parseEndpointFingerprint(digest("a"))),
      userInputSource,
    ),
  });
  assert.equal(resolveCacheScope(userEndpoint).kind, "reusable");
  assert.notEqual(serializedKey(userEndpoint), serializedKey(snapshot()));

  const untrustedCases: readonly ContextSnapshot[] = [
    snapshot({
      nodeIdentity: evidence.known(
        must(parseNodeIdentityFingerprint(digest("b"))),
        userInputSource,
      ),
    }),
    snapshot({
      apiContract: evidence.known(
        must(parseApiContractRevision("api-v1")),
        userInputSource,
      ),
    }),
    snapshot({
      capabilityContract: evidence.known(
        must(parseCapabilityContractRevision("cap-v1")),
        userInputSource,
      ),
    }),
    snapshot({
      capabilityProfile: evidence.known(
        must(parseCapabilityProfileFingerprint(digest("e"))),
        userInputSource,
      ),
    }),
    snapshot({
      dacAuthority: evidence.known(
        {
          backend: "local",
          fingerprint: must(parseDacAuthorityFingerprint(digest("f"))),
        },
        userInputSource,
      ),
    }),
    snapshot({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("1"))),
          status: "enabled",
        },
        userInputSource,
      ),
    }),
  ];

  for (const context of untrustedCases) {
    const scope = resolveCacheScope(context);
    assert.equal(scope.kind, "isolated");
    assert.ok(scope.gaps.some(({ state }) => state === "untrusted-source"));
  }
});

void test("optional and carried evidence values have collision-free structural keys", () => {
  const noRequiredVersion = snapshot({
    apiContract: evidence.unsupported(capability),
  });
  const literalNoneVersion = snapshot({
    apiContract: evidence.unsupported(
      capability,
      must(parseEvidenceContractRevision("none")),
    ),
  });
  const partialOne = snapshot({
    apiContract: evidence.partial({
      gaps: [{ kind: "unknown", reason }],
      source,
      value: must(parseApiContractRevision("api-v1")),
    }),
  });
  const partialTwo = snapshot({
    apiContract: evidence.partial({
      gaps: [{ kind: "unknown", reason }],
      source,
      value: must(parseApiContractRevision("api-v2")),
    }),
  });
  const staleOne = snapshot({
    apiContract: evidence.stale({
      observedAt,
      reason,
      source,
      value: must(parseApiContractRevision("api-v1")),
    }),
  });
  const staleTwo = snapshot({
    apiContract: evidence.stale({
      observedAt,
      reason,
      source,
      value: must(parseApiContractRevision("api-v2")),
    }),
  });

  assert.notEqual(
    serializedKey(noRequiredVersion),
    serializedKey(literalNoneVersion),
  );
  assert.notEqual(serializedKey(partialOne), serializedKey(partialTwo));
  assert.notEqual(serializedKey(staleOne), serializedKey(staleTwo));
});

void test("transaction mode, binding, and fingerprint isolate independently", () => {
  const transactionId = must(parseTransactionId("raw-transaction-7"));
  const readOnly = snapshot({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("3"))),
      id: transactionId,
      kind: "bound",
      mode: "read-only",
      serverBinding: "proved",
    },
  });
  const readWrite = snapshot({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("3"))),
      id: transactionId,
      kind: "bound",
      mode: "read-write",
      serverBinding: "proved",
    },
  });
  const rotated = snapshot({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("4"))),
      id: transactionId,
      kind: "bound",
      mode: "read-only",
      serverBinding: "proved",
    },
  });
  const unproved = snapshot({
    transaction: {
      fingerprint: must(parseTransactionFingerprint(digest("3"))),
      id: transactionId,
      kind: "bound",
      mode: "read-only",
      serverBinding: "unproved",
    },
  });

  assert.equal(
    new Set(
      [readOnly, readWrite, rotated, unproved].map((context) =>
        serializedKey(context),
      ),
    ).size,
    4,
  );
});

void test("DAC backend and NAC status remain separate from their fingerprints", () => {
  const base = serializedKey(snapshot());
  const alternatives = [
    snapshot({
      dacAuthority: evidence.known(
        {
          backend: "sourcehub",
          fingerprint: must(parseDacAuthorityFingerprint(digest("f"))),
        },
        source,
      ),
    }),
    snapshot({
      dacAuthority: evidence.known(
        {
          backend: "local",
          fingerprint: must(parseDacAuthorityFingerprint(digest("3"))),
        },
        source,
      ),
    }),
    snapshot({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("1"))),
          status: "disabled-temporarily",
        },
        source,
      ),
    }),
    snapshot({
      nacAuthority: evidence.known(
        {
          fingerprint: must(parseNacAuthorityFingerprint(digest("3"))),
          status: "enabled",
        },
        source,
      ),
    }),
  ];

  assert.equal(
    new Set([base, ...alternatives.map((context) => serializedKey(context))])
      .size,
    alternatives.length + 1,
  );
});

void test("schema, overlay, temporal, operation, and parameters isolate independently", () => {
  const baseSchema = snapshot({
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("version-1")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("5"))),
        source,
      ),
    },
  });
  const collectionChanged = snapshot({
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("6")),
      ),
      collectionVersionId: must(parseCollectionVersionId("version-2")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("5"))),
        source,
      ),
    },
  });
  const globalChanged = snapshot({
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("version-1")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("6"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("5"))),
        source,
      ),
    },
  });
  const overlayChanged = snapshot({
    schema: {
      collectionVersionFingerprint: must(
        parseCollectionVersionFingerprint(digest("3")),
      ),
      collectionVersionId: must(parseCollectionVersionId("version-1")),
      globalSchemaFingerprint: must(parseGlobalSchemaFingerprint(digest("4"))),
      kind: "selected",
      nodeOverlay: evidence.known(
        must(parseNodeOverlayFingerprint(digest("6"))),
        source,
      ),
    },
  });
  const currentKey = serializedKey(baseSchema);

  assert.equal(
    new Set(
      [baseSchema, collectionChanged, globalChanged, overlayChanged].map(
        (context) => serializedKey(context),
      ),
    ).size,
    4,
  );

  const historicalOne = snapshot({
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("6"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId("history-1")),
    },
  });
  const historicalTwo = snapshot({
    temporal: {
      fingerprint: must(parseTemporalTargetFingerprint(digest("7"))),
      kind: "historical",
      targetId: must(parseTemporalTargetId("history-2")),
    },
  });
  assert.notEqual(serializedKey(historicalOne), serializedKey(historicalTwo));
  assert.notEqual(
    serializedKey(
      snapshot(),
      paramsHash,
      must(parseOperationId("explain-query")),
    ),
    serializedKey(snapshot()),
  );
  assert.notEqual(
    serializedKey(snapshot(), must(parseParamsHash(digest("8")))),
    serializedKey(snapshot()),
  );
  assert.notEqual(currentKey, serializedKey(snapshot()));
});

void test("context snapshots and query-key arrays break mutable input aliases", () => {
  const mutableSource = {
    kind: "server" as const,
    observedAt,
    provenance: "reported" as const,
  };
  const mutableEndpoint = {
    source: mutableSource,
    state: "known" as const,
    value: must(parseEndpointFingerprint(digest("a"))),
  };
  const context = snapshot({ endpoint: mutableEndpoint });
  const before = serializedKey(context);

  mutableEndpoint.value = must(parseEndpointFingerprint(digest("9")));
  mutableSource.observedAt = must(parseIsoInstant("2026-08-04T12:35:56.789Z"));

  assert.equal(serializedKey(context), before);
  assert.equal(Object.isFrozen(context.endpoint), true);
  assert.equal(
    context.endpoint.state === "known"
      ? Object.isFrozen(context.endpoint.source)
      : false,
    true,
  );
  assert.equal(
    context.dacAuthority.state === "known"
      ? Object.isFrozen(context.dacAuthority.value)
      : false,
    true,
  );

  function assertFrozenKey(value: ContextKeyPart): void {
    if (typeof value !== "object") return;
    assert.equal(Object.isFrozen(value), true);
    for (const part of value) assertFrozenKey(part);
  }

  assertFrozenKey(makeQueryKey(context, operation, paramsHash));
});

void test("a bounded property corpus keeps actor and credential keys deterministic and unique", () => {
  const characters = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
  ];
  const keys = characters.map((character, index) => {
    const credentialCharacter = characters[(index + 1) % characters.length];
    assert.ok(credentialCharacter);
    const context = snapshot({
      actor: {
        fingerprint: must(parseActorFingerprint(digest(character))),
        kind: "identified",
      },
      credential: {
        fingerprint: must(
          parseCredentialFingerprint(digest(credentialCharacter)),
        ),
        kind: "bound",
      },
    });
    assert.equal(serializedKey(context), serializedKey(context));
    return serializedKey(context);
  });

  assert.equal(new Set(keys).size, characters.length);
});

void test("node identity cannot satisfy the actor contract", () => {
  const nodeIdentity = must(parseNodeIdentityFingerprint(digest("b")));
  const invalidActor: ActorContext = {
    // @ts-expect-error Node identity is deliberately not an actor fingerprint.
    fingerprint: nodeIdentity,
    kind: "identified",
  };
  assert.equal(invalidActor.kind, "identified");
});

void test("query-key construction cannot accept a caller-forged cache scope", () => {
  const scope = resolveCacheScope(snapshot());
  // @ts-expect-error Query keys must resolve scope from an opaque snapshot.
  const invalidContext: Parameters<typeof makeQueryKey>[0] = scope;
  assert.equal(invalidContext, scope);
});
