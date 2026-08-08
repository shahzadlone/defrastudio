import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  createFixtureShellProjection,
  fixtureShellWorkspaceItems,
  type FixtureShellMessageId,
  type FixtureShellPresentationState,
  type FixtureShellProjectionReason,
  type FixtureShellProjectionResult,
  type FixtureShellScenarioId,
  type FixtureShellWorkspaceId,
} from "@defrastudio/application/fixture-shell";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

import { App, FixtureShell } from "./app.ts";

interface MessageExpectation {
  readonly body: string;
  readonly heading: string;
}

interface ScenarioExpectation {
  readonly messageId: FixtureShellMessageId;
  readonly reason: FixtureShellProjectionReason | null;
  readonly scenario: FixtureShellScenarioId;
  readonly state: FixtureShellPresentationState;
  readonly workspace: FixtureShellWorkspaceId | null;
}

const expectedWorkspaceIds = [
  "overview",
  "data",
  "query",
  "history",
  "network",
  "access",
  "operations",
  "settings",
] as const satisfies readonly FixtureShellWorkspaceId[];

const expectedMessages = Object.freeze({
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
} satisfies Readonly<Record<FixtureShellMessageId, MessageExpectation>>);

const regionIds = [
  "product-header",
  "active-context",
  "primary-workspaces",
  "workspace",
  "inspector",
  "results-activity",
  "action-tray",
] as const;

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderFixture(result: FixtureShellProjectionResult): string {
  return renderToStaticMarkup(createElement(FixtureShell, { result }));
}

function assertStaticShell(markup: string): void {
  assert.equal(markup.match(/<h1>/gu)?.length, 1);
  assert.equal(markup.match(/<main(?: |>)/gu)?.length, 1);

  let previousRegionIndex = -1;
  for (const id of regionIds) {
    const regionIndex = markup.indexOf(`id="${id}"`);
    assert.ok(
      regionIndex > previousRegionIndex,
      `${id} must be in source order`,
    );
    previousRegionIndex = regionIndex;
  }

  assert.match(
    markup,
    /<section aria-label="Primary workspaces" id="primary-workspaces"><h2>Primary workspaces<\/h2><ul>/u,
  );
  assert.doesNotMatch(markup, /<nav(?:\s|\/?>)/u);
  assert.doesNotMatch(markup, /<(?:a|button|form|input)(?:\s|\/?>)/u);
  assert.doesNotMatch(markup, /(?:aria-hidden|\bhidden|style|data-[\w-]+)=/u);
  assert.doesNotMatch(markup, /dangerouslySetInnerHTML/u);
  assert.doesNotMatch(markup, /(?:https?:\/\/|\/n\/|did:)/u);

  assert.match(
    markup,
    /Illustrative fixture only\. No node is connected or contacted, and no request or command is sent\./u,
  );
  assert.match(
    markup,
    /<aside aria-label="Inspector" id="inspector"><h2>Inspector<\/h2><p>No object is selected\. This fixture does not load node data\.<\/p><\/aside>/u,
  );
  assert.match(
    markup,
    /<section aria-label="Results and activity" id="results-activity"><h2>Results and activity<\/h2><p>No result or activity is available\. This fixture makes no request\.<\/p><\/section>/u,
  );
  assert.match(
    markup,
    /<section aria-label="Staged actions" id="action-tray"><h2>Staged actions<\/h2><p>No action is staged\. This fixture cannot dispatch commands\.<\/p><\/section>/u,
  );
}

function assertContext(markup: string): void {
  const expectedContextMarkup =
    "<dl><div><dt>Profile</dt><dd>Synthetic fixture</dd></div><div><dt>Endpoint</dt><dd>Not supplied</dd></div><div><dt>Node identity</dt><dd>Not observed</dd></div><div><dt>Environment</dt><dd>Fixture only</dd></div><div><dt>Actor</dt><dd>Not supplied</dd></div><div><dt>API / contract</dt><dd>Not observed</dd></div><div><dt>Transaction</dt><dd>None</dd></div><div><dt>Live state</dt><dd>Not observed</dd></div><div><dt>Read-only policy</dt><dd>No operation available</dd></div></dl>";

  assert.ok(markup.includes(expectedContextMarkup));
}

