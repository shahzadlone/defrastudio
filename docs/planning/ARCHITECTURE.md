# Proposed technical architecture

## Status

[ADR-0002](decisions/0002-select-web-toolchain.md) locks React, strict
TypeScript, Vite static output, and npm as the production web toolchain and
repository package-manager/CI truth. The R01
maintainer record also locks encrypted-vault defaults, disposable
Browser-WASM, proof-gated browser P2P, dual SourceHub signer bridges, a broader
reviewed typed companion registry, and Linux then macOS then Windows companion
delivery. Those decisions do not claim their implementations or validation are
complete. Router, state, UI primitives, editor, graph, WASM, companion, and
other feature dependencies remain open behind their individual gates.

R03.1 is complete in commit `d239667`. R03.2 is a completed source-only slice
under [ADR-0004](decisions/0004-add-application-coordination-kernel.md): the
private `@defrastudio/application` workspace depends only on the exact local
domain workspace and owns request/stream transition rules. Its 65 focused tests,
final 145-test A-008 aggregate, and independent clean code/integration audits
pass after correction and replay. It does not
authorize an adapter, transport, network call, storage, clock/timer,
cancellation execution, node behavior, or UI.

R03.3 is complete under
[ADR-0005](decisions/0005-add-deterministic-parameter-and-build-identity.md)
in commit `bb06a28`.
It adds bounded canonical parameter preparation, an application-owned SHA-256
port, opaque context-bound parameter identities, query-key version 2, and a
deterministic Studio build descriptor. Its A-009 ledger, 111 focused tests,
190-test aggregate, and independent clean audits pass. It adds no production
crypto provider, adapter, cache, build-plugin injection, environment/Git
lookup, diagnostics, redaction, persistence, node behavior, or UI.

R03.4 is complete under
[ADR-0006](decisions/0006-add-central-redaction-and-diagnostic-events.md). Its
closed diagnostic vocabulary, authentic projections, bounded authority, and
immutable manifest previews passed A-010 and their independent post-source
audits. The bounded R03.5 source-only command gateway is now present under
[ADR-0007](decisions/0007-add-source-only-command-gateway.md) after clean pre-
source audits. Its 170/170 focused matrix, 340/340 native aggregate, canonical
`npm run check`, and fresh final API/contract, security, and corrected evidence/
documentation audits pass with no unresolved P0/P1 or correction-required P2;
A-011 is PASS.
Neither slice adds an adapter, transport, wire request, node effect, storage,
clock, sink, command execution, or UI.

The completed R04.1 slice is governed by
[R04_SHELL_ROUTING.md](R04_SHELL_ROUTING.md) and ADR-0008. It may add only pure
application-owned canonical shell-route parsing, serialization, and bounded
local profile-directory resolution. A-012 is PASS after its focused/full gates,
one corrected post-source P2, and three clean final audit tracks. The
Studio package continues to reject the
`@defrastudio/application` package root: a later presentation slice needs a
narrow shell-specific entry point so R03 authority constructors do not become
presentation dependencies by accident. That narrow composition remains an
independently gated R04.2 concern. The accepted boundary is specified in
[R04_FIXTURE_SHELL.md](R04_FIXTURE_SHELL.md) and ADR-0009: Studio may import
only `@defrastudio/application/fixture-shell`, whose facade privately invokes
R04.1 synthetic scenarios and emits no path, key, route, directory, or R03
authority. A-013's pre-source gate is PASS; bounded implementation is
present, its 382/382 aggregate passes, and three final corrected-tree reviews
are CLEAN. A-013 is PASS.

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
- Browser P2P controls remain unavailable until dial, certificate,
  established-session, recovery, and compatibility probes pass. Even then the
  browser advertises dialing, never an inbound listener.
- SourceHub may use a versioned browser signer bridge or a companion keyring
  bridge behind one normalized actor/account/signer/session/receipt contract.
- Heavy WASM/ACP code is excluded from remote/embedded initial bundles.

### Optional local companion - phased

