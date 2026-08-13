# 06 — Delivery plan

## 1. Delivery strategy

Defra Studio ships in two arcs:

1. establish a credible daily database development experience;
2. add the causal, verification, and network evidence that defines the product.

Phase 1 may ship as a beta foundation. General availability requires Phase 2 because a CRUD/query tool without DefraDB’s trust workflow does not satisfy the product promise.

Delivery is outcome-gated rather than date-gated. Calendar estimates are produced after Phase 0 prototypes and contract spikes reveal the actual backend and Explorer migration cost.

## 2. Workstreams

| Code | Workstream | Ownership |
|---|---|---|
| WS-A | Product language, research, usability, design system | Product design + product |
| WS-B | Application shell, routing, context, accessibility | Frontend |
| WS-C | HTTP/DQL/SSE adapters and domain model | Frontend + DefraDB API |
| WS-D | Collections, documents, query, indexes | Frontend + DefraDB query/schema |
| WS-E | History, verification, CRDT explanation | Frontend + DefraDB CRDT/block |
| WS-F | P2P, sync jobs, events, diagnosis | Frontend + DefraDB P2P |
| WS-G | Identity, ACP, encryption, access simulation | Frontend + security/ACP |
| WS-H | Transactions, actions, safety, backup semantics | Frontend + DefraDB operations |
| WS-I | Build, embedded packaging, compatibility, release | Frontend + DefraDB release |
| WS-J | Test fixtures, performance, accessibility, security | Quality + all engineering |

Each workstream has frontend and backend acceptance where applicable. A polished screen does not close an epic while its evidence contract remains heuristic unless the release explicitly scopes it as provisional.

## 3. Dependency graph

```mermaid
flowchart TD
    P0A[Domain language and evidence states]
    P0B[Capability and actor contracts]
    P0C[Adapter and fixture harness]
    P0D[Signature workflow prototypes]
    P0E[OpenAPI and CORS corrections]

    P0A --> P1A[Application shell and context]
    P0B --> P1A
    P0C --> P1B[Collections and documents]
    P0C --> P1C[DQL, SSE, explain]
    P0E --> P1D[Hosted mode and transactions]
    P1A --> P1B
    P1A --> P1C

    P0D --> P2A[History and verification]
    P0C --> P2A
    P0B --> P2B[Network evidence and diagnostics]
    P1B --> P2A
    P1C --> P2A
    P1D --> P2B

    P2A --> P3A[Schema and Lens evolution]
    P0B --> P3B[Access Lab]
    P2B --> P4A[Fleet and remote comparison]
    P2A --> P4A
```

## 4. Phase 0 — Contracts and prototypes

### 4.1 Goal

Agree on the truth model, remove known browser/API blockers, and prove the highest-risk interactions before broad production implementation.

### 4.2 Product deliverables

- Stable terminology and status taxonomy.
- Five-axis domain model.
- Desktop and compact shell prototype.
- Three signature workflow prototypes:
  1. inspect a document and explain its current value;
  2. diagnose why a document did not arrive;
  3. simulate whether an actor can perform an operation.
- Mutation and critical-destruction review prototypes.
- Usability baseline using current Explorer/CLI.
- Accessibility interaction model for DAG and topology alternatives.

### 4.3 Frontend engineering deliverables

- TypeScript domain package with exhaustive evidence states.
- Endpoint/actor/transaction cache partition model.
- Adapter fixture harness.
- Command gateway with read-only and context guards.
- Redaction package and sensitive-data corpus.
- Static embedded/hosted build spike.
- Authenticated GraphQL SSE spike.
- Graph scale/accessibility spike.
- Storage schema and migration harness.

### 4.4 Backend deliverables

- Correct OpenAPI schema for index lifecycle responses.
- CORS support and test for `x-defradb-tx`.
- Capability/status contract.
- Accepted session/actor contract.
- Structured commit inspection and verification contract design.
- Value-explanation contract design.
- Sync-job contract design.
- SPA route fallback or an explicit routing strategy for embedded deployment.
- Static artifact checksum verification design.

### 4.5 Fixture deliverables

Deterministic scenarios:

- ordinary collection and documents;
- concurrent LWW heads with deterministic tie;
- counter updates;
- branchable collection;
- soft-deleted document;
- valid, invalid, unsigned, and unknown-signer signatures;
- encrypted field without a local key;
- placeholder version and missing Lens;
- regular index building/ready/failed;
- connected peer with no interest;
- interest with no backfill;
- active/inactive replicator;
- successful, timed-out, and unknown-outcome sync;
- policy-filtered document;
- truncate partial-failure simulation.

