# DefraStudio testing checklist

> Living regression and evidence inventory. Automated checks supplement this
> manual ledger; they do not replace rendered browser, keyboard, screen-reader,
> responsive, and visual inspection. Status values are PASS, FAIL, PARTIAL, and
> PENDING.

## Last automated aggregate re-run

- 2026-08-04T12:16:58Z - PASS for the final R03.3 source/build-probe
  aggregate: Node 24.13.1, npm 11.17.0, and locked Vite 8.0.16 source contract;
  formatting; 173-text-file/214-link content hygiene; typed lint; strict
  TypeScript; 190/190 native tests including 111 focused R03.3/regression tests;
  R01 regression; 30 source files across three registered workspaces; both
  static builds and distribution gates; deterministic 15-file output across two
  targets; and the five-manifest/138-package dependency/license/runtime policy.
  A-009 and fresh API, contract, and security audits are CLEAN with no remaining
  P0/P1 finding after correction and replay. The cached Vite 8.0.3 build probe
  does not close the registry-backed R02 exact-install/tree/audit/CI gate.
- 2026-08-04T10:25:42Z - PASS for the final R03.2 source/build-probe aggregate:
  Node 24.13.1, npm 11.17.0, and locked Vite 8.0.16 source contract; formatting;
  161-text-file/205-link content hygiene; typed lint; strict TypeScript; 145/145
  native tests including 65 application tests; R01 regression; 23 source files
  across three registered workspaces; both static builds and distribution
  gates; deterministic 15-file output across two targets; and the five-
  manifest/138-package dependency/license/runtime policy. A-008 automated
  aggregate evidence is PASS. The installed build probe still reports cached
  Vite 8.0.3, so the registry-backed exact-install/tree/audit/CI portion of R02
  remains open. Independent code and integration audits are CLEAN with no
  remaining P0/P1 after corrections and affected replay. A-008 is PASS.
- 2026-08-04T08:38:01Z - PASS for the final R03.1 source/build-probe
  aggregate:
  exact source/lock toolchain contract, formatting, 148-file/193-link content
  hygiene, typed lint, strict TypeScript, 60 native tests, R01 regression, 18-
  source-file boundaries across two registered workspaces, separate production
  and candidate distributions, CSP/local-asset/runtime-notice and compressed-
  size gates, deterministic 15-file output across two targets, and the four-
  manifest/138-package dependency/license/runtime-closure policy. The new
  domain tests cover all nine evidence states, five provenance-source shapes,
  parser boundaries, type/source-trust separation, deep snapshot immutability,
  context isolation dimensions, incomplete/untrusted-proof quarantine,
  structural-collision cases, raw-value exclusion, a bounded property corpus,
  and the golden query-key contract. The first independent audit found five
  distinct P1 issues; all are corrected in this aggregate. Fresh independent
  code, security, and documentation/test re-audits are CLEAN with no remaining
  P0/P1 finding. The security review's lower-priority Unicode-separator note was
  also corrected, tested, and confirmed clean. Exact installed Vite 8.0.16,
  live registry audit/tree/CI, and rendered browser evidence remain separately
  pending.
- 2026-08-03T21:34:04Z - PASS for the current R01 candidate/R02 local source-
  build probe: exact source/lock toolchain contract, formatting, 134-file/185-
  link content hygiene, typed lint, strict TypeScript, 24 native tests, R01
  regression, boundaries, separate production and candidate distributions,
  CSP/local-asset/runtime-notice and compressed-size gates, deterministic
  15-file output across two targets, and the 138-package dependency/license/
  runtime-closure policy. The candidate workbench contributes a twelve-file,
  200,042-gzip-byte artifact, including locally emitted display/UI font subsets
  and their OFL notices. Exact Vite 8.0.16 installation, live advisory
  audit, complete dependency-tree verification, CI, and rendered browser
  evidence remain pending.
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
- A-006 rendered remainder - the isolated component workbench builds and its
  source contracts pass, but this environment cannot launch a browser or bind a
  preview socket. Capture its four viewport/theme and four mark checks in a
  browser-capable environment before promotion.
- A-008 has no remaining source-slice gate: 65 focused application tests, the
  final aggregate, and independent clean audits pass. R01 rendered evidence and
  R02 exact-install/tree/audit/CI remain separate warnings; neither is claimed
  by R03.2.
