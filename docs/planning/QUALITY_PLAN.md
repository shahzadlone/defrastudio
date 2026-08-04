# Quality, security, and release plan

## 1. Quality model

Every committable implementation slice uses the same loop:

1. Frame the user outcome and spec ownership.
2. Write observable acceptance criteria.
3. Enumerate edge cases before implementation.
4. Resolve blocking decisions and record architecture choices.
5. Build in small verifiable increments.
6. Add unit and integration tests in the same change.
7. Add property/golden tests where stability is a contract.
8. Run the complete automated suite.
9. Run the complete manual regression inventory with fresh evidence.
10. Run independent adversarial review and reconcile findings.
11. Revisit edge cases and improvement opportunities.
12. Update state/spec/assumptions/decisions/changelog.
13. Commit conventionally without pushing.

Testing and audit work are never descoped.

## 2. Edge-case catalog

Every feature explicitly considers:

- empty, null, zero, missing optional, and empty collection states;
- min/max, large identifiers, large pages, large graphs, long query text, and
  bounded stream overflow;
- malformed JSON, GraphQL/SDL, URLs, headers, identifiers, encodings, and
  unknown enum/contract fields;
- double submit, concurrent tab work, token/context change mid-request,
  transaction expiry, and stale responses;
- slow/failing network, timeout, partial GraphQL data/errors, dependency
  outage, CORS/PNA, TLS, offline, reconnect, and cancellation;
- anonymous, unauthorized, wrong actor, expired token, wrong audience, and
  protected not-found behavior;
- Unicode, RTL user data, long labels, mixed-direction IDs, zoom, locale
  numbers/dates, and timezone/DST display;
- refresh, back/forward, deep link, stale cache, corrupted persistence, quota
  exhaustion, and version downgrade;
- keyboard-only, touch-only, screen reader, reduced motion, forced colors,
  and 200% zoom;
- concurrent heads, missing blocks, placeholder versions, absent keys,
  unsigned/invalid signatures, inactive replicators, and partial truncate.

## 3. Automated test layers

### Unit

- evidence and status derivation;
- branded identifier parsing;
- operation/risk classification;
- params hashing and deterministic normalization;
- redaction and diagnostic manifests;
- query builder and GraphQL/SDL AST transforms;
- linked policy/schema/relation/index/Lens/replicator/node-builder source/model
  round trips and draft-reference resolution;
- strict policy/permission-expression and JSON Patch round trips;
- commit graph normalization and provenance;
- causal-parent versus composition-edge classification;
- collection global-schema versus node-overlay classification;
- migration route/LCA and inverse readiness;
- capability gates;
- mutation serialization and explicit null/clear behavior;
- storage migrations and preference clamping.
- encrypted-vault envelope/version/lock/unlock/timeout/delete/export behavior,
  memory-only private mode, and plaintext exclusion.

### Component

- theme and density parity;
- keyboard/focus behavior;
- accessible names, roles, descriptions, and live regions;
- loading, empty, unknown, unsupported, unauthorized, error, and partial
  evidence states;
- table/graph coordinated selection;
- review sheets and critical confirmation requirements;
- compact and long-content rendering.

### Integration

- adapter -> domain -> application normalization;
- node/actor/transaction cache isolation;
- actor switch, token rotation, copied/guessed transaction ID, and commit/
  discard possession tests proving local context labels never become server-
  asserted ownership; shared/untrusted nodes remain quarantined;
- context change cancellation and stale-response suppression;
- command gateway enforcement and receipts;
- endpoint validation and auth attachment;
- SSE parsing, retry, pause/resume, and bounded buffers;
- DQL generated-schema conformance across operators, aggregates, relations,
  mutations, subscriptions, Explain, time travel, and partial errors;
- history target-kind, owner, schema, bounds, temporal-scope, encryption, and
  signature normalization;
- Local/SourceHub DAC and NAC backend/status/error normalization;
- ACP immediate side-effect versus DefraDB transaction receipt behavior;
- schema patch preflight, activation, Lens runtime, view cache, index action,
  and embedding behavior;
- route resolution and locally missing node keys;
- WASM staged boot, disposable/untrusted co-persistence boundary, explicit ACP
  mode, fresh-NAC-owner unavailability, proof-gated dial-only P2P with
  certificate/full-duplex-established-session/recovery probes, no-op detection,
  detach-versus-cancel, and SourceHub bridge actor/signer handshake;
- storage migration, corruption, and quota failure.

### Property

