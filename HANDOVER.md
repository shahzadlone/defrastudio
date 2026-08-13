# HANDOVER - DefraStudio after the R04.3 pre-source checkpoint

DefraStudio is a DefraDB-native visual development and operations instrument.
This handover freezes the clean checkpoint immediately before implementation of
the bounded R04.3 runtime-only local profile-reference authority.

Written 2026-08-08 and refreshed after repository consolidation on 2026-08-13.
Self-contained: do not depend on the prior conversation.
Update this file at the next pause instead of creating a parallel handoff.

---

## 1. WHAT THIS IS

DefraStudio is intended to let developers and operators connect to, start,
inspect, query, model, secure, and operate DefraDB without requiring the CLI for
ordinary safe work. It must make DefraDB-specific causal, schema, network,
identity, DAC, NAC, Lens, transaction, and evidence states legible without
pretending that inferred or unavailable facts are known.

The repository is mid-build. The framework-independent R03 safety foundation,
R04.1 source-only route grammar, and R04.2 bounded static semantic fixture are
implemented. R04.3 has an accepted, independently audited pre-source contract,
but its source, tests, golden, exports, and boundary changes do not exist yet.
Production adapters, live node behavior, and promoted product styling have not
started.

## 2. THE GOAL AND THE GOVERNING INSTRUCTIONS

The user's product goal, verbatim:

> "I want this gui tool / defra studio to make it so smooth and nice to interact
> with defradb nodes/servers that it can do almost everything we can with all
> `defradb client` (and others non-client commands too as much as possible like
> spin a new node and other possible commands) such that we don't need much of
> cli for the users if they only want to use defradb."

Amendments, in order, with the current rule last:

- "Let's start developing it (do everything write related under the
  `~/~~/source/defrastudio/resources` folder only)"
- "dont worry about push, keep committing and working"
- "continue autonomously make sure to keep using /leveloper skill and /makeover
  for guidance and have atleast 1 clean audit before moving to next step"
- "When reached a safe check point of clean audits, commit and pause and update
  the HANDOVER.md using the /handover skill as tokens will be finished for this
  model."
- "the resource folder was only for resources we wanted to learn from, fix the
  entire github situation and keep everything in main folder and commit and
  push"

The 2026-08-13 instruction supersedes the earlier nested write-root and
no-push instructions. The repository is now consolidated at the canonical
outer root and the maintainer authorized its initial GitHub push. After that
repository-only checkpoint, continue autonomously with the exact R04.3 source
slice. Do not ask a question unless a genuinely blocking choice is absent from
the accepted contract. At least one clean independent audit is required before
advancing; this repository normally uses three parallel audit tracks for
high-risk slices.

## 3. HARD CONSTRAINTS - read before touching anything

1. **Write only inside `/home/shahzad/~~/source/defrastudio`.** Local reference
   clones under ignored `resources/`, the sibling DefraDB checkout, and Source
   brand repositories are read-only evidence. Check with
   `git -C /home/shahzad/~~/source/defrastudio status --short`.
2. **Implement only the accepted R04.3 source boundary next.** The authority is
   source-only and application-owned. It may not add React, Studio imports,
   browser/history behavior, persistence, a real candidate provider, adapters,
   node I/O, R03 authorities, or a new package subpath. Why: those have separate
   security and evidence gates. Check the diff plus `npm run check:boundaries`.
3. **Treat every runtime alias as potentially sensitive, runtime-only, and
   browser-forbidden.** Grammar and issuance are not secrecy, durability,
   authentication, authorization, connection, or safe-sink evidence. Do not put
   aliases, profile keys, or resolve results in DOM, URL, history, logs,
   diagnostics, storage, export, clipboard, analytics, or network sinks.
4. **DefraDB remains authoritative.** Studio visualizes observed state,
   configures supported inputs, and dispatches reviewed requests. It must not
   reimplement or predict DAC, NAC, node-owner, engine, or capability behavior.
   Node identity is never an ordinary actor.
