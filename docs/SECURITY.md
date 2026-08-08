# Security policy

## Reporting a vulnerability

Report security concerns privately to the repository maintainer with the
affected revision, reproduction steps, impact, and any suggested mitigation.
Do not publish secrets, private keys, protected documents, or an exploitable
proof in a public issue.

## Supported versions

DefraStudio is in non-production development with source-only R03 and R04.1
complete and open R01 rendered validation and R02 registry-backed
certification. R03.1 is
complete in commit
`d239667`; R03.2's aggregate, A-008 automated evidence, and independent clean
audits pass after correction and replay. R03.3 parameter/build identity now
passes A-009, its 190-test aggregate, and independent API, contract, and
security audits after correction and replay. The R03.4 source-only diagnostic
authority passes 49 new tests, the 37-test focused
domain/behavior/privacy run, and the 239-test aggregate. A-010 and the two
independent post-source audits are CLEAN after two P1 corrections and exact
replay, with no unresolved P0/P1/P2. The bounded R03.5 source-only command
gateway is complete after its exact-tree aggregate and fresh final independent
audits passed. A-011 is PASS with no unresolved P0/P1 or correction-required
P2. No release is supported yet.
R04.1 canonical source-only shell routing is complete under accepted ADR-0008
and A-012 PASS. Its first post-source reviews found one P2 post-capture proxy
reread; the ordering correction, regression, exact replay, and three final
independent review tracks are CLEAN with no unresolved P0/P1 or correction-
required P2.
Security defects in the planning and decision
artifacts, isolated component workbench, domain/application packages, npm
workspace, bounded semantic fixture, lockfile, build/quality tools, or CI
definition should still be reported and corrected before production promotion.

## Current R01/R02/R03 and R04 posture

- The decision pages are static, local-only artifacts. They connect to no node,
  analytics service, font host, or external runtime.
- Draft choices and notes use versioned browser localStorage only. Query text,
  credentials, private keys, and node data are not part of this artifact.
- Generated builder output is escaped or assigned as text, and persisted state
  is normalized against a revisioned model before use.
- Product-looking controls are inert fixtures and state that no request was
  sent.
- Third-party fonts retain their OFL files and hashes; DefraStudio assets are
  repository-authored MIT work.
- The R04.2 fixture is static, intentionally unstyled, and contains no node
  adapter, product command, credential flow, remote asset, or network request.
- The dependency-free R03.1 domain package performs no hashing, storage,
  network, adapter, or command work. It accepts only branded fingerprints in
  protected cache identity, keeps node/actor/credential and DAC/NAC types
  separate, excludes raw sensitive and transaction/schema/temporal object
  values from structural keys, and limits incomplete or untrusted proof to a
  context-bound memory-only scope. Captured snapshots clone/freeze nested
  evidence and only reported/derived node, contract, and authority facts can
  qualify for reusable scope; user-entered endpoint identity stays separately
  keyed input. API/capability revision labels are explicit bounded non-secret
  key values.
- The private R03.2 application package is framework/platform neutral and
  performs no transport, network, cancellation, timer, storage, node, or UI
  work. It accepts only coordinator-minted owner/ingress capabilities, compares
  complete structural context before publication, makes the first terminal
  observation final, never automatically replays side effects, and reports a
  dispatched side effect as outcome unknown after loss, deadline, or local
  stop unless typed evidence proves otherwise. Its stream coordinator owns one
  controller and one ingress per epoch, accounts bounded capacity without
  retaining payloads, discards after revocation, and quarantines owner reuse
  until cleanup is proved by a receipt bound to the exact owner, stream, epoch,
  and close contract. A transport-close observation cannot release a context-
  or native-handle-owned stream, and retry requires proof that the prior epoch
  was cleaned up. Browser-WASM subscriptions and explicit-transaction
  subscriptions remain unavailable rather than receiving a false safety claim.
- One authoritative coordinator pair is owned by each active workspace/runtime
  session; feature-local coordinators are forbidden because they would bypass
  request, transaction, and logical-stream exclusivity. Attempt/epoch history
  and buffer configuration have hard ceilings, and authority rotates only at a
  quiescent boundary. Transaction ownership uses trusted observed node identity
  plus transaction fingerprint across endpoint aliases. Receipt evidence is a
  canonical SHA-256 correlation digest, never an echoed URL, header, bearer
  value, body, or error string.
- R03.3 treats `parseParamsHash` as representation validation only. The completed
  contract requires a conformance-gated SHA-256 port and an opaque, context-
  bound identity over a bounded immutable canonical snapshot before request,
  stream, or query-key admission. Plain parameter hashes remain linkable and
  non-export-safe. Studio source/build identity remains separate from node
  build evidence, compatibility certification, artifact checksums, signatures,
  and external attestations. No production crypto provider or metadata injector
  is authorized by the source-only slice.
- The R03.5 source-only gateway now owns a fixed seven-row proof catalog,
  current-context/deployment/capability authorities, one session-local command-
  resource index, current-publication parameter binding, exact protected
  application-intent review, acknowledgement/cancellation, one-shot adapter-
  preparation sealing, and bounded safe preparation receipts. R03.2 request
  admission now requires an authentic coordinator-bound classification grant;
  the gateway can seal only fixed-catalog non-read grants and exposes no
  admission path. Terminal command records retain only their safe receipt, not
  protected context, intent, target, or parameters. This source performs no
  wire materialization, admission, dispatch, external observation, adapter,
  network, process, filesystem, keyring, storage, timer, node, or UI behavior.
  Its 170/170 focused matrix, 340/340 native aggregate, canonical
  `npm run check`, and fresh final API/contract, security, and corrected
  evidence/documentation audits pass with no unresolved P0/P1 or correction-
  required P2.
- Accepted R04.1 is a pure source-only route grammar. It accepts an application-
  mount-relative pathname, a syntactically valid local `NodeProfileKey`, one of
  eight fixed workspace identifiers, and a bounded local profile-directory
  snapshot. It has no dedicated endpoint, actor, token, transaction, query,
  variable, policy, document, DocID, CID, peer ID, protected-evidence, or R03-
  authority field, but the local-key grammar alone cannot prove that key content
  is non-secret or sink-safe. It performs no browser history, storage, adapter,
  network, node, command, request, diagnostic, DOM, or presentation work.
  Invalid input receives a fixed non-echoing reason and never redirects to a
  plausible workspace. Browser use remains blocked on future owner-issued
  public-alias provenance. The bounded implementation and post-source evidence
  are complete; no browser/history sink or broader R04 behavior is authorized.
