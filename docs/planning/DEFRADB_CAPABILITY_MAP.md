# DefraDB capability map

## 1. Purpose and evidence

- Status: source-backed inventory produced in R00 and retained as the current
  capability baseline.
- Evidence date: 2026-08-02.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Product implementation status: none of these capabilities is implemented in
  DefraStudio yet.

This map records the whole engine story DefraStudio must preserve before a
minimal interface can be designed. It covers capabilities beyond the CLI as
well as every command family. The exact 67-leaf command inventory lives in
[CLI_PARITY_MATRIX.md](CLI_PARITY_MATRIX.md). Detailed language and execution
behavior lives in [DQL_LANGUAGE_WORKBENCH.md](DQL_LANGUAGE_WORKBENCH.md) and
[QUERY_ANALYSIS_WORKBENCH.md](QUERY_ANALYSIS_WORKBENCH.md).

The map distinguishes:

- **Engine-backed** - the audited DefraDB revision exposes the contract.
- **Runtime-limited** - engine-backed, but only in certain transports/builds.
- **Capability-gated** - inspect the selected node before offering it.
- **Companion-required** - needs trusted host process/filesystem/keyring work.
- **Engine gap** - the product outcome needs a new or stronger DefraDB API.
- **Product-derived** - DefraStudio can calculate or organize it from exact
  evidence and must label it as local.

Engine-backed does not mean implemented in DefraStudio.

## 2. Minimality rule

Minimal UI means minimal simultaneous cognitive load, not reduced capability.
Every domain uses the same disclosure model:

```text
orient -> perform the common task -> inspect exact evidence -> reveal advanced
configuration -> cross-link to the specialist workspace
```

Primary screens are lists, editors, and inspectors. Graphs appear only for
actual structure: relations, causal ancestry, schema lineage, Explain plans,
ACP relations, or network topology. Every graph has a synchronized exact list
or table.

## 3. Runtime envelopes

| Envelope | Safe capability boundary |
|---|---|
| Same-origin browser | Running-node HTTP/GraphQL/SSE operations supported by the node |
| Hosted direct-connect | The same browser artifact against a user-selected node, subject to TLS, CORS/PNA, token-audience and capability checks |
| Hosted broker | Tenant-authorized running-node operations through a narrow broker |
| Browser-WASM | Embedded disposable local lab until database/ACP co-persistence is proved; dial-only WebTransport exists in source, but product P2P controls remain hidden until dial and established-session interoperability are proved; virtual files and explicit capability gaps |
| Local companion | Native node lifecycle, selected files, keyring, process, ports, logs, and offline inspection |

The product does not hide envelope differences. Every command declares its
runtime and unavailable reason before the user enters a long workflow.

## 4. Global context and evidence

### Engine concepts

- endpoint and transport;
- node build/version;
- node identity;
- actor identity or anonymous state;
- token audience and expiry observation;
- ACP modes;
- active collection/schema version;
- transaction ID;
- runtime capabilities;
- observation time and freshness.

### Product model

One persistent context band shows node, actor, schema, transaction, runtime,
and freshness. Switching context invalidates incompatible reads and cancels or
detaches streams. Mutations capture and revalidate an immutable context
revision immediately before dispatch.

### Gaps

- No dedicated authenticated `/capabilities` contract.
- No uniform server revision/schema fingerprint handshake.
- Some availability must currently be inferred from introspection, options,
  version, runtime, and safe probes.

## 5. Node runtime and configuration

### Engine-backed

- start a native node;
- Badger or memory store in the native CLI, Level in the JS runtime;
- API URL and allowed origins;
- value-log size and transaction retries;
- P2P address, peers, pubsub, relay, retry intervals, or P2P disabled;
- TLS certificate/key pairing;
- datastore encryption, signing, searchable encryption, telemetry, keyring;
- node and document ACP configuration;
- identity/default key type;
- logging level/output/format/source/stacktrace/overrides/color;
- effective sanitized node options;
- version/build/features output;
- health check;
- graceful run-until-signal behavior.

### Companion-required experience

- profile wizard;
- path and port validation;
- keyring/identity preparation;
- start, readiness, stop, forced-stop review, restart;
- requested versus accepted configuration diff;
- logs and process evidence;
- binary path/version/checksum;
- root-directory lease and existing-node detection;
- offline store inspection and server dump.

### Critical caveats

- There is no separate `init`; missing configuration is created by start.
- Development is a bundle of consequential behavior, not a harmless toggle.
- Disabling datastore encryption at initialization is irreversible for that
  datastore.
- TLS key and certificate must be supplied together.
- A development node without a keyring can use an ephemeral identity.
- Current health is only `"Healthy"`; it is not deep subsystem health.
- The existing interactive wizard hardcodes assumptions DefraStudio must not
  copy.

### Visualization

- configuration form with consequence side rail;
- requested/effective diff;
- boot-stage timeline;
- exact process/log table;
- subsystem readiness matrix, never one synthetic score.

## 6. Collections and generated schema

### Engine-backed

