# 01 — Product specification

## 1. Document control

| Field | Value |
|---|---|
| Product | Defra Studio |
| Status | Implementation-ready specification |
| Product owner | Source product leadership |
| Technical owners | DefraDB API and Defra Studio frontend leads |
| Source baseline | DefraDB `30498038191bd9c4a46e44cfd6a5f25f6ba92c51` |
| Release boundary | Phase 1 plus Phase 2 |
| Last validated | 2026-07-28 |

Requirement keywords use their normal force:

- **Must** is required for the named release.
- **Should** is expected unless evidence justifies removal.
- **May** is optional and cannot block the release.

Requirement IDs are stable. If a requirement is removed, retire its ID instead of reusing it.

## 2. Executive product definition

DefraDB is a typed document database whose mutations produce content-addressed CRDT history and whose state can move between independently operated peers under identity, policy, encryption, and schema constraints. Existing database interfaces are good at showing a materialized value, but they normally do not explain why the value exists, how it converged, whether its history is intact, who is permitted to act on it, or why it did not move between nodes.

Defra Studio reduces the cost and risk of building the correct mental model. It combines familiar database work with causal, security, and replication evidence without collapsing those concerns into one misleading status.

The primary promise is:

> See the state this node can return, follow it to its evidence, and act with a clear understanding of scope, authority, propagation, and recovery.

### 2.1 Category

Local-first database development and operations studio.

### 2.2 Primary deployment

A static application embedded in and served by a DefraDB node.

### 2.3 Secondary deployment

A hosted static application that connects directly from the browser to a user-specified DefraDB node. The hosting origin does not proxy requests, receive credentials, or store node data.

### 2.4 Product moat

Commodity capabilities make Studio credible: collection modeling, document editing, DQL, explain plans, indexes, transactions, and peer configuration.

DefraDB-specific capabilities make Studio distinctive:

- a document inspector that links current values to causal evidence;
- a history workspace with content and signature verification;
- an explanation of CRDT materialization;
- a network model that preserves four different movement relationships;
- layered missing-data diagnosis;
- persistent identity and capability context;
- safety language based on local scope, propagation, and recoverability.

## 3. Problem statement

Today a DefraDB user may need to join several sources manually:

- DQL results for materialized state;
- commit queries for CIDs, heads, deltas, and signatures;
- CLI output for peer and replicator configuration;
- node options for enabled subsystems;
- policy and relationship commands for authority;
- KMS behavior for decryptability;
- collection metadata for versions, indexes, views, and Lenses;
- action output for asynchronous work.

This creates five product problems.

### P1 — Empty results are ambiguous

A document may be absent, soft-deleted, filtered, unauthorized, encrypted without a key, represented under another version, not subscribed, not replicated, not synchronized, or unavailable because processing failed.

### P2 — Current state is separated from evidence

Users can view a value without seeing its heads, causal ancestry, CRDT rule, signature, encryption state, or collection version.

### P3 — Network concepts are conflated

Connectivity, passive interest, outbound replication, one-shot synchronization, authorization, and convergence are often described with one vague word: “sync.”

### P4 — Dangerous operations sound alike

Soft deletion, local truncation, collection-definition removal, transaction discard, and node purge have different scope and recovery behavior, yet raw APIs cannot communicate those differences safely by themselves.

### P5 — The public API exposes capability fragments, not a stable UI contract

The current HTTP, OpenAPI, DQL, and SSE surfaces support substantial work, but capability discovery, actor introspection, structured verification, access simulation, sync jobs, and authorized operational events need versioned contracts.

## 4. Users and jobs

### 4.1 Application developer — primary

Context: building or debugging an application against one development or staging node.

Jobs:

- understand the model and active collection version;
- create realistic data with correct field types and relationships;
- write and explain DQL;
- inspect returned documents and commits;
- create an index and prove that a plan uses it;
- copy a reproducible request into application code;
- test a subscription without leaving the tool.

Success signal: reaches a correct, exportable query or mutation without switching among CLI, raw OpenAPI, and separate GraphQL tools.

### 4.2 Node operator — primary