5. **Do not weaken accepted visual decisions.** Polar Aurora is the application
   palette; Causal Aperture with Spectral Aperture bridge colors is the mark;
   light and dark share one information architecture; density 7 and motion 5
   are configurable defaults. These are draft inputs, not release approval.
6. **Use clean-room MIT implementation.** Internal Source/DefraDB assets may be
   reviewed under the owner's authorization, but copying any third-party code
   still requires file-level provenance and license evidence. Historical tools
   stay out of product-facing text and navigation.
7. **Use `apply_patch` for authored file edits, `rg` for search, and ASCII for
   ordinary source/docs.** Preserve unrelated user changes. Avoid destructive
   Git and filesystem commands.
8. **Do not push without explicit authorization.** The maintainer authorized
   the initial `main` publication as part of the 2026-08-13 consolidation.
   Future pushes require another explicit instruction.
9. **Do not use cached Vite 8.0.3 to serve development or preview traffic.** The
   lockfile selects 8.0.16, but exact registry-backed installation and live
   advisory evidence remain open. Build-only local evidence is not registry or
   browser certification.
10. **Do not copy credentials to make Kimi work.** The installed CLI lacked an
    authenticated session in a policy-safe temporary home. A failed or partial
    external-model run is degraded evidence, never approval.

## 4. CURRENT STATE

| Component / workstream | Status | Key metric | Provenance | Working on now |
|---|---|---:|---|---|
| Git checkpoint | Canonical outer-root `main`; existing history preserved through `cd7f9c1`; consolidation is this file's containing commit | GitHub `origin` published by authorized non-force push | VERIFIED | R04.3 still next |
| R03 evidence/context/application foundation | Complete source-only foundation | Included in 382/382 native aggregate | VERIFIED | Idle |
| R04.1 canonical shell routing | Complete under ADR-0008/A-012 | 25/25 focused; 365/365 historical aggregate | VERIFIED from checked source, tests, and state ledger | Idle |
| R04.2 bounded semantic fixture shell | Latest completed behavior slice under ADR-0009/A-013 | 50-row golden; 382/382 aggregate | VERIFIED | Idle |
| R04.3 profile-reference authority | Accepted pre-source-only contract under ADR-0010/A-014 | Three final audit tracks CLEAN P0-P3 | VERIFIED | Next source slice; not started |
| R04.3 source/test/golden | Absent | 0 authored files | VERIFIED by explicit absence checks | Must be created next |
| Canonical automated gate | PASS after root consolidation | 384/384 scoped tests; 58 source files/3 workspaces; 15 deterministic files/2 targets; 5 manifests/138 locked packages | VERIFIED with `npm run check` | Re-run after every change |
| Content gate | PASS after root consolidation | 219 files/275 links; historical research intentionally quarantined | VERIFIED | Re-run after documentation changes |
| R01 selected visual conditions | Maintainer record accepted; technical release evidence open | 8/8 selected; 0/8 saved rendered/DOM evidence | VERIFIED from checked-in ledger, not from a browser | Non-blocking for source-only R04.3 |
| R02 registry certification | Open | Exact Vite 8.0.16 install/tree/audit/CI absent | CLAIMED by checked-in environment ledger; not re-probed against the network here | Non-blocking for source-only R04.3 |
| Kimi | Executable exists; no usable verdict | `/home/shahzad/.local/bin/kimi` executable | VERIFIED for executable; unauthenticated attempt CLAIMED by checked-in ledger | Optional extra review only |

Verified from
`/home/shahzad/~~/source/defrastudio` with:

```bash
npm run check
git diff --check
git status --porcelain
git log --oneline -15
git rev-parse --abbrev-ref HEAD
git rev-list --count @{u}..HEAD 2>/dev/null || echo "no upstream"
```

Expected clean state after the handover commit:

```text
## main...origin/main
```

