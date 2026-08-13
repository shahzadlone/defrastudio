# 03 — Core workflows

## 1. Workflow conventions

Each workflow defines:

- **Outcome:** the user result.
- **Entry points:** where it begins.
- **Preconditions:** facts required before dispatch.
- **Primary path:** the intended sequence.
- **Branches:** failure, capability, authorization, and recovery behavior.
- **Completion:** the state that counts as done.
- **Instrumentation:** privacy-safe events used to evaluate the flow.

Instrumentation names describe interaction only. Event payloads must not include endpoints, identities, CIDs, DocIDs, collection names, query text, variables, policy content, document values, or tokens.

## 2. Shared workflow state

All commands bind to an immutable execution context captured at dispatch:

```text
ExecutionContext
  nodeKey
  normalized endpoint
  API contract version
  capability document revision
  actor fingerprint or anonymous
  transaction ID or none
  read-only state
  request correlation ID
```

If node, actor, transaction, or read-only state changes before a response returns:

- the network request is cancelled when possible;
- a late response is ignored by the active workspace;
- no protected response enters the new context cache;
- a completed mutation is recorded under its original context and shown in an explicit result notice;
- the mutation is never replayed.

## 3. WF-01 — Connect to and understand a node

**Release:** Phase 1
**Outcome:** The user reaches Overview with a verified endpoint context and understands which facts are known.

### Entry points

- first application launch;
- **Add node** from the node switcher;
- a deep link whose local `nodeKey` is unresolved;
- **Reconnect** after a compatibility failure.

### Preconditions

- Embedded mode supplies the current origin as a candidate.
- Hosted mode starts with no implied node.
- No credential is read from a URL.

### Primary path

1. Studio proposes the current origin in embedded mode or asks for an HTTPS/HTTP endpoint in hosted mode.
2. The user names the endpoint locally.
3. Studio normalizes the URL and previews the exact origins and API paths it will contact.
4. Studio requests `/health-check`.
5. Studio requests `/openapi.json`.
6. Studio selects a compatible `/api/v1` or declared API base.
7. Studio requests the versioned capability document. Before that contract exists, it derives a conservative provisional capability set from OpenAPI paths and sanitized node options.
8. Studio requests public node identity and safe node options when authorized.
9. If the user supplied a bearer token, Studio performs an authenticated benign request and classifies the result.
10. Studio stores endpoint metadata locally without a token and opens Overview.
11. The context bar shows node, actor, token, development, capability, transaction, live, and read-only state.

### Branches

| Condition | Behavior |
|---|---|
| DNS or host unreachable | Show network failure and retain editable endpoint. |
| TLS failure | Explain certificate or protocol failure; do not offer an insecure bypass in hosted production. |
| CORS rejection | Explain that the browser reached the host but the origin was not permitted; show the requesting origin. |
| Health succeeds, OpenAPI fails | Mark API contract unavailable and block unsupported application entry. |
| API contract incompatible | Show supported client range and node contract; permit sanitized diagnostic copy. |
| No token | Continue as anonymous and let protected requests return typed authorization states. |
| Token expired | Keep endpoint, reject actor activation, and prompt for a replacement token. |
| Audience mismatch | Show request host and token audience in redacted claim form; never log the token. |
| Node options unavailable | Continue with unknown configuration; do not infer disabled features. |
| Capability endpoint absent | Use provisional discovery and mark it as heuristic. |

### Completion

- Endpoint is saved under an opaque local `nodeKey`.
- Health and API compatibility are known.
- Actor is anonymous or token validation has an explicit result.
- Overview renders without treating unknown capabilities as healthy.

### Instrumentation

- `connection_started`
- `connection_check_result` with failure class only
- `connection_completed`
- `connection_diagnostic_copied`

## 4. WF-02 — Change node or actor safely

**Release:** Phase 1
**Outcome:** Context changes without data leakage, transaction loss, or replayed mutations.

### Primary path

1. User opens node or actor switcher.
2. Studio checks for:
   - active transaction;
   - running mutation;
   - live subscription;
   - unsaved form/query drafts.
