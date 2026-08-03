(function (root, factory) {
  const model = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = model;
  } else {
    root.DefraStudioRefinementModel = model;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REVISION = "R01-SPECTRAL-06";
  const VERSION = 2;

  const semantics = {
    light: {
      success: "#187A52",
      warning: "#8A5A00",
      danger: "#B22E45",
      unknown: "#6C45B8",
    },
    dark: {
      success: "#5ED39A",
      warning: "#F4BD55",
      danger: "#FF788A",
      unknown: "#B89AF8",
    },
  };

  const palettes = [
    {
      id: "spectral-instrument",
      family: "instrumental",
      index: "P01",
      name: "Spectral Instrument",
      mood: "Indigo precision / full spectral evidence",
      summary: "Deep indigo panes, clear cyan action, and violet-to-amber energy reserved for data and atmosphere.",
      bestFor: "The closest translation of the supplied references into a durable daily workbench.",
      risk: "Needs strict role separation so the full spectrum never becomes status noise.",
      light: {
        canvas: "#F4F7FF", panel: "#FBFCFF", panel2: "#EDF1FC", panel3: "#E3E8F7",
        ink: "#171A2D", muted: "#566078", line: "#CDD4E8", strongLine: "#8791AE",
        action: "#007899", actionText: "#FFFFFF", signal: "#10CBFF",
        ambient: ["#E8E2FF", "#FBE0F2", "#FFE3DD"],
        series: ["#007EA8", "#514FC1", "#A63E96", "#B84A33", "#8A6500"],
      },
      dark: {
        canvas: "#080A1A", panel: "#10142B", panel2: "#171C37", panel3: "#202747",
        ink: "#F5F7FF", muted: "#ADB7D1", line: "#343C5E", strongLine: "#58678F",
        action: "#35D1FA", actionText: "#07121E", signal: "#10CBFF",
        ambient: ["#7C5CFF", "#EF5AC8", "#FF715B"],
        series: ["#68D8F6", "#9893FF", "#EF83D7", "#FF9277", "#F4C95D"],
      },
    },
    {
      id: "polar-console",
      family: "instrumental",
      index: "P02",
      name: "Polar Console",
      mood: "Arctic cyan / calm technical depth",
      summary: "A cooler, quieter navy system with cyan as the dominant signal and violet used only for selected evidence.",
      bestFor: "Long operational sessions and the strongest bridge from the earlier B light direction.",
      risk: "Can feel conservative unless the causal rail and type scale carry enough character.",
      light: {
        canvas: "#EDF8FC", panel: "#FBFEFF", panel2: "#DFF1F7", panel3: "#E9E5FA",
        ink: "#101B2A", muted: "#506478", line: "#BFD5E0", strongLine: "#718B9D",
        action: "#006E87", actionText: "#FFFFFF", signal: "#5F6EEA",
        ambient: ["#BEEFF5", "#D9D2FF", "#F7D8E8"],
        series: ["#007C98", "#4B5FD1", "#913FA4", "#BF4C55", "#7F6800"],
      },
      dark: {
        canvas: "#06101D", panel: "#0C1928", panel2: "#132338", panel3: "#1C2E45",
        ink: "#EFF6FC", muted: "#A2B4C5", line: "#2E435A", strongLine: "#526A84",
        action: "#44D6F8", actionText: "#04111A", signal: "#10CBFF",
        ambient: ["#0FAED2", "#765CFF", "#164F72"],
        series: ["#64DCF5", "#8F9CFF", "#C287F1", "#FF8EA8", "#D1DD65"],
      },
    },
    {
      id: "prism-ledger",
      family: "expressive",
      index: "P03",
      name: "Prism Ledger",
      mood: "Violet planes / magenta depth",
      summary: "A purple-led spectrum with cool cyan counterpoints and flatter, layered work planes.",
      bestFor: "A more independent DefraStudio identity with the strongest futuristic character.",
      risk: "Purple needs disciplined use to avoid generic AI-dashboard styling.",
      light: {
        canvas: "#F7F7FF", panel: "#FFFFFF", panel2: "#ECECFA", panel3: "#E3E4F5",
        ink: "#211B35", muted: "#655D7A", line: "#D0CAE0", strongLine: "#9587AA",
        action: "#5A3CC8", actionText: "#FFFFFF", signal: "#7C5CFF",
        ambient: ["#E9E2FF", "#F9DFF4", "#DDF6FB"],
        series: ["#5A3CC8", "#007E9B", "#A63A8B", "#B64D3B", "#846300"],
      },
      dark: {
        canvas: "#110D20", panel: "#19142A", panel2: "#231B38", panel3: "#2E2447",
        ink: "#F8F4FF", muted: "#B9AECC", line: "#4A3B61", strongLine: "#715D8D",
        action: "#9B82FF", actionText: "#171024", signal: "#52D8F7",
        ambient: ["#7C5CFF", "#E04FC2", "#26B9E1"],
        series: ["#A993FF", "#66DBF5", "#F07BD0", "#FF9678", "#F1C65A"],
      },
    },
    {
      id: "solar-orchid",
      family: "warm-signal",
      index: "P04",
      name: "Solar Orchid",
      mood: "Coral energy / orchid shadow",
      summary: "Coral and amber become the expressive light while orchid and blue preserve the technical substrate.",
      bestFor: "A warmer, more kinetic interpretation of the references without returning to beige.",
      risk: "Primary coral must never be confused with destructive or degraded state.",
      light: {
        canvas: "#F8F6FF", panel: "#FFFFFF", panel2: "#F2ECF6", panel3: "#EAE4F1",
        ink: "#26182C", muted: "#695A70", line: "#DDD0E3", strongLine: "#9B839F",
        action: "#B13C54", actionText: "#FFFFFF", signal: "#FF6B5E",
        ambient: ["#FFE1DA", "#F5DDF4", "#FFF0D1"],
        series: ["#B13C54", "#7250B5", "#007C99", "#A56A00", "#9B3D8E"],
      },
      dark: {
        canvas: "#110B18", panel: "#1C1122", panel2: "#29182D", panel3: "#35203A",
        ink: "#FFF4F2", muted: "#C9AEB5", line: "#553149", strongLine: "#86566C",
        action: "#FF896B", actionText: "#220B12", signal: "#FFB455",
        ambient: ["#FF715B", "#D848B4", "#7A4BFF"],
        series: ["#FF9178", "#D884FF", "#67D9F2", "#F7C15A", "#F277C9"],
      },
    },
    {
      id: "aurora-current",
      family: "luminous",
      index: "P05",
      name: "Aurora Current",
      mood: "Teal atmosphere / periwinkle data",
      summary: "Oceanic blue-green surfaces carry a softer aurora of periwinkle, rose, and pale gold.",
      bestFor: "A calm future-facing interface where live network and replication state are prominent.",
      risk: "Teal action colors must stay distinct from SourceHub integration identity.",
      light: {
        canvas: "#EEFBFB", panel: "#FCFFFF", panel2: "#DDF4F1", panel3: "#E7E5F9",
        ink: "#10242D", muted: "#506970", line: "#BBDCD9", strongLine: "#678F93",
        action: "#057281", actionText: "#FFFFFF", signal: "#596FE8",
        ambient: ["#BFF3E8", "#D5D8FF", "#F8D2E8"],
        series: ["#087B8C", "#4E60CF", "#A13D91", "#BF5148", "#806900"],
      },
      dark: {
        canvas: "#061419", panel: "#0A2028", panel2: "#0F2B35", panel3: "#173946",
        ink: "#EFFBFC", muted: "#9EC0C5", line: "#2B4A53", strongLine: "#48707B",
        action: "#35D6DA", actionText: "#041619", signal: "#74A8FF",
        ambient: ["#14B8A6", "#6D67F3", "#DB5EAF"],
        series: ["#5EDBDD", "#8EA5FF", "#EE83C8", "#FF9B7B", "#E3D664"],
      },
    },
    {
      id: "quantum-plum",
      family: "expressive",
      index: "P06",
      name: "Quantum Plum",
      mood: "Aubergine core / electric bloom",
      summary: "A deep plum foundation with luminous pink, cyan, and lavender data layers.",
      bestFor: "The richest cinematic dark mode and a soft lilac-white light counterpart.",
      risk: "The most expressive option; opaque reading surfaces are mandatory for long sessions.",
      light: {
        canvas: "#F9F6FF", panel: "#FFFFFF", panel2: "#F0E9FA", panel3: "#E7DDF5",
        ink: "#24152F", muted: "#685774", line: "#D9CAE6", strongLine: "#9D83B0",
        action: "#7B3FB2", actionText: "#FFFFFF", signal: "#D94FBF",
        ambient: ["#F3DFF8", "#E4E6FF", "#DDF7FA"],
        series: ["#7B3FB2", "#007E9B", "#B43C8F", "#B34E42", "#856400"],
      },
      dark: {
        canvas: "#130918", panel: "#211027", panel2: "#301637", panel3: "#402049",
        ink: "#FFF4FF", muted: "#C9ABCC", line: "#58305E", strongLine: "#875491",
        action: "#EF7BD9", actionText: "#1B091B", signal: "#59D8F2",
        ambient: ["#E24BC3", "#745BFF", "#2FBAD7"],
        series: ["#F18BDB", "#73DDF4", "#A496FF", "#FF977C", "#F1CB66"],
      },
    },
    {
      id: "chromatic-graphite",
      family: "instrumental",
      index: "P07",
      name: "Chromatic Graphite",
      mood: "Restrained shell / spectral data",
      summary: "Neutral graphite chrome keeps attention on a full-color evidence and visualization layer.",
      bestFor: "Maximum tool credibility and the lowest risk of color fatigue.",
      risk: "Can lose the distinctive DefraStudio atmosphere outside charts and selected state.",
      light: {
        canvas: "#F5F7FA", panel: "#FFFFFF", panel2: "#E9EDF2", panel3: "#DDE3EA",
        ink: "#151B24", muted: "#56616E", line: "#C8D0DA", strongLine: "#8491A0",
        action: "#315D9B", actionText: "#FFFFFF", signal: "#0084A8",
        ambient: ["#E2E8F4", "#EEE6F8", "#E0F2F5"],
        series: ["#007EA8", "#4B55B5", "#A33F8A", "#B24D3B", "#7F6500"],
      },
      dark: {
        canvas: "#0A0D13", panel: "#111722", panel2: "#192130", panel3: "#222C3D",
        ink: "#F3F6FA", muted: "#ADB7C4", line: "#354050", strongLine: "#5B687B",
        action: "#63B7FF", actionText: "#071019", signal: "#10CBFF",
        ambient: ["#1D5F87", "#593C8B", "#8A365E"],
        series: ["#6AD8F6", "#9097FF", "#EA82CC", "#FF9477", "#EFCB5F"],
      },
    },
    {
      id: "lumen-cloud",
      family: "luminous",
      index: "P08",
      name: "Lumen Cloud",
      mood: "Light-first indigo / translucent air",
      summary: "A luminous cool-white theme designed from the light mode outward, with an ink-blue night pair.",
      bestFor: "Users who spend most of the day in light mode but still expect a cinematic dark theme.",
      risk: "Soft surfaces need strong boundaries at compact density and on lower-quality displays.",
      light: {
        canvas: "#F7F8FF", panel: "#FFFFFF", panel2: "#EDEFFF", panel3: "#E3E7F8",
        ink: "#181A35", muted: "#5D6280", line: "#CDD2EC", strongLine: "#8792B5",
        action: "#4C53BC", actionText: "#FFFFFF", signal: "#6472E8",
        ambient: ["#E1E7FF", "#F0E3FF", "#DCF5FB"],
        series: ["#4C53BC", "#007F9D", "#9E438D", "#B14E39", "#7D6600"],
      },
      dark: {
        canvas: "#0B0D20", panel: "#12162C", panel2: "#1A2040", panel3: "#242B4D",
        ink: "#F6F6FF", muted: "#B4B8D5", line: "#363F65", strongLine: "#59678F",
        action: "#8A92FF", actionText: "#0C0E1D", signal: "#58D6F2",
        ambient: ["#5965E9", "#9658DB", "#2A9FC7"],
        series: ["#979EFF", "#67D9F3", "#E98AD3", "#FF987A", "#EFCC66"],
      },
    },
    {
      id: "infrared-tide",
      family: "warm-signal",
      index: "P09",
      name: "Infrared Tide",
      mood: "Blue-black field / coral pulse",
      summary: "A dark ocean shell interrupted by a confident coral signal and electric blue evidence paths.",
      bestFor: "A decisive, high-energy system with a strong signature action color.",
      risk: "Coral requires explicit iconography and copy around destructive actions.",
      light: {
        canvas: "#F6F8FF", panel: "#FFFFFF", panel2: "#EBEFFA", panel3: "#E1E7F3",
        ink: "#161D30", muted: "#59647A", line: "#C9D1E3", strongLine: "#8190AA",
        action: "#A93E4A", actionText: "#FFFFFF", signal: "#E5505C",
        ambient: ["#FFE1E5", "#E0EBFF", "#EEE4FF"],
        series: ["#A93E4A", "#2864B4", "#7B4AB5", "#007D98", "#856300"],
      },
      dark: {
        canvas: "#070C1A", panel: "#0D1426", panel2: "#14203A", panel3: "#1C2A49",
        ink: "#F5F7FF", muted: "#ACB6CC", line: "#2C3D5D", strongLine: "#4E6387",
        action: "#FF6F70", actionText: "#21090D", signal: "#63B6FF",
        ambient: ["#E74655", "#2F62DB", "#7B49C8"],
        series: ["#FF8584", "#6FAEFF", "#A390FF", "#6ADAF0", "#F2C75C"],
      },
    },
    {
      id: "ultraviolet-mint",
      family: "luminous",
      index: "P10",
      name: "Ultraviolet Mint",
      mood: "Violet command / fresh evidence",
      summary: "A violet-led identity balanced by fresh aqua evidence and a cool, almost porcelain light theme.",
      bestFor: "A recognizable independent brand while preserving cyan as a supporting lineage cue.",
      risk: "Mint must not be mistaken for SourceHub integration state or semantic success.",
      light: {
        canvas: "#F8F7FF", panel: "#FFFFFF", panel2: "#EFEAFB", panel3: "#E7E0F4",
        ink: "#221A31", muted: "#645A73", line: "#D6CAE3", strongLine: "#9D89B2",
        action: "#6747C3", actionText: "#FFFFFF", signal: "#078578",
        ambient: ["#EAE1FF", "#DDF5F0", "#F8E0F1"],
        series: ["#6747C3", "#087D72", "#A53D8C", "#B14F3C", "#806400"],
      },
      dark: {
        canvas: "#0F0A19", panel: "#181126", panel2: "#241835", panel3: "#302144",
        ink: "#FAF6FF", muted: "#BEB0CD", line: "#483657", strongLine: "#765A84",
        action: "#A381FF", actionText: "#130C21", signal: "#5ED7C6",
        ambient: ["#7C58E9", "#2EA998", "#CF4A9E"],
        series: ["#AA93FF", "#66D9C9", "#ED82CE", "#FF967A", "#EFCB61"],
      },
    },
    {
      id: "polar-aurora",
      family: "luminous",
      index: "P11",
      name: "Polar Aurora",
      mood: "Polar structure / aurora evidence",
      summary: "Polar Console's navy precision carries Aurora Current's teal, periwinkle, rose, and gold evidence spectrum.",
      bestFor: "The requested hybrid: calm enough for daily operations, colorful enough to make causal and network state feel alive.",
      risk: "Keep cyan as the only interaction accent; periwinkle, rose, coral, and gold belong to data and atmosphere.",
      recommended: true,
      light: {
        canvas: "#EEF8FC", panel: "#FCFEFF", panel2: "#E1F3F5", panel3: "#E9E7FA",
        ink: "#102033", muted: "#506476", line: "#BCD4DF", strongLine: "#6D8A9B",
        action: "#006E83", actionText: "#FFFFFF", signal: "#665FE8",
        ambient: ["#BFEFF1", "#D9D2FF", "#FFD7E7"],
        series: ["#007A91", "#4E5FD1", "#A33C94", "#C34B48", "#826800"],
      },
      dark: {
        canvas: "#06101C", panel: "#0A1A26", panel2: "#10283A", panel3: "#19364A",
        ink: "#F0FAFD", muted: "#A4C0CB", line: "#294758", strongLine: "#4D7183",
        action: "#47E0E5", actionText: "#031315", signal: "#8FA7FF",
        ambient: ["#10B9C1", "#6E66F4", "#D95DAE"],
        series: ["#58DEE1", "#8EA6FF", "#EE80C6", "#FF967B", "#E7D85F"],
      },
    },
  ];

  const symbols = [
    {
      id: "causal-aperture",
      index: "M01",
      name: "Causal Aperture",
      summary: "Two open contexts frame one evidence rail.",
      meaning: "Current and historical state, query and evidence, object and authority.",
      risk: "Keep the right plane visibly open so it never becomes a product-family cube.",
      recommended: true,
    },
    {
      id: "trace-rail",
      index: "M02",
      name: "Trace Rail",
      summary: "A selected node travels through a stepped causal path.",
      meaning: "Provenance, history inspection, and exact selection context.",
      risk: "The path must remain symbolic; product graphs only show real edges.",
    },
    {
      id: "studio-planes",
      index: "M03",
      name: "Studio Planes",
      summary: "Three open work rails align around a narrow inspection slit.",
      meaning: "A configurable workbench joining schema, query, and evidence.",
      risk: "The architectural rail reading needs explicit 16px optical testing.",
    },
    {
      id: "branch-lens",
      index: "M04",
      name: "Branch Lens",
      summary: "An open lens isolates one branch from a causal fork.",
      meaning: "Time travel, branch inspection, and focused explanation.",
      risk: "Must not imply that schema versions merge when they form a tree or forest.",
    },
    {
      id: "signal-fold",
      index: "M05",
      name: "Signal Fold",
      summary: "Two angled folds meet at a precise vertical signal.",
      meaning: "Transformations, adapters, and one normalized source of truth.",
      risk: "Avoid an S monogram or interlocking-ribbon silhouette.",
    },
    {
      id: "atlas-raster",
      index: "M06",
      name: "Atlas Raster",
      summary: "A sparse authored field opens around one selected cell.",
      meaning: "Documents, peers, and relations made spatially scannable.",
      risk: "Best as a secondary pattern; it is weaker and less distinct at favicon size.",
    },
  ];

  const lockedVisualDecisions = Object.freeze({
    palette: "polar-aurora",
    symbol: "causal-aperture",
    brandColorway: "spectral-aperture",
    brandValues: Object.freeze({
      darkSurface: Object.freeze({
        leftContext: "#47E0E5",
        rightContext: "#8FA7FF",
        evidenceRail: "#69D8E8",
        wordmark: "#F0FAFD",
        descriptor: "#A4C0CB",
      }),
      lightSurface: Object.freeze({
        leftContext: "#007A91",
        rightContext: "#4E5FD1",
        evidenceRail: "#007A91",
        wordmark: "#102033",
        descriptor: "#506476",
      }),
    }),
  });

  const lockedFields = Object.freeze({
    palette: lockedVisualDecisions.palette,
    symbol: lockedVisualDecisions.symbol,
    brand_colorway: lockedVisualDecisions.brandColorway,
  });

  const requiredFields = [
    "depth", "typography", "density_scope", "motion_signature",
    "small_mark_strategy", "companion_line_scope", "brand_motion_profile",
    "draft_privacy", "package_manager", "companion_order", "wasm_scope", "browser_p2p",
    "fresh_wasm_nac", "nac_recovery", "node_identity", "sourcehub_signer",
    "identity_persistence", "companion_scope",
  ];

  const fieldOptions = Object.freeze({
    depth: Object.freeze(["layered-instrument", "flat-spectral", "ambient-glass"]),
    typography: Object.freeze(["lineage-balanced", "display-restrained", "funnel-instrument"]),
    density_scope: Object.freeze(["workspace-pane", "workspace", "global"]),
    motion_signature: Object.freeze(["causal-trace", "context-fold", "spectral-reveal", "minimal-state"]),
    small_mark_strategy: Object.freeze(["adaptive", "two-tone-all", "mono-compact"]),
    companion_line_scope: Object.freeze(["secondary-only", "every-wordmark", "about-only"]),
    brand_motion_profile: Object.freeze(["bounded-1340", "quiet-1800", "static-only"]),
    draft_privacy: Object.freeze(["memory-opt-in-encrypted", "encrypted-default", "workspace-configurable"]),
    package_manager: Object.freeze(["npm", "pnpm", "bun", "yarn"]),
    companion_order: Object.freeze(["parallel", "windows-linux-macos", "macos-linux-windows", "linux-macos-windows"]),
    wasm_scope: Object.freeze(["ephemeral", "durable-after-proof", "defer"]),
    browser_p2p: Object.freeze(["outbound-experimental", "hide-v1", "proof-gated"]),
    fresh_wasm_nac: Object.freeze(["unavailable", "defer-all", "require-bridge"]),
    nac_recovery: Object.freeze(["named-admin", "companion-node-identity", "owner-only"]),
    node_identity: Object.freeze(["never", "local-break-glass"]),
    sourcehub_signer: Object.freeze(["external-opaque", "companion-keyring", "browser-wallet", "both-bridges"]),
    identity_persistence: Object.freeze(["memory-opt-in", "encrypted-default", "never"]),
    companion_scope: Object.freeze(["allowlisted", "broader-automation"]),
  });

  const maintainerSelections = Object.freeze({
    depth: "ambient-glass",
    typography: "lineage-balanced",
    density_scope: "workspace-pane",
    motion_signature: "causal-trace",
    small_mark_strategy: "adaptive",
    companion_line_scope: "about-only",
    brand_motion_profile: "bounded-1340",
    draft_privacy: "encrypted-default",
    package_manager: "npm",
    companion_order: "linux-macos-windows",
    wasm_scope: "ephemeral",
    browser_p2p: "proof-gated",
    fresh_wasm_nac: "unavailable",
    nac_recovery: "owner-only",
    node_identity: "never",
    sourcehub_signer: "both-bridges",
    identity_persistence: "encrypted-default",
    companion_scope: "broader-automation",
  });

  const maintainerSelectionRecord = Object.freeze({
    status: "draft-refinement-feedback",
    selectedAt: "2026-08-03T12:24:19.725Z",
    overallNote: "Mostly looks good. Support as many DefraDB options and client capabilities as practical. DefraStudio visualizes configuration, applicability, and observed outcomes; DefraDB remains authoritative for DAC, NAC, and other engine behavior.",
  });

  function normalizeFields(candidate) {
    const source = candidate && typeof candidate === "object" ? candidate : {};
    const fields = {};
    requiredFields.forEach((field) => {
      if (fieldOptions[field].includes(source[field])) fields[field] = source[field];
    });
    return { ...fields, ...lockedFields };
  }

  function blankState() {
    return {
      version: VERSION,
      revision: REVISION,
      fields: normalizeFields(),
      notes: {},
      reviewed: {},
      updatedAt: null,
    };
  }

  function maintainerBaselineState() {
    return {
      version: VERSION,
      revision: REVISION,
      fields: normalizeFields(maintainerSelections),
      notes: { overall_notes: maintainerSelectionRecord.overallNote },
      reviewed: {},
      updatedAt: maintainerSelectionRecord.selectedAt,
    };
  }

  function matchesMaintainerSelections(candidate) {
    const fields = candidate && candidate.fields ? candidate.fields : candidate;
    return requiredFields.every((field) => fields && fields[field] === maintainerSelections[field]);
  }

  function normalizeState(candidate) {
    const blank = blankState();
    if (!candidate || typeof candidate !== "object" || candidate.version !== VERSION) return blank;
    if (candidate.revision === "R01-SPECTRAL-05") {
      const baseline = maintainerBaselineState();
      return {
        ...baseline,
        notes: {
          ...baseline.notes,
          ...(candidate.notes && typeof candidate.notes === "object" ? candidate.notes : {}),
        },
      };
    }
    return {
      ...blank,
      fields: normalizeFields(candidate.fields),
      notes: candidate.notes && typeof candidate.notes === "object" ? candidate.notes : {},
      reviewed: candidate.revision === REVISION && candidate.reviewed && typeof candidate.reviewed === "object"
        ? candidate.reviewed
        : {},
      updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : null,
    };
  }

  function decisionProgress(state) {
    return requiredFields.filter((field) => fieldOptions[field].includes(state && state.fields && state.fields[field])).length;
  }

  function paletteReviewKey(palette, theme, mode) {
    return `palette:${palette}:${theme}:${mode}`;
  }

  function symbolReviewKey(symbol, colorwayOrMode, maybeMode) {
    const colorway = maybeMode ? colorwayOrMode : lockedVisualDecisions.brandColorway;
    const mode = maybeMode || colorwayOrMode;
    return `symbol:${symbol}:${colorway}:${mode}`;
  }

  function expectedReviewKeys(state) {
    const palette = lockedVisualDecisions.palette;
    const symbol = lockedVisualDecisions.symbol;
    const colorway = lockedVisualDecisions.brandColorway;
    const keys = [];
    if (palette) {
      ["light", "dark"].forEach((theme) => {
        ["wide", "phone"].forEach((mode) => keys.push(paletteReviewKey(palette, theme, mode)));
      });
    }
    if (symbol) {
      ["16px", "24px", "monochrome", "themes"].forEach((mode) => keys.push(symbolReviewKey(symbol, colorway || lockedVisualDecisions.brandColorway, mode)));
    }
    return keys;
  }

  function visualProgress(state) {
    return expectedReviewKeys(state).filter((key) => Boolean(state.reviewed[key])).length;
  }

  function fieldLabel(field, value, labels) {
    if (labels && labels[field] && labels[field][value]) return labels[field][value];
    return value || "Undecided";
  }

  function createMarkdown(state, labels) {
    state = { ...(state || blankState()), fields: normalizeFields(state && state.fields) };
    const baselineMatches = matchesMaintainerSelections(state);
    const chosenPalette = palettes.find((palette) => palette.id === state.fields.palette);
    const chosenSymbol = symbols.find((symbol) => symbol.id === state.fields.symbol);
    const lines = [
      "# DefraStudio R01 spectral refinement brief",
      "",
      "- Status: **DRAFT - refinement feedback; not production approval**",
      `- Refinement decisions: **${decisionProgress(state)}/${requiredFields.length} locked**`,
      "- Maintainer visual acceptance of the checked-in P11/M01 baseline: **8/8 complete**",
      `- Optional local visual review marks: **${visualProgress(state)}/${expectedReviewKeys(state).length || 8} marked**`,
      `- Acceptance scope: ${baselineMatches ? "This export still matches the accepted refinement fields." : "This local revision changes accepted refinement fields and is not maintainer-approved."}`,
      `- Lab revision: \`${REVISION}\``,
      `- Updated: ${state.updatedAt || "Not saved"}`,
      "",
      "## Confirmed R00 direction",
      "",
      "- Product name: DefraStudio / DefraStudio for DefraDB; keep the DefraStudio symbol distinct from the DefraDB mark.",
      "- Composition: Causal Atlas evidence model with Sovereign Instrument pane discipline.",
      "- Theme: dark and light are first-class and keep one stable information architecture.",
      "- Density: 7/10 default, configurable.",
      "- Motion: 5/10, purposeful.",
      "- Source strategy: clean-room MIT.",
      "",
      "## Locked visual decisions",
      "",
      `- **[D-R01-1] Application palette:** ${chosenPalette ? `${chosenPalette.name} (${chosenPalette.index})` : "Polar Aurora (P11)"}`,
      `- **[D-R01-1B] Logo colorway:** Spectral Aperture bridge (\`${lockedVisualDecisions.brandColorway}\`)`,
      `- Dark surface: left \`${lockedVisualDecisions.brandValues.darkSurface.leftContext}\`, rail \`${lockedVisualDecisions.brandValues.darkSurface.evidenceRail}\`, right \`${lockedVisualDecisions.brandValues.darkSurface.rightContext}\`.`,
      `- Light surface: left/rail \`${lockedVisualDecisions.brandValues.lightSurface.leftContext}\`, right \`${lockedVisualDecisions.brandValues.lightSurface.rightContext}\`.`,
      `- **[D-R01-3] DefraStudio symbol:** ${chosenSymbol ? `${chosenSymbol.name} (${chosenSymbol.index})` : "Causal Aperture (M01)"}`,
      "",
      "## Selected visual and brand behavior",
      "",
      `1. **[D-R01-2] Surface depth:** ${fieldLabel("depth", state.fields.depth, labels)}`,
      `2. **[D-R01-4] Typography:** ${fieldLabel("typography", state.fields.typography, labels)}`,
      `3. **[D-R01-5] Density scope:** ${fieldLabel("density_scope", state.fields.density_scope, labels)}`,
      `4. **[D-R01-6] Signature motion:** ${fieldLabel("motion_signature", state.fields.motion_signature, labels)}`,
      `5. **[D-R01-7] Small-mark strategy:** ${fieldLabel("small_mark_strategy", state.fields.small_mark_strategy, labels)}`,
      `6. **[D-R01-8] Companion-line scope:** ${fieldLabel("companion_line_scope", state.fields.companion_line_scope, labels)}`,
      `7. **[D-R01-9] Brand-motion profile:** ${fieldLabel("brand_motion_profile", state.fields.brand_motion_profile, labels)}`,
      "",
      "## Selected engineering and privacy behavior",
      "",
      `- Query draft privacy: ${fieldLabel("draft_privacy", state.fields.draft_privacy, labels)}`,
      `- Canonical repository package manager: ${fieldLabel("package_manager", state.fields.package_manager, labels)}`,
      `- Companion release order: ${fieldLabel("companion_order", state.fields.companion_order, labels)}`,
      `- Browser-WASM posture: ${fieldLabel("wasm_scope", state.fields.wasm_scope, labels)}`,
      `- Browser P2P: ${fieldLabel("browser_p2p", state.fields.browser_p2p, labels)}`,
      `- Fresh WASM NAC: ${fieldLabel("fresh_wasm_nac", state.fields.fresh_wasm_nac, labels)}`,
      `- NAC recovery posture: ${fieldLabel("nac_recovery", state.fields.nac_recovery, labels)}`,
      `- Node identity use: ${fieldLabel("node_identity", state.fields.node_identity, labels)}`,
      `- SourceHub signing: ${fieldLabel("sourcehub_signer", state.fields.sourcehub_signer, labels)}`,
      `- Identity/key persistence: ${fieldLabel("identity_persistence", state.fields.identity_persistence, labels)}`,
      `- Companion scope: ${fieldLabel("companion_scope", state.fields.companion_scope, labels)}`,
      "",
      "## Optional local visual review marks",
      "",
      "These browser-local marks are reminders only. They are not saved rendered/DOM evidence and do not satisfy the canonical technical gates.",
      "",
    ];
    if (chosenPalette) {
      [
        ["light", "wide", "Light / wide"],
        ["dark", "wide", "Dark / wide"],
        ["light", "phone", "Light / 360"],
        ["dark", "phone", "Dark / 360"],
      ].forEach(([theme, mode, label]) => {
        const key = paletteReviewKey(chosenPalette.id, theme, mode);
        lines.push(`- [${state.reviewed[key] ? "x" : " "}] ${chosenPalette.index} ${chosenPalette.name} / ${label} (\`${key}\`)`);
      });
    } else {
      lines.push("- No palette selected; palette checks are not yet applicable.");
    }
    if (chosenSymbol) {
      [
        ["16px", "Readable at 16px"],
        ["24px", "Clear at 24px"],
        ["monochrome", "Works in one color"],
        ["themes", "Works in both themes"],
      ].forEach(([mode, label]) => {
        const key = symbolReviewKey(chosenSymbol.id, state.fields.brand_colorway, mode);
        lines.push(`- [${state.reviewed[key] ? "x" : " "}] ${chosenSymbol.index} ${chosenSymbol.name} / ${label} (\`${key}\`)`);
      });
    } else {
      lines.push("- No symbol selected; symbol checks are not yet applicable.");
    }
    lines.push("", "## Notes", "");
    const noteEntries = Object.entries(state.notes || {}).filter(([, value]) => String(value).trim());
    if (noteEntries.length === 0) {
      lines.push("> No additional notes supplied.");
    } else {
      noteEntries.forEach(([key, value]) => {
        lines.push(`### ${key.replaceAll("_", " ")}`, "", `> ${String(value).trim().replaceAll("\n", "\n> ")}`, "");
      });
    }
    lines.push(
      "",
      "## Review provenance",
      "",
      "- This is a local decision prototype, not the production DefraStudio UI.",
      "- All node, query, identity, timing, graph, policy, and result values are illustrative fixtures.",
      "- No node is connected and no product-looking control sends a request.",
      "- Causal Aperture and the Spectral Aperture bridge colorway are locked clean-room selections; release validation remains open.",
      "- The checked-in R01 maintainer baseline is loaded by default; any changes made here remain a local draft until returned and accepted.",
      "- Draft state remained in this browser until explicitly copied or downloaded.",
      ""
    );
    return lines.join("\n");
  }

  return {
    REVISION,
    VERSION,
    palettes,
    symbols,
    semantics,
    lockedVisualDecisions,
    maintainerSelections,
    maintainerSelectionRecord,
    requiredFields,
    fieldOptions,
    normalizeFields,
    blankState,
    maintainerBaselineState,
    matchesMaintainerSelections,
    normalizeState,
    decisionProgress,
    paletteReviewKey,
    symbolReviewKey,
    expectedReviewKeys,
    visualProgress,
    createMarkdown,
  };
});
