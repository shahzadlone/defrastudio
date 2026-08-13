const excludedOperationalDirectoryNames = new Set([
  ".git",
  "dist",
  "node_modules",
]);
const quarantinedRootDirectoryNames = new Set(["research", "resources"]);

/**
 * @param {string} repositoryRelativeParent
 * @param {string} directoryName
 * @returns {boolean}
 */
export function shouldTraverseOperationalDirectory(
  repositoryRelativeParent,
  directoryName,
) {
  if (excludedOperationalDirectoryNames.has(directoryName)) return false;
  return !(
    repositoryRelativeParent === "" &&
    quarantinedRootDirectoryNames.has(directoryName)
  );
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function isForbiddenTrackedRepositoryPath(path) {
  return path === "resources" || path.startsWith("resources/");
}
