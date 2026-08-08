import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import * as applicationPackage from "./index.ts";
import {
  maximumShellProfileDirectoryEntries,
  maximumShellProfileDirectoryKeyCodeUnits,
  maximumShellRoutePathLength,
  parseShellRoutePath,
  resolveShellRoute,
  serializeShellRoutePath,
  shellProfileDirectoryContractRevision,
  shellProfileDirectoryResolutionReasons,
  shellProfileDirectorySourceUnavailableReasons,
  shellRouteContractRevision,
  shellRouteInvalidReasons,
  shellRouteSerializationFailures,
  shellWorkspaceIds,
  type ShellProfileDirectorySourceUnavailableReason,
  type ShellRoute,
  type ShellRouteInvalidReason,
  type ShellRouteResolution,
  type ShellRouteSerializationFailure,
} from "./shell-routing.ts";

const golden: unknown = JSON.parse(
  readFileSync(
    new URL(
      "../../../fixtures/golden/r04-shell-route-contract-v1.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

const fixtureDisclaimer =
  "Fixture profile membership is local-only navigation evidence; no node was contacted.";

function availableDirectory(profileKeys: readonly string[]): unknown {
  return {
    profileKeys: [...profileKeys],
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  };
}

function unavailableDirectory(
  reason: ShellProfileDirectorySourceUnavailableReason,
): unknown {
  return {
    reason,
    revision: shellProfileDirectoryContractRevision,
    state: "unavailable",
  };
}

function mustParse(path: string): ShellRoute {
  const parsed = parseShellRoutePath(path);
  assert.equal(parsed.ok, true);
  return parsed.route;
}

function assertParseFailure(
  input: unknown,
  reason: ShellRouteInvalidReason,
): void {
  const parsed = parseShellRoutePath(input);
  assert.deepEqual(parsed, { ok: false, reason });
  assert.equal(Object.isFrozen(parsed), true);
}

function assertSerializationFailure(
  input: unknown,
  reason: ShellRouteSerializationFailure,
): void {
  const serialized = serializeShellRoutePath(input);
  assert.deepEqual(serialized, { ok: false, reason });
  assert.equal(Object.isFrozen(serialized), true);
}

function assertRecursivelyFrozen(value: unknown): void {
  if (typeof value !== "object" || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const nested of Object.values(value)) assertRecursivelyFrozen(nested);
}

function makeLongUniqueKey(index: number): string {
  const prefix = `p${index.toString(36).padStart(3, "0")}`;
  return `${prefix}${"a".repeat(128 - prefix.length)}`;
}

void test("the exact shell routing contract matches its golden", () => {
  const landing = mustParse("/");
  const workspaces = shellWorkspaceIds.map((workspace) => {
    const path = `/n/fixture-node/${workspace}`;
    return { path, route: mustParse(path) };
  });

  assert.deepEqual(
    {
      contract: {
        profileDirectoryRevision: shellProfileDirectoryContractRevision,
        routeRevision: shellRouteContractRevision,
      },
      disclaimer: fixtureDisclaimer,
      invalidReasons: shellRouteInvalidReasons,
      limits: {
        maximumDirectoryEntries: maximumShellProfileDirectoryEntries,
        maximumDirectoryKeyCodeUnits: maximumShellProfileDirectoryKeyCodeUnits,
        maximumPathLength: maximumShellRoutePathLength,
      },
      profileDirectoryResolutionReasons: shellProfileDirectoryResolutionReasons,
      profileDirectorySourceUnavailableReasons:
        shellProfileDirectorySourceUnavailableReasons,
      resolutionStates: [
        "resolved",
        "profile-missing",
        "profile-directory-unavailable",
        "invalid-route",
      ],
      routes: {
        landing: { path: "/", route: landing },
        workspaces,
      },
      serializationFailures: shellRouteSerializationFailures,
      workspaceIds: shellWorkspaceIds,
    },
    golden,
  );

  for (const vocabulary of [
    shellWorkspaceIds,
    shellRouteInvalidReasons,
    shellRouteSerializationFailures,
    shellProfileDirectorySourceUnavailableReasons,
    shellProfileDirectoryResolutionReasons,
  ]) {
    assert.equal(Object.isFrozen(vocabulary), true);
  }
});

void test("landing and all eight workspaces round trip and resolve", () => {
  const landing = mustParse("/");
  assert.deepEqual(serializeShellRoutePath(landing), { ok: true, path: "/" });
  assert.deepEqual(resolveShellRoute("/", undefined), {
    route: landing,
    state: "resolved",
  });

  for (const workspace of shellWorkspaceIds) {
    const path = `/n/fixture-node/${workspace}`;
    const route = mustParse(path);
    const serialized = serializeShellRoutePath(route);
    assert.deepEqual(serialized, { ok: true, path });
    assert.deepEqual(mustParse(serialized.path), route);
    const resolution = resolveShellRoute(
      path,
      availableDirectory(["fixture-node"]),
    );
    assert.deepEqual(resolution, { route, state: "resolved" });
    assertRecursivelyFrozen(resolution);
  }
});

void test("path and node-key limits are exact and preserve reason reachability", () => {
  const maximumKey = "a".repeat(128);
  const maximumPath = `/n/${maximumKey}/operations`;
  assert.equal(maximumPath.length, maximumShellRoutePathLength);
  assert.equal(parseShellRoutePath(maximumPath).ok, true);

  const oversizedKeyPath = `/n/${"a".repeat(129)}/data`;
  assert.ok(oversizedKeyPath.length <= maximumShellRoutePathLength);
  assertParseFailure(oversizedKeyPath, "invalid-node-profile-key");
  assertParseFailure(`/${"a".repeat(maximumShellRoutePathLength)}`, "too-long");

  assert.deepEqual(
    serializeShellRoutePath({
      kind: "workspace",
      nodeProfileKey: maximumKey,
      revision: shellRouteContractRevision,
      workspace: "operations",
    }),
    { ok: true, path: maximumPath },
  );
  assertSerializationFailure(
    {
      kind: "workspace",
      nodeProfileKey: "a".repeat(129),
      revision: shellRouteContractRevision,
      workspace: "data",
    },
    "invalid-route",
  );
});

void test("invalid path reason precedence is closed and exact", () => {
  const cases: readonly (readonly [unknown, ShellRouteInvalidReason])[] = [
    [undefined, "not-string"],
    [new String("/"), "not-string"],
    ["", "empty"],
    [`\u0000${"a".repeat(142)}`, "too-long"],
    ["/n/key/overview?\u0000", "control-character"],
    ["/n/key/overview?é", "non-ascii"],
    ["/n/key/overview?%", "query-or-fragment-forbidden"],
    ["/n/key/overview%\\", "encoded-input-forbidden"],
    ["n\\key", "backslash-forbidden"],
    ["relative", "absolute-path-required"],
    ["/n//overview", "non-canonical-path"],
    ["/n/_key/overview", "invalid-node-profile-key"],
    ["/n/key/Overview", "unknown-workspace"],
  ];
  assert.equal(cases.length, shellRouteInvalidReasons.length + 1);
  for (const [input, reason] of cases) assertParseFailure(input, reason);
});

void test("the hostile path corpus never normalizes, decodes, or redirects", () => {
  const cases: readonly (readonly [string, ShellRouteInvalidReason])[] = [
    ["https://node.invalid/n/key/data", "absolute-path-required"],
    ["//node.invalid/n/key/data", "non-canonical-path"],
    ["/n/key/data?token=secret", "query-or-fragment-forbidden"],
    ["/n/key/data#secret", "query-or-fragment-forbidden"],
    ["/n/key/%2f", "encoded-input-forbidden"],
    ["/n/key/%5c", "encoded-input-forbidden"],
    ["/n/key/%00", "encoded-input-forbidden"],
    ["/n/key/%252f", "encoded-input-forbidden"],
    ["/n/key/%", "encoded-input-forbidden"],
    ["/n/key\\part/data", "backslash-forbidden"],
    ["/n/./data", "non-canonical-path"],
    ["/n/../data", "non-canonical-path"],
    ["/n/key/.", "non-canonical-path"],
    ["/n/key/..", "non-canonical-path"],
    ["/n//data", "non-canonical-path"],
    ["/n/key//data", "non-canonical-path"],
    ["/n/key/data/", "non-canonical-path"],
    ["/n/key/data/extra", "non-canonical-path"],
    ["/node/key/data", "non-canonical-path"],
    ["/n/key", "non-canonical-path"],
    ["/n/key/unknown", "unknown-workspace"],
    ["/N/key/data", "non-canonical-path"],
    ["/n/key/DATA", "unknown-workspace"],
    ["/n/key/\u007fdata", "control-character"],
    ["/n/key/\u0085data", "control-character"],
    ["/n/key/\u2028data", "control-character"],
    ["/n/key/\u2029data", "control-character"],
    ["/n/key/\u202edata", "non-ascii"],
    ["/n/kéy/data", "non-ascii"],
  ];
  for (const [input, reason] of cases) assertParseFailure(input, reason);
});

void test("primitive parsing never coerces or reflects on object input", () => {
  let calls = 0;
  const input = new Proxy(
    {
      toString(): string {
        calls += 1;
        return "/";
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
  assertParseFailure(input, "not-string");
  assert.equal(calls, 0);
});

void test("serializer accepts exact ordinary and null-prototype snapshots", () => {
  const landing = Object.create(null) as Record<string, unknown>;
  landing["kind"] = "landing";
  landing["revision"] = shellRouteContractRevision;
  assert.deepEqual(serializeShellRoutePath(landing), { ok: true, path: "/" });

  const workspace = Object.create(null) as Record<string, unknown>;
  workspace["kind"] = "workspace";
  workspace["nodeProfileKey"] = "fixture-node";
  workspace["revision"] = shellRouteContractRevision;
  workspace["workspace"] = "history";
  assert.deepEqual(serializeShellRoutePath(workspace), {
    ok: true,
    path: "/n/fixture-node/history",
  });

  const nonEnumerable = {};
  for (const [key, value] of Object.entries({
    kind: "workspace",
    nodeProfileKey: "fixture-node",
    revision: shellRouteContractRevision,
    workspace: "data",
  })) {
    Object.defineProperty(nonEnumerable, key, { value });
  }
  assert.deepEqual(serializeShellRoutePath(nonEnumerable), {
    ok: true,
    path: "/n/fixture-node/data",
  });
});

void test("serializer rejects every malformed route envelope without coercion", () => {
  class RouteSubclass {
    readonly kind = "landing";
    readonly revision = shellRouteContractRevision;
  }

  for (const input of [
    undefined,
    null,
    true,
    1,
    1n,
    "route",
    Symbol("route"),
    new String("/"),
    [],
    new Date(0),
    new RouteSubclass(),
    Object.create({ kind: "landing", revision: shellRouteContractRevision }),
    Object.prototype,
  ]) {
    assertSerializationFailure(input, "invalid-route");
  }

  const base = {
    kind: "workspace",
    nodeProfileKey: "fixture-node",
    revision: shellRouteContractRevision,
    workspace: "data",
  };
  assertSerializationFailure({ ...base, extra: true }, "invalid-route");
  assertSerializationFailure(
    {
      kind: "workspace",
      revision: shellRouteContractRevision,
      workspace: "data",
    },
    "invalid-route",
  );
  assertSerializationFailure(
    { ...base, [Symbol("extra")]: true },
    "invalid-route",
  );

  let getterCalls = 0;
  const accessor = { ...base };
  Object.defineProperty(accessor, "workspace", {
    enumerable: true,
    get(): string {
      getterCalls += 1;
      return "data";
    },
  });
  assertSerializationFailure(accessor, "invalid-route");
  assert.equal(getterCalls, 0);

  let methodCalls = 0;
  const methods = {
    ...base,
    toJSON(): unknown {
      methodCalls += 1;
      return base;
    },
    toString(): string {
      methodCalls += 1;
      return "route";
    },
  };
  assertSerializationFailure(methods, "invalid-route");
  assert.equal(methodCalls, 0);

  const secret = "ABSOLUTE_SERIALIZER_SECRET";
  const rejectedSecret = serializeShellRoutePath({
    ...base,
    endpoint: secret,
  });
  assert.equal(JSON.stringify(rejectedSecret).includes(secret), false);
});

void test("serializer separates foreign primitive revisions from malformed revisions", () => {
  for (const revision of ["", "v0", "defrastudio-shell-route-v2"]) {
    assertSerializationFailure(
      {
        kind: "workspace",
        nodeProfileKey: Symbol("not-inspected"),
        revision,
        workspace: { not: "inspected" },
      },
      "unsupported-revision",
    );
  }

  for (const revision of [undefined, null, true, 1, 1n, Symbol("revision")]) {
    assertSerializationFailure(
      {
        kind: "landing",
        revision,
      },
      "invalid-route",
    );
  }
});

void test("serializer captures one transparent proxy snapshot without property reads", () => {
  const counts = {
    descriptor: 0,
    get: 0,
    keys: 0,
    prototype: 0,
  };
  const target = {
    kind: "workspace",
    nodeProfileKey: "fixture-node",
    revision: shellRouteContractRevision,
    workspace: "network",
  };
  const proxy = new Proxy(target, {
    get(): never {
      counts.get += 1;
      throw new Error("captured values only");
    },
    getOwnPropertyDescriptor(selectedTarget, key) {
      counts.descriptor += 1;
      return Reflect.getOwnPropertyDescriptor(selectedTarget, key);
    },
    getPrototypeOf(selectedTarget) {
      counts.prototype += 1;
      return Reflect.getPrototypeOf(selectedTarget);
    },
    ownKeys(selectedTarget) {
      counts.keys += 1;
      return Reflect.ownKeys(selectedTarget);
    },
  });

  assert.deepEqual(serializeShellRoutePath(proxy), {
    ok: true,
    path: "/n/fixture-node/network",
  });
  assert.deepEqual(counts, { descriptor: 4, get: 0, keys: 1, prototype: 1 });
});

void test("serializer uses only its captured descriptor values", () => {
  const target = {
    kind: "workspace",
    nodeProfileKey: "fixture-node",
    revision: shellRouteContractRevision,
    workspace: "access",
  };
  const proxy = new Proxy(target, {
    getOwnPropertyDescriptor(selectedTarget, key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(selectedTarget, key);
      if (key === "revision") selectedTarget.nodeProfileKey = "changed-later";
      return descriptor;
    },
  });

  const serialized = serializeShellRoutePath(proxy);
  assert.deepEqual(serialized, {
    ok: true,
    path: "/n/fixture-node/access",
  });
  target.workspace = "settings";
  assert.deepEqual(serialized, {
    ok: true,
    path: "/n/fixture-node/access",
  });
});

void test("throwing, inconsistent, revoked, and reentrant route proxies fail closed or remain pure", () => {
  const base = {
    kind: "landing",
    revision: shellRouteContractRevision,
  };
  const assertProxyFails = (handler: ProxyHandler<typeof base>): void => {
    assertSerializationFailure(new Proxy(base, handler), "invalid-route");
  };
  assertProxyFails({
    getPrototypeOf(): never {
      throw new Error("prototype");
    },
  });
  assertProxyFails({
    ownKeys(): never {
      throw new Error("keys");
    },
  });
  assertProxyFails({
    getOwnPropertyDescriptor(): never {
      throw new Error("descriptor");
    },
  });
  assertProxyFails({
    ownKeys(): string[] {
      return ["kind", "kind"];
    },
  });

  const revocable = Proxy.revocable(base, {});
  revocable.revoke();
  assertSerializationFailure(revocable.proxy, "invalid-route");

  let nested: unknown;
  const reentrant = new Proxy(base, {
    ownKeys(selectedTarget) {
      nested = serializeShellRoutePath({
        kind: "landing",
        revision: shellRouteContractRevision,
      });
      return Reflect.ownKeys(selectedTarget);
    },
  });
  assert.deepEqual(serializeShellRoutePath(reentrant), { ok: true, path: "/" });
  assert.deepEqual(nested, { ok: true, path: "/" });
});

void test("available, missing, and every v1 unavailable state stay distinct", () => {
  const path = "/n/fixture-node/overview";
  const route = mustParse(path);
  assert.deepEqual(
    resolveShellRoute(path, availableDirectory(["fixture-node"])),
    {
      route,
      state: "resolved",
    },
  );
  assert.deepEqual(resolveShellRoute(path, availableDirectory([])), {
    route,
    state: "profile-missing",
  });

  for (const reason of shellProfileDirectorySourceUnavailableReasons) {
    assert.deepEqual(resolveShellRoute(path, unavailableDirectory(reason)), {
      reason,
      route,
      state: "profile-directory-unavailable",
    });
  }
});

void test("directory revisions short-circuit v1 semantics exactly", () => {
  let stateGetterCalls = 0;
  const foreign = {
    extra: "ignored-under-foreign-revision",
    revision: "defrastudio-shell-profile-directory-v2",
  };
  Object.defineProperty(foreign, "state", {
    enumerable: true,
    get(): string {
      stateGetterCalls += 1;
      return "available";
    },
  });
  assert.deepEqual(resolveShellRoute("/n/fixture-node/data", foreign), {
    reason: "unsupported-revision",
    route: mustParse("/n/fixture-node/data"),
    state: "profile-directory-unavailable",
  });
  assert.equal(stateGetterCalls, 0);

  for (const revision of ["", "directory-v0", "directory-v2"]) {
    const result = resolveShellRoute("/n/fixture-node/data", {
      profileKeys: Symbol("not-inspected"),
      revision,
      state: { not: "inspected" },
    });
    assert.equal(result.state, "profile-directory-unavailable");
    assert.equal(result.reason, "unsupported-revision");
    assertRecursivelyFrozen(result);
  }

  for (const directory of [
    {},
    { revision: 1, state: "available", profileKeys: [] },
    { revision: null, state: "available", profileKeys: [] },
    { revision: true, state: "available", profileKeys: [] },
    { revision: 1n, state: "available", profileKeys: [] },
    { revision: Symbol("revision"), state: "available", profileKeys: [] },
    { revision: undefined, state: "available", profileKeys: [] },
  ]) {
    const result = resolveShellRoute("/n/fixture-node/data", directory);
    assert.equal(result.state, "profile-directory-unavailable");
    assert.equal(result.reason, "invalid-source");
  }

  let revisionGetterCalls = 0;
  const accessorRevision = { state: "available", profileKeys: [] };
  Object.defineProperty(accessorRevision, "revision", {
    enumerable: true,
    get(): string {
      revisionGetterCalls += 1;
      return shellProfileDirectoryContractRevision;
    },
  });
  const accessorResult = resolveShellRoute(
    "/n/fixture-node/data",
    accessorRevision,
  );
  assert.equal(accessorResult.state, "profile-directory-unavailable");
  assert.equal(accessorResult.reason, "invalid-source");
  assert.equal(revisionGetterCalls, 0);
});

void test("directory entry and aggregate boundaries are exact", () => {
  const path = "/n/fixture-node/settings";
  assert.equal(
    resolveShellRoute(path, availableDirectory([])).state,
    "profile-missing",
  );
  assert.equal(
    resolveShellRoute(path, availableDirectory(["fixture-node"])).state,
    "resolved",
  );

  const maximumKeys = Array.from(
    { length: maximumShellProfileDirectoryEntries },
    (_, index) => makeLongUniqueKey(index),
  );
  assert.equal(
    maximumKeys.reduce((total, key) => total + key.length, 0),
    maximumShellProfileDirectoryKeyCodeUnits,
  );
  const maximumKey = maximumKeys.at(-1);
  if (maximumKey === undefined)
    assert.fail("maximum directory must be nonempty");
  const maximumPath = `/n/${maximumKey}/settings`;
  assert.equal(
    resolveShellRoute(maximumPath, availableDirectory(maximumKeys)).state,
    "resolved",
  );

  const overEntryLimit = [...maximumKeys, "one-too-many"];
  const overEntryResult = resolveShellRoute(
    path,
    availableDirectory(overEntryLimit),
  );
  assert.equal(overEntryResult.state, "profile-directory-unavailable");
  assert.equal(overEntryResult.reason, "invalid-source");

  const overKeyResult = resolveShellRoute(
    path,
    availableDirectory(["a".repeat(129)]),
  );
  assert.equal(overKeyResult.state, "profile-directory-unavailable");
  assert.equal(overKeyResult.reason, "invalid-source");
});

void test("directory validation rejects duplicate, sparse, accessor, symbolic, extra, and prototype drift", () => {
  const path = "/n/fixture-node/query";
  const invalidArrays: unknown[] = [
    ["fixture-node", "fixture-node"],
    new Array<string>(1),
  ];

  const extra = ["fixture-node"] as string[] & { extra?: boolean };
  extra.extra = true;
  invalidArrays.push(extra);

  const symbolic = ["fixture-node"];
  Object.defineProperty(symbolic, Symbol("extra"), { value: true });
  invalidArrays.push(symbolic);

  let getterCalls = 0;
  const accessor = ["fixture-node"];
  Object.defineProperty(accessor, "0", {
    configurable: true,
    enumerable: true,
    get(): string {
      getterCalls += 1;
      return "fixture-node";
    },
  });
  invalidArrays.push(accessor);

  class ProfileArray extends Array<string> {}
  invalidArrays.push(new ProfileArray("fixture-node"));

  const fakeArray = Object.create(Array.prototype) as Record<string, unknown>;
  Object.defineProperty(fakeArray, "length", { value: 1, writable: true });
  Object.defineProperty(fakeArray, "0", {
    configurable: true,
    enumerable: true,
    value: "fixture-node",
    writable: true,
  });
  invalidArrays.push(fakeArray);

  for (const profileKeys of invalidArrays) {
    const result = resolveShellRoute(path, {
      profileKeys,
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    });
    assert.equal(result.state, "profile-directory-unavailable");
    assert.equal(result.reason, "invalid-source");
  }
  assert.equal(getterCalls, 0);
});

void test("directory records reject exact-v1 field and reason drift", () => {
  const path = "/n/fixture-node/query";
  for (const directory of [
    {
      profileKeys: [],
      reason: "not-loaded",
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    },
    {
      profileKeys: [],
      revision: shellProfileDirectoryContractRevision,
      state: "unknown",
    },
    {
      reason: "unsupported-revision",
      revision: shellProfileDirectoryContractRevision,
      state: "unavailable",
    },
    {
      profileKeys: [],
      reason: "not-loaded",
      revision: shellProfileDirectoryContractRevision,
      state: "unavailable",
    },
    {
      [Symbol("extra")]: true,
      profileKeys: [],
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    },
    Object.assign(Object.create({}), {
      profileKeys: [],
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    }),
  ]) {
    const result = resolveShellRoute(path, directory);
    assert.equal(result.state, "profile-directory-unavailable");
    assert.equal(result.reason, "invalid-source");
  }

  const nullPrototype = Object.create(null) as Record<string, unknown>;
  nullPrototype["profileKeys"] = Object.freeze(["fixture-node"]);
  nullPrototype["revision"] = shellProfileDirectoryContractRevision;
  nullPrototype["state"] = "available";
  assert.equal(resolveShellRoute(path, nullPrototype).state, "resolved");
});

void test("transparent directory and array proxies may present one exact snapshot", () => {
  const counts = {
    arrayDescriptors: 0,
    arrayGet: 0,
    arrayKeys: 0,
    arrayPrototype: 0,
    recordDescriptors: 0,
    recordGet: 0,
    recordKeys: 0,
    recordPrototype: 0,
  };
  const arrayTarget = ["fixture-node"];
  const profileKeys = new Proxy(arrayTarget, {
    get(): never {
      counts.arrayGet += 1;
      throw new Error("captured array descriptors only");
    },
    getOwnPropertyDescriptor(target, key) {
      counts.arrayDescriptors += 1;
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
    getPrototypeOf(target) {
      counts.arrayPrototype += 1;
      return Reflect.getPrototypeOf(target);
    },
    ownKeys(target) {
      counts.arrayKeys += 1;
      return Reflect.ownKeys(target);
    },
  });
  const recordTarget = {
    profileKeys,
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  };
  const directory = new Proxy(recordTarget, {
    get(): never {
      counts.recordGet += 1;
      throw new Error("captured record descriptors only");
    },
    getOwnPropertyDescriptor(target, key) {
      counts.recordDescriptors += 1;
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
    getPrototypeOf(target) {
      counts.recordPrototype += 1;
      return Reflect.getPrototypeOf(target);
    },
    ownKeys(target) {
      counts.recordKeys += 1;
      return Reflect.ownKeys(target);
    },
  });

  assert.equal(
    resolveShellRoute("/n/fixture-node/network", directory).state,
    "resolved",
  );
  assert.deepEqual(counts, {
    arrayDescriptors: 2,
    arrayGet: 0,
    arrayKeys: 1,
    arrayPrototype: 1,
    recordDescriptors: 3,
    recordGet: 0,
    recordKeys: 1,
    recordPrototype: 1,
  });
});

void test("throwing and reentrant directory reflection is contained without retained state", () => {
  const path = "/n/fixture-node/operations";
  const throwingRecord = new Proxy(
    {
      profileKeys: ["fixture-node"],
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    },
    {
      ownKeys(): never {
        throw new Error("record keys");
      },
    },
  );
  const recordResult = resolveShellRoute(path, throwingRecord);
  assert.equal(recordResult.state, "profile-directory-unavailable");
  assert.equal(recordResult.reason, "invalid-source");

  const revocableArray = Proxy.revocable(["fixture-node"], {});
  revocableArray.revoke();
  const arrayResult = resolveShellRoute(path, {
    profileKeys: revocableArray.proxy,
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  });
  assert.equal(arrayResult.state, "profile-directory-unavailable");
  assert.equal(arrayResult.reason, "invalid-source");

  const inconsistentArray = new Proxy(["fixture-node"], {
    ownKeys(): string[] {
      return ["0", "0", "length"];
    },
  });
  const inconsistentResult = resolveShellRoute(path, {
    profileKeys: inconsistentArray,
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  });
  assert.equal(inconsistentResult.state, "profile-directory-unavailable");
  assert.equal(inconsistentResult.reason, "invalid-source");

  const revocation: { revoke: (() => void) | undefined } = {
    revoke: undefined,
  };
  const selfRevokingArray = Proxy.revocable(["fixture-node"], {
    getOwnPropertyDescriptor(target, key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
      if (key === "length") revocation.revoke?.();
      return descriptor;
    },
  });
  revocation.revoke = selfRevokingArray.revoke;
  assert.equal(
    resolveShellRoute(path, {
      profileKeys: selfRevokingArray.proxy,
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    }).state,
    "resolved",
  );

  let nested: ShellRouteResolution | undefined;
  const reentrantArray = new Proxy(["fixture-node"], {
    ownKeys(target) {
      nested = resolveShellRoute("/", throwingRecord);
      return Reflect.ownKeys(target);
    },
  });
  assert.equal(
    resolveShellRoute(path, {
      profileKeys: reentrantArray,
      revision: shellProfileDirectoryContractRevision,
      state: "available",
    }).state,
    "resolved",
  );
  assert.equal(nested?.state, "resolved");
});

void test("prototype-shaped keys have no object-map semantics", () => {
  for (const key of ["constructor", "prototype"]) {
    assert.equal(
      resolveShellRoute(`/n/${key}/access`, availableDirectory([key])).state,
      "resolved",
    );
  }

  const result = resolveShellRoute(
    "/n/fixture-node/access",
    availableDirectory(["__proto__"]),
  );
  assert.equal(result.state, "profile-directory-unavailable");
  assert.equal(result.reason, "invalid-source");
});

void test("invalid paths and landing never reflect on the directory", () => {
  let calls = 0;
  const directory = new Proxy(
    {},
    {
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

  assert.equal(
    resolveShellRoute("/not-a-route", directory).state,
    "invalid-route",
  );
  assert.equal(resolveShellRoute("/", directory).state, "resolved");
  assert.equal(calls, 0);
});

void test("results are detached, recursively frozen, deterministic, and non-echoing", () => {
  const sourceDirectory = {
    profileKeys: ["fixture-node"],
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  };
  const first = resolveShellRoute("/n/fixture-node/history", sourceDirectory);
  sourceDirectory.profileKeys[0] = "mutated";
  const repeatedOriginal = resolveShellRoute(
    "/n/fixture-node/history",
    availableDirectory(["fixture-node"]),
  );
  assert.deepEqual(first, repeatedOriginal);
  assertRecursivelyFrozen(first);
  assert.equal(
    resolveShellRoute("/n/fixture-node/history", sourceDirectory).state,
    "profile-missing",
  );

  const secret = "ABSOLUTE_SECRET_SENTINEL";
  const invalidPath = resolveShellRoute(
    `/n/fixture-node/data?token=${secret}`,
    availableDirectory([]),
  );
  assert.equal(JSON.stringify(invalidPath).includes(secret), false);
  const invalidDirectory = resolveShellRoute("/n/fixture-node/data", {
    profileKeys: [secret],
    revision: shellProfileDirectoryContractRevision,
    state: "available",
  });
  assert.equal(JSON.stringify(invalidDirectory).includes(secret), false);
});

void test("valid syntax cannot attest profile-key provenance or sink safety", () => {
  const protectedLookingKey = "token-shaped-private-value";
  const route = mustParse(`/n/${protectedLookingKey}/data`);
  assert.deepEqual(serializeShellRoutePath(route), {
    ok: true,
    path: `/n/${protectedLookingKey}/data`,
  });
  assert.equal(
    resolveShellRoute(
      `/n/${protectedLookingKey}/data`,
      availableDirectory([protectedLookingKey]),
    ).state,
    "resolved",
  );
});

void test("a deterministic generated corpus stays inside the exact grammar", () => {
  const alphabet =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-";
  for (let index = 0; index < 128; index += 1) {
    const length = (index % 32) + 1;
    let key = alphabet[index % 62] ?? "a";
    for (let offset = 1; offset < length; offset += 1) {
      key += alphabet[(index * 17 + offset * 29) % alphabet.length] ?? "a";
    }
    const workspace = shellWorkspaceIds[index % shellWorkspaceIds.length];
    if (workspace === undefined) assert.fail("workspace index must resolve");
    const path = `/n/${key}/${workspace}`;
    const route = mustParse(path);
    const serialized = serializeShellRoutePath(route);
    assert.equal(serialized.ok, true);
    assert.equal(serialized.path, path);
    assert.match(
      serialized.path,
      /^\/n\/[A-Za-z0-9][A-Za-z0-9_-]*\/(?:overview|data|query|history|network|access|operations|settings)$/u,
    );
    assertSerializationFailure(
      { ...route, endpoint: "forbidden" },
      "invalid-route",
    );
  }
});

void test("the package root exposes only the intended public routing surface", () => {
  for (const exported of [
    "maximumShellProfileDirectoryEntries",
    "maximumShellProfileDirectoryKeyCodeUnits",
    "maximumShellRoutePathLength",
    "parseShellRoutePath",
    "resolveShellRoute",
    "serializeShellRoutePath",
    "shellProfileDirectoryContractRevision",
    "shellProfileDirectoryResolutionReasons",
    "shellProfileDirectorySourceUnavailableReasons",
    "shellRouteContractRevision",
    "shellRouteInvalidReasons",
    "shellRouteSerializationFailures",
    "shellWorkspaceIds",
  ]) {
    assert.equal(Object.hasOwn(applicationPackage, exported), true, exported);
  }

  for (const forbidden of [
    "captureObject",
    "parseProfileDirectory",
    "parseProfileKeyArray",
    "shellRouteRegistry",
    "shellRouteHistory",
    "shellProfileStore",
  ]) {
    assert.equal(
      Object.hasOwn(applicationPackage, forbidden),
      false,
      forbidden,
    );
  }
});
