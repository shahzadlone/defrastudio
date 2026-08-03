# DefraStudio testing checklist

> Living regression and evidence inventory. Automated checks supplement this
> manual ledger; they do not replace rendered browser, keyboard, screen-reader,
> responsive, and visual inspection. Status values are PASS, FAIL, PARTIAL, and
> PENDING.

## Last automated aggregate re-run

- 2026-08-03T15:47:09Z - PASS for the current neutral R02 local source/build-
  probe aggregate: exact Node/npm and locked-version contract, formatting,
  121-file/184-link content hygiene, typed lint, strict TypeScript, sixteen
  named native tests, R01 regression, production/test/workspace boundaries,
  static build, exact CSP/local-asset/runtime-notice and compressed-size gates,
  deterministic three-file output, and the 138-package exact dependency/
  license/runtime-closure policy. Exact Vite 8.0.16 installation, live advisory
  audit, complete dependency-tree verification, CI, and browser evidence remain
  pending because the managed shell cannot resolve the registry.
- 2026-08-03T13:26:24Z - PASS for the post-cleanup R06 source, syntax, document,
  and immutable-asset aggregate. The managed environment still cannot bind the
  local preview socket or launch Chrome past its Crashpad socket initialization,
  so R01 remains in progress pending rendered and assistive-technology evidence.

## Not run this stage - warnings

- The `R01-SPECTRAL-06` source/model/catalog/export/manifest and aggregate
  statuses are recorded under A-001 through A-004. Rendered browser, keyboard,
  screen-reader, responsive, reduced-motion/transparency, forced-color, and
  optical checks
  remain pending; source PASS stamps must not be interpreted as visual release
  approval.
- V-001 through V-005 - not run because Chrome 136 exits when Crashpad attempts
  a sandbox-disallowed socket, including with crash reporting disabled; the
  local Python preview server also receives `PermissionError: Operation not
  permitted` while creating its socket. Resolve before R01 approval by running
  `./design-lab/serve.sh` in a browser-capable environment and saving evidence
  under `docs/qa/screenshots/`.
- X-002 - not run with a real screen reader or Windows forced-colors runtime in
  this environment. Resolve with the R01 accessibility pass.
- A-005 exact-install remainder - registry DNS is unavailable and patched Vite
  8.0.16 is not present in the local cache. Run
  `npm ci --ignore-scripts`, `npm ls --all`,
  `npm audit --audit-level=high`, and `npm run check` with registry access.
  The cached advisory-affected Vite 8.0.3 development server was never started.

## Automated and source-level regression

### A-001 - R01 model, structure, safety, contrast, and asset checks

- What: runs `node design-lab/refinement-checks.mjs`.
- Why: guards the eleven-palette model, eighteen-decision catalog and 7/8/3
  grouping, declared staged-versus-locked and single-axis depth/type/motion
  hooks, local references, contrast thresholds, state normalization, builder
  validation, identity/NAC/P2P safety copy, unchanged asset matrix, and declared
  accessibility hooks. It does not exercise the complete browser DOM state
  machine.
- Last run (builder): 2026-08-03T13:26:24Z - PASS for
  `R01-SPECTRAL-06` automated source/model/catalog assertions.
- Verified (reviewer): 2026-08-03T13:31:40Z - PASS for the post-cleanup R06
  source contract after independent focused audits; behavioral DOM and
  rendered verification remain pending below.
- Status: PASS for current automated/source assertions; behavioral DOM and
  rendered checks remain V-001 through V-005 regardless of this result.

### A-002 - Archived R00 direction-lab evidence

- What: records the retired R00 direction-lab and decision-folio boundary.
- Why: preserves decision provenance without maintaining superseded executable
  review code as a second regression surface.
- Last executable run (builder): 2026-08-03T13:03:16Z - PASS before retirement.
- Recovery: the originating commits are `530c211` and `2a5ff36`; the final
  pre-cleanup tree is `1555221`. The accepted signal is summarized in
  [`DIRECTION_CANDIDATES.md`](design/DIRECTION_CANDIDATES.md).
- Status: PASS - archived evidence; no current executable gate.

### A-003 - Syntax, document links, assets, and repository hygiene

- What: runs Node syntax checks, Markdown relative-link validation, SVG XML,
  JSON, raster dimensions, font hashes, `sh -n design-lab/serve.sh`,
  `git diff --check`, and exact CLI/preservation/requirement counts.
