import assert from "node:assert/strict";
import { test } from "node:test";

import {
  densityValues,
  isDensity,
  nextReplayRevision,
  normalizeDensity,
  resolveDensity,
  resolveMotionPreference,
} from "./settings.ts";

void test("density settings cover every supported level and fail to seven", () => {
  assert.deepEqual(densityValues, [5, 6, 7, 8, 9]);
  assert.equal(isDensity(5), true);
  assert.equal(isDensity(9), true);
  assert.equal(isDensity(4), false);
  assert.equal(isDensity("7"), false);
  assert.equal(normalizeDensity(8), 8);
  assert.equal(normalizeDensity(undefined), 7);
  assert.equal(normalizeDensity(Number.NaN), 7);
});

void test("pane and workspace density overrides preserve explicit precedence", () => {
  assert.equal(resolveDensity({ global: 7 }), 7);
  assert.equal(resolveDensity({ global: 7, workspace: 5 }), 5);
  assert.equal(resolveDensity({ global: 7, pane: 9, workspace: 5 }), 9);
});

void test("motion reduction wins over an explicit purposeful preference", () => {
  assert.equal(resolveMotionPreference(false), "purposeful");
  assert.equal(resolveMotionPreference(false, "reduced"), "reduced");
  assert.equal(resolveMotionPreference(true, "purposeful"), "reduced");
});

void test("causal trace replay revisions recover from malformed state", () => {
  assert.equal(nextReplayRevision(0), 1);
  assert.equal(nextReplayRevision(4), 5);
  assert.equal(nextReplayRevision(-1), 1);
  assert.equal(nextReplayRevision(Number.NaN), 1);
  assert.equal(nextReplayRevision(Number.MAX_SAFE_INTEGER), 1);
});