3. If a transaction is active, user must choose **Commit**, **Discard**, or **Keep current context**. A node or actor switch does not preserve the transaction.
4. Running reads and subscriptions are cancelled.
5. Unsaved drafts remain local and are tagged with their original endpoint/schema fingerprint.
6. Protected response caches for the old actor are removed from active memory.
7. Studio validates the target context.
8. Workspace routes re-resolve under the target context. A protected object may become insufficient-visibility rather than not-found.
9. No previous mutation is reissued.

### Branches

- Failed transaction commit leaves the user in the original context with the transaction still active if the server retained it.
- Transaction not found changes the tray to expired/unknown and permits context change after acknowledgement.
- An incompatible target node opens connection diagnostics rather than a partially rendered workspace.
- A draft whose schema fingerprint differs opens read-only until the user explicitly rebases or copies it.

### Completion

The new context bar is fully updated before any workspace request dispatches.

## 5. WF-03 — Create a collection and first document

**Release:** Phase 1
**Outcome:** An application developer creates a valid collection and document with visible model and mutation semantics.

### Entry points

- empty Data workspace;
- **Create collection**;
- import SDL into the visual model builder.

### Primary path

1. User chooses visual model or SDL mode.
2. Studio maintains one canonical model and reflects valid changes into both representations.
3. User defines fields, types, nullability, arrays, relationships, CRDT choices, policy attachment, branchability, and optional embedding configuration.
4. Studio validates:
   - collection and field naming;
   - relation ownership and supported cardinality;
   - junction requirement for many-to-many;
   - branchability review;
   - embedding destination and source compatibility;
   - policy/index constraints exposed by the server;
   - unsupported directives.
5. User opens review.
6. Review shows node, actor, transaction, generated SDL/request, shared definition, local consequences, branchability, policy, and embedding egress.
7. User selects **Create collection**.
8. Studio displays returned collection and version IDs and opens the new collection.
9. User selects **Create document**.
10. Studio generates typed controls from the active version.
11. User enters field and relationship values and opens mutation review.
12. Review shows generated DocID behavior, signing, encryption, embedding egress, transaction, and propagation.
13. User selects **Create document**.
14. Studio displays returned DocID, current value, version, and path to History.

### Branches

| Condition | Behavior |
|---|---|
| Visual model cannot represent valid SDL | Preserve SDL, switch visual mode to read-only explanation, and identify unsupported constructs. |
| Relationship cycle forms a collection set | Show the resulting collection-set implication before creation. |
| Embedding provider is configured | Show exact source fields and destination host; require acknowledgement before mutation. |
| Policy prevents an index | Explain the server constraint in the relevant model step, not after a doomed index request. |
| Schema changed between form generation and submit | Reject local dispatch, reload version, and offer a field-by-field draft rebase. |
| Transaction active | Bind both requests to the transaction and show that created objects are staged until commit. |
| Server returns validation errors | Map structured errors to fields; preserve model and document drafts. |

### Completion

- Collection and first document are visible under the intended node and actor.
- Returned identifiers are copyable.
- The exact successful request is available.
- No private credential or embedding provider secret appears in saved history.

### Instrumentation

- `collection_builder_opened`
- `collection_review_opened`
- `collection_created`
- `document_created`
- `request_exported` with format only

## 6. WF-04 — Browse, edit, and soft delete a document

**Release:** Phase 1
**Outcome:** The user changes logical state while retaining causal and safety context.

### Primary path

1. User opens a collection’s Documents tab.
2. Studio runs a bounded generated DQL selection and shows selected fields.
3. User applies typed filters, order, pagination, relation selection, or include-soft-deleted.
4. Every visual change updates the visible DQL.
5. User selects a document; the inspector opens with current heads and evidence summaries.
6. User selects **Edit**.
7. Form controls reflect field type and CRDT semantics.
8. User changes values and opens review.
9. Review shows before/after, actor, node, version, protection, transaction, generated request, and propagation.
10. User selects **Save as new commit**.
11. Studio invalidates affected queries under the same context and refreshes the inspector.
12. The result provides **View new commit** and **Why this value?**

### Counter branch

Counter fields use increment/decrement commands. They never imply an absolute replacement unless the schema and mutation contract explicitly support it.

