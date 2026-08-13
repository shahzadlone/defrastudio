# ADR-0005: Add deterministic parameter preparation and Studio build identity

- Status: accepted and implemented in R03.3
- Date: 2026-08-04
- Scope: repository root only (located at `resources/defrastudio` when this
  decision was accepted; consolidated into the canonical root by ADR-0011)
- Supersedes: none
- Extends: ADR-0003 and ADR-0004

## Context

R03.1 defined a branded `ParamsHash`, structural query keys, and an explicit
hashing seam. R03.2 carries the hash through request/stream coordination. The
public parser proves only canonical digest syntax; it does not prove that the
digest was derived from the parameters that will be dispatched. Accepting a
bare digest at application ingress would permit accidental or hostile same-
context collisions and a hash/dispatch time-of-check/time-of-use mismatch.

The repository also has deterministic build checks and exact toolchain pins but
no runtime-safe DefraStudio build descriptor. Version, source revision, source
inventory, lockfile, toolchain, upstream compatibility, emitted artifact
digest, selected-node build evidence, and external attestation are distinct and
must not be collapsed.

Hashing/build identity and redaction/diagnostics were listed as separate later
R03 seams in the R03.1 contract. Implementing them together would enlarge the
security boundary and violate the required audit/commit sequence.

## Decision

Authorize a source-only R03.3 slice that:

- defines the bounded `defrastudio-json-v1` canonical JSON grammar;
- preserves exact Unicode, sorts object keys, preserves array order,
  canonicalizes negative zero to zero, and rejects unsupported or ambiguous
  values instead of coercing them;
- uses hard depth/node/container/key/string/byte ceilings;
- reserves identity/byte capacity synchronously before any digest await,
  releases every settled reservation exactly once, keeps context-revoked in-
  flight work charged until its non-cancellable digest settles, clears local
  accounting only when a disposed authority has permanently closed admission,
  and prevents either path from minting a late identity;
- owns an application SHA-256 byte port that must pass exact known-answer and
  mutation checks before use;
- hashes parameters under a versioned purpose domain and mints an opaque,
  context-bound, runtime-verifiable prepared-parameter identity;
- privately retains the immutable canonical snapshot until explicit release so
  R03.5 can transfer and seal the exact hashed value once inside a non-
  dispatchable adapter-preparation lease, after which a later adapter owns wire
  materialization, review, admission and execution claim;
- changes request and stream admission to reject bare or forged hashes;
- advances query keys to version 2 through an application constructor that
  runtime-validates the authority, opaque identity, and exact context; no public
  brand-only/bare-digest assembler remains;
- defines and fingerprints a deterministic DefraStudio build descriptor with
  explicit dirty/unavailable evidence and a structural
  `releaseEvidenceComplete` result that requires the production `studio`
  artifact and exact declared toolchain, yet never authorizes a release; and
- keeps Studio source identity, artifact checksums/attestations, selected-node
  build evidence, and upstream compatibility evidence separate.

The implementation adds no dependency, workspace, crypto provider, adapter,
cache, persistence, clock, environment/Git lookup, build-plugin injection,
redaction, diagnostics, export, UI, request/stream execution, node call, or
command.
Test-only Node crypto is an oracle, not production infrastructure.

Plain parameter hashes are correlatable internal metadata. They are not
classified as redacted, anonymous, secret, export-safe, or authorization
evidence.

## Consequences

- Application ingress can distinguish a computed parameter identity from a
  copied digest string at runtime.
- The canonical snapshot becomes explicit protected transient state with
  bounded authority ownership and release instead of an untracked mutable alias.
- A hash provider receives only a disposable byte copy. Mutation is detected on
  every digest; provider retention remains an explicitly trusted future
  infrastructure boundary.
- Future command execution must consume the prepared snapshot rather than
  independently serializing the caller's original object.
- R03.3 exposes no package-public raw/canonical snapshot accessor. R03.5 owns
  the first production one-shot transfer into a non-dispatchable adapter-
  preparation lease; a later adapter owns executable materialization, request
  admission and execution claim.
- Request/stream admission stores only the verified correlation hash. A later
  identity release neither rewrites that coordination record nor permits
  dispatch from the hash; R03.5 requires a still-live current-publication
  parameter binding and seals its snapshot into one opaque preparation lease.
  Stream reconnect is coordination continuity, not parameter re-dispatch.
- Existing version-1 query keys cannot be reused as version 2. No persisted
  cache exists today, but future persistence must still quarantine old keys.
- Build/About and reproducibility work can share one deterministic Studio build
  contract without overstating authenticity.
- Future infrastructure packages must pass the application port's conformance
  suite before they can mint identities.
- R03.4 remains the separately audited redaction/diagnostics slice, followed by
  the R03.5 command gateway.

## Rejected alternatives

- **Keep accepting any parsed `ParamsHash`.** Shape is not derivation proof and
  cannot bind the digest to the dispatched value.
- **Hash at the adapter and trust the supplied result.** This repeats the same
  trust gap and permits different adapters to canonicalize differently.
- **Hash the source object, then dispatch that object later.** Mutation creates
  a time-of-check/time-of-use mismatch.
- **Use ordinary `JSON.stringify`.** Object insertion order, unsupported-value
  coercions, accessors, sparse arrays, and missing bounds do not satisfy the
  contract.
- **Normalize Unicode.** It could alias distinct values actually submitted to
  DefraDB.
- **Treat SHA-256 as redaction.** Low-entropy content remains guessable and
  linkable.
- **Read Git/environment metadata in application code.** It violates the pure
  package boundary and makes builds environment-dependent.
- **Put artifact digest inside the artifact identity.** It is circular; artifact
  manifests/attestations are external evidence.
- **Combine diagnostics/redaction now.** It is an independent threat boundary
  with different privacy, consent, schema, and export invariants.

## Validation

Validation is defined by
[`R03_HASHING_BUILD_IDENTITY.md`](../R03_HASHING_BUILD_IDENTITY.md) and ledger
A-009. R03.3 exits in this focused changeset after 111 focused tests, golden
fixtures, the final 190-test aggregate, current documentation, and independent
clean API, contract, and security audits after correction and replay.
