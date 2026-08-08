import assert from "node:assert/strict";
import { test } from "node:test";

import {
  deriveWorkspaceManifestPaths,
  validateDependencyState,
} from "./dependency-policy.mjs";

/** @typedef {{ dependencies?: Record<string, string>, license: string, name: string, private: boolean, version: string }} TestManifest */
/** @typedef {{ lockfileVersion: number, packages: Record<string, Record<string, any>> }} TestLock */
/** @typedef {{ directDependencies: Array<{ license: string, manifest: string, name: string, scope: string, version: string }>, distributedRuntimePackages: Array<{ license: string, name: string, version: string }>, internalWorkspaceDependencies: Array<{ manifest: string, name: string, scope: string, targetManifest: string, version: string }>, revision: string }} TestPolicy */

const allowedLicenses = new Set(["MIT"]);
const validIntegrity = `sha512-${Buffer.alloc(64, 7).toString("base64")}`;

/** @type {TestPolicy} */
const internalPolicy = {
  directDependencies: [],
  distributedRuntimePackages: [],
  internalWorkspaceDependencies: [
    {
      manifest: "packages/application/package.json",
      name: "@defrastudio/domain",
      scope: "runtime",
      targetManifest: "packages/domain/package.json",
      version: "0.0.0",
    },
    {
      manifest: "apps/studio/package.json",
      name: "@defrastudio/application",
      scope: "runtime",
      targetManifest: "packages/application/package.json",
      version: "0.0.0",
    },
  ],
  revision: "TEST-INTERNAL-02",
};

/** @type {Map<string, TestManifest>} */
const internalManifests = new Map([
  [
    "apps/studio/package.json",
    {
      dependencies: { "@defrastudio/application": "0.0.0" },
      license: "MIT",
      name: "@defrastudio/studio",
      private: true,
      version: "0.0.0",
    },
  ],
  [
    "packages/application/package.json",
    {
      dependencies: { "@defrastudio/domain": "0.0.0" },
      license: "MIT",
      name: "@defrastudio/application",
      private: true,
      version: "0.0.0",
    },
  ],
  [
    "packages/domain/package.json",
    {
      license: "MIT",
      name: "@defrastudio/domain",
      private: true,
      version: "0.0.0",
    },
  ],
]);

/** @type {TestLock} */
const internalLock = {
  lockfileVersion: 3,
  packages: {
    "apps/studio": {
      dependencies: { "@defrastudio/application": "0.0.0" },
      name: "@defrastudio/studio",
      version: "0.0.0",
    },
    "packages/application": {
      dependencies: { "@defrastudio/domain": "0.0.0" },
      name: "@defrastudio/application",
      version: "0.0.0",
    },
    "packages/domain": {
      name: "@defrastudio/domain",
      version: "0.0.0",
    },
    "node_modules/@defrastudio/application": {
      link: true,
      resolved: "packages/application",
    },
    "node_modules/@defrastudio/domain": {
      link: true,
      resolved: "packages/domain",
    },
    "node_modules/@defrastudio/studio": {
      link: true,
      resolved: "apps/studio",
    },
  },
};

const internalWorkspaceManifestPaths = new Set([
  "apps/studio/package.json",
  "packages/application/package.json",
  "packages/domain/package.json",
]);

void test("root npm workspace patterns derive the trusted manifest set", () => {
  const result = deriveWorkspaceManifestPaths(
    { workspaces: ["apps/*", "packages/*"] },
    [
      "package.json",
      "apps/studio/package.json",
      "packages/application/package.json",
      "packages/domain/package.json",
      "vendor/external/package.json",
    ],
  );

  assert.deepEqual(result.failures, []);
  assert.deepEqual([...result.workspaceManifestPaths].sort(), [
    "apps/studio/package.json",
    "packages/application/package.json",
    "packages/domain/package.json",
  ]);
});

void test("private exact workspace links are accepted without becoming distributed runtime packages", () => {
  assert.equal(internalPolicy.revision, "TEST-INTERNAL-02");
  assert.equal(internalPolicy.internalWorkspaceDependencies.length, 2);
  assert.deepEqual(internalPolicy.distributedRuntimePackages, []);
  assert.deepEqual(validateInternalState(), []);
});

