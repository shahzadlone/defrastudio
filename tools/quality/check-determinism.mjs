import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

import { build } from "vite";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const appRoot = join(repositoryRoot, "apps/studio");
const temporaryPrefix = join(tmpdir(), "defrastudio-determinism-");
const buildTargets = Object.freeze([
  Object.freeze({ configFile: "vite.config.ts", outputName: "studio" }),
  Object.freeze({
    configFile: "vite.workbench.config.ts",
    outputName: "component-workbench",
  }),
]);

/**
 * @typedef {{ digest: string, path: string, size: number }} ManifestRecord
 */

/**
 * @param {string} directory
 * @param {string} [manifestRoot]
 * @returns {Promise<ManifestRecord[]>}
 */
async function collectManifest(directory, manifestRoot = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const records = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      records.push(...(await collectManifest(path, manifestRoot)));
    } else if (entry.isFile()) {
      const bytes = await readFile(path);
      records.push({
        digest: createHash("sha256").update(bytes).digest("hex"),
        path: relative(manifestRoot, path),
        size: bytes.byteLength,
      });
    }
  }

  return records.sort((left, right) => left.path.localeCompare(right.path));
}

/**
 * @param {string} outputDirectory
 * @returns {Promise<ManifestRecord[]>}
 */
async function buildInto(outputDirectory) {
  for (const target of buildTargets) {
    await build({
      build: {
        emptyOutDir: true,
        outDir: join(outputDirectory, target.outputName),
      },
      configFile: join(appRoot, target.configFile),
      logLevel: "silent",
      root: appRoot,
    });
  }

  return collectManifest(outputDirectory);
}

const temporaryRoot = await mkdtemp(temporaryPrefix);
const firstDirectory = join(temporaryRoot, "first");
const secondDirectory = join(temporaryRoot, "second");

try {
  const first = await buildInto(firstDirectory);
  const second = await buildInto(secondDirectory);

  if (JSON.stringify(first) !== JSON.stringify(second)) {
    throw new Error(
      `Static builds differ.\nFirst: ${JSON.stringify(first, null, 2)}\nSecond: ${JSON.stringify(second, null, 2)}`,
    );
  }

  console.log(
    `Deterministic build passed (${first.length} files across ${buildTargets.length} targets).`,
  );
} finally {
  if (!temporaryRoot.startsWith(temporaryPrefix)) {
    throw new Error("Refusing to clean an unexpected determinism path.");
  }
  await rm(temporaryRoot, { force: true, recursive: true });
}
