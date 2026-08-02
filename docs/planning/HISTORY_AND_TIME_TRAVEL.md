# History and time-travel workbench

## 1. Contract

- Status: source-backed R00 product contract.
- Evidence date: 2026-08-02.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Scope: document/field/collection commits, CRDT history, causal graphs,
  time-travel reads, signatures, encryption evidence, branch comparison and
  live-history observation.
- Product implementation status: specified, not implemented.

This document owns causal-history semantics. The canonical product summary is
in [STUDIO.md](../../STUDIO.md). DQL authoring details are in
[DQL_LANGUAGE_WORKBENCH.md](DQL_LANGUAGE_WORKBENCH.md).

## 2. First principle: causal, not chronological

DefraDB history is a content-addressed causal graph. It is not a timestamped
audit log.

At the audited revision, a public commit does not contain:

- commit time;
- peer/node origin;
- operation name;
- transaction ID;
- trusted author identity;
- application/user intent.

An optional signature contains a claimed identity/public-key context, not a
trust decision or wall-clock event.

DefraStudio must never provide a generic time slider, chronological axis,
`latest by height`, author audit trail, or cross-document transaction grouping
from this evidence.

## 3. Exact block and graph model

### 3.1 Block identity

Current blocks use CIDv1 with DAG-CBOR and SHA2-256/32-byte hashing. Causal
parent and composition link collections are sorted by CID before encoding.
Content, links, signature references and encryption can therefore affect
identity.

### 3.2 Two edge kinds

The public API names require careful product translation:

| API field | Exact meaning | Product label | Visual rule |
|---|---|---|---|
| `heads` | Causal parent commits referenced by this block | Parents | Solid directed edge |
| `links` | Blocks composed by this block | Composition | Dashed/secondary directed edge |

`heads` does **not** mean that the returned block is a current head/tip. Current
tips are maintained separately in headstore and discovered through current
root queries.

The graph legend must show both API and product wording:

```text
Parents (API: heads)    solid causal edge
Composition (API: links) dashed structural edge
```

These edge kinds are never merged into one generic dependency arrow.

### 3.3 Commit shapes

A normal dirty-document mutation produces:

1. one field block per changed field;
2. one document composite block that composes those field blocks and connects
   to prior document history as applicable;
3. for a branchable collection, one collection block that composes the
   document composite.

Shape details:

- field commits contain a field name and encoded delta;
- document composites use field name `_C` in current query results and have no
  delta payload;
- collection commits have null field name and no delta payload;
- ordinary field blocks do not have composition links;
- delete composites do not have composition links despite a broad stale source
  comment.

There is no public cross-document transaction identifier. Composition can
group fields into a mutation and a branchable collection block can group one
document composite, but the UI cannot invent a larger atomic group.

### 3.4 Height

Height is per-CRDT causal priority. It is not:

- wall-clock time;
- a global sequence;
- node-wide revision;
- safely comparable across collection, document and field lanes;
- proof that one peer is ahead of another.

The exact column label is **Causal height**, with a focusable `?` explanation.
Graph layout may use causal generation within each lane, with CID as a stable
tie-breaker, but no time axis.

## 4. DocID identity caveats

Current DocID v0 is UUIDv5 over the genesis document composite CID under a
fixed namespace. It is stable for one document DAG, but not a pure hash of the
human-visible initial data:

- signing changes block bytes and can change the genesis composite CID;
- encryption changes block bytes and can change it;
- counter updates after genesis contain random nonces;
- identical unsigned and unencrypted genesis field deltas can share a field
  CID across different documents.

The UI must not claim that equivalent JSON independently created on two nodes
always receives the same DocID. A shared field CID is also not proof that two
whole documents are identical.

## 5. CRDT semantics

### 5.1 Implemented kinds

Current source implements:

- `LWW_REGISTER` / schema `lww`;
- `P_COUNTER` / schema `pcounter`;
- `PN_COUNTER` / schema `pncounter`.

Other CRDTs mentioned in internal notes are not current product capabilities.

### 5.2 LWW resolution

The current register resolves by:

1. larger causal priority;
2. for equal priority, lexicographically larger encoded CBOR bytes.

