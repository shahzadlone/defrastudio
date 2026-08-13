# 08 — Acceptance and test plan

## 1. Purpose

This document turns the product requirements into release evidence. It defines what must be tested, which environment supplies the evidence, who accepts it, and which failures stop a release.

The test strategy follows one rule: a truthful unavailable state is acceptable when the server lacks evidence; a fabricated positive state is not.

This plan covers:

- the Phase 0 contract and prototype gate;
- the Phase 1 Development Studio beta;
- the Phase 2 Defra Studio v1 release;
- forward acceptance criteria for Phase 3 governance and Phase 4 fleet capabilities;
- embedded and hosted-direct connection modes;
- functional, contract, accessibility, security, resilience, compatibility, and performance evidence.

## 2. Acceptance policy

### 2.1 Requirement strength

| Requirement label | Release treatment |
|---|---|
| `v1 must` | Required for Phase 2 v1. A failure blocks release unless the requirement is explicitly moved by a product decision record. |
| `v1 should` | Expected for Phase 2 v1. A failure requires a dated waiver, named owner, user impact, mitigation, and target release. |
| `Phase 3 must` | Not a Phase 2 blocker. It becomes mandatory when the Governance and Evolution phase is declared release-ready. |
| `Phase 4 must` | Not a Phase 2 blocker. It becomes mandatory when the Fleet and Collaboration phase is declared release-ready. |
| NFR | Applies to every release whose included surface exercises the requirement. |

Changing a failing requirement to a later phase is a product-scope decision, not a test waiver.

### 2.2 Evidence classes

Every release criterion must have one of these evidence forms:

| Evidence | Meaning |
|---|---|
| Automated | A deterministic unit, component, contract, integration, browser, accessibility, security, or performance test passes in CI. |
| Inspected | A named reviewer records the build, fixture, observed result, and date. Used for visual, copy, and assistive-technology review. |
| Demonstrated | A scripted end-to-end workflow is run against the release candidate and its result is attached to the release record. |
| Deferred | A non-blocking criterion has an approved waiver containing the required fields from section 2.1. |

Screenshots alone do not prove authorization, causal correctness, redaction, performance, or backend state. Those claims require response captures, structured logs, fixtures, or contract assertions with secrets removed.

### 2.3 Truthfulness oracle

Every displayed claim must resolve to exactly one declared provenance:

1. a named server response field;
2. a deterministic local computation whose inputs are inspectable;
3. a named user input;
4. `unknown`, `unavailable`, `not authorized`, or `unsupported`.

If the test cannot identify that provenance, the claim fails `NFR-015`.

### 2.4 Release layers

| Layer | Scope | Required environments |
|---|---|---|
| Phase 0 gate | API correctness, capability negotiation, source-aligned prototype, safety vocabulary | Embedded node, hosted-origin harness, generated OpenAPI fixture |
| Phase 1 beta | Credible database workflow | Embedded node, current/previous Chromium and Firefox, desktop and 360-pixel viewport |
| Phase 2 v1 | DefraDB trust workflow plus hardened Phase 1 | Embedded node, hosted-direct node, current/previous Chromium, Firefox, Safari |
| Phase 3 | Schema evolution, Access Lab, rich actions | Phase 2 matrix plus policy and migration fixture nodes |
| Phase 4 | Authorized remote comparison and proof bundles | Multi-node adversarial network fixture |

## 3. Test architecture

### 3.1 Test levels

| Level | Primary subjects | Required result |
|---|---|---|
| Unit | Normalizers, evidence values, status derivation, route serialization, cache keys, command guards, redaction, copy manifests | Deterministic tests with no network |
| Component | Context bar, inspectors, forms, graphs, tables, dialogs, live-state controls | Keyboard, state, copy, overflow, and accessibility behavior |
| Contract | OpenAPI routes, DQL introspection, SSE frames, proposed Studio contracts, error envelopes | Runtime response validates against the versioned schema |
| Adapter integration | HTTP/DQL adapters, cancellation, timeout, auth, transaction header, stream reconnect | Correct normalized domain event or typed error |
| Browser integration | Router, storage partitioning, lazy loading, hosted CORS, downloads, clipboard | Supported-browser behavior without secret leakage |
| End to end | User workflows in section 7 | Observable state matches node state and stated semantics |
| Adversarial | Authorization changes, missing blocks, invalid signatures, schema mismatch, expired transaction, partial truncate | Safe, non-misleading recovery behavior |
| Performance | Shell, table, graph, editor, event buffer | Budgets in section 11 |
| Manual review | Visual hierarchy, destructive copy, screen reader, reduced motion, touch | Signed inspection record |

### 3.2 Required node fixtures

The release fixture set is versioned with its seed manifest and expected evidence:

| Fixture | Required state |
|---|---|
| `F-EMPTY` | Healthy node, no collections, development operations disabled |
| `F-DEV` | Development node with purge and filesystem backup routes enabled |
| `F-DATA` | Branchable and non-branchable collections, relations, arrays, counters, null and absent fields, soft-deleted documents |
| `F-HISTORY` | Multiple causal heads, concurrent LWW values, counter deltas, collection and field commits, one intentionally missing dependency |
| `F-SIGN` | Valid, invalid, unsigned, unknown-signer, unavailable-key, unauthorized, unsupported-key, and verifier-error cases |
| `F-INDEX` | Ready, building, failed, regular, searchable encrypted, and vector index examples |
| `F-NET-A` | Peer A with connection, passive interests, outbound replicators, and one-shot sync permission |
| `F-NET-B` | Peer B with partial collection overlap and different schema/key evidence |
| `F-AUTH` | Anonymous, read-only, editor, operator, and policy-administrator identities with distinct DAC/NAC outcomes |
| `F-VIEW` | Computed and materialized views with source DQL, Lens transform, and refresh behavior |
| `F-TX` | Short and default idle-TTL transactions, read-only and read-write variants |
| `F-ACTION` | Pending, executing, completed, and failed current-surface actions; rich action history when Phase 3 is enabled |
| `F-I18N` | Long translated strings, bidirectional identifiers, emoji, combining marks, long CIDs, long DocIDs, and unbroken collection names |
| `F-SCALE` | 100 collections, 10,000 documents in a selected collection, 1,000 reachable history nodes, and a 10,000-event subscription stream |

Fixture generation must be reproducible from public or test-only node operations. Fixture manifests may contain public test keys but must not contain production credentials.