- add collections from SDL;
- describe by name, ID, version ID, active/inactive state;
- collection IDs, names, roots, schema versions and active versions;
- fields, kinds, nullability, array shape, defaults, constraints and CRDTs;
- one-to-one, one-to-many and many-to-many relations;
- embedded-only and placeholder collections;
- collection sets and relation-linked definitions;
- branchable and materialized properties;
- policies, indexes, encrypted indexes, embedding configuration;
- query sources, collection sources, views and version lineage;
- patch, activate, delete and truncate operations.

### Current SDL directives

- `@branchable`;
- `@constraints`;
- `@crdt`;
- `@default`;
- `@embedding`;
- `@encryptedIndex`;
- `@index`;
- `@materialized`;
- `@policy`;
- `@primary`;
- `@relation`.

`@exhaustive` and `@explain` are operation directives rather than schema
modeling directives.

### Product experience

- lossless SDL source editor;
- visual field/relation editor backed by the same AST;
- exact generated-schema inspection;
- typed directive forms with focusable `?` explanations;
- dependency-aware change proposal;
- current versus inactive version labels;
- schema relation graph and exact type/field table;
- collection overview linking Documents, Query, History, Versions, Indexes,
  Lenses, Views, Access, Replication and Activity.

### Critical caveats

- `@branchable` is currently immutable after collection creation.
- Multiple branchable/materialized directives aggregate with OR semantics.
- Materialized defaults true in the audited generated contract.
- Collection delete has eligibility/dependency constraints and requires empty
  related collections/versions.
- Truncate permanently removes state, is nontransactional, and can partially
  complete.
- Permissioned collections can use indexes at this revision; an older public
  client warning saying otherwise is stale.
- Version history is a rooted tree or forest: one previous version per
  destination and several possible child branches per source, with no merge-
  version node.
- Activation is node-local and can rebuild indexes; P2P-received versions
  arrive inactive.
- Existing fields, identifiers, policy and branchable state cannot be mutated
  through ordinary patch.
- Collection deletion needs an explicit active-head, selected-heads or all-
  versions scope because current defaults conflict with stale documentation.

## 7. Documents and current state

### Engine-backed

- add one or many documents;
- get by DocID;
- update by DocID or filter;
- soft delete by DocID or filter;
- query deleted state with `showDeleted`;
- select `_docID`, `_deleted`, and `_version`;
- nested relations;
- whole-document or selected-field encryption on add;
- per-operation signing control where exposed;
- current and historical selection by CID.

### Product experience

- schema-aware form, JSON source and generated DQL;
- table, document detail, JSON tree and raw response;
- staged edits with absent/null/default/clear distinctions;
- affected-scope preview through a supported read;
- immutable request/result receipt;
- direct links to schema, history, access, replication, encryption and
  signature evidence.

### Critical caveats

- Individual delete is a soft CRDT deletion, not permanent erasure.
- Update or delete without criteria can affect the entire collection.
- An empty DocID list can behave differently from omitted criteria.
- Grid presentation changes never commit directly.
- Loaded item count is not total count.

## 8. DQL queries and result shaping

### Engine-backed

- named/anonymous queries and operation selection;
- variables, aliases, fragments, inline fragments and `__typename`;
- scalar, list, compound and relation filters;
- pattern matching and case-insensitive variants;
- numeric and DateTime comparisons;
- ordering, limit, offset and deleted visibility;
- grouping and `GROUP`;
- `AVG`, `COUNT`, `MAX`, `MIN`, `SUM`;
- nested relations and aggregates;
- alias-based filter/order;
- `@exhaustive` relation-query behavior;
- cosine `SIMILARITY` over compatible vectors;
- GraphQL partial data plus errors.

### Product experience

- schema-aware source editor and lossless visual composer;
- typed filter-expression tree;
- variables and operation picker;
- completion, hover documentation, diagnostics and deterministic fixes;
- result table/document/JSON/raw/group/relation modes;
- exact request, response, observation and reproducibility record.

### Critical caveats

- Operators come from node introspection. Current numeric/time spellings are
  `_geq` and `_leq`, not older variants.
- `@exhaustive` can improve relation completeness at a performance cost.
- Client timing and response bytes are local observations, not server metrics.

## 9. Mutations and upsert

### Engine-backed

- generated add, update, delete and upsert mutations;
- bulk add;
- result projection;
- filter and DocID targeting;
- optional payload encryption on add;
- explicit transactions.

### Product experience

- read/write classification before Run;
- typed input with exact absent/null behavior;
- target and affected-scope review;
- broad-filter warnings;
- optional read-only match inspection;
- generated request and variables;
- once-only dispatch and unknown-outcome recovery;
- receipt with node, actor, schema, transaction and result.

### Critical caveats

- Upsert requires a filter that matches zero or one document.
- An index on stable upsert filter fields is recommended, not automatically
  created.
- Mutations never auto-replay after reconnect, refresh or context change.
- Transport success does not prove mutation success.

## 10. CRDT semantics

### Engine-backed

- last-write-wins register (`lww`);
- positive counter (`pcounter`);
- positive-negative counter (`pncounter`);
- per-field commits and a composite commit per mutation;
- mergeable causal history;
- branchable collection-level commits where enabled.