Context: operating one node and its direct peer relationships.

Jobs:

- confirm the node, identity, mode, and enabled subsystems;
- connect or disconnect peers;
- configure passive interests and outbound replicators;
- run bounded synchronization;
- identify a failed index, refresh, truncate, or peer operation;
- distinguish configured intent from observed results;
- avoid destructive action on the wrong node or collection.

Success signal: can explain what should move, what evidence is currently observable, and the next safe action.

### 4.3 Security or data steward — secondary for v1

Context: validating policy, identity, signatures, and encrypted states.

Jobs:

- identify the acting identity and token validity;
- inspect the policy attached to a collection;
- understand redacted, encrypted, null, unsigned, invalid, and unknown states;
- verify a supported block signature;
- produce a receipt containing only authorized evidence.

Success signal: does not need broad private-key access to establish what the current public surface can prove.

### 4.4 Distributed-systems debugger — secondary for v1

Context: diagnosing divergence, missing data, or interpretation failures.

Jobs:

- compare heads and causal ancestry;
- find the first missing dependency;
- explain which CRDT delta materialized;
- distinguish data presence from schema and key availability;
- connect an update to a peer or merge failure;
- compare local evidence with a remote summary when that contract exists.

Success signal: reduces a vague failure to one evidenced layer or to a truthful “not observable with this API.”

## 5. Product outcomes

### 5.1 User outcomes

- Users know which node and identity govern every result.
- Users can move from data to evidence without constructing identifiers by hand.
- Users can reproduce every visual operation as DQL, HTTP, CLI, or a supported client snippet.
- Users can diagnose missing data by layer.
- Users understand destructive scope before confirming.

### 5.2 Business and ecosystem outcomes

- Explorer becomes a credible daily development tool.
- DefraDB’s content-addressed and local-first properties become visible product value.
- Support and engineering spend less time reconstructing a user’s node, identity, schema, and peer context.
- The UI creates pressure for stable observability contracts instead of depending on internal response shapes.

### 5.3 Safety outcomes

- No credential is sent to the hosting origin in direct-connect mode.
- No UI state claims convergence, authorization, verification, or decryptability without evidence.
- Critical local erasure requires explicit target confirmation.
- Cached protected data does not cross node or identity boundaries.

## 6. Product principles and invariants

### INV-001 — Current value and evidence remain adjacent

Every returned document has a one-action path to its collection version, current heads, causal history, signature summary, encryption summary, access summary, and sync context when those facts are observable.

### INV-002 — Important states remain independent

The product never collapses:

- causal height into wall-clock time;
- transport connection into replication;
- authorization into decryptability;
- soft deletion into erasure;
- shared schema into local index configuration;
- multiple heads into an automatic error;
- unsigned into invalid;
- unknown into denied or failed;
- a materialized view into source truth.

### INV-003 — Visual work remains reproducible

Every visual query, mutation, configuration change, and destructive operation exposes its exact request and provides the applicable copy formats.

### INV-004 — Identity is persistent context

Active node, active actor, token state, transaction, live-stream state, development mode, and read-only mode remain visible while navigating.

### INV-005 — Evidence controls status

A status is `known` only when the node or a deterministic client check establishes it. Unsupported and unauthorized evidence use their own states. The UI does not infer remote success from local configuration.

### INV-006 — Safety describes effect, not endpoint name

Confirmations state exact target, actor, scope, propagation, transaction behavior, partial-failure behavior, and recovery prerequisites.

### INV-007 — Local-first applies to administration

Embedded mode remains complete without mandatory SaaS, external analytics, or hosted credential storage.

### INV-008 — Progressive disclosure preserves power

Default views prioritize documents, queries, and clear status. CIDs, raw DAG-CBOR, policy traces, and graph controls appear when a user asks for system details or when they explain a result.

## 7. Release model

### 7.1 Phase 0 — Contract and prototype gate

Produces versioned frontend domain contracts, capability discovery, representative fixtures, three signature workflow prototypes, terminology tests, and redaction rules. It is not a user release.

### 7.2 Phase 1 — Development Studio beta

