# DefraStudio testing checklist

> Living regression and evidence inventory. Automated checks supplement this
> manual ledger; they do not replace rendered browser, keyboard, screen-reader,
> responsive, and visual inspection. Status values are PASS, FAIL, PARTIAL, and
> PENDING.

## Last automated aggregate re-run

- 2026-08-08 - PASS for the corrected final R04.1 exact tree: 25/25 focused
  routing tests and 365/365 native tests; format, lint, strict TypeScript,
  204-text-file/238-link content validation, 53 source files across three
  workspace boundaries, both builds and distributions, deterministic 15-file
  output across two targets, and five-manifest/138-locked-package license/
  runtime policy. Canonical `npm run check` and `git diff --check` pass. Initial
  post-source reviews found one P2 post-capture proxy reread; the correction and
  self-revoking-final-descriptor regression pass. Final API/contract, security/
  privacy, and evidence/architecture reviews are CLEAN with no unresolved P0/
  P1 or correction-required P2. A-012 is PASS.
- 2026-08-08 - PASS for the final R03.5 exact-tree aggregate: 170/170 focused
  R03.5 tests and 340/340 native tests; format, typed lint, strict TypeScript,
  R01 source regression, 199-text-file/229-link content validation, 51 source
  files across three workspace boundaries, production and component-workbench
  builds/distribution checks, deterministic 15-file output across two targets,
  and the five-manifest/138-locked-package license/runtime policy. Canonical
  `npm run check` and `git diff --check` pass. Fresh final API/contract,
  security, and corrected evidence/documentation audits are CLEAN with no
  unresolved P0/P1 or correction-required P2. A-011 is PASS.
- 2026-08-04 - PASS for the post-correction R03.4 source/build-probe aggregate:
  formatting; 181-text-file/218-link content hygiene; typed lint; strict
  TypeScript; 239/239 native tests including 49 new R03.4 tests; R01
  regression; production/import boundaries; both static builds and
  distribution gates; deterministic 15-file output across two targets; and the
  dependency/license/runtime policy. The focused domain/behavior/privacy target
  passes 37/37. The fresh
  post-source audits identified two P1 corrections involving disposed-authority
  reentrancy and authentic-context enum validation. Both corrections and the
  exact focused/full replay now pass. A-010 and both independent post-source
  audits are CLEAN with no unresolved P0/P1/P2. The aggregate also passes 35
  production/import boundary checks across three workspaces.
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
- A-010 R03.4 is PASS. Its pre-source audit and focused/full automated runs
  pass.
  The fresh post-source reviews identified two P1 corrections. Both are now
  implemented, the exact focused/full replay passes, and both independent
  re-reviews are CLEAN with no unresolved P0/P1/P2. No result is inferred from
  an R03.3 review.
- A-011 R03.5 is PASS. Its contract, ADR, threat-model update,
  requirements/architecture corrections, and acceptance ledger passed clean
  independent pre-source feasibility/API, security, and contract/API audits
  with no unresolved P0/P1 or correction-required P2 after documentation
  replay. The bounded source passes the 170/170 focused matrix, 340/340 native
  aggregate, canonical `npm run check`, and all three fresh final review tracks
  with no unresolved P0/P1 or correction-required P2.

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
  R03.5 command-gateway work, adapters, persistence, node calls, or production
  UI.

### A-010 - R03.4 centralized redaction and structured diagnostics

- Gate state: PASS. The
  contract, ADR, threat model, architecture, requirements, and this ledger
  passed a fresh independent pre-source audit after correction and full replay
  on 2026-08-04. Source and automated evidence now exist. The post-source
  reviews identified two P1 corrections involving disposed-authority reentrancy
  and authentic-context enum validation. Both corrections and the canonical
  replay pass; both post-source audits issued clean final re-review verdicts
  with no unresolved P0/P1/P2.
- What: validate the source-only, application-owned authority that projects
  authentic R03 lifecycle observations into a closed, versioned diagnostic
  event union and produces bounded immutable diagnostic-manifest previews from
  those safe events. The domain layer owns the finite event, template,
  sensitivity, exposure, evidence-gap, bucket, and policy vocabularies; the
  application layer owns event issuance, correlation aliases, retention/drop
  accounting, export-scope re-aliasing, and manifest assembly.
- Why: provide useful support evidence without turning errors, identifiers,
  hashes, snapshots, or application state into an accidental data-exfiltration
  path. Diagnostics observe behavior only: they never authorize, settle,
  retry, replay, cache, release, consume parameter bytes, prove cleanup, or
  strengthen node/runtime evidence.
- Required contract prerequisites: the R03.4 ADR, normative implementation
  contract, security threat model, taxonomy ownership, and this A-010 ledger
  must agree before source changes. A fresh independent contract and security
  review must return CLEAN with no unresolved P0/P1 finding before
  implementation begins. Any correction requires replay of the affected
  contract checks before that verdict is recorded.
- Message boundary: `attestSafeMessage` is only a bounded, trimmed, single-line
  shape attester. It can accept a syntactically valid bearer secret and is not
  a redactor, sanitizer, diagnostic issuer, export approval, or proof of safe
  content. R03.4 must not expose a bare public attester as diagnostic authority;
  safe user-facing wording comes only from fixed, versioned template IDs and
  controlled catalog text.
- Absolute exclusion corpus: access/bearer/refresh/API tokens; authorization
  and proxy-authorization headers; cookies and session secrets; passwords and
  passphrases; private keys; seeds and mnemonic material; signer/vault handles
  or decrypted key material. These values are forbidden in events, retained
  state, messages, manifests, aliases, hashes, counters, and test snapshots;
  there is no review, debug, opt-in, or failure-mode exception.
- Protected/review-required corpus: raw endpoints; actor, node, document,
  transaction, schema, temporal, request, stream, operation, and credential
  identifiers; queries and variables; policies; schema and document values;
  raw errors, stacks, logs, and paths; exact timestamps; fingerprints, digests,
  evidence references, and cache/query keys. R03.4 must omit these values or
  represent only a typed availability/category/bucket state. A later protected
  detail channel may define explicit review, but R03.4 implements no raw-value
  inclusion or reveal path.
- Closed event schema: every accepted event belongs to an exhaustive
  `DiagnosticEventV1`-style union with fixed event names, source categories,
  actor kinds, runtime categories, result/severity states, evidence-gap codes,
  duration/count/byte buckets, and message template IDs. Generic event names,
  arbitrary text, free-form tags/maps, `{ name: string, data: unknown }`, raw
  object serializers, logger facades, and user-supplied messages are rejected.
  Unknown, unavailable, partial, stale, cancelled, suppressed, dropped,
  gapped, or outcome-unknown evidence must never be projected as success.
- Required lifecycle projections: request and stream events expose only their
  audited finite lifecycle/ownership/result states; parameter events expose a
  preparation outcome plus bucketed active/retained utilization and must label
  pending provider work `unobserved`; build events expose only safe
  self-reported product-version availability plus artifact/channel/contract/gap
  categories. Default
  events and manifests must not include operation/request/stream IDs, context
  structural keys or revisions, parameter hashes, build fingerprints, source
  revisions, payloads, cleanup evidence references, or retained snapshots.
