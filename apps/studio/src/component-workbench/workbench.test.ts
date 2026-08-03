import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const rawColorPattern = /#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|lab|lch)\s*\(/iu;

interface Rgb {
  readonly blue: number;
  readonly green: number;
  readonly red: number;
}

function parseHex(value: string): Rgb {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu.exec(value);
  assert.ok(match, `Expected an RGB hex value, received ${value}`);
  const [, red, green, blue] = match;
  assert.ok(red && green && blue);
  return {
    blue: Number.parseInt(blue, 16),
    green: Number.parseInt(green, 16),
    red: Number.parseInt(red, 16),
  };
}

function relativeLuminance({ blue, green, red }: Rgb): number {
  const linearize = (channel: number): number => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linearize(red) +
    0.7152 * linearize(green) +
    0.0722 * linearize(blue)
  );
}

function contrast(left: string, right: string): number {
  const first = relativeLuminance(parseHex(left));
  const second = relativeLuminance(parseHex(right));
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function declarationMap(block: string): ReadonlyMap<string, string> {
  return new Map(
    [...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/gu)].map((match) => {
      const name = match[1];
      const value = match[2];
      assert.ok(name && value);
      return [name, value.trim()];
    }),
  );
}

function themeBlock(source: string, theme: "dark" | "light"): string {
  const pattern =
    theme === "dark"
      ? /:root,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/u
      : /\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/u;
  const match = pattern.exec(source);
  assert.ok(match?.[1], `${theme} theme token block is missing`);
  return match[1];
}

function brandBlock(source: string, theme: "dark" | "light"): string {
  const pattern = new RegExp(
    `\\[data-brand-surface="${theme}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`,
    "u",
  );
  const match = pattern.exec(source);
  assert.ok(match?.[1], `${theme} brand token block is missing`);
  return match[1];
}

function assertExactTokens(
  actual: ReadonlyMap<string, string>,
  expected: Readonly<Record<string, string>>,
): void {
  for (const [name, value] of Object.entries(expected)) {
    assert.equal(
      actual.get(name),
      value,
      `${name} drifted from the R01 contract`,
    );
  }
}

function requiredToken(
  tokens: ReadonlyMap<string, string>,
  name: string,
): string {
  const value = tokens.get(name);
  assert.ok(value, `${name} is missing`);
  return value;
}