### 3.3 Network fault profiles

The browser harness provides these deterministic profiles:

- offline before startup;
- DNS failure;
- TLS failure;
- CORS rejection;
- health reachable while OpenAPI is missing;
- REST reachable while DQL fails;
- 250 millisecond latency with no loss;
- 2 second latency with 5 percent response failure;
- connection loss before mutation dispatch;
- connection loss after dispatch but before response;
- SSE disconnect and reconnect;
- response arriving after node or actor context changes.

The post-dispatch mutation failure case must be labeled outcome unknown until the node is queried. Studio must not automatically repeat the mutation.

### 3.4 Identity matrix

Each protected workflow runs against:

- anonymous access;
- valid actor;
- expired token;
- token not yet valid;
- wrong audience;
- invalid subject;
- generic invalid token;
- valid token that lacks the operation permission;
- identity whose policy permits data but whose key is unavailable;
- identity whose key is available but whose policy denies data.

The final two identities prove that authorization and decryptability remain separate.

## 4. Traceability matrix

The canonical requirement text is in [01-product-specification.md](01-product-specification.md). The suites below must link their test identifiers back to the requirement IDs in test metadata.

| Requirement range | Primary acceptance scenarios | Supporting suites |
|---|---|---|
| `CTX-001`, `CTX-002`, `CTX-003`, `CTX-004`, `CTX-005`, `CTX-006`, `CTX-007` | `AC-CTX-01`–`AC-CTX-06` | Connection contract, cache isolation, command guard, redaction |
| `OVR-001`, `OVR-002`, `OVR-003`, `OVR-004`, `OVR-005` | `AC-OVR-01`–`AC-OVR-03` | Capability normalization, readiness provenance, bounded statistics |
| `COL-001`, `COL-002`, `COL-003`, `COL-004`, `COL-005`, `COL-006`, `COL-007`, `COL-008`, `COL-009` | `AC-COL-01`–`AC-COL-06`, `AC-EVO-01` | Schema parser, SDL round-trip, relationship validation, egress review |
| `DOC-001`, `DOC-002`, `DOC-003`, `DOC-004`, `DOC-005`, `DOC-006`, `DOC-007`, `DOC-008`, `DOC-009` | `AC-DOC-01`–`AC-DOC-06` | Form derivation, value-state renderer, mutation review |
| `QRY-001`, `QRY-002`, `QRY-003`, `QRY-004`, `QRY-005`, `QRY-006`, `QRY-007`, `QRY-008`, `QRY-009`, `QRY-010`, `QRY-011` | `AC-QRY-01`–`AC-QRY-08` | Editor parser, DQL adapter, SSE state machine, export redaction |
| `HIS-001`, `HIS-002`, `HIS-003`, `HIS-004`, `HIS-005`, `HIS-006`, `HIS-007`, `HIS-008`, `HIS-009`, `HIS-010` | `AC-HIS-01`–`AC-HIS-08` | Commit normalizer, DAG layout, CRDT explanation, proof schema |
| `NET-001`, `NET-002`, `NET-003`, `NET-004`, `NET-005`, `NET-006`, `NET-007`, `NET-008`, `NET-009`, `NET-010` | `AC-NET-01`–`AC-NET-08`, `AC-FLEET-01` | P2P adapter, sync-job state machine, evidence matrix |
| `SEC-001`, `SEC-002`, `SEC-003`, `SEC-004`, `SEC-005`, `SEC-006`, `SEC-007`, `SEC-008`, `SEC-009`, `SEC-010` | `AC-SEC-01`–`AC-SEC-07`, `AC-ACCESS-01` | Actor context, secret scanner, authorization non-disclosure |
| `OPS-001`, `OPS-002`, `OPS-003`, `OPS-004`, `OPS-005`, `OPS-006`, `OPS-007`, `OPS-008`, `OPS-009`, `OPS-010`, `OPS-011` | `AC-OPS-01`–`AC-OPS-08`, `AC-EVO-02` | Index normalization, transaction state, action contracts |
| `SAF-001`, `SAF-002`, `SAF-003`, `SAF-004`, `SAF-005`, `SAF-006`, `SAF-007` | `AC-SAF-01`–`AC-SAF-06` | Command classification, confirmation manifest, development-mode guard |
| `NFR-001`, `NFR-002`, `NFR-003`, `NFR-004`, `NFR-005`, `NFR-006`, `NFR-007`, `NFR-008`, `NFR-009`, `NFR-010`, `NFR-011`, `NFR-012`, `NFR-013`, `NFR-014`, `NFR-015` | Sections 8–14 | Security, accessibility, responsive, performance, compatibility, resilience |

### 4.1 Coverage rules

- Every `v1 must` requirement has at least one positive test, one unavailable or error-path test where applicable, and one authorization test when protected data is involved.
- Every mutation has a pre-dispatch command-guard test and an end-to-end server-result test.
- Every status with more than two values has a fixture for each value or a documented server-injection harness for values that cannot be persisted.
- Every browser-visible identifier has a long-value and bidirectional-text test.
- Every release candidate produces a machine-readable coverage report listing uncovered requirement IDs.

## 5. Phase 0 contract gate

Phase 0 passes only when all criteria in this section pass.

### 5.1 Runtime and OpenAPI agreement

`AC-P0-01`

- **Given** the reference node starts with the release OpenAPI document,
- **when** the contract crawler invokes every Studio-used route with valid and invalid inputs,
- **then** status codes, content types, request schemas, response schemas, nullable fields, and error envelopes match the document.

`AC-P0-02`

- **Given** regular indexes in ready, building, and failed states,
- **when** `GET /api/v0/index` is called,
- **then** the OpenAPI schema validates the actual list result, including collection name, static description, and execution state.

The current static-index-description drift identified in [09-source-validation.md](09-source-validation.md) blocks Phase 0 until corrected or a versioned replacement contract is shipped.

### 5.2 Capability negotiation

`AC-P0-03`

- **Given** a node implementing the proposed Studio capability contract,
- **when** Studio starts,
- **then** it records the contract version, API versions, enabled features, disabled features, unsupported features, limits, and exceptions without inferring omitted capabilities.

`AC-P0-04`

- **Given** a node without the Studio capability contract,
- **when** Studio starts,
- **then** it enters documented legacy discovery, marks unprovable capabilities unknown, and never treats a successful health request as proof of DQL, P2P, signing, encryption, or development operations.