void test("internal workspace declarations must be exact and policy registered", () => {
  const rangedManifests = cloneManifests();
  const application = rangedManifests.get("packages/application/package.json");
  assert.ok(application?.dependencies);
  application.dependencies["@defrastudio/domain"] = "workspace:*";

  assertFailure(
    validateInternalState({ manifests: rangedManifests }),
    /is not exactly pinned/,
  );

  const rangedStudioManifests = cloneManifests();
  const studio = rangedStudioManifests.get("apps/studio/package.json");
  assert.ok(studio?.dependencies);
  studio.dependencies["@defrastudio/application"] = "workspace:*";

  assertFailure(
    validateInternalState({ manifests: rangedStudioManifests }),
    /is not exactly pinned/,
  );

  const unregisteredPolicy = structuredClone(internalPolicy);
  unregisteredPolicy.internalWorkspaceDependencies = [];
  assertFailure(
    validateInternalState({ policy: unregisteredPolicy }),
    /unregistered runtime dependency @defrastudio\/domain/,
  );
});

void test("internal workspace policy proves private source and target identity", () => {
  /** @type {readonly (readonly [(manifests: Map<string, TestManifest>) => void, RegExp])[]} */
  const cases = [
    [
      (manifests) => {
        const manifest = manifests.get("packages/application/package.json");
        assert.ok(manifest);
        manifest.private = false;
      },
      /source must be private/,
    ],
    [
      (manifests) => {
        const manifest = manifests.get("packages/domain/package.json");
        assert.ok(manifest);
        manifest.private = false;
      },
      /target must be private/,
    ],
    [
      (manifests) => {
        const manifest = manifests.get("packages/domain/package.json");
        assert.ok(manifest);
        manifest.name = "@defrastudio/impostor";
      },
      /workspace name .* does not match @defrastudio\/domain/,
    ],
    [
      (manifests) => {
        const manifest = manifests.get("packages/domain/package.json");
        assert.ok(manifest);
        manifest.version = "0.0.1";
      },
      /workspace version .* does not match 0\.0\.0/,
    ],
  ];

  for (const [mutate, expected] of cases) {
    const manifests = cloneManifests();
    mutate(manifests);
    assertFailure(validateInternalState({ manifests }), expected);
  }
});

void test("internal workspace source must belong to the trusted root workspace set", () => {
  const policy = structuredClone(internalPolicy);
  const internalDependency = policy.internalWorkspaceDependencies[0];
  assert.ok(internalDependency);
  internalDependency.manifest = "vendor/source/package.json";

  const manifests = cloneManifests();
  manifests.delete("packages/application/package.json");
  manifests.set("vendor/source/package.json", {
    dependencies: { "@defrastudio/domain": "0.0.0" },
    license: "MIT",
    name: "@vendor/source",
    private: true,
    version: "0.0.0",
  });

  const lock = structuredClone(internalLock);
  delete lock.packages["packages/application"];
  delete lock.packages["node_modules/@defrastudio/application"];
  lock.packages["vendor/source"] = {
    dependencies: { "@defrastudio/domain": "0.0.0" },
    name: "@vendor/source",
    version: "0.0.0",
  };

  assertFailure(
    validateInternalState({ lock, manifests, policy }),
    /vendor\/source\/package\.json: internal workspace dependency source is not a member of the root npm workspaces/,
  );
});

void test("private Proprietary vendor target cannot masquerade as an internal workspace", () => {
  const policy = structuredClone(internalPolicy);
  policy.internalWorkspaceDependencies[0] = {
    manifest: "packages/application/package.json",
    name: "@vendor/external",
    scope: "runtime",
    targetManifest: "vendor/external/package.json",
    version: "1.0.0",
  };

  const manifests = cloneManifests();
  const application = manifests.get("packages/application/package.json");
  assert.ok(application?.dependencies);
  application.dependencies = { "@vendor/external": "1.0.0" };
  manifests.set("vendor/external/package.json", {
    license: "Proprietary",
    name: "@vendor/external",
    private: true,
    version: "1.0.0",
  });

  const lock = structuredClone(internalLock);
  const applicationLock = lock.packages["packages/application"];
  assert.ok(applicationLock);
  applicationLock["dependencies"] = { "@vendor/external": "1.0.0" };
  lock.packages["vendor/external"] = {
    name: "@vendor/external",
    version: "1.0.0",
  };
  lock.packages["node_modules/@vendor/external"] = {
    link: true,
    resolved: "vendor/external",
  };

  const failures = validateInternalState({ lock, manifests, policy });
  assert.notDeepEqual(failures, []);
  assertFailure(
    failures,
    /vendor\/external\/package\.json: internal workspace dependency target is not a member of the root npm workspaces/,
  );
  assertFailure(
    failures,
    /vendor\/external\/package\.json: internal workspace target uses unreviewed license Proprietary/,
  );
});