function createExpectedWorkspaceListMarkup(
  requestedWorkspace: FixtureShellWorkspaceId | null,
): string {
  let listMarkup = "<ul>";

  for (const item of fixtureShellWorkspaceItems) {
    const currentAttribute =
      item.id === requestedWorkspace ? ' aria-current="true"' : "";
    listMarkup += `<li${currentAttribute}>${escapeHtml(item.label)}</li>`;
  }

  return `${listMarkup}</ul>`;
}

function createExpectedShellMarkup(
  messageId: FixtureShellMessageId,
  requestedWorkspace: FixtureShellWorkspaceId | null,
): string {
  const message = expectedMessages[messageId];
  const workspaceList = createExpectedWorkspaceListMarkup(requestedWorkspace);

  return `<header id="product-header"><h1>DefraStudio</h1><p>Illustrative fixture only. No node is connected or contacted, and no request or command is sent.</p></header><section aria-label="Fixture context" id="active-context"><h2>Fixture context</h2><dl><div><dt>Profile</dt><dd>Synthetic fixture</dd></div><div><dt>Endpoint</dt><dd>Not supplied</dd></div><div><dt>Node identity</dt><dd>Not observed</dd></div><div><dt>Environment</dt><dd>Fixture only</dd></div><div><dt>Actor</dt><dd>Not supplied</dd></div><div><dt>API / contract</dt><dd>Not observed</dd></div><div><dt>Transaction</dt><dd>None</dd></div><div><dt>Live state</dt><dd>Not observed</dd></div><div><dt>Read-only policy</dt><dd>No operation available</dd></div></dl></section><section aria-label="Primary workspaces" id="primary-workspaces"><h2>Primary workspaces</h2>${workspaceList}</section><main aria-label="Fixture workspace" id="workspace"><h2>Fixture workspace</h2><h3>${escapeHtml(message.heading)}</h3><p>${escapeHtml(message.body)}</p></main><aside aria-label="Inspector" id="inspector"><h2>Inspector</h2><p>No object is selected. This fixture does not load node data.</p></aside><section aria-label="Results and activity" id="results-activity"><h2>Results and activity</h2><p>No result or activity is available. This fixture makes no request.</p></section><section aria-label="Staged actions" id="action-tray"><h2>Staged actions</h2><p>No action is staged. This fixture cannot dispatch commands.</p></section>`;
}

function assertWorkspaceIndex(
  markup: string,
  requestedWorkspace: FixtureShellWorkspaceId | null,
): void {
  const listStart = markup.indexOf("<ul>");
  const listEnd = markup.indexOf("</ul>", listStart);
  assert.ok(listStart >= 0 && listEnd > listStart);
  const listMarkup = markup.slice(listStart, listEnd + "</ul>".length);

  let previousLabelIndex = -1;
  for (const item of fixtureShellWorkspaceItems) {
    const encodedLabel = escapeHtml(item.label);
    const labelIndex = listMarkup.indexOf(`>${encodedLabel}</li>`);
    assert.ok(
      labelIndex > previousLabelIndex,
      `${item.id} must be in canonical order`,
    );
    previousLabelIndex = labelIndex;
  }

  const currentCount = listMarkup.match(/aria-current="true"/gu)?.length ?? 0;
  assert.equal(currentCount, requestedWorkspace === null ? 0 : 1);

  if (requestedWorkspace !== null) {
    const item = fixtureShellWorkspaceItems.find(
      (workspaceItem) => workspaceItem.id === requestedWorkspace,
    );
    assert.ok(item);
    assert.ok(
      listMarkup.includes(
        `<li aria-current="true">${escapeHtml(item.label)}</li>`,
      ),
    );
  }

  assert.doesNotMatch(listMarkup, /aria-current="(?:page|step|location)"/u);
}

