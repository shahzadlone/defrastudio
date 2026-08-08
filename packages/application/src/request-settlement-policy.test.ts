import assert from "node:assert/strict";
import { test } from "node:test";

import {
  requestClassIsSideEffecting,
  requestLossOutcome,
  requestNeedsOutcomeVerification,
  requestOwnerOccupancyFailure,
  requestPolicyClasses,
  requestRevocationOutcome,
} from "./request-settlement-policy.ts";

void test("request-class policy keeps reads separate from every side effect", () => {
  assert.deepEqual(requestPolicyClasses, [
    "read",
    "mutation",
    "authority-write",
    "transaction-control",
    "destructive",
  ]);
  assert.equal(requestClassIsSideEffecting("read"), false);
  for (const requestClass of requestPolicyClasses.slice(1)) {
    assert.equal(requestClassIsSideEffecting(requestClass), true);
  }
});

void test("loss and verification policy is exhaustive across class and transaction posture", () => {
  for (const requestClass of requestPolicyClasses) {
    for (const transaction of ["none", "bound"] as const) {
      const uncertain = requestClass !== "read" || transaction === "bound";
      assert.equal(
        requestNeedsOutcomeVerification(requestClass, transaction),
        uncertain,
      );
      assert.equal(
        requestLossOutcome(requestClass, transaction),
        uncertain ? "outcome-unknown" : "read-failed",
      );
    }
  }
});

void test("revocation distinguishes pre-dispatch cancellation from remote ambiguity", () => {
  for (const requestClass of requestPolicyClasses) {
    for (const transaction of ["none", "bound"] as const) {
      assert.equal(
        requestRevocationOutcome(requestClass, transaction, "prepared"),
        "cancelled-before-dispatch",
      );
      const expected =
        requestClass !== "read" || transaction === "bound"
          ? "outcome-unknown"
          : "detached";
      assert.equal(
        requestRevocationOutcome(requestClass, transaction, "dispatched"),
        expected,
      );
      assert.equal(
        requestRevocationOutcome(requestClass, transaction, "terminal"),
        expected,
      );
    }
  }
});

void test("owner replacement permits only unbound replace-read over unbound read", () => {
  assert.equal(
    requestOwnerOccupancyFailure(
      "read",
      "replace-read",
      "none",
      "read",
      "none",
    ),
    null,
  );
  for (const incomingClass of requestPolicyClasses) {
    for (const occupiedClass of requestPolicyClasses) {
      for (const incomingTransaction of ["none", "bound"] as const) {
        for (const occupiedTransaction of ["none", "bound"] as const) {
          for (const ownerPolicy of [
            "reject-occupied",
            "replace-read",
          ] as const) {
            const result = requestOwnerOccupancyFailure(
              incomingClass,
              ownerPolicy,
              incomingTransaction,
              occupiedClass,
              occupiedTransaction,
            );
            const structuralReadReplacement =
              incomingClass === "read" &&
              occupiedClass === "read" &&
              ownerPolicy === "replace-read";
            const expected = !structuralReadReplacement
              ? "owner-occupied"
              : incomingTransaction === "bound" ||
                  occupiedTransaction === "bound"
                ? "transactional-read-replacement-unsupported"
                : null;
            assert.equal(result, expected);
          }
        }
      }
    }
  }
});

void test("policy reducers return only inert closed outcome values", () => {
  const policyValues = [
    requestLossOutcome("mutation", "none"),
    requestRevocationOutcome("authority-write", "none", "dispatched"),
    requestOwnerOccupancyFailure(
      "destructive",
      "reject-occupied",
      "none",
      "read",
      "none",
    ),
  ];
  assert.deepEqual(policyValues, [
    "outcome-unknown",
    "outcome-unknown",
    "owner-occupied",
  ]);
  assert.equal(
    policyValues.every((value) => typeof value === "string"),
    true,
  );
});
