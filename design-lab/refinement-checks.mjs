import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const model = require(join(here, "refinement-model.js"));
const decisionCatalog = require(join(here, "decision-catalog.js"));
const [indexHtml, html, css, js, modelSource, decisionCatalogSource, brandManifestSource] = await Promise.all([
  readFile(join(here, "index.html"), "utf8"),
  readFile(join(here, "refinement.html"), "utf8"),
  readFile(join(here, "refinement.css"), "utf8"),
  readFile(join(here, "refinement.js"), "utf8"),
  readFile(join(here, "refinement-model.js"), "utf8"),
  readFile(join(here, "decision-catalog.js"), "utf8"),
  readFile(join(here, "assets", "brand", "manifest.json"), "utf8"),
]);
const brandManifest = JSON.parse(brandManifestSource);

const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function balancedHtml(source) {
  const voidTags = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
  ]);
  const stack = [];
  const tags = source.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<\/?([a-z][a-z0-9-]*)\b[^>]*>/gi);
  for (const match of tags) {
    const full = match[0];
    const tag = match[1].toLowerCase();
    if (voidTags.has(tag) || full.endsWith("/>")) continue;
    if (full.startsWith("</")) {
      if (stack.pop() !== tag) return false;
    } else {
      stack.push(tag);
    }
  }
  return stack.length === 0;
}

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map((part) => Number.parseInt(part, 16) / 255);
  const linear = channels.map((channel) => channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function cssHexVariable(name) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"));
  return match ? match[1] : null;
}

function sha256(path) {
  return readFile(path).then((contents) => createHash("sha256").update(contents).digest("hex"));
}

function functionBody(source, name) {
  const signature = source.indexOf(`function ${name}`);
  if (signature === -1) return "";
  const opening = source.indexOf("{", signature);
  if (opening === -1) return "";
  let depth = 0;
  for (let index = opening; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(opening + 1, index);
    }
  }
  return "";
}

function radioOptionsByName(source) {
  const options = {};
  for (const match of source.matchAll(/<input\b[^>]*\btype="radio"[^>]*>/gi)) {
    const name = match[0].match(/\bname="([^"]+)"/i)?.[1];
    const value = match[0].match(/\bvalue="([^"]+)"/i)?.[1];
    if (!name || !value || name.startsWith("mixer_")) continue;
    (options[name] ||= []).push(value);
  }
  return options;
}