### 4.6 Research and usability gates

With representative application developers and node operators:

- at least 90% distinguish soft delete, truncate, and purge;
- at least 80% distinguish connection, subscription, replicator, and one-shot sync;
- at least 80% explain multiple heads and causal height;
- no participant interprets unknown evidence as healthy;
- keyboard users can select a graph node through the alternative list and reach the same inspector.

### 4.7 Exit criteria

Phase 0 completes only when:

1. frontend domain types are reviewed by DefraDB owners;
2. P0 API schemas have owners and accepted versions;
3. OpenAPI drift and CORS transaction blockers have an implementation path;
4. all three prototypes pass comprehension gates;
5. the graph prototype meets the reference scale and accessibility bar;
6. redaction tests pass;
7. Explorer migration strategy is recorded;
8. Phase 1 work is estimable by the delivery team.

### 4.8 Cut line

Nothing in Phase 0 is optional for starting Phase 1 except the full access simulator backend implementation. Its contract and prototype remain required; implementation lands in Phase 3.

## 5. Phase 1 — Development Studio beta

### 5.1 Goal

Turn Explorer into a credible daily application-development and single-node operations tool with DefraDB-aware language and context.

### 5.2 Epics

#### E1 — Connection and shell

Requirements: CTX-001 through CTX-007, OVR-001 through OVR-005.

Deliver:

- embedded onboarding;
- hosted direct-connect wizard;
- persistent context bar;
- capability sheet;
- actor/token state;
- global read-only mode;
- readiness and visibility gaps;
- node/actor switch safeguards.

#### E2 — Collection model

Requirements: COL-001 through COL-006, COL-009.

Deliver:

- collection list and detail;
- model field table and deterministic relationship view;
- synchronized visual/SDL create flow;
- branchability, policy, relation, and embedding review;
- active and inactive version selection.

#### E3 — Document workspace

Requirements: DOC-001 through DOC-009.

Deliver:

- table/document/JSON modes;
- field projection, filter, order, pagination, deleted visibility;
- schema-generated create/edit;
- relations and counters;
- protection and embedding egress review;
- document inspector shell;
- soft-delete workflow.

#### E4 — Query workbench

Requirements: QRY-001 through QRY-009 and QRY-011.

Deliver:

- persistent tabs;
- DQL editor, variables, introspection, autocomplete;
- operation classification and mutation review;
- table/tree/JSON/raw results;
- authenticated SSE subscriptions;
- simple and execution-backed explain;
- local history/favorites;
- sanitized export formats;
- time-travel guardrails.

#### E5 — Indexes and views

Requirements: OPS-001 through OPS-006.

Deliver:

- normalized regular index lifecycle;
- encrypted-index separation;
- node-local scope language;
- basic view/Lens pipeline inspection;
- materialized refresh action state;
- explain-to-index linkage where current plan data permits.

#### E6 — P2P configuration

Requirements: NET-001 through NET-005.

Deliver:

- peer list and detail;
- connect/disconnect;
- collection/document passive interests;
- outbound replicators with direction and status;
- current synchronous one-shot sync with progress-unavailable language;
- permanent edge legend;
- list-first topology foundation.

#### E7 — Transactions, actions, and safety

Requirements: OPS-007 through OPS-010, SAF-001 through SAF-007.

Deliver:

- transaction tray with client-estimated TTL;
- current action center;
- contextual action linking;
- edit/soft-delete review;
- operational confirmations;
- truncate and purge dedicated flows;
- server-filesystem backup language.

#### E8 — Packaging and quality

Requirements: all Phase 1 non-functional requirements.

Deliver:

- embedded release artifact;
- hosted static build;
- CSP/security headers;
- storage migrations;
- contract compatibility suite;
- compact mode;
- accessibility pass;
- performance budgets;
- release provenance and checksum.

### 5.3 Beta entry gate

Internal beta begins after E1, E3, and E4 work together against a supported fixture node and critical command guards pass.

### 5.4 Phase 1 exit criteria

- Application developer can connect, create a collection/document, query, explain, index, subscribe, edit, soft delete, and export.
- Operator can distinguish and configure four network relationship types.
- Hosted and embedded modes pass their browser matrices.
- Cross-origin transaction preflight passes.
- No raw adapter shape reaches feature components.
- OpenAPI/live response compatibility passes.
- Read-only command-boundary tests pass.
- Truncate and purge safety tests pass.
- WCAG critical-path audit has no P0 or P1 issues.
- No token or protected-data leak appears in the diagnostic corpus.

