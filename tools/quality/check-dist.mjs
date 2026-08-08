import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";

import {
  extractCssResourceReferences,
  extractHtmlResourceReferences,
  extractJavaScriptModuleReferences,
  extractSvgResourceReferences,
  findUnsafeJavaScript,
  validateCspDocument,
  validateLocalAssetReference,
  validateRuntimeNotice,
} from "./distribution-policy.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const targetConfigurations = Object.freeze({
  "component-workbench": Object.freeze({
    connectSources: Object.freeze(["'none'"]),
    entryFileName: "workbench.html",
    forbiddenJavaScriptFragments: Object.freeze([]),
    requiredAssetFragments: Object.freeze([
      "Funnel-OFL",
      "FunnelDisplay-Latin",
      "Inter-Latin",
      "Inter-OFL",
      "causal-aperture-mark-on-light",
    ]),
  }),
  studio: Object.freeze({
    connectSources: Object.freeze(["'self'"]),
    entryFileName: "index.html",
    forbiddenJavaScriptFragments: Object.freeze([
      "parameter-preparation:accepted",
      "request-lifecycle:pending",
      "stream-lifecycle:retrying-with-gap",
      "studio-build-identity:invalid",
    ]),
    requiredAssetFragments: Object.freeze([]),
  }),
});
const targetArgumentIndex = process.argv.indexOf("--target");
const requestedTarget =
  targetArgumentIndex === -1 ? "studio" : process.argv[targetArgumentIndex + 1];
if (
  requestedTarget === undefined ||
  !Object.hasOwn(targetConfigurations, requestedTarget)
) {
  throw new Error(
    `Unknown distribution target ${JSON.stringify(requestedTarget)}.`,
  );
}
const target = /** @type {keyof typeof targetConfigurations} */ (
  requestedTarget
);
const targetConfiguration = targetConfigurations[target];
const distributionRoot = join(repositoryRoot, "dist", target);
const noticeFileName = "THIRD_PARTY_NOTICES.txt";
const noticeSourcePath = join(
  repositoryRoot,
  "apps/studio/public",
  noticeFileName,
);
const lockPath = join(repositoryRoot, "package-lock.json");
const allowedExtensions = new Set([
  ".avif",
  ".css",
  ".html",
  ".js",
  ".json",
  ".png",
  ".svg",
  ".ttf",
  ".txt",
  ".webp",
  ".woff2",
]);
const budgets = {
  cssGzip: 80 * 1024,
  initialGzip: 600 * 1024,
  javascriptGzip: 250 * 1024,
  maximumFiles: 32,
};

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
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files.sort();
}

/**
 * @param {string} packageName
 * @param {Record<string, unknown>} lockPackages
 * @returns {string}
 */
function lockedVersion(packageName, lockPackages) {
  const metadata = lockPackages[`node_modules/${packageName}`];
  if (
    typeof metadata !== "object" ||
    metadata === null ||
    !("version" in metadata) ||
    typeof metadata.version !== "string"
  ) {
    throw new Error(`${packageName} is missing from the lockfile package map.`);
  }
  return metadata.version;
}

/**
 * @param {string} filePath
 * @returns {string}
 */
function distributionPath(filePath) {
  return relative(distributionRoot, filePath).split("\\").join("/");
}

const entryPath = join(distributionRoot, targetConfiguration.entryFileName);
const entryStats = await stat(entryPath);
if (!entryStats.isFile()) {
  throw new Error(
    `dist/${target}/${targetConfiguration.entryFileName} is missing.`,
  );
}

const files = await collectFiles(distributionRoot);
if (files.length > budgets.maximumFiles) {
  throw new Error(
    `Distribution contains ${files.length} files; budget is ${budgets.maximumFiles}.`,
  );
}
const distributionFiles = new Set(files.map(distributionPath));
if (!distributionFiles.has(noticeFileName)) {
  throw new Error(`${noticeFileName} is missing from the static distribution.`);
}
for (const fragment of targetConfiguration.requiredAssetFragments) {
  if (![...distributionFiles].some((path) => path.includes(fragment))) {
    throw new Error(`Required ${target} asset ${fragment} is missing.`);
  }
}

