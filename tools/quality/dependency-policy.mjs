import { dirname, posix } from "node:path";

/** @typedef {"development" | "optional" | "peer" | "runtime"} DependencyScope */
/** @type {readonly (readonly [string, DependencyScope])[]} */
const dependencyFields = [
  ["dependencies", "runtime"],
  ["devDependencies", "development"],
  ["optionalDependencies", "optional"],
  ["peerDependencies", "peer"],
];
const dependencyScopes = new Set([
  "development",
  "optional",
  "peer",
  "runtime",
]);
const excludedManifestDirectoryNames = new Set([
  ".git",
  "coverage",
  "dist",
  "node_modules",
  "test-results",
]);
const exactVersionPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/**
 * @param {string} name
 * @returns {boolean}
 */
export function shouldTraverseManifestDirectory(name) {
  return !excludedManifestDirectoryNames.has(name);
}

/**
 * @param {unknown} value
 * @returns {boolean}
 */
function isSha512Integrity(value) {
  if (
    typeof value !== "string" ||
    !/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(value)
  ) {
    return false;
  }
  const encodedDigest = value.slice("sha512-".length);
  if (encodedDigest.length % 4 !== 0) return false;
  const digest = Buffer.from(encodedDigest, "base64");
  return (
    digest.byteLength === 64 && digest.toString("base64") === encodedDigest
  );
}

/**
 * @typedef DirectDependencyPolicy
 * @property {string} license
 * @property {string} manifest
 * @property {string} name
 * @property {DependencyScope} scope
 * @property {string} version
 */
/**
 * @typedef RuntimePackagePolicy
 * @property {string} license
 * @property {string} name
 * @property {string} version
 */
/**
 * @typedef DependencyValidationInput
 * @property {ReadonlySet<string>} allowedLicenses
 * @property {ReadonlyMap<string, unknown>} manifests
 * @property {unknown} lock
 * @property {unknown} policy
 */

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * @param {unknown} value
 * @returns {value is string}
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

/**
 * @param {string} manifestPath
 * @param {string} name
 * @returns {string}
 */
function directKey(manifestPath, name) {
  return `${manifestPath}\u0000${name}`;
}

/**
 * @param {string} manifestPath
 * @returns {string}
 */
function lockManifestKey(manifestPath) {
  return manifestPath === "package.json" ? "" : posix.dirname(manifestPath);
}

/**
 * @param {string} packagePath
 * @returns {string}
 */
function packageNameFromLockPath(packagePath) {
  const marker = "node_modules/";
  const offset = packagePath.lastIndexOf(marker);
  return offset === -1
    ? packagePath
    : packagePath.slice(offset + marker.length);
}

/**
 * @param {Record<string, unknown>} lockPackages
 * @param {string} manifestPath
 * @param {string} name
 * @returns {Record<string, unknown> | undefined}
 */
function findLockedDependency(lockPackages, manifestPath, name) {
  const manifestDirectory = dirname(manifestPath).split("\\").join("/");
  const candidates = [];
  if (manifestDirectory !== ".") {
    candidates.push(`${manifestDirectory}/node_modules/${name}`);
  }
  candidates.push(`node_modules/${name}`);

  for (const candidate of candidates) {
    const value = lockPackages[candidate];
    if (isRecord(value)) return value;
  }
  return undefined;
}

/**
 * @param {unknown} policy
 * @param {ReadonlySet<string>} allowedLicenses
 * @param {string[]} failures
 * @returns {{ direct: DirectDependencyPolicy[], runtime: RuntimePackagePolicy[] }}
 */