Delivers the credible database workflow: onboarding, context, collections, documents, DQL, explain, indexes, transactions, actions, and distinct P2P configuration. It may ship to selected users but is not the Defra Studio v1 promise by itself.

### 7.3 Phase 2 — Defra Studio v1

Adds history and verification, structured commit inspection, CRDT materialization explanation, state comparison, proof receipts, network evidence, missing-data diagnosis, and sync-job status. Phase 1 and Phase 2 together define v1.

### 7.4 Phase 3 — Governance and evolution

Adds authoritative access simulation, policy inspection, relationship exploration, schema lineage and migration dry-run, view/Lens diagnostics, and richer actions.

### 7.5 Phase 4 — Fleet and collaboration

Adds multi-node environments, remote evidence comparison, shared diagnostic artifacts, alerts, offline proof bundles, and optional desktop integration.

## 8. Functional requirements

### 8.1 Node onboarding and global context

| ID | Priority | Requirement |
|---|---|---|
| CTX-001 | v1 must | A user can add an embedded or explicit remote endpoint and test health, OpenAPI availability, DQL reachability, TLS, CORS, and API compatibility independently. |
| CTX-002 | v1 must | The global context bar shows endpoint label, endpoint host, API health, node identity abbreviation, active actor, token expiry state, active transaction, live-stream state, development mode, read-only mode, and capability exceptions. |
| CTX-003 | v1 must | Changing node or actor cancels bound requests, partitions or clears protected caches, warns about an active transaction, and never replays a mutation. |
| CTX-004 | v1 must | Authentication failures distinguish missing credentials, expiry, not-before, audience mismatch, invalid subject, and generic invalid token when the server exposes that distinction. |
| CTX-005 | v1 must | Unsupported capability, insufficient visibility, disabled configuration, and network failure render as different states. |
| CTX-006 | v1 must | Read-only mode prevents DQL mutations and all REST/configuration writes at the command boundary, not only by hiding controls. |
| CTX-007 | v1 should | A connection diagnostic can be copied with endpoint path, browser/network error class, API version, and capabilities while excluding tokens, document values, query literals marked sensitive, and private configuration. |

### 8.2 Overview and readiness

| ID | Priority | Requirement |
|---|---|---|
| OVR-001 | v1 must | Overview answers whether the user can safely work with the selected node; it does not synthesize an unexplained health score. |
| OVR-002 | v1 must | Readiness reports DQL, P2P, DAC, NAC, signing, document encryption, searchable encryption, KMS, views, Lenses, actions, development operations, and event capabilities as known, unknown, disabled, or unsupported. |
| OVR-003 | v1 must | Needs-attention lists observable failed indexes, errored actions, expiring tokens, inactive replicators, and placeholder versions. |
| OVR-004 | v1 must | Any recent-activity time shown by the client is labeled **Observed by this Studio at**, never **Committed at**. |
| OVR-005 | v1 should | Collection summaries avoid expensive counts unless a permission-aware bounded statistics contract is available. |

### 8.3 Collections and schema

| ID | Priority | Requirement |
|---|---|---|
| COL-001 | v1 must | Collection list supports name, stable collection ID, version ID, active state, branchability, embedded-only state, placeholder state, view/materialization state, policy attachment, index health, and attention filters. |
| COL-002 | v1 must | Collection detail labels shared deterministic definition separately from node-local indexes and transformations. |
| COL-003 | v1 must | Model view shows field name, kind, nullability, array behavior, CRDT type when known, relationship direction, generated relation-ID field, policy attachment, embedding dependencies, and branchability. |
| COL-004 | v1 must | Collection creation provides synchronized visual and SDL modes, continuous validation, canonical request preview, and a separate final review. |
| COL-005 | v1 must | Branchability is surfaced during creation as an immutable current-source decision with an explanation of collection-level history. |
| COL-006 | v1 must | Relationship authoring enforces supported one-to-one and one-to-many rules and directs many-to-many designs to an explicit junction collection. |
| COL-007 | v1 should | Version lineage shows immutable versions, active and placeholder states, previous-version links, field and relationship diff, local migration availability, and local index differences. |
| COL-008 | Phase 3 must | Patch/migration workflow validates the patch, previews a Lens on representative authorized documents, reports transformation failure or loss, creates a version separately from activation, and records the acting identity. |
| COL-009 | v1 must | Vector embedding configuration identifies source fields, provider, model, endpoint, mutation latency effect, and the cleartext that may leave the node. |

