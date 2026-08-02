# Query analysis workbench

## 1. Purpose

The Query workspace supports authoring, normal execution, subscriptions,
Explain, result inspection, comparison, history, and reproducibility. It must
be useful today without pretending DefraDB exposes a complete query profiler.

Evidence in this document is based on DefraDB revision
`30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.

## 2. Actions and names

| Product action | DefraDB mode | Executes operation | Returns ordinary data | Default availability |
|---|---|---:|---:|---|
| Run | no Explain directive | yes | yes | primary |
| Explain plan | `simple` | no | no | primary Explain action |
| Debug plan | `debug` | no | no | advanced |
| Run and Explain | `execute` | yes | no; returns plan/metrics | query operations only initially |
| Subscribe | subscription | opens live event stream | events | capability and shape gated |

The UI does not use `Analyze` or `Profile` as a generic synonym because those
words imply timing and resource telemetry that DefraDB does not currently
return.

## 3. Critical mutation safety

`@explain(type: execute)` executes mutation planner nodes. In the ordinary
implicit request path, the database creates a writable transaction and commits
when the outer GraphQL error list is empty.

Explain execution errors can be returned inside:

- `data.explain.executionSuccess`;
- `data.explain.executionErrors`;

without an outer GraphQL error. Therefore an Explain execution error is not a
reliable automatic rollback signal, and partial mutation work may be committed.

### Release rule

Mutation Run and Explain is disabled by default. Enabling it requires all of:

1. create a dedicated writable explicit transaction;
2. execute only the reviewed mutation Explain request inside it;
3. parse outer errors plus Explain success/errors;
4. always discard the entire transaction;
5. verify the remote discard response directly;
6. mark the outcome uncertain if discard cannot be verified;
7. integration-test add, update, delete, upsert, event publication, indexes,
   ACP effects, and any non-transactional side effect;
8. never offer Commit for this dedicated transaction.

Until all eight gates pass, the UI offers Simple and Debug Explain for a
mutation and normal reviewed Run separately.

## 4. Explain evidence that exists

### Top-level Execute fields

- `executionSuccess`;
- `executionErrors`;
- `planExecutions`;
- `sizeOfResult`;
- `sizeOfResultSoFar` when execution fails after partial output.

`sizeOfResult` is top-level plan output. It is not a universal affected-
document count.

### Node-level work counters

| Node family | Currently observable counters |
|---|---|
| Scan/orphan lookup | `iterations`, `docFetches`, `fieldFetches`, `indexFetches` |
| Select/filter | `iterations`, `filterMatches` |
| Update | `iterations`, `updates` |
| Add/delete | `iterations` |
| Group | `iterations`, `groups`, `childSelections`, hidden before offset, hidden after limit |
| Join/order/limit/similarity/aggregate/DAG scan | primarily `iterations` |
| Upsert and some wrappers | no node-specific attributes |

These are engine work counters. They are not milliseconds, estimated cost,
rows, bytes, cache hits, peer hops, memory, CPU, or I/O.

### Plan attributes

Depending on node and mode, plan output can include:

- collection ID/name;
- field and child field names;
- filters;
- limit/offset;
- index/prefix sources;
- input/add/update data;
- join type/direction;
- root/subtype and concrete planner node name.

Plan values can contain user data or identifiers. Raw plan persistence and
export pass through the same redaction policy as queries/results.

## 5. Evidence that does not exist in the current public contract

- server parse time;
- validation time;
- planning time;
- server execution duration;
- commit duration;
- estimated optimizer cost;
- estimated cardinality;
- universal affected-document count;
- request ID or active-request registry;
- authoritative ordinary-request cancellation;
- cache hit/miss;
- network bytes or peer hops;
- CPU, memory, disk I/O, or index size;
- peer latency, replication lag, or queue depth;
- authoritative transaction remaining TTL;
- action percent complete.

The UI omits these values. It does not show zero, `N/A`, a gray fake chart, or
a derived estimate unless the derivation is an explicit separate feature with
inputs and limitations.

## 6. Normal result evidence

Current GraphQL results contain data and errors, without server timing
extensions. DefraStudio can truthfully show:

- client round-trip duration measured around the request;
- client observation start/end;
- HTTP status and safe response metadata;
- GraphQL data and error list;
- returned top-level item count when structurally determinable;
- loaded page/event count;
- selected node/actor/transaction/API/schema context;
- operation and variables hash;
- client cancellation/timeout state;
- raw response size only if the browser actually measures received bytes and
  labels it as a client measurement.

DefraStudio cannot call client round-trip `query execution time` or returned
array length `total documents`.

## 7. Query editor composition

```text
tab/title and context
operation selector | read/mutation/subscription class | Run menu | Stop
editor
variables | safe headers | schema docs | generated request
results | errors | Explain | activity | history
```

### Run menu

- Run current operation.
- Run selection, only when it parses as a valid supported operation.
- Run document, only for unambiguous operation selection.
- Explain plan.
- Debug plan.
- Run and Explain, only for supported non-subscription operations and subject
  to mutation gating.
- Subscribe, only for a supported subscription shape.

The last-used Explain mode can persist per local workspace, but the primary
button always reads `Run`; it never silently changes a normal run into Execute
Explain.

## 8. Results composition

### Header

- completion state: complete, partial, limited, paginated, streamed, cancelled,
  stop-waiting, failed, or outcome unknown;
- operation and read/write class;
- returned/loaded count with exact noun;
- client round-trip duration;
- server metrics badge only when server-provided;
- observation timestamp;
- node, actor, transaction, schema/API fingerprints;
- retained/not-retained history state.

### Views

- Table for repeated object-like values.
- Document for one selected item and nested data.
- JSON tree for arbitrary structured data.
- Raw response retrieved/rendered on demand.
- Errors alongside partial data, not in a separate failure universe.
- Explain plan/tree when that coordinated request exists.

### Value handling

- Full accessible values remain available when visual text truncates.
- Large strings/binary-like values open in a bounded value inspector.
- Protected values can be redacted by policy and remain typed as protected,
  not empty.
- Copy/export actions state whether values are formatted, raw, truncated, or
  redacted.

## 9. Explain plan presentation

The exact primary view is a recursive tree/table because planner output is a
tree of concrete engine nodes and can change between revisions.

Columns:

- path and node type;
- collection/field/source summary;
- iteration/work counters;
- filter/input presence;
- execution error marker;
- raw attribute count;
- evidence/source and engine revision.

The secondary graph shows the same normalized nodes and edges. Selection is
synchronized with the table and inspector. Unknown node types use a generic
renderer that preserves raw fields, rather than failing or misclassifying.

The inspector shows:

- exact node name and path;
- known semantic summary;
- raw attributes;
- work counters with definitions;
- local comparison delta when two compatible runs are selected;
- links to collection, field, index, or filter details;
- engine revision and unknown-field warning.

### Visual emphasis

- Error path: danger pattern and explicit error label.
- Selected path: DefraDB cyan evidence rail.
- Highest comparable work counter: optional relative emphasis only within the
  same counter and execution.
- Missing counter: no bar or zero.
- Non-executed Simple/Debug nodes: structural styling, not faded failure.

## 10. Subscriptions

Current support is a future-change event stream, not a query plus initial
snapshot. The product may offer `Load current, then subscribe`, but displays
the initial query and subscription as two coordinated operations.

Current shape constraints include:

- no Explain for subscriptions;
- effectively one top-level subscription selection;
- no aggregate subscription result support;
- no encrypted query subscription support.

The editor validates these constraints before opening a stream. Stop is a real
context cancellation for the subscription. The UI continues draining/closing
the client channel after cancellation to avoid a blocked reader.

## 11. Cancellation vocabulary

| Operation | Product control | Promise |
|---|---|---|
| Ordinary query/mutation | Stop waiting | Cancels browser wait/request context; node completion/rollback is unverified |
| Subscription | Stop subscription | Cancels the subscription context and closes/drains the stream |
| Timed P2P sync | Cancel/stop sync | Uses supported context/timeout path; final state is verified where possible |
| Action such as index/truncate | No Cancel initially | Public API lists actions but exposes no action-cancel command |
| Import/export | Adapter-specific | Label exact browser, companion, or server cancellation semantics |

If an ordinary mutation request loses contact, its result is `outcome unknown`.
The UI offers target verification and prohibits automatic retry.

## 12. Transactions in Query

- Auto request: ordinary implicit transaction behavior; no persistent tray.
- Explicit read-only transaction: safe query grouping where supported.
- Explicit writable transaction: visible tray, serialized commands, manual
  Commit or Discard.
- Transaction list: only transactions created by this DefraStudio session;
  never presented as all node transactions.
- Age: local time since creation/request only; remote server age and remaining
  TTL are unknown unless a future contract reports them.
- Pending changes: locally issued operations only, not the authoritative
  server write set.
- Interrupted writable transaction: marked uncertain and blocked from further
  commands until Discard is verified or the user explicitly abandons it.

No isolation selector, savepoint, nested transaction, or transaction monitor
ships without an engine contract.

## 13. Run comparison

Two runs are strictly compatible for metric comparison only when these match:

- node identity and API/build revision;
- actor/authorization relevance;
- schema fingerprint;
- operation text/normalized hash;
- operation name and variables hash;
- transaction/read mode;
- Explain mode;
- plan node identity/counter definition.

When contexts differ, DefraStudio still offers a raw side-by-side comparison
but labels the confounders and avoids percent improvement claims.

## 14. Instrumentation requests for future DefraDB versions

Highest-value additions:

1. request ID and authenticated active-request/cancel contract;
2. structured parse/validate/plan/execute/commit timings;
3. ordinary-query counters without Execute Explain rerun;
4. consistent mutation affected-document counts;
5. authoritative transaction age/TTL/read-only/pending state;
6. subscription ID, active count, event rate, dropped/backpressure state;
7. action progress and cancellation;
8. peer latency, throughput, retry, queue, and replication-lag evidence;
9. store/index size, health, selectivity, and hit counters;
10. authenticated remote metrics/events contract.

Every new field enters through capability/version negotiation and fixture
tests; the UI does not infer support from a version string alone.

## 15. Acceptance tests

- Simple Explain never mutates add/update/delete/upsert fixtures.
- Mutation Execute Explain remains unavailable without the rollback feature
  flag and required capability tests.
- Execute Explain reports inner execution errors when outer GraphQL errors are
  empty.
- Simple, Debug, and Execute outputs tolerate unknown node/attribute fields.
- Client round-trip cannot render under a `server` metric label.
- Missing counters render absent, not zero.
- Partial GraphQL data/errors render together.
- Stop waiting cannot show `server cancelled` without a server receipt.
- Subscription Stop cancels and drains the stream.
- Context switch suppresses late query, Explain, and subscription data.
- Compare blocks performance claims when compatibility fields differ.
- Screen reader and keyboard can select every plan node in tree and graph-
  equivalent views.
