# 07 — Risks and decisions

## 1. Risk method

Severity:

- **P0 Critical:** can cause security exposure, irreversible loss, or a fundamentally false product claim.
- **P1 High:** can block v1, cause major operational confusion, or make a primary workflow unreliable.
- **P2 Medium:** materially harms usability, delivery efficiency, or adoption but has a contained fallback.
- **P3 Low:** localized quality or future-scale concern.

Probability:

- High: expected without active mitigation.
- Medium: plausible in normal delivery or use.
- Low: exceptional but credible.

Every P0 and P1 risk has a role owner, an early trigger, a preventive control, and a release response.

## 2. Risk register

| ID | Severity | Probability | Risk | Early trigger | Prevention / mitigation | Release response | Owner |
|---|---|---|---|---|---|---|---|
| R-001 | P0 | High | UI presents unknown remote state as synchronized, authorized, verified, or healthy. | Components derive badges from absent fields or local configuration. | Exhaustive `Evidence<T>`, domain-only status derivation, unknown-state fixtures, truthfulness acceptance gate. | Block release and remove the claim until evidence exists. | Frontend technical lead |
| R-002 | P0 | Medium | Protected document, history, policy, relationship, or peer evidence leaks through introspection. | Counts, IDs, graph shapes, or error detail differ for unauthorized objects. | Server-side ACP on every introspection contract, non-disclosure threat tests, redacted errors, actor-bound cursors. | Disable affected introspection route and conduct security review. | Security lead + ACP owner |
| R-003 | P0 | Medium | Actor A’s protected data appears after switching to actor B. | Cache key lacks actor fingerprint or late response updates active state. | Endpoint/API/actor/transaction cache partition, context revision tokens, memory clearing, cross-actor tests. | Block release; treat any production report as a security incident. | Frontend technical lead |
| R-004 | P0 | Medium | Token or private material enters URL, storage, copy output, diagnostics, or telemetry. | Authorization header appears in serialized state or snapshot tests. | Opaque token vault, centralized redaction, prohibited-field lint, sensitive corpus, telemetry absent by default. | Block release and rotate exposed credentials in affected environments. | Security lead |
| R-005 | P0 | Medium | Truncate or purge executes against the wrong node or collection. | Critical command can dispatch from a generic dialog or after context changed. | Dedicated confirmation route, execution-context capture, typed target, actor/node display, command revalidation. | Block critical operations until fixed. | Product design lead + frontend lead |
| R-006 | P0 | Medium | A failed truncate is presented as no effect even though partial local erasure occurred. | Generic error handler says operation failed and offers normal undo. | Operation-specific semantics, partial-state-unknown result, explicit retry, no undo claim. | Block truncate UI; retain CLI-only expert path with documented semantics. | DefraDB operations owner |
| R-007 | P0 | Low | Browser accepts or stores a node/actor private key. | Identity flow adds a raw key textarea or persistent vault. | Binding non-goal, hosted mode accepts bearer only, desktop bridge returns handles/signatures, code review rule. | Remove feature and audit stored browser data. | Security lead |
| R-008 | P1 | High | Generated OpenAPI differs from actual handler responses. | Runtime normalizer sees undocumented index `Description`/`Execution` fields or generated types fail. | Live OpenAPI response validation in CI, one source of schema truth, adapter runtime validation. | Block supported-version claim for the affected endpoint. | DefraDB HTTP owner |
| R-009 | P1 | High | Explorer migration becomes a rewrite and stalls user value. | Shell/framework work consumes milestones without a working collection/query flow. | Incremental migration, retain viable framework, vertical slices, separate domain/adapters, beta cut line. | Re-scope to shell, Data, Query, and context vertical slice. | Frontend technical lead |
| R-010 | P1 | High | Browser reimplements CRDT resolution differently from DefraDB. | Why-this-value logic parses raw delta and computes winners independently. | Server-authoritative explanation or shared versioned codec, fixture parity, no authoritative client inference. | Mark explanation unsupported and omit winner claim. | CRDT owner |
| R-011 | P1 | High | Access simulator drifts from authorization engine. | Client evaluator produces decisions without server simulation. | Server simulation contract, client lint labeled non-authoritative, policy revision in result. | Disable authoritative decision UI. | ACP owner |
| R-012 | P1 | High | Hosted mode fails on CORS, TLS, audience, mixed content, or transaction preflight. | Same node works embedded but hosted transaction or SSE fails. | Connection classifier, preflight matrix, allow `x-defradb-tx`, exact origins, proxy streaming tests. | Mark hosted capability unavailable per failed feature; embedded remains supported. | DefraDB HTTP owner |
| R-013 | P1 | Medium | A one-shot sync timeout is presented as rollback or no movement. | UI uses request failure as terminal data result. | Durable sync job, `outcome_unknown`, known partial counts, no mutation retry. | Remove success/failure simplification; show unknown outcome. | P2P owner |
| R-014 | P1 | High | Dense graphs become unreadable or freeze on real histories. | Prototype exceeds interaction or memory budgets at reference scale. | Depth bounds, worker layout, incremental expansion, filtering, table alternative, hard payload limits. | Default to table and reduce graph scope. | Frontend graph owner |
| R-015 | P1 | Medium | Graphs are inaccessible to keyboard or screen-reader users. | Selection, edge meaning, or evidence exists only on canvas. | Synchronized semantic table, roving keyboard model, summary, shape/text encoding, accessibility testing. | Block graph feature from release until alternative is complete. | Accessibility owner |
| R-016 | P1 | Medium | Document delete is confused with hard erasure. | UI button says Delete and confirmation omits retained history. | Required language, soft-deleted view, history link, compensating-mutation explanation. | Block delete action until copy and flow are corrected. | UX content owner |
| R-017 | P1 | Medium | Local indexes/Lenses are presented as globally replicated schema. | Collection model places them in shared definition or says schema updated everywhere. | Local/shared labels, node-local review, domain separation, usability tests. | Correct claim and invalidate affected docs/training. | Product lead |
| R-018 | P1 | Medium | Materialized view is presented as actor-independent canonical data. | UI omits refresh identity and policy-dependent cache caveat. | Identity evidence contract; unknown state when absent; explicit cached/computed label. | Hide canonical/trusted language and gate refresh diagnostics. | Query/view owner |
| R-019 | P1 | Medium | Transaction timer implies authoritative expiry when it is a client estimate. | Tray says expires at without server status. | Label client-estimated, request-driven reset, terminal not-found handling, future status contract. | Remove countdown and show requested idle TTL only. | Frontend operations owner |
| R-020 | P1 | Medium | Time-travel UI implies a historical snapshot across related documents. | Historical root silently displays current related records. | Capability/limitation warning, disable unsupported traversal, exact selected CID label. | Restrict result to supported fields and relationships. | Query owner |
| R-021 | P1 | Medium | Malicious or malformed node payload causes script injection or browser exhaustion. | Raw HTML rendering, unbounded JSON depth, giant event/history payload. | Text-only rendering, CSP, schema validation, size/depth limits, abort, worker isolation. | Disconnect endpoint and show safe malformed-response diagnostic. | Security lead + frontend lead |
| R-022 | P0 | Medium | Studio release artifact is substituted or supply chain is compromised. | DefraDB downloads an archive without checksum/provenance validation. | Immutable source and artifact identity, isolated staged download, archive-bound validation, checksum, signed provenance, SBOM, dependency review, reproducible build, and atomic install. | Block embed update and roll back asset pin. | Release engineering owner |
| R-023 | P2 | High | Product scope expands across four personas and ships no coherent core. | Parallel work starts on fleet, AI, policy, graphs, and CRUD without vertical slice. | Phase gates, v1 cut line, primary developer/operator tasks, no Phase 4 before v1 evidence. | Cut later personas/features and preserve v1 signature flows. | Product lead |
| R-024 | P2 | Medium | Saved queries become stale after schema/version changes. | Autocomplete/results fail with no schema fingerprint warning. | Save fingerprint, preserve text, mark stale, explicit rebase/copy flow. | Disable visual editing while retaining raw DQL. | Query workbench owner |
| R-025 | P2 | Medium | External fonts/assets make embedded administration depend on the internet. | Production build requests Google Fonts or CDN scripts. | Bundle fonts/icons, CSP network audit, offline end-to-end test. | Block release artifact. | Frontend release owner |
| R-026 | P2 | Medium | Browser storage accumulates protected or obsolete data. | Indexed storage includes raw results or old actor caches. | Allowlist persistence, record classification, migrations, quarantine, clear-data control. | Ship storage cleanup migration before enabling affected version. | Frontend technical lead |
| R-027 | P2 | Medium | Current documentation contradicts current behavior. | UI/content owner uses outdated hard-delete or API wording. | Source-validation ledger, code-backed semantics, docs contract tests for safety language. | Use current source behavior and file a documentation correction. | Technical writing owner |
| R-028 | P2 | Medium | Version skew creates a matrix too large to support. | UI branches on many server version strings and raw response variants. | Capability contracts, supported range, adapter compatibility modules, deprecation policy. | Narrow supported range and give explicit compatibility diagnostic. | Frontend + DefraDB release owners |
| R-029 | P2 | Medium | Product metrics compromise a local-first privacy posture. | Analytics proposal includes identifiers, endpoint, query, or document metadata. | No telemetry by default, privacy schema review, opt-in aggregate events, local evaluation. | Reject the metric or measure in controlled research only. | Product + security leads |
| R-030 | P2 | Low | Fleet work introduces a mandatory centralized control plane. | Basic node administration begins depending on cloud login or proxy. | Binding local-first invariant, optional collaboration boundary, embedded acceptance suite. | Remove dependency from core release path. | Product lead |
| R-031 | P0 | Medium | The Explorer release embedded by DefraDB and current upstream `main` are treated as the same baseline without proof. | Feature inventory, tests, or screenshots name only "latest" or `main`. | Record exact release and branch commits, audit both, compare generated artifacts, and preserve release behavior before migration. | Block source integration and redesign until the dual-baseline manifest is complete. | Frontend technical lead + release engineering |
| R-032 | P1 | Medium | Embedded client-side routes fail when opened or refreshed directly. | Root loads, but a nested browser route returns a static 404. | Route crawl with direct entry and refresh; bounded index fallback that excludes API paths and preserves real-asset 404s. | Block embedded release or restrict routing until fixed. | Frontend technical lead + DefraDB HTTP owner |