- Time and actor posture: a caller-supplied canonical occurrence instant is
  validated and discarded before retention; events preserve only
  `known-withheld` or `unavailable`, and R03.4 owns no clock. A captured context
  projects actor only as `anonymous`, `identified`,
  or `unresolved` and never includes an identity value. Authentic parameter
  results produced before/without valid captured context and all build-
  resolution events use fixed unavailable-context states rather than a caller-
  supplied replacement.
  Runtime and build observations remain explicitly self-reported/derived and
  cannot be promoted to observed node evidence or compatibility certification.
- Correlation posture: internal request/stream/context correlation uses
  session-local opaque sequential aliases minted only from authentic R03
  coordinator, lease, and context object identities. It must not reuse or hash
  operation IDs, context keys/revisions, endpoints, identities, digests,
  fingerprints, or evidence references. Alias tables rotate on authority
  disposal. A node pseudonym is unavailable in version 1 until a future keyed,
  per-session pseudonym service exists; an unkeyed hash fallback is forbidden.
- Export posture: each manifest preview creates a fresh export scope and
  re-aliases local correlation/context references without exposing session
  aliases. It omits exact occurrence times and stable/linkable metadata by
  default, and reports schema/policy revision, safe retained/included counts,
  privacy omission posture, capacity-loss counts, gapped-event count,
  manifest-local truncation count, and every applied transformation.
  Copy and download must eventually consume the exact reviewed final JSON tree,
  but R03.4 only returns that pure preview and performs neither action.
- Bounds and failure accounting: the normative contract must lock finite
  per-event, retained-event, retained-byte, alias-table, manifest, and hard
  construction ceilings before source work. Tests must cover below/at/above
  every boundary, reserve capacity for terminal/critical records, emit explicit
  non-recursive drop/gap accounting, and prove that invalid, inauthentic,
  malformed, or oversize rejection cannot consume a sequence number, alias,
  counter, capacity reservation, event slot, or other authority state. A fully
  validated candidate blocked by reserve/event/byte capacity increments only
  its appropriate fixed saturating loss counter. Every rejection returns a
  fixed typed result without reflecting caller content.
- Required unit and golden coverage: exact event variants and field order;
  every source/actor/runtime/result/evidence state; duration/count/byte bucket
  edges; known-withheld/unavailable occurrence state; fixed message catalogs; authentic
  request/stream/context/parameter/build projections; local alias reuse and
  separation; authority disposal; retention/drop/gap/critical-reserve behavior;
  known/unavailable source context; and byte-identical immutable manifest
  fixtures with exact exclusion and transformation records.
- Required hostile-shape coverage: forged coordinators, leases, contexts,
  parameter authorities, and build identities; null and primitive values;
  extras, missing fields, symbols, non-enumerables, accessors, throwing getters,
  proxies, coordinator own-method overrides, subclasses/alternate prototypes,
  prototype-method replacement, cycles, deep/wide values, oversized strings/
  collections, malformed Unicode, bidi/control/line-separator text, and post-
  call mutation. Coordinator inspection invokes only the module-captured
  original method after private membership/exact-prototype proof; structural
  validation inspects exact own data descriptors only, fails with fixed non-
  echoing results, and never traverses or serializes an unapproved arbitrary
  object graph.
- Required privacy corpus: place every absolute-secret and protected-value
  sentinel independently in every candidate field, nested object, error cause,
  message, ID, hash, key, accessor/proxy trap, and build/request/stream/parameter
  source. Assert absence from events, retained state, JSON, manifests, error
  text, aliases, counters, and plain hashes. Repeat with lookalike prefixes,
  Unicode/bidi variants, boundary lengths, and combined sentinels. Shape-valid
  `SafeMessage`, `ErrorCode`, `OperationId`, request/stream IDs, fingerprints,
  and hashes must be proved unsafe as redaction shortcuts.
- Required determinism and isolation coverage: event and manifest outputs are
  detached, deeply frozen, stable for the same approved observations, and
  unaffected by mutation of inputs or returned values. Separate authority
  scopes cannot be treated as one identity domain even when ordinal spellings
  repeat; separate local object identities cannot collapse; repeated
  references within one authority remain coherent; each export preview from an
  authority receives a new alias scope; and disposal clears events, aliases,
  counters, and all locally held diagnostic state. No cross-session anonymity
  claim is made.
- Required package/API checks: package-root exports expose only closed event,
  policy, manifest, and controlled authority contracts; they expose no generic
  redactor, logger, serializer, raw-detail accessor, caller-message constructor,
  or bare diagnostic `SafeMessage` attester. Domain code owns immutable meaning,
  application code owns issuance/policy, and no adapter/infrastructure import
  crosses into either source-only boundary.
- Explicit non-goals: no console, analytics, telemetry transport, file,
  clipboard, download, browser storage, database, filesystem, network, crypto,
  timer, worker, adapter, node, command, UI, or production metadata-provider
  work. The analytics path is absent rather than disabled. Raw technical detail
  retention/reveal, keyed node pseudonyms, actual copy/export, persistence, and
  sinks require separate later threat models and acceptance gates.
- Required implementation verification: focused type/lint/unit/golden/privacy
  tests, package-boundary and root-export checks, complete `npm run check`,
  deterministic builds, distribution/content/license gates, and `git diff
  --check` must all pass on the final exact tree. Browser, screenshot, keyboard,
  screen-reader, responsive, and visual evidence do not apply to this
  source-only slice; R01 and registry-backed R02 remain separate open gates.
- Required post-implementation audit: after all corrections and exact-tree
  replay, fresh independent API/contract and security reviewers must return
  CLEAN with no unresolved P0/P1. Findings may not be waived by calling the
  slice source-only. Taxonomy, schema, bucket, correlation, or manifest-policy
  changes require an explicit revision bump and renewed golden/privacy review.
- Last run (builder): POST-CORRECTION AUTOMATED PASS - the source-only
  implementation adds 49 tests; focused domain/behavior/privacy passes 37/37,
  and the canonical `npm run check` passes
  239/239 native tests, formatting, 181-file/218-link content validation, lint,
  strict TypeScript, R01 regression, boundaries, both builds and distribution
  gates, deterministic 15-file output across two targets, and dependency/
  license/runtime checks. No adapter, UI, sink, clock, network, or storage was
  added. Both P1 audit corrections are covered by regression tests and the
  exact-tree replay. The aggregate also passes 35 production/import boundary
  checks across three workspaces.
- Verified (reviewer): PASS - the fresh
  independent R03.4 pre-source contract/security audit is CLEAN with no
  unresolved P0, P1, or correction-required P2 finding after correction and
  replay. The distinct post-source reviews found two P1 corrections; both are
  corrected and replayed, and the independent implementation/contract and
  security/privacy re-reviews are CLEAN with no unresolved P0/P1/P2.
- Status: PASS - source-only R03.4 is complete against the locked contract.
  R03.4 completion did not validate the separately implemented R03.5 command-
  gateway source and does not imply adapters, persistence, sinks, node calls,
  production UI, R01 rendered evidence, or R02 registry-backed certification.

### A-011 - R03.5 source-only command gateway and adapter-preparation authority

- Gate state: PASS. The normative contract, ADR-0007, threat-model
  update, architecture/requirements corrections, and this ledger passed fresh
  independent feasibility/API, security, and contract/API audits on 2026-08-04
  with no unresolved P0/P1 or correction-required P2 finding after correction
  and replay. The separately required exact-tree source and post-source gates
  also pass on 2026-08-08.
