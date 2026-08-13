# ADR-0004: Add the framework-independent application coordination kernel

- Status: accepted for R03.2
- Date: 2026-08-04
- Scope: repository root only (located at `resources/defrastudio` when this
  decision was accepted; consolidated into the canonical root by ADR-0011)
- Supersedes: none
- Extends: ADR-0003

## Context

R03.1 established immutable evidence, context snapshots, cache quarantine, and
structural query identity. Those types prevent protected cache collisions but
do not arbitrate two same-context attempts, suppress a late response after a
context change, own subscription cleanup, or distinguish Stop waiting from
proved server cancellation.

DefraDB supplies runtime-specific cancellation behavior and no Studio owner
generation. Browser-WASM currently has no proved request abort or subscription
iterator-close bridge. HTTP/native subscriptions require continued drain/close
ownership. Explicit transaction-bound subscription evaluation is not provided
by the audited engine behavior.

## Decision

Begin R03.2 as a source-only coordination slice:

- add a private `@defrastudio/application` workspace whose only production
  dependency is the exact local `@defrastudio/domain` workspace;
- add structural context identity to domain without introducing hashing or a
  platform dependency;
- implement synchronous request and stream registries with opaque controller
  and ingress leases;
- use one authoritative coordinator pair per active Studio workspace/runtime
  session, with hard retained-attempt/epoch ceilings and quiescent rotation;
- serialize explicit transactions by trusted observed node identity plus
  transaction fingerprint across endpoint aliases, and require an exact
  owner-bound digest receipt to resolve uncertainty;
- model bound transaction-control completion explicitly so commit/discard
  closes the captured transaction scope instead of making stale context
  reusable;
- return closed immutable effects instead of importing or calling transport,
  cancellation, drain, clock, timer, storage, or UI APIs;
- distinguish lifecycle, local ownership, cancellation intent, remote outcome,
  and evidence;
- fail closed on stale context, stale generation, duplicate terminal ingress,
  transaction concurrency/uncertainty, buffer overflow, and cleanup ambiguity;
- accept only bounded canonical IDs/error codes and digest-only evidence
  references at runtime ingress, retaining no arbitrary adapter metadata;
- keep Browser-WASM subscriptions and explicit-transaction subscriptions
  unavailable until their upstream contracts are proven separately.

No UI, adapter, node request, persistence, automatic reconnect, mutation retry,
redaction system, or command gateway is authorized by this ADR.

## Consequences

- Application coordination has its intended architectural owner instead of
  accumulating in React components or transport adapters.
- Same-context and cross-context races can be tested without network timing.
- Adapters will have an explicit close/drain effect contract and cannot report
  stronger cancellation than their evidence supports.
- The dependency policy must distinguish exact private workspace links from
  third-party runtime packages while still validating declarations and the
  lockfile graph.
- The kernel intentionally leaves real cleanup proof and runtime conformance to
  later adapter integration tests.
- Coordinator rotation is an explicit session-lifecycle operation, not an
  eviction mechanism; unresolved outcomes and cleanup quarantines cannot be
  forgotten to regain capacity.

## Rejected alternatives

- **Put coordination in the React application.** This makes lifecycle truth
  route-dependent and difficult to model-test.
- **Put all coordination in domain.** Domain owns immutable meaning; mutable
  request/stream ownership belongs to application.
- **Use only context revision.** It cannot arbitrate two attempts in the same
  context and is weaker than the already available structural identity.
- **Use `AbortController` as the contract.** It is a browser mechanism, absent
  from audited Browser-WASM calls, and does not prove server termination.
- **Treat detach as close.** This can leak an upstream reader and falsely free
  an owner while protected events are still arriving.
- **Adopt a query/cache library now.** R03.2 needs independently proved
  semantics before a coordination library can be evaluated against them.

## Validation

Validation is defined by
[`R03_REQUEST_STREAM_KERNEL.md`](../R03_REQUEST_STREAM_KERNEL.md). R03.2 exits
only after the complete test matrix, aggregate regression, current evidence
ledger, at least one clean independent audit, corrections, and a focused commit.