## 3. Risk review cadence

- P0 risks: reviewed at every release-candidate meeting and after any relevant contract change.
- P1 risks: reviewed at the end of each delivery increment.
- P2/P3 risks: reviewed at phase planning and when triggers occur.
- Security-sensitive P0/P1 risks: threat model updated before implementation and after response-shape changes.

A risk closes only when its acceptance test is automated or the product scope that created it is removed.

## 4. Resolved decisions

### D-001 — Product category

**Decision:** Defra Studio is a local-first database development and operations studio, not a generic admin dashboard.

**Reason:** DefraDB differentiation is causal evidence, authority, schema interpretation, and peer movement. CRUD alone does not expose that value.

**Consequence:** v1 requires Phase 2 history and network evidence.

### D-002 — Release boundary

**Decision:** Phase 1 is a beta foundation; Phase 1 plus Phase 2 is Defra Studio v1.

**Reason:** This lets familiar workflows ship incrementally without mislabeling them as the completed product.

### D-003 — Deployment

**Decision:** Embedded static assets are primary. Hosted direct-connect is secondary. No hosted data proxy is part of the core architecture.

**Reason:** This aligns administration with DefraDB’s local-first posture and minimizes custody of user data and credentials.

### D-004 — Context

**Decision:** Node, actor, token state, transaction, live state, development mode, capability exceptions, and read-only mode are globally persistent.

