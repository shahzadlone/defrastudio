# DQL language workbench

## 1. Contract

- Status: source-backed R00 product contract.
- Evidence date: 2026-08-02.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Scope: the current GraphQL-compatible DQL surface and the DefraStudio
  authoring, validation, execution, and result experience around it.
- Implementation status: specified, not implemented.

This document complements
[QUERY_ANALYSIS_WORKBENCH.md](QUERY_ANALYSIS_WORKBENCH.md). That document owns
Run, Explain, measurements, cancellation, and result evidence. This document
owns language coverage, schema-aware authoring, typed construction, and DQL-
specific diagnostics.

Generated schema and current source are authoritative. Older prose and client
comments contain known vocabulary and semantic drift. DefraStudio must derive
completion and validation from the selected node whenever possible and bind
cached contracts to node, build, actor-relevant context, and schema
fingerprint.

## 2. Product promise

The workbench must support the full selected node contract without making the
first screen feel like a language manual. Its interaction model has three
layers:

1. **Compose** - collection, fields, filter, order, page, and Run are visible.
2. **Refine** - relations, groups, aggregates, aliases, variables, deleted
   state, historical CID, and transaction are available in context.
3. **Inspect source** - the complete DQL document, generated schema, request,
   response, diagnostics, and Explain controls remain available to experts.

The graphical builder and text editor share one lossless AST. Switching views
must preserve aliases, fragments, directives, variable definitions, operation
names, comments, and unsupported-but-valid syntax. If a graphical form cannot
represent a construct, it becomes a read-only source-backed block; it is never
silently removed.

## 3. Operation model

The current contract contains:

- named and anonymous `query` operations;
- named and anonymous `mutation` operations;
- named and anonymous `subscription` operations;
- variables and an explicit operation name;
- aliases;
- reusable fragments and inline fragments;
- `@skip` and `@include` behavior through fragment expansion;
- introspection and `__typename`;
- multiple operations in one document.

DefraStudio represents each operation as a typed object with:

- kind: query, mutation, or subscription;
- name or anonymous state;
- selected node and schema fingerprint;
- source range and validation state;
- required and optional variables;
- read/write/sustained-stream classification;
- transaction binding;
- historical CID context;
- directives and capability requirements;
- response-shape projection;
- last result evidence, if any.

When a document contains multiple executable operations, Run requires an
operation selection. A source selection can be run only when it parses into a
complete valid operation or selection set under a declared operation kind.

## 4. Scalar and value model

Current generated scalar kinds are:

| Scalar | Authoring behavior |
|---|---|
| `Any` | Structured JSON-compatible editor plus raw literal mode |
| `Blob` | Bounded encoded-value editor with byte/encoding explanation |
| `Boolean` | True/false control with explicit null where nullable |
| `DateTime` | RFC 3339 editor; explain that `UTC_NOW` resolves on the server |
| `Float`, `Float32`, `Float64` | Numeric editor with precision/range warnings |
| `ID` | Identifier control preserving exact text |
| `Int` | Integer-only editor with overflow checks where knowable |
| `JSON` | JSON tree/source editor with size and depth budgets |
| `String` | Unicode text editor preserving empty versus null |

Input forms distinguish absent, null, default, clear, unchanged, and explicit
zero/false/empty. The form never turns an empty control into a mutation value
without an explicit state.

DateTime help must state that `UTC_NOW` is evaluated by the node, so it may not
match the user's local clock or request-dispatch time exactly.

## 5. Selection and document metadata

Collection queries expose ordinary fields and, where generated:

- `_docID` - immutable document identifier;
- `_deleted` - soft-deletion state;
- `_version` - current head commit set;
- relation selections;
- aggregate fields;
- `GROUP` selections;
- `SIMILARITY` projections.

The field picker groups metadata separately from collection fields. Hoverable
`?` help describes the metadata contract and links to the relevant local
inspector. `_version` opens History; `_deleted` opens deletion semantics;
`_docID` offers safe copy and reveal-in-navigator actions.

## 6. Query arguments

Current root collection selectors can expose:

- `cid: [ID!]` for historical state;
- `docID: [ID!]` for exact document scope;
- `filter` for server-side predicates;
- `groupBy`;
- `limit`;
- `offset`;
- `order`;
- `showDeleted`.

