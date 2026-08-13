import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { resolve } from "node:path";

import {
  shouldTraverseManifestDirectory,
  validateDependencyState,
} from "./dependency-policy.mjs";
import {
  extractHtmlResourceReferences,
  extractJavaScriptModuleReferences,
  extractSvgResourceReferences,
  findUnsafeJavaScript,
  validateCspDocument,
  validateLocalAssetReference,
  validateRuntimeNotice,
} from "./distribution-policy.mjs";
import {
  isForbiddenTrackedRepositoryPath,
  shouldTraverseOperationalDirectory,
} from "./repository-boundary-policy.mjs";

const allowedLicenses = new Set(["MIT"]);
const validIntegrity = `sha512-${Buffer.alloc(64, 1).toString("base64")}`;
const validPolicy = {
  directDependencies: [
    {
      license: "MIT",
      manifest: "apps/studio/package.json",
      name: "react",
      scope: "runtime",
      version: "1.2.3",
    },
    {
      license: "MIT",
      manifest: "package.json",
      name: "lint-tool",
      scope: "development",
      version: "4.5.6",
    },
  ],
  distributedRuntimePackages: [
    { license: "MIT", name: "react", version: "1.2.3" },
  ],
  revision: "TEST-01",
};
/** @type {Map<string, unknown>} */
const validManifests = new Map([
  [
    "apps/studio/package.json",
    { dependencies: { react: "1.2.3" }, name: "studio" },
  ],
  ["package.json", { devDependencies: { "lint-tool": "4.5.6" }, name: "root" }],
]);
/** @type {{ lockfileVersion: number, packages: Record<string, Record<string, unknown>> }} */
const validLock = {
  lockfileVersion: 3,
  packages: {
    "": { devDependencies: { "lint-tool": "4.5.6" } },
    "apps/studio": { dependencies: { react: "1.2.3" } },
    "node_modules/lint-tool": {
      dev: true,
      integrity: validIntegrity,
      license: "MIT",
      resolved: "https://registry.npmjs.org/lint-tool/-/lint-tool-4.5.6.tgz",
      version: "4.5.6",
    },
    "node_modules/react": {
      integrity: validIntegrity,
      license: "MIT",
      resolved: "https://registry.npmjs.org/react/-/react-1.2.3.tgz",
      version: "1.2.3",
    },
  },
};

const validCsp =
  "default-src 'self'; base-uri 'none'; connect-src 'self'; font-src 'self'; form-action 'none'; img-src 'self' data:; object-src 'none'; script-src 'self'; style-src 'self'";

void test("dependency policy accepts an exact registered graph", () => {
  assert.deepEqual(
    validateDependencyState({
      allowedLicenses,
      lock: validLock,
      manifests: validManifests,
      policy: validPolicy,
    }),
    [],
  );
});

void test("dependency policy rejects an unregistered development package", () => {
  const manifests = new Map(validManifests);
  manifests.set("package.json", {
    devDependencies: { "lint-tool": "4.5.6", surprise: "7.8.9" },
  });
  const lock = structuredClone(validLock);
  lock.packages[""] = {
    devDependencies: { "lint-tool": "4.5.6", surprise: "7.8.9" },
  };
  lock.packages["node_modules/surprise"] = {
    dev: true,
    integrity: validIntegrity,
    license: "MIT",
    resolved: "https://registry.npmjs.org/surprise/-/surprise-7.8.9.tgz",
    version: "7.8.9",
  };

  assert.ok(
    validateDependencyState({
      allowedLicenses,
      lock,
      manifests,
      policy: validPolicy,
    }).some((failure) =>
      failure.includes("unregistered development dependency"),
    ),
  );
});

void test("dependency policy rejects unregistered runtime transitives", () => {
  const lock = structuredClone(validLock);
  lock.packages["node_modules/surprise-runtime"] = {
    integrity: validIntegrity,
    license: "MIT",
    resolved:
      "https://registry.npmjs.org/surprise-runtime/-/surprise-runtime-1.0.0.tgz",
    version: "1.0.0",
  };

  assert.ok(
    validateDependencyState({
      allowedLicenses,
      lock,
      manifests: validManifests,
      policy: validPolicy,
    }).some((failure) =>
      failure.includes("unexpected distributed runtime dependency"),
    ),
  );
});

