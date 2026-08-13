# Changelog

## 2026-08-13 - Canonical repository consolidation

- Consolidated the complete 27-commit DefraStudio worktree from the accidental
  `resources/defrastudio` location into `/home/shahzad/~~/source/defrastudio`
  without rewriting existing commit identities.
- Made the outer root the only canonical repository, preserved unique early
  research as explicitly non-normative inputs, and ignored all local reference
  clones under `resources/`.
- Scoped all supported native test/spec conventions to DefraStudio's `apps/`,
  `packages/`, and `tools/` trees; excluded only the root `resources/` boundary
  from manifest discovery; and added a Git-backed gate that rejects any forced-
  tracked resource path. Ignored reference repositories cannot enter project
  test, license, or publication gates while nested workspace checks remain
  fail-closed.
- Removed the obsolete unrelated recovery bundle after creating verified
  pre-consolidation backups, configured the authorized GitHub remote, and
  published the existing `main` history through its initial non-force push.
- Accepted ADR-0011. Product behavior and the R04.3 implementation boundary are
  unchanged by this repository-only migration.

## Unreleased - R04.3 profile-reference authority contract

- Accepted the pre-source contract for a source-only
  `LocalProfileReferenceAuthority` as the prerequisite
  to durable profile aliases and browser navigation.
- Separated protected `NodeProfileKey` values, untrusted candidate tokens,
  authority-authentic runtime aliases, and future durably committed aliases.
- Fixed the accepted alias form and resource bounds, classified aliases as
  potentially sensitive until provider certification, and required retirement
  to remove raw keys while retaining alias-only tombstones.
- Preserved explicit persistence, browser/history, React, authentic-context,
  adapter, and styling deferrals.
- Accepted ADR-0010 and passed A-014's pre-source gate after three clean
  independent final exact-tree reviews and the canonical repository gate. No
  R04.3 source exists yet; every source-exit row remains pending.

## R04.2 semantic fixture shell

- Accepted the bounded R04.2 contract, ADR-0009, and A-013 pre-source gate for one exact
  `@defrastudio/application/fixture-shell` facade and a visibly illustrative
  semantic React frame.
- Kept all synthetic R04.1 paths, profile keys, directories, and route results
  module-private; the planned projection exposes only fixed fixture evidence
  and closed presentation state.
- Preserved the application-root authority quarantine plus browser/public-
  alias/history, persistence, adapter/node, R03 authority, object-route, and
  production-style deferrals.
- Clarified A-012 applicability: static semantic checks may be independently
  gated, while live browser/navigation-sink and accessibility evidence remains
  required when those behaviors are introduced and at full R04.
- Corrected one semantic P2 by making the inert workspace vocabulary a named
  index rather than a navigation landmark, then passed three fresh exact-tree
  contract/API, security/privacy/boundary, and evidence/accessibility reviews.
- Added the exact private fixture-shell subpath, frozen sanitized facade,
  deterministic 50-row golden, and seven-region static semantic React frame.
- Added exact presentation/package/dependency boundaries and a source-AST
  quarantine proving the production entry has one fixed Overview composition
  call and no browser, interaction, mutable-state, external-effect, style, or
  candidate-workbench path.
- Narrowed R04.1's parser import to `@defrastudio/domain/node-profile-key` after
  distribution inspection found unrelated R03 diagnostic catalogs in the
  transitive browser closure. Added an exact domain subpath test and permanent
  Studio distribution sentinels for those quarantined catalog fragments.
- Focused facade/presentation/boundary/dependency verification and the
  382-test native aggregate pass. Three final corrected-tree reviews are CLEAN
  with no unresolved P0/P1/P2; A-013 is PASS.

## R04.1 canonical source-only shell routing

- Accepted the source-only R04.1 contract for canonical landing and
  eight-workspace path parsing, exact serialization, and bounded local profile-
  directory resolution.
- Accepted ADR-0008 and passed the A-012 pre-source gate after three clean
  independent exact-tree reviews, with explicit structural URL-field
  exclusion, owner-issued-alias deferral, hostile-input, immutability, resource-
  bound, package-boundary, and regression gates.
