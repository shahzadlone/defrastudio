# Upstream compatibility and bump policy

## 1. Purpose and status

This document defines how DefraStudio discovers, evaluates, tests, documents,
and releases support for newer DefraDB ecosystem revisions. It is a normative
engineering policy, but the automation it describes is planned until the R02
workspace and CI exist.

The goal is not merely to make a dependency update compile. A bump must prove
that the Studio still tells the truth about engine behavior, keeps dangerous
operations behind the correct guards, exposes useful new capabilities, and
does not silently erase or reinterpret an existing workflow.

No broad compatibility claim such as `DefraDB >= x` is valid without tested
evidence. DefraStudio certifies exact combinations of upstream revisions and
runtime envelopes.

## 2. Upstreams in scope

The compatibility combination records at least:

- DefraDB source revision and release identity;
- native Go client/API revision;
- HTTP, GraphQL, SSE and OpenAPI contract fingerprints;
- JS/WASM package and bridge revision;
- C ABI revision when distributed or documented;
- Lens host/runtime revision, supported runtime and ABI fingerprint;
- ACP Core policy/protocol revision;
- SourceHub chain/client/protocol revision and network identity;
- P2P/libp2p-facing contract revisions that change visible behavior;
- supported storage/configuration schema revisions;
- local companion protocol revision;
- DefraStudio adapter and application revisions;
- copied fonts/assets/utilities with provenance-sensitive revisions.

A transitive module becomes a tracked upstream when it can change serialized
data, authorization, identity, query meaning, history, migration execution,
network behavior, public errors, or a user-visible capability.

### 2.1 Current R00 evidence baseline

The planning audit currently targets:

| Upstream | Audited revision |
|---|---|
| DefraDB | `30498038191bd9c4a46e44cfd6a5f25f6ba92c51` (`v1.0.0-17-g304980381`) |
| ACP Core | `v0.8.1` |
| Lens host-go | `v0.11.0` |
| SourceHub Go module | `v0.4.1-0.20260128164915-1bce44032618` |
| Source P2P wrapper | `v0.1.11` |
| Replaced go-libp2p fork | `v0.48.1-0.20260507195519-936d69f6d050` |

This is a source-audited R00 combination, not a runtime-certified release
matrix. The 67-command inventory and current specialist contracts belong to
this exact baseline. Frozen builds, adapter probes, cross-version fixtures and
release evidence remain R02 implementation work.

## 3. Certified combinations

Each release publishes a machine-readable and human-readable compatibility
matrix. One row is a `CertifiedCombination` with:

```text
DefraStudio build
DefraDB revision/build tags
native/HTTP/GraphQL/JS-WASM/C-ABI contract fingerprints
Lens host/runtime/ABI
ACP Core and DAC backend
SourceHub network/client/protocol
storage/config schema
runtime envelope
tested operating systems/browsers
certification status and evidence bundle
known gaps and quarantined capabilities
```

Certification statuses are:

- **Certified** - the required matrix passed and release evidence exists;
- **Provisional** - additive discovery works, but the complete release matrix
  has not passed;
- **Incompatible** - a proved contract or safety conflict blocks support;
- **Unknown** - no trustworthy evidence exists;
- **Quarantined** - connection may be allowed, but named capabilities are
  disabled because their safety or semantics are not proved.

Unknown is never treated as compatible. A node outside the certified matrix
may connect in explicit diagnostic/read-only mode when safe, but mutation
capabilities fail closed until their contracts are proved.

## 4. Compatibility artifacts

R02 must establish generated artifacts for:

- upstream manifest with immutable revisions and checksums;
- CLI command tree and flag/default/help snapshot;
- native public method/type/error inventory;
- GraphQL introspection and generated-schema snapshot;
- HTTP route, method, parameter, header, middleware and error snapshot;
- OpenAPI contract snapshot where authoritative;
- JS/WASM export and bridge-contract snapshot;
- C header/symbol snapshot;
- node option/default/configuration snapshot;
- ACP policy schema, permission, relation and protocol snapshot;
- Lens ABI/export/path/runtime snapshot;
- SourceHub message/query/transaction and network-identity snapshot;
- storage and persisted-configuration migration fixtures;
- capability profile fixture for every runtime envelope;
- semantic sentinel results and performance/security baselines;
- release compatibility report and redacted evidence bundle.