void test("dependency policy rejects malformed SHA-512 integrity", () => {
  const lock = structuredClone(validLock);
  const metadata = lock.packages["node_modules/react"];
  assert.ok(metadata);
  metadata["integrity"] = "sha512-test";

  assert.ok(
    validateDependencyState({
      allowedLicenses,
      lock,
      manifests: validManifests,
      policy: validPolicy,
    }).some((failure) =>
      failure.includes("invalid SHA-512 lockfile integrity"),
    ),
  );
});

void test("manifest discovery excludes only the root reference boundary", () => {
  assert.equal(shouldTraverseManifestDirectory("resources"), true);
  assert.equal(shouldTraverseManifestDirectory("resources", ""), false);
  assert.equal(
    shouldTraverseManifestDirectory("resources", "apps/studio"),
    true,
  );
  assert.equal(shouldTraverseManifestDirectory("node_modules"), false);
});

void test("repository quarantine applies only at the root boundary", () => {
  assert.equal(shouldTraverseOperationalDirectory("", "resources"), false);
  assert.equal(shouldTraverseOperationalDirectory("", "research"), false);
  assert.equal(
    shouldTraverseOperationalDirectory("apps/studio/src", "resources"),
    true,
  );
  assert.equal(
    shouldTraverseOperationalDirectory("packages/application/src", "research"),
    true,
  );
  assert.equal(
    shouldTraverseOperationalDirectory("apps/studio", "node_modules"),
    false,
  );
  assert.equal(isForbiddenTrackedRepositoryPath("resources"), true);
  assert.equal(
    isForbiddenTrackedRepositoryPath("resources/reference/file.ts"),
    true,
  );
  assert.equal(
    isForbiddenTrackedRepositoryPath("apps/studio/src/resources/file.ts"),
    false,
  );
});

void test("root test discovery covers every supported project convention", async () => {
  const manifest = JSON.parse(
    await readFile(resolve(import.meta.dirname, "../../package.json"), "utf8"),
  );
  assert.equal(
    manifest.scripts?.test,
    'node --test --test-isolation=none "apps/**/*.{test,spec}.{ts,tsx}" "packages/**/*.{test,spec}.{ts,tsx}" "tools/**/*.{test,spec}.mjs"',
  );
});

void test("CSP validator requires the exact reviewed directives", () => {
  const validHtml = `<html><head><meta content="${validCsp}" http-equiv="Content-Security-Policy"><script src="./app.js"></script></head></html>`;
  assert.deepEqual(validateCspDocument(validHtml), []);
  assert.deepEqual(
    validateCspDocument(
      validHtml.replace("connect-src 'self'", "connect-src 'none'"),
      {
        connectSources: ["'none'"],
      },
    ),
    [],
  );
  assert.ok(
    validateCspDocument(validHtml, { connectSources: ["'none'"] }).some(
      (failure) => failure.includes("connect-src must be exactly"),
    ),
  );

  assert.ok(
    validateCspDocument(
      validHtml.replace(
        "script-src 'self'",
        "script-src 'self' 'unsafe-inline'",
      ),
    ).some((failure) => failure.includes("script-src must be exactly")),
  );
  assert.ok(
    validateCspDocument(validHtml.replace("; object-src 'none'", "")).some(
      (failure) => failure.includes("object-src must be exactly"),
    ),
  );
  assert.ok(
    validateCspDocument(
      validHtml.replace(
        "; style-src 'self'",
        "; style-src 'self'; script-src-elem *",
      ),
    ).some((failure) => failure.includes("unreviewed directive")),
  );
  assert.ok(
    validateCspDocument(
      `<html><head></head><body><meta content="${validCsp}" http-equiv="Content-Security-Policy"><script src="./app.js"></script></body></html>`,
    ).some((failure) => failure.includes("inside the document head")),
  );
  assert.ok(
    validateCspDocument(
      `<html><head><meta content="${validCsp}" http-equiv="refresh" http-equiv="Content-Security-Policy"><script src="./app.js"></script></head></html>`,
    ).some((failure) => failure.includes("repeats attribute http-equiv")),
  );
});

