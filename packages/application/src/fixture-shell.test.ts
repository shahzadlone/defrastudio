import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import * as fixtureShellPackage from "@defrastudio/application/fixture-shell";
import {
  createFixtureShellProjection,
  fixtureShellCompositionFailureReasons,
  fixtureShellContractRevision,
  fixtureShellPresentationStates,
  fixtureShellScenarioIds,
  fixtureShellWorkspaceItems,
  type FixtureShellCompositionFailureReason,
  type FixtureShellMessageId,
  type FixtureShellPresentationState,
  type FixtureShellProjection,
  type FixtureShellProjectionReason,
  type FixtureShellProjectionResult,
  type FixtureShellScenarioId,
  type FixtureShellWorkspaceId,
  type FixtureShellWorkspaceItem,
} from "@defrastudio/application/fixture-shell";

import * as applicationPackage from "./index.ts";
import { projectFixtureShellResolution } from "./fixture-shell.ts";
import {
  resolveShellRoute,
  shellProfileDirectoryContractRevision,
  shellRouteContractRevision,
  shellWorkspaceIds,
  type ShellRouteResolution,
} from "./shell-routing.ts";

interface ScenarioExpectation {
  readonly messageId: FixtureShellMessageId;
  readonly reason: FixtureShellProjectionReason | null;
  readonly scenario: FixtureShellScenarioId;
  readonly state: FixtureShellPresentationState;
  readonly workspace: FixtureShellWorkspaceId | null;
}

const fixtureDisclosure =
  "Illustrative fixture only. No node is connected or contacted, and no request or command is sent.";

const semanticRegions = Object.freeze([
  Object.freeze({ id: "product-header", name: "DefraStudio" }),
  Object.freeze({ id: "active-context", name: "Fixture context" }),
  Object.freeze({ id: "primary-workspaces", name: "Primary workspaces" }),
  Object.freeze({ id: "workspace", name: "Fixture workspace" }),
  Object.freeze({ id: "inspector", name: "Inspector" }),
  Object.freeze({ id: "results-activity", name: "Results and activity" }),
  Object.freeze({ id: "action-tray", name: "Staged actions" }),
] as const);

const contextRows = Object.freeze([
  Object.freeze({
    id: "profile",
    label: "Profile",
    value: "Synthetic fixture",
  }),
  Object.freeze({ id: "endpoint", label: "Endpoint", value: "Not supplied" }),
  Object.freeze({
    id: "node-identity",
    label: "Node identity",
    value: "Not observed",
  }),
  Object.freeze({
    id: "environment",
    label: "Environment",
    value: "Fixture only",
  }),
  Object.freeze({ id: "actor", label: "Actor", value: "Not supplied" }),
  Object.freeze({
    id: "api-contract",
    label: "API / contract",
    value: "Not observed",
  }),
  Object.freeze({ id: "transaction", label: "Transaction", value: "None" }),
  Object.freeze({
    id: "live-state",
    label: "Live state",
    value: "Not observed",
  }),
  Object.freeze({
    id: "read-only-policy",
    label: "Read-only policy",
    value: "No operation available",
  }),
] as const);

