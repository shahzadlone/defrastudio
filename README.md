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

This repository root is the only DefraStudio write target. Local reference
clones under the ignored `resources/` directory and other external research
inputs remain read-only, internal to the development process, and excluded
from product-facing navigation, onboarding, help, examples, marketing, and
screenshots.

## Current status

DefraStudio has completed the framework- and platform-independent source-only
R03 truth, identity, and safety foundation while R01 rendered validation and R02
registry-backed certification remain open evidence workstreams. R03.1 is
complete in commit `d239667`; the R03.2 request/stream kernel is complete in
commit `79df778` with 65 focused application tests and a final 145-test
A-008 aggregate. Independent code and integration audits are clean after their
findings were corrected and replayed. R03.3 deterministic parameter preparation
and Studio build identity is complete under ADR-0005 in commit `bb06a28`, with
111 focused tests, a clean 190-test aggregate, and clean independent API,
contract, and security audits. Source-only R03.4 centralized redaction and structured
diagnostics is complete. Its 49 new tests, focused 37-test
domain/behavior/privacy run, and clean 239-test aggregate pass. A-010 and the
independent post-source implementation/contract and security/privacy audits are
CLEAN after two P1 corrections and exact replay, with no unresolved P0/P1/P2.
The bounded source-only R03.5 command-gateway implementation is now present. It
adds a fixed seven-row proof catalog, current-context/deployment/capability
authorities, shared resource ownership, current-publication parameter binding,
exact application-intent review, acknowledgement/cancellation, one-shot adapter-
preparation sealing, safe preparation receipts, and coordinator-bound request-
classification grants. Its final exact-tree aggregate and fresh independent
verification passes: the R03.5 focused matrix is 170/170, the native aggregate
is 340/340, canonical `npm run check` is PASS, and fresh final API/contract,
security, and corrected evidence/documentation audits are CLEAN with no
unresolved P0/P1 or correction-required P2. A-011 is PASS.

The bounded R04.1 canonical shell-routing slice is complete. Its source-only
contract and implementation define a grammar for landing and
the eight primary node workspaces, exact local-profile resolution states, and
structural URL-field exclusion with explicit alias-provenance deferral, without
changing the production sentinel or adding React routing,
adapters, persistence, node calls, object identifiers, or production styling.
Its focused matrix passes 25/25, the native aggregate passes 365/365, canonical
`npm run check` is PASS, and the three final post-source audit tracks are CLEAN
after one P2 snapshot-order correction and exact replay. ADR-0008 is accepted
and A-012 is PASS. See the
[R04.1 routing contract](docs/planning/R04_SHELL_ROUTING.md).

A runnable but intentionally unstyled static semantic fixture exercises the
selected React, strict TypeScript, Vite, and npm source/build path. A separately
built R01 component workbench exercises the
accepted visual foundation with illustrative fixtures only. Neither surface is
the production interface or talks to DefraDB. Exact installation of the locked
Vite 8.0.16 graph and a live registry advisory audit remain pending. The current
local source/build-probe aggregate cannot substitute for that exact graph or
browser evidence. The current baseline includes:

- the canonical product handbook and normative requirements;
- a source-backed master delivery plan;
- a complete DefraDB capability map and 67-command parity matrix;
- specialist DQL, Explain, history/time-travel, schema/Lens, DAC/NAC, and node-
  control contracts;
- a preservation manifest for audited historical behavior;
- a proposed application and package architecture;
- a full UI-library blueprint for light, dark, high-contrast, and reduced
  motion behavior;
- an exact-revision ecosystem bump/certification policy;
- a strict npm workspace, exact lockfile, static build, native Node test,
  dependency-boundary, license, CSP/bundle, and deterministic-output gates;
- a dependency-free `@defrastudio/domain` package with exhaustive evidence and
  provenance, branded parser boundaries, typed context isolation, memory-only
  quarantine for incomplete proof, and structural context/cache identities;
- a private `@defrastudio/application` package with source-only request
  settlement and stream-ownership coordination: structural context checks,
  truthful stop/outcome-unknown semantics, single-owner stream epochs, bounded
  admission, cleanup quarantine, authority-proven canonical parameters, an
  application-owned query-key-v2 assembler, and deterministic Studio build
  identity, plus a closed diagnostic vocabulary, authentic lifecycle
  projections, bounded authority, and deterministic immutable manifest
  previews, plus the bounded R03.5 command catalog, context/policy/capability and
  resource authorities, parameter/review/acknowledgement/cancellation/seal
  lifecycle, safe preparation receipts, and request-classification gate. The
  package still has no adapter, wire materializer, request-dispatch path,
  external observation, network, storage, clock, sink, node/runtime effect, or
  UI implementation;
- a concise R00 [visual-direction record](docs/design/DIRECTION_CANDIDATES.md),
  with the retired prototypes retained in Git history; and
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
independent color namespaces and selected behavior. The maintainer has accepted
all eight selected visual conditions. Reproducible rendered/DOM evidence plus
browser, assistive-technology, optical, provenance, asset, and release
validation remain open. See the canonical [product handbook](STUDIO.md) for
planned features, current engine support, product caveats, and implementation
status.

## Getting started today

The contributor baseline is Node 24.13.1 and npm 11.17.0. From an existing
checkout:

```bash
cd defrastudio
npm ci --ignore-scripts
npm ls --all
npm audit --audit-level=high
npm run check
```