The loopback companion exposes a broader reviewed typed capability registry for
approved lifecycle, filesystem, keyring, signer, log, and diagnostic work. It
never accepts arbitrary executables, shell strings, environment maps, inherited
working directories, globs, or unresolved paths. Linux is the first release
gate, macOS second, and Windows third; no desktop shell is required.

## Layer model

```text
presentation
  routes, shells, tables, forms, editors, graphs, inspectors, dialogs

application
  request and stream coordination, commands, queries, reviews, diagnostics,
  central safe-event projection, diagnostic policy/manifest previews, exports,
  route continuity, read-only and capability policy

domain
  evidence, identifiers, node/actor/transaction context, collections,
  documents, schemas/overlays, migrations, commits, policies, peers, sync
  jobs, actions

adapters
  HTTP/OpenAPI, DQL/GraphQL, SSE, operational events, commit decoding,
  browser-WASM, SourceHub, local companion, Lens inspection, compatibility

infrastructure
  authenticated fetch, cancellation, clock, storage, workers, hashing, build
  metadata, future keyed pseudonyms and approved diagnostic sinks
```

Dependency rule:

```text
presentation -> application -> domain
adapters --------------------> domain
infrastructure supports application and adapters
domain imports no browser, storage, network, React, or UI package
```

## Selected workspace shape

```text
apps/
  studio/
    src/app/
    src/routes/
    src/features/

packages/
  domain/
    src/evidence.ts
    src/values.ts
    src/context.ts
    src/build-identity.ts
    # Later domain families:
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
    src/request-settlement.ts
    src/stream-ownership.ts
    src/parameter-identity.ts
    src/parameter-snapshot-store.ts
    src/studio-build-identity.ts
    # Later application families:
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

Presentation feature modules consume narrowly reviewed package subpaths;
packages never import presentation modules. The canonical route grammar is
application-owned, but presentation must not consume its sink-unsafe values
directly. Accepted R04.2 instead exposes only the sanitized fixture-shell
facade. Raw OpenAPI/DQL/SourceHub/WASM response types remain inside their
adapters.

R04.1 reaches only the exact `@defrastudio/domain/node-profile-key` entry from
application source. The entry re-exports the syntactic parser/type without
pulling the domain root's unrelated R03 catalogs into the presentation bundle.
Studio still cannot import any domain entry directly.

The `domain` and `application` entries above describe current ownership rather
than a brittle source-file count; family directories below them remain planned
ownership boundaries, not implemented packages. Parameter canonicalization and
Studio build resolution live in the application layer because they call ports.
The prepared-parameter capability, its private retained-snapshot store, command
authorities/catalog/resource gateway, and request-classification gate are also
application-owned. Structural context meaning, closed command values/DTOs,
build-role grammar, and descriptor grammar remain domain-owned.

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

type EvidenceSource =
  | { kind: "server"; provenance: "reported"; observedAt: IsoInstant }
  | {
      kind: "client-observation";
      provenance: "derived";
      observedAt: IsoInstant;
      basis: NonEmptyEvidenceReferences;
    }
  | {
      kind: "derived";
      provenance: "derived" | "inferred";
      observedAt: IsoInstant;
      basis: NonEmptyEvidenceReferences;
    }
  | {
      kind: "user-input";
      provenance: "user-input";
      observedAt: IsoInstant;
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
  | {
      state: "stale";
      value?: T;
      observedAt: IsoInstant;
      reason: string;
      source: EvidenceSource;
    }
  | { state: "error"; code: string; safeMessage: string; retryable: boolean };
```

Unknown is never represented as `undefined`. Only `known` may derive a
healthy status.

The implemented R03.1 contract additionally brands safe messages, source
references, capability/error identifiers, canonical instants, and fingerprints;
requires non-empty partial gaps; and preserves non-known discriminants through
value mapping. The exact incremental contract is
[`R03_EVIDENCE_CONTEXT_KERNEL.md`](R03_EVIDENCE_CONTEXT_KERNEL.md).

### Provenance

Facts and graph relationships additionally name their epistemic source:

```ts
type ProvenanceKind = "reported" | "derived" | "inferred" | "user-input";
```

`inferred` is never rendered like `reported`, and proof exports carry the
distinction. Source provenance also participates in R03 cache identity. A
user-entered endpoint fingerprint is valid selected input, but user-entered or
inferred node identity, capability, DAC, or NAC state is never accepted as
reusable observed proof.

