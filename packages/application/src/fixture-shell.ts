import {
  resolveShellRoute,
  shellProfileDirectoryContractRevision,
  shellRouteContractRevision,
  type ShellProfileDirectoryResolutionReason,
  type ShellRouteResolution,
  type ShellWorkspaceId,
} from "./shell-routing.ts";

export const fixtureShellContractRevision =
  "defrastudio-fixture-shell-v1" as const;

export const fixtureShellScenarioIds = Object.freeze([
  "landing",
  "workspace",
  "profile-missing",
  "directory-not-loaded",
  "directory-source-unavailable",
  "directory-unsupported-revision",
  "directory-invalid-source",
  "invalid-route",
] as const);

export const fixtureShellPresentationStates = Object.freeze([
  "landing",
  "workspace",
  "profile-missing",
  "profile-directory-unavailable",
  "invalid-route",
] as const);

export const fixtureShellCompositionFailureReasons = Object.freeze([
  "invalid-scenario",
  "invalid-workspace-selection",
  "fixture-contract-violation",
] as const);

export type FixtureShellScenarioId = (typeof fixtureShellScenarioIds)[number];
export type FixtureShellPresentationState =
  (typeof fixtureShellPresentationStates)[number];
export type FixtureShellCompositionFailureReason =
  (typeof fixtureShellCompositionFailureReasons)[number];
export type FixtureShellWorkspaceId = ShellWorkspaceId;
export type FixtureShellProjectionReason =
  "non-canonical-path" | ShellProfileDirectoryResolutionReason;
export type FixtureShellMessageId =
  | "landing"
  | `workspace-${FixtureShellWorkspaceId}`
  | "profile-missing"
  | "directory-not-loaded"
  | "directory-source-unavailable"
  | "directory-unsupported-revision"
  | "directory-invalid-source"
  | "invalid-route"
  | FixtureShellCompositionFailureReason;

const freezeObject = Object.freeze;

function freeze<Value extends object>(value: Value): Readonly<Value> {
  return freezeObject(value);
}

export const fixtureShellWorkspaceItems = freeze([
  freeze({
    id: "overview",
    label: "Overview",
    summary: "Profile and observed node state",
  } as const),
  freeze({
    id: "data",
    label: "Data",
    summary: "Collections, schemas, and documents",
  } as const),
  freeze({
    id: "query",
    label: "Query",
    summary: "DQL authoring, results, and Explain",
  } as const),
  freeze({
    id: "history",
    label: "History & Verify",
    summary: "Commits, causal history, and time travel",
  } as const),
  freeze({
    id: "network",
    label: "Network",
    summary: "Peers, interests, replication, and synchronization",
  } as const),
  freeze({
    id: "access",
    label: "Access",
    summary: "Actors, DAC, NAC, policies, and relations",
  } as const),
  freeze({
    id: "operations",
    label: "Operations",
    summary: "Node lifecycle, tasks, transfer, and receipts",
  } as const),
  freeze({
    id: "settings",
    label: "Settings",
    summary: "Workspace, appearance, privacy, and runtime preferences",
  } as const),
] as const);

export type FixtureShellWorkspaceItem =
  (typeof fixtureShellWorkspaceItems)[number];

type FixtureShellProjectionBase = Readonly<{
  readonly disclosure: "Illustrative fixture only. No node is connected or contacted, and no request or command is sent.";
  readonly fixture: true;
  readonly fixtureSource: "synthetic-fixture";
  readonly nodeContacted: false;
  readonly revision: typeof fixtureShellContractRevision;
  readonly workspaceItems: readonly FixtureShellWorkspaceItem[];
}>;