- What: validate one bounded source-only command authority per workspace/runtime
  session: fixed downgrade-resistant catalog; exact inert family validation;
  current-context, deployment-policy and whole-snapshot command-capability
  authorities; generation-bound current parameter preparation; exact protected
  application-intent review; separate safe summary; closed acknowledgement and
  cancellation capabilities; atomic R03.3 parameter sealing; opaque future
  R03.2 non-read classification grant; known pre-dispatch cancellation;
  deterministic safe local preparation receipts; and explicit absence of wire/
  execution/terminal APIs.
- Why: prevent a caller from bypassing the command gateway through the current
  public caller-classified request spec, dispatching a released/cross-context parameter
  identity, supplying a weaker risk classification, reusing an acknowledgement,
  or bypassing future exact wire review through direct side-effect admission.
- A11-01 contract gate: normative contract, ADR, threat model, architecture,
  requirements, state and ledger agree; documentation checks pass; fresh clean
  pre-source audit recorded.
- A11-02 taxonomy/revision gate: catalog, intent, review, adapter-preparation and
  preparation-receipt revisions are independent; every closed vocabulary/order,
  read/write class, R03.2 request class, risk facets, confirmation class/
  ceremony, sensitivity, concurrency, postcondition and boundary cannot collapse.
- A11-03 catalog gate: fixed immutable entries and exact metadata golden; no
  caller definition, handler registration, override or downgrade; unlisted
  command unavailable.
- A11-04 bounded-authority gate: one explicit gateway/session, validated limits,
  no singleton/ambient registry, no silent eviction, exact disposal accounting.
- A11-05 current-context gate: workspace-current publication capability, new
  generation on same-object republication, invalidate-before-visible clear/
  replace, invalid cast/enum rejection, every context-axis stale transition,
  actor/node equality guard, generation-bound parameter preparation including
  prepublication/in-flight/raw-identity rejection, and no external source-
  provenance claim.
- A11-06 safety-policy gate: independent deployment-policy authority and
  generation plus read-only/runtime/transaction policy enforced before review,
  acknowledgement and seal; external boundaries never silently detach a bound
  DefraDB transaction.
- A11-07 capability/authority gate: exact whole-snapshot publication bound to
  current context, unique normalized command/capability rows, generation and
  replace/clear semantics; only supported proceeds; missing/unknown/unsupported/
  stale/inspection-denied/error remain distinct; local eligibility never becomes
  server authorization. Gateway creation permanently and exclusively binds both
  the authentic request coordinator and its matching parameter authority;
  same-pair, shared-authority/different-coordinator, shared-coordinator/different-
  authority, disposed-object rebinding, partial-registration-failure, and
  package-internal second-construction attempts all reject. Private direct-base-
  construction provenance is required, so subclasses remain rejected after
  prototype rewriting; proxies, alternate prototypes, own critical-method
  shadows and modified base-prototype methods reject. Successful binding prevents
  later own/prototype replacement, and package-private grant/lifecycle operations
  use captured intrinsics even after shared-prototype mutation.
- A11-08 semantic guard gate: actor/node separation, current-only temporal mode,
  exact remote-live/local-profile evidence, schema/transaction/profile targets,
  truncate/NAC/companion no-transaction rules, NAC `admin -> *` double rejection,
  and explicit later gates for anonymous protected creation and SourceHub
  alignment.
- A11-09 family validation gate: exact canonical schemas, escalation-only risk,
  six exact tagged v1 protected target shapes, matching safe target-kind golden,
  exact ordered shared/exclusive resource claim sets and conflict oracle,
  update/truncate plus transaction-update/commit conflicts in both directions,
  different-document shared coexistence, and canonical DefraDB DocIDV0 round-
  trip parsing. Uppercase/compact/braced/URN/alternate-multibase aliases reject,
  canonical-equivalent aliases cannot acquire different claims, and future
  authoritative parser mismatch blocks before wire preview. Critical ceremony
  and no raw path/executable/environment/argument/glob escape are also covered;
  future-reserved target meanings cannot emit.
- A11-10 review/acknowledgement gate: immutable complete protected v1 intent,
  separate safe summary, application-intent-not-wire wording, exact identity/
  payload binding, equal-summary/different-payload isolation, correct ceremony,
  non-echoing phrase, and forged/copied/cross-gateway/stale/consumed matrix.
- A11-11 parameter gate: only the current-generation wrapper can stage; raw,
  stale, prepublication and post-await identities reject; live exact authority/
  context proof, bind-once stage, atomic sealing, release/dispose/wrong-authority
  failure, opaque non-dispatchable preparation lease, and the package-private
  non-recursive two-path release protocol. Explicit cancel, each authority
  revocation and gateway disposal use authenticated hook-suppressed exact-record
  release; external release/disposal invokes a no-callback gateway transition
  that never calls parameter release. The independent bounded lifecycle registry
  makes seal-then-`releaseContext` and seal-then-authority-`dispose` revoke with
  exact `parameter-released`/`parameter-authority-disposed` truth; both orders of
  releaseContext/dispose versus seal have one winner, dispose-many cannot skip,
  and future ownership transfer has no notification gap. Exact termination
  reasons, reentrant/double-release, no parameter-returning root API, source-
  mutation isolation, and byte/capacity equations are covered. R03.3
  `ContextReleaseResult` remains live-map-only: seal-only release/dispose returns
  zero parameter identities/bytes while revoking the command resource; mixed
  live/sealed cases report only the live subset and never double count. The
  future adapter gate must prove that lifecycle notification before execution
  claim cancels/releases, while notification after claim records detach/
  uncertainty and retains claims/bytes through unknown/unverified outcomes until
  verified or reconciled release; both return zero for transferred parameters.
- A11-12 request-bypass gate: R03.2 `begin` accepts only an authentic, active,
  one-shot classification grant bound to its exact coordinator and immutable
  admission record; R03.5 seals but cannot use or expose its non-read grant. An
  internal synthetic read-classifier grant preserves kernel tests, direct
  caller-selected reads and non-reads both reject, authentic admission failures
  consume their grant, and existing R03.2 outcomes remain unchanged.
- A11-13 ordering/race gate: seal consumes acknowledgement, activates the future
  grant and transfers parameters in one no-callback critical section; every
  pre-seal seal-versus-cancel/revocation permutation has one winner; successful
  seal preserves cancellation; sequential seal-then-cancel/revoke and every
  current post-seal invalidation permutation release snapshot, grant, bytes and
  concurrency exactly once. A future adapter gate must separately prove every
  post-seal cancel/revoke-versus-materialization permutation and atomic ownership
  transfer before materialization exists.
- A11-14 replay/cancellation gate: no automatic side-effect retry, reconnect or
  graceful-stop-to-force-kill escalation; every R03.5 cancellation is known
  before request admission/dispatch.
- A11-15 preparation-receipt gate: deterministic immutable safe receipt golden
  has only `reviewed`, `acknowledged`, `adapter-preparation-ready`,
  `cancelled-before-request-admission`, and
  `revoked-before-request-admission`; exact termination/omission vocabularies;
  active release rejection; terminal exact-once release; and explicit request-
  not-admitted, not-dispatched, no-external-attempt and outcome-unavailable truth.