### Product experience

- field kind shown beside editable values;
- counter input labeled as a delta/change, not replacement;
- field timeline with deltas, heads, merges and derived value;
- concurrent branch comparison;
- source-backed merge explanation;
- exact raw delta/commit inspection.

### Critical caveats

- Integer counter overflow wraps from int64 max to int64 min.
- Floating counter overflow behaves as a no-op in the current schema text.
- Counter fields cannot currently be indexed.
- LWW outcome and causal height are not wall-clock history.
- A UI must not invent actor, timestamp or conflict intent absent from blocks.
- Several causal tips can coexist while the materialized CRDT value is already
  deterministically converged. `Divergent frontier` and `materialized state
  converged` are separate evidence, not one conflict badge.
- Current deletion tombstones win over concurrent updates and no undelete
  primitive is exposed.

## 11. Commit DAG, history and time travel

### Engine-backed

- global `_commits` queries;
- query by CID, DocID, depth and supported field-name filters;
- grouping, paging and ordering of commits;
- CID, DocID, field name, collection-version ID, height and CBOR delta;
- heads and links;
- optional signature with identity, type and value;
- document `_version` ancestry field, unsafe for broad history views;
- historical document/branchable collection selection through `cid`;
- block signature verification;
- P2P branchable-history synchronization.

### Product experience

- bounded Merkle commit DAG;
- exact synchronized commit table;
- document, composite, field and collection commit shapes;
- head/frontier inspector;
- side-by-side state at two CIDs;
- field-level CRDT timeline;
- schema-version handoff using `collectionVersionId`;
- raw CBOR/delta viewer after explicit reveal;
- signature verification states;
- bounded proof/evidence export;
- historical-query composer with persistent CID context.

API `heads` are causal parents, not current tips. API `links` are composition
edges from a document composite to changed field commits or a branchable
collection commit to a document composite. They require separate edge styles
and table columns.

### Critical caveats

- Height is a DAG position, not time.
- Height is per-CRDT causal priority and is not safely comparable across
  collection, document and field lanes.
- The public commit shape does not provide wall-clock commit timestamps.
- Missing graph branches can mean bounded depth, absent local blocks,
  authorization, transport failure or unsupported inspection.
- A CID miss on one node does not prove global nonexistence.
- Heads/links must retain their exact engine direction and meaning; layout
  direction is not evidence.
- A historical result is not editable as if it were current state.
- `_version` currently returns full document composite ancestry without bounds,
  despite prose describing a head; broad grids must use bounded `_commits`
  instead.
- A field CID reconstructs that field graph, not an unrelated-field document
  snapshot; a shared field CID can fan out to several visible owners.
- Current historical replay follows an incomplete path for multi-parent
  targets. Such results require a build-specific incomplete-reconstruction
  warning until conformance tests prove otherwise.
- Current CID replay bypasses Lens migration and returns raw DAG-era state.
- Related documents selected from a historical root are currently fetched at
  present state, so the nested response is not an atomic historical snapshot.
- Historical replay copies the current store into memory and replays ancestry;
  comparisons require strict target and graph budgets.
- `_commits` exposes data commit roots, not internal schema-definition DAGs;
  schema lineage comes from collection descriptions and Lens APIs.

The detailed source audit is maintained in
[HISTORY_AND_TIME_TRAVEL.md](HISTORY_AND_TIME_TRAVEL.md).

## 12. Schema versions, patches and migrations

### Engine-backed

- collection versions and active/inactive selection;
- JSON Patch schema changes;
- version activation;
- Lens migration configuration supplied with collection patch;
- source/destination version Lens edges;
- content-addressed Lens storage/listing;
- migration paths between schema versions;
- version ID on commit evidence;
- schema synchronization over P2P.

### Product experience

- immutable version graph;
- active-version badge and promotion workflow;
- exact SDL/definition diff;
- JSON Patch source and structured change list;
- compatibility/dependency analysis with unknowns;
- Lens path graph including missing edges;
- transform builder, fixtures, before/after preview and error localization;
- affected documents/views/indexes/policies/relations/replication review;
- historical state rendered against its version.

### Critical caveats

- Lens configurations are content-addressed and idempotent.
- Migrations can be registered before every referenced version is present;
  transforms run only when a complete path exists.
- Current JS Lens runtime cannot share Lens transforms over P2P.
- A visual schema edit must not discard unrepresented SDL or directives.
- Product compatibility analysis is derived unless the node explicitly
  reports it.
- A missing inverse export can degrade reverse migration to identity/pass-
  through. Reversibility requires module/runtime/hash fixture proof.
- Lens execution is lazy and can write transformed cache values during a read;
  raw causal history remains separate.
- Native version sync transfers global definitions and view transforms but not
  every local migration overlay; JS version sync is currently a no-op.
- Current Lens listing reconstructs full module payloads and has no metadata-
  only endpoint.

The detailed source audit is maintained in
[SCHEMA_AND_MIGRATIONS.md](SCHEMA_AND_MIGRATIONS.md).

## 13. Standard indexes

### Engine-backed