- A-009 R03.3 is PASS. Deterministic parameter preparation, opaque parameter
  provenance, query-key version 2, and Studio build identity pass 111 focused
  tests, the final 190-test aggregate, source/boundary review, and independent
  API, contract, and security audits after correction and replay.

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
  references, 24 named native Node tests, the R01 source suite, content
  hygiene, import/workspace boundaries, relative static build, exact CSP/local-
  asset/runtime-notice and compressed-size policies, two sequential manifests
  from isolated output directories, and exact lockfile dependency/license/
  runtime closure.
- Last run (builder): 2026-08-03T21:34:04Z - PASS for the current source/build-
  probe aggregate. Cache-available Vite 8.0.3 was used only as a build process;
  the exact launch guard rejects it for development and preview. The production
  artifact remains three files and 60,109 total gzip bytes. Both production and
  candidate targets match by path, size, and SHA-256 across isolated builds.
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

### A-006 - Isolated R01 component-workbench contract

- What: builds `apps/studio/workbench.html` separately into
  `dist/component-workbench`, validates exact light/dark token-key parity and
  primary/secondary text, action, focus, boundary, and status contrast; declares
  density 5 through 9 with density 7 default; unit-tests global/workspace/pane
  precedence; exposes live density and motion controls; and checks declared
  reduced-motion/transparency/forced-color and responsive-container rules,
  candidate-only disclosure, no-index metadata, local assets, CSP, and
  deterministic output.
- Why: turns the accepted R01 direction into inspectable code without importing
  provisional styling or behavior into the production application.
- Last run (builder): 2026-08-03T21:34:04Z - PASS for 24 native tests, separate
  build and distribution checks, and deterministic comparison. The twelve-file
  artifact totals 200,042 gzip bytes: 62,625 JavaScript, 5,201 CSS, two local
  font subsets, two OFL notices, four SVGs, HTML, and the complete runtime
  notice.
- Verified (reviewers): 2026-08-03 - PASS after independent code, UX,
  accessibility, and documentation audits; every reported source-level P1 was
  corrected before the final aggregate. Rendered browser/AT evidence remains
  open.
- Status: PARTIAL - automated source/build checks exist; rendered browser,
  keyboard, assistive-technology, optical, and screenshot evidence remain open.

### A-007 - R03.1 evidence and context kernel

- What: validates the dependency-free `@defrastudio/domain` workspace,
  exhaustive evidence/provenance states, bounded branded parser contracts,
  monotonic context revisions, node/actor/credential and DAC/NAC type
  separation, context-complete legacy version-1 structural query keys, memory-
  only isolation for incomplete proof, and the preserved checked-in
  `r03-query-key-v1.json` fixture. R03.3 supersedes the public assembler without
  rewriting this historical evidence. Its v1 parameter slot proves structural
  separation of a supplied branded digest representation, not derivation from
  the value; A-009 owns that later authority proof.
- Why: prevents unknown-to-success promotion, raw context leakage, and
  protected cache reuse across node, actor, token, transaction, authority,
  schema, temporal, runtime, contract, operation, or parameter changes before
  any adapter or product UI exists.
- Last run (builder): 2026-08-04T08:38:01Z - PASS for strict compile/lint, 36
  R03-focused native tests within the 60-test aggregate, package/import
  boundaries, golden fixture, content, license, deterministic-build, and
  `git diff --check` gates.
- Verified (reviewers): 2026-08-04T08:38:01Z - CLEAN with no remaining P0/P1
  finding from independent code, security, and documentation/test re-audits.
  Reviewers replayed the original evidence-collision, alias-mutation, forged-
  scope, and untrusted-source failures and passed strict TypeScript, all 34
  domain tests, package boundaries, `git diff --check`, direct adversarial
  probes, and the aggregate. The security review's lower-priority Unicode line-
  separator note was corrected, covered by negative tests, and reconfirmed
  clean. The initial three-specialist audit remains recorded as NOT CLEAN before
  correction, with five reconciled P1 findings covering those failures and
  incomplete property/isolation tests.
- Status: PASS - the corrected R03.1 source/domain slice and its independent
  clean-audit gate are complete. This does not close the separate R01 rendered
  evidence or R02 registry-backed install/audit/CI gates.

### A-008 - R03.2 request settlement and stream ownership kernel

- What: validates the private framework/platform-neutral
  `@defrastudio/application` workspace, its exact internal dependency on
  `@defrastudio/domain`, structural context identity, opaque owner/ingress
  leases, request generation and first-terminal settlement, cancellation and
  outcome-unknown truth, transaction serialization/uncertainty, one-owner/
  one-ingress stream epochs, bounded capacity accounting, drop/gap behavior,
  idempotent close/drain effects, cleanup receipts bound to the exact owner/
  stream/epoch/close contract, cleanup quarantine, and cleanup-proof-gated
  manual retry.
