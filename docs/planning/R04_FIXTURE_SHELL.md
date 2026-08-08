# R04.2 bounded semantic fixture-shell contract

## Status

Completed under A-013. The exact fixture facade, golden, semantic frame,
package edge, and source/bundle quarantine are present; focused checks and the
382-test native aggregate pass. Three final corrected-tree contract/API/
presentation, security/privacy/boundary, and evidence/accessibility/
documentation reviews are CLEAN with no unresolved P0/P1/P2. A-013 is PASS.

R04.2 is a deliberately narrow presentation slice. It may replace the neutral
tooling sentinel with a static semantic React fixture, but it does not
introduce interactive navigation, browser routing, a public profile alias, live
context, production visual styling, or DefraDB behavior.

## 1. Purpose

R04.1 proved canonical route parsing and local profile-directory resolution,
but its output intentionally contains a syntactic profile key and is not safe
for a browser, DOM, log, clipboard, or persistence sink. React also cannot
import the authority-heavy `@defrastudio/application` package root merely to
render a shell.

R04.2 adds one narrow facade that constructs synthetic R04.1 scenarios inside
the application package and emits a closed presentation projection. The
production Studio entry may render only the sanitized result union. This proves
the first semantic product frame while preserving the route/privacy and authority
boundaries established by R03 and R04.1.

The slice must make these facts persistently visible:

- every value is illustrative fixture data;
- no node is connected or contacted;
- no actor or authorization decision is observed;
- no request or command is sent; and
- the displayed Overview workspace is a static semantic fixture.

## 2. Authorized slice

R04.2 may add only:

- a pure application-owned fixture-shell facade;
- the exact `@defrastudio/application/fixture-shell` package subpath;
- a presentation dependency on that exact subpath;
- the exact `@defrastudio/domain/node-profile-key` package subpath, exposing
  only the existing syntactic `NodeProfileKey` type and `parseNodeProfileKey`
  runtime parser for R04.1 application routing;
- one static semantic React fixture shell whose production entry renders the
  fixed Overview projection;
- fixed structural regions for disclosure/header, context, primary
  workspaces, workspace canvas, inspector, results/activity, and action tray;
- deterministic synthetic scenarios and one separate golden fixture;
- focused application, presentation, package-boundary, dependency-policy, and
  source-quarantine tests; and
- documentation and evidence-ledger changes governing this source.

R04.2 adds no:

- import of `@defrastudio/application`, any other application subpath,
  `@defrastudio/domain`, an adapter, or the isolated candidate workbench from
  Studio presentation source;
- raw R04.1 path, route, profile key, profile directory, parser, serializer, or
  resolver in React state, props, markup, accessible names, titles, IDs,
  datasets, logs, diagnostics, or other sinks;
- `window.location`, URL parsing, History API, `popstate`, router, link derived
  from a route, redirect, refresh/scroll restoration, service worker, or SPA
  fallback;
- profile owner, public-alias issuer, profile creation, persistence, collision
  policy, migration, localStorage, sessionStorage, IndexedDB, cookie, vault, or
  cache;
- adapter, transport, fetch, network, process, filesystem, worker, timer,
  randomness, crypto, node call, capability handshake, or upstream-shaped
  client;
- R03 context, parameter, command, request, stream, diagnostic, build, receipt,
  review, lease, authority, callback, port, registry, dispatch, or effect;
- object route, inspector selection, query tab, protected value, command
  palette, actionable transaction tray, mutation, result, or live observation;
- R01 token, font, icon, mark, asset, motion, density, theme, glass, chart, or
  other promoted production styling; or
- claim that browser navigation, accessibility, responsive behavior, R01,
  R02, full R04, a preservation row, a CLI-parity row, or a release is
  complete.

The production React fixture has no button, link, form, input, handler, hook,
callback, or mutable presentation state. It renders the canonical workspace
vocabulary as non-interactive text. Other closed scenarios and workspaces are
exercised only by application tests and deterministic server rendering; they
are not browser controls.

## 3. Ownership and import graph

The only authorized presentation import is:

```text
apps/studio -> @defrastudio/application/fixture-shell
```

The complete browser-reachable authored chain is:

```text
apps/studio
  -> @defrastudio/application/fixture-shell
  -> application-private fixture facade
  -> application-private R04.1 shell routing
  -> @defrastudio/domain/node-profile-key
```

