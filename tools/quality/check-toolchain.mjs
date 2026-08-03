import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const supportedArguments = new Set(["--require-installed-vite"]);

for (const argument of process.argv.slice(2)) {
  if (!supportedArguments.has(argument)) {
    throw new Error(`Unsupported toolchain-check argument: ${argument}`);
  }
}

const requireInstalledVite = process.argv.includes("--require-installed-vite");

/**
 * @param {string} relativePath
 * @returns {Promise<string>}
 */
async function readText(relativePath) {
  return (await readFile(join(repositoryRoot, relativePath), "utf8")).trim();
}

/**
 * @param {string} relativePath
 * @returns {Promise<Record<string, unknown>>}
 */
async function readJson(relativePath) {
  const parsed = JSON.parse(await readText(relativePath));
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new TypeError(`${relativePath} must contain a JSON object.`);
  }
  return /** @type {Record<string, unknown>} */ (parsed);
}

/**
 * @param {unknown} value
 * @param {string} label
 * @returns {Record<string, unknown>}
 */
function requireRecord(value, label) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new TypeError(`${label} must be an object.`);
  }
  return /** @type {Record<string, unknown>} */ (value);
}

/**
 * @param {unknown} value
 * @param {string} label
 * @returns {string}
 */
function requireString(value, label) {
  if (typeof value !== "string" || value.length === 0) {
    throw new TypeError(`${label} must be a non-empty string.`);
  }
  return value;
}

async function currentNpmVersion() {
  const userAgent = process.env["npm_config_user_agent"];
  const match = userAgent?.match(/(?:^|\s)npm\/([^\s]+)/u);
  if (match?.[1] !== undefined) {
    return match[1];
  }

  const npmManifestCandidates = [
    process.env["npm_execpath"] === undefined
      ? undefined
      : resolve(dirname(process.env["npm_execpath"]), "../package.json"),
    resolve(dirname(process.execPath), "../lib/node_modules/npm/package.json"),
    resolve(dirname(process.execPath), "../node_modules/npm/package.json"),
  ].filter((candidate) => candidate !== undefined);

  for (const manifestPath of npmManifestCandidates) {
    try {
      const parsed = JSON.parse(await readFile(manifestPath, "utf8"));
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed) &&
        typeof parsed["version"] === "string"
      ) {
        return parsed["version"];
      }
    } catch (error) {
      if (
        typeof error !== "object" ||
        error === null ||
        !("code" in error) ||
        error.code !== "ENOENT"
      ) {
        throw error;
      }
    }
  }

  throw new Error("Unable to determine the active npm version.");
}

const rootManifest = await readJson("package.json");
const lockfile = await readJson("package-lock.json");
const nodeVersion = await readText(".node-version");
const nvmVersion = await readText(".nvmrc");
const packageManager = requireString(
  rootManifest["packageManager"],
  "package.json packageManager",
);
const packageManagerMatch = packageManager.match(/^npm@(.+)$/u);

if (packageManagerMatch?.[1] === undefined) {
  throw new Error("package.json packageManager must pin an exact npm version.");
}

const npmVersion = packageManagerMatch[1];
const engines = requireRecord(rootManifest["engines"], "package.json engines");
const nodeMajor = Number.parseInt(nodeVersion.split(".")[0] ?? "", 10);

if (!Number.isSafeInteger(nodeMajor)) {
  throw new Error(`Invalid Node version in .node-version: ${nodeVersion}`);
}

if (nvmVersion !== nodeVersion) {
  throw new Error(
    `.nvmrc (${nvmVersion}) must match .node-version (${nodeVersion}).`,
  );
}

if (process.versions.node !== nodeVersion) {
  throw new Error(
    `Node ${nodeVersion} is required; current process is ${process.versions.node}.`,
  );
}

if (engines["node"] !== `>=${nodeVersion} <${nodeMajor + 1}`) {
  throw new Error(
    "package.json engines.node must match the exact baseline major.",
  );
}

if (engines["npm"] !== npmVersion) {
  throw new Error(
    "package.json engines.npm must match packageManager exactly.",
  );
}

const activeNpmVersion = await currentNpmVersion();
if (activeNpmVersion !== npmVersion) {
  throw new Error(
    `npm ${npmVersion} is required; current npm is ${activeNpmVersion}.`,
  );
}

const rootLockPackage = requireRecord(
  requireRecord(lockfile["packages"], "package-lock.json packages")[""],
  "package-lock.json root package",
);
const manifestDevelopmentDependencies = requireRecord(
  rootManifest["devDependencies"],
  "package.json devDependencies",
);
const lockDevelopmentDependencies = requireRecord(
  rootLockPackage["devDependencies"],
  "package-lock.json root devDependencies",
);
const expectedViteVersion = requireString(
  manifestDevelopmentDependencies["vite"],
  "package.json devDependencies.vite",
);

if (lockDevelopmentDependencies["vite"] !== expectedViteVersion) {
  throw new Error(
    "The manifest and lockfile must pin the same direct Vite version.",
  );
}

if (requireInstalledVite) {
  const installedVite = await readJson("node_modules/vite/package.json");
  const installedViteVersion = requireString(
    installedVite["version"],
    "installed Vite version",
  );

  if (installedViteVersion !== expectedViteVersion) {
    throw new Error(
      `Refusing to launch with Vite ${installedViteVersion}; install locked Vite ${expectedViteVersion} with npm ci --ignore-scripts.`,
    );
  }
}

console.log(
  `Toolchain contract passed (Node ${nodeVersion}, npm ${npmVersion}, Vite ${expectedViteVersion}${requireInstalledVite ? " installed" : " locked"}).`,
);