const messageCatalog = Object.freeze([
  Object.freeze({
    body: "Profile selection is not implemented in this illustrative fixture.",
    heading: "Choose a node profile",
    id: "landing",
  }),
  Object.freeze({
    body: "Profile and observed node state",
    heading: "Overview",
    id: "workspace-overview",
  }),
  Object.freeze({
    body: "Collections, schemas, and documents",
    heading: "Data",
    id: "workspace-data",
  }),
  Object.freeze({
    body: "DQL authoring, results, and Explain",
    heading: "Query",
    id: "workspace-query",
  }),
  Object.freeze({
    body: "Commits, causal history, and time travel",
    heading: "History & Verify",
    id: "workspace-history",
  }),
  Object.freeze({
    body: "Peers, interests, replication, and synchronization",
    heading: "Network",
    id: "workspace-network",
  }),
  Object.freeze({
    body: "Actors, DAC, NAC, policies, and relations",
    heading: "Access",
    id: "workspace-access",
  }),
  Object.freeze({
    body: "Node lifecycle, tasks, transfer, and receipts",
    heading: "Operations",
    id: "workspace-operations",
  }),
  Object.freeze({
    body: "Workspace, appearance, privacy, and runtime preferences",
    heading: "Settings",
    id: "workspace-settings",
  }),
  Object.freeze({
    body: "The synthetic fixture profile is absent from the local fixture directory.",
    heading: "Profile not found",
    id: "profile-missing",
  }),
  Object.freeze({
    body: "The local fixture directory has not been loaded.",
    heading: "Profile directory not loaded",
    id: "directory-not-loaded",
  }),
  Object.freeze({
    body: "The local fixture directory source is unavailable.",
    heading: "Profile directory unavailable",
    id: "directory-source-unavailable",
  }),
  Object.freeze({
    body: "The local fixture directory uses an unsupported contract revision.",
    heading: "Profile directory version unavailable",
    id: "directory-unsupported-revision",
  }),
  Object.freeze({
    body: "The local fixture directory failed its fixed structural contract.",
    heading: "Profile directory invalid",
    id: "directory-invalid-source",
  }),
  Object.freeze({
    body: "The synthetic route is intentionally non-canonical.",
    heading: "Route fixture invalid",
    id: "invalid-route",
  }),
  Object.freeze({
    body: "The requested fixture scenario is not available.",
    heading: "Fixture selection invalid",
    id: "invalid-scenario",
  }),
  Object.freeze({
    body: "The requested fixture workspace is not available.",
    heading: "Workspace fixture invalid",
    id: "invalid-workspace-selection",
  }),
  Object.freeze({
    body: "The fixture did not match the accepted shell-routing contract.",
    heading: "Fixture contract unavailable",
    id: "fixture-contract-violation",
  }),
] as const satisfies readonly Readonly<{
  readonly body: string;
  readonly heading: string;
  readonly id: FixtureShellMessageId;
}>[]);

const scopeExclusions = Object.freeze([
  "interactive-navigation",
  "browser-navigation",
  "public-alias",
  "profile-persistence",
  "authentic-context",
  "adapters-and-node-io",
  "commands-and-results",
  "object-routes",
  "production-styling",
  "live-browser-evidence",
  "full-r04",
  "r01-rendered-validation",
  "r02-registry-certification",
  "cli-parity",
  "release-support",
] as const);

const golden: unknown = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r04-fixture-shell-contract-v1.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

function workspaceMessageId(
  workspaceId: FixtureShellWorkspaceId,
): `workspace-${FixtureShellWorkspaceId}` {
  return `workspace-${workspaceId}`;
}

function createScenarioExpectations(): readonly ScenarioExpectation[] {
  const rows: ScenarioExpectation[] = [
    {
      messageId: "landing",
      reason: null,
      scenario: "landing",
      state: "landing",
      workspace: null,
    },
  ];

  for (const item of fixtureShellWorkspaceItems) {
    rows.push({
      messageId: workspaceMessageId(item.id),
      reason: null,
      scenario: "workspace",
      state: "workspace",
      workspace: item.id,
    });
  }
  for (const item of fixtureShellWorkspaceItems) {
    rows.push({
      messageId: "profile-missing",
      reason: null,
      scenario: "profile-missing",
      state: "profile-missing",
      workspace: item.id,
    });
  }

  const directoryScenarios = [
    {
      reason: "not-loaded",
      scenario: "directory-not-loaded",
    },
    {
      reason: "source-unavailable",
      scenario: "directory-source-unavailable",
    },
    {
      reason: "unsupported-revision",
      scenario: "directory-unsupported-revision",
    },
    {
      reason: "invalid-source",
      scenario: "directory-invalid-source",
    },
  ] as const satisfies readonly Readonly<{
    readonly reason: FixtureShellProjectionReason;
    readonly scenario: FixtureShellScenarioId;
  }>[];

  for (const directoryScenario of directoryScenarios) {
    for (const item of fixtureShellWorkspaceItems) {
      rows.push({
        messageId: directoryScenario.scenario,
        reason: directoryScenario.reason,
        scenario: directoryScenario.scenario,
        state: "profile-directory-unavailable",
        workspace: item.id,
      });
    }
  }

  rows.push({
    messageId: "invalid-route",
    reason: "non-canonical-path",
    scenario: "invalid-route",
    state: "invalid-route",
    workspace: null,
  });
  return rows;
}