- A11-16 privacy/hostile-input gate: no secret/protected echo in failures or safe
  receipts; accessor/symbol/non-enumerable/prototype/proxy/cycle/`toJSON`/
  Unicode/depth/member/byte/post-mint mutation corpus consumes no invalid state.
- A11-17 capacity gate: pending-binding/attempt/review/acknowledgement/retained-
  byte/concurrency/receipt ceilings, counter exhaustion, cancellation, release
  and disposal; one shared session resource index remains visible after future
  ownership transfer; repeated transfer/refill cannot exceed the aggregate byte
  ceiling; post-transfer same-resource staging, actor/publication changes,
  cross-node noncollision, unknown/unverified retention and release races follow
  the exact private key tuples; valid live work is never silently evicted.
- A11-18 diagnostics gate: R03.4 schema/golden unchanged, no command/request
  event is created, and diagnostic failure/capacity cannot influence preparation
  truth.
- A11-19 package-boundary gate: no raw prepared snapshot or sealed-lease
  inspector, wire materializer/preview, R03.2 side-effect begin/dispatch wrapper,
  execution claim, terminal observer/result reducer, arbitrary registry hook,
  generic success attester, platform primitive, adapter executor, UI import,
  new dependency or workspace.
- A11-20 explicit deferral gate: no actual adapter/I/O, exact wire preview/final
  acknowledgement, request admission/dispatch, executable handoff, observations,
  final command receipt/verification, complete CLI catalog, protected receipt
  persistence/export, clock, UI, command diagnostic or parity claim.
- A11-20B future-order gate: authentic role-specific provenance precedes
  materialization; the future materializer atomically receives every revocation
  hook plus the unchanged session resource lease/claim set/byte charge; gateway
  admission still sees the occupancy and quota, which survive materialization
  and unknown/unverified outcomes until safe reconciliation.
- A11-21 automated gate: focused type/lint/unit/property/golden/privacy tests,
  production/import boundaries, deterministic builds, distribution/content/
  license checks, `git diff --check`, and canonical `npm run check` on the exact
  final tree.
- A11-22 audit/commit gate: fresh independent API/contract and security audits
  after every correction and exact replay, both CLEAN with no unresolved P0/P1
  or correction-required P2; corrected evidence/documentation review also
  CLEAN; documentation synchronized, then one focused commit without push.
- Applicability: browser, screenshot, keyboard, screen-reader, responsive and
  visual checks do not apply to this source-only slice. R01 rendered evidence
  and R02 registry-backed install/tree/audit/CI remain separate open gates.
- Pre-source audit evidence: CLEAN. The frozen documentation tree passed the
  canonical `npm run check` aggregate with 239/239 tests, content validation of
  183 files and 224 local links, and `git diff --check`. Three independent
  verdicts covered feasibility/API, security, and contract/API; none reported
  an unresolved P0/P1 or correction-required P2 finding.
- Current source evidence: the implementation contains the fixed seven-row proof
  catalog, current-context/deployment/capability authorities, shared command-
  resource ownership, current-publication parameter preparation, exact
  protected review, acknowledgement/cancellation, one-shot adapter-preparation
  sealing, safe-only terminal receipt retention, and coordinator-bound request-
  classification grants. Direct caller-selected request admission is removed.
  No adapter, wire materializer, dispatch path, external observation, terminal
  result reducer, node effect, or UI path is present.
- Final automated evidence: the focused R03.5 matrix passes 170/170 and the
  native aggregate passes 340/340. Canonical `npm run check` passes format,
  typed lint, strict TypeScript, R01 source regression, 199-text-file/229-link
  content validation, 51-source-file boundaries across three workspaces,
  production and component-workbench builds/distribution checks, deterministic
  15-file output across two targets, and the five-manifest/138-locked-package
  license/runtime policy. `git diff --check` passes.
- Final audit evidence: fresh API/contract CLEAN, security CLEAN, and corrected
  evidence/documentation CLEAN, with no unresolved P0/P1 or correction-required
  P2 after correction and exact replay.
- Status: PASS. A-011 and the source-only R03.5 exit gate are complete. This
  result is independent of A-008, A-009, and A-010 and does not close R01
  rendered evidence, R02 registry-backed certification, or any adapter, wire,
  admission/dispatch, I/O, node, UI, or CLI-parity gate.

### A-012 - R04.1 canonical source-only shell routing

- Gate state: PASS. The normative R04.1
  contract, accepted ADR-0008, architecture, requirements, security boundary,
  state, and this ledger passed fresh independent contract/API, security/
  privacy, and test/architecture reviews after every correction and exact
  replay, with no unresolved P0/P1 or correction-required P2.
- What: validate one third-party-free, no-new-dependency application-owned
  canonical route grammar
  for landing and the eight fixed primary node workspaces; exact runtime-safe
  parse/serialize; a bounded detached local profile-directory snapshot; and
  distinct resolved, profile-missing, profile-directory-unavailable, and
  invalid-route outcomes.
- Why: make the product architecture addressable with no dedicated endpoint,
  actor, credential, query, protected-object, or R03-authority route field, and
  without allowing malformed/stale paths to become a plausible overview or
  empty workspace. Syntactic keys are not semantic privacy proof.
- A12-01 contract gate: `R04_SHELL_ROUTING.md`, ADR-0008, architecture,
  requirements, security, state, public summaries, and A-012 agree; content and
  `git diff --check` pass; three fresh pre-source reviews are clean with no
  unresolved P0/P1 or correction-required P2.
- A12-02 revision/vocabulary gate: route and profile-directory revisions are
  independent; the exact ordered workspace vocabulary is `overview`, `data`,
  `query`, `history`, `network`, `access`, `operations`, `settings`; every
  invalid, serialization, three-member v1 directory-source, four-member
  directory-resolution, and resolution state is closed, frozen, and golden-
  backed.
- A12-03 grammar gate: only `/` and `/n/:nodeProfileKey/:workspace` are accepted;
  the existing 128-code-unit local-key grammar and exact 142-code-unit path
  ceiling apply; workspace case/order is exact; parser performs no trim,
  decode, normalization, redirect, or fallback. `non-canonical-path` is limited
  to wrong segment count/prefix plus empty/dot segments; invalid key and unknown
  workspace remain reachable later reasons.
- A12-04 URL-structure/provenance gate: v1 has no dedicated endpoint, origin,
  actor, token, credential, transaction, query, variable, policy, document
  value, DocID, CID, peer ID, collection/schema identifier, protected-evidence,
  or secret-reference field. Property/generative tests prove only grammar and
  dedicated-field exclusion. A valid-grammar protected-looking key is accepted
  to prove syntax is not provenance; browser/history serialization remains
  blocked until a future reviewed profile owner issues a deliberately public,
  immutable, non-user-authored alias that encodes no protected input.
- A12-05 invalid-path gate: empty/overlong/non-string, full and scheme-relative
  URLs, query/fragment secret sentinels, `%2f`, `%5c`, `%00`, `%252f`, malformed
  percent, backslash, dot, duplicate/trailing/extra segments, controls, bidi/
  non-ASCII, Unicode separators, case drift, invalid node keys, and unknown
  workspaces return the exact first applicable fixed reason without echo or
  retention.
