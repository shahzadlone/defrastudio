# Impeccable UI-library blueprint

## 1. Goal

Build an app-owned, theme-complete UI system for a dense technical product.
The library must express evidence, context, safety, code, schemas, causal
graphs, topology, and operational lifecycle states without becoming a generic
component catalog.

The library is layered so low-level visual changes cannot bypass product
semantics.

```text
foundations -> primitives -> data/evidence components -> product patterns -> workspaces
```

## 2. Package layers

### `ui-tokens`

- reference and semantic color tokens;
- typography roles;
- spacing and sizing scales;
- radius and border rules;
- elevation and overlay treatment;
- motion duration/easing/sequence;
- focus and selection;
- density and touch modes;
- breakpoints/container behavior;
- syntax, graph, and data-viz palettes;
- z-index/layer registry.

### `ui-primitives`

Accessible app-owned visual wrappers around platform/headless behavior:

- Box, Stack, Inline, Grid, Cluster, Divider, VisuallyHidden;
- Text, Heading, Code, Identifier, Link;
- Icon, IconButton, Button, ButtonGroup;
- Input, Textarea, Select, Checkbox, Radio, Switch;
- Field, Fieldset, Label, Description, ErrorSummary;
- Tooltip, ContextHelpPopover, Popover, Menu, Dialog, Drawer, Sheet;
- Tabs, Disclosure, Breadcrumbs, Pagination;
- ScrollArea, Separator/ResizeHandle, Skeleton, Spinner;
- Toast/Notice live-region infrastructure.

### `ui-data`

- DataTable, virtual list, definition table, key/value table;
- sort/filter/projection controls;
- cell renderers for identifiers, evidence, status, time observation, counts,
  hashes, JSON, protected values, and actions;
- JSON tree and raw payload viewer;
- diff viewer;
- grouped/aggregate result table and relation result table;
- schema global-versus-node overlay table;
- policy/resource/relation/permission table;
- transaction/action and peer/interest/replicator matrices;
- result tabs and split panes;
- bounded stream list;
- export scope summary.

### `ui-evidence`

- EvidenceValue and EvidenceGap;
- StatusMark and StatusRow;
- ProvenanceBadge and EvidenceSourceLink;
- ObservationTime and ClientObservation;
- CapabilityState;
- VisibilityGap;
- AuthorizationState;
- SignatureState;
- EncryptionKeyState;
- DependencyState;
- ProofSummary and ProofReceiptPreview;
- EvidenceRail and ReconciliationNotice;
- TemporalScopeState and CRDTFrontierState;
- DacBackendState, NacStatusState, and AccessVerdict;
- MigrationReadiness, InverseVerificationState, and CacheSafetyState.

### `ui-code`

- QueryEditor and SchemaEditor shells;
- lossless DQL composer and typed filter-expression tree;
- JSON Patch author/resolved preview;
- strict policy editor and permission-expression AST builder;
- Lens pipeline/arguments editor and fixture-runner shell;
- Variables/Headers editor;
- generated request preview;
- syntax token theme for light/dark/high contrast;
- command palette and keyboard-shortcut help;
- copy controls with redaction awareness;
- parse/validation marker and accessible error list;
- schema documentation panel;
- OpenAPI reference wrapper.

### `ui-graphs`

- GraphFrame and graph toolbar;
- synchronized GraphTable;
- causal node/edge renderers;
- separate causal-parent and composition-edge renderers;
- CRDT field timeline and frontier/convergence renderers;
- schema relation node/edge renderers;
- schema global/overlay comparison renderers;
- version lineage node/edge renderers;
- Lens route, inverse/forward/identity-stage renderers;
- DAC resource/relation/permission and NAC authority renderers;
- peer/topology node/edge renderers;
- provenance legend;
- viewport/depth/scale summary;
- loading frontier, missing node, and unauthorized node treatments;
- keyboard traversal and focus proxy;
- export manifest.

### `ui-patterns`

- GlobalContextBar;
- AdaptivePrimaryNavigation;
- WorkspaceHeader;
- InspectorShell;
- ContextSwitcher;
- ConnectionDiagnostic;
- CommandReviewSheet;
- OperationalConfirmation;
- CriticalDestructionReview;
- TransactionTray;
- ActionLifecycle;
- Empty/Unsupported/Unauthorized/PartialState;
- LoadingOperation;
- ContextHelpMark and glossary popover;
- DacBackendSwitcher and AccessContextBand;
- GuidedBuilderShell, BuilderOption, LiveSourcePreview, DraftReferencePicker,
  EffectiveModelDiff, LocalValidationEvidence, and BuilderDispatchReview;