function assertRecursivelyFrozen(value: unknown): void {
  if (typeof value !== "object" || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const nested of Object.values(value)) assertRecursivelyFrozen(nested);
}

function assertFailure(
  result: FixtureShellProjectionResult,
  reason: FixtureShellCompositionFailureReason,
): void {
  assert.deepEqual(result, { messageId: reason, ok: false, reason });
  assertRecursivelyFrozen(result);
}

function mustProject(
  scenarioId: unknown,
  workspaceId: unknown,
): FixtureShellProjection {
  const result = createFixtureShellProjection(scenarioId, workspaceId);
  assert.equal(result.ok, true);
  return result.projection;
}

function unavailableDirectory(
  reason: "not-loaded" | "source-unavailable" | "invalid-source",
): unknown {
  return Object.freeze({
    reason,
    revision: shellProfileDirectoryContractRevision,
    state: "unavailable",
  });
}

function availableDirectory(profileKeys: readonly string[]): unknown {
  return Object.freeze({
    profileKeys: Object.freeze([...profileKeys]),
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  });
}

void test("workspace items preserve the exact ordered R04.1 vocabulary", () => {
  assert.equal(fixtureShellWorkspaceItems.length, shellWorkspaceIds.length);
  assert.deepEqual(
    fixtureShellWorkspaceItems.map((item) => item.id),
    shellWorkspaceIds,
  );
});

void test("the exact fixture-shell contract matches its presentation-owned golden", () => {
  const scenarioExpectations = createScenarioExpectations();
  const typedWorkspaceItems: readonly FixtureShellWorkspaceItem[] =
    fixtureShellWorkspaceItems;
  const typedFailures: readonly FixtureShellCompositionFailureReason[] =
    fixtureShellCompositionFailureReasons;

  assert.equal(scenarioExpectations.length, 50);
  assert.equal(scopeExclusions.length, 15);
  assert.deepEqual(
    {
      compositionFailures: typedFailures,
      contract: {
        fixtureShellRevision: fixtureShellContractRevision,
        profileDirectoryRevision: shellProfileDirectoryContractRevision,
        routeRevision: shellRouteContractRevision,
      },
      defaultSelection: { scenario: "workspace", workspace: "overview" },
      disclosure: fixtureDisclosure,
      evidence: {
        fixtureSource: "synthetic-fixture",
        nodeContacted: false,
        profileMembership: "local-only",
      },
      presentationCopy: {
        contextRows,
        inspectorBody:
          "No object is selected. This fixture does not load node data.",
        messages: messageCatalog,
        productTitle: "DefraStudio",
        resultsActivityBody:
          "No result or activity is available. This fixture makes no request.",
        stagedActionsBody:
          "No action is staged. This fixture cannot dispatch commands.",
      },
      presentationStates: fixtureShellPresentationStates,
      scenarioExpectations,
      scenarioIds: fixtureShellScenarioIds,
      scopeExclusions,
      semanticRegions,
      workspaceItems: typedWorkspaceItems,
    },
    golden,
  );
});

