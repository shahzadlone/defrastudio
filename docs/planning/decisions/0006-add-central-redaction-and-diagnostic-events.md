# ADR-0006: Add schema-first redaction and bounded diagnostic events

- Status: accepted for R03.4
- Date: 2026-08-04
- Scope: repository root only (located at `resources/defrastudio` when this
  decision was accepted; consolidated into the canonical root by ADR-0011)
- Supersedes: public arbitrary-string `SafeMessage` attestation as a diagnostic
  authority
- Extends: ADR-0003, ADR-0004, and ADR-0005

## Context

R03.1 through R03.3 now expose truthful, immutable source contracts for
evidence, structural context, request settlement, stream ownership, parameter
preparation, and DefraStudio build identity. Those contracts deliberately
retain correlation-bearing identifiers, fingerprints, hashes, exact counts,
and normalized error codes for their own internal invariants. Serializing their
snapshots wholesale would turn implementation state into a privacy leak and
would create an unstable diagnostic API.

`SafeMessage` does not close that boundary. The existing shape attester proves
only that a string is bounded, trimmed, and single-line. A bearer token, query,
document value, endpoint, identity, or path can satisfy those rules. A caller-
supplied `SafeMessage`, generic object logger, string scrubber, or plain digest
therefore cannot be treated as redacted output.

The product requirements also call for useful local diagnostics, explicit
evidence gaps, copy/export review, bounded retention, and optional telemetry
without making analytics mandatory. R03.4 must establish those meanings before
an adapter, UI, persistence layer, clipboard action, download, or telemetry
sink can consume them.

## Decision

Authorize a source-only R03.4 slice with these decisions.

### Schema-first projection is the redaction boundary

Redaction is implemented as source-specific construction of a closed safe
schema. It does not accept an arbitrary record or arbitrary text and attempt to
remove dangerous substrings afterward. Unknown fields are absent by
construction. Each projection reads only a reviewed allowlist from an authentic
R03 source and maps it to enums, buckets, fixed catalog identifiers, or local
aliases.

Credentials, authorization values, cookies, passwords, private keys, seeds,
signer material, and decrypted vault content are absolutely forbidden: they
must never be captured, retained, hashed, aliased, counted by content, or made
eligible for a later override. Other protected content, including endpoints,
identities, queries, variables, policies, schemas, document/event bodies, raw
errors, stacks, logs, paths, and CLI arguments, is omitted. Version 1 records
only a fixed `unavailable` protected-detail marker; R03.4 stores no such detail
and exposes no handle for retrieving it. A future `available` state requires a
new revision, authority, and audit.

### Ownership follows the existing architecture

- `@defrastudio/domain` owns the versioned event vocabulary, fixed message-
  template catalog, sensitivity/exposure classes, immutable event meanings,
  bucket labels, and manifest DTO meanings.
- `@defrastudio/application` owns the sole diagnostic authority, authentic
  source projection, bounded in-memory ledger, session-local aliases, export-
  scope re-aliasing, deterministic manifest preview, disposal, and controlled
  rejections.
- Future adapters own normalization into already reviewed application inputs.
  They may not add event fields or pass raw records through.
- Future infrastructure may own a keyed per-session node-pseudonym service,
  clock, protected-detail store, persistence, and sinks only after separate
  contracts and audits.

R03.4 adds none of those future infrastructure capabilities. It imports no
browser, Node, network, filesystem, storage, clipboard, download, console,
analytics, telemetry, clock, timer, or crypto API.

### `SafeMessage` is catalog-minted, not caller-attested

The package-root arbitrary-string `attestSafeMessage` API is removed or made
package-internal. Its shape check may remain an internal invariant for trusted
catalog literals, but it is not a redactor or an ingress parser. Diagnostic
events carry only a closed message-template identifier. Presentation code may
later resolve that identifier through the versioned domain catalog.

Adapters report closed normalized codes and states; they cannot mint diagnostic
prose. No generic `redact`, `sanitize`, `log`, raw-message, tag-map, metadata-
map, or arbitrary-event constructor is exported.

### Events require authentic source objects

The authority accepts only authentic application coordinators, leases,
parameter-preparation results, or build-resolution results. Request/stream
context must be an authentic matching `ContextSnapshot`; parameter context must
be the exact privately registered capture or an explicit unavailable state;
build resolution has no source context and cannot accept a caller replacement.
The authority first captures and validates the exact outer structural input
record through guarded reflection, without mutating authority state. It then
checks every supplied source object by private runtime identity before reading
or calling anything on that source object. TypeScript brands, copied snapshots,
matching structural keys, forged classes, proxies, and casts are not proof.

Request and stream projection reads the current snapshot through the authentic
coordinator and exact lease. Parameter and build outcomes receive equivalent
private provenance records. Exact own data descriptors are required for the
small configuration/occurrence inputs that remain structural. Reflection
failure returns a fixed rejection without echoing the thrown value.

