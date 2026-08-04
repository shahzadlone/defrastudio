# R03.2 request settlement and stream ownership kernel

> Status: completed implementation contract. This framework-independent slice
> passed its aggregate, evidence ledger, and independent clean-audit gates
> before the focused R03.2 commit.

## 1. Purpose

R03.2 prevents asynchronous work from publishing into the wrong node, actor,
credential, transaction, schema, temporal, runtime, or pane context. It defines
truthful local stop semantics, first-terminal-wins request settlement, one
controller and one ingress reader per stream, synchronous stale-context
revocation, bounded event admission, and cleanup/drain ownership.

This is an application coordination kernel. It does not send a request, open a
stream, interpret a response, redact an error, schedule a retry, persist an
activity, or render UI. Adapters and infrastructure will execute the closed
effects emitted by this kernel in later slices.

## 2. Audited source facts

The upstream evidence remains DefraDB revision
`30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.

- Ordinary HTTP requests carry a Go request context, but not every execution
  path proves prompt server termination. Studio therefore says **Stop waiting**
  and never infers rollback or non-execution.
- Browser-WASM request calls use `context.Background()` and expose no
  `AbortSignal`. A local timeout or detached view is not engine cancellation.
- Subscriptions are update-event streams. They do not include an initial
  snapshot, upstream event timestamp, sequence, event ID, resume cursor,
  heartbeat, or exactly-once guarantee.
- The current engine consumes only the first subscription and first top-level
  selection, suppresses empty results, assumes document-shaped result data,
  and can deliver data with errors.
- Embedded subscription context cancellation unsubscribes and closes its result
  channel. Cancellation must still be paired with draining/closing by the
  adapter so a producer cannot remain blocked.
- The Go HTTP subscription bridge sends through an unbuffered channel. An
  abandoned consumer can strand the reader and response body.
- Server SSE observes request disconnect, but it supplies no cancellation
  receipt. Local close is evidence of local cleanup, not proved server
  cancellation.
- Browser-WASM wraps the subscription channel in an async iterator without a
  repository-proven close/return bridge. DefraStudio keeps Browser-WASM
  subscriptions unavailable until cleanup interoperability is proven.
- Native/C bindings expose an explicit close primitive. A future adapter must
  call it and obtain local cleanup acknowledgement; stopping local consumption
  alone is insufficient.
- Subscription events are evaluated in a fresh transaction per update. They
  are not bound to a long-lived explicit DefraDB transaction.
- DefraDB exposes no Studio context revision, request-owner generation, active
  request registry, or stale-response guard. These are Studio invariants.

Primary source locations include `http/client.go`, `http/handler_store.go`,
`internal/db/subscriptions.go`, `internal/db/request.go`, `internal/db/store.go`,
`internal/db/txn.go`, `js/client_store.go`, and `cbindings/subscription*.go` in
the audited DefraDB tree.

## 3. Layer and dependency decision

R03.2 introduces `@defrastudio/application`, depending only on
`@defrastudio/domain`.

```text
@defrastudio/application -> @defrastudio/domain
@defrastudio/domain      -> no package/runtime/platform dependency
```

The domain package owns branded identifiers and immutable structural context
identity. The application package owns request/stream registries and transition
rules. It imports no React, browser, Node, network, storage, clock, timer,
adapter, or transport implementation. Every side effect is a closed immutable
instruction returned to the caller.

The dependency gate treats exact-version links between private workspaces as
internal graph edges, not third-party distributed runtime packages. It still
requires root-workspace membership, a private allowed-license target, matching
name/version, and exact npm lockfile link. Every lockfile link is checked,
including links that are not reachable from a declared direct edge.

One authoritative request coordinator and one authoritative stream coordinator
exist per active Studio workspace/runtime session. Panes and features receive
those authorities; they do not mint private coordinator instances that could
bypass owner, transaction, or logical-stream exclusivity. Both coordinators
retain bounded uniqueness/tombstone state. Rotate them only at a quiescent
session boundary after every owner is released and every uncertain outcome or
cleanup quarantine is resolved or deliberately carried into an explicit
recovery record.

## 4. Structural context identity

Every request attempt and stream epoch captures a frozen structural context
identity minted from an opaque `ContextSnapshot`. It includes the complete R03.1
context scope, not only instance/revision. This protects against an erroneous
caller constructing two materially different snapshots with the same revision.

Admission compares the captured identity with a freshly minted identity for the
currently active snapshot immediately before publication. A mismatch revokes
local ownership synchronously. Protected payloads and admitted-event references
must be discarded before a replacement context is activated.

Context identity contains only the already-modeled structural values and
fingerprints. Presentation labels and raw transaction/schema/temporal IDs remain
excluded.

## 5. Request contract

### 5.1 Identity and ownership

Each attempt captures:

- logical `RequestId`;
- unique `AttemptId` for this dispatch attempt;
- local `RequestOwnerId` for the consumer slot;
- monotonic owner generation;
- structural context identity;
- operation ID and parameter fingerprint;
- request class and replay policy;
- explicit cancellation contract.

Only a coordinator-minted opaque ingress lease may settle an attempt. Request
and attempt strings are metadata, not capabilities. Duplicate attempt IDs fail
closed for the lifetime of the coordinator. A coordinator retains at most
100,000 attempt IDs; reaching that ceiling fails closed and requires quiescent
session rotation, never silent eviction.

### 5.2 Request classes

The closed request-class set is:

- `read`;
- `mutation`;
- `authority-write`;
- `transaction-control`;
- `destructive`.

Only reads may opt into owner replacement. Every side-effecting class rejects
an occupied owner, declares replay `never`, and never auto-retries. A later
explicit safe-read retry is a new attempt and generation; partial payloads from
attempts never merge.

Transaction ownership is scoped by trusted observed node-identity fingerprint
plus explicit transaction fingerprint. Endpoint aliases to the same node do not
split ownership. A bound transaction is rejected when its server binding or
trusted observed node identity is unproved. Requests in that server transaction
serialize across presentation owners, context revisions, context instances, and
endpoint aliases. Different trusted nodes may use the same transaction
fingerprint independently.

Transaction-control requests declare an explicit effect: `none` outside a bound
transaction or `close-bound` for commit/discard in one. A completed close marks
that server transaction closed so an unchanged stale context cannot reuse it.
A normalized failure or proved cancellation leaves it available; deadline or
transport loss makes it uncertain. A partial close response is also uncertain,
never published as a proved close. Read-only transactions reject data/
authority/destructive writes but still admit `close-bound` transaction control
so they cannot be stranded. Uncertainty is cleared only by the original opaque
owner lease plus an exact digest-referenced resolution receipt.

### 5.3 Cancellation contracts

Cancellation is a union, never a boolean:

| Contract | Local effect | Truthful claim |
|---|---|---|
| `detach-only` | revoke presentation ownership | stopped waiting; remote outcome unverified |
| `client-abort` | request one client/transport abort | stopped waiting; remote outcome unverified |
| `server-cancel` | request server cancellation | cancellation pending until a typed receipt proves it |

The cancellation contract is capability-proved adapter input, not discovered
by this pure coordinator. At the audited revision Browser-WASM requests map to
`detach-only`; its call surface proves neither client abort nor server cancel.
If a later adapter cannot execute an emitted effect, it reports adapter failure
and preserves outcome unknown—it never upgrades non-execution into proof.

Stopping before dispatch is locally known cancellation. Stopping, timing out,
or losing transport after dispatch for any side-effecting request produces
remote **outcome unknown** unless a trusted server receipt proves cancellation
or a later verification proves the postcondition. Abort errors arriving after
local stop do not become request failures.

### 5.4 Settlement and races

Transport normalization occurs before coordinator ingress. The coordinator
models only closed observations: completed, partial, normalized server failure,
transport loss, deadline, or proved server cancellation. Runtime validation
rejects malformed modeled fields. Unknown keys on an enriched adapter object
are ignored and never retained; raw `Error`, stack, URL, header, query,
variables, response body, and arbitrary metadata cannot enter a snapshot or
effect.

Rules:

1. First accepted terminal observation wins.
2. A duplicate or late terminal cannot change state or publish data.
3. A context mismatch, owner replacement, owner disposal, or user stop revokes
   publication before remote cleanup begins.
4. Older same-context generations cannot publish after a newer read starts.
5. Late payloads are discarded, not serialized into diagnostics.
6. R03.2 performs no post-terminal evidence refinement. A future separately
   authorized evidence-only API may accept a safe receipt attributed to the
   original lease; a late result cannot re-enter active state or a reusable
   cache.
7. Terminal order uses synchronous coordinator ingress, never timestamps.

Every entry point carrying a current context reconciles ownership before an
ordinary phase/duplicate/observation error can mask staleness. Revocation
effects remain visible even when a malformed terminal is then rejected. The
first later valid terminal still latches once and cannot publish into the stale
context.

Closed request effects are limited to discard protected state, detach local
wait, abort the client transport, request server cancel, and verify an uncertain
outcome. Effects contain only branded local IDs and enums.

## 6. Stream contract

### 6.1 Single ownership

A logical `StreamId` has exactly one application controller, regardless of
presentation owner, and exactly one coordinator-minted ingress lease for its
current epoch. Components may later consume read-only snapshots; they never
read the adapter source or own cleanup. R03.2 does not share, deduplicate,
transfer, or reference-count an underlying stream.

Each stream captures:

- logical `StreamId`;
- unique `StreamEpochId` for the connection attempt;
- `StreamOwnerId` and monotonic generation;
- complete structural context identity;
- operation and parameter fingerprints;
- close/drain contract;
- immutable buffer policy.

An owner and its logical stream ID stay occupied until cleanup is proved. A
detach-only or failed cleanup enters an unconfirmed quarantine and blocks reuse
by either another owner or another stream rather than pretending the listener
disappeared. A coordinator retains at most 100,000 unique epoch IDs; capacity
exhaustion fails closed and requires quiescent session rotation.

Cleanup proof is bound to the exact owner, logical stream, epoch, and close
contract. A generic evidence reference or a receipt from another epoch cannot
release ownership. `transport-closed` proves cleanup only for a
`transport-close` contract; it cannot stand in for context cancellation or an
upstream-handle close. A normalized remote-complete observation or an exact
typed cleanup receipt can prove completion for the current epoch.

Explicit transaction-bound streams are rejected at this audited revision.

### 6.2 Lifecycle

Internal lifecycle states are allocated/connecting, open, retry-wait, paused-
local, close-requested, draining, detached-unconfirmed, closed, and failed.
Product presentation may derive connecting/open/retrying/paused/closed/failed
without erasing the exact internal reason.

- Pause is local delivery/admission state unless an adapter proves source pause.
  The owner continues draining and drops/counts incoming events as necessary.
- Remote complete, transport closed, cleanup confirmed, adapter failure, and
  cleanup timeout remain different observations.
- Stop/close is idempotent and emits at most one upstream close and one drain
  instruction.
- No event after revocation, close request, terminal state, or context mismatch
  enters the protected buffer.
- Reconnect is not automatic in R03.2. A future capability-proved safe read
  reconnect requires cleanup proof bound to the previous epoch, uses a new
  epoch under the identical current context, and permanently records a
  continuity gap because no replay cursor exists.
- Exact cleanup proof is consumed even when context has become stale, retry is
  disabled, the epoch limit is reached, or the normalized diagnostic code is
  invalid. In those cases the old epoch closes/releases locally without
  emitting a second upstream-close instruction. Invalid or mismatched proof
  never prevents stale-context revocation.

### 6.3 Close contracts

| Contract | Required effects | Completion claim |
|---|---|---|
| `detach-only` | detach and keep draining if possible | cleanup unconfirmed; owner quarantined |
| `transport-close` | close transport once, then drain/drop to close | local transport cleanup only |
| `subscription-context-cancel` | cancel context once, then drain/drop to close | local subscription cleanup only |
| `upstream-handle-close` | close native handle once, then drain/drop | local upstream-handle cleanup only |

No contract claims server cancellation or rollback. Browser-WASM subscription
capability remains unavailable rather than using `detach-only` as a false
cleanup contract.

### 6.4 Bounded admission and gaps

The default item limit is 1,000. Hard accepted maxima are 100,000 items, 256 MiB
approximate total bytes, and 16 MiB approximate bytes per event. Every buffer
policy declares values at or below those ceilings and a deterministic overflow
policy:

- `drop-newest`; or
- `pause-local` and drop/count incoming events while the source is still
  drained.

The coordinator admits capacity tokens, not protected payloads. The feature
retaining a normalized immutable event must release the matching token when the
event leaves memory. Counts and approximate bytes can therefore be enforced
without storing, cloning, logging, or persisting event bodies in the kernel.

Overflow, local pause drops, reconnect, transport loss, decode failure, and
cleanup timeout permanently mark the epoch gapped/partial. Drop accounting is
saturating and fails closed at its positive safe-integer accounting ceiling
(default `Number.MAX_SAFE_INTEGER`; lower ceilings are permitted for constrained
runtimes and deterministic tests). It never records dropped payloads. Studio
does not infer upstream loss from local counters and does not claim exactly-once
delivery, total ordering, replay, or gap-free continuity.

## 7. Privacy and diagnostics

Lifecycle snapshots and effects may contain only:

- branded local correlation/owner/attempt/epoch IDs;
- context identity made of bounded fingerprints and structural enums;
- operation ID and parameter hash;
- request/stream class, phase, cancellation/close contract, and closed reason;
- bounded counts and approximate byte values;
- digest-only SHA-256 evidence references, bounded error codes, and attested
  safe messages where the owning adapter already redacted the source. Evidence
  references are locally normalized correlations, never copied URLs, headers,
  bodies, bearer values, or server error text.

They never contain raw endpoints, tokens, keys, actor material, DIDs, raw
transaction/schema/temporal IDs, queries, variables, policies, response/event
bodies, raw errors/stacks, or arbitrary adapter records. R03.2 adds no
persistence and no export path.

## 8. Explicit non-goals

- Fetch, SSE, WASM, C-binding, companion, or node adapters.
- Promise, `AbortController`, timer, clock, retry, jitter, or backoff execution.
- Automatic read reconnect or any mutation replay.
- Response decoding, GraphQL result normalization, redaction, hashing, activity
  persistence, or command authorization.
- Shared transports, stream fan-out, background continuation, polling, or UI.
- Server cancellation, transaction ownership, event order, replay, or cleanup
  claims not supplied by future adapter evidence.

## 9. Acceptance criteria

1. Every request/stream lease is opaque, immutable, context-complete, and
   coordinator-minted.
2. Every dispatch/stream epoch has one ingress capability.
3. Same-context reverse-order request completion publishes only the newest
   replaceable read generation.
4. Every modeled context-axis change suppresses old responses and events.
5. Context/owner revocation is synchronous and emits cleanup effects only after
   publication is blocked.
6. Request settlement is first-terminal-wins under all event permutations.
7. Side-effect timeout/loss/stop yields outcome unknown and no replay effect.
8. Proved server cancellation requires a typed receipt.
9. Transaction-bound requests serialize by trusted node identity plus
   transaction fingerprint across context instances and endpoint aliases;
   interrupted dispatch makes the transaction uncertain until an exact
   owner-bound typed resolution receipt or exact proved server-cancellation
   receipt resolves that attempt.
10. Transaction-bound streams are rejected.
11. Stream stop and owner disposal are idempotent and emit close/drain at most
    once.
12. Unconfirmed stream cleanup blocks both owner and logical-stream reuse.
13. No event after stop/revoke/terminal is admitted.
14. Item, total-byte, per-event, retained-attempt, and retained-epoch hard
    limits cannot be exceeded for arbitrary event sizes and releases.
15. Overflow/drop counts are exact until safe-integer exhaustion, then fail
    closed.
16. Pause remains explicitly local and marks dropped continuity.
17. Snapshots/effects are deeply frozen and retain no payload aliases.
18. Boundary tests prove application imports only domain and domain remains
    dependency/platform independent.
19. A secret corpus cannot appear in serialized lifecycle snapshots/effects;
    evidence references accept canonical SHA-256 digests only.
20. Browser-WASM subscriptions and explicit-transaction subscriptions remain
    unavailable in the documented capability posture.

## 10. Test matrix and gate

Required automated coverage:

- exhaustive request and stream transition tables;
- permutations of response, partial, failure, deadline, stop, replacement,
  context revoke, and duplicate terminal ingress;
- all R03.1 context isolation dimensions;
- reverse completion across generations;
- cancellation and close-contract effect matrices;
- read versus every side-effecting class outcome matrix;
- transaction serialization and uncertainty resolution;
- stream ingress exclusivity, lifecycle, pause, owner reuse, and idempotent
  cleanup;
- bounded property corpora for event sizes, releases, drops, and terminal tails;
- immutable/alias-safe snapshots and effects;
- compile-time rejection of forged leases/ingress and unsafe replacement;
- secret-sentinel serialization tests;
- application/domain boundary and internal-workspace dependency-policy tests;
- full repository aggregate with no R01/R02/R03.1 regression.

The checked-in golden cancellation, close-effect, capability-posture, and
buffer-default table is
[`fixtures/golden/r03-request-stream-contract.json`](../../fixtures/golden/r03-request-stream-contract.json).

The ledger entry is `A-008`. Browser, screenshot, keyboard, screen-reader, and
visual checks are not applicable to this source-only slice. At least one fresh
independent clean audit is mandatory after corrections and before the focused
R03.2 commit. Exact registry-backed R02 and rendered R01 gates remain separate.
