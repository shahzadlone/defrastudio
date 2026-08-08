import assert from "node:assert/strict";
import { test } from "node:test";

import { commandResourceClaimModes as domainClaimModes } from "@defrastudio/domain";

import {
  commandResourceClaimModes,
  commandResourceClaimsConflict,
  commandResourceRevision,
  createCommandResourceAuthority,
  type CommandResourceClaim,
  type CommandResourceKey,
} from "./command-resource-authority.ts";

void test("resource claim modes use the domain-owned closed vocabulary", () => {
  assert.equal(commandResourceClaimModes, domainClaimModes);
  assert.deepEqual(commandResourceClaimModes, ["shared", "exclusive"]);
  assert.equal(Object.isFrozen(commandResourceClaimModes), true);
});

function key(...parts: string[]): CommandResourceKey {
  return Object.freeze([commandResourceRevision, ...parts]);
}

function claim(
  mode: CommandResourceClaim["mode"],
  ...parts: string[]
): CommandResourceClaim {
  return Object.freeze({ key: key(...parts), mode });
}

void test("resource conflicts require an equal key and at least one exclusive claim", () => {
  const left = claim("shared", "remote-node", "node-a", "document", "doc-a");
  const sameShared = claim(
    "shared",
    "remote-node",
    "node-a",
    "document",
    "doc-a",
  );
  const sameExclusive = claim(
    "exclusive",
    "remote-node",
    "node-a",
    "document",
    "doc-a",
  );
  const other = claim(
    "exclusive",
    "remote-node",
    "node-b",
    "document",
    "doc-a",
  );

  assert.equal(commandResourceClaimsConflict(left, sameShared), false);
  assert.equal(commandResourceClaimsConflict(left, sameExclusive), true);
  assert.equal(commandResourceClaimsConflict(sameExclusive, left), true);
  assert.equal(commandResourceClaimsConflict(left, other), false);
});

void test("byte leases and claims reserve and release exact aggregate accounting", () => {
  const authority = createCommandResourceAuthority(4, 32);
  const owner = Object.freeze({});
  const reserved = authority.reserveBytes(12, owner);
  assert.equal(reserved.ok, true);
  assert.deepEqual(authority.snapshot(), {
    activeClaims: 0,
    activeLeases: 1,
    retainedCanonicalBytes: 12,
  });

  assert.deepEqual(
    authority.extendClaims(reserved.lease, owner, [
      claim("shared", "collection", "a"),
      claim("exclusive", "document", "a"),
    ]),
    { ok: true },
  );
  assert.deepEqual(authority.snapshot(), {
    activeClaims: 2,
    activeLeases: 1,
    retainedCanonicalBytes: 12,
  });
  assert.deepEqual(authority.release(reserved.lease, owner), { ok: true });
  assert.deepEqual(authority.snapshot(), {
    activeClaims: 0,
    activeLeases: 0,
    retainedCanonicalBytes: 0,
  });
  assert.deepEqual(authority.release(reserved.lease, owner), { ok: false });
});

void test("claim extension is atomic across occupied and capacity failures", () => {
  const authority = createCommandResourceAuthority(2, 64);
  const firstOwner = Object.freeze({});
  const secondOwner = Object.freeze({});
  const thirdOwner = Object.freeze({});
  const first = authority.reserveBytes(8, firstOwner);
  const second = authority.reserveBytes(8, secondOwner);
  const third = authority.reserveBytes(8, thirdOwner);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(third.ok, true);

  assert.equal(
    authority.extendClaims(first.lease, firstOwner, [
      claim("shared", "collection", "a"),
    ]).ok,
    true,
  );
  assert.deepEqual(
    authority.extendClaims(second.lease, secondOwner, [
      claim("exclusive", "collection", "a"),
    ]),
    { ok: false, reason: "concurrency-occupied" },
  );
  assert.deepEqual(
    authority.extendClaims(third.lease, thirdOwner, [
      claim("shared", "collection", "b"),
      claim("exclusive", "document", "b"),
    ]),
    { ok: false, reason: "counter-exhausted" },
  );
  assert.deepEqual(authority.snapshot(), {
    activeClaims: 1,
    activeLeases: 3,
    retainedCanonicalBytes: 24,
  });
});

void test("shared claims coexist while duplicate and malformed claim sets reject", () => {
  const authority = createCommandResourceAuthority(8, 64);
  const firstOwner = Object.freeze({});
  const secondOwner = Object.freeze({});
  const first = authority.reserveBytes(1, firstOwner);
  const second = authority.reserveBytes(1, secondOwner);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);

  const shared = claim("shared", "collection", "a");
  assert.equal(
    authority.extendClaims(first.lease, firstOwner, [shared]).ok,
    true,
  );
  assert.equal(
    authority.extendClaims(second.lease, secondOwner, [
      claim("shared", "collection", "a"),
    ]).ok,
    true,
  );

  const thirdOwner = Object.freeze({});
  const third = authority.reserveBytes(1, thirdOwner);
  assert.equal(third.ok, true);
  assert.deepEqual(
    authority.extendClaims(third.lease, thirdOwner, [shared, shared]),
    { ok: false, reason: "invalid-resource-lease" },
  );
});

void test("ownership transfer preserves occupancy and bytes without a free interval", () => {
  const authority = createCommandResourceAuthority(4, 20);
  const gatewayOwner = Object.freeze({});
  const adapterOwner = Object.freeze({});
  const competingOwner = Object.freeze({});
  const first = authority.reserveBytes(10, gatewayOwner);
  assert.equal(first.ok, true);
  assert.equal(
    authority.extendClaims(first.lease, gatewayOwner, [
      claim("exclusive", "transaction", "tx-a"),
    ]).ok,
    true,
  );
  assert.deepEqual(
    authority.transfer(first.lease, gatewayOwner, adapterOwner),
    {
      ok: true,
    },
  );

  const competing = authority.reserveBytes(10, competingOwner);
  assert.equal(competing.ok, true);
  assert.deepEqual(
    authority.extendClaims(competing.lease, competingOwner, [
      claim("shared", "transaction", "tx-a"),
    ]),
    { ok: false, reason: "concurrency-occupied" },
  );
  assert.deepEqual(authority.reserveBytes(1, competingOwner), {
    ok: false,
    reason: "parameter-byte-capacity-exhausted",
  });
  assert.deepEqual(authority.release(first.lease, gatewayOwner), { ok: false });
  assert.deepEqual(authority.release(first.lease, adapterOwner), { ok: true });
});

void test("disposeOwned releases only exact-owner leases", () => {
  const authority = createCommandResourceAuthority(8, 100);
  const owner = Object.freeze({});
  const retainedOwner = Object.freeze({});
  const first = authority.reserveBytes(11, owner);
  const second = authority.reserveBytes(13, owner);
  const retained = authority.reserveBytes(17, retainedOwner);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(retained.ok, true);
  assert.equal(
    authority.extendClaims(first.lease, owner, [
      claim("exclusive", "document", "a"),
    ]).ok,
    true,
  );
  assert.equal(
    authority.extendClaims(second.lease, owner, [
      claim("exclusive", "document", "b"),
    ]).ok,
    true,
  );
  assert.equal(
    authority.extendClaims(retained.lease, retainedOwner, [
      claim("exclusive", "document", "c"),
    ]).ok,
    true,
  );

  assert.deepEqual(authority.disposeOwned(owner), {
    releasedCanonicalBytes: 24,
    releasedClaims: 2,
    releasedLeases: 2,
  });
  assert.deepEqual(authority.snapshot(), {
    activeClaims: 1,
    activeLeases: 1,
    retainedCanonicalBytes: 17,
  });
});
