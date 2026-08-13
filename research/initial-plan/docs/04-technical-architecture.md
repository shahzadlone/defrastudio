# 04 — Technical architecture

## 1. Architecture goals

Defra Studio’s architecture must:

1. ship as static assets embedded in a DefraDB node;
2. also support direct browser-to-node hosted deployment without a data proxy;
3. preserve node, actor, transaction, and capability boundaries in every request and cache;
4. normalize multiple API surfaces into a stable frontend domain model;
5. represent unavailable evidence without inventing state;
6. make DQL, history, topology, and dense operational data performant;
7. prevent credentials and protected data from leaking through browser storage, URLs, diagnostics, or telemetry;
8. evolve independently from DefraDB while negotiating explicit contract versions;
9. keep the application useful without a Source-operated service;
10. support deterministic fixtures and contract tests before every release.

## 2. System context

```mermaid
flowchart LR
    USER[Browser user]
    EMBED[Embedded Studio assets]
    HOSTED[Hosted static assets]
    NODE[Selected DefraDB node]
    REST[HTTP/OpenAPI API]
    DQL[DQL endpoint]
    SSE[GraphQL SSE]
    OBS[Proposed operational event stream]
    LOCAL[Browser session and local preferences]

    NODE --> EMBED
    USER --> EMBED
    USER --> HOSTED
    EMBED --> REST
    EMBED --> DQL
    EMBED --> SSE
    EMBED --> OBS
    HOSTED --> REST
    HOSTED --> DQL
    HOSTED --> SSE
    HOSTED --> OBS
    REST --> NODE
    DQL --> NODE
    SSE --> NODE
    OBS --> NODE
    EMBED --> LOCAL
    HOSTED --> LOCAL
```

In hosted mode, every data request goes from the browser to the selected node. The hosting origin receives only ordinary static-asset requests.

## 3. Runtime modes

### 3.1 Embedded mode

Characteristics:

- Studio assets are downloaded as a versioned release artifact by DefraDB’s Explorer integration.
- The DefraDB build embeds the `dist` directory with `go:embed`.
- The node serves the application and API from the same origin.
- CORS is not involved for same-origin requests.
- Node/API version coupling is strongest.
- This is the default and release-blocking mode.

Required backend behavior:

- Serve `index.html` for recognized Studio client routes while preserving real asset and API 404s.
- Serve immutable hashed assets with long cache lifetime.
- Serve `index.html`, runtime configuration, and capability responses without immutable caching.
- Add a content security policy and baseline security headers compatible with local operation.
- Continue supporting the build tag and separately released static artifact.

### 3.2 Hosted direct-connect mode

Characteristics:

- Static assets are hosted independently.
- The user supplies the node endpoint.
- Requests use CORS and node TLS directly.
- Tokens remain in the browser and go only to the selected node.
- Mixed-content, CORS, certificate, audience, and private-network browser policies are first-class diagnostics.

Required backend behavior:

- Permit the exact hosted origin through configured CORS.
- Permit `Authorization`, `Content-Type`, and `x-defradb-tx` request headers.
- Permit GET, HEAD, POST, PATCH, DELETE, and OPTIONS.
- Validate token audience against request host or explicitly configured public origins.
- Support streaming responses through the configured proxy chain.

The current CORS middleware does not include `x-defradb-tx` in `AllowedHeaders`. Hosted cross-origin transaction support is blocked until that header is allowed and covered by preflight tests.

### 3.3 Optional desktop mode

Desktop packaging is Phase 4 and must reuse the same static application and domain modules. A narrow native bridge may add:

- node process lifecycle;
- server-filesystem backup selection;
- OS keychain-backed credential references;
- local identity signing without exposing private key bytes to the web view;
- local log access with redaction.

Desktop mode cannot become a prerequisite for embedded or hosted core workflows.

## 4. Technology baseline

### 4.1 Binding decisions

- Application code is TypeScript with strict type checking.
- Output is a static ECMAScript-module application with content-hashed assets.
- No runtime Node.js server is required.
- The existing `defradb-explorer` framework is retained when it satisfies these boundaries. A framework replacement requires a migration ADR and evidence that incremental delivery is lower risk.
- UI framework details remain behind application and domain modules; server adapters cannot import UI components.
- DQL parsing, operation classification, redaction, status derivation, and domain normalization are framework-independent packages.
- Production fonts and critical icons are bundled locally.