- create an index with ordered fields, direction, name and uniqueness;
- list indexes by collection or globally;
- delete an index;
- asynchronous build and drop actions;
- building, ready and failed lifecycle;
- Explain-plan index evidence where emitted.

### Product experience

- typed index designer constrained by schema/CRDT/policy rules;
- key-order preview;
- duplicate/conflicting-name checks;
- backfill/drop action status;
- query-plan links;
- delete impact review.

### Critical caveats

- Permissioned collections are covered by current index integration tests;
  do not enforce the stale public-client prohibition.
- Accumulated counter fields cannot be indexed.
- Deleting stops query use immediately while physical cleanup is asynchronous.
- Current action API lacks rich progress, completed history and cancellation.

## 14. Searchable encryption and encrypted indexes

### Engine-backed

- equality encrypted index creation/list/delete;
- schema `@encryptedIndex` directive;
- generated encrypted collection query root;
- remote encrypted-ID lookup over P2P;
- searchable-encryption enable/disable and key readiness;
- encrypted document propagation and authorized decryption paths.

### Product experience

- separate security workflow from standard indexes;
- field/type/equality-only checks;
- key, peer, replicator and P2P readiness matrix;
- encrypted query builder;
- remote lookup and local materialization evidence;
- destructive removal warning.

### Critical caveats

- Equality is the only current encrypted-index type.
- This is not a normal local index; lookup depends on P2P remote artifacts.
- Queryability, possession, authorization, decryption and local presence are
  different states.
- Encrypted-query subscription roots are not generated.
- Deleting an encrypted index can make corresponding remote artifacts
  inaccessible.

## 15. Embeddings and vector similarity

### Engine-backed

- `@embedding` source fields, provider, model, template and URL;
- current provider implementations for `ollama` and `openai`;
- inline generation during mutation;
- compatible Float32-vector target checks;
- cosine `SIMILARITY` selections;
- multiple aliased similarity values.

### Product experience

- typed directive builder and source-field picker;
- model/provider/endpoint readiness;
- stored-template display with selected-build not-executed warning;
- vector dimension/type checks;
- data-egress and mutation-latency review;
- similarity query composer and score explanation.

### Critical caveats

- Inline generation can send selected document fields to an external URL.
- Provider availability, latency, rate limits and privacy are external facts.
- Endpoint configuration is an SSRF/data-exfiltration surface in hosted mode.
- DefraStudio does not send live data for preview without explicit execution.
- An explicitly supplied target vector is not silently overwritten.
- The exposed template is stored but currently not applied; source values are
  joined with newlines.

## 16. Views

### Engine-backed

- add a view from query plus SDL;
- optional Lens CID;
- materialized/cache configuration;
- manual refresh;
- action-backed refresh execution;
- collection descriptions linking query/source definitions.

### Product experience

- view source graph from query to output schema;
- shape validation and fixture preview;
- virtual/materialized state only as reported;
- refresh identity/context review;
- dependency and freshness inspector;
- action state and last observation.

### Critical caveat

The audited refresh path can cache the refreshing actor's ACP-filtered result
as the shared view cache. DefraStudio must display the actor and access
consequence, block any claim of identity-neutral refresh, and prefer a future
server-side safe refresh contract.

## 17. DAC: document access control

### Engine-backed

- document ACP present with local or SourceHub backing;
- add policies from YAML or JSON;
- schema `@policy(id, resource)` binding;
- add/delete actor-resource relationships for a document;
- owner and relationship-based permission behavior;
- document read, update and delete permissions;
- update/delete implication of read in current types;
- authenticated queries, mutations and subscriptions filtered by access;
- SourceHub client/configuration in supported runtimes.

Current evaluation is more nuanced than `policy means private`:

```text
no policy -> public
policy plus unregistered document -> public
registered document -> evaluate policy
enabled NAC bypass-dac -> allowed with that exact basis
current node identity -> direct-document shortcut only on the audited path;
  query, history, P2P, transfer, and control-plane paths remain separate
wildcard relationship -> anonymous and authenticated actors can qualify
```

### Product experience

- explicit `Local DAC` or `SourceHub DAC` mode badge;
- policy source editor plus strongly typed structural form;
- resource, relation, permission and owner graph;
- exact relationship table with actor/resource/relation provenance;
- Add relation and Remove relation review sheets;
- policy-to-collection binding review;
- actor-context comparison and `test access as` only where a truthful API
  exists;
- validation errors mapped to policy paths;
- contextual `?` explanations for actor, owner, relation, permission, policy
  ID, resource and authority backend.

Current policy source is strict array-based YAML/JSON. Actor and owner are
reserved/automatic, blank expressions are owner-only, and a DefraDB-bound
resource needs exact read/update/delete labels. Expressions support relation,
tuple-to-userset, union, difference, intersection and parentheses.

### Critical caveats

- Local and SourceHub DAC are different authorities and never silently
  fallback to one another.
- A policy-bound document created without an actor is not registered and
  remains public. The normal create path must block this condition.
- A denied read can make absence indistinguishable from protected state.
- The GUI cannot infer which relation should be granted from a denial.
- Current introspection/simulation gaps must be shown as unknown, not denied.
- SourceHub configuration includes signer and network endpoints; secret and
  transaction ownership remain outside the renderer.
