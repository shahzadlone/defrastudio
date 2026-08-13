# DefraStudio agent guide

## Scope

These instructions apply to every file under this repository. They are the
working-context entry point for coding agents and human contributors.

The current repository root is:

```text
/home/shahzad/~~/source/defrastudio
```

This repository root is the only DefraStudio write target. Local reference
clones under `resources/`, the sibling DefraDB checkout, and Source brand
repositories are read-only evidence unless the maintainer explicitly opens a
separate task for one of them. `resources/` is ignored and must never be added
to this repository, including through nested Git metadata or generated output.

The repository was consolidated from the accidental
`resources/defrastudio` location into this canonical root on 2026-08-13. The
current root and history are authoritative; do not recreate a nested
DefraStudio repository.

## Mission

Build DefraStudio as the DefraDB-native visual workbench and operations
instrument. Ordinary DefraDB work should not require a terminal when a safe
GUI, browser-WASM adapter, or explicitly approved local companion can expose
the capability.

DefraStudio visualizes observed state, configures supported inputs, and
dispatches reviewed requests. DefraDB remains authoritative for engine
behavior, capability applicability, and DAC/NAC authorization; Studio must not
reimplement, predict, or override those decisions.

The product must preserve DefraDB distinctions instead of imitating a generic
relational client:

- node identity is not actor identity;
- causal height is not wall-clock time;
- connected, interested, subscribed, replicating, synchronized, authorized,
  decryptable, locally present, and converged are distinct;
- unknown, unsupported, unauthorized, absent, failed, and not applicable are
  distinct;
- server facts, client observations, local derivations, and inferences are
  distinct.

## Read first

Read these files in order before changing product behavior:

1. [STATE.md](docs/STATE.md) - current stage, decisions, blockers, next action.
2. [SPEC.md](docs/SPEC.md) - concise scope map and canonical owner index.
3. [DESIGN.md](DESIGN.md) - working visual contract, roles, motion, and bans.
4. [STUDIO.md](STUDIO.md) - canonical product handbook and feature status.
5. [PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md) - normative product
   requirements and acceptance scenarios.
6. [MASTER_PLAN.md](docs/planning/MASTER_PLAN.md) - delivery stages and
   cross-workspace workflows.
7. [ARCHITECTURE.md](docs/planning/ARCHITECTURE.md) - package, adapter, state,
   routing, and delivery boundaries.
8. [QUALITY_PLAN.md](docs/planning/QUALITY_PLAN.md) - testing, security,
   performance, accessibility, CI, release, and audit gates.
9. [TESTING_CHECKLIST.md](docs/TESTING_CHECKLIST.md) - living regression and
   manual evidence ledger.
10. [UPSTREAM_COMPATIBILITY.md](docs/planning/UPSTREAM_COMPATIBILITY.md) -
    ecosystem bump discovery, certification, regression and rollback policy.
11. [DEPENDENCY_REGISTER.md](docs/planning/DEPENDENCY_REGISTER.md) - accepted
    packages and the evidence required before any add or upgrade.

Read the relevant specialist contract before touching its area:

- Complete engine inventory: [DEFRADB_CAPABILITY_MAP.md](docs/planning/DEFRADB_CAPABILITY_MAP.md)
- Exact command coverage: [CLI_PARITY_MATRIX.md](docs/planning/CLI_PARITY_MATRIX.md)
- DQL language: [DQL_LANGUAGE_WORKBENCH.md](docs/planning/DQL_LANGUAGE_WORKBENCH.md)
- Query/Explain: [QUERY_ANALYSIS_WORKBENCH.md](docs/planning/QUERY_ANALYSIS_WORKBENCH.md)
- Causal history/time travel: [HISTORY_AND_TIME_TRAVEL.md](docs/planning/HISTORY_AND_TIME_TRAVEL.md)
- Schema/Lens/views/indexes: [SCHEMA_AND_MIGRATIONS.md](docs/planning/SCHEMA_AND_MIGRATIONS.md)
- DAC/NAC/policies/identity: [ACCESS_CONTROL_STUDIO.md](docs/planning/ACCESS_CONTROL_STUDIO.md)
- Local node/process/keyring work: [NODE_CONTROL_PLANE.md](docs/planning/NODE_CONTROL_PLANE.md)
- DefraDB/Lens/ACP/SourceHub bumps: [UPSTREAM_COMPATIBILITY.md](docs/planning/UPSTREAM_COMPATIBILITY.md)
- Current R01 visual workshop and validation instructions:
  [design-lab/README.md](design-lab/README.md)
