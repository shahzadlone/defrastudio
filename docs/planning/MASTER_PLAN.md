# DefraStudio master plan

## 1. Product thesis

DefraStudio is the visual development and operations instrument for DefraDB.
Its differentiator is not record CRUD. It is the ability to work with a
database while understanding why a value is current, how it is interpreted,
where it should move, who may act on it, and what evidence is unavailable.

The product combines two layers:

- familiar work: connect, model, browse, edit, query, index, and operate;
- system evidence: causal history, schema lineage, replica intent, authority,
  encryption/key state, signatures, and recovery.

The familiar layer creates approachability. The evidence layer creates trust.

## 2. Users and core jobs

### Application developer

- Create and inspect collections and versions.
- Browse, create, edit, and soft-delete documents.
- Compose, run, explain, subscribe to, and export DQL.
- Understand indexes, views, and Lenses.
- Move directly from a result to its schema or causal evidence.

### Node operator

- Connect to a node and determine whether it is safe to operate.
- Inspect peers, interests, replicators, one-shot sync, actions, and
  transactions.
- Diagnose missing data without calling every network state `sync`.
- Run consequential or destructive commands with exact scope and recovery
  information.

### Security and data steward

- Understand the accepted actor, DAC/NAC evidence, policy attachment,
  relationship state, key availability, and signature evidence.
- Keep authorization, decryptability, and transport success separate.
- Review every protected-data and diagnostic export before it leaves the
  browser.

### Distributed-systems debugger

- Navigate current heads, commit layers, competing deltas, missing
  dependencies, and causal ancestry.
- Distinguish server-reported, locally derived, inferred, and unknown facts.
- Export bounded proof receipts with reproducibility and limitation metadata.

## 3. Product principles

1. Evidence before status.
2. Context is always visible.
3. Domain distinctions are product features.
4. Generated operations stay inspectable.
5. Embedded mode is private and self-contained by default.
6. Safety is enforced at the command boundary.
7. Accessibility and responsive adaptation are release criteria.
8. Design cannot remove behavior.
9. Deferred features retain production-ready seams.
10. Testing, review, security, and truthful unsupported states are not cut.
11. The CLI is optional for normal DefraDB use whenever a safe GUI can expose
    equivalent behavior.
12. Local node/process/filesystem operations use an explicit narrow control
    plane, never a hidden general-purpose shell in the browser.
13. Historical and competing products remain internal research. DefraStudio
    does not name, link to, or imitate them in its ordinary product surface.

## 4. Information architecture

### Global shell

```text
Global context bar
  node | API/capabilities | actor/token | transaction | live | mode | safety

Primary navigation        Workspace                         Inspector
  Overview                  route header                      selected entity
  Data                      primary task                      evidence
  Query                     table/editor/graph                links/actions
  History & Verify
  Network
  Access
  Operations
  Settings

Optional transaction/action tray
```

The inspector is resizable and route-addressable. It preserves context while
the user compares results and can expand to a full route. It is not a modal.

### Workspaces

#### Overview

Answers: `Can I safely work with this node?`

- readiness checks with evidence and observation time;
- known actionable needs-attention items;
- visibility gaps separate from alerts;
- collection summary and recent local observations;
- direct routes to resolution.

No numeric health score is invented.

#### Data

Collection inventory plus tabs for Documents, Model, Versions, Indexes,
Views, Access, and Sync. The header distinguishes shared definitions from
node-local execution/configuration.

#### Query

Persistent local tabs with DQL, variables, operation name, endpoint/schema
fingerprint, transaction binding, result, explain result, bounded stream,
unsaved state, and reproducibility metadata.

#### History and Verify

Contextual or global CID/DocID/collection/version search, evidence summary,
bounded causal DAG, synchronized table, commit inspector, field provenance,
Why this value, signature verification, and proof receipt.

#### Network

List/matrix first, topology second. Local tabs: Peers, Collection x peer,
Subscriptions, Replicators, Sync jobs, Topology. Permanent legend:

`Connected != subscribed != replicated != authorized != converged.`

#### Access

Actor/token facts, Local or SourceHub DAC, NAC state, policy attachment,
relationship evidence, access checks, and key/signature state. Policy
catalogue/removal, owner/registration inspection, relationship listing, and
authoritative simulation remain capability-gated engine gaps.

#### Operations

Actions, Transactions, Data Import/Export, and Safety Center. Contextual
surfaces link to the same normalized action/transaction records.

#### Settings