**Reason:** They affect nearly every result and command.

### D-005 — Evidence representation

**Decision:** Every server-derived fact uses known, unknown, unsupported, not-authorized, or error semantics.

**Reason:** Missing API evidence must not become false confidence.

### D-006 — Domain boundary

**Decision:** Feature components consume normalized domain objects, not raw endpoint or generated OpenAPI types.

**Reason:** Current response shapes span HTTP, DQL, SSE, and known OpenAPI drift. The UI needs stable semantic types.

### D-007 — DQL visibility

**Decision:** Visual builders always expose generated DQL/request text.

**Reason:** Reproducibility, learning, debugging, and production handoff require an exact textual representation.

### D-008 — Causal display

**Decision:** History is laid out by causal height and ancestry, never by invented commit time.

**Reason:** Current commit evidence does not establish trustworthy wall-clock time.

### D-009 — Conflict interaction

**Decision:** Studio explains CRDT resolution and represents a manual correction as a new mutation. It does not provide historical conflict rewriting.

**Reason:** DefraDB convergence is not a Git-style manual merge process.

### D-010 — Network model

**Decision:** Transport, passive interest, outbound replicator, and one-shot sync are separate domain types and visuals.

**Reason:** Each has different direction, persistence, scope, and evidence.

### D-011 — Credentials

