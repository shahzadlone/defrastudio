import { readFile, readdir } from "node:fs/promises";
import { basename, join, relative, resolve } from "node:path";

import {
  deriveWorkspaceManifestPaths,
  shouldTraverseManifestDirectory,
  validateDependencyState,
} from "./dependency-policy.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const lockPath = resolve(repositoryRoot, "package-lock.json");
const policyPath = resolve(
  repositoryRoot,
  "tools/quality/dependency-allowlist.json",
);
const allowedLicenses = new Set([
  "0BSD",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "BlueOak-1.0.0",
  "ISC",
  "MIT",
  "MPL-2.0",
]);

/**
 * @param {string} directory
 * @returns {Promise<string[]>}
 */
async function collectManifestPaths(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const manifests = [];
  const repositoryRelativeParent = relative(repositoryRoot, directory)
    .split("\\")
    .join("/");

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (
      entry.isDirectory() &&
      shouldTraverseManifestDirectory(entry.name, repositoryRelativeParent)
    ) {
      manifests.push(...(await collectManifestPaths(path)));
    } else if (entry.isFile() && basename(path) === "package.json") {
      manifests.push(path);
    }
  }

  return manifests.sort();
}

/**
 * @param {string} path
 * @returns {Promise<unknown>}
 */
async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

const manifestPaths = await collectManifestPaths(repositoryRoot);
/** @type {Map<string, unknown>} */
const manifests = new Map();
for (const path of manifestPaths) {
  const displayPath = relative(repositoryRoot, path).split("\\").join("/");
  manifests.set(displayPath, await readJson(path));
}

const lock = await readJson(lockPath);
const policy = await readJson(policyPath);
const workspaceResolution = deriveWorkspaceManifestPaths(
  manifests.get("package.json"),
  manifests.keys(),
);
const failures = [
  ...workspaceResolution.failures,
  ...validateDependencyState({
    allowedLicenses,
    lock,
    manifests,
    policy,
    workspaceManifestPaths: workspaceResolution.workspaceManifestPaths,
  }),
];

if (failures.length > 0) {
  throw new Error(`License/dependency check failed:\n${failures.join("\n")}`);
}

const lockPackageCount =
  typeof lock === "object" &&
  lock !== null &&
  "packages" in lock &&
  typeof lock.packages === "object" &&
  lock.packages !== null
    ? Object.entries(lock.packages).filter(
        ([path, metadata]) =>
          path.includes("node_modules/") &&
          typeof metadata === "object" &&
          metadata !== null &&
          !("link" in metadata && metadata.link === true),
      ).length
    : 0;

console.log(
  `License/dependency check passed (${manifestPaths.length} manifests, ${lockPackageCount} locked packages).`,
);