void test("unreferenced Proprietary vendor lock link cannot bypass runtime validation", () => {
  const manifests = cloneManifests();
  manifests.set("vendor/evil/package.json", {
    license: "Proprietary",
    name: "evil",
    private: true,
    version: "6.6.6",
  });

  const lock = structuredClone(internalLock);
  lock.packages["vendor/evil"] = {
    name: "evil",
    version: "6.6.6",
  };
  lock.packages["node_modules/evil"] = {
    link: true,
    resolved: "vendor/evil",
  };

  const failures = validateInternalState({ lock, manifests });
  assert.notDeepEqual(failures, []);
  assertFailure(
    failures,
    /node_modules\/evil: workspace link target vendor\/evil\/package\.json is not a member of the root npm workspaces/,
  );
  assertFailure(
    failures,
    /node_modules\/evil: workspace link target uses unreviewed license Proprietary/,
  );
});

void test("every lockfile workspace link fails closed on identity and reachability", () => {
  /** @type {readonly (readonly [(lock: TestLock) => void, RegExp])[]} */
  const cases = [
    [
      (lock) => {
        lock.packages["node_modules/evil"] = { link: true };
      },
      /workspace link has an invalid repository-relative resolution/,
    ],
    [
      (lock) => {
        lock.packages["node_modules/evil"] = {
          link: true,
          resolved: "packages/missing",
        };
      },
      /workspace link target manifest packages\/missing\/package\.json is missing or invalid/,
    ],
    [
      (lock) => {
        lock.packages["node_modules/evil"] = {
          link: true,
          resolved: "packages/domain",
        };
      },
      /workspace link name evil does not match target manifest name @defrastudio\/domain/,
    ],
  ];

  for (const [mutate, expected] of cases) {
    const lock = structuredClone(internalLock);
    mutate(lock);
    assertFailure(validateInternalState({ lock }), expected);
  }
});

void test("internal workspace lock declarations and links fail closed", () => {
  /** @type {readonly (readonly [(lock: TestLock) => void, RegExp])[]} */
  const cases = [
    [
      (lock) => {
        const entry = lock.packages["packages/application"];
        assert.ok(entry?.["dependencies"]);
        entry["dependencies"]["@defrastudio/domain"] = "0.0.1";
      },
      /lockfile declaration .* does not match 0\.0\.0/,
    ],
    [
      (lock) => {
        delete lock.packages["node_modules/@defrastudio/domain"];
      },
      /@defrastudio\/domain is missing from lockfile packages/,
    ],
    [
      (lock) => {
        const entry = lock.packages["node_modules/@defrastudio/domain"];
        assert.ok(entry);
        entry["link"] = false;
      },
      /must resolve through an npm workspace link/,
    ],
    [
      (lock) => {
        const entry = lock.packages["node_modules/@defrastudio/domain"];
        assert.ok(entry);
        entry["resolved"] = "packages/impostor";
      },
      /workspace link resolves to packages\/impostor instead of packages\/domain/,
    ],
    [
      (lock) => {
        const entry = lock.packages["packages/domain"];
        assert.ok(entry);
        entry["version"] = "0.0.1";
      },
      /lockfile workspace version does not match 0\.0\.0/,
    ],
    [
      (lock) => {
        const entry = lock.packages["packages/application"];
        assert.ok(entry);
        entry["name"] = "@defrastudio/impostor";
      },
      /lockfile workspace name does not match its source manifest/,
    ],
  ];

  for (const [mutate, expected] of cases) {
    const lock = structuredClone(internalLock);
    mutate(lock);
    assertFailure(validateInternalState({ lock }), expected);
  }
});