**Decision:** Hosted web mode accepts bearer credentials but never raw private keys. Tokens are memory-scoped by default.

**Reason:** A hosted JavaScript application should not become a private-key vault.

### D-012 — Safety language

**Decision:** Use **Soft delete document**, **Erase local collection state (Truncate)**, and **Purge development node**.

**Reason:** These operations differ in propagation, retained history, atomicity, and recovery.

### D-013 — Graph usage

**Decision:** Graphs are used only where ancestry or relationships are the user’s object of reasoning; every graph has a list/table alternative.

**Reason:** Graphs are valuable for causal history and topology but harmful as universal navigation.

### D-014 — Framework

**Decision:** Use strict TypeScript and static ESM output. Retain the current Explorer view framework if it meets the architecture; a replacement requires an ADR.

**Reason:** The plan should enable incremental evolution without locking domain contracts to a UI framework not yet audited here.

### D-015 — Analytics

**Decision:** No remote product analytics is enabled by default.

**Reason:** Local-first privacy and the sensitivity of identifiers, queries, policies, and peer topology outweigh passive analytics convenience.

### D-016 — Product name

**Decision:** Use **DefraStudio** in source and package identifiers,
**Defra Studio** in interface copy, and **Query Explorer** for the lightweight
workbench mode.

**Reason:** The maintainer accepted the working product and repository name
before the initial local commit.

## 5. Open decisions

These decisions do not block basic Phase 1 work unless their decision gate says otherwise.

### O-002 — Explorer code migration

**Question:** Incrementally evolve the external `defradb-explorer` repository or create a new repository/package?

**Recommendation:** Evolve the existing repository unless Phase 0 audit finds its build, accessibility, or architecture cannot support static domain-adapter separation.

**Decision gate:** Phase 0 architecture spike.

**Owner:** Frontend technical lead.

**Default if unresolved:** Incremental evolution.

### O-003 — Commit explanation location

**Question:** Server endpoint or shared browser-safe codec?

**Recommendation:** Server-authoritative endpoint for explanation and dependency/authorization state; optional shared codec for offline proof verification.

**Decision gate:** Before Phase 2 API implementation.

**Owner:** CRDT/block technical owner.

**Default if unresolved:** Endpoint only.

### O-004 — Convergence evidence

**Question:** What exactly proves convergence for a document or branchable collection?

**Recommendation:** Define convergence as equality of an authorized scoped head set plus required schema interpretation contract, with key availability reported separately.

**Decision gate:** Before any convergence status leaves unknown.

**Owner:** P2P + CRDT owners.

**Default if unresolved:** Never render converged.

### O-005 — Policy and relationship visibility

**Question:** Which actors may list policies, relationships, and traces?

**Recommendation:** Define separate inspect permissions; do not infer inspect authority from mutation/management authority.

**Decision gate:** Access API threat model in Phase 0; implementation in Phase 3.

**Owner:** ACP and security owners.

**Default if unresolved:** Access Lab shows only active actor and collection policy attachment metadata already available.

### O-006 — Field-level authorization editor

**Question:** Should Studio provide a field-policy editor?

