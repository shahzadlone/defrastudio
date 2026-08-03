# 1. Record architecture decisions

- Status: accepted
- Date: 2026-08-02

## Context

DefraStudio spans engine contracts, browser and companion runtimes, identities,
access control, persistence, and a large production UI. Future sessions need
the reasoning behind consequential choices, not only their final configuration.

## Decision

Keep numbered Architecture Decision Records in `docs/planning/decisions/`, one
file per material decision. Each record states context, options, the decision,
consequences, proof needed, and supersession links. Proposed R01 decisions stay
proposed until the maintainer approves them; a prototype default is not an ADR.

## Consequences

- Future contributors can recover why a runtime, dependency, or security
  boundary exists.
- `STATE.md`, memory, and plans link to the ADR instead of duplicating its
  rationale.
- Superseded decisions remain visible rather than being rewritten from history.

## Template

```text
# N. Short title

- Status: proposed | accepted | superseded by ADR-M
- Date: YYYY-MM-DD

## Context
Forces, constraints, risks, and proof already available.

## Options
- A: benefits, costs, and migration path.
- B: benefits, costs, and migration path.
- Synthesis: the best compatible parts, when useful.

## Decision
The selected option, scope, rationale, and maintainer approval.

## Consequences
What becomes easier or harder, deferred proof, rollback, and supersession.
```
