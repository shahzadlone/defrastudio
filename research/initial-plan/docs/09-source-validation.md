# 09 — DefraDB source validation

## 1. Validation record

| Field | Value |
|---|---|
| DefraDB repository | `../befradb` from the DefraStudio repository root |
| Source revision | `30498038191bd9c4a46e44cfd6a5f25f6ba92c51` |
| Branch observed | `develop` |
| Validation date | 2026-07-28 |
| Validation method | Static inspection of implementation, public client types, OpenAPI construction, tests, CLI copy, and internal semantic documentation |
| Runtime test in this pass | Not performed; this record distinguishes source-confirmed behavior from contracts that still require executable conformance tests |
| Research inputs | [DEFRA_GUI.md](../DEFRA_GUI.md) and the [interactive visual summary](../defra_gui_visual/index.html) |

At validation time, the DefraDB working tree had no tracked modification from this work. Its only reported items were the pre-existing unrelated untracked files `CONTEXT_REVIEW_STYLE.md`, `WHY_20X.md`, and `dac-commits-plan.md`.

## 2. Reading this record

### 2.1 Evidence labels

| Label | Meaning |
|---|---|
| **Source-confirmed** | Directly represented by implementation, public type, generated route definition, or test at the pinned revision |
| **Derived** | A product consequence logically derived from multiple source-confirmed facts |
| **Documentation conflict** | Two repository sources make materially different claims |
| **Contract gap** | The GUI needs authoritative information or behavior that the current public surface does not provide |
| **Proposed** | A DefraStudio requirement or future API contract, not a claim about current DefraDB |

### 2.2 Validation boundary

This record validates the product plan against the pinned source. It does not certify deployment configuration, browser behavior, performance, compatibility with a different DefraDB revision, or runtime/OpenAPI conformance. Those are release tests in [08-acceptance-and-test-plan.md](08-acceptance-and-test-plan.md).

## 3. Executive result

The core product thesis is supported by the source:

- DefraDB exposes ordinary database work plus causal history, P2P movement, identity/authorization, signing, encryption, schema evolution, views, Lenses, transactions, actions, and destructive development operations.
- Its public P2P model already separates transport connection, passive subscriptions, outbound replicators, and one-shot synchronization.
- Collection metadata distinguishes deterministic definition properties from node-local infrastructure and includes active, materialized, branchable, embedded-only, placeholder, policy, index, encrypted-index, lineage, and vector-embedding state.
- Commit queries expose causal height, CIDs, DocIDs, links, heads, field deltas, collection-version identity, and signatures, but not a complete structured “why this value” or dependency-evidence contract.
- The current HTTP surface is sufficient for a credible Phase 1 database Studio, but not for every Phase 2 trust-debugging claim.

The plan therefore keeps a useful legacy-compatible UI while making Phase 2 claims depend on explicit evidence contracts. It does not infer authorization, key state, schema presence, convergence, or accepted actor identity from weaker signals.

## 4. HTTP runtime and delivery

### 4.1 Route mounting

**Source-confirmed.** [`http/handler.go`](../../befradb/http/handler.go) constructs one API router and mounts it at:

- `/api/v0` for backward compatibility;
- `/api/v1`;
- unversioned `/api`.

The same handler also exposes `/health-check`, `/openapi.json`, and a root static handler. The unversioned and versioned mounts sharing a router means a path prefix alone does not establish a distinct behavioral contract at this revision. DefraStudio must negotiate versions and capabilities instead of assuming that `/api/v1` proves all v1 product capabilities.

### 4.2 Middleware order

**Source-confirmed.** API requests pass through database/node context, transaction selection, and authentication middleware in [`http/handler.go`](../../befradb/http/handler.go). Collection-specific routes add collection lookup through [`http/middleware.go`](../../befradb/http/middleware.go).

**Derived.** A request can fail before its resource handler because of transaction parsing, transaction expiry, authentication, or collection lookup. The Studio error model must preserve those causes rather than reducing them to a generic request failure.

### 4.3 Embedded Explorer

**Source-confirmed.**

- [`http/handler_explorer.go`](../../befradb/http/handler_explorer.go) enables the root static file handler under the `explorer` build tag.
- [`explorer/explorer.go`](../../befradb/explorer/explorer.go) embeds the `dist` directory with `go:embed`.
- [`tools/scripts/download_explorer.sh`](../../befradb/tools/scripts/download_explorer.sh) downloads the `defradb-explorer` v1.0.0 release archive.
- [`explorer/README.md`](../../befradb/explorer/README.md) documents the Explorer build tag and default local address.