### 5.3 Hosted browser viability

`AC-P0-05`

- **Given** Studio and the node have different origins,
- **when** a transaction-bound request sends `Authorization`, `Content-Type`, and `x-defradb-tx`,
- **then** the browser preflight succeeds only for an explicitly allowed Studio origin and all required methods and headers.

Wildcard credentialed origin handling, reflected unvalidated origins, or omission of `x-defradb-tx` fails the gate.

### 5.4 Safety vocabulary prototype

`AC-P0-06`

- **Given** the prototype’s document deletion, truncate, purge, replication, and signature surfaces,
- **when** product, engineering, and security reviewers inspect the copy,
- **then** the surfaces use the canonical distinctions in [02-experience-architecture.md](02-experience-architecture.md) and do not use the obsolete “hard delete document” description for a soft delete.

## 6. Phase 1 Development Studio beta acceptance

Phase 1 requires the Phase 0 gate plus these capabilities:

- add and diagnose a node connection;
- show truthful global context and readiness;
- browse and author collections;
- browse, create, edit, and soft delete documents;
- run, explain, subscribe to, and export DQL;
- manage regular and searchable encrypted indexes;
- inspect current network configuration;
- perform guarded transactions and development operations;
- meet the applicable NFR gates.

Phase 1 may label structured causal explanation, durable sync jobs, and remote evidence unavailable when their Phase 2 contracts are absent. It may not imply those states are known.

## 7. Functional acceptance scenarios

### 7.1 Connection and global context

`AC-CTX-01 — Independent connection diagnostics`

- **Given** each network fault profile from section 3.3,
- **when** the user tests an endpoint,
- **then** Studio reports health, OpenAPI, DQL, TLS, CORS, and compatibility independently;
- **and** a failure in one check does not rewrite successful checks as failed;
- **and** an unperformed check is unknown, not successful.

`AC-CTX-02 — Accepted actor`

- **Given** each identity from section 3.4,
- **when** session inspection completes,
- **then** the context bar shows anonymous or the server-accepted actor, token validity state, safe claims, and audience result;
- **and** it does not present an unverified client-decoded subject as accepted by the node.

`AC-CTX-03 — Context switch isolation`

- **Given** protected data, saved query history, in-flight reads, an SSE stream, and an active transaction under actor A on node A,
- **when** the user selects actor B or node B,
- **then** protected memory and response views from A disappear synchronously;
- **and** in-flight reads are cancelled or ignored if they later resolve;
- **and** the stream closes;
- **and** the active transaction requires commit, discard, or cancelled navigation;
- **and** no mutation is replayed.

`AC-CTX-04 — Read-only command boundary`

- **Given** read-only mode is enabled,
- **when** a mutation is initiated through a form, DQL editor, keyboard shortcut, deep link, restored tab, or direct command invocation,
- **then** the shared command guard prevents network dispatch and identifies read-only mode as the cause.

`AC-CTX-05 — Context completeness`

- **Given** an endpoint with known capabilities and an active transaction,
- **when** any workspace opens,
- **then** endpoint, health, node, actor, transaction, live-stream, development, read-only, and capability-exception context remains available without navigating away.

`AC-CTX-06 — Sanitized connection diagnostic`

- **Given** a failing authenticated request containing a token, endpoint, collection, DocID, CID, and sensitive query variable,
- **when** the user previews and copies the connection diagnostic,
- **then** the endpoint path, error class, API version, and capability state are present;
- **and** token, authorization header, document value, private configuration, and sensitive literal are absent.

### 7.2 Overview and readiness

`AC-OVR-01 — Evidence-backed readiness`

- **Given** a node with a mix of enabled, disabled, unsupported, and undiscoverable capabilities,
- **when** Overview renders,
- **then** every readiness row has one of those states or unknown and exposes its evidence source;
- **and** no unexplained aggregate health score appears.

`AC-OVR-02 — Needs attention`

- **Given** a failed index, errored action, expiring token, inactive replicator, and placeholder collection version,
- **when** Overview renders,
- **then** each appears once in Needs attention and links to its owning workspace;
- **and** an unauthorized item is not disclosed by name or count.

`AC-OVR-03 — Observation labels and counts`

- **Given** client-observed activity and no bounded statistics contract,
- **when** summaries render,
- **then** time is labeled “Observed by this Studio at”;
- **and** expensive collection counts are absent or unknown rather than estimated.

### 7.3 Collections and schema

`AC-COL-01 — Collection inventory`

- **Given** `F-DATA`, `F-INDEX`, and `F-VIEW`,
- **when** the collection list is filtered and sorted,
- **then** stable collection ID, version ID, active, branchable, embedded-only, placeholder, materialization, policy, index health, and attention state remain distinguishable;
- **and** collection definition state is separate from node-local index state.

`AC-COL-02 — Model fidelity`

- **Given** fields covering supported scalar kinds, arrays, counters, one-to-one, one-to-many, generated relation-ID fields, embeddings, nullability, and policies,
- **when** Model view renders,
- **then** each supported property is present;
- **and** unsupported metadata is labeled unavailable rather than guessed.

`AC-COL-03 — Visual and SDL authoring`

- **Given** a valid collection model,
- **when** the user edits it in visual mode, switches to SDL, changes a supported property, and returns,
- **then** the canonical request remains semantically equivalent;
- **and** validation remains continuous;
- **and** final creation requires a separate review.

`AC-COL-04 — Relationship constraints`

- **Given** one-to-one, one-to-many, and proposed many-to-many relationships,
- **when** the user authors them,
- **then** supported relationships produce valid SDL and relation-ID behavior;
- **and** the many-to-many form directs the user to a junction collection without generating an unsupported contract.

`AC-COL-05 — Branchability and lineage`

- **Given** branchable, non-branchable, active, inactive, and placeholder versions,
- **when** creation and lineage screens render,
- **then** branchability is explained as an immutable current-source decision;
- **and** previous-version links, state, field/relationship diff, migration availability, and local index differences are shown where evidence exists.

`AC-COL-06 — Embedding egress`

- **Given** a vector embedding field,
- **when** the user reviews collection creation or a document mutation,
- **then** source fields, provider, model, endpoint, mutation-latency effect, and cleartext egress are visible before dispatch.

`AC-EVO-01 — Version patch and Lens preview`

