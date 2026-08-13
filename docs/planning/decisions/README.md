# Architecture decision records

Architecture Decision Records preserve significant technical choices and
their consequences.

## Status meanings

- `proposed` - recommendation exists; decision gate has not passed.
- `accepted` - binding for implementation.
- `superseded` - replaced by a later ADR.
- `rejected` - considered and not selected.

## Index

| ADR | Status | Decision |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | accepted | Record significant architecture decisions here |
| [0002](0002-select-web-toolchain.md) | accepted | Select the strict React, TypeScript, Vite, and npm foundation |
| [0003](0003-begin-domain-kernel-before-external-validation.md) | accepted | Begin the bounded source-only domain kernel |
| [0004](0004-add-application-coordination-kernel.md) | accepted | Add request-settlement and stream-ownership coordination |
| [0005](0005-add-deterministic-parameter-and-build-identity.md) | accepted | Add deterministic parameter and build identity |
| [0006](0006-add-central-redaction-and-diagnostic-events.md) | accepted | Add centralized redaction and diagnostic events |
| [0007](0007-add-source-only-command-gateway.md) | accepted | Add the source-only command gateway |
| [0008](0008-add-canonical-shell-routing.md) | accepted | Add canonical source-only shell routing |
| [0009](0009-add-bounded-semantic-fixture-shell.md) | accepted | Add the bounded semantic fixture shell |
| [0010](0010-add-runtime-profile-reference-authority.md) | accepted | Authorize the runtime-only profile-reference authority contract |
| [0011](0011-consolidate-canonical-repository-root.md) | accepted | Consolidate the canonical repository root without rewriting history |

## Historical foundation records

The following July 2026 records are preserved as non-normative planning
evidence. Later canonical ADRs and the current owner documents supersede any
conflicting implementation guidance.

- [Preserve local and upstream history](../../../research/initial-plan/docs/planning/decisions/0002-preserve-local-and-upstream-history.md)
- [Evolve the upstream React/Vite application](../../../research/initial-plan/docs/planning/decisions/0003-evolve-the-upstream-react-vite-application.md)
- [Static embedded-first delivery](../../../research/initial-plan/docs/planning/decisions/0004-static-embedded-first-delivery.md)
- [Use a normalized evidence domain](../../../research/initial-plan/docs/planning/decisions/0005-normalized-evidence-domain.md)
- [Separate runtime release and upstream main](../../../research/initial-plan/docs/planning/decisions/0006-separate-runtime-release-and-upstream-main.md)

## ADR template

```text
# NNNN - Short title

- Status: proposed | accepted | superseded by ADR-NNNN | rejected
- Date: YYYY-MM-DD
- Owners: named roles
- Decision gate: stage or release gate

## Context

Forces, constraints, and prior decisions.

## Options

### Option A

Benefits, costs, risks, and reversibility.

### Option B

Benefits, costs, risks, and reversibility.

### Synthesis

Best-of-each option when it is genuinely coherent.

## Decision

What is chosen and why.

## Consequences

What becomes easier, harder, deferred, or newly required.

## Validation

Evidence required to keep the decision accepted.
```