The `dist` tree is ignored and absent in the pinned checkout. The Unix script
streams the archive directly into `tar`; the Windows script downloads to a
fixed filename before extraction. No expected checksum, signature,
provenance, archive manifest validation, atomic replacement, or embedded
Explorer build metadata was located. No Explorer-specific static-serving or
deep-link regression test was located.

**Derived.** A static, same-origin DefraStudio build fits the established
delivery mechanism. The production artifact should replace or version the
current Explorer asset deliberately and remain compatible with `go:embed`.
Client-route fallback remains a runtime test requirement: the located handler
uses plain `http.FileServer`, so deep-link failure is a risk hypothesis until
the release artifact and its routes can be exercised.

The detailed dual-baseline, supply-chain, and acquisition record is
[Explorer pre-import baseline](planning/explorer-baseline.md).

### 4.4 Hosted-direct CORS

**Source-confirmed.** [`http/middleware.go`](../../befradb/http/middleware.go) currently permits `GET`, `HEAD`, `POST`, `PATCH`, and `DELETE`, and permits `Content-Type` and `Authorization` request headers. It does not include `x-defradb-tx`.

**Contract gap.** Hosted Studio cannot reliably send transaction-bound cross-origin requests because browser preflight may reject the transaction header.

**Planning response.** Embedded same-origin is the primary runtime. Hosted-direct remains supported only after the explicit-origin and transaction-header contract in [05-api-contracts.md](05-api-contracts.md) passes `AC-P0-05`.

## 5. Current public surface by product area

Paths in this section are available under the API mounts described in section 4.1.

### 5.1 Node and discovery

| Capability | Current source | Validation |
|---|---|---|
| Health | `GET /health-check` in [`http/handler.go`](../../befradb/http/handler.go) | Source-confirmed |
| OpenAPI | `GET /openapi.json` in [`http/handler.go`](../../befradb/http/handler.go) | Source-confirmed |
| Node identity | `GET /node/identity` in [`http/handler_store.go`](../../befradb/http/handler_store.go) | Source-confirmed |
| Sanitized node options | `GET /node/options` in [`http/handler_store.go`](../../befradb/http/handler_store.go) | Source-confirmed |
| Versioned Studio capabilities | No route found | Contract gap |
| Accepted active actor/session | No authoritative read route found | Contract gap |

Node identity is not actor identity. A browser-decoded token subject is also not proof that the node accepted the actor.

### 5.2 Collections, schema, views, and Lenses

**Source-confirmed.** [`http/handler_store.go`](../../befradb/http/handler_store.go) and [`http/handler_collection.go`](../../befradb/http/handler_collection.go) register:

- list/get, add, patch, and delete collection operations;
- active-version selection and migration registration;
- view creation and refresh;
- Lens add and list;
- collection-scoped index and encrypted-index operations;
- document and truncate operations.

[`client/collection_description.go`](../../befradb/client/collection_description.go) confirms that `CollectionVersion` includes:

- name, immutable version ID, and stable collection ID;
- collection-set metadata;
- query/view source and optional transform;
- previous version;
- fields;
- regular and encrypted indexes;
- optional policy;
- active, materialized, branchable, embedded-only, and placeholder flags;
- vector embedding configuration.

The type comments also confirm:

- a view may be computed or materialized;
- branchability enables collection-level verifiable history and is currently immutable at creation;
- a placeholder may exist before its definition arrives locally;
- embedding generation may call a third-party API inline with mutation and increase latency.

**Derived.** DefraStudio must distinguish shared collection definition from local indexes, migrations, materialization, and availability. It must also disclose embedding egress before a mutation.

### 5.3 Documents and DQL

**Source-confirmed.**

- [`http/handler_collection.go`](../../befradb/http/handler_collection.go) registers create, filtered update/delete, single-document get/update/delete, index, encrypted-index, and truncate routes.
- [`http/handler_document.go`](../../befradb/http/handler_document.go) supports document retrieval with deleted-document handling.
- [`http/handler_store.go`](../../befradb/http/handler_store.go) registers GraphQL/DQL `GET` and `POST`.
- [`client/request/select.go`](../../befradb/client/request/select.go) represents `ShowDeleted`.
- [`cli/document_delete.go`](../../befradb/cli/document_delete.go) states that document delete is soft delete and that data and commit history remain locally accessible through deleted-document queries.

