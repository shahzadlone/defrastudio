# DefraStudio workbench synthesis

## Status and publication boundary

This is an internal research synthesis. It translates mature database-tool and
visual-modeling patterns into DefraStudio requirements. Historical product
names, links, screenshots, wording, and navigation do not enter the shipped
application, public README, onboarding, help, examples, or marketing. Exact
research provenance remains isolated in `REFERENCE_AUDIT.md` and legal records.

## 1. The product model to keep

The most durable workbench pattern is:

```text
saved node profile -> verified live context -> searchable resource navigator
-> persistent object/query workbench -> results/activity -> explicit change
review -> receipt/history/export
```

This works because it preserves spatial and operational continuity. A user can
discover an object, inspect it, act on it, inspect the result, and move to a
related object without losing node, actor, transaction, or query context.

DefraStudio should keep that continuity while replacing generic relational
abstractions with DefraDB's actual objects and evidence states.

## 2. Concepts DefraStudio must distinguish

### Saved profile versus live context

A saved profile is inert configuration. A live context is an observed and
authorized session with:

- normalized endpoint and transport evidence;
- observed node identity and version;
- actor/token fingerprint and audience;
- API/schema/capability revisions;
- transaction binding;
- read-only/environment policy;
- freshness and connection lifecycle.

Opening or restoring a profile never implies connection, authorization, or a
safe mutation target.

### Resource definition versus node-local execution state

Collection schemas and versions are shared logical definitions. Index build
state, active actions, storage facts, peer state, and local presence are node-
local observations. They may appear in one collection workbench, but they use
different evidence labels and cannot share an undifferentiated status.

### Draft versus staged change versus server transaction

- A draft is local editor state.
- A staged change is a validated intended command awaiting review.
- A DefraDB transaction is a real server-side transaction created through the
  transaction API.

Undoing a draft is not rolling back a transaction. Discarding a transaction is
not proof that every external side effect was reversed unless the contract
guarantees it.

### Result versus observation versus history

- A result is returned data or command outcome.
- An observation adds client time, source, freshness, and context.
- Local history records prior observations under retention/redaction rules.
- Server causal history is database evidence, not local query history.

## 3. Recommended shell

```text
+--------------------------------------------------------------------------+
| product | node | actor | API | transaction | live | read-only | command |
+------------------+----------------------------------+--------------------+
| Navigator        | Persistent workbench tabs        | Inspector          |
|                  |                                  |                    |
| profiles/nodes   | collection / query / schema      | selected object    |
| collections      | document / history / topology    | evidence/actions   |
| versions/fields  | policy / job / settings          | related routes     |
| peers/jobs       |                                  |                    |
+------------------+----------------------------------+--------------------+
| Results | Explain | Activity | Diagnostics | Pending changes            |
+--------------------------------------------------------------------------+
```

The regions are stable and resizable. DefraStudio does not need arbitrary
docking, cascading child windows, or a different perspective for every job.
Read-only result pop-outs can be considered later, but mutation controls stay
attached to the global context band.

### Primary destinations

- Home: recent safe work, onboarding, local node start, attention, visibility
  gaps.
- Nodes: profiles, live contexts, capabilities, local lifecycle, effective
  options, versions, logs.
- Data: collections, versions, fields, relationships, documents, indexes,
  Lenses, views, access, movement, history.
- Query: saved documents, variables, operations, history, results, Explain,
  subscriptions, API reference.
- Schema: SDL, field table, relation graph, version diff, migration proposal.
- Network: peers, interests, replicators, sync jobs, list/matrix, topology.
- Access: actors, policy bindings, document/node relationships, access checks,
  node ACP state.
- Observe: activity, transactions, actions, subscriptions, replication facts,
  client observations, logs, diagnostics.
- Transfer: Data Import, Data Export, dump, manifests, job history.
- Tasks: repeatable read/query/transfer/verification jobs after core safety is
  stable.
- Settings: profiles, privacy, storage, appearance, shortcuts, build and legal.

The route list can be visually compacted by viewport, but the conceptual
destinations stay stable.

## 4. Navigator requirements

The navigator is a typed resource index, not a decorative tree.

- Fuzzy search across locally known profiles, collections, versions, fields,
  saved queries, peers, actions, and tasks.
- Local filter is visibly local; server metadata search is separately labeled.
- Keyboard expand/collapse, typeahead, reveal in workbench, and reveal object
  referenced at editor cursor.
- Selection restoration only when the saved context revision still matches.
- Refresh displays observation time and does not discard a dirty editor.
- Loading, empty, unauthorized, failed, unsupported, and not-yet-loaded branches
  are distinct.
- Capability-specific children disappear when not applicable, with the node's
  capability matrix explaining why; they do not become unexplained disabled
  tabs.
- Context menus are accelerators. Every action is also visible or searchable.

Recommended hierarchy:

```text
Workspace
`-- Node context
    |-- Identity and capabilities
    |-- Collections
    |   `-- Collection
    |       |-- Schema versions
    |       |-- Fields and relations
    |       |-- Documents
    |       |-- Indexes and encrypted indexes
    |       |-- Lenses and views
    |       |-- Access
    |       |-- Replication
    |       `-- History
    |-- Peers
    |-- Interests and replicators
    |-- Transactions and actions
    |-- Logs and diagnostics
    `-- Local lifecycle, when authorized
```

## 5. Persistent editor model

### Tab identity

A tab key includes object kind, opaque node key, actor fingerprint where
authorization changes content, contract/schema fingerprint, and transaction
where relevant. The visible title can remain simple; the context band and tab
metadata expose the full identity.

### Tab state

Each tab can be:

- clean;
- locally dirty;
- validating;
- running;
- streaming;
- staged for mutation;
- stale because context/schema changed;
- partial;
- failed;
- detached from a closed transaction.

Close behavior is state-specific. A dirty draft offers save/discard/cancel. A
running read can stop waiting. A subscription can stop. A staged mutation can
discard the stage. An open transaction requires transaction handling.

### Named workspace groups

Users can save a group of safe tabs/layout references for a task such as
schema review, incident diagnosis, or query tuning. Restoring a group never
restores credentials or executes anything. Missing profiles and changed
capabilities become typed restoration gaps.

## 6. Object workbench pattern

Each object editor uses a common structure:

```text
route header -> object identity/evidence -> object-specific tabs -> inspector
```

A collection workbench can expose:

- Overview;
- SDL and schema version identity;
- Fields and typed relationships;
- Documents;
- Indexes and encrypted indexes;
- Lenses and views;
- Policy and relationship binding;
- replication/interest state;
- causal activity and actions.

Tabs share one authoritative normalized model. The schema graph is not allowed
to reconstruct a different schema than the SDL/table views.

### Edit model

Editing creates a local draft and a deterministic command proposal:

1. retain the exact original representation;
2. edit a typed draft;
3. validate locally and, when supported, authoritatively;
4. generate exact SDL/GraphQL/HTTP/companion request;
5. show diff, dependencies, context, recovery, and uncertainty;
6. execute through the command gateway;
7. show result and receipt;
8. refresh authoritative state without discarding conflict evidence.

The product never treats a diagram gesture or editable result cell as an
immediate server mutation.

### Guided builder composition

Policy, collection/schema, relation, index, Lens, view, replicator, query,
migration, identity, and node-launch builders specialize the same edit model.
The left/primary pane contains typed controls with focusable/clickable/
hoverable `?` help; the source pane updates live; structured/effective views
show what is authored versus automatic/node-local; validation distinguishes
local proof from server verdict; dispatch remains a separate reviewed command.

Draft references are typed edges, not string substitution. A schema draft can
reference a saved policy draft, but the policy is resolved or added and its
actual ID/resource/backend verified before a separate collection command is
reviewed. Partial success leaves both drafts and the first receipt intact.

## 7. Query and result ergonomics

### Query editor

- Schema-aware completion and diagnostics.
- Operation selector adjacent to Run.
- Variables and safe optional headers in separate structured editors.
- Run selection, current operation, or complete valid document.
- Searchable command palette and visible shortcuts.
- Saved snippets/bookmarks as explicit project assets.
- History bound to node, actor, API/schema, transaction, operation, variables
  hash, and observation.
- Link between editor symbol and navigator/schema documentation.
- Generated queries remain readable and editable; visual builder state never
  becomes the only source.

### Result surface

Result tabs include:

- Table: dense sortable presentation of loaded result data.
- Document: one record with nested field inspection and relation navigation.
- JSON tree: bounded, searchable, copyable, with full value inspector.
- Raw: exact response retrieved on demand, with size/redaction warnings.
- Graph: only when result relationships provide real graph semantics.
- Explain: plan and execution evidence, separate from ordinary data.
- Errors: paths, locations, extensions, partial data relationship, and safe raw
  detail.

Every result header names:

- complete/limited/paginated/streamed state;
- returned or loaded item count;
- total only if server-reported;
- client round-trip duration;
- server metrics only if supplied;
- node, actor, transaction, schema/API fingerprint, and observation time;
- query/variables hash and local history policy.

### Comparison

Side-by-side comparison is read-only and context-first. Users select two saved
observations, then DefraStudio displays context differences before value or
metric differences. Incompatible contexts do not prevent comparison, but they
prevent misleading percentage conclusions.

## 8. Graph and visual designer lessons

A graph is useful when it supports a concrete job:

- relationship modeling;
- causal ancestry;
- Explain plan structure;
- peer/movement topology;
- version lineage.

Each graph kind has its own node/edge schema and legend. DefraStudio does not
reuse one ambiguous canvas for every relationship.

Useful interaction patterns:

- stable selection synchronized with an inspector and table;
- search/filter and focus-neighborhood mode;
- fit, zoom, reset, explicit layout choice, and bounded export;
- path finding where edge direction and evidence make the path meaningful;
- draft graph updates isolated from the accepted model;
- undo/redo for draft edits with a bounded history;
- validation errors linked to exact nodes/edges/fields;
- import/export round-trip tests for supported graph-backed formats.