### Soft-delete branch

1. User selects **Soft delete document**.
2. Review states:
   - a delete mutation will be committed;
   - the document will be hidden by default;
   - causal history remains;
   - the mutation may propagate through configured movement mechanisms;
   - restoration requires a new compensating mutation.
3. User confirms the exact document.
4. Studio executes and moves the document out of the default result.
5. A result action opens Documents with **Include soft-deleted** active.

### Failure and race branches

- If the selected document becomes inaccessible, show insufficient visibility and remove protected values from the inspector.
- If another head arrives while editing, review shows the changed head set and requires rebase or explicit submission as a new concurrent mutation.
- If a request succeeds but refresh fails, preserve the mutation result and offer a read retry; never resubmit the mutation.
- If signing was requested but unsupported, block dispatch rather than silently submit unsigned.
- If read-only mode activates before dispatch, the command guard rejects the mutation and retains the draft.

### Completion

The document’s refreshed value and head set are linked to the mutation result, or the user receives a bounded known failure.

## 7. WF-05 — Compose, execute, explain, and export DQL

**Release:** Phase 1
**Outcome:** The user reaches a correct, reproducible request and understands its result or plan.

### Primary path

1. User opens a query tab.
2. Studio loads schema introspection for the endpoint and actor context.
3. User writes DQL and variables separately.
4. The editor provides syntax, schema, filter, aggregate, functional-field, and directive assistance.
5. Studio identifies operation type and read/mutation intent.
6. User selects:
   - **Run**;
   - **Explain plan**;
   - **Execute and explain**;
   - **Subscribe** when eligible.
7. Read requests execute immediately.
8. Mutation requests open mutation review and respect read-only mode.
9. Results render as table, tree, JSON, or raw response.
10. Any document or commit opens its inspector.
11. Explain remains adjacent to the result and preserves plan selection.
12. User exports DQL, cURL, CLI, or application snippet with credentials omitted.

### Explain-to-index branch

1. Explain identifies a full scan or relevant scan node.
2. Studio lists ready, building, and failed indexes whose fields match the request.
3. If no matching ready index exists, Studio provides a heuristic candidate and states its reasoning.
4. User opens the candidate in Indexes.
5. Review states node-local scope, field order, uniqueness, and current collection-policy constraints.
6. User creates the index.
7. Studio follows lifecycle state through building to ready or failed.
8. Once ready, Studio re-runs non-mutating explain with explicit user confirmation.
9. Studio compares plan structure and client observations without claiming server performance causality beyond the evidence.

### Subscription branch

State machine:

```text
idle → connecting → live ↔ paused → completed
                   ↘ retrying ↗
                   ↘ error
```

- The stream buffer has a fixed configurable cap.
- Reaching the cap drops oldest rendered events and reports the count.
- Actor or node change closes the stream before clearing data.
- Native `EventSource` is not used when an Authorization header is required; the protocol adapter uses authenticated fetch streaming.

### Time-travel branch

1. User chooses a CID from History or enters it in DQL.
2. Studio shows selected CID and estimated replay depth when known.
3. It warns that related-document traversal may not represent the same historical frontier.
4. User executes.
5. Result is labeled **State reconstructed at selected CID**, not **State at selected time**.

### Failure branches

- GraphQL errors and transport errors are separate.
- Partial GraphQL data retains authorized fields and associates errors with affected paths.
- An execute-explain mutation follows mutation review because execution may change state.
- Saved query schema mismatch does not rewrite the text; diagnostics identify invalid fields.

### Completion

Successful DQL, variables, operation name, result metadata, and explain are available within the local tab without authorization headers.

## 8. WF-06 — Inspect history, verify, and explain a value

**Release:** Phase 2
**Outcome:** The user follows a materialized value to reproducible causal and signature evidence.

### Entry points

- **History** from a document inspector;
- **Why this value?** from a field;
- a CID link from query/subscription result;
- global History search.

### Primary path