void test("an internal policy entry cannot also masquerade as an external package", () => {
  const policy = structuredClone(internalPolicy);
  policy.directDependencies.push({
    license: "MIT",
    manifest: "packages/application/package.json",
    name: "@defrastudio/domain",
    scope: "runtime",
    version: "0.0.0",
  });
  policy.distributedRuntimePackages.push({
    license: "MIT",
    name: "@defrastudio/domain",
    version: "0.0.0",
  });

  const failures = validateInternalState({ policy });
  assertFailure(failures, /cannot be both an external and internal/);
  assertFailure(failures, /accepted runtime package is absent from lockfile/);
});

void test("internal links do not weaken external registry, integrity, or runtime-closure checks", () => {
  const policy = structuredClone(internalPolicy);
  policy.directDependencies.push({
    license: "MIT",
    manifest: "apps/studio/package.json",
    name: "external-runtime",
    scope: "runtime",
    version: "1.2.3",
  });
  policy.distributedRuntimePackages.push({
    license: "MIT",
    name: "external-runtime",
    version: "1.2.3",
  });

  const manifests = cloneManifests();
  manifests.set("apps/studio/package.json", {
    dependencies: {
      "@defrastudio/application": "0.0.0",
      "external-runtime": "1.2.3",
    },
    license: "MIT",
    name: "@defrastudio/studio",
    private: true,
    version: "0.0.0",
  });

  const validCombinedLock = structuredClone(internalLock);
  validCombinedLock.packages["apps/studio"] = {
    dependencies: {
      "@defrastudio/application": "0.0.0",
      "external-runtime": "1.2.3",
    },
    name: "@defrastudio/studio",
    version: "0.0.0",
  };
  validCombinedLock.packages["node_modules/external-runtime"] = {
    integrity: validIntegrity,
    license: "MIT",
    resolved:
      "https://registry.npmjs.org/external-runtime/-/external-runtime-1.2.3.tgz",
    version: "1.2.3",
  };

  assert.deepEqual(
    validateInternalState({ lock: validCombinedLock, manifests, policy }),
    [],
  );

  const badResolution = structuredClone(validCombinedLock);
  const badResolutionEntry =
    badResolution.packages["node_modules/external-runtime"];
  assert.ok(badResolutionEntry);
  badResolutionEntry["resolved"] =
    "https://example.invalid/external-runtime.tgz";
  assertFailure(
    validateInternalState({ lock: badResolution, manifests, policy }),
    /missing canonical npm registry resolution/,
  );

  const badIntegrity = structuredClone(validCombinedLock);
  const badIntegrityEntry =
    badIntegrity.packages["node_modules/external-runtime"];
  assert.ok(badIntegrityEntry);
  badIntegrityEntry["integrity"] = "sha512-invalid";
  assertFailure(
    validateInternalState({ lock: badIntegrity, manifests, policy }),
    /invalid SHA-512 lockfile integrity/,
  );

  const unexpectedRuntime = structuredClone(validCombinedLock);
  unexpectedRuntime.packages["node_modules/surprise"] = {
    integrity: validIntegrity,
    license: "MIT",
    resolved: "https://registry.npmjs.org/surprise/-/surprise-9.8.7.tgz",
    version: "9.8.7",
  };
  assertFailure(
    validateInternalState({ lock: unexpectedRuntime, manifests, policy }),
    /unexpected distributed runtime dependency/,
  );
});

/**
 * @param {{ lock?: unknown, manifests?: ReadonlyMap<string, unknown>, policy?: unknown, workspaceManifestPaths?: ReadonlySet<string> }} [overrides]
 */
function validateInternalState(overrides = {}) {
  return validateDependencyState({
    allowedLicenses,
    lock: overrides.lock ?? internalLock,
    manifests: overrides.manifests ?? internalManifests,
    policy: overrides.policy ?? internalPolicy,
    workspaceManifestPaths:
      overrides.workspaceManifestPaths ?? internalWorkspaceManifestPaths,
  });
}

/** @returns {Map<string, TestManifest>} */
function cloneManifests() {
  return new Map(
    [...internalManifests].map(([path, manifest]) => [
      path,
      structuredClone(manifest),
    ]),
  );
}

/**
 * @param {readonly string[]} failures
 * @param {RegExp} expected
 */
function assertFailure(failures, expected) {
  assert.ok(
    failures.some((failure) => expected.test(failure)),
    `Expected ${expected}, received:\n${failures.join("\n")}`,
  );
}
