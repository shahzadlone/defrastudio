# Schema, versions, Lens migrations, views, and indexes

## 1. Contract

- Status: source-backed R00 product contract.
- Evidence date: 2026-08-02.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Scope: collection identity, SDL, fields/relations, JSON Patch, versions,
  activation/deletion, Lenses, migration execution, views, indexes,
  embeddings, node comparison, and safety.
- Product implementation status: specified, not implemented.

This document owns schema and migration semantics. The product summary is in
[STUDIO.md](../../STUDIO.md). History integration is in
[HISTORY_AND_TIME_TRAVEL.md](HISTORY_AND_TIME_TRAVEL.md).

## 2. Foundational model: identity versus overlay

A DefraDB collection `VersionID` is not a hash of every property returned in a
collection description.

### 2.1 Globally content-addressed identity

The current collection-definition block includes:

- collection name;
- view query selection;
- view query-transform CID;
- links to global field-definition blocks.

A global/primary field block includes:

- field name;
- scalar kind, target CollectionID, or collection-set relative ID;
- CRDT/scalar type.

Previous-version lineage is represented through globally shareable collection
block links.

### 2.2 Node-local operational overlay

The same VersionID can carry different observed behavior on different nodes
because these properties are node-local or derived overlays at the audited
revision:

- active/inactive state;
- secondary relation fields and relation metadata;
- primary-side designation and hidden relation detail;
- materialized/live state;
- branchable flag;
- ordinary migration-edge transform CID;
- policy binding;
- standard and encrypted indexes;
- defaults and size constraints;
- embedding configuration;
- placeholder, embedded-only and other derived flags.

A view query transform is different from an ordinary migration-edge transform:
the view transform participates in the global view definition; ordinary
migration transforms are local edge overlays.

### 2.3 Product rule

Every collection/version inspector has two permanent sections:

1. **Global schema identity**;
2. **This node's operational configuration**.

Equal VersionIDs do not imply equal active state, migration behavior, access,
indexing, embeddings, view cache or relation overlays. Cross-node comparison
shows both layers and attaches node/actor/freshness to each observation.

The change planner labels every proposed field as:

- creates a new global CID;
- changes local overlay only;
- derived on this node;
- unknown for this build.

## 3. Collection identity and public state

A current collection version can expose:

- `Name`;
- immutable `VersionID`;
- stable `CollectionID`;
- optional deterministic `CollectionSet`;
- optional view `Query`;
- optional `PreviousVersion`;
- fields;
- standard/encrypted indexes;
- policy;
- active, materialized, branchable, embedded-only and placeholder flags;
- vector embeddings.

The public `PreviousVersion.SourceCollectionID` field actually contains a
source collection **version** ID. Product copy calls it **Previous VersionID**
and retains the raw API name only in technical detail.

### 3.1 Stable and version identity

- `CollectionID` groups versions of one logical collection.
- `VersionID` identifies one global content-derived schema definition.
- `CollectionSetID` groups circular primary dependencies with deterministic
  relative IDs.
- `FieldID` exists for globally encoded fields; secondary virtual relation
  fields may not have one.

These identifiers have distinct branded types and copy actions.

### 3.2 Active version

Exactly one version of a stable CollectionID can be active on one node.
Activation is node-local and changes name-based query/collection resolution.
New versions received through P2P sync arrive inactive.

Changing active version can trigger index rebuilding when migration history is
reachable. Review shows:

- current and target VersionIDs;
- local-node scope;
- version branch movement;
- reverse/forward Lens stages;
- indexes/actions that can rebuild;
- known peer drift;
- open transactions/workspaces bound to the old active schema.

DefraStudio never calls it the network's active version.

### 3.3 Version history shape

Every destination version has at most one previous version. A source can have
several child versions. History is therefore a rooted tree or forest:

- linear upgrades;
- forks;
- activation of either branch;
- sibling traversal by reversing to the lowest common ancestor, then moving
  forward.

There is no merge-version model and no alternate path chooser. A connected
source/target pair has one structural route.

## 4. Placeholder, orphan, and embedded-only definitions

### Placeholders

Setting a migration before source or destination definitions are known creates
placeholder versions. Arrival of the real definition upgrades the placeholder
and may rebuild active indexes.

### Orphans