`git status --porcelain` must print nothing. The handover commit's parent is
`cd7f9c1`; its own hash is intentionally not self-referential in this file.

Not verified or still unknown:

- no browser, screenshot, screen-reader, responsive, forced-colors, or optical
  evidence was produced in this environment;
- no registry-backed `npm ci`, complete `npm ls`, live `npm audit`, or CI run
  was produced here;
- no real DefraDB node, SourceHub signer, browser-WASM runtime, companion, or
  adapter was connected;
- JavaScript physical memory erasure and garbage collection are never claimed;
- the production candidate-token provider, durable authority mapping, and
  browser-eligible reference design belong to later contracts.

## 5. WHAT WAS JUST ACHIEVED

- **Canonical repository consolidation** - on 2026-08-13 the complete active
  worktree and all 27 existing commits were relocated from the accidental
  `resources/defrastudio` repository into
  `/home/shahzad/~~/source/defrastudio` without rewriting their identities.
  Local reference clones remain under ignored `resources/`, unique early
  research was retained as non-normative evidence, and ADR-0011 records the
  migration. Product behavior and the R04.3 boundary did not change.

- **R04.2 source checkpoint** - commit `3edaa91` added the private fixture-shell
  facade, exact 50-row golden, seven-region static React fixture, and source/
  bundle quarantine. Its canonical aggregate is 382/382 and A-013 is PASS.
- **R04.3 pre-source contract** - commit `a961897` accepted
  `LocalProfileReferenceAuthority`, exact runtime API and export surface,
  fixed failure vocabularies, operation precedence, caps, alias grammar,
  registration/selection lease semantics, tombstones, captured-intrinsic
  boundary, deterministic golden shape, package quarantine, threat model,
  ADR-0010, and A-014.
- **Independent audit checkpoint** - contract/API, security/privacy/boundary,
  and evidence/testability/status reviewers each reported CLEAN P0/P1/P2/P3 on
  the final promoted tree. The full canonical gate and `git diff --check`
  passed after corrections.
- **Stage record correction** - commit `c47534e` corrected one old master-plan
  sentence: R04.2 is the latest completed behavior slice and R04.3 is the only
  authorized next source slice. An independent read-only review was CLEAN.
- **No accidental implementation** - explicit checks confirmed that the exact
  R04.3 source, test, and golden paths are absent and that no application,
  fixture, tool, manifest, lockfile, export, or boundary source changed in the
  pre-source contract commit.

## 6. IN FLIGHT RIGHT NOW

No product implementation is in flight. The root consolidation, independent
audits, focused migration checks, commit, and authorized initial publication
are complete at this checkpoint. R04.3 remains the next source slice.

The previous agent handles were session-scoped and must not be relied on. If
parallel agents are unavailable, perform the same reviews serially with three
separate passes:

1. API/contract/precedence/export consistency;
2. security/privacy/retention/boundary behavior;
3. evidence/testability/golden/documentation truthfulness.

After any correction, rerun every affected check and all three final passes on
the exact current tree.

## 7. NEXT STEP AND THE ROADMAP

**Do this first after the user resumes:** read the complete accepted contract,
then inspect the existing application root and boundary rules before editing:

```bash
cd /home/shahzad/~~/source/defrastudio
sed -n '1,1040p' docs/planning/R04_PROFILE_REFERENCE_AUTHORITY.md
sed -n '1039,1282p' docs/TESTING_CHECKLIST.md
sed -n '1,360p' packages/application/src/index.ts
sed -n '1,360p' tools/quality/boundary-rules.mjs
git status --short
```

Then, in order:

1. **Implement R04.3 only.** Create the planned authority source and test in
   the existing application source directory; add the exact deterministic
   application-owned golden in the existing golden directory; add only the
   enumerated named application-root exports; and extend only the exact
   file-specific boundary and bundle-quarantine rules. Done when A14-02 through
   A14-14 have executable/static evidence and no deferred surface entered the
   diff.