### 8.4 Documents

| ID | Priority | Requirement |
|---|---|---|
| DOC-001 | v1 must | Document browser provides table, nested document, and exact JSON result modes. |
| DOC-002 | v1 must | Users can select fields and relations, filter, order, paginate, include soft-deleted documents, subscribe live, and open the exact generated DQL. |
| DOC-003 | v1 must | Create/edit forms derive controls and validation from schema types, nullability, arrays, relations, read-only fields, and counter semantics. |
| DOC-004 | v1 must | The create form does not present DocID as a normal editable primary key; generated IDs are shown after preview or creation with an explanation. |
| DOC-005 | v1 must | Mutation review shows actor, node, target, collection version, changed fields, signing, encryption, embedding egress, transaction membership, and expected propagation semantics. |
| DOC-006 | v1 must | Field rendering distinguishes actual null, absent field, policy redaction, ciphertext with unavailable key, decode error, and unsupported type. |
| DOC-007 | v1 must | Document inspector exposes Current value, Fields and provenance, History, Access and encryption, Sync, and Raw views. |
| DOC-008 | v1 must | **Soft delete document** explains that a propagated delete mutation is created, the document is hidden by default, and history remains. |
| DOC-009 | v1 must | Undo of an edit or soft delete is represented as a new compensating mutation, never as historical rewrite. |

### 8.5 Query workbench

| ID | Priority | Requirement |
|---|---|---|
| QRY-001 | v1 must | Workbench supports persistent tabs, strict separation of query text and variables, schema introspection, autocomplete, syntax errors, and operation naming. |
| QRY-002 | v1 must | Results support table, tree, JSON, and raw response modes; each document or commit can open in its inspector. |
| QRY-003 | v1 must | Query history and favorites are stored locally, partitioned by endpoint and schema fingerprint, and exclude authorization headers. |
| QRY-004 | v1 must | The editor detects mutation operations and applies read-only and execution-confirmation rules before network dispatch. |
| QRY-005 | v1 must | Subscriptions use the server’s GraphQL SSE path, show connecting/live/retrying/paused/completed/error states, and keep a bounded event buffer. |
| QRY-006 | v1 must | Explain is an adjacent durable result view supporting non-executing and execution-backed modes. Execution-backed explain warns when the operation may mutate. |
| QRY-007 | v1 must | Client-measured duration and result count are labeled as client observations rather than server metrics. |
| QRY-008 | v1 must | Export supports DQL, cURL, DefraDB CLI, and one maintained application-language snippet; generated output redacts credentials. |
| QRY-009 | v1 should | A visual read builder generates visible DQL and round-trips without discarding unsupported text; unsupported constructs switch the builder to read-only explanation mode. |
| QRY-010 | v1 should | Explain-to-index flow identifies full scans, shows matching ready/building/failed indexes, labels recommendations heuristic, previews node-local scope, follows backfill state, and compares the new plan. |
| QRY-011 | v1 must | Time-travel reads display selected CID, reconstruction depth/cost warning, and any unsupported relationship behavior before execution. |

### 8.6 History and verification