check(balancedHtml(indexHtml), "design-lab entry HTML element nesting is unbalanced");
check(balancedHtml(html), "refinement HTML element nesting is unbalanced");
check(
  (css.match(/{/g) || []).length === (css.match(/}/g) || []).length,
  "refinement CSS block braces are unbalanced"
);
check(!/[^\x09\x0a\x0d\x20-\x7e]/.test(`${indexHtml}${html}${css}${js}${modelSource}${decisionCatalogSource}`), "refinement source must remain ASCII");
check(indexHtml.includes('content="0; url=refinement.html"'), "the design-lab root must forward to the current R01 workshop");
check(indexHtml.includes('href="refinement.html"'), "the design-lab root needs a non-refresh workshop link");
check(!/<(?:script|link|img)[^>]+(?:src|href)="https?:/i.test(indexHtml), "design-lab entry must not load external assets");
check(!/<(?:script|link|img)[^>]+(?:src|href)="https?:/i.test(html), "refinement page must not load external assets");
for (const match of indexHtml.matchAll(/\b(src|href)="([^"]+)"/g)) {
  const reference = match[2];
  if (reference.startsWith("#")) continue;
  const path = decodeURIComponent(reference.split("#")[0]);
  check(existsSync(join(here, path)), `design-lab entry has a missing local reference: ${reference}`);
}
for (const match of html.matchAll(/\b(src|href|srcset)="([^"]+)"/g)) {
  const references = match[1] === "srcset"
    ? match[2].split(",").map((candidate) => candidate.trim().split(/\s+/)[0])
    : [match[2]];
  for (const reference of references) {
    if (reference.startsWith("#")) {
      const target = reference.slice(1);
      check(!target || html.includes(`id="${target}"`), `refinement page has a missing in-page target: ${reference}`);
      continue;
    }
    const path = decodeURIComponent(reference.split("#")[0]);
    check(existsSync(join(here, path)), `refinement page has a missing local reference: ${reference}`);
  }
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
check(ids.length === new Set(ids).size, "refinement page IDs must be unique");
check((html.match(/<h1\b/g) || []).length === 1, "the refinement page needs exactly one document-level h1");
check((html.match(/<main\b/g) || []).length === 1 && html.includes('<main id="primary-content" tabindex="-1">'), "the mixer and long-form review need one primary main landmark");
check(html.includes('<a class="skip-link" href="#decision-theater">'), "the skip link must enter the guided decision theater");
check(html.includes('<section class="decision-theater" id="decision-theater" data-group="visual" tabindex="-1"'), "the guided decision theater must accept programmatic skip-link focus");
check(!/tabindex="[1-9][0-9]*"/.test(html), "the refinement page must not use a positive tabindex");
for (const button of html.matchAll(/<button\b([^>]*)>/g)) {
  check(/\btype="button"/.test(button[1]), "every refinement button needs explicit type=button");
}
for (const image of html.matchAll(/<img\b([^>]*)>/g)) {
  check(/\balt="[^"]+"/.test(image[1]), "every refinement image needs meaningful alt text");
  check(/\bwidth="[0-9]+"/.test(image[1]) && /\bheight="[0-9]+"/.test(image[1]), "every refinement image needs intrinsic dimensions");
  check(/\bloading="lazy"/.test(image[1]) && /\bdecoding="async"/.test(image[1]), "below-fold refinement images need lazy loading and asynchronous decoding");
}

check(model.REVISION === "R01-SPECTRAL-06", "the accepted-baseline workshop state revision must be R01-SPECTRAL-06");
check(model.VERSION === 2, "the R06 accepted baseline must preserve version-2 draft compatibility");
check(model.palettes.length === 11, "R01 must preserve all eleven palette studies as audition evidence");
check(new Set(model.palettes.map((palette) => palette.id)).size === 11, "palette IDs must be unique");
check(new Set(model.palettes.map((palette) => palette.family)).size === 4, "eleven palettes must be staged into four comparison families");
check(model.palettes.some((palette) => palette.id === "polar-aurora"), "Polar Console and Aurora Current need a named hybrid palette");
check(model.palettes.find((palette) => palette.id === "polar-aurora").recommended === true, "Polar Aurora must remain the selected palette in the audition inventory");
check(model.palettes.filter((palette) => palette.recommended).length === 1, "R01 must have exactly one suggested palette starting point");
check(model.symbols.length === 6, "R01 must preserve six archived original mark studies");
check(new Set(model.symbols.map((symbol) => symbol.id)).size === 6, "symbol IDs must be unique");
check(model.requiredFields.length === 18, "R06 must retain exactly eighteen refinement choices");
check(new Set(model.requiredFields).size === model.requiredFields.length, "required choice names must be unique");
check(decisionCatalog.decisions.length === 18, "the guided decision catalog must cover all eighteen refinement choices");
check(JSON.stringify(decisionCatalog.groups.map((group) => group.id)) === JSON.stringify(["visual", "runtime-authority", "privacy-delivery"]), "the guided decision catalog must retain the three agreed groups");
check(JSON.stringify(decisionCatalog.groups.map((group) => decisionCatalog.listByGroup(group.id).length)) === JSON.stringify([7, 8, 3]), "guided decision groups must retain their 7/8/3 coverage");
check(JSON.stringify(decisionCatalog.decisions.map((decision) => decision.id).sort()) === JSON.stringify([...model.requiredFields].sort()), "guided decision coverage must match the model and exported brief");
for (const decision of decisionCatalog.decisions) {
  check(JSON.stringify(decision.options.map((option) => option.value)) === JSON.stringify(model.fieldOptions[decision.id]), `${decision.id} guided alternatives must match the model allowlist exactly`);
  check(decision.options.every((option) => option.whatChanges && option.tradeoff && option.neverChanges), `${decision.id} alternatives need change, trade-off, and invariant copy`);
}
check(html.includes('<span>18/18</span>') && html.includes("18 of 18 choices") && !html.includes("0 of 18 remaining choices"), "static progress copy must show the checked-in eighteen-choice maintainer baseline before JavaScript runs");
const domFieldOptions = radioOptionsByName(html);
check(Object.keys(model.fieldOptions).length === model.requiredFields.length, "every open field needs one model allowlist");
for (const field of model.requiredFields) {
  const modelValues = [...(model.fieldOptions[field] || [])].sort();
  const domValues = [...(domFieldOptions[field] || [])].sort();
  check(modelValues.length > 0 && JSON.stringify(modelValues) === JSON.stringify(domValues), `${field} model choices must match its selectable DOM radio values exactly`);
}
const expectedRequiredFields = [
  "depth", "typography", "density_scope", "motion_signature",
  "small_mark_strategy", "companion_line_scope", "brand_motion_profile",
  "draft_privacy", "package_manager", "companion_order", "wasm_scope", "browser_p2p",
  "fresh_wasm_nac", "nac_recovery", "node_identity", "sourcehub_signer",
  "identity_persistence", "companion_scope",
];
check(JSON.stringify(model.requiredFields) === JSON.stringify(expectedRequiredFields), "R06 refinement choices must match the agreed seven visual/brand and eleven engineering/privacy decisions");
check(!model.requiredFields.includes("palette") && !model.requiredFields.includes("symbol") && !model.requiredFields.includes("brand_colorway"), "locked identity choices must not count as the eighteen behavior decisions");
check(
  ["depth", "typography", "density_scope", "motion_signature", "small_mark_strategy", "companion_line_scope", "brand_motion_profile"].every((field) => model.requiredFields.includes(field)),
  "the seven selected visual and brand axes must stay in decision progress"
);
const exactBrandDecisionOptions = {
  small_mark_strategy: ["adaptive", "two-tone-all", "mono-compact"],
  companion_line_scope: ["secondary-only", "every-wordmark", "about-only"],
  brand_motion_profile: ["bounded-1340", "quiet-1800", "static-only"],
};
for (const [field, options] of Object.entries(exactBrandDecisionOptions)) {
  check(JSON.stringify(model.fieldOptions[field]) === JSON.stringify(options), `${field} must retain its explicit allowlist and order`);
  check(Object.isFrozen(model.fieldOptions[field]), `${field} allowlist must be immutable`);
}

const locked = model.lockedVisualDecisions;
check(Boolean(locked), "the model must export lockedVisualDecisions");
check(locked && locked.palette === "polar-aurora", "Polar Aurora must be the locked application palette");
check(locked && locked.symbol === "causal-aperture", "Causal Aperture must be the locked symbol");
check(locked && locked.brandColorway === "spectral-aperture", "Spectral Aperture must be the locked brand colorway");
const exactBrandValues = {
  darkSurface: {
    leftContext: "#47E0E5",
    rightContext: "#8FA7FF",
    evidenceRail: "#69D8E8",
    wordmark: "#F0FAFD",
    descriptor: "#A4C0CB",
  },
  lightSurface: {
    leftContext: "#007A91",
    rightContext: "#4E5FD1",
    evidenceRail: "#007A91",
    wordmark: "#102033",
    descriptor: "#506476",
  },
};
check(JSON.stringify(locked && locked.brandValues) === JSON.stringify(exactBrandValues), "locked brand values must match the pictured Spectral Aperture assets exactly");
check(Object.isFrozen(locked) && Object.isFrozen(locked.brandValues) && Object.isFrozen(locked.brandValues.darkSurface) && Object.isFrozen(locked.brandValues.lightSurface), "locked visual decisions must be immutable model data");
const exactMaintainerSelections = {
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
};
check(JSON.stringify(model.maintainerSelections) === JSON.stringify(exactMaintainerSelections), "the R06 model must encode the returned 18/18 maintainer selection set exactly");
check(Object.isFrozen(model.maintainerSelections) && Object.isFrozen(model.maintainerSelectionRecord), "the maintainer selection baseline and provenance must be immutable model data");
check(model.requiredFields.every((field) => model.fieldOptions[field].includes(model.maintainerSelections[field])), "every maintainer selection must remain in its exact model allowlist");
check(model.maintainerSelectionRecord.selectedAt === "2026-08-03T12:24:19.725Z" && model.maintainerSelectionRecord.status === "draft-refinement-feedback", "the accepted baseline must retain the supplied timestamp and non-production status");
check(brandManifest.revision === "R01-SPECTRAL-03", "the immutable asset payload must keep its own R01-SPECTRAL-03 revision");
check(brandManifest.palette && brandManifest.palette.id === "P11" && brandManifest.palette.status === "locked", "the manifest must lock P11 as a separate application-palette namespace");
check(brandManifest.colorway && brandManifest.colorway.name === "Spectral Aperture bridge" && brandManifest.colorway.status === "locked", "the manifest must lock the Spectral Aperture bridge as its own brand namespace");
check(JSON.stringify(brandManifest.colorway && brandManifest.colorway.darkSurface) === JSON.stringify(exactBrandValues.darkSurface), "manifest dark-surface brand roles must match the model exactly");
check(JSON.stringify(brandManifest.colorway && brandManifest.colorway.lightSurface) === JSON.stringify(exactBrandValues.lightSurface), "manifest light-surface brand roles must match the model exactly");
check(!brandManifest.palette.colorway && !brandManifest.colorway.applicationTokens, "brand colorway and application palette must remain independently versionable namespaces");

for (const palette of model.palettes) {
  for (const theme of ["light", "dark"]) {
    const tokens = palette[theme];
    check(Boolean(tokens), `${palette.id} is missing its ${theme} theme`);
    if (!tokens) continue;
    for (const token of ["canvas", "panel", "panel2", "panel3", "ink", "muted", "line", "strongLine", "action", "actionText", "signal"]) {
      check(/^#[0-9a-f]{6}$/i.test(tokens[token]), `${palette.id}/${theme}/${token} must be a six-digit hex color`);
    }
    check(tokens.series.length === 5, `${palette.id}/${theme} needs five chart-only series colors`);
    check(tokens.ambient.length === 3, `${palette.id}/${theme} needs three ambient-only colors`);
    check(contrast(tokens.ink, tokens.panel) >= 7, `${palette.id}/${theme} primary text must reach 7:1 on panel`);
    check(contrast(tokens.muted, tokens.panel) >= 4.5, `${palette.id}/${theme} muted text must reach 4.5:1 on panel`);
    check(contrast(tokens.action, tokens.actionText) >= 4.5, `${palette.id}/${theme} action label must reach 4.5:1`);
    check(contrast(tokens.strongLine, tokens.panel) >= 3, `${palette.id}/${theme} strong UI boundary must reach 3:1`);
  }
  check(contrast("#18745e", palette.light.panel2) >= 4.5, `${palette.id}/light SourceHub identity label must reach 4.5:1`);
  check(contrast("#68d9bd", palette.dark.panel2) >= 4.5, `${palette.id}/dark SourceHub identity label must reach 4.5:1`);
}

check((html.match(/class="help-mark"/g) || []).length >= 18, "guided choices need at least eighteen contextual-help targets");
check(js.includes("wireHelpTooltips") && js.includes('setAttribute("aria-description"'), "contextual help must expose full descriptions to assistive technology without duplicate hidden prose");
check(html.includes('id="help-tooltip" role="tooltip"'), "visual help needs a real tooltip element");
check(js.includes('event.key === "Escape"') && js.includes("positionTooltip") && js.includes('helpTooltip.addEventListener("mouseenter"') && js.includes('window.addEventListener("scroll"'), "help tooltip needs Escape dismissal, pointer persistence, and viewport/scroll-aware positioning");
check(!css.includes(".help-mark::after"), "contextual help must not rely on a clipped pseudo-tooltip");
for (const label of html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)) {
  check(!label[1].includes('class="help-mark"'), "help buttons must not be interactive descendants of labels");
}
check(html.includes("NAC bootstrap owner") && html.includes("Node identity") && html.includes("Request actor"), "node launch must separate node, owner, and actor identities");
check(html.includes("cannot pass the bootstrap actor") && html.includes("Explicitly unavailable"), "fresh WASM NAC limitation must be visible");
check(html.includes("unknown until started") && html.includes("provably new target") && html.includes("starts without an owner override"), "stopped-node NAC fixtures must not infer offline status or offer an owner override");
check(html.includes("inherently NAC-authorized") && html.includes("query, history, P2P, transfer") && html.includes("Ordinary actor controls never use the node identity"), "node-identity help must scope authority by exact contract and keep it out of actor controls");
check(html.includes("admin -&gt; *") && html.includes("never a break-glass option") && html.includes('name="nac_recovery"'), "wildcard NAC-admin prohibition and exact-identity recovery choice must be visible");
check(html.includes("Dial-only experimental") && html.includes("Full-duplex after dial") && html.includes("no listener claim"), "browser P2P dial/listener/session boundaries must be visible");
check(html.includes("database state may persist while ACP state does not") && html.includes("closing is not a wipe"), "browser durability must disclose split persistence and non-wipe close behavior");
check(html.includes("Local DAC") && html.includes("SourceHub DAC"), "guided policy builder must expose both DAC backends");
check(html.includes("LIVE OUTPUT") && html.includes("Saved draft reference"), "policy/schema builders need linked live source output");
check(html.includes('id="policy-output" tabindex="0" aria-labelledby="policy-output-label"') && html.includes('id="collection-output" tabindex="0" aria-labelledby="collection-output-label"'), "generated source needs stable labels without full-source live regions");
check(!/<pre[^>]+aria-live=/i.test(html), "generated source previews must not reannounce their full contents");
check(html.includes("Policy workbench") && html.includes("Capability doctor") && html.includes("Receipt ledger"), "utility inventory is incomplete");
check(html.includes("No node is connected") && html.includes("no product-looking control sends a request"), "fixture safety disclosure is missing");
check(html.includes('id="studio-preview"') && html.includes("aria-hidden=\"true\" inert"), "the nonfunctional product fixture must be inert");
check(html.includes('id="palette-stress"') && /(?:SELECTED|LOCKED)-PAIR STRESS PANEL/.test(html), "locked palette semantic stress panel is missing");
check(html.includes('class="dag-edges"') && html.includes("Unknown edge") && html.includes("mobile-workspace-switcher") && html.includes("mobile-operations-snapshot"), "discrete causal evidence and touch-complete workspace modes are missing");
check(html.includes('href="#direction-mixer"'), "the long-form evidence must retain a persistent return to the live mixer");
check(js.includes("renderPalettes") || html.includes("audition evidence"), "the eleven palette studies must remain available as audition evidence without reopening the lock");
check(html.indexOf('id="decision-theater"') < html.indexOf('id="direction-mixer"'), "the guided Decision Theater must be the primary review surface before the advanced mixer");
check(html.indexOf('id="direction-mixer"') < html.indexOf('id="top"'), "the live direction mixer must precede the long-form review");
check(html.includes('id="decision-option-grid"') && html.includes('data-decision-lock') && html.includes('data-decision-next-open'), "the Decision Theater needs one same-view alternative fieldset, explicit lock, and next-open action");
check(html.includes('id="decision-theater-status" role="status" aria-live="polite" aria-atomic="true"') && !html.includes('id="decision-option-grid" aria-live='), "Decision Theater announcements need one concise status region rather than a live option grid");
check(js.includes("stagedDecisions") && js.includes("lockStagedDecision") && js.includes("clearCurrentDecision"), "Decision Theater auditions must remain staged until an explicit reversible lock");
check(js.includes("selected && locked ? \"Locked\"") && js.includes("nextOpenDecisionAfterCurrent"), "Decision Theater card labels and next-open navigation must agree with persisted lock state");
check(js.includes("decisionDemoMarkup") && js.includes('decision.id === "depth"') && js.includes("depth-profile"), "depth alternatives need synchronized workbench specimens and explicit profiles");
check(js.includes("compareDecisionInMixer") && js.includes("mixerDecisionContext") && js.includes("Immediately saves only"), "truthfully supported visual choices need a bounded single-axis handoff to the advanced mixer");
check(js.includes("The resolved Causal Aperture mark remains visible") && js.includes("The static rail keeps its three comparison checkpoints visible"), "reduced-motion replay copy must describe each decision fixture truthfully");
check(functionBody(js, "compareDecisionInMixer").includes('mixerTitle.focus({ preventScroll: true })') && !functionBody(js, "compareDecisionInMixer").includes("setTimeout"), "mixer handoff focus must be immediate rather than a delayed override");
check(js.includes("if (mixerDecisionContext && mixerDecisionContext.mixerField !== field) mixerDecisionContext = null;") && functionBody(js, "loadSavedDecisionIntoMixer").includes("mixerDecisionContext = null"), "unrelated field edits and saved-decision loading must clear stale single-axis mixer scope");
check((functionBody(js, "setupMixerControls").match(/mixerDecisionContext = null/g) || []).length >= 4, "density, copy, swap, and undo mutations must clear stale single-axis mixer scope");
check(functionBody(js, "adoptMixerDirection").includes("const context = mixerDecisionContext") && functionBody(js, "adoptMixerDirection").includes("mixerDecisionContext = null"), "single-axis adoption must consume and clear its scope exactly once");
check(js.includes('stagedDecisions.delete("depth");') && js.includes('stagedDecisions.delete("typography");') && js.includes('stagedDecisions.delete("motion_signature");'), "general mixer adoption must clear theater-only staging after its explicit local revision");
check(functionBody(js, "adoptMixerDirection").includes("as a local") && js.includes("Adopt ${mixerState.active.toUpperCase()} as a local revision"), "mixer adoption must disclose its immediate local-revision semantics");
check(js.includes('if (decisionCatalog.getDecision(target.name)) stagedDecisions.delete(target.name);'), "direct long-form edits must save as local revisions without masquerading as staged theater choices");
check(css.includes('.decision-theater[data-preview-theme="light"]') && html.includes("data-decision-theme"), "the guided comparison needs a shared live light/dark surface toggle");
check(contrast("#233d4d", "#eef8fc") >= 4.5 && css.includes('.decision-theater[data-preview-theme="light"] .decision-stage-footer p span'), "light-theater decision status text must retain readable contrast");
check(contrast("#006e83", "#eef8fc") >= 3 && css.includes('.decision-theater[data-preview-theme="light"] .decision-theater-stage :focus-visible'), "light-theater focus outlines need a 3:1 surface contrast");
check(contrast("#007a91", "#fcfeff") >= 4.5 && css.includes('.decision-theater[data-preview-theme="light"] .scope-level.is-active b,') && css.includes('.decision-theater[data-preview-theme="light"] .boundary-arrow'), "light-theater scope values and boundary arrows need readable light action contrast");
check(contrast("#506476", "#fcfeff") >= 4.5 && css.includes('.decision-theater[data-preview-theme="light"] .lockup-context small'), "light-theater companion-line specimens need readable qualifier contrast");
check(js.includes("Social") && js.includes("Brand detail") && css.includes('.lockup-specimen[data-value="about-only"] .lockup-context:nth-child(-n + 2) small'), "About-only companion-line specimens must hide chrome/social while preserving brand-detail and About contexts");
check(css.includes('.decision-theater[data-preview-theme="light"] .scope-level b'), "light-theater inherited density values need an explicit readable text role");
check(css.includes(".decision-option-grid") && css.includes("--decision-option-count") && css.includes(".decision-option.is-staged"), "same-view alternatives need aligned columns and distinct staged state");
check(html.includes('id="mixer-wipe" type="range"') && html.includes('name="mixer_view"') && html.includes('name="mixer_target"'), "the mixer needs keyboard-operable wipe, solo view, and edit-target controls");
check(js.includes('? 400 : 1440') && css.includes('.comparison-canvas[data-viewport="phone"]') && css.includes("min-height: 660px"), "the 360px comparison lens must remain readable instead of shrinking to a thumbnail");
check(html.includes("Isolate one change") && html.includes("Compose a direction") && html.includes("Visible differences"), "the mixer must explain exact differences and support isolated or composed auditions");
check(html.includes('id="mixer-status" role="status" aria-live="polite" aria-atomic="true"'), "mixer actions need one concise atomic status region");
check(html.includes('id="storage-status" role="status" aria-live="polite" aria-atomic="true"') && js.includes('target.querySelector("b").textContent = "Error"') && js.includes("setStorageStatus.timer") && css.includes(".local-status b"), "draft persistence feedback needs debounced live semantics and a compact non-color error label");
check(html.includes("data-mixer-adopt") && html.includes("preview-only") && js.includes("adoptMixerDirection"), "audition state needs an explicit, bounded adoption path");
check(!/<input\b(?=[^>]*\btype="radio")(?=[^>]*\bname="palette")[^>]*>/i.test(html), "the locked application palette must not be presented as an adoptable radio choice");
const adoptionBody = functionBody(js, "adoptMixerDirection");
check(Boolean(adoptionBody), "the mixer adoption function is missing");
for (const field of ["palette", "symbol", "brand_colorway"]) {
  check(!new RegExp(`\\bstate\\.fields\\.${field}\\s*=`).test(adoptionBody), `mixer adoption must not write locked ${field}`);
}
check(functionBody(js, "normalizedStateSnapshot").includes("model.normalizeState"), "persistence and JSON export need one model-normalized state snapshot boundary");
check(functionBody(js, "saveState").includes("normalizedStateSnapshot") && js.includes("const snapshot = normalizedStateSnapshot();"), "local persistence and JSON export must both enforce state invariants");
check(html.includes("Download JSON snapshot") && !html.includes("Download JSON backup"), "one-way JSON export must be described as a snapshot, not a restorable backup");
check(html.includes("data-mixer-load-decision") && js.includes("loadSavedDecisionIntoMixer") && js.includes("stayed preview-only"), "either mixer slot must be able to load the saved visual decision without importing preview-only state");
check(js.includes("namespaceCloneIds") && js.includes('aria-labelledby') && js.includes('aria-describedby') && js.includes('setAttribute("inert"'), "runtime preview cloning must namespace ID references and remain inert");
check(js.includes("comparisonDeck.setAttribute(\"inert\"") && js.includes("obscuresDeckControls"), "the compact control tray must remove obscured comparison controls from focus order");
check(html.includes("data-mixer-rack-close") && js.includes("function closeMixerRack") && js.includes("mixerRackToggle.focus()") && js.includes('event.key !== "Escape"'), "the compact tray needs in-context and Escape dismissal with focus restoration");
check(js.includes('viewport: narrowMixerQuery.matches ? "phone" : "wide"'), "narrow screens must default to the readable phone fixture lens");
check(js.includes("function selectMixerTarget") && js.includes('if (mixerState.view !== "wipe") mixerState.view = target') && js.includes('selectMixerTarget("b")'), "solo view and every edit-target path must stay visibly synchronized");
check(html.includes('id="mixer-wipe" type="range"') && html.includes('aria-valuetext="A 50 percent revealed; B 50 percent revealed"') && js.includes('wipe.setAttribute("aria-valuetext"'), "the wipe range must announce A/B reveal semantics");
check(html.includes('id="mixer-diff-grid" role="list" tabindex="0"'), "the horizontally scrollable difference strip must be keyboard reachable");
check(js.includes("pairRecipes") && js.includes('"dark-origins"') && js.includes('"light-energy"') && js.includes('"hybrid-parity"'), "the mixer is missing requested dark-origin, light-energy, or hybrid recipes");
check(js.includes("mixerHistory") && html.includes("Undo mixer change"), "copy and swap operations need a one-level undo");
check(css.includes(".causal-wipe") && css.includes("animation-play-state: paused") && css.includes(".direction-mixer.is-replaying"), "the aligned wipe and synchronized on-demand motion treatment are missing");
check(js.includes('target.style.animationName = "none"') && js.includes('target.style.removeProperty("animation-name")'), "replaying completed mixer motion must reset its animation timeline");
check(html.includes('id="brand-motion-status" role="status" aria-live="polite" aria-atomic="true"') && js.includes('button.setAttribute("aria-disabled", "true")') && !js.includes("button.disabled = true"), "bounded brand replay must retain focus and announce its in-flight state");
check(!/animation:[^;]+\binfinite\b/i.test(css), "workshop motion must finish without an indefinite loop");
check(html.includes("data-brand-motion-replay") && html.includes('src="assets/brand/motion/causal-aperture-poster-dark.svg" data-brand-motion') && js.includes("setupBrandMotion") && js.includes("prefers-reduced-motion: reduce"), "the brand motion study needs a static default and bounded on-demand replay");
check(html.includes('type="hidden" name="palette" value="polar-aurora"') && html.includes('type="hidden" name="brand_colorway" value="spectral-aperture"'), "the form must submit the two locked color namespaces explicitly");
check(html.includes('type="hidden" name="symbol" value="causal-aperture"') && /Identity[^<]{0,24}locked/i.test(html) && !js.includes("renderSymbols();"), "Causal Aperture must be locked without rerendering archived symbol choices");
for (const roleClass of ["aperture-left", "aperture-right", "aperture-rail", "aperture-node-left", "aperture-node-right"]) {
  check(html.includes(`class="${roleClass}"`) || js.includes(`class="${roleClass}"`), `inline Causal Aperture geometry is missing the ${roleClass} role class`);
}
check(cssHexVariable("brand-mark-left")?.toLowerCase() === "#47e0e5", "dark-surface inline marks need the exact #47E0E5 left-context value");
check(cssHexVariable("brand-mark-rail")?.toLowerCase() === "#69d8e8", "dark-surface inline marks need the exact #69D8E8 evidence-rail value");
check(cssHexVariable("brand-mark-right")?.toLowerCase() === "#8fa7ff", "dark-surface inline marks need the exact #8FA7FF right-context value");
const lightBrandOverride = css.match(/(?:\.studio-preview\[data-theme="light"\][^,{]*,?\s*)?\.contract-mark\.light[^\{]*\{([^}]*)\}/i)?.[1] || "";
check(/--brand-mark-left:\s*#007a91/i.test(lightBrandOverride) && /--brand-mark-rail:\s*#007a91/i.test(lightBrandOverride) && /--brand-mark-right:\s*#4e5fd1/i.test(lightBrandOverride), "light-surface inline marks need exact Spectral Aperture role overrides");
check(css.includes("var(--brand-mark-left)") && css.includes("var(--brand-mark-rail)") && css.includes("var(--brand-mark-right)"), "inline mark role classes must consume the independent brand-color variables");
check(!html.includes("DefraDB-endorsed"), "product copy must not say DefraDB-endorsed");
check(!/(?:DBeaver|SQuirreL|Ontology Playground|defradb-explorer|defradb-playground)/i.test(html), "product-facing reference rule was violated");

for (const query of [
  "@media (max-width: 640px)",
  "@media (prefers-reduced-motion: reduce)",
  "@media (forced-colors: active)",
  "@media (prefers-reduced-transparency: reduce)",
  "@media (hover: none), (pointer: coarse)",
]) {
  check(css.includes(query), `refinement CSS is missing ${query}`);
}
check(css.includes("min-height: 44px"), "touch layouts need declared 44px targets");
check(css.includes(".mixer-density input,") && css.includes(".wipe-control input") && css.includes(".mixer-rack-close"), "compact mixer toggles and ranges need 44px touch hit areas");
check(css.includes("outline: 2px solid"), "visible focus treatment is missing");
check(/\.mixer-actions button,[\s\S]*?border:\s*1px solid var\(--mixer-boundary\)/.test(css), "mixer action buttons need a 3:1 component boundary");
check(css.includes("@font-face") && css.includes("Funnel Display") && css.includes("Inter") && css.includes("FunnelDisplay-Latin.ttf") && css.includes("Inter-Latin.ttf") && css.includes("unicode-range"), "verified local type specimens and fallback ranges are not wired");
check(css.includes(".mixer-radio-group label:has(input:checked),") && css.includes("outline: 3px solid Highlight"), "forced-colors mode must preserve mixer selection state");
check(css.includes('.decision-theater-groups button[aria-selected="true"],') && css.includes(".decision-queue-button[aria-current=\"step\"]"), "forced-colors mode must preserve Decision Theater group and queue selection state");
check(css.includes("content-visibility: auto") && css.includes("contain-intrinsic-block-size"), "below-fold workshop sections need an intrinsic-size rendering deferral");
check(css.includes("--line-strong") && css.includes(".help-tooltip") && css.includes(".palette-stress"), "strong control boundaries and audited stress/tooltip surfaces are missing");

const mixerContrastPairs = [
  ["mixer-ink", "mixer-panel", 7],
  ["mixer-ink-soft", "mixer-control", 4.5],
  ["mixer-muted", "mixer-panel", 4.5],
  ["mixer-muted-quiet", "mixer-panel", 4.5],
  ["mixer-action-ink", "mixer-action", 4.5],
  ["mixer-evidence", "mixer-panel", 4.5],
  ["mixer-focus", "mixer-panel", 3],
  ["mixer-boundary", "mixer-control", 3],
  ["mixer-boundary-strong", "mixer-control", 3],
];
for (const [foregroundName, backgroundName, minimum] of mixerContrastPairs) {
  const foreground = cssHexVariable(foregroundName);
  const background = cssHexVariable(backgroundName);
  check(Boolean(foreground && background), `${foregroundName}/${backgroundName} mixer tokens are missing`);
  if (foreground && background) {
    check(contrast(foreground, background) >= minimum, `${foregroundName}/${backgroundName} must reach ${minimum}:1`);
  }
}
check(contrast("#506476", "#eef8fc") >= 4.5 && css.includes(".brand-asset-card.light > span"), "light brand captions must retain text contrast on Luminous Frost");
for (const color of ["#47E0E5", "#69D8E8", "#8FA7FF"]) {
  check(contrast("#04131A", color) >= 4.5, `dark-surface brand swatch label must reach 4.5:1 on ${color}`);
}
for (const color of ["#007A91", "#4E5FD1"]) {
  check(contrast("#FFFFFF", color) >= 4.5, `light-surface brand swatch label must reach 4.5:1 on ${color}`);
}
check(css.includes(".contract-swatches i:nth-child(4)") && css.includes(".contract-swatches i:nth-child(5)"), "deep light-surface brand swatches need their high-contrast label override");
check(/@media \(hover: none\), \(pointer: coarse\)[\s\S]*?\.palette-audition,[\s\S]*?min-height:\s*44px/.test(css), "archived-palette audition needs a 44px coarse-pointer target");
check(/@media \(max-width: 640px\)[\s\S]*?\.topbar-actions > a:not\(\[href="#direction-mixer"\]\)[\s\S]*?display:\s*none/.test(css) && css.includes(".local-status > span"), "small-screen topbar must remove redundant links without silencing draft status");

check(js.includes("window.localStorage") && js.includes("STORAGE_KEY"), "R01 local draft persistence is missing");
check(js.includes("model.maintainerBaselineState()") && js.includes("Maintainer selection") && js.includes("Original recommendation"), "the workshop must load and visibly distinguish the accepted maintainer baseline from archived recommendations");
check(html.includes("Decision Theater choices stage until Lock") && html.includes("detailed controls below intentionally write an immediate local revision"), "the workshop must disclose its staged theater and direct long-form editing models before the form");
check(js.includes('depth: maintainerSelections.depth || "ambient-glass"') && js.includes('depth: "ambient-glass"'), "the advanced workbench must use the selected ambient framing as its R06 visual baseline");
check(js.includes("navigator.clipboard") && js.includes("application/json"), "Markdown/JSON export wiring is missing");
check(js.includes("policyDraft") && js.includes("collectionDraft"), "live policy and schema source generators are missing");
check(js.includes("quotedYaml") && js.includes("GraphQL name") && js.includes('rawName.startsWith("__")') && js.includes("[Float32!] @embedding") && js.includes("relatedTypeName"), "builders need safe YAML strings, GraphQL validation, valid embedding output, and inverse relation generation");
check(js.includes("syncPolicyDependencies") && js.includes("readerGrant.disabled") && js.includes("writerGrants"), "policy relation-grant dependencies must disable impossible no-op choices");
check(js.includes("builder-preview-status") && js.includes("announceTimer") && js.includes('setAttribute("aria-invalid"'), "builder updates need short debounced announcements and explicit invalid state");
check(js.includes("Visual fixture only. No request was sent."), "fixture controls need truthful no-request feedback");
check(js.includes("window.confirm"), "destructive local-draft clearing needs confirmation");
check(js.includes("let storageCleared = true;") && js.includes("Baseline restored in this view, but browser storage could not be changed."), "baseline restore must survive and disclose unavailable browser storage");
check(js.includes("data-clear-field") && js.includes("Leave this choice undecided"), "every radio group needs a reversible undecided action");

const blank = model.blankState();
check(model.decisionProgress(blank) === 0, "blank state decision progress must be zero");
check(blank.fields.palette === "polar-aurora" && blank.fields.symbol === "causal-aperture" && blank.fields.brand_colorway === "spectral-aperture", "blank state must include all three locked visual fields");
check(model.expectedReviewKeys(blank).length === 8, "blank state must expose the eight applicable locked-pair review checks");
check(model.symbolReviewKey("causal-aperture", "themes") === "symbol:causal-aperture:spectral-aperture:themes", "symbol review identity must include the locked colorway");
check(model.symbolReviewKey("causal-aperture", "spectral-aperture", "16px") === "symbol:causal-aperture:spectral-aperture:16px", "explicit symbol review keys must include symbol, colorway, and mode");
const maintainerBaseline = model.maintainerBaselineState();
check(model.decisionProgress(maintainerBaseline) === 18 && model.matchesMaintainerSelections(maintainerBaseline), "the checked-in maintainer baseline must load all eighteen exact decisions");
check(model.visualProgress(maintainerBaseline) === 0 && Object.keys(maintainerBaseline.reviewed).length === 0, "accepting decisions must not mark any of the eight rendered visual checks complete");
check(maintainerBaseline.updatedAt === "2026-08-03T12:24:19.725Z" && maintainerBaseline.notes.overall_notes.includes("DefraDB remains authoritative"), "the default baseline must retain the supplied selection provenance and authority directive");
const maintainerMarkdown = model.createMarkdown(maintainerBaseline, {});
check(maintainerMarkdown.includes("**[D-R01-2] Surface depth:** ambient-glass") && maintainerMarkdown.includes("**[D-R01-8] Companion-line scope:** about-only") && maintainerMarkdown.includes("SourceHub signing: both-bridges"), "the generated maintainer brief must retain non-recommended selections as well as recommended ones");
const complete = model.blankState();
model.requiredFields.forEach((field) => { complete.fields[field] = model.fieldOptions[field][0]; });
check(model.decisionProgress(complete) === 18, "complete state decision progress must be eighteen");
check(model.expectedReviewKeys(complete).length === 8, "the locked palette, symbol, and colorway need eight review checks");
model.expectedReviewKeys(complete).forEach((key) => { complete.reviewed[key] = true; });
check(model.visualProgress(complete) === 8, "selected visual progress must reach eight");
const markdown = model.createMarkdown(complete, {});
check(markdown.includes("DRAFT - refinement feedback") && markdown.includes("18/18 locked"), "complete Markdown remains draft and reports all eighteen locked decisions");
check(markdown.indexOf("## Locked visual decisions") < markdown.indexOf("## Selected visual and brand behavior") && markdown.indexOf("## Selected visual and brand behavior") < markdown.indexOf("## Selected engineering and privacy behavior"), "Markdown must split locked identity choices from selected visual and engineering behavior");
check(markdown.includes("Polar Aurora (P11)") && markdown.includes("Causal Aperture (M01)") && markdown.includes("Spectral Aperture bridge"), "Markdown must identify all three locked visual decisions");
check(markdown.includes("#47E0E5") && markdown.includes("#69D8E8") && markdown.includes("#8FA7FF") && markdown.includes("#007A91") && markdown.includes("#4E5FD1"), "Markdown must preserve the exact pictured brand-color contract");
check(markdown.includes("**[D-R01-7] Small-mark strategy:** adaptive") && markdown.includes("**[D-R01-8] Companion-line scope:** secondary-only") && markdown.includes("**[D-R01-9] Brand-motion profile:** bounded-1340"), "Markdown must export all three brand decisions");
const jsonSnapshot = JSON.parse(JSON.stringify(model.normalizeState(complete)));
check(jsonSnapshot.fields.small_mark_strategy === "adaptive" && jsonSnapshot.fields.companion_line_scope === "secondary-only" && jsonSnapshot.fields.brand_motion_profile === "bounded-1340", "normalized JSON snapshots must retain all three brand decisions");
model.expectedReviewKeys(complete).forEach((key) => {
  check(markdown.includes(`\`${key}\``), `Markdown export is missing exact review key ${key}`);
});
const divergentR05 = {
  ...complete,
  revision: "R01-SPECTRAL-05",
  fields: { ...complete.fields, depth: "flat-spectral", companion_line_scope: "every-wordmark" },
  notes: { retained: "keep this migration note" },
  reviewed: { [model.paletteReviewKey("polar-aurora", "dark", "wide")]: true },
  updatedAt: "2026-08-03T11:27:05Z",
};
const migratedR05 = model.normalizeState(divergentR05);
check(model.matchesMaintainerSelections(migratedR05) && model.decisionProgress(migratedR05) === 18, "R05 drafts must migrate to the returned canonical R06 selection set rather than retaining stale alternatives");
check(migratedR05.notes.retained === "keep this migration note" && migratedR05.updatedAt === model.maintainerSelectionRecord.selectedAt, "R05 migration must preserve notes while using the accepted baseline provenance timestamp");
check(model.visualProgress(migratedR05) === 0 && Object.keys(migratedR05.reviewed).length === 0, "R05 migration must invalidate every visual check independently from accepted choices");
const legacy = {
  ...complete,
  revision: "R01-SPECTRAL-04",
  fields: {
    ...complete.fields,
    palette: "spectral-instrument",
    symbol: "trace-rail",
    brand_colorway: "legacy-colorway",
    draft_privacy: "memory-opt-in-encrypted",
  },
  notes: { migration: "preserve me" },
  reviewed: { stale: true },
  updatedAt: "2026-08-02T15:44:40.529Z",
};
for (const field of Object.keys(exactBrandDecisionOptions)) delete legacy.fields[field];
const normalizedLegacy = model.normalizeState(legacy);
check(normalizedLegacy.fields.palette === "polar-aurora" && normalizedLegacy.fields.symbol === "causal-aperture" && normalizedLegacy.fields.brand_colorway === "spectral-aperture", "normalization must override stale visual choices with all identity locks");
check(normalizedLegacy.fields.draft_privacy === "memory-opt-in-encrypted" && normalizedLegacy.notes.migration === "preserve me" && normalizedLegacy.updatedAt === legacy.updatedAt, "the current migration must preserve compatible earlier answers, notes, and timestamps");
check(model.decisionProgress(normalizedLegacy) === 15 && Object.keys(exactBrandDecisionOptions).every((field) => !(field in normalizedLegacy.fields)), "an R04 draft must retain its fifteen compatible answers while the later three brand fields remain absent");
check(Object.keys(normalizedLegacy.reviewed).length === 0, "colorway-dependent review checks must invalidate when the lab revision changes");
const currentReviewed = model.normalizeState({
  version: model.VERSION,
  revision: model.REVISION,
  fields: { palette: "wrong", symbol: "wrong", brand_colorway: "wrong", depth: "flat-spectral" },
  reviewed: { [model.symbolReviewKey("causal-aperture", "spectral-aperture", "16px")]: true },
});
check(currentReviewed.fields.palette === "polar-aurora" && currentReviewed.fields.depth === "flat-spectral", "current drafts must retain open answers while locks win over persisted values");
check(Object.keys(currentReviewed.reviewed).length === 1, "current-revision review checks must survive normalization");
const invalidOptions = model.blankState();
model.requiredFields.forEach((field) => { invalidOptions.fields[field] = "removed-option"; });
check(model.decisionProgress(invalidOptions) === 0, "truthy stale option values must not count toward completion");
const normalizedInvalid = model.normalizeState(invalidOptions);
check(model.requiredFields.every((field) => !(field in normalizedInvalid.fields)), "normalization must remove every value outside its current field allowlist");
const invalidMarkdown = model.createMarkdown(invalidOptions, {});
check(!invalidMarkdown.includes("removed-option") && invalidMarkdown.includes("0/18 locked"), "Markdown export must discard stale option values instead of reporting false completion");

const expectedFonts = {
  "FunnelDisplay-VariableFont_wght.ttf": "fc66ad2d7950e93ab691382cc7ae189a9c36a976f3baac51d3a02590239590dd",
  "Inter-VariableFont_opsz,wght.ttf": "0be2399ea925f1f83ff974764761da9860ec50742ed29a5d4c1ffd0c5c7ac3a8",
  "FunnelDisplay-Latin.ttf": "a2303bb64ba3ebf9e51bc338e0d956b1b0b657da5bf7a1098dde238c51e2306d",
  "Inter-Latin.ttf": "7c57f909766d74fc07769d7d2db75072b70cd0901d08aac7833f291b2f2de8b3",
};
for (const [file, expected] of Object.entries(expectedFonts)) {
  const path = join(here, "assets", "fonts", file);
  check(existsSync(path), `${file} is missing`);
  if (existsSync(path)) check(await sha256(path) === expected, `${file} hash does not match audited Source brand kit input`);
}
for (const license of ["Funnel-OFL.txt", "Inter-OFL.txt"]) {
  check(existsSync(join(here, "assets", "fonts", license)), `${license} is missing`);
}
check(existsSync(join(here, "assets", "fonts", "README.md")), "font subset provenance README is missing");
for (const symbol of model.symbols) {
  check(existsSync(join(here, "assets", "marks", `${symbol.id}.svg`)), `${symbol.id}.svg is missing`);
}
for (const asset of [
  "brand/README.md",
  "brand/manifest.json",
  "brand/logo/causal-aperture-mark.svg",
  "brand/logo/causal-aperture-lockup-dark.svg",
  "brand/logo/causal-aperture-lockup-light.svg",
  "brand/logo/causal-aperture-construction.svg",
  "brand/favicon/favicon.svg",
  "brand/favicon/favicon.ico",
  "brand/favicon/apple-touch-icon.png",
  "brand/favicon/icon-192.png",
  "brand/favicon/icon-512.png",
  "brand/favicon/maskable-512.png",
  "brand/favicon/site.webmanifest",
  "brand/motion/causal-aperture-motion.svg",
  "brand/motion/causal-aperture-poster-dark.svg",
  "brand/motion/causal-aperture-poster-light.svg",
  "brand/motion/causal-aperture-motion-dark.gif",
  "brand/motion/causal-aperture-motion-light.gif",
  "brand/social/og-image.png",
  "brand/social/repo-social-preview.png",
  "brand/social/profile-square.png",
  "brand/social/profile-round.png",
  "brand/data-viz/polar-aurora-series.svg",
]) {
  check(existsSync(join(here, "assets", asset)), `${asset} is missing`);
}

if (failures.length) {
  console.error(`R01 refinement checks failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("R01 refinement checks passed (structure, model, contrast, safety, accessibility hooks, provenance). ");
}
