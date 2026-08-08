# ADR-0007: Add a source-only command gateway and adapter-preparation authority

- Status: accepted; fresh clean pre-source audits passed and source authorized
- Date: 2026-08-04
- Implementation: source-only exit gate complete on 2026-08-08; A-011 PASS
- Decision owners: DefraStudio maintainers
- Acceptance owner: A-011

## Context

R03.1 established evidence and context truth. R03.2 established request and
stream lifecycle truth. R03.3 established authority-owned immutable parameter
preparation but deliberately exposed no raw snapshot accessor; its admitted
hash does not authorize dispatch. R03.4 established safe diagnostics that
observe but never control those kernels.

Two gaps now block safe mutation work:

1. a live prepared identity needs an atomic one-shot transfer into the exact
   value later offered to a trusted adapter; and
2. at decision time, `RequestSettlementCoordinator` permitted package-root
   callers to construct and dispatch non-read request specs without a command
   review.

The current context also contains only capability contract/profile evidence,
not a command-level supported decision or authoritative current-context source.
Passing an old context as a `currentContext` argument is not sufficient proof
of freshness.

## Decision

Add the dependency-free R03.5 source slice specified by
[`R03_COMMAND_GATEWAY.md`](../R03_COMMAND_GATEWAY.md):

- one fixed internal revisioned catalog with pure command-family validators;
- orthogonal risk facets and catalog-derived safety, retry, confirmation and
  receipt policy that callers cannot override;
- application-owned current-context, deployment-policy and whole-snapshot
  command-capability authorities;
- one bounded gateway per workspace/runtime session, permanently and
  exclusively registered against both its authentic prepared-parameter
  authority and matching R03.2 request coordinator;
- current-publication-bound parameter preparation that never accepts a raw or
  prepublication R03.3 identity at stage;
- immutable application-intent review, closed ceremony input, opaque one-shot
  acknowledgement and phase-spanning cancellation lease;
- atomic transfer of the live R03.3 snapshot into an opaque, non-dispatchable
  adapter-preparation lease with no reusable raw accessor;
- deterministic safe local preparation receipts and known pre-dispatch
  cancellation;
- a locked future sequence for authentic role-source provenance, atomic transfer
  of every reservation/revocation hook, exact wire materialization, final wire
  review, R03.2 admission, execution claim, terminal observation and command-
  result verification without implementing any of those transitions;
- conflict ownership through verified/reconciled completion and fixed no-
  automatic-retry rules; and
- an opaque classification grant required by every R03.2 request admission: the
  gateway seals non-read grants, while a separately audited future query/
  operation classifier must own read grants.

The v1 catalog contains only the representative proof entries named in the
normative contract. Unlisted commands are unavailable. R03.5 executes nothing
and claims no CLI-parity row.

## Consequences

- A feature cannot select a weaker request class, replay policy, confirmation,
  boundary, or receipt schema for one invocation.
- R03.2 `begin` no longer accepts a caller-constructed request spec. Every
  request requires a one-shot opaque classification grant bound to the exact
  coordinator and immutable admission record. A future audited query/operation
  classifier owns read grants; the gateway seals non-read grants, but R03.5
  exposes no admission path or request lease. This prevents a caller from
  relabeling a mutation as `read`.
- Context freshness no longer depends on a caller presenting a value labeled
  current. Republishing even the same context object invalidates old work, and
  only parameters prepared through the gateway under that publication can stage.
- A coordinator or parameter authority can back only one command gateway for
  its lifetime. Disposal does not permit rebinding; a new session creates fresh
  authorities. This prevents split attempt and concurrency ownership.
- Public coordinator subclasses and method shadows are not trusted composition.
  Binding requires private direct-base-construction provenance, the exact base
  prototype and captured method descriptors, prevents later instance/prototype
  replacement, and uses module-captured intrinsics for private grant/admission/
  lifecycle work.
- Capability support remains distinct from server authorization.
- Capability publication is one immutable context-bound snapshot with unique
  fixed-catalog rows and one generation; individual support rows cannot be
  patched around invalidation.
- Exact application parameters can leave retained preparation state only once,
  after review, and only into a non-inspectable adapter-preparation lease.
- The exact wire request cannot be reviewed until an adapter exists. R03.5
  explicitly labels its review as application intent rather than satisfying
  R-CMD-005 prematurely.
