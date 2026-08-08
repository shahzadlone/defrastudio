# DefraStudio product handbook

## Document status

- Product: DefraStudio.
- Handbook status: working specification with R03.3 parameter/build-identity
  and source-only R03.4 redaction/diagnostics complete. The bounded source-only
  R03.5 command gateway is also complete under A-011 after its exact-tree
  aggregate and fresh final independent audits passed.
- Last updated: 2026-08-08.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- DefraStudio implementation status: a neutral runnable R02 engineering
  sentinel and quality harness exist. R03.1 is complete in commit `d239667` and
  provides a framework-independent evidence/context domain kernel. R03.2 has a
  complete private framework/platform-neutral request/stream coordination
  kernel with 65 focused application tests, a final 145-test A-008 aggregate,
  and clean independent code/integration audits after correction and replay.
  R03.3 deterministic parameter preparation and Studio build identity is
  complete under ADR-0005 in commit `bb06a28`: 111 focused tests, the final 190-test
  aggregate, A-009, and independent API, contract, and security audits pass
  after correction and replay. R03.4 now implements the closed diagnostic
  vocabulary and catalog, authentic request/stream/parameter/build projections,
  bounded session-local diagnostic authority, fixed loss accounting, and
  immutable re-aliased manifest previews. Its 49 new tests, focused 37-test
  domain/behavior/privacy run, and clean 239-test aggregate pass. A-010 and the
  two independent post-source audits are CLEAN after two P1 corrections and
  exact replay, with no unresolved P0/P1/P2.
  R03.5 source now provides the fixed seven-row proof catalog, current-context/
  deployment/capability authorities, shared command-resource ownership,
  current-publication parameter binding, exact application-intent review,
  acknowledgement/cancellation, one-shot adapter-preparation sealing, safe
  preparation receipts, and coordinator-bound request-classification grants.
  Its 170/170 focused matrix, 340/340 native aggregate, canonical
  `npm run check`, and fresh final API/contract, security, and corrected
  evidence/documentation audits pass with no unresolved P0/P1 or correction-
  required P2. A-011 is PASS.
  No DefraDB product UI, adapter,
  transport/network behavior, node request, command execution,
  persistence, or production styling is implemented.
- License: DefraStudio-authored material is MIT.

This is the canonical product handbook. It explains what DefraStudio is, how
it behaves, which DefraDB capabilities it is intended to expose, which
runtimes can expose them, and which caveats must remain visible. Normative
requirement IDs live in
[PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md). Exact command coverage
lives in
[CLI_PARITY_MATRIX.md](docs/planning/CLI_PARITY_MATRIX.md). The complete engine
inventory lives in
[DEFRADB_CAPABILITY_MAP.md](docs/planning/DEFRADB_CAPABILITY_MAP.md).

No feature in this handbook should be read as already implemented unless it is
explicitly marked **Implemented**. The current repository has completed the
R03.1 domain behavior, source-only R03.2 coordination, source-only R03.3
parameter/build identity, and source-only R03.4 diagnostics. R03.5 source is
also complete as a source-only command-preparation slice. None implements a
user-facing DefraDB workflow.

## 1. Product definition

DefraStudio is a DefraDB-native visual workbench and operations instrument. It
is designed to make the CLI optional for ordinary DefraDB work while making
the engine's unusual strengths easier to understand:

- versioned collection schemas;
- GraphQL-compatible DQL;
- document and field CRDTs;
- content-addressed commits and causal history;
- time-travel reads by CID;
- peer-to-peer movement and branch synchronization;
- document and node access control;
- field, document, datastore, and searchable encryption;
- commit signing and verification;
- Lenses, views, indexes, embeddings, and vector similarity;
- local node configuration and lifecycle.

It is not a generic database shell with renamed menus. Its native objects are
nodes, actors, collections, versions, documents, commits, CIDs, CRDT deltas,
relations, plans, peers, interests, replicators, policies, Lenses, views,
transactions, actions, and evidence.

The core loop is:

```text
establish context -> find an object -> inspect exact state -> compose or stage
an operation -> review scope and consequences -> execute once -> inspect
result and evidence -> preserve a reproducible record
```

## 2. Product promises

### 2.1 CLI-optional ordinary work

Every current DefraDB command has a graphical outcome: direct node workflow,
browser-WASM workflow, local-companion workflow, or an explicit unavailable
state naming the missing contract. A terminal is never the only path when the
selected runtime can expose the capability safely.

Generated DQL, HTTP requests, and version-specific CLI commands can be shown
for learning and reproducibility. They are optional artifacts, never a hidden
execution layer and never emitted with secrets by default.

### 2.2 Truthful evidence

Every consequential surface answers:

- Which node is this?
- Which actor or anonymous context applies?
- Which collection/schema version applies?
- Is a transaction bound?
- Is this current state, historical state, a server fact, a client
  observation, a local derivation, an inference, or an unavailable fact?
- When was it observed and how fresh is it?
- What is outside the observed boundary?

### 2.3 Safe change

Routine reads stay fast. Mutations are staged, inspectable, and dispatched
once. Destructive, irreversible, authority-changing, secret-bearing, process,
and filesystem actions receive stronger review. Unknown outcome is never
treated as safe failure or automatically retried.

### 2.4 Distributed state without false simplification

The product preserves these distinctions:

```text
reachable != connected != interested != subscribed != replicating
          != locally present != authorized != decryptable != converged
```

It also preserves:

```text
node identity != actor identity
causal height != wall-clock time
global schema identity != node-local configuration overlay
query result != Explain result != client observation != server metric
```

### 2.5 Minimal without omission

Progressive disclosure may simplify the first view, but it never removes a
safe capability exposed by the selected audited DefraDB client. Adapter
differences remain visible instead of forcing every runtime into a least-common-
denominator interface.

Minimal means the common task is obvious and advanced state is progressively
revealed. It never means hiding a DefraDB capability or merging unlike states
into one friendly but false label.

### 2.6 DefraDB remains authoritative

DefraStudio is a typed visualization, configuration, dispatch, and evidence
layer. DefraDB and its configured ACP/backend remain authoritative for actual
runtime behavior and authorization. Studio distinguishes requested
configuration, detected capability, applicability, local validation, returned
verdict, and verified postcondition. It never reimplements DefraDB policy
evaluation or labels a local prediction as a server fact.

## 3. Status vocabulary

Product and engine status are separate.

### Product status

| Status | Meaning |
|---|---|
| Specified | Required behavior is documented but not implemented |
| In design | Approved interaction and visual work is underway |
| In development | Code exists but release acceptance is incomplete |
| Implemented | Shipped path meets its acceptance contract |
| Experimental | Shipped behind an explicit opt-in with known limits |
| Deferred | Sequenced later, not removed from the product contract |

### Engine availability

| Status | Meaning |
|---|---|
| Engine-backed | The audited DefraDB contract exposes it |
| Capability-gated | Availability must be checked on the selected node/build |
| Runtime-limited | Available only through certain transports or builds |
| Companion-required | Needs trusted local host access |
| Engine gap | Needs a new or stronger DefraDB contract |
| Product-derived | Calculated locally from exact evidence and labeled local |

All feature families in this handbook currently have product status
**Specified**.

## 4. People and primary jobs

DefraStudio serves:

- first-time developers creating a local node and first collection;
- application developers authoring queries, mutations and subscriptions;
- data modelers changing schemas, relations, versions, indexes and views;
- Lens developers testing version transformations;
- data explorers reviewing documents and nested relations;
- performance investigators comparing results and Explain plans;
- distributed-systems engineers tracing commits, replicas and missing data;
- security administrators configuring DAC, NAC, identities and relations;
- node operators managing configuration, lifecycle, logs and dangerous work;
- auditors preserving bounded, source-labeled evidence;
- integration developers inspecting current API/schema contracts;
- fleet operators comparing nodes without accidental mutation fan-out.

## 5. Operating modes

### 5.1 Same-origin browser

Operates a running DefraDB node through its GraphQL/HTTP/SSE surface. It is the
simplest direct mode and can support most data-plane work. It cannot safely
start a native process, access an OS keyring, inspect an offline store, or
accept arbitrary host paths.

### 5.2 Hosted direct-connect

Runs as a static hosted artifact that connects from the browser to a user-
selected node. Endpoint trust, TLS, origin policy, private-network browser
restrictions, authentication audience and capability probing are explicit
before any secret is sent. A deployment may add a narrow tenant-aware broker
for secrets, origin policy, transaction headers, streamed files, quotas and
auditing, but DefraStudio does not assume one or turn it into a general proxy.

### 5.3 Browser-WASM

Runs the supported embedded DefraDB client in the browser. It uses browser-
compatible storage and dial-only WebTransport networking, has no native HTTP
server or reachable P2P listener, and requires bridges for virtual files and
some external integrations. Its capability profile is not assumed equal to
native DefraDB. At the audited revision, database and Local DAC/NAC stores are
not proven to persist/recover together, fresh NAC bootstrap cannot receive the
chosen owner actor through the JS start path, collection-version sync returns
success without doing work, and calls expose no AbortSignal. These capabilities
remain disposable/untrusted for durability or unavailable until behavioral
conformance proves them. Browser P2P controls remain behind a dial,
certificate, established-session, recovery, and compatibility proof gate.
Database state may persist while ACP state
does not; closing the browser is not presented as a wipe. An established
WebTransport session is full-duplex even though the browser cannot listen for
inbound dials.

### 5.4 Local companion

An optional loopback-only companion owns native process, filesystem, ports,
keyring, local configuration, logs, selected files, offline store inspection,
and safe node lifecycle. The selected posture permits a broader reviewed typed
capability registry, never shell access, arbitrary executables, inherited
environment/working directories, globs, or unresolved paths. New-node creation
collects node identity handling, requested NAC state, and a recoverable
bootstrap-owner actor as separate values. The audited public contract cannot
inspect persisted NAC state safely while a node is stopped, so restart shows
that state as unknown until start unless a future versioned offline-profile
capability proves it; startup never assumes an owner can be replaced.

Companion delivery gates Linux first, macOS second, and Windows third. All
three remain committed targets with independent signing, keyring, lifecycle,
update, and rollback evidence.

### 5.5 Future remote operations agent

A separately authorized agent may later manage remote process/infrastructure
work. It is not implied by direct connection and is not part of the initial
release contract.