Required improvements over common graph implementations:

- accessible table/list and keyboard traversal are foundational;
- layout runs are cancellable and deterministic where fixtures require it;
- theme colors come from semantic tokens, not raw library styles;
- selection does not resize nodes enough to destabilize layout;
- screen-reader focus is not delegated to a canvas alone;
- large graphs show budgets/frontiers instead of freezing the main thread;
- route/state synchronization does not recreate the graph for incidental UI
  state changes;
- no global debugging handle ships in production.

## 9. Change sets, transactions, and background work

### Change sets

When an operation is not inside an explicit DefraDB transaction, DefraStudio
uses a local change-set pattern:

- draft changes;
- ordered command proposals;
- validation and dependency results;
- before/after representations;
- exact target and context;
- per-command execution/unknown result;
- receipts.

This is an application review mechanism, not a claim of cross-command
atomicity.

### Transactions

When a real transaction is selected, issued commands are recorded locally and
serialized. DefraStudio exposes Commit and Discard, but omits isolation levels,
savepoints, nested transactions, authoritative age, or pending server write
sets until corresponding APIs exist.

### Activity center

Long-running work stays visible without modal captivity:

- requests and Stop-waiting state;
- subscriptions and real stop state;
- actions with known lifecycle but no invented percent;
- P2P sync jobs with supported cancellation/timeouts;
- imports/exports with adapter-specific progress;
- local companion process/file tasks;
- transactions and outcome verification.

Background work has a concurrency key so incompatible mutations cannot race.
Closing a panel detaches presentation; it does not imply cancellation.

## 10. Import, export, and reproducible work

An import flow uses:

```text
select source -> inspect format/size -> choose target -> map -> validate ->
preview accepted/rejected -> review mutation -> execute -> verify -> receipt
```

An export flow uses:

```text
choose source/snapshot -> choose loaded/full scope -> fields/history/deleted ->
redaction -> format -> manifest preview -> generate -> verify hash/download
```

Saved transfer configurations never contain credentials. Large jobs expose
whether cancellation is client-only, server-supported, or impossible. Engine
`backup` commands, product-level data export, client dump, and local server
dump remain separate commands.

## 11. Keyboard and command system

The command palette is the complete discoverability layer, not only a route
launcher. Entries include:

- name and plain-language description;
- category and object scope;
- current node/actor/transaction target;
- read, mutation, destructive, authority, secret, or local-process class;
- capability and unavailability reason;
- shortcut and menu location;
- whether review is required.

Core conventions:

- one primary Run shortcut;
- explicit variants for selection/current operation/document;
- reveal current symbol/object;
- open command palette;
- global resource search;
- save draft/workspace asset;
- focus navigator/editor/results/inspector;
- transaction commit/discard only with visible context and remappable
  shortcuts that are hard to trigger accidentally.

Browser and operating-system reserved shortcuts are avoided. No important
action is context-menu-only or shortcut-only.

## 12. Onboarding and education

First-run onboarding is task-based:

1. run a browser-only sample or connect/start a node;
2. establish node and actor context;
3. create or inspect a collection;
4. add or inspect a document;
5. run a query and inspect result evidence;
6. open a causal/network/access explanation relevant to that data.

Starter templates prevent an empty-canvas problem, but every generated schema
and command is inspectable. Tours are dismissible and restartable, do not
persist sensitive task data, respect reduced motion, and never block keyboard
navigation.

Contextual learning uses short definitions, Why is this unavailable, generated
request previews, and a glossary. It does not send users to historical tool
comparisons.

## 13. Patterns explicitly rejected

- Generic SQL tables/procedures/catalog terminology when DefraDB has a native
  concept.
- Arbitrary user-loaded browser drivers or plugins.
- Floating-window proliferation and mutation controls detached from context.
- A toolbar containing every command at once.
- Critical operations hidden in right-click menus.
- Direct cell/diagram mutations without staged review.
- Cross-context or cross-node mutation fan-out.
- Global auto-commit/transaction controls that imply unsupported semantics.
- A universal profiler filled with client estimates.
- Decorative schema/causal/topology graphs without exact list alternatives.
- Silent capability fallback and disabled controls without explanations.
- Wizard-heavy routine work that prevents expert keyboard acceleration.
- Local state that contains raw clients, tokens, or a monolithic application
  snapshot.

## 14. Delivery implications

The workbench foundation must land before feature breadth:

1. context identity and capability negotiation;
2. error/evidence unions and command gateway;
3. profile, navigator, persistent tabs, inspector, results, activity;
4. query and collection vertical slice;
5. document staged change and receipt;
6. Explain, transaction, history, network, access, transfer, and local node
   modules on the same primitives.

This sequence prevents every later feature from inventing its own connection,
error, mutation, result, graph, or persistence semantics.