- A12-06 serialization gate: only exact presented landing/workspace descriptor
  snapshots serialize; primitive, boxed, array, prototype/subclass, accessor,
  symbol, extra/missing field, mutation, `toJSON`/`toString`, throwing or
  inconsistent trap, every primitive non-v1 revision, and invalid branded-cast
  corpus returns the exact closed outcome. Transparent proxies may pass when
  their one captured prototype/descriptor snapshot is exact; source is never
  reread and reentrant reflection cannot corrupt absent global/authority state.
  Successful parse/serialize/parse is canonical.
- A12-07 directory gate: available and three unavailable v1 source states
  validate as exact shallow ordinary records; available input is a dense exact
  ordinary array of zero through 256 unique valid keys. Individual-length and
  entry-count preflight precedes the domain parser; `256 * 128 = 32,768` is a
  derived maximum invariant, not a separate rejection branch. Duplicates, 257
  entries, sparse, alias/mutation, invalid key, array/accessor/symbol/extra/prototype, and
  throwing or
  inconsistent reflection becomes `invalid-source` without retained input.
  Transparent exact-snapshot proxies may pass. `__proto__` rejects under the
  first-character grammar while valid `constructor` and `prototype` keys use
  Set/linear membership, never a plain object map. Every captured primitive
  non-v1 directory revision becomes the fourth resolver-only reason,
  `unsupported-revision`, before v1 state, reason, or profile keys are
  interpreted; malformed revision is resolver-only `invalid-source`, and v1
  input cannot claim `unsupported-revision`.
- A12-08 resolution-order gate: invalid path does not reflect on directory;
  landing resolves without directory reflection; workspace then validates the
  directory; exact membership resolves; absence is `profile-missing`; valid
  unavailable state preserves its reason; invalid directory is
  `profile-directory-unavailable/invalid-source`.
- A12-09 meaning gate: a local profile key/directory row is navigation intent
  and membership only. No result says connected, live, healthy, supported,
  authorized, or successful; missing, unavailable, invalid, empty,
  unauthorized, and unsupported are not collapsed.
- A12-10 immutability/resource gate: vocabularies, routes, detached directory
  copies, and results are recursively frozen and deterministic; path is bounded
  to 142 code units, directory to 256 keys and aggregate key input to 32,768
  code units after live reflection returns; no truncation, eviction, ambient
  registry, explicit callback, deliberate property-value invocation, or
  retained caller alias exists. Proxy trap time/side effects/nontermination and
  hostile reflection allocation remain an explicit live-object residual.
- A12-11 authority/quarantine gate: no ContextSnapshot, capability publication,
  parameter identity, command intent/review/lease/receipt, request/stream object,
  diagnostic, or generic safe-message path enters or leaves the module. The
  Studio production entry still cannot import the application package root or
  isolated candidate workbench.
- A12-12 inert/platform gate: no React/DOM, URL constructor, location/history,
  local/session storage, IndexedDB, cookie, fetch/XHR/WebSocket/EventSource/
  sendBeacon, worker, adapter, node, process, filesystem, clock, timer,
  randomness, crypto provider, command/request, sink, copy, export, or analytics
  behavior.
- A12-13 golden gate: one deterministic synthetic fixture records exact
  revisions, limits, vocabularies, landing, all eight workspace routes, outcome
  states, and the no-node-contact/local-membership disclaimer, with no real or
  protected value.
- A12-14 regression gate: existing R03 focused/aggregate semantics and every
  prior golden fixture remain unchanged; root exports expose only the intended
  routing API and package boundaries remain strict.
- A12-15 automated gate: focused type/lint/unit/property/golden/privacy tests,
  content, package boundaries, production/workbench builds and distributions,
  determinism, license/runtime policy, `git diff --check`, and canonical
  `npm run check` pass on the exact source tree.
- A12-16 post-source audit/commit gate: fresh independent API/contract and
  security/privacy audits after every correction and exact replay are CLEAN;
  corrected evidence/documentation review is CLEAN; documentation is
  synchronized; then create one focused local commit without push.
- Applicability: browser, screenshot, keyboard, screen-reader, touch, 360px,
  theme, contrast, motion, focus, React StrictMode, popstate, and visual checks
  do not apply to this pure source-only routing slice. Static semantic checks
  may apply to a later fixture-presentation slice; live evidence remains
  required when each behavior is introduced and for full R04. Raw browser/
  server URL normalization, owner-issued public-alias provenance, and browser/
  history sink safety remain gates for the first browser-navigation sink and
  cannot be inferred from A-012 or a server-rendered fixture.
- Explicit deferrals: semantic React shell, narrow presentation import, context
  bar, primary navigation component, command palette, inspector, tray, state/
  error components, appearance controls, responsive compositions, browser
  history/SPA fallback, profile storage, object routes, adapters, capability
  handshake, node calls, command/request/result behavior, R01 promotion, full
  R04, later delivery phases, preservation/CLI-parity claims.
- Pre-source automated evidence: PASS. Canonical `npm run check` passes on the
  corrected documentation tree with the unchanged 340/340 native aggregate,
  201-text-file/238-link content validation, 51-source-file boundaries across
  three workspaces, both build/distribution targets, deterministic 15-file
  output across two targets, and five-manifest/138-locked-package license/
  runtime policy. `git diff --check` passes.
- Pre-source audit evidence: CLEAN. Fresh API/contract, security/privacy, and
  test/architecture exact-tree reviews report no unresolved P0/P1 or correction-
  required P2 after the proxy/provenance, revision, failure-precedence, bounds,
  architecture, and evidence corrections were replayed.
- Current source evidence: PASS. The application package exports the pure
  parser, serializer, resolver, exact closed vocabularies and limits; the
  deterministic synthetic golden covers landing and all eight workspaces. The
  focused routing matrix passes 25/25 and the native aggregate passes 365/365.
  Canonical `npm run check` also passes format, lint, strict types, 204-file/
  238-link content validation, 53-source-file boundaries across three
  workspaces, both builds and distributions, deterministic 15-file output
  across two targets, and five-manifest/138-locked-package license/runtime
  policy. `git diff --check` passes.
- Post-source audit evidence: CLEAN after correction and exact replay. Initial
  API/contract and security/privacy reviews found one correction-required P2:
  `Array.isArray` consulted a live proxy after descriptor capture. The brand
  preflight now occurs before capture, and a self-revoking-final-descriptor
  regression proves resolution relies only on the completed snapshot. Final
  independent API/contract, security/privacy, and evidence/architecture reviews
  report no unresolved P0/P1 or correction-required P2.
- Status: PASS. A-012 and source-only R04.1 are complete. This does not close
  R04.2/browser/public-alias, presentation, persistence, adapter, node, styling,
  full-R04, CLI-parity, R01 rendered-evidence, or R02 registry-certification
  gates.

### A-013 - R04.2 bounded semantic fixture shell

- Gate state: PASS. The normative
  [`R04_FIXTURE_SHELL.md`](planning/R04_FIXTURE_SHELL.md) contract, accepted
  ADR-0009, architecture, requirements, security boundary, state, dependency
  policy, public summaries, and this ledger agree. Three fresh exact-tree
  review tracks are CLEAN after correcting one semantic P2; content, boundary,
  canonical `npm run check`, and `git diff --check` replay pass. The bounded
  source is present; A13-02 through A13-14 pass in focused and aggregate
  verification, including 382/382 native tests. A13-15's three final corrected-
  tree reviews are CLEAN with no unresolved P0/P1/P2, documentation is
  synchronized, and the focused local changeset closes A-013 without push.