## 6. Global shell and context

### 6.1 Context band

The persistent context band contains:

- profile and endpoint;
- node identity and build;
- actor identity or anonymous state;
- token audience/expiry observation;
- DAC backend and NAC state where knowable;
- active workspace object and schema version;
- transaction binding;
- capability/runtime status;
- observation freshness.

Changing node, actor, transaction, or schema context is an explicit action.
In-flight reads and streams synchronously lose publication ownership, then
request only the detach, abort, close, cancel, and drain effects their real
contract supports. Local stop is not server cancellation or rollback.
Old-context data cannot silently appear under the new context.

### 6.2 Resource navigator

The navigator groups nodes, collections, views, saved work, transactions and
operations according to capability. Empty, unloaded, unauthorized, failed,
unsupported and not-applicable branches remain distinct. Local filtering is
labeled local and never presented as a node query.

### 6.3 Workbench tabs

Objects open into persistent tabs with independent dirty state, result
history, transaction binding and context evidence. Tabs restore safe drafts
and layout only; they do not restore credentials, assume transactions remain
valid, reconnect subscriptions silently, or replay mutations.

### 6.4 Inspector

The inspector explains the currently selected object without forcing route
changes. It links directly to specialist workspaces: Schema, Query, History,
Access, Network, Encryption, Activity and Operations.

### 6.5 Command palette

Every ordinary action is discoverable from a command palette with current
context, availability and shortcut. Dangerous actions still open their full
review workflow. Right-click menus are accelerators, never the sole path.

## 7. Information architecture

The product's conceptual workspaces are:

- **Connections** - profiles, capability handshake and connection diagnosis;
- **Node Lab** - local setup, configuration and lifecycle;
- **Data** - collections, documents, relations and current state;
- **Query** - DQL, variables, mutations, subscriptions and results;
- **Explain** - plans, counters and comparisons;
- **Schema** - SDL, generated schema, relations and versions;
- **Migrations** - patches, Lenses, paths and transform tests;
- **History** - commits, DAGs, CRDT deltas, time travel and signatures;
- **Indexes and Search** - standard/encrypted indexes and similarity context;
- **Views** - source definitions, cache/materialization and refresh;
- **Access** - DAC, NAC, policies, relationships and identity evidence;
- **Network** - peers, connections, interests, replicators and sync;
- **Operations** - transactions, actions, transfer, diagnostics and danger;
- **Activity** - requests, streams, actions, jobs and receipts;
- **Settings** - appearance, density, privacy, storage and local integrations.

### 7.1 Guided builders and utilities

DefraStudio converts common syntax-heavy work into guided, typed builders while
keeping authoritative source visible and editable:

1. DAC policy workbench - strict YAML/JSON, resources, relations, permissions,
   expression AST, effective owner additions, backend, fixtures, diff, and add
   receipt;
2. collection/schema composer - fields, directives, relations, policies,
   indexes, views, embeddings, branchability, generated schema SDL, and impact;
3. relation mapper - cardinality, inverse fields, sample documents, schema
   consequences, and migration planning;
4. Lens workshop - configuration, resolved patch, module/hash/runtime evidence,
   fixture transforms, inverse verification, and route preview;
5. query laboratory - operations, typed variables, snippets, normal run,
   Simple/Debug/Run-and-Explain, result recipes, and reproducibility record;
6. history navigator - CID/DAG/list inspection, time-travel caveats, signature
   verification, and current/historical comparison;
7. replication planner - peer/multiaddress, actor-visible collection snapshot,
   scope diff, retry state, and post-dispatch receipt;
8. node launchpad - binary/root/store, ports, keys, node identity, NAC bootstrap
   owner, full typed start options, start/stop/restart, readiness, and logs;
9. identity cabinet - actors, tokens, node-owner separation, opaque signer/
   keyring handles, expiry, backup, and safe export;
10. capability doctor - behavioral probes, adapter limits, unavailable reasons,
    and shareable diagnostics;
11. migration planner - schema tree, affected collections, Lens route,
    compatibility fixtures, activation, and rollback evidence;
12. receipt ledger - exact inputs, actor/runtime, normalized outcomes,
    warnings, postconditions, uncertainty, and retry/recovery guidance.

Every option has focusable/clickable/hoverable `?` help describing its effect
and common errors. Toggling an option updates generated source immediately.
Saved policy drafts can be linked into schema drafts, but policy persistence/
ID resolution and collection creation remain separate reviewed commands with
partial-success recovery; a local draft name is never treated as an on-node
policy ID.

These are functional domains, not fourteen permanent top-level buttons. The
approved design direction will group them into a quiet shell while direct
links, object inspectors and the command palette keep every capability close.

## 8. Feature catalogue summary

| Family | Engine availability | Primary runtime | Product status |
|---|---|---|---|
| Profiles and node connection | Engine-backed/capability-gated | Browser/broker/WASM/companion | Specified |
| Local node setup and lifecycle | Companion-required | Companion | Specified |
| Guided policy/schema/query/node builders | Product-authored over engine contracts | Local plus selected runtime | Specified |
| Collections and documents | Engine-backed | All data-plane modes | Specified |
| DQL query/mutation | Engine-backed | All data-plane modes | Specified |
| Subscriptions | Runtime-limited | HTTP SSE/embedded stream | Specified |
| Explain | Engine-backed with safety limits | All data-plane modes | Specified |
| Transactions | Engine-backed with CORS limit | Same-origin/broker/WASM/companion | Specified |
| Schema versions and patches | Engine-backed | All data-plane modes | Specified |
| Lens migrations | Runtime-limited | Node/WASM/companion by capability | Specified |
| Causal history and time travel | Engine-backed | All data-plane modes | Specified |
| Standard indexes | Engine-backed | All data-plane modes | Specified |
| Searchable encryption | Capability/runtime-limited | P2P-capable modes | Specified |
| Embeddings and similarity | Capability/external-service gated | Node/broker/companion | Specified |
| Views | Engine-backed with access caveat | All data-plane modes | Specified |
| DAC local/SourceHub | Runtime/capability-limited | All supported modes | Specified |
| NAC | Engine-backed | Authorized data-plane modes | Specified |
| P2P and replication | Runtime-limited | Native/remote; browser-WASM controls remain hidden until dial and established-session interoperability are proved | Specified |
| Identity generation | Engine-backed local | Browser-safe ceremony/companion | Specified |
| Native keyring | Companion-required | Companion | Specified |
| Data Import/Export | Engine-backed but unsafe path contract | Companion/future broker stream | Specified |
| Truncate | Engine-backed, nontransactional danger | Authorized data-plane modes | Specified |
| Remote client dump | Unsafe/incomplete engine endpoint | Disabled in ordinary hosted product | Specified |
| Local server dump | Companion-required offline operation | Companion | Specified |
| Purge | Developer-only, endpoint-unsafe danger | Companion only in product | Specified |
| Deep health/metrics/events | Engine gap | Future server contract | Specified |

## 9. Connections and capability handshake

### User outcomes

- create local, remote, embedded or brokered profiles;
- test endpoint, TLS, origin, authentication and audience;
- inspect node identity, version and sanitized options;
- see supported, unsupported, unknown, unauthorized-to-inspect and failed
  capabilities;
- compare two contexts read-only;
- reconnect safe reads without replaying writes.

### Profile versus live session

A profile is saved intent. A session is a live observation. The UI keeps them
separate and shows requested versus observed endpoint, node, actor, build,
schema and capability state.

### Capability discovery

Until DefraDB exposes a dedicated capabilities API, DefraStudio can combine
version, introspection, sanitized node options, known endpoint contracts and
bounded safe probes. Every inferred availability retains its evidence and
freshness. Unknown is never converted to false.

### Common diagnostics

- invalid endpoint or scheme;
- TLS certificate failure;
- CORS/origin rejection;
- unreachable node;
- token missing/expired/invalid audience;
- authenticated but unauthorized;
- introspection unavailable;
- node build/contract mismatch;
- stale cached schema;
- broker/companion pairing failure.

Each error gives a deterministic check list and safe next action. It does not
silently switch endpoint, actor, authority backend or transport.

## 10. Node Lab

### Setup

The graphical setup flow covers all current start options through typed
sections:

- datastore and root/value-log paths;
- API endpoint, origins and TLS;
- identity and native keyring;
- datastore encryption, signing and searchable encryption;
- DAC local/SourceHub and NAC;
- P2P address, peers, pubsub, relay and replication retry;
- transaction retries;
- telemetry;
- logging;
- development behavior.

Each field has validation, an adjacent focusable `?` explanation when needed,
safe default, generated configuration preview and consequence text. Disabling
encryption, signing, searchable encryption, P2P, keyring or telemetry are
separate decisions.

### Lifecycle

Start shows requested configuration, accepted/effective evidence, binary
version/hash, process ID, addresses, boot stages, readiness and logs. Stop
requests graceful shutdown and shows timeout/escalation separately. Restart is
verified stop followed by verified start.

### Local tools

- identity generation;
- native keyring create/add/list and protected reveal;
- SDL generation;
- version/build inspection;
- selected-path Data Import/Export;
- offline server dump;
- guarded development purge.

Node Lab never exposes a browser terminal, arbitrary command execution or
renderer-supplied host paths.

## 11. Collections, schema and relations

### Collection catalogue

Users can add, describe, patch, activate, truncate and delete collections.
The collection inspector can expose Overview, Schema, Fields, Relations,
Documents, Versions, Indexes, Encrypted indexes, Lenses, Views, Access,
Replication, History and Activity when applicable.

### SDL and generated schema

SDL remains authoritative source. A visual editor shares a lossless AST and
cannot discard directives or constructs it does not represent. The generated
schema can be inspected separately because it defines actual query/filter/
mutation behavior for the selected node.

Supported modeling includes scalars, nullability, lists, defaults,
constraints, CRDT kind, one-to-one/one-to-many/many-to-many relations,
explicit relation names, primary side, branchability, materialization,
policies, indexes, encrypted indexes and embeddings.

### Global schema versus node-local overlay

DefraStudio separates:

1. content-addressed global schema identity and version fields;
2. per-node overlays such as active/materialized/branchable state, indexes,
   policies, embeddings, relation-local metadata and migration/runtime state.