1. Studio captures document, collection/version, current head set, actor, and originating query.
2. It requests depth-bounded commit data.
3. Normalization separates collection-level, document-composite, and field commits.
4. The DAG and table render the same selected set.
5. User selects a commit.
6. Commit inspector shows causal, delta, signature, encryption, and dependency evidence.
7. User selects **Verify signature**.
8. Studio calls the structured verification contract; during compatibility mode it can call the current verify endpoint only when a public key is known and labels the result’s limitations.
9. Result is one of the defined signature states.
10. From a field, user selects **Why this value?**
11. Studio requests the server’s versioned explanation.
12. Explanation identifies CRDT type, relevant deltas, causal relation, deterministic rule, materialized result, and missing evidence.
13. User optionally selects two CIDs/head sets and opens State comparison.
14. User copies a proof receipt.

### Why-this-value branches

| Condition | Behavior |
|---|---|
| LWW values have different causal height | Identify higher causal priority and ancestry. |
| LWW values share height | Identify deterministic value ordering without calling it a timestamp tie. |
| Counter CRDT | Show contributing deltas and aggregate rule. |
| Multiple heads converge | Show all current heads and the materialized rule; do not ask the user to pick a winner. |
| Referenced block missing | Mark explanation incomplete and identify the first authorized missing dependency. |
| Delta cannot be decoded by this contract | Show unsupported decoder version; keep raw authorized evidence separate. |
| Evidence is policy-protected | Show insufficient visibility without revealing hidden graph structure. |

### Signature branches

- **Unsigned:** no signature link; neutral state.
- **Valid:** cryptographic verification succeeded for the named key and verifier.
- **Invalid:** verification ran and failed.
- **Signer unknown:** signature exists but no trusted or supplied public key can be associated.
- **Key unavailable:** expected public key cannot be obtained under current context.
- **Not authorized:** actor cannot inspect required evidence.
- **Unsupported:** algorithm or contract version is not supported.
- **Verification error:** operation failed without proving invalidity.

### Proof receipt contents

- receipt schema version;
- node public identifier and API contract version;
- collection ID and version ID;
- DocID;
- selected heads/CIDs;
- query or reconstruction selector;
- per-signature structured result;
- dependency completeness;
- authorized block references or bundle reference;
- verifier name/version;
- local observation time marked non-verifiable;
- redaction manifest.

### Completion

The user can explain the value from evidence or can name the specific evidence gap. “Verified” never means only that a CID parsed successfully.

### Instrumentation

- `history_opened`
- `commit_selected`
- `verification_completed` with result category only
- `value_explanation_opened`
- `proof_receipt_exported`

## 9. WF-07 — Configure network intent and run one-shot sync

**Release:** Phase 1 configuration; Phase 2 job evidence
**Outcome:** The operator creates the intended relationship without confusing it with convergence.

### Connect path

1. User opens Network → Peers.
2. User selects **Connect peer** and enters one or more multiaddresses.
3. Studio validates syntax locally and shows exact addresses.
4. Review identifies this as transport connectivity only.
5. User confirms.
6. Studio shows the server result and refreshes active peers.

### Passive subscription path

1. User opens Subscriptions or a collection/document Sync tab.
2. User chooses collection or document interest.
3. Review states that interest is persisted locally and receives future pubsub updates; it does not backfill history by itself.
4. User confirms.
5. Studio refreshes the local persisted interest list.

### Outbound replicator path

1. User opens Replicators and chooses **Add outbound replicator**.
2. User selects peer addresses and collections.
3. Review draws direction from this node to the target.
4. It states that configuration and active status do not prove remote authorization, keys, schema, or convergence.
5. User confirms.
6. Studio displays configured collection IDs, active/inactive status, and last status change.

### One-shot sync path

1. User selects document, collection versions, or branchable collection scope.
2. Studio shows operation direction, local destination, identifiers, actor, and timeout.
3. User confirms **Start one-shot sync**.
4. With the Phase 2 contract, Studio receives a durable job ID and enters queued/running/terminal state.
5. Without that contract, Studio keeps the HTTP request active and labels progress unavailable.
6. Terminal result links to affected data, History, and missing-data diagnosis.
7. Studio states that one-shot sync does not create future subscription intent.

### Failure branches