An unknown source uses an orphan collection identity and cannot be queried.
Current migration APIs can accept some arbitrary unknown strings even though
later P2P paths parse CIDs. The form recommends a valid CID and marks a
non-CID expert value as cross-runtime unsafe rather than normalizing it away.

### Embedded-only

Current source derives embedded-only definitions from SDL interfaces. They
support nested/view shapes but cannot be queried as root collections. The UI
does not rely on stale `@embed` guidance unless a selected node schema exposes
it.

## 5. Current SDL surface

### Object directives

- `@policy(id, resource)`;
- `@index(name, unique, direction, includes)`;
- `@materialized(if)`;
- `@branchable(if)`.

### Field directives

- `@default(value)`;
- `@crdt(type)`;
- `@constraints(size)`;
- `@embedding(provider, model, url, fields, template)`;
- `@encryptedIndex(type = "equality")`;
- `@primary`;
- `@relation(name)`;
- field-level `@index`.

Query-only `@exhaustive` and query/mutation `@explain` belong to the DQL
workbench, not the schema modeler.

### Guided collection/schema composer

The structured composer exposes every selected-contract option above through
typed controls while keeping schema SDL live and editable. Query-only DQL
examples remain in the query workbench. Fields cover
name, scalar/relation target, list/nullability, CRDT, default, constraints,
primary/inverse relation, object/field indexes, encrypted index, embedding,
materialized/view, branchable, and policy-draft binding. Each option has a
focusable/clickable/hoverable `?` explaining its generated directive, global
identity versus node-local overlay status, mutability, runtime support, common
error, and migration consequence.

The composer never hides an unsupported source construct. Switching a control
updates the lossless AST and source without dispatch. A referenced policy draft
is resolved/added and its returned policy ID/resource/backend verified before a
separate collection command review; policy and collection writes are never
presented as atomic. Relations generate both sides and show cardinality,
primary storage, hidden ID/index effects, and required migration work before
source changes.

### 5.1 Materialized and branchable

- Materialized defaults true.
- Multiple materialized or branchable directives combine with OR behavior.
- `@materialized(if: false)` is meaningful for views; ordinary collections
  must be materialized.
- Branchable is immutable after creation in current validation.
- Branchable itself is a node-local overlay even though its data commits can
  form a collection-level DAG.

### 5.2 Scalars and lists

Current schema parsing covers Boolean, Int, Float/Float64, Float32, DateTime,
String, Blob, JSON, arrays and relations. Nested lists are unsupported. The
outer-non-null list form needs runtime capability tests before the structured
editor offers it.

The generated query schema adds `_docID` and orders fields independently of
authoring order. Source order and generated query order remain distinct.

### 5.3 CRDT validation

Ordinary fields accept LWW, positive counter and positive-negative counter.
Counter CRDTs apply only to nullable Int, Float32 or Float64 fields. Internal
object/composite kinds are not user field choices.

Counter warnings:

- integer overflow wraps;
- floating overflow produces no change;
- accumulated counters cannot have standard indexes.

### 5.4 Defaults

Defaults apply on document creation, are scalar-only, require one non-null
value, and have no runtime effect on view output. DateTime supports node-
evaluated `UTC_NOW`.

### 5.5 Size constraints

`@constraints(size: N)` means exact array length when `N != 0`:

- zero currently means no constraint, not an exact empty array;
- negative values are rejected by DefraStudio even if parsing accepts them;
- constraints have no effect on views;
- materialized view arrays have a known numeric subtype fidelity caveat.

## 6. Relation model

### 6.1 Stored and virtual sides

A scalar relation creates:

- a visible relation field;
- a hidden `_<field>ID` DocID field.

An array relation does not create that hidden field. The primary side stores
the foreign identifier; secondary relation fields are virtual/local.

### 6.2 Primary selection

- A one-sided scalar relation is automatically primary.
- The scalar side of one-to-many is primary.
- `@primary` selects the storing side in one-to-one.
- Paired relations need exactly one primary side.
- The primary hidden ID needs a unique index, automatically created unless a
  conflicting non-unique index exists.

### 6.3 Circular relationships

Circular primary dependencies use a deterministic CollectionSetID and per-
collection relative IDs.

### 6.4 Visualization

The exact relation table and synchronized graph show:

- cardinality;
- query direction;
- primary/storage direction;
- visible relation field;
- hidden ID field;
- relation name;
- automatic unique index;
- global versus local field status;
- collection-set boundary;
- unresolved/placeholder targets.

A query edge direction and storage arrow use separate labels. The graph does
not infer relational constraints beyond current schema evidence.

## 7. Structured editor and lossless SDL

Structured and raw SDL modes share one AST. The structured editor supports
every current directive and preserves unknown future directives as source-
backed blocks. Switching views cannot drop:

- descriptions/comments;
- directive order/arguments;
- relation names/primary annotations;
- nullability/list form;
- view/interface definitions;
- unrecognized valid constructs.

Every field has a focusable `?` explanation for identity layer, CRDT, relation
storage, defaults/constraints, branchability, materialization, policy,
encryption and embeddings where the label is insufficient.

## 8. JSON Patch change model

Collection patching uses RFC 6902 JSON Patch. Supported operations are:

- `add`;
- `remove`;
- `replace`;
- `move`;
- `copy`;
- `test`.

An RFC-valid operation can still fail DefraDB model validation. For example,
moving an existing field is not allowed even if the JSON move itself is valid.

### 8.1 Engine sequence

The node:

1. decodes the complete patch;
2. applies it atomically to the version-root map;
3. resolves convenience paths;
4. decodes with unknown-field rejection;
5. adds required hidden relation-ID fields;
6. recomputes identifiers;
7. validates the complete net result;
8. commits or rejects the whole patch.

A failed `test` aborts the patch. Validation applies to the final result, not
each intermediate operation.

### 8.2 Convenience paths and drift

Current convenience paths can accept:

- active collection name where VersionID is expected;
- field name where array index is expected;
- string or numeric FieldKind.

The planner displays:

- author patch;
- fully resolved patch;
- current name-to-VersionID/field-index mapping;
- before/after descriptions;
- generated IDs;
- local overlay changes;
- time/node/actor of resolution.

A name-based patch is re-resolved immediately before apply. If the active
version changed, execution returns stale context and requires new review.

## 9. Compatibility rules

Current validation includes:

- patch cannot create a new stable collection; use Add Collection;
- CollectionID and VersionID are immutable;
- names are immutable, non-empty and unique;
- existing fields cannot be removed, mutated or moved;
- only new nullable fields can be added to an existing collection;
- source edges cannot be added/removed through ordinary patching;
- previous source version cannot be redirected;
- source transform may be replaced or removed;
- standard indexes use dedicated APIs rather than generic patch;
- encrypted indexes use dedicated APIs;
- policy cannot be mutated;
- branchable cannot be toggled;
- only one active version per stable CollectionID;
- relation pairs must resolve except supported view/embedded cases;
- paired relations need exactly one primary side;
- ordinary collection cannot become live/non-materialized;
- materialized view cannot have a policy;
- materialized-to-live requires an empty/truncated cache;
- view query selection/transform can create globally addressed view versions;
- embedding configuration can change as node-local overlay.

When a patch changes global identity it creates a new VersionID and defaults
active unless `IsActive:false` is specified. An optional Lens can attach to
the new version's migration edge.

The compatibility report distinguishes:

- node-enforced hard rule;
- locally proven safe/invalid;
- derived impact;
- unknown data/runtime impact;
- external integration risk.

## 10. Transactional preflight

Current explicit transactions can stage collection add/patch, activation,
Lens add/set and DQL queries. DefraStudio can:

1. open a dedicated writable preflight transaction;
2. apply the proposed schema/Lens change;
3. describe generated versions and run bounded node-backed checks;
4. show exact staged evidence;
5. always discard the preflight;
6. prepare a fresh separately reviewed production command.

Preflight is not a complete arbitrary-document migration simulator because the
node exposes no first-class Lens-against-fixture API. It also does not include
ACP side effects, which are not transactionally coupled to DefraDB.

## 11. Activation and deletion

### 11.1 Activation review

- node and actor;
- stable CollectionID;
- current and target VersionIDs;
- branch/LCA route;
- forward, inverse and identity Lens stages;
- inverse verification status;
- local active-state effect;
- index rebuild/fallback;
- open tabs/transactions and saved-query schema drift;
- known peer/version/overlay divergence.