- Historical behavior parity: [FEATURE_PRESERVATION.md](docs/planning/FEATURE_PRESERVATION.md)
- Workbench interaction model: [WORKBENCH_SYNTHESIS.md](docs/planning/WORKBENCH_SYNTHESIS.md)
- Historical R00 design signal:
  [DIRECTION_CANDIDATES.md](docs/design/DIRECTION_CANDIDATES.md)
- Current non-final design brief:
  [R01_SPECTRAL_REFINEMENT.md](docs/design/R01_SPECTRAL_REFINEMENT.md)
- Accepted R01 draft inputs:
  [R01_SELECTION_RECORD.md](docs/design/R01_SELECTION_RECORD.md)
- UI library: [UI_LIBRARY_BLUEPRINT.md](docs/design/UI_LIBRARY_BLUEPRINT.md)
- Completed R03.1 implementation contract:
  [R03_EVIDENCE_CONTEXT_KERNEL.md](docs/planning/R03_EVIDENCE_CONTEXT_KERNEL.md)
- Completed R03.2 request/stream coordination contract:
  [R03_REQUEST_STREAM_KERNEL.md](docs/planning/R03_REQUEST_STREAM_KERNEL.md)
- Completed R03.3 parameter/build-identity contract:
  [R03_HASHING_BUILD_IDENTITY.md](docs/planning/R03_HASHING_BUILD_IDENTITY.md)
- Completed R03.4 redaction/diagnostics contract:
  [R03_REDACTION_DIAGNOSTICS.md](docs/planning/R03_REDACTION_DIAGNOSTICS.md)
- Completed R03.5 command-gateway contract:
  [R03_COMMAND_GATEWAY.md](docs/planning/R03_COMMAND_GATEWAY.md)
- Accepted R04.1 canonical shell-routing contract:
  [R04_SHELL_ROUTING.md](docs/planning/R04_SHELL_ROUTING.md)
- Accepted R04.2 bounded semantic fixture-shell contract:
  [R04_FIXTURE_SHELL.md](docs/planning/R04_FIXTURE_SHELL.md)
- Accepted R04.3 local profile-reference authority pre-source contract:
  [R04_PROFILE_REFERENCE_AUTHORITY.md](docs/planning/R04_PROFILE_REFERENCE_AUTHORITY.md)
- Assumptions and approved descopes: [ASSUMPTIONS.md](docs/ASSUMPTIONS.md) and
  [DESCOPED.md](docs/DESCOPED.md)
- Internal source/license evidence: [REFERENCE_AUDIT.md](docs/planning/REFERENCE_AUDIT.md)

## Current state

- Latest completed product-behavior stage: R04.2 bounded semantic fixture shell
  under ADR-0009. Its 50-row golden, focused matrices, 382/382 native aggregate,
  canonical `npm run check`, and final contract/API/presentation, security/
  privacy/boundary, and evidence/accessibility/documentation reviews are CLEAN
  after all findings were corrected and replayed. A-013 is PASS. R04.1
  canonical source-only routing previously completed under ADR-0008 and A-012.
  The bounded R03.5 command gateway
  under ADR-0007 previously completed its 170/170 focused matrix and 340/340
  native aggregate; canonical `npm run check` and the fresh final API/
  contract, security, and corrected evidence/documentation audits are CLEAN
  with no unresolved P0/P1 or correction-required P2. A-011 is PASS.
  R03.4 centralized redaction and structured diagnostics is complete under
  ADR-0006.
  R03.3 deterministic parameter preparation and Studio build identity is
  complete under
  [ADR-0005](docs/planning/decisions/0005-add-deterministic-parameter-and-build-identity.md).
  R03.2 request settlement and stream ownership is complete in commit
  `79df778` under
  [ADR-0004](docs/planning/decisions/0004-add-application-coordination-kernel.md).
  R03.1 is complete in commit `d239667` under
  [ADR-0003](docs/planning/decisions/0003-begin-domain-kernel-before-external-validation.md).
  R01 rendered/release validation and R02 registry-backed certification remain
  open evidence workstreams.
