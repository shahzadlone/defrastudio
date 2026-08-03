import { access, readFile, readdir } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

import {
  extractModuleReferences,
  validateModuleReference,
  validateWorkspaceRegistration,
  workspaceRules,
} from "./boundary-rules.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const sourceExtensions = new Set([".js", ".jsx", ".mjs", ".ts", ".tsx"]);

/**
 * @param {string} directory
 * @returns {Promise<string[]>}
 */
async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path)));
    } else if (entry.isFile() && sourceExtensions.has(extname(entry.name))) {
      files.push(path);
    }
  }

  return files.sort();
}

/**
 * @param {"apps" | "packages"} kind
 * @returns {Promise<string[]>}
 */
async function discoverWorkspaces(kind) {
  const root = join(repositoryRoot, kind);

  try {
    const entries = await readdir(root, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => `${kind}/${entry.name}`)
      .sort();
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return [];
    throw error;
  }
}

/** @param {unknown} error */
function isNodeError(error) {
  return error instanceof Error && "code" in error;
}

const discoveredWorkspaces = [
  ...(await discoverWorkspaces("apps")),
  ...(await discoverWorkspaces("packages")),
];
const failures = validateWorkspaceRegistration(discoveredWorkspaces);
let sourceFileCount = 0;

for (const [workspace, rule] of Object.entries(workspaceRules)) {
  const manifestPath = join(repositoryRoot, workspace, "package.json");
  try {
    await access(manifestPath);
  } catch {
    failures.push(`${workspace}: registered workspace package.json is missing`);
    continue;
  }

  const sourceRoot = join(repositoryRoot, rule.sourceRoot);
  const files = await collectFiles(sourceRoot);
  sourceFileCount += files.length;

  for (const file of files) {
    const source = await readFile(file, "utf8");
    for (const reference of extractModuleReferences(source)) {
      const failure = validateModuleReference({
        filePath: file,
        reference,
        repositoryRoot,
        rule,
      });
      if (failure !== null) failures.push(failure);
    }
  }
}

if (failures.length > 0) {
  throw new Error(`Boundary check failed:\n${failures.join("\n")}`);
}

console.log(
  `Boundary check passed (${sourceFileCount} source files across ${discoveredWorkspaces.length} registered workspace).`,
);