- R03.5 emits preparation receipts only. Completed or verified command receipts
  require authentic future adapter/postcondition evidence. Adapter-preparation-
  ready is neither request admission nor dispatch nor success.
- Every immediate/nontransactional or external-boundary command rejects a bound
  DefraDB transaction. Every v1 command rejects historical temporal context.
- V1 document identity is canonical before conflict derivation: only the audited
  DefraDB DocIDV0 lowercase round-trip spelling is accepted. Decodable aliases
  reject, and a future authoritative parser mismatch blocks before wire preview
  instead of refining an occupied claim.
- Future execution stays disabled until authentic role-specific source evidence
  exists; structural current-context publication cannot supply that proof.
- Future materialization must atomically inherit concurrency, revocation and byte
  ownership through the same session command-resource authority. Its occupancy
  index uses exact atomic shared/exclusive multi-claim sets so collection/document
  and transaction/command scopes overlap safely. The index and aggregate
  protected-byte charge stay visible to gateway admission; materialization,
  actor/publication switching, or an unknown/unverified outcome cannot release
  or refill them.
- The cancellation lease remains valid after local sealing. Pre-seal seal versus
  cancel/revoke and future post-seal cancel/revoke versus materialization are
  separate atomic race boundaries; successful future transfer moves cancellation
  ownership rather than dropping it.
- Parameter context release and authority disposal remain phase-spanning
  revocation sources after seal through a bounded association outside the live
  identity map. Future materialization moves that registration atomically, so a
  notification cannot fall between owners. Current sealed and future pre-claim
  work cancels/releases locally; future post-claim work records uncertainty and
  retains conflicts/bytes until verified or reconciled truth.
- Package-root APIs become stricter for every R03.2 caller. No production read
  admission is enabled until an audited query/operation classifier exists. This
  is an intentional security correction before any product workflow depends on
  the earlier permissive seam.
- R03.4 diagnostics remain unchanged and non-influential.

## Rejected alternatives

- **Trust caller-supplied command metadata.** A caller could label purge,
  wildcard authority, overwrite, force kill or a broad delete as routine.
- **Infer support from a capability fingerprint.** A fingerprint identifies a
  profile; it is not a decision for one command.
- **Accept a caller-provided current context.** Reusing the captured snapshot
  would satisfy a meaningless freshness check.
- **Accept a raw prepared identity at stage.** Structural context equality cannot
  distinguish an identity created before a same-object republication; only the
  gateway's current-publication wrapper closes that stale-work seam.
- **Treat confirmation as authorization.** Acknowledgement is a local ceremony;
  DefraDB/ACP still decides permission.
- **Dispatch from a parameter hash.** A hash cannot reconstruct, authorize, or
  prove the lifetime of the exact value.
- **Expose a raw prepared-snapshot getter.** It would permit inspection and reuse
  without command review or one-shot ownership.
- **Mark dispatched when a review effect is created.** No adapter has yet
  materialized or presented the exact wire request, and cancellation remains
  locally certain.
- **Hand parameters to the adapter only after marking dispatched.** The adapter
  could not construct R-CMD-005's exact wire preview until review was already too
  late. Materialization must precede final wire acknowledgement and execution
  claim without changing R03.2 dispatch truth.
- **Let any caller settle success.** A boolean, status code, log line or empty
  response is not postcondition evidence.
- **Auto-retry declared-idempotent mutations.** Idempotency is evidence, not
  consent or proof that the prior attempt had no effect.
- **Add a generic command/plugin registry now.** It would defeat the fixed
  audited classification boundary before a signed extension model exists.
- **Add command diagnostics silently.** R03.4 has a closed schema and would need
  an explicit revision and renewed privacy audit.

## Validation

The pre-source documentation set must pass a fresh independent contract and
security audit with no unresolved P0, P1, or correction-required P2 finding.
That gate passed on 2026-08-04: independent feasibility/API, security, and
contract/API verdicts were CLEAN after exact replay, with no unresolved finding
at those severities.
The bounded implementation passes its 170/170 focused matrix, 340/340 native
aggregate, canonical `npm run check`, package-boundary review, and fresh final
API/contract, security, and corrected evidence/documentation audits after exact
replay. No unresolved P0/P1 or correction-required P2 remains; A-011 is PASS.

This ADR does not authorize adapters, runtime effects, persistence, UI work,
R01 promotion, or R02 registry certification.
