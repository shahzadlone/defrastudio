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
const selectedApplicationRule = workspaceRules["packages/application"];

if (selectedApplicationRule === undefined) {
  throw new Error("The application workspace boundary rule is missing.");
}

const applicationRule = selectedApplicationRule;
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
    [reference("import", "typescript"), /unreviewed production import/],
    [
      reference("import", "@defrastudio/application"),
      /unreviewed production import/,
    ],
    [
      reference("import", "@defrastudio/application/other-subpath"),
      /unreviewed production import/,
    ],
    [
      reference("import", "@defrastudio/application/fixture-shell/internal"),
      /unreviewed production import/,
    ],
    [
      reference("import", "@defrastudio/domain"),
      /unreviewed production import/,
    ],
    [
      reference("import", "../../../packages/application/src/fixture-shell.ts"),
      /crosses its registered source boundary/,
    ],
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

void test("Studio production code may import only the exact fixture-shell application subpath", () => {
  for (const moduleReference of [
    reference("import", "@defrastudio/application/fixture-shell"),
    reference("import-type", "@defrastudio/application/fixture-shell"),
  ]) {
    assert.equal(
      validateReference("apps/studio/src/app.ts", moduleReference),
      null,
    );
  }

  for (const specifier of [
    "@defrastudio/application",
    "@defrastudio/application/fixture-shell/",
    "@defrastudio/application/fixture-shell/internal",
    "@defrastudio/application/shell-routing",
    "@defrastudio/domain",
  ]) {
    assert.match(
      validateReference(
        "apps/studio/src/app.ts",
        reference("import", specifier),
      ) ?? "",
      /unreviewed production import/,
    );
  }
});

void test("test code may use Node, server rendering, and reviewed fixtures", () => {
  const cases = [
    reference("import", "node:assert/strict"),
    reference("import", "@defrastudio/application/fixture-shell"),
    reference("import", "react-dom/server"),
    reference("import", "typescript"),
    reference("import", "../../../fixtures/example.json"),
  ];

  for (const moduleReference of cases) {
    assert.equal(
      validateReference("apps/studio/src/app.test.ts", moduleReference),
      null,
    );
  }

  for (const specifier of [
    "@defrastudio/application",
    "@defrastudio/application/fixture-shell/",
    "@defrastudio/application/fixture-shell/internal",
    "@defrastudio/application/shell-routing",
    "@defrastudio/domain",
  ]) {
    assert.match(
      validateReference(
        "apps/studio/src/app.test.ts",
        reference("import", specifier),
      ) ?? "",
      /unreviewed test import/,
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

void test("application production code may import only domain and its own source", () => {
  for (const moduleReference of [
    reference("import", "@defrastudio/domain"),
    reference("import-type", "@defrastudio/domain"),
    reference("import", "./request-registry.js"),
  ]) {
    assert.equal(
      validateApplicationReference(
        "packages/application/src/coordinator.ts",
        moduleReference,
      ),
      null,
    );
  }

  for (const moduleReference of [
    reference("import", "@defrastudio/application"),
    reference("import", "@defrastudio/domain/node-profile-key"),
    reference("import", "@defrastudio/domain/internal"),
    reference("import", "@defrastudio/domain/node-profile-key/internal"),
    reference("import", "react"),
    reference("import", "node:crypto"),
    reference("import", "undici"),
    reference("import", "../../domain/src/index.ts"),
    reference("import", "../../../apps/studio/src/app.ts"),
    reference("import", "../../../tools/quality/helper.mjs"),
  ]) {
    assert.notEqual(
      validateApplicationReference(
        "packages/application/src/coordinator.ts",
        moduleReference,
      ),
      null,
    );
  }
});

void test("shell routing may import only the narrow profile-key domain entry", () => {
  assert.equal(
    validateApplicationReference(
      "packages/application/src/shell-routing.ts",
      reference("import", "@defrastudio/domain/node-profile-key"),
    ),
    null,
  );

  for (const specifier of [
    "@defrastudio/domain",
    "@defrastudio/domain/internal",
    "@defrastudio/domain/node-profile-key/internal",
  ]) {
    assert.match(
      validateApplicationReference(
        "packages/application/src/shell-routing.ts",
        reference("import", specifier),
      ) ?? "",
      /unreviewed production import/,
    );
  }
});

void test("application tests may add Node and fixtures but no platform or reverse imports", () => {
  for (const moduleReference of [
    reference("import", "@defrastudio/application/fixture-shell"),
    reference("import", "@defrastudio/domain"),
    reference("import", "node:assert/strict"),
    reference("import", "../../../fixtures/golden/request.json"),
  ]) {
    assert.equal(
      validateApplicationReference(
        "packages/application/src/coordinator.test.ts",
        moduleReference,
      ),
      null,
    );
  }

  for (const moduleReference of [
    reference("import", "react"),
    reference("import", "react-dom/server"),
    reference("import", "@defrastudio/application"),
    reference("import", "@defrastudio/application/fixture-shell/internal"),
    reference("import", "@defrastudio/domain/node-profile-key"),
    reference("import", "../../../apps/studio/src/app.ts"),
    reference("import", "../../domain/src/index.ts"),
  ]) {
    assert.notEqual(
      validateApplicationReference(
        "packages/application/src/coordinator.test.ts",
        moduleReference,
      ),
      null,
    );
  }
});

void test("domain cannot reverse-import the application workspace", () => {
  for (const moduleReference of [
    reference("import", "@defrastudio/application"),
    reference("import", "../../application/src/index.ts"),
  ]) {
    assert.notEqual(
      validateModuleReference({
        filePath: `${repositoryRoot}/packages/domain/src/context.ts`,
        reference: moduleReference,
        repositoryRoot,
        rule: domainRule,
      }),
      null,
    );
  }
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
 * @param {string} file
 * @param {import("./boundary-rules.mjs").ModuleReference} moduleReference
 */
function validateApplicationReference(file, moduleReference) {
  return validateModuleReference({
    filePath: `${repositoryRoot}/${file}`,
    reference: moduleReference,
    repositoryRoot,
    rule: applicationRule,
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