function createScenarioExpectations(): readonly ScenarioExpectation[] {
  const expectations: ScenarioExpectation[] = [
    {
      messageId: "landing",
      reason: null,
      scenario: "landing",
      state: "landing",
      workspace: null,
    },
  ];

  for (const workspace of expectedWorkspaceIds) {
    expectations.push({
      messageId: `workspace-${workspace}`,
      reason: null,
      scenario: "workspace",
      state: "workspace",
      workspace,
    });
  }

  for (const workspace of expectedWorkspaceIds) {
    expectations.push({
      messageId: "profile-missing",
      reason: null,
      scenario: "profile-missing",
      state: "profile-missing",
      workspace,
    });
  }

  const directoryScenarios = [
    ["directory-not-loaded", "not-loaded"],
    ["directory-source-unavailable", "source-unavailable"],
    ["directory-unsupported-revision", "unsupported-revision"],
    ["directory-invalid-source", "invalid-source"],
  ] as const satisfies readonly (readonly [
    FixtureShellScenarioId,
    FixtureShellProjectionReason,
  ])[];

  for (const [scenario, reason] of directoryScenarios) {
    for (const workspace of expectedWorkspaceIds) {
      expectations.push({
        messageId: scenario,
        reason,
        scenario,
        state: "profile-directory-unavailable",
        workspace,
      });
    }
  }

  expectations.push({
    messageId: "invalid-route",
    reason: "non-canonical-path",
    scenario: "invalid-route",
    state: "invalid-route",
    workspace: null,
  });

  return Object.freeze(expectations);
}

function importBindingNames(
  declaration: ts.ImportDeclaration,
): readonly string[] {
  assert.equal(
    declaration.importClause?.name,
    undefined,
    "imports must not use a default binding",
  );
  const bindings = declaration.importClause?.namedBindings;
  if (bindings === undefined || !ts.isNamedImports(bindings)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    bindings.elements.map((element) => {
      assert.equal(element.propertyName, undefined, "imports must not alias");
      return `${element.isTypeOnly ? "type:" : "value:"}${element.name.text}`;
    }),
  );
}

function propertyNameText(name: ts.PropertyName | undefined): string | null {
  if (name === undefined) {
    return null;
  }

  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name)
  ) {
    return name.text;
  }

  if (ts.isComputedPropertyName(name) && ts.isStringLiteral(name.expression)) {
    return name.expression.text;
  }

  return null;
}

void test("the production entry renders the exact static Overview fixture", () => {
  const markup = renderToStaticMarkup(createElement(App));

  assert.equal(
    markup,
    createExpectedShellMarkup("workspace-overview", "overview"),
  );
  assertStaticShell(markup);
  assertContext(markup);
  assertWorkspaceIndex(markup, "overview");
  assert.match(
    markup,
    /<main aria-label="Fixture workspace" id="workspace"><h2>Fixture workspace<\/h2><h3>Overview<\/h3><p>Profile and observed node state<\/p><\/main>/u,
  );
});

