# DefraStudio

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
- three concrete light/dark directions in a no-dependency real-pixel
  [Makeover direction lab](design-lab/README.md), plus a guided
  [visual decision folio](design-lab/review.html) that exports maintainer
  feedback.

The visual candidates are intentionally provisional. Makeover requires the
maintainer to select the brand relationship, visual direction, typography,
motion, and density before a production `DESIGN.md` or production styling is
created. See the canonical [product handbook](STUDIO.md) for planned features,
current engine support, product caveats, and implementation status.

## Getting started today

To review or contribute to the current planning baseline:

```bash
git clone git@github.com:shahzadlone/defrastudio.git
cd defrastudio
git status
```

Then:

1. Read the [product handbook](STUDIO.md).
2. Read the [current state](docs/STATE.md) and its open decisions.
3. Read the [product requirements](docs/PRODUCT_REQUIREMENTS.md).
4. Choose the relevant specialist plan from the review order below.
5. Agents and contributors should follow [AGENTS.md](AGENTS.md).

Application install, development, test, build, and release commands will be
added in R02 when the actual workspace and lockfile are committed. This README
will never direct users to placeholder commands that have not been verified.

## What DefraStudio is designed to do

- Connect to local, embedded, browser-WASM, or remote DefraDB nodes through
  explicit capability-aware contexts.
- Start and operate local nodes through an optional authenticated companion,
  without exposing a general shell.
- Model collections, fields, relationships, schema versions, indexes,
  encrypted indexes, Lenses, and views.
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
8. Compare the [visual directions](docs/design/DIRECTION_CANDIDATES.md).
9. Open the [visual decision folio](design-lab/review.html), compare every
   light/dark direction at wide and phone widths, and record the seven choices.
10. Copy or download its generated decision brief and return it for the R01
   design lock. The standalone [direction lab](design-lab/index.html) remains
   available for full-size inspection.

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
- Historical and competing tools are internal research only. DefraStudio does
  not name, link to, or imitate them in product navigation, help, onboarding,
  marketing, or ordinary documentation. Required dependency/license notices
  remain isolated in a legal notices surface.

## Status

Stage R00 is in progress. DefraDB capability discovery, complete CLI parity,
node lifecycle/control-plane design, workbench synthesis, upstream bump policy,
and the real-pixel direction package are complete. Maintainer selection remains
before production UI implementation.

## License

DefraStudio-authored code and documentation are available under the
[MIT License](LICENSE). Third-party material, if introduced later, retains its
own required notices and must pass the provenance gate described in
[Third-party notices](THIRD_PARTY_NOTICES.md).