const lock = JSON.parse(await readFile(lockPath, "utf8"));
if (
  typeof lock !== "object" ||
  lock === null ||
  !("packages" in lock) ||
  typeof lock.packages !== "object" ||
  lock.packages === null
) {
  throw new Error("The npm lockfile package map is unavailable.");
}
const runtimeNoticePackages = [
  {
    displayName: "React",
    packageName: "react",
    version: lockedVersion("react", lock.packages),
  },
  {
    displayName: "React DOM",
    packageName: "react-dom",
    version: lockedVersion("react-dom", lock.packages),
  },
  {
    displayName: "Scheduler",
    packageName: "scheduler",
    version: lockedVersion("scheduler", lock.packages),
  },
];
const expectedNotice = await readFile(noticeSourcePath, "utf8");
const noticeFailures = validateRuntimeNotice(
  expectedNotice,
  runtimeNoticePackages,
);
if (noticeFailures.length > 0) {
  throw new Error(
    `Runtime notice is incomplete:\n${noticeFailures.join("\n")}`,
  );
}
const distributedNotice = await readFile(
  join(distributionRoot, noticeFileName),
  "utf8",
);
if (distributedNotice !== expectedNotice) {
  throw new Error("The distributed runtime notice differs from its source.");
}

let cssGzip = 0;
let javascriptGzip = 0;
let totalGzip = 0;
const manifest = [];

for (const file of files) {
  const extension = extname(file);
  const path = distributionPath(file);
  if (!allowedExtensions.has(extension)) {
    throw new Error(`Unexpected distribution file: ${path}`);
  }

  const bytes = await readFile(file);
  const compressedSize = gzipSync(bytes, { level: 9 }).byteLength;
  const digest = createHash("sha256").update(bytes).digest("hex");
  manifest.push({ compressedSize, digest, path, size: bytes.byteLength });
  totalGzip += compressedSize;
  if (extension === ".css") cssGzip += compressedSize;
  if (extension === ".js") javascriptGzip += compressedSize;

  const source = bytes.toString("utf8");
  if (extension === ".html") {
    const cspFailures = validateCspDocument(source, {
      connectSources: targetConfiguration.connectSources,
    });
    if (cspFailures.length > 0) {
      throw new Error(
        `${path} static CSP check failed:\n${cspFailures.join("\n")}`,
      );
    }
    if (/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i.test(source)) {
      throw new Error(`${path} contains an inline script element.`);
    }
    if (/<style\b|\sstyle\s*=/i.test(source)) {
      throw new Error(`${path} contains an inline style.`);
    }
  }
  if (extension === ".js") {
    const unsafeJavaScript = findUnsafeJavaScript(source);
    if (unsafeJavaScript.length > 0) {
      throw new Error(
        `${path} violates the no-code-generation contract: ${unsafeJavaScript.join(", ")}.`,
      );
    }
    if (/sourceMappingURL/.test(source)) {
      throw new Error(`${path} unexpectedly references a source map.`);
    }
    for (const fragment of targetConfiguration.forbiddenJavaScriptFragments) {
      if (source.includes(fragment)) {
        throw new Error(
          `${path} contains quarantined runtime fragment ${JSON.stringify(fragment)}.`,
        );
      }
    }
  }

  const references =
    extension === ".html"
      ? extractHtmlResourceReferences(source)
      : extension === ".css"
        ? extractCssResourceReferences(source)
        : extension === ".js"
          ? extractJavaScriptModuleReferences(source)
          : extension === ".svg"
            ? extractSvgResourceReferences(source)
            : [];
  for (const reference of references) {
    const failure = validateLocalAssetReference(
      reference.reference,
      distributionFiles,
      path,
    );
    if (failure !== undefined) {
      throw new Error(
        `${path}: ${reference.context} ${JSON.stringify(reference.reference)} ${failure}.`,
      );
    }
  }
}

if (javascriptGzip > budgets.javascriptGzip) {
  throw new Error(`JavaScript gzip budget exceeded: ${javascriptGzip} bytes.`);
}
if (cssGzip > budgets.cssGzip) {
  throw new Error(`CSS gzip budget exceeded: ${cssGzip} bytes.`);
}
if (totalGzip > budgets.initialGzip) {
  throw new Error(`Initial-route gzip budget exceeded: ${totalGzip} bytes.`);
}

console.log(
  JSON.stringify(
    {
      budgets,
      entry: targetConfiguration.entryFileName,
      files: manifest,
      target,
      totals: { cssGzip, javascriptGzip, totalGzip },
    },
    null,
    2,
  ),
);