- Reconciled broad R04 summaries: R04.1 now authorizes only its bounded source
  implementation and never implies React presentation, router/history behavior,
  profile persistence, object identifiers in URLs, adapters, node calls, R03
  authority use, production styling, full R04 completion, or CLI parity.
- Added the third-party-free, no-new-dependency application-owned parser,
  serializer, bounded local profile-directory resolver, exact package-root
  exports, 25-test hostile-input matrix, and deterministic synthetic golden.
  The corrected exact tree passes 365/365 native tests and canonical
  `npm run check`.
- The first post-source API/contract and security/privacy reviews found one P2
  post-capture proxy reread. Moving array-brand validation before capture and a
  self-revoking-final-descriptor regression corrected it. Final independent API/
  contract, security/privacy, and evidence/architecture reviews are CLEAN; A-012
  is PASS.

All notable DefraStudio repository changes are recorded here. The
project has not produced a production release.

## Unreleased

### Added

- The completed source-only R03.5 command gateway under its
  frozen contract, ADR-0007, threat-model update, R-CMD-007 through R-CMD-020,
  and A-011. The implementation provides a closed internal
  catalog, current-context/deployment/whole-capability authorities, current-
  publication parameter binding, exact application-intent review, one-shot
  acknowledgement/cancellation and parameter transfer, an opaque non-
  dispatchable adapter-preparation lease with a future R03.2 non-read
  classification grant, and bounded safe preparation receipts. Exact role-
  provenance proof, wire
  materialization/review, request admission/dispatch, observations and final
  command-result receipts remain a later adapter gate. Independent pre-source
  feasibility/API, security, and contract/API audits are CLEAN with no
  unresolved P0/P1 or correction-required P2 finding. Its 170/170 focused
  matrix, 340/340 native aggregate, canonical `npm run check`, and fresh final
  API/contract, security, and corrected evidence/documentation audits pass with
  no unresolved P0/P1 or correction-required P2. A-011 is PASS. No
  adapter, runtime effect, wire preview, request admission/dispatch, external
  observation, UI, dependency, or parity claim is added.
- ADR-0006 and the completed source-only R03.4 centralized diagnostics slice: a
  closed revisioned event/message vocabulary, authentic request/stream/
  parameter/build projections, session-local opaque correlation, bounded
  retention and saturating loss accounting, authority disposal, and immutable
  deterministic manifest previews with fresh export-local re-aliasing. It adds
  no adapter, UI, sink, clock, network, storage, or command behavior. Its 49 new
  tests, 37-test focused domain/behavior/privacy run, and post-correction
  239-test aggregate pass. Fresh post-source reviews identified two P1 findings;
  both corrections and the canonical replay now pass. A-010 and the independent
  implementation/contract and security/privacy re-reviews are CLEAN with no
  unresolved P0/P1/P2.
- ADR-0005 and the normative R03.3 contract for bounded deterministic JSON
  parameter preparation, a conformance-gated SHA-256 application port, opaque
  context-bound parameter identities, query-key version 2, and deterministic
  Studio build identity. Its 111 focused tests, final 190-test aggregate,
  A-009 ledger, and independent API, contract, and security audits pass after
  correction and replay; completed R03.4 diagnostics and the completed source-
  only R03.5 command gateway remain separate slices.
- Private `@defrastudio/application` R03.2 workspace whose only production
  dependency is the exact local domain workspace, with source-only request
  settlement and stream ownership, opaque owner/ingress leases, complete
  structural-context revalidation, first-terminal-wins settlement, truthful
  stop and outcome-unknown semantics, transaction uncertainty, single-owner
  stream epochs, bounded admission, gap accounting, and cleanup quarantine.
  Its 65 focused application tests, final 145-test A-008 aggregate, and
  independent clean code/integration audits pass after correction and replay.
- ADR-0004 and the normative R03.2 request/stream contract. Browser-WASM
  subscriptions remain unavailable, explicit-transaction subscriptions remain
  unsupported, and this slice adds no adapter, network, storage, timer,
  runtime, node, or UI behavior.
- Dependency-free `@defrastudio/domain` R03.1 workspace with exhaustive
  evidence/provenance, branded and bounded parser contracts, distinct node/
  actor/credential/DAC/NAC/transaction/schema/temporal context, memory-only
  quarantine for incomplete proof, deterministic versioned structural query
  keys, a golden contract fixture, and package-boundary tests.
