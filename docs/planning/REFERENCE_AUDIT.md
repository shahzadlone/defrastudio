# Reference audit

## Purpose

This audit converts three local research applications, DefraDB source, and the
Source brand libraries into implementation evidence. It does not authorize a
source merge, change a reference checkout, or treat a visual artifact as a
product contract.

Audit date: 2026-08-02.

## Evidence set

| Source | Revision or identity | License/provenance | Role |
|---|---|---|---|
| `resources/defradb-explorer` | `01aae13a7e4126440a3e8fb0a5239f200b7dead3`, `main`, 2026-07-10 | Apache-2.0 | Primary behavior and migration baseline |
| Explorer `v1.0.0` | `f11f8e7942084426f953c1040ace847b4e7ae2ab` | Apache-2.0 | Current tagged compatibility baseline |
| Explorer `v1.0.0-beta.1` | `5b2f35409a87eba955acf9086c18ac9d9e1d00c7` | Apache-2.0 | Historical release baseline |
| `resources/defradb-playground` | `caa1ab892b45104f0dd0d023559a2782927e7c3d`, `v1.0.1`, 2026-03-19 | BSL notices and trademark exclusion; package provenance is mixed | Concept, fixture, and workflow reference only by default |
| `resources/Ontology-Playground` | `683adcc8d5a449b9ca9c82e92aaf51c066025c25`, `main`, 2026-06-19 | MIT, Microsoft copyright | Graph/editor, validation, routing, contrast, onboarding, and test-pattern research |
| DefraDB source | Local sibling checkout | BSL 1.1; logo rights excluded | API, embed, terminology, and behavior evidence |
| Source canonical brand kit | `1dfd5e7`, 2026-05-01 | Fonts: SIL OFL 1.1. Other brand assets: proprietary Source assets | Canonical visual identity evidence |
| Source bulk export | 424 files; 323 byte-identical to canonical kit | Includes proprietary brand-guide PDF and newer logo exports | Supplemental evidence, not a second canonical kit |

All audits were read-only. The historical application worktrees were clean.
The source audit was static; frozen installs, builds, lint, tests, browser
captures, release archives, and live DefraDB integration remain separate
verification work.

## Executive decision

Prefer a clean-room MIT implementation. Use the historical DefraDB tools as
behavior and risk evidence, not as source trees to merge. Use the MIT visual
modeling project as a selectively reviewed pattern library, with direct source
copy limited to high-confidence isolated utilities and full notice retention.

Explorer still defines the strongest behavior-parity contract, including multi-endpoint
connections, query tabs, collections and documents, schema modes, peers,
replicators, commits, views, and cross-surface handoffs. Its Apache-2.0 license
supports a controlled migration, subject to preserving notices and history.

Playground contributes valuable workbench ideas: GraphiQL, OpenAPI reference,
remote and browser-WASM modes, policy authoring, schema binding, actor
relationships, access checks, and SourceHub integration. The maintainer has
confirmed ownership of Source and DefraDB materials, so proprietary status is
not itself a blocker for first-party use in this project. Direct reuse still
passes a file-level provenance, compatibility, and safety review; the current
clean-room decision favors reimplementation behind DefraStudio's typed
adapters and command gateway unless a specific seam is demonstrably better to
carry forward.

The MIT visual-modeling reference contributes valuable patterns: draft
separation, undo/redo, linked validation issues, interactive graphs, typed route
parsing, compressed share payloads, a command registry, starter templates,
round-trip tests, and a theme-contrast harness. Its architecture is not a
suitable foundation: the primary graph is mouse-only, history snapshots are
coarse, imports are unbounded, route handling has dead paths, and important
scripts/API code are outside the effective typecheck and CI boundary.

## Explorer baseline

### Product capabilities to preserve

- Multiple DefraDB endpoints and a per-tab active connection.
- Health checking and connection diagnostics.
- Dashboard summaries for collections, peers, and replicators.
- Persistent query tabs with variables, schema completion, formatting,
  subscriptions, elapsed time, and cross-surface query handoffs.