It is not real-time `last writer wins`. Product copy should use **LWW register
using causal priority** and make the byte tie-break available in help and raw
evidence.

### 5.3 Counters

- positive counters reject negative deltas;
- positive-negative counters accept positive and negative deltas;
- concurrent deltas accumulate;
- counter inputs are changes, not absolute replacement values;
- integer overflow can wrap and floating overflow can behave as a no-op under
  the current contract.

The field timeline renders the signed delta value and locally derived
accumulation separately. It never treats the shown materialized value as a
complete history proof when parents are missing.

### 5.4 Divergence and convergence

Several causal tips can remain while the materialized CRDT value is already
deterministically converged. A later local mutation can reference every current
tip and create a multi-parent reconvergence block.

Use these separate states:

- single observed frontier tip;
- divergent causal frontier;
- materialized CRDT state converged;
- reconvergence commit observed;
- missing/unknown parents;
- conflict semantics unsupported to summarize.

Do not label every multi-tip frontier `unresolved conflict`.

### 5.5 Delete versus update

Current tombstone behavior wins over concurrent updates regardless of merge
order. Later P2P active updates do not undelete the local materialized
document. There is no current undelete operation.

Product copy:

- **Soft delete - history remains** for document delete;
- **Truncate this local collection - irreversible here, does not propagate**;
- **Purge node - irreversible, all persisted data**.

## 6. Public commit query

### 6.1 Fields

`_commits` can project:

- `height`;
- `cid`;
- `docID`;
- `collectionVersionId`;
- `fieldName`;
- `delta`;
- `links`;
- `heads`;
- `signature { type identity value }`;
- `COUNT` over selected composition/parent sets;
- grouped commit results.

### 6.2 Arguments

Current schema exposes:

- `docID`;
- `cid`;
- `depth`;
- field-name-only `filter`;
- `order`;
- `groupBy`;
- `limit`;
- `offset`.

### 6.3 Source-backed limitations

- The generated schema accepts several DocIDs, but the current parser rejects
  more than one. The builder restricts this to one and explains the server
  mismatch.
- There is no collection-ID argument and no returned collection-ID field.
- Global `_commits` discovers collection and document data heads, not internal
  schema-definition histories.
- No arguments means unbounded causal traversal from every visible current
  data tip; it is not literally every internal DefraDB block.
- `depth: 1` returns current roots/tips; in document scope this can include the
  current composite and current field tips.
- Filters apply after traversal; filtering `_C` is not a composite-only storage
  scan.
- `limit` and `offset` can cut a graph and do not form cursor/snapshot paging.
- `cid` without depth returns only that commit; depth walks its causal parents.
- Nested `links`/`heads` have no depth/limit argument. Each explicitly nested
  selection adds one structural expansion level.
- Missing or malformed CIDs can return errors despite schema prose suggesting
  empty results.
- DAC filtering can make unauthorized history appear empty.
- `_C` currently denotes document composites; null denotes collection commits.
- Delta is opaque CBOR for fields and null for document/collection composites.
  A delete composite cannot be identified from `delta` alone.

DefraStudio never issues unbounded `_commits` automatically.

### 6.4 `_version` trap

Despite generated prose saying `head commit`, `_version` currently returns the
full document composite history, accepts no bounds, and can become effectively
unbounded when the parent selection uses a CID.

Rules:

- never include `_version` by default in broad tables/grids;
- use explicit bounded `_commits` queries for the History workspace;
- show an unbounded-query warning before manually running broad `_version`;
- do not call `_version` a single current head.

## 7. Time-travel semantics

Collection selections accept `cid: [ID!]`, but the target kind changes the
meaning.

| Target | Current behavior |
|---|---|
| Document composite CID | Reconstruct document graph represented by that composite ancestry |
| Field CID | Reconstruct that field causal graph, not an all-field document snapshot |
| Shared field CID without DocID | Fan out to all owning documents visible to the actor |
| Branchable collection CID | Reconstruct collection frontier represented by that collection commit |
| Several CIDs | Return several selected versions, deduplicating duplicate CID/document prefixes |

Result order is not chronological. A shared field CID requires explicit owner/
DocID choice before a single-document comparison.

### 7.1 Safe workflow

