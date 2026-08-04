import assert from "node:assert/strict";
import { test } from "node:test";

import {
  extractModuleReferences,
  validateModuleReference,
  validateWorkspaceRegistration,
  workspaceRules,
} from "./boundary-rules.mjs";

const repositoryRoot = "/workspace/defrastudio";
const selectedStudioRule = workspaceRules["apps/studio"];

if (selectedStudioRule === undefined) {
  throw new Error("The studio workspace boundary rule is missing.");
}

const studioRule = selectedStudioRule;
const selectedDomainRule = workspaceRules["packages/domain"];

if (selectedDomainRule === undefined) {
  throw new Error("The domain workspace boundary rule is missing.");
}

const domainRule = selectedDomainRule;

void test("module extraction covers every supported dependency syntax", () => {
  const references = extractModuleReferences(`
    import "side-effect";
    import value from "static-import";
    export { value } from "re-export";
    void import("lazy-import");
    const required = require("legacy-import");
    type Imported = import("type-import").Imported;
  `);

  assert.deepEqual(
    references.map(({ kind, specifier }) => [kind, specifier]),
    [
      ["import", "side-effect"],
      ["import", "static-import"],
      ["export", "re-export"],
      ["dynamic-import", "lazy-import"],
      ["require", "legacy-import"],
      ["import-type", "type-import"],
    ],
  );
});

void test("non-static dependency expressions are rejected", () => {
  const [dynamicReference, requireReference] = extractModuleReferences(`
    void import(moduleName);
    require(packageName);
  `);

  assert.ok(dynamicReference);
  assert.ok(requireReference);
  assert.match(
    validateReference("apps/studio/src/app.ts", dynamicReference) ?? "",
    /dynamic-import must use a static string specifier/,
  );
  assert.match(
    validateReference("apps/studio/src/app.ts", requireReference) ?? "",
    /require must use a static string specifier/,
  );
});

void test("production code cannot enter Node, server, test, fixture, or tool surfaces", () => {
  /** @type {Array<[import("./boundary-rules.mjs").ModuleReference, RegExp]>} */
  const cases = [
    [reference("import", "node:fs"), /Node import/],
    [reference("import", "react-dom/server"), /unreviewed production import/],
    [reference("import", "./app.test.ts"), /test-only source/],
    [
      reference("import", "../../../fixtures/example.json"),
      /crosses its registered source boundary/,
    ],
    [
      reference("import", "../../../tools/quality/helper.mjs"),
      /crosses its registered source boundary/,
    ],
    [reference("import", "./server/render.ts"), /server-only source/],
    [
      reference("import", "./component-workbench/workbench.tsx"),
      /isolated candidate source/,
    ],
  ];

  for (const [moduleReference, expected] of cases) {
    const failure = validateReference(
      "apps/studio/src/app.ts",
      moduleReference,
    );
    assert.match(failure ?? "", expected);
  }
});

void test("test code may use Node, server rendering, and reviewed fixtures", () => {
  const cases = [
    reference("import", "node:assert/strict"),
    reference("import", "react-dom/server"),
    reference("import", "../../../fixtures/example.json"),
  ];

  for (const moduleReference of cases) {
    assert.equal(
      validateReference("apps/studio/src/app.test.ts", moduleReference),
      null,
    );
  }
});

void test("the domain stays platform and dependency independent", () => {
  const cases = [
    reference("import", "react"),
    reference("import", "node:crypto"),
    reference("import", "unreviewed-package"),
    reference("import", "../../../apps/studio/src/app.ts"),
    reference("import", "../../../tools/quality/helper.mjs"),
  ];

  for (const moduleReference of cases) {
    const failure = validateModuleReference({
      filePath: `${repositoryRoot}/packages/domain/src/context.ts`,
      reference: moduleReference,
      repositoryRoot,
      rule: domainRule,
    });
    assert.notEqual(failure, null);
  }
});

void test("domain tests may use Node and repository fixtures only", () => {
  for (const moduleReference of [
    reference("import", "node:assert/strict"),
    reference("import", "../../../fixtures/golden/example.json"),
  ]) {
    assert.equal(
      validateModuleReference({
        filePath: `${repositoryRoot}/packages/domain/src/context.test.ts`,
        reference: moduleReference,
        repositoryRoot,
        rule: domainRule,
      }),
      null,
    );
  }

  assert.match(
    validateModuleReference({
      filePath: `${repositoryRoot}/packages/domain/src/context.test.ts`,
      reference: reference("import", "react"),
      repositoryRoot,
      rule: domainRule,
    }) ?? "",
    /unreviewed test import/,
  );
});

void test("workspace registration rejects both hidden and stale entries", () => {
  assert.deepEqual(
    validateWorkspaceRegistration(
      ["apps/studio", "apps/unreviewed"],
      ["apps/studio", "packages/missing"],
    ),
    [
      "Unregistered workspace directory: apps/unreviewed",
      "Registered workspace directory is missing: packages/missing",
    ],
  );
});

/**
 * @param {string} file
 * @param {import("./boundary-rules.mjs").ModuleReference} moduleReference
 */
function validateReference(file, moduleReference) {
  return validateModuleReference({
    filePath: `${repositoryRoot}/${file}`,
    reference: moduleReference,
    repositoryRoot,
    rule: studioRule,
  });
}

/**
 * @param {import("./boundary-rules.mjs").ModuleReferenceKind} kind
 * @param {string} specifier
 * @returns {import("./boundary-rules.mjs").ModuleReference}
 */
function reference(kind, specifier) {
  return { kind, specifier };
}