- Why: catches broken local delivery, missing assets, malformed metadata,
  accidental contract loss, and whitespace corruption.
- Last run (builder): 2026-08-03T13:26:24Z - PASS for the post-cleanup
  `R01-SPECTRAL-06` aggregate: 44 Markdown documents with 165 local links plus
  one local image, all design-lab JavaScript/MJS syntax, JSON parsing, SVG/XML
  parsing,
  `serve.sh` syntax, 39 brand checksums, raster recognition, the current R01
  source suite,
  and `git diff --check`.
- Verified (reviewer): 2026-08-03T13:31:40Z - PASS for the current R01 suite,
  four JavaScript/MJS files, all 39 immutable asset hashes, all Markdown local
  targets, two JSON and 22 SVG files, shell syntax, 21 raster files, the
  obsolete-reference scan, and `git diff --check`. Rendered browser/
  assistive-technology evidence is intentionally outside A-003.
- Status: PASS for the builder aggregate and independently reviewed source/
  asset subset; rendered evidence remains tracked separately.

### A-004 - Locked brand/application namespace contract

- What: verify exact Spectral Aperture light/dark mark roles independently from
  exact P11 Polar Aurora application roles; confirm the current asset pixels are
  unchanged, inline marks cannot inherit palette/status state, static contrast
  thresholds pass, persisted/exported decisions use the `R01-SPECTRAL-06`
  schema and canonical eighteen-choice draft baseline, the required-choice
  count is eighteen, and the immutable asset manifest remains
  `R01-SPECTRAL-03`.
- Last run (builder): 2026-08-03T13:26:24Z - PASS for the R06 source/model/
  manifest contract and unchanged `R01-SPECTRAL-03` asset snapshot.
- Verified (reviewer): 2026-08-03T13:31:40Z - PASS for the R06 static brand/
  interaction contract and unchanged 39-file asset payload. Rendered validation
  is still pending.
- Status: PASS for R06 automated/static assertions; rendered optical validation
  remains V-001 and V-004.

### A-005 - Neutral R02 workspace and deterministic quality harness

- What: runs `npm run check` across formatting, typed lint, strict project
  references, sixteen named native Node tests, the R01 source suite, content
  hygiene, import/workspace boundaries, relative static build, exact CSP/local-
  asset/runtime-notice and compressed-size policies, two sequential manifests
  from isolated output directories, and exact lockfile dependency/license/
  runtime closure.
- Last run (builder): 2026-08-03T15:47:09Z - PASS for the current source/build-
  probe aggregate. Cache-available Vite 8.0.3 was used only as a build process;
  the exact launch guard rejects it for development and preview. The three-file
  artifact contains JavaScript at 58,960 gzip bytes, HTML at 353 gzip bytes,
  and the complete runtime notice at 796 gzip bytes; both isolated output
  directories match by path, size, and SHA-256.
- Dependency result: the committed lockfile selects patched Vite 8.0.16 after
  rejecting 8.0.3 under GHSA-p9ff-h696-f583. Exact 8.0.16 installation, live
  `npm audit`, complete `npm ls`, CI execution, and browser execution were not
  available in this managed shell. React and React DOM remain locked at 19.2.6;
  current upstream 19.2.8 is a reviewed upgrade candidate only and has not been
  installed, pinned, or certified. The
  [dependency register](planning/DEPENDENCY_REGISTER.md) owns that decision.
- Verified (reviewers): 2026-08-03 - PASS after three independent focused
  contract, platform-boundary, and dependency/distribution audits; all P1
  findings were corrected before this aggregate rerun.
- Status: PARTIAL - the current source/build-probe aggregate and focused reviews
  pass. Exact install/tree/audit/CI certification and browser/accessibility
  evidence remain open.

## Visual UI and interaction - live browser required

Selected visual review record - 0/8 complete:

- [ ] P11 Polar Aurora / Light / wide.
- [ ] P11 Polar Aurora / Dark / wide.
- [ ] P11 Polar Aurora / Light / 360.
- [ ] P11 Polar Aurora / Dark / 360.
- [ ] M01 Causal Aperture / readable at 16px.
- [ ] M01 Causal Aperture / clear at 24px.
- [ ] M01 Causal Aperture / works in one color.
- [ ] M01 Causal Aperture / works in both themes.

These checks require saved rendered evidence. Browser, keyboard,
assistive-technology, optical, provenance, and release validation also remain
pending; completing the eighteen decision fields does not satisfy them.