- Connection failure does not remove configured replicator intent.
- Timeout is not presented as proof that no data moved.
- Authorization failure is distinct from peer unreachable.
- Missing schema/version routes to Versions.
- Missing key routes to Access and encryption.
- Server error without durable job state is labeled terminal result unknown when the request outcome cannot be established.

### Completion

The selected relationship appears in its own inventory with an exact scope and evidence level.

## 10. WF-08 — Diagnose “the data is missing”

**Release:** Phase 2
**Outcome:** A vague empty result becomes one evidenced layer, a bounded set of remaining possibilities, or an explicit observability gap.

### Entry points

- empty document result;
- expected synced document absent;
- direct **Diagnose missing data** action;
- sync job terminal failure.

### Setup

Studio captures:

- node and actor;
- collection/version;
- DocID or defining query when known;
- expected peer and movement mechanism when known;
- current filters and include-soft-deleted state.

### Ordered diagnostic

#### Check 1 — Visibility

Question: Is the request hiding soft-deleted state or applying a filter?

Evidence:

- exact DQL;
- variables;
- active filter;
- selected collection version;
- include-soft-deleted state.

Actions:

- run a safe bounded request with soft-deleted visibility;
- remove local visual filters while keeping the exact change visible.

#### Check 2 — Authority

Question: Can this actor inspect the document?

Evidence:

- authentication validity;
- authoritative access result when supported;
- typed insufficient visibility.

Rule: a policy-filtered empty result does not establish absence.

#### Check 3 — Local presence

Question: Are expected heads and reachable blocks present locally?

Evidence:

- selected or known DocID/CID;
- head set;
- reachable block count;
- first authorized missing dependency.

#### Check 4 — Movement intent

Question: Which mechanism was expected to move the data?

Evidence:

- active transport;
- local collection/document interest;
- outbound replicator direction and scope;
- one-shot sync request/result.

Rule: no inferred intent from transport connection alone.

#### Check 5 — Schema interpretation

Question: Does the node have the collection version and required Lens path?

Evidence:

- version ID;
- active and placeholder state;
- local migration path.

#### Check 6 — Key availability

Question: Is ciphertext present while a decryption key is unavailable?

Evidence:

- encryption link or structured encryption state;
- authorized key-state result.

Rule: ciphertext, policy redaction, and actual null remain distinct.

#### Check 7 — Processing

Question: Did validation, merge, index, or another action fail?

Evidence:

- sync job result;
- authorized merge/event trace;
- action state;
- first causal error.

### Diagnostic result

The summary contains:

- established facts;
- failed check when authoritative;
- unobservable checks;
- checks not authorized;
- next safe action;
- copyable redacted manifest of requests and response categories.

It does not declare a root cause when several unobservable checks remain.

### Completion

One of these states is reached:

- cause established;
- issue resolved and confirming query succeeds;
- blocked by authorization with no existence leak;
- blocked by unsupported observability with named required contract;
- user intentionally stops after a saved redacted diagnostic.

## 11. WF-09 — Stage and activate a collection version

**Release:** lineage in Phase 2; dry-run in Phase 3
**Outcome:** Schema evolution is treated as immutable lineage with separate creation and activation.

### Primary path

1. User opens Versions and selects a source version.
2. User selects **Create next version**.
3. Studio opens synchronized model/patch editing.
4. Studio calculates field and relationship diff.
5. User selects or supplies a Lens transformation when required.
6. Phase 3 dry-run sends the patch, Lens, and bounded authorized samples to the server without creating or activating.
7. Studio shows:
   - validation;
   - example input/output;
   - transformation failures;
   - information loss;
   - affected view/query/embedding assumptions when observable.
8. User reviews and selects **Create version**.
9. New version appears inactive in lineage.
10. User tests queries explicitly against it.
11. User separately selects **Set active version**.
12. Impact review shows node, actor, current/new IDs, known local indexes/Lenses, placeholder state, and affected saved queries.
13. User confirms.

### Branches

- A migration registered before a definition creates a labeled placeholder; it is never queryable as a normal version.
- Missing inverse Lens is shown when backward interpretation is required.
- Dry-run unavailable blocks an authoritative preview claim but does not prevent raw patch creation for authorized expert mode.
- Activation failure leaves the created version inactive.
- A saved query tied to the prior schema remains preserved and is marked schema-stale.

