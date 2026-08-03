# DefraStudio testing checklist

> Living regression and evidence inventory. Automated checks supplement this
> manual ledger; they do not replace rendered browser, keyboard, screen-reader,
> responsive, and visual inspection. Status values are PASS, FAIL, PARTIAL, and
> PENDING.

## Last full re-run

- None yet for R01. The source/model suite and three independent source-level
  audits ran, but the managed environment cannot bind the local preview socket
  or launch Chrome past its Crashpad socket initialization. R01 therefore
  remains in progress.

## Not run this stage - warnings

- R01-SPECTRAL-04 source/model/export/manifest checks pass. Rendered browser,
  keyboard, screen-reader, responsive, forced-color, and optical checks remain
  pending; source PASS stamps must not be interpreted as visual release approval.
- V-001 through V-005 - not run because Chrome 136 exits when Crashpad attempts
  a sandbox-disallowed socket, including with crash reporting disabled; the
  local Python preview server also receives `PermissionError: Operation not
  permitted` while creating its socket. Resolve before R01 selection by running
  `./design-lab/serve.sh` in a browser-capable environment and saving evidence
  under `docs/qa/screenshots/`.
- X-002 - not run with a real screen reader or Windows forced-colors runtime in
  this environment. Resolve with the R01 accessibility pass.

## Automated and source-level regression

### A-001 - R01 model, structure, safety, contrast, and asset checks

- What: runs `node design-lab/refinement-checks.mjs`.
- Why: guards the eleven-palette model, A/B mixer boundaries, local references,
  contrast thresholds, state normalization, builder validation, identity/NAC/
  P2P safety copy, locked asset matrix, and accessibility hooks.
- Last run (builder): 2026-08-03T04:46:16Z - PASS for R01-SPECTRAL-04.
- Verified (reviewer): 2026-08-03T04:46:16Z - PASS; an independent source
  reviewer authored the lock/migration assertions and reran the suite.
- Status: PASS for automated/source scope; rendered checks remain V-001 through
  V-005.

### A-002 - Historical direction-lab and decision-folio source checks

- What: runs `node design-lab/checks.mjs`.
- Why: protects the R00 evidence artifacts, local-only resource rule, review
  invalidation, selected contrast pairs, and reference boundary.
- Last run (builder): 2026-08-03T04:46:16Z - PASS.
- Verified (reviewer): 2026-08-03T02:58:53Z - PASS; independent source
  reviewer reran the suite.
- Status: PASS

### A-003 - Syntax, document links, assets, and repository hygiene

- What: runs Node syntax checks, Markdown relative-link validation, SVG XML,
  JSON, raster dimensions, font hashes, `sh -n design-lab/serve.sh`,
  `git diff --check`, and exact CLI/preservation/requirement counts.
- Why: catches broken local delivery, missing assets, malformed metadata,
  accidental contract loss, and whitespace corruption.
- Last run (builder): 2026-08-03T04:46:16Z - PASS for R01-SPECTRAL-04; 43
  Markdown documents and 158 local targets, XML/SVG parsing, JSON parsing,
  47 raster/ICO/GIF frames or entries, JavaScript/shell syntax, ASCII, font
  hashes, the 39-file brand checksum inventory, and whitespace were checked.
- Verified (reviewer): PARTIAL - separate agents verified scoped documentation,
  checksum/provenance, and R04 model assertions; no second full aggregate run.
- Status: PASS for builder source/hygiene scope; independent aggregate rerun is
  still desirable before release.

### A-004 - Locked brand/application namespace contract

- What: verify exact Spectral Aperture light/dark mark roles independently from
  exact P11 Polar Aurora application roles; confirm the current asset pixels are
  unchanged, inline marks cannot inherit palette/status state, static contrast
  thresholds pass, persisted/exported decisions use the revision-04 schema, and
  the required-choice count is fifteen.
- Last run (builder): 2026-08-03T04:46:16Z - PASS for source/model/manifest and
  unchanged-payload checks.
