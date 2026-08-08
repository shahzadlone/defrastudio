# ADR-0010: Add a runtime-only local profile-reference authority

- Status: accepted; A-014 pre-source gate PASS; source exit pending
- Date: 2026-08-08
- Decision owners: DefraStudio maintainers
- Acceptance owner: A-014

## Context

R04.1 established a canonical source-level route grammar and bounded local
profile-directory membership. Its `NodeProfileKey` is a syntax brand only: a
valid value may still be user-authored or contain protected-looking content.
R04.2 therefore keeps every route, profile key, and directory object out of
React and explicitly does not authorize browser pathname or history use.

The first browser-navigation slice needs a separately owned reference whose
candidate bytes are generated independently of the protected profile key. A
directory DTO alone cannot prove issuance provenance, collision handling, or
non-reassignment. Mounted interaction first would either remain synthetic or
cross the unresolved browser-sink boundary. Durable persistence first would
store strings whose ownership semantics are not yet established.

The current environment also cannot produce the required mounted browser,
keyboard, focus, touch, responsive, raw-URL, or History API evidence. The next
slice should close the upstream source invariant without pretending those
later gates passed.

## Decision

Adopt the bounded R04.3 contract in
[`R04_PROFILE_REFERENCE_AUTHORITY.md`](../R04_PROFILE_REFERENCE_AUTHORITY.md),
as authorized by the pre-source portion of A-014.

Add one dependency-free application-owned `LocalProfileReferenceAuthority` to
the authority-bearing `@defrastudio/application` package root. Do not add a
presentation subpath or Studio import.

The authority captures one no-argument candidate-source function. Registration
validates a protected `NodeProfileKey`, calls the source without passing that
key or any profile field, accepts only a primitive 32-character lowercase
hexadecimal token, and constructs the fixed runtime alias `p1_` plus that token.
It never hashes or otherwise derives an alias from a key, label, endpoint,
identity, credential, actor, query, payload, or node value.

Because the source is a hostile live callback, the authority captures all
required JavaScript constructors and intrinsic operations at module evaluation
and never dispatches post-callback work through mutable prototypes. It validates
profile keys and tokens with captured-intrinsic bounded ASCII loops; an exact
test-only narrow-domain import proves conformance with `parseNodeProfileKey`.
A realm compromised before module evaluation remains outside this slice.

The authority owns a private one-to-one active key/alias binding, alias-only
lifetime entries and tombstones, record-bound registration leases, generation-
bound selection leases, and a monotonic mutation generation. It supports only
`register`, `select`, `resolve`, `retire`, `inspect`, and idempotent terminal
`dispose`. Every successful registration or retirement makes prior selection
leases stale. Selection and repeated resolution do not advance generation;
disposal invalidates terminally before discarding generation state.
Retirement removes the raw profile key from authority-managed maps, records,
and lease metadata while keeping only its numeric record ID and alias
tombstone. Retired aliases never become active again within that authority.
The same profile key may be registered
again only under a fresh alias.

The exact caps are 256 active bindings, 4,096 lifetime-issued aliases including
tombstones, and eight candidate attempts per registration. Exhaustion fails
closed without eviction, overwrite, fallback, partial mutation, or alias reuse.

Public projections and inspection snapshots contain aliases and fixed status
only. They say issuance is authority-bound, durability is runtime-only, and
browser serialization is forbidden. They contain no protected profile key. Only
`resolve` with an authentic, current, authority-bound selection lease may
return the private key to trusted application code.

This is a runtime ownership precursor, not the durable public-alias gate. No
real entropy provider ships in R04.3. A later source-specific adapter must prove
candidate quality, and a separately gated persistence contract must atomically
store and restore the authority lineage, bindings, and tombstones before any
alias can become durable or browser eligible.

## Consequences

- Profile reference provenance becomes distinct from grammar and directory
  membership.
- Saved-profile selection remains distinct from a live node, actor,
  authorization, capability, or connection claim.
- Candidate generation has no profile input at the application call boundary,
  but malicious or low-quality provider behavior remains a later adapter risk.
- Post-module-evaluation prototype poisoning cannot redirect authority work or
  observe a later key; damage to unrelated realm code and pre-module compromise
  remain explicit platform residuals.
- Alias strings are fixed-format and syntactically opaque, but their secrecy
  and provider provenance are unproved. R04.3 therefore treats them as
  potentially sensitive and forbids URL, history, log, persistence, export,
  and DOM use because durability and provider certification are absent.
- Tombstones and hard caps prevent in-authority ABA/reassignment and silent
  eviction at the cost of explicit lifetime exhaustion.
- Opaque object-identity leases provide runtime authenticity; TypeScript brands
  or matching object shapes do not.
- The required delivery order becomes authority, durable mapping, selection
  invalidation, browser history, mounted navigation, then authentic context.

## Rejected alternatives

- **Treat `NodeProfileKey` as a public alias.** Syntax cannot prove provenance
  or absence of protected input.
- **Add a parser that brands arbitrary alias strings.** Grammar is not runtime
  issuance authority and would make forgery look authentic.
- **Derive aliases from profile keys or endpoint data.** Hashing or encoding
  protected input leaks correlation and may be brute-forced.
- **Let the registration caller choose an alias.** That reintroduces
  user-authored protected input at the sink boundary.
- **Build a directory DTO only.** Membership does not establish issuance,
  collision, tombstone, or non-reassignment semantics.
- **Persist candidates now.** Storage, migration, corruption quarantine,
  concurrency, rollback, quota, and atomic commit require their own contract.
- **Use runtime aliases in browser history now.** Refresh and restore cannot
  recover a runtime-only authority lineage safely.
- **Mount interactive navigation now.** The browser/privacy prerequisite and
  required live accessibility evidence are both unresolved.
- **Expose the authority through a narrow Studio subpath.** Presentation does
  not need protected resolution authority in this slice.

## Validation

Before source, the normative contract, this ADR, A-014, architecture,
requirements, security, dependency policy, state, and public summaries must
pass fresh independent contract/API, security/privacy, and evidence/test review
after correction and exact replay. Content validation, package boundaries,
canonical `npm run check`, and `git diff --check` must pass. That pre-source
gate passed on 2026-08-08 after three clean final exact-tree reviews. This
decision therefore authorizes only the bounded source and evidence described
by the contract; it does not claim that source exists.

After source, exact API/vocabulary/cap/failure tests, hostile candidate-source
and input tests, reentrancy and atomicity tests, collision/capacity/tombstone
matrices, lease authenticity and staleness tests, alias-independence/privacy
proof, a deterministic alias-only golden, package/bundle quarantine, unchanged
R03/R04.1/R04.2 behavior, canonical validation, and three fresh independent
post-source reviews must pass.

A-014 cannot approve persistence, migration, a real entropy adapter, durable or
browser-ready aliases, URL/history/router behavior, mounted interaction,
authentic context, adapters, node I/O, R03 authority use, styling, full R04,
R01 rendered validation, R02 certification, CLI parity, or a release.
