# 0006 - Separate the runtime release from upstream main

- Status: accepted
- Date: 2026-07-28
- Owners: DefraStudio technical lead and release engineering
- Decision gate: Stage 01 source acquisition and import

## Context

The pinned DefraDB revision does not contain Explorer source or a checked-in
`dist` tree. Its generation scripts download
`defradb-explorer/releases/download/v1.0.0/dist.tar.gz`, then Go embeds the
extracted directory.

The public Explorer repository separately exposes a `main` branch with a
React, TypeScript, and Vite project shape. The exact current commit, the
`v1.0.0` tag commit, and their source-to-artifact relationship have not been
established in this environment.

DefraStudio must preserve current runtime compatibility while gaining the
best reviewed migration baseline. Treating a release asset and a mutable
branch as one baseline would hide drift and make feature preservation
unreliable.

## Options

### Option A - Audit only current upstream main

This gives the newest visible source but cannot prove compatibility or feature
parity with the artifact embedded by the pinned DefraDB revision.

### Option B - Audit only the v1.0.0 release

This protects current runtime behavior but can start migration from code that
has already been superseded and does not establish the current upstream
direction.

### Option C - Audit both immutable baselines

Use the exact `v1.0.0` release source and artifact as the runtime preservation
baseline. Use one exact reviewed `main` commit as the migration candidate.
Inventory, build, test, and compare both before integration.

## Decision

Use Option C.

- Runtime parity is measured against the exact `v1.0.0` artifact currently
  named by DefraDB.
- Migration suitability is measured against a recorded immutable commit from
  upstream `main`.
- Neither input substitutes for the other.
- Explorer history or source is not merged until both identities and the
  source-to-artifact relationship are documented and the maintainer passes
  the import gate.

## Consequences

- Stage 01 has an acquisition phase before history integration.
- The feature-preservation manifest begins with the release behavior, then
  records additions, removals, and changes in the selected `main` commit.
- Build and dependency results name the baseline they describe.
- Baseline screenshots and network traces are captured separately when the
  two artifacts differ.
- A newer upstream branch cannot silently redefine compatibility with the
  DefraDB release pin.
- DefraDB artifact verification remains a release-engineering requirement
  even if source import is successful.

## Validation

- Exact tag and branch commit IDs are recorded.
- The release archive SHA-256 and verified manifest are recorded before
  extraction.
- License, dependency, route, behavior, asset, environment, test, and build
  inventories identify their baseline.
- A clean source build is compared with the release artifact.
- The final integration commit preserves both DefraStudio and Explorer
  histories.
- The sibling DefraDB repository remains unchanged.

## Evidence

- [Explorer pre-import baseline](../explorer-baseline.md)
- DefraDB integration at
  `../../../../befradb/tools/scripts/download_explorer.sh`
- Public Explorer repository:
  `https://github.com/sourcenetwork/defradb-explorer`