**Derived.** Phase 1 can support schema-driven documents, exact DQL inspection, soft-deleted browsing, and compensating mutations. The UI must not describe ordinary document delete as local hard erasure.

### 5.4 Query explain and subscriptions

**Source-confirmed.**

- [`http/handler_store.go`](../../befradb/http/handler_store.go) supports GraphQL over HTTP and switches to `text/event-stream` for subscription behavior.
- [`docs/website/guides/explain-systems.md`](../../befradb/docs/website/guides/explain-systems.md) distinguishes Simple Explain from execution-backed Explain and states that execution-backed explain executes the plan.
- [`internal/db/subscriptions.go`](../../befradb/internal/db/subscriptions.go) bridges database update events into query subscriptions.

**Derived.** Explain must disclose whether execution occurs, especially for a mutation. The subscription UI needs explicit connecting, retrying, gap, pause, completion, and error states with a bounded client buffer.

### 5.5 History and commits

**Source-confirmed.**

- [`internal/request/graphql/schema/types/commits.go`](../../befradb/internal/request/graphql/schema/types/commits.go) defines commit query fields for causal height, CID, DocID, collection version, field name, delta, links, heads, signature, and count.
- [`internal/request/graphql/schema/types/descriptions.go`](../../befradb/internal/request/graphql/schema/types/descriptions.go) describes height as a location in the DAG.
- [`internal/core/block/store.go`](../../befradb/internal/core/block/store.go) assigns delta priority from Merkle-DAG height and updates heads.
- [`internal/core/block/block.go`](../../befradb/internal/core/block/block.go) sorts heads and links lexicographically for deterministic encoding.
- [`internal/core/crdt/ipld_union.go`](../../befradb/internal/core/crdt/ipld_union.go) enumerates field, document-composite, collection, collection-set, collection-definition, and counter delta families.

**Derived.** A useful causal graph and commit inspector can be built from the current DQL surface, subject to authorization and completeness. Causal height must not be rendered as a timestamp.

**Contract gap.** The inspected public surface does not provide one structured commit-detail response that declares:

- layer and decoded CRDT type as stable enums;
- dependency availability and authorization separately;
- materialized-value explanation;
- competing deltas and deterministic winner;
- proof receipt and verifier contract version.

The proposed contracts in [05-api-contracts.md](05-api-contracts.md) fill these gaps.

### 5.6 CRDT materialization

**Source-confirmed.**

- [`internal/core/crdt/README.md`](../../befradb/internal/core/crdt/README.md) describes Merkle-clock priority, LWW register selection, counters, and equal-priority tie behavior.
- [`internal/core/crdt/lww.go`](../../befradb/internal/core/crdt/lww.go) rejects a lower priority and compares serialized values when priority is equal.
- [`internal/core/crdt/counter.go`](../../befradb/internal/core/crdt/counter.go) implements counter delta materialization.

**Derived.** “Why this value?” must be CRDT-specific. An LWW explanation cannot be reused for counter aggregation, and a causal-height comparison cannot be mislabeled chronological last write.

The equal-priority LWW rule is deterministic lexicographic comparison of serialized delta data at this revision. A UI explanation must be contract-versioned so a future CRDT change cannot silently invalidate it.

### 5.7 P2P and synchronization

**Source-confirmed.**

- [`client/p2p.go`](../../befradb/client/p2p.go) exposes peer info, active connections, connect/disconnect, replicators, collection interests, document interests, document sync, collection-version sync, and branchable-collection sync as separate methods.
- The same file states that one-shot document sync does not create a future subscription and recommends timeouts.
- Collection-version sync waits until a version is found and strongly recommends a timeout.
- [`client/replicator.go`](../../befradb/client/replicator.go) provides replicator ID, addresses, collection IDs, active/inactive status, and last status change.
- [`http/handler_p2p.go`](../../befradb/http/handler_p2p.go) registers matching public routes.

**Derived.** Connected, subscribed, replicating, and synchronized are distinct. Replicator activity and last status change do not prove remote authorization, key availability, schema availability, complete replication, or convergence.

**Contract gap.** Current sync handlers return synchronously and do not expose a durable operation ID, result history, measurable progress, or resumable status. The public surface also lacks per-collection/per-peer remote authorization, schema, key, head, and convergence evidence.

### 5.8 Identity and authentication

**Source-confirmed.**