- The R01 component workbench builds separately into
  `dist/component-workbench`, is visibly candidate-only and no-indexed, uses a
  local-only CSP and illustrative fixtures, and contains no adapter, request,
  credential, or node/network call. It is not imported by the production entry.
- The lockfile pins React/React DOM 19.2.6 and patched Vite 8.0.16. A
  registry-backed `npm ci --ignore-scripts`, complete `npm ls --all`, and live
  `npm audit --audit-level=high` remain pending because the managed shell cannot
  resolve the registry. Cache-available Vite 8.0.3 was used only for a
  non-server build probe; its development or preview server must never be
  started.

## Current R01/R02/R03 and accepted R04.1 threat model

Assets:

- maintainer choices and notes;
- exact source/provenance records;
- integrity of downloaded Markdown/JSON and brand assets;
- integrity of candidate assets and their provenance;
- integrity and isolation of both static build outputs;
- integrity of the npm lockfile and quality evidence;
- confidentiality and lifecycle of captured canonical parameter snapshots;
- integrity of parameter identities and self-reported Studio build metadata;
- integrity and bounded lifetime of command publications, protected intent,
  command resources, request-classification grants, preparation leases, and
  safe preparation receipts;
- raw endpoints, identities, credentials, transaction/schema/temporal IDs, and
  protected results at future context/cache boundaries; and
- integrity and privacy of the proposed canonical route and bounded local
  profile-directory resolution boundary.

Trust boundaries:

- browser localStorage into the normalized decision model;
- form/user input into generated policy/schema source;
- local static files into the page;
- clipboard and download APIs out of the page;
- package registry input into the reviewed lockfile and installed dependency
  tree;
- untrusted adapter/user data entering branded R03 parser boundaries;
- context identity entering future query caches through the R03 structural key;
- future normalized request/stream observations entering opaque R03.2 ingress
  boundaries;
- future adapter cleanup receipts releasing a quarantined stream owner;
- inert normalized values entering the bounded canonicalizer;
- disposable protected parameter bytes entering a future asynchronous SHA-256
  provider;
- compile-time/generated metadata entering the Studio build resolver;
- current-context, deployment-policy, and whole-capability publications entering
  the command gateway;
- exact parameter ownership moving from the R03.3 authority into one opaque
  R03.5 adapter-preparation lease; and
- hostile path, route-object, and directory input entering the accepted R04.1
  parser/serializer/resolver boundary.

`attestSafeMessage` is deliberately not a redactor. It validates the shape of a
message only after a trusted adapter/diagnostic boundary has removed credentials
and protected values. A shape-valid message can still contain a bearer token,
identity, endpoint, query, or other protected value. It grants no diagnostic
issuance, retention, display, copy, or export authority. The completed R03.4
redaction and diagnostic-manifest implementation remains governed by the
normative threat model below.

Abuse and failure cases:

- corrupt or stale localStorage;
- crafted names/strings attempting HTML or source injection;
- storage quota or privacy-mode failure hidden from the user;
- downloaded output falsely implying submission or production approval;
- a fixture accidentally becoming interactive;
- candidate code or assets entering the production entry without promotion;
- stale or substituted dependencies being mistaken for the locked graph;
- stale/forged leases, duplicate terminal observations, or old-context payloads
  attempting to publish into a current request/stream owner;
- local detach or client abort being misreported as server cancellation or
  rollback; and
- abandoned, overflowing, or unsuccessfully closed streams leaking protected
  payloads or freeing an owner before cleanup proof;
- accessors/proxies or depth/width/byte bombs abusing parameter reflection;
- a hash provider mutating, retaining, hanging on, or failing protected bytes;
- forged, copied, released, cross-authority, or wrong-context parameter
  identities entering request/stream/query-key ownership;
- forged or incomplete self-reported build metadata appearing authoritative;
- forged/cross-coordinator classification grants, stale authority publications,
  copied command leases, direct request admission, resource-claim splitting,
  or fallible work after parameter transfer bypassing command review; and
- active command records retaining protected intent after terminal transition
  or reporting released bytes while protected command state remains reachable;
- malformed, encoded, ambiguous, full-URL, query, or fragment input being
  normalized into a plausible workspace;
- invalid-route or serialization failures reflecting rejected endpoint, token,
  actor, query, policy, document, or other protected sentinels;
- forged/accessor/live-object directory snapshots causing profile existence to
  be inferred or input to be retained after capture;
- presentation code importing R03 authority-bearing application APIs through a
  broad package-root exception before a narrow composition boundary is audited.

Mitigations:

- revision normalization and invalidation;
- HTML escaping and text-only generated-source sinks;
- visible plus announced storage errors and local-only disclosures;
- inert fixture boundaries and no network adapter;
- separate candidate build/import boundaries, local CSP, and no-index metadata;
- incomplete exports remain labeled draft feedback;
- exact dependency pins, lifecycle-script suppression during canonical install,
  lockfile license/runtime checks, and a fail-closed exact-install gate before
  any development server is used;
- opaque coordinator-minted capabilities, synchronous context/owner revocation,
  closed immutable effects, first-terminal settlement, no side-effect replay,
  bounded payload-free capacity accounting, drop/gap records, and cleanup
  quarantine;
- inert-value grammar, incremental hard budgets, synchronous in-flight capacity
  reservations, disposable provider copies, post-await mutation checks, and
  generation/revocation guards around parameter preparation;
- opaque authority-bound parameter capabilities instead of caller digests;
- exact closed build metadata with explicit dirty/unavailable/toolchain gaps and
  a structural completeness result that never authorizes release;
- private issuer-bound request grants, permanent coordinator/parameter-authority
  gateway registration, invalidate-before-visible authority replacement,
  pre-transfer fallible grant preparation, one-shot snapshot transfer, shared
  resource/byte ownership, closed public failure unions, and safe-only terminal
  receipt retention; and
- explicit unavailable states where the audited runtime cannot prove stream
  close/drain ownership;
- for accepted R04.1, an ASCII-only non-decoding canonical grammar, exact fixed
  vocabularies, non-echoing failures, shallow descriptor validation, detached
  frozen outputs, strict path/directory bounds, no fallback redirect, no ambient
  state or explicit callback, one-capture/no-reread reflection, Set/linear key
  membership, no presentation import, and a deterministic synthetic golden
  fixture.

