(function () {
  "use strict";

  const model = window.DefraStudioRefinementModel;
  if (!model) return;

  const STORAGE_KEY = "defrastudio.r01.spectral.v2";
  const form = document.getElementById("refinement-form");
  const paletteGrid = document.getElementById("palette-grid");
  const symbolGrid = document.getElementById("symbol-grid");
  const studioPreview = document.getElementById("studio-preview");
  const workbenchStage = document.getElementById("workbench-stage");
  const previewSymbol = document.getElementById("preview-symbol");
  const briefOutput = document.getElementById("brief-output");
  const paletteStress = document.getElementById("palette-stress");
  const helpTooltip = document.getElementById("help-tooltip");
  const toast = document.getElementById("toast");
  let previewTheme = "dark";
  let previewViewport = "wide";
  let state = loadState();

  function loadState() {
    try {
      return model.normalizeState(JSON.parse(window.localStorage.getItem(STORAGE_KEY)));
    } catch (_error) {
      return model.blankState();
    }
  }

  function saveState() {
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
    target.querySelector("span").textContent = message;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function symbolSvg(id, className = "") {
    const paths = {
      "causal-aperture": `
        <path d="M25 10H13v44h12M39 10l13 8v28l-13 8M24 32h16"></path>
        <circle cx="24" cy="32" r="3"></circle><circle cx="40" cy="32" r="3"></circle>`,
      "trace-rail": `
        <path d="M10 49h14V36h16V20h14M14 14h11M14 14v11"></path>
        <circle cx="24" cy="49" r="4"></circle><circle cx="40" cy="36" r="4"></circle><circle cx="54" cy="20" r="4"></circle>`,
      "studio-planes": `
        <path d="M10 16h17l7-6h18M10 32h15M39 32h15M10 48h17l7 6h18M27 16v10M27 38v10M39 16v10M39 38v10"></path>
        <circle cx="27" cy="32" r="3"></circle><circle cx="39" cy="32" r="3"></circle>`,
      "branch-lens": `
        <path d="M12 17v30h11M52 17v30H41M21 32h11M32 32l11-10M32 32l11 10"></path>
        <circle cx="21" cy="32" r="3"></circle><circle cx="43" cy="22" r="3"></circle><circle cx="43" cy="42" r="3"></circle>`,
      "signal-fold": `
        <path d="M12 15l15 9v25L12 40M52 15l-15 9v25l15-9M32 12v40"></path>
        <circle cx="32" cy="20" r="3"></circle><circle cx="32" cy="44" r="3"></circle>`,
      "atlas-raster": `
        <path d="M12 12h7v7h-7zM28.5 12h7v7h-7zM45 12h7v7h-7zM12 28.5h7v7h-7zM45 28.5h7v7h-7zM12 45h7v7h-7zM28.5 45h7v7h-7zM45 45h7v7h-7z"></path>
        <circle cx="32" cy="32" r="5"></circle>`,
    };
    return `<svg class="${escapeHtml(className)}" viewBox="0 0 64 64" aria-hidden="true">${paths[id] || paths["causal-aperture"]}</svg>`;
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
      <label class="palette-card${palette.recommended ? " recommended-choice" : ""}" data-palette-card="${palette.id}">
        <input type="radio" name="palette" value="${palette.id}" data-label="${escapeHtml(palette.name)} (${palette.index})">
        <span class="radio-mark" aria-hidden="true"></span>
        ${palette.recommended ? '<span class="recommendation">Suggested starting point</span>' : ""}
        <header><span>${palette.index}</span><div><strong>${escapeHtml(palette.name)}</strong><small>${escapeHtml(palette.mood)}</small></div></header>
        <div class="palette-pair">${paletteMiniature(palette, "dark")}${paletteMiniature(palette, "light")}</div>
        <p>${escapeHtml(palette.summary)}</p>
        <dl><div><dt>Best for</dt><dd>${escapeHtml(palette.bestFor)}</dd></div><div><dt>Watch</dt><dd>${escapeHtml(palette.risk)}</dd></div></dl>
        <div class="swatch-row" aria-label="${escapeHtml(palette.name)} data series">
          ${palette.dark.series.map((color) => `<i style="--swatch:${color}"></i>`).join("")}
        </div>
      </label>`;
    paletteGrid.innerHTML = families.map((family) => `
      <div class="palette-family-head" role="heading" aria-level="3"><span>${escapeHtml(family.name)}</span><p>${escapeHtml(family.note)}</p></div>
      ${model.palettes.filter((palette) => palette.family === family.id).map(card).join("")}
    `).join("");
  }

  function renderSymbols() {
    symbolGrid.innerHTML = model.symbols.map((symbol) => `
      <label class="symbol-card${symbol.recommended ? " recommended-choice" : ""}" data-symbol-card="${symbol.id}">
        <input type="radio" name="symbol" value="${symbol.id}" data-label="${escapeHtml(symbol.name)} (${symbol.index})">
        <span class="radio-mark" aria-hidden="true"></span>
        ${symbol.recommended ? '<span class="recommendation">Suggested starting point</span>' : ""}
        <header><span>${symbol.index}</span><strong>${escapeHtml(symbol.name)}</strong></header>
        <div class="symbol-stage">
          <span class="symbol-large">${symbolSvg(symbol.id)}</span>
          <span class="symbol-lockup">${symbolSvg(symbol.id)}<b>DefraStudio</b><small>for DefraDB</small></span>
          <span class="symbol-sizes"><i>${symbolSvg(symbol.id)}</i><i>${symbolSvg(symbol.id)}</i><i>${symbolSvg(symbol.id)}</i></span>
        </div>
        <p>${escapeHtml(symbol.summary)}</p>
        <dl><div><dt>Meaning</dt><dd>${escapeHtml(symbol.meaning)}</dd></div><div><dt>Watch</dt><dd>${escapeHtml(symbol.risk)}</dd></div></dl>
      </label>`).join("");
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
    return model.palettes.find((palette) => palette.id === state.fields.palette) || model.palettes[0];
  }

  function selectedSymbol() {
    return model.symbols.find((symbol) => symbol.id === state.fields.symbol) || model.symbols[0];
  }

  function updatePreview() {
    const palette = selectedPalette();
    const tokens = palette[previewTheme];
    applyTokens(workbenchStage, tokens, previewTheme);
    applyTokens(studioPreview, tokens, previewTheme);
    applyTokens(paletteStress, tokens, previewTheme);
    studioPreview.dataset.theme = previewTheme;
    studioPreview.dataset.viewport = previewViewport;
    studioPreview.dataset.depth = state.fields.depth || "layered-instrument";
    studioPreview.dataset.typography = state.fields.typography || "lineage-balanced";
    studioPreview.dataset.motion = state.fields.motion_signature || "causal-trace";
    paletteStress.dataset.theme = previewTheme;
    previewSymbol.innerHTML = symbolSvg(selectedSymbol().id, "preview-mark-svg");
    document.getElementById("palette-stress-title").textContent = `${palette.index} ${palette.name}`;
    document.getElementById("preview-selection-state").textContent = state.fields.palette
      ? `${palette.index} ${palette.name} - selected / ${previewTheme}`
      : `${palette.index} preview default - not selected / ${previewTheme}`;
    document.querySelectorAll("[data-theme-preview]").forEach((button) => {
      const active = button.dataset.themePreview === previewTheme;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-viewport-preview]").forEach((button) => {
      const active = button.dataset.viewportPreview === previewViewport;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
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
    document.getElementById("review-label").textContent = `${reviewed} of ${expected.length || 8} selected checks`;
    document.getElementById("progress-fill").style.width = `${(count / total) * 100}%`;

    document.querySelectorAll("[data-progress-for]").forEach((target) => {
      const field = target.dataset.progressFor;
      target.textContent = state.fields[field] ? "Set" : "Open";
      target.classList.toggle("is-set", Boolean(state.fields[field]));
    });

    const readiness = document.getElementById("export-readiness");
    readiness.querySelector("span").textContent = `${count}/${total}`;
    const copy = readiness.querySelector("p");
    if (count === total) {
      copy.innerHTML = "<strong>All requested choices are answered.</strong> This remains refinement feedback, not production approval.";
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
  renderSymbols();
  wireHelpTooltips();
  addClearChoiceButtons();
  applyStateToForm();
  updateBuilders();
  updateAll();

  form.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("input[type=radio][name]")) {
      state.fields[target.name] = target.value;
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

  document.querySelectorAll("[data-theme-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      previewTheme = button.dataset.themePreview;
      updatePreview();
    });
  });

  document.querySelectorAll("[data-viewport-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      previewViewport = button.dataset.viewportPreview;
      updatePreview();
    });
  });

  document.getElementById("preview-density").addEventListener("input", (event) => {
    studioPreview.dataset.density = event.target.value;
    document.getElementById("density-output").value = event.target.value;
  });

  document.querySelectorAll("[data-clear-field]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.clearField;
      delete state.fields[name];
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
    download("defrastudio-r01-refinement.json", "application/json;charset=utf-8", `${JSON.stringify(state, null, 2)}\n`);
  });

  document.querySelectorAll("[data-clear-draft]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!window.confirm("Clear every R01 choice, note, and review check stored by this page?")) return;
      state = model.blankState();
      form.reset();
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("defrastudio.r01.spectral.v1");
      updateBuilders();
      updateAll();
      setStorageStatus("Local draft cleared", true);
      showToast("R01 local draft cleared.");
    });
  });
})();
