# Feature preservation manifest

## Classification

- **Preserve** - user-visible behavior remains available.
- **Modernize** - preserve the job while replacing unsafe or misleading
  implementation.
- **Quarantine** - do not migrate until a named gate passes.
- **Exclude** - known behavior must not enter DefraStudio.

No entry permits hidden functionality loss. A migration stage must prove its
assigned rows with automated and manual evidence before the old surface is
retired.

## Connection, context, and shell

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-001 | Explorer | Multiple named endpoints | Preserve + modernize | Endpoint add/edit/remove, validation, failure, and redacted export tests |
| PM-002 | Explorer | Per-tab active connection | Preserve | Tab switching retains intended node without leaking prior-context data |
| PM-003 | Explorer | Health diagnostics and CORS/PNA guidance | Modernize | Transport, HTTP, GraphQL, CORS, TLS, auth, and capability failures remain distinct |
| PM-004 | New contract | Global node/actor/transaction/live/read-only context bar | Add | Context is visible from every route and all mutations name it |
| PM-005 | New contract | Capability negotiation | Add | Unknown/unsupported capabilities fail closed and explain why |
| PM-006 | Explorer | Dashboard summaries | Modernize | Overview reports evidence-bearing readiness, attention, and visibility gaps without a score |
| PM-007 | Explorer | Six workspace shell and cross-surface handoffs | Preserve + expand | Overview, Data, Query, History, Network, Access, Operations, Settings are reachable within three clicks |
| PM-008 | New contract | Addressable routes and redacted deep links | Add | Refresh/back/deep-link work without endpoints, tokens, queries, or protected payloads in URLs |

## Query and API workbenches

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-020 | Explorer | Persistent query tabs | Preserve | DQL, variables, operation, node, schema fingerprint, transaction, and unsaved state remain coherent |
| PM-021 | Explorer | Schema-aware CodeMirror completion | Preserve | Keyboard completion and schema revision invalidation tests |
| PM-022 | Explorer | Visual query/selection builder | Preserve | Generated DQL is deterministic, inspectable, and round-trips across supported input shapes |
| PM-023 | Explorer | Query formatting and cursor synchronization | Preserve | Unit/property tests cover nested inputs, arguments, list items, and subscriptions |
| PM-024 | Explorer | Query subscriptions and event stream | Modernize | Standards-compliant SSE, cancellation, retry policy, bounded memory, pause/resume, and aggregate announcements |
| PM-025 | Explorer | Result duration and query handoff | Preserve + clarify | Browser timing is labeled a client observation and handoff retains exact generated request |
| PM-026 | Playground | GraphiQL editor/history/docs/headers | Reimplement or integrate behind adapter | Capability is available without third-party visual lock-in or secret persistence |
| PM-027 | Playground | OpenAPI/Swagger reference | Preserve concept | Lazy-loaded, theme-aware, responsive, generated from the selected node, and no clipped paths |
| PM-028 | New contract | Explain and export | Add | Exact scope, projection, snapshot semantics, params hash, and build revision are visible |

## Data, schema, and views

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-040 | Explorer | Collection list, filters, projection, pagination | Preserve | Typed filters, empty states, auth states, large pages, and compact mode tests |
| PM-041 | Explorer | Relation-safe loading and nested previews | Preserve | Bounded expansion cannot create unbounded columns or requests |
| PM-042 | Explorer | Document create/edit/soft delete | Modernize | Exact before/after review, explicit clear/null semantics, validation, actor/node/transaction, and receipt |
| PM-043 | Explorer | Document versions and diffs | Preserve | Current and version state stay distinct; missing evidence remains typed |
| PM-044 | Explorer | Schema table, SDL, and graph modes | Preserve | All modes share one authoritative model; graph and table synchronize |
| PM-045 | Explorer | Schema graph PNG export | Preserve | Export describes source revision and does not expose unauthorized fields |
| PM-046 | Explorer | Schema create/patch preview | Modernize | Real SDL parser, exact payload, unsupported directive blocker, contract tests |
| PM-047 | Explorer | Views create/test/browse/refresh | Modernize | Definitions are authoritative and round-trippable; pipeline boundaries show separate errors |
| PM-048 | Playground | Policy authoring then schema binding | Reimplement | Policy identity is structured, binding is explicit, validation is authoritative, and commands are reviewed |
| PM-049 | New contract | Collection versions, indexes, and Lenses | Add | Shared definition and node-local execution state remain visually distinct |

## History and evidence

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-060 | Explorer | Recent commits and CID/DocID lookup | Preserve | Pagination, partial evidence, auth filtering, and large identifiers work |
| PM-061 | Explorer | Live commit tail | Modernize | Actor-aware stream identity, cancellation, bounded buffer, and stale-context suppression |
| PM-062 | Explorer | Commit list/graph coordination | Preserve | Keyboard selection updates both modes and returns focus predictably |
| PM-063 | Explorer | Parent inference | Exclude as fact | Every edge is reported, inferred, or unknown; inferred edges never render as verified |
| PM-064 | Explorer | Commit diffs and identity badges | Preserve + clarify | Badge labels name evidence source and do not infer verification |
| PM-065 | New contract | Why this value | Add | Field selection traces to causal inputs and reports unsupported reasoning honestly |
| PM-066 | New contract | Signature verification | Add | Unsigned, invalid, unverifiable, unauthorized, and valid remain distinct |
| PM-067 | New contract | Proof receipts | Add | Receipt includes safe inputs/hash, contracts, build identity, evidence gaps, and replay limits |

