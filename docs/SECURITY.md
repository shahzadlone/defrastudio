# Security policy

## Reporting a vulnerability

Report security concerns privately to the repository maintainer with the
affected revision, reproduction steps, impact, and any suggested mitigation.
Do not publish secrets, private keys, protected documents, or an exploitable
proof in a public issue.

## Supported versions

DefraStudio is in non-production R03 development with open R01 rendered
validation and R02 registry-backed certification. R03.1 is complete in commit
`d239667`; R03.2's aggregate, A-008 automated evidence, and independent clean
audits pass after correction and replay. R03.3 parameter/build identity now
passes A-009, its 190-test aggregate, and independent API, contract, and
security audits after correction and replay. The R03.4 source-only diagnostic
authority passes 49 new tests, the 37-test focused
domain/behavior/privacy run, and the 239-test aggregate. A-010 and the two
independent post-source audits are CLEAN after two P1 corrections and exact
replay, with no unresolved P0/P1/P2. No release is supported yet.
Security defects in the planning and decision
artifacts, isolated component workbench, domain/application packages, npm
workspace, neutral sentinel, lockfile, build/quality tools, or CI definition
should still be reported and corrected before production promotion.

## Current R01/R02/R03 posture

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
- The R02 sentinel is static, intentionally unstyled, and contains no node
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

## Current R01/R02/R03 threat model

Assets:

- maintainer choices and notes;
- exact source/provenance records;
- integrity of downloaded Markdown/JSON and brand assets;
- integrity of candidate assets and their provenance;
- integrity and isolation of both static build outputs;
- integrity of the npm lockfile and quality evidence;
- confidentiality and lifecycle of captured canonical parameter snapshots;
- integrity of parameter identities and self-reported Studio build metadata;
- raw endpoints, identities, credentials, transaction/schema/temporal IDs, and
  protected results at future context/cache boundaries.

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
  boundaries; and
- future adapter cleanup receipts releasing a quarantined stream owner;
- inert normalized values entering the bounded canonicalizer;
- disposable protected parameter bytes entering a future asynchronous SHA-256
  provider; and
- compile-time/generated metadata entering the Studio build resolver.

`attestSafeMessage` is deliberately not a redactor. It validates the shape of a
message only after a future adapter/diagnostic boundary has removed credentials
and protected values. A shape-valid message can still contain a bearer token,
identity, endpoint, query, or other protected value. It grants no diagnostic
issuance, retention, display, copy, or export authority. R03.4 redaction and
diagnostic-manifest implementation remains a separately gated slice under the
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
  identities entering request/stream/query-key ownership; and
- forged or incomplete self-reported build metadata appearing authoritative.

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
  a structural completeness result that never authorizes release; and
- explicit unavailable states where the audited runtime cannot prove stream
  close/drain ownership.

Residual risk:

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
  record, but the hash cannot authorize or reconstruct a dispatch. R03.5 must
  reject dispatch unless it can atomically consume a still-live one-shot
  authority snapshot lease; stream reconnect is not parameter re-dispatch.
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
audit closes R01 rendered evidence, R02 registry-backed certification, R03.5
dispatch, adapters, persistence, sinks, node behavior, or production UI.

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

## Future production requirements

The canonical security, identity, ACP, companion, privacy, dependency, CI, and
release requirements live in `STUDIO.md`, `PRODUCT_REQUIREMENTS.md`, and
`planning/QUALITY_PLAN.md`. Update this threat model in the same stage as every
future auth, secret, file, network, permission, or external-input surface.