Residual risk:

- `NodeProfileKey` is a syntax brand, not content provenance. R04.1 can accept
  and serialize a protected-looking string that matches the grammar, so its
  output is not browser/history/log-sink-safe. The first browser-navigation
  slice must obtain an immutable, non-user-authored public alias that encodes
  no protected input from a separately reviewed profile owner before
  navigation serialization. A fixture facade that keeps paths and keys outside
  React does not satisfy or consume that gate.
- JavaScript cannot reliably identify a transparent `Proxy`. Prototype and own-
  descriptor capture may execute arbitrary traps, allocate before caps apply,
  mutate unrelated caller state, reenter, throw, or never return. R04.1 can
  contain thrown reflection and owns no mutable global/authority state to
  corrupt, but trap time, side effects, allocation, and nontermination remain
  outside its bound. Truly untrusted cross-realm input needs a bounded-byte
  decoder or worker gate.
- Browsers, proxies, or servers can normalize backslashes/dot segments before
  R04.1 receives a pathname. The first browser-navigation and server-fallback
  slice must prove raw URL canonicalization; source-only parser or semantic
  server-render tests cannot establish end-to-end URL spelling.

### Accepted R04.2 fixture-shell boundary

R04.2 is governed by
[`R04_FIXTURE_SHELL.md`](planning/R04_FIXTURE_SHELL.md) and accepted ADR-0009.
A-013's contract/API, security/privacy/boundary, and evidence/accessibility
pre-source reviews are CLEAN after one corrected semantic P2. Bounded source
implementation and automated source-exit controls pass. Three final corrected-
tree post-source reviews are CLEAN with no unresolved P0/P1/P2; A-013 is PASS.

Protected assets at this seam are:

- R04.1 paths, profile keys, directory snapshots, routes, and resolutions;
- presentation-accessible package imports and any authority they expose;
- DOM text, accessible names, titles, IDs, datasets, and hidden content;
- synthetic-versus-observed truth; and
- future browser, profile, context, adapter, and command seams.

Required controls are:

- one exact `@defrastudio/application/fixture-shell` subpath and continued
  rejection of the authority-heavy package root and all other subpaths;
- two primitive closed inputs with scenario-before-workspace validation and no
  coercion, reflection, callback, or rejected-input echo; scenario/workspace
  strings are capped at 30/10 code units before bounded linear membership;
- module-private synthetic paths/keys/directories and exact R04.1 invariant
  checks before a projection is returned; every private resolver object is
  recursively frozen inert ordinary data with no accessor/proxy/function/
  mutable alias;
- a detached recursively frozen projection containing fixed fixture
  provenance,
  closed state/reason/workspace vocabularies, and no path, key, route,
  directory, caller value, protected identifier, or R03 object;
- permanent visible fixed copy that states the view is illustrative, no node is
  connected or contacted, and no request or command is sent;
- fixed accessible names, exact context/message copy, and one static visible
  state body; and
- no browser URL/history/storage, adapter, transport, node, command, diagnostic,
  interaction/hook, production styling, or candidate-workbench path.

The implemented presentation imports only the fixture-shell subpath, while the
facade reaches the syntactic profile-key parser through the separately tested
`@defrastudio/domain/node-profile-key` entry. This prevents the domain package
root's unrelated R03 catalogs from entering the Studio bundle. Distribution
validation also rejects four representative R03 lifecycle/build/parameter
catalog fragments so a later import broadening fails the build gate.

An unexpected internal scenario/resolver mismatch is
`fixture-contract-violation`; it never falls back to landing or Overview. A
package-internal pure projection seam makes that branch testable without
exporting a resolver or callback to Studio. Production is static Overview plus
non-interactive workspace text and owns no handler, hook, or mutable state.

Synthetic keys and paths are deliberately non-secret implementation literals
and may be inspectable in bundled JavaScript. Their protection is exclusion
from package exports, results, React values, user-visible/accessible sinks,
logs, diagnostics, and goldens—not obfuscation or bundle confidentiality.

Static semantic server-render evidence does not establish browser mounting,
keyboard/focus behavior, screen-reader output, touch targets, 360px/zoom,
contrast/themes, forced colors, reduced motion, popstate, refresh, or raw URL
canonicalization. Those remain later live-evidence gates.

### Accepted R04.3 local profile-reference authority (pre-source PASS)

This section is the accepted threat model for the next bounded slice only.
ADR-0010 is accepted and A-014's pre-source gate is PASS after three clean
independent final exact-tree reviews and the canonical repository gate. It is
not an implementation, browser-sink approval, or completion claim: R04.2
remains the latest implemented R04 boundary and R04.3 source has not started.

The accepted `LocalProfileReferenceAuthority` is a source-only,
framework/platform-neutral application-root authority. It must own a private
bijection between protected `NodeProfileKey` values and runtime aliases with the
exact form `p1_` followed by 32 lowercase hexadecimal characters. Alias
candidates come from one synchronous no-argument source and are untrusted until
the authority validates their exact canonical form and absence from both the
active mapping and the tombstone set. The candidate source receives no profile
key, label, endpoint, identity, credential, state snapshot, callback argument,
or derived value. The authority never hashes, encodes, truncates, transforms, or
otherwise derives an alias from protected profile input.

The accepted fixed resource envelope is:

- at most 256 active registrations;
- at most 4,096 successful lifetime registrations, including retired entries
  retained as tombstones; and
- at most eight candidate attempts for one registration.

Capacity, lifetime, and candidate-attempt exhaustion fail closed.
There is no eviction, overwrite, alias reassignment, tombstone compaction,
fallback candidate, caller-selected alias, or automatic authority recreation.
Every successful registration or retirement advances the authority mutation
generation. Selection and repeated resolution do not advance it; disposal
invalidates terminally before discarding generation state.
Registration leases are issuing-authority and record-bound across unrelated
mutations. Selection leases are issuing-authority and captured-generation-
bound. Copied fields, forged objects, cross-authority objects, prior-generation
selection leases, retired registrations, and disposed-authority leases reject.
Key-redacted projections, failures, and inspection snapshots never expose the
protected side of the bijection. The separately trusted `resolve` success is
the only result allowed to contain the current active private key.

Protected assets and trust boundaries for this contract are:

- the protected profile key and the private key-to-alias/alias-to-key
  correspondence;
