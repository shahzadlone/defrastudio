# 0003 - Evolve the upstream React/Vite application

- Status: proposed
- Date: 2026-07-28
- Owners: DefraStudio frontend technical lead
- Decision gate: Stage 01 source, dependency, build, accessibility, and
  architecture audit

## Context

The detailed technical architecture requires strict TypeScript, static ESM
output, no runtime Node.js server, framework-independent domain packages, and
incremental migration when the existing Explorer can satisfy those
boundaries.

The public upstream repository currently identifies itself as a React +
TypeScript + Vite application and contains a Vite configuration, TypeScript
configuration, ESLint configuration, package manifest, `src`, and `public`.
That shape is compatible in principle with DefraStudio's static embedded
delivery.

The repository front page is evidence of stack shape, not proof that its
architecture, dependencies, tests, accessibility, or bundle meet the product
contract.

## Options

### Option A - Incrementally evolve the upstream application

Benefits:

- preserves current functionality and release integration;
- retains existing component and API knowledge;
- matches the no-rewrite default;
- React/TypeScript/Vite can produce static ESM assets.

Costs:

- inherited design and architecture debt;
- current route, state, and API boundaries may resist domain separation;
- current dependency or test quality is not yet known.

### Option B - New React/TypeScript/Vite application

Benefits:

- clean domain and adapter boundaries from the first implementation line;
- no inherited component debt;
- same ecosystem lowers migration friction.

Costs:

- every current behavior must be rediscovered and rebuilt;
- higher regression risk;
- duplicate work before feature parity.

### Option C - Replace the framework

Benefits:

- possible size or complexity improvements if the audit exposes a fundamental
  mismatch.

Costs:

- highest migration and feature-loss risk;
- adds a second major variable to an already broad product;
- requires new component, routing, testing, and hiring/tooling assumptions.

### Synthesis - Incremental shell with isolated new domain packages

Keep the upstream React/Vite application as the migration shell when its audit
passes, but build new domain, contract, command, redaction, and fixture
packages behind framework-independent boundaries. Replace individual
workspaces only after equivalent behavior is inventoried and tested.

## Decision

Recommendation: choose the synthesis if Stage 01 proves:

- clean reproducible build;
- acceptable license and dependency posture;
- route and behavior inventory is complete;
- domain packages can be isolated without circular UI imports;
- static embedded and hosted builds pass;
- incremental accessibility remediation is credible;
- bundle budgets have a feasible route.

If any criterion fails materially, Stage 01 writes a replacement ADR using
measured evidence. A rewrite is not chosen merely for cleanliness.

## Consequences

- React-specific libraries remain presentation details.
- Domain packages cannot import React, browser, storage, or transport.
- New component libraries require separate dependency review.
- Existing behavior is protected by a feature-preservation manifest and
  regression tests before restyling.
- The Makeover workflow operates surface by surface, never as a big-bang
  rewrite.

## Validation

- Dependency graph proves UI-independent domain packages.
- Production `dist` meets size and CSP constraints.
- Current features remain reachable and tested during migration.
- The Stage 01 audit and Stage 03 quality harness pass.

## Source

- Public upstream repository:
  `https://github.com/sourcenetwork/defradb-explorer`