- Why: prevents late or wrong-context protected results from publishing, avoids
  replaying side effects after an ambiguous outcome, and prevents abandoned
  streams from leaking data or falsely freeing their owner before adapters and
  UI exist.
- Focused run (builder): PASS for 65 application tests. This verifies source-
  level coordination only; the package does not open a request/stream or execute
  an effect.
- Aggregate run (builder): 2026-08-04T10:25:42Z - PASS for Node 24.13.1/npm
  11.17.0/locked Vite 8.0.16 source contract, formatting, 161 text files/205
  links, typed lint, strict TypeScript, 145/145 native tests including all 65
  application tests, R01 regression, 23 source files/
  three workspaces, both builds and distribution gates, deterministic 15-file/
  two-target output, and five manifests/138 packages under the dependency/
  license/runtime policy.
  The installed build probe remains cached Vite 8.0.3; this is not the separate
  registry-backed R02 exact-install/tree/audit/CI evidence.
- Required audit: PASS - independent code and integration auditors replayed
  reverse completion, every structural-context axis, late/duplicate terminal
  ingress, side-effect stop/loss/deadline, typed cancellation/cleanup receipts,
  transaction uncertainty, buffer and counter ceilings, payload/secret non-
  retention, stop/close idempotence, owner quarantine/reuse, dependency-link
  trust, strict typecheck/lint, and the focused/aggregate suites. Earlier P1
  findings covering transaction scope/close liveness, context-first terminal
  settlement, stale cleanup proof, evidence-reference privacy, resource caps,
  browser/transaction stream posture, logical-stream ownership, workspace-link
  trust, cancellation release, and untrusted stop-cause reflection were fixed
  with regressions. The remaining P2 public-stop cause footgun was also removed;
  the public API can record only `user-stop`. Both final verdicts are CLEAN with
  no unresolved P0/P1.
- Capability posture: Browser-WASM subscriptions are unavailable because the
  audited iterator has no proved close bridge. Explicit-transaction
  subscriptions are unsupported because event evaluation uses fresh
  transactions. Neither limitation may be converted into a detach-only claim.
- Visual applicability: browser, screenshot, keyboard, screen-reader, and
  visual checks are not applicable to this source-only slice. R01 rendered and
  R02 exact-install gates remain separate and open.
- Status: PASS - the source-only R03.2 exit gates are complete. This does not
  close the separate R01 rendered or R02 exact-install certification gates.

### A-009 - R03.3 parameter preparation and Studio build identity

- What: validates `defrastudio-json-v1` bounded canonical JSON, the application-
  owned SHA-256 port conformance gate, opaque context-bound prepared-parameter
  identities, request/stream/query-key rejection of bare digests, query-key
  version 2, and `defrastudio-studio-build-v1` deterministic build identity.
- Why: prevents a shape-valid caller digest from forcing same-context
  parameter collisions, prevents mutable hash/dispatch aliases, and prevents
  Studio source, artifact, node-build, compatibility, and attestation evidence
  from collapsing into one misleading build string.
- Required unit/golden coverage: every accepted primitive/container; object-key
  permutations; array ordering; number and Unicode edges; exact canonical bytes
  and digests; hash-domain separation; build descriptor field/state matrix; and
  checked-in public synthetic fixtures.
- Required negative/property coverage: undefined/non-finite/bigint/function/
  symbol; sparse/cyclic/accessor/symbol/non-enumerable/non-plain values; malformed
  Unicode; exact depth/node/container/key/string/byte ceilings; throwing or
  malformed/mutating hash ports; forged/released/cross-authority/wrong-context
  parameter identities; original-input mutation; raw-value non-serialization;
  version-1/version-2 key separation; dirty/unavailable release ineligibility;
  and a bounded insertion-order/idempotence/mutation corpus.
- Privacy posture: a plain parameter hash is linkable internal integrity/
  correlation metadata, not redaction, anonymity, or export approval. Canonical
  content remains private transient authority state and is released explicitly.
- Applicability: no browser, screenshot, keyboard, screen-reader, responsive,
  or visual check applies. R01 rendered and R02 exact-install gates remain
  separate. No production crypto provider, adapter, persistence, diagnostics,
  redaction, command, node call, or UI is authorized.
- Focused run: PASS - 111/111 tests across parameter preparation, request and
  stream admission/lifetime, application build resolution, and domain build-
  descriptor parsing. The run includes exact goldens, boundary ceilings,
  hostile accessors/proxies/providers, export quarantine, retained-snapshot
  release/disposal, post-admission release/reconnect, and build-union coverage.
