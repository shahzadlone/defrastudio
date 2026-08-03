(function () {
  "use strict";

  const model = window.DefraStudioRefinementModel;
  const decisionCatalog = window.DefraStudioDecisionCatalog;
  if (!model || !decisionCatalog) return;

  const STORAGE_KEY = "defrastudio.r01.spectral.v2";
  const form = document.getElementById("refinement-form");
  const paletteGrid = document.getElementById("palette-grid");
  const workbenchStage = document.getElementById("workbench-stage");
  const briefOutput = document.getElementById("brief-output");
  const paletteStress = document.getElementById("palette-stress");
  const helpTooltip = document.getElementById("help-tooltip");
  const toast = document.getElementById("toast");
  const mixer = document.getElementById("direction-mixer");
  const mixerCanvas = document.getElementById("mixer-canvas");
  const mixerStatus = document.getElementById("mixer-status");
  const mixerRack = document.getElementById("mixer-rack");
  const mixerRackToggle = document.querySelector("[data-mixer-rack-toggle]");
  const mixerRackClose = document.querySelector("[data-mixer-rack-close]");
  const comparisonDeck = mixer.querySelector(".comparison-deck");
  const decisionTheater = document.getElementById("decision-theater");
  const decisionOptionGrid = document.getElementById("decision-option-grid");
  const decisionStatus = document.getElementById("decision-theater-status");
  const narrowMixerQuery = window.matchMedia("(max-width: 880px)");
  const lockedVisualDecisions = model.lockedVisualDecisions || {};
  const lockedPaletteId = lockedVisualDecisions.palette || "polar-aurora";
  const lockedSymbolId = lockedVisualDecisions.symbol || "causal-aperture";
  const lockedBrandColorwayId = lockedVisualDecisions.brandColorway || "spectral-aperture";
  const maintainerSelections = model.maintainerSelections || {};
  const visualDefault = Object.freeze({
    palette: lockedPaletteId,
    theme: "dark",
    depth: maintainerSelections.depth || "ambient-glass",
    typography: maintainerSelections.typography || "lineage-balanced",
    motion: maintainerSelections.motion_signature || "causal-trace",
    density: "7",
    symbol: lockedSymbolId,
  });
  const pairRecipes = {
    "hybrid-parity": {
      a: { palette: "polar-aurora", theme: "dark" },
      b: { palette: "polar-aurora", theme: "light" },
    },
    "dark-origins": {
      a: { palette: "polar-console", theme: "dark" },
      b: { palette: "aurora-current", theme: "dark" },
    },
    "light-energy": {
      a: { palette: "polar-console", theme: "light" },
      b: { palette: "aurora-current", theme: "light" },
    },
    "surface-depth": {
      a: { palette: "polar-aurora", theme: "dark", depth: "ambient-glass" },
      b: { palette: "polar-aurora", theme: "dark", depth: "layered-instrument" },
    },
    "type-strategy": {
      a: { palette: "polar-aurora", theme: "dark", typography: "lineage-balanced" },
      b: { palette: "polar-aurora", theme: "dark", typography: "funnel-instrument" },
    },
    "motion-signature": {
      a: { palette: "polar-aurora", theme: "dark", motion: "causal-trace" },
      b: { palette: "polar-aurora", theme: "dark", motion: "spectral-reveal" },
    },
  };
  let mixerState = {
    active: "a",
    editMode: "isolate",
    view: "wipe",
    viewport: narrowMixerQuery.matches ? "phone" : "wide",
    wipe: 50,
    recipe: "hybrid-parity",
    slots: {
      a: { ...visualDefault },
      b: { ...visualDefault, theme: "light" },
    },
  };
  let mixerViewportExplicit = false;
  let mixerHistory = null;
  let mixerStages = {};
  let mixerDecisionContext = null;
  const stagedDecisions = new Map();
  let decisionTheaterState = {
    group: decisionCatalog.groups[0].id,
    field: decisionCatalog.listByGroup(decisionCatalog.groups[0].id)[0].id,
    theme: "dark",
  };
  let state = loadState();
  state.fields.palette = lockedPaletteId;
  state.fields.symbol = lockedSymbolId;
  state.fields.brand_colorway = lockedBrandColorwayId;

  function loadState() {
    try {
      const serialized = window.localStorage.getItem(STORAGE_KEY);
      if (!serialized) return model.maintainerBaselineState();
      const candidate = JSON.parse(serialized);
      return candidate && candidate.version === model.VERSION
        ? model.normalizeState(candidate)
        : model.maintainerBaselineState();
    } catch (_error) {
      return model.maintainerBaselineState();
    }
  }

  function normalizedStateSnapshot() {
    return model.normalizeState({
      ...state,
      version: model.VERSION,
      revision: model.REVISION,
    });
  }

  function saveState() {
    state = normalizedStateSnapshot();
    state.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageStatus("Draft saved locally", true);
    } catch (_error) {
      setStorageStatus("Local storage unavailable", false);
    }
  }

  function setStorageStatus(message, healthy) {
    const target = document.getElementById("storage-status");
    target.classList.toggle("is-error", !healthy);
    window.clearTimeout(setStorageStatus.timer);
    if (!healthy) {
      target.querySelector("span").textContent = message;
      target.querySelector("b").textContent = "Error";
      return;
    }
    target.querySelector("b").textContent = "Saving";
    setStorageStatus.timer = window.setTimeout(() => {
      target.querySelector("span").textContent = message;
      target.querySelector("b").textContent = "Saved";
    }, 650);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function causalApertureSvg(className = "") {
    return `<svg class="${escapeHtml(className)}" viewBox="0 0 64 64" aria-hidden="true">
      <path class="aperture-left" d="M25 10H13v44h12"></path>
      <path class="aperture-right" d="M39 10l13 8v28l-13 8"></path>
      <path class="aperture-rail" d="M24 32h16"></path>
      <circle class="aperture-node-left" cx="24" cy="32" r="3"></circle>
      <circle class="aperture-node-right" cx="40" cy="32" r="3"></circle>
    </svg>`;
  }

  const decisionLongformTargets = Object.freeze({
    depth: "#depth",
    typography: "#type-density",
    density_scope: "#type-density",
    motion_signature: "#type-density",
    small_mark_strategy: "#symbol",
    companion_line_scope: "#symbol",
    brand_motion_profile: "#symbol",
    wasm_scope: "#runtime",
    browser_p2p: "#runtime",
    fresh_wasm_nac: "#runtime",
    nac_recovery: "#runtime",
    node_identity: "#runtime",
    sourcehub_signer: "#runtime",
    identity_persistence: "#runtime",
    companion_scope: "#runtime",
    draft_privacy: "#delivery",
    package_manager: "#delivery",
    companion_order: "#delivery",
  });

  const decisionContexts = Object.freeze({
    depth: "The same tree, editor, inspector, overlay, theme, and density appear in every column. Only depth tokens change.",
    typography: "The same title, navigation, operational copy, and query show exactly where each type family enters.",
    density_scope: "This controls where a spacing preference is stored and overridden. It does not add or remove product capabilities.",
    motion_signature: "Each finite storyboard preserves context differently. Replay runs every alternative once and never signals a real event.",
    small_mark_strategy: "Compare real 16px, 20px, and 32px geometry. The silhouette and locked Spectral Aperture colors stay authoritative.",
    companion_line_scope: "Compare compact chrome, formal brand use, and About context. This is the 'FOR DEFRADB' line, not the local companion.",
    brand_motion_profile: "The resolved mark is the default. Replay compares exact finite durations and respects reduced-motion preferences.",
  });

  const boundaryLabels = Object.freeze({
    wasm_scope: ["Browser lab", "Runtime promise"],
    browser_p2p: ["Browser dial", "P2P surface"],
    fresh_wasm_nac: ["Chosen owner", "Start contract"],
    nac_recovery: ["Exact principal", "Recovery gate"],
    node_identity: ["Node identity", "Actor boundary"],
    sourcehub_signer: ["Actor + account", "Signer custody"],
    identity_persistence: ["Identity role", "Stored state"],
    companion_scope: ["Studio request", "Local capability"],
    draft_privacy: ["Draft content", "Storage default"],
    package_manager: ["Contributor", "Lockfile + CI"],
    companion_order: ["Platform lanes", "Release gate"],
  });

  function decisionAnnouncement(message) {
    window.clearTimeout(decisionAnnouncement.timer);
    decisionAnnouncement.timer = window.setTimeout(() => {
      decisionStatus.textContent = message;
    }, 60);
  }

  function decisionDemoMarkup(decision, option) {
    const label = `<span class="decision-demo-label">${escapeHtml(decision.demo.focus.replaceAll("-", " "))}</span>`;
    if (decision.id === "depth") {
      const profiles = {
        "layered-instrument": "Opaque panes / 2 substrate steps / restrained float",
        "flat-spectral": "Opaque panes / zero elevation / divider hierarchy",
        "ambient-glass": "Opaque work / glass frame + overlay / solid fallback",
      };
      return `<div class="decision-demo">${label}<div class="depth-specimen" data-value="${escapeHtml(option.value)}"><div class="depth-shell"><header><i></i><i></i><i></i></header><div class="depth-layout"><div class="depth-tree"></div><div class="depth-editor"></div><div class="depth-inspector"></div><div class="depth-overlay"></div></div></div><span class="depth-profile">${escapeHtml(profiles[option.value])}</span></div></div>`;
    }
    if (decision.id === "typography") {
      return `<div class="decision-demo">${label}<div class="type-specimen-deck" data-value="${escapeHtml(option.value)}"><b>Inspect every state.</b><span>Book / causal history / height 12</span><i>Selected document / evidence ready</i><code>query Library { Book { title } }</code></div></div>`;
    }
    if (decision.id === "density_scope") {
      const active = {
        "workspace-pane": [true, true, true],
        workspace: [true, true, false],
        global: [true, false, false],
      }[option.value];
      return `<div class="decision-demo">${label}<div class="scope-specimen"><div class="scope-level ${active[0] ? "is-active" : ""}"><span>Global default</span><b>D7</b></div><div class="scope-level ${active[1] ? "is-active" : ""}"><span>Workspace override</span><b>${active[1] ? "D6" : "inherits"}</b></div><div class="scope-level ${active[2] ? "is-active" : ""}"><span>Pane override</span><b>${active[2] ? "D8" : "inherits"}</b></div></div></div>`;
    }
    if (decision.id === "motion_signature") {
      return `<div class="decision-demo">${label}<div class="motion-specimen" data-value="${escapeHtml(option.value)}"><div class="motion-rail"><i></i><i></i><i></i></div></div></div>`;
    }
    if (decision.id === "small_mark_strategy") {
      return `<div class="decision-demo">${label}<div class="mark-scale-specimen" data-value="${escapeHtml(option.value)}"><span class="mark-size" style="--mark-size:16px">${causalApertureSvg("aperture-mark")}<b>16</b></span><span class="mark-size" style="--mark-size:20px">${causalApertureSvg("aperture-mark")}<b>20</b></span><span class="mark-size" style="--mark-size:32px">${causalApertureSvg("aperture-mark")}<b>32</b></span></div></div>`;
    }
    if (decision.id === "companion_line_scope") {
      return `<div class="decision-demo">${label}<div class="lockup-specimen" data-value="${escapeHtml(option.value)}"><span class="lockup-context"><b>DefraStudio</b><small>FOR DEFRADB</small><i>Chrome</i></span><span class="lockup-context"><b>DefraStudio</b><small>FOR DEFRADB</small><i>Social</i></span><span class="lockup-context"><b>DefraStudio</b><small>FOR DEFRADB</small><i>Brand detail</i></span><span class="lockup-context"><b>DefraStudio</b><small>FOR DEFRADB</small><i>About</i></span></div></div>`;
    }
    if (decision.id === "brand_motion_profile") {
      return `<div class="decision-demo">${label}<div class="brand-motion-specimen" data-value="${escapeHtml(option.value)}">${causalApertureSvg("aperture-mark brand-motion-mark")}</div></div>`;
    }
    const endpoints = boundaryLabels[decision.id] || ["User choice", "Product contract"];
    const group = decision.group === "runtime-authority" ? "Capability boundary" : "Delivery policy";
    return `<div class="decision-demo">${label}<div class="boundary-specimen"><div class="boundary-flow"><span class="boundary-node">${escapeHtml(endpoints[0])}</span><i class="boundary-arrow">-&gt;</i><span class="boundary-node is-choice">${escapeHtml(option.label)}</span><i class="boundary-arrow">-&gt;</i><span class="boundary-node">${escapeHtml(endpoints[1])}</span></div><div class="boundary-status"><span>${escapeHtml(group)}</span><b>planning fixture</b></div></div></div>`;
  }

  function decisionOptionMarkup(decision, option, stagedValue, savedValue, index) {
    const id = `decision-option-${decision.id}-${index}`;
    const isStaged = stagedValue === option.value;
    const isLocked = savedValue === option.value;
    const isMaintainerSelection = maintainerSelections[decision.id] === option.value;
    const recommended = decision.options.find((candidate) => candidate.recommended) || decision.options[0];
    const baselineValue = decisionCatalog.getOption(decision.id, savedValue) ? savedValue : recommended.value;
    const workbenchAction = decision.fullWorkbench && option.value !== baselineValue
      ? `<button type="button" data-decision-mixer="${escapeHtml(option.value)}">Open A/B</button>`
      : decision.fullWorkbench ? '<span class="decision-option-reference">A / reference</span>' : "";
    const badge = isMaintainerSelection ? "Maintainer selection" : option.recommended ? "Original recommendation" : "Alternative";
    return `<article class="decision-option${isStaged ? " is-staged" : ""}${isLocked ? " is-locked" : ""}${isMaintainerSelection ? " is-maintainer-selection" : ""}" data-decision-option="${escapeHtml(option.value)}">
      <header><span class="decision-option-badge${isMaintainerSelection ? " is-maintainer" : option.recommended ? " is-recommended" : ""}">${badge}</span><label for="${id}"><strong>${escapeHtml(option.label)}</strong></label><input class="decision-option-radio" id="${id}" type="radio" name="decision_theater_choice" value="${escapeHtml(option.value)}"${isStaged ? " checked" : ""}></header>
      ${decisionDemoMarkup(decision, option)}
      <dl class="decision-option-copy"><div><dt>What changes</dt><dd>${escapeHtml(option.whatChanges)}</dd></div><div><dt>Trade-off</dt><dd>${escapeHtml(option.tradeoff)}</dd></div><div><dt>Never changes</dt><dd>${escapeHtml(option.neverChanges)}</dd></div></dl>
      <footer class="decision-option-actions"><label for="${id}">${isStaged && isLocked ? "Locked" : isStaged ? "Staged" : isLocked ? "Current lock" : "Stage choice"}</label>${workbenchAction}</footer>
    </article>`;
  }

  function currentDecision() {
    return decisionCatalog.getDecision(decisionTheaterState.field)
      || decisionCatalog.listByGroup(decisionTheaterState.group)[0];
  }

  function stagedDecisionValue(decision) {
    if (stagedDecisions.has(decision.id)) return stagedDecisions.get(decision.id);
    return state.fields[decision.id] || "";
  }

  function updateDecisionStageSelection() {
    const decision = currentDecision();
    const savedValue = state.fields[decision.id] || "";
    const stagedValue = stagedDecisionValue(decision);
    decisionOptionGrid.querySelectorAll("[data-decision-option]").forEach((card) => {
      const selected = card.dataset.decisionOption === stagedValue;
      const locked = card.dataset.decisionOption === savedValue;
      card.classList.toggle("is-staged", selected);
      card.classList.toggle("is-locked", locked);
      const input = card.querySelector('input[name="decision_theater_choice"]');
      input.checked = selected;
      card.querySelector(".decision-option-actions label").textContent = selected && locked ? "Locked" : selected ? "Staged" : locked ? "Current lock" : "Stage choice";
    });
    const currentState = document.getElementById("decision-current-state");
    const stagedOption = decisionCatalog.getOption(decision.id, stagedValue);
    const savedOption = decisionCatalog.getOption(decision.id, savedValue);
    let stateLabel = "OPEN";
    let stateCopy = "Stage an alternative; nothing is saved yet.";
    let stateClass = "";
    if (savedOption && stagedOption && savedValue === stagedValue) {
      const isMaintainerSelection = maintainerSelections[decision.id] === savedValue;
      stateLabel = isMaintainerSelection ? "MAINTAINER LOCK" : "LOCAL REVISION";
      stateCopy = isMaintainerSelection
        ? `${savedOption.label} is in the accepted R01 refinement baseline.`
        : `${savedOption.label} is locked only in this local revised brief.`;
      stateClass = "is-locked";
    } else if (stagedOption) {
      stateLabel = savedOption ? "CHANGE STAGED" : "STAGED";
      stateCopy = `${stagedOption.label} is only an audition until you lock it.`;
      stateClass = "is-staged";
    }
    currentState.className = stateClass;
    currentState.innerHTML = `<span>${escapeHtml(stateLabel)}</span>${escapeHtml(stateCopy)}`;
    const lock = document.querySelector("[data-decision-lock]");
    lock.disabled = !stagedOption || (savedOption && stagedValue === savedValue);
    lock.textContent = stagedOption ? `Lock ${stagedOption.label}` : "Lock staged choice";
    const clear = document.querySelector("[data-decision-clear]");
    clear.disabled = !savedOption && !stagedOption;
    clear.textContent = savedOption ? "Unlock and leave open" : "Leave undecided";
  }

  function firstOpenDecision(groupId) {
    const inGroup = decisionCatalog.listByGroup(groupId);
    return inGroup.find((decision) => !state.fields[decision.id]) || inGroup[0];
  }

  function nextOpenDecisionAfterCurrent() {
    const currentIndex = decisionCatalog.decisions.findIndex((decision) => decision.id === decisionTheaterState.field);
    const ordered = [...decisionCatalog.decisions.slice(currentIndex + 1), ...decisionCatalog.decisions.slice(0, currentIndex)];
    return ordered.find((decision) => !state.fields[decision.id]) || null;
  }

  function renderDecisionTheater() {
    let decision = currentDecision();
    if (decision.group !== decisionTheaterState.group) {
      decisionTheaterState.group = decision.group;
    }
    const group = decisionCatalog.groupById[decisionTheaterState.group];
    const groupDecisions = decisionCatalog.listByGroup(group.id);
    const groupIndex = groupDecisions.findIndex((candidate) => candidate.id === decision.id);
    const savedValue = state.fields[decision.id] || "";
    const stagedValue = stagedDecisionValue(decision);
    const progress = model.decisionProgress(state);
    const nextOpen = nextOpenDecisionAfterCurrent();
    decisionTheater.dataset.group = group.id;
    decisionTheater.dataset.previewTheme = decisionTheaterState.theme;
    document.getElementById("decision-theater-progress").textContent = `${progress} / ${model.requiredFields.length} locked`;
    document.getElementById("decision-theater-progress-fill").style.width = `${(progress / model.requiredFields.length) * 100}%`;
    document.getElementById("decision-theater-next").textContent = nextOpen
      ? `Next open: ${nextOpen.title}`
      : progress === model.requiredFields.length ? "All requested choices are locked" : "This is the final open choice";
    document.querySelectorAll("[data-decision-group]").forEach((button) => {
      const selected = button.dataset.decisionGroup === group.id;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    document.getElementById("decision-theater-panel").setAttribute("aria-labelledby", `decision-group-${group.id}`);
    const groupLocked = groupDecisions.filter((candidate) => Boolean(state.fields[candidate.id])).length;
    document.getElementById("decision-group-progress").textContent = `${groupLocked} / ${groupDecisions.length}`;
    document.getElementById("decision-theater-nav").innerHTML = groupDecisions.map((candidate, index) => {
      const locked = Boolean(state.fields[candidate.id]);
      const active = candidate.id === decision.id;
      return `<button type="button" class="decision-queue-button${locked ? " is-locked" : ""}" data-decision-field="${escapeHtml(candidate.id)}"${active ? ' aria-current="step"' : ""}><span>${String(index + 1).padStart(2, "0")}</span><strong>${escapeHtml(candidate.title)}</strong><small>${locked ? "Locked" : "Open"}</small></button>`;
    }).join("");
    document.getElementById("decision-question-index").textContent = `${group.title.toUpperCase()} ${String(groupIndex + 1).padStart(2, "0")} / ${String(groupDecisions.length).padStart(2, "0")}`;
    document.getElementById("decision-question-title").textContent = decision.question;
    document.getElementById("decision-question-context").textContent = decisionContexts[decision.id] || `${group.summary} Compare the consequence, trade-off, and invariant before locking one alternative.`;
    decisionOptionGrid.style.setProperty("--decision-option-count", String(decision.options.length));
    decisionOptionGrid.innerHTML = '<legend class="visually-hidden">Stage one alternative for this decision</legend>' + decision.options.map((option, index) => decisionOptionMarkup(decision, option, stagedValue, savedValue, index)).join("");
    const replay = document.querySelector("[data-decision-replay]");
    replay.hidden = !["motion_signature", "brand_motion_profile"].includes(decision.id);
    document.querySelector("[data-decision-theme]").textContent = decisionTheaterState.theme === "dark" ? "Preview light" : "Preview dark";
    const previous = document.querySelector("[data-decision-previous]");
    const next = document.querySelector("[data-decision-next]");
    previous.disabled = groupIndex === 0;
    next.disabled = groupIndex === groupDecisions.length - 1;
    const longform = document.getElementById("decision-longform-link");
    longform.href = decisionLongformTargets[decision.id] || "#export";
    longform.textContent = `Read ${decision.title.toLowerCase()} context`;
    document.querySelector("[data-decision-next-open]").disabled = !nextOpen;
    updateDecisionStageSelection();
  }

  function openDecision(field, options = {}) {
    const decision = decisionCatalog.getDecision(field);
    if (!decision) return;
    decisionTheaterState.field = decision.id;
    decisionTheaterState.group = decision.group;
    renderDecisionTheater();
    if (options.focus) {
      const heading = document.getElementById("decision-question-title");
      heading.tabIndex = -1;
      window.requestAnimationFrame(() => heading.focus({ preventScroll: true }));
    }
  }

  function lockStagedDecision() {
    const decision = currentDecision();
    const value = stagedDecisionValue(decision);
    const option = decisionCatalog.getOption(decision.id, value);
    if (!option) return;
    const input = form.querySelector(`input[type="radio"][name="${decision.id}"][value="${value}"]`);
    if (!input) {
      decisionAnnouncement(`${decision.title} could not be locked because its source choice is missing.`);
      return;
    }
    input.checked = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const baselineChanged = maintainerSelections[decision.id] !== value;
    decisionAnnouncement(baselineChanged
      ? `${decision.title} locally revised to ${option.label}; the checked-in maintainer baseline is unchanged until new feedback is accepted.`
      : `${decision.title} restored to the maintainer selection, ${option.label}.`);
    showToast(baselineChanged
      ? `${option.label} locked in this local revision.`
      : `${option.label} matches the maintainer baseline.`);
  }

  function clearCurrentDecision() {
    const decision = currentDecision();
    delete state.fields[decision.id];
    stagedDecisions.delete(decision.id);
    form.querySelectorAll(`input[type="radio"][name="${decision.id}"]`).forEach((input) => { input.checked = false; });
    updateAll({ save: true });
    decisionAnnouncement(`${decision.title} is open in this local draft; the checked-in maintainer baseline remains recorded.`);
    showToast(`${decision.title} left open locally.`);
  }

  function moveWithinDecisionGroup(offset) {
    const decisions = decisionCatalog.listByGroup(decisionTheaterState.group);
    const index = decisions.findIndex((decision) => decision.id === decisionTheaterState.field);
    const next = decisions[index + offset];
    if (next) openDecision(next.id, { focus: true });
  }

  function openNextUnansweredDecision() {
    const next = nextOpenDecisionAfterCurrent();
    if (next) openDecision(next.id, { focus: true });
  }

  function replayDecisionDemos() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const copy = currentDecision().id === "brand_motion_profile"
        ? "Reduced motion is active. The resolved Causal Aperture mark remains visible; no replay is run."
        : "Reduced motion is active. The static rail keeps its three comparison checkpoints visible; no replay is run.";
      decisionAnnouncement(copy);
      return;
    }
    decisionTheater.classList.remove("is-replaying");
    void decisionTheater.offsetWidth;
    decisionTheater.classList.add("is-replaying");
    window.clearTimeout(replayDecisionDemos.timer);
    replayDecisionDemos.timer = window.setTimeout(() => decisionTheater.classList.remove("is-replaying"), 2100);
    decisionAnnouncement(`Replaying all ${currentDecision().title.toLowerCase()} alternatives once.`);
  }

  function compareDecisionInMixer(value) {
    const decision = currentDecision();
    if (!decision.fullWorkbench) return;
    const option = decisionCatalog.getOption(decision.id, value);
    if (!option) return;
    const recommendation = decision.options.find((candidate) => candidate.recommended) || decision.options[0];
    const savedValue = state.fields[decision.id];
    const baselineValue = decisionCatalog.getOption(decision.id, savedValue) ? savedValue : recommendation.value;
    if (value === baselineValue) {
      decisionAnnouncement(`${option.label} is already the A/B reference for ${decision.title.toLowerCase()}. Choose a different alternative to compare.`);
      return;
    }
    const mixerField = decision.fullWorkbench.mixerField;
    stagedDecisions.set(decision.id, value);
    updateDecisionStageSelection();
    rememberMixerState();
    mixerState.slots.a = resolveDirection({ ...visualDefault, theme: decisionTheaterState.theme, [mixerField]: baselineValue });
    mixerState.slots.b = resolveDirection({ ...mixerState.slots.a, [mixerField]: value });
    mixerState.active = "b";
    mixerState.editMode = "isolate";
    mixerState.view = "wipe";
    mixerState.wipe = 50;
    mixerState.recipe = "custom";
    mixerDecisionContext = { field: decision.id, mixerField, title: decision.title };
    updateDirectionMixer();
    const mixerTitle = document.getElementById("mixer-title");
    mixerTitle.tabIndex = -1;
    mixerTitle.focus({ preventScroll: true });
    mixer.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    announceMixer(`A shows ${decisionCatalog.getOption(decision.id, baselineValue).label}; B shows ${option.label}. Only ${decision.title.toLowerCase()} differs.`);
  }

  function setupDecisionTheater() {
    decisionOptionGrid.addEventListener("change", (event) => {
      if (!event.target.matches('input[name="decision_theater_choice"]')) return;
      const decision = currentDecision();
      stagedDecisions.set(decision.id, event.target.value);
      updateDecisionStageSelection();
      const option = decisionCatalog.getOption(decision.id, event.target.value);
      decisionAnnouncement(`${option.label} staged for ${decision.title.toLowerCase()}; not yet locked.`);
    });
    decisionOptionGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-decision-mixer]");
      if (button) compareDecisionInMixer(button.dataset.decisionMixer);
    });
    document.getElementById("decision-theater-nav").addEventListener("click", (event) => {
      const button = event.target.closest("[data-decision-field]");
      if (button) openDecision(button.dataset.decisionField, { focus: true });
    });
    document.getElementById("decision-theater-nav").addEventListener("keydown", (event) => {
      const buttons = [...event.currentTarget.querySelectorAll("[data-decision-field]")];
      const index = buttons.indexOf(document.activeElement);
      if (index < 0 || !["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const targetIndex = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
      const field = buttons[targetIndex].dataset.decisionField;
      openDecision(field);
      window.requestAnimationFrame(() => document.querySelector(`[data-decision-field="${field}"]`).focus());
    });
    const groupTabs = [...document.querySelectorAll("[data-decision-group]")];
    groupTabs.forEach((button) => button.addEventListener("click", () => {
      const next = firstOpenDecision(button.dataset.decisionGroup);
      openDecision(next.id);
    }));
    document.querySelector(".decision-theater-groups").addEventListener("keydown", (event) => {
      const index = groupTabs.indexOf(document.activeElement);
      if (index < 0 || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const targetIndex = event.key === "Home" ? 0 : event.key === "End" ? groupTabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + groupTabs.length) % groupTabs.length;
      groupTabs[targetIndex].focus();
      groupTabs[targetIndex].click();
    });
    document.querySelector("[data-decision-previous]").addEventListener("click", () => moveWithinDecisionGroup(-1));
    document.querySelector("[data-decision-next]").addEventListener("click", () => moveWithinDecisionGroup(1));
    document.querySelector("[data-decision-next-open]").addEventListener("click", openNextUnansweredDecision);
    document.querySelector("[data-decision-replay]").addEventListener("click", replayDecisionDemos);
    document.querySelector("[data-decision-theme]").addEventListener("click", () => {
      decisionTheaterState.theme = decisionTheaterState.theme === "dark" ? "light" : "dark";
      renderDecisionTheater();
      decisionAnnouncement(`${decisionTheaterState.theme === "dark" ? "Dark" : "Light"} comparison surface shown for every alternative.`);
    });
    document.querySelector("[data-decision-lock]").addEventListener("click", lockStagedDecision);
    document.querySelector("[data-decision-clear]").addEventListener("click", clearCurrentDecision);
  }

  function cssVariables(tokens) {
    const values = {
      "--canvas": tokens.canvas,
      "--panel": tokens.panel,
      "--panel-2": tokens.panel2,
      "--panel-3": tokens.panel3,
      "--ink": tokens.ink,
      "--muted": tokens.muted,
      "--line": tokens.line,
      "--line-strong": tokens.strongLine,
      "--action": tokens.action,
      "--action-text": tokens.actionText,
      "--signal": tokens.signal,
      "--ambient-1": tokens.ambient[0],
      "--ambient-2": tokens.ambient[1],
      "--ambient-3": tokens.ambient[2],
    };
    tokens.series.forEach((color, index) => {
      values[`--series-${index + 1}`] = color;
    });
    return Object.entries(values).map(([key, value]) => `${key}:${value}`).join(";");
  }

  function applyTokens(element, tokens, theme) {
    const style = cssVariables(tokens).split(";");
    style.forEach((declaration) => {
      const [property, value] = declaration.split(":");
      element.style.setProperty(property, value);
    });
    const semanticTokens = model.semantics[theme];
    Object.entries(semanticTokens).forEach(([key, value]) => {
      element.style.setProperty(`--semantic-${key}`, value);
    });
  }

  function resolveDirection(candidate = {}) {
    const merged = { ...visualDefault, ...candidate, symbol: lockedSymbolId };
    const paletteExists = model.palettes.some((palette) => palette.id === merged.palette);
    const allowed = {
      theme: new Set(["light", "dark"]),
      depth: new Set(["layered-instrument", "flat-spectral", "ambient-glass"]),
      typography: new Set(["lineage-balanced", "display-restrained", "funnel-instrument"]),
      motion: new Set(["causal-trace", "context-fold", "spectral-reveal", "minimal-state"]),
      density: new Set(["5", "6", "7", "8", "9"]),
    };
    return {
      ...merged,
      palette: paletteExists ? merged.palette : visualDefault.palette,
      theme: allowed.theme.has(merged.theme) ? merged.theme : visualDefault.theme,
      depth: allowed.depth.has(merged.depth) ? merged.depth : visualDefault.depth,
      typography: allowed.typography.has(merged.typography) ? merged.typography : visualDefault.typography,
      motion: allowed.motion.has(merged.motion) ? merged.motion : visualDefault.motion,
      density: allowed.density.has(String(merged.density)) ? String(merged.density) : visualDefault.density,
      symbol: lockedSymbolId,
    };
  }

  function mixerSnapshot() {
    return {
      recipe: mixerState.recipe,
      slots: {
        a: { ...mixerState.slots.a },
        b: { ...mixerState.slots.b },
      },
    };
  }

  function rememberMixerState() {
    mixerHistory = mixerSnapshot();
  }

  function selectMixerTarget(target) {
    mixerState.active = target;
    if (mixerState.view !== "wipe") mixerState.view = target;
  }

  function namespaceCloneIds(root, suffix) {
    const mapping = new Map();
    const withIds = [root, ...root.querySelectorAll("[id]")].filter((element) => element.id);
    withIds.forEach((element) => {
      const next = `mixer-${suffix}-${element.id}`;
      mapping.set(element.id, next);
      element.id = next;
    });
    const idReferenceAttributes = ["aria-labelledby", "aria-describedby", "aria-controls", "for"];
    [root, ...root.querySelectorAll("*")].forEach((element) => {
      idReferenceAttributes.forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (!value) return;
        element.setAttribute(attribute, value.split(/\s+/).map((token) => mapping.get(token) || token).join(" "));
      });
      const href = element.getAttribute("href");
      if (href && href.startsWith("#") && mapping.has(href.slice(1))) {
        element.setAttribute("href", `#${mapping.get(href.slice(1))}`);
      }
    });
  }

  function setupDirectionStages() {
    const referenceStage = workbenchStage.cloneNode(true);
    namespaceCloneIds(referenceStage, "a");
    referenceStage.dataset.directionStage = "a";
    referenceStage.setAttribute("aria-hidden", "true");
    referenceStage.setAttribute("inert", "");
    workbenchStage.dataset.directionStage = "b";
    workbenchStage.setAttribute("aria-hidden", "true");
    workbenchStage.setAttribute("inert", "");
    document.getElementById("direction-stage-a").appendChild(referenceStage);
    document.getElementById("direction-stage-b").appendChild(workbenchStage);
    mixerStages = { a: referenceStage, b: workbenchStage };

    const fit = () => {
      window.cancelAnimationFrame(fitDirectionStages.frame);
      fitDirectionStages.frame = window.requestAnimationFrame(fitDirectionStages);
    };
    if ("ResizeObserver" in window) {
      const observer = new window.ResizeObserver(fit);
      observer.observe(mixerCanvas);
    }
    window.addEventListener("resize", fit);
  }

  function fitDirectionStages() {
    const width = mixerCanvas.clientWidth;
    const height = mixerCanvas.clientHeight;
    if (!width || !height) return;
    const baseWidth = mixerState.viewport === "phone" ? 400 : 1440;
    const baseHeight = 740;
    const scale = Math.max(0.18, Math.min(1, (width - 16) / baseWidth, (height - 16) / baseHeight));
    mixerCanvas.style.setProperty("--preview-scale", scale.toFixed(4));
  }

  function paletteForDirection(direction) {
    return model.palettes.find((palette) => palette.id === direction.palette)
      || model.palettes.find((palette) => palette.id === visualDefault.palette)
      || model.palettes[0];
  }

  function renderDirectionStage(stage, direction) {
    if (!stage) return;
    const palette = paletteForDirection(direction);
    const tokens = palette[direction.theme];
    const preview = stage.querySelector(".studio-preview");
    applyTokens(stage, tokens, direction.theme);
    applyTokens(preview, tokens, direction.theme);
    stage.dataset.theme = direction.theme;
    stage.dataset.viewport = mixerState.viewport;
    preview.dataset.theme = direction.theme;
    preview.dataset.viewport = mixerState.viewport;
    preview.dataset.density = direction.density;
    preview.dataset.depth = direction.depth;
    preview.dataset.typography = direction.typography;
    preview.dataset.motion = direction.motion;
    const mark = stage.querySelector("[data-preview-symbol]");
    if (mark) mark.innerHTML = causalApertureSvg("preview-mark-svg");
  }

  function directionValueLabel(field, value) {
    const labels = {
      theme: { dark: "Dark", light: "Light" },
      depth: { "layered-instrument": "Layered", "flat-spectral": "Flat", "ambient-glass": "Ambient" },
      typography: { "lineage-balanced": "Balanced", "display-restrained": "Restrained", "funnel-instrument": "Instrument" },
      motion: { "causal-trace": "Causal trace", "context-fold": "Context fold", "spectral-reveal": "Spectral reveal", "minimal-state": "Minimal state" },
    };
    if (field === "palette") {
      const palette = model.palettes.find((item) => item.id === value);
      return palette ? `${palette.index} ${palette.name}` : value;
    }
    if (field === "density") return `D${value}`;
    return labels[field] && labels[field][value] ? labels[field][value] : value;
  }

  function directionSummary(direction) {
    return ["palette", "theme", "depth", "typography", "density", "motion"]
      .map((field) => directionValueLabel(field, direction[field]))
      .join(" / ");
  }

  function renderMixerDiff() {
    const dimensions = [
      ["palette", "Spectrum"],
      ["theme", "Theme"],
      ["depth", "Surface"],
      ["typography", "Type"],
      ["density", "Density"],
      ["motion", "Motion"],
    ];
    const a = mixerState.slots.a;
    const b = mixerState.slots.b;
    document.getElementById("mixer-diff-grid").innerHTML = dimensions.map(([field, label]) => {
      const different = a[field] !== b[field];
      return `<span class="${different ? "is-different" : "is-same"}" role="listitem"><small>${label}${different ? " / changed" : " / matched"}</small><b>A ${escapeHtml(directionValueLabel(field, a[field]))}</b><b>B ${escapeHtml(directionValueLabel(field, b[field]))}</b></span>`;
    }).join("");
  }

  function renderMixerControls() {
    const active = mixerState.slots[mixerState.active];
    document.querySelectorAll("[data-mixer-field]").forEach((control) => {
      const field = control.dataset.mixerField;
      control.value = active[field];
    });
    document.getElementById("mixer-density-output").value = active.density;
    document.getElementById("mixer-wipe").value = String(mixerState.wipe);
    document.getElementById("mixer-wipe").setAttribute("aria-valuetext", `A ${mixerState.wipe} percent revealed; B ${100 - mixerState.wipe} percent revealed`);
    document.getElementById("mixer-active-title").textContent = `Direction ${mixerState.active.toUpperCase()}`;
    const adopt = document.querySelector("[data-mixer-adopt]");
    const adoptScope = document.getElementById("mixer-adopt-scope");
    adopt.textContent = mixerDecisionContext
      ? `Apply ${mixerState.active.toUpperCase()} as a local ${mixerDecisionContext.title.toLowerCase()} revision`
      : `Adopt ${mixerState.active.toUpperCase()} as a local revision`;
    adoptScope.textContent = mixerDecisionContext
      ? `Immediately saves only ${mixerDecisionContext.title.toLowerCase()} as a local revision. Every other visual axis, locked brand choice, theme, viewport, and numeric density stays unchanged.`
      : "Immediately saves a local surface, type, and motion revision. Polar Aurora, the Spectral Aperture brand colorway, theme, viewport, and numeric density stay locked or preview-only.";
    document.querySelector("[data-mixer-undo]").disabled = !mixerHistory;
    const loadDecision = document.querySelector("[data-mixer-load-decision]");
    const savedVisualCount = ["depth", "typography", "motion_signature"]
      .filter((field) => Boolean(state.fields[field])).length;
    loadDecision.disabled = savedVisualCount === 0;
    loadDecision.textContent = savedVisualCount
      ? `Load saved decision into ${mixerState.active.toUpperCase()}`
      : "No saved visual decision";
    document.getElementById("mixer-comparison-recipe").value = mixerState.recipe;
    document.querySelectorAll('input[name="mixer_view"]').forEach((input) => { input.checked = input.value === mixerState.view; });
    document.querySelectorAll('input[name="mixer_target"]').forEach((input) => { input.checked = input.value === mixerState.active; });
    document.querySelectorAll('input[name="mixer_edit"]').forEach((input) => { input.checked = input.value === mixerState.editMode; });
    document.querySelectorAll('input[name="mixer_viewport"]').forEach((input) => { input.checked = input.value === mixerState.viewport; });
  }

  function updateDirectionMixer() {
    mixerState.slots.a = resolveDirection(mixerState.slots.a);
    mixerState.slots.b = resolveDirection(mixerState.slots.b);
    renderDirectionStage(mixerStages.a, mixerState.slots.a);
    renderDirectionStage(mixerStages.b, mixerState.slots.b);
    renderMixerControls();
    renderMixerDiff();
    mixerCanvas.dataset.view = mixerState.view;
    mixerCanvas.dataset.active = mixerState.active;
    mixerCanvas.dataset.viewport = mixerState.viewport;
    mixer.dataset.viewport = mixerState.viewport;
    mixer.dataset.view = mixerState.view;
    mixerCanvas.style.setProperty("--wipe", `${mixerState.wipe}%`);
    document.getElementById("mixer-label-a").textContent = `A / ${directionValueLabel("palette", mixerState.slots.a.palette)} / ${directionValueLabel("theme", mixerState.slots.a.theme)}`;
    document.getElementById("mixer-label-b").textContent = `B / ${directionValueLabel("palette", mixerState.slots.b.palette)} / ${directionValueLabel("theme", mixerState.slots.b.theme)}`;
    document.getElementById("mixer-a-summary-copy").textContent = directionSummary(mixerState.slots.a);
    document.getElementById("mixer-b-summary-copy").textContent = directionSummary(mixerState.slots.b);
    updatePaletteStress();
    window.requestAnimationFrame(fitDirectionStages);
  }

  function announceMixer(message) {
    window.clearTimeout(announceMixer.timer);
    announceMixer.timer = window.setTimeout(() => { mixerStatus.textContent = message; }, 90);
  }

  function syncMixerRackAccessibility() {
    const closed = narrowMixerQuery.matches && mixer.dataset.rack === "closed";
    const obscuresDeckControls = narrowMixerQuery.matches && !closed;
    mixerRackToggle.setAttribute("aria-expanded", String(!closed));
    mixerRackToggle.textContent = closed ? "Show controls" : "Hide controls";
    if (closed) {
      mixerRack.setAttribute("aria-hidden", "true");
      mixerRack.setAttribute("inert", "");
    } else {
      mixerRack.removeAttribute("aria-hidden");
      mixerRack.removeAttribute("inert");
    }
    if (obscuresDeckControls) comparisonDeck.setAttribute("inert", "");
    else comparisonDeck.removeAttribute("inert");
  }

  function closeMixerRack() {
    if (!narrowMixerQuery.matches || mixer.dataset.rack === "closed") return;
    mixer.dataset.rack = "closed";
    syncMixerRackAccessibility();
    window.requestAnimationFrame(() => mixerRackToggle.focus());
    announceMixer("Direction controls hidden. Divider and replay controls are now available.");
  }

  function applyPairRecipe(recipeId, options = {}) {
    const recipe = pairRecipes[recipeId] || pairRecipes["hybrid-parity"];
    if (options.remember !== false) rememberMixerState();
    mixerState.slots.a = resolveDirection({ ...visualDefault, ...recipe.a });
    mixerState.slots.b = resolveDirection({ ...visualDefault, ...recipe.b });
    mixerState.recipe = recipeId;
    mixerDecisionContext = null;
    updateDirectionMixer();
    if (options.announce !== false) announceMixer(`Loaded ${document.getElementById("mixer-comparison-recipe").selectedOptions[0].textContent}. Audition only.`);
  }

  function applyMixerField(field, value, options = {}) {
    if (options.remember !== false) rememberMixerState();
    if (mixerDecisionContext && mixerDecisionContext.mixerField !== field) mixerDecisionContext = null;
    const active = mixerState.active;
    const other = active === "a" ? "b" : "a";
    if (mixerState.editMode === "isolate" && options.isolate !== false) {
      mixerState.slots[active] = { ...mixerState.slots[other] };
    }
    mixerState.slots[active] = resolveDirection({ ...mixerState.slots[active], [field]: String(value) });
    mixerState.recipe = "custom";
    updateDirectionMixer();
    if (options.announce !== false) {
      announceMixer(`Preview ${active.toUpperCase()} changed: ${directionValueLabel(field, String(value))}. Audition only.`);
    }
  }

  function adoptMixerDirection() {
    const active = mixerState.active;
    const direction = mixerState.slots[active];
    if (mixerDecisionContext) {
      const context = mixerDecisionContext;
      const field = context.field;
      const value = direction[context.mixerField];
      state.fields[field] = value;
      stagedDecisions.delete(field);
      mixerDecisionContext = null;
      applyStateToForm();
      updateAll({ save: true });
      announceMixer(`Preview ${active.toUpperCase()} saved as a local ${context.title.toLowerCase()} revision only. Every other decision stayed unchanged.`);
      showToast(`${context.title} local revision saved from preview ${active.toUpperCase()}.`);
      return;
    }
    state.fields.depth = direction.depth;
    state.fields.typography = direction.typography;
    state.fields.motion_signature = direction.motion;
    stagedDecisions.delete("depth");
    stagedDecisions.delete("typography");
    stagedDecisions.delete("motion_signature");
    applyStateToForm();
    updateAll({ save: true });
    announceMixer(`Preview ${active.toUpperCase()} saved as a local surface, type, and motion revision. Polar Aurora, brand color, theme, viewport, and numeric density did not change.`);
    showToast(`Direction ${active.toUpperCase()} saved as a local R01 revision.`);
  }

  function loadSavedDecisionIntoMixer() {
    const active = mixerState.active;
    const savedFields = ["depth", "typography", "motion_signature"]
      .filter((field) => Boolean(state.fields[field]));
    if (!savedFields.length) {
      announceMixer("No saved R01 visual decision is available yet.");
      return;
    }
    rememberMixerState();
    mixerDecisionContext = null;
    mixerState.slots[active] = resolveDirection({
      ...mixerState.slots[active],
      palette: lockedPaletteId,
      ...(state.fields.depth ? { depth: state.fields.depth } : {}),
      ...(state.fields.typography ? { typography: state.fields.typography } : {}),
      ...(state.fields.motion_signature ? { motion: state.fields.motion_signature } : {}),
    });
    mixerState.recipe = "custom";
    updateDirectionMixer();
    announceMixer(`Loaded ${savedFields.length} open visual ${savedFields.length === 1 ? "choice" : "choices"} into preview ${active.toUpperCase()} with locked Polar Aurora. Theme, viewport, and numeric density stayed preview-only.`);
  }

  function replayMixerMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      announceMixer("Reduced motion is active. Both previews remain on their static end state.");
      return;
    }
    const animationTargets = mixer.querySelectorAll([
      '.studio-preview[data-motion="causal-trace"] .dag-edges path:first-child',
      '.studio-preview[data-motion="context-fold"] .evidence-pane',
      '.studio-preview[data-motion="spectral-reveal"] .dag-nodes circle.selected',
    ].join(","));
    mixer.classList.remove("is-replaying");
    animationTargets.forEach((target) => { target.style.animationName = "none"; });
    void mixer.offsetWidth;
    mixer.classList.add("is-replaying");
    animationTargets.forEach((target) => { target.style.removeProperty("animation-name"); });
    window.clearTimeout(replayMixerMotion.timer);
    replayMixerMotion.timer = window.setTimeout(() => mixer.classList.remove("is-replaying"), 3100);
    announceMixer("Replaying both motion signatures once, in sync.");
  }

  function setupBrandMotion() {
    const image = document.querySelector("[data-brand-motion]");
    const button = document.querySelector("[data-brand-motion-replay]");
    const status = document.getElementById("brand-motion-status");
    if (!image || !button || !status) return;
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        status.textContent = "Reduced motion is active. The resolved Causal Aperture mark remains static.";
        return;
      }
      window.clearTimeout(setupBrandMotion.timer);
      image.src = image.dataset.motionPoster;
      void image.offsetWidth;
      image.src = `${image.dataset.motionGif}?replay=${Date.now()}`;
      button.setAttribute("aria-disabled", "true");
      button.textContent = "Playing once...";
      status.textContent = "Causal Aperture motion is playing once.";
      setupBrandMotion.timer = window.setTimeout(() => {
        image.src = image.dataset.motionPoster;
        button.removeAttribute("aria-disabled");
        button.textContent = "Play motion once";
        status.textContent = "Causal Aperture motion finished. The resolved mark is static.";
      }, 1420);
    });
  }

  function setupMixerControls() {
    const paletteSelect = document.getElementById("mixer-palette");
    paletteSelect.innerHTML = model.palettes.map((palette) => `<option value="${palette.id}">${palette.index} ${escapeHtml(palette.name)}</option>`).join("");

    document.getElementById("mixer-comparison-recipe").addEventListener("change", (event) => applyPairRecipe(event.target.value));
    document.querySelectorAll('input[name="mixer_view"]').forEach((input) => {
      input.addEventListener("change", () => {
        mixerState.view = input.value;
        if (input.value === "a" || input.value === "b") selectMixerTarget(input.value);
        updateDirectionMixer();
        announceMixer(`${input.value === "wipe" ? "Wipe comparison" : `Preview ${input.value.toUpperCase()}`} enabled.`);
      });
    });
    document.querySelectorAll('input[name="mixer_target"]').forEach((input) => {
      input.addEventListener("change", () => {
        selectMixerTarget(input.value);
        updateDirectionMixer();
        announceMixer(`Preview ${input.value.toUpperCase()} is now the edit target.`);
      });
    });
    document.querySelectorAll('input[name="mixer_edit"]').forEach((input) => {
      input.addEventListener("change", () => {
        mixerState.editMode = input.value;
        updateDirectionMixer();
        announceMixer(input.value === "isolate" ? "Isolate mode enabled. The next option will be the only A/B difference." : "Compose mode enabled. Changes will accumulate in the active direction.");
      });
    });
    document.querySelectorAll('input[name="mixer_viewport"]').forEach((input) => {
      input.addEventListener("change", () => {
        mixerViewportExplicit = true;
        mixerState.viewport = input.value;
        updateDirectionMixer();
        announceMixer(`Both fixtures now use the ${input.value === "phone" ? "360 pixel" : "wide"} viewport.`);
      });
    });
    document.querySelectorAll("select[data-mixer-field]").forEach((select) => {
      select.addEventListener("change", () => applyMixerField(select.dataset.mixerField, select.value));
    });

    const density = document.getElementById("mixer-density");
    let densityChanging = false;
    density.addEventListener("input", () => {
      if (!densityChanging) {
        rememberMixerState();
        mixerDecisionContext = null;
        densityChanging = true;
        if (mixerState.editMode === "isolate") {
          const other = mixerState.active === "a" ? "b" : "a";
          mixerState.slots[mixerState.active] = { ...mixerState.slots[other] };
        }
      }
      mixerState.slots[mixerState.active].density = density.value;
      mixerState.recipe = "custom";
      updateDirectionMixer();
    });
    density.addEventListener("change", () => {
      densityChanging = false;
      announceMixer(`Preview ${mixerState.active.toUpperCase()} density changed to ${density.value}. Audition only.`);
    });

    const wipe = document.getElementById("mixer-wipe");
    wipe.addEventListener("input", () => {
      mixerState.wipe = Number(wipe.value);
      mixerCanvas.style.setProperty("--wipe", `${mixerState.wipe}%`);
      wipe.setAttribute("aria-valuetext", `A ${mixerState.wipe} percent revealed; B ${100 - mixerState.wipe} percent revealed`);
    });
    wipe.addEventListener("change", () => announceMixer(`Comparison divider at ${mixerState.wipe} percent.`));

    document.querySelectorAll("[data-mixer-copy]").forEach((button) => {
      button.addEventListener("click", () => {
        rememberMixerState();
        mixerDecisionContext = null;
        const [from, to] = button.dataset.mixerCopy.split("-");
        mixerState.slots[to] = { ...mixerState.slots[from] };
        mixerState.recipe = "custom";
        updateDirectionMixer();
        announceMixer(`Copied ${from.toUpperCase()} to ${to.toUpperCase()}. The two previews now match.`);
      });
    });
    document.querySelector("[data-mixer-swap]").addEventListener("click", () => {
      rememberMixerState();
      mixerDecisionContext = null;
      const a = mixerState.slots.a;
      mixerState.slots.a = mixerState.slots.b;
      mixerState.slots.b = a;
      mixerState.recipe = "custom";
      updateDirectionMixer();
      announceMixer("Swapped A and B. The physical edit target stayed in place.");
    });
    document.querySelector("[data-mixer-undo]").addEventListener("click", () => {
      if (!mixerHistory) return;
      const previous = mixerHistory;
      mixerHistory = null;
      mixerDecisionContext = null;
      mixerState.recipe = previous.recipe;
      mixerState.slots = {
        a: { ...previous.slots.a },
        b: { ...previous.slots.b },
      };
      updateDirectionMixer();
      announceMixer("Restored the previous mixer configuration.");
    });
    document.querySelector("[data-mixer-adopt]").addEventListener("click", adoptMixerDirection);
    document.querySelector("[data-mixer-load-decision]").addEventListener("click", loadSavedDecisionIntoMixer);
    document.querySelector("[data-mixer-replay]").addEventListener("click", replayMixerMotion);
    mixerRackToggle.addEventListener("click", () => {
      const closing = mixer.dataset.rack !== "closed";
      if (closing) {
        closeMixerRack();
        return;
      }
      mixer.dataset.rack = "open";
      syncMixerRackAccessibility();
      announceMixer("Direction controls shown. Close the tray to use the divider and replay controls.");
    });
    mixerRackClose.addEventListener("click", closeMixerRack);
    mixerRack.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !narrowMixerQuery.matches || mixer.dataset.rack === "closed") return;
      event.preventDefault();
      closeMixerRack();
    });
    const syncNarrowMixer = (event) => {
      if (!mixerViewportExplicit) {
        mixerState.viewport = event.matches ? "phone" : "wide";
        updateDirectionMixer();
      }
      syncMixerRackAccessibility();
    };
    if ("addEventListener" in narrowMixerQuery) {
      narrowMixerQuery.addEventListener("change", syncNarrowMixer);
    } else {
      narrowMixerQuery.addListener(syncNarrowMixer);
    }
    syncMixerRackAccessibility();
    updateDirectionMixer();
  }

  function paletteMiniature(palette, theme) {
    const tokens = palette[theme];
    return `
      <div class="palette-mini ${theme}" style="${cssVariables(tokens)}" aria-label="${escapeHtml(palette.name)} ${theme} miniature">
        <div class="mini-ambient"></div>
        <div class="mini-shell">
          <div class="mini-top"><i></i><span></span><b></b></div>
          <div class="mini-body"><aside><i></i><i></i><i></i><i></i></aside><main><span></span><div class="mini-chart"><i></i><i></i><i></i><i></i><i></i></div><div class="mini-rows"><i></i><i></i><i></i></div></main><section><i></i><i></i><i></i></section></div>
        </div>
        <span class="mini-theme">${theme}</span>
      </div>`;
  }

  function renderPalettes() {
    const families = [
      { id: "instrumental", name: "Instrumental cores", note: "Calm shells that reserve spectrum for evidence and precise action." },
      { id: "luminous", name: "Luminous currents", note: "Cool light-first and aurora systems with airy spectral depth." },
      { id: "expressive", name: "Expressive violets", note: "The most cinematic purple-led systems; strongest character and fatigue risk." },
      { id: "warm-signal", name: "Warm signal", note: "Coral and amber energy against disciplined blue/orchid substrates." },
    ];
    const card = (palette) => `
      <article class="palette-card${palette.id === lockedPaletteId ? " is-locked" : ""}" data-palette-card="${palette.id}">
        ${palette.id === lockedPaletteId ? '<span class="recommendation">Locked application palette</span>' : palette.id === "spectral-instrument" ? '<span class="recommendation lineage">Brand lineage study</span>' : ""}
        <header><span>${palette.index}</span><div><strong>${escapeHtml(palette.name)}</strong><small>${escapeHtml(palette.mood)}</small></div></header>
        <div class="palette-pair">${paletteMiniature(palette, "dark")}${paletteMiniature(palette, "light")}</div>
        <p>${escapeHtml(palette.summary)}</p>
        <dl><div><dt>Best for</dt><dd>${escapeHtml(palette.bestFor)}</dd></div><div><dt>Watch</dt><dd>${escapeHtml(palette.risk)}</dd></div></dl>
        <div class="swatch-row" aria-label="${escapeHtml(palette.name)} data series">
          ${palette.dark.series.map((color) => `<i style="--swatch:${color}"></i>`).join("")}
        </div>
        <button class="palette-audition" type="button" data-audition-palette="${palette.id}">Audition ${palette.index} in the active mixer slot</button>
      </article>`;
    paletteGrid.innerHTML = families.map((family) => `
      <div class="palette-family-head" role="heading" aria-level="3"><span>${escapeHtml(family.name)}</span><p>${escapeHtml(family.note)}</p></div>
      ${model.palettes.filter((palette) => palette.family === family.id).map(card).join("")}
    `).join("");
  }

  function wireHelpTooltips() {
    let activeButton = null;
    let pinned = false;
    let hideTimer = 0;

    function positionTooltip(button) {
      const buttonRect = button.getBoundingClientRect();
      const tooltipRect = helpTooltip.getBoundingClientRect();
      const margin = 12;
      const left = Math.min(
        window.innerWidth - tooltipRect.width / 2 - margin,
        Math.max(tooltipRect.width / 2 + margin, buttonRect.left + buttonRect.width / 2)
      );
      const hasRoomBelow = buttonRect.bottom + tooltipRect.height + margin < window.innerHeight;
      const top = hasRoomBelow
        ? buttonRect.bottom + 8
        : Math.max(margin, buttonRect.top - tooltipRect.height - 8);
      helpTooltip.style.left = `${left}px`;
      helpTooltip.style.top = `${top}px`;
    }

    function showHelp(button, shouldPin = false) {
      window.clearTimeout(hideTimer);
      if (activeButton && activeButton !== button) {
        activeButton.setAttribute("aria-expanded", "false");
      }
      activeButton = button;
      pinned = shouldPin;
      helpTooltip.textContent = button.dataset.tip;
      helpTooltip.hidden = false;
      button.setAttribute("aria-expanded", "true");
      positionTooltip(button);
    }

    function hideHelp(force = false) {
      if (pinned && !force) return;
      if (activeButton) activeButton.setAttribute("aria-expanded", "false");
      activeButton = null;
      pinned = false;
      helpTooltip.hidden = true;
    }

    function scheduleHide() {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => hideHelp(), 140);
    }

    document.querySelectorAll(".help-mark[data-tip]").forEach((button) => {
      if (button.closest(".comparison-layer")) return;
      button.setAttribute("aria-description", button.dataset.tip);
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("mouseenter", () => showHelp(button));
      button.addEventListener("mouseleave", scheduleHide);
      button.addEventListener("focus", () => showHelp(button));
      button.addEventListener("blur", scheduleHide);
      button.addEventListener("click", () => {
        if (activeButton === button && pinned) hideHelp(true);
        else showHelp(button, true);
      });
    });

    helpTooltip.addEventListener("mouseenter", () => window.clearTimeout(hideTimer));
    helpTooltip.addEventListener("mouseleave", scheduleHide);
    window.addEventListener("resize", () => {
      if (activeButton && !helpTooltip.hidden) positionTooltip(activeButton);
    });
    window.addEventListener("scroll", () => {
      if (!activeButton || helpTooltip.hidden) return;
      const triggerRect = activeButton.getBoundingClientRect();
      if (triggerRect.bottom < 0 || triggerRect.top > window.innerHeight) {
        hideHelp(true);
      } else {
        positionTooltip(activeButton);
      }
    }, true);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !helpTooltip.hidden) {
        event.preventDefault();
        hideHelp(true);
      }
    });
    document.addEventListener("pointerdown", (event) => {
      if (!pinned || event.target === activeButton || helpTooltip.contains(event.target)) return;
      hideHelp(true);
    });
  }

  function addClearChoiceButtons() {
    const groups = new Map();
    form.querySelectorAll('input[type="radio"][name]').forEach((input) => {
      const fieldset = input.closest("fieldset");
      if (fieldset && !groups.has(input.name)) groups.set(input.name, fieldset);
    });
    groups.forEach((fieldset, name) => {
      if (fieldset.querySelector(`[data-clear-field="${name}"]`)) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "clear-choice";
      button.dataset.clearField = name;
      button.textContent = "Leave this choice undecided";
      fieldset.appendChild(button);
    });
  }

  function selectedPalette() {
    return model.palettes.find((palette) => palette.id === lockedPaletteId)
      || model.palettes[0];
  }

  function updatePaletteStress() {
    const palette = selectedPalette();
    const stressTheme = mixerState.slots[mixerState.active].theme;
    const tokens = palette[stressTheme];
    applyTokens(paletteStress, tokens, stressTheme);
    paletteStress.dataset.theme = stressTheme;
    document.getElementById("palette-stress-title").textContent = `${palette.index} ${palette.name}`;
    document.getElementById("preview-selection-state").textContent = `${palette.index} ${palette.name} / locked application palette`;
  }

  function updatePreview() {
    updateDirectionMixer();
  }

  function applyStateToForm() {
    Object.entries(state.fields).forEach(([name, value]) => {
      const input = form.elements.namedItem(name);
      if (!input) return;
      if (input instanceof RadioNodeList) {
        input.value = value;
      } else if (input.type === "radio") {
        input.checked = input.value === value;
      }
    });
    Object.entries(state.notes).forEach(([name, value]) => {
      const input = form.elements.namedItem(name);
      if (input && "value" in input) input.value = value;
    });
  }

  function labelMap() {
    const labels = {};
    form.querySelectorAll("input[type=radio][name][data-label]").forEach((input) => {
      labels[input.name] ||= {};
      labels[input.name][input.value] = input.dataset.label;
    });
    return labels;
  }

  function updateReviewChecks() {
    const paletteId = state.fields.palette;
    document.querySelectorAll("[data-palette-review-theme]").forEach((input) => {
      input.disabled = !paletteId;
      const key = paletteId
        ? model.paletteReviewKey(paletteId, input.dataset.paletteReviewTheme, input.dataset.paletteReviewMode)
        : "";
      input.checked = Boolean(key && state.reviewed[key]);
    });
    const symbolId = state.fields.symbol;
    document.querySelectorAll("[data-symbol-review]").forEach((input) => {
      input.disabled = !symbolId;
      const key = symbolId ? model.symbolReviewKey(symbolId, input.dataset.symbolReview) : "";
      input.checked = Boolean(key && state.reviewed[key]);
    });
  }

  function updateProgress() {
    const count = model.decisionProgress(state);
    const total = model.requiredFields.length;
    const expected = model.expectedReviewKeys(state);
    const reviewed = model.visualProgress(state);
    document.getElementById("progress-label").textContent = `${count} of ${total} choices`;
    document.getElementById("review-label").textContent = `${reviewed} of ${expected.length || 8} optional review marks`;
    document.getElementById("progress-fill").style.width = `${(count / total) * 100}%`;

    document.querySelectorAll("[data-progress-for]").forEach((target) => {
      const field = target.dataset.progressFor;
      target.textContent = state.fields[field] ? "Set" : "Open";
      target.classList.toggle("is-set", Boolean(state.fields[field]));
    });

    document.querySelectorAll("[data-progress-fields]").forEach((target) => {
      const fields = target.dataset.progressFields.split(",");
      const answered = fields.filter((field) => Boolean(state.fields[field])).length;
      const open = fields.length - answered;
      target.textContent = open ? `${open} open` : "Set";
      target.classList.toggle("is-set", open === 0);
    });

    const readiness = document.getElementById("export-readiness");
    readiness.querySelector("span").textContent = `${count}/${total}`;
    const copy = readiness.querySelector("p");
    if (count === total) {
      copy.innerHTML = model.matchesMaintainerSelections(state)
        ? "<strong>The accepted R01 selection baseline and 8/8 visual acceptance are loaded.</strong> Saved rendered/DOM evidence and release validation remain open."
        : "<strong>All requested choices are answered in this local revision.</strong> Return the exported brief before treating any change as accepted.";
      readiness.classList.add("is-ready");
    } else {
      copy.innerHTML = `<strong>Draft is incomplete.</strong> ${total - count} choice${total - count === 1 ? "" : "s"} remain; you can still export it.`;
      readiness.classList.remove("is-ready");
    }
  }

  function updateBrief() {
    briefOutput.value = model.createMarkdown(state, labelMap());
  }

  function updateAll(options = {}) {
    updatePreview();
    updateReviewChecks();
    updateProgress();
    if (options.save) saveState();
    updateBrief();
    renderDecisionTheater();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function quotedYaml(value) {
    return JSON.stringify(String(value));
  }

  function safeFileStem(value, fallback) {
    const stem = String(value).trim().replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
    return stem || fallback;
  }

  function policyDraft() {
    const rawName = document.getElementById("policy-name").value.trim();
    const backend = document.getElementById("policy-backend").value;
    const readerExpression = document.getElementById("reader-expression").value;
    const hasWriter = document.getElementById("policy-writer").checked;
    const selectedActions = new Set([...document.querySelectorAll("[data-policy-action]")]
      .filter((input) => input.checked)
      .map((input) => input.dataset.policyAction));
    const errors = [];
    if (!rawName) errors.push("Enter a policy draft name.");
    if (rawName.length > 128) errors.push("Keep the policy draft name at 128 characters or fewer.");
    const name = rawName || "untitled-policy";
    const grant = {
      read: readerExpression === "reader" ? "reader" : "",
      update: hasWriter ? "writer" : "",
      delete: hasWriter ? "writer" : "",
    };
    const permissions = ["read", "update", "delete"].map((action) => {
      const relation = selectedActions.has(action) ? grant[action] : "";
      return relation
        ? `      - name: ${action}\n        expr: ${relation}`
        : `      - name: ${action}\n        # effective grant: automatic owner only`;
    }).join("\n");
    const relationEntries = [];
    if (readerExpression === "reader") {
      relationEntries.push("      - name: reader\n        types:\n          - actor");
    }
    if (hasWriter) {
      relationEntries.push("      - name: writer\n        types:\n          - actor");
    }
    const relations = relationEntries.length
      ? `\n    relations:\n${relationEntries.join("\n")}`
      : "";
    const backendLabel = backend === "sourcehub" ? "SourceHub DAC" : "Local DAC";
    const effective = [
      `read = owner${selectedActions.has("read") && grant.read ? ` + ${grant.read}` : ""}`,
      `update = owner${selectedActions.has("update") && grant.update ? ` + ${grant.update}` : ""}`,
      `delete = owner${selectedActions.has("delete") && grant.delete ? ` + ${grant.delete}` : ""}`,
    ];
    return {
      errors,
      fileStem: safeFileStem(name, "untitled-policy"),
      backendLabel,
      effective,
      source: `# Studio target backend: ${backendLabel}\nname: ${quotedYaml(name)}\ndescription: "Guided DefraStudio policy draft"\nresources:\n  - name: book\n    permissions:\n${permissions}${relations}\n# owner is automatic and is not authored as a relation\n# Effective preview: ${effective.join("; ")}`,
    };
  }

  function syncPolicyDependencies() {
    const readerGrant = document.querySelector('[data-policy-action="read"]');
    const writerGrants = document.querySelectorAll('[data-policy-action="update"], [data-policy-action="delete"]');
    const readerEnabled = document.getElementById("reader-expression").value === "reader";
    const writerEnabled = document.getElementById("policy-writer").checked;
    readerGrant.disabled = !readerEnabled;
    if (!readerEnabled) readerGrant.checked = false;
    writerGrants.forEach((input) => {
      input.disabled = !writerEnabled;
      if (!writerEnabled) input.checked = false;
    });
  }

  function collectionDraft() {
    const rawName = document.getElementById("collection-name").value.trim();
    const policy = document.getElementById("collection-policy").value;
    const options = Object.fromEntries([...document.querySelectorAll("[data-collection-option]")]
      .map((input) => [input.dataset.collectionOption, input.checked]));
    const errors = [];
    if (!/^[_A-Za-z][_0-9A-Za-z]*$/.test(rawName)) {
      errors.push("Use a GraphQL name beginning with a letter or underscore.");
    }
    if (rawName.startsWith("__")) {
      errors.push("Names beginning with two underscores are reserved by GraphQL.");
    }
    if (["String", "Int", "Float", "Boolean", "ID"].includes(rawName)) {
      errors.push("Choose a collection name that is not a built-in GraphQL scalar.");
    }
    if (rawName.length > 128) {
      errors.push("Keep the collection name at 128 characters or fewer.");
    }
    const name = errors.length ? "InvalidCollectionName" : rawName;
    const directive = policy === "none" ? "" : ' @policy(id: "<resolved-after-policy-save>", resource: "book")';
    const relationName = `${name.toLowerCase()}_author`;
    const relatedTypeName = `${name}Author`;
    const fields = ["  title: String!"];
    if (options.rating) fields.push(`  rating: Float @index(name: "${name.toLowerCase()}_rating")`);
    if (options.author) fields.push(`  author: ${relatedTypeName} @primary @relation(name: "${relationName}")`);
    if (options.embedding) {
      fields.push("  summary: String");
      fields.push('  summaryEmbedding: [Float32!] @embedding(fields: ["summary"], provider: "ollama", model: "nomic-embed-text", url: "http://localhost:11434/api")');
    }
    const relatedType = options.author
      ? `\n\ntype ${relatedTypeName} {\n  name: String!\n  books: [${name}] @relation(name: "${relationName}")\n}`
      : "";
    const lensNote = options.lens ? "\n\n# Linked Lens draft is reviewed and dispatched separately." : "";
    const errorNote = errors.length ? `# LOCAL VALIDATION ERROR: ${errors.join(" ")}\n` : "";
    return {
      errors,
      fileStem: safeFileStem(rawName, "invalid-collection"),
      policyLinked: policy !== "none",
      source: `${errorNote}type ${name}${directive} {\n${fields.join("\n")}\n}${relatedType}${lensNote}`,
    };
  }

  function renderValidation(targetId, errors) {
    const target = document.getElementById(targetId);
    const valid = errors.length === 0;
    target.classList.toggle("is-error", !valid);
    target.innerHTML = valid
      ? '<i aria-hidden="true">OK</i> Local input checks pass; server not consulted'
      : `<i aria-hidden="true">FIX</i> ${errors.length} local issue${errors.length === 1 ? "" : "s"}`;
  }

  function updateBuilders(options = {}) {
    syncPolicyDependencies();
    const policy = policyDraft();
    const collection = collectionDraft();
    document.getElementById("policy-output").textContent = policy.source;
    document.getElementById("collection-output").textContent = collection.source;
    document.getElementById("policy-output-label").textContent = `${policy.fileStem}.policy.yaml`;
    document.getElementById("collection-output-label").textContent = `${collection.fileStem}.schema.graphql`;
    document.getElementById("policy-name-error").textContent = policy.errors[0] || "";
    document.getElementById("collection-name-error").textContent = collection.errors[0] || "";
    document.getElementById("policy-name").setAttribute("aria-invalid", String(policy.errors.length > 0));
    document.getElementById("collection-name").setAttribute("aria-invalid", String(collection.errors.length > 0));
    document.getElementById("policy-runtime-state").textContent = `${policy.backendLabel}; effective owner grants shown`;
    document.getElementById("collection-runtime-state").textContent = collection.policyLinked
      ? "Policy ID unresolved"
      : "No policy draft linked";
    const policyOption = document.querySelector('#collection-policy option:not([value="none"])');
    policyOption.value = policy.fileStem;
    policyOption.textContent = `${policy.fileStem} (local draft)`;
    renderValidation("policy-validation", policy.errors);
    renderValidation("collection-validation", collection.errors);
    if (options.announce) {
      window.clearTimeout(updateBuilders.announceTimer);
      updateBuilders.announceTimer = window.setTimeout(() => {
        document.getElementById("builder-preview-status").textContent = "Generated policy and collection previews updated.";
      }, 550);
    }
  }

  function download(name, type, contents) {
    const blob = new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  renderPalettes();
  setupDirectionStages();
  setupMixerControls();
  setupDecisionTheater();
  setupBrandMotion();
  wireHelpTooltips();
  addClearChoiceButtons();
  applyStateToForm();
  updateBuilders();
  updateAll();

  form.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("input[type=radio][name]")) {
      state.fields[target.name] = target.value;
      if (decisionCatalog.getDecision(target.name)) stagedDecisions.delete(target.name);
      const mixerField = target.name === "motion_signature" ? "motion" : target.name;
      if (["palette", "depth", "typography", "motion"].includes(mixerField)) {
        mixerDecisionContext = null;
        mixerState.slots.b = resolveDirection({ ...mixerState.slots.b, [mixerField]: target.value });
        selectMixerTarget("b");
        mixerState.recipe = "custom";
      }
      updateAll({ save: true });
      return;
    }
    if (target.matches("[data-palette-review-theme]")) {
      const paletteId = state.fields.palette;
      if (!paletteId) return;
      const key = model.paletteReviewKey(paletteId, target.dataset.paletteReviewTheme, target.dataset.paletteReviewMode);
      state.reviewed[key] = target.checked;
      updateAll({ save: true });
      return;
    }
    if (target.matches("[data-symbol-review]")) {
      const symbolId = state.fields.symbol;
      if (!symbolId) return;
      const key = model.symbolReviewKey(symbolId, target.dataset.symbolReview);
      state.reviewed[key] = target.checked;
      updateAll({ save: true });
      return;
    }
    if (target.closest(".builder-section")) updateBuilders({ announce: true });
  });

  form.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches("textarea[name]")) {
      state.notes[target.name] = target.value;
      saveState();
      updateBrief();
    }
    if (target.closest(".builder-section")) updateBuilders({ announce: true });
  });

  document.querySelectorAll("[data-clear-field]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.clearField;
      delete state.fields[name];
      stagedDecisions.delete(name);
      form.querySelectorAll(`input[type="radio"][name="${name}"]`).forEach((input) => {
        input.checked = false;
      });
      updateAll({ save: true });
      showToast(`${name.replaceAll("_", " ")} left undecided.`);
    });
  });

  document.querySelectorAll("[data-fixture-control]").forEach((button) => {
    button.addEventListener("click", () => showToast("Visual fixture only. No request was sent."));
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-audition-palette]");
    if (!button) return;
    applyMixerField("palette", button.dataset.auditionPalette);
    mixer.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    document.getElementById("mixer-palette").focus({ preventScroll: true });
    showToast(`${button.dataset.auditionPalette.replaceAll("-", " ")} loaded as an audition; Polar Aurora remains locked.`);
  });

  document.querySelectorAll("[data-copy-output]").forEach((button) => {
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copyOutput).textContent;
      try {
        await navigator.clipboard.writeText(source);
        showToast("Generated fixture source copied.");
      } catch (_error) {
        showToast("Clipboard unavailable; select the generated source manually.");
      }
    });
  });

  document.getElementById("copy-brief").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(briefOutput.value);
      showToast("Markdown copied.");
    } catch (_error) {
      briefOutput.focus();
      briefOutput.select();
      showToast("Select and copy the highlighted Markdown.");
    }
  });

  document.getElementById("download-brief").addEventListener("click", () => {
    download("defrastudio-r01-refinement.md", "text/markdown;charset=utf-8", briefOutput.value);
  });

  document.getElementById("download-json").addEventListener("click", () => {
    const snapshot = normalizedStateSnapshot();
    download("defrastudio-r01-refinement.json", "application/json;charset=utf-8", `${JSON.stringify(snapshot, null, 2)}\n`);
  });

  document.querySelectorAll("[data-clear-draft]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!window.confirm("Restore the checked-in R01 maintainer selections and clear every local change, note, and optional visual review mark stored by this page?")) return;
      state = model.maintainerBaselineState();
      state.fields.palette = lockedPaletteId;
      state.fields.symbol = lockedSymbolId;
      state.fields.brand_colorway = lockedBrandColorwayId;
      mixerState = {
        active: "a",
        editMode: "isolate",
        view: "wipe",
        viewport: narrowMixerQuery.matches ? "phone" : "wide",
        wipe: 50,
        recipe: "hybrid-parity",
        slots: {
          a: { ...visualDefault },
          b: { ...visualDefault, theme: "light" },
        },
      };
      mixerHistory = null;
      mixerDecisionContext = null;
      stagedDecisions.clear();
      mixerViewportExplicit = false;
      mixer.dataset.rack = "open";
      syncMixerRackAccessibility();
      form.reset();
      applyStateToForm();
      let storageCleared = true;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem("defrastudio.r01.spectral.v1");
      } catch (_error) {
        storageCleared = false;
      }
      updateBuilders();
      updateAll();
      setStorageStatus(storageCleared ? "Maintainer baseline restored" : "Baseline restored in memory; browser storage unavailable", storageCleared);
      showToast(storageCleared
        ? "R01 maintainer baseline restored; visual acceptance remains 8/8, optional local review marks are cleared, and canonical technical evidence remains 0/8."
        : "Baseline restored in this view, but browser storage could not be changed.");
    });
  });
})();
