# DefraStudio assumptions

An assumption is not a decision. Production work may rely only on confirmed
or validated entries.

| ID | Assumption | Basis | Status | Impact if wrong |
|---|---|---|---|---|
| RA-001 | `resources/defrastudio` is the intended write root for this implementation effort. | Superseded by the maintainer's 2026-08-13 correction and ADR-0011. | superseded | Resolved: the complete worktree and history were consolidated into the canonical repository root. |
| RA-002 | DefraStudio should be visually related to DefraDB while remaining a distinct product. | R00/R01 maintainer selection; distinct Causal Aperture mark. | confirmed | Lockup, endorsement, and asset matrix change. |
| RA-003 | A clean-room MIT implementation is preferred, with historical behavior retained as an acceptance contract and direct reuse limited to reviewed MIT utilities. | R00 source-strategy selection plus reference licensing and safety audit. | confirmed | A controlled mixed-license migration would require expanded notice and debt-removal work. |
| RA-004 | Historical workbench features are required product ideas but its source is not assumed reusable. | BSL notices, trademark exclusion, and safety findings. | validated | Direct reuse remains blocked pending legal/provenance review. |
| RA-005 | Funnel Display and Inter are the first typography candidates because they are canonical Source brand fonts with OFL files. | Canonical brand kit at commit `1dfd5e7`. | validated | Another local font pair would be required. |
| RA-006 | Source green is `#06B250`; tracked `#00CD50` artwork is a profile-specific variant. | Brand kit, palette source, and brand PDF agree on `#06B250`. | validated | Corporate accents and migrated assets require correction. |
| RA-007 | Causal Atlas evidence composition with Sovereign Instrument pane discipline, density 7 default, and purposeful motion 5 fits current product goals. | Confirmed R00 direction and R01 behavior selections. | confirmed | Final tokens and component geometry change. |
| RA-008 | SourceHub remains an integration identity rather than DefraStudio's primary brand. | Confirmed product separation and R01 companion-line scope. | confirmed | Mint ownership and lockup hierarchy change. |
| RA-009 | DefraStudio-authored code and documentation use the MIT License. | Maintainer instruction on 2026-08-02. | confirmed | Project license and contribution notices would change. |
| RA-010 | Directly reused third-party portions retain their original notices even when the surrounding project is MIT. | License requirements and provenance policy. | confirmed | Reuse would be excluded rather than silently relicensed. |
| RA-011 | The dependency-free contrast utility from the audited MIT graph/editor project is the first direct-copy candidate once the UI package exists. | File-level audit at revision `683adcc8d5a449b9ca9c82e92aaf51c066025c25`. | pending | Reimplement contrast math independently or use a maintained dependency. |

## Review rule

Pending assumptions must be resolved before the dependent production slice is
implemented. Rejected assumptions remain in this register with the reason.
