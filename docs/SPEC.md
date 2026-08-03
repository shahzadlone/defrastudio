# DefraStudio specification map

> Leveloper scope index for what DefraStudio builds. It deliberately maps to
> canonical owners instead of duplicating the maintainer-requested full product
> specification in `STUDIO.md`.

## Vision

DefraStudio is a local-first development and operations instrument built from
first principles for DefraDB. It makes node, document, schema, causal-history,
identity, access-control, network, query, and operational state inspectable and
safe without requiring the command line for ordinary work.

## Product principles

- Preserve DefraDB semantics instead of translating them into relational
  metaphors.
- Keep server facts, client observations, local derivations, and inferences
  visibly distinct.
- Keep node identity, actor identity, bootstrap owner, DAC, NAC, and transport
  authorization distinct.
- Make every mutation reviewable, capability-aware, and receipt-bearing.
- Treat light, dark, high contrast, reduced motion, keyboard, touch, 360 CSS
  pixels, and 200 percent zoom as release requirements.
- Preserve CLI parity through direct node, browser-WASM, or typed local-
  companion workflows; show explicitly unavailable states when no safe contract
  exists.

## Canonical specification owners

| Scope | Canonical owner |
|---|---|
| Complete product behavior, capability status, caveats, glossary | [`STUDIO.md`](../STUDIO.md) |
| Normative outcomes and acceptance cases | [`PRODUCT_REQUIREMENTS.md`](PRODUCT_REQUIREMENTS.md) |
| Current stage, blockers, and next action | [`STATE.md`](STATE.md) |
| Delivery order and stage acceptance | [`planning/MASTER_PLAN.md`](planning/MASTER_PLAN.md) |
| Package and runtime architecture | [`planning/ARCHITECTURE.md`](planning/ARCHITECTURE.md) |
| Testing, security, performance, and release gates | [`planning/QUALITY_PLAN.md`](planning/QUALITY_PLAN.md) |
| DefraDB command coverage | [`planning/CLI_PARITY_MATRIX.md`](planning/CLI_PARITY_MATRIX.md) |
| Full engine capability inventory | [`planning/DEFRADB_CAPABILITY_MAP.md`](planning/DEFRADB_CAPABILITY_MAP.md) |
| Visual system | [`DESIGN.md`](../DESIGN.md) |
| R01 visual and runtime decisions | [`design/R01_SPECTRAL_REFINEMENT.md`](design/R01_SPECTRAL_REFINEMENT.md) |

## Feature stages

### F01 - DefraDB capability and product contract - done

- What: exact-revision engine research, 67-command parity, normalized product
  language, user workflows, architecture, quality gates, and bump policy.
- Acceptance: the R00 checklist in [`STATE.md`](STATE.md) is complete and all
  reference repositories remain read-only.

### F02 - R01 visual and runtime refinement - in progress

- What: a primary guided Decision Theater that presents one question at a time
  with every alternative in the same view, live light/dark visual specimens,
  explicit staged-versus-locked state, a secondary single-axis A/B workbench,
  locked Causal Aperture assets, guided builder studies, and truthful
  runtime/authority boundary diagrams.
- Acceptance: the locked P11 Polar Aurora application palette, Spectral
  Aperture colorway, and Causal Aperture symbol pass rendered validation; the
  maintainer explicitly locks all eighteen remaining R01 decisions - seven
  visual/brand, eight runtime/authority, and three privacy/delivery; browser,
  keyboard, screen-reader, responsive, reduced-motion, and provenance gates
  pass before production styling is approved. Selecting an alternative for
  preview does not satisfy this acceptance gate until it is explicitly locked.
- Current artifact: [`design-lab/refinement.html`](../design-lab/refinement.html).
  Its interaction/state contract is `R01-SPECTRAL-05`; the unchanged brand
  asset payload retains its independent `R01-SPECTRAL-03` revision.

### F03 - Production workspace and evidence kernel - planned

- What: select the stack and lockfile, establish strict types and quality
  harnesses, then build the framework-independent evidence/context core.
- Acceptance: R02 and R03 gates in
  [`planning/MASTER_PLAN.md`](planning/MASTER_PLAN.md).

### F04 - DefraDB workbench delivery - planned

- What: shell, adapters, data/query/history/access/network/operations workflows,
  browser and companion capability tiers, and restored historical behavior.
- Acceptance: R04 through R09 gates in the master plan and every applicable
  normative requirement.

### F05 - Production hardening and release - planned

- What: accessibility, security, performance, privacy, upstream certification,
  supportability, packaging, and release proof.
- Acceptance: R10, [`planning/QUALITY_PLAN.md`](planning/QUALITY_PLAN.md), and
  [`planning/production-readiness.md`](planning/production-readiness.md).

## Non-goals for R01

- No live node request, process control, key operation, or SourceHub
  transaction.
- No production framework, dependency, package manager, or lockfile choice.
- No production token, outlined wordmark, trademark, or release approval.
- No behavior copied from historical products without file-level provenance
  and an explicit reuse decision.

## Terminology

The canonical glossary is in [`STUDIO.md`](../STUDIO.md). `AGENTS.md` contains
the strict engineering vocabulary. No alternate definition in this index
overrides either source.
