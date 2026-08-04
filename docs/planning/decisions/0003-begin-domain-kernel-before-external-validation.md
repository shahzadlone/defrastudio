# 3. Begin the domain kernel before external validation closes

- Status: accepted
- Date: 2026-08-04

## Context

The maintainer accepted all R01 selections and visual conditions, approved the
current engineering direction, and explicitly asked implementation to continue
autonomously with a clean audit before each next step. R01 still lacks saved
rendered/browser evidence because this environment cannot launch the required
browser or preview socket. R02 still lacks registry-backed exact-install,
dependency-tree, advisory, and CI evidence because registry access is not
available here.

Neither external evidence gap changes the framework-independent truth and
context semantics that every later DefraStudio feature requires. Holding those
contracts behind unavailable browser or registry infrastructure would add no
safety. Starting UI, adapters, persistence, commands, or node traffic would,
however, cross unresolved gates and create coupled mutable product surfaces.

## Options

- Wait for all R01/R02 external evidence: preserves a strictly serial stage
  label but blocks safe local work on unrelated domain contracts.
- Start R03 broadly: makes visible progress but would mix context, adapters,
  application state, command execution, and UI before their individual gates.
- Start one framework-independent R03 domain slice: establishes evidence,
  provenance, identifier, context, and cache-isolation contracts without using
  visual assets, network access, storage, secrets, or feature dependencies.

## Decision

R03 becomes the only current product-behavior stage. R01 rendered/release
validation and R02 external dependency certification remain open evidence
workstreams, not concurrent product-behavior stages.

R03 proceeds as independently gated, conventional commits. Its first slice is
limited to the dependency-free `@defrastudio/domain` package described in
[`R03_EVIDENCE_CONTEXT_KERNEL.md`](../R03_EVIDENCE_CONTEXT_KERNEL.md). It may
define pure values, exhaustive evidence/provenance, context snapshots, and
structural cache/query identities. It may not import React, browser or Node
runtime APIs, transport clients, storage, adapters, production tokens, or
candidate workbench code. It may not send node requests, settle asynchronous
responses, own streams, authorize commands, or handle raw secrets.

Every R03 slice requires its written acceptance criteria and edge cases,
automated tests, fresh documentation evidence, an independent read-only audit,
correction of all blocking/high findings, a clean rerun, and a focused commit
before the next slice begins.

## Consequences

- Later application and adapter work receives one tested source of truth for
  unknown/unsupported/unauthorized states and context isolation.
- The production UI and all live DefraDB behavior remain gated.
- R01 candidate assets and styling remain isolated and unchanged.
- R02 external certification remains mandatory and cannot be inferred from a
  successful source-level aggregate.
- Rollback is a focused revert of the owning R03 slice; no persisted data,
  migration, or external state is involved.