- ACP mutations are immediate Local/SourceHub side effects and do not roll back
  with a DefraDB transaction.
- Current DefraDB can add a policy but cannot publicly list/get/edit/delete the
  catalogue, inspect registrations/owners, explain decisions, list all
  relationships or fully mutate object/userset subjects.
- Document-state and branchable-history access can differ.

The detailed workflow and validation contract is maintained in
[ACCESS_CONTROL_STUDIO.md](ACCESS_CONTROL_STUDIO.md).

## 18. NAC: node access control

### Engine-backed

- node ACP status;
- disable and re-enable operations;
- add/delete node relationships;
- built-in `admin` relation for the broad current permission vocabulary;
- authenticated command authorization across protected node operations.

Exact NAC statuses are `not configured`, `enabled`, and `disabled temporarily`.

### Product experience

- NAC status in Security Center, separate from transport authentication and
  DAC;
- admin relationship inventory;
- Add administrator and Remove administrator review;
- permission-family reference generated from the selected contract;
- disable/re-enable recovery workflow with exact actor and node;
- lockout-risk warning and post-change verification.

### Critical caveats

- NAC is not a per-document policy system.
- `admin` currently maps broadly; the UI must not imply finer roles exist.
- Disabled temporarily is fail-open for ordinary node operations; the saved
  policy still authorizes re-enable.
- Disabling or changing administration can lock out the current actor.
- A transport token, node relationship and document permission are separate.
- Purge, development import/export, debug dump, node options and node identity
  have important NAC enforcement gaps in the audited HTTP surface.

## 19. Identity, authentication and keyrings

### Engine-backed/local

- generate secp256k1 or Ed25519 identities;
- DID/public/private output from identity generation;
- create, add, get and list native keyring entries;
- encrypted or explicitly unencrypted keyring behavior;
- peer and datastore/searchable-encryption key material;
- identity-authenticated client requests;
- token audience;
- node identity inspection.

### Product experience

- identity creation ceremony;
- opaque vault/keychain handles in renderer state;
- public DID/key display separate from private material;
- key inventory without values;
- time-bounded secret reveal/export with reauthentication and local audit;
- token audience and actor context;
- node identity trust card;
- key readiness matrix by subsystem.

### Critical caveats

- Current CLI `--identity` authentication accepts secp256k1 private bytes even
  though generation also supports Ed25519.
- CLI-minted tokens use a 15-minute lifetime in the audited source.
- Node identity and actor identity are never interchangeable.
- Browser storage is not an OS keyring.
- Key deletion is not added without a separately safe recovery contract.

## 20. Transactions

### Engine-backed

- new writable or read-only transaction;
- optional TTL request;
- bind DQL/client requests by transaction ID;
- commit;
- discard;
- HTTP cache with current default idle TTL behavior.

### Product experience

- transaction tray with node, actor, ID, requested mode, local age and request
  count;
- explicit bind/unbind;
- commit/discard review;
- dirty/unknown state;
- close-workspace handling;
- disconnected/expired/unknown recovery guidance.

### Critical caveats

- No savepoints, exposed isolation-level choice, authoritative write set,
  transaction list, or authoritative remaining-TTL contract.
- Locally aged is not server-expired.
- Cross-origin direct browser requests are currently blocked because the
  transaction header is absent from allowed CORS headers.
- At the audited revision, HTTP transaction IDs are not actor- or token-bound
  server-side; commit/discard accept the numeric ID. Client context labels do
  not repair that boundary. Shared or untrusted-node transaction workflows are
  quarantined pending an upstream binding contract. In a trusted environment,
  Studio additionally scopes locally known IDs to the paired session and never
  presents that local guard as server authorization.

## 21. Explain and performance evidence

### Engine-backed

- Simple, Debug and Execute Explain modes;
- semantic plan shape and verbose node detail;
- Execute plan traversal;
- top-level execution success/errors, plan executions and result-size fields;
- node counters such as iterations and document/field/index fetches plus
  operator-specific counters.

### Product-derived

- client-observed wall time;
- time to first response/event;
- response bytes;
- response item count where structurally knowable;
- run-to-run comparison after context compatibility checks.

### Critical caveats

- Execute Explain on a mutation performs the mutation.
- Inner execution errors can exist while outer GraphQL errors are empty.
- Current server contract lacks true node wall time, CPU, allocations, cache
  hits, network latency, estimated cost/cardinality and resource profiling.
- Ordinary request abort supports `Stop waiting`; it does not prove server
  cancellation or rollback.

### Visualization

- synchronized plan graph and tree/table;
- raw Explain payload;
- exact per-node counters;
- client/server evidence separation;
- no invented heat map when a comparable metric is missing.

## 22. Subscriptions and live change observation

### Engine-backed

- GraphQL-compatible subscriptions over update events;
- projection, filters, DocID/CID scope and deleted visibility;
- query/commit subscriptions;
- authenticated filtering;
- cancellation through subscription context.

### Critical caveats