- PolicyResourceBuilder, PermissionExpressionBuilder, CollectionSchemaBuilder,
  RelationBuilder, IndexBuilder, LensBuilder, ReplicatorBuilder, QueryBuilder,
  and NodeLaunchBuilder;
- PolicyEffectiveDiff and RelationshipChangeReview;
- NacAuthorityReview;
- NodeIdentityOwnerActorReview;
- HistoricalContextBanner and TemporalScopeBadge;
- CommitDetail and SignatureVerificationReview;
- MigrationChangeReview and ViewRefreshSafetyReview;
- SourceHub/Orbis/LensVM IntegrationBadge;
- BuildAndCapabilityAbout;
- DiagnosticManifestReview.

## 3. Semantic color model

Production components consume semantic tokens only.

### Surface and content

- `canvas`
- `surface-1`, `surface-2`, `surface-3`, `surface-inverse`
- `text-1`, `text-2`, `text-3`, `text-inverse`, `text-disabled`
- `border`, `border-strong`, `border-selected`, `divider`
- `overlay-scrim`, `selection`, `focus-ring`

### Brand and action

- `studio-brand` - selected original DefraStudio symbol/wordmark signal;
- `defradb` - official DefraDB integration/lineage cyan when DefraDB itself is
  the subject;
- `accent` - accessible interactive derivative;
- `accent-hover`, `accent-pressed`, `accent-soft`, `on-accent`;
- `action-primary`, `action-secondary`, `action-danger`;
- `source-corporate`, `sourcehub`, `orbis`, `lensvm` - integration-scoped.

### Ambient and data series

- `ambient-1..n` - low-alpha, non-semantic background fields only;
- `series-1..n` - directly labeled chart colors with marker/line redundancy;
  coral and gold series never appear as unlabeled dots because they can sit
  near danger and warning hues;
- `series-selection` and `series-comparison` - chart context, not application
  selection or semantic status.

Ambient, series, status, action, and integration namespaces never alias each
other merely because raw colors look similar.

### Evidence/status

- `known/healthy`
- `in-progress`
- `attention`
- `unknown`
- `not-authorized`
- `unsupported`
- `disabled`
- `not-applicable`
- `error/danger`

Every family includes foreground, soft background, border, icon, and focus
variants in light/dark. A status component always includes non-color meaning.

### Provenance

- `reported`
- `derived`
- `inferred`
- `user-input`
- `missing`
- `selected-path`

Provenance colors do not imply healthy/error. A reported error remains both
reported and error through separate shape/label channels.

### Syntax

At minimum:

- background, gutter, active line, selection, cursor, bracket match;
- plain, comment, keyword, operation, type, field, variable, string, number,
  boolean/null, directive, punctuation, invalid;
- search match and diagnostic severity.

Syntax contrast is checked against editor surfaces in both themes and high
contrast.

### Graph/data categories

- current observed tip and API causal parent;
- selected;
- ancestor/descendant;
- document-composite, field, collection, unknown layer;
- causal-parent solid edge and composition dashed edge;
- divergent frontier, materialized convergence, reconvergence;
- global schema, node-local overlay, placeholder/orphan;
- forward, inverse, identity, missing, and unverified Lens stage;
- actor, wildcard, resource, relation, permission, owner, admin, and bypass;
- transport, subscription, replicator, one-shot activity;
- missing, unauthorized, inferred, invalid;
- up to eight categorical series plus sequential/diverging scales.

Graphs never rely on hue alone: line pattern, marker shape, stroke width,
label, and table representation carry the same distinction.

## 4. Typography roles

| Role | Use |
|---|---|
| display-xl/display-lg | onboarding, empty-state thesis, major evidence summary |
| heading-1 through heading-4 | workspace and section hierarchy |
| body-lg/body/body-sm | explanation and ordinary UI copy |
| label/label-sm/overline | controls, metadata, columns, context |
| mono/mono-sm/mono-xs | DQL, SDL, JSON, identifiers, logs, graph labels |
| tabular | counts, sizes, heights, durations, pagination |

Rules:

- Funnel Display only at 32px+ in the recommended direction.
- Inter owns all dense controls and body copy.
- Monospace never becomes the default body font.
- Full IDs remain available to assistive technology even when abbreviated.
- Use tabular figures for aligned operational numbers.
- User values receive bidi isolation and overflow behavior.

## 5. Spacing, size, and density

Use a 4px fine grid organized around an 8px rhythm:

`0, 2, 4, 8, 12, 16, 24, 32, 48, 64, 96`.

Density modes:

- comfortable - default desktop data surfaces;
- compact - tables/editor chrome for pointer/keyboard use;
- touch - 44px targets and increased row spacing.

Density changes spacing and control height, not font legibility, status
evidence, hit areas in touch mode, or safety content.

## 6. Geometry, borders, and elevation

- Borders and stepped surfaces establish most hierarchy.
- Shadows are reserved for transient overlays that must float across panes.
- Cards are used only for genuinely grouped, portable concepts - not every
  section.
- Pills are limited to status, filters, compact metadata, and integration
  badges.
- Buttons do not become pill-shaped.
- Tables, code panes, and graphs align to visible structural rules.
- Resize handles have 44px interaction areas, separator semantics, keyboard
  controls, and visible focus while the drawn rule may remain thin.

## 7. Motion system

Motion categories:

- immediate: 80-120ms hover/focus/press feedback;
- state: 120-180ms open/close and status changes;
- context: 180-260ms inspector or origin/destination continuity;
- explanatory: up to 400ms for user-triggered causal path emphasis.

Allowed motion:

- showing origin and destination of selected context;
- visualizing request progress, connection/retry, or changed evidence;
- graph path emphasis after selection;
- preserving inspector continuity;
- announcing inserted stream items without moving the user's current target.

Disallowed motion:

- ambient floating, parallax, decorative auto-play;
- layout springs that overshoot dense panes;
- infinite pulses for healthy/idle state;
- motion that changes causal position or implies time.

Reduced motion sets context/explanatory transforms to none and uses immediate
opacity/border/text changes.

## 8. Component state contract

Every interactive component covers:

- rest, hover, focus-visible, active, selected;
- disabled with reason where relevant;
- loading with named operation;
- success/known;
- error/failure;
- unknown;
- unsupported;
- not authorized;
- empty;
- partial evidence;
- offline/stale cached;
- overflow/long content;
- compact/touch density;
- light/dark/high-contrast/reduced-motion.

Components may omit genuinely irrelevant states only when tests document why.

## 9. Product pattern anatomy

### Status row

1. shape/icon;
2. short canonical label;
3. reason/evidence sentence;
4. source and observation time when safe;
5. route/action to detail.

### Command review

1. node and actor;
2. target and version;
3. before/after or creation payload;
4. protection, derived-data, and propagation effects;
5. transaction/read-only/capability state;
6. exact generated request;
7. idempotency/retry behavior;
8. named final action.

### Critical destruction

1. route-sized surface;
2. exact endpoint/object target;
3. local versus propagated badge;
4. transaction and partial-failure statement;
5. recovery prerequisites;
6. actor and request;
7. typed target label;
8. final action with no ambiguous copy.

### Graph frame

1. purpose and concise summary;
2. node/edge count, depth/bounds, and provenance legend;
3. toolbar with list toggle, expand/cancel, fit, search/filter, and export;
4. keyboard-operated visual canvas;
5. synchronized table/list in DOM order;
6. selected entity inspector;
7. explicit unknown/missing/unauthorized frontier.

### Context help

1. visible `?` trigger adjacent to the term;
2. accessible name `About <term>`;
3. opens on focus/click/touch and may preview on hover;
4. short definition, consequence, selected-build caveat, and local Learn more;
5. never contains the only error, permission, destructive warning, or required
   instruction;
6. does not obscure the trigger/field and restores focus on close.

### Access change

1. transport, Local/SourceHub DAC, NAC, and Studio policy context;
2. actor, resource, relation/permission, and policy source;
3. direct/wildcard and public/lockout/bypass consequences;
4. immediate nontransactional Local/SourceHub side-effect label;
5. generated request plus observable verification limits;
6. backend-specific final action and receipt.

### Historical state

1. CID target kind and owner;
2. historical schema version and raw-versus-Lens projection;
3. multi-parent reconstruction warning when applicable;
4. relation temporal-scope labels;
5. causal-parent versus composition legend;
6. bound/performance and access/key/signature evidence.

## 10. Responsive compositions

Behavioral modes:

- compact 360-599px: top context summary, bottom primary navigation, one main
  pane, full-screen inspector, sticky safe action, list-first graphs;
- medium 600-1023px: collapsible navigation, one main pane, overlay inspector,
  table priority;
- wide 1024-1439px: persistent navigation, main pane, resizable inspector;
- canvas 1440px+: optional query result/explain split, graph plus inspector,
  dense matrices.

Mobile adaptation preserves observation and safety. A graph editor may require
a wide screen only when complete evidence and safe actions remain available in
the list representation.

## 11. Branding and asset matrix