- **Given** the Phase 3 contracts and representative authorized documents,
- **when** a patch is validated and its Lens is previewed,
- **then** transformation failures and loss are reported per document or aggregate without disclosing unauthorized values;
- **and** version creation and activation are separate commands;
- **and** the acting identity is recorded.

### 7.4 Documents

`AC-DOC-01 — Browse and exact result`

- **Given** documents with nested relations, arrays, null values, absent fields, policy-redacted fields, ciphertext, and decode failures,
- **when** table, nested, and exact JSON modes render,
- **then** each value state remains distinguishable in text and assistive output;
- **and** exact JSON preserves the server result without display-layer coercion.

`AC-DOC-02 — Query controls`

- **Given** a collection with relations and soft-deleted records,
- **when** the user selects fields, filters, orders, paginates, toggles deleted records, or subscribes,
- **then** generated DQL is visible and represents the selected controls;
- **and** soft-deleted documents are excluded by default.

`AC-DOC-03 — Schema-derived form`

- **Given** supported field types, nullability, arrays, relations, counters, and read-only fields,
- **when** create and edit forms render,
- **then** controls and validation follow the schema;
- **and** DocID is not presented as an ordinary editable primary key;
- **and** counter operations are not represented as unsafe absolute replacement when the contract requires deltas.

`AC-DOC-04 — Mutation review`

- **Given** a signed, encrypted, embedding-triggering edit inside a transaction,
- **when** review opens,
- **then** actor, node, target, version, changed fields, signature, encryption, embedding egress, transaction, and propagation semantics appear before dispatch.

`AC-DOC-05 — Soft delete and compensation`

- **Given** an existing document,
- **when** it is soft deleted and then restored through an undo action,
- **then** Studio states that the delete propagates and history remains;
- **and** the document becomes hidden from default reads;
- **and** undo creates a compensating mutation rather than rewriting history.

`AC-DOC-06 — Inspector continuity`

- **Given** a selected document,
- **when** the user moves among Current value, Fields and provenance, History, Access and encryption, Sync, and Raw,
- **then** node, actor, collection, DocID, and selected CID context is retained;
- **and** unsupported evidence is localized to the affected panel.

### 7.5 Query workbench

`AC-QRY-01 — Editor and variables`

- **Given** multiple named operations and variables,
- **when** a tab is saved, restored, introspected, and executed,
- **then** query text and variable JSON remain separate;
- **and** autocomplete uses the selected node/schema fingerprint;
- **and** syntax failures never dispatch.

`AC-QRY-02 — Result inspection`

- **Given** a response containing documents and commits,
- **when** table, tree, JSON, and raw response modes are used,
- **then** each mode represents the same response;
- **and** document and commit identifiers open the appropriate inspector in the same context.

`AC-QRY-03 — Local history isolation`

- **Given** saved queries under two endpoints and two actors,
- **when** history is reopened and actor context changes,
- **then** entries are partitioned by endpoint and schema fingerprint according to the storage policy;
- **and** authorization headers and tokens are absent from storage.

`AC-QRY-04 — Mutation detection`

- **Given** direct, named, multi-operation, and syntactically unusual DQL documents containing a mutation,
- **when** execution is requested,
- **then** operation selection and mutation classification occur before dispatch;
- **and** read-only mode blocks the operation;
- **and** writable mode applies the mutation confirmation rule.

`AC-QRY-05 — Subscription lifecycle`

- **Given** `F-SCALE` and an injected disconnect,
- **when** a GraphQL SSE subscription runs,
- **then** connecting, live, retrying, paused, completed, and error states are reachable and correctly announced;
- **and** the event buffer remains bounded;
- **and** reconnect does not present possible gaps as continuous certainty.

`AC-QRY-06 — Explain`

- **Given** non-executing and execution-backed explain support,
- **when** Explain runs,
- **then** its result persists adjacent to the query;
- **and** execution-backed mode warns before a potentially mutating operation;
- **and** client duration and result count are labeled client-observed.

`AC-QRY-07 — Safe export`

- **Given** a query containing a bearer token, sensitive variable, and selected endpoint,
- **when** DQL, cURL, DefraDB CLI, and maintained application-language exports are generated,
- **then** syntax is executable after the user supplies credentials;
- **and** no credential is embedded;
- **and** sensitive values follow the explicit export manifest.

`AC-QRY-08 — Builder, index flow, and time travel`

- **Given** a supported visual read, an unsupported DQL construct, a full-scan plan, and a historical CID,
- **when** the corresponding tools run,
- **then** supported visual edits round-trip to visible DQL;
- **and** unsupported text is preserved while the visual builder becomes explanatory and read-only;
- **and** index recommendations are labeled heuristic and node-local;
- **and** time travel shows CID, reconstruction warning, and relationship limitations before execution.

### 7.6 History and verification

`AC-HIS-01 — Causal DAG`

- **Given** `F-HISTORY`,
- **when** a document history opens,
- **then** current heads and reachable commits are laid out by causal height, not wall-clock time;
- **and** collection commits, composites, field deltas, heads, historical nodes, and missing dependencies have redundant shape and text cues.

`AC-HIS-02 — Graph filtering and table parity`

- **Given** a 1,000-node history,
- **when** the user filters by layer, field, depth, DocID, CID, and head reachability,
- **then** graph and table expose the same filtered identifiers;
- **and** incremental expansion never silently omits a known dependency.

`AC-HIS-03 — Commit inspector`

- **Given** each supported commit layer and CRDT type,
- **when** a commit is inspected,
- **then** CID, DocID, collection/version IDs, causal height, heads, links, layer, field, decoded type/delta, signature state, encryption-link state, and dependency completeness are shown where available.

`AC-HIS-04 — Signature state completeness`

- **Given** `F-SIGN`,
- **when** batch and individual verification run,
- **then** valid, invalid, unsigned, signer unknown, key unavailable, not authorized, unsupported, and verification error remain distinct;
- **and** a transport or authorization failure is never displayed as cryptographic invalidity.

`AC-HIS-05 — Why this value`

- **Given** concurrent LWW writes, counter deltas, causally ordered values, missing commits, and a policy-redacted delta,
- **when** Why this value runs,
- **then** it names the CRDT, competing deltas, causal relationship, materialization or aggregation rule, and unavailable evidence;
- **and** deterministic tie behavior follows the node contract;
- **and** the explanation does not invent time.

`AC-HIS-06 — Comparison`

- **Given** current versus one CID, two CIDs, and two head sets,
- **when** Compare runs,
- **then** materialized, schema, causal, signature, and block-presence differences are separate;
- **and** unknown or unauthorized sides do not collapse into “different.”