- What: add one exact `@defrastudio/application/fixture-shell` facade that
  privately exercises R04.1 synthetic scenarios and returns only a frozen,
  sanitized presentation projection; replace the neutral sentinel with a
  static semantic React fixture that renders Overview and the eight workspace
  labels without interactive navigation.
- Why: prove the stable product frame without making sink-unsafe profile keys,
  R03 authorities, browser navigation, live context, adapters, or unvalidated
  R01 styling presentation-reachable.
- A13-01 contract gate: the contract, ADR-0009, architecture, requirements,
  security, state, dependency policy, public summaries, and A-013 agree; the
  R04.2 browser-gate wording conflict is corrected without changing A-012's
  historical PASS; content and `git diff --check` pass; three fresh pre-source
  reviews are clean with no unresolved P0/P1 or correction-required P2.
- A13-02 revision/vocabulary gate: the fixture-shell revision, eight ordered
  scenario IDs, five ordered presentation states, three ordered composition
  failures, eight ordered workspace ID/label/summary rows, fixed disclosure,
  and exact projection fields are frozen and golden-backed. `history` displays
  exactly `History & Verify`.
- A13-03 primitive-input gate: `createFixtureShellProjection` accepts only an
  exact primitive scenario and the scenario-appropriate primitive workspace or
  `null`; scenario validation precedes workspace validation. Boxed values,
  objects, arrays, functions, proxies, symbols, path-like strings, case drift,
  and unknown values fail without coercion, reflection, callback, echo, or
  retention. Scenario/workspace strings are capped at 30/10 code units before
  bounded linear membership work.
- A13-04 scenario gate: landing, ordinary workspace, profile missing, all four
  directory-unavailable reasons, and invalid route require their exact R04.1
  result. Every canonical workspace is exercised. Internal drift is
  `fixture-contract-violation`, never landing or Overview, and is forced only
  through the non-subpath package-internal pure projection seam.
- A13-05 projection/privacy gate: every successful projection is recursively
  frozen and contains only fixture revision/provenance, closed scenario/state/
  reason/workspace values, ordered workspace presentation rows, and the fixed
  disclosure. It contains no path, profile key, route, directory, endpoint,
  actor, identity, protected ID, caller value, error, callback, or R03 object.
- A13-06 narrow-export gate: the exact subpath exposes only six named runtime
  values and its associated explicit types. It uses no `export *`, is absent
  from the package root, and exposes no R04.1 function or R03 authority.
- A13-07 workspace-boundary gate: Studio imports only
  `@defrastudio/application/fixture-shell`; the application root, every other
  application subpath, every direct domain import, reverse source path,
  candidate workbench, server/Node module, adapter, and tool remain rejected.
  R04.1 routing alone may import `@defrastudio/domain/node-profile-key`; its
  entry exposes exactly the existing parser runtime and associated type, while
  roots and deeper subpaths remain rejected. Manifest, lockfile, dependency
  register, runtime closure, and license policy record the exact private
  internal edges without a third-party addition.
- A13-08 semantic-markup gate: server-rendered landing, all workspaces, missing,
  each unavailable reason, invalid route, and invariant failure have one `h1`,
  one `main`, a fixed named workspace-index section and inspector, logical
  headings, canonical workspace order, exact `aria-current="true"`, permanent
  disclosure, and the exact message/context catalog. Only one state body is
  present; the workspace vocabulary is an inert list, no `nav` landmark or
  navigation control is rendered, and no unavailable navigation is implied.
- A13-09 truthful-context gate: fixed context copy says synthetic fixture,
  endpoint/actor not supplied, node/API/live state not observed, no transaction,
  and no operation available. It never claims anonymous, connected, healthy,
  supported, authorized, successful, or engine-observed state.
- A13-10 static-entry gate: production invokes only
  `("workspace", "overview")`, owns no selection state, hook, event handler, or
  external effect, and renders no button, link, form, or input. Other scenarios
  and workspaces are exercised only by application tests and deterministic
  server rendering.
- A13-11 sink quarantine gate: no URL/location/history/router/link/redirect,
  storage, persistence, network, worker, timer, adapter, node, R03 import,
  `dangerouslySetInnerHTML`, log, diagnostic, CSS, token, font, asset, icon,
  motion, theme, density, button, link, form, input, hook, event handler, or
  candidate-workbench source enters the production fixture shell.
- A13-12 golden gate: the separate presentation-owned golden records exact
  contract revisions, default/scenarios, workspaces, regions, states, failures,
  50 ordered expectations, exact context/message copy, fixture provenance,
  disclosure, and the fifteen ordered machine-readable scope exclusions. It
  contains no synthetic key/path or real/protected value.
- A13-13 regression gate: every R03 and R04.1 focused/aggregate test, export
  quarantine, source boundary, and golden remains unchanged.
- A13-14 automated gate: focused application/presentation/type/golden/privacy/
  boundary/dependency tests, format, lint, strict TypeScript, content, both
  builds/distributions, determinism, licenses, `git diff --check`, and canonical
  `npm run check` pass on the exact tree.
- A13-15 audit/commit gate: fresh post-source API/presentation, security/
  privacy/boundary, and evidence/accessibility reviews are clean after every
  correction and exact replay; documentation is synchronized; then one focused
  local commit is created without push.
- Applicability: static semantic source/server-render assertions apply.
  Interactive navigation, browser mounting/screenshots, keyboard/focus
  restoration, screen-reader
  testing, touch/44px, 360px, 200-percent zoom, contrast/themes, forced colors,
  reduced motion, popstate/history/refresh, SPA fallback, and raw browser/server
  URL canonicalization are not implemented or passed. They remain mandatory
  for the first applicable slice and full R04; none may be inferred from A-013.
- Explicit deferrals: interactive workspace/profile navigation, public-alias
  issuance and profile persistence, browser
  routing/history, authentic context, profile selection/connection, capability
  handshake, adapters/node I/O, command/request/result behavior, command
  palette, typed inspector, actionable tray, complete state system, production
  styling/responsive compositions, object routes, full R04, later stages,
  preservation/CLI-parity claims, R01 rendered validation, R02 registry
  certification, and release support.

### A-014 - R04.3 local profile reference authority

- Gate state: **PASS - PRE-SOURCE ONLY.** The normative contract set is
  synchronized, ADR-0010 is accepted, and three independent final exact-tree
  contract/API, security/privacy/boundary, and evidence/testability reviews are
  CLEAN with no P0/P1/P2/P3 issue. The exact pre-source tree passes canonical
  `npm run check` (382/382 native tests, 214 content files and 255 local links,
  58 source files across three workspaces, builds/distributions, determinism,
  and license policy) and `git diff --check`. This authorizes only the bounded
  source work below. No source, tests, golden fixture, exports, or boundary
  changes are claimed yet; every source-exit row remains pending.
- What: add one source-only, dependency-free authority that can create a
  runtime-local private-profile-key to fixed-format local-alias binding;
  register, select, resolve, retire, and inspect bounded references; and dispose
  the complete authority without making any reference browser- or
  persistence-safe.
- Why: R04.1 proves only that a `NodeProfileKey` has path-safe syntax. It cannot
  prove that a key is non-secret or suitable for a URL. The authority
  establishes the smaller ownership and non-derivation boundary needed before
  a later entropy, persistence, and browser-navigation slice can independently
  request sink authorization.
