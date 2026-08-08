import {
  createFixtureShellProjection,
  fixtureShellWorkspaceItems,
  type FixtureShellMessageId,
  type FixtureShellProjectionResult,
  type FixtureShellWorkspaceId,
  type FixtureShellWorkspaceItem,
} from "@defrastudio/application/fixture-shell";
import { Fragment, createElement, type ReactElement } from "react";

interface FixtureMessage {
  readonly body: string;
  readonly heading: string;
}

interface FixtureShellProps {
  readonly result: FixtureShellProjectionResult;
}

const fixtureDisclosure =
  "Illustrative fixture only. No node is connected or contacted, and no request or command is sent.";

const fixtureMessages = Object.freeze({
  landing: Object.freeze({
    body: "Profile selection is not implemented in this illustrative fixture.",
    heading: "Choose a node profile",
  }),
  "workspace-overview": Object.freeze({
    body: "Profile and observed node state",
    heading: "Overview",
  }),
  "workspace-data": Object.freeze({
    body: "Collections, schemas, and documents",
    heading: "Data",
  }),
  "workspace-query": Object.freeze({
    body: "DQL authoring, results, and Explain",
    heading: "Query",
  }),
  "workspace-history": Object.freeze({
    body: "Commits, causal history, and time travel",
    heading: "History & Verify",
  }),
  "workspace-network": Object.freeze({
    body: "Peers, interests, replication, and synchronization",
    heading: "Network",
  }),
  "workspace-access": Object.freeze({
    body: "Actors, DAC, NAC, policies, and relations",
    heading: "Access",
  }),
  "workspace-operations": Object.freeze({
    body: "Node lifecycle, tasks, transfer, and receipts",
    heading: "Operations",
  }),
  "workspace-settings": Object.freeze({
    body: "Workspace, appearance, privacy, and runtime preferences",
    heading: "Settings",
  }),
  "profile-missing": Object.freeze({
    body: "The synthetic fixture profile is absent from the local fixture directory.",
    heading: "Profile not found",
  }),
  "directory-not-loaded": Object.freeze({
    body: "The local fixture directory has not been loaded.",
    heading: "Profile directory not loaded",
  }),
  "directory-source-unavailable": Object.freeze({
    body: "The local fixture directory source is unavailable.",
    heading: "Profile directory unavailable",
  }),
  "directory-unsupported-revision": Object.freeze({
    body: "The local fixture directory uses an unsupported contract revision.",
    heading: "Profile directory version unavailable",
  }),
  "directory-invalid-source": Object.freeze({
    body: "The local fixture directory failed its fixed structural contract.",
    heading: "Profile directory invalid",
  }),
  "invalid-route": Object.freeze({
    body: "The synthetic route is intentionally non-canonical.",
    heading: "Route fixture invalid",
  }),
  "invalid-scenario": Object.freeze({
    body: "The requested fixture scenario is not available.",
    heading: "Fixture selection invalid",
  }),
  "invalid-workspace-selection": Object.freeze({
    body: "The requested fixture workspace is not available.",
    heading: "Workspace fixture invalid",
  }),
  "fixture-contract-violation": Object.freeze({
    body: "The fixture did not match the accepted shell-routing contract.",
    heading: "Fixture contract unavailable",
  }),
} satisfies Readonly<Record<FixtureShellMessageId, FixtureMessage>>);

const defaultFixtureShellResult = createFixtureShellProjection(
  "workspace",
  "overview",
);

function createContextRow(label: string, value: string): ReactElement {
  return createElement(
    "div",
    null,
    createElement("dt", null, label),
    createElement("dd", null, value),
  );
}

function createWorkspaceItem(
  item: FixtureShellWorkspaceItem,
  requestedWorkspace: FixtureShellWorkspaceId | null,
): ReactElement {
  if (item.id === requestedWorkspace) {
    return createElement(
      "li",
      { "aria-current": "true", key: item.id },
      item.label,
    );
  }

  return createElement("li", { key: item.id }, item.label);
}

export function FixtureShell({ result }: FixtureShellProps): ReactElement {
  const messageId = result.ok ? result.projection.messageId : result.messageId;
  const requestedWorkspace = result.ok
    ? result.projection.requestedWorkspace
    : null;
  const message = fixtureMessages[messageId];

  return createElement(
    Fragment,
    null,
    createElement(
      "header",
      { id: "product-header" },
      createElement("h1", null, "DefraStudio"),
      createElement("p", null, fixtureDisclosure),
    ),
    createElement(
      "section",
      { "aria-label": "Fixture context", id: "active-context" },
      createElement("h2", null, "Fixture context"),
      createElement(
        "dl",
        null,
        createContextRow("Profile", "Synthetic fixture"),
        createContextRow("Endpoint", "Not supplied"),
        createContextRow("Node identity", "Not observed"),
        createContextRow("Environment", "Fixture only"),
        createContextRow("Actor", "Not supplied"),
        createContextRow("API / contract", "Not observed"),
        createContextRow("Transaction", "None"),
        createContextRow("Live state", "Not observed"),
        createContextRow("Read-only policy", "No operation available"),
      ),
    ),
    createElement(
      "section",
      { "aria-label": "Primary workspaces", id: "primary-workspaces" },
      createElement("h2", null, "Primary workspaces"),
      createElement(
        "ul",
        null,
        createWorkspaceItem(fixtureShellWorkspaceItems[0], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[1], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[2], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[3], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[4], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[5], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[6], requestedWorkspace),
        createWorkspaceItem(fixtureShellWorkspaceItems[7], requestedWorkspace),
      ),
    ),
    createElement(
      "main",
      { "aria-label": "Fixture workspace", id: "workspace" },
      createElement("h2", null, "Fixture workspace"),
      createElement("h3", null, message.heading),
      createElement("p", null, message.body),
    ),
    createElement(
      "aside",
      { "aria-label": "Inspector", id: "inspector" },
      createElement("h2", null, "Inspector"),
      createElement(
        "p",
        null,
        "No object is selected. This fixture does not load node data.",
      ),
    ),
    createElement(
      "section",
      { "aria-label": "Results and activity", id: "results-activity" },
      createElement("h2", null, "Results and activity"),
      createElement(
        "p",
        null,
        "No result or activity is available. This fixture makes no request.",
      ),
    ),
    createElement(
      "section",
      { "aria-label": "Staged actions", id: "action-tray" },
      createElement("h2", null, "Staged actions"),
      createElement(
        "p",
        null,
        "No action is staged. This fixture cannot dispatch commands.",
      ),
    ),
  );
}

export function App(): ReactElement {
  return createElement(FixtureShell, { result: defaultFixtureShellResult });
}