Activating an older or sibling branch is consequential and receives a large
review surface.

### 11.2 Deletion rules

- only branch heads can be deleted;
- each version must contain no documents;
- multi-collection deletion is transactional;
- `ActiveOnly=true` scopes to active head;
- current default can delete all versions of a named collection despite stale
  comments suggesting active-only behavior.

DefraStudio never inherits the dangerous default. Scope is required:

- Delete this active head;
- Delete selected heads;
- Delete every version.

Review enumerates exact VersionIDs, children, document precondition, active
state, migration/view/index/policy references, and recovery limits.

## 12. Lens configuration and ABI

### 12.1 Pipeline model

A Lens configuration is an ordered pipeline. Each module has:

- `Path`;
- `Inverse` boolean;
- JSON-compatible `Arguments`.

`Inverse:false` calls `transform`; `Inverse:true` calls `inverse`. Arguments
are encoded and sent through `set_param`.

The module ABI expects:

- imported `lens.next`;
- exported `memory`;
- exported `alloc`;
- exported `transform`;
- optional exported `inverse`;
- exported `set_param` when arguments exist.

Collection migrations are intended to consume at most one source document per
transform. View transforms may filter, duplicate or create documents.

### 12.2 Reverse traversal

Reverse migration:

1. reverses module order;
2. toggles each module's Inverse flag.

Critical current behavior: a missing `inverse` export can be tolerated by the
runtime and degrade reverse migration to identity/pass-through rather than a
hard error.

Product rules:

- Lens CID existence does not mean reversible;
- inspect expected exports where possible;
- run forward and reverse fixtures;
- call a stage **Verified inverse** only for the tested module/runtime/hash;
- block ordinary sibling/older-branch activation when any required inverse is
  missing or unverified;
- expert override, if later allowed, states identity-pass-through risk and
  requires a separate receipt.

### 12.3 Paths and untrusted execution

Current node-side module loading accepts raw data URI, HTTP, HTTPS and file
paths. HTTP loading lacks adequate default timeout/status/size checks and reads
unbounded content. No robust fuel, execution-deadline or memory quota was found
in the runtime integration.

DefraStudio therefore:

- uses selected browser/local bytes and bounded upload/data contracts;
- does not expose arbitrary node file paths by default;
- does not expose arbitrary URL loading by default;
- treats custom path/URL as an expert hostile-input workflow;
- validates size/hash/type before upload;
- displays node-side runtime and resource-risk consequence;
- never claims sandbox/fuel/memory/deadline isolation without proof;
- requests a bounded server upload API rather than depending on large data
  URIs.

### 12.4 Content storage and CID

Module bytes are resolved and stored in content-addressed blocks at add time.
The original path need not remain available. Lens CID is deterministic from:

- actual module bytes;
- module order;
- inverse flags;
- canonically sorted arguments.

Large modules are chunked around the current default block size. Product help
must not repeat stale claims that the original module file remains required.

### 12.5 Listing cost

Current Lens listing reconstructs module paths as data URIs containing full
WASM bytes. It is a heavyweight payload API, not metadata listing.

The Lens library:

- lists only on explicit open/refresh;
- applies response/size budgets;
- lazy-decodes payloads;
- caches by node/actor/build with quota;
- avoids automatic polling;
- requests a future metadata-only endpoint for CID, sizes, hashes, exports,
  references and availability.

### 12.6 Runtime matrix

- Native generally uses Wasmtime where supported.
- Wazero is also registered and is the Android default.
- Browser/JS uses a JavaScript runtime.
- JS cannot configure Lens P2P sharing at the audited revision.
- JS collection-version sync is a no-op.

Runtime reset currently re-instantiates modules, but pool return can occur
before source reset completes. Strong cross-request isolation is not claimed
until concurrency/adversarial tests prove it for the exact runtime.

## 13. Migration graph and execution

### 13.1 Edge rules

`SetMigration` assigns one transform to a destination's previous-version edge:

- destination has at most one previous source;
- re-setting the same edge can replace its transform;
- one source can branch to several destinations;
- missing definitions create placeholders;
- identical Lens configurations produce identical CIDs;
- indexes can rebuild.

### 13.2 Route

For sibling branches:

```text
source -> inverse stages to lowest common ancestor
       -> forward stages to selected target
```