void test("all 50 accepted scenario rows project the exact closed state", () => {
  const projectionKeys = [
    "disclosure",
    "fixture",
    "fixtureSource",
    "messageId",
    "nodeContacted",
    "reason",
    "requestedWorkspace",
    "revision",
    "scenario",
    "state",
    "workspaceItems",
  ];

  for (const expectation of createScenarioExpectations()) {
    const first = createFixtureShellProjection(
      expectation.scenario,
      expectation.workspace,
    );
    const second = createFixtureShellProjection(
      expectation.scenario,
      expectation.workspace,
    );
    assert.equal(first.ok, true);
    assert.deepEqual(
      {
        messageId: first.projection.messageId,
        reason: first.projection.reason,
        scenario: first.projection.scenario,
        state: first.projection.state,
        workspace: first.projection.requestedWorkspace,
      },
      expectation,
    );
    assert.deepEqual(Object.keys(first).sort(), ["ok", "projection"]);
    assert.deepEqual(Object.keys(first.projection).sort(), projectionKeys);
    assert.deepEqual(
      first.projection.workspaceItems,
      fixtureShellWorkspaceItems,
    );
    assert.equal(JSON.stringify(first), JSON.stringify(second));
    assertRecursivelyFrozen(first);
  }
});

void test("the exact public subpath and package-root quarantine stay closed", () => {
  const runtimeExports = [
    "createFixtureShellProjection",
    "fixtureShellCompositionFailureReasons",
    "fixtureShellContractRevision",
    "fixtureShellPresentationStates",
    "fixtureShellScenarioIds",
    "fixtureShellWorkspaceItems",
  ];
  const typeExports = [
    "FixtureShellCompositionFailureReason",
    "FixtureShellMessageId",
    "FixtureShellPresentationState",
    "FixtureShellProjection",
    "FixtureShellProjectionReason",
    "FixtureShellProjectionResult",
    "FixtureShellScenarioId",
    "FixtureShellWorkspaceId",
    "FixtureShellWorkspaceItem",
  ];

  assert.deepEqual(Object.keys(fixtureShellPackage).sort(), runtimeExports);
  for (const exported of [...runtimeExports, "projectFixtureShellResolution"]) {
    assert.equal(Object.hasOwn(applicationPackage, exported), false, exported);
  }

  const entrySource = readFileSync(
    new URL("./fixture-shell-entry.ts", import.meta.url),
    "utf8",
  );
  const rootSource = readFileSync(
    new URL("./index.ts", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(entrySource, /export\s+(?:type\s+)?\*/u);

  const typeBlock = /export type \{(?<names>[^}]*)\}/u.exec(entrySource);
  const runtimeBlock = /export \{(?<names>[^}]*)\}/u.exec(entrySource);
  assert.ok(typeBlock?.groups?.["names"]);
  assert.ok(runtimeBlock?.groups?.["names"]);
  const parseNames = (source: string): string[] =>
    source
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name.length > 0)
      .sort();
  assert.deepEqual(parseNames(typeBlock.groups["names"]), typeExports);
  assert.deepEqual(parseNames(runtimeBlock.groups["names"]), runtimeExports);

  for (const name of [
    ...runtimeExports,
    ...typeExports,
    "projectFixtureShellResolution",
  ]) {
    assert.equal(rootSource.includes(name), false, name);
  }
});

void test("scenario validation precedes workspace validation without reflection", () => {
  let calls = 0;
  const hostile = new Proxy(
    {
      toJSON(): never {
        calls += 1;
        throw new Error("must not serialize");
      },
      toString(): never {
        calls += 1;
        throw new Error("must not coerce");
      },
      valueOf(): never {
        calls += 1;
        throw new Error("must not coerce");
      },
    },
    {
      get(): never {
        calls += 1;
        throw new Error("must not read");
      },
      getOwnPropertyDescriptor(): never {
        calls += 1;
        throw new Error("must not reflect");
      },
      getPrototypeOf(): never {
        calls += 1;
        throw new Error("must not reflect");
      },
      ownKeys(): never {
        calls += 1;
        throw new Error("must not reflect");
      },
    },
  );

  assertFailure(
    createFixtureShellProjection(hostile, hostile),
    "invalid-scenario",
  );
  assertFailure(
    createFixtureShellProjection("unknown-scenario", hostile),
    "invalid-scenario",
  );
  assertFailure(
    createFixtureShellProjection("workspace", hostile),
    "invalid-workspace-selection",
  );
  assert.equal(calls, 0);
});