### 5.5 Phase 1 cut candidates

May move to Phase 2 without blocking beta:

- visual query builder round-trip;
- advanced relationship diagram editing;
- view transformed-output diff;
- heuristic index recommendation beyond matching ready/building indexes;
- topology graph, provided list/matrix semantics exist.

Cannot be cut:

- context bar;
- read-only guard;
- exact request preview;
- soft-delete/truncate/purge distinctions;
- P2P relationship distinctions;
- index lifecycle truth;
- authenticated subscription behavior;
- cache partitioning.

## 6. Phase 2 — Defra Studio v1

### 6.1 Goal

Make causality, verification, and synchronization evidence the product’s defining experience.

### 6.2 Backend prerequisites

- structured commit detail;
- structured signature verification;
- Why-this-value explanation;
- sync jobs;
- authorized operational events at least for sync/action/merge outcomes;
- evidence-safe dependency completeness;
- explicit limits for history depth and event retention.

If a prerequisite does not land, the corresponding UI cannot substitute a client inference and still count toward v1.

### 6.3 Epics

#### E9 — Document and collection history

Requirements: HIS-001 through HIS-004, HIS-009, HIS-010.

Deliver:

- causal DAG;
- synchronized table;
- collection/document/field layers;
- bounded expansion;
- commit inspector;
- global ID search;
- list alternative and screen-reader summary.

#### E10 — Verification and explanation

Requirements: HIS-005, HIS-006, HIS-008, SEC-010.

Deliver:

- structured signature states;
- dependency completeness;
- Why this value for supported CRDTs;
- proof receipt;
- authorization-aware evidence.

#### E11 — State comparison

Requirements: HIS-007, QRY-011.

Deliver:

- current versus CID;
- CID versus CID;
- head-set versus head-set;
- materialized, schema, causal, signature, and presence differences;
- reconstruction cost and relationship limitations.

#### E12 — Network evidence

Requirements: NET-006 through NET-009.

Deliver:

- durable sync-job state;
- operational event consumption;
- collection-by-peer matrix;
- topology edge selection;
- known/unknown remote evidence;
- direct links among jobs, peers, documents, and commits.

#### E13 — Missing-data diagnostic

Requirements: NET-007 and NET-008.

Deliver:

- seven ordered checks;
- observable/partial/unavailable/not-authorized labeling;
- evidence manifest;
- next-surface navigation;
- resolution confirmation.

### 6.4 V1 exit criteria

- All v1 acceptance scenarios pass.
- Why-this-value result matches DefraDB’s authoritative resolution for fixture histories.
- Signature state test matrix passes.
- No graph labels causal height as time.
- Proof receipt reconstructs the selected fixture state independently.
- Missing-data diagnostic reaches the correct layer in benchmark scenarios.
- Sync-job outcome survives page navigation and reconnect.
- Unknown remote auth/schema/key/convergence stays unknown.
- Phase 1 regressions remain green.
- Moderated differentiation and comprehension measures meet product thresholds.

### 6.5 Phase 2 cut candidates

May move to Phase 3:

- global batch verification;
- collection-level graph beyond branchable collections;
- export bundle containing block bytes;
- advanced graph layout controls.

Cannot be cut from v1:

- contextual document DAG/table;
- commit inspector;
- structured signature states;
- Why this value for default field CRDTs;
- proof receipt JSON;
- durable sync-job result;
- missing-data diagnosis;
- collection-by-peer unknown-state semantics.

## 7. Phase 3 — Governance and evolution

### 7.1 Goal

Let teams inspect authority, test decisions, and evolve schemas without client-side semantic guesswork.

### 7.2 Epics

- Policy listing and source editor.
- Relationship explorer and authorized pagination.
- Access simulation with DAC/NAC trace and separate key result.
- Version lineage and two-version diff.
- Patch and Lens dry-run.
- Version creation and activation separation.
- View/Lens stage previews and materialization diagnostics.
- Rich action history, progress, and declared retry/cancel.
- Server-authoritative transaction status.
- Safe permission-aware statistics.

### 7.3 Exit criteria

- Simulation matches actual authorization behavior in fixture tests.
- Protected policy/relationship evidence does not leak through list counts or traces.
- Dry-run creates and activates nothing.
- Lens failures and information loss are reported on deterministic samples.
- Materialized view identity caveat is resolved by evidence or remains explicitly unknown.
- Rich action controls appear only when capability declares safe support.