- active registrations, tombstones, capacity counters, mutation generation,
  and authority lifecycle;
- the distinction between an untrusted string, a syntactically canonical
  candidate, and an authority-authentic runtime lease;
- candidate-source code entering the authority synchronously with no arguments;
  and
- future presentation, persistence, browser, context, adapter, and diagnostic
  consumers, none of which is authorized by this slice.

Required controls and negative evidence are:

| Abuse or failure | Proposed control and required negative evidence |
|---|---|
| Candidate source attempts to learn or encode protected input | Invoke it with zero arguments and no authority-supplied receiver carrying authority state; record its arguments in tests and prove that supplied profile key/label/endpoint/identity/credential sentinels never reach it, an alias, a key-redacted result, a failure, JSON, or the golden fixture. The trusted `resolve` success intentionally returns the active key. A source may still close over or bind ambient data and encode a 32-hex value; aliases remain potentially sensitive and sink-forbidden until provider certification. |
| Candidate source throws, reenters, returns a malformed value, or produces collisions | Treat the source as hostile, guard synchronous reentrancy, validate an exact primitive canonical candidate before mutation, contain throws, cap work at eight attempts, and prove exact atomic rollback with fixed non-echoing failures. A source that never returns remains a residual outside source-level time bounds. |
| Candidate source poisons global constructors or shared prototypes, then waits for a later key | Capture required constructors and intrinsic operations once at module evaluation; create Map/WeakMap instances through captured `Reflect.construct`, invoke ordinary captured methods through captured `Reflect.apply`, validate keys/tokens with captured code-unit operations, and never dispatch authority work through mutable prototypes after a source runs. Adversarial tests replace Map/WeakMap/String/Array/Object/Reflect-facing globals and prototypes, observe no later key, and prove unchanged authority-owned fields after restoring the realm. A realm compromised before module evaluation remains a platform-bootstrap residual. |
| One alias maps to two profiles or one profile receives two active aliases | Commit both directions atomically only after every check; assert the private bijection after each successful registration or retirement and every hostile failure. Duplicate keys and active or tombstoned aliases reject without partial state. |
| Delete/recreate produces an ABA substitution or authority-managed state retains a retired private key | Retirement removes the active correspondence and raw key from every authority-managed map, record, and lease-metadata value; records only its numeric record ID and alias permanently within the bounded authority lineage; advances the mutation generation; and invalidates old selection leases. The alias cannot be assigned to the same or another key. A caller-provided source may independently retain ambient or bound data, which remains an explicit provider residual. |
| Caller forges, copies, reflects, or crosses authority boundaries with a lease | Keep runtime authenticity and authority/record-or-generation association in module-private identity tables. Lease metadata contains only numeric record identity and, for selection, generation; never the private key. Exact-looking structural objects, prototypes, subclasses, accessors, proxies, symbols, and leases from another authority reject without echo. |
| Active or lifetime capacity is used for denial of service | Enforce the exact 256-active and 4,096-lifetime limits before candidate-source invocation where possible, bound collision attempts, retain no rejected caller input, and return one fixed capacity failure without eviction or destructive recovery. |
| Caller retains every historical lease | Strongly cache at most one selection lease per active record (256 total) and reuse it within one generation. Across at most 8,192 registration/retirement generations, selection weak identity metadata is bounded by 2,097,152 caller-retained identities; at most 4,096 registration leases make the conservative total 2,101,248. Both weak tables contain only numeric record ID and optional generation. Static review proves weak-only historical retention and stale strong-cache replacement. This is a trusted-application residual because Studio and untrusted presentation cannot import the authority. |
| Mutation races with candidate generation or disposal | Candidate generation is synchronous and guarded against reentrancy; commit is one mutation step after validation. Disposal synchronously marks the authority unusable, invalidates all leases, drops private mappings, tombstones, and counters from reachable authority state, and makes every later operation fail closed. JavaScript memory erasure is not claimed. |
| Runtime alias is mistaken for authorization, non-secret data, or durable navigation state | Label every projection runtime-only and browser-forbidden. Treat the alias as potentially sensitive until its provider is certified. An alias proves no node, actor, endpoint, credential, capability, authorization, connection, health, persistence, secrecy, or safe-sink fact and is never accepted as an authentication capability. |

All failures, projections, and inspection snapshots must be closed, bounded,
detached, recursively frozen, and non-echoing. Capability-bearing success
results are closed and frozen but not described as detached: creation returns
an authority that privately owns the candidate source, while registration and
selection return authority-bound leases. None exposes a callback field. A
selection result never returns a raw profile key or mutable map. The trusted
`resolve` success is closed and frozen but intentionally returns the currently
resolved private key, so it is not a key-redacted projection and remains
forbidden from every presentation, diagnostic, persistence, and browser sink.
Even a valid authority-issued runtime alias remains forbidden from URL,
pathname, History API, link, redirect, referrer, log, diagnostic, export,
clipboard, storage, or React/presentation sinks. Source tests can prove runtime
ownership and absence of protected derivation, but cannot prove durability,
cross-authority uniqueness, production entropy quality, or browser safety.

The accepted slice explicitly contains no real candidate provider, persistence
codec or backend, local/session storage, IndexedDB, cookie, vault, browser URL or
history integration, React/DOM import, presentation subpath, R03 context/request/
stream/command/diagnostic authority, adapter, network, node, process, filesystem,
clock, timer, worker, analytics, production styling, or external effect. Test-
only deterministic and adversarial candidate sources do not authorize a runtime
provider.

Residual risks remain deliberately open:

- a malicious or defective candidate source can correlate issuance timing,
  choose predictable aliases, encode ambient data as 32 hexadecimal
  characters, force collisions, exhaust the eight attempts, throw, mutate
  unrelated state, or never return; zero-argument invocation keeps authority-
  supplied protected inputs away from it but does not establish secrecy,
  quality, availability, isolation, or non-retention;
- candidate-source mutation can still damage unrelated code in the same realm.
  The authority captures pristine intrinsics at module evaluation and remains
  internally deterministic after later poisoning, but it cannot repair a realm
  compromised before module load or restore unrelated application state;
- independent authorities can issue the same alias string. Private authority-
  bound leases stop cross-authority use in memory, but only a later durable directory
  lineage and collision/migration contract can establish the namespace used by
  browser navigation;
- restart or authority recreation loses runtime mappings and tombstones. No
  runtime alias is a stable deep link, and recreating an authority must never be
  described as recovery or continuity; and