- [`http/auth.go`](../../befradb/http/auth.go) verifies bearer-token audience against the request host or configured allowed origins.
- It maps missing audience, audience mismatch, invalid subject, expired token, not-yet-valid token, and generic invalid token to distinguishable messages.
- [`http/auth_middleware_test.go`](../../befradb/http/auth_middleware_test.go) covers those branches and the allowed-origin audience behavior.
- [`http/handler.go`](../../befradb/http/handler.go) applies authentication to API routes.

**Derived.** DefraStudio can preserve useful authentication error distinctions when exposed, but it still needs a server-accepted session/actor response for a reliable global actor indicator.

### 5.9 DAC, NAC, and policy

**Source-confirmed.** [`http/handler_acp.go`](../../befradb/http/handler_acp.go) exposes write operations for document policy registration and actor relationship management, plus NAC relationship operations.

**Contract gap.** No inspected public route enumerates the actor-visible policy model and relationships or performs authoritative read/update/soft-delete/sync/manage/key-request simulation with a trace.

**Derived.** Phase 1 and Phase 2 must expose current mutation controls without pretending to provide a complete Access Lab. The Phase 3 simulator requires an authoritative backend contract and must keep authorization separate from key availability.

### 5.10 Signature verification

**Source-confirmed.** [`http/handler_block.go`](../../befradb/http/handler_block.go) exposes `GET /block/verify-signature`. It requires:

- block CID;
- public key;
- optional key type, defaulting to secp256k1.

Success returns an empty successful response; failure returns an error.

**Contract gap.** The route does not return a structured state for valid, invalid, unsigned, signer unknown, key unavailable, not authorized, unsupported, or verification error. It also requires the caller to supply the key rather than exposing a complete authorized signer-evidence workflow.

**Planning response.** DefraStudio uses a structured versioned verification contract for Phase 2 and never maps transport or authorization failure to “invalid signature.”

### 5.11 Indexes and actions

**Source-confirmed.**

- [`client/index.go`](../../befradb/client/index.go) separates static `IndexDescription` from `ListIndexesResult.Execution`.
- The comments map index lifecycle to action state: backfill in progress is building, backfill error is failed, and completed/no in-flight action is ready.
- [`client/action.go`](../../befradb/client/action.go) defines action kind, collection ID, subject, status, and error reason.
- [`http/handler_store.go`](../../befradb/http/handler_store.go) exposes the aggregate index list, encrypted-index list, and action list.

**Derived.** Index definition and lifecycle must render separately. Current actions do not support claims about execution ID, start/end time, numeric progress, cancellation, retry, or durable history.

### 5.12 Transactions

**Source-confirmed.**

- [`http/handler_tx.go`](../../befradb/http/handler_tx.go) creates read-only or read-write transactions, accepts a Go-duration or seconds idle TTL, returns only an integer ID, and exposes commit/discard routes.
- [`http/txn_cache.go`](../../befradb/http/txn_cache.go) defines a default idle TTL of 60 seconds.
- [`http/middleware.go`](../../befradb/http/middleware.go) selects a transaction from `x-defradb-tx`, acquires a lease for the request, and returns transaction-not-found behavior.

**Contract gap.** There is no public transaction-status read returning server remaining TTL, mode, state, or a staged-operation manifest.

**Derived.** The v1 tray may display the requested TTL and a client-estimated idle countdown. It must label that estimate, treat transaction-not-found as expired/unknown, and never carry a transaction across node or actor context.

### 5.13 Truncate, purge, and backup

**Source-confirmed.**

- [`internal/db/collection_truncate.go`](../../befradb/internal/db/collection_truncate.go) removes document/head, primary data, index, searchable-encryption, view-cache, and block data locally.
- Its deletion sequence deliberately runs without a transaction because of store transaction limits. The comments state that order permits a reattempt to eventually clear keys after partial failure.
- [`http/handler_collection.go`](../../befradb/http/handler_collection.go) exposes collection truncate.
- [`http/handler_extras.go`](../../befradb/http/handler_extras.go) restricts node purge to development mode and describes it as purging persisted data and restarting.
- [`http/handler_store.go`](../../befradb/http/handler_store.go) restricts basic backup import/export to development mode.
- [`internal/db/store.go`](../../befradb/internal/db/store.go) and [`client/backup.go`](../../befradb/client/backup.go) operate on server file paths; export can overwrite an existing file.

**Derived.**

