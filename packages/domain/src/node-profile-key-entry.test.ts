import assert from "node:assert/strict";
import { test } from "node:test";

import * as nodeProfileKeyEntry from "./node-profile-key-entry.ts";

void test("the node-profile-key entry exposes only its exact parser", () => {
  assert.deepEqual(Object.keys(nodeProfileKeyEntry), ["parseNodeProfileKey"]);
  assert.equal(
    nodeProfileKeyEntry.parseNodeProfileKey("fixture-node").ok,
    true,
  );
  assert.equal(nodeProfileKeyEntry.parseNodeProfileKey("_invalid").ok, false);
});
