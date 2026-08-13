import { access, readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, relative, resolve } from "node:path";

import { shouldTraverseOperationalDirectory } from "./repository-boundary-policy.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const checkedExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".sh",
  ".svg",
  ".toml",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);
const checkedBasenames = new Set([
  ".gitignore",
  ".node-version",
  ".npmrc",
  ".nvmrc",
  ".prettierignore",
  "LICENSE",
]);

/** @type {string[]} */
const textPaths = [];

/**
 * @param {string} directory
 * @returns {Promise<void>}
 */
async function collectTextPaths(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const repositoryRelativeParent = relative(repositoryRoot, directory)
    .split("\\")
    .join("/");
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (
      entry.isDirectory() &&
      shouldTraverseOperationalDirectory(repositoryRelativeParent, entry.name)
    ) {
      await collectTextPaths(path);
    } else if (
      entry.isFile() &&
      (checkedExtensions.has(extname(entry.name)) ||
        checkedBasenames.has(entry.name))
    ) {
      textPaths.push(path);
    }
  }
}

/**
 * @param {string} rawDestination
 * @returns {string | undefined}
 */
function localDestination(rawDestination) {
  const trimmed = rawDestination.trim();
  const destination = trimmed.startsWith("<")
    ? trimmed.slice(1, trimmed.indexOf(">"))
    : (trimmed.split(/\s+/u)[0] ?? "");

  if (
    destination.length === 0 ||
    destination.startsWith("#") ||
    destination.startsWith("//") ||
    /^[a-z][a-z\d+.-]*:/iu.test(destination)
  ) {
    return undefined;
  }

  return decodeURIComponent(destination.split(/[?#]/u)[0] ?? "");
}

await collectTextPaths(repositoryRoot);

let markdownLinkCount = 0;
/** @type {string[]} */
const failures = [];

for (const path of textPaths.sort()) {
  const content = await readFile(path, "utf8");
  const relativePath = path.slice(repositoryRoot.length + 1);
  const lines = content.split("\n");

  for (const [lineIndex, line] of lines.entries()) {
    if (/[\t ]+$/u.test(line)) {
      failures.push(`${relativePath}:${lineIndex + 1}: trailing whitespace`);
    }
  }

  if (extname(path) !== ".md") {
    continue;
  }

  for (const match of content.matchAll(/!?\[[^\]]*\]\(([^)\n]+)\)/gu)) {
    const destination = localDestination(match[1] ?? "");
    if (destination === undefined) {
      continue;
    }

    markdownLinkCount += 1;
    const targetPath = destination.startsWith("/")
      ? join(repositoryRoot, destination)
      : resolve(dirname(path), destination);

    if (
      targetPath !== repositoryRoot &&
      !targetPath.startsWith(`${repositoryRoot}/`)
    ) {
      failures.push(`${relativePath}: link escapes repository: ${destination}`);
      continue;
    }

    try {
      await access(targetPath);
    } catch {
      failures.push(
        `${relativePath}: missing local link target: ${destination}`,
      );
    }
  }
}

if (failures.length > 0) {
  throw new Error(`Content checks failed:\n${failures.join("\n")}`);
}

console.log(
  `Content checks passed (${textPaths.length} text files, ${markdownLinkCount} local Markdown links).`,
);