`AC-HIS-07 — Proof receipt`

- **Given** an authorized set of heads and commits,
- **when** a proof receipt is exported,
- **then** JSON validates against the versioned proof schema and contains scoped identifiers, selected heads/CIDs, verification results, reconstruction query, verifier contract version, and explicitly non-verifiable observations;
- **and** replaying the receipt through the verifier reproduces the verifiable results.

`AC-HIS-08 — Global search and time labels`

- **Given** authorized and unauthorized histories,
- **when** global search uses CID, DocID, collection ID, or version ID,
- **then** results respect authorization and support batch verification;
- **and** arrival or observation time is labeled with its local source;
- **and** no field is labeled commit time unless a future contract proves it.

### 7.7 Network and synchronization

`AC-NET-01 — Separate network objects`

- **Given** `F-NET-A`,
- **when** Network opens,
- **then** transport connections, passive collection/document interests, outbound replicators, and one-shot sync are separate objects with separate actions.

`AC-NET-02 — Topology semantics`

- **Given** mixed connections, interests, and replicators,
- **when** topology renders in color, grayscale, high contrast, and screen-reader table mode,
- **then** direction, shape or pattern, label, and legend identify each edge;
- **and** no edge is described as proof of authorization, key availability, schema availability, replication completeness, or convergence.

`AC-NET-03 — Current-surface operations`

- **Given** a node exposing the current P2P API,
- **when** the user creates and removes interests or replicators and requests sync,
- **then** exact configured scope and active state update from server responses;
- **and** replicator last status change is not relabeled remote convergence.

`AC-NET-04 — Sync lifecycle`

- **Given** legacy synchronous sync and the Phase 2 durable sync-job contract,
- **when** each operation runs, times out, succeeds, or fails,
- **then** target, scope, timeout, lifecycle, and terminal server result are visible;
- **and** legacy mode states that durable progress/history is unavailable;
- **and** job mode uses an operation ID and indeterminate progress when counts are not supplied.

`AC-NET-05 — Evidence matrix`

- **Given** no remote evidence contract,
- **when** the collection-by-peer matrix renders,
- **then** remote authorization, schema, key, and convergence cells are unknown;
- **and** local connection or replicator state does not turn those cells positive.

`AC-NET-06 — Missing-data diagnosis`

- **Given** one fixture for each failure at visibility, authority, local block/head presence, intended movement, schema/Lens, key, and merge/action stages,
- **when** diagnosis runs,
- **then** checks occur in the specified order;
- **and** only inapplicable checks are skipped;
- **and** each step states observable, partially observable, unavailable, or not authorized;
- **and** the next relevant surface is linked.

`AC-NET-07 — Authorization non-disclosure`

- **Given** an actor unauthorized to inspect a peer or collection,
- **when** list, matrix, diagnostic, and export surfaces run,
- **then** the UI does not disclose hidden names, identifiers, counts, policy details, or inferred existence.

`AC-NET-08 — Stream and context resilience`

- **Given** a running sync job or legacy sync request,
- **when** actor or node context changes and a stale result later arrives,
- **then** it cannot update the new context;
- **and** the old operation remains discoverable only in its authorized original context if the server supports durable jobs.

`AC-FLEET-01 — Authorized remote comparison`

- **Given** Phase 4 scoped remote summaries for two peers,
- **when** comparison runs,
- **then** only authorized collection/head/proof scope is requested and displayed;
- **and** differences identify evidence version and completeness;
- **and** unrestricted remote introspection is not attempted.

### 7.8 Identity, access, encryption, and signing

`AC-SEC-01 — Independent security rows`

- **Given** the identity matrix from section 3.4,
- **when** a document or mutation protection panel renders,
- **then** authentication, DAC, NAC, data presence, key availability, and signature trust are independent rows;
- **and** changing one does not imply a value for another.

`AC-SEC-02 — Token lifecycle`

- **Given** memory-only and explicitly session-persisted token choices,
- **when** tabs, reloads, browser-session closure, actor changes, and logout occur,
- **then** memory-only credentials do not persist;
- **and** session credentials clear when the browser session ends;
- **and** expiry, not-before, audience, and safe issuer/account claims render correctly.

`AC-SEC-03 — No private key custody`

- **Given** embedded and hosted Studio,
- **when** signing or actor configuration runs,
- **then** hosted Studio has no field, API call, storage key, diagnostic, or import path for a node or actor private key.

`AC-SEC-04 — Secret exclusion`

- **Given** the secret corpus in section 9,
- **when** URLs, storage, query history, clipboard, exports, diagnostics, analytics hooks, console output, errors, and crash handling are inspected,
- **then** tokens and authorization headers are absent.

`AC-SEC-05 — Mutation protection`

- **Given** combinations of signing, whole-document encryption, field encryption, searchable encrypted indexes, and vector embedding,
- **when** review opens,
- **then** actor, protection choices, search limitations, and embedding egress are shown;
- **and** unsupported combinations are blocked before dispatch with contract-backed reasons.

`AC-SEC-06 — Evidence-scoped verification`

- **Given** an actor authorized for only part of a commit graph,
- **when** verification or proof export runs,
- **then** only inspectable evidence is returned and rendered;
- **and** hidden evidence becomes not authorized or incomplete without exposing its content.

`AC-SEC-07 — Endpoint and actor cache separation`

- **Given** identical resource IDs under two endpoints and two actors,
- **when** caches are populated and contexts alternate,
- **then** no protected response crosses the normalized endpoint, API-version, actor-fingerprint boundary.

`AC-ACCESS-01 — Authoritative access simulation`

- **Given** the Phase 3 policy contracts,
- **when** read, update, soft delete, sync, manage, and key-request simulations run,
- **then** each result is allow, deny, or indeterminate;
- **and** selected policy/resource, relation traversal, expression trace, DAC/NAC boundary, and separate key result are shown when authorized;
- **and** any client lint is labeled non-authoritative.

### 7.9 Indexes, views, transactions, and actions

`AC-OPS-01 — Index definition and execution`

- **Given** `F-INDEX`,
- **when** index screens render,
- **then** static definition is separate from building, ready, failed, or unknown lifecycle;
- **and** a building index warns of possible full scan;
- **and** a failed index shows the server reason and delete-before-recreate rule.

`AC-OPS-02 — Index classes and local scope`