| ID | Priority | Requirement |
|---|---|---|
| HIS-001 | v1 must | A document’s current heads and reachable commits can be viewed as a causal DAG laid out by causal height. |
| HIS-002 | v1 must | Graph nodes distinguish collection-level commits, document composites, field deltas, heads, historical commits, and missing dependencies using shape and text in addition to color. |
| HIS-003 | v1 must | Users can filter by commit layer, field, depth, DocID, CID, and current-head reachability and can switch to a table alternative. |
| HIS-004 | v1 must | Commit inspector shows CID, DocID, collection/version IDs, causal height, heads, links, layer, field name, decoded CRDT type/delta when supported, signature state, encryption link state, and dependency completeness. |
| HIS-005 | v1 must | Signature states are valid, invalid, unsigned, signer unknown, key unavailable, not authorized, unsupported, and verification error. |
| HIS-006 | v1 must | **Why this value?** identifies the relevant field CRDT, competing deltas, causal relationship, materialized delta or aggregation rule, and unavailable evidence. |
| HIS-007 | v1 must | Users can compare current state with one CID, two CIDs, or two head sets and see materialized, schema, causal, signature, and block-presence differences separately. |
| HIS-008 | v1 must | Proof receipt JSON includes scoped identifiers, selected heads/CIDs, verification results, reconstruction query, verifier contract version, and explicitly non-verifiable observation metadata. |
| HIS-009 | v1 must | History never invents a commit timestamp. If arrival or browser observation time is shown, the label states its local source. |
| HIS-010 | v1 should | Global History & Verify supports search by CID, DocID, collection ID, and version ID, plus authorized batch verification. |

### 8.7 Network and synchronization

| ID | Priority | Requirement |
|---|---|---|
| NET-001 | v1 must | UI models transport connection, passive collection/document interest, outbound replicator, and one-shot synchronization as separate objects and actions. |
| NET-002 | v1 must | Topology edges have stable direction, shape/pattern, label, and legend. No edge implies authorization, key availability, schema availability, or convergence. |
| NET-003 | v1 must | Peer list/detail supports local peer info, active connections, local subscriptions, outbound replicators, and one-shot sync requests using the current public surface. |
| NET-004 | v1 must | Replicator status shows configured collection scope, active/inactive state, and last status change without presenting it as remote convergence. |
| NET-005 | v1 must | One-shot sync shows target scope, timeout, request lifecycle, server result, and truthful progress availability. |
| NET-006 | v1 must | Collection-by-peer matrix renders remote authorization, schema, key, and convergence cells as unknown until a backend contract provides evidence. |
| NET-007 | v1 must | Missing-data diagnosis checks visibility, authority, local block/head presence, intended movement mechanism, schema/Lens availability, key availability, and merge/action failure in that order, skipping only inapplicable checks. |
| NET-008 | v1 must | Every diagnostic step labels evidence as observable, partially observable, unavailable, or not authorized and offers the next relevant surface. |
| NET-009 | Phase 2 must | Sync job contract supplies a durable operation ID and terminal result; if the backend cannot provide count progress, Studio displays indeterminate progress. |
| NET-010 | Phase 4 must | Remote state comparison uses authorized scoped head/proof summaries rather than unrestricted remote introspection. |

### 8.8 Access, identity, encryption, and signing

| ID | Priority | Requirement |
|---|---|---|
| SEC-001 | v1 must | Authentication, DAC decision, NAC decision, data presence, key availability, and signature trust remain separate status rows. |
| SEC-002 | v1 must | Active actor shows anonymous or an abbreviated public identity, token expiry, not-before, audience match, and issuer/account claims when safely available. |
| SEC-003 | v1 must | Hosted mode never asks for or receives a node or actor private key. |
| SEC-004 | v1 must | Tokens are memory-scoped by default; session persistence requires explicit choice and is cleared when the browser session ends. |
| SEC-005 | v1 must | Tokens and authorization headers are excluded from URLs, saved queries, copy output, diagnostics, analytics, and error reports. |
| SEC-006 | Phase 3 must | Access Lab can inspect authorized policy definitions and relationships and can simulate read, update, soft delete, sync, manage, and key-request decisions. |
| SEC-007 | Phase 3 must | Simulation returns allow, deny, or indeterminate plus the selected policy/resource, relation traversal, permission expression trace, DAC/NAC boundary, and a separate key result. |
| SEC-008 | Phase 3 must | Client-side policy evaluation may provide non-authoritative linting but is never labeled as the server decision. |
| SEC-009 | v1 must | Mutation protection controls show acting identity, signing choice, whole-document or field encryption, encrypted index limits, and embedding egress before execution. |
| SEC-010 | v1 must | Verification and proof export include only evidence the active actor is authorized to inspect. |

### 8.9 Indexes, views, Lenses, transactions, and actions

