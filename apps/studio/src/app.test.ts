import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { App } from "./app.ts";
import { toolchainReadiness } from "./readiness.ts";

void test("the neutral sentinel states the R01 product UI gate", () => {
  const markup = renderToStaticMarkup(App());

  assert.equal(
    markup,
    "<main><h1>DefraStudio</h1><p>The tooling scaffold is ready. Production UI remains gated by R01 validation.</p><dl><dt>Workspace state</dt><dd>tooling-only</dd><dt>Production interface</dt><dd>gated</dd></dl></main>",
  );
  assert.equal(Object.isFrozen(toolchainReadiness), true);
});

void test("the test-only readiness fixture exactly matches the sentinel", async () => {
  const fixtureUrl = new URL(
    "../../../fixtures/scenarios/r02-toolchain/ready.json",
    import.meta.url,
  );
  const fixture: unknown = JSON.parse(await readFile(fixtureUrl, "utf8"));

  assert.deepEqual(fixture, toolchainReadiness);
});
