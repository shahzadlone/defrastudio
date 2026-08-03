# DefraStudio R01 maintainer selection record

## Record status

- Status: accepted R01 refinement inputs; not production or release approval.
- Accepted from workshop revision: `R01-SPECTRAL-05`.
- Checked-in interaction/state revision: `R01-SPECTRAL-06`.
- Maintainer selection timestamp: `2026-08-03T12:24:19.725Z`.
- Required decisions: 18 of 18 selected.
- Maintainer acceptance of the eight selected visual conditions: 8 of 8.
- Saved rendered/DOM technical evidence: 0 of 8.
- Immutable brand asset payload: `R01-SPECTRAL-03`.

This record is the canonical checked-in selection set for the R01 workshop.
The detailed contract remains in
[R01_SPECTRAL_REFINEMENT.md](R01_SPECTRAL_REFINEMENT.md), and the live local
comparison surface remains
[refinement.html](../../design-lab/refinement.html). A later locally exported
brief is a proposed revision until the maintainer explicitly accepts it.

## Carried R00 and locked identity inputs

- Product copy: `DefraStudio` or `DefraStudio for DefraDB`.
- Composition: Causal Atlas evidence behavior with Sovereign Instrument pane
  discipline.
- Themes: light and dark are first-class and share one information architecture.
- Density: 7/10 default and configurable.
- Motion: 5/10 and purposeful.
- Source strategy: clean-room MIT.
- Application palette: P11 Polar Aurora.
- Brand colorway: Spectral Aperture.
- Symbol: M01 Causal Aperture, distinct from the DefraDB mark.

## Selected visual and brand behavior

| Decision | Model field | Accepted value | Product consequence |
|---|---|---|---|
| D-R01-2 Surface depth | `depth` | `ambient-glass` | Restrained translucency is limited to framing, launcher, and overlay surfaces; work panes, tables, editors, evidence, and safety reviews remain opaque. |
| D-R01-4 Typography | `typography` | `lineage-balanced` | Funnel Display owns branding and display text at 32px and above; Inter owns operational UI and reading; production mono remains license and rendering gated. |
| D-R01-5 Density scope | `density_scope` | `workspace-pane` | Density 7 is global default with explicit workspace and selected-pane overrides. Density changes spacing, never capability or evidence. |
| D-R01-6 Signature motion | `motion_signature` | `causal-trace` | Bounded causal continuity connects result, commit, and evidence context without fabricating an edge or outcome. |
| D-R01-7 Small mark | `small_mark_strategy` | `adaptive` | Use an optically simplified or monochrome 16px mark and the full two-tone mark from 20px upward, after rendered validation. |
| D-R01-8 Companion line | `companion_line_scope` | `about-only` | `FOR DEFRADB` appears only on About and formal brand-detail surfaces, not ordinary application chrome. |
| D-R01-9 Brand motion | `brand_motion_profile` | `bounded-1340` | The mark is static by default and may run one purposeful 1.34 second reveal on request; reduced motion remains static. |

## Selected runtime and authority behavior

| Decision | Model field | Accepted value | Product consequence |
|---|---|---|---|
| D-R01-10 Browser-WASM | `wasm_scope` | `ephemeral` | Treat it as a disposable local lab until database, Local DAC, and NAC co-persistence and recovery are proved. Closing is not described as a wipe. |
| D-R01-11 Browser P2P | `browser_p2p` | `proof-gated` | Do not expose browser dialing until dial, certificate, established full-duplex session, recovery, and compatibility probes pass. Browser listening remains unsupported. |
| D-R01-12 Fresh WASM NAC | `fresh_wasm_nac` | `unavailable` | Keep fresh NAC bootstrap unavailable until the selected owner actor reaches initialization through a tested bridge. |
| D-R01-13 NAC recovery | `nac_recovery` | `owner-only` | DefraStudio configures no additional recovery administrator. Wildcard admin is rejected. Ordinary authorized exact-admin management remains an engine-backed workflow. |
| D-R01-14 Node identity | `node_identity` | `never` | Never place node identity in the ordinary request-actor picker. |
| D-R01-15 SourceHub signer | `sourcehub_signer` | `both-bridges` | Support normalized companion and versioned browser signer bridges with actor, account, signer, session, and receipt evidence. |
| D-R01-16 Identity persistence | `identity_persistence` | `encrypted-default` | After an explicit vault ceremony, persist approved identity profiles as encrypted-at-rest envelopes; decrypted secrets remain memory-only or opaque outside the vault boundary. |
| D-R01-17 Companion scope | `companion_scope` | `broader-automation` | Permit a broader reviewed typed capability registry. Arbitrary shell, executable, environment, working directory, glob, and unresolved-path bridges remain prohibited. |

## Selected privacy and delivery behavior