The context rail keeps non-default `cid`, `showDeleted`, transaction, and actor
state visible beside Run. Historical execution is never shown as current data.
`limit: 0` and an empty `docID`, `order`, or other collection behave according
to the generated contract, and the form explains when an empty collection is
ignored versus intentionally selects nothing.

## 7. Filter system

### 7.1 Composition

Collection filters support:

- `_and`;
- `_or`;
- `_not`;
- `_docID`;
- field predicates;
- relation predicates where generated;
- `_alias: JSON` for predicates over aliased selections.

The filter builder is a typed expression tree. It supports keyboard reordering,
nesting, duplication, and conversion to source without drag as the only path.
Every group shows its boolean operator in text; line shape and indentation are
supplemental.

### 7.2 Operators

The editor reads exact operators from the selected node schema. At the audited
revision, the common matrix is:

| Field family | Current operators |
|---|---|
| String and Blob | `_eq`, `_neq`, `_in`, `_nin`, `_like`, `_nlike`, `_ilike`, `_nilike` |
| Int, Float variants, DateTime | `_eq`, `_neq`, `_gt`, `_geq`, `_lt`, `_leq`, `_in`, `_nin` |
| Boolean and ID | `_eq`, `_neq`, `_in`, `_nin` |
| Scalar lists | `_all`, `_any`, `_none`, `_eq`, `_neq` as generated |

Current spellings are `_geq` and `_leq`. DefraStudio must not offer older
`_gte` or `_lte` spellings unless the connected node's introspected contract
actually contains them.

### 7.3 Pattern help

For `_like`, `_nlike`, `_ilike`, and `_nilike`, a contextual `?` popover
explains wildcard behavior with a generated, non-sensitive example. It must
not claim locale, collation, regex, or index behavior that the node does not
report.

### 7.4 Validation and fixes

The builder verifies before dispatch:

- field exists in the selected schema version;
- operator is supported for the exact field/list/nullability kind;
- literal can be encoded for the input type;
- required values are present;
- alias target exists and is unambiguous where locally provable;
- `docID`, `limit`, and `offset` have valid shapes/ranges;
- a relation predicate points to the expected related input type;
- a mutation filter with broad or empty scope receives the correct safety
  classification.

Diagnostics contain a source range, plain-language cause, exact node/schema
context, and one or more deterministic fixes. Applying a fix always previews
the AST edit. A question-mark affordance explains the concept; it does not hide
the error itself behind hover.

## 8. Ordering, paging, and result scope

Ordering is a typed ordered list of field/direction entries, including
`_docID` and `_alias` where generated. The UI:

- preserves order precedence visibly;
- rejects duplicate contradictory entries locally;
- distinguishes node ordering from local table sorting;
- shows offset/limit in the result evidence header;
- does not call a returned page the total result count;
- offers keyset paging only when a future node contract proves it.

Server `limit` and `offset` remain in the DQL source. Table virtualization is a
presentation concern and never changes query scope.

## 9. Relations

DefraDB relations may represent one-to-one, one-to-many, and many-to-many
shapes, including nested traversal. Current source tests also exercise
fragments within relation selections.

The relation composer provides:

- schema-defined direction and cardinality;
- primary-side evidence where `@primary` applies;
- generated or explicit relation name;
- nested fields, filters, order, page, groups, and aggregates as supported;
- cycle and depth budgets;
- a breadcrumb back to the host selection;
- response-shape preview.

Relation results can be opened as nested table/document data or as a secondary
relation graph. The graph never implies a stored edge direction beyond the
schema evidence and always has a synchronized exact list.

`@exhaustive` is a visible advanced query choice for relation-order cases that
can otherwise omit orphan parent rows. Its `?` help says that it requests more
complete results at a performance cost; it is not a generic accuracy switch.

## 10. Grouping and aggregates

Current generated aggregate families are:

- `AVG`;
- `COUNT`;
- `MAX`;
- `MIN`;
- `SUM`.

Aggregates can be field-scoped, filtered, nested, and composed with grouping
where generated. `GROUP` exposes the records belonging to a group, subject to
its own supported selection arguments.

The aggregate builder must enforce generated constraints, including:

- a numeric aggregate needs a property/selector;
- immediate selections under `groupBy` obey grouping rules;
- non-numeric fields are not offered to numeric aggregates;
- aggregate-specific filters use the generated input type;
- null/empty result semantics remain visible rather than coerced to zero;
- aliases used for order/filter are retained exactly.

The result renderer offers an exact grouped table and JSON tree. Charts are an
optional user-created representation only when axes, missing values, units,
and aggregation scope are explicit. The product does not invent dashboard
charts from arbitrary query output.

## 11. Similarity and embeddings

`SIMILARITY` reports cosine similarity between a compatible vector field and a
provided vector. The node schema determines the exact field argument shape.
The workbench provides:

- vector dimension and numeric-type validation when the schema makes it
  knowable;
- named result aliases for multiple similarity calculations;
- ordering/filter composition only where accepted by the contract;
- clear separation between stored vector values, generated embeddings, and
  similarity scores;
- disclosure of the selected embedding provider, model, URL, template, and
  source fields when available.

The audited embedding directive accepts fields, model, provider, template,
and URL. Current providers in source are `ollama` and `openai`. Inline
embedding generation can call an external provider during mutation and can
therefore add latency and disclose configured source-field content. Before a
mutation, DefraStudio shows a data-egress summary and does not send a sample to
the provider merely to render the form.

The current runtime joins source values with newlines and stores but does not
apply the exposed template. The editor labels it `stored, not executed by this
DefraDB build` and does not generate a template preview or claim templated
provider input.

Current source also requires a compatible vector target (typically a non-null
Float32 list), rejects invalid source-field references and embedding cycles,
and preserves a vector explicitly supplied by the user. Diagnostics should
map those failures to the directive fields and offer fixes, never silently
rewrite the schema.

## 12. Mutations

Current generated mutation families are:

| Mutation | Semantics and primary checks |
|---|---|
| `add_<Collection>` | Adds one or many inputs and returns selected fields |
| `update_<Collection>` | Updates matching `docID`/filter scope; omitted criteria can target all documents |
| `delete_<Collection>` | Soft-deletes matching scope; omitted criteria can target all documents |
| `upsert_<Collection>` | Filter must match zero or one document; adds or updates accordingly |

Add can expose `encrypt` for whole-document encryption and `encryptFields` for
per-field encryption. These controls are separate from at-rest encryption,
searchable encryption, and commit signing.

The mutation composer always shows:

- selected node, actor, collection and active version;
- transaction binding;
- exact target rule;
- requested projection/result shape;
- input values with sensitive-field redaction controls;
- encryption and signing context;
- affected-scope estimate only when obtained from a separate supported read;
- generated DQL and variables;
- validation and known rollback limits.

An update or delete with no criteria is a broad-scope consequential mutation.
An empty `docID` list can have different semantics than omitted criteria and
must remain distinguishable in the generated source and review copy.

For upsert, the UI recommends an index on stable filter fields but never claims
one is required or automatically creates it. If the filter matches more than
one document, the error names the filter and offers `Inspect matches`; it does
not retry as update-all.

Document delete is a soft CRDT mutation in the audited implementation. It
removes current index entries and preserves history. Permanent removal belongs
to collection truncate or node purge, never the delete composer.

## 13. Encryption and signing in DQL

DefraStudio models four different controls:

1. datastore at-rest encryption;
2. document or field payload encryption on add;
3. searchable encrypted equality indexes and their P2P lookup path;
4. commit signing.

The editor never labels these as one `secure` state. Queryability, local key
readiness, peer availability, decryption ability, and signature verification
are separate evidence.

Searchable encrypted queries are query-only in the audited generated schema;
encrypted-query subscriptions are not generated. The editor capability-gates
that operation and explains the equality-only and P2P prerequisites.

## 14. Time travel and commit queries

Historical document state can be selected with `cid`. The CID may identify an
older document commit or a branchable collection commit. A non-matching CID
returns an empty result rather than proving absence at every node.

The global `_commits` selector currently exposes:

- `cid`;
- `depth`;
- `docID`;
- a commit filter, currently including `fieldName` predicates;
- `groupBy`;
- `limit` and `offset`;
- `order`.

Commit results include CID, collection-version ID, CBOR-encoded delta, DocID,
field name, height, heads, links, and signature. The dedicated causal-history
contract owns their visualization and caveats. The DQL editor provides typed
builders and direct handoff to that workspace.