### Completion

Version creation and activation each have distinct successful results and exact IDs.

## 12. WF-10 — Inspect or refresh a view/Lens pipeline

**Release:** Phase 1 basics; Phase 3 diagnostics
**Outcome:** The user understands source, transformation, and materialization boundaries.

### Primary path

1. User opens a view.
2. Studio renders source DQL, optional Lens CID/configuration, resulting schema, and computed/materialized mode.
3. User runs source preview under the active actor.
4. User runs transformed preview when supported.
5. Studio shows diff between source and transformed output.
6. For computed views, result is labeled live computation.
7. For materialized views, Studio shows refresh state and refresh-identity evidence.
8. User selects **Refresh materialized view**.
9. Review states actor, source query, policy-dependent cache caveat, transaction behavior, and action visibility.
10. Studio follows the refresh action without fabricating progress.

### Branches

- Lens unavailable locally produces an interpretation gap, not an empty result.
- Source authorization filters the preview; Studio does not call the cache actor-independent.
- Current API cannot establish last refresh identity or time; those fields show unknown.
- A view sourcing another view displays each pipeline boundary.

### Completion

The user can identify whether displayed data is computed or cached and which pipeline stage failed.

## 13. WF-11 — Simulate access

**Release:** Phase 3
**Outcome:** A security user receives an authoritative, scoped decision trace without conflating keys or transport.

### Preconditions

- Server advertises a compatible access-simulation contract.
- Active actor may inspect the requested policy/relationship evidence.
- Simulation does not execute the operation.

### Primary path

1. User opens Access Lab.
2. User selects simulated actor, node identity when relevant, collection/document, and operation.
3. Optional hypothetical relationship changes are entered in a separate clearly labeled draft.
4. Studio shows the exact simulation request and evidence scope.
5. User selects **Run simulation**.
6. Server returns allow, deny, or indeterminate.
7. Studio renders:
   - authentication step;
   - DAC resource/policy selection;
   - relation traversal;
   - permission expression;
   - NAC step;
   - key availability as a separate result;
   - insufficient-visibility redactions.
8. User may copy a redacted decision receipt.

### Branches

- Client-side syntax lint is labeled lint, never decision.
- Policy changed after simulation marks the result stale using policy revision.
- Actor may simulate an operation but lack permission to inspect the full trace; Studio shows the decision and a redacted trace when contractually allowed.
- Key unavailable does not turn an allowed update into a denied authorization result.

### Completion

Decision, trace revision, exact simulated request, and separate key result are visible.

## 14. WF-12 — Use a transaction

**Release:** Phase 1
**Outcome:** The user stages related requests and commits or discards them with truthful server-lifetime semantics.

### State machine

```text
none → creating → active → committing → committed
                    │          ↘ commit failed → active or unknown
                    ├→ discarding → discarded
                    └→ expired / not found
```

### Primary path

1. User opens transaction tray and selects read-only or read-write.
2. User chooses default or explicit idle TTL.
3. Studio creates the transaction and receives an ID.
4. Tray shows:
   - ID;
   - mode;
   - requested idle TTL;
   - client-estimated idle time;
   - request count and local descriptions;
   - Commit and Discard.
5. Subsequent eligible requests include `x-defradb-tx`.
6. Each completed request resets the client estimate because the current server cache uses idle TTL semantics.
7. User selects **Commit transaction**.
8. Impact review lists local requests known to Studio and warns that it is a client-side list, not a server-authoritative staged-operation manifest.
9. Studio commits and clears the tray on success.

### Branches

- `404` or transaction-not-found transitions to expired/not found and blocks reuse.
- Commit conflict shows server error; if the server retained the transaction, tray returns active; if outcome is uncertain, it becomes unknown and prevents additional requests.
- Discard failure leaves state unknown.
- Node or actor change requires resolution before switching.
- A page reload cannot assume an in-memory transaction is valid; locally persisted transaction IDs are prohibited by default.
- Truncate is not staged by a transaction even if a transaction header is present; Studio treats it as an immediate critical operation.

### Completion

Transaction is committed, discarded, expired, or explicitly unknown; no terminal transaction ID is reused.