- Truncate is local, permanent, non-transactional, and potentially partial. Recovery requires another authorized source that still holds suitable state.
- Node purge is a separate, development-only destructive operation.
- Basic backup is a server-filesystem workflow, not inherently a browser upload/download flow.

These facts determine the high-friction safety copy and confirmation requirements.

### 5.14 Operational events

**Source-confirmed.**

- [`event/event.go`](../../befradb/event/event.go) defines the internal event bus and action-execution event name.
- [`internal/db/action/action.go`](../../befradb/internal/db/action/action.go) publishes action events.
- [`internal/db/index_worker.go`](../../befradb/internal/db/index_worker.go) consumes action events.
- [`internal/db/subscriptions.go`](../../befradb/internal/db/subscriptions.go) uses internal update events for DQL subscriptions.

**Contract gap.** No inspected public HTTP route provides a permission-filtered operational event stream for index, action, transaction, peer, replicator, sync-job, collection-version, or key state.

**Derived.** The internal bus proves that operational state changes exist inside the process; it does not authorize a browser to receive them. Phase 2 and Phase 3 need an explicit public, scoped event contract.

## 6. Confirmed gaps and proposed contract mapping

| GUI evidence need | Current status | Required planning response |
|---|---|---|
| Versioned capabilities and limits | Missing | P0-01 capability/status contract |
| Node-accepted actor/session | Missing | P0-02 session/actor contract |
| Structured commit detail and dependency completeness | Fragmented across DQL fields and errors | P0-03 commit detail |
| CRDT-specific value explanation | Missing | P0-03 why-value contract |
| Structured verification states | Success/error only | P0-04 verification contract |
| Durable sync operation/result | Synchronous error/success only | P0-05 sync-job contract |
| Authorized operational events | Internal bus only | P1-01 event stream |
| Rich action lifecycle | Five current fields | P1-02 rich-action contract |
| Server transaction status | Create/commit/discard only | P1-03 status contract |
| Peer-by-collection auth/schema/key/convergence | Missing | P1-04 evidence contract |
| Schema and Lens dry-run | Mutation-oriented operations only | P1-05 preview contract |
| Policy/relationship inspection and authoritative simulation | Write operations, no complete read/simulate | P1-06 access contract |
| Scoped remote comparison | Missing | P2 remote summary |
| Portable proof bundle | Missing | P2 proof-bundle contract |

The contract definitions and example payloads are in [05-api-contracts.md](05-api-contracts.md). This table records need and current absence; it does not imply that the proposed paths already exist.

## 7. Repository inconsistencies found

### 7.1 Aggregate index OpenAPI drift

**Documentation conflict and executable contract risk.**

- [`http/openapi.go`](../../befradb/http/openapi.go) registers the schema named `index` from `client.IndexDescription`.
- [`http/handler_store.go`](../../befradb/http/handler_store.go) returns aggregate `map[CollectionName][]ListIndexesResult`.
- [`client/index.go`](../../befradb/client/index.go) shows that each result also contains `CollectionName` and `Execution`.

The OpenAPI schema can therefore omit runtime fields required by the Studio’s index-lifecycle UI.

**Disposition:** Phase 0 blocker. Runtime response and generated OpenAPI must be brought into conformance and protected by contract tests.

### 7.2 Transaction CORS header omission

**Source-confirmed interoperability defect.**

- [`http/utils.go`](../../befradb/http/utils.go) and [`http/middleware.go`](../../befradb/http/middleware.go) use `x-defradb-tx`.
- CORS in [`http/middleware.go`](../../befradb/http/middleware.go) allows only `Content-Type` and `Authorization`.

**Disposition:** Phase 0 blocker for hosted-direct transactions; not a blocker for same-origin embedded mode.

### 7.3 Delete terminology conflict

**Documentation conflict.**

- [`cli/document_delete.go`](../../befradb/cli/document_delete.go) and the generated CLI reference describe soft delete with retained data/history.
- [`docs/website/references/query-specification/mutation-block.md`](../../befradb/docs/website/references/query-specification/mutation-block.md) contains older copy stating that deletion completely removes a document.
- [`internal/db/collection_truncate.go`](../../befradb/internal/db/collection_truncate.go) implements actual local erasure for the distinct truncate operation.

**Disposition:** DefraStudio uses “Soft delete document” for ordinary delete and “Erase local collection state (Truncate)” for local erasure. The conflicting DefraDB documentation should be corrected upstream.