void test("the production source keeps the fixed fixture-shell quarantine", async () => {
  const source = await readFile(new URL("./app.ts", import.meta.url), "utf8");
  const sourceFile = ts.createSourceFile(
    "app.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const imports = new Map<string, readonly string[]>();
  const importSpecifiers: string[] = [];
  const facadeCalls: (readonly string[])[] = [];
  const forbiddenFindings: string[] = [];
  const allowedIdentifierCalls = new Set([
    "createContextRow",
    "createElement",
    "createFixtureShellProjection",
    "createWorkspaceItem",
  ]);
  const assignmentOperators = new Set([
    ts.SyntaxKind.AmpersandEqualsToken,
    ts.SyntaxKind.AsteriskAsteriskEqualsToken,
    ts.SyntaxKind.AsteriskEqualsToken,
    ts.SyntaxKind.BarBarEqualsToken,
    ts.SyntaxKind.BarEqualsToken,
    ts.SyntaxKind.CaretEqualsToken,
    ts.SyntaxKind.EqualsToken,
    ts.SyntaxKind.GreaterThanGreaterThanEqualsToken,
    ts.SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken,
    ts.SyntaxKind.LessThanLessThanEqualsToken,
    ts.SyntaxKind.MinusEqualsToken,
    ts.SyntaxKind.PercentEqualsToken,
    ts.SyntaxKind.PlusEqualsToken,
    ts.SyntaxKind.QuestionQuestionEqualsToken,
    ts.SyntaxKind.SlashEqualsToken,
  ]);
  const forbiddenIdentifiers = new Set([
    "BroadcastChannel",
    "Date",
    "EventSource",
    "IntersectionObserver",
    "MutationObserver",
    "ResizeObserver",
    "ServiceWorker",
    "SharedWorker",
    "URL",
    "URLSearchParams",
    "WebSocket",
    "Worker",
    "XMLHttpRequest",
    "adapter",
    "asset",
    "cache",
    "caches",
    "cancelAnimationFrame",
    "capability",
    "className",
    "command",
    "crypto",
    "css",
    "dangerouslySetInnerHTML",
    "density",
    "diagnostic",
    "document",
    "fetch",
    "font",
    "globalThis",
    "history",
    "icon",
    "indexedDB",
    "localStorage",
    "location",
    "motion",
    "navigator",
    "network",
    "node",
    "performance",
    "process",
    "queueMicrotask",
    "random",
    "request",
    "requestAnimationFrame",
    "require",
    "router",
    "sessionStorage",
    "setInterval",
    "setTimeout",
    "storage",
    "style",
    "styles",
    "theme",
    "token",
    "window",
  ]);
  const forbiddenElementNames = new Set([
    "a",
    "audio",
    "button",
    "canvas",
    "form",
    "img",
    "input",
    "link",
    "nav",
    "option",
    "picture",
    "select",
    "source",
    "style",
    "svg",
    "textarea",
    "video",
  ]);

  function visit(node: ts.Node): void {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      importSpecifiers.push(node.moduleSpecifier.text);
      imports.set(node.moduleSpecifier.text, importBindingNames(node));
    }

    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      forbiddenFindings.push("callback-expression");
    }

    if (
      ts.isVariableDeclarationList(node) &&
      (node.flags & ts.NodeFlags.Const) === 0
    ) {
      forbiddenFindings.push("mutable-variable-declaration");
    }

    if (
      ts.isBinaryExpression(node) &&
      assignmentOperators.has(node.operatorToken.kind)
    ) {
      forbiddenFindings.push("assignment-expression");
    }

    if (
      ts.isPostfixUnaryExpression(node) ||
      (ts.isPrefixUnaryExpression(node) &&
        (node.operator === ts.SyntaxKind.PlusPlusToken ||
          node.operator === ts.SyntaxKind.MinusMinusToken))
    ) {
      forbiddenFindings.push("update-expression");
    }

    if (
      ts.isNewExpression(node) ||
      ts.isTaggedTemplateExpression(node) ||
      ts.isAwaitExpression(node) ||
      ts.isYieldExpression(node) ||
      ts.isDeleteExpression(node)
    ) {
      forbiddenFindings.push(`effect-expression:${ts.SyntaxKind[node.kind]}`);
    }

    if (ts.isIdentifier(node) && forbiddenIdentifiers.has(node.text)) {
      forbiddenFindings.push(`identifier:${node.text}`);
    }

    if (ts.isCallExpression(node)) {
      if (ts.isIdentifier(node.expression)) {
        if (!allowedIdentifierCalls.has(node.expression.text)) {
          forbiddenFindings.push(`call:${node.expression.text}`);
        }
      } else if (
        !(
          ts.isPropertyAccessExpression(node.expression) &&
          ts.isIdentifier(node.expression.expression) &&
          node.expression.expression.text === "Object" &&
          node.expression.name.text === "freeze"
        ) &&
        node.expression.kind !== ts.SyntaxKind.ImportKeyword
      ) {
        forbiddenFindings.push("indirect-call");
      }

      if (
        ts.isIdentifier(node.expression) &&
        /^use[A-Z]/u.test(node.expression.text)
      ) {
        forbiddenFindings.push(`hook:${node.expression.text}`);
      }

      if (
        ts.isIdentifier(node.expression) &&
        node.expression.text === "createFixtureShellProjection"
      ) {
        const argumentsForCall: string[] = [];
        for (const argument of node.arguments) {
          argumentsForCall.push(
            ts.isStringLiteral(argument) ? argument.text : "<non-literal>",
          );
        }
        facadeCalls.push(Object.freeze(argumentsForCall));
      }

      if (
        ts.isIdentifier(node.expression) &&
        node.expression.text === "createElement"
      ) {
        const elementName = node.arguments[0];
        if (
          elementName !== undefined &&
          ts.isStringLiteral(elementName) &&
          forbiddenElementNames.has(elementName.text)
        ) {
          forbiddenFindings.push(`element:${elementName.text}`);
        }
      }

      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        forbiddenFindings.push("dynamic-import");
      }
    }

    if (
      ts.isPropertyAssignment(node) ||
      ts.isShorthandPropertyAssignment(node) ||
      ts.isMethodDeclaration(node)
    ) {
      const propertyName = propertyNameText(node.name);
      if (
        propertyName !== null &&
        (/^on[A-Z]/u.test(propertyName) ||
          /^handle[A-Z]/u.test(propertyName) ||
          forbiddenIdentifiers.has(propertyName))
      ) {
        forbiddenFindings.push(`property:${propertyName}`);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  assert.deepEqual(importSpecifiers, [
    "@defrastudio/application/fixture-shell",
    "react",
  ]);
  assert.deepEqual(imports.get("@defrastudio/application/fixture-shell"), [
    "value:createFixtureShellProjection",
    "value:fixtureShellWorkspaceItems",
    "type:FixtureShellMessageId",
    "type:FixtureShellProjectionResult",
    "type:FixtureShellWorkspaceId",
    "type:FixtureShellWorkspaceItem",
  ]);
  assert.deepEqual(imports.get("react"), [
    "value:Fragment",
    "value:createElement",
    "type:ReactElement",
  ]);
  assert.deepEqual(facadeCalls, [["workspace", "overview"]]);
  assert.deepEqual(forbiddenFindings, []);
});

void test("all 50 ordered scenario and workspace projections render exact semantics", () => {
  const expectations = createScenarioExpectations();
  assert.equal(expectations.length, 50);

  for (const expectation of expectations) {
    const result = createFixtureShellProjection(
      expectation.scenario,
      expectation.workspace,
    );
    assert.equal(result.ok, true);

    assert.equal(result.projection.scenario, expectation.scenario);
    assert.equal(result.projection.state, expectation.state);
    assert.equal(result.projection.reason, expectation.reason);
    assert.equal(result.projection.requestedWorkspace, expectation.workspace);
    assert.equal(result.projection.messageId, expectation.messageId);

    const markup = renderFixture(result);
    const message = expectedMessages[expectation.messageId];

    assert.equal(
      markup,
      createExpectedShellMarkup(expectation.messageId, expectation.workspace),
    );
    assertStaticShell(markup);
    assertContext(markup);
    assertWorkspaceIndex(markup, expectation.workspace);
    assert.ok(markup.includes(`<h3>${escapeHtml(message.heading)}</h3>`));
    assert.ok(markup.includes(`<p>${escapeHtml(message.body)}</p>`));
    assert.equal(markup.match(/<main(?: |>)/gu)?.length, 1);
    assert.equal(markup.match(/<main[\s\S]*?<h3>/gu)?.length, 1);
  }
});

void test("all closed failure wrappers render fixed non-echoing state", () => {
  const invalidScenarioResult = createFixtureShellProjection(
    "caller-private-scenario",
    "caller-private-workspace",
  );
  const invalidWorkspaceResult = createFixtureShellProjection(
    "workspace",
    "caller-private-workspace",
  );
  const invariantFailureResult: FixtureShellProjectionResult = Object.freeze({
    messageId: "fixture-contract-violation",
    ok: false,
    reason: "fixture-contract-violation",
  });
  const failures = [
    invalidScenarioResult,
    invalidWorkspaceResult,
    invariantFailureResult,
  ] as const;

  assert.deepEqual(
    failures.map((failure) => failure.ok && failure.projection.messageId),
    [false, false, false],
  );

  for (const failure of failures) {
    assert.equal(failure.ok, false);

    const markup = renderFixture(failure);
    const message = expectedMessages[failure.messageId];

    assert.equal(markup, createExpectedShellMarkup(failure.messageId, null));
    assertStaticShell(markup);
    assertContext(markup);
    assertWorkspaceIndex(markup, null);
    assert.ok(markup.includes(`<h3>${escapeHtml(message.heading)}</h3>`));
    assert.ok(markup.includes(`<p>${escapeHtml(message.body)}</p>`));
    assert.doesNotMatch(markup, /caller-private/u);
    assert.doesNotMatch(markup, /<h3>Overview<\/h3>/u);
  }
});
