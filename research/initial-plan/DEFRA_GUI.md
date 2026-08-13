# DefraDB GUI: a first-principles product study

- **Status:** product and technical proposal
- **Working product name:** **Defra Studio**
- **Repository snapshot reviewed:** `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`
- **Research date:** 2026-07-27

## Executive conclusion

DefraDB should not get a generic database administration panel with a DefraDB logo on it.

The useful product is a **local-first control plane and trust debugger**: one place where a developer or operator can see data, query it, change it, follow its causal history, verify it, understand who may access it, and see how it moves between peers. The GUI should answer six questions without requiring the user to mentally join together CLI output, DQL results, CIDs, policy files, and peer configuration:

1. **What state is present on this node?**
2. **How did this value become the current value?**
3. **Can I verify its history and signatures?**
4. **Who may read, update, delete, replicate, or decrypt it?**
5. **Where is it meant to replicate, and what is actually connected?**
6. **What will happen—and what can be recovered—if I make this change?**

Ordinary database GUIs mostly optimize the first question. DefraDB's differentiation is in questions two through six. This makes the best product direction:

> **Defra Studio is the visual interface for developing, inspecting, proving, and operating verifiable local-first data systems.**

The existing Explorer should evolve into this product rather than being discarded. Its current role—a GraphQL client plus common instance-management operations—is a reasonable starting point, but the repository exposes a much richer product surface: schema lineage, content-addressed histories, CRDT resolution, collection-level proofs, layered P2P relationships, relationship-based access control, signing, encryption, searchable encrypted indexes, views, lenses, query plans, transactions, and background actions.

The recommended first release is deliberately focused:

- schema-aware document browsing and editing;
- a first-class DQL workbench with explain plans;
- a document inspector with a causal commit graph and verification;
- a network cockpit that distinguishes connection, subscription, replication, and sync;
- persistent identity/capability context;
- an operations center with explicit safety language.

The strongest second release adds schema-version and Lens workflows, access simulation with decision traces, sync progress, and portable proof receipts. Fleet administration, collaboration, AI assistance, and broad observability should come later.

---

## 1. Scope, method, and evidence

This study combines:

- direct inspection of the DefraDB repository at the commit above;
- the current public Go client and HTTP/OpenAPI surfaces;
- the generated DQL schema and planner;
- the block, CRDT, datastore, headstore, event, P2P, ACP, encryption, Lens, view, action, and transaction implementations;
- the existing embedded Explorer integration;
- current official documentation for comparable database and distributed-system GUIs.

Important repository anchors include:

- [README.md](../befradb/README.md)
- [client/db.go](../befradb/client/db.go)
- [client/collection.go](../befradb/client/collection.go)
- [client/collection_description.go](../befradb/client/collection_description.go)
- [client/data_definition.md](../befradb/client/data_definition.md)
- [client/secondary_indexes.md](../befradb/client/secondary_indexes.md)
- [client/options/node.go](../befradb/client/options/node.go)
- [internal/db/data_flow.md](../befradb/internal/db/data_flow.md)
- [internal/core/block/block.go](../befradb/internal/core/block/block.go)
- [internal/core/crdt/README.md](../befradb/internal/core/crdt/README.md)
- [internal/request/graphql/schema/testfixtures/schema.simple.gen.graphql](../befradb/internal/request/graphql/schema/testfixtures/schema.simple.gen.graphql)
- [http/handler.go](../befradb/http/handler.go)
- [http/utils.go](../befradb/http/utils.go)
- [docs/website/references/http/openapi.json](../befradb/docs/website/references/http/openapi.json)
- [event/event.go](../befradb/event/event.go)
- [explorer/README.md](../befradb/explorer/README.md)
- [tools/scripts/download_explorer.sh](../befradb/tools/scripts/download_explorer.sh)
- [CHANGELOG.md](../befradb/CHANGELOG.md)