- schema/query AST round trips for supported constructs;
- redaction invariants over a sensitive corpus;
- route serialization never emits forbidden values;
- graph deduplication/order independence;
- JSON Patch author/resolved stability and active-name race detection;
- policy AST serialization with explicit precedence;
- causal graph parent/composition edge separation;
- deterministic query-builder output;
- deterministic policy/schema builder output and policy-draft-to-resolved-ID
  dispatch ordering;
- normalized endpoint/cache identity stability.

### Golden

- authoritative API/GraphQL fixtures;
- generated requests and review summaries;
- proof receipts;
- diagnostic export manifests;
- normalized error envelopes;
- capability compatibility matrices;
- selected design-token snapshots.

### Browser end to end

- embedded same-origin;
- hosted direct-connect with and without token;
- CORS rejection and TLS failure;
- anonymous and authenticated contexts;
- read-only deployment lock;
- compact, medium, wide, and canvas behavior;
- light, dark, system, high-contrast, reduced-motion, and forced-colors;
- keyboard and screen-reader critical paths;
- refresh/back/deep-link and cross-workspace continuity;
- destructive confirmation and context-switch safety.

### DefraDB contract conformance suites

The adapter fixture matrix covers current source traps as versioned contracts,
not just happy responses.

#### DQL and subscription

- current `_geq`/`_leq` and type-specific operator matrices;
- aliases, fragments, relation nesting, group/aggregate/similarity shapes;
- broad/empty mutation target semantics and upsert zero/one/many match;
- partial data/errors and inner Explain execution errors;
- event-only subscription with no initial snapshot;
- first-root, aggregate, encrypted-query, and Explain subscription limits;
- transaction CORS/header behavior and Stop-waiting semantics.

#### History and time travel

- API heads as parents and links as composition;
- current-tip discovery and bounded expansion;
- field/document/collection/shared-field CID targets;
- fork, diamond, reconvergence and converged-value/divergent-frontier state;
- multi-parent incomplete-replay warning;
- raw historical Lens bypass and current related-document scope;
- broad `_version` trap;
- deleted/encrypted/missing-key targets;
- genesis/later-field/composite signatures and verification limits.

#### Schema, Lens, view, index, and embedding

- global identity versus every node-local overlay;
- linear/fork/LCA routes, activation, and explicit delete scopes;
- every RFC 6902 operation and immutable compatibility rule;
- placeholder/orphan upgrade and node-to-node migration drift;
- missing inverse identity-pass-through and reverse fixtures;
- Lens URL/file/module size, time, memory, reset, parallel-use, and list-payload
  budgets;
- lazy migration cache writes;
- actor-varying shared view cache and interrupted partial refresh;
- index synchronous/asynchronous/build/fail/drop/recovery and counter rule;
- embedding egress, explicit-vector bypass, provider failure, and unused
  template.

#### Access

- no-policy public, unregistered-policy public, registered policy evaluation,
  path-specific node/NAC bypass, query-filter differences, and wildcard;
- anonymous policy-bound creation blocked;
- strict array policy, reserved owner/actor, owner-only blank expression,
  required permission labels, and expression grammar;
- direct/wildcard relationship change and unsupported object/userset;
- Local versus SourceHub identity/signer/finality;
- ACP persistence after DefraDB transaction discard;
- document versus branchable-history access;
- NAC exact statuses, bootstrap, admin, fail-open disable, and re-enable;
- node identity/bootstrap owner/admin separation and categorical NAC
  `admin -> *` rejection;
- native/companion new-node owner selection, stopped-node offline NAC status
  unknown, persisted-state-wins restart, and post-start owner/status
  uncertainty;
- browser-WASM fresh bootstrap unavailable, database/ACP co-persistence,
  collection-version sync no-op, and purge/reset postcondition sentinels;
- replicator bypass, short P2P revocation cache, add replay/delete no replay;
- replicator actor-visible empty-scope snapshot, config-before-connect,
  retry-state-not-health, and zero/nonzero remaining-scope disconnect behavior;
- policy catalogue/edit/delete and decision explanation unavailable states.

## 4. Manual regression evidence

The living checklist is append-only and includes:

- global critical smoke flows;
- visual/theme/density checks;
- keyboard, focus, screen-reader, zoom, and touch checks;
- compact through canvas viewports;
- current and previous stable Chromium, Firefox, and Safari release matrix;
- console, network, asset, CSP, and offline checks;
- per-feature happy, empty, partial, failure, auth, and recovery paths.

Every item receives a real UTC builder timestamp and concrete evidence. An
independent reviewer re-runs affected and visual items and records a separate
timestamp/evidence. A copied or unchanged timestamp does not count.