- Searchable schema operations and types with nested selection and argument
  builders.
- Collection browsing with typed filters, pagination, projection selection,
  indexes, relations, and generated-query preview.
- Document create, edit, soft delete, current/version detail, and diffs.
- Schema table, SDL, and graph modes, including PNG export.
- View creation/testing, result mismatch handling, and materialized refresh.
- Node identity, peers, connect, replicators, and subscribed collections.
- Commit feed, CID/DocID lookup, live tailing, list/graph modes, diffs, and
  identity badges.
- Cross-workspace actions such as Open in Query, Schema, Collection, and
  Commits.

### Reusable implementation seams

- `src/lib/queryBuilder.ts` and its 109 focused tests are the best isolated
  reusable core.
- CodeMirror wrappers and schema-aware completion are a credible editor base.
- TanStack Query hook separation and centralized key construction are sound
  concepts, after cache identity is corrected.
- Schema table/SDL/XYFlow modes and Dagre layout provide a proven coordinated
  representation.
- Per-connection state partitioning is useful after secret storage and state
  migration are redesigned.
- REST and GraphQL modules provide a starting adapter boundary.
- Existing pure tests cover query construction, query-builder editing,
  commit-graph construction/layout, and SDL highlighting.

### Explorer blockers to carrying behavior forward unchanged

#### P0 - credentials and context isolation

- Plaintext bearer tokens persist in local storage and synchronize across
  tabs.
- `VITE_DEFRADB_TOKEN` can compile a token into the browser bundle.
- Query keys identify only the base URL, not actor, token, API contract, or
  transaction context.
- Live commit streams can remain bound to prior authorization after a token
  change.

Required control: tokens are memory-only by default; all requests, caches,
streams, and persisted protected data use endpoint plus actor fingerprint plus
contract revision plus transaction context.

#### P0 - lossy schema patching

The editor advertises directives that its converter silently drops. Required
control: parse authoritative SDL with a real AST, show the exact operation
payload, and block unsupported constructs.

#### P0 - invented causal edges

The commit graph can infer every height-minus-one composite as a parent and
present a single invented edge as exact. Required control: every edge carries
reported, inferred, or unknown provenance. Inferred edges never look verified,
and the table remains the authoritative alternative.

#### P1 - adapter and mutation safety

- No uniform timeout, cancellation, or safe error envelope.
- Arbitrary endpoints may receive bearer tokens.
- No capability negotiation, read-only guard, transaction context,
  idempotency contract, or centralized command gateway.
- Document serialization can omit explicit clears and produce invalid number
  values.
- View definitions are reconstructed lossy approximations rather than
  authoritative values.

#### P2 - interaction truth and lifecycle

- Export means the currently loaded projection/page but does not say so.
- GraphQL HTTP responses with GraphQL errors may appear healthy.
- The custom SSE parser is incomplete.
- Hidden mounted tabs may continue polling.
- Persisted state has no validation or migration version.
- Some UI remains dead or duplicated.

### Explorer design and quality debt

- Dark-only black/obsidian system with roughly 155 color literals.
- No complete light, high-contrast, forced-colors, or reduced-motion mode.
- Google-hosted Inter/Funnel fonts violate embedded offline requirements.
- `CommitMono` is referenced but not loaded.
- Persistent desktop sidebar, split panes, fixed widths, and saved pixel sizes
  do not adapt to narrow screens.
- Navigation lacks robust tab/current semantics, some clickable rows are not
  keyboard accessible, resize handles are pointer-only, and modal focus is
  incomplete.
- Release CI builds an archive but does not gate on lint/tests or produce a
  checksum, SBOM, signature, attestation, or provenance.
- The 205 tests cover four pure-logic areas, not components, integration,
  storage, auth isolation, SSE, accessibility, browser behavior, or themes.

## Playground baseline

### Product ideas to preserve

- A full GraphQL workbench with editor, variables, headers, schema docs, and
  query history.
