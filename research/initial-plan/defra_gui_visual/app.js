const axisContent = {
  data: {
    kicker: "Layer 01",
    title: "Logical data state",
    body: "The value this node can currently materialize and return: fields, relations, view output, and soft-deleted state.",
    evidence: "Document result, selected fields, active filter, deleted marker",
    surface: "Data browser + document inspector",
    warning: "A missing row does not establish that the document does not exist.",
  },
  history: {
    kicker: "Layer 02",
    title: "Causal and verifiable history",
    body: "The immutable commit graph that produced the value: CIDs, parents, heads, CRDT deltas, causal height, signatures, and dependency completeness.",
    evidence: "Commit DAG, linked blocks, decoded delta, signature result",
    surface: "History & Verify + Why this value?",
    warning: "Causal height establishes ancestry—not wall-clock time.",
  },
  schema: {
    kicker: "Layer 03",
    title: "Schema and interpretation",
    body: "The collection version and locally available transformations under which this node interprets the document.",
    evidence: "Collection ID, version ID, active version, Lens path",
    surface: "Model + version lineage + migration preview",
    warning: "Shared schema meaning can coexist with different node-local indexes and Lenses.",
  },
  network: {
    kicker: "Layer 04",
    title: "Replica and network state",
    body: "The distinct mechanisms through which data may move: transport, passive interest, outbound replication, and one-shot synchronization.",
    evidence: "Peer state, topic interest, replicator direction, sync result",
    surface: "Network cockpit + collection × peer matrix",
    warning: "Connected does not mean replicated, authorized, or converged.",
  },
  authority: {
    kicker: "Layer 05",
    title: "Identity and authority",
    body: "The actor, document and node permissions, signature trust, and key availability that determine what can be seen or changed.",
    evidence: "Token claims, DAC/NAC decision, relationship trace, key state",
    surface: "Access Lab + protection inspector",
    warning: "Authorization and decryption are separate gates.",
  },
};

const diagnosticContent = {
  visibility: {
    count: "Check 01 of 07",
    question: "Is the query hiding soft-deleted state or applying a filter?",
    evidence: "Generated DQL, active filters, identity context, and the `showDeleted` state.",
    next: "Open the document browser with deleted-state visibility and inspect the exact request.",
    principle: "An empty result does not establish absence.",
    observability: "Observable now",
    state: "current",
  },
  authority: {
    count: "Check 02 of 07",
    question: "Is this actor permitted to read the document?",
    evidence: "Authentication status, policy resource, document relationships, and an authoritative decision trace.",
    next: "Open Access Lab as the active identity; do not infer denial from a filtered response.",
    principle: "No visibility and no existence are intentionally indistinguishable without permission.",
    observability: "Needs P0 API",
    state: "gap",
  },
  presence: {
    count: "Check 03 of 07",
    question: "Are the expected blocks and current heads present on this node?",
    evidence: "DocID, selected CIDs, head set, reachable block count, and missing dependencies.",
    next: "Open History & Verify, then locate the first missing link or unexpected head.",
    principle: "Materialized state and block availability are related but not identical.",
    observability: "Partially observable",
    state: "partial",
  },
  movement: {
    count: "Check 04 of 07",
    question: "Which mechanism was supposed to move the data here?",
    evidence: "Transport connection, topic interest, outbound replicator, or one-shot sync request.",
    next: "Open the peer edge—not just the peer node—and inspect direction, scope, and result.",
    principle: "Connected is not subscribed, replicated, authorized, or converged.",
    observability: "Config visible now",
    state: "partial",
  },
  schema: {
    count: "Check 05 of 07",
    question: "Does this node have the schema version and Lens needed to interpret it?",
    evidence: "Collection/version IDs, active version, placeholder state, and local migration path.",
    next: "Open version lineage and fetch or register the missing definition or transformation.",
    principle: "A block can be present before the node can present it in the active shape.",
    observability: "Observable now",
    state: "current",
  },
  keys: {
    count: "Check 06 of 07",
    question: "Is ciphertext present while the decryption key is unavailable?",
    evidence: "Encryption link, node identity, key availability, and authorized key-request result.",
    next: "Inspect protection state separately from read authorization and data presence.",
    principle: "Ciphertext present, redacted by policy, and actual null are three different states.",
    observability: "Needs richer evidence",
    state: "gap",
  },
  merge: {
    count: "Check 07 of 07",
    question: "Did validation, merge, indexing, or another background action fail?",
    evidence: "Authorized merge events, action execution, index state, and the first causal error.",
    next: "Open Operations and the event trace, then follow the error back to its document or peer.",
    principle: "Show known failure, in progress, and unknown as distinct states.",
    observability: "Needs event stream",
    state: "gap",
  },
};