- ADR-0003 and an incremental R03 implementation contract that initially made
  the pure domain kernel the active product-behavior stage while R01/R02
  external evidence remained open.
- Separately built R01 component workbench with paired dark/light wide and 360
  fixtures, exact candidate semantic tokens, density 5-9 contracts, bounded
  causal-trace motion, reduced-motion/transparency and forced-color fallbacks,
  Causal Aperture mark checks, fixture-only disclosures, and deterministic
  distribution checks. It is not imported by the production application.
- Validation-only candidate asset revision 07 with the missing locked-color
  light-surface two-tone mark and an isolated provenance record.
- Neutral R02 npm workspace with React 19.2, strict TypeScript 6, a relative
  Vite static build, and an intentionally unstyled sentinel that keeps product
  UI visibly gated.
- Exact foundation lockfile and dependency register; live advisory review
  rejected vulnerable Vite 8.0.3 and selected patched Vite 8.0.16.
- Native Node sentinel tests, typed lint, format/typecheck, production-import
  boundaries, CSP/distribution and compressed-size budgets, deterministic
  double-build comparison, lockfile license/runtime checks, and pinned CI.
- Exact Node/npm and safe-launch guards, platform-separated browser/test/config
  types, machine-enforced direct dependency policy, complete bundled runtime
  notices, local-resource/CSP validation, repository content hygiene, and
  focused negative tests for every custom boundary.
- Revision-06 checked-in maintainer baseline for all 18 refinement selections,
  preserving the immutable Revision-03 asset payload.
- Revision-05 Decision Theater with 18 staged-versus-locked choices, 56 aligned
  alternatives, live dark/light visual specimens, truthful runtime boundary
  diagrams, and single-axis A/B handoff for depth, type, and motion.
- Revision-04 design contract for the locked Spectral Aperture brand bridge and
  independently locked P11 Polar Aurora application namespace, preserving the
  exact current pictured asset colors.
- Same-view Live Direction Mixer with aligned A/B wipe, exact differences,
  recipes, isolated/composed editing, saved-decision loading, copy/swap/undo,
  and bounded visual-axis adoption.
- Polar Aurora P11 hybrid plus brighter Polar Console and Aurora Current light
  studies across eleven paired palettes.
- Locked Causal Aperture logo, favicon, app-icon, motion, social, construction,
  and data-visualization asset matrix.
- Local Funnel Display and Inter runtime subsets with retained masters, OFL
  notices, hashes, and provenance.
- Root `DESIGN.md`, local preview launcher, and Leveloper project/evidence
  records.

### Changed

- R03.2 request admission now requires an authentic one-shot classification
  grant bound to the exact coordinator and immutable admission record. The
  R03.5 gateway can seal only fixed-catalog non-read grants inside opaque
  adapter-preparation leases and exposes no production admission path; the
  package-root API no longer accepts caller-classified requests directly.
- Command preparation now binds one gateway-private issuer to the exact request
  coordinator, parameter authority, parameter registration, and gateway
  lifecycle. Public failure unions are closed to the reasons each operation can
  actually return, while issuer, registration, activation, and binding-
  preparation types remain quarantined from package-root exports.
- Recorded R03.1 as complete in commit `d239667`, then completed the separately
  gated R03.2 coordination kernel and advanced the next-action boundary to the
  R03.3 contract.
- Reconciled the architecture evidence-source model so reported, client-
  observed, derived, inferred, and user-entered provenance are representable,
  and expanded context identity to include observed node and credential state.
- Reviewed the official React 19.2.8 release as the next upgrade candidate
  while retaining the actual React/React DOM 19.2.6 pins. No 19.2.8 manifest,
  lockfile, install, audit, or compatibility approval is claimed.
- Accepted React, strict TypeScript, Vite, and npm as the production web
  toolchain; authorized a neutral R02 scaffold and isolated fixture-only R01
  candidate workbench alongside technical validation; and moved formal
  trademark/legal clearance to the release gate while keeping asset
  authorization in R01.
- Retired the superseded live R00 direction-lab and decision-folio code after
  carrying its accepted signal into R01. The prototypes originated at
  `530c211` and `2a5ff36`, and their final pre-cleanup tree is `1555221`;
  the current root lab entry now opens R01 and the R00 record is concise
  documentation.