An edge without transform is identity/pass-through. Unknown document versions
can also pass unchanged. Disconnected placeholder chains can be ignored by
runtime rather than yielding a useful failure.

Migration Studio diagnoses:

- disconnected history;
- placeholder/orphan versions;
- identity/no-transform gaps;
- missing inverse exports;
- Lens CID/module missing on this node;
- target not active;
- runtime mismatch;
- node-to-node transform drift.

### 13.3 Lazy execution and write side effects

Migration runs lazily during reads. It can:

- fetch all source fields;
- move filtering after migration when no target index is usable;
- filter a document out;
- discard unknown output fields during target normalization;
- fail on invalid/missing document identity;
- cache migrated values back into the datastore with the target VersionID.

A read can therefore populate migration cache. The underlying causal document
DAG remains historical/raw; the cache is a transformed current representation.

Query evidence states:

- Lens stages applied;
- cache read/population observed only if contract proves it;
- filter-before/after-migration implications;
- raw historical state versus migrated current view;
- node/runtime/transform CID.

### 13.4 P2P drift

Native version sync transfers global collection blocks and global view
transforms. It does not automatically reproduce every node-local overlay,
including ordinary migration transforms. JS version sync is currently a
no-op.

Node compare covers:

- version block presence;
- active target;
- migration-edge Lens CID;
- Lens blocks/modules available;
- runtime;
- index/action state;
- last observed query success;
- overlay differences.

## 14. Migration Studio composition

### Route header

- source/target stable collection and VersionIDs;
- node, actor and runtime;
- active/inactive/placeholder state;
- LCA and route direction;
- required inverse/forward/identity stages;
- readiness and known gaps.

### Pipeline editor

- ordered module list;
- byte hash/size;
- forward/inverse toggle;
- arguments editor;
- expected export inspection;
- per-stage capability/runtime;
- keyboard reordering;
- exact Lens configuration/CID preview.

### Fixtures

- deliberately bounded JSON input;
- historical/source schema validation;
- before/after structured and raw diff;
- zero/one/many output indicator;
- forward and reverse run;
- module/direction/export error attribution;
- identity/pass-through detection;
- runtime/time/memory evidence only where observed.

Arbitrary fixture execution requires a new backend contract or trusted local
companion. It is never emulated by silently adding production documents.

### Review

- global version CIDs created;
- local edge transform changed;
- active-version effect;
- inverse verification;
- cache/index rebuild;
- query/filter performance implications;
- P2P/runtime drift;
- exact request and transaction preflight evidence.

## 15. Views

### 15.1 Definition

A view combines:

- source query selection;
- exact output SDL;
- optional existing Lens transform;
- live or materialized behavior.

Source is wrapped as a query; mutations are rejected. Output SDL uses one
concrete type; nested output definitions use interfaces and become embedded-
only. A view transform can filter, duplicate or create documents.

Defaults, constraints and embeddings do not execute on view output.

### 15.2 Live view

Runs source query and Lens on every read. The UI exposes source/runtime cost
and never calls it cached.

### 15.3 Materialized view

- materialized is default;
- creation immediately refreshes and can be slow;
- source changes do not automatically refresh the cache;
- no authoritative last-refresh timestamp, source watermark or cache count is
  exposed;
- Studio can show only **Last refresh observed by this Studio session**.

### 15.4 Identity and atomicity hazard

Refresh uses the refresher's identity and populates one shared cache later read
by other identities. Materialized views cannot carry their own policy while
the source can be permission-sensitive.

Refresh also clears/truncates then rebuilds outside a strong all-or-nothing
contract. Failure/interruption can leave a partial cache, and index-like
restart recovery is not implemented.

The refresh safety review includes:

- refresher actor and DAC backend;
- every source policy/read dependency;
- whether result can vary by actor;
- shared cache reader/audience consequence;
- **Cache will contain data visible to this actor**;
- existing cache replacement;
- temporarily empty/partial failure risk;
- no authoritative freshness guarantee;
- retry/recovery limits.

Permission-varying source refresh is blocked by default pending explicit
security acknowledgement or a stronger server contract.

Materialized-to-live conversion requires truncating the cache first.

## 16. Standard indexes

### 16.1 Model

