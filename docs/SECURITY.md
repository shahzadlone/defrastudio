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
security audits after correction and replay. No release is supported yet.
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
and protected values. R03 redaction and diagnostic-manifest implementation
remain a separately gated later slice.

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

## Future production requirements

The canonical security, identity, ACP, companion, privacy, dependency, CI, and
release requirements live in `STUDIO.md`, `PRODUCT_REQUIREMENTS.md`, and
`planning/QUALITY_PLAN.md`. Update this threat model in the same stage as every
future auth, secret, file, network, permission, or external-input surface.
