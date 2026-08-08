import { dirname, relative, resolve, sep } from "node:path";

import ts from "typescript";

/** @typedef {"dynamic-import" | "export" | "import" | "import-equals" | "import-type" | "require"} ModuleReferenceKind */
/** @typedef {{ kind: ModuleReferenceKind, specifier: string | null }} ModuleReference */
/** @typedef {{ isolatedSourceRoots: readonly string[], productionImportOverrides?: Readonly<Record<string, ReadonlySet<string>>>, productionImports: ReadonlySet<string>, sourceRoot: string, testImports: ReadonlySet<string> }} WorkspaceRule */

const fixtureShellImport = "@defrastudio/application/fixture-shell";
const studioProductionImports = new Set([
  fixtureShellImport,
  "react",
  "react-dom/client",
]);
const studioTestImports = new Set([
  ...studioProductionImports,
  "react-dom/server",
  "typescript",
]);
const applicationImports = new Set(["@defrastudio/domain"]);
const applicationTestImports = new Set([
  ...applicationImports,
  "@defrastudio/application/fixture-shell",
]);
const applicationProductionImportOverrides = Object.freeze({
  "packages/application/src/shell-routing.ts": new Set([
    "@defrastudio/domain/node-profile-key",
  ]),
});

/** @type {Readonly<Record<string, WorkspaceRule>>} */
export const workspaceRules = Object.freeze({
  "apps/studio": Object.freeze({
    isolatedSourceRoots: Object.freeze(["apps/studio/src/component-workbench"]),
    productionImports: studioProductionImports,
    sourceRoot: "apps/studio/src",
    testImports: studioTestImports,
  }),
  "packages/domain": Object.freeze({
    isolatedSourceRoots: Object.freeze([]),
    productionImports: new Set(),
    sourceRoot: "packages/domain/src",
    testImports: new Set(),
  }),
  "packages/application": Object.freeze({
    isolatedSourceRoots: Object.freeze([]),
    productionImportOverrides: applicationProductionImportOverrides,
    productionImports: applicationImports,
    sourceRoot: "packages/application/src",
    testImports: applicationTestImports,
  }),
});

/**
 * @param {string} source
 * @returns {ModuleReference[]}
 */
export function extractModuleReferences(source) {
  const sourceFile = ts.createSourceFile(
    "boundary-input.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  /** @type {ModuleReference[]} */
  const references = [];

  /**
   * @param {ModuleReferenceKind} kind
   * @param {import("typescript").Expression | undefined} expression
   */
  function addReference(kind, expression) {
    references.push({
      kind,
      specifier:
        expression !== undefined && ts.isStringLiteralLike(expression)
          ? expression.text
          : null,
    });
  }

  /** @param {import("typescript").Node} node */
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      addReference("import", node.moduleSpecifier);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      addReference("export", node.moduleSpecifier);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      addReference("import-equals", node.moduleReference.expression);
    } else if (ts.isImportTypeNode(node)) {
      const argument = node.argument;
      addReference(
        "import-type",
        ts.isLiteralTypeNode(argument) ? argument.literal : undefined,
      );
    } else if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        addReference("dynamic-import", node.arguments[0]);
      } else if (
        ts.isIdentifier(node.expression) &&
        node.expression.text === "require"
      ) {
        addReference("require", node.arguments[0]);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return references;
}

/** @param {string} path */
export function isTestPath(path) {
  const normalized = normalizePath(path);
  return (
    /\.(?:spec|test)\.[^/]+$/.test(normalized) ||
    normalized.split("/").some((part) => part === "__tests__")
  );
}

/**
 * @param {{ filePath: string, reference: ModuleReference, repositoryRoot: string, rule: WorkspaceRule }} input
 * @returns {string | null}
 */
export function validateModuleReference({
  filePath,
  reference,
  repositoryRoot,
  rule,
}) {
  const displayPath = normalizePath(relative(repositoryRoot, filePath));
  const testFile = isTestPath(displayPath);
  const { kind, specifier } = reference;

  if (specifier === null) {
    return `${displayPath}: ${kind} must use a static string specifier`;
  }

  if (specifier.startsWith("node:")) {
    return testFile
      ? null
      : `${displayPath}: Node import ${specifier} in production code`;
  }

  if (!specifier.startsWith(".")) {
    const allowedImports = testFile
      ? rule.testImports
      : (rule.productionImportOverrides?.[displayPath] ??
        rule.productionImports);
    return allowedImports.has(specifier)
      ? null
      : `${displayPath}: unreviewed ${testFile ? "test" : "production"} import ${specifier}`;
  }

  const target = resolve(dirname(filePath), specifier);
  const relativeTarget = relative(repositoryRoot, target);
  const normalizedTarget = normalizePath(relativeTarget);
  const escapesRepository =
    relativeTarget === ".." || relativeTarget.startsWith(`..${sep}`);

  if (escapesRepository) {
    return `${displayPath}: import escapes the repository (${specifier})`;
  }

  if (testFile && isFixturePath(normalizedTarget)) return null;

  if (!isWithin(normalizedTarget, rule.sourceRoot)) {
    return `${displayPath}: import crosses its registered source boundary (${specifier})`;
  }

  for (const isolatedRoot of rule.isolatedSourceRoots) {
    if (
      isWithin(normalizedTarget, isolatedRoot) &&
      !isWithin(displayPath, isolatedRoot)
    ) {
      return `${displayPath}: import crosses into isolated candidate source (${specifier})`;
    }
  }

  if (!testFile && isTestPath(normalizedTarget)) {
    return `${displayPath}: production code imports test-only source (${specifier})`;
  }

  if (!testFile && isServerOnlyPath(normalizedTarget)) {
    return `${displayPath}: production code imports server-only source (${specifier})`;
  }

  return null;
}

/**
 * @param {string[]} discovered
 * @param {string[]} [registered]
 * @returns {string[]}
 */
export function validateWorkspaceRegistration(
  discovered,
  registered = Object.keys(workspaceRules),
) {
  const discoveredSet = new Set(discovered.map(normalizePath));
  const registeredSet = new Set(registered.map(normalizePath));
  const failures = [];

  for (const workspace of [...discoveredSet].sort()) {
    if (!registeredSet.has(workspace)) {
      failures.push(`Unregistered workspace directory: ${workspace}`);
    }
  }

  for (const workspace of [...registeredSet].sort()) {
    if (!discoveredSet.has(workspace)) {
      failures.push(`Registered workspace directory is missing: ${workspace}`);
    }
  }

  return failures;
}

/** @param {string} path */
function isFixturePath(path) {
  return path === "fixtures" || path.startsWith("fixtures/");
}

/** @param {string} path */
function isServerOnlyPath(path) {
  const parts = path.split("/");
  return (
    parts.some((part) => part === "server") || /\.server\.[^/]+$/.test(path)
  );
}

/**
 * @param {string} path
 * @param {string} root
 */
function isWithin(path, root) {
  const normalizedRoot = normalizePath(root);
  return path === normalizedRoot || path.startsWith(`${normalizedRoot}/`);
}

/** @param {string} path */
function normalizePath(path) {
  return path.split(sep).join("/");
}