Two nodes can therefore share a version ID while differing in operational
configuration. Cross-node comparison shows both layers and never calls equal
version IDs complete configuration equality.

### Schema graph

The primary exact view is type/field/relation tables. A synchronized graph is
available for structural relations, with overlays for versions, Lenses, views,
indexes, policies and replication. Each overlay has a separate legend and can
be removed.

### Destructive collection work

Truncate is permanent, nontransactional and can partially complete. Delete is
dependency-constrained. Both show exact targets, related versions/collections,
open actions/transactions, recovery limits, Data Export suggestion and typed
confirmation.

## 12. Documents and data exploration

### Browse

Users can select collection fields, filter, order, page, include deleted
documents and inspect nested relations. Results support table, document detail,
JSON tree and raw response. Local table sorting/filtering is labeled local and
never changes the server operation.

### Edit

Forms distinguish absent, null, clear, default, unchanged, zero, false and
empty. Table edits create a staged mutation rather than direct cell commits.
The review contains original value, intended value, exact target, actor, node,
schema version, transaction and generated request.

### Add, update, upsert and delete

- add supports one/many inputs and result projection;
- update targets DocIDs or a filter, with broad-scope protection;
- upsert requires a filter matching zero or one document;
- delete is a soft CRDT deletion with history retained;
- permanent removal belongs only to truncate/purge workflows.

### Encryption and signing

Whole-document and selected-field encryption on add are separate from
datastore encryption, searchable encryption and commit signing. Readability,
queryability, local key readiness, authorization, signature state and local
presence are displayed independently.

### Export

Result export reviews loaded versus full scope, selected fields, deleted/
historical inclusion, redaction, format, context and hash. It never mistakes a
visible page for the complete collection.

## 13. DQL workbench

The workbench supports source-first experts and typed construction for newer
users without creating two drifting query models.

### Language surface

- queries, mutations and subscriptions;
- operation names and variables;
- aliases, fragments, inline fragments and `__typename`;
- field, list, relation and compound filters;
- ordering, limit, offset and deleted visibility;
- grouping, nested groups and aggregates;
- current or historical selection by CID;
- relations and nested traversal;
- vector similarity;
- `_docID`, `_deleted`, `_version` and `_commits`;
- `@exhaustive` and `@explain` where applicable.

Current aggregate families are AVG, COUNT, MAX, MIN and SUM. Current common
comparison spellings include `_geq` and `_leq`; the editor always derives
operators from the selected node rather than relying on a hard-coded list.

### Editor

- persistent tabs;
- schema-aware completion and hover documentation;
- formatting and diagnostics;
- variables and operation selection;
- lossless visual composer;
- exact request/source preview;
- saved query assets with no credentials;
- opt-in redacted history;
- command palette and keyboard Run convention.

### Run context

Node, actor, transaction, schema fingerprint, current/historical state and
read/write classification stay beside Run. A mutation is never visually
equivalent to a read.

### Results

Compatible views include table, document, JSON tree, raw JSON, grouped table,
relation graph, commit handoff and subscription timeline. Partial GraphQL data
and errors remain together. Client-observed time/bytes/count, server-returned
facts and Explain counters use separate labels.

Full language behavior is specified in
[DQL_LANGUAGE_WORKBENCH.md](docs/planning/DQL_LANGUAGE_WORKBENCH.md).

## 14. Subscriptions

Subscriptions are labeled **Listen for matching changes**. In the audited
contract they are update-event driven and do not provide an initial snapshot.
DefraStudio can run a separate `Load current snapshot` query and makes the two
sources visually distinct.

The stream UI shows connecting, open, retrying, paused, closed and failed;
event versus observation time; bounded buffer/drop behavior; filters and
context; and partial errors. The specified application contract uses one
controller per logical stream ID across owners and one ingress reader per
stream epoch. Context change blocks publication synchronously and initiates
contract-specific close/drain work; owner and logical-stream reuse stay
quarantined until cleanup is proved. Exact cleanup evidence is consumed even
when retry is no longer permitted, without closing the same upstream twice.
Pause is local unless a future adapter proves source pause, so continued
incoming drops remain visible. Buffer and retained-epoch ceilings are hard,
visible limits rather than best-effort hints.

Current limitations remain visible:

- only the first top-level selection is consumed;
- top-level aggregate/non-document shapes are unsupported by the current
  result path;
- encrypted query roots are not available as subscriptions;
- Explain on a subscription is rejected;
- no replay cursor, exactly-once guarantee or cross-peer total order is
  exposed;
- Browser-WASM subscriptions are unavailable because the audited async iterator
  has no proved close/return bridge; and
- explicit-transaction subscriptions are unsupported because each update is
  evaluated in a fresh transaction rather than the long-lived transaction.

## 15. Explain and query analysis

### Modes

- **Explain** - current Simple plan;
- **Debug plan** - verbose structural plan;
- **Run and Explain** - current Execute mode, which executes the plan.

The selected node's exact names remain visible in technical detail. Product
labels emphasize consequences.

### Mutation safety

Run and Explain on a mutation can change data. It passes through the mutation
gateway and is disabled for normal production use until a dedicated writable
transaction path proves that execution and every relevant side effect are
always discarded and the discard is verified.

### Evidence

The plan can expose server plan structure, execution success/errors, plan
executions, result-size fields and node-specific work counters. DefraStudio
can separately observe wall time, time to first response/event, response bytes
and result shape.

The current contract does not expose true server wall time, CPU, allocation,
cache-hit, network-latency, cost-estimate or cardinality-estimate metrics.
Missing values are omitted. No invented performance gauges or plan heat maps
are allowed.

The visual plan and exact tree/table/raw plan remain synchronized. Details
live in
[QUERY_ANALYSIS_WORKBENCH.md](docs/planning/QUERY_ANALYSIS_WORKBENCH.md).

## 16. Transactions and actions

### Transactions

Users can create read-only or writable transactions, bind them to work, commit
and discard. The tray shows ID, node, actor, requested mode, local age, request
count and dirty/unknown state. The actor is captured client context, not server-
proven ownership: at the audited revision, HTTP transaction IDs are not actor-
or token-bound. Shared or untrusted-node transaction workflows are unavailable
until an upstream binding contract is proved.

DefraStudio does not invent isolation levels, savepoints, write sets, a server
transaction list or an authoritative remaining TTL. Cross-origin direct
browser transactions currently need a same-origin broker because the required
transaction header is not accepted by current CORS configuration.

The R03.2 coordination contract serializes requests sharing a trusted observed
node identity and explicit transaction fingerprint, including requests reached
through endpoint aliases or different context instances. A bound
transaction-control request declares `close-bound`: proved completion marks the
scope closed, normalized failure/cancellation leaves it available, and partial,
lost, or timed-out closure remains uncertain. Only the original opaque owner
lease plus an exact digest-referenced resolution receipt can clear uncertainty.
This source-level rule does not itself create, commit, discard, verify, or
recover a DefraDB transaction.

### Actions

Node actions such as index backfill/drop, truncate and view refresh appear in
Activity with target, observed lifecycle, error and last verification. The
current API exposes active/errored work but not rich progress, cancellation or
completed history, so those remain explicit engine gaps.

## 17. Causal history and time travel

History is a core data workspace, not a developer-only debug view.

### Commit model

Every document mutation can create field-level commits plus a composite
commit. A branchable collection can also create collection-level commits.
Commit evidence can include:

- CID;
- DocID;
- field name or composite/collection shape;
- collection version ID;
- causal height;
- causal parents (`heads` in the API) and composition links;
- CBOR-encoded delta;
- signature identity/type/value.

### History browser

Users can query commits by CID, DocID, depth, supported field filter, grouping,
ordering and paging. The exact table is primary. A bounded Merkle DAG provides
structural understanding with typed nodes/edges and a synchronized table.

The graph shows its depth/node/time budget and distinguishes omitted,
unavailable, unauthorized, absent and failed frontiers. Layout direction does
not redefine link semantics. Inferred edges, if ever shown, have a separate
pattern and label.

API `heads` are causal parents, not evidence that a block is a current tip.
Current tips are discovered separately. API `links` are composition edges from
document composites to changed fields or from branchable collection commits to
document composites. Solid causal and dashed composition edges are never
merged.

### Time travel

A collection query can select state at one or more CIDs. Historical results
carry a persistent banner containing CID, node, schema version and observation
context. They can be compared with current state or another CID, opened in the
document viewer, used as read-only query context, or exported as bounded
evidence. They cannot be edited as current state.

Target kind matters: a document composite CID reconstructs its document graph;
a field CID reconstructs that field graph; a shared field CID can resolve to
several visible document owners; and a branchable collection CID reconstructs
its collection frontier. DefraStudio inspects kind and owner before calling a
result a document state.

Current time travel has four major warnings:

- multi-parent targets can be incompletely replayed by the audited fetcher;
- CID reads bypass Lens migration and return raw DAG-era state;
- related documents under a historical root are fetched at current state;
- replay copies the store into memory and walks ancestry without historical
  checkpoints.

The UI warns on multi-parent targets, labels raw historical versus Lens-
projected current state, badges every relation `current related state`, and
strictly caps simultaneous targets. Broad `_version` is not used because it
currently returns unbounded composite ancestry rather than one head.

### CRDT analysis

The field timeline explains LWW, positive-counter and positive-negative-
counter commits. Counter inputs are changes, not absolute replacement values.
The UI can show exact deltas and locally derived values while keeping merge
outcome, missing dependencies and concurrent remote changes explicit.

Several causal tips can coexist while the materialized CRDT value is already
deterministically converged. `Divergent frontier` and `materialized value
converged` are separate evidence. LWW uses causal priority and an encoded-CBOR
tie-break, not real-time last writer. Tombstone state wins over concurrent
updates at this revision and no undelete primitive is exposed.

### Signature verification

Verification states are valid, invalid, unsigned, unsupported, missing key,
unauthorized, malformed and failed. A green badge never substitutes for the
public key/type/CID inputs and verification receipt.

Only genesis field blocks are directly signed; later field blocks are
intentionally unsigned, while composites/branchable collection blocks can be
signed per mutation. Verification proves integrity for one CID, key and
algorithm. It does not prove author trust, authorization, time, semantic truth
or plaintext meaning for an encrypted block. GraphQL commit data is labeled
node-reported CID because it cannot independently reconstruct the raw block.

### Core caveats

