# 02 — Experience architecture

## 1. Experience objective

Defra Studio should feel like a precise engineering instrument that teaches the system while it is being used. The interface earns trust by preserving DefraDB’s distinctions, exposing the evidence behind a conclusion, and stating when evidence is unavailable.

The experience has two simultaneous layers:

- **Familiar work:** connect, model, browse, edit, query, index, and configure.
- **System evidence:** inspect causal history, authority, schema interpretation, movement, and recoverability.

The familiar layer makes the product approachable. The evidence layer prevents it from becoming a generic CRUD panel.

## 2. User mental model

### 2.1 Five state axes

Every document can participate in five independent state axes:

| Axis | User question | Primary evidence | Owning surface |
|---|---|---|---|
| Logical data | What can this node return now? | fields, relations, deleted marker, view result | Data |
| Causal history | What commits produced this value? | CIDs, heads, links, deltas, causal height, signatures | History & Verify |
| Schema | How does this node interpret it? | collection/version IDs, active version, Lens path | Model and Versions |
| Network | How should it move, and what happened? | connections, interests, replicators, sync results | Network |
| Authority | Who may see, change, sync, or decrypt it? | actor, DAC/NAC evidence, relationships, key state | Access |

The product must let a user move between these axes without losing the selected node, actor, collection, document, or CID.

### 2.2 Seven irreducible jobs

The information architecture is organized around jobs rather than API groups:

1. **Orient** — choose the intended node and actor and understand capabilities.
2. **Explore** — understand models, versions, documents, and local configuration.
3. **Ask** — compose, execute, explain, and reproduce DQL.
4. **Trace** — follow values to causal and signature evidence.
5. **Synchronize** — understand and operate data movement.
6. **Govern** — inspect authority and encryption boundaries.
7. **Change safely** — preview scope, propagation, and recovery.

## 3. Application shell

### 3.1 Desktop anatomy