function parsePolicy(policy, allowedLicenses, failures) {
  if (!isRecord(policy)) {
    failures.push("Dependency policy must be an object.");
    return { direct: [], runtime: [] };
  }
  if (!isNonEmptyString(policy["revision"])) {
    failures.push("Dependency policy revision is missing.");
  }

  const directValue = policy["directDependencies"];
  const runtimeValue = policy["distributedRuntimePackages"];
  if (!Array.isArray(directValue)) {
    failures.push("directDependencies must be an array.");
  }
  if (!Array.isArray(runtimeValue)) {
    failures.push("distributedRuntimePackages must be an array.");
  }

  /** @type {DirectDependencyPolicy[]} */
  const direct = [];
  for (const [index, value] of (Array.isArray(directValue)
    ? directValue
    : []
  ).entries()) {
    if (
      !isRecord(value) ||
      !isNonEmptyString(value["license"]) ||
      !isNonEmptyString(value["manifest"]) ||
      !isNonEmptyString(value["name"]) ||
      !isNonEmptyString(value["scope"]) ||
      !dependencyScopes.has(value["scope"]) ||
      !isNonEmptyString(value["version"])
    ) {
      failures.push(`Invalid direct dependency policy at index ${index}.`);
      continue;
    }
    if (!allowedLicenses.has(value["license"])) {
      failures.push(
        `${value["name"]}: direct policy uses unreviewed license ${value["license"]}`,
      );
    }
    if (!exactVersionPattern.test(value["version"])) {
      failures.push(`${value["name"]}: policy version is not exact.`);
    }
    direct.push({
      license: value["license"],
      manifest: value["manifest"],
      name: value["name"],
      scope: /** @type {DependencyScope} */ (value["scope"]),
      version: value["version"],
    });
  }

  /** @type {RuntimePackagePolicy[]} */
  const runtime = [];
  for (const [index, value] of (Array.isArray(runtimeValue)
    ? runtimeValue
    : []
  ).entries()) {
    if (
      !isRecord(value) ||
      !isNonEmptyString(value["license"]) ||
      !isNonEmptyString(value["name"]) ||
      !isNonEmptyString(value["version"])
    ) {
      failures.push(`Invalid runtime package policy at index ${index}.`);
      continue;
    }
    if (!allowedLicenses.has(value["license"])) {
      failures.push(
        `${value["name"]}: runtime policy uses unreviewed license ${value["license"]}`,
      );
    }
    if (!exactVersionPattern.test(value["version"])) {
      failures.push(`${value["name"]}: runtime version is not exact.`);
    }
    runtime.push({
      license: value["license"],
      name: value["name"],
      version: value["version"],
    });
  }

  return { direct, runtime };
}

/**
 * Validate every direct dependency declaration against the exact machine
 * policy, then validate that policy against npm's lockfile package map.
 *
 * @param {DependencyValidationInput} input
 * @returns {string[]}
 */
