# R03 evidence and context kernel

Status: completed implementation contract. R03.1 is committed under
[ADR-0003](decisions/0003-begin-domain-kernel-before-external-validation.md).
Its historical version-1 query assembler is superseded by R03.3's authority-
proven application assembler; the original v1 fixture remains checked in as
migration/quarantine evidence.

This document owns the incremental implementation shape for the framework-
independent truth and context model. The broader product behavior remains in
`STUDIO.md`, normative outcomes remain in `docs/PRODUCT_REQUIREMENTS.md`, and
package boundaries remain in `docs/planning/ARCHITECTURE.md`.

## Requirements in scope

R03.1 implements the domain foundation for:

- `R-CONTEXT-001` through `R-CONTEXT-007` where a framework-independent value
  contract can enforce them;
- `R-CONN-001`, `R-CONN-002`, `R-CONN-004`, and `R-CONN-008`;
- `R-OBS-002` and `R-OBS-003` evidence-source separation;
- `R-UI-005` semantic distinction without prescribing presentation;
- the R03 evidence, provenance, branded-identifier, context, request-identity,
  and context-revision deliverables in `MASTER_PLAN.md`.

No product UI, route, persistence, transport, node request, authorization
decision, command execution, secret handling, or production design token is in
scope for R03.1.

## R03.1 observable outcome

Domain and application code can represent what is known and why, capture every
currently modeled request-relevant node, actor, credential, authority,
transaction, schema, temporal, runtime, and contract boundary, and build a
deterministic actor-aware query key without carrying a raw endpoint, token,
identity, query, variable, transaction ID, schema ID, temporal target, or
protected value.

## Acceptance criteria

1. `Evidence<T>` exhaustively distinguishes known, absent, unknown,
   unsupported, not authorized, not applicable, partial, stale, and error.
2. Only `known` is eligible for a healthy/success derivation. Mapping a value
   cannot promote or collapse any other evidence state.
3. Known, absent, partial, and stale evidence name a provenance source.
   Reported, client-observed, derived, inferred, and user-entered facts remain
   structurally distinguishable. Partial evidence has at least one explicit
   gap. Unknown is never represented by `undefined`. User-entered or inferred
   node/contract/authority claims cannot become reusable observed proof;
   user-entered endpoint identity remains an explicit, separately keyed input.
4. Studio local keys use `[A-Za-z0-9][A-Za-z0-9_-]*` and at most 128 UTF-16
   code units. Upstream identifiers remain bounded opaque values of at most 512
   UTF-16 code units rather than locally guessed DefraDB formats. Fingerprints
   use `sha256:` plus exactly 64 lowercase hexadecimal characters. This slice
   validates representation only; versioned, domain-separated derivation is an
   infrastructure responsibility in a later R03 slice.
5. Node profile, node identity evidence, actor, credential, DAC state, NAC
   state, transaction, schema/overlay, temporal target, runtime mode, Studio
   mutation policy, API contract, capability contract, capability profile,
   context instance, and local context revision remain separate typed fields.
   Node identity cannot be supplied as an ordinary actor variant, and DAC/NAC
   fingerprints cannot be interchanged. DAC explicitly names Local or
   SourceHub; NAC explicitly names `not-configured`, `enabled`, or
   `disabled-temporarily`.
6. A context query key includes every currently modeled cache-isolation field:
   context instance/revision, node profile, endpoint, observed node identity,
   runtime, actor, credential, API/capability contracts and profile, DAC, NAC,
   transaction, schema/overlay, temporal scope, mutation policy, operation, and
   parameters hash.
7. Query-key construction is deterministic, structural rather than delimiter-
   concatenated, free of raw sensitive values and raw transaction/schema/
   temporal object identifiers, and versioned for future migrations. Bounded,
   non-secret API/capability revisions remain explicit structural values.
   Display label and environment do not enter result identity.
8. Incomplete node, actor, credential, contract, or authority proof produces a
   context-instance/revision-bound, memory-only isolated scope rather than a
   reusable generic `unknown` key. Anonymous, unresolved, and identified actor
   states never collide.
9. Context snapshots clone and freeze their evidence, provenance basis, gaps,
   and nested authority/schema values. Query keys can be created only from the
   opaque snapshot contract, never from a caller-constructed cache scope.