- Color, symbol, and all 18 R01 refinement choices are now recorded as the
  canonical draft baseline. The visual selections are ambient framing glass,
  Funnel/Inter/approved-mono roles, global/workspace/pane density inheritance,
  causal-trace continuity, the adaptive compact mark, an About/brand-detail-only
  companion line, and a bounded 1.34 second brand reveal.
- Runtime/privacy/delivery selections now record disposable Browser-WASM until
  co-persistence proof, proof-gated browser P2P, unavailable fresh WASM NAC
  pending a bootstrap bridge, no Studio recovery administrator beyond the
  bootstrap owner, no ordinary node-identity actor, companion plus browser
  SourceHub signer bridges, encrypted-default local draft and identity vaults,
  broader reviewed typed companion automation, npm as canonical repository
  tooling with broad consumer-manager guidance, and Linux/macOS/Windows
  companion delivery order.
- DefraStudio's authority boundary is explicit: Studio visualizes, configures,
  and dispatches while DefraDB remains authoritative for engine behavior and
  DAC/NAC authorization.
- R01 remains in progress. Maintainer acceptance is recorded for all eight
  selected visual conditions; reproducible rendered/DOM, browser, assistive-
  technology, optical, export, provenance, asset-authorization, production-
  promotion, and release validation stay open. Formal trademark/legal
  clearance remains a release gate.
- The existing logo, lockup, icon, favicon, motion, and social assets remain
  visually unchanged; the ordered Polar Aurora data-viz asset is explicitly an
  application-series reference rather than a brand palette.
- The workshop now presents color and symbol as locked validation contracts,
  loads the accepted eighteen-choice draft baseline, keeps all eleven palettes
  as explicit auditions, and limits alternate adoption to explicit local
  surface, typography, and motion edits.
- Added an immutable commit/tree/toolchain record and 39-file SHA-256 inventory
  for the current brand payload.
- R01 workshop chrome now follows Polar Aurora instead of the earlier purple
  prototype substrate.
- Narrow screens default to the readable 360 fixture and use a toggleable,
  keyboard-dismissible control tray.
- Brand and fixture motion is finite, explicit, and reduced-motion safe.

### Fixed

- Hardened R03.5 parameter sealing so all fallible request-grant activation work
  completes before the one-shot parameter transfer, terminal records retain only
  their bounded safe receipt, and released protected bytes are not shadowed by a
  retained command record.
- Revalidated the current capability publication after hostile reflection and
  before invalidation/commit, restored the exact secret-reveal catalog risk
  facets, and corrected stale parameter-release coverage. Final exact-tree
  verification and all three fresh audit tracks pass.
- Made R03 context snapshots opaque and deeply alias-safe; query-key creation
  now resolves scope internally instead of accepting caller-forged key arrays.
- Preserved provenance and carried partial/stale values in structural context
  identity, encoded optional fields without sentinel collisions, and
  quarantined user-entered/inferred node, contract, and authority claims.
- Added explicit Local/SourceHub DAC and exact NAC status values, independent
  transaction/schema/temporal/operation isolation tests, a bounded uniqueness
  corpus, and an attestation-only boundary for already-redacted safe messages.
- Hardened safe-message single-line attestation against Unicode line and
  paragraph separators in addition to ASCII/C1 controls.
- Preserved one primary landmark, skip target, live status visibility, truthful
  adoption scope, and keyboard-scrollable difference semantics.
- Kept solo view and edit target synchronized across mixer and long-form paths.
- Decoupled every inline Causal Aperture placement from auditioned application
  palette values so its left context, rail, right context, and nodes remain
  exact in both light and dark previews.
- Normalized persisted and exported R01 state through per-field allowlists, so
  removed option values cannot create false completion and all three visual
  locks are reasserted at storage and JSON snapshot boundaries.
- Added 3:1 component boundaries, 44 CSS pixel touch hit areas, forced-colors
  selection, storage-failure redundancy, debounced save announcements, and
  focus-preserving one-cycle brand replay.
- Cleared stale single-axis mixer scope after unrelated mutations, made
  full-draft clearing survive unavailable browser storage, and restored light
  Decision Theater focus/status contrast.