1. Inspect the target through bounded `_commits(cid:)`.
2. Determine field, document composite or collection commit shape.
3. If the field block has several owners, choose DocID.
4. Resolve its `collectionVersionId` and schema availability.
5. Inspect parent count, encryption/key and authorization evidence.
6. Run the historical selection with an exact **As of CID** context.
7. Mark raw historical versus Lens-projected/current relation scopes.
8. Compare with current state or a second bounded CID if requested.
9. Preserve request, node, actor, schema, bounds and caveats in the receipt.

### 7.2 Multi-parent reconstruction correctness gap

The current historical replay fetcher follows only the first causal parent of
a target during one reconstruction path. A target commit with several parents
can therefore omit other parent branches. There is no focused integration test
proving complete multi-parent historical replay at this revision.

DefraStudio must:

- inspect the target's parent count before presenting historical state;
- show **Historical reconstruction may be incomplete on this DefraDB
  version** when more than one parent exists;
- keep raw parent evidence visible;
- prohibit `authoritative`, `complete`, or proof language for that result;
- include this case in adapter conformance tests before relaxing the warning.

### 7.3 Lens bypass

CID queries use raw historical replay rather than the live-query Lens fetcher.
Time-travel therefore returns DAG-era state, not an automatically migrated Lens
projection.

Consequences:

- field lookup and type interpretation use historical collection-version
  context;
- removed, renamed or type-changed fields may not fit the active GraphQL
  schema;
- current and historical results can differ because of migration projection
  as well as underlying data changes.

The result header says **Raw historical state - Lens projection not applied**
when this behavior applies.

### 7.4 Mixed temporal scope in relations

A historical root can join related documents at their current state. Current
DefraDB does not encode an atomic cross-document historical snapshot for
ordinary relation traversal.

Every related selection inside a historical result is labeled:

- root: **As of CID ...**;
- relation: **Current related state - not part of the historical snapshot**.

State comparison groups root and relation differences separately and cannot
call the entire nested response `state at CID`.

### 7.5 Performance

Each unique historical target currently creates an in-memory store, copies the
system store, and replays ancestry from genesis. There are no exposed
historical checkpoints, and only the primary index participates.

Product budgets:

- default to one target;
- allow roughly two to four simultaneous targets for comparison;
- require explicit consent beyond measured cost thresholds;
- cancel client work and detach safely, without claiming server cancellation;
- avoid historical preview across broad tables;
- cache only within node, actor/authorization, DocID, CID and build context.

### 7.6 Deleted and encrypted targets

- Delete-CID state is visible only with `showDeleted: true` and reports
  `_deleted: true`.
- Historical replay decrypts when the local key is available and returns an
  explicit missing-key error otherwise.
- Failure to decode a delta does not prove encryption.

## 8. Schema version context

Every data commit exposes the collection version active when that delta was
created. History links to:

- version ID;
- collection ID/name when separately resolved;
- active/inactive/placeholder state;
- exact historical fields/CRDT kinds;
- previous version and migration path evidence;
- availability on the selected node.

Internal schema CRDT DAGs exist, but `_commits` cannot enumerate them. Schema
lineage must use public collection descriptions and Lens APIs rather than
inventing schema commits in the data DAG.

Historical rendering never silently interprets a delta through the current
active schema. Missing version data becomes **Schema version unavailable on
this node**.

## 9. Signature evidence

### 9.1 Current signing behavior

- algorithms include ES256K/secp256k1 and EdDSA/Ed25519;
- encryption happens before signing, so verification of encrypted content
  proves ciphertext/block integrity rather than plaintext meaning;
- the signature is a content-addressed block linked from the signed block;
- only genesis field blocks are directly signed;
- later field blocks are intentionally unsigned;
- document composites and branchable collection blocks can be signed on every
  mutation;
- a signed composite integrity-links the changed field CIDs.

### 9.2 Verification

Public verification takes an exact CID and caller-supplied public key and is
subject to access control. DefraStudio states:

- unsigned;
- signature present, not checked;
- verified for this CID/key/algorithm;
- verification failed;
- unavailable or permission denied;
- unsigned child linked by a verified parent.

Cryptographic verification does not establish a trusted signer, human author,
authorization at mutation time, timestamp, or semantic truth. The signature
identity is a claim/public key, not a product trust policy.