- Production workflows, adapters, node behavior, and styling: not started.
  The React/strict-TypeScript/Vite workspace, bounded static semantic fixture
  shell, lockfile, and cheap quality harness are implemented. The framework-
  independent
  `@defrastudio/domain` workspace owns immutable R03 meaning. The private,
  framework/platform-neutral `@defrastudio/application` workspace now contains
  the completed source-only R03.2 coordination kernel, the completed R03.3
  parameter/build-identity slice, and the completed R03.4 diagnostic
  authority. R03.4 adds the closed diagnostic vocabulary, authentic
  lifecycle projections, bounded retention and loss accounting, and immutable
  manifest previews. Its 49 new tests, 37-test focused domain/behavior/privacy
  run, and 239-test aggregate pass. A-010 and the independent post-source
  implementation/contract and security/privacy audits are CLEAN after two P1
  corrections and exact replay, with no unresolved P0/P1/P2. The package
  emits immutable effects and diagnostics but has no adapter, transport,
  network, storage, timer, sink, node, or UI behavior. The
  R03.5 source adds closed command values and DTOs, a fixed seven-row proof
  catalog, current-context/deployment/capability authorities, shared resource
  ownership, current-publication parameter binding, exact application-intent
  review, acknowledgement/cancellation, one-shot adapter-preparation sealing,
  safe preparation receipts, and coordinator-bound request-classification
  grants. It exposes no wire materializer, request-admission wrapper, execution
  claim, terminal observer, adapter, or external effect. Its 170/170 focused
  matrix, 340/340 native aggregate, canonical `npm run check`, and fresh final
  API/contract, security, and corrected evidence/documentation audits pass on
  the exact tree. A-011 is PASS with no unresolved P0/P1 or correction-required
  P2.
  R04.1 adds only pure canonical path parse/serialize and bounded local profile-
  directory resolution. It adds no React, history, persistence, adapter, node,
  I/O, R03 authority, or production-style behavior.
  R04.2 source now adds the exact private
  `@defrastudio/application/fixture-shell` facade, 50-row golden projection
  matrix, seven-region static React fixture, exact package edge, and source/
  bundle quarantine. R04.1 reaches the existing profile-key parser only through
  `@defrastudio/domain/node-profile-key`; Studio cannot import domain directly.
  Its focused suites and 382-test native aggregate pass; all three final audit
  tracks are CLEAN and A-013 is PASS.
  The
  isolated R01 component workbench is a fixture-only candidate and must stay
  outside the production application entry until its gates pass.
- Repository license: MIT for DefraStudio-authored code/documentation.
- Local Git repository: initialized on `main`.
- Remote: `git@github.com:shahzadlone/defrastudio.git`. The maintainer
  authorized the initial `main` push during the 2026-08-13 root consolidation;
  later pushes still require explicit authorization.
- Design: the superseded interactive R00 prototypes are retained in Git history
  and summarized in the visual-direction record. The revision 06 guided
  refinement workshop in `design-lab` contains a
  primary eighteen-question Decision Theater, a secondary single-axis A/B
  workbench, eleven archived palette auditions, the locked P11 Polar Aurora
  application palette, the locked Causal Aperture/Spectral Aperture working
  asset matrix, and an explicit staged-versus-locked decision boundary. The
  interaction/state contract is `R01-SPECTRAL-06`; the unchanged asset payload
  remains `R01-SPECTRAL-03`. All eighteen refinement choices are recorded as
  the canonical draft baseline. `DESIGN.md` records the two-namespace contract;
  maintainer acceptance is 8/8 for the selected visual conditions. Saved
  rendered/DOM evidence, browser/assistive-technology testing, optical/release
  validation, and outlined lockups remain open.