- **Given** regular and searchable encrypted indexes,
- **when** create, inspect, and delete flows run,
- **then** the two classes remain visually and semantically distinct;
- **and** searchable encrypted indexes state their supported equality behavior;
- **and** every index mutation states node-local scope.

`AC-OPS-03 — Views`

- **Given** `F-VIEW`,
- **when** view detail and refresh run,
- **then** source DQL, optional Lens, computed/materialized mode, resulting collection, and action state are shown;
- **and** refresh identity is shown only when established by the backend;
- **and** otherwise identity unknown and the policy-dependent cache caveat appear.

`AC-OPS-04 — Transaction tray`

- **Given** no transaction and each `F-TX` variant,
- **when** a transaction starts and receives requests,
- **then** tray state includes ID, read mode, locally requested idle TTL, client-estimated remaining idle time, and commit/discard;
- **and** activity resets only the client estimate supported by documented behavior.

`AC-OPS-05 — Transaction expiry and context`

- **Given** an expired transaction and an active transaction during context navigation,
- **when** a request returns not found or context switch is attempted,
- **then** the tray becomes expired/unknown and blocks reuse;
- **and** context switch requires commit, discard, or cancellation;
- **and** the transaction is never carried to a new endpoint or actor.

`AC-OPS-06 — Current action truthfulness`

- **Given** the current action contract,
- **when** Action center renders,
- **then** collection, action type, subject, status, and error reason appear;
- **and** timestamps, percentages, cancellation, retry, and durable history remain absent or explicitly unavailable.

`AC-OPS-07 — Operation result persistence`

- **Given** page navigation during an index, view refresh, sync, or action operation,
- **when** the user returns,
- **then** durable server-backed state is restored when the contract supplies an ID;
- **and** client-only state is labeled local and is not presented as durable history.

`AC-OPS-08 — OpenAPI index regression`

- **Given** every supported index lifecycle result,
- **when** generated clients deserialize the response,
- **then** collection name, description, execution state, and error reason survive normalization;
- **and** CI fails if runtime and OpenAPI diverge.

`AC-EVO-02 — Rich actions`

- **Given** the Phase 3 rich action contract,
- **when** action list and detail render,
- **then** execution ID, timestamps, measurable phase/progress, result, error, and history are contract-backed;
- **and** retry and cancel controls appear only when the action advertises them.

### 7.10 Safety and destructive operations

`AC-SAF-01 — Mutation classes`

- **Given** an ordinary edit, soft delete, active-version change, index drop, transaction commit, replicator removal, truncate, and purge,
- **when** each command enters review,
- **then** it receives the correct safety tier from [02-experience-architecture.md](02-experience-architecture.md);
- **and** the shared command gateway enforces the tier even if the command originates outside its primary page.

`AC-SAF-02 — Impact confirmation`

- **Given** active-version change, index drop, transaction commit, or replicator removal,
- **when** confirmation opens,
- **then** target, node, actor, scope, impact, and reversibility are explicit;
- **and** server authorization rejection does not weaken the next confirmation attempt.

`AC-SAF-03 — Truncate`

- **Given** a development-enabled node and a collection with data,
- **when** **Erase local collection state (Truncate)** runs,
- **then** the confirmation states local-only, permanent local deletion, non-transactional behavior, possible partial application, and recovery dependence on another authorized source;
- **and** it requires exact endpoint/target, actor, local badge, typed target, and an unselected acknowledgement;
- **and** a partial server result instructs the user to inspect and safely retry rather than claiming rollback.

`AC-SAF-04 — Purge`

- **Given** development operations are disabled, unknown, and enabled,
- **when** purge is sought,
- **then** it is unavailable for disabled or unknown state;
- **and** enabled state uses a dedicated **Purge development node** confirmation with endpoint and typed target;
- **and** successful purge clears affected local caches.

`AC-SAF-05 — Filesystem backup semantics`

- **Given** development backup import/export routes,
- **when** the browser UI renders them,
- **then** copy states that the path belongs to the server filesystem;
- **and** no browser file picker or download claim appears unless a separate browser-transfer contract exists;
- **and** controls are hidden or disabled outside known development mode.

`AC-SAF-06 — Soft delete versus local erasure`

- **Given** document soft delete and collection truncate in adjacent navigation,
- **when** both reviews are compared in text, screen reader output, and compact viewport,
- **then** propagated soft delete, retained history, local permanent erasure, and recovery conditions cannot be confused by label, icon, color, or placement.

## 8. Contract and adapter testing

### 8.1 Generated contract tests

For every Studio-used REST operation:

- validate at least one successful runtime response against OpenAPI;
- validate documented 4xx and 5xx errors;
- verify content type and body behavior for empty responses;
- exercise required and optional query parameters;
- verify authentication requirements;
- verify transaction-header behavior where applicable;
- deserialize through the production adapter and snapshot the normalized domain value;
- reject undocumented enum values safely as `unsupported` or a typed unknown without crashing.

For DQL:

- introspect every fixture schema;
- validate query and variable separation;
- cover query, mutation, explain, introspection, and GraphQL SSE subscription;
- verify response error paths with partial data;
- test multiple named operations and explicit operation selection;
- ensure cancellation and context invalidation suppress stale results.

### 8.2 Proposed Studio contract tests

Each contract in [05-api-contracts.md](05-api-contracts.md) requires:

- schema fixtures for every evidence and terminal state;
- authorization tests proving non-disclosure;
- version negotiation tests for supported, newer-compatible, and incompatible versions;
- pagination stability tests;
- idempotency tests for sync-job creation;
- SSE sequence, reconnect, gap, and permission-revocation tests;
- error-envelope conformance;
- redaction of server diagnostic details before user export;
- generated client compatibility in the supported browser matrix.

### 8.3 Consumer-driven checks

The Studio repository pins a known DefraDB source revision for contract CI. A DefraDB change fails the consumer check when it:

- removes or renames a used route or field;
- changes nullability or enum meaning;
- changes response shape without a compatible version;
- changes authorization or CORS behavior needed by a supported runtime mode;
- changes destructive semantics or transaction behavior without an updated capability/contract;
- makes a previous positive claim unprovable.

## 9. Security and privacy acceptance

### 9.1 Secret corpus

The scanner plants unique canary values in:

- bearer token and authorization header;
- session cookie where a deployment uses one;
- DQL variable marked sensitive;
- document field;
- encryption configuration;
- embedding endpoint credential;
- private filesystem path;
- policy relationship tuple;
- private key-shaped test value.