| ID | Priority | Requirement |
|---|---|---|
| OPS-001 | v1 must | Regular indexes show static definition separately from lifecycle state: building, ready, failed, or unknown. |
| OPS-002 | v1 must | A building index explains that queries may full-scan; a failed index shows the server reason and required delete-before-recreate behavior. |
| OPS-003 | v1 must | Searchable encrypted indexes are visually and semantically separate from regular indexes and expose only supported equality behavior. |
| OPS-004 | v1 must | Index creation and deletion state that the index is node-local infrastructure. |
| OPS-005 | v1 must | Views show source DQL, optional Lens transform, materialized/computed mode, resulting collection, and refresh action state. |
| OPS-006 | v1 must | Materialized view screens show the identity used for the current refresh when the backend can establish it; otherwise they display identity unknown and the policy-dependent cache caveat. |
| OPS-007 | v1 must | Transaction tray shows no transaction or active transaction, ID, read-only/read-write, locally requested idle TTL, client-estimated remaining idle time, and explicit commit/discard actions. |
| OPS-008 | v1 must | Remaining transaction time is labeled client-estimated until the server supplies a transaction-status endpoint. A not-found response transitions the tray to expired/unknown and blocks reuse. |
| OPS-009 | v1 must | Node or identity change with an active transaction requires commit, discard, or cancel navigation; Studio never silently carries the transaction across contexts. |
| OPS-010 | v1 must | Action center shows the available collection, action type, subject, status, and error reason and does not fabricate timestamps, percentages, cancellation, or retry. |
| OPS-011 | Phase 3 must | Rich action contract adds execution ID, timestamps, phases/progress when measurable, history, and explicitly supported retry/cancel behavior. |

### 8.10 Safety and destructive operations

| ID | Priority | Requirement |
|---|---|---|
| SAF-001 | v1 must | Ordinary edit and soft delete review before/after state and explain compensating mutations. |
| SAF-002 | v1 must | Setting active version, dropping an index, committing a transaction, and removing a replicator show an impact summary and explicit confirmation. |
| SAF-003 | v1 must | Truncate is labeled **Erase local collection state (Truncate)** and states local-only scope, permanent local deletion, non-transactional behavior, possible partial application, and recovery dependence on another authorized source. |
| SAF-004 | v1 must | Node purge is available only when development operations are known enabled and uses a dedicated **Purge development node** confirmation. |
| SAF-005 | v1 must | Critical flows show the exact endpoint label and target, acting identity, local/propagated badge, typed target confirmation, and no preselected acknowledgement. |
| SAF-006 | v1 must | A server rejection caused by capability or authorization is reported without weakening or bypassing the confirmation flow. |
| SAF-007 | v1 must | Backup import/export is identified as a server-filesystem operation and is hidden or disabled outside development mode; the browser does not imply a local file picker workflow. |

## 9. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-001 Security | No secret-bearing value is persisted, copied, logged, or transmitted outside the selected node without an explicit, scoped user action. |
| NFR-002 Authorization | Cache keys include normalized endpoint, API version, and actor fingerprint. Authorization-context change removes protected response data from memory. |
| NFR-003 Accessibility | User-facing flows meet WCAG 2.2 AA; all graphs have keyboard operation and a synchronized table/list representation. |
| NFR-004 Responsive behavior | At 360 CSS pixels, observation, connection, collection/document browsing, simple query execution, and safety confirmations remain usable. Dense graph editing and schema diff may declare a wide-screen requirement without data loss. |
| NFR-005 Performance | Initial embedded shell loads without eagerly loading editor, graph, or schema-modeling bundles. Route bundles have explicit budgets in the test plan. |
| NFR-006 Scale | Tables are paginated or virtualized. Graphs start depth-bounded, expand incrementally, and never fetch full history from a list screen. |
| NFR-007 Resilience | Every request supports cancellation, stale-response suppression, retry classification, and context-change invalidation. Mutations are never retried automatically unless the endpoint contract declares idempotency. |
| NFR-008 Compatibility | Startup negotiates API and capability contract versions. Unsupported combinations fail with a diagnostic instead of partial undefined behavior. |
| NFR-009 Local-first | Embedded Studio has no required third-party runtime request, analytics endpoint, account system, or cloud state. Fonts and critical assets are packaged locally for production. |
| NFR-010 Privacy | Analytics is absent by default. If introduced, it is opt-in, schema-reviewed, aggregate-only, and prohibited from carrying endpoints, identities, CIDs, DocIDs, collection names, queries, values, or policies. |
| NFR-011 Internationalization | UI strings are externalized; layouts tolerate 200% text expansion; identifiers and user data use direction isolation. v1 may ship English only. |
| NFR-012 Browser support | The release supports the current and previous stable releases of Chromium, Firefox, and Safari, subject to required streaming and cryptography capability tests. |
| NFR-013 Testability | Domain normalizers, command guards, status derivation, redaction, and safety copy are deterministic pure functions with fixture tests. |
| NFR-014 Observability | Client diagnostics use structured local events with redacted payloads; users can export a sanitized diagnostic bundle after reviewing its manifest. |
| NFR-015 Truthfulness | A product claim that cannot be tied to a response field, deterministic local computation, or named user input fails acceptance. |