- causal height is not wall-clock time;
- the public commit shape does not provide commit timestamps;
- a CID miss on one node is not proof of global absence;
- graph completeness depends on local blocks, depth, authorization and
  transport;
- height is per-CRDT causal priority and cannot order unlike lanes;
- global `_commits` does not expose internal schema-definition DAGs;
- encrypted deltas and unavailable keys remain protected/unknown;
- a proof package is bounded evidence, not a universal completeness claim.

Full semantics and scaling rules live in
[HISTORY_AND_TIME_TRAVEL.md](docs/planning/HISTORY_AND_TIME_TRAVEL.md).

## 18. Schema versions and Lens migrations

### Version lineage

Schema Studio displays content-addressed versions, active/inactive state,
exact schema diff and dependencies. A version graph shows immutable version
identity; node-local overlays are shown separately.

Each destination has at most one previous version while a source can fork to
several children. Version history is a rooted tree/forest, not a merge DAG.
Sibling traversal reverses toward the lowest common ancestor and then proceeds
forward on the target branch. Activation is local to one node.

### Patch workflow

Collection patching uses an exact JSON Patch plus migration configuration. The
structured change editor generates source and never mutates directly. Review
shows additions, removals, type/nullability/relation/directive changes,
compatibility evidence, affected views/indexes/policies/replication and
unknown impact.

The engine supports all RFC 6902 operation kinds, resolves convenience names
to VersionIDs/field indices, and validates the complete resulting model.
DefraStudio shows both authored and resolved patches and revalidates the name
mapping before apply. Existing fields, IDs, policy, branchable state and source
lineage have important immutability rules; dedicated index APIs remain
separate.

### Lens registry and paths

Lenses are content-addressed transform configurations. DefraStudio provides:

- registry and exact configuration;
- source/destination version edge;
- version-path graph and missing-path warnings;
- transform steps and typed parameters;
- before/after fixtures;
- validation and stage-localized errors;
- generated request;
- runtime/trust/capability status.

A migration may be registered before every version exists and runs only when a
complete path is available. Browser and native runtime capabilities can
differ; current JS runtime cannot share Lens transforms over P2P.

Reverse traversal reverses module order and toggles each inverse flag. Current
runtime behavior can degrade a missing inverse export to identity/pass-through
instead of a hard error. DefraStudio does not call a migration reversible until
every required inverse module/runtime/hash passes explicit fixtures, and it
blocks ordinary older/sibling activation when that proof is missing.

Migration executes lazily during reads and can write transformed cache values
back to the datastore. A read can therefore populate migration cache even
though the raw causal DAG remains unchanged. Query evidence distinguishes raw
history, transformed current representation and any observable cache effect.

### Untrusted transform boundary

Lens modules/configuration and remote/path sources are treated as untrusted
execution inputs. DefraStudio does not pass arbitrary renderer paths or URLs,
does not claim runtime fuel/memory/deadline isolation that has not been proven,
and uses bounded upload/data paths where possible. Isolation claims require
adversarial tests.

Detailed identity, patch, relation, runtime, Lens, view and index behavior is
specified in
[SCHEMA_AND_MIGRATIONS.md](docs/planning/SCHEMA_AND_MIGRATIONS.md).

## 19. Indexes, encrypted indexes, embeddings and similarity

### Standard indexes

Users can create, list and delete named, unique, ordered multi-field indexes.
Lifecycle states include building, ready and failed; build/drop are background
actions. Accumulated counter fields cannot currently use standard indexes.
Permissioned collections are supported at the audited revision despite stale
client comments to the contrary. Delete stops query use before asynchronous
cleanup completes.

### Encrypted indexes

Encrypted indexes are a separate security workflow. Current type is equality
only. Queries depend on searchable-encryption keys, P2P lookup and remote
artifact availability; they are not ordinary local index scans. The readiness
view keeps key, peer, replicator, authorization, decryption and local presence
separate.

Deleting an encrypted index can make remote artifacts inaccessible and needs
strong review. Encrypted query roots do not currently support subscriptions.

### Embeddings

Schema fields can configure source fields, template, provider, model and URL.
Current source includes Ollama and OpenAI provider paths. Inline generation can
send selected document fields externally during mutation, changing privacy,
latency and failure behavior. The mutation review shows exact egress fields,
provider/endpoint and readiness. No live data is sent for a UI preview.

The current runtime joins selected sources with newlines and stores but does
not apply the exposed `template` configuration. The UI marks template as
`stored, not executed by this DefraDB build` and never previews promised
templating behavior.

### Similarity

Compatible vector fields can expose cosine `SIMILARITY`. The composer validates
known vector type/dimension, supports aliases for multiple comparisons and
explains that the score is a query result, not a generic relevance guarantee.

## 20. Views

Users can add a view from query and SDL, optionally bind a Lens, inspect its
source/output definition and refresh it. The dependency view shows source
collections, query, output schema, Lens and observed cache/materialization
state.

Current refresh behavior has a severe caveat: the refreshing actor's DAC-
filtered result can become the shared cache for later readers, and refresh can
clear then rebuild non-atomically. The refresh workflow therefore shows actor,
authority backend and shared-cache consequence, warns about a temporarily
empty/partial cache, and does not claim identity-neutral or atomic refresh.

## 21. Access Studio

Access Studio keeps four layers distinct:

1. transport authentication and token audience;
2. **DAC**, document access control;
3. **NAC**, node access control;
4. DefraStudio's local read-only/safety policy.

### 21.1 DAC backends

DAC can be:

- **Local DAC** - document policy/relationship authority maintained locally by
  the node;
- **SourceHub DAC** - non-local document authority backed by SourceHub and its
  signer/network configuration.

The active backend is always named and verified. Unavailable detection or
configuration never silently falls back to the other backend.

### 21.2 DAC concepts

Access Studio teaches and types:

- actor identity;
- policy ID and policy source;
- collection policy binding;
- resource and document ID;
- relation;
- owner;
- read, update and delete permission;
- local or SourceHub authority evidence.

Current permission types make update/delete imply read. The product reports
that rule as engine behavior without inventing additional roles.

A critical creation rule is always visible: policy binding alone does not make
an anonymous new document private. Without an active actor, current DefraDB
skips DAC registration and leaves the document public. DefraStudio blocks the
normal create flow and requires a high-friction explicit acknowledgement if an
intentional-public expert path is retained.

Document visibility and branchable collection-history visibility can differ,
so Access Studio reports them separately.

DAC is not one global enabled switch. Every access context separately reports
backend, collection policy binding, observable object registration, actor or
anonymous state, path-specific bypass basis, and the DefraDB verdict. The
visible applicability vocabulary is `not applicable`, `public - no policy`,
`public - unregistered`, `enforced`, `bypassed - <basis>`, `unknown`,
`upstream ungated`, and `blocked by Studio safety policy`. Query results and
counts are actor-visible, not global, unless the server proves otherwise.

### 21.3 Policies

Policies can be authored in YAML/JSON source and a strongly typed structural
editor backed by one lossless model. The editor validates schema, identifiers,
resources, permissions, relations and references that can be proven locally.
It preserves comments/source where possible and never silently drops an
unrepresented policy construct.

The guided form and source editor are synchronized. Resource, relation,
permission, expression, `manages`, actor type, backend, and optional descriptive
choices update the source live. Each option exposes contextual `?` help and the
effective-policy view shows automatic owner behavior without inserting
reserved owner source into the authored draft.

Adding a policy and binding it to a collection are separate operations. The
review shows exact source, ID, resource, actor context, backend, generated
request, expected scope and rollback/immutability limits.

Current policy source is strict array-based YAML/JSON. `actor` and `owner` are
reserved/automatic, blank permission expressions are owner-only, and a bound
resource must provide exactly named read/update/delete permissions. Older
map-shaped examples are rejected. Permission expressions use a typed AST for
relations, tuple-to-userset, union, difference, intersection and parentheses.

Current DefraDB can add a policy but cannot publicly list/get/edit/delete the
policy catalogue. A collection policy binding is immutable by ordinary patch.
DefraStudio shows revise/unbind/remove as explicit engine gaps rather than fake
controls.

### 21.4 Document relationships

Users can add/remove a relation between an actor and an exact document
resource. The form provides typed actor, relation, collection/resource and
DocID fields, including wildcard actor behavior only when the contract
supports it.

Relationship inspection is capability-gated. The current public remote API
does not list document relationships, so that adapter reports `unsupported`
instead of fabricating an inventory. An ACP-aware local or future server
adapter may expose readable relationship inspection under its own capability
and authorization contract.

Removing a relation shows affected actor/resource/relation, current actor,
backend and potential lockout. A denial cannot be converted into a guessed
relation grant; the UI can navigate to inspect policy/relationships but does
not invent the needed authority change.

Current relationship mutation supports direct actor DIDs and explicit `*`
wildcard. Object/userset targets can appear in policy meaning but cannot be
fully administered through DefraDB. Wildcard can grant anonymous access and
gets a high-risk review. Owner tuples are not ordinary add/remove relations.

### 21.5 DAC visualization

The exact relationship/policy tables are primary. A secondary graph can show
policy, resource, relation, permission, owner and actor nodes using distinct
shapes and labeled edges. Protected or unreadable relationships remain
unknown; the graph never fills them in.

### 21.6 NAC

NAC protects node operations. Users can inspect status, add/remove the current
built-in administrator relation, and disable/re-enable NAC through a dedicated
safety workflow. NAC is not a document policy and its administrator relation
must not be presented as a fine-grained role system.

NAC changes show current actor, node, admin inventory when readable, lockout
risk, generated request and post-change verification. Disable/re-enable is not
a small settings toggle.

Node cryptographic identity, the original configured NAC bootstrap owner, and
mutable administrator grantees remain separate. The configured owner is not
replaceable through ordinary relationship/startup APIs; a destructive store
purge/reset can return NAC to an unconfigured state, after which a later
bootstrap can select a new owner. The node identity is never an ordinary actor-
picker entry. The current public API cannot authoritatively enumerate the
bootstrap owner or all administrators, so unavailable evidence remains
`unknown/not enumerable` rather than an inferred inventory.

