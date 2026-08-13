# DefraStudio project workspace

This directory holds the planning, state, quality, security, and contribution
records for the canonical DefraStudio repository. Start with
[STATE.md](STATE.md).

- [SPEC.md](SPEC.md) maps product scope to its canonical owners. The complete
  product behavior remains in [STUDIO.md](../STUDIO.md), as requested by the
  maintainer.
- [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md) contains the normative
  requirement IDs and acceptance cases.
- [TESTING_CHECKLIST.md](TESTING_CHECKLIST.md) is the living manual regression
  and evidence ledger.
- [ASSUMPTIONS.md](ASSUMPTIONS.md) records assumptions and their validation.
- [DESCOPED.md](DESCOPED.md) records only maintainer-approved cuts.
- [CHANGELOG.md](CHANGELOG.md) summarizes notable project changes.
- [SECURITY.md](SECURITY.md) records security posture, threat models, and
  vulnerability-reporting guidance.
- [CONTRIBUTING.md](CONTRIBUTING.md) explains the local workflow and gates.
- [planning/DEPENDENCY_REGISTER.md](planning/DEPENDENCY_REGISTER.md) records
  the exact accepted packages and their pre-lock evidence.
- [planning/](planning/) contains the delivery plan, specialist contracts,
  production-readiness map, compatibility policy, and decision records.
- [planning/R04_SHELL_ROUTING.md](planning/R04_SHELL_ROUTING.md) owns the
  completed R04.1 canonical source-only routing contract and A-012 evidence.
- [planning/R04_FIXTURE_SHELL.md](planning/R04_FIXTURE_SHELL.md) owns the
  completed bounded R04.2 semantic fixture-shell contract and A-013 evidence.
- [planning/R04_PROFILE_REFERENCE_AUTHORITY.md](planning/R04_PROFILE_REFERENCE_AUTHORITY.md)
  owns the accepted source-only R04.3 local profile-reference authority
  contract and A-014 pre-source/source-exit gates.
- [design/](design/) contains the visual direction and UI-library contracts.

## Historical research inputs

The following artifacts are preserved as non-normative research. Current
implementation behavior is owned by `STATE.md`, `SPEC.md`, `STUDIO.md`, and the
specialist contracts listed above.

- [First-principles GUI study](../research/initial-plan/DEFRA_GUI.md)
- [Original no-build visual study](../research/initial-plan/defra_gui_visual/index.html)
- [Initial nine-part specification set](../research/initial-plan/docs/01-product-specification.md)
- [Initial Explorer pre-import baseline](../research/initial-plan/docs/planning/explorer-baseline.md)

Local reference repositories used to validate those studies live under the
ignored `../resources/` directory and are never part of the Git repository.

Tool-facing root files remain at the repository root: `README.md`, `AGENTS.md`,
`CLAUDE.md`, `LICENSE`, and `DESIGN.md`.