const phaseContent = {
  0: {
    kicker: "Phase 00 / Contracts and prototypes",
    title: "Agree on the truth model before drawing the product.",
    description: "Define versioned contracts, language, and signature workflows with real users.",
    items: [
      "Capability and identity contracts",
      "Frontend domain model",
      "History and topology prototypes",
      "Terminology and safety testing",
    ],
  },
  1: {
    kicker: "Phase 01 / Credible development studio",
    title: "Explorer becomes a serious daily tool.",
    description: "Ship the common workflows with DefraDB-aware language and persistent context.",
    items: [
      "Node, identity, and capability context",
      "Collection and document browser",
      "DQL workbench, subscriptions, and explain",
      "Indexes, P2P configuration, transactions, and actions",
    ],
  },
  2: {
    kicker: "Phase 02 / DefraDB differentiation",
    title: "Make causality and replication visible.",
    description: "Turn DefraDB's internal evidence into its most memorable product experience.",
    items: [
      "Document and collection causal DAG",
      "Why this value? CRDT explanation",
      "Signature verification and proof receipts",
      "Network topology, sync evidence, and diagnosis",
    ],
  },
  3: {
    kicker: "Phase 03 / Governance and evolution",
    title: "Let teams test authority and change safely.",
    description: "Add policy reasoning, schema lineage, Lens previews, and richer operations.",
    items: [
      "Policy studio and relationship explorer",
      "Authoritative access simulator",
      "Schema-version lineage and diff",
      "Lens and view pipeline diagnostics",
    ],
  },
  4: {
    kicker: "Phase 04 / Fleet and collaboration",
    title: "Scale from one trusted node to many.",
    description: "Only after the single-node mental model is proven, extend it across environments and teams.",
    items: [
      "Multi-node saved environments",
      "Remote head and proof comparison",
      "Shared diagnostics and alerts",
      "Optional desktop integration",
    ],
  },
};

const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const progressBar = document.querySelector("#reading-progress-bar");
const toast = document.querySelector(".toast");
const toastMessage = document.querySelector("#toast-message");
let toastTimer;

function readStoredTheme() {
  try {
    return window.localStorage.getItem("defra-gui-visual-theme");
  } catch {
    return null;
  }
}

function storeTheme(theme) {
  try {
    window.localStorage.setItem("defra-gui-visual-theme", theme);
  } catch {
    // The theme still works for this session when browser storage is unavailable.
  }
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle?.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  themeMeta?.setAttribute("content", isDark ? "#111923" : "#f4f1e8");
}

const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
applyTheme(readStoredTheme() || preferredTheme);

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  storeTheme(nextTheme);
});

function showToast(message) {
  if (!toast || !toastMessage) return;

  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

document.querySelectorAll("[data-toast]").forEach((button) => {
  button.addEventListener("click", () => showToast(button.dataset.toast || "Done"));
});

document.querySelectorAll(".commit-node").forEach((button) => {
  button.addEventListener("click", () => {
    const label = button.querySelector("strong")?.textContent || "Commit";
    const cid = button.querySelector("small")?.textContent || "";
    showToast(`${label} selected · ${cid}`);
  });
});

document.querySelector(".resolution-strip button")?.addEventListener("click", () => {
  showToast("Resolution rule opened in the commit inspector");
});

document.querySelectorAll(".mini-control").forEach((button) => {
  button.addEventListener("click", () => {
    button.parentElement?.querySelectorAll(".mini-control").forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });
    showToast(`${button.textContent.trim()} commit layer selected`);
  });
});