The selected Studio recovery posture configures no additional recovery
administrator and relies on a recoverable bootstrap owner for its own guided
ceremony. This does not change DefraDB's engine behavior: the current node
identity remains inherently authorized for NAC at the audited revision, and
ordinary authorized exact-admin add/remove workflows still exist. Studio never
offers node identity in the ordinary actor picker or implies that an unreadable
owner/admin roster contains only the bootstrap owner.

DefraStudio categorically rejects a wildcard `admin -> *` relationship at
validation and command-gateway boundaries. At the audited revision, wildcard
matching can include an empty/anonymous actor while the built-in administrator
role grants every permission declared by the built-in NAC policy, including DAC
bypass. This is not offered as an ordinary expert shortcut.

Exact statuses are `not configured`, `enabled`, and `disabled temporarily`.
Disabled temporarily is fail-open for ordinary node operations while the saved
policy still controls re-enable. The built-in explicit relation is `admin`;
DefraStudio does not invent finer roles. Known ungated node routes remain
listed as security gaps.

### 21.7 Identity and key context

Node identity, actor DID/public key, token, token audience, native keyring
entry and private key are separate types and labels. Raw private material is
never shown by default. Reveal/copy/export is time-bounded, locally audited,
excluded from logs and owned by a trusted vault/companion where possible. After
an explicit vault ceremony, approved identity profiles persist as encrypted-
at-rest envelopes by default; decrypted material stays memory-only outside the
vault boundary, and session-only mode remains available.

SourceHub supports both a versioned browser signer bridge and a companion
keyring bridge behind one normalized receipt contract. Actor DID, authorized
account, signer handle, bridge/session revision, backend/network, dispatch, and
finality remain separate evidence in both paths.

### 21.8 Strong typing and error help

The client validates everything it can prove before sending:

- actor/DID/key syntax;
- supported relation and permission enum;
- policy structure and referenced symbols;
- required policy ID/resource;
- collection and DocID shape;
- DAC backend configuration fields;
- SourceHub chain/endpoints/signer handle presence;
- NAC operation and administrator relation shape;
- token audience and expiry observation;
- current context revision.

Server authorization remains authoritative. Errors are classified as invalid,
unauthenticated, expired, wrong audience, denied, protected/unknown,
backend-unavailable, transaction-failed, transport-failed or outcome-unknown.

Focusable and hoverable `?` controls explain DAC, NAC, Local DAC, SourceHub
DAC, actor, owner, resource, policy, permission, relation, wildcard, audience,
signer and lockout. Essential errors and consequences never exist only on
hover. Fix cards offer deterministic checks and safe navigation; they never
silently add/remove relations, change actor/backend, or disable NAC.

ACP writes are immediate side effects in the Local store or SourceHub chain;
DefraDB transaction discard does not roll them back. Policy and relationship
commands cannot appear inside a transaction group that implies atomic data/
schema rollback. Combined workflows use separate commands, partial-success
recovery and receipts.

Full policy grammar, backend identities, verdict/error states and missing APIs
are specified in
[ACCESS_CONTROL_STUDIO.md](docs/planning/ACCESS_CONTROL_STUDIO.md).

## 22. Network and replication

### Exact inventories

- node P2P identity and addresses;
- active peer connections;
- persistent collection interests;
- persistent document interests;
- configured replicators and collection scope;
- one-shot version sync;
- one-shot branchable-history sync;
- one-shot document sync;
- GraphQL subscriptions as a separate stream concept.

The tables are authoritative. A topology view overlays typed edge kinds with
separate styles and an exact synchronized selection.

### Configure movement

Connect/disconnect, interest add/remove, replicator add/remove and one-shot
sync each have dedicated forms showing direction, peer/multiaddress,
collection/version/document scope, persistent versus one-shot behavior,
timeout and generated request.

### Missing-data diagnosis

The guided diagnostic checks, in order:

1. observation node and freshness;
2. authorization/visibility;
3. local document/schema/block presence;
4. configured interest or replicator scope;
5. active connection;
6. schema/version compatibility;
7. key/decryption readiness;
8. current action/sync state;
9. unavailable engine evidence.

It never returns a single unsupported `synced` score.

### Current gaps

The engine does not expose reliable transfer progress/bytes, latency, peer
compatibility, last-successful sync, replication lag, merge count or
convergence proof. Version sync can wait indefinitely without a timeout, and
current branchable-sync help disagrees with runtime default behavior.

Browser-WASM is WebTransport dial-only at the audited revision and has no
reachable listener; an established session is nevertheless full-duplex. Its
exposed collection-version sync call is a success-
returning no-op and remains unavailable. A replicator with no explicit
collection list snapshots the collections visible to the current actor at
dispatch; it does not include future collections automatically. Adding a
replicator commits configuration before asynchronous connection/head push, so
the receipt says `configuration committed` while initial delivery remains
unknown. Any deletion that leaves zero configured collection scope can
disconnect the peer; a deletion that leaves scope does not. `active/inactive`
and `LastStatusChange` describe retry bookkeeping, not peer health,
convergence, or last successful replication. For an active replicator that has
never failed, the timestamp is its creation time; while inactive it records the
failure/inactive-since transition; after recovery it can reset to the zero
value. The UI labels the observed case instead of assigning one generic meaning.

Configured replicator peers currently bypass ordinary document-read checks.
Positive P2P access decisions can remain cached for roughly three seconds after
relationship revocation. Adding a DAC relation emits a generic replay event;
deleting one does not. Network and Access views surface this trust/cache
boundary.

## 23. Operations and Activity

### Command gateway

Every mutation, authority change, secret action, filesystem/process operation,
import/export and destructive command passes through one gateway. Each command
declares:

- capability and runtime;
- read/write and safety class;
- exact context revision;
- reversibility and idempotency;
- retry and concurrency policy;
- sensitive fields/redaction;
- confirmation class;
- receipt schema.

The current **Implemented, source-only** R03.5 boundary proves
only local application-intent preparation. It provides a fixed seven-row proof
catalog, current-context/deployment/capability authorities, one shared command-
resource owner, current-publication parameter binding, protected review,
acknowledgement/cancellation, one-shot sealing into an opaque adapter-
preparation lease, and bounded safe preparation receipts. It cannot materialize
a wire request, admit or dispatch an R03.2 request, expose executable parameters,
accept an external observation, or produce a final command result. Final exact-
tree checks and fresh independent audits pass under A-011, but no CLI-parity row
is shipped by this slice.

### Activity

Activity unifies client requests, subscriptions, transactions, node actions,
imports/exports, companion processes and replication jobs while preserving
their different source lifecycles. It shows queued/running/succeeded/failed/
cancelled/unknown only when each status can be mapped truthfully.

### Stop and cancellation language

Ordinary query abort is `Stop waiting` unless server cancellation is proven.
Subscription/P2P job cancellation is named according to the real contract.
Detaching a view does not claim remote work stopped.

### Receipts

Receipts record target, actor, node, context revision, normalized request,
result, errors, observation, known recovery limits and redactions. They never
contain credentials or protected material by default.

## 24. Data Import, Data Export and danger operations

### Data Import/Export

The current engine feature is a document snapshot, not a complete backup. It
does not preserve commit history or ACP/ownership; DocIDs may change; relations
can be remapped; and target collections must exist. The UI therefore calls it
Data Import and Data Export and presents those limitations before execution.

Both current HTTP operations require developer mode. DefraStudio validates
that condition for Import and Export and does not expose their raw node-side
path contract as an ordinary hosted form.

Current remote endpoints use node-side filesystem paths and are not suitable
for hosted exposure. The companion uses a scoped system picker; a future broker
needs a bounded streaming/object contract.

### Product-level transfer

JSON is first. CSV/NDJSON, if added, require separate schema-aware mapping,
sample validation, rejected records, redaction, progress source and manifests.
They are not aliases for the engine snapshot format.

### Dump

Remote debug dump and offline local server dump are separate trust boundaries.
Unsafe remote dump is disabled in hosted mode. Offline inspection requires a
root-directory lease and proof that an active process is not using the store.

### Truncate

Truncate permanently removes collection state, is nontransactional and can
partially complete. It is a danger-zone job, not `delete all`.

### Purge

Purge is a development-only irreversible node operation that erases persistent
state and restarts. Direct HTTP currently bypasses the CLI confirmation and
lacks sufficient endpoint protection, so DefraStudio exposes it only through a
guarded trusted-local workflow after capability/environment verification.

## 25. Observability and diagnostics

DefraStudio organizes evidence around questions rather than decorative metric
cards:

- Why is this request slow?
- Is this node ready for this operation?
- Why is this document missing here?
- What movement is configured and what was observed?
- Which operation failed or has unknown outcome?
- What changed in schema, data, access or local configuration?

Sources are labeled as server response, server Explain, client observation,
companion process, log-derived fact, local derivation or inference.

The current DefraDB health endpoint is shallow, telemetry may be compiled as a
no-op, internal events are not a generic authenticated remote stream, and
action/P2P metrics are incomplete. DefraStudio therefore does not invent deep
health or monitoring data. The roadmap requests authenticated capability,
deep-health, metrics, events, action-progress/cancel and streaming transfer
contracts.

Copying or exporting diagnostics begins with review of the exact final manifest
tree. Tokens, authorization headers, cookies/session secrets, passwords,
private keys, seeds/mnemonics, signer/vault secrets, and decrypted key material
are always forbidden. Raw endpoints, protected values, policies, queries,
variables, identities, identifiers, timestamps, errors, stacks, paths, logs,
and stable fingerprints/digests are excluded by default. A future protected-
detail attachment requires individual selection and a second review through a
separate contract; R03.4 provides no raw inclusion path.

### API and SDK reference

The selected-runtime reference includes generated GraphQL, HTTP, JS/WASM and
native-library capability differences without offering unsafe raw internals as
GUI commands. Programmatic conveniences receive explicit semantics:

- without an explicit transaction, HTTP `SaveDocument` is a GET-then-update/
  add convenience rather than an atomic upsert, and its combined `not found or
  not authorized` result can select the add branch. The embedded Go method
  performs its decision inside one DefraDB transaction and does not use that
  authorization-error branch. The graphical product uses generated upsert or
  explicitly reviewed add/update instead of flattening these contracts;
- HTTP `ExistsDocument` preserves protected-not-found ambiguity. Embedded
  `ExistsDocument` checks local datastore presence after NAC without a DAC
  decision, so neither variant is an authorization-aware or network-global
  existence proof;