void test("primitive rejection, exact 30/10 bounds, and case drift fail closed", () => {
  for (const input of [
    undefined,
    null,
    false,
    0,
    1n,
    Symbol("scenario"),
    new String("workspace"),
    [],
    {},
    (): string => "workspace",
  ]) {
    assertFailure(
      createFixtureShellProjection(input, "overview"),
      "invalid-scenario",
    );
  }

  for (const input of [
    undefined,
    null,
    false,
    0,
    1n,
    Symbol("workspace"),
    new String("overview"),
    [],
    {},
    (): string => "overview",
  ]) {
    assertFailure(
      createFixtureShellProjection("workspace", input),
      "invalid-workspace-selection",
    );
  }

  assert.equal("directory-unsupported-revision".length, 30);
  assert.equal("operations".length, 10);
  assert.equal(
    createFixtureShellProjection("directory-unsupported-revision", "operations")
      .ok,
    true,
  );
  assertFailure(
    createFixtureShellProjection("x".repeat(30), "overview"),
    "invalid-scenario",
  );
  assertFailure(
    createFixtureShellProjection("x".repeat(31), "overview"),
    "invalid-scenario",
  );
  assertFailure(
    createFixtureShellProjection("workspace", "x".repeat(10)),
    "invalid-workspace-selection",
  );
  assertFailure(
    createFixtureShellProjection("workspace", "x".repeat(11)),
    "invalid-workspace-selection",
  );
  for (const scenarioId of ["Workspace", "/workspace", "workspace/overview"]) {
    assertFailure(
      createFixtureShellProjection(scenarioId, "overview"),
      "invalid-scenario",
    );
  }
  for (const workspaceId of ["Overview", "/overview", "overview/query"]) {
    assertFailure(
      createFixtureShellProjection("workspace", workspaceId),
      "invalid-workspace-selection",
    );
  }
  assertFailure(
    createFixtureShellProjection("landing", "overview"),
    "invalid-workspace-selection",
  );
  assertFailure(
    createFixtureShellProjection("invalid-route", "overview"),
    "invalid-workspace-selection",
  );
});

void test("rejected caller values are not echoed or retained in results", () => {
  const sentinel = "ABSOLUTE_FIXTURE_SHELL_SECRET_SENTINEL";
  const invalidScenario = createFixtureShellProjection(sentinel, {
    endpoint: sentinel,
  });
  const invalidWorkspace = createFixtureShellProjection("workspace", sentinel);
  assertFailure(invalidScenario, "invalid-scenario");
  assertFailure(invalidWorkspace, "invalid-workspace-selection");
  assert.equal(JSON.stringify(invalidScenario).includes(sentinel), false);
  assert.equal(JSON.stringify(invalidWorkspace).includes(sentinel), false);
});

