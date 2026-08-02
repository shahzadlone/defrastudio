import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const [html, css, js] = await Promise.all([
  readFile(join(here, "index.html"), "utf8"),
  readFile(join(here, "styles.css"), "utf8"),
  readFile(join(here, "app.js"), "utf8"),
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

function cssBlock(selector) {
  const start = css.indexOf(selector);
  if (start < 0) return "";
  const brace = css.indexOf("{", start);
  let depth = 0;
  for (let index = brace; index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}") depth -= 1;
    if (depth === 0) return css.slice(brace + 1, index);
  }
  return "";
}

function oklchToken(block, token) {
  const match = block.match(
    new RegExp(`--${token}:\\s*oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`)
  );
  return match ? [Number(match[1]) / 100, Number(match[2]), Number(match[3])] : null;
}

function linearRgb([lightness, chroma, hue]) {
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.max(0, Math.min(1, channel)));
}

function contrast(first, second) {
  const luminance = (color) => {
    const [red, green, blue] = linearRgb(color);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const candidate of ["a", "b", "c"]) {
  check(
    html.includes(`data-candidate="${candidate}"`),
    `candidate ${candidate.toUpperCase()} panel is missing`
  );
  check(
    html.includes(`data-candidate-target="${candidate}"`),
    `candidate ${candidate.toUpperCase()} selector is missing`
  );
}

for (const theme of ["light", "dark"]) {
  check(
    html.includes(`data-theme-target="${theme}"`),
    `${theme} theme selector is missing`
  );
}

check(
  !/<(?:script|link|img)[^>]+(?:src|href)="https?:/i.test(html),
  "the direction lab must not load external runtime assets"
);
for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  const reference = match[1];
  if (/^(?:https?:|mailto:|#)/.test(reference)) continue;
  const relativePath = decodeURIComponent(reference.split("#")[0]);
  check(existsSync(join(here, relativePath)), `missing local reference: ${reference}`);
}
check(balancedHtml(html), "HTML element nesting is unbalanced");
for (const button of html.matchAll(/<button\b([^>]*)>/g)) {
  check(/\btype="button"/.test(button[1]), "every prototype button needs an explicit type");
}
check(
  (css.match(/{/g) || []).length === (css.match(/}/g) || []).length,
  "CSS block braces are unbalanced"
);
check(
  (html.match(/class="[^"]*help-mark/g) || []).length >= 10,
  "at least ten contextual-help examples are required"
);
check(
  html.includes("multi-parent") || html.includes("Multi-parent"),
  "the visible multi-parent replay caveat is missing"
);
check(
  html.includes("illustrative client timing") && html.includes("SERVER TIME UNKNOWN"),
  "fixture client timing and unknown server timing must remain distinct"
);
check(
  html.includes("Local DAC") && html.includes("NAC enabled"),
  "the DAC/NAC context is missing"
);
check(
  css.includes("@media (max-width: 720px)"),
  "phone adaptation is missing"
);
check(
  css.includes("@media (prefers-reduced-motion: reduce)"),
  "reduced-motion handling is missing"
);
check(
  css.includes("@media (forced-colors: active)"),
  "forced-colors handling is missing"
);
check(
  js.includes("ArrowLeft") && js.includes("ArrowRight"),
  "keyboard direction switching is missing"
);
check(
  js.includes("Escape") && js.includes("restoreFocus"),
  "context-help escape/focus restoration is missing"
);
check(
  (html.match(/class="fixture-label"/g) || []).length === 3,
  "every candidate must visibly identify its illustrative fixture"
);
check(
  (html.match(/role="tablist"/g) || []).length === 1 &&
    (html.match(/role="tab"/g) || []).length === 3,
  "only the functional direction selector may expose ARIA tab semantics"
);
check(
  (html.match(/data-candidate="[abc]"[\s\S]{0,80}tabindex="-1"/g) || []).length === 3,
  "candidate panels must be focus targets for the skip link"
);
check(
  js.includes('setAttribute("aria-haspopup", "dialog")') &&
    js.includes("helpClose.focus()"),
  "pinned contextual help must expose and enter its dialog"
);
check(
  (html.match(/readonly aria-readonly="true"/g) || []).length >= 2,
  "fixture validation inputs must not imply live revalidation"
);
check(
  (html.match(/aria-current="(?:true|page)"/g) || []).length >= 12,
  "current workbench, view, navigation, and row states must be programmatic"
);
check(
  html.includes("57 client / 67 total leaf commands mapped"),
  "client and total leaf command counts must remain distinct"
);
check(
  (css.match(/var\(--evidence-link-y/g) || []).length === 3 &&
    js.includes("getBoundingClientRect") &&
    js.includes('setProperty("--evidence-link-y"'),
  "evidence connectors must derive from rendered selected-row geometry"
);
check(
  css.includes(".code-help {") && css.includes("display: inline-grid"),
  "phone inline help must expose a concrete touch target"
);
check(
  !/[.][a-c]-data-table thead\s*{[^}]*display:\s*none/s.test(css) &&
    !/[.][bc]-table thead\s*{[^}]*display:\s*none/s.test(css),
  "responsive tables must retain programmatic column headers"
);
check(
  (html.match(/<caption[^>]*>[^<]*no request was sent<\/caption>/g) || []).length >= 2,
  "fixture table captions must disclose that no request was sent"
);
check(
  html.includes('aria-labelledby="b-graph-title"') &&
    html.includes("causal-parent edge to fixture CID 4d2") &&
    html.includes("causal-parent edge to fixture CID a07"),
  "the causal fixture graph needs a synchronized accessible relationship list"
);
check(
  /[.]c-run-review\s*{[^}]*position:\s*sticky[^}]*bottom:\s*58px/s.test(css),
  "Candidate C mobile execution controls must remain available above navigation"
);

for (const candidate of ["a", "b", "c"]) {
  for (const theme of ["light", "dark"]) {
    const selector = theme === "light"
      ? `.candidate-${candidate} {`
      : `:root[data-theme="dark"] .candidate-${candidate} {`;
    const block = cssBlock(selector);
    check(Boolean(block), `${candidate}/${theme} semantic token block is missing`);
    for (const [foreground, background] of [
      ["text-3", "surface-3"],
      ["accent", "surface-2"],
      ["success", "surface-2"],
      ["warning", "surface-2"],
      ["danger", "surface-2"],
      ["unknown", "surface-2"],
    ]) {
      const foregroundValue = oklchToken(block, foreground);
      const backgroundValue = oklchToken(block, background);
      check(
        Boolean(foregroundValue && backgroundValue),
        `${candidate}/${theme} ${foreground} or ${background} token is missing`
      );
      if (foregroundValue && backgroundValue) {
        const ratio = contrast(foregroundValue, backgroundValue);
        check(
          ratio >= 4.5,
          `${candidate}/${theme} ${foreground} on ${background} is ${ratio.toFixed(2)}:1`
        );
      }
    }
  }
}

const forbidden = [
  "DB" + "eaver",
  "SQu" + "irreL",
  "defradb" + "-explorer",
  "defradb" + "-playground",
  "Ontology" + "-Playground",
];
for (const name of forbidden) {
  check(!`${html}\n${css}\n${js}`.includes(name), `forbidden reference leaked: ${name}`);
}

const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
check(duplicateIds.length === 0, `duplicate ids: ${[...new Set(duplicateIds)].join(", ")}`);

if (failures.length) {
  console.error("Direction lab checks failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("Static source checks passed: candidate/theme, fixture, safety, semantic contrast, and declared adaptation hooks are present. Rendered behavior was not evaluated.");
}