Generated output is reviewed data, not an unquestioned source of truth. Source
code, integration tests and actual runtime probes can override stale comments,
help text or generated descriptions, but the disagreement must be recorded.

## 5. Bump triggers and cadence

Run the full process when any of these occurs:

- selected DefraDB revision changes;
- a tracked module revision changes directly or transitively;
- a node reports an unknown build, capability or schema fingerprint;
- a new CLI command, HTTP route, GraphQL field/directive, JS export or C symbol
  appears;
- a known error, default, permission or side effect changes;
- a security advisory affects a tracked upstream or runtime;
- a storage/configuration format or migration changes;
- SourceHub network/protocol configuration changes;
- a Lens runtime or ABI changes;
- an upstream release claims a relevant bug fix even when signatures do not
  change;
- licensed assets, fonts or brand guidance are refreshed.

Normal dependency automation may open a discovery change, but it may not
merge a tracked ecosystem bump automatically. Security emergencies can
shorten review latency, not semantic, authorization, rollback or provenance
evidence.

## 6. Change classification

Every discovered delta is classified independently:

| Class | Meaning | Default action |
|---|---|---|
| Additive | New optional command/field/capability | Add typed capability and tests; unavailable on older combinations |
| Compatible correction | Same public shape, corrected behavior | Update semantic fixtures, help and caveats before certification |
| Contract change | Type, field, route, flag, default or error changed | Update adapter/schema and prove both sides or raise support floor |
| Removal | Previously supported capability absent | Preserve workspace data; render unavailable with migration guidance |
| Security change | Authorization, identity, secret or trust boundary changed | Threat-model review and negative authorization tests required |
| Persistence change | Stored data/config format changed | Forward, rollback and interrupted-migration tests required |
| Performance change | Bounds or resource profile changed | Re-run large-data and abuse budgets |
| Unknown | Evidence conflicts or is incomplete | Fail closed and quarantine affected mutation paths |

Semver is an input, not proof of classification. Behavioral changes with no
public signature change still require a semantic compatibility decision.

## 7. Bump workflow

### 7.1 Capture the baseline

Before changing a pin:

1. Start from a clean focused worktree.
2. Record current certified combination and all immutable upstream revisions.
3. Re-run the existing contract and semantic snapshots.
4. Preserve the current release evidence and rollback artifact.
5. Confirm the fixture nodes contain only disposable non-user data.

If the old baseline no longer passes, investigate it separately. Do not hide a
pre-existing regression inside the bump.

### 7.2 Update pins only

The first bump commit changes only upstream pins, checksums, generated raw
contract snapshots and required notices. It does not mix product redesign,
unrelated refactoring or opportunistic behavior changes.

Regenerate inventories and produce exact structured diffs. A zero compile
diff does not end discovery.

### 7.3 Perform source-backed triage

For every delta:

1. inspect implementation, public types, integration tests and release notes;
2. identify affected user jobs, adapters, commands and evidence states;
3. classify authorization, reversibility, idempotency and side effects;
4. update the capability map and preservation entry before UI code;
5. add or update a normative requirement and contextual-help topic;
6. decide certified, unavailable, unknown or quarantined behavior per runtime;
7. record any server/API enhancement needed for full support.

Stale comments and documentation are recorded as drift; they are never used to
override proved runtime behavior silently.

### 7.4 Adapt contracts before presentation

Update domain and adapter contracts before components:

- branded identifiers and enums;
- runtime validation schemas;
- capability discovery and unavailable reasons;
- normalized evidence and error unions;
- command safety, reversibility, idempotency and retry declarations;
- generated requests and receipts;
- redaction and diagnostic classifications;
- persisted workspace migrations;
- version-specific help, examples and common-error fixes.

Unknown future fields are preserved in raw views where safe, but never treated
as a known enum or silently discarded during edits.

### 7.5 Prove behavior

Run the mandatory matrix in section 9. Compare old certified, candidate and,
where relevant, mixed-version nodes. Reconcile every result difference.