- Architecture: React, strict TypeScript, Vite static output, and npm repository
  truth are locked by ADR-0002. All feature dependencies remain gated.
- Current priority: implement the accepted source-only R04.3 local profile-
  reference authority contract without broadening the completed R04.2
  boundary. R04.3 source has not started. Accepted ADR-0010 and A-014's
  pre-source-only PASS authorize precisely the bounded source and source-exit
  evidence in the normative contract. R04.2's
  A-013 gate is PASS after one corrected semantic P2 and three clean exact-tree
  reviews. The completed R04.2 contract is
  [R04_FIXTURE_SHELL.md](docs/planning/R04_FIXTURE_SHELL.md) under accepted
  ADR-0009. R04.1 is complete under
  [R04_SHELL_ROUTING.md](docs/planning/R04_SHELL_ROUTING.md), accepted ADR-0008,
  and A-012 PASS. R04.2 preserves the public-alias/browser-sink
  deferral and permits only `@defrastudio/application/fixture-shell` as a
  deliberately narrow presentation import. The bounded source, A13-02 through
  A13-15 evidence, and three final exact-tree reviews are complete; A-013 is
  PASS. Neither R04.1 nor R04.2 authorizes
  browser routing/history, adapters, persistence, transport, node calls, wire
  materialization, request admission/dispatch, command execution, object
  identifiers in URLs, or promoted UI styling.
  Accepted R04.3 may establish runtime-only issuance provenance, private
  profile-key/alias bindings, tombstones, and opaque leases. It must continue
  to forbid persistence, durable/browser-ready aliases, URL/history behavior,
  React imports, authentic context, adapters, and node I/O.
  Keep R01 candidate styling isolated and
  preserve the accepted eighteen-choice baseline. Separately capture the open
  browser evidence and certify the exact registry-backed R02 graph when those
  environments become available.

Do not claim a planned feature is implemented. Use the status vocabulary in
`STUDIO.md`.

## Documentation ownership

Keep each fact in its owning document:

| Document | Owns |
|---|---|
| `README.md` | Public entry point, truthful current setup, contribution path, license |
| `DESIGN.md` | Working visual system, functional color roles, mark use, responsive and motion rules |
| `STUDIO.md` | Canonical product behavior, feature catalogue, modes, caveats, glossary |
| `docs/STATE.md` | Stage checklist, decisions, blockers, immediate next action |
| `docs/SPEC.md` | Scope map and links to canonical specification owners |
| `docs/TESTING_CHECKLIST.md` | Automated, manual, reviewer, and evidence ledger |
| `docs/PRODUCT_REQUIREMENTS.md` | Normative IDs, outcomes, users, acceptance scenarios, non-goals |
| `docs/planning/MASTER_PLAN.md` | Delivery sequence, workflows, risks, budgets, stage acceptance |
| `docs/planning/ARCHITECTURE.md` | Domain/application/adapter/infrastructure boundaries and ADR candidates |
| `docs/planning/QUALITY_PLAN.md` | Tests, security, privacy, performance, CI, release, audit |
| `docs/planning/DEPENDENCY_REGISTER.md` | Exact package decisions and pre-lock evidence |
| `docs/planning/UPSTREAM_COMPATIBILITY.md` | Tracked ecosystem bump, certification, migration and rollback policy |
| `docs/design/*` | Makeover candidates and final design-system preparation |
| `THIRD_PARTY_NOTICES.md` | Notices for material actually incorporated into distributed artifacts |

Update the owner first, then update summaries/links elsewhere. Avoid copying
large normative sections into multiple files where they can drift.

## Product-facing reference rule

Historical and competing products are research inputs only. Do not put their
names, links, screenshots, navigation labels, or comparison copy into:

- product UI;
- public README sections;
- onboarding, help, examples, fixtures, or sample workspaces;
- screenshots, generated assets, marketing, release copy, or ordinary user
  documentation.

Internal evidence may name sources only in the isolated research/provenance
documents needed for auditing. Mandatory license notices belong in Legal
Notices and `THIRD_PARTY_NOTICES.md`, not ordinary help.

## Licensing and source reuse