void test("the package-internal seam rejects every scenario mismatch", () => {
  const landing = resolveShellRoute("/", undefined);
  const workspace = resolveShellRoute(
    "/n/r04-fixture/overview",
    availableDirectory(["r04-fixture"]),
  );
  const wrongWorkspace = resolveShellRoute(
    "/n/r04-fixture/data",
    availableDirectory(["r04-fixture"]),
  );
  const wrongProfile = resolveShellRoute(
    "/n/other-fixture/overview",
    availableDirectory(["other-fixture"]),
  );
  const profileMissing = resolveShellRoute(
    "/n/r04-missing/overview",
    availableDirectory(["r04-fixture"]),
  );
  const notLoaded = resolveShellRoute(
    "/n/r04-fixture/overview",
    unavailableDirectory("not-loaded"),
  );
  const sourceUnavailable = resolveShellRoute(
    "/n/r04-fixture/overview",
    unavailableDirectory("source-unavailable"),
  );
  const unsupportedRevision = resolveShellRoute("/n/r04-fixture/overview", {
    revision: "defrastudio-shell-profile-directory-v0",
  });
  const invalidSource = resolveShellRoute(
    "/n/r04-fixture/overview",
    Object.freeze({}),
  );
  const invalidRoute = resolveShellRoute("/n//overview", undefined);
  const forgedLandingRouteRevision = Object.freeze({
    route: Object.freeze({
      kind: "landing",
      revision: `${shellRouteContractRevision}-forged`,
    }),
    state: "resolved",
  }) as unknown as ShellRouteResolution;
  const forgedWorkspaceRouteRevision = Object.freeze({
    route: Object.freeze({
      kind: "workspace",
      nodeProfileKey: "r04-fixture",
      revision: `${shellRouteContractRevision}-forged`,
      workspace: "overview",
    }),
    state: "resolved",
  }) as unknown as ShellRouteResolution;
  const wrongInvalidRouteReason = Object.freeze({
    reason: "empty",
    state: "invalid-route",
  }) satisfies ShellRouteResolution;

  const cases: readonly Readonly<{
    readonly resolution: ShellRouteResolution;
    readonly scenario: FixtureShellScenarioId;
    readonly workspace: FixtureShellWorkspaceId | null;
  }>[] = [
    { resolution: workspace, scenario: "landing", workspace: null },
    { resolution: landing, scenario: "landing", workspace: "overview" },
    { resolution: workspace, scenario: "workspace", workspace: null },
    {
      resolution: profileMissing,
      scenario: "workspace",
      workspace: "overview",
    },
    {
      resolution: wrongWorkspace,
      scenario: "workspace",
      workspace: "overview",
    },
    { resolution: wrongProfile, scenario: "workspace", workspace: "overview" },
    {
      resolution: workspace,
      scenario: "profile-missing",
      workspace: "overview",
    },
    {
      resolution: sourceUnavailable,
      scenario: "directory-not-loaded",
      workspace: "overview",
    },
    {
      resolution: notLoaded,
      scenario: "directory-source-unavailable",
      workspace: "overview",
    },
    {
      resolution: invalidSource,
      scenario: "directory-unsupported-revision",
      workspace: "overview",
    },
    {
      resolution: unsupportedRevision,
      scenario: "directory-invalid-source",
      workspace: "overview",
    },
    { resolution: landing, scenario: "invalid-route", workspace: null },
    {
      resolution: invalidRoute,
      scenario: "invalid-route",
      workspace: "overview",
    },
    {
      resolution: forgedLandingRouteRevision,
      scenario: "landing",
      workspace: null,
    },
    {
      resolution: forgedWorkspaceRouteRevision,
      scenario: "workspace",
      workspace: "overview",
    },
    {
      resolution: wrongInvalidRouteReason,
      scenario: "invalid-route",
      workspace: null,
    },
  ];

  for (const mismatch of cases) {
    assertFailure(
      projectFixtureShellResolution(
        mismatch.scenario,
        mismatch.workspace,
        mismatch.resolution,
      ),
      "fixture-contract-violation",
    );
  }
});

void test("the internal seam accepts its exact detached R04.1 outcomes", () => {
  const cases: readonly Readonly<{
    readonly resolution: ShellRouteResolution;
    readonly scenario: FixtureShellScenarioId;
    readonly workspace: FixtureShellWorkspaceId | null;
  }>[] = [
    {
      resolution: resolveShellRoute("/", undefined),
      scenario: "landing",
      workspace: null,
    },
    {
      resolution: resolveShellRoute(
        "/n/r04-fixture/overview",
        availableDirectory(["r04-fixture"]),
      ),
      scenario: "workspace",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute(
        "/n/r04-missing/overview",
        availableDirectory(["r04-fixture"]),
      ),
      scenario: "profile-missing",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute(
        "/n/r04-fixture/overview",
        unavailableDirectory("not-loaded"),
      ),
      scenario: "directory-not-loaded",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute(
        "/n/r04-fixture/overview",
        unavailableDirectory("source-unavailable"),
      ),
      scenario: "directory-source-unavailable",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute("/n/r04-fixture/overview", {
        revision: "defrastudio-shell-profile-directory-v0",
      }),
      scenario: "directory-unsupported-revision",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute(
        "/n/r04-fixture/overview",
        Object.freeze({}),
      ),
      scenario: "directory-invalid-source",
      workspace: "overview",
    },
    {
      resolution: resolveShellRoute("/n//overview", undefined),
      scenario: "invalid-route",
      workspace: null,
    },
  ];

  for (const accepted of cases) {
    const result = projectFixtureShellResolution(
      accepted.scenario,
      accepted.workspace,
      accepted.resolution,
    );
    assert.equal(result.ok, true);
    assertRecursivelyFrozen(result);
  }
});