The subpath resolves to an explicit entry module that names only the public
fixture-shell exports. It is not re-exported from the application package root.
The facade implementation may import only the existing application-owned R04.1
routing module by a static relative import. R04.1 routing imports only the exact
domain parser subpath above; that explicit entry names only the existing parser
and type and is not a presentation import. The facade imports no R03 source and
exposes no R03 symbol. The emitted Studio distribution must contain none of the
quarantined R03 parameter/request/stream/build catalog markers named by the
distribution gate.

The Studio workspace manifest records a private exact-version internal
dependency on `@defrastudio/application`. The dependency register, lockfile,
boundary allowlist, and their tests must record that edge atomically. Boundary
rules permit only the exact fixture-shell subpath and continue to reject the
application root, every other subpath, reverse source imports, and package-
relative escapes.

No new third-party package is authorized.

## 4. Contract revision and vocabularies

The facade exports this exact revision:

```ts
export const fixtureShellContractRevision =
  "defrastudio-fixture-shell-v1" as const;
```

The exact scenario vocabulary and order are:

```ts
export const fixtureShellScenarioIds = [
  "landing",
  "workspace",
  "profile-missing",
  "directory-not-loaded",
  "directory-source-unavailable",
  "directory-unsupported-revision",
  "directory-invalid-source",
  "invalid-route",
] as const;
```

The exact presentation-state vocabulary and order are:

```ts
export const fixtureShellPresentationStates = [
  "landing",
  "workspace",
  "profile-missing",
  "profile-directory-unavailable",
  "invalid-route",
] as const;
```

The exact composition-failure vocabulary and precedence are:

```ts
export const fixtureShellCompositionFailureReasons = [
  "invalid-scenario",
  "invalid-workspace-selection",
  "fixture-contract-violation",
] as const;
```

Validation stops at the first applicable reason in that order. A failure never
contains or retains either rejected input.

Changing scenario semantics/order, presentation states, failure vocabulary,
display labels, disclosure copy, workspace summaries, projection fields, or
the facade export surface requires a fixture-shell revision and golden review.
It does not change either R04.1 revision unless R04.1 itself changes.

## 5. Workspace presentation vocabulary

The exported `fixtureShellWorkspaceItems` is a frozen ordered array with these
exact rows:

| ID | Label | Fixture summary |
|---|---|---|
| `overview` | Overview | Profile and observed node state |
| `data` | Data | Collections, schemas, and documents |
| `query` | Query | DQL authoring, results, and Explain |
| `history` | History & Verify | Commits, causal history, and time travel |
| `network` | Network | Peers, interests, replication, and synchronization |
| `access` | Access | Actors, DAC, NAC, policies, and relations |
| `operations` | Operations | Node lifecycle, tasks, transfer, and receipts |
| `settings` | Settings | Workspace, appearance, privacy, and runtime preferences |

Each row is an exact recursively frozen ordinary object with `id`, `label`, and
`summary`. IDs have a one-to-one ordered correspondence with R04.1
`shellWorkspaceIds`. Labels and summaries describe future workspace scope;
they do not claim that a capability, node, result, or action is available.

### 5.1 Exact presentation copy

The permanent disclosure is exactly:

```text
Illustrative fixture only. No node is connected or contacted, and no request or command is sent.
```

The product title is `DefraStudio`. The fixed region heading/accessibility copy
is `Fixture context`, `Primary workspaces`, `Fixture workspace`, `Inspector`,
`Results and activity`, and `Staged actions`.

The context definition list contains exactly these rows in order:

| ID | Label | Value |
|---|---|---|
| `profile` | Profile | Synthetic fixture |
| `endpoint` | Endpoint | Not supplied |
| `node-identity` | Node identity | Not observed |
| `environment` | Environment | Fixture only |
| `actor` | Actor | Not supplied |
| `api-contract` | API / contract | Not observed |
| `transaction` | Transaction | None |
| `live-state` | Live state | Not observed |
| `read-only-policy` | Read-only policy | No operation available |

The Inspector body is `No object is selected. This fixture does not load node
data.` The Results and activity body is `No result or activity is available.
This fixture makes no request.` The Staged actions body is `No action is
staged. This fixture cannot dispatch commands.`

State and failure messages are exact:

| Message ID | Heading | Body |
|---|---|---|
| `landing` | Choose a node profile | Profile selection is not implemented in this illustrative fixture. |
| `workspace-overview` | Overview | Profile and observed node state |
| `workspace-data` | Data | Collections, schemas, and documents |
| `workspace-query` | Query | DQL authoring, results, and Explain |
| `workspace-history` | History & Verify | Commits, causal history, and time travel |
| `workspace-network` | Network | Peers, interests, replication, and synchronization |
| `workspace-access` | Access | Actors, DAC, NAC, policies, and relations |
| `workspace-operations` | Operations | Node lifecycle, tasks, transfer, and receipts |
| `workspace-settings` | Settings | Workspace, appearance, privacy, and runtime preferences |
| `profile-missing` | Profile not found | The synthetic fixture profile is absent from the local fixture directory. |
| `directory-not-loaded` | Profile directory not loaded | The local fixture directory has not been loaded. |
| `directory-source-unavailable` | Profile directory unavailable | The local fixture directory source is unavailable. |
| `directory-unsupported-revision` | Profile directory version unavailable | The local fixture directory uses an unsupported contract revision. |
| `directory-invalid-source` | Profile directory invalid | The local fixture directory failed its fixed structural contract. |
| `invalid-route` | Route fixture invalid | The synthetic route is intentionally non-canonical. |
| `invalid-scenario` | Fixture selection invalid | The requested fixture scenario is not available. |
| `invalid-workspace-selection` | Workspace fixture invalid | The requested fixture workspace is not available. |
| `fixture-contract-violation` | Fixture contract unavailable | The fixture did not match the accepted shell-routing contract. |

All copy is first-party constant text. No caller, route, directory, exception,
or reflected value participates. A copy or message-ID change requires the
fixture-shell revision and golden review.

## 6. Primitive input contract

The sole function is:

```ts
export function createFixtureShellProjection(
  scenarioId: unknown,
  workspaceId: unknown,
): FixtureShellProjectionResult;
```

Inputs are primitive selection values, never route or context objects.

- `landing` and `invalid-route` require `workspaceId === null`.
- Every other scenario requires one exact R04.1 workspace ID.
- A primitive scenario string longer than 30 code units fails as
  `invalid-scenario` before membership work.
- After a valid scenario, a primitive workspace string longer than 10 code
  units fails as `invalid-workspace-selection` before membership work.
- Objects, functions, arrays, boxed primitives, proxies, symbols, numbers,
  booleans, `undefined`, path-looking strings, case drift, and unknown strings
  fail without coercion or reflection.
- No `toString`, `valueOf`, `toJSON`, iterator, accessor, proxy trap, callback,
  or symbol hook is deliberately read or invoked.
- Scenario validation precedes workspace validation.
- Membership uses bounded linear comparison, not an object map, hash, or
  caller-derived property lookup.

The production entry invokes exactly `("workspace", "overview")` and owns no
selection state. Other accepted inputs are test/server-fixture scenarios only.

## 7. Module-private R04.1 composition

The facade owns all synthetic routing inputs. They never cross the subpath:

- one private bounded profile key for the ordinary fixture;
- one separate private key for the profile-missing scenario;
- canonical paths constructed only from those private keys and closed
  workspace IDs;
- one private available directory with local membership;
- exact private unavailable/foreign/invalid directory inputs; and
- one fixed private invalid path.

Every module-owned resolver input is either a primitive or recursively frozen
ordinary data. Directory arrays are exact frozen dense ordinary arrays;
directory records are exact frozen ordinary records with data properties only.
The invalid-source scenario uses an inert frozen empty ordinary record. No
private fixture uses a Proxy, accessor, function, callback, symbol, mutable alias,
custom prototype, or live external object. R04.1's unavoidable hostile-live-
reflection residual is therefore not reintroduced by module-owned fixtures.

The facade calls `resolveShellRoute` for every accepted scenario and requires
the exact expected R04.1 outcome:

| Scenario | Required R04.1 state | Projection state | Reason |
|---|---|---|---|
| `landing` | `resolved` landing | `landing` | `null` |
| `workspace` | `resolved` workspace | `workspace` | `null` |
| `profile-missing` | `profile-missing` | `profile-missing` | `null` |
| `directory-not-loaded` | `profile-directory-unavailable` | `profile-directory-unavailable` | `not-loaded` |
| `directory-source-unavailable` | `profile-directory-unavailable` | `profile-directory-unavailable` | `source-unavailable` |
| `directory-unsupported-revision` | `profile-directory-unavailable` | `profile-directory-unavailable` | `unsupported-revision` |
| `directory-invalid-source` | `profile-directory-unavailable` | `profile-directory-unavailable` | `invalid-source` |
| `invalid-route` | `invalid-route` | `invalid-route` | `non-canonical-path` |