The GraphQL projection omits raw structure required to recompute the block
CID. Until a raw block contract exists, label it **Node-reported CID** rather
than independently reconstructed proof.

## 10. Encryption evidence

Current commit queries can return encrypted field payload bytes while ordinary
document queries return decrypted values when the local key exists. The public
commit projection does not expose an encryption flag, encryption-link CID,
key-readiness field or raw block.

Valid states are:

- encryption configured/known from schema or mutation context;
- payload opaque;
- decrypted successfully on this node;
- key unavailable;
- encryption status unknown.

CBOR decode failure alone never becomes **encrypted**.

## 11. History workspace

### 11.1 Default view

Use a virtualized exact table/timeline first:

| Column | Behavior |
|---|---|
| Causal height | Numeric, never formatted as time |
| CID | Short display, full accessible copy |
| Kind | Collection, document composite or field |
| Field | Exact name, `_C`, null/collection explanation |
| Schema version | Version link and availability |
| Parent count | Causal parents (`heads` in API) |
| Composition count | Changed field/document links |
| Signature | Evidence state, not trust score |
| Historical resolution | Not loaded, resolved, partial, failed or unsafe |

Controls support CID/DocID, kind/field, depth, bounds and selected roots. There
is no date-range control.

### 11.2 Causal DAG

Node shapes:

- collection frontier;
- document composite;
- field delta.

Edge styles:

- solid: causal parent;
- dashed: composition.

Additional markings:

- current observed tips;
- multi-parent reconvergence;
- divergent frontier;
- bounded/incomplete frontier stubs;
- schema-version boundary;
- signature evidence;
- selected path;
- materialized convergence separate from frontier shape.

The graph uses causal-generation lanes, not chronological x-axis. It always
provides exact counts, source/bounds, keyboard traversal and synchronized table
selection.

### 11.3 Commit detail

- full CID and safe copy;
- DocID/owner set where discoverable;
- commit kind and exact field;
- collection version;
- causal parents, labeled `Parents (heads in API)`;
- composition links;
- raw payload and bounded safe decoded view;
- CRDT type from historical schema;
- signature evidence and Verify action;
- encryption/key evidence;
- node, actor, query and bound provenance;
- warnings for access filtering, opaque payload and multi-parent replay.

### 11.4 Compare

Compare current versus CID or CID A versus CID B. It reports:

- field values and absence/null;
- deleted state;
- root and field heads;
- causal ancestry relationship when provable;
- schema version difference;
- raw historical versus Lens-projected state;
- relation temporal-scope differences;
- protected, missing, incompatible and unknown values.

`Restore` is not offered because no undelete/rollback primitive is implied.
An explicit `Create current mutation from this value` flow can stage a new
mutation after current-state conflict review.

### 11.5 Branchable collection history

- collection frontier table/DAG;
- view collection state at a selected CID;
- node-to-node exact frontier CID-set comparison;
- divergence and missing-ancestor evidence;
- schema-version mapping per commit;
- bounded sync handoff.

Do not use ahead/behind labels based only on height.

## 12. Live history monitor

Current subscriptions are update-event driven and provide no initial snapshot,
event IDs, resume cursor, replay contract or observed heartbeat.

The monitor displays:

- connecting, connected, reconnecting, disconnected and failed;
- last local observation time, explicitly not commit time;
- bounded event buffer/drop state;
- document versus branchable collection event;
- subscription errors;
- possible gap after reconnect;
- node/actor/context.

Reconnect reconciliation:

1. fetch current observed tips;
2. walk bounded ancestry until prior known CID anchors are reached;
3. mark a gap unresolved if anchors are outside bounds or inaccessible.

Walking backward from the old CID cannot discover descendants.

## 13. Scaling and query policy

- Never automatically query unbounded `_commits` or broad `_version`.
- Discover roots using DocID plus `depth: 1`.
- Expand selected composite/field CIDs using explicit bounded depth.
- Default around 50 commits per expansion and 500 visible graph nodes, tuned
  by measured device performance.
- Fetch composition links only for visible/selected commits.
- Virtualize tables and timelines.
- Move graph layout off the main thread at a measured threshold.
- Cache projections by node connection, actor/authorization fingerprint,
  build/schema, CID and DocID owner.