### Product identity

- primary qualifier-free horizontal DefraStudio lockup for light/dark;
- adaptive compact Causal Aperture mark: optically simplified monochrome at
  16px and full spectral two-tone from 20px;
- `FOR DEFRADB` companion-line lockup only for About and brand-detail surfaces;
- favicon and monochrome mask icon;
- app/PWA icon matrix if installability is accepted;
- About/build manifest treatment;
- print-safe monochrome variant when needed.

Causal Aperture is the locked clean-room DefraStudio silhouette. Its working
light/dark, horizontal, stacked, monochrome, favicon, motion, social, and
construction exports live in `design-lab/assets/brand/`; the five alternate
R01 studies are archived decision evidence. Its locked Spectral Aperture bridge
uses cyan/aqua/periwinkle roles independently from the locked P11 Polar Aurora
application namespace; identical hex values are copied constants, not aliases.
R01 closure still requires optical correction, outlined-wordmark, reproducible
theme/minimum-size evidence, and asset authorization; 8/8 maintainer visual
acceptance is already recorded. Formal trademark/legal clearance remains a
release gate. The
immutable R01-SPECTRAL-03 study does not yet supply the selected
qualifier-free lockup, optically simplified 16px monochrome mark, or bounded
1.34-second single-cycle motion export; those require a new versioned asset
revision rather than overwriting study evidence. The current visual contract
is in `DESIGN.md`.

### Integration identity

- SourceHub, Orbis, LensVM compact marks with accessible product name;
- official colors preserved;
- integration badge never implies connected/authorized/healthy status;
- no recolored official logos.

### Product imagery

- low-density node/pixel pattern;
- empty-state/onboarding selections from pixel/T1 assets;
- causal, topology, version, and authority diagrams built from product data;
- optional release/OG images derived from the chosen direction;
- no decorative operational charts or unverified marketing claims.

### Visual-decision comparison

- compare two directions in one aligned fixture, never as illegible thumbnails;
- keep one shared viewport and geometry while a keyboard-operable wipe changes
  only visibility;
- expose exact A/B token and behavior differences as text;
- provide A-only and B-only views for narrow screens and focused inspection;
- keep audition state separate from the saved decision until an explicit
  adoption action;
- let either slot load the current saved visual decision, copy, swap, and undo;
- keep fixture controls inert and namespace cloned IDs and ARIA references;
- pause signature motion by default and replay both sides once in sync;
- default narrow screens to the readable 360 fixture lens, keep the live canvas
  visible with a toggleable control tray, and remove controls covered by that
  tray from the focus order;
- keep brand motion static until a bounded one-cycle replay is requested.

### Provenance record

Each asset includes source, revision, hash, license/authorization, allowed
modification, destination, accessible usage, and optimization history.

## 12. Library workbench and documentation

The workbench must show every component across:

- all semantic states;
- light/dark/high contrast;
- comfortable/compact/touch density;
- default, long, empty, malformed, RTL, and large identifier content;
- keyboard/focus and reduced-motion behavior;
- compact and wide containers.

Each example includes anatomy, permitted variants, content rules, accessibility
notes, prohibited use, and tests. The workbench must build separately from the
production initial route.

## 13. Anti-pattern contract

Reject:

- raw color literals inside feature components;
- status communicated by hue alone;
- generic cards for every group;
- buttons with missing focus or undersized touch targets;
- icon-only controls whose meaning exists only in `title`;
- hover-only help or actions;
- hidden unsupported/unauthorized states;
- skeletons that imply success/health;
- graph-only access to evidence;
- inferred edge styling that looks reported;
- auto-retrying mutations;
- global SourceHub mint as success or primary action;
- runtime Google Fonts or remote icon requests;
- component-specific dark overrides and `!important` theme patches;
- arbitrary rounded panels, low-contrast glass, glow-only hierarchy, gradient-
  filled controls, or decorative gradients inside data surfaces; restrained
  R01 ambient color behind opaque panes remains allowed;
- dense UI set in display serif or monospace body text.

## 14. Acceptance

The library foundation is ready when:

- semantic token parity tests pass across themes;
- text, controls, focus, statuses, syntax, and graph combinations meet contrast
  targets;
- every primitive is keyboard operable and has automated a11y coverage;
- evidence and command patterns enforce their required anatomy;
- compact/touch density and 360px behavior pass;
- high contrast, forced colors, and reduced motion pass;
- no feature component contains raw design values;
- asset provenance and font licensing are complete;
- workbench examples and screenshot baselines cover all required states;
- independent design/technical audit has no unresolved P0/P1 findings.