- New DefraStudio-authored files use the repository MIT license.
- Maintainer ownership permits deliberate in-scope Source/DefraDB reuse, but
  local readability alone is not a reuse decision. Record provenance and keep
  copied/adapted first-party material distinguishable from new MIT work.
- A source file from another project must pass a file-level provenance review
  before copying or substantial adaptation.
- Preserve the original copyright, license, and notice obligations.
- Record immutable source revision, source path, local target, copied/adapted
  symbols, modifications, and verification.
- The audited MIT contrast utility is a candidate, not yet part of this
  repository. If copied, preserve the original upstream copyright and full
  MIT notice.
- The maintainer confirms Source/DefraDB ownership. Ecosystem marks and
  non-font assets and implementation material may be used when the product
  scope calls for them; their proprietary status is not itself a project
  blocker. Still record origin/hash/role and whether material was copied or
  adapted so original DefraStudio work, integration identity, and
  ecosystem-owned assets remain distinguishable. Do not silently relicense a
  source file, and retain third-party notices such as the fonts' OFL terms.

Purely learning a pattern does not authorize copying its implementation.

## Design workflow

The user explicitly requested the Makeover and Impeccable workflow. Before
production UI work:

1. Read the installed Makeover skill and all references it requires.
2. Read the frontend-design skill for any implementation pass.
3. Preserve the design context: precise, sovereign, lucid, futuristic, and
   calm under pressure; Causal Atlas evidence with Sovereign Instrument pane
   discipline; density 7 and motion 5.
4. Preserve one information architecture across light and dark. Polar Aurora is
   the locked application palette. Ambient glass is limited to framing;
   Funnel/Inter/approved-mono roles and global/workspace/pane density inheritance
   are the selected draft behavior. Archived alternatives remain evidence.
5. Keep brand/action, ambient, data-series, semantic-status, and integration
   colors in separate namespaces.
6. Use the locked, newly authored Causal Aperture symbol with the exact pictured
   Spectral Aperture bridge colors. Do not alias brand roles to application
   tokens, or copy/disguise the DefraDB cube/`D` or Source ribbons/`S`.
7. Load the maintainer's eighteen accepted refinement choices as the checked-in
   draft baseline. Keep later Decision Theater auditions separate until the
   user explicitly locks and returns a revised field. For depth, typography,
   and motion, a theater option may hand off to the mixer as an isolated A/B
   comparison; adopting that result changes only the originating local field.
   Theme, viewport, and numeric density remain preview-only.
8. Treat the maintainer's P11 application and Spectral Aperture brand selections
   as immutable inputs. Do not call them release-approved until rendered
   accessibility, optical, wordmark, and provenance checks pass.

At 880 CSS pixels and below, keep all active-decision option names and essential
differences visible in a compact grid or synchronized specimen strip rather
than a memory-based carousel. Keep Lock/Next reachable and expose all eighteen
questions through a keyboard/touch-operable queue. The secondary mixer defaults
to its readable 360 fixture lens and keeps the live canvas visible with a
toggleable control tray; while that tray covers divider/replay controls, those
controls must leave the focus order. Motion is finite and static by default:
theater and mixer signatures replay once on request, and brand motion returns
to its resolved poster.

Current selected color direction is Polar Aurora for the application and
Spectral Aperture for Causal Aperture. The accepted draft direction uses solid
working panes with ambient glass only at framing surfaces; Funnel display,
Inter UI, and an approved mono; variance 7; causal-trace motion at intensity 5;
and density 7 with global, workspace, and pane inheritance. The adaptive mark
is monochrome at 16px and two-tone from 20px, the companion line is limited to
About and brand-detail surfaces, and brand motion is a bounded 1.34 second
reveal. Causal Aperture is the locked silhouette. Optical corrections, wordmark
outlines, rendered validation, and component styling remain unapproved.