- embedded transaction StartTS is local evidence, not authoritative remote
  TTL;
- WASM can expose a local DAC access check that has no equivalent complete
  remote decision-explanation API;
- low-level raw P2P send/sign/topic hooks remain SDK integration surface, not a
  packet console or general command gateway.

## 26. Strong typing, diagnostics and contextual help

### Validation layers

1. syntax and local type checks;
2. schema/capability checks bound to the selected node;
3. deterministic safety policy;
4. transport/authentication;
5. server validation and authorization;
6. planner/execution/action errors;
7. partial/unknown outcome;
8. result decoding/presentation.

The original node error, paths and technical detail remain available.

### Common preflight checks

- DQL/SDL/policy/Lens/JSON Patch syntax and types;
- exact operator and directive support;
- required fields and broad mutation scope;
- relation and version references;
- index restrictions;
- embedding/vector/provider configuration;
- DAC/NAC actor/resource/relation/policy fields;
- TLS pair, endpoint, path, port and multiaddress shape;
- transaction/node/actor binding;
- destructive target/environment;
- file type/size/selected-root/overwrite;
- runtime/capability availability.

### Fix guidance

A fix card states why, what to check, a source-linked safe action, evidence
revision and advice limits. It may preview an edit, open the relevant object,
or rerun a safe validation. It may not broaden a filter, change node/actor,
grant/revoke access, add/delete an index, commit/discard, send data externally,
or retry a mutation without explicit review.

### `?` help behavior

Question-mark help is used for compact contextual explanations. It is
focusable and clickable as well as hoverable, works on touch, avoids hiding the
control, and provides definition, consequence and local `Learn more`. An
essential warning or error is never hover-only.

## 27. Visual language and UI library

### Desired character

DefraStudio should feel precise, sovereign and lucid: a systems atlas and
engineering instrument with a controlled futuristic spectral layer. It should
not look like a generic admin dashboard, indiscriminate neon network product,
or imitation terminal.

### Color

- R01 explores deep indigo/navy substrates and cool luminous light surfaces;
  the prior warm-paper palette is not current direction.
- Brand/action, ambient atmosphere, chart series, semantic status, and
  integration identity are separate token namespaces.
- Controlled violet, cyan, magenta, coral, and amber fields can appear behind
  opaque work panes or encode directly labeled data series.
- Raw DefraDB cyan remains an integration/lineage signal unless the selected
  DefraStudio mark and palette explicitly assign it a distinct approved role.
- Semantic success/warning/danger/unknown always includes text and shape; chart
  or integration color never substitutes for status.

### Density and composition

Inventory is list/table first. Editors and results receive most space. Graphs
are reserved for actual structure. Panels avoid card-inside-card nesting,
excess rounding, low-contrast glass, gradient-filled controls, and ambient
animation. Selected framing overlays may use restrained translucency while
tables, editors, evidence, confirmations, and safety reviews remain opaque.

### Themes

Light, dark and system are semantic peers. High contrast and forced colors are
release requirements. Theme changes never alter evidence meaning.

The historical R00 composition signal is summarized in
[DIRECTION_CANDIDATES.md](docs/design/DIRECTION_CANDIDATES.md); its superseded
interactive prototypes remain recoverable from the commits named there. The
current non-final contract is
[R01_SPECTRAL_REFINEMENT.md](docs/design/R01_SPECTRAL_REFINEMENT.md), with
eleven archived theme-pair auditions, the selected P11 Polar Aurora application
system, the selected Spectral Aperture brand bridge, real local type
specimens, guided builder fixtures, and runtime decisions in the
[spectral refinement workshop](design-lab/refinement.html). Its primary guided
Decision Theater presents one question at a time with every alternative in the
same view. The accepted eighteen-choice maintainer baseline loads by default;
local auditions remain reversible and export as proposed revisions. Seven
visual/brand decisions use synchronized dark/light specimens;
eight runtime/authority and three privacy/delivery decisions use truthful
capability, storage, platform, transport, authority, identity, signer, and
companion-boundary diagrams. Choosing an option stages it; only an explicit
per-field Lock changes the local Markdown/JSON revision.

The advanced A/B workbench remains available for isolated depth, typography,
and signature-motion inspection. A theater handoff changes one axis against the
current locked or recommended baseline; it cannot silently commit unrelated
fields. Narrow screens keep all active alternatives visible in a compact grid
or synchronized specimen strip and expose the complete decision queue through
a keyboard/touch-operable sheet. The secondary mixer retains its readable 360
fixture lens and focus-safe toggleable control tray.

The workshop interaction/state contract is `R01-SPECTRAL-06`. The unchanged
brand payload and checksum manifest remain `R01-SPECTRAL-03`; no R06 review
behavior implies an asset recolor or rendered-browser approval.

Selected behavior uses ambient translucency only at framing/launcher/overlay
surfaces; Funnel Display for branding and 32px+ display with Inter for
operations; global density 7 with workspace and pane overrides; causal-trace
motion; a simplified/monochrome 16px mark and two-tone mark from 20px;
`FOR DEFRADB` only on About/brand-detail surfaces; and a static-by-default,
user-triggered 1.34 second brand reveal. Current R01 assets still need the
qualifier-free, compact, and single-cycle deliverables that implement those
policies.

Causal Aperture and its exact pictured two-tone colorway are locked. The working
[design system](DESIGN.md) and asset matrix record its current geometry,
light/dark use, favicon/app exports, motion, and clear space. Production color
direction is selected, but optical corrections, outlined wordmarks, application
styling, and release approval still require rendered accessibility, responsive,
provenance, and product-truth review.

## 28. Accessibility, responsive behavior and motion

- WCAG 2.2 AA is the baseline.
- Every function works by keyboard with visible focus and restoration.
- Drag, resize, graph pan and graph selection have keyboard alternatives.
- Graphs provide summary, counts, legend, boundaries and synchronized list.
- Status uses text plus shape/pattern/line style, never hue alone.
- Stream updates use bounded announcements and never steal focus.
- Critical work remains usable at 360 CSS pixels and 200 percent zoom.
- Touch layouts use at least 44 by 44 CSS pixel targets.
- Long IDs, Unicode, RTL, deep JSON and large numbers do not break layout.
- Reduced motion removes spatial transitions while preserving state changes.
- Motion explains selection, context change or progress; there is no ambient
  pulse, parallax or decorative overshoot.
- Brand motion is static by default, plays one bounded cycle only on request,
  and returns to the resolved poster.

On narrow screens, split workbenches become ordered modes/routes rather than
compressed columns. Node/actor context and Run/review controls remain sticky.

## 29. Security and privacy

- Endpoint content is untrusted and bounded at adapters.
- Credentials attach only after endpoint/origin/TLS/audience trust review.
- Caches and streams are keyed by node, actor/token fingerprint, schema/API
  revision, transaction and authorization context.
- After an explicit vault ceremony, approved identity profiles persist as
  encrypted-at-rest envelopes by default; decrypted secrets remain memory-only
  or opaque-vault handles outside that boundary.
- No token, private key, keyring password or protected payload is logged.
- Query and builder drafts persist encrypted locally by default after vault
  setup, with a visible memory-only/private mode. Variables, result metadata,
  and protected recent references retain separate redaction and consent rules.
- Remote product analytics are absent from the current product boundary; any
  future aggregate-only analytics contract requires separate consent,
  destination, retention, deletion, and legal review.
- Screenshot/privacy mode can obscure configured sensitive values.
- Companion commands use loopback/session authentication, exact origins,
  scoped file handles, normalized paths and an argv allowlist.
- Peer, SourceHub and embedding endpoints are SSRF/exfiltration surfaces and
  receive hosted-network policy.
- Untrusted Lens/runtime work is bounded and never given an unsupported
  isolation claim.
- Destructive and authority-changing operations revalidate context just before
  dispatch.

## 30. Persistence and reproducibility

Persisted schemas are versioned, validated, migrated, quota-aware and
quarantined on corruption. Layout, theme, density, profiles and approved
drafts are separate stores rather than one opaque snapshot.

A workspace export lists exact contents and excludes credentials. A
reproducibility record can contain a redacted request, variable hash,
operation, node/build identity, schema fingerprint, transaction, observation,
result hash/count, Explain mode and known gaps.

Restoring a workspace never changes the node by itself, assumes a transaction
is alive, reconnects a stream silently, or replays a mutation.

## 31. Architecture boundaries

- Domain types are framework- and transport-independent.
- The private application kernel is framework/platform neutral. It owns closed
  immutable request/stream effects, bounded parameter/build identity, safe
  diagnostics, and the source-only command-preparation authorities. It does not
  execute transport, cancellation, cleanup, timers, persistence, node calls,
  command I/O, or UI behavior.
- One authoritative request/stream coordinator pair belongs to each active
  workspace/runtime session. Feature-local instances are forbidden; bounded
  authority rotates only after quiescent cleanup/uncertainty handling.
- Adapters normalize HTTP, broker, WASM and companion differences.
- UI consumes typed evidence/error unions, not raw status codes.
- One command gateway owns all consequential work.
- Security context, redaction and context revisions are foundational.
- Heavy editors, graphs, API reference and WASM load by route/feature.
- Browser and companion share command schemas/conformance tests, not secrets.
- Internal capability modules can register routes, inspectors and commands;
  arbitrary third-party runtime plugins are not an initial goal.

Detailed boundaries are in
[ARCHITECTURE.md](docs/planning/ARCHITECTURE.md).

## 32. Quality and release rules

Every shipped feature includes:

- typed domain and adapter contract;
- success, empty, partial, failed, unauthorized, unsupported and stale states;
- cancellation/unknown outcome where applicable;
- keyboard, screen-reader, touch, high-contrast and narrow-screen behavior;
- bounded large-data behavior;
- unit, integration and conformance tests;
- browser tests for golden workflows;
- security/privacy checks;
- exact caveat/help copy;
- documentation and state update;
- independent/adversarial review of critical paths.

No feature is marked Implemented until its release acceptance path is proven.

Tracked ecosystem bumps are certified as exact tested combinations. Contract
diffs, semantic sentinels, storage/config migration, mixed-version behavior,
security, provenance and rollback evidence follow
[UPSTREAM_COMPATIBILITY.md](docs/planning/UPSTREAM_COMPATIBILITY.md). Unknown
upstream combinations never inherit mutation support merely from a version
string or successful compile.

