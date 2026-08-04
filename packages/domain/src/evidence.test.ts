import assert from "node:assert/strict";
import { test } from "node:test";

import {
  cloneEvidence,
  deriveKnownStatus,
  evidence,
  evidenceStates,
  mapEvidenceValue,
  matchEvidence,
  type Evidence,
  type EvidenceSource,
} from "./evidence.ts";
import {
  attestSafeMessage,
  parseCapabilityId,
  parseErrorCode,
  parseEvidenceReference,
  parseIsoInstant,
  type ParseResult,
} from "./values.ts";

function must<Value>(result: ParseResult<Value>): Value {
  assert.equal(result.ok, true);
  return result.value;
}

function digest(character: string): string {
  return `sha256:${character.repeat(64)}`;
}

const observedAt = must(parseIsoInstant("2026-08-04T12:34:56.789Z"));
const reason = must(attestSafeMessage("The adapter has no current proof."));
const reference = must(parseEvidenceReference(digest("7")));
const capability = must(parseCapabilityId("node_identity"));
const errorCode = must(parseErrorCode("transport_error"));

const reportedSource: EvidenceSource = Object.freeze({
  kind: "server",
  observedAt,
  provenance: "reported",
});
const inferredSource = Object.freeze({
  basis: Object.freeze([reference] as const),
  kind: "derived",
  observedAt,
  provenance: "inferred",
}) satisfies EvidenceSource;
const clientObservationSource = Object.freeze({
  basis: Object.freeze([reference] as const),
  kind: "client-observation",
  observedAt,
  provenance: "derived",
}) satisfies EvidenceSource;
const derivedSource = Object.freeze({
  basis: Object.freeze([reference] as const),
  kind: "derived",
  observedAt,
  provenance: "derived",
}) satisfies EvidenceSource;
const userInputSource = Object.freeze({
  kind: "user-input",
  observedAt,
  provenance: "user-input",
}) satisfies EvidenceSource;

function everyEvidenceState(): readonly Evidence<number>[] {
  return [
    evidence.known(1, reportedSource),
    evidence.absent(reportedSource),
    evidence.unknown(reason),
    evidence.unsupported(capability),
    evidence.notAuthorized(reason, reportedSource),
    evidence.notApplicable(reason),
    evidence.partial({
      gaps: [{ kind: "unknown", reason }],
      source: inferredSource,
      value: 2,
    }),
    evidence.stale({
      observedAt,
      reason,
      source: reportedSource,
      value: 3,
    }),
    evidence.error(errorCode, reason, true, reportedSource),
  ];
}

void test("the evidence union contains every canonical state exactly once", () => {
  assert.deepEqual(
    everyEvidenceState().map(({ state }) => state),
    evidenceStates,
  );
});

void test("value mapping preserves every state and maps only carried values", () => {
  let calls = 0;
  const mapped = everyEvidenceState().map((item) =>
    mapEvidenceValue(item, (value) => {
      calls += 1;
      return value * 10;
    }),
  );

  assert.deepEqual(
    mapped.map(({ state }) => state),
    evidenceStates,
  );
  assert.equal(calls, 3);
  assert.equal(mapped[0]?.state === "known" ? mapped[0].value : undefined, 10);
  assert.equal(
    mapped[6]?.state === "partial" && "value" in mapped[6]
      ? mapped[6].value
      : undefined,
    20,
  );
  assert.equal(
    mapped[7]?.state === "stale" && "value" in mapped[7]
      ? mapped[7].value
      : undefined,
    30,
  );
});

void test("only known evidence invokes a success derivation", () => {
  let calls = 0;
  const statuses = everyEvidenceState().map((item) =>
    deriveKnownStatus(item, (value) => {
      calls += 1;
      return value > 0 ? "healthy" : "unhealthy";
    }),
  );

  assert.equal(calls, 1);
  assert.deepEqual(statuses[0], { state: "known", value: "healthy" });
  assert.deepEqual(
    statuses.slice(1).map(({ state }) => state),
    evidenceStates.slice(1),
  );
});

void test("matching is exhaustive without collapsing semantic states", () => {
  const names = everyEvidenceState().map((item) =>
    matchEvidence(item, {
      absent: () => "absent",
      error: () => "error",
      known: () => "known",
      notApplicable: () => "not-applicable",
      notAuthorized: () => "not-authorized",
      partial: () => "partial",
      stale: () => "stale",
      unknown: () => "unknown",
      unsupported: () => "unsupported",
    }),
  );
  assert.deepEqual(names, evidenceStates);
});

void test("reported and inferred provenance remain structurally distinct", () => {
  const sources = [
    reportedSource,
    clientObservationSource,
    derivedSource,
    inferredSource,
    userInputSource,
  ];
  assert.equal(
    new Set(sources.map((sourceValue) => JSON.stringify(sourceValue))).size,
    sources.length,
  );
  assert.deepEqual(
    sources.map(({ provenance }) => provenance),
    ["reported", "derived", "derived", "inferred", "user-input"],
  );
});

void test("mapping evidence without a carried value never calls the mapper", () => {
  let calls = 0;
  const values: readonly Evidence<number>[] = [
    evidence.partial({
      gaps: [{ kind: "unknown", reason }],
      source: derivedSource,
    }),
    evidence.stale({ observedAt, reason, source: reportedSource }),
  ];

  const mapped = values.map((value) =>
    mapEvidenceValue(value, (carried) => {
      calls += 1;
      return carried * 2;
    }),
  );
  assert.equal(calls, 0);
  assert.deepEqual(
    mapped.map(({ state }) => state),
    ["partial", "stale"],
  );
});

void test("cloning evidence breaks source, basis, and gap aliases", () => {
  const mutableBasis = [reference] as [typeof reference];
  const mutableSource = {
    basis: mutableBasis,
    kind: "derived" as const,
    observedAt,
    provenance: "derived" as const,
  };
  const mutableGaps = [{ kind: "unknown" as const, reason }] as [
    { kind: "unknown"; reason: typeof reason },
  ];
  const original: Evidence<number> = {
    gaps: mutableGaps,
    source: mutableSource,
    state: "partial",
    value: 3,
  };
  const cloned = cloneEvidence(original, (value) => value);

  mutableBasis[0] = must(parseEvidenceReference(digest("8")));
  mutableGaps[0] = { kind: "unknown", reason };

  assert.notEqual(
    cloned.state === "partial" ? cloned.source : undefined,
    mutableSource,
  );
  assert.equal(
    cloned.state === "partial" ? Object.isFrozen(cloned.gaps) : false,
    true,
  );
});

void test("evidence factories reject undefined values and empty partial gaps", () => {
  assert.throws(
    () => evidence.known(undefined as never, reportedSource),
    /cannot be undefined/,
  );
  assert.throws(
    () =>
      evidence.partial({
        gaps: [] as never,
        source: reportedSource,
      }),
    /at least one gap/,
  );
  assert.throws(
    () =>
      evidence.stale({
        observedAt,
        reason,
        source: reportedSource,
        value: undefined as never,
      }),
    /cannot be undefined/,
  );
});

void test("created evidence and nested provenance collections are immutable", () => {
  const partial = everyEvidenceState()[6];
  assert.equal(Object.isFrozen(partial), true);
  assert.equal(
    partial?.state === "partial" ? Object.isFrozen(partial.gaps) : false,
    true,
  );
  assert.equal(Object.isFrozen(inferredSource.basis), true);
});