The accepted runtime/privacy/delivery baseline keeps Browser-WASM disposable
until co-persistence proof, proof-gates browser P2P, exposes fresh WASM NAC as
unavailable pending a bootstrap bridge, configures no Studio recovery
administrator beyond the bootstrap owner, and never offers node identity as an
ordinary actor. Ordinary DefraDB exact-admin management remains available where
the engine authorizes it. The baseline supports
companion and browser SourceHub signer bridges, encrypted-by-default local
draft and identity vaults, broader reviewed but strictly typed companion
automation, npm as the current canonical repository manager and root lockfile
truth with broad consumer-manager guidance, and companion delivery in
Linux/macOS/Windows order.

The maintainer explicitly approved futuristic spectral exploration. Controlled
violet/cyan/magenta/coral/amber ambient light is permitted behind opaque panes.
Do not use indiscriminate neon, gradient-filled controls, low-contrast glass,
generic metric-card grids, excessive rounding, invented charts, looping
ambient motion, or sci-fi decoration that obscures operational truth.

## Engineering workflow

Use the Leveloper discipline for every implementation slice:

1. Frame one observable user outcome.
2. Read the owning requirements and current state.
3. Enumerate happy, empty, partial, failure, auth, stale, cancellation,
   concurrency, large-data, accessibility, and responsive cases.
4. Resolve or record a blocking decision before dependency/architecture
   lock-in.
5. Build the domain/application contract before transport or visual coupling.
6. Implement a small vertical slice.
7. Add unit and integration tests in the same change.
8. Add property/golden/browser tests where the contract demands them.
9. Run all relevant automated and manual checks with real evidence.
10. Perform an independent/adversarial review and reconcile P0/P1 findings.
11. Update state/spec/assumptions/decisions and commit conventionally.

No implementation slice may silently remove behavior from the preservation
manifest. A later phase is sequencing, not a descope.

## Architecture guardrails

- Domain code cannot depend on React, HTTP clients, storage, process APIs,
  WASM runtimes, or graph libraries.
- Application commands/queries consume ports and return normalized evidence or
  errors.
- Adapters own HTTP/GraphQL, embedded, WASM, and companion differences.
- UI never interprets raw status codes or GraphQL envelopes directly.
- Every mutation goes through one command gateway.
- Every command declares runtime, capability, safety, reversibility,
  idempotency, retry, concurrency, sensitive fields, confirmation, and receipt.
- Query/cache identity includes endpoint, actor/token fingerprint, contract,
  schema, and transaction context where relevant.
- Secrets and raw clients do not enter general UI stores.
- Persisted state is versioned, validated, migrated, quota-aware, and
  quarantined on corruption.
- Routes use opaque local keys and never contain endpoints, tokens, private
  IDs, queries, variables, or protected values.
- Graphs have synchronized exact table/list alternatives.
- Unknown capability fails closed and is not treated as unsupported.

## Query and Explain guardrails

- Normal Run, Simple Explain, Debug Explain, and Run and Explain are separate
  actions.
- `simple` is the primary non-executing plan view.
- `debug` is advanced structure, not a profiler.
- `execute` is labeled `Run and Explain` because it executes the operation.
- Mutation Run and Explain stays disabled until a dedicated always-discard
  explicit transaction is proven for all side effects and remote discard is
  verified.
- Parse inner `executionSuccess` and `executionErrors` even when outer GraphQL
  errors are empty.
- Show browser-measured time as client round-trip, never server execution time.
- Ordinary remote request cancellation is `Stop waiting`; do not claim the
  node stopped or a mutation rolled back.
- Do not invent cost, total count, affected documents, bytes, cache hits, peer
  hops, lag, or profiler metrics.

## History and time-travel guardrails

- API `heads` are causal parents, not current tips. API `links` are separate
  composition edges.
- Causal height is per-CRDT priority, not time or a global sequence.
- Never issue unbounded `_commits` or broad `_version` automatically.
- Inspect CID target kind and owner before calling a result document state.
- Multi-parent historical targets need the current incomplete-reconstruction
  warning until build-specific conformance proves otherwise.
- CID reads bypass Lens migration, and historical roots can join current
  related documents. Badge both facts.
- Signature verification proves one CID/key/algorithm, not author trust,
  authorization, time, or plaintext meaning.

## Schema and Lens guardrails