2. **Close A14-15.** Run the focused authority test, the whole native suite,
   format/lint/typecheck, content, boundary, both build/distribution checks,
   determinism, licenses, and canonical `npm run check` on the exact source
   tree. Inspect the source statically for captured source release, weak-only
   historical lease metadata, key removal on retirement, and the captured
   `Reflect.construct`/`Reflect.apply` boundary.
3. **Close A14-16.** Run fresh independent API/contract,
   security/privacy/boundary, and evidence/testability reviews. Correct every
   P0/P1 and correction-required P2, replay exact checks, synchronize state,
   spec, security, testing, changelog, plan, and handover, then create one
   focused local `feat:` commit without pushing.
4. **Do not jump directly to browser navigation.** Next contract candidate is
   production candidate-provider certification plus versioned durable mapping,
   persistence, migration, corruption quarantine, concurrency, rollback, and
   deletion/export semantics. Only durable reload proof may mint a distinct
   browser-eligible reference.
5. **Preserve the ordered R04 sequence.** After durable mapping: protected
   context invalidation on profile selection; raw browser/server routing;
   mounted navigation plus live accessibility evidence; then authentic
   adapter-backed context.
6. **Continue the product roadmap.** Complete the R04 navigable fixture shell,
   R05 historical workflow parity, R06 DQL/API/access workflows, R07 embedded
   and hosted-direct delivery proof, R08 developer/operator beta, R09 causal
   history and verification, and later capability-gated R10 work.

The whole effort is finished only when the normal DefraDB workflows promised by
the product requirements are safely usable without the CLI where a GUI can
expose them, all planned capabilities are implemented or truthfully capability-
blocked, R01/R02 and applicable live evidence gates pass, adapters and delivery
modes are proven, and the release definition of done in the master plan is met.

## 8. WHERE EVERYTHING LIVES

| Thing | Absolute path |
|---|---|
| Project/repository root | `/home/shahzad/~~/source/defrastudio` |
| Agent entry point | `/home/shahzad/~~/source/defrastudio/AGENTS.md` |
| Current state | `/home/shahzad/~~/source/defrastudio/docs/STATE.md` |
| Concise scope/owner index | `/home/shahzad/~~/source/defrastudio/docs/SPEC.md` |
| Canonical product handbook | `/home/shahzad/~~/source/defrastudio/STUDIO.md` |
| Product requirements | `/home/shahzad/~~/source/defrastudio/docs/PRODUCT_REQUIREMENTS.md` |
| Master roadmap | `/home/shahzad/~~/source/defrastudio/docs/planning/MASTER_PLAN.md` |
| R04.3 normative contract | `/home/shahzad/~~/source/defrastudio/docs/planning/R04_PROFILE_REFERENCE_AUTHORITY.md` |
| ADR-0010 | `/home/shahzad/~~/source/defrastudio/docs/planning/decisions/0010-add-runtime-profile-reference-authority.md` |
| A-014 evidence/source gate | `/home/shahzad/~~/source/defrastudio/docs/TESTING_CHECKLIST.md` |
| R04.3 threat model | `/home/shahzad/~~/source/defrastudio/docs/SECURITY.md` |
| Architecture | `/home/shahzad/~~/source/defrastudio/docs/planning/ARCHITECTURE.md` |
| Dependency policy | `/home/shahzad/~~/source/defrastudio/docs/planning/DEPENDENCY_REGISTER.md` |
| Quality plan | `/home/shahzad/~~/source/defrastudio/docs/planning/QUALITY_PLAN.md` |
| Changelog | `/home/shahzad/~~/source/defrastudio/docs/CHANGELOG.md` |
| Existing application source directory | `/home/shahzad/~~/source/defrastudio/packages/application/src` |
| Existing application package manifest | `/home/shahzad/~~/source/defrastudio/packages/application/package.json` |
| Existing golden directory | `/home/shahzad/~~/source/defrastudio/fixtures/golden` |
| Boundary rules | `/home/shahzad/~~/source/defrastudio/tools/quality/boundary-rules.mjs` |
| Distribution policy | `/home/shahzad/~~/source/defrastudio/tools/quality/distribution-policy.mjs` |
| Visual contract | `/home/shahzad/~~/source/defrastudio/DESIGN.md` |
| R01 selection record | `/home/shahzad/~~/source/defrastudio/docs/design/R01_SELECTION_RECORD.md` |
| Visual workbench | `/home/shahzad/~~/source/defrastudio/design-lab` |
| This durable handoff | `/home/shahzad/~~/source/defrastudio/HANDOVER.md` |