The competitor study uses official product documentation rather than screenshots or second-hand reviews. External claims and links are collected in [Appendix C](#appendix-c-research-sources).

### Limits of the study

- The Explorer source is maintained in the separate `sourcenetwork/defradb-explorer` repository. This repository only embeds its built static assets, so this study treats the current Explorer as a baseline, not as a fully audited application.
- An absent public endpoint means “not available through the inspected public API,” not “impossible to derive inside the DefraDB process.”
- Some capabilities are configuration-dependent. The GUI must discover capabilities instead of assuming every node has P2P, ACP, NAC, signing, KMS, searchable encryption, Lens, or development operations enabled.
- The product recommendations distinguish current behavior from desired backend additions. Those additions are proposals, not descriptions of current functionality.

---

## 2. The database that has been built

### 2.1 A concise mental model

DefraDB is a typed document database whose mutations create content-addressed CRDT commits. It materializes queryable state locally, retains causal history in IPLD blocks, and can exchange that history over peer-to-peer connections. Identity, relationship-based authorization, encryption, signatures, schema versions, and transformations participate in whether a node can receive, interpret, expose, and verify data.

That is materially different from “MongoDB with replication” or “Postgres with JSON.”

At the history layer, canonical DAG-CBOR blocks carry a CRDT delta, causal heads/links, and optional encryption and signature links. Their CIDs make content and references tamper-evident; signatures add an actor attestation rather than replacing content verification.

The simplest useful model is:

```mermaid
flowchart LR
    UI[Client / GUI / CLI] --> API[HTTP + DQL + Go client]
    API --> TX[Transaction and collection layer]
    TX --> CRDT[Field CRDT deltas]
    CRDT --> DOC[Document composite commits]
    DOC --> COL[Optional collection-level commits]

    CRDT --> BLOCK[(IPLD blockstore)]
    TX --> DATA[(Materialized datastore)]
    TX --> HEAD[(Headstore)]

    BLOCK --> EVENTS[Event bus]
    DATA --> EVENTS
    HEAD --> EVENTS
    EVENTS --> P2P[P2P sync / pubsub / replicators]
    P2P --> MERGE[Remote commit validation and merge]
    MERGE --> BLOCK
    MERGE --> DATA
    MERGE --> HEAD

    ID[Identity + DAC/NAC] -. authorizes .-> API
    ID -. gates .-> P2P
    KMS[Encryption + key exchange] -. decrypts .-> DATA
    SIG[Signing + verification] -. attests .-> BLOCK
```

Three storage views matter to a GUI:

- **Blockstore:** immutable, content-addressed IPLD blocks containing history.
- **Datastore:** the locally materialized state used for queries.
- **Headstore:** the current head or heads of a document or branchable collection.

A user normally sees datastore values. Debugging correctness often requires following the datastore value back through the headstore into the blockstore. The GUI should make that transition a single click.

### 2.2 The five independent state axes

Most confusing DefraDB situations occur because several kinds of state are collapsed into one vague idea of “the database.” They must remain visually linked but semantically separate:

| State axis | Key question | Examples |
|---|---|---|
| Logical data | What value can this node currently query? | document fields, relations, views, deleted state |
| Causal and verifiable history | What commits produced it, and are they intact? | CID, parents, heads, CRDT delta, height, signature |
| Schema and interpretation | Under what shape and transformation is it read? | collection ID, version ID, active version, Lens migration |
| Replica and network | How is it intended to move, and what has moved? | connection, pubsub interest, replicator, one-shot sync |
| Identity and authority | Is the actor or node allowed to see or change it, and are keys available? | JWT identity, DAC, NAC, document relationship, KMS |

This yields a crucial diagnostic rule:

> “The data is missing” is not a diagnosis.

It may mean the document is absent, soft-deleted, filtered by a policy, encrypted without a key, interpreted under another schema version, not subscribed, not included in a replicator, not yet synchronized, or present only at a CID outside the current heads. Defra Studio should turn those possibilities into an explicit diagnostic path.

### 2.3 Collections are typed, versioned, and partly local

A collection version includes more than a name and fields:

- a stable collection ID;
- an immutable version ID;
- an active/inactive state;
- a field model and relationship definitions;
- CRDT choices;
- optional policy metadata;
- index and encrypted-index metadata;
- materialized or computed view behavior;
- prior-version and Lens migration information;
- optional collection-set membership;
- branchability;
- placeholder and embedded-only states;
- vector-embedding configuration.

The distinction between **global deterministic properties** and **local properties** matters. Names, field kinds, CRDT choices, collection IDs, and version IDs describe shared data meaning. Indexes and locally registered transformations can differ between nodes. Two peers can therefore agree on content history while having different local query-performance structures or migration capabilities.

The GUI should never imply that adding an index to one node has modified a globally replicated schema. Labels such as **Shared definition** and **Local node configuration** are more informative than exposing every property in one undifferentiated form.

Relationships support managed one-to-one and one-to-many models, including named multiple relationships between the same collection types. Embedded objects are different: they do not have an independent query endpoint or document identity outside their parent. Many-to-many is not currently a native relationship type; applications need an explicit intermediary/junction collection. The model editor should encode these rules and show which side owns the stored relation ID instead of making users learn them from a failed schema submission.

### 2.4 Schema change is lineage, not in-place mutation

Schema changes create immutable collection versions linked through `PreviousVersion`; only one version is active for name-based access. Lenses can translate documents across versions at query time. A placeholder version may exist when a migration is registered before its target schema arrives.

The appropriate UI is therefore a lineage graph and diff workflow, not a mutable “edit table” modal:

```text
Collection (stable ID)
  ├── Version A — inactive
  │      └── Lens A→B
  └── Version B — active
         └── Lens B→C registered
                └── Version C — placeholder / schema not present
```

Changing the active version should show:

- field and relationship differences;
- which documents require transformation;
- which Lens paths exist locally;
- whether a version is placeholder-only;
- which indexes are local to each version;
- whether queries, views, or embedding generation will change;
- a preview on representative documents.

### 2.5 Documents have stable IDs and soft deletion

Document IDs are derived from the genesis content/commit and collection rather than being ordinary user-selected primary keys. A normal create form should not lead with an editable ID field. It should show the generated ID after preview or creation and explain why it is stable.

The implemented document delete path records a CRDT delete and hides the document by default; `showDeleted` can reveal it and history remains. The CLI describes this as a soft delete. The GUI should use **Soft delete document**, never simply **Delete forever**.

This must be distinguished from:

- **Truncate collection:** permanently remove local document state for a collection; it is local, non-propagating, and may require retry after partial failure.
- **Delete collection/version:** remove collection metadata subject to emptiness and version constraints.
- **Purge node:** destructive development-mode removal of persisted node data.

These operations have different scope, propagation, and recoverability. They need different verbs, colors, confirmations, and audit messages.

### 2.6 A mutation is a graph, not one row update

A field mutation creates a field CRDT commit. A document mutation creates a composite commit linking the relevant field commits. A branchable collection adds a collection-level commit linking document composites. The current code presents these distinctions in commit queries:

- a normal field name identifies a field commit;
- `_C` identifies a document composite commit;
- a null field name represents the collection-level commit of a branchable collection.

A single “commit list” flattens away the most useful information. The inspector needs a layer selector:

```text
Collection history  →  document composite  →  field deltas
```

Branchable collections are particularly important. They provide one verifiable history over the collection and let nodes compare whole collection state/history. Branchability is currently immutable after creation, so the creation UI must explain and confirm it rather than burying it under “advanced.”

### 2.7 Causal order is not wall-clock time

Commit data exposes causal information such as CID, heads/links, height, collection version, delta, and optional signature. It does not establish a trustworthy wall-clock timestamp for every commit.

Consequences for the GUI:

- say **causal height**, not “time”;
- draw parent/child relationships rather than a false chronological timeline;
- order by causal relationships first;
- if the GUI records “observed by this browser/node at,” label that as local, non-verifiable metadata;
- do not invent dates from arrival order;
- allow several heads to be visible at the same causal frontier.

This is one of the most important truthfulness requirements in the entire product.

### 2.8 Convergence does not imply a manual conflict-resolution workflow

DefraDB uses MerkleCRDTs. Default field behavior is last-write-wins-style register resolution using causal height/priority rules and deterministic tie-breaking; accumulated counter CRDTs are also available. Concurrent histories can result in multiple DAG heads while their materialized values converge.

The GUI should explain what happened, not invite the user to “pick the winning row” as if DefraDB were a Git merge editor. A **Why this value?** action should identify:

- the field's CRDT type;
- competing deltas;
- causal heights and parent relationships;
- which delta materialized;
- the deterministic rule that selected or combined it;
- whether all referenced blocks are locally available.

Manual conflict resolution should only be represented as a new, explicit mutation, never as rewriting historical commits.

### 2.9 DQL is both familiar and distinct

DQL is GraphQL-compatible while adding database-oriented behavior:

- typed collection reads and mutations;
- rich comparison and Boolean filters;
- nested relationship filters;
- order, limit, and offset;
- grouping and aggregations;
- aliases and variables;
- subscriptions over server-sent events;
- deleted-document visibility;
- time-travel reads by one or more CIDs;
- commit queries;
- simple and execution-backed explain modes.

This supports both a serious text workbench and a schema-aware visual builder. The visual builder should always generate visible DQL. Hiding the language would make the GUI a dead end for learning, debugging, reproducibility, and production handoff.

The planner can return a plan without executing the query or execute it to provide runtime measures such as scan iterations and document fetches. Explain should therefore be a first-class adjacent view—not a modal hidden behind a kebab menu.

Time-travel reads reconstruct a document at a selected CID. The current documented model does not time-travel through related documents, and reconstruction cost grows with the amount of history replayed between genesis and the target. The workbench should disable unsupported nested traversal with an explanation and warn before replaying a deep history.

Vector embedding configuration can derive an array field from other fields, and DQL exposes similarity operations over those vectors. A GUI should treat this as a queryable derived-data pipeline—with provider, source fields, model, and data-egress implications—not merely another array column.

### 2.10 Indexes have operational state

Regular secondary indexes can be compound, unique, and ordered. Index building is asynchronous and moves through building, ready, or failed states. A query can fall back to a full scan while an index is still building. Index removal also has asynchronous cleanup behavior.

Searchable encrypted indexes are a separate facility. They support equality search over encrypted fields and use cryptographic artifacts rather than a normal cleartext index.

The GUI should:

- display index lifecycle and last error;
- distinguish normal from encrypted indexes;
- show whether an explain plan actually used an index;
- warn that a building index does not yet provide the expected query behavior;
- only offer operators supported by searchable encryption;
- explain that an index is local node infrastructure, not a globally replicated schema change;
- surface current policy/index constraints returned by the API instead of allowing a doomed form submission.

### 2.11 Views and Lenses are executable data pipelines

A view combines a source query, an optional Lens transformation, and a materialization choice. A materialized view can be refreshed through a background action; a computed view evaluates at query time. Views can source other views.

A correct visual model is:

```text
Source collections / views
          ↓ DQL query
    optional Lens transform
          ↓
  materialized cache or live result
```

The view editor should preview each boundary. Materialized-view refresh also deserves an authorization warning: the current cache behavior can depend on the permissions of the actor performing the refresh. A GUI must not imply that a materialized result is an actor-independent canonical snapshot unless the backend can guarantee that.

### 2.12 P2P has four different kinds of relationship

The current API exposes at least four concepts that many admin tools would incorrectly call “peer connection”:

1. **Transport connection** — whether a peer is currently connected.
2. **Passive pubsub interest** — persisted interest in a collection or document topic.
3. **Outbound replicator** — configured push of selected collections to a target peer.
4. **One-shot sync** — an explicit document, collection-version, or branchable-collection synchronization operation.

The topology must use different edge styles and arrow directions for each. The permanent legend should state:

> **Connected ≠ subscribed ≠ replicated ≠ authorized ≠ converged.**

A peer being connected says almost nothing by itself about which data will move. Likewise, an outbound replicator configuration does not prove that the remote node is authorized, has the schema/Lens needed to interpret the data, has received encryption keys, or currently has equivalent heads.

### 2.13 Authorization, transport, and decryption are separate gates

DefraDB uses identities, bearer tokens, document access control (DAC), node access control (NAC), and key exchange:

- an HTTP actor has an identity and token claims;
- DAC policies define resources, relations, and permissions;
- document relationships connect actors to a resource instance;
- NAC governs node-level operations;
- P2P synchronization is authorization-gated;
- encrypted data additionally requires key availability.

The UI should never reduce these to a single green “access” badge. A better status model is:

| Gate | Example status |
|---|---|
| Authentication | anonymous / valid identity / token expired / wrong audience |
| Document authorization | read allowed / update denied / no decision data |
| Node authorization | operation allowed / NAC disabled / relationship missing |
| Data availability | blocks present / current heads incomplete |
| Key availability | decryptable / ciphertext only / key request failed |
| Signature trust | valid / invalid / unsigned / signer unknown |

The public API can add policies and relationships, but the inspected surface does not yet provide everything a rich access debugger needs: enumerate policy definitions, list relationships, simulate a request as another identity, and return an evaluation trace. Those are high-priority backend additions.

The repository's public positioning also mentions field-level policies, while the inspected management surface is clearest around collection policy attachment and document relationships. The frontend should not infer field-level authorization from field encryption or present an authoritative field-policy editor until the server exposes a versioned definition, inspection, and evaluation contract for it.

### 2.14 Signing and encryption must be visible at the point of mutation

Document mutations may be signed and can encrypt a whole document or selected fields. Searchable encryption has separate configuration and limitations. Vector embedding generation can call an external provider inline during a mutation and affect latency and genesis-derived identity.

The document form therefore needs an expandable **Protection and derived data** section:

- acting identity;
- signing enabled/disabled and selected key identity;
- whole-document or selected-field encryption;
- searchable encrypted fields and permitted search behavior;
- embedding fields, provider/model, source template, and the fact that creation may invoke a third party;
- a preview of which cleartext values leave the node, if any.

Security properties should also be displayed on read. Showing an encrypted field as an ordinary blank or null value is dangerously ambiguous. Use explicit states such as **redacted by policy**, **ciphertext present; key unavailable**, and **actual null**.

### 2.15 Transactions and actions are operational objects

HTTP transactions use a transaction ID carried in the `x-defradb-tx` header and have server-side lifetime semantics. A browser workbench can make this concrete with a persistent transaction tray:

- no transaction / active transaction;
- read-only or read-write;
- transaction ID and remaining TTL;
- staged operations;
- commit or discard;
- warning before navigation or expiry.

Long-running actions currently include truncate, datastore refresh, index backfill, and index drop. Their public state is in-progress, errored, or completed, with a collection, optional subject, and error reason. There is no general percent-complete contract. The GUI must show an indeterminate operation when that is all the backend knows; it should not fabricate percentages.

### 2.16 The existing Explorer is a seed, not the finished product

The repository embeds static assets from `github.com/sourcenetwork/defradb-explorer`, pinned by the download script to a release artifact. When built with the Explorer tag, DefraDB serves those assets from the node. [Current official documentation](https://docs.source.network/defradb/) describes Explorer as a GraphQL client plus common instance-management operations.

This establishes two useful architectural precedents:

- the primary GUI can remain a static application served by the node;
- a separately released frontend can evolve without coupling all UI source to the database repository.

The right move is to expand this project into Defra Studio, preserve a lightweight **Query-only** mode where useful, and add capability-gated workspaces around it.

---

## 3. First-principles product reasoning

### 3.1 What is a database GUI actually for?

A database GUI is not valuable because it puts forms over endpoints. It is valuable because it reduces the cost and risk of building a correct mental model.

For any database operation, a user must understand:

1. **Object:** what entity am I viewing or changing?
2. **Scope:** local node, one document, one version, a collection, or a network?
3. **Actor:** under which identity and authority?
4. **State transition:** what changes from before to after?
5. **Evidence:** how can I verify what happened?
6. **Propagation:** where else can the effect appear?
7. **Recoverability:** can it be reversed or reconstructed?

CLI commands and APIs are efficient after that model is internalized. A GUI earns its place by making the model visible before the user acts.

### 3.2 The GUI's irreducible jobs

Starting from those questions rather than competitor feature lists produces seven irreducible jobs:

| Job | User outcome |
|---|---|
| Orient | Connect to the intended node under the intended identity and see its capabilities |
| Explore | Understand collections, fields, relationships, versions, and actual data |
| Ask | Compose, execute, explain, save, and reproduce DQL operations |
| Trace | Follow a current value to causal commits, signatures, and prior state |
| Govern | Understand and test authorization and encryption boundaries |
| Synchronize | See and operate the topology through which data should move |
| Change safely | Preview scope, propagation, and recoverability before a mutation or operation |

Everything proposed later should support one of these jobs. A dashboard card that supports none of them should not ship.

### 3.3 Product principles

#### Principle 1: show the current value and its evidence together

Every document value should have a path to its CID, current head or heads, field provenance, collection version, signature, and access state. “Data” and “system metadata” may be separate tabs, but never separate products.

#### Principle 2: preserve important distinctions

Do not collapse:

- causal height into time;
- connection into replication;
- authorization into key availability;
- soft delete into erasure;
- schema definition into local indexing;
- multiple heads into an error;
- a materialized view into source truth;
- unsigned into invalid;
- unknown into denied.

#### Principle 3: progressive disclosure, not permanent complexity

The default document browser should feel as approachable as a modern document database GUI. CIDs, block links, CRDT deltas, policy decisions, and plan nodes should appear when relevant or when **System details** is enabled.

Complexity is not removed by hiding it completely; it is deferred until the user has a question it can answer.

#### Principle 4: every visual operation has a textual representation

Every form or visual builder should offer:

- **View request**
- **Copy DQL**
- **Copy cURL**
- **Copy CLI**
- relevant Go or JavaScript snippet

This makes the GUI a learning and handoff tool rather than a proprietary workflow island.

#### Principle 5: identity context is persistent

The active node, actor identity, token expiry, transaction state, and development-mode status affect nearly every result. They belong in a persistent context bar, not in a settings page users forget to check.

#### Principle 6: diagnose by testing layers

When a query returns no data, the UI should test and report known layers rather than guessing. When the backend lacks evidence, say **not observable with this node/API version**.

#### Principle 7: destructive actions state scope, propagation, and recovery

Every destructive confirmation must answer:

- What exact objects will be affected?
- Is the effect local or propagated?
- Is history retained?
- Is it transactional?
- Can peers restore the data?
- What authorization is being used?

#### Principle 8: local-first includes the administration experience

The embedded application should remain fully useful without a SaaS control plane. Direct browser-to-node communication, no required external analytics, local saved-query storage, and capability discovery align the management experience with DefraDB's product values.

---

## 4. Lessons from other GUIs—without copying them

The purpose of competitor research is to identify solved interaction patterns and the gaps DefraDB uniquely needs to fill.

| Product | What it gets right | Lesson for Defra Studio | What not to copy blindly |
|---|---|---|---|
| [MongoDB Compass](https://www.mongodb.com/products/tools/compass/features) | Multiple document views, schema sampling, index management, aggregation/query tools, visual explain | Make basic browsing, schema inspection, indexes, and plans excellent; these are expected table stakes | A document browser alone would hide DefraDB's causal, policy, and network model |
| [Redis Insight](https://redis.io/docs/latest/develop/tools/insight/) | Browser and CLI coexist; Workbench, autocomplete, visualizations, profiling, saved queries | Keep DQL visible beside visual tools and make live operational signals accessible | Key-centric browsing does not provide DefraDB's schema/history model |
| [pgAdmin](https://www.pgadmin.org/docs/pgadmin4/development/query_tool.html) | Mature query tabs, plan views, history, transaction state, ERD, schema diff | Use durable workspaces, explicit transaction context, schema relationships, and version diffs | A dense object tree mapping every server object one-to-one would overwhelm new users |
| [Couchbase Query Workbench](https://docs.couchbase.com/server/current/tools/query-workbench.html) | Graphical plans, schema samples, index advice, query history | Connect explain output to concrete index actions and examples | “One-click fix” must remain explainable and node-local |
| [Neo4j Bloom](https://neo4j.com/docs/bloom-user-guide/current/about-bloom/) | Contextual graph exploration, perspectives, inspection without query-language expertise | Use graphs where relationships are the task: causal history, schema relations, access, topology | Do not make a giant force-directed graph the default for all data |
| [Firebase Rules Playground and Emulator UI](https://firebase.google.com/docs/firestore/security/test-rules-emulator) | Simulate requests as an identity and trace security-rule evaluation | Build an Access Lab that tests read/update/delete decisions before deployment | A binary allowed/denied result without DefraDB's transport/key layers is insufficient |
| [IPFS Desktop](https://docs.ipfs.tech/install/ipfs-desktop/) | Peer manager, content explorer, CID-oriented workflows, DAG/Merkle visualization, CLI teaching | Make content addressability and peers tangible instead of exposing raw identifiers only | A geographic peer map may look impressive while answering few operational questions |
| [CouchDB Fauxton](https://docs.couchdb.org/en/stable/intro/tour.html) | Replication is a first-class operation in the built-in admin UI | Keep synchronization adjacent to data and collection context | Traditional source→target replication is simpler than DefraDB's four edge types |
| [GitHub Desktop](https://docs.github.com/en/desktop/making-changes-in-a-branch/viewing-the-branch-history-in-github-desktop) | History, branches, diffs, and changes are understandable without hiding Git's model | Treat document history as a primary object; compare states and explain merges | Do not imply that users manually resolve CRDT history like source-code conflicts |
| [Docker Desktop](https://docs.docker.com/desktop/use-desktop/container/) | Clear lifecycle state, inspect/log/stat drilldowns, direct actions | Use status→evidence→action progression for node, peer, index, and action screens | Do not manufacture host metrics that DefraDB does not expose |
| [Supabase Table Editor](https://supabase.com/docs/guides/database/tables) | Schema-aware forms make a SQL database approachable while SQL remains available | Typed collection/document forms should accelerate common work and emit DQL | A spreadsheet metaphor cannot represent causal history or access context |

The synthesis is not “include all of these features.” It is:

- use proven interaction patterns for commodity database work;
- reserve product emphasis for provenance, authorization, and synchronization;
- show graphs only when the graph is the user's actual object of reasoning;
- pair visual tools with exact reproducible commands;
- make the failure boundaries unique to DefraDB explicit.

---

## 5. Product proposal: Defra Studio

### 5.1 Positioning

- **Category:** local-first database development and operations studio
- **Primary promise:** understand and control data state across content history, identity, and peers
- **Primary deployment:** embedded in each DefraDB node
- **Secondary deployment:** hosted static client connecting directly from the browser to an explicitly chosen node
- **Future deployment:** optional desktop shell for local process, file, and OS-keychain integration

### 5.2 Primary users

#### Application developer

Needs to create a schema, add sample data, write DQL, inspect results, understand relations, add indexes, test subscriptions, and copy working code into an application.

#### Node operator

Needs to establish peer relationships, distinguish connection from replication, identify failed actions, verify that intended data arrived, manage local indexes/views, and perform dangerous operations safely.

#### Security or data steward

Needs to inspect policies, manage relationships, test decisions as an identity, verify signatures, understand encrypted states, and produce evidence without being given broad private-key access.

#### Distributed-systems debugger

Needs to compare heads and schema versions across nodes, inspect a causal DAG, explain materialized values, locate missing blocks or keys, and trace an update through merge and synchronization.

The MVP should optimize for the application developer and node operator while laying the underlying inspector model needed by the other two.

### 5.3 Information architecture

```text
Persistent context bar
  Node endpoint | health/capabilities | active identity | token expiry
  transaction | live events | dev-mode warning

Overview
Data
  Collections
    Documents
    Model
    Versions & migrations
    Indexes
    Views
    Access
    Sync
Query
History & Verify
Network
Access
Operations
Settings
```

Collection-level tabs keep related context close. Global History, Network, Access, and Operations views answer cross-collection questions.

On small screens, the product should remain useful for observation and simple document/query tasks. Dense graph editing, schema diffing, and topology operations can require a desktop-width layout; “responsive” should not mean compressing an unreadable graph into a phone.

### 5.4 Persistent context bar

This is the most important global component because it prevents actions under the wrong assumptions.

Display:

- node name/label and endpoint;
- connection and API health;
- DefraDB version and capability summary when exposed;
- active identity: anonymous, DID/public-key abbreviation, or account label;
- token expiry and audience validity;
- active transaction and remaining TTL;
- live subscription/event connection state;
- development-mode badge;
- read-only mode toggle.

Changing node or identity should:

- cancel or explicitly preserve node-bound requests;
- warn about active transactions;
- clear data whose authorization context changed;
- retain locally saved queries but not silently re-run mutations;
- make caches identity-aware.

### 5.5 Overview: a readiness page, not a vanity dashboard

The first page should answer “Can I safely work with this node?”

Recommended sections:

1. **Readiness**
   - HTTP/DQL reachable;
   - identity and token valid;
   - P2P enabled/disabled;
   - DAC/NAC state;
   - signing, encryption, searchable encryption, and KMS capability;
   - development mode;
   - Lens/view capability.
2. **Needs attention**
   - errored/in-progress actions;
   - failed indexes;
   - token near expiry;
   - disconnected configured replicators;
   - placeholder schema versions;
   - views needing refresh, if determinable.
3. **Recent local activity**
   - changes observed by the node/UI;
   - clearly labeled as observation time rather than commit time.
4. **Collections**
   - active version, branchability, policy, documents/count only if the backend can produce it cheaply and safely.

Avoid arbitrary pie charts, global “health scores,” or storage/CPU charts until the node exposes reliable metrics with clear semantics.

### 5.6 Data workspace

#### Collection list

Each row should show:

- collection name;
- stable collection ID abbreviation;
- active version abbreviation;
- ordinary/view/embedded-only/placeholder state;
- branchable status;
- policy attachment;
- local index health;
- materialization;
- attention indicators.

Search should cover names and IDs. Filters should distinguish shared model attributes from local operational attributes.

#### Document browser

Provide three modes:

- **Table:** selected scalar fields as columns;
- **Document:** compact nested cards or tree;
- **JSON:** exact returned structure.

Essential controls:

- typed filter builder that emits DQL;
- freeform DQL escape hatch;
- order and pagination;
- selected fields/relations;
- include soft-deleted toggle;
- identity context;
- live subscription mode;
- copy/share request;
- saved local views.

The table is a projection, not a claim that DefraDB is relational. Nested relations and arrays should open in a side inspector rather than create an unbounded horizontal grid.

#### Schema-generated create/edit form

Generate controls from field kinds and constraints:

- correct Boolean, numeric, DateTime, Blob, JSON, scalar-array, and relationship inputs;
- nullable versus required states;
- array-size validation;
- relationship lookup;
- read-only generated/derived fields;
- counter operations expressed as increment/decrement rather than misleading absolute replacement;
- explicit encryption/signing/embedding section;
- request preview before execution.

The mutation review should show:

```text
Actor: did:key:z...
Target: Books / generated document ID
Operation: create
Protection: sign; encrypt fields [notes]
External derivation: embedding provider will receive [title, synopsis]
Expected propagation: local commit; subsequent P2P behavior depends on configured interests/replicators
```

#### Document inspector

The inspector is the center of the product. It should open as a resizable side panel from any result and expand to a full page.

Tabs:

- **Current value**
- **Fields and provenance**
- **History**
- **Access and encryption**
- **Sync**
- **Raw**

Header:

- DocID;
- collection and version;
- soft-deleted state;
- head count;
- signature summary;
- encryption/key summary;
- copy identifiers;
- **Verify** and **Why this value?** actions.

### 5.7 History and verification workspace

#### Causal DAG

Use a directed acyclic graph laid out by causal height. Nodes should have distinct visual forms for:

- collection commit;
- document composite;
- field delta;
- current head;
- historical commit;
- locally missing/unresolved link;
- signed, unsigned, invalid, or unknown-signature state.

Controls:

- collection/document/field layer;
- current heads only versus full reachable history;
- depth;
- filter by field;
- choose one or more CIDs;
- compare;
- time-travel preview;
- verify signatures;
- copy/export proof receipt.

The default graph should be pruned to a useful depth. Large histories need virtualized rendering and server-side pagination/depth limits.

Time-travel preview should disclose its selected CID, replay depth/cost, and current relationship-traversal limitation. It must not quietly substitute current related documents into a historical root document.

#### Commit inspector

Show:

- CID;
- document and collection identifiers;
- collection version ID;
- causal height;
- parent/linked CIDs;
- commit layer and field name;
- decoded CRDT type and delta;
- signature type, signer identity, verification result;
- encryption link and key availability, without exposing keys;
- whether all dependencies are locally present;
- raw DAG-CBOR representation only under advanced details.

#### State comparison

Allow comparison between:

- current state and a CID;
- two CIDs;
- two sets of heads;
- local state and a remote peer snapshot, once supported.

The diff should separate:

- materialized field changes;
- schema-version differences;
- causal ancestry;
- signature/trust differences;
- blocks present on only one side.

#### Proof receipt

A portable receipt should contain only what is necessary to reproduce verification:

- node and collection identifiers;
- document ID;
- selected CID/head set;
- linked proof/block references or an export bundle;
- signature results and verifier version;
- query used to reconstruct the view;
- local observation metadata clearly marked non-verifiable.

The initial version can copy JSON. Later it can export a bundle suitable for offline verification.

### 5.8 Query workbench

The workbench should feel credible to a database engineer.

Layout:

```text
┌ Query tabs ────────────────────────────────────────────────────┐
│ DQL editor                         │ Schema/docs/context        │
├────────────────────────────────────┴────────────────────────────┤
│ Variables | Headers/identity | Transaction | Subscription       │
├ Results ───────────────────────────┬ Explain ────────────────────┤
│ Table / Tree / JSON / Raw          │ Plan graph / metrics        │
└────────────────────────────────────┴─────────────────────────────┘
```

Capabilities:

- DQL syntax highlighting;
- schema introspection and autocomplete;
- field, directive, filter, aggregation, and functional-field documentation;
- variables editor;
- read versus mutation detection;
- explain without execution;
- execute explain with explicit warning for mutations;
- result table/tree/JSON;
- query duration and returned-record count measured by the client, labeled as such;
- subscription stream with pause, resume, filter, and CID links;
- local query history and favorites;
- export DQL, cURL, CLI, Go, and JavaScript;
- visual query builder for common reads;
- open any returned document or commit in its inspector.

#### Explain-to-index loop

The highest-value query optimization flow is:

1. run or explain a query;
2. highlight full scans and plan nodes;
3. list matching ready/building indexes;
4. propose an index only when the reasoning is explainable;
5. preview its node-local scope and constraints;
6. create it;
7. show the backfill action;
8. re-run explain after it becomes ready;
9. compare plan and measured behavior.

Recommendations must be labeled **heuristic** until DefraDB provides an authoritative advisor.

### 5.9 Collection model and schema-version workspace

#### Model view

Provide:

- compact field table;
- relationship diagram;
- field kinds/nullability;
- CRDT type;
- relation direction and local relation-ID fields;
- embedding dependencies;
- policy attachment;
- branchability;
- shared-versus-local property labels.

The relationship diagram should be deterministic and readable, not force-directed by default.

#### Create collection

Offer two synchronized modes:

- visual model builder;
- SDL/text editor.

Validate continuously and show the canonical generated request. Branchability, policy attachment, relationships, CRDT selection, and external embedding effects deserve explicit review.

#### Version lineage

Show immutable versions as nodes linked by migrations. For any two versions:

- field/relationship diff;
- migration/Lens presence;
- example input/output;
- active and placeholder states;
- local index differences;
- compatibility warnings.

#### Patch/migration wizard

1. choose source version;
2. make model changes or supply JSON Patch;
3. inspect generated version diff;
4. attach/select Lens transformation;
5. preview against sampled documents;
6. show transformation failures and information loss;
7. create the version;
8. optionally set active with a separate confirmation.

Creation and activation should be separate operations so users can stage and test a version.

### 5.10 Views and Lens pipeline builder

Build the editor around an executable pipeline:

- source query;
- query preview under current identity;
- optional Lens module/arguments;
- transformed preview and diff;
- materialized/computed choice;
- resulting schema;
- refresh state and action history.

For materialized views, prominently show:

- identity used for refresh;
- policy-dependent cache caveat;
- last successful refresh when backend timestamps exist;
- current in-progress/error state;
- whether the displayed result is cached or computed live.

### 5.11 Network cockpit

The Network area needs two coordinated views.

#### Topology view

Nodes represent the current node and known peers. Edge types must be visually distinct:

| Edge | Direction | Meaning |
|---|---|---|
| Transport | usually current session/bidirectional display | active libp2p connectivity |
| Subscription | peer/topic relationship | passive interest in collection/document updates |
| Replicator | outbound arrow | configured push from this node to a peer |
| One-shot sync | temporary directional activity | requested synchronization operation |

Selecting an edge opens its exact configuration and evidence. A graph should default to direct peers and expand on demand; large networks need list and matrix alternatives.

#### Collection × peer matrix

This is often more actionable than a graph:

| Collection | Peer | Connected | Our interest | Outbound replicator | Last sync | Auth | Schema | Keys | Convergence |
|---|---|---:|---|---|---|---|---|---|---|

Many rightmost cells require new backend observability. Until then, display **unknown**, not inferred success.

#### Peer detail

Show:

- PeerID and addresses;
- current connection state;
- subscription topics;
- outbound replicators;
- recent one-shot sync attempts;
- relevant failures;
- allowed actions: connect, disconnect, subscribe/unsubscribe, add/remove replicator, sync;
- generated CLI/API command.

#### Missing-data diagnostic

The signature support workflow should be a guided check:

```mermaid
flowchart TD
    A[Expected document is not visible] --> B{Query includes soft-deleted?}
    B -- No --> B1[Check deleted state]
    B -- Yes --> C{Actor can read it?}
    C -- No --> C1[Show authorization evidence or unknown]
    C -- Yes --> D{Blocks/current heads present?}
    D -- No --> E{Transport connected?}
    E -- No --> E1[Connect or inspect address/error]
    E -- Yes --> F{Subscription, replicator, or sync configured?}
    F -- No --> F1[Choose intended movement mechanism]
    F -- Yes --> G{Remote authorization permits transfer?}
    G -- No --> G1[Open Access Lab]
    G -- Yes --> H{Schema/Lens available?}
    H -- No --> H1[Fetch/register version or migration]
    H -- Yes --> I{Encryption key available?}
    I -- No --> I1[Inspect key request and identity]
    I -- Yes --> J[Inspect merge/action/event failure]
```

The GUI can initially run only the checks exposed by the API and explicitly mark the rest as unavailable. The flow also defines a backend observability roadmap.

### 5.12 Access Lab

Access control needs its own product surface because permission errors can otherwise look like missing data or broken sync.

#### Policy studio

- policy list and source;
- syntax-aware editor for resources, relations, permissions, and `manages`;
- validation;
- relationship/permission graph;
- attached collections;
- diff before update;
- exact policy ID and origin, including SourceHub-backed policies.

#### Relationship explorer

For a selected document:

- actors and relations;
- inherited/effective permissions when calculable;
- wildcard relationships;
- add/delete relationship actions;
- generated command;
- warnings for owner/manager constraints.

#### Access simulator

Inputs:

- actor identity;
- node identity where relevant;
- collection/document;
- operation: read, update, delete, sync, manage, key request;
- hypothetical relationship changes, optional.

Output:

- allow, deny, or indeterminate;
- policy and resource selected;
- relations traversed;
- permission expression trace;
- NAC/DAC boundary;
- key availability as a separate result;
- the exact simulated request.

This requires backend support. Client-side reimplementation of the authorization engine would risk drift and should not be treated as authoritative.

### 5.13 Operations center

The Operations area should collect background work and exceptional node actions.

#### Action center

Display:

- action type;
- collection and subject;
- in-progress/errored/completed;
- error reason;
- timestamps/progress only when the backend supplies them;
- link to affected index/view/collection;
- retry action when safe and defined.

#### Transaction tray

Available globally and expanded here:

- transaction ID;
- read-only/read-write;
- start and expiry/TTL;
- requests executed in the transaction;
- commit/discard;
- expired/unknown state;
- no silent reuse across node or identity changes.

#### Safety center

Provide distinct workflows:

| Operation | User-facing verb | Scope | Propagates? | History/recovery message |
|---|---|---|---|---|
| Document delete | Soft delete document | one logical document | yes, as a mutation | history remains; hidden by default |
| Collection truncate | Erase local collection state | one collection on this node | no | permanent locally; may be re-obtained only if another authorized source retains it |
| Collection/version delete | Remove collection definition/version | specified metadata | depends on operation semantics | requires empty/valid state; show exact target |
| Node purge | Purge development node | persisted node data | no direct propagation | development-only and destructive |
| Transaction discard | Discard transaction | uncommitted transaction | no | staged effects are abandoned |

Critical operations should require:

- exact target preview;
- typed confirmation using the collection/node label;
- actor identity;
- a local/propagated badge;
- recoverability statement;
- acknowledgement of partial/nontransactional behavior where applicable.

### 5.14 History & Verify global workspace

The document inspector handles one document. The global workspace supports:

- search by CID, DocID, collection ID, or version ID;
- batch signature verification;
- branchable collection history;
- compare selected head sets;
- locate a commit's owning collection/document;
- inspect missing dependencies;
- export verification receipts;
- cross-link to query, access, and network context.

This should be one of the product's headline features because it turns content-addressability from an implementation detail into user-visible value.

---

## 6. The interaction language

### 6.1 Recommended terms

| Internal or ambiguous term | GUI wording |
|---|---|
| height | causal height |
| delete document | soft delete document |
| truncate | erase local collection state (Truncate) |
| purge | purge development node |
| pubsub | subscription / passive interest, with “pubsub” in technical details |
| replicator | outbound replicator |
| sync | one-shot sync |
| `_C` | document composite commit (`_C`) |
| null commit field name | collection-level commit |
| head | current head; explain that several may exist |
| encrypted but unavailable | ciphertext present; key unavailable |
| no policy evidence | access unknown, not denied |
| index building | building; query may still scan |
| placeholder collection version | schema pending / placeholder version |

### 6.2 Status semantics

Status colors should not carry meaning alone. Use icon, label, and short evidence:

- **Healthy:** evidence establishes the desired state.
- **In progress:** an operation is known to be active.
- **Attention:** a known failure or expiring condition.
- **Unknown:** the API cannot establish the state.
- **Disabled:** capability intentionally unavailable.
- **Not applicable:** concept does not apply.

“Unknown” must remain visually different from “failed.”

### 6.3 Graph usage

Use graphs for:

- document/collection causal history;
- collection relationships;
- schema-version lineage;
- policy relations and evaluation;
- direct peer topology.

Use tables for:

- documents;
- indexes;
- collection × peer state;
- action lists;
- relationship assignments;
- commit search results.

Use a linear flow for:

- mutations;
- migrations;
- view pipelines;
- missing-data diagnosis;
- destructive confirmations.

This avoids the common mistake of representing every complex system as a force-directed network.

---

## 7. API feasibility and gaps

### 7.1 What can be built on the current public surface

The inspected HTTP/OpenAPI and DQL interfaces already support a substantial first release:

| Product capability | Current building blocks |
|---|---|
| Connect and health | health check, OpenAPI document, sanitized node options/identity |
| Collection browser | list/get/add/patch/delete collections and versions |
| Document browser/forms | collection document CRUD/filter endpoints and DQL |
| Query workbench | GraphQL/DQL endpoint, variables, subscriptions, explain |
| History basics | commit queries, CID/time-travel reads, `_version` |
| Index operations | regular and encrypted index endpoints, action state |
| P2P configuration | peer info, connect/disconnect, pubsub, replicators, sync |
| Views and Lenses | view and Lens endpoints |
| Transactions | create/commit/discard with `x-defradb-tx` |
| Operations | actions, truncate, backup, development purge |
| Verification | block-signature verification |
| Code generation | OpenAPI plus known DQL/CLI forms |

The MVP does not need to wait for a complete observability platform.

### 7.2 Highest-priority backend additions

#### P0: required to avoid misleading UX

1. **Versioned capability/status document**
   - server version and API contract version;
   - enabled subsystems;
   - safe configuration facts;
   - supported DQL/extensions;
   - limits such as transaction TTL;
   - no secrets.

2. **Authoritative identity context**
   - “who am I” response;
   - token subject, audience validity, and expiry;
   - node identity and applicable ACP mode;
   - never return private key material.

3. **Access inspection and simulation**
   - read/list policy definitions visible to the actor;
   - list relationships within authorization bounds;
   - check a concrete operation;
   - return an evaluation trace;
   - keep DAC, NAC, and key availability separate.

4. **Stable commit decoding and resolution explanation**
   - decoded CRDT delta;
   - commit layer;
   - dependency completeness;
   - signature state;
   - “why this value materialized” evidence;
   - alternatively, a versioned browser-safe codec library with identical semantics.

5. **Synchronization job/result contract**
   - operation ID;
   - target peer/scope;
   - started/completed/error;
   - counts or phases when knowable;
   - explicit “progress unavailable” otherwise.

#### P1: turns the GUI into an operational tool

6. **Authorized event stream**
   - update and merge lifecycle;
   - peer/topic changes;
   - replicator and sync results;
   - action changes;
   - schema/version changes;
   - server-side filtering and ACP enforcement;
   - resumable cursor if feasible.

7. **Richer action execution**
   - durable execution ID;
   - created/started/finished timestamps;
   - phase or progress when measurable;
   - history, not only unfinished actions;
   - cancellation only for actions that can be safely cancelled;
   - retry semantics.

8. **Per-collection/per-peer synchronization evidence**
   - known remote version/head summary;
   - last successful exchange;
   - configured versus active relationship;
   - authorization/key/schema blockers;
   - avoid a single unqualified “synced” Boolean.

9. **Safe statistics**
   - document counts with deleted-state definition;
   - block/head counts;
   - collection/index size where meaningful;
   - query latency/scan metrics;
   - permission-aware and cost-bounded endpoints.

10. **Schema and migration dry-run**
    - validate patch;
    - calculate version diff;
    - preview Lens on sampled/provided documents;
    - report failures and data loss;
    - no activation.

#### P2: enables fleet and team workflows

11. metrics/log streaming with redaction and authorization;
12. remote-state comparison/proof exchange;
13. saved-query and shared-workspace metadata API;
14. alert definitions and durable audit records;
15. offline proof-bundle creation and verification.

### 7.3 Security requirements for new introspection APIs

Observability can leak as much as ordinary reads. New APIs must not reveal:

- that an unauthorized document exists;
- its CIDs, field names, history depth, or peer location;
- policy relationships the actor cannot inspect;
- encrypted plaintext or keys;
- tokens, private keys, KMS secrets, or sensitive node configuration;
- query literals in logs without explicit redaction rules.

Where full evidence is not authorized, return a typed **insufficient visibility** state rather than a side-channel-rich error.

### 7.4 Capability-driven UI

Every workspace should be driven by discovered capability, not version-string conditionals alone:

```json
{
  "apiVersion": "...",
  "features": {
    "p2p": true,
    "dac": "sourcehub",
    "nac": "enabled",
    "signing": true,
    "documentEncryption": true,
    "searchableEncryption": true,
    "views": true,
    "lenses": true,
    "actions": true,
    "developmentOperations": false
  }
}
```

This JSON is illustrative, not a current response contract.

Unsupported features should be hidden only when they are irrelevant. When their absence explains a result, show them as disabled with the reason.

---

## 8. Frontend and deployment architecture

### 8.1 Recommendation

Evolve `defradb-explorer` into a single TypeScript application with two runtime modes:

1. **Embedded mode**
   - served as static assets by the node;
   - same-origin API access;
   - exact node/version coupling;
   - default and preferred deployment.

2. **Hosted direct-connect mode**
   - static application hosted by Source;
   - browser connects directly to the user-supplied node;
   - explicit CORS, TLS, audience, and token diagnostics;
   - Source's host does not proxy the user's data or credentials.

An optional desktop wrapper should be considered later only if users need:

- local node process lifecycle;
- filesystem-native backup/import workflows;
- OS keychain storage;
- secure local identity signing;
- local log access.

A desktop shell is not necessary to validate the core product.

### 8.2 Suggested client layers

```text
Presentation
  workspace routes, tables, inspectors, graphs, forms

Domain model
  node context, identity, collection/version, document,
  commit DAG, policy decision, peer edge, action

API adapters
  generated OpenAPI client
  DQL client + schema introspection
  SSE/event client
  versioned block/commit decoder

Local application state
  identity-aware request cache
  saved queries/layout/preferences
  transaction tray
  ephemeral drafts
```

Do not let raw endpoint responses become the UI's domain model. A typed domain layer is needed to preserve distinctions such as edge type, trust status, unknown state, and local versus global properties.

### 8.3 Browser storage and credentials

Defaults:

- keep bearer tokens in memory or session-scoped storage;
- never put tokens in URLs;
- do not persist tokens to local storage without an explicit opt-in and clear risk statement;
- never request a node private key in a hosted web application;
- use short-lived tokens and show expiry;
- redact tokens/authorization headers from history, error reports, telemetry, and copied snippets;
- partition caches by node endpoint and identity;
- clear sensitive cached results when identity changes;
- save queries locally without saved authorization headers by default.

Embedded mode can later integrate a safe node-mediated signing flow. It should still avoid exposing private key bytes to JavaScript.

### 8.4 Direct-connect diagnostics

Hosted mode will fail in ways that look like database failures. The connection wizard should distinguish:

- DNS/host unreachable;
- TLS/certificate error;
- CORS rejection;
- token missing/expired;
- token audience mismatch;
- API version incompatible;
- feature disabled;
- node healthy but requested collection unauthorized.

The wizard should produce a copyable diagnostic report with secrets removed.

### 8.5 Performance considerations

- paginate and virtualize document/commit tables;
- depth-limit and incrementally expand causal graphs;
- avoid fetching full document histories on list pages;
- debounce schema-aware filter previews;
- cancel stale requests on node/identity changes;
- treat execute-explain and full scans as potentially expensive;
- stream subscriptions and events into bounded buffers;
- store graph layout separately from authoritative data;
- lazy-load advanced workspaces, not security context;
- make large JSON and block payloads opt-in.

### 8.6 Accessibility and design

The product is dense, but it should not require tiny text or color-only graphs:

- keyboard-operable query tabs, inspectors, tables, and graph selection;
- list/table alternatives to topology and DAG graphs;
- minimum readable type and touch targets;
- high-contrast status labels;
- patterns/shapes plus color for edge and trust types;
- screen-reader summaries of graphs;
- reduced-motion mode;
- persistent focus and error summaries after form submission;
- copyable IDs with full values available to assistive technology.

The visual direction should feel like a precise engineering instrument: calm surfaces, strong hierarchy, and selective color for state. “Web3 neon graph” aesthetics would reduce clarity and trust.

---

## 9. Safety model

### 9.1 Mutation review

Before a meaningful mutation, show a compact review of:

- actor;
- node;
- target and collection version;
- operation;
- fields changed;
- encryption/signing/embedding behavior;
- transaction membership;
- likely propagation mechanism;
- generated request.

For ordinary edits this can be inline and fast. It should not turn every keystroke into a ceremony.

### 9.2 Destructive-action tiers

#### Tier 1: ordinary and historically retained

Examples: document edit, soft delete.

- show before/after;
- confirm target;
- explain that a new commit is created;
- allow normal undo only by creating a compensating mutation.

#### Tier 2: operationally significant

Examples: set active schema version, drop an index, commit a transaction, remove a replicator.

- impact summary;
- affected queries/operations where knowable;
- explicit confirm;
- link to resulting action.

#### Tier 3: critical or irrecoverable locally

Examples: truncate, purge, destructive collection removal.

- dedicated confirmation page;
- exact node and collection;
- type target label;
- local versus propagated badge;
- transactional/partial-failure warning;
- recovery prerequisites;
- no preselected confirmation;
- no bulk critical operation in the MVP.

### 9.3 Read-only mode

Offer a global read-only switch that:

- removes or disables mutation controls;
- prevents executing DQL mutations;
- prevents operations, policy changes, and P2P configuration writes;
- can be locked by deployment configuration;
- remains visibly active.

This is useful for production observation, demos, support sessions, and hosted Explorer use.

---

## 10. Delivery plan

The phases below are outcome-based. Calendar estimates should follow user testing and backend staffing rather than being embedded as promises.

### Phase 0: contracts and prototypes

Goals:

- define a versioned capability document;
- define the frontend domain model;
- prototype document inspector, causal graph, and network edge legend against fixtures;
- test terminology with users;
- establish security/redaction rules;
- record task baselines using current CLI/Explorer.

Exit criteria:

- users correctly distinguish soft delete/truncate/purge;
- users correctly distinguish connection/subscription/replicator/sync;
- users can explain multiple heads and causal height from the prototype;
- API gaps have owners and versioned contracts.

### Phase 1: Explorer becomes a credible development studio

Ship:

- node connection/onboarding;
- persistent node/identity/capability context;
- collection and document browser;
- schema-generated create/edit forms;
- DQL workbench with variables, history, result modes, subscriptions, and explain;
- collection model view;
- regular and encrypted index management;
- peer/replicator/subscription configuration in list form;
- transaction tray;
- action center;
- safety terminology and confirmations;
- request/code export.

This phase provides immediate value even before all unique observability endpoints exist.

### Phase 2: DefraDB differentiation

Ship:

- document/collection causal DAG;
- commit decoder and inspector;
- time-travel/state comparison;
- signature verification and proof receipt;
- **Why this value?** CRDT explanation;
- network topology plus collection × peer matrix;
- missing-data diagnostic;
- authorized live event stream;
- sync job status.

This is the phase that makes the product meaningfully different from other database GUIs.

### Phase 3: governance and evolution

Ship:

- policy studio;
- relationship explorer;
- authoritative access simulator and trace;
- schema-version lineage and diff;
- patch/Lens dry-run;
- view pipeline and materialization diagnostics;
- richer action history and operational statistics.

### Phase 4: fleet and collaboration

Candidates:

- multi-node saved environments;
- authorized remote head comparison;
- fleet readiness and drift;
- shared queries and diagnostic reports;
- alerts;
- offline proof bundles;
- desktop shell;
- carefully bounded natural-language assistance.

Do not begin this phase by building a centralized cloud control plane that is required for basic administration.

---

## 11. MVP priorities

### Must have

- connect to embedded or remote node;
- persistent node, identity, capability, and transaction context;
- browse collections and versions;
- browse/create/edit/soft-delete documents with typed forms;
- table/document/JSON modes;
- DQL editor, variables, results, subscriptions, and explain;
- inspect a document's current heads and commit DAG;
- inspect and verify a commit/signature;
- manage and understand indexes;
- list/connect/disconnect peers;
- manage subscriptions and outbound replicators as distinct objects;
- launch one-shot sync with truthful status;
- view actions and failures;
- copy reproducible commands;
- high-safety truncate/purge workflows;
- clear unknown/disabled/not-authorized states.

### Should have

- compare two CIDs/head sets;
- schema relationship diagram;
- schema-version lineage/diff;
- Lens migration preview;
- view pipeline;
- collection × peer matrix;
- guided missing-data diagnosis;
- policy/relationship inspection;
- access simulation;
- proof receipt export;
- read-only deployment mode.

### Later

- multi-node fleet administration;
- team-synced saved workspaces;
- full metrics/log observability;
- automated anomaly detection;
- generalized index advisor;
- desktop node lifecycle;
- natural-language query/policy generation;
- geographic peer maps;
- plugin marketplace.

---

## 12. What not to build

1. **A CRUD wrapper as the final product.** It would reproduce only the least differentiated part of DefraDB.
2. **A giant always-on peer graph.** It becomes visual noise and confuses connectivity with data movement.
3. **A manual “resolve conflict” editor.** It misrepresents CRDT convergence and tempts history rewriting.
4. **A fake chronological history.** Causal height and arrival time are not trustworthy commit timestamps.
5. **A universal green “synced” badge.** Convergence needs a defined scope and evidence.
6. **An opaque AI query box as the primary interface.** Exact DQL, identity, and scope must remain visible.
7. **A browser private-key vault.** Hosted mode should not receive raw node/identity keys.
8. **A flat page for every API command.** Organize by user jobs and context, not endpoint inventory.
9. **Dashboard metrics without decisions.** Counts and charts should link to evidence and action.
10. **Client-side authorization reimplementation presented as authoritative.** Simulation belongs in the authorization engine.
11. **Optimistic percentages for indeterminate background actions.** Show known phases or indeterminate progress.
12. **A mandatory SaaS dependency.** The embedded local UI must remain complete.

---

## 13. Success measures

### Activation

- median time from opening Studio to a successful authenticated query;
- median time to create a collection and first document;
- percentage of new users who correctly identify their active node and identity;
- percentage of common development tasks completed without consulting CLI documentation.

### Comprehension and trust

- success rate identifying why a document is missing;
- success rate distinguishing four P2P relationship types;
- success rate explaining why a field has its current value;
- time to locate and verify a document at a CID;
- percentage of users who correctly interpret unsigned, invalid, and unknown signatures.

### Operations

- time to identify a failed index/action;
- reduction in full scans after explain-to-index workflow;
- time to diagnose token/CORS/audience failures;
- time to establish intended replication for one collection;
- percentage of destructive actions abandoned after impact preview when the target was wrong.

### Safety

- accidental truncate/purge incidents;
- mutations made under the wrong node or identity;
- secrets appearing in copied diagnostics, URLs, logs, or saved queries;
- incorrect “synced” or “authorized” claims produced by the UI;
- access-introspection leakage reports.

### Product differentiation

- use of History & Verify after ordinary document inspection;
- proof receipts exported;
- **Why this value?** explanations viewed;
- missing-data diagnostics resolved without backend developer intervention;
- active use of the collection × peer matrix and Access Lab.

---

## 14. Key product risks and mitigations

| Risk | Why it matters | Mitigation |
|---|---|---|
| The UI exposes internals without teaching them | Users see CIDs and CRDTs as noise | progressive disclosure, plain-language labels, evidence-linked help |
| The UI claims states the API cannot prove | False confidence is worse than no GUI | typed unknown states, capability discovery, observability APIs |
| Graphs fail at scale | histories/topologies become unreadable | bounded depth, filtering, virtualization, table alternatives |
| Authorization introspection leaks data | policies/history can reveal existence | server-authoritative ACP enforcement and insufficient-visibility responses |
| Hosted mode mishandles credentials | tokens/keys expose sensitive nodes | direct connect, in-memory/session tokens, redaction, no raw private keys |
| Frontend duplicates database semantics | decoder/policy behavior drifts | versioned shared codecs/contracts; authoritative server explanations |
| Too many personas create a dense product | novice and operator needs conflict | job-based navigation, simple defaults, system-details mode |
| Existing Explorer migration stalls delivery | rewrite pressure consumes roadmap | incremental shell/workbench upgrades, then differentiated inspectors |
| Local and global properties are confused | users expect indexes/migrations to replicate | explicit local/shared badges at every change |
| Destructive semantics remain ambiguous | local erasure and soft deletion differ radically | consistent terminology and tiered confirmations |

---

## 15. Decisions to make before implementation

These are product decisions, not reasons to delay the basic work:

1. Is **Defra Studio** the product name, or should Explorer remain the public name with a broader scope?
2. Which identities may enumerate policies and relationships, and what redacted form is safe?
3. What constitutes evidence for “converged” at document and branchable-collection scope?
4. Should commit decoding live in a browser-safe shared package or a server endpoint?
5. Which event types can be safely exposed, filtered, and resumed?
6. Can transaction TTL/expiry be read authoritatively by the client?
7. What safe version/capability contract should replace frontend feature guessing?
8. How should proof bundles package blocks while respecting ACP and encryption?
9. Can materialized views become actor-independent, or must the UI permanently model refresh identity?
10. Which operations can be safely retried or cancelled?
11. Should embedded Studio be enabled by default in production builds?
12. What telemetry, if any, is acceptable for a local-first privacy-oriented tool?

---

## 16. Recommended next actions

1. **Adopt the product thesis:** Explorer evolves into a trust-aware local-first database studio.
2. **Define the frontend domain language:** especially causal time, trust states, edge types, local/shared scope, and destructive semantics.
3. **Specify the capability, identity, commit-explanation, access-simulation, event, and sync-job contracts.**
4. **Prototype three signature workflows before broad implementation:**
   - inspect a document and explain its current value;
   - diagnose why it did not arrive from a peer;
   - simulate whether an identity can read/update it.
5. **Upgrade the existing workbench and browser in parallel with backend observability,** so value ships incrementally.
6. **Instrument the current CLI/Explorer task baselines** and evaluate the new prototypes with real DefraDB users.
7. **Treat truthful unknown states and safety copy as release criteria,** not final polish.

If only one idea from this document is retained, it should be this:

> DefraDB's GUI should make data, causality, authority, and replication understandable as one system without pretending they are one state.

---

## Appendix A: conceptual object model

```mermaid
flowchart TD
    NODE[Node] --> NID[Node identity / NAC]
    NODE --> COLS[Collections]
    NODE --> PEERS[Peers]
    NODE --> ACTIONS[Actions]
    NODE --> TXNS[Transactions]

    COLS --> COL[Stable collection ID]
    COL --> VERS[Immutable versions]
    VERS --> ACTIVE[One active version]
    VERS --> FIELDS[Fields + CRDTs]
    VERS --> RELS[Relationships]
    VERS --> INDEX[Local indexes]
    VERS --> EINDEX[Encrypted indexes]
    VERS --> POLICY[Policy attachment]
    VERS --> VIEW[View definition]
    VERS --> LENS[Lens migrations]

    COL --> DOCS[Documents]
    DOCS --> DOC[DocID]
    DOC --> HEADS[Current head or heads]
    DOC --> DCOMM[Document composite commits]
    DCOMM --> FCOMM[Field CRDT commits]
    COL --> CCOMM[Optional branchable collection commits]
    CCOMM --> DCOMM

    FCOMM --> SIG[Optional signature]
    FCOMM --> ENC[Optional encryption link]

    PEERS --> CONN[Transport connections]
    PEERS --> SUB[Subscriptions]
    PEERS --> REPL[Outbound replicators]
    PEERS --> SYNC[One-shot sync]
```

## Appendix B: current surface inventory

This is a product-oriented inventory, not an exhaustive API reference.

| Area | Current surface |
|---|---|
| Node | health, identity, sanitized options, development purge, debug/verification utilities |
| Collections | add, describe/list, patch/version, activate/default, delete, migrations |
| Documents | create, get/filter, update, soft delete, truncate collection, encrypted/signing options |
| DQL | typed query/mutation, filters, relations, aggregates, group/order/page, subscriptions |
| History | commit query, depth/filter/page, CID reads, current versions/heads |
| Query planning | simple explain, execute explain |
| Indexes | create/list/delete regular indexes; lifecycle actions |
| Searchable encryption | create/delete encrypted equality index |
| P2P | peer info, active peers, connect/disconnect, pubsub, replicators, document/version/branchable sync |
| ACP | add policy, add/delete document relationship; node access configuration in the underlying client |
| Views | create/query-backed materialized or computed collections; refresh |
| Lenses | register and use schema/data transformations |
| Transactions | start, commit, discard, transaction header |
| Actions | list unfinished/in-progress/error execution state |
| Backup | development/operational backup endpoints |
| Embeddings | schema-configured vector generation and similarity query support |

## Appendix C: research sources

### DefraDB and Source

- [DefraDB documentation and Explorer quick start](https://docs.source.network/defradb/)
- [DefraDB explain queries](https://docs.source.network/defradb/guides/explain-queries/)
- [SourceHub documentation](https://docs.source.network/sourcehub/)
- [SourceHub policy creation and relationship-based DSL](https://docs.source.network/sourcehub/getting-started/create-a-policy)

### Database and infrastructure GUIs

- [MongoDB Compass features](https://www.mongodb.com/products/tools/compass/features)
- [MongoDB Compass document views](https://www.mongodb.com/docs/compass/documents/view/)
- [MongoDB Compass schema analysis](https://www.mongodb.com/docs/compass/schema/)
- [Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)
- [pgAdmin Query Tool](https://www.pgadmin.org/docs/pgadmin4/development/query_tool.html)
- [pgAdmin ERD Tool](https://www.pgadmin.org/docs/pgadmin4/9.2/erd_tool.html)
- [pgAdmin Schema Diff](https://www.pgadmin.org/docs/pgadmin4/6.21/schema_diff.html)
- [Couchbase Query Workbench](https://docs.couchbase.com/server/current/tools/query-workbench.html)
- [Neo4j Bloom overview](https://neo4j.com/docs/bloom-user-guide/current/about-bloom/)
- [Neo4j Bloom visual tour](https://neo4j.com/docs/bloom-user-guide/current/bloom-visual-tour/bloom-overview/)
- [Supabase Table Editor](https://supabase.com/docs/guides/database/tables)
- [Firebase Rules Playground](https://firebase.google.com/docs/rules/simulator)
- [Firebase Emulator security-rule tracing](https://firebase.google.com/docs/firestore/security/test-rules-emulator)
- [IPFS Desktop](https://docs.ipfs.tech/install/ipfs-desktop/)
- [CouchDB Fauxton tour](https://docs.couchdb.org/en/stable/intro/tour.html)
- [GitHub Desktop history](https://docs.github.com/en/desktop/making-changes-in-a-branch/viewing-the-branch-history-in-github-desktop)
- [Docker Desktop container operations](https://docs.docker.com/desktop/use-desktop/container/)