```text
┌ Global context bar ──────────────────────────────────────────────────────────┐
│ Node · API/capabilities · actor/token · transaction · live · mode           │
├───────────────┬──────────────────────────────────────────────┬───────────────┤
│ Primary nav   │ Workspace header + route content             │ Inspector     │
│               │                                              │ when selected │
│ Overview      │                                              │               │
│ Data          │                                              │               │
│ Query         │                                              │               │
│ History       │                                              │               │
│ Network       │                                              │               │
│ Access        │                                              │               │
│ Operations    │                                              │               │
│ Settings      │                                              │               │
├───────────────┴──────────────────────────────────────────────┴───────────────┤
│ Optional transaction/action tray                                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

The inspector is contextual, resizable, and addressable. It is not a modal: users can preserve it while comparing list results, expand it to a full route, or close it without losing workspace state.

### 3.2 Global context bar

The context bar is the most important component in the product. It appears above every route and contains:

| Region | Required content | Interaction |
|---|---|---|
| Node | saved label, host, health indicator, API version | opens endpoint switcher and diagnostics |
| Capability exceptions | disabled, unsupported, or degraded features | opens capability sheet; healthy capabilities stay summarized |
| Actor | anonymous or public identity abbreviation | opens identity switcher and token detail |
| Token | valid, expiring, expired, wrong audience, or invalid | opens claim-safe diagnostic |
| Transaction | none, read-only, or read-write; ID abbreviation | opens transaction tray |
| Live | disconnected, connecting, live, retrying, paused | opens stream detail |
| Environment | development badge when known | opens node readiness detail |
| Safety | read-only on/off | toggles after explaining scope; deployment lock is shown |

Rules:

- Node and actor are text labels, not color-only indicators.
- Token state is absent for anonymous context rather than shown as an error.
- An unknown capability state cannot appear healthy.
- Context changes are commands with review behavior, not passive dropdown selections.
- Switching context never repeats the last request automatically when it was a mutation.

### 3.3 Primary navigation

Primary navigation order is stable:

1. Overview
2. Data
3. Query
4. History & Verify
5. Network
6. Access
7. Operations
8. Settings

Capability behavior:

- Hide a workspace only when the concept is irrelevant and its absence cannot explain another result.
- Disable a workspace with a reason when its missing capability is relevant to the user’s mental model.
- Access may open in inspection-only mode before policy enumeration and simulation contracts exist.
- History remains present when only basic commit queries are available; unsupported evidence is labeled at the field level.

## 4. Route and deep-link model

Routes use an opaque local `nodeKey`, never a raw endpoint or credential. Actor context is session state and is not encoded in the URL.

```text
/n/:nodeKey/overview
/n/:nodeKey/data
/n/:nodeKey/data/:collectionRef/documents
/n/:nodeKey/data/:collectionRef/documents/:docID
/n/:nodeKey/data/:collectionRef/model
/n/:nodeKey/data/:collectionRef/versions
/n/:nodeKey/data/:collectionRef/indexes
/n/:nodeKey/data/:collectionRef/views
/n/:nodeKey/data/:collectionRef/access
/n/:nodeKey/data/:collectionRef/sync
/n/:nodeKey/query/:localTabID
/n/:nodeKey/history
/n/:nodeKey/history/commit/:cid
/n/:nodeKey/network
/n/:nodeKey/network/peers/:peerID
/n/:nodeKey/access
/n/:nodeKey/operations
/n/:nodeKey/settings
```

`collectionRef` is a stable collection or version identifier when available. A readable name may be appended for display, but route resolution must not depend on a mutable name.

Deep-link rules:

- Opening a deep link first resolves the local `nodeKey`.
- If the saved endpoint no longer exists, Studio asks the user to choose or recreate it before making a request.
- If the actor lacks access, the route remains visible with an insufficient-visibility state; it does not redirect to a false not-found page.
- If the object is unsupported by the node version, the route shows a compatibility diagnostic.
- Full CIDs and DocIDs may appear in routes because they identify the requested object; tokens, query bodies, variables, policies, and document values may not.
- A copied internal route warns when it depends on a locally saved endpoint label that another browser will not have.

## 5. Workspace architecture

### 5.1 Overview

Purpose: answer “Can I safely work with this node?”

Sections:

1. Readiness
2. Needs attention
3. Collections
4. Recent local observations

Readiness is a list of evidence-bearing checks. It is not a numeric score. Each item has a label, status, evidence source, observation time, and route to detail.

Needs attention contains only actionable known states:

- errored action;
- building or failed index;
- token near expiry;
- inactive configured replicator;
- placeholder collection version;
- disabled dependency required by a saved workflow.

Unknown conditions do not enter a red alert list. They appear in a separate **Visibility gaps** group.

### 5.2 Data

Data begins with a collection list. Selecting a collection preserves it across these local tabs:

- Documents
- Model
- Versions
- Indexes
- Views
- Access
- Sync

Collection header:

- name;
- stable collection ID;
- selected version and active badge;
- ordinary, view, embedded-only, or placeholder type;
- branchability;
- shared definition versus local configuration legend;
- copy identifiers;
- context actions.

#### Documents tab

The default mode is Table for flat projections. Document and JSON modes are adjacent, not hidden in settings.

Toolbar order:

1. selected field projection;
2. typed filter;
3. order;
4. pagination;
5. include soft-deleted toggle;
6. live subscription;
7. exact DQL;
8. saved local view;
9. create document.

The table never expands arbitrary nested relations into unlimited columns. A nested value opens the inspector or a bounded preview.

#### Model tab

Use a deterministic field table as the primary view and a relationship diagram as the secondary view. The field table remains the accessible and large-model fallback.

#### Versions tab

Use a lineage diagram only for version ancestry. Selection opens a two-version diff. Activation, migration registration, and version deletion remain separate commands.

#### Indexes tab

Static definition and execution state appear in separate columns. Regular and searchable encrypted indexes use separate groups.

#### Views tab

Represent each view as a left-to-right pipeline:

```text
source query → optional Lens → computed result or materialized cache
```

Each boundary has its own preview and error.

#### Access and Sync tabs

These are scoped views of the global Access and Network workspaces. They preserve the selected collection and link back to global context without duplicating domain logic.

### 5.3 Query

Query uses persistent local tabs. A tab owns:

- endpoint and schema fingerprint;
- DQL text;
- variables;
- operation name;
- transaction binding;
- result;
- explain result;
- bounded subscription buffer;
- unsaved state;
- local title.

The right context pane offers schema, documentation, saved snippets, and generated visual-query controls. It never reduces the editor width below a readable threshold; on narrower screens it becomes a drawer.

Results and Explain are sibling panes. The user may split them horizontally on wide screens or toggle them on small screens.

### 5.4 History & Verify

History supports two entry patterns:

- contextual: opened from a selected document, field, head, or commit;
- global: search by CID, DocID, collection ID, or version ID.

The default document history view combines:

- a concise evidence summary;
- a depth-bounded causal DAG;
- selected-commit inspector;
- a synchronized commit table;
- Why this value when a field is selected.

Graph and table selections are one state. Selecting in either view updates both and moves keyboard focus predictably.

### 5.5 Network

Network begins with a list/matrix, not a graph. The topology is a coordinated view for direct-peer relationships.

Network local tabs:

- Peers
- Collection × peer
- Subscriptions
- Replicators
- Sync jobs
- Topology

The permanent legend states:

> Connected ≠ subscribed ≠ replicated ≠ authorized ≠ converged.

Peer detail groups state by relationship type. A user acts on the selected edge or configuration, not on an ambiguous peer-wide “sync” command.

### 5.6 Access

Before Phase 3 contracts, Access provides:

- active actor/token facts;
- node NAC state;
- policy attachment metadata from collections;
- explicit explanation of unavailable policy and relationship inspection;
- key and signature state from authorized document evidence.

With Phase 3 contracts, it adds:

- Policy studio
- Relationship explorer
- Access simulator

The simulator’s decision and key result are separate. A permitted update does not imply the actor can decrypt a field.

### 5.7 Operations

Operations groups:

- Actions
- Transactions
- Backups
- Safety center

It is the global home for lifecycle state. Contextual screens link to the same normalized action or transaction entity rather than constructing a second representation.

Backup is described as a server-filesystem operation in the current API. The web UI does not render a client file picker for that endpoint.

## 6. Inspector architecture

### 6.1 Inspector types

One shell supports these typed inspectors:

- Document
- Field provenance
- Commit
- Collection version
- Index execution
- Peer
- Peer edge
- Policy
- Relationship
- Action
- Transaction

Each inspector has:

- identity header;
- status summary;
- evidence sections;
- contextual links;
- copy identifiers;
- raw response under Advanced;
- expand-to-route action.

### 6.2 Document inspector

Header:

- collection and version;
- DocID;
- soft-deleted state;
- head count;
- content verification summary;
- signature summary;
- encryption/key summary;
- Verify;
- Why this value.

Tabs:

1. Current value
2. Fields and provenance
3. History
4. Access and encryption
5. Sync
6. Raw

Field provenance selection carries the field name into History and Why this value.

### 6.3 Commit inspector

Sections:

1. Identity — CID, DocID, collection/version IDs, layer, field.
2. Causality — causal height, heads, linked blocks, reachability.
3. Delta — decoded type and value or a typed decoding limitation.
4. Signature — presence, signer, key type, verification result.
5. Encryption — link presence and key availability without key material.
6. Dependencies — complete, incomplete, not authorized, or unknown.
7. Raw — authorized raw representation, opt-in because payloads may be large.

## 7. Interaction language

### 7.1 Required terms

| Use | Do not substitute |
|---|---|
| causal height | timestamp, commit time |
| current head / current heads | latest row |
| soft delete document | delete forever |
| erase local collection state (Truncate) | clear table |
| purge development node | reset database |
| subscription / passive interest | generic sync |
| outbound replicator | peer sync |
| one-shot sync | replicate |
| document composite commit (`_C`) | document row commit |
| collection-level commit | null-field commit without explanation |
| ciphertext present; key unavailable | blank, null |
| access unknown | denied |
| unsigned | invalid signature |
| schema pending / placeholder version | broken schema |
| observed by this Studio at | committed at |
| client-estimated TTL | expires in |

### 7.2 Status grammar

Every status presentation contains:

1. an icon or shape;
2. a short label;
3. evidence or reason text;
4. optional observation time and source;
5. a route to detail when action is possible.

Status categories:

| Category | Meaning | Example |
|---|---|---|
| Healthy | Evidence establishes the desired state | Signature valid |
| In progress | A known operation is active | Index building |
| Attention | Evidence establishes a failure or expiring condition | Token expires in four minutes |
| Unknown | The current API cannot establish the state | Remote key availability unknown |
| Not authorized | The actor cannot inspect the evidence | History hidden by policy |
| Unsupported | The node contract does not implement the evidence | CRDT explanation unsupported |
| Disabled | Configuration intentionally turns the capability off | P2P disabled |
| Not applicable | The concept does not apply | Key state for unencrypted field |

The status derivation function must never promote `unknown`, `not authorized`, or `unsupported` to Healthy.

### 7.3 Error grammar

Errors answer:

- What failed?
- At what scope?
- What did not happen?
- What may have partially happened?
- What evidence is safe to show?
- What is the next safe action?

Example:

> Local collection erasure did not complete for `Books`. Truncate is non-transactional, so part of the collection may already be erased on `Toronto dev`. No delete mutation was sent to peers. Retry the same operation until it succeeds, or inspect another authorized source before retrying.

Avoid blame-oriented copy and avoid treating authorization-filtered not-found responses as proof of absence.

## 8. Command and review patterns

### 8.1 Read commands

Reads run immediately unless they are known expensive:

- deep history reconstruction;
- execution-backed explain;
- broad commit search;
- large raw block retrieval;
- permission-aware statistics.

Expensive reads show estimated scope when known and permit cancellation.

### 8.2 Ordinary mutations

Create, edit, and soft delete use an inline review sheet:

- actor and node;
- target and version;
- before/after or creation payload;
- protection and derived-data effects;
- transaction;
- generated request;
- propagation explanation.

The primary button names the action: **Create document**, **Save as new commit**, or **Soft delete document**.

### 8.3 Operational changes

Index drop, replicator removal, active-version change, and transaction commit use a focused confirmation dialog with impact and result destination.

### 8.4 Critical local destruction

Truncate, purge, and destructive collection-definition removal use a dedicated route-sized confirmation:

1. target card with node and object;
2. effect summary;
3. local/propagated badge;
4. transaction and partial-failure statement;
5. recovery prerequisites;
6. active actor;
7. exact generated request;
8. typed target label;
9. final action button.

No critical operation is accepted from a generic confirmation dialog.

## 9. Graph design

### 9.1 When to use a graph

Use graphs only when topology or ancestry is the task:

- causal history;
- schema-version lineage;
- deterministic collection relationships;
- policy relation trace;
- direct-peer topology.

Use tables for object inventory and comparison.

### 9.2 Causal graph rules

- Direction flows from ancestors to descendants.
- Vertical or horizontal position represents causal height, not time.
- Commits at the same height align on the same band.
- Edge labels identify head/causal relationship or linked field/document relationship.
- Missing nodes use a broken outline and explicit missing/not-authorized label.
- Signature and encryption states are badges, not changes to causal shape.
- Current heads use a stable head marker; multiple heads are normal.
- The default depth is bounded and displayed.
- Expansion announces how many additional nodes were loaded.

### 9.3 Topology graph rules

- Show current node and direct known peers by default.
- Transport is an undirected or paired connectivity line.
- Subscription is a patterned interest line labeled collection or document scope.
- Replicator is a persistent outbound arrow from the local node.
- One-shot sync is a temporary directional activity edge tied to a job.
- Every edge remains selectable independently.
- A list and collection-by-peer matrix expose the same data.

## 10. Responsive behavior

### 10.1 Viewport modes

| Mode | Width | Behavior |
|---|---:|---|
| Compact | 360–599 px | observation, simple document work, query run/result toggle, confirmations; inspectors become full-screen |
| Medium | 600–1023 px | collapsible navigation, one main pane plus overlay inspector, table priority |
| Wide | 1024–1439 px | persistent navigation, main pane, resizable inspector |
| Canvas | 1440 px and above | optional split result/explain, graph plus inspector, dense matrix |

Widths are reference breakpoints and may shift after content testing. Behavioral capabilities, not device names, define the modes.

### 10.2 Compact navigation

Compact mode keeps:

- context summary at top;
- bottom navigation for Overview, Data, Query, and More;
- full-screen inspector routes;
- sticky primary action;
- readable identifiers with copy controls.

History DAG, topology, model diagram, and multi-column diff provide a list-first compact view. Editing those graphs may show:

> This visual editor needs a wider screen. The complete evidence is available below as a list.

The message never blocks evidence access.

### 10.3 Touch and keyboard

- Minimum target size is 44 by 44 CSS pixels.
- Hover-only controls are prohibited.
- Split-pane handles have keyboard equivalents.
- Drag interactions have menu/button alternatives.

## 11. Accessibility

### 11.1 Baseline

All v1 flows target WCAG 2.2 AA.

Required behaviors:

- visible skip link;
- logical landmarks and headings;
- predictable focus after navigation, request completion, and validation failure;
- error summary linking to invalid fields;
- status not conveyed by color alone;
- full keyboard operation;
- reduced-motion support;
- 200% zoom without loss of operation;
- screen-reader labels with full IDs while visual text may abbreviate;
- direction isolation for identifiers and user data;
- no automatic focus theft from live streams.

### 11.2 Graph accessibility

Every graph supplies:

- a concise summary;
- node and edge counts;
- current selection;
- keyboard traversal by causal/topological order;
- a synchronized table or list;
- actions available from both representations.

The DOM reading order follows the table representation, not the visual coordinates.

### 11.3 Live updates

Subscriptions and operational events:

- do not announce every event by default;
- update a polite aggregate such as “3 new events”;
- announce terminal action failures assertively;
- preserve the user’s scroll and selection;
- provide pause and resume.

## 12. Visual system direction

The visual character is precise, sovereign, and lucid.

### 12.1 Foundations

- Warm paper-like light surfaces and deep ink dark surfaces.
- DefraDB cyan as the primary signal color.
- Restrained coral for risk or action states.
- Editorial type contrast paired with a highly readable interface sans.
- Flat layers, exact rules, visible grids, and selective elevation.
- Code-native diagrams and structured instrument panels.

### 12.2 Restraints

Avoid:

- neon Web3 aesthetics;
- glassmorphism;
- decorative operational charts;
- equal-card dashboard grids without hierarchy;
- invented statistics;
- excessive rounded containers;
- motion that does not explain state or relationship;
- external font dependencies in the production embedded build.

### 12.3 Density

Default density is comfortable. A compact density may be offered for tables and editor chrome, but:

- body text does not drop below a readable baseline;
- status evidence remains visible;
- touch targets remain compliant in touch mode;
- graph labels do not shrink to fit unbounded data.

## 13. Loading, empty, and unavailable states

### 13.1 Loading

Skeletons mirror the actual information hierarchy. A loading status does not imply health. Requests longer than one second show the named operation and cancellation when safe.

### 13.2 Empty

Empty states identify which condition is established:

- **No collections are defined on this node.**
- **No documents matched this request.**
- **No soft-deleted documents matched this request.**
- **No outbound replicators are configured.**
- **No action records are currently exposed.**

Avoid **Nothing here**.

### 13.3 Not authorized

Use:

> This actor cannot inspect the requested evidence. Studio cannot determine whether the object exists.

Do not reveal identifiers, counts, field names, history depth, peer location, or policy paths that the response did not authorize.

### 13.4 Unsupported

State the missing contract and minimum compatible version when known. Keep safe related actions available.

### 13.5 Partial evidence

Render each established fact and each gap separately. A partially loaded proof is not a failed proof unless verification establishes invalidity.

## 14. Cross-workspace continuity

These transitions must preserve context:

| Origin | Destination | Preserved context |
|---|---|---|
| Document result | Document inspector | node, actor, collection/version, DocID, originating query |
| Field | Why this value | field, DocID, head set, collection version |
| Explain node | Indexes | source query, selected plan node, candidate fields |
| Index | Action | collection, index ID, lifecycle execution |
| Peer edge | Missing-data diagnostic | peer, movement type, collection/document scope |
| Diagnostic authority check | Access | actor, operation, resource |
| Commit | Time-travel query | CID, DocID, collection, selected fields |
| Collection version | Migration | source and destination versions |
| Mutation review | Query | exact generated DQL or HTTP request |

Back navigation restores the prior selection, scroll position, filters, and unsaved draft unless the actor or node context changed.

## 15. Experience acceptance summary

The experience architecture is satisfied when:

1. users always identify active node and actor before mutation;
2. the same domain object has one normalized status across every route;
3. every graph operation has a keyboard and table alternative;
4. every visual command exposes its exact request;
5. context changes cancel or safely resolve in-flight work;
6. unavailable evidence is visible and typed;
7. compact mode retains observation and safety;
8. critical destruction cannot execute from a generic one-line confirmation;
9. causal history never presents false time;
10. the signature workflows preserve selected object context from start to finish.
