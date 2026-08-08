# ADR-0009: Add a bounded semantic fixture shell

- Status: accepted; source complete, A-013 PASS
- Date: 2026-08-08
- Decision owners: DefraStudio maintainers
- Acceptance owner: A-013

## Context

R04.1 established a pure canonical path and local profile-directory resolver.
Its route result deliberately retains a syntactic profile key and is not safe
for a browser, DOM, history, log, clipboard, or persistence sink without a
separately owned public-alias contract.

The Studio presentation boundary currently renders a neutral tooling sentinel
and cannot import `@defrastudio/application`. That root exposes R03 context,
parameter, command, request, stream, diagnostic, and build-identity surfaces.
Allowing the root merely to reach shell routing would make authority-heavy
source presentation-reachable without a specific decision.

R04 still needs a semantic product frame before live adapters or visual
promotion. Browser routing, profile ownership/persistence, live context, R01
production styling, and external accessibility evidence are separate risks and
remain unavailable in the current environment.

## Decision

Adopt the bounded R04.2 contract in
[`R04_FIXTURE_SHELL.md`](../R04_FIXTURE_SHELL.md), subject to A-013.

Add exactly one application subpath:

```text
@defrastudio/application/fixture-shell
```

The facade accepts only a primitive closed scenario plus a primitive closed
workspace selection. It privately constructs synthetic R04.1 paths and
directories, requires the exact expected resolver outcome, and returns a
recursively frozen presentation result. The result omits every path,
profile key, route, directory, endpoint, actor, protected identifier, caller
value, callback, and R03 authority.

The Studio entry may replace the R02 sentinel with a visibly fixture-only
static semantic React shell. It renders only the Overview fixture and the eight
workspace labels as non-interactive text. Other scenarios are exercised only by
application tests and deterministic server rendering. No button, link, form,
handler, hook, browser location, URL, history, storage, adapter, node, command,
or external effect participates.

The subpath is not re-exported from the application root. Studio boundary rules
allow that exact subpath and continue rejecting the application root and every
other application/domain entry. The private internal dependency, lockfile, and
dependency policy change atomically. No third-party dependency is added.

Application routing reaches the profile-key parser through the exact
`@defrastudio/domain/node-profile-key` entry. This preserves the parser contract
without making unrelated R03 domain catalogs presentation-reachable; the
distribution gate rejects representative quarantined catalog fragments.

R04.2 adds semantic structure only and imports no CSS, font, token, icon, mark,
motion, theme, density, or candidate-workbench source. Server-rendered semantic
checks are acceptance evidence; live browser, keyboard, assistive-technology,
touch, zoom, theme, and responsive evidence remain open and cannot be inferred.

## Consequences

- Presentation can consume a shell-specific application contract without
  reaching R03 authorities.
- Landing, all eight primary workspaces, profile missing, every directory-
  unavailable reason, and invalid route receive deterministic fixed fixture
  projections.
- R04.1 remains the only owner of path and directory semantics.
- Synthetic profile keys and paths remain module-private and never enter React
  or the golden fixture.
- The first product-shaped entry remains visibly illustrative and makes no node
  or capability claim.
- Workspace vocabulary is visible in a named index section, not a `nav`
  landmark; every item is inert, and mounted navigation plus its keyboard/
  focus/touch evidence remain a later gate.
- Public aliases, browser navigation, persistence, authentic context, adapters,
  production styling, and the remaining R04 deliverables require later ADRs.
- A-013 can certify the bounded source/SSR contract without claiming full R04,
  WCAG conformance, or rendered visual validation.

## Rejected alternatives

- **Import the application root into Studio.** This exposes authority-bearing
  source far beyond the presentation need.
- **Export R04.1 directly as the presentation subpath.** React would receive
  sink-unsafe route/profile values and could accidentally serialize them.
- **Read `window.location` now.** Raw browser/server canonicalization and public-
  alias provenance are not proven.
- **Use a router dependency first.** A router cannot establish profile-key
  provenance, authority isolation, or truthful state semantics.
- **Pass a route or directory fixture through React props.** That moves private
  routing data across the sink boundary the facade exists to close.
- **Accept one arbitrary options object.** A closed pair of primitive values
  avoids reflection, coercion, accessor, and proxy surfaces.
- **Fallback to Overview after invalid input or invariant drift.** That converts
  failure into plausible success and hides contract skew.
- **Keep the tooling sentinel until the complete branded shell exists.** A
  separately labeled semantic fixture can prove structure without promoting
  unvalidated styling.
- **Promote the isolated R01 workbench.** Its candidate source and assets remain
  subject to open rendered, accessibility, optical, provenance, and release
  gates.

## Validation

Before source, the normative contract, this ADR, A-013, architecture, security,
requirements, state, dependency boundary, and public summaries must pass fresh
independent contract/API, security/privacy, and test/evidence review after
correction and exact replay. Content validation and `git diff --check` must
pass.

After source, the exact facade/scenario/golden matrix, hostile primitive/object
inputs, projection privacy, subpath quarantine, dependency graph, semantic
server rendering, unchanged R03/R04.1 behavior, both distributions,
determinism, license policy, canonical `npm run check`, and fresh independent
post-source reviews must pass.

This gate passed on 2026-08-08 after correcting every contract, invariant-test,
runtime-closure, presentation-source, and file-specific boundary finding. The
final 382/382 aggregate and three exact-tree post-source review tracks are
CLEAN with no unresolved P0/P1/P2; A-013 is PASS.

A-013 does not approve browser navigation/history, public aliases, profile
persistence, live context, adapters, node or command behavior, production
styling, full R04, R01 rendered validation, R02 registry certification, CLI
parity, or a release.
