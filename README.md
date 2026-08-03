# DefraStudio

![DefraStudio Causal Aperture - inspect every state](design-lab/assets/brand/social/repo-social-preview.png)

DefraStudio is a local-first development and operations interface for DefraDB.
It is designed to make logical data, causal history, schema interpretation,
replica state, and authority legible without collapsing those states into a
generic database dashboard.

The goal is a complete DefraDB-native workbench: connect to or start nodes,
model collections, inspect and change documents, write and analyze queries,
manage identities and access, understand causal and peer state, and perform
safe operations without requiring the CLI for ordinary work.

This directory is the only write target for the current planning and design
stage. All external and historical research inputs remain read-only, internal
to the development process, and excluded from product-facing navigation,
onboarding, help, examples, marketing, and screenshots.

## Current status

DefraStudio is currently in its specification and architecture stage. There is
no runnable application in this repository yet, and no setup command is
documented until the build manifests exist. The current specification baseline
includes:

- the canonical product handbook and normative requirements;
- a source-backed master delivery plan;
- a complete DefraDB capability map and 67-command parity matrix;
- specialist DQL, Explain, history/time-travel, schema/Lens, DAC/NAC, and node-
  control contracts;
- a preservation manifest for audited historical behavior;
- a proposed application and package architecture;
- a full UI-library blueprint for light, dark, high-contrast, and reduced
  motion behavior;
- an exact-revision ecosystem bump/certification policy; and
- three historical R00 light/dark directions in a no-dependency real-pixel
  [direction lab](design-lab/README.md), plus the original guided
  [visual decision folio](design-lab/review.html); and
- an R01 [spectral refinement workshop](design-lab/refinement.html) with an
  eighteen-question guided Decision Theater, same-view alternatives, staged
  auditions and explicit locks, live light/dark specimens, truthful
  runtime/authority diagrams, a secondary single-axis A/B workbench, eleven
  light/dark palette systems, the locked Polar Aurora application system, the
  locked Causal Aperture/Spectral Aperture working asset kit, guided DAC-policy
  and collection builders, local persistence, and Markdown/JSON feedback
  export.

The remaining visual validation is intentionally provisional. R00 feedback
established an A-dark/B-light structural signal, density 7, motion 5,
clean-room MIT, and the need for a distinct DefraStudio symbol; R01 has since
locked the P11 Polar Aurora application palette and the exact pictured
Causal Aperture/Spectral Aperture brand colorway. The maintainer's draft brief
now supplies all seven visual/brand, eight runtime/authority, and three
privacy/delivery selections; the canonical details are in the
[R01 selection record](docs/design/R01_SELECTION_RECORD.md). The workshop
interaction/state contract is
`R01-SPECTRAL-06`; the unchanged brand asset payload remains
`R01-SPECTRAL-03`. The working [design system](DESIGN.md) records the two
independent color namespaces and selected behavior. All eight visual review
checks plus browser, assistive-technology, optical, provenance, and release
validation remain open. See the canonical [product handbook](STUDIO.md) for
planned features, current engine support, product caveats, and implementation
status.

## Getting started today

To review or contribute from an existing checkout:

```bash
cd defrastudio
git status
```

The public clone command will be added after the repository is published; this
workspace intentionally has no configured remote yet.

Then:

1. Read the [product handbook](STUDIO.md).
2. Read the working [design system](DESIGN.md).
3. Read the [current state](docs/STATE.md) and pending validation gates.
4. Use the [documentation map](docs/README.md) to find the canonical owner for
   the area you are reviewing.
5. Read the [product requirements](docs/PRODUCT_REQUIREMENTS.md).
6. Choose the relevant specialist plan from the review order below.
7. Agents and contributors should follow [AGENTS.md](AGENTS.md) and the living
   [testing checklist](docs/TESTING_CHECKLIST.md).

To open the current visual workshop without a blank-directory mismatch:

```bash
./design-lab/serve.sh
```

Then visit `http://127.0.0.1:4173/refinement.html`.

Application install, development, test, build, and release commands will be
added in R02 when the actual workspace and lockfile are committed. This README
will never direct users to placeholder commands that have not been verified.

## What DefraStudio is designed to do

- Connect to local, embedded, browser-WASM, or remote DefraDB nodes through
  explicit capability-aware contexts.
- Start and operate local nodes through an optional authenticated companion,
  without exposing a general shell, while keeping node identity, NAC bootstrap
  owner, and request actor visibly distinct.
- Model collections, fields, relationships, schema versions, indexes,
  encrypted indexes, Lenses, and views.