The planned files below are intentionally absent at this checkpoint. Create
them only as part of the accepted R04.3 slice:

```text
/home/shahzad/~~/source/defrastudio/packages/application/src/profile-reference-authority.ts
/home/shahzad/~~/source/defrastudio/packages/application/src/profile-reference-authority.test.ts
/home/shahzad/~~/source/defrastudio/fixtures/golden/r04-profile-reference-authority-contract-v1.json
```

There is no persistent scratch directory or job log required for continuation.
Temporary CLI state under `/tmp` is not project state and must not be treated as
evidence. The receiving agent may not have any harness memory loaded; all
load-bearing project state is summarized here and owned by the listed files.

Environment: Bash on Linux, Node `v24.13.1`, npm `11.17.0`, branch `main`.
Paths contain a literal directory named `~~`; use the absolute paths above and
do not assume shell tilde expansion. No service needs to be running for R04.3.

## 9. METHODOLOGY AND PROJECT RULES

The working loop is the checked-in Leveloper discipline:

```text
frame outcome -> read owner docs -> enumerate edge cases -> lock boundary ->
implement small contract slice -> add tests/golden -> run full evidence ->
independent adversarial audits -> synchronize docs -> local commit -> advance
```

A slice is not done until:

- [ ] owning requirements and exact acceptance rows are named;
- [ ] happy, empty, malformed, hostile, auth, stale, cancellation,
      reentrancy, concurrency, capacity, privacy, and applicable accessibility/
      responsive cases are addressed;
- [ ] source, tests, property/model evidence, and golden land together where
      required;
- [ ] no protected value, deferred surface, unregistered dependency, or
      unauthorized import enters the diff;
- [ ] focused checks and canonical `npm run check` pass on the exact tree;
- [ ] independent audits are clean after every correction and replay;
- [ ] `STATE.md`, `SPEC.md`, `SECURITY.md`, `TESTING_CHECKLIST.md`,
      `CHANGELOG.md`, the owning contract/ADR, and this handover match reality;
- [ ] `git diff --check`, staged diff review, and a focused local Conventional
      Commit are complete;
- [ ] nothing is pushed unless the user explicitly reauthorizes it.

Verification discipline:

- A command is evidence only when its exit status and complete relevant output
  were read. Do not trust an empty/truncated/background invocation.
- A source test cannot prove browser behavior, persistent durability,
  production entropy, authentication, authorization, physical erasure, or
  accessibility.
- A static fixture is not a live node. A valid profile key is not a public
  alias. A runtime alias is not browser-safe. A selected profile is not a
  connected node.
- A failed Kimi/Claude/Codex CLI attempt is degraded evidence, not an audit
  verdict. Internal reviews may run in parallel for speed or serially for the
  same required independence.
- The cached Vite build can prove local source/build behavior only. It cannot
  close the exact-install, advisory, CI, server, or browser gates.

Commits and branches: work on `main`; use small Conventional Commit subjects;
inspect staged diff and status; commit locally; do not push without explicit
authorization, rebase, rewrite, reset, or discard user history. The initial
GitHub push was explicitly authorized for the 2026-08-13 consolidation only.