### 4.2 Selection gates for implementation libraries

A library may be selected only after it passes:

- ESM static-build support;
- supported browser matrix;
- keyboard and screen-reader requirements;
- content security policy without unsafe dynamic execution;
- bundle budget;
- active maintenance and license review;
- deterministic fixture testing;
- no requirement to send application data to a hosted service.

The graph implementation must additionally pass the history scale and table-synchronization tests in the acceptance plan. No graph library is part of the public domain model.

## 5. Layered architecture

```text
Presentation
  routes, workspace shells, tables, forms, editors, graphs, inspectors

Application
  use cases, commands, request coordination, navigation continuity,
  mutation review, read-only guard, diagnostics, export

Domain
  node context, evidence state, collection/version, document, commit,
  policy decision, peer relationship, sync job, action, transaction

Adapters
  OpenAPI HTTP, DQL, GraphQL SSE, operational events,
  capability negotiation, commit decoder compatibility

Infrastructure
  authenticated fetch, cancellation, browser storage, workers,
  redaction, logging, clocks, cryptographic primitives
```

Dependency rule:

```text
presentation → application → domain
adapters ───────────────────→ domain
infrastructure supports application and adapters
domain imports no browser, network, storage, or UI package
```

## 6. Proposed source organization

```text
src/
  app/
    bootstrap/
    routing/
    shell/
  domain/
    evidence/
    node/
    identity/
    collections/
    documents/
    query/
    history/
    network/
    access/
    operations/
  application/
    commands/
    queries/
    diagnostics/
    exports/
    reviews/
  adapters/
    http/
      generated/
      normalizers/
    dql/
    graphql-sse/
    events/
    compatibility/
  features/
    overview/
    data/
    query/
    history/
    network/
    access/
    operations/
    settings/
  components/
    context-bar/
    inspector/
    status/
    safety/
    identifiers/
  infrastructure/
    fetch/
    storage/
    workers/
    redaction/
    diagnostics/
    clock/
  fixtures/
    contracts/
    scenarios/
  test/
    builders/
    matchers/
```

Feature modules may compose domain and application services, but raw adapter response types stay inside `adapters`.

## 7. Core domain model

### 7.1 Evidence state

Every server-derived fact uses an evidence wrapper:

```ts
export type EvidenceState =
  | "known"
  | "unknown"
  | "unsupported"
  | "not-authorized"
  | "error";

export interface EvidenceSource {
  contract: string;
  revision?: string;
  observedAt: string;
  correlationID?: string;
}

export type Evidence<T> =
  | { state: "known"; value: T; source: EvidenceSource }
  | { state: "unknown"; reason: string; source?: EvidenceSource }
  | { state: "unsupported"; capability: string; requiredVersion?: string }
  | { state: "not-authorized"; reason: string }
  | { state: "error"; errorCode: string; safeMessage: string; retryable: boolean };
```

Rules:

- `unknown` is not represented by `undefined`.
- A component cannot render a success status from anything except `known`.
- `not-authorized` carries no hidden object detail.
- Adapter exceptions become `error` at the application boundary.
- User-entered, unsent data uses a separate draft type rather than `Evidence`.

### 7.2 Node context

```ts
export interface NodeContext {
  nodeKey: string;
  label: string;
  endpoint: URL;
  apiBase: URL;
  apiVersion: string;
  capabilityRevision: string;
  nodeIdentity: Evidence<PublicIdentity>;
  actor: ActorContext;
  transaction: TransactionContext;
  readOnly: ReadOnlyContext;
}

export type ActorContext =
  | { kind: "anonymous"; fingerprint: "anonymous" }
  | {
      kind: "token";
      fingerprint: string;
      publicIdentity: string;
      expiresAt: string;
      notBefore?: string;
      audience: readonly string[];
      tokenHandle: string;
    };
```

`tokenHandle` indexes an in-memory or session vault. It is never the token value and is not serializable into routes or diagnostics.

### 7.3 Stable identifiers