### Context identity

Request/cache/stream identity includes:

- normalized endpoint identity;
- observed node identity separately from the selected local node profile;
- API and capability contract revisions;
- actor fingerprint;
- session credential fingerprint separately from the actor;
- DAC backend/network and NAC status revision where relevant;
- transaction context;
- collection VersionID and global-schema/node-overlay fingerprints;
- current/historical CID and temporal-scope context;
- runtime mode;
- request parameters hash where results depend on parameters.

A context instance plus monotonic revision is captured at request start and
checked before data enters active state. R03.1 structural keys include both and
quarantine incomplete node/identity/authority proof in a memory-only isolated
scope. DAC names Local versus SourceHub independently from the exact NAC
`not-configured`, `enabled`, or `disabled-temporarily` status. Captured
snapshots clone/freeze nested evidence and query-key construction accepts the
opaque snapshot rather than a caller-supplied cache scope. R03.3 removes the
public domain query assembler: the application-owned version-2 assembler now
requires an authority-proven prepared parameter identity and exact authentic
context, while the historical version-1 fixture remains quarantine evidence. A
generic unknown or untrusted user assertion never becomes a cross-context
reusable key.

### Request settlement and stream ownership

The R03.2 application kernel builds on an opaque, frozen structural context
identity minted from the full domain snapshot. It owns mutable coordination,
while domain continues to own immutable values and meaning. The exact contract
is [`R03_REQUEST_STREAM_KERNEL.md`](R03_REQUEST_STREAM_KERNEL.md); this summary
does not replace it.

- A request attempt has coordinator-minted owner and ingress leases, a unique
  attempt ID, a monotonic owner generation, and one accepted terminal
  observation. Only replaceable reads may supersede an occupied read owner;
  side effects are never automatically replayed.
- Detach, client abort, and proved server cancellation are distinct contracts.
  The adapter selects only a capability-proved contract; audited Browser-WASM
  maps requests to detach-only. An unmappable effect is adapter failure, not
  cancellation proof.
  After dispatch, local stop, deadline, or transport loss leaves a side effect
  at remote **outcome unknown** unless trusted evidence proves cancellation or
  a later verification proves the postcondition.
- Explicit-transaction requests serialize by trusted observed node identity and
  transaction fingerprint, including across endpoint aliases and context
  revisions. Completed bound transaction control closes that scope; partial,
  lost, or timed-out close is uncertain until the original owner lease supplies
  an exact digest-referenced resolution receipt.
- A logical stream ID has one controller across all presentation owners and one
  ingress per epoch. Admission rechecks the complete current context, enforces
  hard item/approximate-byte/per-event limits, records drops and continuity
  gaps, and retains capacity tokens rather than protected payloads.
- Revocation blocks publication before returning close/drain effects. Failed or
  unproved cleanup quarantines owner reuse. A cleanup receipt is accepted only
  for its exact owner, stream, epoch, and close contract; manual retry requires
  that proof for the prior epoch. Browser-WASM subscriptions remain unavailable,
  and explicit-transaction subscriptions remain unsupported at the audited
  revision.

One authoritative coordinator pair is scoped to an active Studio workspace/
runtime session. Retained attempt/epoch uniqueness is hard-capped; coordinator
rotation occurs only at a quiescent boundary after cleanup and uncertainty are
resolved or transferred into explicit recovery state.

All R03.2 effects are closed immutable instructions for a future adapter or
infrastructure caller. The coordinators do not execute them and perform no
automatic reconnect, scheduling, persistence, redaction, or UI state
management. R03.3 adds application-owned canonical hashing through an abstract
port; no production hash provider, network, storage, or runtime effect exists.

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