void test("projections are recursively frozen, isolated, deterministic, and private", () => {
  for (const vocabulary of [
    fixtureShellScenarioIds,
    fixtureShellPresentationStates,
    fixtureShellCompositionFailureReasons,
    fixtureShellWorkspaceItems,
  ]) {
    assertRecursivelyFrozen(vocabulary);
  }

  const first = mustProject("workspace", "history");
  const second = mustProject("workspace", "history");
  assert.deepEqual(first, second);
  assert.equal(JSON.stringify(first), JSON.stringify(second));
  assert.equal(Reflect.set(first.workspaceItems, "0", null), false);
  const firstWorkspaceItem = first.workspaceItems[0];
  assert.ok(firstWorkspaceItem);
  assert.equal(Reflect.set(firstWorkspaceItem, "label", "Changed"), false);
  assert.equal(firstWorkspaceItem.label, "Overview");

  const serialized = JSON.stringify(
    createScenarioExpectations().map((row) =>
      createFixtureShellProjection(row.scenario, row.workspace),
    ),
  );
  for (const privateValue of [
    "r04-fixture",
    "r04-missing",
    "/n/",
    "nodeProfileKey",
    "shellRouteContractRevision",
  ]) {
    assert.equal(serialized.includes(privateValue), false, privateValue);
  }

  const projection = mustProject("directory-invalid-source", "access");
  assert.deepEqual(Object.keys(projection).sort(), [
    "disclosure",
    "fixture",
    "fixtureSource",
    "messageId",
    "nodeContacted",
    "reason",
    "requestedWorkspace",
    "revision",
    "scenario",
    "state",
    "workspaceItems",
  ]);
  for (const item of projection.workspaceItems) {
    assert.deepEqual(Object.keys(item).sort(), ["id", "label", "summary"]);
  }
});

void test("the facade source remains pure, linear, and routing-only", () => {
  const source = readFileSync(
    new URL("./fixture-shell.ts", import.meta.url),
    "utf8",
  );
  const imports = [...source.matchAll(/from\s+"(?<specifier>[^"]+)"/gu)].map(
    (match) => match.groups?.["specifier"],
  );
  assert.deepEqual(imports, ["./shell-routing.ts"]);
  assert.doesNotMatch(source, /\b(?:Map|Set|WeakMap|WeakSet|Proxy)\b/u);
  assert.doesNotMatch(
    source,
    /(?:window\.|globalThis\.(?:history|location)|history\.(?:back|forward|go|pushState|replaceState)|location\.(?:assign|href|replace)|localStorage|sessionStorage|indexedDB|fetch\(|setTimeout|setInterval|node:|@defrastudio\/domain|dangerouslySetInnerHTML)/u,
  );
  assert.doesNotMatch(source, /(?:\.toString\(|\.valueOf\(|\.toJSON\()/u);
});

void test("the golden contains no route/profile implementation value or build datum", () => {
  const serialized = JSON.stringify(golden);
  for (const forbidden of [
    "r04-fixture",
    "r04-missing",
    "/n/",
    "did:",
    "ABSOLUTE_FIXTURE_SHELL_SECRET_SENTINEL",
    "nodeProfileKey",
    "timestamp",
    "digest",
  ]) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
});