- Verified (reviewer): 2026-08-03T04:46:16Z - PASS for source scope; independent
  token and asset audits agreed that no binary recolor was needed.
- Status: PASS for static scope; rendered optical validation remains V-001 and
  V-004.

## Visual UI and interaction - live browser required

### V-001 - Live mixer renders at wide, tablet, and 320/360 compact widths

- What: verify the locked Spectral Aperture mark stays visually fixed while P11
  Polar Aurora dark/light application previews, wipe alignment, readable phone
  default, toggleable tray, no overflow, and no blank screen remain correct.
- How: serve with `./design-lab/serve.sh`; inspect 1440, 881, 880, 640, 360,
  and 320 CSS pixel widths; save screenshots and DOM rectangle evidence.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-002 - Keyboard and focus path is complete

- What: skip link enters the mixer; A/B/wipe/edit controls work; the compact
  tray Close and Escape paths restore focus; scrollable differences are
  reachable; no inert or hidden target receives focus.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-003 - Motion is bounded and reduced motion is static

- What: mixer motion starts only on Replay and restarts on every request; brand
  motion plays one 1.34 second cycle; reduced motion retains resolved posters;
  focus and playback status remain stable.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-004 - Light, dark, high contrast, and forced colors preserve meaning

- What: verify brand-mark and application-token contrast independently,
  selected mixer radios, labeled series, status redundancy, light wash clarity,
  and no color-only failure state. Include small-size/antialiased mark review on
  its intended light/dark surfaces.
- Last run (builder): PENDING - browser/forced-colors runtime unavailable.
- Verified (reviewer): PENDING - browser/forced-colors runtime unavailable.
- Status: PENDING

### V-005 - Local persistence and export states remain truthful

- What: normal save, rapid note typing, quota/storage failure, stale revision,
  clear confirmation, Markdown copy/download, and JSON download do not claim a
  network submission or silently finalize R01.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

## Cross-cutting

### X-001 - Local-only and offline-safe artifact loading

- What: all page, font, mark, favicon, GIF, social, and script references are
  local; no analytics or external runtime request is present.
- Last run (builder): 2026-08-03T02:58:53Z - PASS.
- Verified (reviewer): 2026-08-03T02:58:53Z - PASS; local references and
  runtime-request boundaries match the source.
- Status: PASS

### X-002 - Assistive-technology behavior

- What: verify screen-reader names/status announcements, high contrast,
  200-percent zoom, touch targets, and no announcement flood during typing.
- Last run (builder): 2026-08-03T02:58:53Z - PASS at source level only.
- Verified (reviewer): 2026-08-03T02:58:53Z - PASS at source level; real
  assistive-technology and rendered high-contrast checks remain pending.
- Status: PARTIAL

### X-003 - Independent and cross-model review

- What: reconcile specialist adversarial source reviews, then attempt separate
  Codex and Claude CLI review passes without permitting edits.
- Last run (builder): 2026-08-03T02:58:53Z - three specialist reviews reported
  no remaining verified P0-P2 source issues after fixes.
- Verified (reviewer): 2026-08-03T02:58:53Z - specialist independence PASS;
  cross-model CLI gate PARTIAL. Codex could not initialize its in-process
  reviewer because its home state is read-only; Claude produced no result in
  two minutes and was stopped. Neither failure is counted as approval.
- Status: PARTIAL

## Edge-case inventory revisited after implementation

- Missing/corrupt/stale localStorage -> normalize or start blank without crash.
- Storage quota/unavailability -> immediate visible and announced failure.
- Rapid notes input -> one debounced save-success announcement after typing.
- Solo A/B plus long-form choice -> view follows the actual edit target.
- Narrow open tray -> obscured comparison controls are inert; Close/Escape
  restores focus and access.
- Repeated Replay -> animation timeline restarts deterministically.
- Reduced motion -> no GIF or spatial replay starts.
- Very narrow width -> readable 360 fixture default and compact status labels.
- Forced colors -> mixer selection remains visible without authored color.
- Unselected visual decision -> audition never mutates the exported R01 fields.