Screenshots are checked for blank-capture failure before citation. DOM-level
rect/color/semantic assertions are primary evidence; screenshots support
visual review.

## 5. Accessibility gate

Target WCAG 2.2 AA for every touched surface.

Required:

- skip link, landmarks, semantic headings, and predictable navigation;
- visible focus and logical focus restoration;
- no color-only status;
- 44 by 44 CSS pixel touch targets where touch applies;
- keyboard alternatives to drag and resize;
- error summary linked to fields;
- full accessible identifiers while visual text may abbreviate;
- direction isolation for identifiers and user values;
- graph summary, counts, selection, keyboard traversal, and synchronized
  table/list;
- live streams use aggregate polite announcements and assertive terminal
  failures without stealing focus;
- 200% zoom and 360 CSS pixel critical operation;
- reduced-motion and forced-colors support.

Automated accessibility testing gates CI and is supplemented by keyboard and
screen-reader evidence.

## 6. Threat model

### Assets worth protecting

- bearer tokens and session credentials;
- protected document, schema, policy, relationship, and history data;
- actor and node identity context;
- generated queries, variables, drafts, receipts, and diagnostics;
- captured canonical parameter snapshots and their authority lifecycle;
- integrity of parameter/build fingerprints and self-reported build metadata;
- browser keys in capability-gated WASM mode;
- destructive and authority-changing command scope;
- release artifacts and embedded supply chain.

### Trust boundaries

- user-entered endpoint -> remote node;
- node-controlled response -> browser/UI;
- actor/token vault -> authenticated fetch;
- browser storage -> active context;
- worker/WASM message -> application domain;
- SourceHub/ACP endpoint -> authority adapter;
- static artifact acquisition -> DefraDB embed;
- diagnostic/export manifest -> user filesystem;
- normalized inert parameter value -> bounded canonicalizer;
- application canonical envelope -> asynchronous hashing provider;
- generated build metadata -> Studio build-identity resolver.
- authentic R03 kernel object -> closed application diagnostic projection;
- session-local diagnostic aliases -> freshly re-aliased manifest preview.
- caller parameters -> current-publication-bound preparation wrapper;
- caller command intent -> fixed catalog and inert family validator;
- gateway-bound current context/whole capability snapshot -> immutable review;
- exclusive coordinator plus parameter-authority pair -> one gateway attempt/
  concurrency owner for the lifetime of those authorities;
- reviewed prepared snapshot -> one-shot opaque adapter-preparation lease;
- adapter-preparation lease -> future exact wire materialization/review boundary;
- future execution claim -> R03.2 dispatch and trusted adapter;
- future adapter-normalized observation/postcondition -> command receipt.

### Abuse cases and controls

