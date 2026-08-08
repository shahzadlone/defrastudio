# ADR-0008: Add canonical source-only shell routing

- Status: accepted and implemented; A-012 PASS after corrected post-source replay
- Date: 2026-08-08
- Decision owners: DefraStudio maintainers
- Acceptance owner: A-012

## Context

R03 established source-only evidence, coordination, parameter, diagnostic, and
command-preparation foundations without a presentation or adapter. R04 is the
fixture-first application-shell phase, but its complete scope includes several
separate security and visual boundaries: routes, profile resolution, context
projection, React composition, inspectors, trays, appearance controls,
responsive behavior, browser history, capability handshakes, and eventually
adapters.

Starting with all of those at once would couple URL privacy, R03 authority,
unpromoted R01 assets, browser reentrancy, and live-node claims before the route
grammar is proven. Existing architecture examples also include raw upstream
object identifiers while the requirements forbid private identifiers in URLs;
their public-versus-local reference contract is not yet defined.

The current production Studio entry is a neutral sentinel. Its package boundary
intentionally cannot import `@defrastudio/application`, whose root exports
authority-bearing R03 APIs. The isolated component workbench is candidate-only
and cannot be promoted by implication.

## Decision

Adopt the bounded third-party-free, no-new-dependency R04.1 contract in
[`R04_SHELL_ROUTING.md`](../R04_SHELL_ROUTING.md).

R04.1 adds a pure application module that owns:

- one revisioned route grammar for landing and the eight fixed primary
  node-scoped workspaces;
- exact parse and serialization boundaries over opaque local
  `NodeProfileKey` values;
- one bounded local profile-directory snapshot grammar; and
- exact resolved, profile-missing, profile-directory-unavailable, and invalid-
  route outcomes.

The v1 schema has no dedicated raw upstream object or protected-value field.
That structural exclusion is not content provenance: `NodeProfileKey` proves
syntax only, and R04.1 output is not browser/history/log-sink-safe by itself.
The first browser-navigation slice requires a separately reviewed profile owner
to issue immutable, non-user-authored public aliases that encode no protected
input before browser serialization. Malformed paths never redirect or silently
become a plausible workspace.

R04.1 does not change the Studio entry or presentation dependency boundary. A
later R04.2 decision must authorize a narrow shell-specific application entry
point before React composition can consume this contract. The authority-heavy
application root remains unavailable to presentation.

## Consequences

- Every primary workspace receives one stable canonical deep-link shape before
  a router implementation is chosen.
- The eight primary identifiers are separated from the broader conceptual and
  nested feature catalogue.
- A missing local profile is distinguishable from an unavailable profile
  directory and an invalid route.
- No route claims that a node is live, healthy, supported, or authorized.
- V1 has no dedicated endpoint, actor, credential, query, document, policy,
  transaction, or evidence field, but a syntactically valid key can be misused;
  callers cannot infer semantic URL privacy from this contract.
- Raw DocID, CID, peer, collection, schema, and other object routes remain
  unavailable until a visibility/local-reference contract is approved.
- The parser/serializer can be tested without React, DOM, History API, storage,
  transport, or third-party dependencies.
- Live-object reflection captures presented descriptors once and can return a
  fixed failure after a thrown trap, but transparent proxy identity, trap side
  effects/nontermination, and hostile reflection allocation are not portable
  JavaScript guarantees. A future untrusted byte/cross-realm boundary needs its
  own bounded decoder or worker gate.
- Browser/server normalization before the parser sees a pathname and owner-
  issued alias provenance remain gates for the first browser-navigation slice.
- R04.1 cannot satisfy browser, accessibility, responsive, theme, or full-shell
  acceptance. Static semantics may be proved separately, but live evidence
  remains explicit for the first applicable slice and full R04.
- R01 candidate tokens/assets remain isolated and the production sentinel stays
  unchanged.
- R03 authority constructors and opaque objects do not enter route state.

## Rejected alternatives

- **Add a router dependency first.** A library cannot decide DefraStudio's URL
  privacy, canonicalization, missing-profile, or invalid-route semantics.
- **Put endpoints or full URLs in the route.** This leaks connection metadata
  and creates auth/origin confusion.
- **Treat the local-key grammar as privacy proof.** A path-safe string can still
  be a secret or private identifier; only the future profile owner can issue
  and attest a deliberately public alias for a browser sink.
- **Use raw DocIDs, CIDs, peer IDs, or collection names immediately.** Their
  visibility and local-reference rules are not yet frozen.
- **Accept percent encoding and normalize later.** Alternate encodings and
  double decoding create ambiguous separator/control behavior that v1 does not
  need.
- **Redirect malformed or missing paths to overview.** That hides errors and can
  make stale/deleted context look current.
- **Use one boolean for route availability.** Missing, unavailable, invalid,
  unauthorized, unsupported, and empty have different meanings.
- **Let feature modules register arbitrary primary routes.** A dynamic registry
  weakens navigation completeness and security review before a signed extension
  model exists.
- **Import the application package root into React.** It would make R03 command,
  context, diagnostic, request, and stream authority reachable from the
  presentation boundary without a specific composition decision.
- **Build the complete R04 shell in one slice.** That would combine route,
  evidence, state, browser, responsive, visual, accessibility, and live adapter
  risks before any one seam is proven.

## Validation

Before source, the normative contract, this ADR, A-012, architecture, security,
requirements, state, and product summaries must pass fresh independent
contract/API, security/privacy, and test/architecture review after correction
and exact replay. Content checks and `git diff --check` must pass. This gate
passed on 2026-08-08: all three final exact-tree reviews are CLEAN with no
unresolved P0/P1 or correction-required P2.

After source, the focused route matrix, unchanged R03 aggregate, canonical
`npm run check`, package-boundary/quarantine checks, deterministic golden
fixture, and fresh independent post-source audits must pass. A-012 alone does
not complete R04 or authorize presentation, adapters, persistence, browser
integration, production styling, or object routes.