### V-001 - Decision Theater and advanced mixer render at declared widths

- What: verify the primary theater keeps all alternatives for one question in
  the same view at wide, tablet, 360, and 320 widths; its depth/type/density/
  motion/brand specimens remain readable; locked Spectral Aperture/P11 values
  stay fixed; and the secondary A/B wipe, readable phone default, toggleable
  tray, no-overflow, and no-blank-screen contracts remain correct.
- How: serve with `./design-lab/serve.sh`; inspect 1440, 881, 880, 640, 360,
  and 320 CSS pixel widths; save screenshots and DOM rectangle evidence.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-002 - Keyboard and focus path is complete

- What: the skip link enters the theater; group tabs and all eighteen queue
  entries work; native option radios stage without locking; Lock, Leave
  undecided/Unlock, Previous/Next, Replay, and mixer handoff restore focus
  correctly; A/B/wipe/edit and mixer Undo controls still work; and no inert or
  hidden target receives focus.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-003 - Motion is bounded and reduced motion is static

- What: theater and mixer motion starts only on Replay and restarts on every
  request; 1.34 second, 1.8 second, and static brand options remain truthful;
  reduced motion uses resolved states/storyboards; no option-grid or animation-
  frame announcement flood occurs; focus and playback status remain stable.
- Last run (builder): PENDING - browser unavailable.
- Verified (reviewer): PENDING - browser unavailable.
- Status: PENDING

### V-004 - Light, dark, high contrast, and forced colors preserve meaning

- What: verify brand-mark and application-token contrast independently,
  selected/staged/locked theater states, selected mixer radios, labeled series,
  status redundancy, light wash clarity, and no color-only failure state.
  Include actual 16/20/24/32px mark review, ambient-framing solid fallback, and
  antialiased mark review on intended light/dark surfaces.
- Last run (builder): PENDING - browser/forced-colors runtime unavailable.
- Verified (reviewer): PENDING - browser/forced-colors runtime unavailable.
- Status: PENDING

### V-005 - Local persistence and export states remain truthful

- What: Decision Theater staging never advances progress or enters export;
  explicit Lock updates exactly one field; detailed long-form radios disclose
  and apply an immediate local revision; changing or clearing a value stays
  coherent across theater and long-form controls; mixer Adopt names and applies
  its one-axis or three-axis local-revision scope; normal save, rapid note typing,
  quota/storage failure, stale revision, clear confirmation, Markdown copy/
  download, and JSON download do not claim a network submission or silently
  finalize R01.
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
- Last run (builder): 2026-08-03T13:03:29Z - final independent R06 audit reported
  no remaining source-level blockers after fixture, authority, privacy, editing-
  model, and companion-line corrections. The remaining gaps are the explicitly
  recorded rendered/browser checks in V-001 through V-005 and X-002.
- Verified (reviewer): 2026-08-03T02:58:53Z - specialist independence PASS;
  cross-model CLI gate PARTIAL. Codex could not initialize its in-process
  reviewer because its home state is read-only; Claude produced no result in
  two minutes and was stopped. Neither failure is counted as approval.
- Status: PARTIAL

## Edge-case inventory revisited after implementation

- Missing/corrupt/wrong-version localStorage -> load the checked-in maintainer
  baseline without crash; known R05 drafts migrate to that baseline while
  retaining notes and clearing visual-review claims.
- Storage quota/unavailability -> immediate visible and announced failure.
- Rapid notes input -> one debounced save-success announcement after typing.
- Theater option audition -> state, locked progress, and export remain unchanged.
- Explicit Lock -> exactly one valid field changes and every duplicate control
  reflects it.
- Theater single-axis A/B handoff -> unrelated axes remain identical and a later
  mixer edit cannot retain a stale adoption scope.
- Solo A/B plus theater/long-form choice -> view follows the actual edit target.
- Narrow open tray -> obscured comparison controls are inert; Close/Escape
  restores focus and access.
- Repeated Replay -> animation timeline restarts deterministically.
- Reduced motion -> no GIF or spatial replay starts.
- Very narrow width -> all active options remain identifiable, Lock/Next stays
  reachable, and the secondary mixer keeps its readable 360 fixture default.
- Forced colors -> mixer selection remains visible without authored color.
- Staged but unlocked decision -> audition never mutates the exported R01 fields.