| Abuse/failure | Control |
|---|---|
| Token sent to attacker-controlled endpoint | Normalize/validate endpoint, explicit trust review, TLS requirement, no automatic token reuse |
| Protected data shown after actor change | Context-complete cache keys, synchronous clear, stale response/stream suppression |
| Secret enters URL/log/export | Central forbidden-field model, redaction corpus tests, manifest preview |
| Node payload causes XSS or parser abuse | Validate/decode at adapter, React text rendering, sink-aware encoding, bounded parsers |
| Destructive command targets stale context | Captured context revision, exact target review, revalidate immediately before execute |
| Relationship/key change occurs silently | Command gateway, consequence preview, typed target confirmation, receipt |
| Policy-bound anonymous document remains public | Block normal create; visible warning and expert acknowledgement/receipt only if retained |
| ACP mutation appears rolled back with data transaction | Side-effect-boundary type, separate command/receipt, partial-success recovery |
| Missing Lens inverse silently passes data through | Export inspection, bidirectional fixtures, block branch reversal without proof |
| Lens module/path exhausts or reaches unsafe resources | Bounded upload, URL/path policy, runtime budgets, companion isolation, adversarial tests |
| Actor-filtered view becomes shared cache | Source-policy review, actor/audience warning, default block, partial-cache recovery |
| Replicator bypass or revocation cache surprises operator | Trust-bypass evidence and revocation-delay warning in Access/Network |
| Graph inference appears verified | Provenance union and presentation contract |
| SourceHub failure changes authority mode | Explicit user selection and verified chain identity; fail closed |
| Vault ciphertext, key, metadata, or decrypted state leaks | Versioned envelope, WebCrypto/OS-keyring boundary, memory-only cleartext, lock timeout, redaction, corruption/tamper, export/delete, cross-origin and rollback tests |
| Local ACP prediction is shown as a server verdict | Applicability/evidence union, non-authoritative local label, adapter dispatch, returned verdict and postcondition verification |
| Transaction ID is reused under another actor | Shared/untrusted-node quarantine, session/context guard, upstream actor-binding capability gate |
| Malicious archive escapes extraction | Path/link/type/count/size validation, digest, signature/attestation, isolated staging |
| Dependency or asset license violation | SCA, license scan, SBOM, asset provenance registry and internal authorization |
| Accessor/proxy or depth/byte bomb abuses parameter preparation | Inert-value boundary, no accessor coercion, incremental hard budgets, controlled reflection failure |
| Concurrent or revoked preparation overcommits capacity or mints late | Synchronous reservations, exact-once cleanup, generation/revocation checks after every await |
| Hash provider mutates, retains, hangs, or fails protected bytes | Disposable copies, post-await mutation check, bounded authority state, provider-specific conformance/non-retention gate; timeout/isolation remains an infrastructure concern |
| Caller supplies a copied digest or wrong-context prepared identity | Opaque authority capability and runtime object/context validation at request, stream, and query-key ingress |
| Self-reported Studio build data appears to authorize release | Closed descriptor, explicit gaps, exact declared toolchain, structural-completeness-only label, separate artifact/signature/human release gates |
| Caller downgrades a destructive/authority/secret command | Fixed internal catalog, escalation-only family classifier, no per-invocation metadata override |
| Old context is passed back as current | Gateway-bound publication authority with a new generation on every publish and synchronous revalidation |
| Old parameters survive same-object context republication | Only the gateway's pre/post-await current-publication wrapper can stage; raw R03.3 identities reject and internal revocation releases stale work |
| Capability fingerprint is treated as command support | Separate immutable whole capability snapshot bound to one current publication; unknown and unsupported both reject without collapsing |
| Caller relabels a mutation as a read or bypasses command review | Authentic opaque classification grant required by every R03.2 admission; future read-classifier and command-gateway issuers remain distinct and request leases stay private |
| Authentic coordinator subclass or method shadow redirects admission | Direct-base-construction provenance, exact base-prototype/no-own-critical-method composition, non-extensible bound instance, captured-intrinsic private operations and hostile subclass/prototype tests |
| Prepared parameters are released, copied or sealed twice | Non-recursive two-path parameter release/transfer protocol plus atomic authority transfer into one opaque non-dispatchable adapter-preparation lease; no R03.5 materializer/claim API |
| Parameter context release/disposal misses sealed/transferred work or frees a post-claim conflict | Bounded lifecycle association independent of the live identity map; seal/release/dispose race matrix, atomic future registration transfer, pre-claim cancel/release and post-claim uncertainty retention |
| Immediate/external command appears transaction-bound | Exact per-row transaction posture; truncate, NAC and companion rows reject any bound DefraDB transaction at every gate |
| Two DocID spellings identify one document but acquire separate claims | Accept only the audited DefraDB DocIDV0 canonical round-trip spelling before claim derivation; alias corpus and future parser-equality gate |
| Historical pane or weak node evidence stages a mutation | Current-only temporal posture and exact remote-live/local-profile evidence matrix |
| Review is mistaken for wire request or execution | Complete protected application-intent label, separate safe receipt summary, and future wire-materialized/claimed/external-attempt/accepted/verified states |
| Materialization drops conflict/revocation ownership or refills quota | One session command-resource index retains exact node/profile-scoped shared/exclusive multi-claims and aggregate byte charge across atomic owner transfer; collection/document and transaction/command overlap are tested bidirectionally; unknown/unverified results retain both until reconciliation |
| Structurally valid actor/node data is treated as proven source | Future authentic role-provenance decision is required before materialization and revalidated before admission/claim |
| Success is synthesized from transport/log/no-op output | Authentic observation authority, command-specific postcondition requirement and normalized receipt truth |

Any stage touching auth, input, file I/O, external calls, permissions, or
destruction updates this threat model and receives a separate security review.

## 7. Privacy and diagnostics

Remote product analytics are absent from the current boundary. Hosted mode
sends requests only to the selected node and never through a Source-operated
proxy. A future analytics schema requires its own consent, destination,
retention, deletion, and legal gates and cannot consume diagnostic events or
manifests directly.

Never persist or export in plaintext by default:

- tokens or auth headers;
- raw endpoints;
- private identity material beyond encrypted vault envelopes or opaque handles;
- queries and builder drafts outside the selected encrypted vault; variables,
  policy/relationship content, document values, and result metadata retain
  separate explicit storage/export rules;