Domain identifiers are branded strings so collection ID, version ID, DocID, CID, peer ID, and local node key cannot be accidentally interchanged.

```ts
declare const brand: unique symbol;
export type Branded<T, Name extends string> = T & { readonly [brand]: Name };

export type CollectionID = Branded<string, "CollectionID">;
export type CollectionVersionID = Branded<string, "CollectionVersionID">;
export type DocID = Branded<string, "DocID">;
export type CID = Branded<string, "CID">;
export type PeerID = Branded<string, "PeerID">;
export type NodeKey = Branded<string, "NodeKey">;
```

Parsing functions validate syntax and are the only way an adapter constructs a branded identifier.

### 7.4 Commit graph

```ts
export type CommitLayer =
  | "collection"
  | "document-composite"
  | "field"
  | "unknown";

export interface CommitNode {
  cid: CID;
  docID: Evidence<DocID>;
  collectionID: Evidence<CollectionID>;
  versionID: Evidence<CollectionVersionID>;
  causalHeight: Evidence<number>;
  layer: Evidence<CommitLayer>;
  fieldName: Evidence<string | null>;
  headCIDs: readonly CID[];
  linkedCIDs: readonly CID[];
  delta: Evidence<DecodedDelta>;
  signature: Evidence<SignatureSummary>;
  encryption: Evidence<EncryptionSummary>;
  dependencies: Evidence<DependencySummary>;
}

export interface CommitGraph {
  roots: readonly CID[];
  currentHeads: readonly CID[];
  nodes: ReadonlyMap<CID, CommitNode>;
  requestedDepth: number;
  hasMore: boolean;
}
```

Graph layout coordinates are presentation state stored separately. They are never added to proof receipts.

### 7.5 Network relationships

```ts
export type PeerRelationship =
  | { kind: "transport"; peerID: PeerID; addresses: readonly string[]; active: boolean }
  | { kind: "subscription"; scope: SubscriptionScope; persisted: boolean }
  | {
      kind: "outbound-replicator";
      peerID: PeerID;
      collectionIDs: readonly CollectionID[];
      status: "active" | "inactive" | "unknown";
      lastStatusChange: Evidence<string>;
    }
  | { kind: "one-shot-sync"; job: SyncJob };
```

No shared base `synced` Boolean is permitted.

## 8. Capability negotiation

Startup sequence:

1. health;
2. OpenAPI fetch;
3. API base negotiation;
4. capability contract fetch;
5. safe node/identity context;
6. workspace preload.

The capability document is authoritative when its major contract version is supported. Before that endpoint exists, a compatibility adapter can derive conservative facts from:

- OpenAPI path/method presence;
- DQL introspection;
- sanitized node options;
- safe probe results.

Derived capabilities use `source: "provisional"` and cannot enable a high-risk command based only on failed probing.

Feature gating has three levels:

- **route:** workspace is relevant;
- **operation:** command is supported and authorized;
- **evidence field:** a specific fact can be established.

The application does not gate solely on a DefraDB version string.

## 9. API adapters

### 9.1 HTTP/OpenAPI adapter

Responsibilities:

- select versioned base URL;
- apply Authorization and transaction headers;
- assign a correlation ID;
- parse JSON and empty success responses;
- classify transport, HTTP, authorization, validation, conflict, and not-found errors;
- normalize PascalCase/current response shapes;
- validate critical responses at runtime;
- redact safe diagnostics;
- support cancellation;
- never auto-retry mutations.

Generated OpenAPI types are input to the adapter, not domain truth.

The current handler returns `ListIndexesResult` values containing `CollectionName`, `Description`, and `Execution`, while the generated OpenAPI schema describes only the static `IndexDescription`. The index adapter therefore:

1. accepts and runtime-validates the current actual response;
2. supports the earlier static response only in an explicitly versioned compatibility branch;
3. maps both to one domain `IndexLifecycle`;
4. reports contract drift in connection diagnostics;
5. blocks general availability until the live OpenAPI contract matches the handler and compatibility tests pass.

### 9.2 DQL adapter

Responsibilities:

- schema introspection and fingerprinting;
- operation parsing and classification;
- variables and operation-name handling;
- ordinary query/mutation execution;
- explain directives and result normalization;
- partial GraphQL data/error handling;
- document and commit identity extraction;
- generated request preservation.

