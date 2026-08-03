# DefraStudio R01 visual workshop

This directory contains the current local-only design validation surface for
DefraStudio. It is a review artifact, not the production application, and no
control sends a node request.

## Open the workshop

From the repository root:

```bash
./design-lab/serve.sh
```

Visit `http://127.0.0.1:4173/`. The root entry forwards to
[`refinement.html`](refinement.html), the current R01 workshop.

The workshop has no package install, build step, analytics, telemetry, or
runtime network dependency. It uses checked-in HTML, CSS, JavaScript, fonts,
marks, and fixtures.

## What is current

The checked-in contract is `R01-SPECTRAL-06`. It loads the complete
eighteen-choice maintainer selection baseline and keeps every alternative
available for reversible local audition:

- seven visual and brand behavior decisions;
- eight runtime and authority decisions;
- three privacy and delivery decisions;
- a guided Decision Theater with explicit staged-versus-locked state;
- a secondary single-axis workbench for depth, typography, and motion;
- eleven paired light/dark palette studies;
- the selected P11 Polar Aurora application palette;
- the selected Causal Aperture silhouette and Spectral Aperture colorway;
- live DAC-policy and collection-builder fixtures;
- responsive Query, Evidence, Objects, and Operations specimens; and
- local Markdown and JSON review export.

The immutable working brand asset payload is still
`R01-SPECTRAL-03`. Revision 06 changed the selection and interaction contract,
not those asset pixels. See
[`R01_SELECTION_RECORD.md`](../docs/design/R01_SELECTION_RECORD.md),
[`R01_SPECTRAL_REFINEMENT.md`](../docs/design/R01_SPECTRAL_REFINEMENT.md),
and [`DESIGN.md`](../DESIGN.md) for the owning contracts.

The README embedded inside that immutable asset payload records its historical
Revision-03 approval state and is not rewritten. The current selection record
supersedes only that approval-status wording; it does not alter the payload.

## Review semantics

The accepted baseline loads by default. Choosing an alternative stages an
audition; it does not silently alter the baseline. Locking a staged choice
creates a local proposed revision. Browser state stays local until the reviewer
copies or downloads an export.

Fixtures are illustrative. Node, identity, policy, query, timing, graph, and
result values do not claim a live connection or engine response.

## Required validation

Maintainer acceptance is recorded for all eight selected visual conditions:

- P11 Polar Aurora in light/dark at wide and 360 CSS pixels;
- Causal Aperture at 16px and 24px;
- Causal Aperture in one color; and
- Causal Aperture in both themes.

Saved rendered/DOM evidence for those eight conditions remains 0/8.
The workshop checkboxes are optional browser-local review marks only; they do
not attach an evidence artifact or satisfy the canonical technical gate. The
maintainer does not need to return to this workshop unless a selection changes.

R01 also requires rendered checks at 1440, 881, 880, 640, 360, and 320 CSS
pixels; keyboard/focus and 200-percent zoom; real screen-reader and forced-color
checks; reduced motion/transparency; optical and export review; provenance; and
release authorization. Save evidence under
[`docs/qa/screenshots/`](../docs/qa/screenshots/).

## Automated source checks

Run:

```bash
node design-lab/refinement-checks.mjs
```

The suite verifies source structure, local references, decision-model
allowlists, the selected baseline, contrast thresholds, asset hashes, builder
dependencies, state migration, export shape, and declared accessibility hooks.
It cannot replace rendered browser or assistive-technology testing.

## Historical R00 evidence

The superseded interactive R00 direction lab and decision folio were retired
after their signal was incorporated into R01. Their originating commits are
`530c211` and `2a5ff36`, and the final pre-cleanup tree is `1555221`. The
concise decision record is
[`DIRECTION_CANDIDATES.md`](../docs/design/DIRECTION_CANDIDATES.md). They are
not part of the current executable regression surface.