Endpoint management, theme/density/motion, local storage and privacy,
diagnostics, feature flags, keyboard shortcuts, and build/capability metadata.

#### Node Lab

Node Lab is capability-gated and appears only when a trusted local companion
or browser-WASM runtime is available. It covers node creation, setup, binary
and data paths, configuration, start/stop/restart, logs, health, version,
keyring/identity setup, Data Import/Export, storage inspection, and safe
development purge. It never exposes an arbitrary shell command field.

## 5. Cross-workspace continuity

The following transitions are product-level contracts:

| Origin | Destination | Context preserved |
|---|---|---|
| Document row/result | Document inspector | node, actor, collection/version, DocID, originating query |
| Field | Why this value | field, DocID, heads, collection version |
| Explain plan node | Indexes | source query, plan node, candidate fields |
| Index | Action | collection, index identity, lifecycle execution |
| Peer relationship | Missing-data diagnostic | peer, movement type, collection/document scope |
| Diagnostic authority check | Access | actor, operation, resource |
| Commit | Time-travel query | CID, DocID, collection, selected fields |
| Collection version | Migration | source and destination versions |
| Mutation review | Query | exact generated DQL or HTTP request |

Back navigation restores the previous selection, filters, scroll, and draft
unless node or actor context changed. A context change invalidates protected
prior-context data before new work begins.

## 6. Critical workflows

### WF-01 - Connect and orient

1. Enter or select an endpoint.
2. Validate scheme, host, origin policy, and risk before transmitting a token.
3. Probe health, API/OpenAPI, capabilities, node identity, and safe context.
4. Show established facts, visibility gaps, unsupported capabilities, and
   failures separately.
5. Accept node and actor context explicitly.
6. Open Overview with readiness evidence and next actions.

### WF-02 - Change node or actor safely

1. Open context switcher.
2. Preview which requests, streams, drafts, caches, inspectors, and
   transactions are affected.
3. Cancel or resolve in-flight work.
4. Change context and synchronously remove protected prior-context data.
5. Never replay the last mutation automatically.

### WF-03 - Create a collection and first document

1. Author or import schema through a real parser.
2. Validate capabilities and show exact operation payload.
3. Preview shared definition, node-local consequences, policy binding, and
   actor context.
4. Create collection, then derive the document form from the accepted schema.
5. If policy-bound, require an actor because anonymous creation currently
   leaves the document unregistered and public.
6. Review and create the first document.
7. Link to Data, Query, History, Access, and generated request.

### WF-04 - Browse/edit/soft delete

1. Set projection, filter, order, page, deleted visibility, and live state.
2. Inspect nested values through bounded previews.
3. Review field changes with explicit null/clear semantics.
4. Save as a new commit or soft-delete with propagation explanation.
5. On conflict or partial failure, preserve both prior and returned evidence.

### WF-05 - Compose/run/explain/export DQL

1. Select tab context and schema fingerprint.
2. Compose manually or with the visual builder.
3. Inspect generated DQL and variables.
4. Execute through a cancellable request with correlation identity.
5. View result, GraphQL partial errors, client observation timing, and Explain
   as coordinated but distinct results.
6. Subscribe with bounded pause/resume behavior when supported.
7. Export only after reviewing scope, redaction, params hash, contract, and
   build identity.

### WF-06 - Trace and verify

1. Open a document, field, head, or CID.
2. Load a bounded graph and synchronized table.
3. Render API `heads` as causal parents and `links` as separate composition
   edges; discover current tips independently.
4. Inspect target kind, owner, causal height, schema version, delta, signature,
   encryption, dependencies, and bounds separately.
5. Warn on multi-parent replay, Lens bypass, current-state relations, and
   missing schema/key/access evidence.
6. Run Why this value only where supported.
7. Export a proof receipt that includes limitations rather than implying a
   complete proof.

### WF-07 - Configure movement and diagnose missing data

1. Select peer and scope.
2. Choose transport connection, passive interest, outbound replicator, or
   bounded one-shot sync explicitly.
3. Preview actor, direction, scope, persistence, and command.
4. Track a normalized action/job result.
5. For missing data, check visibility, authority, local presence, movement
   intent, schema, keys, and processing in order.

### WF-08 - Change authority safely

1. Choose explicit Local DAC, SourceHub DAC, or NAC workflow and verify
   backend/chain/node/actor/signer context.
2. Author the strict array-based policy or a supported direct/wildcard actor
   relationship with structured inputs.
3. Validate exact actor, resource, relation, permission expression, automatic
   owner behavior, and required read/update/delete labels.