Any mismatch returns only `fixture-contract-violation`. It never falls back to
landing, overview, a plausible workspace, or a partial model.

The implementation separates resolution from projection through one package-
internal pure function:

```ts
export function projectFixtureShellResolution(
  scenarioId: FixtureShellScenarioId,
  workspaceId: FixtureShellWorkspaceId | null,
  resolution: ShellRouteResolution,
): FixtureShellProjectionResult;
```

Production calls this function only with a result just returned by R04.1 after
public primitive validation. Application-package tests may import the
implementation file relatively and supply detached frozen R04.1 results to
force every invariant mismatch. The explicit fixture-shell entry and package
root do not export this function; Studio cannot import it. It accepts no
callback or resolver and performs no effect. This package-internal seam exists
to prove `fixture-contract-violation` without making the resolver injectable.

This composition proves only that the synthetic scenario agrees with the
accepted R04.1 contract. It proves no profile ownership, browser alias safety,
node existence, connection, capability, identity, authorization, or engine
state.

## 8. Sanitized projection

Every successful result contains one recursively frozen projection with only:

```ts
export type FixtureShellScenarioId =
  (typeof fixtureShellScenarioIds)[number];

export type FixtureShellPresentationState =
  (typeof fixtureShellPresentationStates)[number];

export type FixtureShellCompositionFailureReason =
  (typeof fixtureShellCompositionFailureReasons)[number];

export type FixtureShellWorkspaceId = ShellWorkspaceId;

export type FixtureShellProjectionReason =
  | "non-canonical-path"
  | ShellProfileDirectoryResolutionReason;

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

export type FixtureShellWorkspaceItem =
  (typeof fixtureShellWorkspaceItems)[number];

type FixtureShellProjectionBase = Readonly<{
  readonly disclosure:
    "Illustrative fixture only. No node is connected or contacted, and no request or command is sent.";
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
```

The projection and result omit every path, profile key, route, directory,
endpoint, label supplied by a caller, node identity, actor, credential,
transaction, capability, protected object identifier, parameter, request,
command, receipt, diagnostic, build identity, error object, callback, and
authority.

`reason` is a closed R04.1 identifier used to keep unavailable and invalid
fixture states distinct. React maps it to fixed allowlisted copy; it never
renders a rejected value or exception. `requestedWorkspace` is a closed
first-party vocabulary value, not a profile or upstream object identifier.
`fixtureSource: "synthetic-fixture"` is presentation provenance only; it is not
a new `@defrastudio/domain` evidence state and cannot enter domain evidence,
context, diagnostic, or authorization decisions.

The runtime subpath exports exactly these values:

1. `createFixtureShellProjection`;
2. `fixtureShellCompositionFailureReasons`;
3. `fixtureShellContractRevision`;
4. `fixtureShellPresentationStates`;
5. `fixtureShellScenarioIds`; and
6. `fixtureShellWorkspaceItems`.

Both success and failure result wrappers are frozen. Success projections and
their nested workspace rows are recursively frozen. The subpath explicitly
exports the nine types shown above. `export *` is
forbidden. R04.1 functions, package-root functions, and internal constants are
not re-exported.

## 9. Semantic React shell

The Studio entry renders one stable source-order hierarchy:

1. product header and permanent fixture disclosure;
2. fixed context definition list;
3. one named primary-workspace index section;
4. one current workspace/main region;
5. one named inspector aside;
6. results/activity region; and
7. action-tray region.

The golden and markup use these exact fixed region IDs in that order:

```text
product-header
active-context
primary-workspaces
workspace
inspector
results-activity
action-tray
```

They are module-authored constants, never route-, profile-, workspace-, event-,
or caller-derived values.

The document has one `h1` and one `main`. The workspace-index section and
inspector have fixed accessible names. The index is a named section, not a
`nav` landmark. Heading order is logical. The eight workspace items appear as
a non-interactive list in canonical order and use their fixed labels. The
current text item exposes `aria-current="true"` for ordinary workspace
fixtures; `page`, `step`, `location`, and other semantic values are forbidden.
Landing and invalid-route fixtures expose no current workspace. Missing or
directory-unavailable server fixtures may retain the requested workspace as
current while their main region states the exact unavailability. No item is a
link, button, or navigation control.

The context list uses fixed truthful values only: synthetic fixture profile,
endpoint not supplied, node identity not observed, fixture environment, actor
not supplied, API/contract not observed, no transaction, live state not
observed, and no operation available. It must not use `anonymous`, `connected`,
`healthy`, `authorized`, `unsupported`, or another server/authority verdict.