- A generated REST/OpenAPI reference beside the GraphQL workbench.
- Explicit remote-node and browser-WASM execution modes.
- Policy authoring followed by schema binding.
- Actor relationship add/delete plus access verification.
- SourceHub and local ACP modes with explicit chain/capability status.
- Reusable scenario fixtures for policy, schema, relationships, and access.
- Lazy OpenAPI loading and granular state subscriptions.

### Direct-reuse gates

- BSL 1.1 notices identify DefraDB v0.18.0 with a 2029-06-13 change date.
- Trademark/logo rights are excluded.
- The package has no license field and file headers are inconsistent.
- Maintainer ownership removes a project-level proprietary-use blocker, but
  provenance, compatibility, safety, and intended distribution treatment are
  still resolved file by file before copying source or fixtures.

### Safety and correctness blockers

#### P0 - keypair deletion

Localhost SourceHub startup can schedule browser-keypair deletion without
awaiting or surfacing the result. The reset UI reloads even if deletion fails.
This behavior is quarantined and must never be migrated.

#### P1 - hidden mode changes and unsafe commands

- Failed SourceHub detection silently falls back to Local ACP.
- An HTTP 200 is accepted without validating chain identity or capability.
- WASM boot failures can leave a permanent blank screen.
- Relationship deletion has no preview or confirmation.
- Native form constraints are disabled but not replaced consistently.
- Relationship actions can race through shared mutable request state.
- Access denial is represented as transport success.
- Wildcard CORS guidance and credentials are combined unsafely.
- Raw client and backend values can be exposed without a redaction policy.

Required control: model each mode as an explicit typed adapter; make fallback
a blocking, user-visible decision; validate chain identity; stage WASM boot;
and route every mutation through review, command guards, receipt generation,
and typed evidence outcomes.

### Playground design and quality debt

- Stock GraphiQL dominates the visual identity.
- Custom plugins are hard-coded dark and contain failing button contrast.
- Buttons remove focus outlines without replacement.
- No responsive layout breakpoints; paths and action rows clip.
- No test files, test script, or release quality gates.
- One large Zustand store mixes domain state, raw client state, adapter calls,
  and UI request state.

## MIT visual-modeling baseline

### Direct-copy candidate

`src/a11y/contrast.ts` is a small dependency-free WCAG contrast utility with
focused, understandable behavior. If copied after the UI package exists:

- preserve the Microsoft copyright and complete MIT notice;
- add a local provenance entry for the source path and audited revision;
- record modifications and supported CSS color formats;
- supplement it with semantic token existence checks and real computed-style
  browser tests;
- do not imply Microsoft endorsement or reuse product branding.

No source has been copied during R00.

### Adapt, do not transplant

- Guarded graph handle, explicit destruction, ref-backed event callbacks, and
  incremental graph element reconciliation.
- Separate draft store and linked validation issue model.
- Typed route union plus pure parse/serialize tests.
- Native compression plus base64url share envelope.
- Central command registry and keyboard-first search.
- Data-driven onboarding steps and starter templates.
- Pure round-trip, malformed-input, empty-response, store transition, route
  security, and theme-contract testing patterns.

DefraStudio adaptations require canonical runtime schemas, AbortSignals,
resource budgets, versioned persistence/share envelopes, command-based draft
history, accessibility semantics, synchronized graph tables, and all-package
typechecking.

### Reject or quarantine

- Unnamed mouse-only graph canvas with title-only controls.
- Global debug graph handle in production.
- Graph recreation or duplicate layout work on incidental state changes.
- Full-document undo snapshots on every keystroke and destructive reset that
  clears its own history.
- Shallow, unbounded decompression/import and main-thread parsing.
- CSV/YAML export without complete escaping and spreadsheet-injection policy.
- Anonymous unbounded paid-AI endpoint.
- Browser token persistence for repository automation.
- Validation compiler using an obsolete model outside the typecheck boundary.
- Unknown/invalid routes silently becoming a plausible empty editor or home.

### Critical quality lesson