## Network, access, and runtime modes

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-080 | Explorer | Node identity and peer inventory | Preserve + modernize | Node identity is not actor identity; connection facts include evidence source |
| PM-081 | Explorer | Peer connect, subscriptions, replicators | Preserve | Transport, interest, outbound replication, one-shot sync, and convergence remain separate |
| PM-082 | Explorer | Network table and graph | Preserve + expand | List/matrix is primary; topology is coordinated and every edge is independently selectable |
| PM-083 | Playground | Remote and browser-WASM modes | Preserve concept | Explicit adapters expose boot progress, capability, failure, cancellation, and mode identity |
| PM-084 | Playground | SourceHub and Local ACP modes | Modernize | No silent fallback; selected chain/authority is verified and visible |
| PM-085 | Playground | Relationship add/delete | Reimplement | Typed validation, exact actor/resource/action, consequence preview, conflict guard, and receipt |
| PM-086 | Playground | Access verification | Reimplement | Granted, denied, unknown, unsupported, unauthorized, and failed are exhaustive |
| PM-087 | Playground | Automatic/reset keypair deletion | Exclude | No key deletion can occur without explicit route-sized review and verified result |
| PM-088 | New contract | Missing-data diagnostic | Add | Ordered visibility, authority, local presence, movement, schema, key, and processing checks |

## Safety, platform, and quality

| ID | Source | Capability | Treatment | Acceptance evidence |
|---|---|---|---|---|
| PM-100 | New contract | Shared command gateway | Add | Every mutation enforces context, read-only, capability, auth, idempotency, retry, and confirmation rules |
| PM-101 | New contract | Transaction tray | Add | Read-only/read-write state, client-estimated TTL, request count, commit/discard/expiry behavior |
| PM-102 | New contract | Critical destructive routes | Add | Truncate/purge name exact target, local/propagated effect, partial failure, recovery, actor, and request |
| PM-103 | Explorer | Local persisted preferences | Modernize | Versioned schemas, validation, migration, quota failure, corruption quarantine, and no secret persistence |
| PM-104 | New contract | Safe diagnostics export | Add | User previews redacted manifest; no raw endpoints, IDs, queries, values, policies, or tokens |
| PM-105 | New contract | Light/dark/system/high contrast | Add | Semantic parity, WCAG 2.2 AA, forced-colors, and no raw component colors |
| PM-106 | New contract | Responsive adaptation | Add | Critical observation and safety workflows work at 360 CSS pixels; graph evidence has list mode |
| PM-107 | New contract | Reduced motion | Add | Relationship/state motion is disabled or simplified without losing meaning |
| PM-108 | New contract | Static embedded and hosted-direct builds | Add | Same-origin embedded and allowed cross-origin modes pass identical contract suites |
| PM-109 | Explorer/Playground | Release tarball | Modernize | Deterministic archive, checksum, SBOM, provenance, signature, compatibility matrix, and rollback test |
| PM-110 | MIT graph/editor reference | Dependency-free contrast math and semantic theme contract | Candidate copy + adapt | Microsoft MIT notice retained; light/dark/high-contrast token existence and computed-style contrast tests pass |
| PM-111 | MIT graph/editor reference | Separate visual-model draft and bounded undo/redo | Modernize | Command history coalesces typing, preserves structural edits, supports dirty/recovery state, and avoids full-model snapshots per keypress |
| PM-112 | MIT graph/editor reference | Linked validation issues | Modernize | Stable issue code/severity/path/source links exact schema field, graph object, editor range, and remediation |
| PM-113 | MIT graph/editor reference | Graph lifecycle and incremental reconciliation | Modernize | StrictMode, resize, cancellation, reduced motion, endpoint changes, errors, cleanup, graph/table synchronization, and large budgets are tested |
| PM-114 | MIT graph/editor reference | Mouse-only graph and title-only toolbar | Exclude | Every graph has semantic name, keyboard traversal, accessible controls, selected-item announcements, and synchronized exact view |
| PM-115 | MIT graph/editor reference | Typed route parser/serializer tests | Adapt | Canonical routes round-trip, reject protected fields/invalid IDs, expose not-found/errors, and cancel stale loaders |
| PM-116 | MIT graph/editor reference | Compressed share envelope | Modernize | Versioned runtime schema, compressed/decompressed/object budgets, migrations, explicit failures, and no protected context |
| PM-117 | MIT graph/editor reference | Command registry and starter templates | Adapt | Accessible command dialog declares capability/safety/unavailable reason; templates generate inspectable DefraDB artifacts |
| PM-118 | MIT graph/editor reference | Unbounded imports, unsafe legacy exports, stale validation compiler, anonymous AI endpoint | Exclude | Resource budgets, canonical schemas, complete typecheck, safe exports, and authenticated/bounded optional AI are enforced |

## Migration rule

For every row assigned to a migration stage:

1. Capture baseline behavior before code changes.
2. Write acceptance criteria and edge cases.
3. Build the normalized domain/application seam first.
4. Port or reimplement the visible behavior.
5. Add unit, integration, property/golden, and browser coverage as applicable.
6. Run the complete manual regression inventory in light and dark at compact
   and wide widths.
7. Run independent review and reconcile findings.
8. Retire the old implementation only after parity and truthfulness pass.
