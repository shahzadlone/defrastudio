# DefraStudio product requirements

## Document control

- Status: working product contract for the current specification stage.
- Product: DefraStudio.
- Evidence date: 2026-08-02.
- DefraDB evidence revision: `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Scope: requirements and acceptance boundaries, not implementation approval.
- License: DefraStudio-authored material is MIT.

This contract deliberately separates required user outcomes from current
DefraDB contract availability. A requirement can be accepted as a product
goal while its first implementation is capability-gated or requires a local
companion. No unavailable server fact may be simulated to make the interface
look complete.

## 1. Product definition

DefraStudio is the DefraDB-native visual workbench and operations instrument.
It should let a person create, connect to, understand, query, change, secure,
replicate, inspect, diagnose, transfer data, and operate DefraDB nodes without
needing the command line for ordinary work.

DefraStudio is not a generic database client with DefraDB terminology pasted
onto relational concepts. Its first-class objects are:

- node and live node context;
- actor identity, token audience, key source, and authorization evidence;
- collection, schema root, schema version, field, relation, and index;
- document, DocID, CID, commit, delta, causal dependency, and current head;
- query, mutation, subscription, Explain plan, and execution observation;
- peer, interest, replicator, one-shot synchronization job, and network fact;
- policy, relationship, node access-control state, and access decision;
- Lens, view, action, transaction, Data Import, Data Export, and purge
  operation.

The core interaction loop is:

```text
establish context -> discover an object -> open a persistent workbench ->
inspect or stage an operation -> review exact scope -> execute -> inspect
result and evidence -> preserve or export a reproducible record
```

## 2. Product outcomes

### O-01 - Make the CLI optional

Every current DefraDB leaf command must have one of four recorded outcomes:

1. direct GUI workflow against a running node;
2. browser-WASM workflow;
3. local-companion workflow for filesystem, keyring, binary, or process work;
4. explicitly unavailable workflow with the missing server/adapter contract
   and a tracked implementation seam.

The user must never be told to open a terminal for a capability that the
selected runtime can safely provide. DefraStudio may show a generated command,
GraphQL operation, or HTTP request for learning and reproducibility, but that
artifact is optional and never the only path.

### O-02 - Make DefraDB state legible

At every consequential screen the user can answer:

- Which node and endpoint am I observing or changing?
- Which actor or anonymous context is active?
- Which schema/version and transaction context apply?
- Is this a current fact, a past observation, a local derivation, an
  inference, an unavailable fact, or a protected fact?
- Which operation produced this result, when, and with what limitations?

### O-03 - Make dangerous work safe without making routine work slow

Routine read operations are fast, keyboard-accessible, cancellable where
supported, and do not require ceremonial confirmation. Mutations are staged
and reviewable. Destructive, authority-changing, irreversible, or secret-
handling operations use stronger route-sized review and revalidate context
immediately before execution.

### O-04 - Make distributed behavior diagnosable

The product must keep these states separate:

```text
reachable != connected != interested != subscribed != replicating
          != locally present != authorized != decryptable != converged