Production calls the facade once with the default Overview selection and passes
the complete sanitized result union to the semantic shell. Test-only server
renders may pass results for every closed scenario/workspace and a forced
package-internal invariant mismatch. A failure wrapper renders its exact fixed
message and never falls back to a successful screen. Only one main-state body
is rendered; no prior or alternate pane is placed in hidden DOM. The shell has
no event handler, mutable state, hook, automatic focus, live announcement,
scroll, or URL behavior in this slice.

No `dangerouslySetInnerHTML`, caller HTML, route-derived attribute, button,
link, form, input, actionable node control, copy-link control, or fake result/
metric is permitted.

R04.2 intentionally adds no CSS or asset import. Native source order and
semantic elements are testable; rendered layout and production appearance are
not claimed.

## 10. Privacy, security, and authority invariants

1. React receives no R04.1 route, path, profile key, directory, or resolver
   result.
2. The synthetic profile keys and paths are deliberately non-secret
   implementation literals and may be visible to someone inspecting bundled
   JavaScript. Module-private means they are absent from every package export,
   projection/result, React prop/state, user-visible markup, accessible name,
   title, ID, dataset, log, diagnostic, error, and golden fixture. They are not
   obfuscated and no bundle-confidentiality claim is made.
3. Accessible names and state copy are privacy sinks and use only fixed
   allowlisted strings.
4. Invalid input and internal invariant failures are fixed and non-echoing.
5. The facade is synchronous, deterministic, owns no mutable ambient state,
   installs no hook, accepts no callback, and retains no caller input.
6. The static requested workspace is presentation metadata only. It is not a
   route, profile, connection, actor, capability, authorization, or command
   authority.
7. The exact application subpath is a data/function facade, not a capability
   object. It exports no R03 constructor or opaque object.
8. The production fixture has no event handler or external-effect path.
9. No malformed or unexpected state becomes landing or overview.
10. Candidate workbench source and R01 assets remain isolated from the
    production entry.
11. The app-to-application dependency does not authorize any future subpath.
12. Full browser, adapter, and production-presentation threat models remain
    separate future gates.

## 11. Deterministic golden fixture

`fixtures/golden/r04-fixture-shell-contract-v1.json` is presentation-owned and
separate from the accepted R04.1 routing golden. It contains only synthetic,
closed metadata:

- fixture-shell, R04.1 route, and directory revisions;
- exact default selection `{ "scenario": "workspace", "workspace":
  "overview" }` and ordered scenario vocabulary;
- exact ordered workspace ID/label/summary rows;
- exact ordered presentation states and composition failures;
- exactly 50 scenario expectations ordered as landing/null; workspace across
  all eight canonical workspaces; profile-missing across all eight; each of the
  four directory scenarios across all eight; then invalid-route/null. Every row
  has exact `scenario`, `state`, `workspace`, `reason`, and `messageId` fields
  with explicit `null` values;
- ordered semantic region IDs;
- the exact context rows, region/accessibility strings, state/failure message
  IDs/headings/bodies, static inspector/results/tray copy, and disclosure in
  section 5.1;
- `fixtureSource: synthetic-fixture`, `profileMembership: local-only`, and
  `nodeContacted: false` evidence;
- exact fixture disclosure; and
- these machine-readable scope exclusions in order:
  `interactive-navigation`, `browser-navigation`, `public-alias`,
  `profile-persistence`, `authentic-context`, `adapters-and-node-io`,
  `commands-and-results`, `object-routes`, `production-styling`,
  `live-browser-evidence`, `full-r04`, `r01-rendered-validation`,
  `r02-registry-certification`, `cli-parity`, and `release-support`.

It contains no route path, profile key, endpoint, DID, credential, token,
query, variable, protected identifier, machine path, rejected input, timestamp,
or build-specific digest. Changing the golden to make a failing implementation
pass is forbidden unless the normative contract and revision decision change
first.

## 12. Acceptance matrix A-013

Before source:

1. this contract, ADR-0009, architecture, requirements, security, state,
   dependency policy, public summaries, and A-013 agree;
2. the historical A-012 evidence remains unchanged while its applicability
   wording clearly moves browser-navigation-sink proof to the first slice that
   actually introduces that sink;
3. fresh independent contract/API, security/privacy, and test/evidence reviews
   are clean after correction and exact replay; and
