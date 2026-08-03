# DefraStudio production-readiness map

> Catalog of work between the current planning artifacts and a supported
> DefraStudio release. This is not a claim that any item ships in R01.

Canonical depth lives in [`QUALITY_PLAN.md`](QUALITY_PLAN.md),
[`MASTER_PLAN.md`](MASTER_PLAN.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), and
[`UPSTREAM_COMPATIBILITY.md`](UPSTREAM_COMPATIBILITY.md).

## Product and compatibility

- [x] Record maintainer acceptance for all eight selected R01 visual
  conditions.
- [ ] Capture reproducible rendered/DOM, typography, motion, density, optical,
  and asset evidence for those accepted conditions.
- [x] Select React, strict TypeScript, Vite, npm, and the initial dependency
  boundary through [ADR-0002](decisions/0002-select-web-toolchain.md).
- [x] Initialize the canonical npm workspace and npm lockfile with the accepted
  foundation dependency boundary.
- [ ] Verify a registry-backed exact `npm ci --ignore-scripts`,
  `npm ls --all`, live advisory audit, and aggregate run for the patched locked
  graph.
- [ ] Certify exact DefraDB, Lens, ACP, SourceHub, JS/WASM, and companion
  revisions with semantic sentinels.
- [ ] Preserve every accepted CLI and historical-workbench behavior or expose
  an exact capability-gated unavailable state.

## Identity, authority, and security

- [ ] Threat-model node, browser, WASM, companion, signer, file, clipboard, and
  key boundaries per feature.
- [ ] Prove actor/node/bootstrap-owner separation across start, stop, restart,
  recovery, DAC, and NAC workflows.
- [ ] Prove encrypted local-vault draft/identity persistence, memory-only mode,
  lock/expiry clearing, migration, corruption, and recovery semantics.
- [ ] Keep shared/untrusted-node transactions quarantined until upstream binds
  transaction IDs to authenticated actor/token context.
- [ ] Enforce typed companion capabilities, origin-bound pairing, anti-replay,
  allowlisted paths/actions, and no general shell.
- [ ] Add dependency, secret, license, and generated-contract scanning to CI.
- [ ] Complete penetration and abuse testing before public release.

## Data, privacy, and recovery

- [ ] Inventory persisted data, sensitive fields, retention, export, deletion,
  redaction, and consent decisions for each runtime.
- [ ] Prove browser database/Local DAC/NAC durability and recovery together.
- [ ] Verify backup, restore, migration, interrupted migration, rollback, and
  safe quarantine with production-like fixtures.
- [ ] Make destructive local operations recoverable where DefraDB permits and
  require exact-scope confirmation otherwise.

## Accessibility and experience

- [ ] Pass WCAG 2.2 AA automated and manual gates for keyboard, screen reader,
  touch, 360 CSS pixels, 200 percent zoom, forced colors, and reduced motion.
- [ ] Prove light/dark/system/high-contrast parity without moving commands or
  changing evidence meaning.
- [ ] Validate long identifiers, Unicode, RTL, deep JSON, large collections,
  streaming updates, and partial/unknown/error states.
- [ ] Complete onboarding, empty states, glossary/help, and capability-doctor
  flows without requiring a terminal.

## Performance and observability

- [ ] Set and enforce real bundle, interaction, rendering, memory, query,
  streaming, and companion-operation budgets in R02.
- [ ] Add structured events, spans, metric hooks, saved searches/dashboards,
  SLO candidates, alerts, and runbooks for every user-facing operation.
- [ ] Prove virtualization, pagination, graph fallbacks, cancellation semantics,
  and bounded subscriptions on production-scale fixtures.

## Delivery and operations

- [ ] Build signed Linux, then macOS, then Windows companion artifacts with
  update, rollback, diagnostics, and uninstallation paths.
- [ ] Prove embedded, hosted direct-connect, browser-WASM, and companion modes
  against their declared capability matrices.
- [ ] Mirror cheap Leveloper gates in protected-branch CI and require review for
  risky paths.
- [ ] Produce an SBOM, license bundle, signed release artifacts, operator notes,
  support policy, and verified rollback procedure.