export function validateDependencyState({
  allowedLicenses,
  manifests,
  lock,
  policy,
}) {
  /** @type {string[]} */
  const failures = [];
  const parsedPolicy = parsePolicy(policy, allowedLicenses, failures);
  const directPolicies = new Map();
  const runtimePolicies = new Map();

  for (const entry of parsedPolicy.direct) {
    const key = directKey(entry.manifest, entry.name);
    if (directPolicies.has(key)) {
      failures.push(`${entry.manifest}: duplicate policy for ${entry.name}`);
    } else {
      directPolicies.set(key, entry);
    }
  }
  for (const entry of parsedPolicy.runtime) {
    if (runtimePolicies.has(entry.name)) {
      failures.push(`Duplicate runtime package policy for ${entry.name}`);
    } else {
      runtimePolicies.set(entry.name, entry);
    }
  }

  const actualDirectKeys = new Set();
  /** @type {Map<string, Map<string, { scope: DependencyScope, version: string }>>} */
  const actualByManifest = new Map();

  for (const [manifestPath, manifestValue] of manifests) {
    if (!isRecord(manifestValue)) {
      failures.push(`${manifestPath}: manifest must be an object`);
      continue;
    }
    const actualDependencies = new Map();
    for (const [field, scopeValue] of dependencyFields) {
      const dependencies = manifestValue[field];
      if (dependencies === undefined) continue;
      if (!isRecord(dependencies)) {
        failures.push(`${manifestPath}: ${field} must be an object`);
        continue;
      }
      const scope = /** @type {DependencyScope} */ (scopeValue);
      for (const [name, version] of Object.entries(dependencies)) {
        if (!isNonEmptyString(version)) {
          failures.push(`${manifestPath}: ${name} has an invalid version`);
          continue;
        }
        if (!exactVersionPattern.test(version)) {
          failures.push(`${manifestPath}: ${name} is not exactly pinned`);
        }
        if (actualDependencies.has(name)) {
          failures.push(
            `${manifestPath}: ${name} appears in more than one dependency scope`,
          );
          continue;
        }
        actualDependencies.set(name, { scope, version });
        const key = directKey(manifestPath, name);
        actualDirectKeys.add(key);
        const accepted = directPolicies.get(key);
        if (accepted === undefined) {
          failures.push(
            `${manifestPath}: unregistered ${scope} dependency ${name}`,
          );
          continue;
        }
        if (accepted.scope !== scope) {
          failures.push(
            `${manifestPath}: ${name} scope ${scope} does not match ${accepted.scope}`,
          );
        }
        if (accepted.version !== version) {
          failures.push(
            `${manifestPath}: ${name} version ${version} does not match ${accepted.version}`,
          );
        }
      }
    }
    actualByManifest.set(manifestPath, actualDependencies);
  }

  for (const [key, accepted] of directPolicies) {
    if (!manifests.has(accepted.manifest)) {
      failures.push(
        `${accepted.manifest}: policy references a missing manifest`,
      );
    } else if (!actualDirectKeys.has(key)) {
      failures.push(
        `${accepted.manifest}: policy dependency ${accepted.name} is not declared`,
      );
    }
    if (accepted.scope === "runtime") {
      const runtime = runtimePolicies.get(accepted.name);
      if (
        runtime === undefined ||
        runtime.version !== accepted.version ||
        runtime.license !== accepted.license
      ) {
        failures.push(
          `${accepted.name}: direct runtime policy is absent or differs from distributed runtime policy`,
        );
      }
    }
  }

  if (
    !isRecord(lock) ||
    lock["lockfileVersion"] !== 3 ||
    !isRecord(lock["packages"])
  ) {
    failures.push("Expected an npm lockfileVersion 3 package map.");
    return failures.sort();
  }
  const lockPackages = lock["packages"];

  for (const [manifestPath, actualDependencies] of actualByManifest) {
    const lockKey = lockManifestKey(manifestPath);
    const lockManifest = lockPackages[lockKey];
    if (actualDependencies.size > 0 && !isRecord(lockManifest)) {
      failures.push(
        `${manifestPath}: dependency declarations are absent from lockfile`,
      );
      continue;
    }
    if (!isRecord(lockManifest)) continue;

    for (const [name, actual] of actualDependencies) {
      let lockedField;
      if (actual.scope === "runtime") {
        lockedField = lockManifest["dependencies"];
      } else if (actual.scope === "development") {
        lockedField = lockManifest["devDependencies"];
      } else if (actual.scope === "optional") {
        lockedField = lockManifest["optionalDependencies"];
      } else {
        lockedField = lockManifest["peerDependencies"];
      }
      const lockedVersion = isRecord(lockedField)
        ? lockedField[name]
        : undefined;
      if (lockedVersion !== actual.version) {
        failures.push(
          `${manifestPath}: lockfile declaration for ${name} does not match ${actual.version}`,
        );
      }

      const metadata = findLockedDependency(lockPackages, manifestPath, name);
      if (metadata === undefined) {
        failures.push(
          `${manifestPath}: ${name} is missing from lockfile packages`,
        );
        continue;
      }
      const accepted = directPolicies.get(directKey(manifestPath, name));
      if (metadata["version"] !== actual.version) {
        failures.push(
          `${name}: locked package version does not match manifest`,
        );
      }
      if (accepted !== undefined && metadata["license"] !== accepted.license) {
        failures.push(
          `${name}: locked license ${String(metadata["license"])} does not match ${accepted.license}`,
        );
      }
      if (actual.scope === "runtime" && metadata["dev"] === true) {
        failures.push(`${name}: runtime dependency is marked development-only`);
      }
      if (actual.scope === "development" && metadata["dev"] !== true) {
        failures.push(`${name}: development dependency is in runtime scope`);
      }
    }
  }

  const observedRuntime = new Set();
  for (const [packagePath, metadata] of Object.entries(lockPackages)) {
    if (
      !packagePath.includes("node_modules/") ||
      !isRecord(metadata) ||
      metadata["link"] === true
    ) {
      continue;
    }
    const name = packageNameFromLockPath(packagePath);
    const license = metadata["license"];
    if (!isNonEmptyString(license)) {
      failures.push(`${name}: missing SPDX license metadata`);
    } else if (!allowedLicenses.has(license)) {
      failures.push(`${name}: unreviewed license ${license}`);
    }
    if (
      !isNonEmptyString(metadata["resolved"]) ||
      !metadata["resolved"].startsWith("https://registry.npmjs.org/")
    ) {
      failures.push(`${name}: missing canonical npm registry resolution`);
    }
    if (!isSha512Integrity(metadata["integrity"])) {
      failures.push(`${name}: invalid SHA-512 lockfile integrity`);
    }

    if (metadata["dev"] !== true) {
      observedRuntime.add(name);
      const accepted = runtimePolicies.get(name);
      if (accepted === undefined) {
        failures.push(`${name}: unexpected distributed runtime dependency`);
      } else {
        if (metadata["version"] !== accepted.version) {
          failures.push(
            `${name}: runtime version ${String(metadata["version"])} does not match ${accepted.version}`,
          );
        }
        if (license !== accepted.license) {
          failures.push(
            `${name}: runtime license ${String(license)} does not match ${accepted.license}`,
          );
        }
      }
    }
  }

  for (const name of runtimePolicies.keys()) {
    if (!observedRuntime.has(name)) {
      failures.push(
        `${name}: accepted runtime package is absent from lockfile`,
      );
    }
  }

  return failures.sort();
}