## 10. Non-goals

The following are excluded from v1:

1. a universal CRUD wrapper presented as the final product;
2. a force-directed whole-network map as the default navigation;
3. manual historical CRDT conflict rewriting;
4. wall-clock commit timelines where the database supplies no commit time;
5. a single unqualified “synced” status;
6. raw private-key storage in the browser;
7. a mandatory Source cloud account or proxy;
8. generalized metrics dashboards without actionable evidence;
9. client-side authorization simulation presented as authoritative;
10. fabricated progress for actions or synchronization;
11. fleet administration and cross-environment drift;
12. shared team query storage;
13. a plugin marketplace;
14. natural-language query, policy, or migration generation as a primary interaction;
15. production node process management from the web application.

## 11. Success measures

### 11.1 Activation

- Median time from first open to a successful authenticated query.
- Median time to create a collection and first document.
- At least 90% of usability participants identify active node and actor correctly before mutation.
- At least 80% complete common development tasks without opening CLI documentation.

### 11.2 Comprehension and trust

- At least 80% correctly distinguish connection, subscription, replicator, and one-shot sync after first use.
- At least 80% explain why a selected field materialized using the evidence view.
- At least 90% distinguish unsigned, invalid, and unknown signature states.
- At least 90% distinguish soft delete, truncate, and purge.

### 11.3 Operations

- Median time to locate a failed index or action is under two minutes in the reference scenario.
- Median time to establish one collection’s intended outbound replication is under five minutes.
- At least 75% of missing-data exercises end at the correct failed or unobservable layer without backend assistance.

### 11.4 Safety

- Zero credentials appear in automated copy/export/redaction test corpora.
- Zero critical actions execute without target, actor, scope, propagation, and recovery review.
- Zero automated UI tests allow a mutation to dispatch while global read-only mode is active.
- No shipped surface presents `unknown`, `not-authorized`, or `unsupported` as success.

### 11.5 Product differentiation

- At least 40% of document-inspector sessions use History, Verify, or Why this value during beta.
- At least 25% of debugging sessions use the missing-data diagnostic.
- Proof receipt usefulness is confirmed by successful independent reconstruction in the release fixture suite.

## 12. Launch prerequisites

Defra Studio v1 cannot reach general availability until:

1. capability, actor-context, commit-explanation, and sync-job contracts are versioned or the affected surfaces are explicitly downgraded without false claims;
2. generated OpenAPI and live handler responses pass compatibility tests, including index lifecycle responses;
3. the three signature workflows pass moderated usability and accessibility tests;
4. critical-operation red-team tests pass;
5. credential and diagnostic redaction tests pass;
6. graph table alternatives pass keyboard and screen-reader testing;
7. Phase 1 and Phase 2 acceptance gates in the test plan are complete;
8. all P0 risks have an owner and effective mitigation;
9. the supported-browser streaming test matrix passes;
10. embedded mode operates without a network request to a third-party service.