- No initial snapshot.
- Current implementation consumes the first top-level selection.
- Top-level aggregates/non-document result shapes do not work through the
  current result path.
- Encrypted query roots are not added to subscriptions.
- Explain subscriptions are rejected.
- No replay cursor, exactly-once, cross-peer total order or persisted recovery
  is exposed.

### Visualization

- bounded event list/timeline;
- open/retrying/paused/closed/failed state;
- event time only if supplied, otherwise observation time;
- separate `Load current snapshot` action;
- dropped/buffered event accounting.

## 23. Actions and background work

### Engine-backed

- list active and errored actions;
- current action kinds include index backfill, index drop, truncate and view
  refresh;
- internal events for several action states.

### Product experience

- unified Activity workspace with source-specific lifecycle;
- target, start/observation, status, error and linked resource;
- polling visibility and backoff;
- local receipts and last verification.

### Engine gaps

- completed history;
- rich progress;
- reliable cancellation;
- authenticated generic action/event stream;
- recovery/resume contract.

## 24. P2P connections, interests, replicators and sync

### Engine-backed

- node P2P info and active peers;
- connect/disconnect multiaddresses;
- persistent collection interests;
- persistent document interests;
- outbound replicators scoped to all or selected collections;
- one-shot schema-version sync;
- one-shot branchable collection-history sync;
- one-shot document sync;
- pubsub/relay/static peer configuration;
- replicator retry intervals and internal events.

### Product model

These are distinct objects:

```text
node identity
active connection
collection interest
document interest
configured replicator
one-shot sync job
GraphQL subscription
local data presence
```

### Product experience

- exact tables first;
- typed topology overlay with a legend per edge kind;
- multiaddress validation and peer-ID extraction;
- interest/replicator scope editor;
- one-shot sync job with timeout semantics;
- missing-data diagnostic ladder;
- side-by-side node observation with freshness.

### Critical caveats and gaps

- Connection does not imply interest, replication, authorization, decryption
  or convergence.
- Sync does not create a subscription.
- Version sync can wait indefinitely without an explicit timeout.
- Current branchable-sync timeout help and behavior disagree.
- Current APIs lack bytes/progress, latency, compatibility, last-success,
  replication lag, merge/conflict count and convergence proof.
- Browser-WASM networking is restricted to compatible WebTransport paths.
- Browser-WASM has no reachable listener; P2P info cannot imply a dialable
  browser address. Established dialed WebTransport sessions are full-duplex.
- Browser-WASM collection-version sync is an audited success-returning no-op
  and remains unavailable until behavioral conformance proves an implementation.
- Empty replicator collection scope snapshots the collection IDs visible to
  the dispatch actor; it is not dynamic `all future collections`.
- Replicator configuration commits before asynchronous connection/head push.
  Retry active/inactive state is not health, delivery success, lag, or
  convergence. Removal leaving zero collection scope can disconnect; removal
  leaving scope does not.
- Configured replicators are trusted as a P2P read bypass.
- Positive access decisions can remain cached for roughly three seconds after
  revocation; relationship addition triggers a generic replay while deletion
  does not.
- Local DAC relationship state does not synchronize automatically between
  nodes.

## 25. SourceHub-backed capabilities

### Engine-backed/runtime-limited

- SourceHub-backed document ACP;
- SourceHub address and token audience context;
- signer, chain ID, gRPC and Comet endpoint requirements in native mode;
- JS bridge requirement for browser/WASM SourceHub ACP;
- versioned JS bridge actor/authorized-account/signer handshake requirement;
- SourceHub-colored integration identity.

### Product experience

- explicit integration setup and network context;
- connection/readiness diagnostics by dependency;
- signer represented as an opaque host/broker handle;
- local versus SourceHub authority comparison;
- transaction/result evidence without pretending DefraStudio owns the chain.

### Critical caveats

- DefraStudio is not a SourceHub wallet or key-management system.
- DAC mode detection failure cannot fallback silently.
- External endpoints and signers are trust/data-egress boundaries.

## 26. Data export, import and transfer

### Engine-backed

- JSON document snapshot export scoped by collections;
- JSON import into existing collections;
- current HTTP endpoints accepting node-side paths;
- development-mode restriction;
- local/CLI path workflows.

### Correct product name

Call this **Data Export** and **Data Import**, not Backup and Restore.

### Critical caveats

The current format does not preserve a complete database:

- no commit history;
- no ownership or ACP state;
- DocIDs can change;
- relations can be rewritten/remapped;
- target collections must already exist.

Current HTTP endpoints accept arbitrary node-side paths and lack an adequate
NAC check. Hosted product flows require a future streaming/object contract.
The local companion uses a scoped picker and never accepts arbitrary renderer-
supplied paths.

### Product experience

- schema/collection prerequisite check;
- manifest and limitations;
- sample/shape validation;
- redaction review;
- progress source and unknown-outcome handling;
- output hash and receipt;
- separately specified product-level CSV/NDJSON mapping if later added.

## 27. Dump, truncate and purge

### Engine-backed/host operations

- remote debug dump that logs internal store content;
- offline local server dump;
- collection truncate;
- development-only purge followed by restart behavior.

### Critical caveats