| Decision | Model field | Accepted value | Product consequence |
|---|---|---|---|
| D-R01-18 Draft privacy | `draft_privacy` | `encrypted-default` | After vault setup, query and builder drafts persist encrypted locally by default; a visible memory-only/private mode remains available. |
| D-R01-19 Package manager | `package_manager` | `npm` | npm owns the repository lockfile, contributor commands, CI cache, and dependency update truth. Consumer guidance may still cover npm, pnpm, Yarn, and Bun. |
| D-R01-20 Companion order | `companion_order` | `linux-macos-windows` | Gate Linux first, macOS second, and Windows third. All three remain committed targets and must pass their own signing, keyring, lifecycle, update, and rollback gates. |

## Engine-authority directive

The maintainer clarified the product boundary:

> DefraStudio should make DefraDB state and configuration easier to inspect and
> operate. DefraDB remains the authority that determines actual behavior.

This has the following normative interpretation:

1. Studio exposes the fullest safe capability set available through each
   audited DefraDB client or adapter instead of reducing every runtime to a
   least-common-denominator UI.
2. Studio shows requested configuration, detected capability, observed state,
   applicability, and returned outcome as separate evidence.
3. DAC applicability follows the actual collection policy binding, document
   registration, active backend, actor, bypass basis, and engine result. Studio
   does not treat an unbound collection or unregistered object as policy-evaluated.
4. NAC applicability follows the actual `not configured`, `enabled`, or
   `disabled temporarily` node state and the operation DefraDB evaluates.
5. Studio strongly validates what it can prove locally, blocks independently
   specified product-safety hazards, and sends supported commands through the
   selected adapter. It does not duplicate DefraDB's authorization engine,
   invent an access path, or turn a local prediction into an authoritative
   verdict.
6. DefraDB responses and postcondition probes remain the source of truth.
7. `owner-only` means Studio configures no extra recovery administrator. It
   does not remove ordinary DefraDB exact-admin management or the current node
   identity's inherent NAC authorization; node identity is simply withheld
   from ordinary actor and recovery controls.
8. Unknown, protected, unavailable, not applicable, and unsupported stay
   distinct.

## Post-selection maintainer confirmation

On 2026-08-03 the maintainer confirmed four next-stage facts:

1. React, strict TypeScript, and Vite are the accepted production web stack;
   npm remains the canonical repository package-manager and lockfile truth.
2. A neutral R02 tooling scaffold may proceed in parallel with the remaining
   R01 rendered/manual checks. It may not promote production styling, tokens,
   component behavior, domain behavior, adapters, or node calls.
3. Maintainer approval is sufficient for the R01 brand/design decision. Formal
   trademark and legal clearance remains mandatory at the release gate, while
   technical R01 validation gates remain open.
4. The maintainer subsequently answered yes to all eight selected visual
   conditions. No additional workshop review is required unless a selection
   changes.

[ADR-0002](../planning/decisions/0002-select-web-toolchain.md) owns the
architecture and parallel-work consequences.

## Maintainer visual acceptance - complete

The maintainer accepted the selected treatment in all eight conditions:

- [x] P11 Polar Aurora / light / wide
  (`palette:polar-aurora:light:wide`).
- [x] P11 Polar Aurora / dark / wide
  (`palette:polar-aurora:dark:wide`).
- [x] P11 Polar Aurora / light / 360
  (`palette:polar-aurora:light:phone`).
- [x] P11 Polar Aurora / dark / 360
  (`palette:polar-aurora:dark:phone`).
- [x] M01 Causal Aperture / readable at 16px
  (`symbol:causal-aperture:spectral-aperture:16px`).
- [x] M01 Causal Aperture / clear at 24px
  (`symbol:causal-aperture:spectral-aperture:24px`).
- [x] M01 Causal Aperture / works in one color
  (`symbol:causal-aperture:spectral-aperture:monochrome`).
- [x] M01 Causal Aperture / works in both themes
  (`symbol:causal-aperture:spectral-aperture:themes`).

## Technical validation still open

Maintainer acceptance does not substitute for reproducible evidence. Saved
rendered/DOM evidence for the eight conditions is still 0 of 8. Browser layout,
keyboard, screen-reader, forced-colors, reduced-motion, reduced-transparency,
optical, outlined-wordmark, export, provenance, asset authorization, and
release validation also remain open. Formal trademark/legal clearance remains
a release gate.

## Asset consequences

The immutable `R01-SPECTRAL-03` asset matrix remains evidence and is not
rewritten in place.
The selected behavior creates explicit follow-up assets for a later revision:

- a qualifier-free horizontal wordmark for ordinary application chrome;
- an optically simplified or monochrome compact mark validated at 16px;
- a verified single-cycle 1.34 second motion deliverable plus static poster;
- updated clear-space, minimum-size, theme, raster, and forced-color evidence.

Existing qualifier-bearing lockups, two-tone compact exports, and looping GIF
studies are not silently promoted as implementations of the selected policies.

## Maintainer note

The returned feedback was positive overall and asked DefraStudio to support as
many useful DefraDB options and existing client capabilities as practical. It
also emphasized that DAC and NAC take effect only where DefraDB's configured
criteria apply: Studio should expose and visualize those states while leaving
actual behavior to DefraDB.
