# Proposed technical architecture

## Status

This is a recommendation, not a locked ADR. It is designed to preserve the
useful historical stack while making DefraStudio's domain, safety, and delivery
requirements enforceable.

## Runtime modes

### Embedded same-origin - primary

- DefraStudio builds to static ESM assets.
- DefraDB embeds one verified `dist` tree into its binary.
- API, OpenAPI, health, and other server routes take precedence over the
  static catch-all.
- Production requires no third-party font, icon, analytics, telemetry, or
  hosted-service request.
- Deep-link fallback serves `index.html` only for valid application routes;
  it never converts API or missing-asset responses into the shell.

### Hosted direct-connect - secondary

- The same static artifact connects directly to a selected node.
- Endpoint validation, TLS, CORS/PNA, token audience, and capability errors
  are shown separately.
- Tokens remain in memory by default.
- The hosted origin never proxies or receives user data or private keys.

### Browser/WASM - capability-gated

- WASM is a typed runtime adapter, not a special application fork.
- Boot is staged with progress, failure, retry, detach/timeout truth, and
  runtime metadata. The audited JS bridge has no AbortSignal, so UI stop-
  waiting cannot be labeled operation cancellation.
- Local ACP and SourceHub are explicit user-selected modes.
- A failed SourceHub probe never silently changes the authority system.
- Default embedded use is disposable with untrusted durability until database,
  Local DAC, and NAC state prove co-persistence/recovery through a real virtual
  filesystem. Database state may persist while ACP state does not; closing is
  not a wipe.
- Fresh NAC bootstrap, collection-version sync, browser listener, purge/reset,
  and SourceHub actor/signer alignment are independent behavioral capability
  gates; exported method presence never enables them.
- Heavy WASM/ACP code is excluded from remote/embedded initial bundles.

### Optional desktop - later

The domain and adapter seams should allow a desktop credential provider and
filesystem integration later, but no desktop shell is required for v1.

## Layer model

```text
presentation
  routes, shells, tables, forms, editors, graphs, inspectors, dialogs

application
  commands, queries, request coordination, reviews, diagnostics, exports,
  route continuity, read-only and capability policy

domain
  evidence, identifiers, node/actor/transaction context, collections,
  documents, schemas/overlays, migrations, commits, policies, peers, sync
  jobs, actions

adapters
  HTTP/OpenAPI, DQL/GraphQL, SSE, operational events, commit decoding,
  browser-WASM, SourceHub, local companion, Lens inspection, compatibility

infrastructure
  authenticated fetch, cancellation, clock, storage, workers, hashing,
  redaction, structured diagnostics, build metadata
```

Dependency rule:

```text
presentation -> application -> domain
adapters --------------------> domain
infrastructure supports application and adapters
domain imports no browser, storage, network, React, or UI package
```

## Proposed workspace

```text
apps/
  studio/
    src/app/
    src/routes/
    src/features/

packages/
  domain/
    evidence/
    identifiers/
    node/
    identity/
    collections/
    documents/
    query/
    history/
    schema/
    migrations/
    indexes/
    views/
    network/
    access/
    operations/
  application/
    commands/
    queries/
    reviews/
    diagnostics/
    exports/
  adapter-http/
  adapter-dql/
  adapter-sse/
  adapter-wasm/
  adapter-sourcehub/
  adapter-companion/
  adapter-lens/
  adapter-compatibility/
  infrastructure-browser/
    fetch/
    storage/
    workers/
    hashing/
    redaction/
    diagnostics/
  ui-tokens/
  ui-primitives/
  ui-patterns/
  ui-icons/

fixtures/
  contracts/
  scenarios/
  golden/

test/
  builders/
  matchers/
  browser/
  accessibility/
  performance/

tools/
  assets/
  release/
  quality/
```

Feature routes consume packages; packages never import route code. Raw
OpenAPI/DQL/SourceHub/WASM response types remain inside their adapters.

## Domain foundations

### Evidence

```ts
type EvidenceState =
  | "known"
  | "absent"
  | "unknown"
  | "unsupported"
  | "not-authorized"
  | "not-applicable"
  | "partial"
  | "stale"
  | "error";

type EvidenceSource = {
  kind: "server" | "client-observation" | "derived" | "user-input";
  observedAt?: string;
  contractRevision?: string;
};

type EvidenceGap = {
  kind: "unknown" | "unsupported" | "not-authorized" | "stale" | "error";
  reason: string;
};

type Evidence<T> =
  | { state: "known"; value: T; source: EvidenceSource }
  | { state: "absent"; source: EvidenceSource }
  | { state: "unknown"; reason: string; source?: EvidenceSource }
  | { state: "unsupported"; capability: string; requiredVersion?: string }
  | { state: "not-authorized"; reason: string }
  | { state: "not-applicable"; reason: string }
  | { state: "partial"; value?: T; gaps: EvidenceGap[]; source: EvidenceSource }
  | { state: "stale"; value?: T; observedAt: string; reason: string }
  | { state: "error"; code: string; safeMessage: string; retryable: boolean };
```

Unknown is never represented as `undefined`. Only `known` may derive a
healthy status.

### Provenance

Facts and graph relationships additionally name their epistemic source:

```ts
type ProvenanceKind = "reported" | "derived" | "inferred" | "user-input";
```

`inferred` is never rendered like `reported`, and proof exports carry the
distinction.

### Context identity

Request/cache/stream identity includes:

- normalized endpoint identity;
- API and capability contract revisions;
- actor fingerprint;
- DAC backend/network and NAC status revision where relevant;
- transaction context;
- collection VersionID and global-schema/node-overlay fingerprints;
- current/historical CID and temporal-scope context;
- runtime mode;
- request parameters hash where results depend on parameters.

A context revision token is captured at request start and checked before data
enters active state.

### Command gateway

Every mutation passes through:

1. operation classification;
2. exact captured context;
3. read-only and deployment-lock guard;
4. capability and contract guard;
5. actor/authorization precondition;
6. input normalization and validation;
7. idempotency/retry declaration;
8. impact/review model;
9. explicit confirmation when required;
10. execution with correlation identity;
11. normalized receipt and safe diagnostics;
12. bounded invalidation and user-visible result.

Mutations are not retried automatically without a declared idempotency
contract.

Commands also declare a side-effect boundary:

- DefraDB transactional;
- DefraDB immediate/nontransactional;
- Local ACP immediate;
- SourceHub external transaction;
- P2P distributed request;
- companion process/filesystem/keyring;
- external embedding/provider request.

A multi-boundary workflow is a reviewable sequence/saga with per-command
receipts and partial recovery. It is never presented as one atomic transaction.

### DefraDB semantic contracts

- `GlobalCollectionSchema` and `NodeCollectionOverlay` are separate types.
- Version history is a predecessor tree/forest, not a general DAG.
- Causal `ParentEdge` (`heads` on the wire) and `CompositionEdge` (`links`) are
  separate domain unions.
- Current observed tip, historical target, raw DAG-era state, Lens-projected
  state, and current related state are separate temporal types.
- Local DAC, SourceHub DAC, NAC, transport auth and Studio policy are separate
  contexts.
- Policy expression uses an AST; actor, wildcard, object and userset subjects
  are distinct even when current mutation adapters support only a subset.
- Standard and encrypted indexes share no generic `secure index` abstraction.

## Adapter contract

Each adapter exposes typed normalized operations and a capability descriptor.
It owns:

- endpoint construction;
- input validation;
- authentication attachment;
- timeouts and cancellation;
- wire decoding and schema validation;
- error normalization;
- redaction classification;
- safe diagnostic fields;
- contract revision and compatibility behavior.

The UI never interprets raw status codes or GraphQL envelopes.

## State and storage

### Server state

TanStack Query remains a good candidate for server-state coordination, with
context-complete keys and centralized invalidation. The selection is locked
only after the dependency gate.

### Local application state

Use small stores by concern: shell layout, query drafts, connection metadata,
transaction tray, and feature-local selection. Do not place raw clients,
tokens, API responses, or the entire application in one global store.

### Browser persistence

Persist only:

- non-secret endpoint labels and normalized public configuration;
- theme/density/motion preferences;
- versioned pane/layout preferences;
- local query text and snippets after a privacy warning;
- capability-safe recent object references where explicitly approved.

Do not persist bearer tokens by default. Every persisted schema has a version,
validator, migration, quota/error behavior, and corruption quarantine.

## Routing

Routes use an opaque local `nodeKey`, never a raw endpoint or credential.
Actor context is session state and is absent from URLs.

Representative routes:

```text
/n/:nodeKey/overview
/n/:nodeKey/data/:collectionRef/documents/:docID
/n/:nodeKey/data/:collectionRef/model
/n/:nodeKey/query/:localTabID
/n/:nodeKey/history/commit/:cid
/n/:nodeKey/network/peers/:peerID
/n/:nodeKey/access
/n/:nodeKey/operations
/n/:nodeKey/settings
```

Routes may contain public stable identifiers needed to resolve an object.
They never contain tokens, queries, variables, policies, document values, or
protected evidence.

## Editors and graphs

- CodeMirror remains the leading editor candidate after local schema-aware,
  accessibility, CSP, bundle, and licensing review.
- Use a real GraphQL/SDL parser, not regex conversion.
- Graph domain data and visual layout coordinates are separate.
- Large layouts run in a worker with cancellation.
- Graph selection is synchronized with a virtualized table/list.
- Proof/export reads domain data, never layout output.
- Any XYFlow/Dagre continuation requires keyboard, CSP, bundle, scale, and
  license gates.

## Observability and reproducibility

Each meaningful operation records a safe structured event with:

- controlled event name;
- occurrence time;
- hashed node key when allowed;
- actor kind, never token or raw identity;
- route/operation kind;
- result category;
- duration bucket;
- correlation identity;
- safe parameters hash;
- API/capability contract revision;
- DefraStudio version and commit.

Remote analytics is absent by default. Diagnostic export first builds and
redacts a manifest, then lets the user inspect it before download.

## Build and release

Every release produces:

- content-hashed static `dist` tree;
- deterministic archive and manifest;
- checksum;
- SBOM;
- provenance/attestation and signature where available;
- supported API/capability matrix;
- test/accessibility/performance report;
- runtime About manifest;
- rollback pin and verification record.

DefraDB downloads to isolated staging, validates archive paths/types/count/
expanded size and identity, then replaces the embedded tree atomically.

## Decisions still open

- Incremental historical-source migration versus clean-room behavior parity.
- npm versus pnpm workspace.
- Router implementation.
- Accessible headless primitive library versus app-owned primitives.
- General operational icon library.
- Production monospace family.
- Graph rendering/layout continuation after scale and a11y spike.
- Component workbench implementation.
- WASM worker strategy and delivery boundary.

Each dependency decision requires license, maintenance, vulnerability, CSP,
accessibility, browser, bundle, and fixture-test evidence before lock.