export type FixtureShellProjection =
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "landing";
        readonly reason: null;
        readonly requestedWorkspace: null;
        readonly scenario: "landing";
        readonly state: "landing";
      }
    >
  | {
      [Workspace in FixtureShellWorkspaceId]: Readonly<
        FixtureShellProjectionBase & {
          readonly messageId: `workspace-${Workspace}`;
          readonly reason: null;
          readonly requestedWorkspace: Workspace;
          readonly scenario: "workspace";
          readonly state: "workspace";
        }
      >;
    }[FixtureShellWorkspaceId]
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "profile-missing";
        readonly reason: null;
        readonly requestedWorkspace: FixtureShellWorkspaceId;
        readonly scenario: "profile-missing";
        readonly state: "profile-missing";
      }
    >
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "directory-not-loaded";
        readonly reason: "not-loaded";
        readonly requestedWorkspace: FixtureShellWorkspaceId;
        readonly scenario: "directory-not-loaded";
        readonly state: "profile-directory-unavailable";
      }
    >
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "directory-source-unavailable";
        readonly reason: "source-unavailable";
        readonly requestedWorkspace: FixtureShellWorkspaceId;
        readonly scenario: "directory-source-unavailable";
        readonly state: "profile-directory-unavailable";
      }
    >
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "directory-unsupported-revision";
        readonly reason: "unsupported-revision";
        readonly requestedWorkspace: FixtureShellWorkspaceId;
        readonly scenario: "directory-unsupported-revision";
        readonly state: "profile-directory-unavailable";
      }
    >
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "directory-invalid-source";
        readonly reason: "invalid-source";
        readonly requestedWorkspace: FixtureShellWorkspaceId;
        readonly scenario: "directory-invalid-source";
        readonly state: "profile-directory-unavailable";
      }
    >
  | Readonly<
      FixtureShellProjectionBase & {
        readonly messageId: "invalid-route";
        readonly reason: "non-canonical-path";
        readonly requestedWorkspace: null;
        readonly scenario: "invalid-route";
        readonly state: "invalid-route";
      }
    >;

export type FixtureShellProjectionResult =
  | Readonly<{
      readonly ok: true;
      readonly projection: FixtureShellProjection;
    }>
  | Readonly<{
      readonly messageId: "invalid-scenario";
      readonly ok: false;
      readonly reason: "invalid-scenario";
    }>
  | Readonly<{
      readonly messageId: "invalid-workspace-selection";
      readonly ok: false;
      readonly reason: "invalid-workspace-selection";
    }>
  | Readonly<{
      readonly messageId: "fixture-contract-violation";
      readonly ok: false;
      readonly reason: "fixture-contract-violation";
    }>;

const fixtureDisclosure =
  "Illustrative fixture only. No node is connected or contacted, and no request or command is sent.";
const fixtureProfileKey = "r04-fixture";
const fixtureMissingProfileKey = "r04-missing";
const fixtureAvailableDirectory = freeze({
  profileKeys: freeze([fixtureProfileKey]),
  revision: shellProfileDirectoryContractRevision,
  state: "available",
});
const fixtureDirectoryNotLoaded = freeze({
  reason: "not-loaded",
  revision: shellProfileDirectoryContractRevision,
  state: "unavailable",
});
const fixtureDirectorySourceUnavailable = freeze({
  reason: "source-unavailable",
  revision: shellProfileDirectoryContractRevision,
  state: "unavailable",
});
const fixtureUnsupportedDirectory = freeze({
  revision: "defrastudio-shell-profile-directory-v0",
});
const fixtureInvalidDirectory = freeze({});
const fixtureInvalidPath = "/n//overview";

function compositionFailure(
  reason: FixtureShellCompositionFailureReason,
): FixtureShellProjectionResult {
  if (reason === "invalid-scenario") {
    return freeze({ messageId: reason, ok: false, reason });
  }
  if (reason === "invalid-workspace-selection") {
    return freeze({ messageId: reason, ok: false, reason });
  }
  return freeze({ messageId: reason, ok: false, reason });
}