Diagnostics never authorize, settle, cancel, retry, dispatch, cache, release,
or otherwise alter the observed source contract.

### Correlation is local and replaceable

The ledger uses opaque, session-local aliases derived from authentic object
identity, never caller IDs, operation IDs, fingerprints, hashes, evidence
references, or structural context keys. A context alias follows the authentic
context object, not its revision or fingerprint. Node pseudonym is explicitly
unavailable in version 1; no unkeyed hash is a fallback.

Default manifest preview creates a fresh export scope and deterministically
re-aliases retained event/context correlations inside that scope. It includes
no session alias, plain digest, fingerprint, source revision, exact occurrence
time, or resolved message. Disposal invalidates the authority and drops its
events, counters, aliases, and future key material.

### Retention and manifest construction are bounded

The in-memory ledger defaults to 2,000 events and 2 MiB, with hard limits of
10,000 events, 16 MiB total, and 4 KiB per event. A fixed reserve protects
terminal/critical projections from ordinary-event exhaustion. Events are
validated, projected, canonically sized, and frozen before sequence numbers,
aliases, or capacity are consumed. The ledger never silently evicts an accepted
event. Only capacity and reserve loss after a completely valid event has been
constructed has bounded, saturating counters; malformed, inauthentic, and
oversize attempts return a fixed result and consume no authority state. Loss
counters do not recursively create diagnostic events.

The manifest preview is a pure immutable application value. It reports event-
schema/policy/manifest revisions, inclusion arithmetic, privacy omission
posture, drops, truncation,
applied transforms, and the exact final safe JSON tree. It never copies,
downloads, persists, or transmits that tree. Both future Copy and Export flows
must present this same preview before any side effect.

### Analytics is absent

R03.4 has no analytics path and no telemetry sink. This is stronger than a
boolean default-off branch: no code path can send an event. A future opt-in
telemetry feature must consume a separately reviewed export projection and
must not repurpose the internal ledger schema as a network protocol.

## Consequences

- Diagnostics remain useful for lifecycle, evidence-gap, capacity, and build-
  posture investigation without serializing the underlying coordination or
  context objects.
- A secret corpus can be tested against a finite output tree. There is no
  heuristic claim that arbitrary prose was successfully sanitized.
- Existing code that called package-root `attestSafeMessage` must select a
  catalog entry or remain inside a reviewed package-internal test seam.
- Exact IDs, hashes, timestamps, counts, and raw error detail are intentionally
  unavailable in the default manifest. A later protected-detail workflow must
  be separately designed, consented, and audited.
- Session aliases assist local diagnosis but are not stable identities. Export
  aliases carry no direct stable join key to the live ledger or another
  preview; order/content inference remains possible and version 1 makes no
  anonymity claim.
- A future node pseudonym requires a keyed, rotating per-session service. The
  absence of that service remains visible rather than falling back to SHA-256.
- Capacity loss is explicit through counters and gap metadata. The ledger
  cannot influence request/stream truth or use eviction to manufacture room.
- UI, adapters, protected-detail storage, persistence, telemetry, and command
  execution remain later slices.

## Rejected alternatives

- **Run a regex redactor over arbitrary JSON.** Secret classes are unbounded,
  unknown fields survive, and replacement can itself leak length and shape.
- **Treat one-line strings as safe.** Shape does not establish content
  provenance; a one-line bearer token remains a secret.
- **Hash protected values for correlation.** Plain hashes are linkable and
  low-entropy values are guessable.
- **Serialize R03 lifecycle snapshots and remove a few fields.** Those
  snapshots are internal contracts containing IDs, digests, and context keys;
  omission would be brittle as they evolve.
- **Use caller-supplied diagnostic event names, tags, or metadata.** That
  recreates an arbitrary data-exfiltration channel inside a nominally typed
  API.
- **Alias a structural context key.** Stable structure permits cross-session
  joining. Object-identity aliases are intentionally session-scoped.
- **Use an unkeyed node fingerprint until crypto arrives.** It would be a
  stable pseudonym with no privacy boundary.
- **Drop old events silently.** Investigators could mistake an incomplete
  ledger for complete evidence.
- **Add console logging or a disabled analytics client now.** Either creates a
  sink before consent, schema, and transport review.
- **Store raw detail beside safe events.** Availability and access control have
  different threat boundaries; R03.4 records only an availability state.

## Validation

Validation is defined by
[`R03_REDACTION_DIAGNOSTICS.md`](../R03_REDACTION_DIAGNOSTICS.md) and ledger
A-010. Before production source work begins, this exact contract set must pass
a fresh independent contract/security audit with no unresolved P0/P1 finding.
R03.4 may exit only after the closed schemas, exact goldens, hostile-shape and
privacy corpora, focused and aggregate gates, current documentation, and a
separate fresh independent clean implementation audit after correction and
replay.
The slice does not close R01 rendered evidence or R02 registry-backed
certification and does not authorize R03.5 command-gateway work or later command
execution.