- node-local numeric ID;
- returned server name;
- ordered fields;
- ascending/descending direction;
- unique flag.

Supported data includes scalars, array elements, JSON leaves/indices and
scalar relations. Relation indexes target the hidden relation-ID field.
Compound field order matters. Generated names can be misleading for compound/
direction details, so the UI displays the returned name and exact fields.

Accumulated counters cannot be indexed. Permissioned collections are supported
at this revision despite stale client comments saying otherwise.

### 16.2 Creation

- Indexes declared during collection definition build synchronously within the
  definition transaction.
- Indexes added later create metadata and a background backfill action.
- Writes maintain an index while it is building.
- A unique backfill can fail on existing duplicates.

### 16.3 Lifecycle

- backfill/in-progress -> building;
- backfill/errored -> failed with reason;
- no outstanding action -> ready.

No percentage/watermark is public. Completed action records are deleted, so
readiness can be inferred from absence rather than a durable completion event.

Drop removes the index from planning/writes immediately and cleans entries in
the background. It can disappear from index list while its action remains.
Rebuild uses a new epoch and planner fallback/full scan during work.

Index build/drop recover on restart. View refresh/truncate currently do not.

### 16.4 Index Lab

- schema-constrained field picker;
- compound order/direction;
- unique duplicate preflight where safely queryable;
- inline-synchronous versus later-asynchronous mode;
- building/failed/ready exact evidence;
- action reason, no invented percent;
- planner fallback consequence;
- migration/version activation rebuild impact;
- returned server name;
- standard/encrypted separation.

## 17. Encrypted indexes

Current support is one equality-only encrypted index per field. Dedicated APIs
add/list/delete it; generic collection patch cannot mutate it.

Encrypted GraphQL query roots appear only when searchable encryption is
enabled. Filters support equality and logical AND/OR. Subscriptions are not
supported. A searchable-encryption key and P2P remote-artifact path are needed.

Encrypted-index delete can make remote artifacts inaccessible and receives
stronger confirmation than standard drop.

## 18. Embeddings and similarity context

### 18.1 Current runtime

- providers: OpenAI and Ollama;
- OpenAI key comes from node environment;
- custom provider URL can be configured;
- source kinds: nullable Float32, Float64, Int or String;
- target: `[Float32!]`;
- embeddings cannot consume another embedding;
- source values are joined with newline;
- generation runs inline on add/update when a source is dirty;
- explicitly supplied vector bypasses generation;
- view output does not generate embeddings.

The exposed `template` field is currently stored but not applied by runtime.
The UI says **Stored configuration; not executed by this DefraDB build** and
must not preview or promise templating behavior.

### 18.2 Review

- node-side outbound request;
- provider/endpoint and credential readiness;
- exact source fields/content classes sent;
- newline joining behavior;
- inline latency/failure effect;
- explicit-vector bypass;
- template-not-applied caveat;
- SSRF/data-egress boundary.

## 19. Contextual help and error guidance

Required `?` topics:

- CollectionID versus VersionID;
- global schema identity versus node overlay;
- active version local scope;
- previous VersionID naming trap;
- placeholder/orphan/embedded-only;
- branch tree and LCA;
- primary relation/hidden ID/auto index;
- exact array size and `size: 0`;
- raw versus resolved JSON Patch;
- immutable existing fields/policy/branchable state;
- Lens CID, module path, inverse and identity gap;
- lazy migration/cache write;
- live versus materialized view;
- refresher identity/shared cache;
- index building/fallback/no progress;
- encrypted-index P2P/equality behavior;
- embedding egress and unused template.

Patch diagnostics contain operation index, original path, resolved VersionID/
field index, validator, exact server message and safe next action. Lens errors
preserve module index, direction, export, fixture, runtime and node message.

Deterministic fixes may correct an invalid path, add a missing nullable field,
choose a dedicated index API, resolve a placeholder, select a compatible CRDT,
add required `set_param`, or switch off an unsupported subscription. They do
not remove fields, switch active version, replace migration edge, trust an
inverse, refresh a sensitive view, or drop an index automatically.

## 20. Acceptance matrix

### Identity and overlays

- snapshot/classify every collection-description field;
- same VersionID on nodes with different active state, relation overlay,
  policy, index, embedding and migration transform;