4. Preview public/wildcard/lockout/P2P cache consequences, the generated
   command, and immediate nontransactional side effect.
5. Execute through the command gateway and preserve a backend-specific
   receipt.
6. Report access as granted, denied, public-unregistered, bypassed, unknown,
   unsupported, unauthorized, or
   failed.

### WF-09 - Critical local destruction

Truncate and purge use a route-sized review, not a generic dialog. It names
the exact endpoint, actor, target, local/propagated effect, transaction
behavior, partial-failure risk, recovery prerequisites, generated request,
and required typed target label.

### WF-10 - Create and operate a local node

1. Detect an installed/approved DefraDB runtime through the local companion or
   choose a supported managed download flow.
2. Select version, data/config paths, ports, storage engine, development mode,
   P2P, ACP, and keyring/identity options through validated fields.
3. Preview the complete generated configuration and command equivalent.
4. Check port/path conflicts, permissions, existing data, version
   compatibility, and rollback before changes.
5. Create or adopt the node without exposing a general shell.
6. Start the process and stream structured, redacted lifecycle logs.
7. Establish health, API, capabilities, node identity, and active endpoints.
8. Save the node as a local connection and open Overview.
9. Support stop/restart/update only through explicit process ownership and
   safe state checks.

### WF-11 - Run and analyze a query

1. Select or compose DQL/GraphQL with schema-aware completion and a visual
   builder.
2. Choose execution mode: normal, explain-simple, explain-execute, or any
   source-supported explain type exposed by capability negotiation.
3. Preview operation, variables, actor, transaction, node, limits, and whether
   explain may execute work or mutate state.
4. Execute with cancellation, correlation identity, and bounded results.
5. Present documents in coordinated table, document, JSON/tree, and raw modes.
6. Report only measurable facts: returned row/document count, loaded/displayed
   count, page/snapshot scope, client-observed duration, server-reported
   metrics, bytes when established, partial errors, cache state, and result
   limits.
7. Visualize the explain tree/graph, stages, indexes, joins, filters, and
   relative costs only when provided by the node. Never invent cost.
8. Allow a plan node to open its collection/index/schema context while
   preserving the query and result.
9. Compare two runs with parameters, actor/context, contracts, plans, results,
   timings, and caveats side by side.
10. Save/export a reproducible run manifest after redaction review.

### WF-12 - Inspect and compare historical state

1. Discover bounded current tips for one DocID or branchable collection.
2. Select a CID and inspect whether it is a field, document composite, shared
   field, or collection commit.
3. Choose an owner for shared field CIDs and resolve collection VersionID.
4. Inspect parent count and warn if multi-parent replay may be incomplete.
5. Query raw historical state with an `As of CID` banner and Lens-bypass badge.
6. Label nested relations as current state rather than historical snapshot.
7. Compare current/CID or CID/CID within strict replay budgets.
8. Preserve schema, node, actor, bounds, key/access gaps, and proof limits.

### WF-13 - Plan and activate a schema migration

1. Choose stable CollectionID plus exact source and destination VersionIDs.
2. Show global content identity and this node's overlay separately.
3. Author a structured change and inspect authored/resolved RFC 6902 patch.
4. Preview the version tree, LCA route, local activation, indexes, views,
   policies, embeddings, peers, saved queries, and transactions.
5. Build the ordered Lens pipeline with exact module hashes/arguments.
6. Test every required forward and inverse stage for the selected runtime;
   missing inverse/identity pass-through blocks ordinary branch activation.
7. Run a disposable DefraDB transaction preflight where supported and discard.
8. Revalidate name resolution and context, execute once, and inspect new global
   IDs, local overlays, actions, cache effects, and peer drift.

### WF-14 - Configure DAC or NAC

1. Open Access Studio with transport, DAC backend and NAC state visible.
2. For policy creation, parse strict YAML/JSON, show automatic owner, validate
   expression AST and exact DefraDB permission labels, then persist once.
3. For a relationship, resolve policy/resource/DocID and select supported
   direct actor or explicit wildcard.
4. For NAC, show exact status and admin/owner recovery path; disabling is
   fail-open and receives a route-sized review.
5. Keep Local/SourceHub transaction/finality and DefraDB transaction contexts
   separate.
6. Verify what the public API can observe and label registration, owner,
   decision explanation, catalogue, and audit gaps explicitly.

## 7. Delivery strategy

### R00 - Direction decision package

Goal: remove research ambiguity before implementation.

Deliverables:

- exact reference and asset audit;
- preservation manifest;
- canonical handbook, capability map, 67-command parity matrix, and specialist
  DQL, Explain, history, schema/Lens, ACP, and node-control contracts;
- three real-pixel visual candidates in light/dark;
- application, UI-library, quality, and asset-pipeline plan;
- initial maintainer feedback for brand, visual direction, type, density,
  motion, migration, and runtime.

Exit: the R00 draft record is explicit and identifies the required R01
refinement; no production visual system is locked by draft feedback.

### R01 - Design and asset foundation

Goal: turn the selected direction into an enforceable design contract.

Deliverables:

- non-final spectral refinement workshop with same-fixture theme pairs,
  original mark studies, real font specimens, guided builders, and detailed
  runtime/privacy/delivery decisions;
- production-target working `DESIGN.md`;
- semantic OKLCH token specification for light/dark plus high contrast, with
  static contrast evidence;
- typography, spacing, geometry, elevation, motion, density, syntax, graph,
  data-viz, focus, status, and content rules;
- approved DefraStudio lockup and asset provenance registry;
- selected WOFF2 fonts and OFL/license files;
- rendered design-lab screenshot baseline and verdict records.

Entry: R00 draft feedback and all eighteen R01 refinement choices received.
`R01_SELECTION_RECORD.md` is the canonical decision input.

Exit: 8/8 maintainer acceptance remains recorded and reproducible rendered/DOM
evidence passes for every selected palette/mark condition; theme/viewport,
accessibility, optical, qualifier-free/compact/motion asset, provenance, asset-
authorization, and static token-contrast gates pass; final styling is still
isolated from product behavior. Formal trademark/legal clearance remains an
R10 release gate.

### R02 - Toolchain and quality harness

Goal: establish a production-shaped, static TypeScript workspace.

Deliverables:

- strict TypeScript with `noUncheckedIndexedAccess` and explicit module rules;
- static React/Vite build;
- package boundaries and dependency rules;
- generated semantic-token package and a production component-workbench
  skeleton with deterministic screenshot baselines;
- unit, component, integration, property/golden, and browser harnesses;
- lint, format, typecheck, build, bundle, accessibility, secret, SCA, license,
  and asset-provenance checks;
- deterministic fixture server/adapter;
- CI and local commands with identical behavior.

Entry: D-R00-3, React/strict TypeScript/Vite, and npm as the canonical
package-manager/lockfile/CI truth are selected.
[ADR-0002](decisions/0002-select-web-toolchain.md) permits the neutral tooling
scaffold and cheap quality gates to begin while R01 validation remains open.
The fixture-only R01 candidate workbench permitted by ADR-0002 may validate
candidate tokens and styling in a separate build. Production promotion and
product behavior still require their owning R01/R02 gates.