- raw API responses or protected identifiers;
- decrypted browser key material.

After an explicit vault ceremony, query/builder drafts and approved identity
profiles persist encrypted locally by default. Tests cover unlock failure,
wrong key, tamper, corruption, quota, concurrent tabs, idle/background lock,
crash recovery, schema migration, downgrade quarantine, selective delete,
complete wipe, export disclosure, and memory-only/private mode. Ciphertext
existence is never described as proof that a secret is recoverable.

Local diagnostics use a closed revisioned event union, fixed message-template
IDs, bounded buckets, actor kind, explicit unavailable states, and opaque
authority-local correlation aliases. Version 1 has no node pseudonym; a future
keyed session-local provider requires a separate gate and cannot use a plain-
hash fallback. Plain hashes of node keys or parameters are linkable metadata,
not redaction. Each copy or download preview freshly re-aliases correlations
and presents the exact final bounded JSON tree. R03.4 implements the pure
preview only, with no clipboard, download, storage, logging, telemetry, or
analytics sink.

## 8. Dependency and asset gate

Before adding or upgrading a dependency:

1. justify why platform or existing code is insufficient;
2. check maintenance and release health;
3. check license compatibility;
4. check known vulnerabilities;
5. verify ESM/static build and supported browsers;
6. verify CSP without unsafe dynamic execution;
7. measure initial and lazy-route bundle effect;
8. test keyboard/screen-reader behavior for UI dependencies;
9. prove deterministic fixture testing;
10. commit manifest and lockfile together.

Before copying an asset:

1. record source path and source Git SHA;
2. record SHA-256 and license/authorization category;
3. document exact use and allowed transformations;
4. normalize filename without changing official logo paths/colors;
5. optimize safely and add accessible usage guidance;
6. retain required font/license files;
7. prove the runtime bundle contains no duplicate or oversized source export.

## 9. Performance gate

CI enforces the budgets in `MASTER_PLAN.md`. Additional interaction rules:

- route-lazy editor, schema, graph, diff, raw viewer, OpenAPI, WASM, and ACP;
- security context and command guards are never lazy;
- lists/tables use server pagination and virtualization where scale requires;
- JSON expands incrementally and caps rendered depth;
- graph layout runs in a cancellable worker;
- history defaults to bounded root discovery and anchor expansion; broad
  `_version` and unbounded `_commits` are blocked;
- simultaneous historical replays are capped and measured because current
  replay copies store state and walks ancestry;
- Lens listing/modules are lazy and response-size bounded because current list
  returns full payloads;
- stream buffers cap item count and approximate bytes;
- large raw payloads require explicit retrieval/view;
- stale filter/search requests are cancelled;
- worker messages contain normalized values, never credentials.

Performance regressions fail the stage unless an accepted ADR changes the
budget with evidence.

## 10. CI gate

Required checks:

- format and whitespace;
- lint and strict typecheck;
- unit/component/integration/property/golden tests;
- browser critical-smoke suite;
- automated accessibility;
- bundle and Lighthouse budgets;
- dependency vulnerability and license scan;
- secret scan;
- asset provenance and duplicate/size check;
- deterministic build and archive-manifest comparison;
- generated contract/fixture freshness;
- upstream contract diffs, semantic sentinels and certified-combination
  evidence required by
  [UPSTREAM_COMPATIBILITY.md](UPSTREAM_COMPATIBILITY.md);
- SBOM generation for releases.

The same commands run locally and in CI. No release workflow may be build-only.

## 11. Release and rollback

A release is complete only with:

- semantic version and commit identity;
- immutable static artifact;
- checksum, SBOM, provenance/attestation, and signature where available;
- formal trademark/legal clearance and recorded asset authorization;
- compatibility matrix and release notes;
- exact tracked upstream revisions, contract fingerprints, certification
  status and capability quarantines;
- test, accessibility, performance, and security evidence;
- storage/feature-flag state;
- embedded and hosted smoke evidence;
- rollback pin tested against the immediately previous artifact.

Browser storage written by one minor version must be readable by the previous
minor version or quarantined safely during rollback.

## 12. Audit and review

Each stage receives two independent review lenses where available:

- adversarial Codex review of the scoped diff;
- a fresh reviewer who did not author the change.

Findings are classified P0/P1/P2 and reconciled. All P0 and P1 findings are
fixed before advance. Review disagreement is investigated and recorded, never
silently resolved by preference.

If true cross-model or browser review is unavailable, the assurance is marked
degraded rather than overstated.