## 8. Phase 4 — Fleet and collaboration

### 8.1 Goal

Extend the proven single-node model to multiple saved environments without requiring a centralized cloud control plane.

### 8.2 Candidates

- multiple saved node environments;
- authorized remote head/proof comparison;
- fleet readiness and capability drift;
- shared redacted diagnostic reports;
- shared query metadata without credentials;
- alerts over authorized event contracts;
- offline proof bundles;
- desktop wrapper and local signing bridge;
- carefully bounded natural-language assistance.

### 8.3 Entry gate

Phase 4 begins only after:

- v1 single-node comprehension targets are met;
- remote summary/proof authorization is threat-reviewed;
- team storage has an explicit local-first and privacy model;
- a cloud service is not required for basic node administration.

## 9. Team shape

The minimum sustained delivery shape contains:

- product lead with DefraDB domain ownership;
- product designer with systems/data-tool experience;
- frontend technical lead;
- frontend engineers spanning editor/data-grid/graph/accessibility work;
- DefraDB API engineer;
- DefraDB domain engineers rotating from schema/query, CRDT/block, P2P, and ACP;
- quality engineer owning contract and multi-node fixtures;
- security reviewer for credentials, introspection, and proof;
- technical writer or UX content owner for exact operational language.

Not every specialist is full-time in every phase. Phase 0 requires participation from all domains because contract mistakes are more expensive after UI implementation.

## 10. Parallelization rules

Safe parallel work:

- shell and design system alongside backend contracts;
- collection/document UI against versioned fixtures;
- query editor alongside OpenAPI adapter;
- graph renderer against fixed commit fixtures;
- safety flows against command mocks;
- accessibility alternatives alongside visual graphs.

Unsafe parallel work:

- declaring verification UX final before structured states are agreed;
- building authoritative access simulation in the browser;
- building a universal sync badge before scoped evidence exists;
- binding feature components directly to provisional endpoint JSON;
- shipping hosted transactions before preflight support passes;
- implementing fleet views before single-node evidence semantics are stable.

## 11. Definition of ready

An epic enters implementation when:

1. owning requirement IDs are listed;
2. workflow and error branches are specified;
3. domain types and evidence states are known;
4. API contract or versioned fixture exists;
5. authorization and redaction behavior is reviewed;
6. accessibility behavior is defined;
7. analytics fields are classified safe;
8. acceptance tests are enumerated;
9. dependency and capability gates are explicit;
10. no critical product decision is hidden inside a visual mock.

## 12. Definition of done

An epic is done when:

1. requirements and workflow paths are implemented;
2. domain, adapter, component, and end-to-end tests pass;
3. unknown/unsupported/not-authorized states are exercised;
4. keyboard and screen-reader paths pass;
5. compact and wide layouts pass;
6. command guards and redaction tests pass;
7. performance budgets pass;
8. exact request export is correct and credential-free;
9. documentation and decision log reflect final behavior;
10. product/design/backend owners accept the evidence semantics.

## 13. Rollout

### Stage 1 — Fixture-only internal

- deterministic nodes;
- destructive operations isolated;
- contract and domain testing;
- no production credentials.

### Stage 2 — Internal development nodes

- real schemas and histories;
- embedded mode primary;
- hosted mode security diagnostics;
- task baseline comparison.

### Stage 3 — Design-partner beta

- selected application developers and operators;
- opt-in local diagnostic export;
- capability matrix for each node;
- rapid rollback through pinned asset release.

### Stage 4 — Public beta

- documented supported DefraDB versions;
- known limitations visible in-product;
- security contact and support diagnostic flow;
- Phase 1 complete, Phase 2 features may be marked preview until all v1 gates pass.

### Stage 5 — v1 general availability

- Phase 1 plus Phase 2 complete;
- release acceptance signed;
- migration and rollback tested;
- compatibility and security matrices published.

## 14. Release governance

Every release candidate includes:

- requirements trace report;
- API compatibility report;
- accessibility report;
- performance report;
- security/redaction report;
- supported browser matrix;
- embedded and hosted end-to-end result;
- migration and rollback result;
- open P0/P1 risk review;
- known limitation copy.

A release is blocked by:

- a false evidence claim;
- a credential leak;
- an actor cache-isolation failure;
- a mutation bypassing read-only mode;
- a critical operation missing safety context;
- OpenAPI/live response mismatch on a used endpoint;
- inaccessible critical path;
- unaudited introspection leakage;
- unbounded history, stream, or raw-payload rendering.