```

No single green badge, health score, or topology animation may collapse these
states.

### O-05 - Make performance investigation truthful

Query results, Explain plans, client observations, and server telemetry are
different evidence sources. DefraStudio reports only supported measurements,
labels their source and scope, and omits unsupported values instead of filling
them with estimates.

## 3. Success measures

### Coverage

- 100 percent of DefraDB leaf commands are present in the parity matrix.
- 100 percent of shipped mutations pass through the command gateway.
- 100 percent of shipped commands declare runtime support and safety class.
- Every shipped capability has at least one success, empty, partial, failed,
  unauthorized, unsupported, and stale-context test where those states apply.
- The release's golden workflows can be completed without a terminal.

### Truth and safety

- Zero plaintext or decrypted tokens, private keys, secrets, or protected
  payloads persist. Nothing sensitive persists before an explicit vault
  ceremony; afterward, only approved encrypted envelopes or opaque external/
  companion handles follow the selected encrypted-default policy.
- Zero mutations automatically replay after reconnect, refresh, or context
  switch.
- Zero silent runtime, ACP, authority, endpoint, or identity fallback.
- Zero inferred causal edge is presented as server-reported fact.
- Zero invented server duration, row count, byte count, cost, convergence, or
  profiling value.
- Every destructive operation produces a local receipt with target, actor,
  node, command revision, result, and known recovery limits.

### Usability

- A first-time developer can create or start a local development node, create
  a collection, add a document, run a query, inspect results, and stop the node
  through guided graphical workflows.
- An experienced user can reach every ordinary action from the command palette
  and complete core editor flows by keyboard.
- A user can always distinguish local presentation filtering from a server
  query and loaded results from the complete result set.
- Closing or restoring a workspace never changes a node by itself.

### Quality

- WCAG 2.2 AA for every shipped surface.
- Critical work remains operable at 360 CSS pixels and 200 percent zoom.
- Light, dark, system, high-contrast, forced-colors, reduced-motion, compact,
  comfortable, and touch behavior pass the release matrix.
- Static embedded and hosted-direct builds pass the same domain and command
  contract suites.

## 4. People and jobs

### P-01 - First-time local developer

Needs a guided path from no node to a useful query. Wants safe defaults,
plain-language explanations, starter schemas, sample documents, and visible
links between graphical actions and DefraDB concepts.

### P-02 - Application developer

Needs multiple node profiles, schema-aware query editing, variables,
subscriptions, document inspection, mutation review, saved workspaces, and
copyable SDK/request artifacts.

### P-03 - Schema and data modeler

Needs collection authoring, schema validation, relationships, versions,
indexes, encrypted indexes, views, Lenses, diagrams, compatibility impact,
and reviewable migration patches.

### P-04 - Query author and performance investigator

Needs operation selection, completion, history, normal execution, Simple,
Execute, and Debug Explain modes where supported, plan navigation, accurate
metrics, result comparison, and links from plan nodes to schema/index details.

### P-05 - Data explorer and analyst

Needs projection, filters, sorting, pagination, nested values, table/document/
JSON/raw result modes, search, comparison, export scope, and readable partial
errors without learning the CLI.

### P-06 - Node operator

Needs node setup, configuration, start/stop/restart, health, version, logs,
storage choice, backups, imports, purging, development-mode constraints, and
evidence of what the running process actually accepted.

### P-07 - Network and replication operator

Needs node identity, addresses, active peers, connect/disconnect, collection
and document interests, replicators, one-shot sync, activity, failure/backoff,
and multi-node comparison without fake convergence claims.

### P-08 - Security and ACP administrator

Needs identity/key source clarity, local and SourceHub ACP mode clarity,
policies, document relationships, node relationships, node ACP enable/disable
state, access checks, token audience, and consequence review.

### P-09 - Identity and key custodian

Needs identity creation, keyring creation/import/list/get behavior, backend and
namespace selection, redaction, clipboard discipline, and explicit warnings
when keys are ephemeral or encryption/signing is disabled.

### P-10 - Distributed-systems debugger

Needs current heads, commit details, deltas, causal ancestry, missing blocks,
field provenance, time-travel queries, signature verification, partial graph
boundaries, and bounded proof exports.

### P-11 - Data steward and auditor

Needs mutation receipts, actor and policy evidence, schema lineage, export
manifests, redaction review, Data Export limitations, and clear statements
about what was not observed or preserved.

### P-12 - Lens and view developer

Needs authoring, validation, source/destination schema context, transform
configuration, view testing, materialized refresh, error localization, and
version-aware result comparison.

### P-13 - Integration and SDK developer

Needs live OpenAPI/GraphQL contracts, request builders, typed examples,
capability inspection, response envelopes, and reproducible requests that do
not expose secrets.

### P-14 - QA and release engineer

Needs deterministic fixtures, runtime-mode matrices, import/export round
trips, query snapshots, fault injection, build identity, and redacted support
bundles.

### P-15 - Support and incident responder

Needs a structured incident timeline, current and prior observations,
connection diagnostics, activity, logs, peer/replication evidence, safe bundle
export, and explicit freshness.

### P-16 - Fleet operator

Eventually needs many-node inventory, profile groups, version drift, policy
differences, and read-only comparison. Cross-node mutation fan-out is not an
initial capability and may never be a default.

## 5. Operating modes and trust boundaries

### M-01 - Embedded same-origin

Static ESM assets are served by the selected DefraDB node. Same-origin HTTP
and GraphQL are primary. No third-party runtime request, analytics endpoint,
or Source-operated proxy is required.

### M-02 - Hosted direct-connect

A static hosted artifact connects directly from the browser to a user-selected
node. Endpoint trust, TLS, origin policy, browser private-network restrictions,
auth audience, and capability probing are explicit before a secret is sent.

### M-03 - Browser-WASM

DefraDB runs in-process for the supported subset. Boot stages, memory and
persistence model, capability differences, export/reset semantics, and ACP
mode are visible. Failure never silently changes to a remote or different ACP
mode.

### M-04 - Local companion

An optional user-installed companion performs tasks a browser cannot safely
perform:

- locate and inspect DefraDB binaries;
- create and validate user-selected data directories;
- manage typed node configuration;
- start, stop, restart, and observe local node processes;
- stream structured process logs;
- inspect version and supported commands;
- interact with approved system/file keyring backends;
- read or write explicitly selected Data Import/Export, SDL, and config files;
- execute root-level local commands through a narrow versioned contract.

The companion is not a general shell. It must bind to loopback by default,
authenticate every application session, use origin allowlisting, provide
least-privilege capability grants, expose typed commands only, resolve and
display exact paths, reject traversal and links where inappropriate, cap
input/output, and maintain an operation log that excludes secrets.

### M-05 - Future remote operations agent

Remote process management is not implied by a remote DefraDB connection. Any
future agent is separately installed and authorized, uses mutual
authentication, supports read-only grants, and never appears automatically.

## 6. Global context and workspace requirements

### R-CONTEXT

- R-CONTEXT-001: Every workspace persistently displays the node profile,
  endpoint label, node identity status, environment, actor, API/contract
  revision, transaction, live/polling state, and read-only policy that affect
  the active operation.
- R-CONTEXT-002: Context has a monotonic local revision. Requests capture it,
  and stale results cannot replace current-context data.
- R-CONTEXT-003: Changing node, actor, token, transaction, or runtime previews
  affected drafts, requests, streams, caches, and staged commands.
- R-CONTEXT-004: Protected prior-context data is synchronously removed before
  the new context becomes active.
- R-CONTEXT-005: Routes use opaque local profile keys. Endpoints, tokens,
  private IDs, queries, variables, and protected content never enter URLs.
  R04.1 therefore exposes only landing and primary-workspace paths. Raw DocID,
  CID, peer, collection, schema, and other object routes remain unavailable
  until a later public-versus-local-reference contract is approved. The local-
  key parser proves syntax only; before browser/history use, a separately
  reviewed durable profile-reference authority must issue and restore the key
  as a deliberately public, immutable, non-user-authored alias that encodes no
  protected input.
  The bounded R04.2 semantic fixture may exercise only module-private synthetic
  routes behind `@defrastudio/application/fixture-shell`; React receives no
  path, profile key, route, directory, or resolution object, and no fixture
  result satisfies the later browser/public-alias gate.
  Accepted R04.3 may issue only runtime profile aliases from a no-profile-input
  candidate source behind a local reference authority. Syntax or runtime
  issuance alone is neither secrecy nor durable provenance: every R04.3 alias is
  potentially sensitive, and every projection must forbid browser serialization
  until a later atomic persistence/restore contract and certified candidate
  provider establish a durable mapping and tombstones. Because that candidate
  source is a hostile live callback, R04.3 must capture its required realm
  intrinsics before invocation and avoid post-callback prototype dispatch for
  profile-key, token, map, lease, freeze, and output-array operations.
- R-CONTEXT-006: Unsupported capability is distinct from unknown capability;
  anonymous is distinct from failed identity; hidden is distinct from empty.
- R-CONTEXT-007: Multiple live contexts may be open, but mutation controls can
  never detach from their context band.

### R-WORKSPACE

- R-WORKSPACE-001: Persistent, named workspaces retain safe layout, selected
  objects, query drafts, and result references under a versioned local schema.
- R-WORKSPACE-002: Left navigation, central editor, contextual inspector, and
  results/activity region have stable roles; arbitrary docking is not needed.
- R-WORKSPACE-003: Tabs declare dirty, running, stale, failed, and context-
  mismatch state without relying on color.
- R-WORKSPACE-004: A global command palette searches commands, nodes,
  collections, fields, queries, tasks, and recent safe object references.
- R-WORKSPACE-005: Every command-palette action declares scope, shortcut,
  capability, read/write class, and current availability reason.
- R-WORKSPACE-006: Back/forward restores selection, filters, scroll, and draft
  state unless a security context change requires invalidation.

## 7. Connection and capability requirements

- R-CONN-001: A saved node profile is different from a live node context.
- R-CONN-002: Profiles contain a display name, normalized endpoint, runtime
  mode, environment classification, TLS/auth hints, read-only policy, and
  non-secret preferences. Secrets are references to memory or an approved
  vault, never profile fields.
- R-CONN-003: Test Connection reports URL validation, DNS/network, TLS, HTTP,
  CORS/private-network policy, API contract, auth, node identity, and required
  capability failures separately.
- R-CONN-004: Capability negotiation uses a versioned normalized matrix. A
  missing probe result is `unknown`, never `unsupported`.
- R-CONN-005: A production profile has persistent visual treatment and
  stronger default mutation review. Environment labels never relax server
  authorization.
- R-CONN-006: Reconnect may replay safe idempotent reads only after context
  verification. It never replays mutations or destructive commands.
- R-CONN-007: A user can compare two contexts read-only. Cross-node mutation
  execution is excluded from the initial design.
- R-CONN-008: Each audited DefraDB client or adapter exposes its fullest safe
  capability set through one normalized registry. The UI does not hide a
  supported capability merely because another runtime lacks it, and it never
  upgrades an unknown or weaker adapter to the strongest observed behavior.

## 8. Node Lab and local lifecycle requirements

- R-NODE-001: A setup wizard can create a local development or production-
  intent profile without exposing a raw command line.
- R-NODE-002: Every current `start` option has a typed control, supported-
  version mapping, safe default, help text, validation, generated config/
  command preview, and accepted-runtime evidence.
- R-NODE-003: Configuration groups include endpoint/origin, datastore,
  root/value-log paths, transaction retries, identity/keyring, encryption,
  signing, document ACP, node ACP, SourceHub, P2P, pubsub/relay/peers,
  replication retry, TLS, secrets, telemetry, and logging.
- R-NODE-004: `development` is an explicit environment-affecting bundle, not
  an innocuous toggle. The UI lists every enabled behavior.
- R-NODE-005: Disabling encryption at first initialization is marked
  irreversible. Disabling signing, searchable encryption, P2P, keyring, or
  telemetry has separate consequences and cannot be collapsed into one
  advanced switch.
- R-NODE-006: Path and port conflicts are checked before start. Existing data
  is never overwritten or adopted without an explicit review.
- R-NODE-007: Start shows requested options, effective options, process ID,
  binary version/hash where available, bound addresses, boot stages, health,
  and logs. Requested and accepted configuration remain distinct.
- R-NODE-008: Stop requests graceful shutdown, displays timeout/escalation,
  and requires separate review before a forced kill.
- R-NODE-009: Restart is modeled as stop then verified start, not one opaque
  success badge.
- R-NODE-010: The setup wizard, identity generation, keyring tasks, SDL
  generation, local server dump, version, and node start each have dedicated
  workflows.
- R-NODE-011: Node options returned by a running node can be compared with a
  saved local profile without claiming the two formats are identical.
- R-NODE-012: Browser-only modes explain why local process/file/keyring tasks
  require the optional companion and provide a safe installation handoff.
- R-NODE-013: New-node creation collects node cryptographic identity, requested
  NAC state, NAC bootstrap-owner actor, and ordinary request actor as separate
  typed values. An existing stopped target accepts no owner override until it
  has been started without one and its NAC status is observed. The generated
  review names which values are used at process start and which are session
  context.
- R-NODE-014: Persisted `enabled` or `disabled temporarily` NAC state wins on
  restart; startup choices cannot replace an existing owner or policy. The
  audited public contracts cannot inspect an offline stopped store safely, so
  the launchpad reports persisted NAC state `unknown until started` unless a
  future versioned offline-profile API proves it. It never attempts a bootstrap
  override from an unverified stopped-node assumption.
- R-NODE-015: First-starting a provably new native/companion-owned node with NAC
  requires a selected recoverable bootstrap owner and an exact runtime proof
  that the actor reaches initialization. For an existing stopped target,
  Studio first starts without an owner override, observes `not configured`,
  stops under the same exclusive target lease, and only then offers the reviewed
  owner bootstrap restart. An adapter that cannot pass the actor reports the
  workflow unavailable before accepting configuration.
- R-NODE-016: Start receipts separate process start, API readiness, observed
  node identity, requested/effective NAC status, bootstrap-owner evidence,
  ports, store, and unknown/non-enumerable authority facts.
- R-NODE-017: Browser-WASM defaults to a disposable lab with untrusted
  durability until database, Local DAC, and NAC state pass a shared virtual-
  filesystem restart, recovery, export, and safe-wipe matrix. Database state
  may persist while ACP state does not; closing is never described as a wipe.

## 9. Resource navigator and collection requirements

- R-CATALOG-001: Navigator hierarchy is capability-driven and preserves
  unloaded, empty, unauthorized, failed, and unsupported branches.
- R-CATALOG-002: Users can filter locally, search server metadata where
  supported, reveal the object referenced at the editor cursor, refresh with
  timestamp, and restore safe selection.
- R-COLLECTION-001: Users can add, describe, patch, select the active version,
  truncate, and delete collections through dedicated workflows.
- R-COLLECTION-002: Collection pages expose Overview, Schema, Fields,
  Relations, Documents, Versions, Indexes, Encrypted indexes, Lenses, Views,
  Access, Replication, History, and Activity only when their concepts apply.
- R-COLLECTION-003: SDL uses an authoritative parser/AST. Unsupported syntax
  blocks mutation; no directive or semantic construct is silently dropped.
- R-COLLECTION-004: Visual schema edits generate a reviewable SDL patch and
  migration proposal. A graph edit never mutates the node directly.
- R-COLLECTION-005: Version comparison reports exact additions/removals/type
  changes, compatibility evidence, related Lens/view/policy dependencies, and
  unknown impact separately.
- R-COLLECTION-006: Shared schema definition and node-local index,
  replication, action, and storage state remain visually distinct.
- R-COLLECTION-007: Truncate and delete show precise scope, propagation and
  partial-failure semantics, recovery limits, and typed target confirmation.
- R-COLLECTION-008: Content-derived collection version identity and node-local
  overlays are separate models. Active/materialized/branchable state, indexes,
  policy bindings, embeddings, relation-local metadata, migrations, actions,
  and other overlays appear only where the selected contract says they
  participate in identity.
- R-COLLECTION-009: Equal collection VersionIDs across nodes do not imply equal
  operational configuration. Cross-node compare reports global schema equality
  and every observable node-local difference independently.
- R-COLLECTION-010: Historical documents and commits resolve field names/types
  against their recorded collection version where possible. Missing or
  unavailable version definitions remain explicit and never fall back silently
  to the active schema.
- R-COLLECTION-011: Version lineage is modeled as a rooted tree/forest with at
  most one predecessor per destination, multiple possible children per source,
  and no merge-version or alternate-route UI. Sibling migration explicitly
  shows inverse stages to the lowest common ancestor and forward stages to the
  target.
- R-COLLECTION-012: Version activation is node-local, revalidates saved queries
  and transactions, and previews migration/index rebuild effects. P2P receipt
  of a version does not imply activation.
- R-COLLECTION-013: Collection-version deletion requires an explicit active-
  head, selected-heads, or all-versions scope and enumerates exact VersionIDs.
  The UI never inherits an engine default whose public documentation disagrees.

### Guided builder and utility requirements

- R-BUILD-001: Guided controls, authoritative source, structured model,
  effective/normalized preview, validation, generated request, and receipt use
  one lossless typed representation; no toggle can silently drop source.
- R-BUILD-002: Every configurable option has focusable, hoverable, clickable,
  and touch-usable `?` help describing definition, generated effect, supported
  runtime/version, common mistake, and consequence. Essential warnings remain
  visible outside help.
- R-BUILD-003: A DAC policy builder covers strict array-based YAML/JSON,
  resources, relations, permission labels, actor types, `manages`, expression
  AST, automatic owner preview, backend, local validation, fixtures, and exact
  add review.
- R-BUILD-004: A collection/schema composer covers fields, scalar/CRDT types,
  nullability/defaults, relations/inverses, policy binding, indexes, encrypted
  indexes, branchability, views, embeddings, version effects, generated schema
  SDL, and migration requirements where supported. Optional DQL examples live
  in the query workbench rather than masquerading as schema source.
- R-BUILD-005: Saved policy drafts can be referenced by schema drafts, but
  dispatch resolves/adds the policy, verifies policy ID/resource/backend, then
  opens a separate collection review. Draft names never masquerade as policy
  IDs and the two commands never imply atomic rollback.
- R-BUILD-006: Relation, index, Lens, view, replicator, query/Explain, history,
  node launch, identity, capability-diagnostic, migration, and receipt
  utilities preserve the same source/evidence/dispatch contract.
- R-BUILD-007: The schema builder validates only facts proved by the selected
  node/runtime contract. Node-local overlays and global schema identity remain
  separate, and unavailable directives/options are preserved in drafts with a
  precise unavailable reason.
- R-BUILD-008: Toggling a builder option updates generated source live without
  mutating a node. Node changes occur only through the command gateway after an
  exact diff/review and stale-context revalidation.
- R-BUILD-009: Policy/access simulation is labeled local and ships only after
  conformance with the selected ACP Core revision; it is never presented as a
  node authorization verdict.
- R-BUILD-010: A capability doctor probes behavior, not method presence, and
  can identify success-returning no-ops, missing cancellation, runtime limits,
  contract skew, and required companion handoff.
- R-BUILD-011: A node launchpad exposes every current start option, identity/
  key handling, NAC bootstrap owner, storage, ports, P2P, ACP, logs, start,
  stop, restart, readiness, and postcondition receipt without a general shell.
- R-BUILD-012: A receipt ledger retains exact normalized inputs, actor/node/
  runtime, result/evidence source, warnings, partial or unknown outcomes,
  postconditions, recovery, and reproducibility metadata within privacy limits.

## 10. Document and data requirements

- R-DOC-001: Users can get, add, update, and soft-delete documents through
  forms, JSON, or generated GraphQL while retaining the exact submitted
  representation.
- R-DOC-002: Results support table, document cards/detail, JSON tree, and raw
  response. Nested values are bounded and inspectable without uncontrolled
  column expansion.
- R-DOC-003: Grid cells are not directly committed. Edits create a staged
  patch with original value, intended value, validation, target, actor,
  collection/version, and revision/causal precondition where supported.
- R-DOC-004: Null, clear, absent, default, and unchanged are distinct in forms
  and generated mutations.
- R-DOC-005: Filter, order, projection, page/limit, deleted visibility,
  transaction, and time-travel context remain visible with results.
- R-DOC-006: A local presentation filter is labeled `local`; a server query is
  labeled `node`. One cannot silently replace the other.
- R-DOC-007: Loaded document count, server-reported total, affected count,
  and unknown total are separate. A page length is never called total count.
- R-DOC-008: Result comparison states the two node, actor, schema, query,
  variables, transaction, and observation contexts before showing a diff.
- R-DOC-009: Export previews fields, loaded/full scope, deleted/history
  inclusion, redaction, format, and reproducibility metadata.
- R-DOC-010: Soft delete is never labeled recoverable or reversible. Current
  history can remain inspectable, but an undelete action is absent until an
  explicit engine primitive exists; creating a new current mutation from a
  historical value is a separate staged operation.

## 11. Query workbench requirements

- R-QUERY-001: Persistent query tabs store the GraphQL/DQL document,
  variables, operation name, schema fingerprint, safe headers, selected node,
  actor fingerprint, transaction, result references, and dirty state.
- R-QUERY-002: Completion, diagnostics, formatting, documentation, and visual
  query building derive from the selected node's authoritative schema.
- R-QUERY-003: Users can run the current operation, an explicit selection, or
  an entire valid document. Ambiguous multi-operation documents require an
  operation choice.
- R-QUERY-004: Run controls persistently show node, actor, transaction, and
  read/write classification. Mutation is never disguised as an ordinary read.
- R-QUERY-005: Every request is cancellable at the client boundary. Server
  cancellation is claimed only when the contract proves it. For the current
  remote contract the ordinary-query control is labeled `Stop waiting`; it
  does not claim the node stopped work or rolled back a mutation.
- R-QUERY-006: Result metadata includes operation, timestamp, client-observed
  duration, returned item count when determinable, GraphQL data/errors,
  response status, node/API context, and truncation/pagination state.
- R-QUERY-007: GraphQL partial data plus errors renders as partial, preserving
  both the usable data and error path/details.
- R-QUERY-008: Query history retention, content persistence, and redaction are
  opt-in policies. Secrets and configured sensitive variables are excluded.
- R-QUERY-009: Subscriptions show connect/open/retry/paused/closed/failed
  separately, use bounded buffers, preserve event time versus observation
  time, and cancel on context change.
- R-QUERY-010: Safe read-only queries may be rerun or polled after explicit
  enablement. Mutations never auto-rerun.
- R-QUERY-011: Saved queries are exportable project assets with a format
  version and no embedded credential.
- R-QUERY-012: An API-reference workspace uses the selected node's current
  GraphQL/OpenAPI contracts and shares the same auth, redaction, and command
  policy as the main workbench.
- R-QUERY-013: Source editor and visual composer share one lossless AST.
  Aliases, fragments, directives, variables, comments, operation names, and
  valid constructs without graphical controls are preserved when switching
  representations.
- R-QUERY-014: Filter operators, mutation inputs, subscription roots,
  aggregate shapes, directives, and generated metadata fields derive from the
  selected node schema. The UI does not preserve stale spellings or pretend
  parity across native, HTTP, broker, and WASM runtimes.
- R-QUERY-015: Diagnostics state phase, source path/range, plain-language
  cause, original node detail, evidence revision, deterministic checks, and
  safe fixes. Applying a fix previews the exact AST change and never broadens
  a mutation or changes authority/context silently.
- R-QUERY-016: The current event-driven subscription contract is presented as
  matching changes, not an initial live snapshot. Unsupported multi-root,
  aggregate, encrypted-query, or Explain subscription shapes are capability-
  gated with an explicit alternative.

## 12. Explain and performance requirements

- R-EXPLAIN-001: The mode picker offers only Explain types the selected
  DefraDB contract supports. Current source evidence includes `simple`,
  `execute`, and `debug`; future modes remain absent until negotiated.
- R-EXPLAIN-002: Normal Run and Explain are coordinated but distinct runs.
  Explain Execute gathers plan metrics and does not substitute for a normal
  result set.
- R-EXPLAIN-003: Simple Explain is labeled non-executing only when the server
  contract guarantees it for the selected operation.
- R-EXPLAIN-004: Execute Explain is labeled executing. For a mutation it must
  pass the mutation review gateway and explicitly warn that data may change.
  It ships disabled until an explicit always-discard transaction path proves
  that every relevant side effect rolls back and verifies the remote discard.
- R-EXPLAIN-005: Debug Explain is labeled verbose structural output and never
  presented as runtime profiling.
- R-EXPLAIN-006: Top-level and node-level Explain metrics retain their source
  names/meaning. Client timing is visually separated from server plan metrics.
- R-EXPLAIN-007: The plan has synchronized graph and tree/table views, stable
  node identity, keyboard navigation, search, collapse, raw output, and links
  to relevant fields/indexes/collections.
- R-EXPLAIN-008: Relative route emphasis requires a comparable server metric.
  Missing cost, duration, scan, network, or cache values are omitted.
- R-EXPLAIN-009: Comparing runs verifies operation, variables, schema, node,
  actor, transaction, Explain mode, and build context before comparing metrics.
- R-EXPLAIN-010: Recommendations are deterministic and evidence-linked. They
  state prerequisites and uncertainty; no opaque AI recommendation is treated
  as an engine fact.
- R-EXPLAIN-011: Explain Execute inspects `executionSuccess` and
  `executionErrors` inside Explain data even when the outer GraphQL error list
  is empty. It never equates transport or GraphQL success with successful plan
  execution.

## 13. Transactions, actions, and command gateway

- R-TX-001: Users can create, bind, commit, and discard actual DefraDB
  transactions. The UI does not imitate database transaction modes that the
  engine does not expose.
- R-TX-002: The transaction tray shows ID, node, actor, created observation,
  local age estimate, request count, dirty/unknown state, and available
  commit/discard actions.
- R-TX-003: Transaction expiry is never invented. A locally old transaction
  can be labeled aged, not server-expired, unless the server reports expiry.
- R-TX-004: Closing a workspace with an open transaction requires explicit
  commit, discard, detach, or cancel-close handling.
- R-TX-005: Direct cross-origin transaction support is unavailable until the
  node accepts the transaction header through CORS or the request is routed
  through an approved same-origin broker. The UI never drops the transaction
  header and executes outside the requested transaction.
- R-TX-006: At the audited revision, HTTP transaction IDs are not bound to an
  actor or token fingerprint by the server. DefraStudio treats transactions on
  shared or untrusted nodes as unavailable or explicitly quarantined until an
  upstream binding is proved; local UI context checks are not described as a
  server authorization boundary.
- R-ACTION-001: Node actions have normalized queued/running/succeeded/failed/
  unknown lifecycle, timestamps, target, result, error, and source evidence.
- R-CMD-001: One command gateway owns every mutation, authority change,
  filesystem write, process operation, key operation, import, export, and
  destructive read with sensitive output.
- R-CMD-002: Each command declares capability, runtime, read/write class,
  reversibility, idempotency, retry policy, concurrency scope/claim policy,
  sensitive fields, confirmation class, and receipt schema.
- R-CMD-003: Execution captures an immutable context revision and revalidates
  immediately before dispatch.
- R-CMD-004: Confirmation classes are routine mutation, consequential,
  destructive, irreversible, secret, and authority-changing. Phrase entry is
  reserved for truly critical operations rather than all mutations.
- R-CMD-005: The exact generated GraphQL/HTTP/companion request is available
  for review with secrets redacted and can be copied after a warning.
- R-CMD-006: Commands with unknown outcome after timeout are `outcome unknown`,
  not failed or safe to retry. The UI offers verification before retry.
- R-CMD-007: Command safety metadata comes from a closed revisioned Studio
  catalog and command-family validator. Per-invocation input cannot define or
  weaken runtime, capability, risk, boundary, reversibility, idempotency, retry,
  concurrency, confirmation, sensitivity, or receipt policy. Unlisted commands
  are unavailable rather than mapped to a generic mutation.
- R-CMD-008: Current-context and command-capability authorities are separate.
  Reusing a captured context as a caller-provided “current” value or presenting
  a capability profile fingerprint cannot authorize dispatch. Only a supported
  row in one immutable whole capability snapshot bound to the gateway's exact
  current publication can pass the local capability guard; DefraDB still decides
  server authorization.
- R-CMD-009: Adapter-preparation-ready, wire-materialized, execution-claimed/
  dispatched, externally attempted, backend-accepted, request-completed, and
  command-result-verified are distinct states. Every R03.2 request admission
  requires an opaque classification grant. The command gateway seals non-read
  grants; read admission requires a separate grant from an audited query/
  operation classifier, so a caller cannot relabel a mutation as `read`. A
  completed transport cannot produce verified command success when the command
  requires a postcondition.
- R-CMD-010: The source-only gateway reviews the exact normalized application
  intent. Exact GraphQL/HTTP/WASM/companion wire preview remains adapter-owned
  and must be bound to the same command before external execution; application
  intent is never mislabeled as the R-CMD-005 wire request.
- R-CMD-011: Command parameters are prepared through a gateway wrapper bound to
  the exact current-context publication before and after asynchronous hashing.
  Raw, prepublication, same-object-republication, stale, released, or cross-
  gateway prepared identities cannot stage a command.
- R-CMD-012: Every command has an exact temporal, evidence, and transaction
  posture. V1 commands reject historical context. Every immediate/
  nontransactional or external boundary rejects a bound DefraDB transaction;
  no adapter may silently detach it or imply rollback.
- R-CMD-013: Structural current-context publication is not role-source proof.
  Future wire materialization requires authentic command/target/publication-
  bound role provenance, and admission/claim revalidates it without turning it
  into a server-authorization verdict.
- R-CMD-014: Future materialization atomically inherits parameters, request
  grant, cancellation/revocation hooks, receipt, attempt, concurrency and byte
  ownership. A conflicting command remains occupied through materialization and
  any unknown/unverified outcome until verified completion or reconciliation.
- R-CMD-015: One authentic request coordinator and its matching prepared-
  parameter authority are each permanently exclusive to one command gateway.
  Reusing either object in a second gateway rejects, and disposal does not
  reopen the binding or split attempt/concurrency ownership.
- R-CMD-016: The cancellation capability spans review, acknowledgement, and
  adapter-preparation-ready. Seal preserves it; pre-seal seal/cancel/revoke and
  future post-seal cancel/revoke/materialization races each have one atomic
  winner with exact ownership accounting.
- R-CMD-017: One session command-resource authority owns exact node/profile-
  scoped shared/exclusive claim sets and the aggregate retained-command-byte
  quota. Collection-wide work conflicts with member-document work; transaction
  close conflicts with every command bound to it. Future materialization
  transfers lease ownership without freeing occupancy or bytes; unknown/
  unverified outcomes retain both until verified or reconciled release.
- R-CMD-018: Resource identifiers with backend aliases are canonical before
  claim derivation. V1 accepts only DefraDB DocIDV0's exact round-tripping
  lowercase `bae-<uuid>` spelling; decodable aliases reject, and future adapter
  round-trip drift blocks before wire preview rather than changing a live claim.
- R-CMD-019: Parameter `releaseContext` and authority disposal remain revocation
  sources after local sealing through a bounded lifecycle association independent
  of the live identity map. Future materialization transfers that association
  atomically, so no notification falls between owners. Existing parameter release
  results count only the authority's live-map subset. Pre-claim notification
  cancels/releases the command resource; post-claim notification retains claims/
  bytes through uncertainty until verification/reconciliation. Neither is double
  counted in the parameter result.
- R-CMD-020: Command-gateway composition requires private direct-base-construction
  provenance and rejects request-coordinator subclasses even after prototype
  rewriting, plus proxies, alternate prototypes, own critical-method shadows,
  and modified base-method descriptors. Successful binding prevents instance
  extension/prototype replacement, and trusted grant/lifecycle work uses captured
  intrinsics.

## 14. Causal history and verification requirements

- R-HISTORY-001: Users can browse recent commits and search by CID, DocID,
  collection, schema version, and supported filters.
- R-HISTORY-002: Current document, historical document, commit, block,
  composite/field delta, and causal dependency are distinct entities.
- R-HISTORY-003: Causal height is never displayed or sorted as wall-clock time.
- R-HISTORY-004: Every graph edge is server-reported, locally derived,
  inferred, or unknown. Inferred edges require a different pattern and label.
- R-HISTORY-005: Graph views always have a synchronized table/list with the
  same selection, filters, counts, and evidence boundary.
- R-HISTORY-006: Large graphs are bounded by explicit depth/node/time budgets.
  The frontier shows omitted, unavailable, unauthorized, and failed branches.
- R-HISTORY-007: Commit inspection separates delta, encryption/key state,
  signature state, actor evidence, dependencies, collection/schema context,
  and local presence.
- R-HISTORY-008: Signature verification distinguishes valid, invalid,
  unsigned, unsupported, missing key, unauthorized, malformed, and failed.
- R-HISTORY-009: Time-travel queries preserve the selected CID/version context
  and clearly label historical results.
- R-HISTORY-010: Proof receipts are bounded evidence packages with inputs,
  hashes, source revisions, observations, gaps, and replay limitations. They
  never claim complete proof when dependencies are missing.
- R-HISTORY-011: Users can compare current state with one historical CID or
  compare two CIDs, with document, field, relation, deleted-state, head, schema
  version, and unavailable differences kept distinct.
- R-HISTORY-012: A CRDT-aware field timeline distinguishes LWW register,
  positive-counter, and positive-negative-counter semantics; raw delta,
  locally derived value, merge evidence, and unknown concurrent state are
  separately labeled.
- R-HISTORY-013: Historical state is immutable in the workbench. An explicit
  create-current-change workflow may use it as reference, but the historical
  result is never edited or committed in place.
- R-HISTORY-014: The current public commit shape has no wall-clock timestamp.
  Observation time and causal height cannot be presented as commit time.
- R-HISTORY-015: Commit detail links `collectionVersionId` to the exact schema
  version when available and preserves an unavailable-version state instead of
  interpreting the delta through the active schema.
- R-HISTORY-016: API `heads` are rendered as causal parents, not current tips;
  current observed tips are discovered separately. API `links` are composition
  edges. Parent and composition edges have distinct labels, shapes/patterns,
  navigation, and exact-table columns.
- R-HISTORY-017: Time-travel target handling distinguishes document composite,
  field, shared field-owner, and branchable collection CIDs. The UI inspects
  the target kind and owner before calling the result a document snapshot.
- R-HISTORY-018: Historical root selections can contain current related
  documents. Root and every joined relation retain separate temporal badges;
  the nested result is never called an atomic cross-document snapshot.
- R-HISTORY-019: For the audited DefraDB revision, a historical target with
  multiple causal parents receives an incomplete-reconstruction warning. The
  warning remains until adapter conformance tests prove every parent branch is
  replayed for the selected build.
- R-HISTORY-020: CID time travel is labeled raw historical state because the
  current replay path bypasses Lens migration. Current Lens-projected results
  and raw DAG-era values are compared as separate representations.
- R-HISTORY-021: Broad `_version` projection is prohibited by default because
  it currently returns unbounded composite ancestry rather than a single head.
  History uses explicit bounded `_commits` requests.
- R-HISTORY-022: Signature validity proves integrity for one CID/key/algorithm,
  not signer trust, time, authorization, authorship, or plaintext meaning.
  Genesis-field, later unsigned field, composite, collection, and verified-
  parent/unsigned-child evidence remain distinct.

## 15. P2P, replication, and multi-node requirements

- R-P2P-001: Node identity, listen addresses, active peer connections, known
  peer addresses, and actor identity are never conflated.
- R-P2P-002: Users can inspect P2P info and active peers, connect to or
  disconnect addresses, and see requested versus observed result.
- R-P2P-003: Collection and document movement have separate workflows for
  add/remove/list interest, branchable/version synchronization, bounded
  document synchronization, and outbound replicator configuration.
- R-P2P-004: Every movement operation states direction, peer, collection/
  version/document scope, persistence, one-shot versus continuing intent, and
  actor/capability context.
- R-P2P-005: Replicator add/delete/list exposes lifecycle and retry evidence
  without claiming the remote node accepted or converged unless observed.
- R-P2P-006: Network inventory uses list or matrix as the primary exact view.
  Topology is a coordinated secondary representation with typed edge kinds.
- R-P2P-007: Missing-data diagnostics check observation visibility,
  authorization, local presence, movement intent, active connection,
  collection/schema compatibility, key/decryption state, processing/action
  status, and unsupported evidence in a fixed explainable order.
- R-P2P-008: Multi-node compare displays each observation's node and freshness.
  Logical equality, causal equality, and replica convergence are separate.
- R-P2P-009: Cross-node mutation fan-out is prohibited in the initial command
  gateway. Later batch operations require per-node review and receipts.
- R-P2P-010: Configured replicator read bypass, positive-access cache duration,
  relationship-add replay, relationship-delete non-replay, and Local DAC's
  node-local relationship state are visible Access/Network evidence wherever
  they affect revocation or synchronization expectations.
- R-P2P-011: Browser-WASM is labeled WebTransport dial-only until a live interop
  matrix proves more. It never displays a reachable browser listener or native
  P2P parity from method presence; established sessions are separately labeled
  full-duplex.
- R-P2P-012: An empty replicator collection selection is reviewed as a snapshot
  of collection IDs visible to the current actor at dispatch; future
  collections are not implied.
- R-P2P-013: Replicator add distinguishes configuration commit from later
  asynchronous connection/head push. Retry `active/inactive` and
  `LastStatusChange` are never labeled peer health, convergence, last success,
  or replication lag. The timestamp is creation time for a never-failed active
  replicator, the failure/inactive-since transition while inactive, and can be
  zero after recovery; the UI labels the observed case.
- R-P2P-014: Replicator removal that leaves zero configured collection scope can
  disconnect the peer; removal that leaves scope does not. The impact review
  shows remaining interests, connections, and scope separately.
- R-P2P-015: Browser-WASM collection-version sync is unavailable on the audited
  build because the exported implementation returns success without work. A
  behavioral probe, not export presence, is the release gate.

## 16. ACP, identity, and key requirements

- R-ACP-001: Local document ACP, SourceHub document ACP, node ACP, transport
  auth, and application read-only policy are separate controls.
- R-ACP-002: ACP mode is explicitly selected and verified. Detection failure
  cannot silently fall back to another authority system.
- R-ACP-003: Users can add a document policy and add/delete document or node
  relationships with structured actor, resource, relation, policy, and
  permission inputs.
- R-ACP-004: Relationship deletion and policy binding show exact consequences,
  target identifiers, authority mode, and generated request before execution.
- R-ACP-005: Node ACP disable/re-enable/status has a dedicated Safety Center
  workflow and never appears as an ordinary toggle.
- R-ACP-006: Access decisions distinguish granted, denied, unknown,
  unsupported, unauthorized-to-check, invalid request, and transport failure.
- R-ACP-007: Product language always qualifies DAC as document access control
  and NAC as node access control. Transport authentication, local read-only
  policy, Local DAC, SourceHub DAC, and NAC remain separate context types.
- R-ACP-008: Local and SourceHub DAC have explicit configuration, readiness,
  authority, signer/network dependency, and failure states. Detection or
  initialization failure never falls back silently to the other backend.
- R-ACP-009: Policy source and structured policy editing share a lossless
  model. Locally provable symbols, resources, permissions, relations, schema
  bindings, actor/resource identifiers, and required fields receive strong
  typing before dispatch while server authorization remains authoritative.
- R-ACP-010: Add/remove document relationships and add/remove node
  administrator relationships have dedicated typed workflows showing actor,
  resource, relation, authority backend, current context, exact request,
  lockout/visibility consequence, and post-change verification.
- R-ACP-011: Access errors retain backend and phase, distinguish protected
  absence from proven absence where possible, and provide deterministic
  checks. Guidance never guesses which relationship or policy change will
  grant access.
- R-ACP-012: `Test access as actor`, effective-permission summaries, ownership
  views, and complete relationship graphs ship only when a truthful read or
  simulation contract exists. Unknown/protected edges are never inferred.
- R-ACP-013: Creating a document in a policy-bound collection without an actor
  is blocked because current DefraDB skips object registration and leaves it
  public. Any intentionally public expert override requires visible
  acknowledgement, generated request, and receipt.
- R-ACP-014: Add Policy is distinguished from currently unavailable policy
  list/get/edit/delete and binding mutation. DefraStudio never fakes policy
  removal by editing Local ACP storage or calling SourceHub outside the public
  DefraDB contract.
- R-ACP-015: ACP policy, relationship, and NAC writes are immediate Local or
  SourceHub side effects and never appear as rollback-coupled to a DefraDB
  transaction. Combined workflows expose partial success and recovery.
- R-ACP-016: The policy editor strongly types the strict array-based source,
  reserved automatic actor/owner structures, exact read/update/delete labels,
  direct/wildcard actor limitations, and expression AST including tuple-to-
  userset, union, difference, intersection, and parentheses.
- R-ACP-017: Document state and branchable collection-history authorization are
  inspected and explained separately.
- R-ACP-018: Node identity, the original configured NAC bootstrap owner, and
  mutable administrator grantees are separate types and surfaces. The owner is
  not replaceable through ordinary relationship/startup APIs; purge/reset may
  return NAC to unconfigured state for a later new bootstrap. The node identity
  is never offered as an ordinary request actor.
- R-ACP-019: NAC `admin -> *` is rejected by typed validation and the command
  gateway because the audited behavior can grant anonymous callers every
  permission declared by the built-in NAC policy, including DAC bypass.
- R-ACP-020: NAC owner/admin inventory is displayed only from an authoritative
  readable contract. Missing public enumeration remains unknown/not enumerable
  and no grant graph is inferred.
- R-ACP-021: SourceHub writes display actor DID, authorized account, transaction
  signer, backend/network, and bridge/session revision separately. A browser or
  companion bridge must prove their intended alignment before dispatch.
- R-ACP-022: Browser-WASM fresh NAC bootstrap is unavailable until a tested
  adapter passes the selected owner actor into node-start context and proves
  owner/status persistence across restart.
- R-ACP-023: Every access context reports DAC applicability as separate
  evidence: backend, collection binding, observable object registration,
  actor/anonymous context, path-specific bypass basis, and returned verdict.
  It also reports NAC applicability as exact status, operation permission,
  known enforcement gap, and returned verdict. `Not applicable`, public/no
  policy, public/unregistered, enforced, bypassed, unknown, upstream ungated,
  and blocked by Studio safety policy remain distinct.
- R-ACP-024: DefraDB and its configured ACP backend remain authoritative for
  authorization and behavior. Studio may strongly type inputs, show a local
  non-authoritative preview, block an independently specified safety hazard,
  dispatch a supported command, and verify postconditions. It never duplicates
  the policy engine, infers protected graph edges, or presents its prediction
  as the server verdict.
- R-ACP-025: Node-identity authorization and DAC bypass are reported only for
  the exact engine path that proves them. The node identity remains inherently
  authorized for NAC at the audited revision even when Studio never offers it
  as an ordinary actor. Direct-document, query-filter, history, P2P, import,
  export, and control-plane paths are not collapsed into one universal bypass.
- R-IDENT-001: Node identity, actor identity, DID/public identifier, private
  key, keyring entry name, and token audience use distinct labels and types.
- R-IDENT-002: Private key material is never rendered by default. Reveal/copy/
  export is time-bounded, announced, audited locally, and excluded from logs.
- R-IDENT-003: Identity and keyring creation/import flows warn about backup,
  backend, namespace, filesystem location, and ephemeral behavior.
- R-IDENT-004: After an explicit vault ceremony, approved identity profiles
  persist by default as encrypted-at-rest envelopes through a versioned browser
  vault, companion OS keyring, or opaque external handle. Decrypted/raw secret
  material remains memory-only outside that boundary, and a visible session-
  only mode remains available.
- R-IDENT-005: Key deletion is not added merely because a backend exposes it;
  it requires a separately specified recovery and authority workflow.

## 17. Index, Lens, and view requirements

- R-INDEX-001: Users can create, list, and delete indexes with collection,
  fields, uniqueness/direction/configuration, action progress, and query-plan
  relevance where supported.
- R-INDEX-002: Encrypted index creation/list/delete is a separate security
  workflow with key/capability prerequisites and no plaintext leakage.
- R-INDEX-003: Index lifecycle and schema definition are separate. Pending or
  failed node-local index work cannot appear as accepted shared schema state.
- R-INDEX-004: Index forms enforce current deterministic restrictions,
  including accumulated-counter incompatibility, and distinguish schema
  declaration from node-local build/action state. Permissioned collections are
  supported at the audited revision; stale client warnings do not become UI
  validation rules.
- R-LENS-001: Users can add, list, and set Lenses with exact source and
  destination versions, configuration, validation, and generated request.
- R-LENS-002: Lens errors identify the transform stage and preserve input/
  output evidence within privacy bounds.
- R-LENS-003: Lens input/module sources are treated as hostile. Browser and
  hosted workflows use bounded upload/data contracts; node-side file or remote
  URL sources are hidden or gated unless a trusted runtime, path/URL policy,
  size limit, timeout, status validation, and audit contract exists.
- R-LENS-004: The product claims transform isolation, reset, determinism,
  timeout, fuel, memory, or concurrency safety only after adversarial tests
  prove it for the selected runtime. Pool reuse and reset races are part of the
  release test matrix.
- R-LENS-005: Reverse migration is called supported only when every required
  inverse module/runtime/hash passes forward and reverse fixtures. Missing
  inverse exports that can degrade to identity/pass-through block ordinary
  older/sibling activation.
- R-LENS-006: Query evidence discloses that migration can run lazily and write
  transformed cache values during a read. Raw causal history, migrated current
  representation, and cache observation are separate.
- R-VIEW-001: Users can add and refresh views, inspect authoritative
  definitions, test result shape, and distinguish virtual/materialized or
  refresh semantics only as the server reports them.
- R-VIEW-002: Schema diagrams can overlay Lens, view, index, policy, and
  replication relationships, but each overlay has its own legend and can be
  removed to return to the authoritative relation graph.
- R-VIEW-003: View refresh shows the refreshing actor and DAC backend, warns
  that the current engine can publish that actor's filtered result as shared
  cache, and discloses clear-then-rebuild non-atomicity. It never claims an
  identity-neutral or continuously complete refresh.
- R-EMBED-001: Embedding configuration shows provider, model, endpoint, exact
  source fields, node-side credentials, newline joining, inline mutation
  latency/failure, explicit-vector bypass, and outbound data disclosure.
- R-EMBED-002: The current `template` field is labeled stored but not executed
  for the audited build. No preview or generated request claims templating
  behavior until capability tests prove runtime application.

## 18. Data Import/Export, dump, transfer, and purge requirements

- R-BACKUP-001: Data Export (engine command `backup export`) states current
  engine limitations before run, including whether history, ownership, and
  DocIDs are preserved.
- R-BACKUP-002: Development-mode requirements are validated before both Data
  Import and Data Export; collection filters are validated before export.
- R-BACKUP-003: Browser download never claims filesystem overwrite behavior.
  Companion export resolves an existing target and requires overwrite review.
- R-BACKUP-004: Data Import (engine command `backup import`) validates file
  type/size/shape, previews target, reports per-stage errors, and produces a
  receipt. It never implies a reversible restore unless verified.
- R-BACKUP-005: User-facing language calls the current engine operation Data
  Export/Data Import because it does not preserve commit history or ACP,
  requires existing target collections, can remap relations, and can change
  DocIDs. `Backup` appears only when quoting a version-specific engine command.
- R-DUMP-001: Client dump and local server dump are separate operations with
  different trust boundaries, output scope, and runtime availability.
- R-TRANSFER-001: Product-level import/export begins with formats the selected
  adapter can prove. JSON is first-class; NDJSON/CSV require schema-aware
  mapping and are not aliases for the engine Data Import/Export operation.
- R-TRANSFER-002: Import provides sample/preview, mapping, validation, rejected
  records, dry run where support exists, progress, cancellation semantics,
  and resumability only when implemented.
- R-TRANSFER-003: Export provides loaded-versus-full scope, field selection,
  redaction, format limits, observation context, and result hash.
- R-PURGE-001: Purge is a route-sized irreversible workflow available only
  when the node proves development mode and capability.
- R-PURGE-002: Purge requires exact node/profile/root context, typed target
  confirmation, open-transaction/job review, and post-operation restart/
  health evidence.

## 19. Observability and diagnostics requirements

- R-OBS-001: Observe is organized around questions, not arbitrary charts:
  `Why is this request slow?`, `Is this node reachable?`, `What movement is
  configured?`, `Which operation failed?`, and `What changed?`.
- R-OBS-002: Every observation carries source, node, actor relevance,
  timestamp evidence, freshness policy, API/build revision evidence, and collection/
  operation scope where applicable. Exact revision text appears only after a
  closed non-secret registry validates it; otherwise the observation carries
  the truthful evidence state without the value.
- R-OBS-003: Client timings, process metrics, server metrics, log-derived
  facts, and inferences use different evidence labels.
- R-OBS-004: Polling is opt-in, visible, pausable, bounded, and read-only.
  Hidden panes do not continue expensive polling by default.
- R-OBS-005: Logs are structured where possible, searchable, bounded, and
  secret-redacted. Raw log export requires manifest review.
- R-OBS-006: Activity unifies requests, subscriptions, transactions, actions,
  imports/exports, local process tasks, and replication jobs without pretending
  they share one server lifecycle.
- R-OBS-007: Cancellation controls appear only when a safe client or server
  cancellation primitive exists; otherwise the UI offers detach/hide and
  explains continued execution.
- R-DIAG-001: Connection diagnostics can be copied or exported only through a
  redacted manifest preview.
- R-DIAG-002: Tokens, authorization headers, cookies/session secrets,
  passwords/passphrases, private keys, seeds/mnemonics, signer/vault secrets,
  and decrypted key material are absolutely forbidden from diagnostic events,
  retained diagnostic state, previews, bundles, and failure output. No local,
  debug, hash-only, test, opt-in, or second-review exception exists.
- R-DIAG-003: Raw endpoints, protected values, policies, queries, variables,
  identities, identifiers, timestamps, errors, stacks, paths, logs, and stable
  fingerprints/digests are protected and excluded by default. Any future raw-
  detail attachment requires individual selection and a second review through
  a separately gated contract. R03.4 implements no such inclusion path.
- R-DIAG-004: Diagnostic safety is schema-first. Closed projections may carry
  only revisioned categories, availability markers, bounded buckets, and
  diagnostics-minted local aliases. Caller text and arbitrary records are not
  scrubbed into events. Replacing protected content with a plain digest does
  not satisfy redaction, confidentiality, anonymity, or pseudonymization.

## 20. Visual and interaction requirements

- R-UI-001: The product feels like a precise systems atlas or engineering
  instrument, not a cryptocurrency dashboard, generic admin template, or
  relational database skin.
- R-UI-002: DefraDB cyan is used for brand, focus, selection, and evidence
  signals; it is not a neon background atmosphere.
- R-UI-003: Light and dark themes are semantic peers. Product integration
  colors never substitute for success, warning, danger, or unknown.
- R-UI-004: Data inventory uses tables/lists first. Graphs are reserved for
  relationships, causal structure, topology, or plans and always have an
  equivalent exact view.
- R-UI-005: Unknown, unsupported, unauthorized, failed, absent, and not
  applicable have different components, copy, icons/shapes, and semantics.
- R-UI-006: Long identifiers, user text, Unicode, RTL values, large numbers,
  and deep JSON do not break layout or hide the accessible full value.
- R-UI-007: Right-click menus are accelerators only. Every action is also in a
  visible menu, inspector, toolbar, or command palette.
- R-UI-008: Shortcuts are OS-aware, discoverable, remappable later, and never
  the sole path. One Run convention is consistent across query surfaces.
- R-UI-009: Motion explains context, progress, or graph selection; no ambient
  motion, parallax, decorative pulse, or spring overshoot enters dense tools.
- R-UI-010: Major destructive reviews occupy a full route or large sheet and
  cannot be mistaken for a routine confirmation toast.
- R-UI-011: Historical research products and competitors are not named,
  linked, pictured, or referenced in product UI, help, onboarding, marketing,
  public README, screenshots, examples, or ordinary user documentation.
  Mandatory legal notices are isolated under Legal Notices.
- R-UI-012: Compact contextual `?` controls are hoverable, focusable,
  clickable, touch-accessible, and linked to local help. They provide a short
  definition and consequence but never contain the only copy of an error,
  warning, permission requirement, or destructive consequence.

## 21. Accessibility and adaptation requirements

- R-A11Y-001: Semantic landmarks, headings, labels, descriptions, tables,
  dialogs, live regions, and error summaries are primary implementation
  requirements, not post-build annotations.
- R-A11Y-002: All functions work by keyboard with visible focus and correct
  focus restoration. Drag, resize, graph pan, and graph selection have
  keyboard alternatives.
- R-A11Y-003: Status and graph meaning use text plus shape/pattern/line style,
  never hue alone.
- R-A11Y-004: Graphs provide a summary, counts, boundaries, legend, keyboard
  traversal, selected-item announcement, and synchronized table/list.
- R-A11Y-005: Stream updates use bounded aggregate announcements and do not
  move focus or the current reading position.
- R-A11Y-006: Touch targets are at least 44 by 44 CSS pixels in touch layouts.
- R-A11Y-007: At 360 CSS pixels, users can connect, inspect context, run a
  query, view a result, review a mutation, and stop a local node without
  horizontal page scrolling.
- R-A11Y-008: Forced colors and high contrast preserve focus, selection,
  status, graph edges, syntax diagnostics, and destructive boundaries.
- R-A11Y-009: Reduced motion replaces spatial transitions with immediate state
  changes while retaining announcements and visual emphasis.

## 22. Security and privacy requirements

- R-SEC-001: Endpoint-controlled text is untrusted and validated at adapter
  boundaries, bounded, and rendered through safe sinks.
- R-SEC-002: Auth attachment occurs only after endpoint normalization, trust
  review, TLS/origin policy, and audience validation.
- R-SEC-003: Caches and streams are keyed by endpoint identity, actor/token
  fingerprint, API/contract revision, transaction, and authorization-relevant
  context.
- R-SEC-004: Read-only policy is enforced in the command gateway, not by
  string inspection of query text alone.
- R-SEC-005: Content Security Policy avoids unsafe inline/dynamic execution;
  workers and WASM have explicit sources and message schemas.
- R-SEC-006: Local companion file operations use explicit user-selected roots,
  normalized paths, no broad globs, link/type checks, size limits, temporary
  staging, and recoverable writes where possible.
- R-SEC-007: Dependency, asset, and copied-source provenance is machine-
  checkable and release-blocking.
- R-SEC-008: Lens modules/configuration, embedding endpoints, SourceHub
  endpoints, peer addresses, imports, policy documents, and generated schemas
  are hostile inputs with explicit size/depth/time/network/execution budgets.
  No runtime isolation claim is made without conformance and adversarial proof.
- R-SEC-009: Success-returning no-ops and log-only backend failures are treated
  as unsafe outcomes. Destructive/reset/sync capabilities require observable
  postconditions before the UI can report success.
- R-SEC-010: The local companion remains a versioned allowlisted control plane.
  Even broader automation never accepts an arbitrary executable, shell string,
  environment map, working directory, glob, or unresolved renderer path.
- R-SEC-011: A parameter/cache fingerprint is derived from a bounded immutable
  snapshot of the exact value later dispatched. Shape-valid caller digests,
  mutable source aliases, and cross-context prepared identities are rejected.
  A digest is never authorization, confidentiality, anonymity, or redaction
  evidence by itself. R03.3 proves preparation, identity, and admission binding;
  R03.5 proves current-publication wrapping and one-shot transfer into a non-
  dispatchable adapter-preparation lease. The "exact value later dispatched" portion remains open until a future
  adapter privately materializes, reviews, admits, and claims that same value.
- R-PRIV-001: Remote product analytics are absent from the current product
  boundary, not merely disabled. Embedded and hosted direct-connect send no
  product data to a Source-operated proxy. Any future aggregate-only analytics
  schema, consent, destination, retention, and deletion contract requires a
  separate ADR and cannot accept diagnostic events or manifests directly.
- R-PRIV-002: After explicit local-vault setup, query and builder drafts persist
  encrypted locally by default. A visible memory-only/private mode remains
  available. Result metadata and recent protected object references remain
  separately opt-in; every category has clear scope, quota, export, and delete
  controls, and none is sent remotely merely because it was typed or stored.
- R-PRIV-003: Screenshot/privacy mode can obscure configured sensitive values
  without changing the underlying authorization context.

## 23. Persistence, portability, and reproducibility

- R-STORE-001: Every persisted schema is versioned, validated, migrated,
  quota-aware, and quarantined on corruption.
- R-STORE-002: Layout preferences, non-secret profile labels, theme, density,
  motion, and approved drafts are independent stores rather than one opaque
  application snapshot.
- R-STORE-003: Workspace export lists exactly what it contains and excludes
  credentials. Import validates version and previews conflicts.
- R-REPRO-001: A reproducibility record can include redacted request, an
  explicitly reviewed variable hash, operation, node/API/build identity, schema
  fingerprint, transaction context, observation time, result hash/count,
  Explain mode, and known gaps. A variable hash is correlatable integrity
  metadata, not proof that the underlying variables are anonymous or redacted.
- R-REPRO-002: Generated CLI commands are version-specific educational output.
  They are not used as the browser execution layer and never contain secrets
  by default.
- R-REPRO-003: Generated requests and receipts are deterministic after
  normalization so tests and comparisons remain meaningful.

## 24. Licensing and provenance requirements

- R-LIC-001: DefraStudio-authored code and documentation are MIT licensed.
- R-LIC-002: MIT does not erase third-party obligations. Any copied or
  substantially adapted code retains the original copyright and license notice
  in a project-level third-party notice and, where appropriate, file headers.
- R-LIC-003: Apache-2.0 or other permissive code can enter only through a
  recorded file-level gate; its original license and NOTICE obligations remain.
- R-LIC-004: BSL, proprietary brand assets, trademarks, logos, fonts, fixtures,
  and generated assets each have separate authorization/provenance records.
  Maintainer-confirmed ownership authorizes in-scope Source and DefraDB use;
  those materials remain distinguishable from DefraStudio-authored work and
  are not silently relicensed. Third-party terms remain unaffected.
- R-LIC-005: Learning a pattern does not authorize copying source. Every direct
  reuse records source repository, immutable revision, file path, copied
  symbols/lines or adaptation description, license, copyright, local target,
  modifications, and verification.
- R-LIC-006: The shipped Legal Notices surface is isolated from ordinary help
  and lists only notices actually required by distributed artifacts.

## 25. Architecture requirements

- R-ARCH-001: Domain types do not depend on React, transport clients, browser
  storage, process APIs, or graph libraries.
- R-ARCH-002: Adapters normalize HTTP/GraphQL, embedded, WASM, and companion
  differences into capability-aware contracts.
- R-ARCH-003: UI components consume normalized evidence and error unions, not
  raw response envelopes or status codes.
- R-ARCH-004: Security context, redaction, command guards, and context revision
  are eager foundational code, never lazy route implementation.
- R-ARCH-005: Query editor, OpenAPI, graph, diff, raw viewer, WASM, and advanced
  ACP modules are route- or feature-lazy.
- R-ARCH-006: Capability modules can register routes, inspectors, commands, and
  result renderers internally. Arbitrary third-party runtime plugins are not a
  first-release requirement.
- R-ARCH-007: The browser and companion share generated command schemas and
  conformance tests but not secret-bearing state.

### Upstream compatibility

- R-UPSTREAM-001: Releases certify exact DefraStudio, DefraDB, Lens, ACP Core,
  SourceHub, runtime-envelope and contract combinations; a version range is
  never inferred from compilation or semver alone.
- R-UPSTREAM-002: Every tracked bump produces deterministic diffs for the CLI,
  native API, GraphQL, HTTP/OpenAPI, JS/WASM, C ABI, configuration, ACP,
  SourceHub and Lens surfaces that changed or could affect user behavior.
- R-UPSTREAM-003: Additive, corrected, changed, removed, security-sensitive,
  persistence-sensitive and unknown deltas have distinct review outcomes.
- R-UPSTREAM-004: Unknown combinations fail closed for affected mutations and
  can enter only explicit diagnostic/read-only or capability-quarantined mode.
- R-UPSTREAM-005: The semantic sentinel suite preserves audited behavior for
  causal history, schema overlays, Lens reversal/cache, views, DAC/NAC,
  SourceHub, Explain, subscriptions, transfer and adapter-specific document
  conveniences.
- R-UPSTREAM-006: New upstream features receive capability, user-job, strong-
  type, safety, help, preservation and acceptance-test entries before their UI
  is marked supported.
- R-UPSTREAM-007: Removed features preserve workspace data and render an exact
  unavailable reason and migration path; they never disappear silently.
- R-UPSTREAM-008: Storage/configuration bumps use disposable old-version
  fixtures and prove upgrade, interruption recovery, rollback or safe
  quarantine before certification.
- R-UPSTREAM-009: Supported mixed-version combinations test old/candidate
  Studio and nodes plus distributed schema, Lens, ACP and P2P behavior. An
  upstream-prohibited combination is labeled unsupported, not simulated.
- R-UPSTREAM-010: Security updates may shorten review latency but cannot skip
  authorization, secret, path/URL, resource-bound, provenance or rollback
  evidence. Affected features may ship quarantined when safer.
- R-UPSTREAM-011: Every release publishes the selected revisions, contract
  fingerprints, certification status, caveats, quarantines and evidence date.
- R-UPSTREAM-012: The bump policy in `UPSTREAM_COMPATIBILITY.md` is mandatory
  for agents, automation and maintainers changing a tracked upstream.

## 26. Performance and resilience requirements

- R-PERF-001: Initial shell renders without loading editors, graph engines,
  API explorers, WASM, or large brand media.
- R-PERF-002: Server pagination and virtualization apply at scale; the product
  never downloads an unbounded collection merely to render a table.
- R-PERF-003: JSON expands by depth/on demand; raw large payload retrieval is
  explicit and bounded.
- R-PERF-004: Graph layout is cancellable and moves off the main thread at the
  measured threshold. Node/edge budgets are visible.
- R-PERF-005: Subscriptions and logs have item and approximate-byte caps with
  pause/drop/export policies.
- R-RES-001: Slow, offline, timeout, cancelled, partial, unknown-outcome,
  dependency-failed, and stale-context states have recovery actions.
- R-RES-002: Background jobs expose progress source, last observation,
  retry/backoff, cancellation support, and final verification.
- R-RES-003: Crash or refresh recovery restores safe drafts and layout only;
  it does not restore raw clients, credentials, in-flight mutations, or assume
  a transaction remains active.

## 27. Initial release slices

### Foundation release

- MIT project scaffolding and provenance system.
- Node profiles, connection diagnostics, capabilities, context band, secure
  session credential handling, and read-only policy.
- Resource navigator, collection/schema inspection, query editor, variables,
  normal results, query history controls, and command palette.
- Document browse/add/update/delete through staged mutations.
- Light/dark/system/high-contrast foundations and keyboard/responsive shell.
- Command gateway, receipts, error/evidence unions, fixtures, and test harness.

### Native workbench release

- Full schema/version/index workflows.
- Simple/Execute/Debug Explain with exact supported metrics.
- Transactions and action lifecycle.
- Views and Lenses.
- JSON Data Import/Export plus product-level safe transfer workflows.
- History, commit detail, signature verification, and bounded causal graph.
- Peer, interest, replicator, and one-shot sync workspaces.
- ACP policies, relationships, node ACP state, and access evidence.

### Local operations release

- Authenticated loopback companion.
- Identity/keyring and SDL generation.
- Typed node setup, start/stop/restart, configuration comparison, version,
  logs, server dump, file-backed Data Import/Export, and safe purge.
- Local multi-node profiles and read-only comparison.

### Advanced release

- Schema migration planning and impact analysis.
- Curated node/replication diagnostics and performance baselines.
- Saved tasks and explicitly approved scheduling.
- Signed narrow extension SDK only after the internal capability registry is
  stable.
- Separately authorized remote operations agent and fleet inventory, if there
  is a validated need.

## 28. Release acceptance scenarios

1. From no configuration, start a development node, create a collection and
   document, run and Explain a query, inspect metrics/result, export data, and
   stop the node without a terminal.
2. Connect to a protected remote node, verify endpoint/audience/actor context,
   run a read, stage a mutation, review the exact request, execute once, and
   inspect a receipt.
3. Open two node contexts, compare a schema and read result, then prove a
   mutation cannot accidentally fan out or target the hidden context.
4. Diagnose a missing document across peers without using a generic `synced`
   status and without exposing unauthorized details.
5. Add or remove an ACP relationship with explicit authority mode, exact
   target, consequence review, result verification, and no secret persistence.
6. Trace a document to commits and fields, distinguish reported/inferred/
   missing edges, verify a signature, and export a bounded proof receipt.
7. Execute a mutation through Execute Explain only after the product warns
   that execution may change data and applies the mutation safety policy.
8. Complete connect, query, inspect, edit-review, and local-node stop workflows
   at 360 CSS pixels by keyboard and with a screen reader.
9. Change actor while a read and subscription are in flight and prove prior-
   context data cannot appear under the new actor.
10. Attempt purge, no-encryption initialization, overwrite export, and forced
    process kill; each must show the distinct irreversible/recovery boundary.

## 29. Explicit non-goals

- Supporting unrelated databases or presenting SQL as DefraDB's native model.
- A browser terminal, arbitrary shell, arbitrary process launcher, or user-
  supplied runtime plugin loader.
- Silent cross-node mutation, automated production repair, or a single
  `healthy/synchronized` score.
- Replacing SourceHub, a key-management product, infrastructure provisioning,
  or general observability platforms.
- Claiming server profiling metrics that current DefraDB does not expose.
- Reconstructing authoritative schemas, views, causal edges, or policy facts
  from lossy UI state.
- Shipping historical product names, links, screenshots, navigation labels,
  or comparison copy in the product.
- Making AI-generated operations authoritative or executable without the same
  deterministic validation and command review as human-authored operations.

## 30. Accepted R01 decisions and remaining validation

R00 and R01 now select the product copy, distinct Causal Aperture symbol,
Spectral Aperture brand bridge, P11 Polar Aurora application palette, ambient
framing, balanced Funnel/Inter roles, workspace/pane density inheritance,
causal-trace motion, adaptive compact mark, About-only companion line, bounded
1.34 second brand motion, disposable Browser-WASM, proof-gated browser P2P,
fresh WASM NAC unavailable pending a bridge, owner-only Studio recovery,
node identity never as an ordinary actor, dual SourceHub signer bridges,
encrypted-vault identity and draft persistence, broader typed companion
automation, npm repository truth, and Linux then macOS then Windows companion
delivery. The exact record is
[`R01_SELECTION_RECORD.md`](design/R01_SELECTION_RECORD.md).

Maintainer acceptance is recorded for all eight selected-palette/mark visual
conditions. Production completion still requires reproducible rendered/DOM
evidence; rendered light/dark/wide/360 behavior; compact and monochrome assets;
optical correction; outlined and qualifier-free wordmarks; production mono;
browser, keyboard, screen-reader, forced-color, reduced-motion/transparency,
export, provenance, asset authorization, and release evidence. Formal
trademark/legal clearance remains a release gate. Decisions and maintainer
visual acceptance are complete; technical validation and production promotion
are not.