### 7.4 “Versioned path” versus capability version

**Derived ambiguity.** The same router is mounted beneath unversioned, v0, and v1 paths at this revision. A URL containing `/v1` is not sufficient proof of a semantic Studio contract version.

**Disposition:** Capability and evidence contracts carry their own versions, and startup rejects incompatible combinations.

## 8. Research claims checked

| Research claim | Result | Source basis |
|---|---|---|
| DefraDB needs more than CRUD visualization | Confirmed | Collections, commits, P2P, ACP, encryption indexes, views, Lenses, transactions, actions |
| Causal height is not wall-clock time | Confirmed | Commit descriptions and Merkle-clock implementation |
| Collection history can be branchable | Confirmed | `CollectionVersion.IsBranchable` and commit graph |
| Branchability is currently selected at creation and immutable | Confirmed at revision | `CollectionVersion` comments |
| Soft delete preserves history | Confirmed, with stale-doc conflict | CLI and deleted-document query support |
| Truncate is local and non-transactional | Confirmed | Truncate implementation |
| Connect, interest, replicator, and sync differ | Confirmed | Public `P2P` interface and routes |
| Replicator state proves convergence | Rejected | Type exposes active/inactive and last status change, not remote heads/convergence |
| Authorization proves decryptability | Rejected | Separate ACP and encryption subsystems; no contract equates them |
| Node identity proves active actor | Rejected | Node identity route is not an accepted session endpoint |
| Current verification provides full trust state | Rejected | Current route returns success or error for caller-supplied key |
| Current action API provides progress and durable history | Rejected | `ActionExecution` has no ID, timestamps, numeric progress, retry, cancel, or history |
| Current sync API provides a durable job | Rejected | Public methods are synchronous and return only error |
| Browser backup is upload/download | Rejected | Current basic backup takes server filesystem paths |
| Embedded static delivery is feasible | Confirmed | Existing Explorer `go:embed` path |

## 9. Architecture consequences

The source review makes these architecture decisions binding:

1. **Normalize, do not mirror.** DefraStudio adapters convert current heterogeneous responses into explicit domain evidence values.
2. **Partition by authority context.** Cache identity includes normalized endpoint, API/contract version, and actor fingerprint.
3. **Use a shared command gateway.** Transaction, identity, development mode, read-only state, safety tier, and idempotency are enforced before every mutation.
4. **Treat missing contracts as unavailable evidence.** Legacy discovery can enable known operations but cannot synthesize remote auth, key, schema, progress, or convergence.
5. **Keep causal and temporal models separate.** History layout uses DAG height; browser observation time is labeled locally.
6. **Separate local infrastructure from deterministic data definition.** Index state, local transforms, materialization, and replica state do not modify the shared schema’s meaning.
7. **Prefer same-origin embedded delivery.** Hosted-direct requires the explicit CORS and credential threat model.
8. **Keep destructive paths distinct.** Soft delete, compensating mutation, truncate, purge, and backup each have separate command classes.
9. **Version explanations and proof.** CRDT decoding, signature outcomes, and proof receipts declare their contract/version.
10. **Test runtime against OpenAPI.** Schema construction alone did not prevent the aggregate-index mismatch.

## 10. Evidence catalog

### 10.1 HTTP and public contracts

- [`http/handler.go`](../../befradb/http/handler.go): API mounts, health, OpenAPI, middleware, static fallback
- [`http/router.go`](../../befradb/http/router.go): shared route and OpenAPI registration
- [`http/openapi.go`](../../befradb/http/openapi.go): component schemas and API description
- [`http/middleware.go`](../../befradb/http/middleware.go): CORS, transaction, collection context
- [`http/auth.go`](../../befradb/http/auth.go): token acceptance and error mapping
- [`http/handler_store.go`](../../befradb/http/handler_store.go): collections, GraphQL, indexes, views, Lenses, actions, options, backup
- [`http/handler_collection.go`](../../befradb/http/handler_collection.go): document, index, encrypted-index, truncate routes
- [`http/handler_document.go`](../../befradb/http/handler_document.go): single-document operations
- [`http/handler_p2p.go`](../../befradb/http/handler_p2p.go): network routes
- [`http/handler_acp.go`](../../befradb/http/handler_acp.go): DAC/NAC mutation routes
- [`http/handler_block.go`](../../befradb/http/handler_block.go): signature verification
- [`http/handler_tx.go`](../../befradb/http/handler_tx.go): transaction create/commit/discard
- [`http/handler_extras.go`](../../befradb/http/handler_extras.go): purge

