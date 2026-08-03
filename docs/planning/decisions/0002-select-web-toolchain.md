# 2. Select the production web toolchain

- Status: accepted
- Date: 2026-08-03

## Context

DefraStudio needs a static, embeddable browser application, framework-independent
domain and application packages, deterministic local and CI checks, and a
single canonical lockfile. R01 design validation is still open, but none of its
remaining rendered, optical, font, asset, or accessibility work changes the
basic web toolchain boundary.

The maintainer approved three related decisions on 2026-08-03:

1. React, strict TypeScript, and Vite are the production web stack.
2. A tooling-only R02 slice may proceed alongside manual R01 validation.
3. Maintainer approval closes the R01 brand/design decision; formal trademark
   and legal clearance is a release gate, while technical R01 validation gates
   remain open.

## Options

- Continue without a selected framework: avoids an immediate dependency choice
  but blocks the reproducible workspace and quality harness.
- Select a different application framework or metaframework: may provide more
  conventions, but adds server/runtime assumptions DefraStudio does not need for
  its static embedded artifact.
- Select React, strict TypeScript, Vite, and npm workspaces: matches the audited
  local ecosystem, supports static ESM output, and lets domain/application
  packages remain framework independent.

## Decision

Use React for presentation composition, TypeScript in strict mode for all
production source, Vite for development and static builds, and npm as the only
repository lockfile and CI package-manager truth.

The initial workspace is private, ESM-only, and requires one root
`package-lock.json`. The first runtime dependency set is limited to React and
React DOM. Router, state, server-state, editor, graph, icon, component-library,
DefraDB, ACP, WASM, companion, and persistence dependencies remain separate
future decisions.

Domain packages may never depend on React, browser APIs, Node APIs, transport
clients, or storage. Presentation is the composition edge; adapters own wire
and runtime differences.

R02 may begin now as a neutral engineering scaffold and quality harness. An
isolated R01 candidate-validation workbench may also exercise the selected
palette, density, motion, responsive, and mark contracts before production
promotion. That workbench must:

- build from its own HTML entry into `dist/component-workbench`;
- carry a visible validation-only label and search-engine exclusion;
- use illustrative fixtures only, make no node call, and claim no engine state;
- remain outside the production application entry and package surface; and
- keep provisional tokens and assets in candidate namespaces until their
  rendered, accessibility, optical, provenance, and authorization gates pass.

This exception validates R01 choices; it does not authorize product behavior,
adapters, node connectivity, production fonts, or silent promotion into the
shipping interface.

Formal trademark and legal clearance does not block R01 design closure.
Maintainer brand approval and 8/8 visual-condition acceptance are satisfied.
Optical/accessibility evidence, asset provenance, and asset authorization remain
R01 gates. Formal clearance remains mandatory before a supported release.

## Consequences

- Contributors get verified install, format, lint, typecheck, test, build, and
  deterministic-distribution commands before feature implementation.
- The static artifact has no runtime Node.js dependency.
- npm version and Node contributor baseline are recorded with the generated
  workspace and updated through the upstream/dependency certification process.
- A framework migration remains possible because domain and application
  contracts cannot import React.
- R01 candidate validation and the R02 harness may overlap only at the explicit
  isolated-workbench boundary above; production promotion and product behavior
  remain sequential.
- Dependency vulnerability, license, CSP, bundle, browser, and maintenance
  evidence is required before each dependency is added or locked, including
  the initial stack, and is rechecked before release.