- A14-01 contract/pre-source gate: product requirements, architecture,
  security, state, master plan, dependency policy, public summaries, the
  accepted normative R04.3 contract and ADR, and A-014 agree exactly. Fresh independent
  contract/API, security/privacy/boundary, and evidence/testability reviews are
  CLEAN with no unresolved P0/P1 or correction-required P2 after every
  documentation correction and exact replay. Content validation and
  `git diff --check` pass before source begins.
- A14-02 revision/grammar gate: the authority revision is exactly
  `defrastudio-local-profile-reference-authority-v1`; the inspection-snapshot
  revision is independently exactly
  `defrastudio-local-profile-reference-snapshot-v1`. Every issued alias is
  exactly `p1_` followed by 32 lowercase hexadecimal characters, for exactly 35
  ASCII code units. Uppercase hex, short/long values, other prefixes, controls,
  Unicode, percent encoding, separators, query/fragment text, surrounding
  whitespace, and any normalized or coerced spelling reject.
- A14-03 factory/source gate: the factory validates callability and captures one
  no-argument candidate-source function without invoking it before publishing
  an authority. Each registration invocation must return synchronously with an
  exact primitive candidate; a Promise or other object is invalid. The source
  receives no private profile key, alias directory,
  authority state, generation, lease, endpoint, label, identity, actor,
  credential, or protected value. It is invoked only during registration, with
  no argument and no authority-supplied receiver carrying authority state, at
  most eight times for that registration. Each return must be one primitive 32-
  character lowercase-hex token; the authority, not the source, constructs
  `p1_` plus that token.
  Capture and validation perform no trimming, decoding, case folding, string
  coercion, error inspection, or rejected-value echo. Factory failure and source
  failure differ deliberately: factory failure publishes no authority, while a
  registration-time source failure publishes no registration, projection, or
  lease and leaves the already-published authority state unchanged.
- A14-04 registration/capacity gate: `register` accepts only an exact valid
  private `NodeProfileKey`, constructs an alias solely from a valid
  candidate-source token, and commits both directions of the private bijection,
  its public projection, the mutation generation, and an opaque registration
  lease atomically. The exact limits are 256 simultaneously active bindings,
  4,096 successful lifetime registrations including active aliases and
  tombstones, and eight candidate-source attempts per registration. Capacity
  rejection performs no unnecessary source call; invalid candidates do not
  become issued aliases; collisions with active aliases or tombstones retry
  only within the fixed attempt budget; exhaustion is a fixed failure, never
  overwrite, eviction, suffixing, truncation, fallback, or reuse.
- A14-05 private-mapping/privacy gate: the authority alone retains the active
  mapping between an issued alias and its private profile key. The authority
  passes none of the private key, endpoint, label, node identity, actor,
  credential, secret reference, query, variable, policy, document value,
  protected identifier, caller error, or R03 object to the candidate source and
  never hashes, encodes, or derives an alias from them. This proves no
  application dataflow through that call boundary, not that a hostile source
  lacks ambient or bound data; every alias remains potentially sensitive until
  its provider is certified. The private key can leave
  the authority only through the exact reviewed `resolve` operation under a
  current authority-issued selection lease; it never enters inspection
  snapshots, aliases, diagnostics, logs, goldens, React values, URLs, browser
  history, storage, clipboard, export, analytics, or the Studio distribution.
- A14-06 selection/resolution/lease gate: `select` accepts an active issued
  alias and returns only fixed non-authorizing state plus an opaque selection
  lease;
  `resolve` requires a current authentic selection lease before returning its
  private key to trusted application code. Unknown, retired, stale-generation,
  disposed-authority, and invalid/foreign/forged values never become a current
  mapping. Registration leases are opaque, authority-and-record-bound, remain
  usable across unrelated mutations, and are invalidated when their record is
  retired or the authority is disposed. Selection leases are opaque,
  authority-and-global-mutation-generation-bound, and not rehydratable from
  serialized or copied fields. Every successful registration or retirement
  advances that monotonic generation and invalidates every earlier selection
  lease; selection and repeated resolution do not advance it, while disposal
  invalidates terminally before discarding generation state. Reusing the exact
  authentic current lease may resolve repeatedly. Stale-generation,
  cross-authority, structurally forged, proxied, copied-field, or caller-mutated
  values cannot resolve a private key. Lease metadata contains only bounded
  numeric record identity and, for selection, the captured generation; it never
  retains the private key.
- A14-07 retirement/tombstone gate: `retire` removes the active private mapping,
  active record index, current selection cache, and raw key from every
  authority-managed map, record, and lease-metadata value. In the same atomic
  transition it retains only alias/state in the lifetime ledger and numeric
  record identity in registration-lease metadata. The alias remains a lifetime
  tombstone and is never reassigned, including after collision retries or re-
  registration of the same private key. Retirement does not reduce the 4,096
  lifetime-issued count, silently discard tombstones, expose the retired key,
  or turn an old alias into a different profile. Static implementation review
  proves these private-state shapes; behavioral tests prove non-echo, stale-
  lease, snapshot, and tombstone outcomes without a retention observer.
- A14-08 inspection/snapshot gate: every alias projection and inspection
  snapshot is bounded, detached, recursively frozen, non-echoing, and explicitly
  `runtime-only`, `issuance: authority-bound`, and
  `browserSerialization: forbidden`. Projection state is a point-in-generation
  observation and carries its `observedGeneration`; it is never a live-state or
  resolution grant. Every failure remains the exact frozen
  `{ ok: false, reason, messageId }` shape and carries no rejected value or
  projection field. The private `resolve` success remains frozen and sink-
  forbidden but contains only its authority-resolved key. Every other result is
  also policy-forbidden from unauthorized sinks even where it does not repeat
  projection fields. `inspect` returns only a detached,
  recursively frozen, alias-only runtime snapshot under the exact snapshot
  revision and closed state vocabulary. It contains no private key or mapping,
  candidate source, callback, authority, lease, endpoint, identity, protected
  value, R03 object, or retained caller object. Even fixed-format runtime
  aliases and an alias-only snapshot remain explicitly forbidden from browser,
  history, DOM, persistence, log, diagnostic, clipboard, export, analytics, or
  network sinks until later entropy, durable ownership, migration, and raw-URL
  gates independently authorize those sinks.
- A14-09 disposal/reentrancy gate: `dispose` is terminal, bounded, and
  idempotent; it invalidates every active lease, clears every private mapping
  and candidate-source reference, drops active records, tombstones,
  generations, and counters from reachable authority state without claiming
  JavaScript memory erasure, and permits no later registration, selection,
  resolution, retirement, or source invocation. Source-driven reentrancy into
  `register`, `select`, `resolve`, `retire`, `inspect`, or `dispose` on that same
  authority fails closed without observing partial state, double issuance,
  generation rollback, tombstone loss, or authority revival. A nested factory
  call creates an independent authority under the ordinary creation contract;
  it shares no ambient registry or outer-authority state.