- dropping references on disposal cannot prove physical erasure of JavaScript
  strings or values retained by hostile caller/provider code.

Later work must remain sequenced behind separate gates: first certify a real
local candidate provider; then define a versioned, bounded, atomic profile-
directory persistence and migration/quarantine contract that protects private
mapping data and tombstones; then mint a distinct durable-public-reference
publication only after successful commit and reload validation. Only that later
publication may be considered by a browser-navigation contract, which must also
prove raw browser/server canonicalization, History API failure and back/forward/
refresh behavior, and synchronous protected-context invalidation. Mounted React
interaction and its StrictMode, keyboard, focus, touch, responsive, and
accessibility evidence follow separately. Authentic context publication,
capability negotiation, adapters, and node I/O remain later gates and can never
be inferred from profile membership or an alias.

### General residual risks

- The managed environment cannot complete live browser, screen-reader,
  200-percent-zoom, or Windows forced-colors verification and cannot bind the
  local preview socket. These are explicit R01 gates in
  `TESTING_CHECKLIST.md`; they are not treated as passed.
- The same environment cannot complete the registry-backed exact install or
  live advisory audit. Cached or source-only results are not release security
  evidence; the exact pending commands are recorded in
  `planning/DEPENDENCY_REGISTER.md`.
- A future hashing provider can retain or indefinitely hold the disposable bytes
  it receives. R03.3 bounds authority state and prevents late minting, but
  provider timeout/isolation and non-retention proof belong to its infrastructure
  implementation gate.
- Canonical parameter snapshots remain in authority-owned memory until explicit
  identity/context release or authority disposal. A context-revoked preparation
  remains capacity-charged until its non-cancellable digest settles; disposal
  clears local accounting but cannot erase bytes retained by an asynchronous
  continuation or provider.
- R03.3 request/stream admission retains only a verified correlation hash. A
  post-admission identity release does not alter the immutable coordination
  record, but the hash cannot authorize or reconstruct a dispatch. R03.5 now
  accepts only a current-publication-bound wrapper and atomically moves its
  still-live one-shot authority snapshot into a non-dispatchable adapter-
  preparation lease; a later adapter gate owns wire materialization, admission
  and dispatch. Stream reconnect is not parameter re-dispatch.
- A hostile JavaScript `Proxy` can run or never return from a reflection trap.
  The source-only canonicalizer, request/stream capture, and build-metadata
  parser catch completed reflection failures, but no synchronous library can
  preempt a non-terminating trap. Future adapters must decode bounded bytes into
  inert data before invoking these boundaries, and a worker/isolation budget is
  required before hostile live objects are admitted.
- Source and compatibility discriminators are captured separately from their
  final exact build-metadata records. A hostile `Proxy` can therefore present
  non-atomic self-reported observations even though outputs remain sanitized and
  release authorization never follows from this metadata. The production
  metadata adapter must capture one inert record once before validation.
- Later request/stream lifecycle methods consume typed, Studio-issued current
  contexts and can throw a fixed `TypeError` for a runtime-forged object. Future
  adapter boundaries must normalize current context once and R03.4 diagnostics
  must map any rejected runtime shape without echoing caller content.
- Any failed, malformed, mutating, or aliased digest response permanently
  invalidates that SHA-256 service instance. Recovery is explicit construction
  and conformance of a new provider-backed service; no failed service is silently
  retried or downgraded.
- A build-metadata provider may also fail to settle. The source-only resolver
  deliberately owns no clock or cancellation primitive; production metadata
  injection requires an infrastructure timeout/isolation gate before it is
  trusted as observed build evidence.

## R03.4 normative redaction and diagnostics threat model

Status: PASS. This section constrains the completed R03.4 source-only
implementation. The authority, automated evidence, A-010 ledger, and both
independent post-source audits are clean after correction and exact replay.
The ADR, implementation contract, this threat model, and A-010 in
`TESTING_CHECKLIST.md` require an independent clean contract/security audit
before source work. The completed implementation requires a second independent
clean audit after correction and exact-tree replay.

### Security objective and authority boundary

R03.4 may derive bounded support evidence from authentic R03 state without
copying that state into a generic log. Safety comes from schema-first projection
and omission, not from attempting to scrub an arbitrary serialized object or
caller-supplied string. The domain layer owns finite, revisioned diagnostic
meaning. The application layer owns the sole diagnostic-event authority,
session-local aliases, retention/drop accounting, and pure manifest-preview
assembly. Later adapters may normalize external observations; later
infrastructure may provide clocks, keyed pseudonyms, protected persistence, or
sinks only under separate gates.

Diagnostic output is evidence, never control. It cannot authorize a request,
dispatch, retry, replay, cache hit, stream-owner release, cleanup receipt,
prepared-parameter consumption, compatibility claim, or release decision. It
must preserve unavailable, unknown, partial, stale, cancelled, suppressed,
dropped, gapped, and outcome-unknown states and must never strengthen one of
them to success.

### Protected assets and classification

The following secrets are absolutely forbidden from diagnostic inputs retained
by the authority and from every event, message, alias, counter, hash, preview,
manifest, error, fixture, and test snapshot:

- access, bearer, refresh, and API tokens;
- authorization and proxy-authorization headers, cookies, and session secrets;
- passwords and passphrases;
- private keys, seeds, and mnemonic material; and
- signer or vault material, decrypted keys, and equivalent recovery material.

No debug, review, opt-in, hash-only, test, failure, or local-only exception
exists for that list. A fixed marker may report only that protected detail is
unavailable; it must not encode the value or its length.

The following values are protected and review-required rather than safe by
default: raw endpoints; actor, node, document, transaction, schema, temporal,
request, stream, operation, and credential identifiers; queries and variables;
policies; schema/document values; raw errors, causes, stacks, logs, and paths;
exact timestamps; fingerprints, digests, evidence references, context/query
keys, and other stable correlators. R03.4 either omits them or projects only a
closed category, availability state, or approved bucket. It implements no
opt-in raw inclusion, raw-detail retention, reveal, copy, or export path.

`SafeMessage`, `ErrorCode`, `OperationId`, request/stream IDs, fingerprints,
digests, and evidence references are grammar- or integrity-valid values, not
redacted values. Plain hashing is linkable and must never be used as anonymity,
a pseudonym, an export alias, or a replacement for omission.

### Closed event and message model