- Separate global content-addressed schema identity from node-local overlays.
  Equal VersionIDs are not complete configuration equality.
- Version history is a rooted tree/forest. Do not invent merge versions or
  alternate routes.
- Show author and resolved JSON Patch; re-resolve names before dispatch.
- Missing Lens inverse can degrade to identity/pass-through. Do not claim
  reversibility without module/runtime/hash fixture proof.
- Treat Lens paths/modules as hostile. Do not expose arbitrary node paths or
  URLs, or claim fuel/memory/deadline isolation without adversarial proof.
- Lens reads can write transformed cache. Raw history and current projection
  remain separate.
- View refresh is actor-sensitive, shared, clear-then-rebuild, and non-atomic.
- Embedding `template` is stored but not executed at the audited revision.

## Access-control guardrails

- Keep transport auth, Local DAC, SourceHub DAC, NAC, and Studio read-only
  policy distinct.
- A policy-bound document created without an actor remains unregistered and
  public. Block the normal create path.
- Current policy source is strict array-based YAML/JSON. Actor/owner are
  reserved/automatic; exact read/update/delete labels are required for a
  bound DefraDB resource.
- Current public API adds policies and direct/wildcard actor relationships but
  cannot list/get/edit/delete policies or fully manage object/userset tuples.
- ACP mutations are immediate Local/SourceHub side effects and do not roll back
  with a DefraDB transaction.
- Disabled NAC is fail-open for ordinary node operations. Treat it as a route-
  sized authority change.
- Node identity, NAC bootstrap owner, and mutable administrator grants are
  separate. The node identity never appears in the ordinary actor picker.
- Reject NAC `admin -> *` at validation and command-gateway boundaries: at the
  audited revision it can grant anonymous callers every permission declared by
  the built-in NAC policy, including DAC bypass.
- Never infer which grant fixes an access denial or fill unreadable policy/
  relationship graph edges.

## Browser-WASM guardrails

- Fresh NAC bootstrap is unavailable in the audited JS start path because the
  chosen actor does not enter node-start context. Do not claim the requested
  bootstrap owner was applied.
- Browser durability is unproved until database, Local DAC, and NAC state
  survive the same virtual-filesystem restart/recovery/export/wipe matrix.
- Browser P2P is dial-only WebTransport at the audited revision. Do not show a
  reachable listen address or imply it accepts inbound dials. An established
  session is full-duplex, so connection direction and stream direction remain
  separate facts.
- `SyncCollectionVersions` is an audited success-returning no-op in WASM and
  must be capability-gated unavailable.
- JS calls expose no AbortSignal. A UI timeout is detach/stop-waiting, not
  proof that embedded work stopped.
- Browser/SourceHub bridge writes need a versioned capability and actor/
  authorized-account/signer handshake. Never rely on unversioned global
  functions as proof of actor alignment.
- Purge/reset is unavailable in browser-WASM; do not render success from a
  no-op or log-only backend failure.

## Local companion guardrails

- Loopback/local socket by default, origin-bound pairing, short-lived sessions,
  anti-replay, typed capabilities, and least privilege.
- No arbitrary executable, shell, command string, environment map, working
  directory, glob, or unresolved path from the browser.
- Browser direct adapters remain the default for commands supported by a
  running node API.
- Filesystem targets come from explicit user selection, are canonicalized and
  revalidated, and use bounded recoverable writes.
- Graceful stop and force kill are separate commands/reviews.
- Purge, no-encryption initialization, key reveal/import, overwrite, and force
  kill are critical operations.
- New-node creation explicitly reviews node identity, requested NAC state,
  bootstrap owner actor, and the runtime's ability to pass that actor into
  initialization. Existing stopped-node NAC state is unknown until started;
  no bootstrap override is derived from offline store assumptions.
- Remote process control requires a separately installed/authorized future
  agent; a remote node profile does not imply it.

## Accessibility and responsive guardrails

- Target WCAG 2.2 AA.
- Every function works by keyboard with visible focus and correct restoration.
- Do not rely on color alone.
- Touch layouts use 44 by 44 CSS pixel targets.
- Critical connect/query/result/mutation/local-stop flows work at 360 CSS
  pixels and 200 percent zoom.