After every workflow, the harness inspects:

- browser URL and history;
- local and session storage;
- IndexedDB and Cache Storage;
- service worker state if present;
- clipboard exports;
- downloaded diagnostic and proof artifacts;
- console and captured browser logs;
- network requests to every origin;
- rendered error reports;
- telemetry hooks;
- persisted query and connection metadata.

Any canary outside its explicitly approved target fails `NFR-001`, `SEC-003`, `SEC-005`, or `NFR-010` as applicable.

### 9.2 Threat tests

Required tests include:

- malicious endpoint labels, collection names, document values, DQL errors, action reasons, and policy text cannot execute script or inject markup;
- links derived from server data cannot create `javascript:` navigation;
- JSON and raw views escape active content;
- clipboard and download filenames are sanitized;
- hosted mode blocks mixed content and reports TLS failure distinctly;
- CORS permits only configured origins and headers;
- actor change synchronously removes protected DOM and cache state;
- deep links cannot carry credentials;
- proof receipts cannot disclose unauthorized graph nodes;
- diagnostic manifests default to minimum data and require preview;
- production builds make no third-party runtime request;
- dependency audit contains no unresolved critical vulnerability at release time;
- content security policy, frame policy, MIME sniffing protection, and referrer policy are verified for the embedded serving path.

### 9.3 Security release blockers

These always block release:

- secret persistence or exfiltration;
- cross-actor or cross-endpoint data leakage;
- private-key custody in hosted mode;
- mutation dispatch that bypasses read-only or confirmation policy;
- an authorization failure shown as data absence, signature invalidity, or convergence;
- XSS from node-controlled or user-controlled content;
- destructive target ambiguity.

## 10. Accessibility and responsive acceptance

### 10.1 Automated baseline

Every route and dialog must pass automated WCAG checks with:

- zero critical or serious violations;
- document title and one primary heading;
- valid accessible names;
- visible focus;
- correct dialog focus trap and return;
- programmatic error association;
- no color-only status;
- no focusable content hidden from assistive technology.

Automated checks are necessary but not sufficient.

### 10.2 Keyboard acceptance

All functionality is operable without a pointer. Required sequences cover:

- connection setup and diagnostics;
- collection and document browse;
- form authoring and mutation review;
- query tab creation, operation selection, execution, and result inspection;
- graph traversal, expansion, filtering, and table alternative;
- transaction tray;
- topology selection;
- destructive confirmations without accidental submission.

No shortcut may fire while focus is in an incompatible editor or input. Escape must not silently discard a transaction or confirmed command.

### 10.3 Screen-reader acceptance

Manual tests use at least:

- VoiceOver with current Safari on macOS;
- NVDA with current Firefox or Chromium on Windows.

Reviewers must complete connection, document inspection, query execution, signature verification, missing-data diagnosis, and truncate cancellation. Live updates use polite announcement by default; destructive results and expired transactions may use assertive announcement.

### 10.4 Graph alternatives

History and topology graphs pass only when:

- every node and edge can be reached by keyboard;
- selection is synchronized with a structured inspector;
- a table or list exposes equivalent identifiers and relationships;
- filter count and expansion state are announced;
- zoom is not the only way to access content;
- shape and label preserve meaning without color;
- reduced-motion mode removes nonessential transitions without hiding state change.

### 10.5 Viewports and text

Tests run at 360×640, 390×844, 768×1024, 1280×720, 1440×900, and 1920×1080 CSS pixels, plus 200 percent browser zoom.

At 360 pixels:

- connection, overview, collection/document browsing, simple query execution, inspector facts, and all safety confirmations remain usable;
- the context bar may collapse into a labeled drawer but critical actor/node/transaction warnings remain visible;
- no horizontal scroll is required for ordinary forms and confirmations;
- wide graph and schema-diff surfaces may provide a clearly explained wide-screen mode plus complete table/list access.

At every viewport, long and bidirectional identifiers do not overlap controls, escape containers, or reverse security labels.

## 11. Performance and scale budgets

Budgets are measured on a reference laptop using a production build, four-times CPU slowdown, 10 Mbps downstream, 1 Mbps upstream, and 100 millisecond round-trip latency unless a test states otherwise.

### 11.1 Loading

| Measure | Budget |
|---|---:|
| Initial shell JavaScript, compressed | 250 KiB |
| Initial shell CSS, compressed | 80 KiB |
| Initial route transfer excluding user data | 600 KiB |
| p75 Largest Contentful Paint, warm embedded node | 2.5 seconds |
| p75 Interaction to Next Paint | 200 milliseconds |
| Cumulative Layout Shift | 0.10 or less |

Editor, causal graph, topology graph, and schema-modeling code must be route-lazy. A release exceeding a transfer budget requires an approved performance waiver with a measured user impact and reduction plan.

### 11.2 Interaction and scale

| Scenario | Budget |
|---|---:|
| Filter 10,000 locally loaded rows | visible response within 100 ms |
| Scroll virtualized 10,000-row table | p95 frame at or below 20 ms |
| Initial layout of 1,000-node bounded history graph | 2 seconds |
| Select an already rendered graph node | inspector response within 100 ms |
| Switch endpoint or actor | protected prior-context DOM removed in the same task; stale results never repaint |
| Process 10,000 subscription events | no unbounded growth; retained event buffer at configured maximum |
| Default subscription buffer | at most 1,000 events unless the user explicitly lowers it |
| Subscription feature memory above idle baseline | less than 100 MiB at the default buffer |
| Command-guard decision | 16 ms |

The history list initially requests no more than the documented default depth or 250 nodes, whichever is lower. Expansion is explicit and cancellable.

### 11.3 Backend-dependent measures

Node response time, sync duration, reconstruction cost, index backfill time, and action execution time are reported independently from client rendering. Studio may expose them only when the server provides a metric; otherwise it labels browser duration as client-observed.

## 12. Resilience and recovery acceptance

For every read:

- cancellation stops further UI work;
- a late response cannot overwrite a newer request;
- safe retry is classified by transport and status;
- node/actor/version context is captured and checked before commit to state;
- partial data and GraphQL errors remain distinguishable.

For every mutation:

- pre-dispatch failures permit a deliberate retry;
- a documented idempotency key may permit controlled automatic transport retry;
- post-dispatch uncertainty never triggers an automatic repeat for a non-idempotent operation;
- the UI provides a resource-specific reconciliation query;
- context changes cannot rebind the result to another node or actor.