## 33. Delivery sequence

### R00 - product contract

Complete source/reference research, CLI and capability maps, requirements,
architecture, safety boundaries, visual directions and maintainer decisions.

### R01 - design foundation

The eighteen design/runtime/privacy/delivery choices are selected, and the
maintainer has accepted all eight selected visual conditions. Validate
production color, typography, density, motion, compact/qualifier-free assets,
light/dark/high-contrast behavior, and authorized assets. Maintain `DESIGN.md`
as the working visual contract while reproducible rendered/DOM and other
technical evidence are collected.

### R02 - engineering foundation

The application workspace, npm lockfile, strict compiler/linter, neutral static
sentinel, native test, package-boundary, distribution, license, determinism,
and CI definitions now exist. Exact registry-backed dependency certification
and later browser/accessibility harnesses remain. [ADR-0002](docs/planning/decisions/0002-select-web-toolchain.md)
permits this neutral scaffold while R01 manual validation continues; it
contains no production styling, product behavior, or node calls. ADR-0002 also
permits the separately built fixture-only R01 candidate workbench; candidate
tokens and assets cannot enter the shipping application until promotion gates
pass.

### R03-R04 - context kernel and shell

R03.1, complete in commit `d239667`, implements dependency-free typed evidence/
provenance, branded parser boundaries, separate node/actor/credential/DAC/NAC/
transaction/schema/temporal context, memory-only quarantine for incomplete
proof, and structural context/cache identity. R03.2 request settlement and stream
ownership are **Implemented** as a source-only coordination kernel: 65 focused
application tests, the final 145-test A-008 aggregate, and independent clean
audits pass. It still opens no request or stream and executes no effect. R03.3
is **Implemented** as a source-only parameter/build-identity slice with
deterministic parameter preparation, application-owned query-key version 2,
and Studio build identity. Its A-009 ledger, 111 focused tests, 190-test
aggregate, and independent clean audits pass. R03.4 is **Implemented** as a
source-only closed diagnostic vocabulary, authentic-projection,
bounded-authority, and deterministic manifest-preview slice. Its 49 new tests,
37 focused domain/behavior/privacy tests, and 239-test aggregate pass. A-010 and
both independent post-source audits are CLEAN after correction and replay, with
no unresolved P0/P1/P2. R03.5's normative contract, ADR-0007, threat-model
update, and A-011 passed independent pre-source feasibility/API, security, and
contract/API audits with no unresolved P0/P1 or correction-required P2. The
bounded source-only implementation is now present: its fixed catalog,
authorities, resource ownership, parameter/review/acknowledgement/cancellation/
seal lifecycle, safe preparation receipts, and coordinator-bound request grants
stop before wire materialization or admission. The final exact-tree aggregate
passes 340/340 native tests, including the 170/170 focused R03.5 matrix, through
canonical `npm run check`. Fresh final API/contract, security, and corrected
evidence/documentation audits are CLEAN with no unresolved P0/P1 or correction-
required P2; A-011 is PASS. Contract-first R04 continues. The completed R04.1
slice freezes only
[canonical source-level shell routing](docs/planning/R04_SHELL_ROUTING.md):
landing plus the eight primary workspaces, opaque local profile keys,
and distinct resolved/missing/directory-unavailable/invalid states. Its 25/25
focused matrix, 365/365 native aggregate, canonical full gate, and three final
post-source audit tracks pass after one P2 snapshot-order correction; A-012 is
PASS. R04.1 adds no
React shell, router/history integration, object route, profile persistence,
adapter, capability handshake, node call, or promoted R01 styling. R04.2 now
provides the bounded semantic fixture shell. Later R04 slices build interactive
context, navigation, inspector, tray, profiles, capability handshake, and
adapter seams; they remain contract-first post-R04.2 work. R04.2 is the bounded
semantic-frame slice
under [`R04_FIXTURE_SHELL.md`](docs/planning/R04_FIXTURE_SHELL.md), ADR-0009,
and A-013. Its clean pre-source gate permits only a sanitized fixture-shell
facade and visibly illustrative React structure. The bounded source is now
present: an exact private application subpath, frozen sanitized projection,
50-row golden, seven-region static shell, and package/source/bundle quarantine.
Focused verification and the 382-test native aggregate pass. Three corrected-
tree contract/API/presentation, security/privacy/boundary, and evidence/
accessibility/documentation reviews are CLEAN with no unresolved P0/P1/P2;
A-013 is PASS.

Accepted R04.3 is a source-only
[`LocalProfileReferenceAuthority`](docs/planning/R04_PROFILE_REFERENCE_AUTHORITY.md).
It establishes the contract for bounded runtime issuance provenance, private
profile-key/alias bindings, alias-only tombstones, record-bound registration leases, and
generation-bound selection leases without entering Studio presentation. Every
alias remains potentially sensitive, runtime-only, and browser-forbidden;
persistence, durable restore, protected-context invalidation during profile
switching, History API behavior, mounted navigation, and authentic context
remain separately gated. A-014's pre-source-only gate is PASS after three
clean independent final exact-tree reviews and the canonical repository gate.
No R04.3 source exists yet; every source-exit gate remains pending.

### R05-R08 - native data workbench

Deliver collections/documents, DQL/results, staged mutation, schema/version,
indexes, Explain, transactions, actions, Access, Views, Lenses and transfer in
vertical slices.

### R09 - history and network evidence

Deliver commit DAG, time travel, CRDT timelines, signature verification, P2P
inventories, topology and missing-data diagnosis.

### R10 - local operations and hardening

Deliver approved companion workflows, local lifecycle/keyring/files, complete
accessibility/performance/security matrices, packaging and release proof.

Delivery sequencing is not a descope. The complete feature contract remains
in the preservation and capability ledgers.

## 34. Major caveat register

The following caveats are release-blocking whenever their feature is exposed:

1. Document delete is soft CRDT deletion; truncate/purge are permanent.
2. Truncate is nontransactional and can partially complete.
3. Data Import/Export omits history and ACP, may change DocIDs, and requires
   target collections.
4. Current transfer endpoints accept node-side paths and lack sufficient
   authorization for hosted exposure.
5. Direct HTTP purge bypasses CLI confirmation and lacks sufficient endpoint
   protection.
6. Remote debug dump lacks sufficient access protection.
7. Run-and-Explain executes mutations and can contain inner errors despite an
   empty outer GraphQL error list.
8. Current browser cross-origin transactions need a broker/CORS correction.
9. View refresh can create an actor-filtered shared cache and rebuilds it
   non-atomically.
10. Accumulated counter fields are incompatible with standard indexes; stale
    client comments incorrectly prohibit indexes on permissioned collections.
11. Encrypted indexes are equality-only P2P-backed lookups, not ordinary
    local indexes.
12. Inline embeddings can disclose configured fields to external endpoints.
13. Subscriptions provide matching update events, not an initial snapshot,
    and have current top-level/result-shape limits.
14. Causal height is not time and current public commits lack timestamps.
15. CID/history completeness is node-, authorization- and depth-dependent.
16. Schema version identity omits several node-local overlays; equal version
    IDs do not prove equal node configuration.
17. Lens source/runtime inputs require hostile-input treatment and currently
    lack proven fuel/deadline/memory isolation guarantees.
18. JS/WASM, native HTTP and C ABI surfaces do not have full parity.
19. P2P APIs do not expose lag, throughput, progress, compatibility or
    convergence proof.
20. Current health, metrics, events and action history are insufficient for a
    complete operations console.
21. CLI authentication accepts a narrower private-key type than identity
    generation offers.
22. Local DAC, SourceHub DAC, NAC and transport authentication are separate;
    no silent fallback is permitted.
23. A policy-bound document created without an identity can remain
    unregistered and public.
24. ACP writes are not rolled back by a DefraDB transaction.
25. Current DefraDB cannot publicly list/get/edit/delete policies or fully
    administer object/userset relationships.
26. `heads` are causal parents, not current tips; `links` are a separate
    composition edge kind.
27. Multi-parent CID reconstruction can be incomplete on the audited build;
    CID queries also bypass Lens and use current related-document state.
28. Broad `_version` is unbounded composite history, not a single head.
29. Missing Lens inverse can degrade reverse migration to identity/pass-
    through.
30. Lazy Lens reads can populate transformed cache state.
31. Embedding `template` is stored but not executed by the current runtime.
32. Configured replicators bypass ordinary document-read checks, and P2P
    revocation can lag through a short positive-access cache.
33. HTTP `SaveDocument`/`ExistsDocument` conveniences contain protected-not-
    found and non-atomicity limits, while embedded variants have different
    transaction and authorization semantics. None becomes a generic graphical
    upsert or network-global, authorization-aware existence claim.
34. Fresh Browser-WASM NAC bootstrap cannot receive the requested owner actor
    through the audited JS start path; recovered state is a separate unproved
    capability.
35. Browser-WASM database persistence can diverge from in-memory Local DAC/NAC
    persistence. Durable embedded work waits for co-persistence and recovery
    proof.
36. Browser-WASM `SyncCollectionVersions` currently returns success without
    performing the operation and is unavailable in DefraStudio.
37. Browser P2P is WebTransport dial-only, requires compatible addresses/
    certificate hashes, and does not expose a reachable listener. Established
    sessions remain full-duplex.
38. JS operations have no AbortSignal; timeout/detach does not prove embedded
    work or a mutation stopped.
39. NAC wildcard administrator can authorize anonymous callers for every
    permission declared by the built-in NAC policy, including DAC bypass, so
    DefraStudio prohibits it.
40. Node identity, NAC bootstrap owner, and mutable administrators are distinct;
    current public APIs cannot enumerate complete owner/admin evidence.
41. SourceHub actor DID, authorized account, and transaction signer may differ;
    browser bridge and companion receipts must prove their alignment.
42. Empty replicator scope snapshots currently actor-visible collection IDs at
    dispatch, while retry status is not peer health or convergence.
43. Purge/reset implementations include no-op and log-only failure paths;
    browser/WASM purge is unavailable and future companion purge verifies exact
    postconditions.
44. The audited public contracts cannot safely inspect persisted NAC state for
    a stopped node. Restart preflight reports it unknown until start and never
    attempts an owner/bootstrap override from an offline guess.
