(function () {
  "use strict";

  const ReviewModel = window.DefraStudioReviewModel;
  if (!ReviewModel) throw new Error("DefraStudio review model did not load");

  const STORAGE_KEY = "defrastudio.r00-review.v1";
  const SCHEMA_VERSION = 1;
  const VISUAL_LAB_REVISION = "530c211";
  const DEFRADB_REVISION = "30498038191bd9c4a46e44cfd6a5f25f6ba92c51";
  const REQUIRED_DECISIONS = [
    { name: "brand", id: "D-R00-1", label: "Brand relationship", section: "brand", notes: "brand_notes" },
    { name: "direction", id: "D-R00-2", label: "Visual direction", section: "direction" },
    { name: "typography", id: "TYPE", label: "Typography", section: "typography", notes: "typography_notes" },
    { name: "density", id: "DENSITY", label: "Default density", section: "density", notes: "density_notes" },
    { name: "motion", id: "MOTION", label: "Motion intensity", section: "motion", notes: "motion_notes" },
    { name: "source", id: "D-R00-3", label: "Source strategy", section: "source", notes: "source_notes" },
    { name: "runtime", id: "D-R00-4", label: "Node lifecycle boundary", section: "runtime", notes: "runtime_notes" },
  ];
  const DIRECTION_BASELINES = {
    a: { direction: "a", typography: "balanced", density: "7", motion: "5" },
    b: { direction: "b", typography: "instrument", density: "9", motion: "3" },
    c: { direction: "c", typography: "editorial", density: "6", motion: "6" },
  };
  const RECOMMENDED_BASELINE = {
    brand: "endorsed",
    direction: "a",
    typography: "balanced",
    density: "7",
    motion: "5",
    source: "clean-room",
    runtime: "three-tier",
  };
  const PREVIEW_DIMENSIONS = {
    wide: { width: 1440, height: 900 },
    phone: { width: 360, height: 800 },
  };

  const form = document.querySelector("#decision-form");
  const directionSection = document.querySelector("#direction");
  const previewModeButtons = Array.from(document.querySelectorAll("[data-preview-mode]"));
  const previewViewports = Array.from(document.querySelectorAll(".preview-viewport"));
  const reviewChecks = Array.from(document.querySelectorAll("[data-review-candidate]"));
  const summaryOutput = document.querySelector("#decision-summary");
  const printSummary = document.querySelector("#print-summary");
  const storageStatus = document.querySelector("#storage-status");
  const progressNumber = document.querySelector("#progress-number");
  const progressLabel = document.querySelector("#progress-label");
  const previewProgress = document.querySelector("#preview-progress");
  const progressFill = document.querySelector("#progress-fill");
  const mobileProgress = document.querySelector("#mobile-progress");
  const summaryState = document.querySelector("#summary-state");
  const summaryDetail = document.querySelector("#summary-detail");
  const toast = document.querySelector("#status-toast");

  let previewMode = "wide";
  let toastTimer = 0;
  let saveTimer = 0;
  let storageWarning = "";
  let storageAvailable = true;
  let state = blankState();

  function blankState() {
    return ReviewModel.blankState(VISUAL_LAB_REVISION, SCHEMA_VERSION);
  }

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function setStorageStatus(status, message) {
    if (!storageStatus) return;
    storageStatus.dataset.storage = status;
    const copy = storageStatus.querySelector("span");
    if (copy) copy.textContent = message;
  }

  function safeLoad() {
    let raw = "";
    try {
      raw = window.localStorage.getItem(STORAGE_KEY) || "";
    } catch (error) {
      storageAvailable = false;
      storageWarning = "Local draft storage is unavailable. This page still works, but changes will not persist unless exported.";
      return blankState();
    }
    if (!raw) return blankState();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      storageWarning = "A corrupt local review draft was discarded; a new local draft is ready.";
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (removeError) { /* a later save will report a persistent failure */ }
      return blankState();
    }

    const restored = ReviewModel.restoreState(parsed, VISUAL_LAB_REVISION, SCHEMA_VERSION);
    if (restored.incompatible) {
      storageWarning = "The previous local review used an incompatible format, so a new draft was opened.";
      return restored.state;
    }
    if (restored.reviewInvalidated && Object.values(parsed.reviewed || {}).some(Boolean)) {
      storageWarning = "The visual lab changed, so prior preview review checks were cleared. Your decisions and notes were preserved.";
    }
    return restored.state;
  }

  function persistNow() {
    window.clearTimeout(saveTimer);
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageAvailable = true;
      setStorageStatus("saved", "Saved in this browser");
    } catch (error) {
      storageAvailable = false;
      storageWarning = "Local draft storage is unavailable. Copy or download the brief before leaving this page.";
      setStorageStatus("unavailable", "Local save unavailable · export now");
      showToast(storageWarning);
    }
  }

  function safeSave() {
    window.clearTimeout(saveTimer);
    if (!storageAvailable) return;
    setStorageStatus("saving", "Saving local draft…");
    saveTimer = window.setTimeout(persistNow, 90);
  }

  function restoreForm() {
    Array.from(form.elements).forEach((control) => {
      if (!control.name || control === summaryOutput) return;
      const stored = state.fields[control.name];
      if (control.type === "radio") {
        control.checked = stored === control.value;
      } else if (control.type === "checkbox") {
        if (control.name === "companion_os") {
          control.checked = Array.isArray(stored) && stored.includes(control.value);
        } else {
          control.checked = Boolean(stored);
        }
      } else if (typeof stored === "string") {
        control.value = stored;
      }
    });
  }

  function captureFields() {
    const fields = {};
    Array.from(form.elements).forEach((control) => {
      if (!control.name || control === summaryOutput || control.matches("[data-review-candidate]")) return;
      if (control.type === "radio") {
        if (control.checked) fields[control.name] = control.value;
      } else if (control.type === "checkbox") {
        if (control.name === "companion_os") {
          if (!fields[control.name]) fields[control.name] = [];
          if (control.checked) fields[control.name].push(control.value);
        } else {
          fields[control.name] = control.checked;
        }
      } else if (control.type !== "button") {
        fields[control.name] = control.value;
      }
    });
    state.fields = fields;
    state.updatedAt = new Date().toISOString();
  }

  function selectedControl(name) {
    return form.querySelector(`[name="${name}"]:checked`);
  }

  function selectedLabel(name) {
    const control = selectedControl(name);
    return control ? control.dataset.label || control.value : "Undecided";
  }

  function decisionIsComplete(name) {
    return ReviewModel.decisionIsComplete(currentDecisionFields(), name);
  }

  function currentDecisionFields() {
    const fields = {
      hybrid_name: form.elements.hybrid_name.value,
      runtime_custom: form.elements.runtime_custom.value,
    };
    REQUIRED_DECISIONS.forEach((decision) => {
      const selected = selectedControl(decision.name);
      if (selected) fields[decision.name] = selected.value;
    });
    return fields;
  }

  function setRadio(name, value) {
    const control = form.querySelector(`[name="${name}"][value="${value}"]`);
    if (control) control.checked = true;
  }

  function hasRequiredChoices() {
    return REQUIRED_DECISIONS.some((decision) => Boolean(selectedControl(decision.name)));
  }

  function invalidateApproval() {
    if (!form.elements.finalize.checked) return false;
    form.elements.finalize.checked = false;
    return true;
  }

  function applyChoices(choices, label) {
    const willReplace = Object.entries(choices).some(([name, value]) => {
      const current = selectedControl(name);
      return current && current.value !== value;
    });
    if (willReplace && !window.confirm(`${label} will replace some current selections. Continue?`)) return;
    invalidateApproval();
    Object.entries(choices).forEach(([name, value]) => setRadio(name, value));
    syncState(`${label} applied. You can still change every choice independently.`);
  }

  function syncSelectedStyles() {
    document.querySelectorAll(".choice").forEach((choice) => {
      const radio = choice.querySelector('input[type="radio"]');
      choice.classList.toggle("is-selected", Boolean(radio && radio.checked));
    });
    document.querySelectorAll("[data-direction-card]").forEach((card) => {
      const radio = card.querySelector('input[name="direction"]');
      card.classList.toggle("is-selected", Boolean(radio && radio.checked));
    });
  }

  function reviewKey(candidate, theme, mode) {
    return ReviewModel.reviewKey(candidate, theme, mode);
  }

  function countReviewed() {
    return ReviewModel.countReviewed(state.reviewed);
  }

  function syncReviewChecks() {
    reviewChecks.forEach((control) => {
      const candidate = control.dataset.reviewCandidate;
      const theme = control.dataset.reviewTheme;
      const key = reviewKey(candidate, theme, previewMode);
      control.checked = Boolean(state.reviewed[key]);
      const copy = control.parentElement.querySelector("span");
      if (copy) copy.textContent = `Mark ${theme} / ${previewMode} reviewed`;
      control.setAttribute("aria-label", `Mark ${candidate.toUpperCase()} ${theme} theme at ${previewMode} viewport reviewed`);
    });
  }

  function setPreviewMode(mode) {
    if (!PREVIEW_DIMENSIONS[mode]) return;
    previewMode = mode;
    directionSection.dataset.previewMode = mode;
    previewModeButtons.forEach((button) => {
      const active = button.dataset.previewMode === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    syncReviewChecks();
    window.requestAnimationFrame(resizePreviews);
  }

  function resizePreviews() {
    const dimensions = PREVIEW_DIMENSIONS[previewMode];
    previewViewports.forEach((viewport) => {
      const iframe = viewport.querySelector("iframe");
      if (!iframe) return;
      const availableWidth = viewport.clientWidth;
      if (!availableWidth) return;
      const scale = Math.min(1, availableWidth / dimensions.width);
      const frameChrome = viewport.offsetHeight - viewport.clientHeight;
      iframe.style.width = `${dimensions.width}px`;
      iframe.style.height = `${dimensions.height}px`;
      iframe.style.transform = `scale(${scale})`;
      viewport.style.height = `${Math.round(dimensions.height * scale) + frameChrome}px`;
      viewport.dataset.viewport = previewMode;
    });
  }

  function quoteNote(value) {
    const trimmed = (value || "").trim();
    if (!trimmed) return "> No additional rationale supplied.";
    return trimmed.split(/\r?\n/).map((line) => `> ${line || " "}`).join("\n");
  }

  function inlineText(value) {
    return (value || "").trim().replace(/\s+/g, " ");
  }

  function optionalLine(name, fallback) {
    const control = selectedControl(name);
    return control ? control.dataset.label || control.value : fallback;
  }

  function buildSummary() {
    const approved = Boolean(form.elements.finalize.checked);
    const { complete, unresolved, reviewedCount, previewRemaining } = ReviewModel.gateStatus(
      currentDecisionFields(),
      state.reviewed,
      approved
    );
    const finalStatus = approved && unresolved === 0 && previewRemaining === 0
      ? "FINAL — approved to lock R01"
      : approved
        ? `DRAFT — approval held; ${unresolved} required decision${unresolved === 1 ? "" : "s"} and ${previewRemaining} visual check${previewRemaining === 1 ? "" : "s"} remain`
        : "DRAFT — feedback only; another review may follow";
    const updated = state.updatedAt || new Date().toISOString();
    const lines = [
      "# DefraStudio R00 decision brief",
      "",
      `- Status: **${finalStatus}**`,
      `- Required decisions: **${complete}/7 complete**`,
      `- Visual review checks: **${reviewedCount}/12 complete**`,
      `- Updated: ${updated}`,
      "",
      "## Required decisions",
      "",
    ];

    REQUIRED_DECISIONS.forEach((decision, index) => {
      let label = selectedLabel(decision.name);
      if (decision.name === "direction" && selectedControl("direction")?.value === "hybrid") {
        const recipe = inlineText(form.elements.hybrid_name.value);
        label = recipe ? `Named hybrid — ${recipe}` : "Named hybrid — recipe still required";
      }
      if (decision.name === "runtime" && selectedControl("runtime")?.value === "custom") {
        const boundary = inlineText(form.elements.runtime_custom.value);
        label = boundary ? `Different boundary — ${boundary}` : "Different boundary — description still required";
      }
      lines.push(`${index + 1}. **[${decision.id}] ${decision.label}:** ${label}`);
      if (decision.notes) {
        lines.push(quoteNote(form.elements[decision.notes]?.value));
      }
      lines.push("");
    });

    lines.push("## Direction feedback", "");
    for (const candidate of ["a", "b", "c"]) {
      lines.push(`### ${candidate.toUpperCase()}`, "", quoteNote(form.elements[`direction_${candidate}_notes`].value), "");
    }

    lines.push("## Explicit visual review record", "");
    for (const candidate of ["a", "b", "c"]) {
      for (const theme of ["light", "dark"]) {
        for (const mode of ["wide", "phone"]) {
          const checked = Boolean(state.reviewed[reviewKey(candidate, theme, mode)]);
          lines.push(`- [${checked ? "x" : " "}] ${candidate.toUpperCase()} / ${theme} / ${mode} (${mode === "wide" ? "1440px" : "360px"})`);
        }
      }
    }

    const operatingSystems = Array.isArray(state.fields.companion_os) && state.fields.companion_os.length
      ? state.fields.companion_os.join(", ")
      : "Undecided";
    lines.push(
      "",
      "## Optional engineering and privacy follow-ups",
      "",
      `- Query draft privacy: ${optionalLine("draft_privacy", "Undecided")}`,
      `- First companion platforms: ${operatingSystems}`,
      `- Workspace package manager: ${optionalLine("package_manager", "Undecided")}`,
      "",
      quoteNote(form.elements.engineering_notes.value),
      "",
      "## Overall feedback",
      "",
      quoteNote(form.elements.overall_notes.value),
      "",
      "## Review provenance",
      "",
      "- Decision surface: R00 local decision prototype; not production UI.",
      `- Visual lab revision: ${VISUAL_LAB_REVISION}.`,
      `- Audited DefraDB revision: ${DEFRADB_REVISION}.`,
      "- Preview values are illustrative fixtures; no node is connected and no request is sent.",
      "- Marks, fonts, assets and tokens remain provisional until R01 locks provenance and licenses.",
      storageAvailable
        ? "- Draft data was stored only in this browser until explicitly copied or downloaded."
        : "- Local draft storage was unavailable; this export is the durable review record.",
      ""
    );
    return { text: lines.join("\n"), complete, unresolved, reviewedCount, previewRemaining, approved, finalStatus };
  }

  function updateProgress(summary) {
    const percent = (summary.complete / REQUIRED_DECISIONS.length) * 100;
    progressNumber.textContent = `${summary.complete}/7`;
    progressLabel.textContent = summary.unresolved === 0
      ? "Required choices complete"
      : `${summary.unresolved} decision${summary.unresolved === 1 ? "" : "s"} still open`;
    progressFill.style.width = `${percent}%`;
    mobileProgress.textContent = `${summary.complete}/7 decisions`;
    const reviewedCount = countReviewed();
    previewProgress.textContent = `${reviewedCount}/12 preview checks`;

    REQUIRED_DECISIONS.forEach((decision) => {
      const complete = decisionIsComplete(decision.name);
      document.querySelectorAll(`[data-nav-for="${decision.name}"]`).forEach((link) => {
        link.classList.toggle("is-complete", complete);
        const status = link.querySelector("i");
        if (status) status.textContent = complete ? "Selected" : "Open";
      });
    });

    if (summary.approved && summary.unresolved === 0 && summary.previewRemaining === 0) {
      summaryState.textContent = "Ready to lock R01";
      summaryDetail.textContent = "Explicit approval recorded";
    } else if (summary.approved) {
      summaryState.textContent = "Approval held";
      summaryDetail.textContent = `${summary.unresolved} decisions / ${summary.previewRemaining} visual checks remain`;
    } else {
      summaryState.textContent = "Draft feedback";
      summaryDetail.textContent = summary.unresolved
        ? `${summary.unresolved} required decision${summary.unresolved === 1 ? "" : "s"} unresolved`
        : summary.previewRemaining
          ? `All choices recorded; ${summary.previewRemaining} visual check${summary.previewRemaining === 1 ? "" : "s"} remain`
          : "All choices and visual checks recorded; final approval unchecked";
    }
  }

  function renderSummary(summary) {
    summaryOutput.value = summary.text;
    if (printSummary) printSummary.textContent = summary.text;
  }

  function syncState(announcement) {
    captureFields();
    syncSelectedStyles();
    const summary = buildSummary();
    renderSummary(summary);
    updateProgress(summary);
    safeSave();
    if (announcement) showToast(announcement);
  }

  function downloadFile(contents, type, filename) {
    const blob = new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function prepareExport() {
    captureFields();
    persistNow();
    const summary = buildSummary();
    renderSummary(summary);
    updateProgress(summary);
    return summary;
  }

  async function copySummary() {
    prepareExport();
    const text = summaryOutput.value;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
      showToast("Markdown brief copied. Paste it into the conversation when ready.");
    } catch (error) {
      summaryOutput.focus();
      summaryOutput.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (copyError) {
        copied = false;
      }
      showToast(copied
        ? "Markdown brief copied with the compatibility fallback."
        : "Clipboard permission was denied. The complete brief is selected for manual copy.");
    }
  }

  form.addEventListener("input", (event) => {
    if (event.target.matches("[data-review-candidate]")) return;
    const approvalCleared = event.target.name !== "finalize" && invalidateApproval();
    syncState(approvalCleared ? "Final approval was cleared because the decision brief changed." : undefined);
  });

  form.addEventListener("change", (event) => {
    if (event.target.matches("[data-review-candidate]")) {
      const approvalCleared = invalidateApproval();
      captureFields();
      const candidate = event.target.dataset.reviewCandidate;
      const theme = event.target.dataset.reviewTheme;
      state.reviewed[reviewKey(candidate, theme, previewMode)] = event.target.checked;
      state.updatedAt = new Date().toISOString();
      const summary = buildSummary();
      renderSummary(summary);
      updateProgress(summary);
      safeSave();
      if (approvalCleared) showToast("Final approval was cleared because the visual review record changed.");
      return;
    }
    syncState();
  });

  previewModeButtons.forEach((button) => {
    button.addEventListener("click", () => setPreviewMode(button.dataset.previewMode));
  });

  document.querySelectorAll("[data-apply-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      const candidate = button.dataset.applyDirection;
      applyChoices(DIRECTION_BASELINES[candidate], `Direction ${candidate.toUpperCase()} baseline`);
    });
  });

  document.querySelectorAll("[data-clear-decision]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.clearDecision;
      const selected = selectedControl(name);
      if (selected) selected.checked = false;
      invalidateApproval();
      syncState(`${name.charAt(0).toUpperCase()}${name.slice(1)} marked undecided; its notes were kept.`);
    });
  });

  document.querySelectorAll("#apply-recommendations").forEach((button) => {
    button.addEventListener("click", () => applyChoices(RECOMMENDED_BASELINE, "Recommended R00 baseline"));
  });

  document.querySelectorAll("[data-clear-draft]").forEach((button) => {
    button.addEventListener("click", () => {
      if ((hasRequiredChoices() || state.updatedAt) && !window.confirm("Clear every local choice, note and preview review check? This cannot be undone.")) return;
      form.reset();
      state = blankState();
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        storageAvailable = true;
        storageWarning = "";
      } catch (error) {
        storageAvailable = false;
        storageWarning = "Local storage could not be cleared, but the visible draft was reset.";
      }
      setPreviewMode(window.innerWidth <= 760 ? "phone" : "wide");
      syncSelectedStyles();
      const summary = buildSummary();
      renderSummary(summary);
      updateProgress(summary);
      setStorageStatus(storageAvailable ? "saved" : "unavailable", storageAvailable ? "Local draft cleared" : "Local save unavailable · export now");
      showToast(storageWarning || "Local review draft cleared.");
    });
  });

  document.querySelectorAll("[data-play-motion]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.closest(".motion-choice");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      choice.classList.remove("is-playing");
      void choice.offsetWidth;
      choice.classList.add("is-playing");
      button.textContent = "Replay sample";
      window.setTimeout(() => choice.classList.remove("is-playing"), reduced ? 600 : 900);
      if (reduced) showToast("Reduced-motion preference detected; the sample shows a static end-state emphasis.");
    });
  });

  document.querySelector("#copy-summary").addEventListener("click", copySummary);
  document.querySelector("#download-markdown").addEventListener("click", () => {
    prepareExport();
    downloadFile(summaryOutput.value, "text/markdown;charset=utf-8", "defrastudio-r00-decisions.md");
    showToast("Markdown decision brief downloaded.");
  });
  document.querySelector("#download-json").addEventListener("click", () => {
    prepareExport();
    const exportState = {
      schema: "defrastudio-r00-review",
      version: SCHEMA_VERSION,
      visualLabRevision: VISUAL_LAB_REVISION,
      defraDBRevision: DEFRADB_REVISION,
      exportedAt: new Date().toISOString(),
      ...state,
    };
    downloadFile(`${JSON.stringify(exportState, null, 2)}\n`, "application/json;charset=utf-8", "defrastudio-r00-decisions.json");
    showToast("JSON review state downloaded.");
  });
  document.querySelector("#print-review").addEventListener("click", () => {
    prepareExport();
    window.print();
  });

  const baselineReveal = document.querySelector("#baseline");
  if (baselineReveal) {
    baselineReveal.addEventListener("toggle", () => {
      document.body.dataset.showBaseline = String(baselineReveal.open);
    });
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => resizePreviews());
    previewViewports.forEach((viewport) => observer.observe(viewport));
  } else {
    window.addEventListener("resize", resizePreviews, { passive: true });
  }
  window.addEventListener("pagehide", persistNow);

  state = safeLoad();
  restoreForm();
  setStorageStatus(
    storageAvailable ? (state.updatedAt ? "saved" : "ready") : "unavailable",
    storageAvailable ? (state.updatedAt ? "Draft restored in this browser" : "Local draft ready") : "Local save unavailable · export now"
  );
  setPreviewMode(window.innerWidth <= 760 ? "phone" : "wide");
  syncSelectedStyles();
  const initialSummary = buildSummary();
  renderSummary(initialSummary);
  updateProgress(initialSummary);
  window.requestAnimationFrame(resizePreviews);
  if (storageWarning) window.setTimeout(() => showToast(storageWarning), 150);
})();