- Use linked guided builders for DAC policies, schemas/collections, relations,
  indexes, Lenses, views, replicators, queries, migrations, and node launch;
  each builder keeps exact generated source visible and offers contextual help.
- Browse and stage safe changes to documents with exact request review and
  receipts.
- Author GraphQL/DQL, inspect table/document/JSON results, subscribe to changes,
  and analyze supported Explain plans and counters.
- Understand causal history, signatures, peer state, interests, replication,
  ACP policies, relationships, identities, and access evidence.
- Run transactions, actions, Data Import/Export, dumps, and destructive
  operations through one safety gateway.
- Work in light, dark, high contrast, reduced motion, keyboard, touch, and
  narrow-screen environments.

These are product commitments, not claims that the current R00 repository has
implemented them. `STUDIO.md` records the status and caveats for each family.

## Review order

1. Read [state](docs/STATE.md).
2. Read the [product requirements](docs/PRODUCT_REQUIREMENTS.md).
3. Review the [master plan](docs/planning/MASTER_PLAN.md).
4. Review the complete
   [DefraDB capability map](docs/planning/DEFRADB_CAPABILITY_MAP.md) and
   [CLI parity matrix](docs/planning/CLI_PARITY_MATRIX.md).
5. Review the
   [upstream compatibility policy](docs/planning/UPSTREAM_COMPATIBILITY.md)
   before changing DefraDB, Lens, ACP Core, SourceHub, or another tracked
   ecosystem revision.
6. Review the specialist contracts for
   [DQL](docs/planning/DQL_LANGUAGE_WORKBENCH.md),
   [query analysis](docs/planning/QUERY_ANALYSIS_WORKBENCH.md),
   [history and time travel](docs/planning/HISTORY_AND_TIME_TRAVEL.md),
   [schema and migrations](docs/planning/SCHEMA_AND_MIGRATIONS.md),
   [access control](docs/planning/ACCESS_CONTROL_STUDIO.md), and
   [node control](docs/planning/NODE_CONTROL_PLANE.md).
7. Review the [workbench synthesis](docs/planning/WORKBENCH_SYNTHESIS.md).
8. Read the R00 record in
   [visual directions](docs/design/DIRECTION_CANDIDATES.md).
9. Open the [R01 spectral refinement workshop](design-lab/refinement.html) to
   review the checked-in eighteen-choice draft baseline and inspect the locked
   mark assets. The Decision Theater still exposes every alternative in one
   view, and the secondary A/B workbench supports isolated depth/type/motion
   auditions without silently revising the accepted baseline.
10. Complete the eight selected visual checks, then copy or download a revised
    brief only when feedback changes a selection. The R00
    [decision folio](design-lab/review.html) and standalone
    [direction lab](design-lab/index.html) remain available as evidence.

## Non-negotiable product rules

- Unknown, unsupported, not authorized, failed, and absent are distinct.
- Causal height is not time.
- Connected, subscribed, replicating, synchronized, authorized, decryptable,
  and converged are distinct.
- Node identity is not actor identity.
- Every mutation passes through one command gateway.
- Every graph has a synchronized table or list alternative.
- Generated DQL or request payloads remain inspectable.
- Embedded mode requires no third-party runtime request.
- Light, dark, high-contrast, reduced-motion, keyboard, touch, and 360 CSS
  pixel operation are release requirements.
- SourceHub mint, Orbis lime, and LensVM orange remain integration identities;
  they are not generic semantic colors.
- Normal DefraDB use should not require a CLI when a safe graphical workflow
  can expose the same capability.
- DefraStudio visualizes and configures supported state and dispatches reviewed
  requests; DefraDB remains authoritative for behavior, applicability, and
  DAC/NAC authorization.
- Historical and competing tools are internal research only. DefraStudio does
  not name, link to, or imitate them in product navigation, help, onboarding,
  marketing, or ordinary documentation. Required dependency/license notices
  remain isolated in a legal notices surface.

## Status

Stage R01 refinement is in progress. DefraDB capability discovery, complete CLI
parity, node lifecycle/control-plane design, workbench synthesis, upstream bump
policy, R00 direction package, and the non-final spectral/identity review
artifacts are complete, and all eighteen R01 refinement choices are recorded as
the canonical draft baseline. The eight selected visual checks plus rendered
browser, keyboard, assistive-technology, responsive, optical, provenance,
release, and reduced-motion validation remain before production UI
implementation.

## License

DefraStudio-authored code and documentation are available under the
[MIT License](LICENSE). Third-party material, if introduced later, retains its
own required notices and must pass the provenance gate described in
[Third-party notices](THIRD_PARTY_NOTICES.md).