- Prefer anchor-CID expansion to offset paging.
- Mark each result complete, bounded, access-filtered, errored or unknown.

## 14. Contextual help and fixes

Focusable/clickable/hoverable `?` topics:

- CID and Node-reported CID;
- DocID derivation limits;
- current tip versus API `heads`;
- causal parent versus composition link;
- causal height;
- LWW causal priority and tie-break;
- counter delta;
- divergent frontier versus converged materialized state;
- branchable collection;
- raw historical versus Lens-projected state;
- mixed temporal relation;
- signature verification versus trust;
- opaque/encrypted/unknown payload;
- bounded versus complete history.

Fix guidance can narrow an invalid DocID list, correct malformed CID syntax,
enable `showDeleted`, request missing depth, choose a shared field owner, open
the historical schema version or provide a public key for verification. It
cannot claim access denial cause, grant a relation, fetch an unbounded graph,
switch node/actor, or call a multi-parent replay complete.

## 15. Acceptance matrix

### Data and graph semantics

- linear create/update/delete;
- field versus document-composite history;
- branchable collection commit;
- current-tip discovery with `depth: 1`;
- exact parent versus composition edge rendering;
- three-way fork, diamond, asymmetric branch and reconvergence;
- divergent frontier with converged materialized state;
- multi-parent replay warning;
- `_C` versus null commit-kind mapping;
- graph truncation by depth, limit and authorization.

### CRDT behavior

- LWW causal-priority winner;
- equal-priority encoded-value tie-break;
- positive counter rejects negative delta;
- PN counter accepts negative delta;
- concurrent counter accumulation;
- delete/update conflict and no undelete;
- overflow warning where locally provable.

### Time travel

- document composite, field and branchable collection CID;
- shared field owner fan-out and DocID narrowing;
- several and duplicate CIDs;
- malformed, missing and cross-collection CIDs;
- historical result with deleted state;
- historical schema present/absent;
- Lens bypass;
- relation current-state warning;
- comparison caps and cancellation;
- large replay performance.

### Access, encryption and signatures

- owner-visible and denied/empty ambiguous history;
- access-context cache separation;
- encrypted delta, decrypted result, missing key and unknown encryption;
- unsigned, present-unchecked, valid, wrong-key, malformed, failed and denied
  verification;
- genesis-field versus later unsigned field behavior;
- verified parent with unsigned child.

### Live and presentation

- no invented initial subscription snapshot;
- reconnect anchor recovery and unresolved gap;
- bounded stream announcements;
- keyboard graph/table parity;
- non-color edge and signature/status semantics;
- 360 CSS pixels, 200 percent zoom, forced colors and reduced motion;
- large history virtualization and cancellable graph layout.

## 16. Source evidence index

Primary audited paths in the read-only DefraDB checkout:

- `internal/core/block/block.go`
- `internal/core/block/heads.go`
- `internal/core/block/store.go`
- `internal/core/block/signing.go`
- `internal/core/block/signature.go`
- `internal/core/crdt/merklecrdt.go`
- `internal/core/crdt/lww.go`
- `internal/core/crdt/counter.go`
- `internal/core/crdt/composite.go`
- `internal/db/document.go`
- `internal/db/document_delete.go`
- `internal/db/fetcher/dag.go`
- `internal/db/fetcher/versioned.go`
- `internal/db/fetcher/versioned_multi.go`
- `internal/db/subscriptions.go`
- `internal/planner/commit.go`
- `internal/planner/scan.go`
- `internal/planner/select.go`
- `internal/request/graphql/parser/commit.go`
- `internal/request/graphql/schema/types/commits.go`
- `internal/db/collection_truncate.go`
- `client/doc_id.go`
- `tests/integration/query/commits/`
- `tests/integration/query/simple/with_cid*.go`
- `tests/integration/query/one_to_many/with_cid_doc_id_test.go`
- `tests/integration/collection_version/migrations/`
- `tests/integration/encryption/commit_test.go`
- `tests/integration/subscription/with_commit_test.go`

This index is internal audit evidence. Shipped help should describe the
selected node's behavior and build rather than exposing checkout paths.