- Support light, dark, system, high contrast, forced colors, reduced motion,
  comfortable, compact, and touch modes.
- Graphs expose name, summary, counts, boundaries, legend, keyboard traversal,
  selection announcement, and synchronized exact view.
- Streams aggregate announcements and never steal focus.

## Upstream bump discipline

Every DefraDB, Lens, ACP Core, SourceHub or other behavior-bearing ecosystem
bump must follow
[UPSTREAM_COMPATIBILITY.md](docs/planning/UPSTREAM_COMPATIBILITY.md).

- Record immutable old and candidate revisions before edits.
- Change pins and raw generated contract snapshots in a focused first commit.
- Diff CLI, native, GraphQL, HTTP/OpenAPI, JS/WASM, C ABI, config, ACP,
  SourceHub, Lens and persistence surfaces as applicable.
- Update capability and preservation contracts before presentation code.
- Treat semver, compilation and generated documentation as evidence inputs,
  never compatibility proof.
- Run adapter conformance and the affected semantic sentinels across old,
  candidate and supported mixed-version combinations.
- Prove disposable-fixture upgrade, interrupted migration and rollback or safe
  quarantine for storage/config changes.
- Re-run authorization, secrets, path/URL, bounds, provenance, accessibility,
  browser and release gates in proportion to the change.
- New capabilities remain typed and unavailable until proved; removals retain
  workspace state and an exact migration/unavailable explanation.
- Unknown or conflicting behavior fails closed. Do not silently switch node,
  actor, runtime, DAC backend or operation.
- Update `STUDIO.md`, requirements, help/caveats, compatibility evidence and
  `docs/STATE.md` in the same certification change.
- Bump automation may open discovery changes but cannot auto-merge a tracked
  ecosystem update.

## Files and tools

- Use `rg` or `rg --files` first for search.
- Use `apply_patch` for file edits.
- Keep new documentation and source ASCII unless a fixture specifically tests
  Unicode.
- Do not write to research repositories while auditing them.
- Preserve unrelated work and pre-existing untracked files.
- Avoid destructive Git/filesystem commands.
- Do not push unless the maintainer explicitly requests it again.

Contributor baseline: Node 24.13.1 and npm 11.17.0. npm is canonical and the
root `package-lock.json` is the only repository lockfile truth.

```bash
npm ci --ignore-scripts
npm ls --all
npm audit --audit-level=high
npm run check
```

`npm run check` covers format, typed lint, strict TypeScript, native Node tests,
the R01 source suite, production-import boundaries, static build, CSP/bundle
budgets, deterministic double-build output, and lockfile license/runtime scope.
It does not claim browser, accessibility, pixel, or live-registry validation.
Those remain separate evidence gates. Registry-backed installation of the
locked Vite 8.0.16 graph and its live audit are still pending; cached Vite
8.0.3 was a build-only probe and must never serve development or preview
traffic. Run `npm run dev` for the bounded static R04.2 fixture only after
`npm ci --ignore-scripts` and `npm ls --all` pass. Use
`./design-lab/serve.sh` for the R01 workshop; never confuse either surface with
approved production UI.

## Git discipline

- Work on `main` unless the maintainer requests branches.
- Make small conventional commits: `docs:`, `feat:`, `fix:`, `refactor:`,
  `test:`, `chore:`.
- Review `git diff --check`, status, and the exact staged diff before commit.
- Never push automatically.
- Do not rewrite or discard user history or unrelated changes.
- Update `docs/STATE.md` in the same commit when stage status changes.

## Definition of done for a slice

- Owning requirement IDs and acceptance cases are named.
- Implementation stays within the selected architecture boundary.
- Truth, safety, auth, stale context, cancellation, large-data, responsive,
  keyboard, screen-reader, themes, and reduced-motion cases are handled where
  applicable.
- Tests cover the behavior at proportional layers and actually run.
- No P0/P1 review finding remains.
- No secret, protected value, unlicensed asset, or unregistered third-party
  source entered the diff.
- Documentation and state match what is really implemented.
- Git diff is clean after a focused local commit.