Every issued event must be one member of a versioned closed union. Each variant
has an exact allowlist of fixed event name, source category, actor kind, runtime
category, result/severity state, evidence-gap code, message template ID,
duration/count/byte bucket, and safe lifecycle projection. Arbitrary event
names, user text, free-form tags/maps, generic `unknown` payloads, error-object
serialization, logger facades, printf-style formatting, and caller-created
diagnostic messages are forbidden.

Controlled message text is issued only through a fixed revisioned template
catalog. `attestSafeMessage` may remain an internal final shape assertion for
catalog text, but it cannot mint safe content from a caller string and must not
be exposed as a diagnostic authority. Runtime rejection returns a fixed typed
result or catalog message and never echoes the rejected value, property name,
getter error, stack, or object description.

Required safe projections are limited as follows:

- request and stream events expose audited finite lifecycle, ownership,
  cancellation, close, retry, gap/drop, and outcome states without IDs,
  payloads, cleanup references, snapshots, or structural keys;
- parameter events expose only preparation result and bucketed active/retained
  utilization; pending provider work is `unobserved`, never zero or absent;
- build events expose product-version availability, artifact kind, channel,
  contract, and structural-gap categories, without exact version text, source
  revision, fingerprint, toolchain detail, checksum, signature, or attestation;
  the current semantic-version parser proves shape rather than safe catalog
  membership; and
- a captured actor projects only `anonymous`, `identified`, or `unresolved`
  kind. Parameter failures without valid captured context and build-resolution
  events use fixed unavailable-context states rather than caller replacement.
  Runtime evidence is known only when captured from authentic context. A
  supplied occurrence instant is validated and discarded before retention;
  only `known-withheld` or `unavailable` remains. R03.4 owns no clock.

### Authenticity, hostile input, and non-echoing failure

The authority accepts lifecycle projections only from authentic R03
coordinators, capabilities, context objects, parameter authorities, and build
identities. Structural resemblance, a cast, a branded string, or a copied
digest is insufficient. It reads only the exact approved properties from exact
own data descriptors and never traverses or serializes an arbitrary input graph.

Authentic request/stream coordinator inspection never calls a dynamically read
instance method. Each owning module captures its original snapshot intrinsic
and invokes it only after private instance membership and exact base-prototype
proof. Own-method overrides, subclasses/alternate prototypes, proxies, and
later prototype-method replacement cannot manufacture lifecycle evidence.

Nulls, primitives, extras, missing fields, symbols, non-enumerables, accessors,
throwing getters, proxies, cycles, deep/wide values, malformed Unicode,
controls/bidi/line separators, and overlong values fail closed with bounded,
fixed, non-echoing results. Validation and size calculation occur before a
sequence number, alias, byte reservation, counter, or event slot is consumed.
Invalid, inauthentic, malformed, and oversize input changes no authority state;
only a fully validated candidate later blocked by reserve/event/byte capacity
may increment its dedicated saturating loss counter. No source-derived counter
label or recursive event is allowed. A hostile JavaScript proxy can still fail
to return from a synchronous trap; future adapters must decode bounded bytes
into inert records and use an isolation budget before live hostile objects can
cross this boundary.

### Correlation, retention, and disposal

Internal correlation uses opaque sequential aliases scoped to one authority
and minted only from authentic object identity. It does not derive from
operation IDs, endpoints, actor identities, context keys or revisions,
parameter hashes, build fingerprints, evidence references, or any other stable
value. The same authentic object remains coherent within one authority and
different objects in that authority remain distinct. A separate authority may
reuse an ordinal spelling, but its aliases belong to another enclosing scope;
equal spellings never prove equal source identity. Version 1 claims no cross-
session anonymity or resistance to inference from event order/content.

Node pseudonyms are unavailable in diagnostic version 1. They require a later
keyed, per-session pseudonym service and key-lifecycle threat model. An unkeyed
or plain-hash fallback is forbidden. Disposing the diagnostic authority clears
retained events, aliases, counters, capacity state, and any other locally held
diagnostic state and prevents further issuance.

The implementation contract must select finite per-event, retained-event,
retained-byte, alias-table, manifest, and hard construction ceilings before
source work. Terminal/critical evidence has reserved capacity. Capacity loss
uses persistent bounded counters; manifest truncation uses only its returned
manifest-local count. Neither recursively emits a diagnostic event. Malformed
and oversize rejection is reported only to the caller and leaves no retained
history. The authority
stores only already-projected safe events; it never stores raw source objects
for later redaction.

### Manifest preview and export non-linkability

A diagnostic manifest is assembled from safe retained events only. Each preview
creates a fresh export scope and replaces session-local context/correlation
aliases with new export-local aliases. It omits exact occurrence times and
stable/linkable metadata by default and reports the event schema and policy
revision, retained/included/truncated event counts, bounded capacity-loss and
gapped-event counts, the privacy-omission posture, and every applied
transformation. The returned JSON tree is deterministic for its
approved inputs, detached, deeply immutable, and exactly the tree later copy
and download actions would have to present for review.

R03.4 performs no copy or download. It also owns no console, analytics,
telemetry transport, file, clipboard, browser storage, database, filesystem,
network, crypto, timer, worker, adapter, node, command, or UI behavior. The
analytics path is absent, not merely disabled. Sinks, protected raw details,
actual export, persistence, and keyed pseudonyms require their own later threat
models and acceptance gates.

### Required adversarial proof and audit gates

A-010 must prove exact closed-union and template behavior; every evidence and
bucket edge; immutable deterministic outputs; authentic-object checks; local
alias isolation/reuse/disposal; fresh export re-aliasing; finite retention and
critical-reserve behavior; and fixed non-echoing rejection before any authority
state is consumed. Its privacy corpus must place every absolute secret and
protected sentinel in every candidate field, nested value, error cause,
identifier, hash/key, accessor/proxy trap, and lifecycle/build source, then
prove absence from memory snapshots, events, errors, aliases, hashes, and final
JSON. Shape-valid `SafeMessage` and identifier/hash values must be included as
negative redaction controls.

The pre-source independent audit must be CLEAN with no unresolved P0/P1 before
implementation begins. The post-implementation independent API/contract and
security audits must independently reach the same verdict after corrections and
the focused plus full aggregate have been replayed on the exact final tree.
Taxonomy, schema, message, bucket, correlation, or manifest-policy changes
require an explicit revision bump and renewed golden/privacy review. Neither
audit closes R01 rendered evidence, R02 registry-backed certification, adapters,
persistence, sinks, node behavior, or production UI. It did not authorize the
separately gated R03.5 source implementation described below.