function configureRovingTabs(selector, onActivate) {
  const buttons = [...document.querySelectorAll(selector)];
  if (!buttons.length) return;

  function activate(button, moveFocus = false) {
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    onActivate(button);
    if (moveFocus) button.focus();
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => activate(button));
    button.addEventListener("keydown", (event) => {
      let targetIndex = index;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") targetIndex = (index + 1) % buttons.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") targetIndex = (index - 1 + buttons.length) % buttons.length;
      if (event.key === "Home") targetIndex = 0;
      if (event.key === "End") targetIndex = buttons.length - 1;

      if (targetIndex !== index) {
        event.preventDefault();
        activate(buttons[targetIndex], true);
      }
    });
  });
}

configureRovingTabs(".axis-button", (button) => {
  const key = button.dataset.axis;
  const content = axisContent[key];
  if (!content) return;

  const stage = document.querySelector(".axis-stage");
  if (stage) stage.dataset.activeAxis = key;

  document.querySelector("#axis-detail-kicker").textContent = content.kicker;
  document.querySelector("#axis-detail-title").textContent = content.title;
  document.querySelector("#axis-detail-body").textContent = content.body;
  document.querySelector("#axis-detail-evidence").textContent = content.evidence;
  document.querySelector("#axis-detail-surface").textContent = content.surface;
  document.querySelector("#axis-detail-warning").textContent = content.warning;
});

const initialAxis = document.querySelector(".axis-button.is-active");
if (initialAxis) {
  document.querySelector(".axis-stage").dataset.activeAxis = initialAxis.dataset.axis;
}

configureRovingTabs(".screen-tab", (button) => {
  const key = button.dataset.screen;
  const activePanel = document.querySelector(`[data-panel="${key}"]`);

  document.querySelectorAll(".studio-screen").forEach((panel) => {
    const active = panel === activePanel;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  });

  const screenTitle = button.textContent.replace(/\d+/g, "").trim();
  document.querySelector("#active-screen-title").textContent = screenTitle;
});

configureRovingTabs(".diagnostic-step", (button) => {
  const content = diagnosticContent[button.dataset.diagnostic];
  if (!content) return;

  document.querySelector("#diagnostic-count").textContent = content.count;
  document.querySelector("#diagnostic-question").textContent = content.question;
  document.querySelector("#diagnostic-evidence").textContent = content.evidence;
  document.querySelector("#diagnostic-next").textContent = content.next;
  document.querySelector("#diagnostic-principle").textContent = content.principle;

  const badge = document.querySelector(".evidence-badge");
  if (badge) {
    badge.classList.remove("is-current", "is-partial", "is-gap");
    badge.classList.add(`is-${content.state}`);
    badge.lastChild.textContent = ` ${content.observability}`;
  }
});

configureRovingTabs(".phase-button", (button) => {
  const content = phaseContent[button.dataset.phase];
  if (!content) return;

  document.querySelector("#phase-kicker").textContent = content.kicker;
  document.querySelector("#phase-title").textContent = content.title;
  document.querySelector("#phase-description").textContent = content.description;

  const list = document.querySelector("#phase-items");
  list.replaceChildren(
    ...content.items.map((item) => {
      const entry = document.createElement("li");
      entry.innerHTML = '<svg aria-hidden="true"><use href="#icon-check"></use></svg>';
      entry.append(document.createTextNode(item));
      return entry;
    }),
  );
});

const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
);

revealElements.forEach((element) => revealObserver.observe(element));

const navLinks = [...document.querySelectorAll(".site-nav a")];
const navTargets = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  },
  { rootMargin: "-18% 0px -66% 0px", threshold: [0.05, 0.2, 0.5] },
);

navTargets.forEach((section) => navObserver.observe(section));

let progressTicking = false;

function updateReadingProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  if (progressBar) progressBar.style.width = `${progress * 100}%`;
  progressTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (progressTicking) return;
    progressTicking = true;
    window.requestAnimationFrame(updateReadingProgress);
  },
  { passive: true },
);

window.addEventListener("resize", updateReadingProgress, { passive: true });
updateReadingProgress();