The adapter keeps original DQL text and result separately. It does not make normalized domain data a lossy replacement for raw authorized response inspection.

### 9.3 GraphQL SSE adapter

Responsibilities:

- authenticated fetch streaming;
- `next` and `complete` event parsing;
- abort handling;
- retry policy for reads only;
- bounded buffer and dropped-event count;
- actor/node transition shutdown;
- visibility-aware reconnect.

Native `EventSource` is insufficient when a bearer header is required. The adapter uses fetch plus a standards-compliant SSE parser.

### 9.4 Operational event adapter

The proposed event contract is separate from DQL subscriptions. It normalizes:

- update and merge lifecycle;
- peer/topic state;
- replicator result;
- sync job;
- action execution;
- schema/version change.

Events carry a resumable cursor when supported and are filtered and authorized server-side.

### 9.5 Commit decoder

Preferred order:

1. server-authoritative versioned commit explanation;
2. browser-safe shared codec built from the same schema and versioned with DefraDB;
3. raw commit fields already returned by DQL;
4. unsupported evidence state.

Studio cannot independently reimplement CRDT or authorization semantics and label them authoritative.

## 10. Command architecture

All writes pass through one command gateway:

```text
UI intent
  → domain validation
  → capability guard
  → read-only guard
  → execution-context capture
  → mutation review
  → adapter dispatch
  → result classification
  → scoped cache invalidation
  → immutable local activity record
```

Command metadata includes:

- command kind;
- target identifiers;
- risk tier;
- idempotency classification;
- required capability;
- expected propagation language;
- cache invalidation policy;
- permitted retry behavior.

No feature component calls a mutation endpoint directly.

### 10.1 Retry rules

- Safe idempotent reads may retry with bounded exponential backoff and jitter.
- Streaming reads use a separate reconnect policy.
- Mutations never retry automatically unless the endpoint contract defines an idempotency key and result lookup.
- Truncate retry is always explicit because prior partial effect is possible.
- An ambiguous network result produces outcome unknown, not a silent retry.

## 11. Server state and caching

### 11.1 Cache partition

Every server-state cache key begins with:

```text
normalized endpoint
API contract version
actor fingerprint
transaction ID or no-transaction
```

Read-only mode does not need a cache partition because it changes command permission, not read semantics.

### 11.2 Cache classes

| Class | Examples | Policy |
|---|---|---|
| Public connection | health, OpenAPI | short TTL; endpoint partition |
| Actor-bound metadata | collections, node status | actor partition; clear on actor change |
| Protected data | documents, commits, policy evidence | memory by default; clear on context change |
| Transaction-bound | reads inside transaction | transaction partition; delete on terminal state |
| Local draft | query text, form draft | local key plus schema fingerprint; no credential |
| Layout preference | panes, density, graph layout | local and non-authoritative |

### 11.3 Invalidation

- A mutation invalidates only affected domain keys under its captured context.
- A subscription update invalidates or patches a matching query only when document/collection identity is established.
- Capability revision change invalidates feature guards.
- Active-version change invalidates schema, form, query-introspection, and collection data keys.
- Index lifecycle event invalidates index and related action keys.
- Unknown mutation outcome invalidates relevant reads but does not display success.

## 12. Browser storage

### 12.1 Local persistent storage

Permitted:

- endpoint label and normalized URL;
- non-sensitive preferences;
- saved DQL text and variables only after sensitive-field review;
- query tab metadata;
- drafts tagged with endpoint and schema fingerprint;
- graph layout preferences;
- sanitized diagnostic manifests;
- product version and storage migration revision.

Prohibited:

- bearer token by default;
- Authorization header;
- private key or seed;
- KMS key;
- raw protected response cache;
- policy or document data in general application logs;
- transaction ID persistence by default.

### 12.2 Session credential vault

Tokens are stored:

- in memory by default;
- optionally in `sessionStorage` after explicit user choice;
- under an opaque handle;
- cleared on logout, actor replacement, session end, or credential parsing failure.

Persistent local-token storage is out of scope for v1.

### 12.3 Storage migrations

Every persisted record has:

- schema version;
- created/updated timestamp;
- endpoint key;
- sensitivity classification.

Migration failure quarantines the affected local record and never submits it to a node.

## 13. Security architecture

### 13.1 Threat boundaries

| Boundary | Threat |
|---|---|
| Hosted origin → selected node | credential exfiltration, proxying, CORS confusion |
| Node → browser | malicious document/schema text, oversized payload, unsafe URLs |
| Actor A → Actor B cache | protected data disclosure |
| DQL/history → diagnostics | sensitive query or identifier leakage |
| Copy/export | authorization header or private response leakage |
| Graph/raw inspector | rendering untrusted content as HTML |
| Browser extension/local device | session token exposure |
| Embedded static artifact | supply-chain substitution |

### 13.2 Controls

- Treat all node strings and document values as text; no raw HTML rendering.
- Use a strict content security policy with no third-party script.
- Keep tokens out of URLs and persistent storage.
- Partition and clear actor-bound caches.
- Centralize header redaction.
- Enforce maximum response, JSON-depth, event-buffer, and graph-node limits.
- Validate external links and require explicit navigation.
- Sanitize copied cURL/CLI snippets.
- Sign and checksum Studio release artifacts consumed by DefraDB.
- Generate a software bill of materials and run dependency/license scanning.
- Do not expose private node configuration through diagnostics.
- Apply authorization to proposed introspection APIs server-side.

### 13.3 Browser cryptography

Client cryptography may:

- validate receipt integrity using public information;
- hash endpoint labels into opaque local keys;
- verify signatures only through an approved shared implementation.

It may not:

- store long-lived private keys;
- create an authoritative policy decision;
- derive or export node encryption keys;
- weaken server verification after an error.

## 14. Performance architecture

### 14.1 Loading strategy

Initial shell includes:

- routing;
- context bar;
- basic status;
- Overview skeleton and connection client.

Lazy route bundles include:

- code editor and schema tooling;
- causal graph;
- topology graph;
- model diagram;
- diff engine;
- raw block viewer.

Security context and command guards are not lazy.

### 14.2 Data limits

- Document and commit lists use server pagination where supported.
- JSON trees expand incrementally and cap rendered depth.
- History requests start with a displayed depth bound.
- Large graph layout runs in a worker.
- Stream buffers are bounded by item count and approximate bytes.
- Raw payload display requires explicit user action above the safe threshold.
- Search/filter previews debounce and cancel stale requests.
- Worker messages carry normalized data, not credentials.

### 14.3 Reference budgets

The acceptance plan enforces:

- initial compressed JavaScript budget;
- route-level compressed budgets;
- interaction readiness on the reference laptop;
- table scrolling frame rate;
- graph layout and selection latency;
- memory caps for long subscriptions.

Budgets are measured in continuous integration and can change only through an ADR with before/after evidence.

## 15. Resilience

### 15.1 Request lifecycle

Every request has:

- correlation ID;
- captured execution context;
- abort signal;
- start and client-observed completion time;
- safe error classification;
- retry eligibility;
- cache destination.

### 15.2 Stale response protection

Before committing a response to active state, compare its context token with the current node/actor/transaction revision. A mismatch drops the response from active state. Mutation results still enter a private immutable notification bound to the original context.

### 15.3 Offline behavior

When a node becomes unavailable:

- shell, drafts, saved queries, and non-sensitive preferences remain usable;
- protected cached data is shown only if the actor/session still matches and is labeled cached with observation time;
- mutations are disabled;
- no background mutation queue is created;
- reconnect is explicit or bounded for active read streams.

## 16. Transaction architecture

The transaction tray owns an in-memory `TransactionContext`:

```ts
export type TransactionContext =
  | { state: "none" }
  | {
      state: "active";
      id: string;
      mode: "read-only" | "read-write";
      requestedIdleTTLms: number;
      estimatedExpiresAt: string;
      requestCount: number;
    }
  | { state: "committing"; id: string }
  | { state: "discarding"; id: string }
  | { state: "expired"; id: string }
  | { state: "unknown"; id: string; reason: string };
```

The current create endpoint returns only `id`, and no status endpoint returns remaining TTL or staged operations. The UI’s timer and request list are explicitly client estimates. A future status contract replaces estimates without changing presentation types.