Authoritative documents, in conflict order: `AGENTS.md`, `docs/STATE.md`,
`docs/SPEC.md`, the relevant normative specialist contract and ADR,
`STUDIO.md`, `docs/PRODUCT_REQUIREMENTS.md`, `docs/planning/MASTER_PLAN.md`,
`docs/planning/ARCHITECTURE.md`, `docs/planning/QUALITY_PLAN.md`, and
`docs/TESTING_CHECKLIST.md`. For R04.3, the normative contract and A-014 are the
exact implementation API and exit gate.

## 10. SKILLS, TOOLS AND COMMANDS

Skills in use (invoke by slash name where supported; otherwise read the entire
file and every required reference before acting):

| Skill | Absolute path | Use |
|---|---|---|
| `/handover` | `/home/shahzad/.claude/skills/handover/SKILL.md` | Produce this measured, portable pause checkpoint |
| `/leveloper` | `/home/shahzad/.claude/skills/leveloper/SKILL.md` | Govern every implementation slice and audit/commit loop |
| `/makeover` | `/home/shahzad/.claude/skills/makeover/SKILL.md` | Govern future production UI and its Impeccable subskills |
| `frontend-design` | `/home/shahzad/.agents/skills/frontend-design/SKILL.md` | Distinctive production frontend implementation when UI becomes authorized |
| `adapt` | `/home/shahzad/.agents/skills/adapt/SKILL.md` | Responsive behavior and compact/wide evidence |
| `audit` | `/home/shahzad/.agents/skills/audit/SKILL.md` | Technical accessibility/performance/theme/responsive audit |
| `seo` | `/home/shahzad/.agents/skills/seo/SKILL.md` | Later public documentation/marketing discoverability, not R04.3 source |

Routine commands, all from the repository root:

```bash
# Exact full local gate.
cd /home/shahzad/~~/source/defrastudio && npm run check

# Focused R04.3 test after the planned test file exists.
cd /home/shahzad/~~/source/defrastudio && node --test --test-isolation=none packages/application/src/profile-reference-authority.test.ts

# Cheap documentation and architecture checks.
cd /home/shahzad/~~/source/defrastudio && npm run check:content
cd /home/shahzad/~~/source/defrastudio && npm run check:boundaries
cd /home/shahzad/~~/source/defrastudio && git diff --check

# Inspect state before and after staging.
cd /home/shahzad/~~/source/defrastudio && git status --short
cd /home/shahzad/~~/source/defrastudio && git diff
cd /home/shahzad/~~/source/defrastudio && git diff --cached

# Registry-capable environment only; do not confuse this with current evidence.
cd /home/shahzad/~~/source/defrastudio && npm ci --ignore-scripts
cd /home/shahzad/~~/source/defrastudio && npm ls --all
cd /home/shahzad/~~/source/defrastudio && npm audit --audit-level=high
```

Harness-specific capabilities and fallbacks:

- **Parallel independent reviewers.** In this harness, three subagents audited
  contract/API, security/boundary, and evidence/status. If unavailable, run
  three explicit serial passes with separate checklists and rerun after every
  edit.
- **Patch tool.** In this harness, `apply_patch` authored changes. If the exact
  tool is absent, use the receiving harness's non-destructive patch editor;
  never overwrite whole user files casually.
- **Kimi CLI.** `/home/shahzad/.local/bin/kimi` exists, but no authenticated
  policy-safe session was available. If it becomes authenticated without
  copying credentials, it may provide an extra review. It never replaces the
  required repository audits.
- **Browser evidence.** Earlier managed runs could not bind the preview socket,
  and Chrome 136 exited at Crashpad socket initialization. In a browser-capable
  environment, follow `docs/TESTING_CHECKLIST.md` and save evidence under the
  existing QA structure. Do not claim a browser PASS from source checks.

## 11. GOTCHAS THAT HAVE COST TIME

- **The session cwd may be `/home/shahzad/~~/source/befradb`, not the project.**
  Fix: always set the explicit project root on every command.
