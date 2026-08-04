import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attestSafeMessage,
  maximumLocalKeyLength,
  maximumOpaqueIdentifierLength,
  nextContextRevision,
  parseActorFingerprint,
  parseAttemptId,
  parseApiContractRevision,
  parseContextRevision,
  parseEndpointFingerprint,
  parseEvidenceReference,
  parseIsoInstant,
  parseNodeProfileKey,
  parseProfileLabel,
  parseRequestOwnerId,
  parseStreamEpochId,
  parseStreamOwnerId,
  parseTransactionId,
  type AttemptId,
  type RequestOwnerId,
} from "./values.ts";

void test("local route keys use one bounded path-safe grammar", () => {
  assert.equal(parseNodeProfileKey("node_A-7").ok, true);
  assert.equal(parseNodeProfileKey("a".repeat(maximumLocalKeyLength)).ok, true);

  for (const input of [
    undefined,
    "",
    " node",
    "node ",
    "node/path",
    "node.path",
    "node\nkey",
    `a${"b".repeat(maximumLocalKeyLength)}`,
  ]) {
    assert.equal(parseNodeProfileKey(input).ok, false);
  }
});

void test("request and stream ownership IDs use the local-key grammar", () => {
  const parsers = [
    ["attemptId", parseAttemptId],
    ["requestOwnerId", parseRequestOwnerId],
    ["streamEpochId", parseStreamEpochId],
    ["streamOwnerId", parseStreamOwnerId],
  ] as const;

  for (const [field, parse] of parsers) {
    assert.equal(parse("owner_A-7").ok, true);
    assert.equal(parse("a".repeat(maximumLocalKeyLength)).ok, true);
    assert.deepEqual(parse("owner/path"), {
      error: { code: "invalid-format", field },
      ok: false,
    });
    assert.equal(parse(`a${"b".repeat(maximumLocalKeyLength)}`).ok, false);
  }
});

void test("request attempt and owner brands cannot be interchanged", () => {
  const parsedAttempt = parseAttemptId("attempt-1");
  assert.equal(parsedAttempt.ok, true);
  const attempt: AttemptId = parsedAttempt.value;
  // @ts-expect-error Request owner IDs are distinct from attempt IDs.
  const owner: RequestOwnerId = attempt;
  assert.equal(owner, attempt);
});

void test("fingerprints require a named lowercase SHA-256 representation", () => {
  const valid = `sha256:${"a".repeat(64)}`;
  assert.equal(parseActorFingerprint(valid).ok, true);
  assert.equal(parseEndpointFingerprint(valid).ok, true);
  assert.equal(parseEvidenceReference(valid).ok, true);

  for (const input of [
    "a".repeat(64),
    `sha256:${"A".repeat(64)}`,
    `sha256:${"a".repeat(63)}`,
    `sha512:${"a".repeat(64)}`,
    `sha256:${"g".repeat(64)}`,
  ]) {
    assert.equal(parseActorFingerprint(input).ok, false);
  }
  assert.equal(parseEvidenceReference("Bearer raw-token-secret").ok, false);
  assert.equal(
    parseEvidenceReference("https://secret.invalid/?token=raw-secret").ok,
    false,
  );
});

void test("upstream identifiers stay bounded and opaque", () => {
  assert.equal(parseTransactionId("18446744073709551615").ok, true);
  assert.equal(parseTransactionId("adapter-owned-format:α").ok, true);
  assert.equal(parseApiContractRevision("v1/vendor value").ok, true);
  assert.equal(
    parseTransactionId("x".repeat(maximumOpaqueIdentifierLength)).ok,
    true,
  );
  assert.equal(
    parseTransactionId("x".repeat(maximumOpaqueIdentifierLength + 1)).ok,
    false,
  );
  assert.equal(parseTransactionId(" value").ok, false);
  assert.equal(parseTransactionId("value\u0000").ok, false);
});

void test("canonical instants reject invalid or lossy timestamps", () => {
  assert.equal(parseIsoInstant("2026-08-04T12:34:56.789Z").ok, true);
  assert.equal(parseIsoInstant("2026-02-30T12:34:56.789Z").ok, false);
  assert.equal(parseIsoInstant("2026-08-04T12:34:56Z").ok, false);
  assert.equal(parseIsoInstant("2026-08-04T12:34:56.789+00:00").ok, false);
});

void test("context revisions are monotonic and fail closed at exhaustion", () => {
  const zero = parseContextRevision(0);
  assert.equal(zero.ok, true);

  const one = nextContextRevision(zero.value);
  assert.deepEqual(one, { ok: true, value: 1 });

  const maximum = parseContextRevision(Number.MAX_SAFE_INTEGER);
  assert.equal(maximum.ok, true);
  assert.deepEqual(nextContextRevision(maximum.value), {
    error: { code: "out-of-range", field: "contextRevision" },
    ok: false,
  });

  for (const input of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "1"]) {
    assert.equal(parseContextRevision(input).ok, false);
  }
});

void test("display labels are bounded but are not route identifiers", () => {
  assert.equal(parseProfileLabel("Toronto lab / local").ok, true);
  assert.equal(parseProfileLabel(" line break\n").ok, false);
});

void test("safe-message attestation validates shape but not redaction", () => {
  assert.equal(attestSafeMessage("Adapter-redacted detail.").ok, true);
  assert.equal(attestSafeMessage("").ok, false);
  assert.equal(attestSafeMessage(" leading").ok, false);
  assert.equal(attestSafeMessage("line\nbreak").ok, false);
  assert.equal(attestSafeMessage("line\u2028break").ok, false);
  assert.equal(attestSafeMessage("line\u2029break").ok, false);
});