void test("JavaScript validator rejects common dynamic-code variants", () => {
  const unsafeSources = [
    'Function("return 1")',
    'new Function ("return 1")',
    'globalThis["Function"]("return 1")',
    'globalThis["Function"]["call"](null, "return 1")',
    'Function["call"](null, "return 1")',
    '(globalThis.Function)("return 1")',
    '(0, eval)("1")',
    'Reflect.construct(Function, ["return 1"])',
    'Reflect.construct(globalThis["Function"], ["return 1"])',
    'value.filter.constructor("return 1")',
    'value["filter"]["constructor"]("return 1")',
    'const F = Function; F("return 1")',
    'globalThis[`Function`]("return 1")',
    "value.filter.constructor(code)",
    'setTimeout("bad", 0)',
  ];
  for (const source of unsafeSources) {
    assert.notDeepEqual(findUnsafeJavaScript(source), [], source);
  }
  assert.deepEqual(
    findUnsafeJavaScript(
      'function FunctionName() {} new Event("x"); event.constructor(event.type);',
    ),
    [],
  );
});

void test("emitted resource references must resolve inside the distribution", () => {
  const files = new Set(["assets/app.js", "assets/icon.svg", "index.html"]);
  assert.equal(
    validateLocalAssetReference("./assets/app.js", files, "index.html"),
    undefined,
  );
  assert.equal(
    validateLocalAssetReference("#symbol", files, "assets/icon.svg"),
    undefined,
  );
  for (const reference of [
    "https://example.test/app.js",
    "//example.test/app.js",
    "/assets/app.js",
    "data:text/javascript,alert(1)",
    "../../outside.js",
    "./assets/missing.js",
  ]) {
    assert.notEqual(
      validateLocalAssetReference(reference, files, "index.html"),
      undefined,
      reference,
    );
  }

  assert.deepEqual(
    extractHtmlResourceReferences(
      '<script src="./assets/app.js"></script><a href="https://example.test">Help</a>',
    ),
    [{ context: "<script> src", reference: "./assets/app.js" }],
  );
  assert.deepEqual(
    extractJavaScriptModuleReferences(
      'import "./chunk.js"; new URL("./icon.svg", import.meta.url);',
    ),
    [
      {
        context: "JavaScript side-effect import",
        reference: "./chunk.js",
      },
      { context: "JavaScript import URL", reference: "./icon.svg" },
    ],
  );
  for (const source of [
    'import/*comment*/("https://example.test/x.js")',
    "import(`https://example.test/x.js`)",
    "new URL(`https://example.test/x.svg`, import.meta.url)",
  ]) {
    const [reference] = extractJavaScriptModuleReferences(source);
    assert.ok(reference, source);
    assert.notEqual(
      validateLocalAssetReference(reference.reference, files, "assets/app.js"),
      undefined,
      source,
    );
  }
  assert.deepEqual(
    extractSvgResourceReferences(
      '<svg><use href="#mark"/><image xlink:href="./texture.webp"/></svg>',
    ),
    [
      { context: "SVG href", reference: "#mark" },
      { context: "SVG xlink:href", reference: "./texture.webp" },
    ],
  );
});

void test("runtime notice carries a complete MIT section for every package", async () => {
  const notice = await readFile(
    resolve(
      import.meta.dirname,
      "../../apps/studio/public/THIRD_PARTY_NOTICES.txt",
    ),
    "utf8",
  );
  const packages = [
    { displayName: "React", packageName: "react", version: "19.2.6" },
    {
      displayName: "React DOM",
      packageName: "react-dom",
      version: "19.2.6",
    },
    {
      displayName: "Scheduler",
      packageName: "scheduler",
      version: "0.27.0",
    },
  ];
  assert.deepEqual(validateRuntimeNotice(notice, packages), []);
  assert.ok(
    validateRuntimeNotice(
      notice.replace("Permission is hereby granted", "Permission was omitted"),
      packages,
    ).some((failure) => failure.includes("complete MIT notice is missing")),
  );
});