The managed project environment has not yet completed that exact registry-
backed install or the live advisory audit. Its cache contains Vite 8.0.3 only;
that advisory-affected version was used solely for a non-server build probe and
must not be used to serve either development or preview traffic. Run
`npm run dev` only after `npm ci --ignore-scripts` and `npm ls --all` pass with
the locked Vite 8.0.16 graph. The precise open evidence is tracked in the
[current state](docs/STATE.md) and
[dependency register](docs/planning/DEPENDENCY_REGISTER.md).

Clone the canonical repository with:

```bash
git clone git@github.com:shahzadlone/defrastudio.git
cd defrastudio
```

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

After the exact-install checks above pass, run the neutral engineering
sentinel:

```bash
npm run dev
```

Open `http://127.0.0.1:5173/`. The page states that product UI remains gated;
it does not connect to a node or preview the final visual system. Build the
relative static artifact with `npm run build`; output is written to
`dist/studio/`.

The isolated R01 component workbench builds with:

```bash
npm run build:workbench
npm run check:dist:workbench
npm run preview:workbench
```

Its output is written to `dist/component-workbench/`. It is a fixture-only
validation surface, carries a no-index directive, and is not imported by the
shipping application entry. After the exact installed-toolchain guard passes,
open the preview URL printed by Vite and select `workbench.html` if needed.

npm is the repository's canonical package manager and the only lockfile truth.
Later consumer documentation may cover npm, pnpm, Yarn, and Bun for consuming
released artifacts without adding competing repository lockfiles.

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

These are product commitments, not claims that the current repository has
implemented the user-facing workflows. R03.1 through R03.4 are completed source-
only behavior slices, and R03.5 is complete as the source-only command-
preparation slice. None implements a user-facing DefraDB workflow. `STUDIO.md`
records the status and caveats for each family.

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
8. Read the concise R00
   [visual-direction record](docs/design/DIRECTION_CANDIDATES.md) for the
   composition signal carried into R01.
9. Open the [R01 spectral refinement workshop](design-lab/refinement.html) to
   review the checked-in eighteen-choice draft baseline and inspect the locked
   mark assets. The Decision Theater still exposes every alternative in one
   view, and the secondary A/B workbench supports isolated depth/type/motion
   auditions without silently revising the accepted baseline.
10. Treat the eight selected visual conditions as maintainer-accepted. Capture
    their reproducible rendered/DOM evidence in the component workbench; copy
    or download a revised workshop brief only when a selection changes. The
    retired R00 prototypes remain recoverable from the commits named in the
    visual-direction record.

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

R03.2 is complete in commit `79df778`; R03.1 is committed as `d239667`,
and R01 rendered validation and R02 registry-backed certification remain open
evidence workstreams. R03.3 deterministic parameter preparation and Studio
build identity is complete under ADR-0005 in commit `bb06a28`. R03.4 source-only
centralized redaction/diagnostics is also complete after focused and 239-test
aggregate checks plus clean independent post-source audits. R03.5 is complete as
a source-only command-gateway slice. Its normative contract, ADR-0007,
threat-model update, and A-011 passed independent pre-source feasibility/API,
security, and contract/API audits with no unresolved blocking finding. Its
170/170 focused matrix, 340/340 native aggregate, canonical `npm run check`, and
fresh final API/contract, security, and corrected evidence/documentation audits
pass with no unresolved P0/P1 or correction-required P2. A-011 is PASS, and
contract-first R04 continues. Its first bounded slice,
R04.1 canonical source-only shell routing, is complete under ADR-0008 and A-012.
The bounded R04.2 semantic fixture-shell contract is accepted under ADR-0009;
its A-013 pre-source gate passed three clean exact-tree reviews after one
semantic correction. It authorizes only a sanitized application subpath and
visibly fixture-only semantic React frame. That bounded source, its 50-row
golden, semantic server-render matrix, exact private package edge, and bundle
quarantine are now implemented; focused checks and the 382-test native
aggregate pass. Three final exact-tree reviews are CLEAN with no unresolved
P0/P1/P2, and A-013 is PASS. The full interactive fixture
shell, browser navigation, live behavior, and production styling remain later
gates.
The accepted next slice, R04.3, is a source-only local profile-reference
authority. Its A-014 pre-source gate passed three clean independent final
exact-tree reviews and the canonical repository gate; it adds no code yet.
Its runtime aliases remain potentially sensitive, persistence-unverified, and
explicitly forbidden from browser serialization until later provider,
durability, and browser gates pass.
DefraDB capability discovery, complete CLI parity, node lifecycle/control-plane
design, workbench synthesis, upstream bump policy, R00 direction package, and
the non-final spectral/identity review artifacts are complete. All eighteen R01
choices and 8/8 maintainer visual acceptance are recorded. The bounded fixture
workspace and isolated candidate workbench build and have cheap local quality
gates. The
pure domain package implements evidence/context and build-descriptor contracts,
and the private application package contains completed coordination, parameter/
build-identity, diagnostic, command-preparation, routing, and sanitized fixture-
shell slices. No surface implements a live DefraDB workflow, adapter,
wire request, transport, diagnostic sink, node request, command execution, or
promoted production styling. Saved rendered/
DOM evidence plus browser, keyboard, assistive-technology, responsive, optical,
provenance, release, and reduced-motion validation remain before production
promotion.

## License

DefraStudio-authored code and documentation are available under the
[MIT License](LICENSE). Third-party material, if introduced later, retains its
own required notices and must pass the provenance gate described in
[Third-party notices](THIRD_PARTY_NOTICES.md).