- Aggregate run: PASS - verification started at `2026-08-04T12:16:58Z`;
  `npm run check` completes 190/190 tests, formatting,
  173-file/214-link content validation, lint, type-checking, R01 static checks,
  30 source files across three workspace boundaries, both distribution builds
  and budgets, 15 deterministic files across two targets, and 5-manifest/
  138-package license/dependency checks. The locked contract is Node 24.13.1,
  npm 11.17.0, and Vite 8.0.16; the cached non-server build probe still reports
  Vite 8.0.3 and does not close R02 registry certification.
- Required independent audit: PASS - fresh API, contract, and security reviews
  are CLEAN after correction and replay with no unresolved P0 or P1 findings.
  The security review's non-blocking P2 follow-ups remain explicitly assigned
  to R03.5 one-shot snapshot consumption and future adapter/infrastructure
  capture and controlled-rejection boundaries.
- Status: PASS - source-only R03.3 is complete. This does not close R01 rendered
  evidence, R02 registry-backed certification, or authorize R03.4 diagnostics,
  R03.5 dispatch, adapters, persistence, node calls, or production UI.

## Visual UI and interaction - live browser required

Maintainer acceptance - 8/8 complete:

- [x] P11 Polar Aurora / Light / wide.
- [x] P11 Polar Aurora / Dark / wide.
- [x] P11 Polar Aurora / Light / 360.
- [x] P11 Polar Aurora / Dark / 360.
- [x] M01 Causal Aperture / readable at 16px.
- [x] M01 Causal Aperture / clear at 24px.
- [x] M01 Causal Aperture / works in one color.
- [x] M01 Causal Aperture / works in both themes.

Saved rendered/DOM technical evidence - 0/8 complete:

- [ ] P11 Polar Aurora / Light / wide.
- [ ] P11 Polar Aurora / Dark / wide.
- [ ] P11 Polar Aurora / Light / 360.
- [ ] P11 Polar Aurora / Dark / 360.
- [ ] M01 Causal Aperture / readable at 16px.
- [ ] M01 Causal Aperture / clear at 24px.
- [ ] M01 Causal Aperture / works in one color.
- [ ] M01 Causal Aperture / works in both themes.

Browser, keyboard, assistive-technology, optical, provenance, asset, and
release validation also remain pending. The accepted checkboxes record the
maintainer decision; the open checklist records reproducible technical proof.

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

### V-006 - Component workbench captures the eight accepted conditions

- What: use the isolated component workbench—not the decision workshop—to
  capture P11 light/dark at wide and 360, M01 at 16px and 24px, monochrome, and
  both-theme evidence. Also verify the controlled `?` help by hover, focus,
  click/touch, and Escape; density inheritance at 5/7/9; purposeful and reduced
  motion; local Funnel/Inter subsets; no horizontal overflow; forced-color mark
  fallback; and the visible no-node/no-data disclosures.
- Preconditions: run `npm ci --ignore-scripts`,
  `npm run check:toolchain:installed`, `npm ls --all`, `npm run check`, and
  `npm run preview:workbench` with the exact locked graph. Do not serve with the
  cache-only Vite 8.0.3 installation.
- Evidence: save screenshots, accessibility-tree/DOM rectangle captures, and a
  verdict under `docs/qa/screenshots/r01-component-workbench/`. Record Git
  revision, Node/npm/Vite/browser/OS versions, viewport, device-pixel ratio,
  zoom, input mode, color/contrast/motion preferences, timestamp, and SHA-256
  for every artifact.
- Last run (builder): PENDING - browser and exact installed graph unavailable.
- Verified (reviewer): PENDING - independent browser reviewer unavailable.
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
  recorded rendered/browser checks in V-001 through V-006 and X-002.
- Verified (reviewer): 2026-08-03T02:58:53Z - specialist independence PASS;
  cross-model CLI gate PARTIAL. Codex could not initialize its in-process
  reviewer because its home state is read-only; Claude produced no result in
  two minutes and was stopped. Neither failure is counted as approval.
- R03.1 update: 2026-08-04T08:38:01Z - fresh independent read-only code,
  security, and documentation/test re-audits CLEAN with no remaining P0/P1
  finding after direct adversarial replay and the full aggregate. A separate
  raw Codex CLI review again could not initialize against its read-only home
  state; two bounded Claude CLI attempts returned no review result. Those CLI
  attempts are recorded as degraded evidence, never as approval.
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