Current progress: the npm workspace, exact foundation lockfile, strict
compiler/linter, initial neutral static foundation now replaced by the bounded
R04.2 fixture, native test, import-boundary,
distribution/CSP/bundle, license, deterministic-build, and CI definitions are
implemented. Registry-backed exact `npm ci --ignore-scripts`/advisory
certification and the remaining browser/accessibility/fixture deliverables stay
open. The separately built fixture-only candidate workbench exists; production
tokens, promoted component-library output, and saved browser evidence remain
R01-gated. The concise ownership handoff is maintained in
[`STATE.md`](../STATE.md#r02-remaining-handoff).

Exit: empty shell builds deterministically and every cheap gate is automated.

### R03 - Evidence and context kernel

Goal: establish the truth/safety model before feature UI.

Deliverables:

- exhaustive `Evidence<T>` union and provenance types;
- branded identifiers and parsers;
- node, actor, transaction, read-only, mode, and capability context;
- request identity and context-revision tokens;
- actor-aware query keys, stale-response suppression, and stream ownership;
- centralized redaction, structured diagnostic events, params hash, and build
  identity;
- shared command gateway with risk classification.

Current progress: R03.1 is complete in commit `d239667` under
[ADR-0003](decisions/0003-begin-domain-kernel-before-external-validation.md).
The dependency-free `@defrastudio/domain` workspace contains exhaustive
evidence/provenance, branded parser boundaries, separate node/actor/credential/
DAC/NAC/transaction/schema/temporal context, memory-only quarantine for
incomplete proof, and versioned structural query keys. R03.2 is complete under
[ADR-0004](decisions/0004-add-application-coordination-kernel.md). Its private,
framework/platform-neutral application package implements source-only request
settlement and stream ownership with structural context checks, truthful stop/
outcome-unknown semantics, transaction uncertainty, bounded stream admission,
and cleanup quarantine. All 65 focused application tests, the final 145-test
aggregate, A-008 automated evidence, and independent clean code/integration
audits pass after correction and replay.
R03.3 is complete under
[ADR-0005](decisions/0005-add-deterministic-parameter-and-build-identity.md)
in commit `bb06a28`
and owns bounded canonical parameter preparation, computed parameter identity,
and deterministic Studio build identity. Its 111 focused tests, final 190-test
aggregate, A-009, and independent clean audits pass after correction and
replay. R03.4 diagnostics/redaction is complete
under
[ADR-0006](decisions/0006-add-central-redaction-and-diagnostic-events.md): its
contract, ADR, threat model, and A-010 passed the required clean pre-source
audit. The source-only implementation provides its closed vocabulary,
authentic projections, bounded authority, and immutable manifest preview. Its
49 new tests, 37-test focused domain/behavior/privacy run, and 239-test aggregate pass;
the two identified P1 findings are corrected and the exact replay passes. The
independent post-source implementation/contract and security/privacy re-reviews
are CLEAN with no unresolved P0/P1/P2, and A-010 is PASS. R03.5's normative
command-gateway contract, ADR-0007, threat model, and A-011 passed independent
pre-source feasibility/API, security, and contract/API audits with no unresolved
P0/P1 or correction-required P2. The bounded source implementation is now
present: fixed catalog and authorities, shared command-resource ownership,
current-publication parameter binding, protected application-intent review,
acknowledgement/cancellation, one-shot adapter-preparation sealing, safe
receipts, and coordinator-bound request-classification grants. Its final exact-
tree aggregate passes 340/340 native tests, including the 170/170 focused R03.5
matrix, through canonical `npm run check`. Fresh final API/contract, security,
and corrected evidence/documentation audits are CLEAN with no unresolved P0/P1
or correction-required P2. A-011 is PASS. R03.4 and R03.5 include no
production crypto provider, adapter, node call, wire materialization, request
admission/dispatch, transport/network execution, storage, clock/timer,
diagnostic sink, or production UI.

Exit: PASS. Pure and integration tests prove no unknown-to-success promotion,
no cross-context protected cache reuse, and no command bypass. Contract-first
R04 continues with R04.1 and R04.2 complete; R04.3's accepted pre-source
contract is the next bounded slice.

### R04 - Fixture-first application shell

Goal: make the complete product architecture navigable before live breadth.

The first bounded slice is R04.1 canonical shell routing under the accepted
[R04_SHELL_ROUTING.md](R04_SHELL_ROUTING.md) contract and ADR-0008.
It freezes only pure path parse/serialize and bounded local profile-directory
resolution for landing plus the eight primary workspaces. Three clean A-012
pre-source reviews authorized its bounded source implementation; 25/25 focused
tests, the 365/365 aggregate, canonical validation, one corrected post-source
P2, and three clean final reviews now close A-012. It adds no React shell,
router/history integration, persistence, object identifier route, adapter,
capability handshake, node call, or production styling. R04.2 has since
completed through its independent A-013 gates; the remaining deliverables below
require later independent gates.

The accepted bounded R04.2 slice is governed by
[R04_FIXTURE_SHELL.md](R04_FIXTURE_SHELL.md), ADR-0009, and A-013. It may add
only a sanitized fixture-shell application subpath and static semantic React
fixture with non-interactive workspace vocabulary. Interactive and browser
navigation, public alias issuance, persistence, authentic context, adapters/
node calls, R03 authorities, object routes, and promoted styling remain
deferred. Its pre-source gate passed three fresh exact-tree review tracks after
one semantic correction. The bounded facade, 50-row golden, seven-region static
fixture, exact internal edge, and source/bundle quarantine are implemented;
automated source-exit evidence is green. Three final corrected-tree reviews are
CLEAN with no unresolved P0/P1/P2; A-013 is PASS.

Accepted R04.3 is the source-only local profile-reference authority governed by
[R04_PROFILE_REFERENCE_AUTHORITY.md](R04_PROFILE_REFERENCE_AUTHORITY.md),
accepted ADR-0010, and A-014. It establishes the contract for bounded runtime
issuance, private profile-key/alias bindings, permanent in-authority tombstones, and
record-bound registration leases plus generation-bound selection leases without
a Studio import. Retirement removes raw profile keys from authority-managed
maps, records, and lease metadata; aliases remain potentially sensitive,
runtime-only, and explicitly browser-forbidden. A-014's pre-source-only gate is
PASS after three clean independent final exact-tree reviews and the canonical
repository gate. No R04.3 source exists; A14-02 through A14-16 remain pending.

The intended later order is durable mapping/migration/quarantine, protected-
context invalidation on profile selection, raw browser/history integration,
mounted navigation with live accessibility evidence, and finally authentic
adapter-backed context. None is implied by the accepted R04.3 contract.

Deliverables:

- route model and deep-link resolver;
- global context bar;
- adaptive primary navigation;
- typed inspector shell;
- transaction/action tray;
- global error boundary, empty/unsupported/not-authorized/partial states;
- light/dark/system/high-contrast/reduced-motion controls;
- compact, medium, wide, and canvas compositions.

Exit: every workspace is reachable, context is visible, keyboard order is
correct, and 360px observation/safety flows pass with fixtures.

### R05 - Historical data-workflow parity

Goal: preserve the useful historical product without inheriting its unsafe
architecture.

Slices, each independently gated:

1. endpoint management and Overview;
2. query tabs, editor, builder, execution, and stream;
3. collection/document browse and mutations;
4. schema table/SDL/graph and parser-backed changes;
5. peers, subscriptions, and replicators;
6. commit feed, table/graph, lookup, and diffs;
7. views and materialization actions.

Exit: every historical preservation row is PASS, deliberately modernized, or
explicitly capability-blocked. No P0 historical behavior survives.

### R06 - Query and API reference

Goal: integrate the best audited historical workbench ideas safely.

Deliverables:

- GraphQL/DQL workbench mode;
- lazy OpenAPI reference;
- typed remote and WASM adapters with staged boot;
- explicit SourceHub/Local ACP mode selection;
- policy, schema binding, relationship, and access workflows through the
  command gateway;
- optional redacted SDK inspector, never a default global raw client.

Entry: file-level historical-reference licensing/provenance decision.

Exit: no silent fallback, key deletion, wildcard credential CORS, raw secret
exposure, or unreviewed relationship change.

### R07 - Embedded and hosted-direct delivery proof

Goal: prove the two accepted runtime modes.

Deliverables:

- same-origin embedded static assets;
- hosted direct-connect diagnostics and safe CORS/TLS behavior;
- route precedence and bounded SPA fallback;
- runtime About manifest;
- deterministic archive, checksum, SBOM, signature/attestation, provenance,
  compatibility matrix, and rollback pin;
- no required production third-party request.

### R08 - Phase 1 development studio

Goal: a credible daily DefraDB developer/operator beta.

Deliverables:

- node onboarding and capability readiness;
- collection modeling/creation and document forms;
- complete DQL execution, Explain, export, and subscription lifecycle;
- indexes, encrypted indexes, views, and Lenses;
- Local/SourceHub DAC, NAC, strict policy and relationship workflows;
- transactions, actions, Data Import/Export semantics, and critical safety
  center;
- current peer, interest, replicator, and one-shot sync tools;
- beta accessibility, scale, browser, security, and usability hardening.

### R09 - Phase 2 evidence and verification

Goal: DefraStudio v1 rather than only a database beta.

Deliverables:

- bounded causal graph plus table and commit inspector;
- current/CID and CID/CID comparison, CRDT field timelines, raw historical
  state, schema-version mapping, and dependency evidence;
- signature verification, Why this value, and proof receipts;
- durable sync jobs and operational events;
- missing-data diagnosis and collection-by-peer evidence matrix;
- v1 resilience, privacy, scale, and release gate.

### R10 - Later capability-gated work

- schema and Lens evolution/dry run;
- Access Lab and authoritative simulation;
- richer action lifecycle;
- authorized fleet comparison and remote proof bundles;
- optional desktop shell and portable/shared workspaces.

## 8. Workstreams and dependencies

| Workstream | Owns | Depends on |
|---|---|---|
| Product/IA | terminology, workflows, reachability, capability states | reference audit and DefraDB contracts |
| Domain/application | evidence, context, commands, diagnostics, receipts | R03 decisions |
| Adapters/contracts | HTTP/OpenAPI, DQL, SSE, events, WASM, SourceHub | capability/API evidence |
| Design system | tokens, primitives, patterns, themes, assets | R00 direction choice |
| Feature migration | parity slices and new workflows | domain/adapters plus UI system |
| Delivery | embed, hosted-direct, artifact identity, rollback | static build and DefraDB integration |
| Quality/security | tests, threat models, accessibility, performance, SCA | every stage, not a final phase |

Only one product-behavior source slice is current in a single working tree.
Independent research and review may run in parallel. R04.2 is the latest
completed product-behavior slice under ADR-0009 and A-013. Its 382/382 native
aggregate, canonical full gate, and three clean final post-source reviews pass
after correction and replay. Accepted R04.3 is the only authorized next source
slice and has not started. R04.2 builds on R04.1 under ADR-0008 and A-012,
whose 25/25 focused matrix, 365/365 native aggregate, canonical full gate, and
three clean final post-source reviews pass after one corrected P2. R04.1 builds
on R03.5 under
[ADR-0007](decisions/0007-add-source-only-command-gateway.md), building on
completed R03.4 under
[ADR-0006](decisions/0006-add-central-redaction-and-diagnostic-events.md),
building on completed R03.3 parameter/build identity under
[ADR-0005](decisions/0005-add-deterministic-parameter-and-build-identity.md),
R03.2 coordination under
[ADR-0004](decisions/0004-add-application-coordination-kernel.md), and the
committed R03.1 foundation under
[ADR-0003](decisions/0003-begin-domain-kernel-before-external-validation.md).
R03.4's contract, ADR, A-010 acceptance
ledger, and threat model passed the fresh independent pre-source audit. Its
source-only implementation and automated verification are complete. Both
independent post-source re-reviews are CLEAN after two P1 corrections and exact
replay, with no unresolved P0/P1/P2; A-010 is PASS. R03.5's pre-source contract
set and A-011 passed independent feasibility/API, security, and contract/API
audits with no unresolved blocking finding. Source implementation was authorized
and is now complete. Its 170/170 focused matrix, 340/340 native aggregate,
canonical `npm run check`, and fresh final API/contract, security, and corrected
evidence/documentation audits pass with no unresolved P0/P1 or correction-
required P2; A-011 is PASS. Adapters, runtime effects, and UI remain prohibited.
The remaining R01 rendered/release validation and R02 registry-backed
certification are evidence workstreams; they do not authorize concurrent UI,
adapter, command, or node behavior. Other implementation slices do not share
mutable state without separate branches/worktrees.

## 9. Definition of ready

A stage starts only when:

- observable acceptance criteria and edge cases are written;
- required user choices are resolved;
- source revisions, fixtures, credentials, and contracts are available;
- risky surfaces and applicable security/privacy/migration gates are named;
- the rollback or quarantine strategy is known;
- non-trivial product, visual, dependency, and architecture choices have
  maintainer confirmation.

## 10. Definition of done

A stage advances only when:

- unit and integration tests pass;
- property/golden tests cover stable parsers, normalization, redaction, and
  generated operations where applicable;
- edge cases are revisited after implementation;
- the complete manual regression checklist has fresh builder evidence;
- an independent reviewer re-runs affected checks and records fresh evidence;
- browser-visible changes pass live responsive, theme, keyboard,
  accessibility, console, network, and non-blank screenshot checks;
- relevant security, privacy, dependency, API, performance, observability,
  rollback, and asset-provenance gates pass or are explicitly not applicable;
- all P0/P1 audit findings are resolved;
- state, spec, assumptions, decisions, changelog, and lessons reflect reality;
- a clean Conventional Commit exists and is not pushed automatically.

## 11. Risk register

| ID | Severity | Risk | Control |
|---|---|---|---|
| R-001 | P0 | Cross-actor protected data leaks through cache, storage, or streams | Context-complete identity, synchronous invalidation, isolation tests |
| R-002 | P0 | UI presents inferred causal relationships as verified facts | Edge provenance union, visual distinction, authoritative table, contract tests |
| R-003 | P0 | Visual schema editor silently drops directives | AST-backed parser, exact payload, unsupported blocker, round-trip tests |
| R-004 | P0 | Historical key/fallback behavior enters production | Quarantine source, explicit mode choice, command gateway, provenance review |
| R-005 | P0 | Release archive is downloaded/embedded without integrity evidence | Digest, signature/attestation, SBOM, source mapping, atomic extraction, rollback |
| R-006 | P1 | Broad scope produces an impressive shell with shallow workflows | Vertical slices, parity manifest, fixture/live gates, no route marked done without end-to-end evidence |
| R-007 | P1 | Design system becomes decorative and hides unknown state | Evidence-state components first, status grammar tests, no color-only meaning |
| R-008 | P1 | Dense desktop model fails compact and touch operation | Behavior-first breakpoints, full-screen inspectors, list-first graphs, 44px targets |
| R-009 | P1 | Source product colors become generic status colors | Explicit color ownership and semantic palette separation |
| R-010 | P1 | Brand assets ship without redistribution provenance | Asset register, internal authorization, hashes, licenses, controlled subset |
| R-011 | P1 | Graph/editor dependencies exceed performance/CSP budgets | Route lazy loading, worker layout, library gates, bundle CI, static CSP test |
| R-012 | P1 | Raw API/plugin types leak into UI and freeze contracts | Domain normalization and import-boundary enforcement |
| R-013 | P1 | Tokens or protected payloads enter URLs, logs, diagnostics, or exports | Central redaction, safe event vocabulary, secret corpus tests, manifest preview |
| R-014 | P2 | Historical features poll or stream while hidden | Route lifecycle ownership and subscription cleanup tests |
| R-015 | P2 | Persisted pane sizes/state corrupt across devices or versions | Semantic layout preferences, clamping, versioned migrations, quarantine |

## 12. Quantitative release budgets

These are existing project gates, not product claims:

| Measure | Budget |
|---|---:|
| Initial shell JavaScript, compressed | 250 KiB |
| Initial shell CSS, compressed | 80 KiB |
| Initial route transfer excluding user data | 600 KiB |
| p75 LCP on the reference profile | 2.5 seconds |
| p75 INP | 200 milliseconds |
| CLS | 0.10 or less |
| Default subscription buffer | 1,000 events maximum |
| Subscription feature memory over idle | less than 100 MiB |
| Initial bounded history graph | 250 nodes or configured depth, whichever is lower |
| Initial layout of a 1,000-node graph | 2 seconds |
| Selection of an already rendered graph node | 100 milliseconds |

Any budget change requires an ADR and before/after evidence.

## 13. Accepted R01 inputs and parallel tooling slice

The current accepted R01 inputs are:

1. `DefraStudio` / `DefraStudio for DefraDB` with a new Causal Aperture symbol,
   not the DefraDB symbol and not `DefraDB-endorsed` product copy.
2. One Causal Atlas evidence structure with Sovereign Instrument pane
   discipline, the selected P11 Polar Aurora light/dark application palette,
   the selected Spectral Aperture brand colorway, ambient framing around opaque
   work panes, balanced Funnel/Inter roles, variance 7, causal-trace motion 5,
   global density 7 with workspace/pane overrides, adaptive compact mark,
   About-only companion line, and bounded 1.34 second brand reveal.
3. Clean-room MIT implementation using the preservation manifest as a behavior
   contract, with direct reuse limited to separately reviewed MIT utilities
   that retain upstream notices and file-level provenance.
4. React + strict TypeScript + Vite static output, organized as a workspace of
   framework-independent domain/application packages and UI packages.
5. npm owns the repository lockfile and CI truth; consumer documentation may
   still cover npm, pnpm, Yarn, and Bun.
6. Browser-WASM is disposable/untrusted, browser P2P stays unavailable until
   dial/session/certificate/recovery proof, and fresh WASM NAC is unavailable
   pending a bootstrap bridge.
7. Studio adds no extra NAC recovery administrator, never offers node identity
   as an ordinary actor, supports companion and browser SourceHub signer
   bridges, and uses encrypted-vault identity/draft defaults with a visible
   session-only mode.
8. The companion uses a broader reviewed typed capability registry without
   arbitrary shell/path/environment execution and gates Linux, then macOS,
   then Windows.

The exact design, runtime, authority, privacy, and delivery values are recorded
in `docs/design/R01_SELECTION_RECORD.md`; ADR-0002 records the accepted web
stack and R01 candidate-workbench boundary. Selection and 8/8 maintainer visual
acceptance are complete; technical validation and production promotion are not.
R01 continues with reproducible rendered/DOM evidence plus browser/
accessibility/optical and asset-gap evidence using the isolated component
workbench. R02 retains its external exact-install and CI certification gates.
ADR-0003 establishes the committed framework-independent R03 domain kernel;
ADR-0004 establishes its completed source-only application coordination slice;
ADR-0005 establishes the completed R03.3 parameter/build-identity boundary;
ADR-0006 constrains the completed, clean-audited R03.4 diagnostic authority; and
ADR-0007 constrains the completed source-only R03.5 command-preparation
authority. No R03 slice promotes production semantic
tokens, component styling, adapters, diagnostic sinks, transports, wire
materialization, request admission/dispatch, network/runtime execution, command
execution, or node behavior.