One catalogue style validator imports an obsolete/nonexistent model and
iterates missing properties, so the intended checks silently perform no work.
Its tests build only the obsolete shape, while scripts/tests/API are not all
typechecked. DefraStudio therefore requires one canonical schema/model package,
runtime validation at every trust boundary, and typechecking of application,
workers, scripts, tests, companion, and any API package in the same release
gate.

## Brand and asset baseline

### Canonical ownership

| Identity | Canonical accent | Product use |
|---|---|---|
| DefraDB | `#10CBFF` | DefraDB integration/lineage identity; not automatically the DefraStudio mark |
| DefraStudio R01 | Provisional spectral system | Newly authored product mark/action selected in R01; separate from chart, status and integration colors |
| Source corporate | `#06B250` | Source affiliation and ecosystem surfaces |
| SourceHub | `#0EE09E` | SourceHub integration only |
| Orbis | `#BFFF00` | Orbis integration only |
| LensVM | `#FFA011` | LensVM integration only |

Tracked profile artwork also contains `#00CD50`, but the canonical kit,
palette, DESIGN reference, and brand PDF agree on `#06B250`. The former stays
excluded until a brand owner resolves it.

### Typography

- Funnel Display variable, weights 300-800, for product statements and large
  display text.
- Inter regular/italic variable for UI, body, labels, and metadata.
- A separate locally bundled monospace face is still a decision for DQL, SDL,
  JSON, CIDs, logs, and diagnostics.
- Production uses WOFF2 subsets plus both OFL files, not all 63 TTF files.

### Asset use

Ecosystem ownership permits approved internal use, but provenance still keeps
original versus ecosystem-owned assets legible to future contributors. Reuse
after product selection and provenance registration:

- current DefraDB cyan symbol and required logo variants only when DefraDB is
  the subject or an approved `for DefraDB` endorsement, not as the primary
  DefraStudio navigation mark;
- Source mark for `by Source` and About contexts;
- selected Source pixel/T1 SVGs for onboarding, empty states, and education;
- one or two low-density pixel/grid patterns;
- product marks only on active integration surfaces.

Exclude from runtime:

- AI/EPS/CMYK/print assets;
- large raster exports and the 63.8 MB brand PDF;
- duplicate bulk-export trees;
- GitHub bands, pills, buttons, and organization banners;
- dark-only marketing frames and unverified marketing claims;
- broad narrative illustrations inside dense operational workspaces.

Every copied asset needs original path, source SHA, SHA-256, license category,
intended use, modification permission, normalized filename, and accessibility
handling. Official logo paths and colors are not altered.

## Product-system synthesis

The historical products prove that DefraStudio should not be one giant plugin
shell and should not be a cosmetic rename of an earlier application.

The proposed synthesis is:

1. Explorer supplies behavior parity targets and risk evidence, not an assumed
   source import.
2. The existing product specification supplies the mental model, IA, safety,
   evidence, and release boundary.
3. Playground supplies workbench and policy/relationship concepts, not trusted
   command code.
4. The Source kit supplies lineage assets, typography candidates, and product
   color ownership.
5. The MIT graph/editor reference contributes isolated implementation and test
   patterns only after file-level review.
6. DefraStudio adds the missing domain kernel: evidence unions, context
   identity, capability negotiation, command gateway, redaction, diagnostics,
   route continuity, responsive adaptation, and a full theme system.

## Remaining evidence work before a production migration

- Frozen install and complete build/lint/test results for all research clones.
- Dependency license, maintenance, and vulnerability review.
- Exact file-level diff between Explorer `v1.0.0` and local `main`.
- Release archive download, digest, source-to-artifact comparison, and static
  serving checks.
- Baseline screenshots at compact, medium, wide, and canvas widths.
- Browser console, network, keyboard, screen-reader, theme, and deep-link
  evidence.
- Exact provenance and product-role record for any first-party ecosystem asset
  selected for production; maintainer-confirmed ownership means proprietary
  status is not a separate approval gate.
- Explicit maintainer approval for clean-room versus controlled source
  migration.