45. HTTP transaction IDs are not actor/token-bound at the audited revision;
    shared or untrusted-node transaction workflows remain quarantined pending
    an upstream binding.
46. Node-identity authorization is path-specific. A direct-document short
    circuit does not prove the same bypass for query filtering, history, P2P,
    import/export, or host/control-plane operations.
47. Basic import/export is not actor-aware and can expose raw data or create
    unregistered public documents in policy-bound collections; it remains a
    separately guarded companion/trusted-environment workflow.
48. Subscription cleanup is runtime-specific. Browser-WASM exposes no proved
    iterator close bridge, so its subscriptions are unavailable; detaching a
    consumer is not cleanup. Native/HTTP/C-ABI adapters must keep draining or
    close the proved upstream handle and must not free the owner before local
    cleanup acknowledgement.
49. Explicit-transaction subscriptions are unsupported at the audited revision:
    subscription updates evaluate in fresh transactions, not the caller's
    long-lived transaction.

This register grows when source audit reveals a new semantic or safety limit.
It only shrinks after a selected DefraDB contract and DefraStudio tests prove
the limitation no longer applies.

## 35. Explicit non-goals

- Supporting unrelated databases or presenting SQL as the native model.
- Browser terminal, arbitrary shell, arbitrary process launcher or arbitrary
  plugin execution.
- Silent cross-node mutation fan-out or automated production repair.
- One synthetic health, security, sync or trust score.
- Replacing SourceHub, wallets, key management, infrastructure provisioning or
  a general observability platform.
- Inventing server metrics, causal edges, policy facts, convergence or schema
  compatibility.
- Treating historical state as an editable current document.
- AI-generated operations bypassing deterministic validation/review.
- Naming or displaying internal research products in the shipped product,
  ordinary help, onboarding, examples or marketing. Required legal notices
  remain isolated under Legal Notices.

## 36. Glossary

**Analytics**

Remote product-usage collection. It is separate from node telemetry and local
diagnostic events and is absent from the current DefraStudio boundary.

**Action**

A node-managed background operation such as index work, truncate or view
refresh. Its current public lifecycle is incomplete.

**Actor**

The identity whose authentication and access context applies to an operation.
It is not the node's own identity.

**Branchable collection**

A collection whose mutations also contribute collection-level history,
allowing branch/history synchronization and collection-CID time travel.

**Capability profile**

The observed set of supported, unsupported, unknown and unavailable features
for one node/build/runtime/context.

**Correlation alias**

An opaque, non-authoritative reference minted from authentic object identity
for one diagnostic-authority lifetime. It is not an operation ID, digest,
pseudonym or stable identity. Every manifest preview replaces it with a fresh
export-local alias.

**Diagnostic event**

One immutable member of a closed revisioned union containing only approved
categories, availability states, bounded buckets and local aliases. It is not a
generic log record and never carries arbitrary caller text or payloads.

**Diagnostic manifest preview**

The exact bounded JSON tree proposed for a later copy or download action,
together with retained/included/truncated arithmetic, bounded capacity-loss and
gapped-event counts, the privacy-omission posture and applied transformations.
Preparing a preview does not perform the sink action.

**Node pseudonym**

A future unlinkability aid requiring a domain-separated keyed per-session
service. Diagnostic version 1 reports it as unavailable and never substitutes a
plain hash.

**Protected content**

Content that is not safe for ordinary diagnostic retention or disclosure. It
must be omitted or replaced by a typed availability/category marker unless a
separate authority and explicit review contract permits access.

**Redaction**

A policy decision that prevents protected content from reaching a sink while
preserving truthful typed state. String formatting, deletion to an empty value,
and plain hashing are not redaction by themselves.

**Safe message**

A bounded single-line presentation string whose shape has been attested after
content safety was established elsewhere. The type is not proof of redaction
and is not accepted as diagnostic input authority.

**Secret**

Credential or key material that is absolutely forbidden from diagnostics,
including tokens, authorization/session secrets, passwords, private keys,
seeds, mnemonics, signer/vault secrets and decrypted key material.

**Telemetry**

Node/runtime measurement facilities. Telemetry evidence is separate from local
DefraStudio diagnostic events and from remote product analytics.

**CID**

A content identifier for a block/commit. It can select exact commit evidence
or historical state when locally available and authorized.

**Collection version ID**

Content-derived schema version identity. It does not include every node-local
overlay.

**Commit**

A content-addressed causal block for a field, document composite, or branchable
collection mutation.

**Composite commit**

A document-level commit linking field commits from one mutation and, for an
update, prior document history.

**CRDT**

A mergeable replicated data type. Current kinds include LWW register,
positive counter and positive-negative counter.

**DAC**

Document access control. It can be local to the node or backed by SourceHub.

**Delta**

Encoded field/document change evidence stored in a commit. It is not
automatically a human-readable before/after value.

**DocID**

Immutable logical document identifier in the current node/data model.

**Evidence boundary**

The node, actor, depth, time, capability and authorization scope within which
a result was observed.

**Explain**

Plan inspection. Current modes are Simple, Debug and Execute; Execute actually
runs the plan.

**Head**

A current frontier commit in causal history. Multiple heads can exist. This
concept is distinct from the API field named `heads`, which contains causal
parents.

**Height**

Causal DAG position used by current commits. It is not a wall-clock timestamp.

**Interest**

A persisted request to receive specified collection/document data over P2P. It
is not the same as a connection, replicator, sync job or GraphQL subscription.

**Lens**

A content-addressed transform configuration connecting schema versions.

**Local observation**

A fact measured by DefraStudio, such as wall time or received bytes, rather
than reported by DefraDB.

**Materialized view**

A view whose result is cached according to node behavior. Current refresh has
important access and atomicity caveats.

**NAC**

Node access control. It authorizes node-level operations and is separate from
DAC.

**Node identity**

The DefraDB node's network/trust identity. It is not the user/actor.

**Overlay**

Node-local collection configuration or runtime state that does not necessarily
participate in the content-derived schema version ID.

**Policy**

A DAC authorization definition linked to collections/resources and evaluated
with actor relationships.

**Relation**

Either a schema relation between collection types or an access-control
relationship between actor and resource. The UI always qualifies which kind.

**Replicator**

A persistent outbound P2P replication configuration, optionally scoped to
collections.

**Run and Explain**

Product label for Execute Explain. It executes, and mutations can change data.

**Schema patch**

An exact JSON Patch that produces a new collection-version configuration,
optionally associated with migration/Lens information.

**Soft delete**

A CRDT deletion mutation that removes a document from ordinary current reads
while retaining causal history.

**SourceHub DAC**

The non-local DAC backend using SourceHub authority/network integration.

**Subscription**

A stream of matching update events in the current contract. It is not a P2P
interest, does not emit an initial snapshot, and provides no replay cursor,
exactly-once guarantee, or total order. Browser-WASM and explicit-transaction
subscription modes are unavailable at the audited revision.

**Time travel**

Reading document or branchable collection state at a selected CID.

**Transaction**

A DefraDB transaction identified by ID and explicitly committed or discarded.
The product does not invent savepoints or isolation modes.

## 37. Documentation map

- Current work/stage: [STATE.md](docs/STATE.md)
- Normative requirements:
  [PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md)
- Complete engine inventory:
  [DEFRADB_CAPABILITY_MAP.md](docs/planning/DEFRADB_CAPABILITY_MAP.md)
- Exact CLI parity:
  [CLI_PARITY_MATRIX.md](docs/planning/CLI_PARITY_MATRIX.md)
- DQL language:
  [DQL_LANGUAGE_WORKBENCH.md](docs/planning/DQL_LANGUAGE_WORKBENCH.md)
- Query/Explain:
  [QUERY_ANALYSIS_WORKBENCH.md](docs/planning/QUERY_ANALYSIS_WORKBENCH.md)
- History/time travel:
  [HISTORY_AND_TIME_TRAVEL.md](docs/planning/HISTORY_AND_TIME_TRAVEL.md)
- Schema/Lens/views/indexes:
  [SCHEMA_AND_MIGRATIONS.md](docs/planning/SCHEMA_AND_MIGRATIONS.md)
- DAC/NAC/policies/identity:
  [ACCESS_CONTROL_STUDIO.md](docs/planning/ACCESS_CONTROL_STUDIO.md)
- Node control:
  [NODE_CONTROL_PLANE.md](docs/planning/NODE_CONTROL_PLANE.md)
- Architecture:
  [ARCHITECTURE.md](docs/planning/ARCHITECTURE.md)
- R03.2 request/stream coordination:
  [R03_REQUEST_STREAM_KERNEL.md](docs/planning/R03_REQUEST_STREAM_KERNEL.md)
- R03.3 parameter preparation and Studio build identity:
  [R03_HASHING_BUILD_IDENTITY.md](docs/planning/R03_HASHING_BUILD_IDENTITY.md)
- R03.4 redaction and diagnostics:
  [R03_REDACTION_DIAGNOSTICS.md](docs/planning/R03_REDACTION_DIAGNOSTICS.md)
- R03.5 command gateway and adapter-preparation authority:
  [R03_COMMAND_GATEWAY.md](docs/planning/R03_COMMAND_GATEWAY.md)
- Delivery:
  [MASTER_PLAN.md](docs/planning/MASTER_PLAN.md)
- Quality:
  [QUALITY_PLAN.md](docs/planning/QUALITY_PLAN.md)
- Upstream bump/certification policy:
  [UPSTREAM_COMPATIBILITY.md](docs/planning/UPSTREAM_COMPATIBILITY.md)
- Historical R00 design signal:
  [DIRECTION_CANDIDATES.md](docs/design/DIRECTION_CANDIDATES.md)
- UI library:
  [UI_LIBRARY_BLUEPRINT.md](docs/design/UI_LIBRARY_BLUEPRINT.md)
- Current R01 visual workshop:
  [design-lab/README.md](design-lab/README.md)
- Assumptions/descopes: [ASSUMPTIONS.md](docs/ASSUMPTIONS.md) and
  [DESCOPED.md](docs/DESCOPED.md)
- Contributor/agent context: [AGENTS.md](AGENTS.md)

When two documents appear to conflict, current selected-node evidence wins for
runtime behavior, this handbook owns canonical product behavior, and the
requirements file owns normative acceptance language. Record the conflict in
State rather than silently choosing a convenient interpretation.