### 10.2 Public domain types

- [`client/collection_description.go`](../../befradb/client/collection_description.go)
- [`client/collection_field_description.go`](../../befradb/client/collection_field_description.go)
- [`client/field_kind.go`](../../befradb/client/field_kind.go)
- [`client/index.go`](../../befradb/client/index.go)
- [`client/encrypted_index.go`](../../befradb/client/encrypted_index.go)
- [`client/action.go`](../../befradb/client/action.go)
- [`client/p2p.go`](../../befradb/client/p2p.go)
- [`client/replicator.go`](../../befradb/client/replicator.go)
- [`client/request/select.go`](../../befradb/client/request/select.go)
- [`client/data_definition.md`](../../befradb/client/data_definition.md)
- [`client/secondary_indexes.md`](../../befradb/client/secondary_indexes.md)

### 10.3 Causal, CRDT, and operational implementation

- [`internal/request/graphql/schema/types/commits.go`](../../befradb/internal/request/graphql/schema/types/commits.go)
- [`internal/request/graphql/schema/types/descriptions.go`](../../befradb/internal/request/graphql/schema/types/descriptions.go)
- [`internal/core/block/store.go`](../../befradb/internal/core/block/store.go)
- [`internal/core/block/block.go`](../../befradb/internal/core/block/block.go)
- [`internal/core/crdt/README.md`](../../befradb/internal/core/crdt/README.md)
- [`internal/core/crdt/lww.go`](../../befradb/internal/core/crdt/lww.go)
- [`internal/core/crdt/counter.go`](../../befradb/internal/core/crdt/counter.go)
- [`internal/core/crdt/ipld_union.go`](../../befradb/internal/core/crdt/ipld_union.go)
- [`internal/db/collection_truncate.go`](../../befradb/internal/db/collection_truncate.go)
- [`internal/db/action/action.go`](../../befradb/internal/db/action/action.go)
- [`internal/db/subscriptions.go`](../../befradb/internal/db/subscriptions.go)
- [`event/event.go`](../../befradb/event/event.go)

### 10.4 Delivery and documentation

- [`explorer/explorer.go`](../../befradb/explorer/explorer.go)
- [`explorer/README.md`](../../befradb/explorer/README.md)
- [`tools/scripts/download_explorer.sh`](../../befradb/tools/scripts/download_explorer.sh)
- [`docs/website/guides/merkle-crdt.md`](../../befradb/docs/website/guides/merkle-crdt.md)
- [`docs/website/guides/explain-systems.md`](../../befradb/docs/website/guides/explain-systems.md)
- [`cli/document_delete.go`](../../befradb/cli/document_delete.go)

## 11. Revalidation triggers

This record must be refreshed when any of the following changes:

- DefraDB source revision pinned by DefraStudio;
- HTTP router, OpenAPI component, middleware, or auth behavior;
- collection, commit, index, action, replicator, or transaction public types;
- CRDT merge or tie-breaking logic;
- soft delete, truncate, purge, or backup semantics;
- DQL commit schema, Explain, or subscription framing;
- P2P sync/replicator behavior;
- ACP/NAC or encryption evidence boundaries;
- Explorer build, download, embed, or serving path;
- any proposed `/api/v1/studio` contract.

The refresh procedure is:

1. record the new source revision and working-tree state;
2. regenerate and diff OpenAPI;
3. run the consumer contract suite;
4. re-run targeted source searches for every gap in section 6;
5. update findings and requirements whose evidence changed;
6. execute the relevant acceptance scenarios;
7. attach the refreshed record to the release candidate.

## 12. Known limitations of this pass

- No DefraDB process was started, so route behavior was not empirically exercised.
- No browser preflight was sent, so the hosted CORS finding is source-confirmed and awaits executable acceptance.
- No live multi-node fixture was created, so replication and sync semantics were validated from interfaces, handlers, types, and comments.
- No policy engine was queried, so the absence of a public inspection/simulation route is a source-surface finding, not a claim about internal ACP capability.
- No production token or key was used.
- No performance conclusion was drawn from source structure.

These limitations are covered by the contract, integration, browser, adversarial, and performance gates in [08-acceptance-and-test-plan.md](08-acceptance-and-test-plan.md). They do not weaken the identified source contradictions or the requirement to show unavailable evidence truthfully.