R03.5's normative source contract is
[`R03_COMMAND_GATEWAY.md`](R03_COMMAND_GATEWAY.md). It adds an application-owned
current-context generation, whole-snapshot command-capability decision, fixed
internal catalog, deployment-policy authority, current-publication-bound
parameter preparation, exact protected application-intent review, one-shot
acknowledgement/cancellation/parameter sealing, an opaque future non-read
classification grant, and safe preparation receipts. The source-only gateway stops at
`adapter-preparation-ready`: it has no wire materializer, final wire review,
request admission/dispatch, executable handoff, terminal observation, or final
command-result reducer. Those later transitions must distinguish wire-
materialized, adapter-claimed, externally attempted, backend-accepted, request-
completed, and command-result-verified. Every R03.2 admission requires an opaque
classification grant: a future audited query/operation classifier owns reads,
and the command gateway seals the grant for non-reads. R03.2 `begin` accepts the
opaque grant rather than a caller-constructed request spec. This prevents
relabeling a mutation as a read to bypass the gateway.

Gateway construction permanently and exclusively registers both its authentic
request coordinator and the matching prepared-parameter authority. Neither can
back a second gateway, even after disposal, so attempt and concurrency ownership
cannot be split across two same-kernel gateway maps.

Structural context publication is explicitly not source provenance. The future
adapter gate must require role-specific command/target/publication-bound evidence
before materialization and revalidate it before admission/claim. Materialization
must atomically inherit every reservation and revocation hook through one
session command-resource authority with atomic shared/exclusive multi-claims for
document/collection and transaction/command overlap; ownership transfer does not
remove the gateway-visible conflict entry or refill the aggregate byte quota. Immediate/
nontransactional and external
commands reject a bound DefraDB transaction, and v1 commands reject historical
temporal context. Local seal preserves the phase-spanning cancellation lease;
future materialization must win atomically against post-seal cancellation or
revocation and transfer equivalent cancellation ownership.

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
- closed normalization categories accepted by the application diagnostic
  authority, never caller-authored messages or arbitrary records;
- contract revision and compatibility behavior.

The UI never interprets raw status codes or GraphQL envelopes.

An adapter executing R03.2 effects must preserve their evidence strength. A
local abort/close acknowledgement is not a server cancellation receipt; stream
cleanup is not complete until the contract-specific drain/close proof is
normalized and returned to the coordinator.

Adapters expose the fullest safe capability set they can prove instead of one
least-common-denominator surface. Application/domain code distinguishes
requested configuration, capability, applicability, local validation, server
verdict, and postcondition evidence. DefraDB remains authoritative for behavior
and authorization; no adapter synthesizes an ACP verdict from UI state.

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
- query and builder drafts as encrypted-at-rest vault envelopes after an
  explicit vault ceremony, with a visible session-only/private mode;
- approved identity profiles as encrypted vault envelopes or opaque external/
  companion handles; decrypted secrets remain memory-only outside the vault;
- capability-safe recent object references where explicitly approved.

Do not persist plaintext bearer tokens or decrypted private material. Every
persisted schema has a version, validator, migration, quota/error behavior,
corruption quarantine, export/delete semantics, and threat-model tests.

## Routing

Routes use an opaque local `nodeKey`, never a raw endpoint or credential.
Actor context is session state and is absent from URLs.

R04.1 recognizes only the canonical source-level forms below:

```text
/
/n/:nodeKey/:workspace
```

The fixed v1 workspace identifiers are `overview`, `data`, `query`, `history`,
`network`, `access`, `operations`, and `settings`. Percent encoding, query,
fragment, redirects, raw upstream identifiers, and browser-history integration
are absent. A local profile key establishes syntactic navigation intent only;
it is not an endpoint, live session, node identity, actor, credential,
capability, authorization fact, or proof of non-secret provenance. A future
durable profile-reference authority must issue and successfully restore a
separately browser-eligible alias before browser/history use.

The following remain representative future object routes, not accepted R04.1
grammar:

```text
/n/:nodeKey/data/:collectionRef/documents/:docID
/n/:nodeKey/data/:collectionRef/model
/n/:nodeKey/query/:localTabID
/n/:nodeKey/history/commit/:cid
/n/:nodeKey/network/peers/:peerID
```

Future routes may contain a public stable identifier only after an explicit
visibility/local-reference contract proves it is suitable for browser history.
Private identifiers use opaque local references. Routes never contain tokens,
queries, variables, policies, document values, or protected evidence.

