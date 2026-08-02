(function () {
  "use strict";

  const candidateButtons = Array.from(
    document.querySelectorAll("[data-candidate-target]")
  );
  const themeButtons = Array.from(
    document.querySelectorAll("[data-theme-target]")
  );
  const candidates = Array.from(document.querySelectorAll("[data-candidate]"));
  const announcer = document.querySelector("#lab-announcer");
  const skipLink = document.querySelector(".skip-link");
  const toast = document.querySelector(".prototype-toast");

  let activeCandidate = "a";
  let activeTheme = "light";
  let toastTimer = 0;
  let connectorFrame = 0;

  const connectorPairs = [
    [".row-anchor", ".a-inspector"],
    [".b-datum", ".b-inspector"],
    [".c-proof-terminal", ".c-proof-margin"],
  ];

  function syncEvidenceConnectors() {
    connectorFrame = 0;
    connectorPairs.forEach(([markerSelector, inspectorSelector]) => {
      const marker = document.querySelector(markerSelector);
      const inspector = document.querySelector(inspectorSelector);
      if (!marker || !inspector) return;
      inspector.style.removeProperty("--evidence-link-y");
      if (!marker.getClientRects().length || !inspector.getClientRects().length) return;
      const markerRect = marker.getBoundingClientRect();
      const inspectorRect = inspector.getBoundingClientRect();
      const y = markerRect.top + markerRect.height / 2 - inspectorRect.top + inspector.scrollTop;
      inspector.style.setProperty("--evidence-link-y", `${Math.max(0, Math.round(y))}px`);
    });
  }

  function requestConnectorSync() {
    window.cancelAnimationFrame(connectorFrame);
    connectorFrame = window.requestAnimationFrame(syncEvidenceConnectors);
  }

  function parseHash() {
    const match = window.location.hash.match(/^#([abc])-(light|dark)$/);
    if (!match) return null;
    return { candidate: match[1], theme: match[2] };
  }

  function writeHash() {
    const nextHash = `#${activeCandidate}-${activeTheme}`;
    if (window.location.hash === nextHash) return;
    window.history.replaceState(null, "", nextHash);
  }

  function setCandidate(candidate, announce) {
    if (!/^[abc]$/.test(candidate)) return;
    activeCandidate = candidate;

    candidates.forEach((panel) => {
      const active = panel.dataset.candidate === candidate;
      panel.hidden = !active;
    });

    candidateButtons.forEach((button) => {
      const active = button.dataset.candidateTarget === candidate;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });

    const activePanel = document.querySelector(`[data-candidate="${candidate}"]`);
    if (skipLink && activePanel) skipLink.href = `#${activePanel.id}`;

    if (announce && announcer) {
      const selected = candidateButtons.find(
        (button) => button.dataset.candidateTarget === candidate
      );
      announcer.textContent = `${selected ? selected.textContent.trim() : candidate} selected.`;
    }

    writeHash();
    requestConnectorSync();
  }

  function setTheme(theme, announce) {
    if (!/^(light|dark)$/.test(theme)) return;
    activeTheme = theme;
    document.documentElement.dataset.theme = theme;

    themeButtons.forEach((button) => {
      const active = button.dataset.themeTarget === theme;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (announce && announcer) {
      announcer.textContent = `${theme} theme selected.`;
    }

    writeHash();
    requestConnectorSync();
  }

  candidateButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      setCandidate(button.dataset.candidateTarget, true);
    });

    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();

      let nextIndex = index;
      if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + candidateButtons.length) % candidateButtons.length;
      } else if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % candidateButtons.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = candidateButtons.length - 1;
      }

      const nextButton = candidateButtons[nextIndex];
      setCandidate(nextButton.dataset.candidateTarget, true);
      nextButton.focus();
    });
  });

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(button.dataset.themeTarget, true);
    });
  });

  const popover = document.querySelector("#context-help");
  const helpTitle = document.querySelector("#help-title");
  const helpCopy = document.querySelector("#help-copy");
  const helpLink = document.querySelector("#help-link");
  const helpClose = document.querySelector(".help-close");
  const helpTriggers = Array.from(document.querySelectorAll(".help-mark[data-help]"));

  let activeHelpTrigger = null;
  let helpPinned = false;
  let helpTimer = 0;

  function clearHelpTimer() {
    window.clearTimeout(helpTimer);
    helpTimer = 0;
  }

  function positionHelp(trigger) {
    if (!popover || popover.hidden || window.innerWidth <= 720) return;
    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const gutter = 10;
    const maxLeft = window.innerWidth - popoverRect.width - gutter;
    const left = Math.max(gutter, Math.min(triggerRect.left, maxLeft));
    const fitsBelow = triggerRect.bottom + gutter + popoverRect.height <= window.innerHeight;
    const top = fitsBelow
      ? triggerRect.bottom + gutter
      : Math.max(gutter, triggerRect.top - popoverRect.height - gutter);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function showHelp(trigger, pinned) {
    if (!popover || !helpTitle || !helpCopy || !helpLink) return;
    clearHelpTimer();

    if (activeHelpTrigger && activeHelpTrigger !== trigger) {
      activeHelpTrigger.setAttribute("aria-expanded", "false");
      activeHelpTrigger.removeAttribute("aria-describedby");
    }

    activeHelpTrigger = trigger;
    helpPinned = pinned;
    helpTitle.textContent = trigger.dataset.helpTitle || "Context help";
    helpCopy.textContent = trigger.dataset.help || "";
    helpLink.href = trigger.dataset.helpLink || "../STUDIO.md";
    popover.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-describedby", "help-copy");
    window.requestAnimationFrame(() => positionHelp(trigger));
  }

  function hideHelp(restoreFocus) {
    clearHelpTimer();
    if (!popover || popover.hidden) return;
    const previous = activeHelpTrigger;
    popover.hidden = true;
    popover.style.left = "";
    popover.style.top = "";
    helpPinned = false;
    if (previous) {
      previous.setAttribute("aria-expanded", "false");
      previous.removeAttribute("aria-describedby");
    }
    activeHelpTrigger = null;
    if (restoreFocus && previous) previous.focus();
  }

  function scheduleHelpClose() {
    clearHelpTimer();
    helpTimer = window.setTimeout(() => {
      if (!helpPinned && popover && !popover.matches(":hover") && !popover.contains(document.activeElement)) {
        hideHelp(false);
      }
    }, 110);
  }

  helpTriggers.forEach((trigger) => {
    trigger.setAttribute("aria-controls", "context-help");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("mouseenter", () => showHelp(trigger, false));
    trigger.addEventListener("mouseleave", scheduleHelpClose);
    trigger.addEventListener("focus", () => showHelp(trigger, false));
    trigger.addEventListener("blur", scheduleHelpClose);
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const wasPinned = activeHelpTrigger === trigger && helpPinned;
      if (wasPinned) {
        hideHelp(true);
      } else {
        showHelp(trigger, true);
        window.requestAnimationFrame(() => {
          if (helpClose) helpClose.focus();
        });
      }
    });
  });

  if (popover) {
    popover.addEventListener("mouseenter", clearHelpTimer);
    popover.addEventListener("mouseleave", scheduleHelpClose);
    popover.addEventListener("click", (event) => event.stopPropagation());
  }

  if (helpClose) {
    helpClose.addEventListener("click", () => hideHelp(true));
  }

  document.addEventListener("click", () => {
    if (helpPinned) hideHelp(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && popover && !popover.hidden) {
      event.preventDefault();
      hideHelp(true);
    }
  });

  window.addEventListener("resize", () => {
    if (activeHelpTrigger) positionHelp(activeHelpTrigger);
    requestConnectorSync();
  });

  document
    .querySelectorAll(
      ".table-scroll, .b-table-wrap, .c-sheet, .a-inspector, .b-inspector, .c-proof-margin"
    )
    .forEach((scroller) => {
      scroller.addEventListener("scroll", requestConnectorSync, { passive: true });
    });

  if ("ResizeObserver" in window) {
    const connectorObserver = new ResizeObserver(requestConnectorSync);
    candidates.forEach((candidate) => connectorObserver.observe(candidate));
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(requestConnectorSync);
  }

  function showPrototypeToast() {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  document.querySelectorAll(".demo-action").forEach((button) => {
    button.addEventListener("click", showPrototypeToast);
  });

  const initial = parseHash();
  if (initial) {
    activeCandidate = initial.candidate;
    activeTheme = initial.theme;
  }
  setTheme(activeTheme, false);
  setCandidate(activeCandidate, false);
})();