### 7.6 Review and release

The bump receives an independent source-backed review. P0/P1 findings block
certification. The final focused change records:

- exact revisions and checksums;
- generated contract diff summary;
- capability additions/changes/removals;
- semantic and safety findings;
- storage/config migration and rollback results;
- performance/security deltas;
- runtime/browser/platform matrix;
- updated caveats/help/compatibility row;
- known quarantines and follow-up engine gaps.

Commit conventionally, for example `chore(upstream): certify DefraDB <version>`.
Do not push or publish unless separately authorized.

## 8. Contract-diff watch list

### DefraDB core and clients

Inspect:

- root and `client` command additions, removals, flags, defaults and force
  behavior;
- public Store/Collection methods and HTTP/native semantic differences;
- GraphQL scalars, filters, mutations, directives, introspection and parser
  behavior;
- Explain modes, result envelopes, counters and execution side effects;
- HTTP routes, CORS allowlists, transaction headers, middleware and developer-
  mode checks;
- subscriptions, first-event behavior, selection limits, producer blocking,
  cancellation, close/drain acknowledgement, and iterator return/close bridges;
- document deletion, truncate, purge and Data Import/Export semantics;
- identity/key types, token claims, audiences, expiry and keyring backends;
- node options/defaults, encryption/searchable-encryption and storage formats;
- actions, views, indexes, embeddings, P2P and replication;
- native, HTTP, JS/WASM and C ABI parity.

### History, schema and migrations

Inspect:

- block encoding, CID derivation, Heads/Links meaning and head-store behavior;
- commit query arguments, target types, traversal, limits and auth filtering;
- CRDT merge/delete/signature semantics;
- historical replay, multi-parent behavior, relation time scope and Lens use;
- collection VersionID inputs and node-local overlay fields;
- schema directive grammar, JSON Patch paths and activation behavior;
- version-tree traversal, placeholders and P2P version synchronization;
- Lens module storage, ABI exports, inverse behavior, route selection, runtime
  isolation and read-side cache effects;
- view refresh identity, cache scope, atomicity and freshness evidence.

### ACP Core and SourceHub

Inspect:

- strict policy source schema and expression grammar;
- reserved resources/relations, automatic owner behavior and required
  DefraDB permission labels;
- object registration and public/unregistered behavior;
- Local versus SourceHub DAC configuration and failure identity;
- relationship subject types, wildcard, management and owner operations;
- NAC policy, status values, permissions and enforcement call sites;
- node-identity and NAC bypass behavior;
- SourceHub chain/network identity, signer, authorized account, finality,
  object normalization and reset behavior;
- ACP transaction boundaries, positive caches and P2P trusted-replicator
  behavior;
- public list/get/edit/delete/simulation/explanation coverage.

### Brand and legal inputs

An asset refresh is a provenance bump. Diff hashes, source revision,
first-party ownership or third-party license/permission, color ownership, font
terms and accessibility. It cannot silently replace product tokens or an
approved mark. Source/DefraDB proprietary status is not a blocker under the
maintainer's confirmed ownership.

## 9. Mandatory test matrix

### 9.1 Contract inventory

- CLI tree is complete, uniquely identified and reconciled to graphical jobs.
- Native, HTTP, GraphQL, JS/WASM and C surfaces generate deterministic diffs.
- Unknown enum/field/route responses fail safely and remain diagnosable.
- Capabilities are discovered per node/build/runtime/actor, not inferred from
  version text alone.

### 9.2 Adapter conformance

Run the same normalized operation fixtures against every supported adapter:

- successful result;
- empty/absent result;
- partial data with error;
- unsupported and unknown capability;
- anonymous, denied and protected-not-found;
- timeout, cancellation and outcome unknown;
- stale context and actor/token change;
- malformed/novel response field;
- retryable and non-retryable errors;
- exact generated request and receipt.

Adapter differences remain explicit evidence, not lowest-common-denominator
behavior.

### 9.3 Semantic sentinel suite

At minimum retain fixtures for:

- policy-bound anonymous creation remaining public unless registration occurs;
- Local and SourceHub DAC never silently substituting for each other;
- ACP writes surviving DefraDB transaction rollback;
- NAC enabled/disabled-temporarily/not-configured and authorization gaps;
- permissioned collection index support despite stale contrary comments;
- causal parents versus current tips and composition links;
- causal height never becoming time;
- multi-parent historical replay and current-relation limitations;
- schema global identity versus node-local overlay drift;
- Lens missing-inverse/pass-through, reverse pipeline and hostile runtime input;
- Lens reads that populate transformed cache;
- materialized-view actor-filtered shared cache and partial refresh;
- Run and Explain mutation execution plus inner errors;
- subscriptions without initial snapshot and current selection limitations;
- subscription delivery metadata/cursors, replay/order guarantees, producer
  backpressure, and whether consumer abandonment can strand a reader;
- embedded, HTTP, JS/WASM, and C-ABI close semantics, including whether cleanup
  has a typed local receipt and whether draining remains required after close;
- explicit-transaction subscription semantics; at the audited baseline every
  event is evaluated in a fresh transaction, so transaction-bound subscriptions
  remain unsupported;
- HTTP versus embedded `SaveDocument`/`ExistsDocument` semantics;
- embedding egress, explicit-vector bypass and unused template behavior;
- Data Import/Export omissions, DocID effects and development-mode gating;
- truncate partial/nontransactional behavior and purge/dump endpoint safety;
- browser transaction-header CORS behavior;
- HTTP transaction IDs remain unbound to actor/token context at the audited
  revision; shared or untrusted-node transaction controls stay quarantined
  until a tested upstream binding exists;
- fresh Browser-WASM NAC bootstrap receives the selected owner actor or remains
  unavailable;
- database, Local DAC, and NAC co-persist and recover together through an
  actual virtual-filesystem restart/export/wipe matrix;
- every exported WASM operation performs an observed postcondition rather than
  returning success as a no-op, especially collection-version sync and reset;
- browser P2P remains dial-only/listener-less unless a live certificate-hash
  interop matrix proves otherwise, while established full-duplex sessions stay
  distinct from inbound-dial capability; product controls stay hidden until
  that dial and established-session proof exists;
- JS cancellation/transaction-handle cleanup and long-session boundedness;
- a request abort or timeout never becoming a server-cancellation/rollback
  claim without a typed receipt, and side-effect loss remaining outcome unknown
  until independently verified;
- browser SourceHub bridge revision/capabilities plus actor, authorized account,
  and signer-account alignment;
- NAC `admin -> *` anonymous/full-authority rejection;
- empty replicator scope actor-visible snapshot, configuration-before-connect,
  retry-state labels, and zero-versus-nonzero remaining-scope disconnect
  behavior;
- purge/reset reports success only after exact observable postconditions;
- JS/WASM/native/C ABI capability drift.

A changed sentinel can represent a valid upstream fix, but it must produce a
reviewed contract/caveat update rather than an automatic golden rewrite.

### 9.4 Cross-version and distributed tests

Where the upstream combination permits mixed versions, test:

- old Studio against old certified node;
- candidate Studio against old certified node;
- candidate Studio against candidate node;
- prior Studio against candidate node in diagnostic/read-only mode;
- mixed node peers for schema blocks, Lens availability, P2P data movement,
  access changes and convergence evidence;
- Local DAC node-local behavior and SourceHub shared-authority behavior;
- restart with persisted NAC/config/storage/action state;
- upgrade interrupted at every persisted migration boundary.

If upstream does not support a mixed-version combination, record it as
unsupported instead of forcing a test or implying interoperability.

### 9.5 Product quality

Re-run:

- all unit, property, golden, integration and browser suites;
- keyboard, screen-reader, high-contrast, reduced-motion and 360px workflows;
- light/dark semantic-token and contrast tests;
- large table/history/graph/stream and hostile Lens/module budgets;
- CORS/PNA/TLS, SSRF, path, secret, authz and redaction tests;
- deterministic build, SBOM, licenses, provenance and artifact checks;
- install/upgrade/rollback smoke tests for embedded, hosted direct-connect,
  browser-WASM and local companion envelopes.

## 10. Storage, configuration and rollback