function projectionBase(): FixtureShellProjectionBase {
  return freeze({
    disclosure: fixtureDisclosure,
    fixture: true,
    fixtureSource: "synthetic-fixture",
    nodeContacted: false,
    revision: fixtureShellContractRevision,
    workspaceItems: fixtureShellWorkspaceItems,
  });
}

function projectionSuccess(
  projection: FixtureShellProjection,
): FixtureShellProjectionResult {
  return freeze({ ok: true, projection });
}

function isScenarioId(input: string): input is FixtureShellScenarioId {
  for (const scenarioId of fixtureShellScenarioIds) {
    if (scenarioId === input) return true;
  }
  return false;
}

function isWorkspaceId(input: string): input is FixtureShellWorkspaceId {
  for (const item of fixtureShellWorkspaceItems) {
    if (item.id === input) return true;
  }
  return false;
}

function hasExpectedRouteRevision(input: unknown): boolean {
  return input === shellRouteContractRevision;
}

function hasExpectedWorkspaceRoute(
  resolution: ShellRouteResolution,
  profileKey: string,
  workspaceId: FixtureShellWorkspaceId,
): boolean {
  return (
    "route" in resolution &&
    resolution.route.kind === "workspace" &&
    hasExpectedRouteRevision(resolution.route.revision) &&
    resolution.route.nodeProfileKey === profileKey &&
    resolution.route.workspace === workspaceId
  );
}

function workspaceMessageId(
  workspaceId: FixtureShellWorkspaceId,
): `workspace-${FixtureShellWorkspaceId}` {
  return `workspace-${workspaceId}`;
}

function projectLanding(
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  if (
    resolution.state !== "resolved" ||
    resolution.route.kind !== "landing" ||
    !hasExpectedRouteRevision(resolution.route.revision)
  ) {
    return compositionFailure("fixture-contract-violation");
  }

  return projectionSuccess(
    freeze({
      ...projectionBase(),
      messageId: "landing",
      reason: null,
      requestedWorkspace: null,
      scenario: "landing",
      state: "landing",
    }),
  );
}

function projectWorkspace(
  workspaceId: FixtureShellWorkspaceId,
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  if (
    resolution.state !== "resolved" ||
    !hasExpectedWorkspaceRoute(resolution, fixtureProfileKey, workspaceId)
  ) {
    return compositionFailure("fixture-contract-violation");
  }

  return projectionSuccess(
    freeze({
      ...projectionBase(),
      messageId: workspaceMessageId(workspaceId),
      reason: null,
      requestedWorkspace: workspaceId,
      scenario: "workspace",
      state: "workspace",
    }) as FixtureShellProjection,
  );
}

function projectProfileMissing(
  workspaceId: FixtureShellWorkspaceId,
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  if (
    resolution.state !== "profile-missing" ||
    !hasExpectedWorkspaceRoute(
      resolution,
      fixtureMissingProfileKey,
      workspaceId,
    )
  ) {
    return compositionFailure("fixture-contract-violation");
  }

  return projectionSuccess(
    freeze({
      ...projectionBase(),
      messageId: "profile-missing",
      reason: null,
      requestedWorkspace: workspaceId,
      scenario: "profile-missing",
      state: "profile-missing",
    }),
  );
}

function projectDirectoryUnavailable(
  scenarioId: Exclude<
    FixtureShellScenarioId,
    "landing" | "workspace" | "profile-missing" | "invalid-route"
  >,
  workspaceId: FixtureShellWorkspaceId,
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  const expectedReason =
    scenarioId === "directory-not-loaded"
      ? "not-loaded"
      : scenarioId === "directory-source-unavailable"
        ? "source-unavailable"
        : scenarioId === "directory-unsupported-revision"
          ? "unsupported-revision"
          : "invalid-source";

  if (
    resolution.state !== "profile-directory-unavailable" ||
    resolution.reason !== expectedReason ||
    !hasExpectedWorkspaceRoute(resolution, fixtureProfileKey, workspaceId)
  ) {
    return compositionFailure("fixture-contract-violation");
  }

  return projectionSuccess(
    freeze({
      ...projectionBase(),
      messageId: scenarioId,
      reason: expectedReason,
      requestedWorkspace: workspaceId,
      scenario: scenarioId,
      state: "profile-directory-unavailable",
    }) as FixtureShellProjection,
  );
}