For streams:

- disconnect, backoff, reconnect, gap, pause, resume, completion, permission revocation, and cancellation are explicit;
- buffers are bounded;
- resumed data is not described as gap-free unless the contract supplies a cursor with that guarantee.

For local storage:

- malformed, old-version, or partially written state fails closed;
- migrations never merge endpoint or actor partitions;
- a user can clear Studio state without changing node data;
- query drafts recover independently from credentials.

## 13. Browser and runtime compatibility

### 13.1 Release matrix

The release candidate runs on:

- current and previous stable Chromium;
- current and previous stable Firefox;
- current and previous stable Safari;
- DefraDB’s embedded static-serving path;
- a separate-origin HTTPS hosted harness;
- Linux, macOS, and Windows for at least one Chromium run each.

Mobile Safari and Chrome are required for the 360-pixel observation and guarded-action subset, not for full graph editing.

### 13.2 Capability probes

Startup tests required browser behavior for:

- `fetch` cancellation;
- streaming response and GraphQL SSE processing;
- cryptography operations used by client-side verification;
- clipboard permission fallbacks;
- downloadable `Blob` artifacts;
- storage availability and failure;
- `ResizeObserver` or the chosen layout primitive;
- module and worker loading under the embedded content security policy.

An unsupported browser fails with a specific diagnostic before protected data or mutations are loaded. It must not continue in an undefined partial mode.

## 14. Internationalization, copy, and visual QA

### 14.1 Internationalization

- All UI strings are externalized and test-locatable.
- Layout survives the `F-I18N` fixture and 200 percent text expansion.
- User identifiers and data use Unicode bidi isolation.
- Dates and client observation times use locale-aware formatting while copyable evidence retains unambiguous machine values.
- CIDs, DocIDs, collection IDs, version IDs, and transaction IDs are never locale-transformed.

### 14.2 Canonical copy assertions

Snapshot or semantic-copy tests protect:

- “Soft delete document”;
- “Erase local collection state (Truncate)”;
- “Purge development node”;
- “Observed by this Studio at”;
- “client-estimated” transaction time;
- “unknown,” “unavailable,” “not authorized,” and “unsupported” as distinct states;
- “connected,” “subscribed,” “replicating,” “authorized,” and “converged” as distinct terms;
- local versus propagated impact badges.

Copy changes to a destructive command require product and security review.

### 14.3 Visual review

The release record includes desktop, compact, dark, light, high-contrast, reduced-motion, loading, empty, unavailable, error, and partial-evidence captures for every workspace. Review checks hierarchy and clarity, not pixel identity to the research prototype.

## 15. Defect severity and release response

| Severity | Definition | Release response |
|---|---|---|
| P0 | Secret leak, unauthorized data disclosure, destructive wrong-target action, private-key custody, remote code execution, or systematic data corruption | Stop testing, revoke affected build, block release |
| P1 | Required workflow impossible, mutation duplicate risk, false verification/security/convergence claim, command-guard bypass, inaccessible critical flow | Block affected phase release |
| P2 | Material workaround exists; noncritical state, browser, performance, or accessibility failure | Fix or obtain explicit dated waiver before release |
| P3 | Cosmetic or low-impact inconsistency with no safety, access, or task-completion effect | May ship with owner and scheduled correction |

Any defect that can turn unknown evidence into a positive claim is at least P1.

## 16. Phase gates

### 16.1 Phase 1 beta go/no-go

The beta may ship when:

- Phase 0 passes;
- all included `v1 must` database-workflow scenarios pass;
- there are no open P0 or P1 defects;
- read-only, context isolation, mutation uncertainty, truncate, purge, and backup semantics pass;
- current and previous Chromium and Firefox pass the beta matrix;
- WCAG automated checks and the beta manual keyboard flows pass;
- production embedded build makes no third-party runtime request;
- performance budgets pass or have approved P2 waivers;
- unsupported trust features render truthful unavailable states;
- release notes identify beta limits and current backend gaps.

### 16.2 Phase 2 v1 go/no-go

Defra Studio v1 may ship when:

- every Phase 1 criterion passes without expired waiver;
- all `v1 must` scenarios in this document pass;
- each `v1 should` criterion passes or has an approved waiver;
- durable sync jobs, structured commit explanation, structured signature verification, accepted actor context, and required evidence contracts meet [05-api-contracts.md](05-api-contracts.md), or the product scope is formally changed;
- current and previous Chromium, Firefox, and Safari pass;
- screen-reader reviews pass;
- security and secret-corpus tests pass;
- proof receipt replay passes;
- the source-validation record is refreshed against the DefraDB revision in the release manifest;
- no P0 or P1 defect remains;
- product, DefraDB API, security, accessibility, and release owners sign the record.

### 16.3 Phase 3 gate

Phase 3 additionally requires `AC-EVO-01`, `AC-EVO-02`, and `AC-ACCESS-01`, including authoritative policy simulation, Lens dry-run, separate version activation, rich action contracts, and authorization non-disclosure.

### 16.4 Phase 4 gate

Phase 4 additionally requires `AC-FLEET-01` against at least three nodes with asymmetric authorization, schema, key, and block state. Remote comparison must remain scoped and proof-backed.

## 17. Release record and ownership

Each candidate record contains:

- Studio build identifier and source revision;
- DefraDB source revision and binary version;
- OpenAPI and Studio contract versions;
- fixture manifest revision;
- browser and operating-system versions;
- automated suite links and coverage by requirement ID;
- manual review evidence;
- performance measurements;
- security scan and secret-corpus result;
- open defects and waivers;
- known unsupported capabilities;
- source-validation refresh;
- named sign-offs and date.

| Sign-off | Accountability |
|---|---|
| Product owner | Scope, user outcomes, `must`/`should` disposition, truthful copy |
| Studio engineering | Implementation, unit/component/browser coverage, performance |
| DefraDB API owner | Runtime/OpenAPI agreement and proposed server contracts |
| Security reviewer | auth, non-disclosure, secrets, signing/encryption language, destructive controls |
| Accessibility reviewer | keyboard, screen reader, graph alternatives, compact viewport |
| Release owner | complete evidence record, defect state, artifact integrity |

Acceptance is complete only when the evidence record is reproducible from the release revisions. A verbal demonstration without retained evidence does not close a release criterion.