void test("the R01 workbench declares both themes, compact lenses, and disclaimers", async () => {
  const [document, component, fixture, main, productionEntry] =
    await Promise.all([
      readFile(new URL("../../workbench.html", import.meta.url), "utf8"),
      readFile(new URL("./workbench.tsx", import.meta.url), "utf8"),
      readFile(new URL("./fixture.ts", import.meta.url), "utf8"),
      readFile(new URL("./main.tsx", import.meta.url), "utf8"),
      readFile(new URL("../main.ts", import.meta.url), "utf8"),
    ]);

  assert.match(document, /id="workbench-root"/u);
  assert.match(document, /noindex, nofollow, noarchive/u);
  assert.match(document, /connect-src 'none'/u);
  assert.match(component, /Candidate only\. Not production approved\./u);
  assert.match(component, /No DefraDB node is connected\./u);
  for (const theme of ["dark", "light"]) {
    assert.match(
      component,
      new RegExp(
        `<InstrumentFrame\\s+evidenceDensity=\\{evidenceDensity\\}[\\s\\S]*?theme="${theme}"`,
        "u",
      ),
    );
    assert.match(
      component,
      new RegExp(
        `<InstrumentFrame\\s+compact\\s+evidenceDensity=\\{evidenceDensity\\}[\\s\\S]*?theme="${theme}"`,
        "u",
      ),
    );
  }
  assert.match(component, /16px mono/u);
  assert.match(component, /24px two-tone/u);
  assert.match(component, /event\.key !== "Escape"/u);
  assert.match(component, /aria-expanded=\{open\}/u);
  assert.match(component, /aria-describedby=\{descriptionId\}/u);
  assert.match(component, /hidden=\{!open\}/u);
  assert.match(component, /buttonRef\.current\?\.focus\(\)/u);
  assert.match(component, /onMouseEnter/u);
  assert.match(component, /role="tooltip"/u);
  assert.match(component, /Motion specimen replay/u);
  assert.match(component, /Configured endpoint · not connected/u);
  assert.match(component, /Color-token sample · no data/u);
  assert.match(component, /Funnel Display OFL 1\.1/u);
  assert.match(component, /\["unsupported", "NO", "Unsupported"\]/u);
  assert.match(component, /\["not-applicable", "N\/A", "Not applicable"\]/u);
  assert.doesNotMatch(component, /\["unsupported", "N\/A"/u);
  assert.match(component, /<StatusSpectrum theme="dark" \/>/u);
  assert.match(component, /<StatusSpectrum theme="light" \/>/u);
  assert.match(
    component,
    /className="instrument__workspace"[\s\S]*?data-density=\{resolvedWorkspaceDensity\}/u,
  );
  assert.match(
    component,
    /className="instrument__evidence"[\s\S]*?data-density=\{resolvedEvidenceDensity\}/u,
  );
  assert.doesNotMatch(component, /<details/u);
  assert.doesNotMatch(productionEntry, /component-workbench/u);
  assert.doesNotMatch(
    [component, fixture, main].join("\n"),
    /\b(?:EventSource|WebSocket|XMLHttpRequest|fetch|sendBeacon)\b/u,
  );
});

void test("candidate theme tokens have exact semantic parity and contrast", async () => {
  const source = await readFile(
    new URL("./candidate-tokens.css", import.meta.url),
    "utf8",
  );
  const dark = declarationMap(themeBlock(source, "dark"));
  const light = declarationMap(themeBlock(source, "light"));
  const brandDark = declarationMap(brandBlock(source, "dark"));
  const brandLight = declarationMap(brandBlock(source, "light"));

  assert.deepEqual([...dark.keys()].sort(), [...light.keys()].sort());
  assert.deepEqual([...brandDark.keys()].sort(), [...brandLight.keys()].sort());
  assertExactTokens(dark, {
    "--color-action": "#47e0e5",
    "--color-border": "#294758",
    "--color-border-strong": "#4d7183",
    "--color-canvas": "#06101c",
    "--color-evidence": "#8fa7ff",
    "--color-series-1": "#58dee1",
    "--color-series-2": "#8ea6ff",
    "--color-series-3": "#ee80c6",
    "--color-series-4": "#ff967b",
    "--color-series-5": "#e7d85f",
    "--color-surface-1": "#0a1a26",
    "--color-surface-2": "#10283a",
    "--color-surface-3": "#19364a",
    "--color-text-1": "#f0fafd",
    "--color-text-2": "#a4c0cb",
    "--status-danger-fg": "#ff788a",
    "--status-disabled-fg": "#a4c0cb",
    "--status-in-progress-fg": "#47e0e5",
    "--status-attention-fg": "#ee80c6",
    "--status-not-applicable-fg": "#b4c6ce",
    "--status-success-fg": "#5ed39a",
    "--status-unknown-fg": "#b89af8",
    "--status-warning-fg": "#f4bd55",
  });
  assertExactTokens(light, {
    "--color-action": "#006e83",
    "--color-border": "#bcd4df",
    "--color-border-strong": "#6d8a9b",
    "--color-canvas": "#eef8fc",
    "--color-evidence": "#665fe8",
    "--color-series-1": "#007a91",
    "--color-series-2": "#4e5fd1",
    "--color-series-3": "#a33c94",
    "--color-series-4": "#c34b48",
    "--color-series-5": "#826800",
    "--color-surface-1": "#fcfeff",
    "--color-surface-2": "#e1f3f5",
    "--color-surface-3": "#e9e7fa",
    "--color-text-1": "#102033",
    "--color-text-2": "#506476",
    "--status-danger-fg": "#b22e45",
    "--status-disabled-fg": "#506476",
    "--status-in-progress-fg": "#006e83",
    "--status-attention-fg": "#8b2d78",
    "--status-not-applicable-fg": "#506476",
    "--status-success-fg": "#187a52",
    "--status-unknown-fg": "#6c45b8",
    "--status-warning-fg": "#8a5a00",
  });
  assertExactTokens(brandDark, {
    "--brand-boundary-strong": "#4d7183",
    "--brand-context-a": "#47e0e5",
    "--brand-context-b": "#8fa7ff",
    "--brand-evidence-rail": "#69d8e8",
    "--brand-presentation-surface": "#06101c",
  });
  assertExactTokens(brandLight, {
    "--brand-boundary-strong": "#6d8a9b",
    "--brand-context-a": "#007a91",
    "--brand-context-b": "#4e5fd1",
    "--brand-evidence-rail": "#007a91",
    "--brand-presentation-surface": "#eef8fc",
  });
  for (const tokens of [dark, light]) {
    const text = requiredToken(tokens, "--color-text-1");
    const secondaryText = requiredToken(tokens, "--color-text-2");
    const surface = requiredToken(tokens, "--color-surface-1");
    const onAction = requiredToken(tokens, "--color-on-action");
    const action = requiredToken(tokens, "--color-action");
    const focus = requiredToken(tokens, "--color-focus");
    const border = requiredToken(tokens, "--color-border-strong");
    assert.ok(contrast(text, surface) >= 7);
    assert.ok(contrast(secondaryText, surface) >= 4.5);
    assert.ok(contrast(onAction, action) >= 4.5);
    assert.ok(contrast(focus, surface) >= 3);
    assert.ok(contrast(border, surface) >= 3);
    for (const status of [
      "success",
      "warning",
      "in-progress",
      "attention",
      "danger",
      "unknown",
      "unsupported",
      "unauthorized",
      "disabled",
      "not-applicable",
    ]) {
      assert.ok(
        contrast(
          requiredToken(tokens, `--status-${status}-fg`),
          requiredToken(tokens, `--status-${status}-bg`),
        ) >= 4.5,
        `${status} status contrast is below 4.5:1`,
      );
    }
  }
});

void test("candidate styling keeps raw colors inside the token source", async () => {
  const [component, styles] = await Promise.all([
    readFile(new URL("./workbench.tsx", import.meta.url), "utf8"),
    readFile(new URL("./workbench.css", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(component, rawColorPattern);
  assert.doesNotMatch(styles, rawColorPattern);
});

void test("candidate styles declare responsive and preference fallbacks", async () => {
  const [tokens, styles] = await Promise.all([
    readFile(new URL("./candidate-tokens.css", import.meta.url), "utf8"),
    readFile(new URL("./workbench.css", import.meta.url), "utf8"),
  ]);

  for (const density of [5, 6, 7, 8, 9]) {
    assert.match(tokens, new RegExp(`data-density="${String(density)}"`, "u"));
  }
  assert.match(tokens, /prefers-reduced-motion: reduce/u);
  assert.match(tokens, /\[data-motion="purposeful"\]/u);
  assert.match(tokens, /prefers-reduced-transparency: reduce/u);
  assert.match(tokens, /forced-colors: active/u);
  assert.doesNotMatch(tokens, /--frame-surface/u);
  assert.match(styles, /var\(--color-canvas\) var\(--frame-opacity\)/u);
  assert.match(styles, /@container \(max-width: 30rem\)/u);
  assert.match(styles, /@media \(max-width: 60rem\)/u);
  assert.match(styles, /min-height: 2\.75rem/u);
  assert.match(
    styles,
    /@media \(max-width: 40rem\), \(pointer: coarse\)[\s\S]*?\.validation-controls select\s*\{[\s\S]*?font-size: 1rem;/u,
  );
  assert.match(styles, /\.context-help\s*\{[\s\S]*?flex: 1 1 100%;/u);
  assert.match(styles, /\.context-help__content\[hidden\]/u);
  assert.match(styles, /FunnelDisplay-Latin\.ttf/u);
  assert.match(styles, /Inter-Latin\.ttf/u);
  assert.match(styles, /mark-check__forced-color/u);
  assert.match(styles, /flex: 0 0 5rem/u);
});