function projectInvalidRoute(
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  if (
    resolution.state !== "invalid-route" ||
    resolution.reason !== "non-canonical-path"
  ) {
    return compositionFailure("fixture-contract-violation");
  }

  return projectionSuccess(
    freeze({
      ...projectionBase(),
      messageId: "invalid-route",
      reason: "non-canonical-path",
      requestedWorkspace: null,
      scenario: "invalid-route",
      state: "invalid-route",
    }) as FixtureShellProjection,
  );
}

export function projectFixtureShellResolution(
  scenarioId: FixtureShellScenarioId,
  workspaceId: FixtureShellWorkspaceId | null,
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult {
  if (scenarioId === "landing") {
    if (workspaceId !== null) {
      return compositionFailure("fixture-contract-violation");
    }
    return projectLanding(resolution);
  }
  if (scenarioId === "invalid-route") {
    if (workspaceId !== null) {
      return compositionFailure("fixture-contract-violation");
    }
    return projectInvalidRoute(resolution);
  }
  if (workspaceId === null) {
    return compositionFailure("fixture-contract-violation");
  }
  if (scenarioId === "workspace") {
    return projectWorkspace(workspaceId, resolution);
  }
  if (scenarioId === "profile-missing") {
    return projectProfileMissing(workspaceId, resolution);
  }
  return projectDirectoryUnavailable(scenarioId, workspaceId, resolution);
}

function resolveFixtureScenario(
  scenarioId: FixtureShellScenarioId,
  workspaceId: FixtureShellWorkspaceId | null,
): ShellRouteResolution {
  if (scenarioId === "landing") {
    return resolveShellRoute("/", undefined);
  }
  if (scenarioId === "invalid-route") {
    return resolveShellRoute(fixtureInvalidPath, undefined);
  }

  const profileKey =
    scenarioId === "profile-missing"
      ? fixtureMissingProfileKey
      : fixtureProfileKey;
  const path = `/n/${profileKey}/${workspaceId ?? "overview"}`;

  if (scenarioId === "directory-not-loaded") {
    return resolveShellRoute(path, fixtureDirectoryNotLoaded);
  }
  if (scenarioId === "directory-source-unavailable") {
    return resolveShellRoute(path, fixtureDirectorySourceUnavailable);
  }
  if (scenarioId === "directory-unsupported-revision") {
    return resolveShellRoute(path, fixtureUnsupportedDirectory);
  }
  if (scenarioId === "directory-invalid-source") {
    return resolveShellRoute(path, fixtureInvalidDirectory);
  }
  return resolveShellRoute(path, fixtureAvailableDirectory);
}

export function createFixtureShellProjection(
  scenarioId: unknown,
  workspaceId: unknown,
): FixtureShellProjectionResult {
  if (
    typeof scenarioId !== "string" ||
    scenarioId.length > 30 ||
    !isScenarioId(scenarioId)
  ) {
    return compositionFailure("invalid-scenario");
  }

  if (scenarioId === "landing" || scenarioId === "invalid-route") {
    if (workspaceId !== null) {
      return compositionFailure("invalid-workspace-selection");
    }
    const resolution = resolveFixtureScenario(scenarioId, null);
    return projectFixtureShellResolution(scenarioId, null, resolution);
  }

  if (
    typeof workspaceId !== "string" ||
    workspaceId.length > 10 ||
    !isWorkspaceId(workspaceId)
  ) {
    return compositionFailure("invalid-workspace-selection");
  }

  const resolution = resolveFixtureScenario(scenarioId, workspaceId);
  return projectFixtureShellResolution(scenarioId, workspaceId, resolution);
}