### Accepted runtime profile-reference authority contract

R04.3 authorizes one source-only `LocalProfileReferenceAuthority` in the
application package root. It is not a DefraDB identity owner, NAC owner, DAC
owner, profile store, browser router, or presentation dependency.

The authority must keep `NodeProfileKey` values inside a private runtime
bijection and issue fixed `p1_` plus 32-lowercase-hex aliases through a captured
no-argument candidate source. Registration never passes the key, label,
endpoint, identity, actor, credential, or other profile data to that source.
Required constructors/intrinsic operations are captured at module evaluation,
and local bounded ASCII validation avoids post-callback dispatch through mutable
realm prototypes; an exact test-only narrow import proves parser conformance.
Active bindings, alias-only lifetime tombstones, retry work, and snapshot output
are hard-bounded. Retirement removes the raw private key from authority-managed
maps, records, and lease metadata. Opaque registration leases are authority-
and-record-bound; selection leases are authority-and-global-generation-bound.
Every successful registration or retirement invalidates earlier selections;
selection and repeated resolution do not advance generation, and disposal
invalidates terminally.

Alias projections remain potentially sensitive, `runtime-only`,
`issuance: authority-bound`, and `browserSerialization: forbidden`.
The application root may resolve a current authentic lease to a private key,
but Studio receives no authority or new subpath. A later persistence boundary
must atomically restore the authority lineage, mapping, and tombstones and
certify the real candidate source before a distinct durable reference can enter
browser routing. Protected-context invalidation during profile switching,
History API integration, mounted navigation, and authentic current context
follow as separate gates.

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

The source-only application boundary may prepare a safe structured event for a
meaningful operation. It reads no clock, persists nothing, and sends nothing.
Each accepted event is one member of a closed revisioned union and may contain:

- controlled event and message-template identifiers;
- a known-withheld occurrence state after validating and discarding a supplied
  canonical instant, or an explicit unavailable state;
- no node pseudonym in diagnostic version 1; a future keyed, session-local
  pseudonym requires a separately gated provider and never falls back to a raw
  node key or plain dictionary-guessable digest;
- actor kind, never token or raw identity;
- controlled request, stream, parameter, or build operation category;
- result category;
- duration bucket;
- an opaque authority-local correlation alias minted from authentic object
  identity, never an operation/request/stream ID or structural context key;
- a fresh export-local re-alias in each diagnostic manifest preview; session
  aliases and plain hashes never cross that boundary;
- safe API/capability evidence state; and
- an allowlisted self-reported DefraStudio build projection with product-
  version availability but without exact version text, commit, toolchain, or
  stable fingerprints by default.

The application diagnostic authority accepts only authentic kernel objects and
closed inputs. It never serializes request, stream, context, parameter, build,
error, or adapter objects wholesale and never treats `SafeMessage`, an ID, a
digest, or a fingerprint as proof of redaction. Raw protected technical detail
is a separate future authority and does not enter the version-1 event ledger.

Studio source/build identity, emitted-artifact digest, selected-node build
evidence, and the audited upstream compatibility combination use separate
types. None is an authenticity attestation by itself.

Remote analytics is absent. R03.4 can build only a pure, bounded, immutable
diagnostic manifest preview from already-safe events. Clipboard, serialization,
archive, filesystem, download, persistence, and analytics remain later sinks;
both future copy and download actions must inspect the exact final tree first.

## Build and release

npm owns the repository lockfile, contributor commands, CI cache, and
dependency-update workflow. Consumer installation documentation may cover npm,
pnpm, Yarn, and Bun without creating multiple repository lockfile truths.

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

- Router implementation.
- Accessible headless primitive library versus app-owned primitives.
- General operational icon library.
- Production monospace family.
- Graph rendering/layout continuation after scale and a11y spike.
- Component workbench implementation.
- WASM worker strategy and delivery boundary.

Each dependency decision requires license, maintenance, vulnerability, CSP,
accessibility, browser, bundle, and fixture-test evidence before lock.
The accepted R02 foundation evidence is recorded in
[DEPENDENCY_REGISTER.md](DEPENDENCY_REGISTER.md); it does not approve any
feature dependency.
