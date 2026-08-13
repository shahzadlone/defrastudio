import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";

import { isForbiddenTrackedRepositoryPath } from "./repository-boundary-policy.mjs";

const execFileAsync = promisify(execFile);
const repositoryRoot = resolve(import.meta.dirname, "../..");

let stdout;
try {
  ({ stdout } = await execFileAsync(
    "git",
    ["-C", repositoryRoot, "ls-files", "-z", "--", "resources"],
    { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
  ));
} catch {
  throw new Error(
    "Repository layout check failed: unable to inspect tracked resource paths.",
  );
}

const trackedPaths = stdout.split("\0").filter(Boolean);
const forbiddenPathCount = trackedPaths.filter(
  isForbiddenTrackedRepositoryPath,
).length;

if (forbiddenPathCount > 0) {
  throw new Error(
    `Repository layout check failed: ${forbiddenPathCount} tracked path(s) exist under the forbidden resources boundary.`,
  );
}

console.log("Repository layout check passed (no tracked resources paths).");