## 17. Graph architecture

### 17.1 Data/layout separation

Pipeline:

```text
contract response
  → domain graph normalization
  → visibility pruning
  → worker layout input
  → coordinates
  → interactive graph + synchronized table
```

Proof export reads the domain graph, not layout output.

### 17.2 Scale controls

- deduplicate nodes by CID;
- reject conflicting payloads for the same CID as contract errors;
- cap initial depth and node count;
- expand from selected frontier;
- retain collapsed frontier summaries;
- allow field/layer filtering before layout;
- cancel obsolete layouts;
- virtualize table alternative;
- serialize graph selection into addressable route state without embedding protected payload.

## 18. Diagnostics and local observability

The application emits structured local diagnostic records:

```ts
export interface SafeDiagnosticEvent {
  name: string;
  occurredAt: string;
  nodeKeyHash?: string;
  actorKind: "anonymous" | "token" | "none";
  routeKind: string;
  resultCategory?: string;
  durationBucket?: string;
  correlationID?: string;
}
```

No raw endpoint, identity, identifier, query, variable, policy, value, token, header, or response body is allowed.

A diagnostic export:

1. builds a manifest;
2. runs centralized redaction;
3. shows the manifest to the user;
4. requires explicit download;
5. records the application, browser, capability, and safe error categories;
6. excludes raw protected caches.

Remote telemetry is absent by default.

## 19. Build and release architecture

### 19.1 Frontend release

Each release produces:

- static `dist` archive;
- checksum file;
- signed provenance/attestation;
- software bill of materials;
- capability compatibility matrix;
- release notes;
- fixture and end-to-end test report.

### 19.2 DefraDB consumption

The DefraDB download script pins an exact Studio release and verifies its checksum before extraction. The embedded build includes the verified `dist` assets.

### 19.3 Runtime metadata

The application exposes a local About manifest:

- Studio version and commit;
- build date;
- supported API/capability ranges;
- asset integrity revision;
- deployment mode;
- no secrets.

### 19.4 Rollback

Rollback is a release-asset pin change. Browser storage migrations must tolerate opening data written by the immediately newer Studio minor version or quarantine it without failure.

## 20. Testing seams

### 20.1 Pure domain tests

- evidence-state derivation;
- identifier parsing;
- commit-layer normalization;
- graph deduplication;
- status semantics;
- command risk classification;
- redaction;
- mutation operation detection;
- capability gating.

### 20.2 Contract tests

- generated OpenAPI against live handler responses;
- DQL introspection fixtures;
- GraphQL partial-data/error behavior;
- SSE stream grammar;
- capability version negotiation;
- unknown enum/field forward compatibility;
- index lifecycle response shape;
- transaction CORS preflight.

### 20.3 Scenario tests

Use deterministic multi-node fixtures for:

- concurrent heads and LWW tie resolution;
- counters;
- soft-deleted data;
- missing block;
- valid/invalid/unsigned signature;
- encrypted field with missing key;
- placeholder version and missing Lens;
- connected peer with no subscription;
- inactive replicator;
- sync timeout after partial movement;
- policy-filtered result;
- failed index and action;
- truncate partial-failure simulation.

### 20.4 End-to-end modes

Every release tests:

- embedded same-origin;
- hosted cross-origin with token;
- hosted CORS rejection;
- hosted transaction header;
- TLS failure classification;
- anonymous and authenticated contexts;
- read-only deployment lock;
- compact and wide viewport;
- keyboard and screen-reader critical paths.

## 21. Architectural release gates

The architecture is ready for v1 when:

1. raw endpoint responses cannot enter feature components;
2. evidence states are exhaustive at compile time;
3. all commands pass through the read-only and context guards;
4. cache partition tests prove actor and transaction isolation;
5. OpenAPI/live-response drift fails CI;
6. authenticated SSE works in embedded and allowed hosted origins;
7. hosted transaction preflight succeeds;
8. private keys and raw bearer tokens are absent from serializable application state;
9. graph scale and accessible alternative tests pass;
10. release artifacts are pinned, checksummed, and reproducible;
11. embedded operation has no required third-party request;
12. diagnostics pass the sensitive-data corpus.