- A14-10 hostile-source/input gate: focused tests cover every primitive, boxed
  value, array, function, symbol, accessor, extra/missing field,
  prototype/subclass, sparse value, throwing/revoking/inconsistent proxy,
  mutation-after-capture, overlong string, invalid branded cast, thrown source,
  malformed candidate, active/tombstoned collision sequence, retry exhaustion,
  reentrancy at every source call, and every enumerated controlled failure
  before atomic commit. Catastrophic host-runtime allocation failure is outside
  the result/rollback contract and no fault-injection seam is authorized.
  The module captures all stateful constructors/intrinsic operations before a
  source runs, uses a captured-intrinsic local ASCII validator conformant with
  `NodeProfileKey`, and survives adversarial post-module-evaluation poisoning of
  global constructors and Map/WeakMap/String/Array/Object/Reflect-facing
  prototypes without exposing a later key or changing authority outcomes.
  Captured Map/WeakMap constructors use captured `Reflect.construct`; ordinary
  captured methods use captured `Reflect.apply`.
  Pre-module realm compromise remains a platform-bootstrap residual.
  Rejected or thrown inputs are neither echoed nor retained. Proxy trap time,
  allocation, side effects, and nontermination remain the explicit live-object
  residual; the authority owns no ambient authority that such a trap may
  legitimately acquire.
- A14-11 bounds/atomicity/determinism gate: tests cover zero through 256 active
  bindings, the 4,096th lifetime issuance, both next-capacity failures, all
  eight candidate attempts, retirement at capacity, duplicate private-key and
  duplicate-alias policy, bounded generation advancement, failed-operation
  rollback, caller mutation, frozen outputs, detached failure/projection/
  snapshot values, deterministic source transcripts,
  and no truncation, unbounded scan, accidental quadratic retry, clock, timer,
  randomness, crypto, global registry, or ambient storage inside the authority.
  At most 256 selection leases are strongly cached. The selection-only weak
  identity envelope is bounded by `256 * 8,192 = 2,097,152`; adding at most
  4,096 registration leases makes the conservative total 2,101,248 caller-
  retained identities. Model tests prove identity reuse/staleness and both
  formulas without allocating the full envelope. Static source review proves
  both identity tables are `WeakMap`s with numeric-only values, stale cache
  replacement removes the old strong edge, and no more than one selection lease
  per active record is strongly retained; no GC or retention observer is used.
- A14-12 export/boundary/bundle gate: only the exact reviewed factory,
  revisions, limits, runtime values, and enumerated explicit types may enter
  the `@defrastudio/application` package root; R04.3 adds no `export *`, and
  there is no new application subpath or test-only state/retention observer.
  File-specific rules permit only the authority source's type import and the
  exact `packages/application/src/profile-reference-authority.test.ts` parser-
  conformance import from
  `@defrastudio/domain/node-profile-key`.
  Studio continues to import only
  `@defrastudio/application/fixture-shell`; application-root, file-specific,
  reverse-source, candidate-workbench, adapter, Node/server, and tool imports
  remain rejected. Among new R04.3 files, the exact authority source may type-
  import `@defrastudio/domain/node-profile-key`, and its exact test file may
  runtime-import that entry only for conformance. Existing R04.1 shell routing
  retains its prior allowance, while every other new direct-domain edge and
  every domain root or deeper subpath remain rejected. Production source and
  distribution checks quarantine the authority and reject its revision
  literals, failure/state vocabulary, alias fixtures, private-key fixtures,
  leases, mappings, and R03 catalog fragments from the Studio bundle.
- A14-13 golden/privacy gate: one deterministic application-owned golden uses a
  fixed synthetic candidate transcript to record both revisions, exact limits,
  alias grammar, operation/state/failure vocabularies, issuance/collision/
  selection/resolution/retirement/disposal transitions, generation
  invalidation, tombstone non-reuse, and the alias-only snapshot. It contains
  no real endpoint, identity, credential, secret, protected identifier, caller
  error, private mapping, raw lease, browser path, or claim of browser-safe
  provenance.
- A14-14 regression gate: all R03, R04.1, and R04.2 focused and aggregate
  behavior, package exports, source boundaries, fixture-shell distribution,
  deterministic artifacts, and prior golden fixtures remain unchanged except
  for the exact reviewed application-root additions and new application-owned
  golden. R04.1 continues to accept syntactic keys without claiming provenance;
  R04.2 React continues to receive no route, key, alias, authority, lease,
  directory, or resolution object.
- A14-15 automated/canonical gate: focused type, unit, property, model,
  privacy, reentrancy, hostile-source, capacity, collision, generation,
  disposal, no-post-dispose-source-invocation, golden, export, boundary, and
  distribution tests pass. Static source review must confirm that disposal
  clears the mutable captured-source reference; no deterministic garbage-
  collection or physical-erasure claim is made. These are followed by format,
  typed lint, strict TypeScript, content, both builds and distributions,
  determinism, dependency/license/runtime policy, `git diff --check`, and
  canonical `npm run check` on the exact source tree.
- A14-16 post-source audit/commit gate: after source exists, fresh independent
  API/contract, security/privacy/boundary, and evidence/testability reviews are
  CLEAN after every correction and exact focused/full replay; documentation is
  synchronized and the canonical gate is rerun. Only then may one focused local
  R04.3 commit be created without push.
- Applicability: this is an accepted pure application-authority contract.
  Browser,
  screenshot, keyboard, focus, screen-reader, touch, responsive, contrast,
  theme, motion, forced-colors, React StrictMode, raw URL, popstate, refresh,
  and SPA-fallback checks do not apply unless the eventual source exceeds this
  boundary. No static test or alias grammar may be cited as browser, URL,
  persistence, or accessibility evidence.
- Explicit deferrals: production entropy/Web Crypto and candidate-source
  adapters; localStorage, IndexedDB, vault, filesystem, migration, import,
  export, corruption, quota, rollback, and durable alias ownership; browser
  routing/history and server fallback; React/UI/profile selection and
  interactive workspace navigation; authentic context, endpoint, identity,
  actor, transaction, capability, connection, and node state; every R03
  context/capability/parameter/command/request/stream/diagnostic authority;
  DefraDB, WASM, SourceHub, companion, transport, network, process, and file
  adapters; object routes, production styling, full R04, CLI parity, R01
  rendered validation, R02 registry certification, and release support.
- Current evidence: PRE-SOURCE PASS on 2026-08-08. Three independent final
  exact-tree reviews are CLEAN with no P0/P1/P2/P3 issue; canonical
  `npm run check` and `git diff --check` pass with the counts recorded above.
  No source or golden is claimed. A14-02 through A14-16 remain source-exit work.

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
- R03.5 update: 2026-08-08 - clean independent pre-source feasibility/API,
  security, and contract/API reviews remain recorded. After correction and
  exact-tree replay, the fresh final API/contract, security, and corrected
  evidence/documentation reviews are CLEAN with no unresolved P0/P1 or
  correction-required P2. The installed Kimi CLI was also attempted, but it
  could not refresh its token under the restricted network and produced no
  verdict; that attempt is degraded evidence, not approval.
- R04.3 update: 2026-08-08 - a Kimi review was attempted for the proposed A-014
  pre-source tree. The default CLI could not write its log under the read-only
  `~/.kimi` path. A policy-safe retry with `KIMI_SHARE_DIR` under `/tmp` started
  with ephemeral non-project state, but no authenticated session was available
  and no model response or verdict was produced. No credential or existing Kimi
  state was copied. This is degraded evidence only, not an independent review,
  approval, or reason to advance A-014.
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