Current automated evidence: the implementation contributes 49 new tests; the
focused domain/behavior/privacy target passes 37/37, and the canonical
aggregate passes 239/239 with 181 text files, 218 local links, and deterministic
15-file output across two targets.
The implementation adds no adapter, UI, sink, clock, network, or storage
behavior. The pre-source review is CLEAN. The independent post-source
implementation/contract and security/privacy re-review verdicts are CLEAN with
no unresolved P0/P1/P2. The two identified P1 findings are corrected and the
exact replay passes. The aggregate also passes 35 production/import boundary
checks across three workspaces.

## R03.5 normative command-gateway threat model

Status: PASS. The clean independent pre-source gate passed on 2026-08-04, and
the bounded source implementation completed its exact-tree exit gate on
2026-08-08. A-011 is PASS.

### Security objective and non-claim

R03.5 must ensure that no stale, forged, unreviewed, caller-reclassified,
replayed, wrong-authority, wrong-capability, or wrong-context command can obtain
or seal a second adapter-preparation lease. A successful local seal moves the
exact application intent into one opaque, non-dispatchable capability. R03.5
cannot materialize a wire request, admit or dispatch an R03.2 request, yield
executable parameters, accept an observation, or mint a final command result.
Raw R03.3 identities are not command-stage authority; only a gateway-minted
binding created under the exact current publication can stage.

R03.5 performs no network, node, process, filesystem, keyring, storage, timer,
UI, or other external effect. It establishes Studio eligibility, not DefraDB
DAC/NAC authorization, human presence, external execution, backend acceptance,
or verified success. Same-realm brands and WeakMaps prevent structural forgery
and accidental cross-authority use; they do not contain XSS or compromised
bundled code.

The complete normative behavior is
[`planning/R03_COMMAND_GATEWAY.md`](planning/R03_COMMAND_GATEWAY.md), with
acceptance evidence owned by A-011.

### Protected assets

- exact command intent, target, runtime and review scope;
- retained canonical parameters and their release/transfer lifetime;
- current node, endpoint, actor, credential, DAC, NAC, transaction, schema,
  temporal, runtime, contract, capability and read-only context;
- semantic separation of node identity, ordinary actor, NAC owner/admin, DAC
  creator, SourceHub account and signer;
- command classification, acknowledgement and concurrency ownership;
- attempt uniqueness, no-replay state and a sealed future R03.2 non-read
  classification grant bound to one request coordinator;
- adapter-preparation lease and preparation-receipt integrity;
- local profile, file-grant, process, key-entry and authority handles; and
- bounded parameter-binding, review, retained-command-byte, attempt and
  preparation-receipt availability.

### Trust boundaries and adversaries

The R03.5 boundaries are caller input into current-publication parameter
preparation and fixed family normalization; the workspace's current-context
publication, deployment policy and whole capability snapshot into the gateway;
prepared-parameter authority into exact protected review and sealing; review
into closed acknowledgement/cancellation capabilities; and the opaque
preparation lease into a future adapter contract. Role-provenance proof, wire
materialization, observations, companion execution, final receipts and protected
persistence/export are future boundaries, not R03.5 behavior.

Adversaries include stale panes, duplicate submissions, concurrent callers,
structural casts/copies, malicious accessors/proxies, a misleading node, a buggy
or compromised adapter, a stale/revoked companion session, target substitution,
transport loss/crash at every handoff, and a later receipt or diagnostic
consumer that leaks protected content.

### Required controls

- Command metadata comes only from a fixed internal revisioned catalog. Family
  validation reads the canonical inert snapshot and can escalate risk but never
  downgrade it. Unknown commands and classifier results reject.
- Risk facets, read/write class, R03.2 request class, confirmation ceremony and
  side-effect boundary are separate axes. One command has one boundary; a
  multi-boundary workflow is a saga with per-step receipts.
- Gateway creation permanently and exclusively registers both the authentic
  request coordinator and its matching prepared-parameter authority. Reusing
  either object in a second gateway, including through package-internal
  construction, rejects before either registration commits; disposal never
  reopens the pair. Separate gateways cannot split attempt/concurrency ownership
  over one request or parameter kernel.
- Coordinator composition requires private direct-base-construction provenance,
  the exact base prototype and no own critical-method shadows; subclasses remain
  rejected after prototype rewriting, and proxies/mutated descriptors reject.
  Successful registration prevents extensions/prototype replacement,
  while trusted grant/admission/lifecycle operations use module-captured
  intrinsics rather than dynamic method lookup.
- A gateway-bound current-context authority, not a caller argument, establishes
  freshness. A command-level capability decision is bound to that exact
  publication. Missing, unsupported, unknown, stale, inspection-denied or error
  evidence rejects while retaining its distinct reason.
- Parameter preparation captures that exact publication before and after its
  asynchronous hash. Only the opaque current-publication wrapper can stage; raw,
  prepublication, same-object-republication, in-flight-stale, released and cross-
  gateway identities reject. Parameter release/disposal uses a package-private
  total revocation hook and exposes no snapshot.
- Context publication proves workspace-current selection, not external source
  provenance. Every command-relevant closed value is validated, automatic node-
  to-actor substitution is absent/equality-blocked, and execution remains
  disabled pending future role-specific adapter/context evidence. The gateway
  makes no positive server-authorization claim.
- Read-only and a separate generation-bound deployment-policy authority are
  enforced in the gateway. Context, deployment and capability replacements
  synchronously invalidate old protected state before becoming visible.
  Capability publication is an immutable, context-bound, unique-row whole
  snapshot; individual decisions cannot be patched. Every immediate/nontransactional
  or external-boundary command, explicitly truncate and NAC administration,
  rejects a bound DefraDB transaction; transaction context is never silently
  removed. All v1 commands reject historical temporal context, and remote rows
  require their exact trusted-evidence matrix.
- NAC `admin -> *` rejects at family validation and immediately before sealing.
  Node identity never substitutes for an actor. Later anonymous policy-bound
  creation and SourceHub commands require their separate exact guards.
- Protected review contains the exact complete normalized v1 application
  intent, while its safe receipt summary omits protected values. Two payloads
  with equal summaries cannot share acknowledgement. Source-only wording is
  “acknowledgement recorded,” not proof that a human understood it.