## 15. WF-13 — Inspect actions and recover from failure

**Release:** Phase 1
**Outcome:** The user finds an operation’s current exposed state without fabricated lifecycle detail.

### Primary path

1. An index, view refresh, truncate, or datastore action links to Operations.
2. Studio lists current exposed action executions.
3. User opens an action inspector.
4. Inspector shows collection ID, action type, subject, status, and reason.
5. The related collection/index/view route is resolved.
6. If the contract defines retry, Studio shows it; under the current contract it provides domain-specific guidance without a generic retry button.

### Branches

- Completed actions may disappear from the current action surface; absence is not presented as a durable success record.
- No timestamps means no “started at” or duration.
- No progress field means indeterminate progress.
- A failed index remains visible through index lifecycle response even if general action listing differs.
- Unknown enum values render as Unsupported enum value with the numeric/source value available under Advanced.

### Completion

The user reaches the affected object and understands the next contract-supported action.

## 16. WF-14 — Erase local collection state

**Release:** Phase 1
**Outcome:** A user deliberately performs truncate with correct local, non-transactional, and partial-failure semantics.

### Preconditions

- User has mutation authority.
- Global read-only mode is off.
- Exact collection and node are resolved.

### Primary path

1. User chooses **Erase local collection state** from Safety center or collection menu.
2. Studio opens a dedicated confirmation page.
3. Page states:
   - all document state for the collection on this node is targeted;
   - the effect does not propagate as delete mutations;
   - local history/block state is permanently removed;
   - the operation is not transactional;
   - partial application is possible;
   - recovery requires another authorized source that still holds data;
   - repeated retry may be required after an error.
4. Studio shows endpoint, node public identity, collection name/ID/version, actor, and exact request.
5. User types the collection label.
6. User checks a non-preselected acknowledgement of partial and recovery behavior.
7. User selects **Erase local collection state**.
8. Studio blocks navigation while the request is in-flight but provides no false percentage.
9. On success, affected caches are removed and the collection opens in an established empty-local-state view.

### Failure branches

- Error result states that partial erasure may have happened.
- Studio does not offer a normal undo.
- Retry repeats the exact operation against the exact same target after a fresh confirmation summary.
- A peer being connected is not presented as a recovery guarantee.
- Active transaction is shown as irrelevant to atomicity; Studio requires separate acknowledgement before dispatch.

### Completion

Success is returned by the server or the UI remains in partial-state-unknown with retry and evidence guidance.

## 17. WF-15 — Purge a development node

**Release:** Phase 1
**Outcome:** A user intentionally purges only a node known to expose development operations.

### Primary path

1. Capability discovery establishes development operations enabled.
2. User opens Safety center and selects **Purge development node**.
3. A dedicated confirmation shows endpoint, public node identity, actor, known persisted-data scope, local-only propagation statement, restart/disconnection expectation, and exact request.
4. User types the saved node label and checks a non-preselected acknowledgement.
5. Studio sends purge.
6. On accepted response, Studio immediately marks the connection restarting and clears all node-bound caches.
7. Studio polls health with bounded backoff.
8. When health returns, connection onboarding runs again; prior identities and drafts remain local but are not auto-executed.

### Branches

- Development mode unknown or false means the command is unavailable.
- `403` is reported as development operation disabled; no bypass is offered.
- Health does not return within the bounded window; endpoint remains saved and a manual reconnect action appears.

### Completion

The node reconnects as a fresh context or remains explicitly offline after an accepted purge.

## 18. Workflow-level review checklist

Every implemented workflow must answer yes to all applicable checks:

1. Is active node and actor visible before dispatch?
2. Is the command blocked by read-only mode at the command boundary?
3. Is the exact request inspectable?
4. Are local and propagated effects distinguished?
5. Are unknown, unsupported, and not-authorized evidence distinct?
6. Can a late response leak into a changed context?
7. Is a mutation protected from automatic retry?
8. Does failure copy state what may already have changed?
9. Are identifiers copyable without exposing credentials?
10. Can the workflow be completed by keyboard?
11. Does compact mode retain evidence and safety?
12. Does instrumentation exclude sensitive data?