4. content validation and `git diff --check` pass.

Source exit requires:

1. exact revision, scenario, state, failure, workspace-label/summary, region,
   disclosure, projection-shape, and golden tests;
2. every accepted scenario/workspace combination maps to its exact R04.1 state,
   including each directory-unavailable reason;
3. invalid scenario/workspace precedence and primitive/object hostile corpora
   include exact 30/10-code-unit bounds and oversized strings, and prove no
   coercion, reflection, callback, retention, hash/object-map work, or echo;
4. unexpected internal resolution fails as `fixture-contract-violation` and
   never becomes landing or overview, exercised through the non-subpath package-
   internal pure projection seam;
5. recursive freeze, caller isolation, repeated-call equality, order, and
   deterministic serialization tests;
6. output/markup privacy assertions proving no private synthetic key, path,
   directory, route, endpoint, actor, protected sentinel, or R03 surface enters
   an export, result, React value, user-visible/accessible sink, or golden,
   without claiming that non-secret implementation literals are absent from
   bundled JavaScript;
7. exact fixture-shell subpath runtime/type exports and package-root absence;
8. boundary tests permitting only the exact fixture subpath from Studio,
   permitting only `@defrastudio/domain/node-profile-key` from R04.1 routing,
   proving that domain entry's exact parser-only surface, and rejecting roots,
   other/deeper subpaths, direct Studio-to-domain imports, reverse imports,
   candidate workbench, Node/server modules, adapters, and tools;
9. exact manifest, lockfile, dependency-register, runtime-closure, license, and
   no-new-third-party-dependency checks;
10. server-rendered landing, every workspace, missing, each unavailable reason,
    invalid-route, and invariant-failure markup with one `h1`, one `main`, a
    named workspace-index section and inspector aside, logical headings,
    canonical workspace order, exact `aria-current="true"`, permanent
    disclosure, distinct exact copy, one rendered state body, no `nav` landmark,
    and no interactive or hidden alternate pane;
11. the production entry invokes only the fixed Overview projection and owns no
    handler, hook, mutable state, route/event-derived value, or external effect;
12. source quarantine for URL/location/history/router, storage, network,
    browser persistence, adapters, R03 imports, `dangerouslySetInnerHTML`, CSS,
    assets, candidate tokens, fonts, icons, motion, theme, density, buttons,
    links, forms, inputs, hooks, and event handlers;
13. unchanged R03 and R04.1 focused/aggregate tests and goldens;
14. format, lint, strict TypeScript, content, boundaries, production/workbench
    builds and distribution checks, determinism, license, `git diff --check`,
    and canonical `npm run check`; and
15. fresh independent post-source API/presentation, security/privacy/boundary,
    and evidence/accessibility reviews, all clean with no unresolved P0/P1 or
    correction-required P2.

Static semantic assertions are applicable to A-013. Interactive navigation,
browser mounting, screenshots, keyboard/focus restoration, screen-reader
testing, touch/44px,
360px, 200-percent zoom, theme/contrast, forced colors, reduced motion,
popstate/history/refresh, SPA fallback, and raw browser/server URL
canonicalization are not implemented or passed by this slice. They remain
mandatory at the first slice that introduces their behavior and at full R04;
none may be inferred from server markup or A-013.

## 13. Explicit deferrals

R04.2 preserves these seams for separately contracted work:

- interactive workspace/profile navigation and its mounted keyboard, focus,
  accessibility-tree, touch, and responsive evidence;
- owner-issued public profile aliases, profile persistence/migration, browser
  pathname consumption, canonical URL serialization, History API behavior,
  back/forward, refresh, scroll restoration, and SPA fallback;
- authentic context publication/projection and synchronous protected-state
  invalidation on context change;
- profile selection, connection, capability handshake, adapter, node, request,
  command, result, and diagnostic behavior;
- command palette, typed inspector selection, actionable tray, global error
  boundary, and full empty/unauthorized/unsupported/partial/stale state system;
- production tokens/assets, light/dark/system/high-contrast controls, density,
  motion, responsive compositions, 360px behavior, and R01 promotion;
- object and specialist routes; and
- full R04, all later delivery phases, preservation/CLI-parity claims, R01
  rendered validation, R02 registry-backed certification, and release support.

These are preserved product requirements, not descoped features.

Accepted R04.3 addresses only the runtime issuance-provenance prerequisite for
the second item. It continues to defer persistence/migration, browser pathname
and History API behavior, and every mounted interaction/evidence obligation.
