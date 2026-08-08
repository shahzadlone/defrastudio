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
- Let Studio visualize, configure, and dispatch without becoming the behavior
  authority. DefraDB remains authoritative for capability applicability,
  runtime behavior, and DAC/NAC authorization.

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
| R01 accepted draft selections | [`design/R01_SELECTION_RECORD.md`](design/R01_SELECTION_RECORD.md) |
| R01 visual and runtime contract | [`design/R01_SPECTRAL_REFINEMENT.md`](design/R01_SPECTRAL_REFINEMENT.md) |
| R03.1 evidence/context contract | [`planning/R03_EVIDENCE_CONTEXT_KERNEL.md`](planning/R03_EVIDENCE_CONTEXT_KERNEL.md) |
| R03.2 request/stream contract | [`planning/R03_REQUEST_STREAM_KERNEL.md`](planning/R03_REQUEST_STREAM_KERNEL.md) |
| R03.3 parameter/build-identity contract | [`planning/R03_HASHING_BUILD_IDENTITY.md`](planning/R03_HASHING_BUILD_IDENTITY.md) |
| R03.4 redaction/diagnostics contract | [`planning/R03_REDACTION_DIAGNOSTICS.md`](planning/R03_REDACTION_DIAGNOSTICS.md) |
| R03.5 command-gateway contract | [`planning/R03_COMMAND_GATEWAY.md`](planning/R03_COMMAND_GATEWAY.md) |
| R04.1 canonical routing contract | [`planning/R04_SHELL_ROUTING.md`](planning/R04_SHELL_ROUTING.md) |
| R04.2 semantic fixture-shell contract | [`planning/R04_FIXTURE_SHELL.md`](planning/R04_FIXTURE_SHELL.md) |
| R04.3 profile-reference authority contract | [`planning/R04_PROFILE_REFERENCE_AUTHORITY.md`](planning/R04_PROFILE_REFERENCE_AUTHORITY.md) |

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
  maintainer's seven visual/brand, eight runtime/authority, and three
  privacy/delivery selections and 8/8 visual-condition acceptance remain
  recorded as the canonical baseline; saved rendered/DOM evidence plus browser,
  keyboard, screen-reader, responsive, reduced-motion, optical, provenance,
  asset, and release gates pass before production styling is approved.
  Auditioning an alternative locally does not revise the accepted baseline or
  satisfy a technical validation gate.
- Current artifacts: [`design-lab/refinement.html`](../design-lab/refinement.html)
  retains the decision workshop; `apps/studio/workbench.html` is the separately
  built fixture-only candidate validation surface. The workshop interaction/
  state contract is `R01-SPECTRAL-06`; the unchanged brand asset payload
  retains its independent `R01-SPECTRAL-03` revision.

### F03 - Production workspace and evidence kernel - in progress

- What: the selected npm workspace, canonical lockfile, exact foundation set,
  strict types, bounded static semantic fixture, and cheap quality harness now
  exist.
  R03.1, complete in commit `d239667`, adds a dependency-free framework-
  independent evidence/context package with branded parsers, explicit
  provenance, typed authority boundaries, memory-only cache quarantine, and
  structural context/cache identity. R03.2 adds a private framework/platform-neutral
  application package for request settlement and stream ownership. Its 65
  focused application tests, final 145-test A-008 aggregate, and independent
  clean code/integration audits pass after correction and replay. R03.3 is
  complete under ADR-0005 in commit `bb06a28`, with deterministic parameter preparation,
  authority-proven query-key version 2, and Studio build identity. Its 111
  focused tests, 190-test aggregate, A-009, and independent API, contract, and
  security audits pass after correction and replay.
  R03.4's ADR, normative contract, threat model, and A-010 ledger have passed
  the mandatory fresh independent pre-source audit. Its source-only closed
  diagnostic vocabulary, authentic projections, bounded authority, and
  deterministic manifest previews are now complete; 49 new tests,
  the 37-test focused domain/behavior/privacy target, and the clean 239-test aggregate
  pass. A-010 and the independent post-source implementation/contract and
  security/privacy audits are CLEAN after two P1 corrections and exact replay,
  with no unresolved P0/P1/P2. R03.4 is complete. R03.5's normative command-
  gateway contract, ADR-0007, threat model, and A-011 passed independent
  pre-source feasibility/API, security, and contract/API audits with no
  unresolved blocking finding. Its bounded source implementation is now
  present: fixed catalog and authorities, shared command-resource ownership,
  current-publication parameter preparation, protected review,
  acknowledgement/cancellation, one-shot adapter-preparation sealing, safe
  receipts, and coordinator-bound request-classification grants. Its 170/170
  focused matrix, 340/340 native aggregate, canonical `npm run check`, and fresh
  final API/contract, security, and corrected evidence/documentation audits pass
  with no unresolved P0/P1 or correction-required P2. A-011 and source-only
  R03.5 are complete. Exact
  registry-backed install/security certification and the later browser,
  accessibility, promoted component-library, fixture-adapter, diagnostic-sink,
  and command adapter/integration work remain. The current candidate workbench
  is an R01 validation implementation, not the production component library.
- Acceptance: R02 and R03 gates in
  [`planning/MASTER_PLAN.md`](planning/MASTER_PLAN.md).

### F04 - DefraDB workbench delivery - planned

- What: shell, adapters, data/query/history/access/network/operations workflows,
  browser and companion capability tiers, and restored historical behavior.
  Contract-first R04 is current. R04.1 completed the source-only canonical
  route grammar and local profile-directory resolver under ADR-0008 and A-012;
  its 25/25 focused tests, 365/365 aggregate, and three clean final post-source
  reviews pass after one corrected P2. Accepted R04.2 is the bounded static
  semantic fixture-shell contract under ADR-0009 and A-013. Its clean
  pre-source gate authorizes one
  sanitized application subpath while keeping paths/profile keys, interactive
  or browser navigation, R03 authorities, adapters, live context, object
  routes, and production styling excluded. Implementation is now present as a
  bounded static fixture; the 382/382 aggregate and three final corrected-tree
  reviews pass, and A-013 is complete.
  Accepted R04.3 adds only a source-only local profile-reference authority
  with potentially sensitive runtime-only aliases, alias-only bounded
  tombstones, record-bound registration leases, and generation-bound selection
  leases. A-014's pre-source-only gate is PASS, but source has not started;
  persistence, browser/history behavior, React interaction, authentic context,
  and adapters remain excluded.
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
- React, strict TypeScript, Vite, and npm are selected by
  [ADR-0002](planning/decisions/0002-select-web-toolchain.md). R01 permits the
  neutral tooling scaffold and separately built fixture-only candidate
  workbench. [ADR-0003](planning/decisions/0003-begin-domain-kernel-before-external-validation.md)
  separately permits the pure R03 domain kernel. ADR-0004 permits the R03.2
  application coordination kernel; ADR-0005 permits the R03.3 parameter/build-
  identity slice; ADR-0006 constrains completed diagnostics; and ADR-0007
  permits the bounded source-only command-preparation implementation. None
  permits promoted production styling or tokens, an adapter, wire
  materialization, request admission/dispatch, command execution, persistence,
  network/runtime behavior, or a node request.
- No production token, outlined wordmark, or release approval. Formal
  trademark/legal clearance is required at release, not for R01 closure.
- No behavior copied from historical products without file-level provenance
  and an explicit reuse decision.

## Terminology

The canonical glossary is in [`STUDIO.md`](../STUDIO.md). `AGENTS.md` contains
the strict engineering vocabulary. No alternate definition in this index
overrides either source.