10. Context revisions accept only non-negative safe integers and advance
   monotonically. Exhaustion returns an explicit error instead of wrapping.
11. Unit tests cover every union branch and parser boundary. Integration tests
    prove actor/token/transaction/runtime/contract changes cannot reuse a key,
    while identical snapshots produce identical keys. A bounded property corpus
    checks determinism/uniqueness and a checked-in golden fixture locks the
    structural key contract.
12. The domain package imports no React, browser, Node, storage, network,
    adapter, or infrastructure implementation.

## Pre-build edge cases

### Evidence

- empty and whitespace-only reasons, capability names, error codes, and safe
  messages;
- partial evidence with zero gaps;
- partial or stale evidence with and without a value;
- unknown, unsupported, unauthorized, absent, stale, partial, and error passed
  through value mapping;
- inferred evidence accidentally treated as reported;
- user-entered known evidence accidentally treated as observed proof;
- mutable source, basis, gap, and carried-value aliases after snapshot capture;
- malformed or non-finite timestamps;
- unknown contract fields preserved as explicit evidence rather than upgraded.

### Identifiers

- non-string input, empty input, surrounding whitespace, control characters,
  exact maximum length, and one character above the maximum;
- invalid local route characters and path separators;
- uppercase, truncated, prefixed incorrectly, or non-hex fingerprints;
- Unicode in opaque upstream identifiers without applying a guessed upstream
  grammar;
- context revision zero, negative, fractional, `NaN`, infinity, maximum safe
  integer, and overflow.

### Context isolation

- anonymous versus unresolved versus identified actor;
- anonymous actor with an inconsistent bound credential;
- same actor with rotated credential;
- same profile key with changed endpoint fingerprint;
- same endpoint with changed observed node identity;
- no transaction versus read-only versus writable transaction;
- same transaction ID with a different mode;
- proved versus unproved server transaction binding;
- runtime-mode change;
- known, unknown, unsupported, and changed API/capability revisions;
- omitted optional version versus the valid opaque literal `none`;
- partial/stale evidence with distinct carried fingerprints;
- independent DAC and NAC authority changes;
- global schema, collection version, node overlay, current/historical target,
  operation, and parameter-hash changes;
- local revision change even when every other field is equal;
- two context instances with the same local revision;
- node identity evidence changing without becoming actor identity;
- deterministic repeat construction and immutable returned keys.
- caller-forged cache scope containing raw secrets;

## Security and privacy boundary

Assets at risk are credentials, raw identities, endpoints, protected data, and
cross-context cached results. Inputs are untrusted at parser boundaries. R03.1
mitigates accidental disclosure and cache confusion by accepting only
fingerprints in identity material, validating local keys, treating upstream
identifiers as bounded opaque strings, returning structured parse failures,
cloning captured evidence, requiring observed provenance for reusable node/
contract/authority proof, quarantining incomplete or untrusted proof in memory,
and including all modeled authority/context dimensions in the key. The
`attestSafeMessage` boundary validates only bounded single-line shape after an
adapter has redacted a message; it is not a redactor. Residual risk:
the infrastructure that computes fingerprints and the application coordinator
that suppresses stale responses are later R03 slices and must pass their own
security review.

## Gate applicability

- Dependencies: no new third-party dependency.
- Migration: N/A; no persisted schema or data changes.
- External API: N/A; no shipped transport contract.
- UI/accessibility/responsive: N/A; no presentation surface changes.
- Runtime observability/SLO/rollback: N/A; pure value contracts do not ship a
  running operation. Reverting the focused commit is the rollback path.
- Security/privacy: applicable at parser and cache-identity boundaries; review
  is required.

## Later R03 slices

R03.1 deliberately leaves these seams unimplemented rather than faking them:

1. R03.2 request coordination, stale-response suppression, and stream ownership;
2. R03.3 deterministic parameter preparation and Studio build identity through
   infrastructure ports;
3. R03.4 centralized redaction and structured diagnostic events;
4. R03.5 command gateway, risk classification, confirmation, and receipts.

Each later slice receives its own tests, manual evidence, independent clean
audit, and commit before the next begins.
