(function (root, factory) {
  const catalog = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = catalog;
  } else {
    root.DefraStudioDecisionCatalog = catalog;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = 1;
  const REVISION = "R01-DECISION-CATALOG-01";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.keys(value).forEach((key) => deepFreeze(value[key]));
    return Object.freeze(value);
  }

  const groups = deepFreeze([
    {
      id: "visual",
      title: "Visual behavior",
      summary: "Seven choices that tune daily workspace presentation without reopening the locked Causal Aperture, Spectral Aperture, or Polar Aurora decisions.",
    },
    {
      id: "runtime-authority",
      title: "Runtime and authority",
      summary: "Eight choices that define which runtime capabilities may be shown and how identities, owners, recovery, signing, and local control remain separated.",
    },
    {
      id: "privacy-delivery",
      title: "Privacy and delivery",
      summary: "Three choices for local draft retention, repository tooling, and the order of companion-platform delivery.",
    },
  ]);

  const decisions = deepFreeze([
    {
      id: "depth",
      group: "visual",
      title: "Surface depth",
      question: "How dimensional should the daily workspace feel?",
      demo: { type: "full-workbench", focus: "surface-boundaries" },
      fullWorkbench: {
        selectionField: "depth",
        mixerField: "depth",
        previewAttribute: "data-depth",
      },
      options: [
        {
          value: "layered-instrument",
          label: "Layered instrument",
          recommended: true,
          whatChanges: "Opaque panes use quiet inner borders, restrained elevation, and ambient light behind the workspace.",
          tradeoff: "More depth cues require tighter shadow and contrast testing across dense and light-theme panes.",
          neverChanges: "Editors, tables, inspectors, and confirmations remain opaque and evidence stays explicit.",
        },
        {
          value: "flat-spectral",
          label: "Flat spectral planes",
          whatChanges: "Borders, substrate steps, and selected color carry hierarchy with almost no shadow.",
          tradeoff: "The calmer render can make pane boundaries easier to miss on weak displays or at compact density.",
          neverChanges: "Information hierarchy, pane ownership, and every available action remain the same.",
        },
        {
          value: "ambient-glass",
          label: "Ambient glass framing",
          whatChanges: "Launchers and framing overlays gain limited translucency while working panes stay solid.",
          tradeoff: "Composited contrast and rendering cost need more testing, especially over colorful data.",
          neverChanges: "Tables, editors, inspectors, safety dialogs, and evidence surfaces never become glass.",
        },
      ],
    },
    {
      id: "typography",
      group: "visual",
      title: "Typography usage",
      question: "Where should Funnel Display enter the operational interface?",
      demo: { type: "full-workbench", focus: "type-hierarchy" },
      fullWorkbench: {
        selectionField: "typography",
        mixerField: "typography",
        previewAttribute: "data-typography",
      },
      options: [
        {
          value: "lineage-balanced",
          label: "Lineage, balanced",
          recommended: true,
          whatChanges: "Funnel owns display text at 32px and above; Inter owns operational reading and the approved mono owns code.",
          tradeoff: "The brand face is quieter inside dense panes than in the more expressive alternative.",
          neverChanges: "Code, identifiers, metrics, and long-form operational text keep purpose-specific readable faces.",
        },
        {
          value: "display-restrained",
          label: "Display, restrained",
          whatChanges: "Funnel appears only in branding, onboarding, major titles, and large empty states.",
          tradeoff: "Daily workspace chrome is maximally calm but carries less distinctive DefraStudio character.",
          neverChanges: "Funnel remains the brand face, Inter remains the workspace face, and mono selection stays license-gated.",
        },
        {
          value: "funnel-instrument",
          label: "Funnel instrument",
          whatChanges: "Funnel also enters pane titles and navigation while Inter remains the reading and data face.",
          tradeoff: "A stronger identity increases the risk of visual fatigue and cramped labels at high density.",
          neverChanges: "Body copy, tables, controls, code, and identifiers retain their operational type roles.",
        },
      ],
    },
    {
      id: "density_scope",
      group: "visual",
      title: "Density preference scope",
      question: "At what scope may a user override the 7/10 default density?",
      demo: { type: "scope-map", focus: "preference-inheritance" },
      options: [
        {
          value: "workspace-pane",
          label: "Workspace and pane",
          recommended: true,
          whatChanges: "A global default can be overridden per workspace and for selected data panes.",
          tradeoff: "The extra flexibility adds inheritance rules, reset controls, and more state to explain.",
          neverChanges: "Density starts at 7/10 and never hides required evidence or capabilities.",
        },
        {
          value: "workspace",
          label: "Workspace",
          whatChanges: "Each workspace stores one density override shared by all of its panes.",
          tradeoff: "The model is simpler, but mixed editing and monitoring panes cannot be tuned independently.",
          neverChanges: "The global 7/10 default and complete feature set remain available.",
        },
        {
          value: "global",
          label: "Global only",
          whatChanges: "One density preference follows the user across every workspace and pane.",
          tradeoff: "It is predictable but cannot adapt calm and high-throughput tasks independently.",
          neverChanges: "Changing density affects spacing, not authority, evidence, data, or capability.",
        },
      ],
    },
    {
      id: "motion_signature",
      group: "visual",
      title: "Signature motion",
      question: "Which finite motion best preserves context at intensity 5/10?",
      demo: { type: "full-workbench", focus: "state-transition" },
      fullWorkbench: {
        selectionField: "motion_signature",
        mixerField: "motion",
        previewAttribute: "data-motion",
      },
      options: [
        {
          value: "causal-trace",
          label: "Causal trace",
          recommended: true,
          whatChanges: "A bounded trace connects a selected result to its commit and evidence context.",
          tradeoff: "It is the most distinctive option and needs careful pacing in frequently repeated flows.",
          neverChanges: "Motion never fabricates a graph edge, completion, delivery, or authorization fact.",
        },
        {
          value: "context-fold",
          label: "Context fold",
          whatChanges: "A restrained pane transition preserves continuity when object or time context changes.",
          tradeoff: "Spatial movement can be less direct than a simple state change on compact or busy screens.",
          neverChanges: "The destination context is labeled explicitly and reduced motion receives a static transition.",
        },
        {
          value: "spectral-reveal",
          label: "Spectral reveal",
          whatChanges: "Reserved spectral color appears only when already-known evidence becomes visible.",
          tradeoff: "Color timing must stay clearly separate from success, warning, and danger semantics.",
          neverChanges: "Color does not claim that a request, proof, or synchronization event completed.",
        },
        {
          value: "minimal-state",
          label: "Minimal state",
          whatChanges: "Transitions use direct outline and opacity changes with no spatial signature.",
          tradeoff: "It minimizes distraction but contributes the least distinctive product character.",
          neverChanges: "Focus, state labels, keyboard behavior, and reduced-motion support remain complete.",
        },
      ],
    },
    {
      id: "small_mark_strategy",
      group: "visual",
      title: "Small-mark strategy",
      question: "How should Causal Aperture adapt at compact sizes?",
      demo: { type: "mark-scale", focus: "16px-24px" },
      options: [
        {
          value: "adaptive",
          label: "Adaptive",
          recommended: true,
          whatChanges: "The 16px mark is optically simplified or monochrome; full two-tone geometry appears at 20px and above.",
          tradeoff: "Multiple approved masters and breakpoint tests increase asset-system maintenance.",
          neverChanges: "The open Causal Aperture silhouette and locked Spectral Aperture values remain authoritative.",
        },
        {
          value: "two-tone-all",
          label: "Two-tone at every size",
          whatChanges: "Every color-capable placement uses the full cyan, rail, and periwinkle treatment.",
          tradeoff: "Maximum consistency may reduce separation and optical clarity at 16px.",
          neverChanges: "Monochrome remains available where a platform technically requires a single-color mask.",
        },
        {
          value: "mono-compact",
          label: "Monochrome when compact",
          whatChanges: "Compact chrome uses an approved mono mark while larger brand moments use two-tone color.",
          tradeoff: "Small placements lose the color bridge that distinguishes the brand at a glance.",
          neverChanges: "Geometry, clear space, minimum-size review, and theme contrast remain required.",
        },
      ],
    },
    {
      id: "companion_line_scope",
      group: "visual",
      title: "Companion-line scope",
      question: "Where should the companion line 'FOR DEFRADB' appear?",
      demo: { type: "lockup-matrix", focus: "qualifier-placement" },
      options: [
        {
          value: "secondary-only",
          label: "Secondary lockups only",
          recommended: true,
          whatChanges: "Brand pages, About, and social lockups show the line; compact application chrome omits it.",
          tradeoff: "The relationship is clear in explanatory contexts but not repeated beside every wordmark.",
          neverChanges: "The product remains DefraStudio for DefraDB and keeps its symbol distinct from the DefraDB mark.",
        },
        {
          value: "every-wordmark",
          label: "Every wordmark",
          whatChanges: "Every DefraStudio wordmark carries the companion line, including application chrome.",
          tradeoff: "The relationship is always visible, but small lockups become busier and less flexible.",
          neverChanges: "Causal Aperture remains distinct from DefraDB and Source marks.",
        },
        {
          value: "about-only",
          label: "About and brand details only",
          whatChanges: "The line is limited to About, identity guidance, and formal brand-detail surfaces.",
          tradeoff: "Everyday chrome is cleanest, but new users see less immediate ecosystem context.",
          neverChanges: "Product copy still names DefraDB where capability or connection context requires it.",
        },
      ],
    },
    {
      id: "brand_motion_profile",
      group: "visual",
      title: "Brand-motion profile",
      question: "How should the Causal Aperture brand reveal behave?",
      demo: { type: "brand-motion", focus: "bounded-logo-reveal" },
      options: [
        {
          value: "bounded-1340",
          label: "Purposeful 1.34 second reveal",
          recommended: true,
          whatChanges: "Two contexts trace inward, the rail resolves, and nodes appear during one 1.34 second cycle.",
          tradeoff: "The signature is memorable but must remain opt-in in repeated product contexts.",
          neverChanges: "The mark is static by default, replays only on request, and reduced motion stays static.",
        },
        {
          value: "quiet-1800",
          label: "Quiet 1.8 second reveal",
          whatChanges: "The same sequence uses a slower, calmer 1.8 second cadence with gentler emphasis.",
          tradeoff: "It is less abrupt but takes longer to resolve and can feel slow during onboarding.",
          neverChanges: "Motion remains finite, user-triggered where repeated, and never represents runtime evidence.",
        },
        {
          value: "static-only",
          label: "Static only",
          whatChanges: "No animated logo asset is used; every context displays the resolved poster or vector mark.",
          tradeoff: "This is maximally calm and robust but removes a distinctive brand signature.",
          neverChanges: "The two-tone and monochrome asset set, geometry, and clear-space rules remain available.",
        },
      ],
    },
    {
      id: "wasm_scope",
      group: "runtime-authority",
      title: "Browser-WASM posture",
      question: "What may DefraStudio promise before database and ACP co-persistence is proved?",
      demo: { type: "capability-matrix", focus: "embedded-persistence" },
      options: [
        {
          value: "ephemeral",
          label: "Disposable lab",
          recommended: true,
          whatChanges: "Embedded work is labeled disposable and requires explicit export for anything a user wants to keep.",
          tradeoff: "Users get a no-install lab but not a trusted durable workspace.",
          neverChanges: "Closing is not described as a wipe, and database/ACP co-persistence is never assumed.",
        },
        {
          value: "durable-after-proof",
          label: "Durable after proof",
          whatChanges: "A durable embedded workspace remains unavailable until restart, recovery, export, and safe-wipe tests pass.",
          tradeoff: "The intended experience is planned now but may remain gated for a substantial period.",
          neverChanges: "Durability is shown only after repeatable evidence proves both database and ACP state behavior.",
        },
        {
          value: "defer",
          label: "Defer Browser-WASM",
          whatChanges: "Initial releases focus on connected nodes and the optional local companion instead of an embedded node.",
          tradeoff: "The product loses the immediate no-install local lab path.",
          neverChanges: "Browser access to connected nodes and truthful runtime capability reporting remain in scope.",
        },
      ],
    },
    {
      id: "browser_p2p",
      group: "runtime-authority",
      title: "Browser P2P",
      question: "When should browser-originated WebTransport peer dialing appear?",
      demo: { type: "network-flow", focus: "dial-vs-listen" },
      options: [
        {
          value: "outbound-experimental",
          label: "Dial-only experimental",
          recommended: true,
          whatChanges: "A clearly experimental browser action may dial compatible WebTransport peers and show established-session evidence.",
          tradeoff: "Certificate and interoperability requirements add setup friction and support burden.",
          neverChanges: "The browser never claims to listen for inbound dials; full-duplex applies only after a proved connection.",
        },
        {
          value: "hide-v1",
          label: "Hide in v1",
          whatChanges: "Browser P2P controls are absent from v1 while native and connected-runtime P2P remains visible where supported.",
          tradeoff: "The safest first release omits direct browser peer experiments.",
          neverChanges: "The capability registry still distinguishes unsupported browser behavior from native behavior.",
        },
        {
          value: "proof-gated",
          label: "Interop proof gate",
          whatChanges: "Browser dialing appears only after repeatable dial, session, certificate, and recovery probes pass.",
          tradeoff: "Availability is delayed, but the exposed workflow has a stronger evidence floor.",
          neverChanges: "A successful dial never implies inbound listening, synchronization, authorization, or convergence.",
        },
      ],
    },
    {
      id: "fresh_wasm_nac",
      group: "runtime-authority",
      title: "Fresh WASM NAC",
      question: "How should fresh NAC initialization behave while the browser start path cannot pass the bootstrap actor?",
      demo: { type: "authority-boundary", focus: "bootstrap-owner" },
      options: [
        {
          value: "unavailable",
          label: "Explicitly unavailable",
          recommended: true,
          whatChanges: "Fresh NAC creation in Browser-WASM is shown as unavailable pending an upstream bootstrap bridge.",
          tradeoff: "Embedded labs cannot create a fresh NAC-enabled node, though recovered state can be assessed separately later.",
          neverChanges: "The UI never pretends that a selected owner was applied when the runtime did not receive it.",
        },
        {
          value: "defer-all",
          label: "Defer all WASM NAC",
          whatChanges: "Every NAC workflow is omitted from embedded browser mode.",
          tradeoff: "The boundary is simplest, but even separately provable recovered-state workflows wait.",
          neverChanges: "Native, companion, and connected-node NAC behavior remains governed by actual capabilities and authority.",
        },
        {
          value: "require-bridge",
          label: "Block WASM release",
          whatChanges: "Browser-WASM does not ship until fresh owner bootstrap is supported end to end.",
          tradeoff: "One missing authority bridge becomes a release-critical dependency for the entire embedded runtime.",
          neverChanges: "A fresh NAC node always requires truthful owner selection and post-start owner evidence.",
        },
      ],
    },
    {
      id: "nac_recovery",
      group: "runtime-authority",
      title: "NAC recovery posture",
      question: "Which exact-identity recovery ceremony should remain available?",
      demo: { type: "authority-ceremony", focus: "recovery-principal" },
      options: [
        {
          value: "named-admin",
          label: "Named recovery admin",
          recommended: true,
          whatChanges: "Setup can grant one verified administrator DID through an explicit recovery ceremony.",
          tradeoff: "Recovery improves, but the administrator key becomes another high-value custody responsibility.",
          neverChanges: "Wildcard admin is rejected and every grant names an exact identity.",
        },
        {
          value: "companion-node-identity",
          label: "Companion recovery",
          whatChanges: "A local companion may reserve node-identity recovery behind a separate break-glass ceremony.",
          tradeoff: "Recovery depends on local companion custody and introduces a highly privileged path to audit.",
          neverChanges: "Node identity never appears in the ordinary request-actor picker and wildcard admin remains invalid.",
        },
        {
          value: "owner-only",
          label: "No added Studio admin",
          whatChanges: "Studio provisions no additional recovery administrator and safeguards the bootstrap owner in its guided ceremony.",
          tradeoff: "Losing bootstrap-owner access narrows Studio-guided recovery; ordinary exact admins and the current node identity retain their DefraDB-defined authority.",
          neverChanges: "The UI does not invent a bypass, wildcard grant, replacement bootstrap owner, or owner-only roster claim.",
        },
      ],
    },
    {
      id: "node_identity",
      group: "runtime-authority",
      title: "Node identity as request actor",
      question: "May the node identity ever be used for request authority?",
      demo: { type: "identity-separation", focus: "node-owner-actor" },
      options: [
        {
          value: "never",
          label: "Never ordinary",
          recommended: true,
          whatChanges: "Node identity remains control-plane material and is absent from ordinary actor selection.",
          tradeoff: "The safest daily model provides no node-identity recovery lever inside normal workflows.",
          neverChanges: "Node identity, NAC bootstrap owner, mutable admins, and request actor remain distinct.",
        },
        {
          value: "local-break-glass",
          label: "Local break-glass",
          whatChanges: "A companion-only recovery ceremony can invoke node identity outside the normal actor picker.",
          tradeoff: "The path aids recovery but requires strong local presence, confirmation, logging, and custody controls.",
          neverChanges: "Node identity is never a routine browser or session actor and cannot silently replace the owner.",
        },
      ],
    },
    {
      id: "sourcehub_signer",
      group: "runtime-authority",
      title: "SourceHub signing model",
      question: "Where should SourceHub transaction signing occur?",
      demo: { type: "signing-flow", focus: "actor-account-signer" },
      options: [
        {
          value: "external-opaque",
          label: "External or opaque",
          recommended: true,
          whatChanges: "A wallet or signer stays outside general application state and exposes only an opaque scoped handle.",
          tradeoff: "Custody is minimized inside Studio, but availability and user flow depend on an external integration.",
          neverChanges: "Actor DID, authorized account, and transaction signer are shown as distinct roles before a write.",
        },
        {
          value: "companion-keyring",
          label: "Companion keyring",
          whatChanges: "The local companion signs through an OS keyring and returns a scoped handle and receipt.",
          tradeoff: "The flow is cohesive but inherits companion trust, platform keyring behavior, and release coverage.",
          neverChanges: "Private key material never enters ordinary browser state, logs, URLs, or exported diagnostics.",
        },
        {
          value: "browser-wallet",
          label: "Browser wallet",
          whatChanges: "A versioned wallet bridge negotiates capability, actor, account, and signer context.",
          tradeoff: "The browser-first flow adds wallet compatibility, cancellation, and account-change edge cases.",
          neverChanges: "No write is represented as signed until the bridge returns a verifiable outcome and receipt context.",
        },
        {
          value: "both-bridges",
          label: "Companion and browser bridges",
          whatChanges: "Users may choose either bridge through one normalized signing and receipt model.",
          tradeoff: "Coverage improves while implementation, testing, and support complexity nearly doubles.",
          neverChanges: "Both paths preserve the same actor/account/signer distinctions and never expose raw private keys.",
        },
      ],
    },
    {
      id: "identity_persistence",
      group: "runtime-authority",
      title: "Identity persistence",
      question: "How should sensitive actor, node, signer, and P2P identity material persist?",
      demo: { type: "storage-boundary", focus: "identity-material" },
      options: [
        {
          value: "memory-opt-in",
          label: "Memory with per-item opt-in",
          recommended: true,
          whatChanges: "Sensitive material is memory-only by default; each item requires explicit encrypted-vault consent.",
          tradeoff: "It minimizes silent retention but asks users to make more custody choices.",
          neverChanges: "Identity roles remain separate and no sensitive item persists without an explicit storage state.",
        },
        {
          value: "encrypted-default",
          label: "Encrypted default",
          whatChanges: "Profiles persist in an encrypted local vault after one explicit vault ceremony.",
          tradeoff: "Returning sessions are smoother, but vault recovery, timeout, migration, and local threat handling expand.",
          neverChanges: "Plaintext secrets, URL credentials, and collapsed identity roles remain prohibited.",
        },
        {
          value: "never",
          label: "Never persist sensitive material",
          whatChanges: "Only public identifiers and opaque external handles may survive a session.",
          tradeoff: "The smallest local secret footprint creates the most repeated setup and reconnection work.",
          neverChanges: "Public metadata is labeled separately from sensitive key or signing material.",
        },
      ],
    },
    {
      id: "companion_scope",
      group: "runtime-authority",
      title: "Local companion scope",
      question: "How broad should the optional local companion control plane be?",
      demo: { type: "capability-boundary", focus: "typed-local-actions" },
      options: [
        {
          value: "allowlisted",
          label: "Allowlisted control plane",
          recommended: true,
          whatChanges: "The companion exposes typed node, keyring, file-picker, lifecycle, log, version, and dump capabilities only.",
          tradeoff: "New local workflows require deliberate capability design and companion releases.",
          neverChanges: "There is no arbitrary shell, inherited working directory, environment bridge, or unresolved path execution.",
        },
        {
          value: "broader-automation",
          label: "Broader reviewed automation",
          whatChanges: "Additional reviewed local workflows can enter the typed capability surface.",
          tradeoff: "More convenience increases attack surface, permission design, platform variance, and audit cost.",
          neverChanges: "Every capability remains explicit and typed; arbitrary shell commands and unresolved paths stay prohibited.",
        },
      ],
    },
    {
      id: "draft_privacy",
      group: "privacy-delivery",
      title: "Query and builder draft privacy",
      question: "What should happen to unsent query and builder drafts by default?",
      demo: { type: "storage-flow", focus: "draft-retention" },
      options: [
        {
          value: "memory-opt-in-encrypted",
          label: "Memory default",
          recommended: true,
          whatChanges: "Drafts stay in memory unless the user opts specific items into an encrypted local vault.",
          tradeoff: "Private defaults reduce retention risk but require deliberate saves and can lose unsaved work on exit.",
          neverChanges: "Drafts are never sent to a node, analytics service, or remote store merely because they were typed.",
        },
        {
          value: "encrypted-default",
          label: "Encrypted default",
          whatChanges: "Workspace drafts persist locally after vault setup, with an explicit private mode still available.",
          tradeoff: "Recovery is easier, while vault lifecycle, local exposure, and deletion semantics require more controls.",
          neverChanges: "Persistence remains local, encrypted, visible, configurable, and separate from query dispatch.",
        },
        {
          value: "workspace-configurable",
          label: "Ask per workspace",
          whatChanges: "Onboarding requires an explicit retention choice for each workspace instead of applying one universal default.",
          tradeoff: "The policy fits context but adds setup friction and may vary unexpectedly between workspaces.",
          neverChanges: "The active workspace always shows its retention state and permits an intentional change.",
        },
      ],
    },
    {
      id: "package_manager",
      group: "privacy-delivery",
      title: "Canonical repository package manager",
      question: "Which package manager should own the repository lockfile and CI truth?",
      demo: { type: "tooling-matrix", focus: "lockfile-and-ci" },
      options: [
        {
          value: "npm",
          label: "npm",
          recommended: true,
          whatChanges: "npm owns the committed lockfile, contributor commands, CI cache, and dependency-update workflow.",
          tradeoff: "It is broadly available and matches R00, but lacks some strict and storage-efficient workspace behavior.",
          neverChanges: "Supported consumer installation guidance may still cover npm, pnpm, Yarn, and Bun.",
        },
        {
          value: "pnpm",
          label: "pnpm",
          whatChanges: "pnpm owns the lockfile and workspace dependency graph.",
          tradeoff: "Strict resolution and efficient storage improve discipline but add a contributor tool prerequisite.",
          neverChanges: "The repository keeps one canonical lockfile and consumer-manager documentation remains broader.",
        },
        {
          value: "bun",
          label: "Bun",
          whatChanges: "Bun owns installs, the lockfile, local scripts, and CI execution where compatible.",
          tradeoff: "Fast tooling comes with the highest compatibility and version-governance burden for this stage.",
          neverChanges: "Runtime browser targets, package output, and documented consumer support do not silently narrow.",
        },
        {
          value: "yarn",
          label: "Yarn",
          whatChanges: "Yarn owns the lockfile, workspace commands, and CI dependency workflow.",
          tradeoff: "Mature workspace support adds another version and configuration policy surface to maintain.",
          neverChanges: "Only one repository lockfile is authoritative and consumer guidance can cover other managers.",
        },
      ],
    },
    {
      id: "companion_order",
      group: "privacy-delivery",
      title: "Companion release order",
      question: "In what order should Windows, macOS, and Linux companion support reach its release gate?",
      demo: { type: "platform-sequence", focus: "delivery-order" },
      options: [
        {
          value: "parallel",
          label: "Parallel",
          recommended: true,
          whatChanges: "Windows, macOS, and Linux all become required for the first companion release.",
          tradeoff: "This matches support-all literally but raises initial cost and lets the slowest platform set the date.",
          neverChanges: "Each platform must pass its own signing, keyring, lifecycle, update, and rollback gates.",
        },
        {
          value: "windows-linux-macos",
          label: "Windows, then Linux, then macOS",
          whatChanges: "Delivery prioritizes the current host, then common operator environments, then macOS.",
          tradeoff: "The first usable companion arrives sooner for Windows while other users wait.",
          neverChanges: "All three platforms remain committed targets with no claim of support before their gates pass.",
        },
        {
          value: "macos-linux-windows",
          label: "macOS, then Linux, then Windows",
          whatChanges: "Delivery prioritizes common local developer workstations before Linux and Windows.",
          tradeoff: "Developer adoption leads, but current Windows-host and operator needs wait longer.",
          neverChanges: "All three platforms retain equivalent security, capability, update, and rollback requirements.",
        },
        {
          value: "linux-macos-windows",
          label: "Linux, then macOS, then Windows",
          whatChanges: "Delivery prioritizes native node and operator environments before desktop breadth.",
          tradeoff: "Operations mature first while many local desktop users wait for the companion.",
          neverChanges: "All three platforms stay in scope and unsupported builds are never represented as released.",
        },
      ],
    },
  ]);

  const groupById = deepFreeze(groups.reduce((index, group) => {
    index[group.id] = group;
    return index;
  }, {}));

  const decisionById = deepFreeze(decisions.reduce((index, decision) => {
    index[decision.id] = decision;
    return index;
  }, {}));

  function getDecision(id) {
    return decisionById[id] || null;
  }

  function getOption(decisionId, value) {
    const decision = getDecision(decisionId);
    if (!decision) return null;
    return decision.options.find((option) => option.value === value) || null;
  }

  function listByGroup(groupId) {
    return decisions.filter((decision) => decision.group === groupId);
  }

  function validateSelection(selection) {
    const candidate = selection && typeof selection === "object" ? selection : {};
    const errors = [];
    Object.keys(candidate).forEach((decisionId) => {
      const decision = getDecision(decisionId);
      if (!decision) {
        errors.push({ decisionId, value: candidate[decisionId], reason: "unknown-decision" });
      } else if (!getOption(decisionId, candidate[decisionId])) {
        errors.push({ decisionId, value: candidate[decisionId], reason: "unknown-option" });
      }
    });
    return { valid: errors.length === 0, errors };
  }

  return deepFreeze({
    VERSION,
    REVISION,
    groups,
    groupById,
    decisions,
    decisionById,
    getDecision,
    getOption,
    listByGroup,
    validateSelection,
  });
});