- **Do not recreate `resources/defrastudio`.** That accidental repository was
  consolidated into the canonical root by ADR-0011. `resources/` now contains
  only ignored, read-only reference inputs.
- **The path contains a literal `~~` directory.** Cause: it is part of the
  filesystem name, not a home shortcut. Fix: use the exact absolute path.
- **A canonical gate can pass while the build banner says Vite 8.0.3.** Cause:
  the lockfile/toolchain contract is 8.0.16 but the managed local cache only
  supplies 8.0.3 for build probes. Fix: never serve it and keep R02 exact-install
  certification open until a registry-capable environment installs 8.0.16.
- **The visual workshop appeared unavailable in earlier managed runs.** Cause:
  those runs could not bind a loopback preview socket, and Chrome failed at
  Crashpad initialization. Fix: use a browser-capable environment and follow
  the saved-evidence checklist; do not treat that historical limitation as a
  source failure.
- **Kimi is installed but returned no verdict.** Cause: its default home was
  read-only and the policy-safe `/tmp` share directory had no authenticated
  session under restricted network access. Fix: do not copy credentials or
  count the attempt as approval; use internal audits or an already-authorized
  authenticated environment.
- **`NodeProfileKey` looks path-safe but is not a public alias.** Cause: grammar
  does not establish provenance or sensitivity. Fix: preserve the R04.3
  authority and later durable/browser gates exactly.
- **Selection and registration leases have different lifetimes.** Registration
  leases are authority-and-record-bound across unrelated mutations; selection
  leases are authority-and-global-generation-bound. Every successful register
  or retire stales selection leases; select/resolve does not advance generation.
- **Captured hostile callbacks make ordinary JS assumptions unsafe.** Capture
  required constructors/intrinsics at module evaluation, construct Map/WeakMap
  with captured `Reflect.construct`, invoke methods with captured
  `Reflect.apply`, and avoid post-callback prototype dispatch. Pre-module realm
  compromise remains an explicit residual.
- **The A-014 count of 214 content files belongs to contract commit `a961897`.**
  The consolidated checkpoint reports 219 operational text files; historical
  research is quarantined from that gate. Keep the historical and current
  evidence counts distinct.
- **Remote publication is deliberate.** `origin` is the maintainer-authorized
  GitHub repository. The consolidation push is authorized; later pushes need a
  fresh explicit instruction.

## 12. OPEN DECISIONS FOR THE USER

There is no blocking user decision for the accepted R04.3 source slice. When
the user resumes, proceed from section 7 without reopening the locked API,
palette, mark, density, motion, runtime, privacy, or delivery decisions.

Non-blocking external evidence needs remain:

1. **R01 rendered/accessibility evidence environment.** A browser-capable host
   is needed for the eight saved visual conditions, keyboard, screen reader,
   responsive, reduced-motion/transparency, forced-colors, optical, and release
   checks. Continue source-only R04.3 meanwhile.
2. **R02 registry/CI environment.** Registry access is needed for exact
   Vite 8.0.16 installation, complete dependency tree, live audit, and CI
   evidence. Continue source-only R04.3 meanwhile; do not serve cached 8.0.3.
3. **Future provider/durability design.** This is not a current question.
   Prepare a separate contract only after R04.3 source exit. Do not invent a
   production token provider or persistence scheme inside R04.3.

## 13. HONEST ASSESSMENT

The architecture, product research, truth model, security contracts, and cheap
quality harness are unusually thorough and currently clean. The user-visible
product is still early: the production entry is a deliberately unstyled static
fixture, and no authentic adapter, node operation, query workbench, access
workflow, persistence layer, or final product UI exists.

The next useful move is implementation, not more broad brainstorming. R04.3 is
small enough to finish rigorously, but its hostile-callback, weak-identity,
lease-staleness, and private-key-retention requirements make shortcuts risky.
Follow the frozen contract exactly, keep later browser/durability work out, and
do not translate the broad roadmap into an unsupported completion percentage.