- global view transform versus local migration transform;
- circular CollectionSet identity.

### SDL and relation editing

- round-trip every directive and legal combination;
- preserve unknown directives/source;
- scalar/list/nullability matrix;
- counter CRDT compatibility;
- default/constraint edge cases;
- one-to-one/one-to-many/many-to-many primary storage;
- hidden ID and automatic unique index;
- embedded-only/interface behavior.

### Patch and versions

- every RFC 6902 operation;
- collection/field name substitutions;
- original/resolved patch;
- atomic `test`/validation failure;
- active-name race between preview/apply;
- every immutability/compatibility restriction;
- transaction preflight commit/discard;
- linear/fork/sibling/LCA route;
- placeholder upgrade, orphan/disconnected tree;
- activation reindex;
- explicit active/selected/all-head delete scopes.

### Lenses

- forward/inverse exports;
- missing inverse identity-pass-through detection;
- reverse pipeline order/toggles;
- arguments/missing `set_param`;
- compile/instantiate/trap/JSON/type failures;
- zero/one/many output;
- unknown version and identity gap;
- large/chunked module and full-payload list budget;
- native/JS/runtime/P2P drift;
- parallel reset/state isolation;
- CPU/memory/time/response/network exhaustion.

### Views

- live/materialized;
- no automatic refresh;
- two DAC identities demonstrating cache sensitivity;
- clear/rebuild interruption and partial cache;
- view-of-view and embedded output;
- transform filter/duplicate/create;
- defaults/constraints/embeddings no-op;
- numeric subtype caveat;
- truncate-before-live conversion.

### Indexes and embeddings

- inline synchronous and dedicated asynchronous index;
- permissioned collection index success;
- accumulated counter rejection;
- building/failed/ready/drop and concurrent writes;
- unique collision;
- array/JSON/compound/order/relation hidden-ID behavior;
- restart recovery and planner fallback;
- standard/encrypted separation and encrypted no-subscription;
- embedding dirty-source, explicit vector, provider/key/URL failure, egress,
  timeout, unused template and view exclusion.

### Accessibility and scale

- keyboard version/relation/migration graphs with table equivalents;
- full copyable IDs;
- non-color status/edge/direction;
- screen-reader relation storage and migration direction;
- large version/Lens/index sets with virtualization and bounded payloads;
- 360 CSS pixels, 200 percent zoom, forced colors and reduced motion.

## 21. Backend gaps

1. Materialized view cache is actor-dependent but shared.
2. View refresh is non-atomic and can leave partial cache.
3. Missing Lens inverse can degrade to identity.
4. Lens URL/file loads and execution lack safe default resource bounds.
5. No metadata-only Lens list.
6. No arbitrary-fixture Lens simulation API.
7. No authoritative view freshness/cache metadata.
8. Ordinary migration transforms do not automatically follow global version
   sync.
9. JS collection-version sync is a no-op.
10. No public index progress watermark.
11. View refresh/truncate lack restart recovery.
12. Embedding template is exposed but unused.
13. Collection deletion default conflicts with stale public comments.
14. No Lens delete/reference-management API was found.

## 22. Source evidence index

Primary audited paths in the read-only DefraDB checkout:

- `client/collection_description.go`
- `client/collection_field_description.go`
- `client/db.go`
- `client/index.go`
- `client/encrypted_index.go`
- `client/lens.go`
- `client/action.go`
- `internal/core/crdt/collection_definition.go`
- `internal/core/crdt/field_definition.go`
- `internal/db/collection_id.go`
- `internal/db/collection_define.go`
- `internal/db/definition_validation.go`
- `internal/db/description/collection_history.go`
- `internal/db/lens.go`
- `internal/lens/`
- `internal/db/view.go`
- `internal/db/index.go`
- `internal/db/collection_index.go`
- `internal/db/embedding.go`
- `internal/db/p2p/sync_col_versions.go`
- `internal/request/graphql/schema/`
- `schema/collection.go`
- `tests/integration/collection_version/`
- `tests/integration/view/`
- `tests/integration/acp/dac/index/`
- `tests/integration/txn/`

The Lens dependency is MPL-2.0. This audit informs behavior only; copying Lens
source into the MIT DefraStudio tree requires a separate file-level license
review and is not authorized by this document.