Never test an upstream bump against a user's only data copy.

For every storage/configuration change:

1. create a disposable fixture at the old certified revision;
2. preserve checksum and read-only backup of the fixture;
3. upgrade through the supported path;
4. verify data, history, schema, policies, indexes, views, Lenses and config;
5. interrupt at each migration stage and prove recovery behavior;
6. attempt the documented rollback/downgrade path;
7. if rollback is unsupported, prove safe quarantine/export and state that
   before upgrade;
8. verify the previous DefraStudio artifact can still open or safely
   quarantine its own browser state.

The UI labels node storage migration, Studio browser-state migration and data
schema/Lens migration as separate operations.

## 11. Security, privacy and dependency gates

A bump cannot weaken:

- transport-origin and token-audience checks;
- actor/node/signer/account identity separation;
- DAC/NAC enforcement and unknown-denial handling;
- secret persistence, logging and diagnostic redaction;
- path/URL/SSRF rules for companion, import/export and Lens inputs;
- command confirmation, context revalidation and no-automatic-retry rules;
- response, decompression, stream, graph, WASM and worker budgets;
- request/stream context revalidation, one-owner/one-ingress coordination,
  bounded event admission, drop/gap accounting, and cleanup quarantine;
- dependency licensing, asset authorization, SBOM and provenance.

New externally reachable endpoints begin disabled until their authentication,
authorization, data exposure, resource bounds and intended product workflow
are proved.

## 12. Failure and quarantine policy

When a bump fails:

- keep the previous certified combination available;
- mark the candidate incompatible, unknown or capability-quarantined;
- preserve user workspaces and drafts without executing them;
- show the exact affected capability and safe next action;
- do not silently fall back to a different DAC backend, runtime, node or
  operation;
- do not rewrite golden fixtures merely to make CI green;
- open a focused upstream/adapter issue with redacted evidence;
- remove a caveat only after source and tests prove the underlying limitation
  is gone.

A security-critical upstream can be adopted with affected features
quarantined when that is safer than retaining a vulnerable revision. The
release notes and compatibility matrix must state the reduced capability.

## 13. Support and release policy

Before the first production release, support is exact-revision only. At a
stable release, maintainers may define a wider window only after the same
contract suites prove it. The policy does not promise latest-upstream support
on release day; it promises visible status, reproducible evaluation and no
silent semantic drift.

Each DefraStudio release records:

- preferred certified combination;
- other certified combinations still in support;
- provisional/incompatible/unknown combinations;
- capability quarantines and engine gaps;
- minimum safe upgrade and rollback paths;
- date and revision of the evidence;
- next scheduled compatibility review.

## 14. Agent checklist

An agent performing an ecosystem bump must:

- read this policy plus the affected specialist contracts;
- keep upstream research trees read-only;
- record immutable revisions before making changes;
- create a focused plan that names every changed contract surface;
- update capability and preservation ledgers before UI implementation;
- never assume semver, compilation or generated schemas prove behavior;
- run the mandatory matrix in proportion to the changed surfaces;
- report skipped/unavailable tests as degraded evidence;
- use a fresh independent review for authorization, persistence and migration
  changes;
- update `STUDIO.md`, requirements, caveats, help, compatibility evidence and
  `docs/STATE.md` in the same focused change;
- commit without pushing unless the maintainer separately authorizes it.

## 15. Ownership

- This file owns the bump methodology and certification workflow.
- `STUDIO.md` owns user-visible compatibility behavior and caveats.
- `PRODUCT_REQUIREMENTS.md` owns normative acceptance requirements.
- `DEFRADB_CAPABILITY_MAP.md` owns the current source-backed feature inventory.
- `CLI_PARITY_MATRIX.md` owns exact command coverage for the selected revision.
- Specialist planning files own feature semantics and sentinels.
- `QUALITY_PLAN.md` owns general test/release infrastructure.
- `docs/STATE.md` owns the currently selected upstream baseline and next bump.
- Release artifacts will own generated manifests and evidence once R02 exists.

When sources disagree, record the conflict and preserve unknown state until
runtime/source evidence resolves it. Never choose the most convenient meaning
silently.
