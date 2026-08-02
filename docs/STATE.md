# DefraStudio resource-workspace state

> This file tracks only work inside `resources/defrastudio`. The existing
> repository-level `docs/STATE.md` remains source evidence and is not modified
> by this resource-contained stage.

## Snapshot

- Product: DefraStudio, a local-first development and operations interface for
  DefraDB.
- Phase: R0 - capability discovery, workbench planning, and implementation
  contract.
- Current stage: R00 - product and command-surface discovery (in progress).
- Last updated: 2026-08-02.
- Write boundary: this directory only.
- Production code status: not started.
- Current artifact status: planning documents and a decision prototype.
- Next action: complete DefraDB capability/CLI parity and database-workbench
  pattern research, then present the full requirement and decision package.

## Stage plan

- [>] R00 - Audit product references, DefraDB capabilities, every CLI command,
  and workbench interaction patterns; then obtain direction decisions.
- [ ] R01 - Lock `DESIGN.md`, asset provenance, tokens, and UI-library contract.
- [ ] R02 - Establish the React/TypeScript/Vite workspace and quality harness.
- [ ] R03 - Build the framework-independent evidence and context kernel.
- [ ] R04 - Build the fixture-first shell, routing, context bar, and inspector.
- [ ] R05 - Restore Explorer feature parity behind normalized adapters.
- [ ] R06 - Integrate Query Explorer and safe OpenAPI reference workflows.
- [ ] R07 - Prove embedded and hosted-direct delivery.
- [ ] R08 - Build Phase 1 development workflows.
- [ ] R09 - Build Phase 2 history, verification, and network evidence.
- [ ] R10 - Complete production hardening and release gates.

## R00 acceptance criteria

- Exact local reference revisions and licensing boundaries are recorded.
- Every root and `client` CLI command is inventoried with API equivalence,
  required privileges/resources, GUI workflow, runtime modes, and safety class.
- Every DefraDB-specific capability has user jobs, visual models, command
  coverage, contract availability, gaps, and test requirements.
- Product goals and requirements establish CLI-optional normal operation and
  clearly identify tasks needing a local companion process.
- Mature database-workbench lessons are translated into DefraDB-native
  requirements without naming or linking those products in DefraStudio.
- Every Explorer and Playground capability is classified as preserve,
  modernize, quarantine, or exclude.
- Three meaningfully different visual directions exist in real pixels after
  capability and workflow requirements are stable.
- Each visual direction has light and dark behavior and names its typography,
  density, motion, geometry, signature motif, and semantic color policy.
- The UI-library scope covers primitives, data display, editors, graphs,
  evidence states, safety flows, responsive behavior, and accessibility.
- Product IA, package architecture, delivery stages, quality gates, risks, and
  acceptance criteria are source-backed.
- No production `DESIGN.md`, dependency choice, logo lockup, or application
  styling is silently locked.
- No reference repository is modified.

## Decisions needed from the maintainer

The questions below are intentionally held until capability and command
research is complete, so the maintainer can choose from a full system design
rather than isolated styling options.

### D-R00-1 - Brand relationship

Recommendation: **DefraDB-endorsed DefraStudio**.

- Keep the current DefraDB cyan symbol unchanged.
- Typeset a distinct `DefraStudio` wordmark beside it after brand approval.
- Use a small `by Source` endorsement only in About, onboarding, or release
  surfaces.
- Use SourceHub, Orbis, and LensVM marks only where those integrations are
  actually active.

Alternatives are a standalone DefraStudio identity or a Source-master-brand
ecosystem shell. See `docs/design/DIRECTION_CANDIDATES.md`.

### D-R00-2 - Visual direction

Recommendation: **Causal Atlas** with provisional dials:

- DESIGN_VARIANCE: 7
- MOTION_INTENSITY: 5
- VISUAL_DENSITY: 7

Alternatives are **Sovereign Instrument** and **Ledger and Signal**.

### D-R00-3 - Source migration strategy

Recommendation: **clean-room MIT implementation with selectively reviewed MIT
utilities**.

- Use the preservation manifest as a behavior contract, not an import list.
- Build one vertical slice at a time behind domain and adapter boundaries.
- Avoid importing Apache-2.0 or BSL application source so DefraStudio-authored
  source keeps a simple MIT story and does not inherit known architecture or
  safety debt.
- A local MIT graph/editor reference provides candidate utilities and test
  patterns. Any direct copy requires the Microsoft MIT notice and a file-level
  provenance entry.
- The strongest current direct-copy candidate is dependency-free contrast
  math; routing, graph lifecycle, validation, command palette, draft history,
  onboarding, and round-trip tests should be adapted rather than transplanted.

The controlled-migration alternative can still preserve selected permissively
licensed source with its original license and notices, but adds mixed-source
provenance, debt-removal, and architectural coupling work.

### D-R00-4 - Node lifecycle control plane

Recommendation: use a three-tier capability model.

- Embedded/hosted browser mode operates the selected running node through
  exposed APIs.
- Browser-WASM mode runs supported in-process operations explicitly.
- An optional local companion, installed and approved by the user, owns
  filesystem, process, keyring, node start/stop, binary/version, and local
  configuration tasks that a browser cannot safely perform.

The local companion must be loopback-only by default, authenticate every
session, expose a narrow versioned command contract, require command review,
and never become a hidden general shell.

## Blocking gates

- Maintainer selection for D-R00-1 through D-R00-3.
- Internal authorization to redistribute proprietary Source marks and
  illustrations.
- License/provenance decision for any Playground code or fixture copied into
  DefraStudio.
- Dependency selection remains provisional until the architecture decision.

## Confirmed constraints

- All writes remain inside `resources/defrastudio` for this effort.
- DefraDB and Source brand repositories remain read-only.
- Production output is static ESM and needs no runtime Node.js server.
- Embedded same-origin delivery is primary; hosted direct-connect is
  secondary.
- Testing and independent audit are never descoped.
- No remote push is required for local progress.

## Not in flight

- No historical application history merge.
- No production logo generation.
- No production asset copy.
- No dependency installation.
- No DefraDB source modification.
- No SourceHub transaction or key management.
- No production UI, design-lab implementation, or command execution until the
  expanded research/requirements gate is complete.