**Recommendation:** Do not ship one until the backend exposes a versioned authoritative field-policy definition, inspection, and evaluation contract.

**Decision gate:** Phase 3 scope review.

**Owner:** ACP owner.

**Default if unresolved:** No field-policy editor.

### O-007 — Operational event retention

**Question:** How long can events be resumed and how are cursors scoped?

**Recommendation:** Actor- and filter-bound opaque cursor with a bounded replay window declared in capabilities.

**Decision gate:** Before Phase 2 event client implementation.

**Owner:** DefraDB events owner.

**Default if unresolved:** Live-only stream with no resume claim.

### O-008 — Materialized view identity

**Question:** Can materialized views become actor-independent, or must refresh identity remain part of semantics?

**Recommendation:** Treat refresh identity as semantically relevant until the backend guarantees and documents actor-independent materialization.

**Decision gate:** Before Phase 3 view diagnostics.

**Owner:** Query/view owner.

**Default if unresolved:** Identity unknown plus policy-dependent cache caveat.

### O-009 — Proof bundle contents

**Question:** Which blocks and signatures may be exported for offline verification?

**Recommendation:** Export only an authorization-filtered manifest and required reachable blocks, with encryption references but no keys.

**Decision gate:** Phase 4 proof-bundle design.

**Owner:** Security + CRDT owners.

**Default if unresolved:** JSON proof receipt without block bytes.

### O-010 — Action retry and cancellation

**Question:** Which action types are safely retryable or cancellable?

**Recommendation:** Declare behavior per action kind in capability/response fields; no generic buttons.

**Decision gate:** Rich action contract in Phase 3.

**Owner:** DefraDB operations owner.

**Default if unresolved:** Inspection only.

### O-011 — Embedded production default

**Question:** Should Studio be included and enabled by default in production DefraDB builds?

**Recommendation:** Include assets by default only after CSP, authentication, read-only deployment lock, and size budgets pass; operators can disable serving.

**Decision gate:** v1 packaging review.

**Owner:** DefraDB release and security owners.

**Default if unresolved:** Preserve explicit Explorer build tag.

### O-012 — Telemetry

**Question:** Is any remote usage telemetry acceptable?

**Recommendation:** Keep production telemetry off. Use moderated research and opt-in aggregate event export for product learning.

**Decision gate:** Before public beta privacy policy.

**Owner:** Product + security leadership.

**Default if unresolved:** No remote telemetry.

### O-013 — Desktop shell

**Question:** Is a desktop wrapper justified?

**Recommendation:** Decide only after evidence shows demand for node lifecycle, server-path backup UX, OS keychain, or local signing.

**Decision gate:** Phase 4 planning.

**Owner:** Product leadership.

**Default if unresolved:** Web only.

### O-014 — Saved workspace collaboration

**Question:** Where do shared queries and diagnostics live without creating a mandatory control plane?

**Recommendation:** Define a portable redacted workspace format first; add optional storage providers later.

**Decision gate:** Phase 4 collaboration design.

**Owner:** Product + architecture owners.

**Default if unresolved:** local-only saved queries.

## 6. Decision record format

New material decisions use:

```text
ID and title
Status: proposed | accepted | superseded
Date
Owners
Context
Decision
Alternatives considered
Consequences
Requirement/API/test impact
Supersedes / superseded by
```

Accepted decisions update the owning specification, workflow, architecture/API contract, and acceptance tests in the same change.

## 7. Escalation rules

Escalate before implementation when:

- a choice would collapse two evidence states;
- a new API may reveal protected existence or topology;
- a command’s scope/propagation/recovery is unclear;
- a framework or service would introduce a runtime cloud dependency;
- a library requires unsafe CSP behavior;
- an operation outcome could be unknown but the design assumes success/failure;
- a graph has no accessible equivalent;
- a private key would cross into browser JavaScript;
- the choice expands the v1 boundary beyond Phase 1 and Phase 2 outcomes.

No schedule pressure overrides a P0 safety or truthfulness rule. The safe release response is to disable or narrow a surface while preserving exact diagnostics.
