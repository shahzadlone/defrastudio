import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const model = require(join(here, "refinement-model.js"));
const [html, css, js, modelSource] = await Promise.all([
  readFile(join(here, "refinement.html"), "utf8"),
  readFile(join(here, "refinement.css"), "utf8"),
  readFile(join(here, "refinement.js"), "utf8"),
  readFile(join(here, "refinement-model.js"), "utf8"),
]);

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

function sha256(path) {
  return readFile(path).then((contents) => createHash("sha256").update(contents).digest("hex"));
}

check(balancedHtml(html), "refinement HTML element nesting is unbalanced");
check(
  (css.match(/{/g) || []).length === (css.match(/}/g) || []).length,
  "refinement CSS block braces are unbalanced"
);
check(!/[^\x09\x0a\x0d\x20-\x7e]/.test(`${html}${css}${js}${modelSource}`), "refinement source must remain ASCII");
check(!/<(?:script|link|img)[^>]+(?:src|href)="https?:/i.test(html), "refinement page must not load external assets");
for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  const reference = match[1];
  if (reference.startsWith("#")) {
    const target = reference.slice(1);
    check(!target || html.includes(`id="${target}"`), `refinement page has a missing in-page target: ${reference}`);
    continue;
  }
  const path = decodeURIComponent(reference.split("#")[0]);
  check(existsSync(join(here, path)), `refinement page has a missing local reference: ${reference}`);
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
check(ids.length === new Set(ids).size, "refinement page IDs must be unique");
for (const button of html.matchAll(/<button\b([^>]*)>/g)) {
  check(/\btype="button"/.test(button[1]), "every refinement button needs explicit type=button");
}

check(model.palettes.length === 10, "R01 must render ten coherent palettes");
check(new Set(model.palettes.map((palette) => palette.id)).size === 10, "palette IDs must be unique");
check(new Set(model.palettes.map((palette) => palette.family)).size === 4, "ten palettes must be staged into four comparison families");
check(model.symbols.length === 6, "R01 must render six original mark studies");
check(new Set(model.symbols.map((symbol) => symbol.id)).size === 6, "symbol IDs must be unique");
check(model.requiredFields.length === 17, "R01 must retain all seventeen requested choices");
check(new Set(model.requiredFields).size === model.requiredFields.length, "required choice names must be unique");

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
check(html.includes('id="palette-stress"') && html.includes("SELECTED-PAIR STRESS PANEL"), "selected palette semantic stress panel is missing");
check(html.includes('class="dag-edges"') && html.includes("Unknown edge") && html.includes("mobile-workspace-switcher") && html.includes("mobile-operations-snapshot"), "discrete causal evidence and touch-complete workspace modes are missing");
check(html.includes('href="#workbench-stage"') && js.includes("Instrumental cores") && js.includes("Warm signal"), "persistent preview return and staged palette families are missing");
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
check(css.includes("outline: 2px solid"), "visible focus treatment is missing");
check(css.includes("@font-face") && css.includes("Funnel Display") && css.includes("Inter"), "verified local type specimens are not wired");
check(css.includes("--line-strong") && css.includes(".help-tooltip") && css.includes(".palette-stress"), "strong control boundaries and audited stress/tooltip surfaces are missing");

check(js.includes("window.localStorage") && js.includes("STORAGE_KEY"), "R01 local draft persistence is missing");
check(js.includes("navigator.clipboard") && js.includes("application/json"), "Markdown/JSON export wiring is missing");
check(js.includes("policyDraft") && js.includes("collectionDraft"), "live policy and schema source generators are missing");
check(js.includes("quotedYaml") && js.includes("GraphQL name") && js.includes('rawName.startsWith("__")') && js.includes("[Float32!] @embedding") && js.includes("relatedTypeName"), "builders need safe YAML strings, GraphQL validation, valid embedding output, and inverse relation generation");
check(js.includes("syncPolicyDependencies") && js.includes("readerGrant.disabled") && js.includes("writerGrants"), "policy relation-grant dependencies must disable impossible no-op choices");
check(js.includes("builder-preview-status") && js.includes("announceTimer") && js.includes('setAttribute("aria-invalid"'), "builder updates need short debounced announcements and explicit invalid state");
check(js.includes("Visual fixture only. No request was sent."), "fixture controls need truthful no-request feedback");
check(js.includes("window.confirm"), "destructive local-draft clearing needs confirmation");
check(js.includes("data-clear-field") && js.includes("Leave this choice undecided"), "every radio group needs a reversible undecided action");

const blank = model.blankState();
check(model.decisionProgress(blank) === 0, "blank state decision progress must be zero");
check(model.expectedReviewKeys(blank).length === 0, "blank state must not invent selected review keys");
const complete = model.blankState();
model.requiredFields.forEach((field) => { complete.fields[field] = `selected-${field}`; });
complete.fields.palette = model.palettes[0].id;
complete.fields.symbol = model.symbols[0].id;
check(model.decisionProgress(complete) === 17, "complete state decision progress must be seventeen");
check(model.expectedReviewKeys(complete).length === 8, "selected palette and symbol need eight review checks");
model.expectedReviewKeys(complete).forEach((key) => { complete.reviewed[key] = true; });
check(model.visualProgress(complete) === 8, "selected visual progress must reach eight");
const markdown = model.createMarkdown(complete, {});
check(markdown.includes("DRAFT - refinement feedback") && markdown.includes("17/17 complete"), "complete Markdown remains draft and reports progress");
model.expectedReviewKeys(complete).forEach((key) => {
  check(markdown.includes(`\`${key}\``), `Markdown export is missing exact review key ${key}`);
});
const stale = { ...complete, revision: "stale", reviewed: { stale: true } };
check(Object.keys(model.normalizeState(stale).reviewed).length === 0, "review checks must invalidate when the lab revision changes");

const expectedFonts = {
  "FunnelDisplay-VariableFont_wght.ttf": "fc66ad2d7950e93ab691382cc7ae189a9c36a976f3baac51d3a02590239590dd",
  "Inter-VariableFont_opsz,wght.ttf": "0be2399ea925f1f83ff974764761da9860ec50742ed29a5d4c1ffd0c5c7ac3a8",
};
for (const [file, expected] of Object.entries(expectedFonts)) {
  const path = join(here, "assets", "fonts", file);
  check(existsSync(path), `${file} is missing`);
  if (existsSync(path)) check(await sha256(path) === expected, `${file} hash does not match audited Source brand kit input`);
}
for (const license of ["Funnel-OFL.txt", "Inter-OFL.txt"]) {
  check(existsSync(join(here, "assets", "fonts", license)), `${license} is missing`);
}
for (const symbol of model.symbols) {
  check(existsSync(join(here, "assets", "marks", `${symbol.id}.svg`)), `${symbol.id}.svg is missing`);
}

if (failures.length) {
  console.error(`R01 refinement checks failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("R01 refinement checks passed (structure, model, contrast, safety, accessibility hooks, provenance). ");
}
