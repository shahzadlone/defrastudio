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
audits pass after correction and replay. No release is supported yet. Security
defects in the planning and decision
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
- future adapter cleanup receipts releasing a quarantined stream owner.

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
  payloads or freeing an owner before cleanup proof.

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
  quarantine; and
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

## Future production requirements

The canonical security, identity, ACP, companion, privacy, dependency, CI, and
release requirements live in `STUDIO.md`, `PRODUCT_REQUIREMENTS.md`, and
`planning/QUALITY_PLAN.md`. Update this threat model in the same stage as every
future auth, secret, file, network, permission, or external-input surface.