- V1 accepts only DefraDB DocIDV0's exact `bae-` plus lowercase hyphenated UUID
  round-trip spelling. Decodable uppercase/compact/braced/URN/multibase aliases
  reject before claims are reserved, so two spellings cannot bypass an exclusive
  document claim. The future adapter re-parses and requires an identical
  authoritative round trip before wire preview; drift requires a catalog/claim
  revision, never live claim refinement.
- The live prepared snapshot moves atomically from its authority into one opaque
  non-dispatchable adapter-preparation lease. No root API exposes a reusable
  prepared-snapshot, sealed-lease inspector, wire materializer, execution claim,
  request-admission path or terminal observer.
- Parameter-authority-initiated release/disposal invokes a total gateway revoke
  hook that never calls back into parameter release. A separate bounded
  authority-lifecycle association lets `releaseContext` and `dispose` find
  already sealed records after their identities leave the live authority map;
  seal does not weaken those revocation sources. Gateway-initiated cancel,
  authority revocation, disposal, or seal first marks an authenticated exact-
  record release/transfer mode, for which duplicate identity hooks are no-ops.
  This preserves the initiating termination reason and prevents recursive/double
  transition or accounting. Future materialization moves the association
  atomically so no lifecycle notification falls between owners. The existing
  parameter-authority release result remains live-map-only and never counts a
  sealed/transferred command. The command-resource authority releases a current
  sealed or future pre-claim bundle as known pre-I/O cancellation; after a future
  execution claim it instead retains claims/bytes through unknown/unverified
  truth until verification/reconciliation. Neither path is added to or double-
  counted in the parameter result.
- R03.2 `begin` accepts only a one-shot coordinator-bound classification grant.
  Every future non-read admission requires the private gateway grant sealed in
  that lease. Read admission separately requires a grant from a future audited
  query/operation classifier, so caller-selected `read` cannot bypass the
  gateway. R03.5 does not call `begin`.
- Cancellation uses a phase-spanning opaque lease, never a receipt handle or
  caller reason. Before seal, seal races with cancellation/revocation and has one
  winner; successful seal preserves cancellation. After seal, cancellation or
  revocation releases the sealed bundle exactly once. A future atomic
  materialization transfer must instead consume the R03.5 cancellation lease and
  move equivalent ownership before becoming visible. Receipt release rejects
  while active and succeeds only once after cancellation/revocation.
- A separately audited adapter phase must materialize and present the exact
  redacted wire request only after authentic command/target/publication-bound
  role-source proof. It atomically inherits parameters, grant, cancellation/
  revocation hooks, receipt, attempt, concurrency and byte accounting without
  marking dispatched, obtains final wire acknowledgement, revalidates provenance,
  then marks R03.2 dispatched immediately before releasing the sealed executable
  request for one I/O attempt. One session command-resource authority keeps the
  exact node/profile-scoped shared/exclusive claim index and aggregate protected-
  byte charge visible to gateway admission after ownership transfer. Atomic
  multi-claim reservation makes collection truncate conflict with all document
  updates in that collection and transaction commit conflict with every command
  bound to that transaction without serializing different-document shared
  collection claims. Concurrency and bytes
  remain held through unknown or unverified outcomes until safe reconciliation;
  actor/publication switching and repeated materialize/refill cannot bypass them.
- Resource occupancy and attempt replay protection are session-local only; they
  do not serialize separate tabs/processes/devices or survive restart. Any future
  global/restart-safe claim requires separately audited durable or backend
  arbitration and reconciliation.
- No side effect is replayed automatically, even when declared idempotent. A
  retry after uncertainty requires verification or proof of no effect plus a
  new attempt, context, parameters and review.
- All R03.5 cancellation is known pre-admission/pre-dispatch cancellation.
  Post-claim uncertainty and graceful-stop behavior remain future adapter rules.
- R03.2 request completion and future command verification remain separate. A
  missing required postcondition will be `result-unverified`, not a rewritten
  request outcome; later verification is a separate evidence workflow.
- Preparation receipts are deterministic, bounded, immutable evidence and not capabilities.
  Their default projection omits secrets and protected identifiers/content;
  protected detail, persistence and export remain later gates.
- R03.4 diagnostics remain closed and non-influential. R03.5 creates no request
  event, and diagnostics cannot change review, acknowledgement, sealing or
  cancellation.

### Required adversarial proof and audit gates

A-011 must exercise catalog downgrade attempts and exact vocabulary/order;
prepublication, same-object and in-flight parameter binding; every context and
whole-capability-snapshot axis; read-only/deployment/runtime/temporal/evidence/
transaction/actor/NAC guards; explicit context-source non-claim; forged, copied,
released, cross-authority and consumed binding/review/acknowledgement/
cancellation/preparation capabilities; source mutation; exact seal/cancel/
revocation races; direct request bypass; full protected intent versus safe
summary; active/terminal receipt release; no replay or force escalation; ACP/
transaction non-atomicity; hostile shape/reflection/Unicode/size inputs; secret/
protected non-echo; capacity/disposal/no-eviction; diagnostic non-influence;
absence of role-provenance/wire/execution/observation APIs; root-export
quarantine; and platform/import absence.

Before source work, the contract, ADR, this threat model and A-011 require a
fresh independent clean review with no unresolved P0/P1 or correction-required
P2. After implementation, all focused/full checks must pass on the exact
corrected tree and fresh independent API/contract and security audits must again
be clean. Neither gate closes R01 rendered evidence or R02 registry-backed
certification.

Both gates are complete. The source implementation includes
the coordinator/parameter-registration-bound private issuer, pre-transfer
fallible grant activation, safe-only terminal receipt retention, final current-
publication revalidation, closed failure unions, and package-root type/runtime
quarantine. The focused R03.5 matrix passes 170/170, the native aggregate passes
340/340, and canonical `npm run check` is PASS on the exact tree. Fresh final
API/contract, security, and corrected evidence/documentation audits are CLEAN
with no unresolved P0/P1 or correction-required P2. This security completion
does not close R01 rendered evidence, R02 registry certification, or any future
adapter, I/O, node, or UI gate.

## Future production requirements

The canonical security, identity, ACP, companion, privacy, dependency, CI, and
release requirements live in `STUDIO.md`, `PRODUCT_REQUIREMENTS.md`, and
`planning/QUALITY_PLAN.md`. Update this threat model in the same stage as every
future auth, secret, file, network, permission, or external-input surface.