- Remote dump has no useful result body and currently lacks an adequate access
  check.
- Truncate is permanent, action-backed, nontransactional and can partially
  complete.
- Direct HTTP purge bypasses the CLI's `--force` confirmation and lacks an
  adequate endpoint-level NAC check.
- Purge erases persistent state and is not ordinary reset/clear behavior.

### Product experience

These live in distinct route-sized danger workflows with exact target,
environment, open transaction/action review, Data Export suggestion, typed
confirmation, dispatch receipt and post-operation verification. Hosted mode
disables unsafe endpoints.

## 28. API, SDK and runtime surfaces

### Engine-backed

- GraphQL-compatible DQL endpoint;
- HTTP command handlers;
- SSE subscription transport;
- native Go client/library;
- JS/WASM client API;
- C ABI covering many database operations;
- generated GraphQL schema/introspection;
- node options and version surfaces.

### Programmatic-only and convenience surfaces

The public Store/Collection APIs contain operations not represented as leaf
CLI commands:

- typed `AddManyDocuments` (the generated DQL add mutation also supports many
  inputs);
- `SaveDocument`, with distinct HTTP and embedded transaction behavior;
- `ExistsDocument`, with distinct HTTP authorization ambiguity and embedded
  local-store behavior;
- transaction `StartTS` in the embedded/native object;
- direct collection identity/version accessors;
- JS/WASM `verifyDACAccess` against its embedded DAC;
- low-level P2P peer send/sign/topic plumbing below the high-level Store P2P
  operations.

Product rules:

- Without an explicit transaction, do not call HTTP `SaveDocument` an atomic
  upsert. It performs GET then update/add and can treat `not found or not
  authorized` as the add branch. The embedded Go implementation performs the
  read/decision/write inside one DefraDB transaction and does not take that
  authorization-error branch. Use explicit generated upsert or separately
  reviewed add/update rather than presenting one cross-runtime semantic.
- HTTP `ExistsDocument` inherits protected-not-found ambiguity from document
  get. Embedded `ExistsDocument` checks raw local datastore presence after NAC
  without a DAC check. Neither is a network-global, authorization-aware
  existence proof.
- Embedded transaction StartTS is local runtime evidence, not a remote
  authoritative remaining-TTL/expiry contract.
- WASM `verifyDACAccess` can support a clearly labeled embedded access check;
  it does not create remote HTTP parity or a complete decision explanation.
- Raw P2P messages, signing and arbitrary topic handlers are SDK/internal
  integration capabilities, not general GUI commands. DefraStudio can document
  them in the selected-runtime API reference without exposing an unsafe packet
  console.

### Runtime drift to model

- JS defaults database Level storage separately from in-memory/empty-path Local
  DAC and NAC stores; durable restart is unproved until they co-persist.
- JS uses dial-only WebTransport with no listener and no HTTP server; an
  established session is nevertheless full-duplex.
- Fresh JS NAC bootstrap cannot receive the chosen actor through node-start
  context; recovered embedded NAC is a separate unproved capability.
- JS lacks node-options export; collection-version sync and SourceHub reset
  contain success-returning no-op paths; purge/reset is unavailable.
- JS Lens runtime cannot P2P-share Lenses.
- JS calls expose no AbortSignal and transaction handles are not removed after
  commit/discard; detach/timeout is not cancellation.
- JS full/public identity parsing uses inconsistent assumed key types and needs
  an explicit discriminator before parity claims.
- JS SourceHub global bridge functions need a versioned capability/actor/
  authorized-account/signer handshake.
- C ABI is not full root/client parity and omits host/file/keyring operations.

### Product architecture consequence

Adapters normalize transport/runtime differences into capability-aware domain
contracts. The UI never branches on raw environment checks. The local
companion should use the native library/HTTP plane plus a very narrow host RPC,
not a shell and not only the incomplete C ABI.

## 29. Observability, events and diagnostics

### Currently observable

- shallow health;
- version/build/features;
- sanitized node options;
- query response/errors;
- Explain plan/counters;
- active/errored actions;
- P2P info/active peers/replicators/interests;
- client-observed timings and bytes;
- local companion process/log facts;
- internal engine events not yet generally exposed remotely.

### Engine gaps

- authenticated capabilities;
- deep subsystem health;
- actual server execution/resource metrics;
- authenticated generic event stream;
- action progress/completed history/cancellation;
- P2P lag, throughput, latency, compatibility and convergence;
- safe diagnostics bundle contract;
- complete audit trail.

### Product experience

Observability is question-led, not a dashboard of invented cards:

- Why is this request slow?
- Is this node reachable and ready for this capability?
- Why is a document missing here?
- What movement is configured versus observed?
- Which operation failed or has unknown outcome?
- What changed in data, schema, authority or local configuration?

## 30. Safety and strong typing opportunities

The following checks are deterministic enough to run before dispatch:

- exact capability/runtime availability;
- SDL and DQL parse/type validation;
- filter operator versus field kind;
- mutation required input and broad target;
- aggregate selector/type requirements;
- relation name/shape and schema references;
- counter-versus-index incompatibility;
- stale-comment traps such as the obsolete policy/index prohibition;
- encrypted-index equality-only type;
- embedding field/provider/vector compatibility;
- TLS certificate/key pairing;
- port/path conflicts in the companion;
- identity/key encoding and supported key type for each operation;
- required DAC/NAC relation/policy fields;
- policy array shape, reserved actor/owner, expression symbols and required
  document permission labels;
- policy-bound document creation without an actor;
- P2P multiaddress shape;
- collection/version/Lens endpoint references;
- file type, size, selected-root and overwrite conditions;
- transaction/node/actor binding;
- destructive target and environment requirements.

Checks that require node evidence remain server-validated: authorization,
current ownership/relations, unique data, current heads, active version race,
peer reachability, external provider behavior, transaction validity and
mutation outcome.

## 31. Contextual help catalogue

Focusable and hoverable `?` affordances are required for:

- node identity versus actor identity;
- local DAC versus SourceHub DAC versus NAC;
- policy, resource, permission, relation, owner and actor;
- token audience and expiry;
- CID, DocID, height, head, link, delta and collection-version ID;
- current versus historical state;
- CRDT kinds and counter delta input;
- branchable and materialized;
- Lens, version path and migration edge;
- standard versus encrypted index;
- payload, at-rest and searchable encryption versus signing;
- replicator, interest, connection, sync and subscription;
- Simple, Debug and Run-and-Explain;
- local versus node filters/sorts/metrics;
- action progress source and unknown outcome;
- Data Export limits, truncate and purge.

Help opens by focus/click as well as hover, is touch-accessible, and never
contains the only presentation of an error or consequence.

## 32. Visualization catalogue

| Visualization | Authoritative input | Exact alternative |
|---|---|---|
| Collection relation graph | Generated schema relations | Type/field/relation tables |
| Schema version graph | Version IDs and active state | Ordered version list and diff |
| Lens path graph | Source/destination version edges | Migration edge table |
| Commit DAG | Reported commit heads/links | Commit table and detail |
| CRDT field timeline | Field commits/deltas | Ordered commit list/raw delta |
| State diff | Two explicit CID/current queries | Structured/JSON diff |
| Explain graph | Explain plan nodes/edges | Plan tree/table/raw payload |
| ACP graph | Policies/resources/relations actually readable | Policy/relation tables |
| P2P topology | Connections/replicators/interests/sync observations | Typed inventory matrices |
| View source graph | Query/source/output definition | Dependency table/source |
| Relation result graph | Returned relation fields | Nested document/table |
| Activity timeline | Client/server action observations | Exact event/job table |

Every visualization shows source, scope, freshness, truncation/boundary and
unknown branches. Color never carries edge kind or status alone.

## 33. Capability-to-workspace map

| Workspace | Capability families |
|---|---|
| Connections | Profiles, capability handshake, node/actor context |
| Node Lab | Local setup, config, lifecycle, version, logs, keyring handoff |
| Data | Collections, documents, relations, deleted state, encryption |
| Query | DQL, variables, mutations, subscriptions, transactions, results |
| Explain | Plans, counters, comparisons, evidence |
| Schema | SDL, generated schema, relations, versions, patches |
| Migrations | Lens registry, version paths, transform tests |
| History | Commits, DAGs, CRDT deltas, time travel, signatures |
| Indexes | Standard and encrypted index lifecycle, similarity context |
| Views | Definitions, sources, materialization and refresh |
| Access | DAC local/SourceHub, NAC, policies, relationships, identities |
| Network | P2P info, connections, interests, replicators, sync |
| Operations | Transactions, actions, Data Import/Export, diagnostics, danger |
| Activity | Requests, streams, actions, companion jobs, receipts |

The workspace set is a routing model, not a demand to show fourteen permanent
navigation items. The shell can group related specialist routes while command
palette and object inspectors provide direct entry.

## 34. Release coverage ledger

A feature family is ready to ship only when it has:

- selected-runtime capability detection;
- typed domain and error contracts;
- common and advanced workflow;
- exact generated request;
- success, empty, partial, failed, unauthorized, unsupported and stale states;
- dangerous-operation review where applicable;
- accessibility and narrow-screen path;
- fixture and adapter conformance tests;
- result/evidence receipt;
- caveat/help content tied to the selected contract;
- no unreviewed feature loss from this map or the CLI matrix.

## 35. Source evidence families

The audit used these read-only DefraDB areas:

- `cli/` for root/client command contracts;
- `client/` for typed public operations and descriptions;
- `http/` for remote handlers, middleware and transaction behavior;
- `internal/request/graphql/` for language/schema generation;
- `internal/planner/` for query and Explain behavior;
- `internal/db/` for documents, history, indexes, backup, views and
  subscriptions;
- `acp/` and `node/` for DAC/NAC/SourceHub configuration;
- `event/` for internal event vocabulary;
- `js/` for browser-WASM behavior;
- `cgo/` for C ABI coverage;
- `tests/integration/` for executable semantics and edge cases.

Current source and generated schema override stale comments or website prose.
The evidence revision must be updated and the map re-audited before adapting
to a later DefraDB build.