Height is a DAG position, not a date. The query builder must never offer a
calendar/range control for height or call ordering by height chronological.

## 15. CRDT-aware authoring

Current CRDT kinds are:

- `lww` - last-write-wins register;
- `pcounter` - positive counter;
- `pncounter` - positive-negative counter.

Counter updates represent increments, not replacement of an absolute value.
The mutation form therefore labels counter input `Change by` and previews the
locally expected arithmetic only as an illustration, not guaranteed final
replica state.

Current schema text warns that integer counter overflow rolls from int64 max
to int64 min, while floating overflow behaves as a no-op. DefraStudio performs
local bound checks when current value and input are available, still treating
concurrent remote changes as unknown.

Accumulated counter fields cannot currently be indexed. Schema and index
builders provide that deterministic diagnostic before dispatch.

## 16. Subscriptions

The audited subscription path is update-event driven:

- it does not emit an initial snapshot;
- add, update, delete, and commit events may produce results;
- collection filters, `docID`, `cid`, result projection, and deleted visibility
  can apply;
- empty filtered results are suppressed;
- cancellation stops the local subscription context;
- current implementation consumes the first top-level selection;
- top-level aggregate/non-document return shapes are unsupported by the
  document-only result path;
- encrypted-query subscription roots are not generated;
- Explain on a subscription is rejected.

The UI labels this `Listen for matching changes`, not `live query snapshot`.
It offers an explicit, separate `Load current snapshot` read when desired.
The event stream shows connection state, event observation time, bounded
buffer/drop policy, matching document identity, partial errors, pause/resume
semantics, and context changes. It never promises replay, ordering across
peers, exactly-once delivery, or persisted cursor recovery without a future
contract.

The editor emits a diagnostic when more than one top-level subscription field
is present and offers to split them into separate tabs. It disables aggregate
and encrypted subscription roots for the audited capability profile.

## 17. Explain and transactions

Current Explain types are `simple`, `debug`, and `execute`:

- Simple exposes the semantic plan without normal result execution.
- Debug exposes verbose structural detail.
- Execute iterates the plan and gathers supported counters.

Execute on a mutation performs the mutation. It is presented as `Run and
Explain`, passes through mutation review, and stays disabled for production
use until a dedicated transaction path proves every side effect is discarded.
Inner Explain execution errors are inspected even when the outer GraphQL
errors are empty.

Explicit transactions can be created read-only or writable and bound to
requests by transaction ID. The UI does not invent isolation levels,
savepoints, write-set inspection, or an authoritative expiry state that the
node does not expose. Cross-origin browser transactions require a same-origin
broker until the transaction header is accepted by CORS.

## 18. Error and diagnostic model

### 18.1 Phases

Errors are classified by phase:

- local syntax;
- local schema/type validation;
- local safety policy;
- capability negotiation;
- request construction;
- transport/CORS/TLS;
- authentication/token/audience;
- node authorization;
- GraphQL validation;
- planner/execution;
- partial response;
- subscription stream;
- result decoding/presentation.

The original node error remains available in a technical detail panel. Plain-
language summaries never discard paths, locations, extension fields, inner
Explain errors, or partial data.

### 18.2 Fix cards

A fix card is shown only when its precondition can be proven. Each card has:

- `Why this happened`;
- affected source range or typed field;
- `What to check` in deterministic order;
- one safe edit or navigation action;
- generated diff/command preview;
- node and schema revision used for the advice;
- limits of the advice.

Examples include:

- replace an operator with one introspected for the field type;
- select the missing required upsert filter;
- add a numeric aggregate field;
- split a multi-root subscription;
- remove Explain from a subscription;
- switch from an encrypted subscription to a normal query or separate event
  workflow;
- inspect an upsert filter that matched multiple documents;
- choose an active schema version;
- open Access Studio for an authorization denial without claiming which
  relation will grant access;
- open Network and Encryption readiness for an encrypted-index lookup.

No fix card silently changes authority, adds an index or relation, broadens a
filter, switches actor/node, commits a transaction, or reruns a mutation.

### 18.3 Contextual help

Hoverable and focusable `?` controls are used for concepts whose labels cannot
carry the full distinction: CID, height, `@exhaustive`, `UTC_NOW`, alias
filters, counter changes, encryption kinds, Explain modes, transaction age,
and subscription delivery. Each popover:

- works by keyboard, pointer, and touch;
- opens on click/focus as well as hover;
- has a concise definition, consequence, and local `Learn more` target;
- avoids covering the control it explains;
- contains no essential error state available only on hover.

## 19. Editor composition

The desktop workbench uses:

```text
context band
operation tabs and run controls
source editor | optional typed composer
variables / headers / transaction / history drawer
results / explain / request / errors
evidence footer
```

On narrow screens these become a single ordered route with sticky context and
Run controls. Composer, source, and results are modes, not squeezed columns.

The command palette can create an operation, select a collection, insert a
field or fragment, open variables, run, stop waiting, start/stop a
subscription, Explain, format, open generated schema, reveal a result, compare
runs, and open History/Access/Network context. Destructive mutations still
require their normal review surface.

## 20. Result representations

Every response begins with exact evidence and then offers compatible views:

- table for flat/repeated document sets;
- document detail/cards for nested data;
- JSON tree;
- raw JSON;
- relation graph when actual relation fields are present;
- grouped table for group/aggregate shapes;
- stream timeline for subscriptions;
- commit table/DAG handoff for commit results.

Views are derived from the same immutable response envelope. Local filtering,
sorting, column pinning, expansion, and formatting are labeled local and do
not change the node query.

The result header separates:

- GraphQL data and errors;
- response item count when structurally knowable;
- mutation affected scope only when returned or separately verified;
- client-observed wall time and bytes;
- server Explain counters;
- page/truncation state;
- current versus historical context.

## 21. Capability handshake

Until DefraDB exposes a dedicated capabilities endpoint, the adapter builds a
bounded profile from:

- version/build information where available;
- node options where available and sanitized;
- GraphQL introspection;
- OpenAPI/known HTTP surface;
- safe, non-mutating probes only when necessary;
- explicit runtime kind: same-origin HTTP, brokered HTTP, browser-WASM, or
  local companion.

The profile records `supported`, `unsupported`, `unknown`, `unauthorized to
inspect`, and `probe failed`. Unknown never becomes false. Capabilities are
invalidated on node/build/schema/context change.

## 22. Acceptance scenarios

1. Build and run a filtered, ordered, paged query without editing source, then
   switch to source and back with no AST loss.
2. Compose aliases, fragments, nested relations, variables, aggregates, and a
   group, then render an exact grouped result and raw response.
3. Enter `_gte` for a current numeric field, receive a source-linked `_geq`
   suggestion, preview the change, and apply it explicitly.
4. Select a historical CID, run a query, and preserve a persistent historical
   context label through table, document, JSON, and History handoff.
5. Stage a broad update with no filter, see its exact target semantics, add a
   filter, inspect matches, and execute once through the command gateway.
6. Stage an encrypted add and distinguish payload encryption, searchable
   encryption, at-rest encryption, and signing before submission.
7. Create an upsert whose filter matches several documents, preserve the node
   error, inspect matches, and never fall back to update-all.
8. Start a subscription and see no invented initial snapshot; load the current
   snapshot separately and distinguish it from later events.
9. Attempt a multi-root, aggregate, encrypted, or Explain subscription and
   receive capability-specific guidance before dispatch.
10. Build an embedding mutation and review provider, endpoint, selected source
    fields, data-egress consequence, and expected latency boundary.
11. Run a normal query and all supported Explain modes while keeping client
    observations separate from server counters.
12. Use all composition, help, error, Run, result, and subscription controls by
    keyboard at 360 CSS pixels and 200 percent zoom.

## 23. Source evidence index

Primary audited paths in the read-only DefraDB checkout:

- `internal/request/graphql/schema/testfixtures/schema.simple.gen.graphql`
- `internal/request/graphql/schema/generate.go`
- `internal/request/graphql/parser/request.go`
- `internal/db/subscriptions.go`
- `internal/planner/explain.go`
- `internal/planner/planner.go`
- `client/request/explain.go`
- `tests/integration/query/simple/`
- `tests/integration/query/mutation/`
- `tests/integration/query/advanced/`
- `tests/integration/subscription/`
- `tests/integration/encryption/`

This index supports audit reproducibility. Shipped help must use the selected
node's actual contract instead of exposing checkout paths.
