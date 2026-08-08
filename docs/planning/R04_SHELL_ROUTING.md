# R04.1 canonical shell-routing contract

## Status

Implemented normative source-only contract. The pre-source document set passed
three independent reviews. The first post-source API/contract and security/
privacy reviews found one correction-required P2: array-brand validation read a
live proxy after its descriptor snapshot. Brand validation now precedes capture,
and a self-revoking-final-descriptor regression proves no post-capture reread.
The corrected exact tree passes 25/25 focused routing tests, the 365/365 native
aggregate, canonical `npm run check`, and clean final API/contract, security/
privacy, and evidence/architecture reviews with no unresolved P0, P1, or
correction-required P2. ADR-0008 is accepted and A-012 is PASS.

This is the first bounded R04 slice. It does not complete the R04 fixture shell
and it does not revise any R01 visual decision.

R04.2 subsequently completed the bounded static semantic fixture. Accepted
R04.3 may establish runtime-only profile-reference issuance behind an
application authority, but it does not revise this route grammar or make a key
or runtime alias durable or browser-sink-safe.

## 1. Purpose

DefraStudio needs addressable workspaces before a presentation shell or live
adapter can safely depend on them. R04.1 defines one third-party-free,
no-new-dependency application contract that can:

1. parse an application-mount-relative path into a closed immutable route;
2. serialize an exact route back to its one canonical path;
3. resolve a node-scoped route against a bounded local profile-directory
   snapshot; and
4. keep malformed paths, missing profiles, and unavailable profile-directory
   evidence distinct.

The route establishes navigation intent only. It does not establish a live node
session, actor, credential, transaction, capability, authorization, collection,
document, commit, peer, request, command, result, or engine fact.

## 2. Slice boundary

R04.1 may add only:

- a pure `@defrastudio/application` shell-routing module;
- its focused tests;
- one deterministic synthetic golden fixture; and
- the documentation and quality-ledger changes needed to govern that source.

R04.1 adds no:

- React component, production route entry, router dependency, route listener,
  browser history integration, redirect, service worker, or SPA fallback;
- application-to-presentation import or new workspace/dependency;
- profile store, localStorage, sessionStorage, IndexedDB, cookie, vault,
  migration, persistence, cache, or ambient registry;
- adapter, transport, URL fetch, DefraDB call, capability handshake, Browser-
  WASM bridge, SourceHub bridge, Lens bridge, companion call, process, file,
  network, worker, timer, clock, randomness, or crypto provider;
- context publication, parameter preparation, command staging, review,
  acknowledgement, sealing, request admission, dispatch, cancellation effect,
  observation, result, diagnostic, export, copy, or analytics path;
- inspector target, transaction/action tray state, protected selection, query
  tab contents, object route, or raw upstream identifier;
- production token, font, icon, mark, styling, motion, density, theme, high-
  contrast, or responsive implementation; or
- claim that R04, R01 rendered validation, R02 registry certification, a
  preservation row, or CLI parity is complete.

R04.2 may compose the proven route contract into a semantic fixture shell only
after it has its own contract and audit. Any future presentation import must use
a deliberately narrow shell entry point; importing the authority-heavy
application package root into presentation is not authorized by R04.1.

## 3. Ownership and dependency rule

The module is application-owned because route continuity and local profile
resolution are product coordination concerns. It imports only the existing
`NodeProfileKey` type and `parseNodeProfileKey` parser from
`@defrastudio/domain/node-profile-key`. The narrow domain entry preserves the
same R04.1 parser contract without making unrelated domain catalogs transitive
presentation dependencies when R04.2 composes the routing source.

The domain package does not learn application routes. The Studio application
does not import this source during R04.1. No adapter or infrastructure package
is created.

The module is synchronous and deterministic. It reads no global object and
retains no caller input or resolved route.

## 4. Contract revisions

The source exports these exact revision literals:

```ts
export const shellRouteContractRevision =
  "defrastudio-shell-route-v1" as const;

export const shellProfileDirectoryContractRevision =
  "defrastudio-shell-profile-directory-v1" as const;

export const maximumShellRoutePathLength = 142;
export const maximumShellProfileDirectoryEntries = 256;
export const maximumShellProfileDirectoryKeyCodeUnits = 32_768;
```

Changing route grammar, workspace order, route fields, invalid-reason
vocabulary, directory semantics, resolution state, or limits requires a new
revision and golden-fixture review. A display-label change alone does not
change the route contract because display copy is not part of this slice.

## 5. Primary workspace vocabulary

R04.1 freezes exactly eight primary node-scoped workspace identifiers in this
order:

```ts
export const shellWorkspaceIds = [
  "overview",
  "data",
  "query",
  "history",
  "network",
  "access",
  "operations",
  "settings",
] as const;

export type ShellWorkspaceId = (typeof shellWorkspaceIds)[number];
```

`history` is the stable path identifier for the product label "History &
Verify". The label is a later presentation concern.

Node Lab, schema, observe, transfer, tasks, saved assets, and specialist
features remain nested or capability-gated future routes. They do not become
additional primary identifiers merely because they appear as conceptual
workspaces elsewhere in the product specification.

This is a fixed first-party vocabulary. R04.1 exposes no dynamic route,
workspace, plugin, handler, inspector, command, or renderer registry.

## 6. Route model

The route union is exact:

```ts
export type ShellRoute =
  | Readonly<{
      readonly kind: "landing";
      readonly revision: typeof shellRouteContractRevision;
    }>
  | Readonly<{
      readonly kind: "workspace";
      readonly nodeProfileKey: NodeProfileKey;
      readonly revision: typeof shellRouteContractRevision;
      readonly workspace: ShellWorkspaceId;
    }>;
```

`landing` means the local profile-selection/onboarding entry. It does not mean
that a profile directory loaded successfully or that a node exists.

`workspace` identifies navigation intent for one opaque local profile key. It
does not prove that the profile exists. Resolution performs that separate
check.

Every successful route and result is a detached, recursively frozen ordinary
data object. No returned value aliases a caller array or object.

## 7. Canonical path grammar

R04.1 recognizes only:

```text
/
/n/:nodeProfileKey/:workspace
```

Examples:

```text
/
/n/toronto-lab/overview
/n/local_node-2/history
```

The input is an application-mount-relative pathname string supplied before any
R04.1 parsing, not a complete URL. Origin, base-path discovery,
`window.location`, History API integration, and embedded SPA fallback are later
composition responsibilities. Browsers, proxies, and servers can normalize a
raw URL, backslashes, or dot segments before exposing a pathname. R04.1 can
reject only the spelling it actually receives; the first browser-navigation
slice must prove raw browser and server canonicalization before using this
parser for navigation.

The path rules are:

1. `/` is the only landing spelling.
2. A workspace path has exactly four slash-separated components including the
   leading empty component: `""`, `"n"`, node key, workspace.
3. `nodeProfileKey` uses the existing bounded ASCII local-key grammar: it starts
   with an ASCII letter or digit and then contains only ASCII letters, digits,
   `_`, or `-`, with a maximum length of 128 code units.
4. Workspace spelling is lowercase and exact.
5. The maximum accepted path length is 142 code units: `/n/`, the maximum node
   key, `/`, and the longest v1 workspace identifier `operations`.
6. No percent encoding is accepted in v1. The key grammar needs none, and
   rejecting `%` prevents encoded separators, controls, double decoding, and
   alternate spellings.
7. Query strings and fragments are forbidden. R04.1 never receives or emits
   `?` or `#`.
8. Backslashes, controls, DEL/C1 controls, Unicode line separators, non-ASCII
   characters, dot segments, empty segments, duplicate separators, trailing
   separators, full URLs, scheme-relative URLs, and extra segments reject.
9. Input is never trimmed, normalized, decoded, case-folded, or redirected.
10. Invalid and unknown paths never become landing, overview, or an empty
    workspace.

Raw endpoints, origins, actor or credential values, transaction IDs, queries,
variables, policies, document values, DocIDs, CIDs, peer IDs, collection names,
schema versions, protected evidence, and secret references have no dedicated v1
route field. That is structural exclusion, not content provenance: the existing
`NodeProfileKey` parser proves only bounded path-safe syntax, so a secret-shaped
ASCII string could satisfy it. R04.1 cannot attest that a syntactically valid key
is safe for a URL, browser history, a log, or any other sink.

Before any later slice can place a workspace path in a browser, a separately
reviewed profile owner must issue each route key as a deliberately public, immutable,
non-user-authored local alias that encodes no endpoint, label, identity,
credential, private identifier, or other protected input. That owner, its
persistence/migration behavior, collision policy, and sink authorization are
deferred. Later object routing likewise requires an explicit public-versus-
local-reference privacy contract.

## 8. Parsing

The public parser is:

```ts
export function parseShellRoutePath(
  input: unknown,
): ShellRouteParseResult;
```

The closed result is:

```ts
export type ShellRouteParseResult =
  | Readonly<{ readonly ok: true; readonly route: ShellRoute }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ShellRouteInvalidReason;
    }>;
```

The invalid-reason vocabulary and precedence are exact:

```ts
export const shellRouteInvalidReasons = [
  "not-string",
  "empty",
  "too-long",
  "control-character",
  "non-ascii",
  "query-or-fragment-forbidden",
  "encoded-input-forbidden",
  "backslash-forbidden",
  "absolute-path-required",
  "non-canonical-path",
  "invalid-node-profile-key",
  "unknown-workspace",
] as const;

export type ShellRouteInvalidReason =
  (typeof shellRouteInvalidReasons)[number];
```

Validation stops at the first applicable reason in that order. A reason is a
fixed identifier; no failure contains, interpolates, logs, serializes, or
retains the rejected input.

After the earlier character and absolute-path checks,
`non-canonical-path` means exactly one of:

- the path is not `/` and does not split into exactly `""`, `"n"`, key, and
  workspace components;
- the fixed second component is not exactly `n`; or
- the key or workspace component is empty or is exactly `.` or `..`.

Thus `/n/key/overview/`, `/n//overview`, `/n/key//overview`,
`/node/key/overview`, `/n/key`, `/n/key/overview/extra`, `/n/./overview`, and
`/n/key/..` are `non-canonical-path`. Once that structure passes, an invalid key
is `invalid-node-profile-key` and a non-vocabulary workspace is
`unknown-workspace`; neither reason is swallowed by the structural check.

The parser reads a primitive string only. Boxed strings, `URL` objects,
`String` subclasses, objects with `toString`, accessors, proxies, arrays, and
iterables reject as `not-string` without coercion.

## 9. Serialization

The public serializer is:

```ts
export function serializeShellRoutePath(
  input: unknown,
): ShellRouteSerializationResult;
```

It returns either a canonical path or one fixed reason:

```ts
export type ShellRouteSerializationResult =
  | Readonly<{ readonly ok: true; readonly path: string }>
  | Readonly<{
      readonly ok: false;
      readonly reason: ShellRouteSerializationFailure;
    }>;

export const shellRouteSerializationFailures = [
  "invalid-route",
  "unsupported-revision",
] as const;

export type ShellRouteSerializationFailure =
  (typeof shellRouteSerializationFailures)[number];
```

Serialization is a runtime boundary even for TypeScript callers. It accepts an
exact presented data snapshot with:

- `Object.prototype` or `null` as the one captured direct prototype;
- only the exact own string keys for its route kind;
- no symbol keys, accessors, non-data descriptors, extra fields, inherited
  route fields, or nested objects;
- the exact v1 revision, route kind, workspace, and a node key accepted by
  `parseNodeProfileKey` where applicable.

The implementation captures the direct prototype once and all own property
descriptors once into local inert data. It validates and clones only that
capture and never rereads the source object. It never deliberately invokes a
descriptor value, getter, `toString`, `toJSON`, iterator, method, or coercion.

JavaScript cannot identify a transparent `Proxy`. `getPrototypeOf`, `ownKeys`,
and `getOwnPropertyDescriptor` reflection can invoke caller-controlled traps,
which can mutate unrelated caller state, reenter this pure module, throw, or
never return. A transparent proxy that presents the exact accepted snapshot may
therefore be accepted. A thrown/inconsistent reflection operation is caught and
returns `invalid-route`; trap execution time and side effects are outside the
module's synchronous resource bound. Because this module owns no ambient state,
authority, callback, or retained record, reentrant calls cannot corrupt an
in-progress route registry or capability. A future untrusted cross-realm/byte
boundary needs a bounded decoder or worker gate rather than stronger claims
about live JavaScript objects.

Before calling `parseNodeProfileKey`, serialization checks that the captured
value is a primitive string and that its length is at most 128. It never invokes
the domain parser's `trim()` on an oversized value.

After the prototype, exact key set, data-descriptor, and recognized `kind`
envelope checks, any primitive string revision other than the exact v1 literal
returns `unsupported-revision`; the serializer does not inspect current-version
semantic fields under that foreign revision. A non-string, accessor-backed, or
throwing revision is `invalid-route`.

For every successful parse `p`:

```text
serialize(p.route).path === original canonical path
parse(serialize(p.route).path).route deeply equals p.route
```

Serialization can emit only `/`, `/n/`, the accepted node key, one slash, and
one fixed workspace identifier. This proves grammar and dedicated-field
exclusion only. A syntactically valid key can still contain secret or private
content; the returned string is not approved for a browser/history/log sink
until the future profile owner proves owner-issued public-alias provenance.

## 10. Local profile-directory snapshot

Resolution consumes one bounded local index snapshot. The directory is not a
node observation, capability handshake, identity claim, authorization result,
or persistence API.

```ts
export type ShellProfileDirectorySnapshot =
  | Readonly<{
      readonly profileKeys: readonly NodeProfileKey[];
      readonly revision:
        typeof shellProfileDirectoryContractRevision;
      readonly state: "available";
    }>
  | Readonly<{
      readonly reason: ShellProfileDirectorySourceUnavailableReason;
      readonly revision:
        typeof shellProfileDirectoryContractRevision;
      readonly state: "unavailable";
    }>;

export const shellProfileDirectorySourceUnavailableReasons = [
  "not-loaded",
  "source-unavailable",
  "invalid-source",
] as const;

export type ShellProfileDirectorySourceUnavailableReason =
  (typeof shellProfileDirectorySourceUnavailableReasons)[number];

export const shellProfileDirectoryResolutionReasons = [
  "not-loaded",
  "source-unavailable",
  "unsupported-revision",
  "invalid-source",
] as const;

export type ShellProfileDirectoryResolutionReason =
  (typeof shellProfileDirectoryResolutionReasons)[number];
```

The maximum available-directory size is 256 unique profile keys. The captured
directory-record prototype must be `Object.prototype` or `null`; an available
array must present `Array.prototype` plus the exact dense-array descriptor
snapshot of primitive strings. Sparse arrays, array subclasses, accessors,
symbols,
extras, duplicate keys, more than 256 entries, and invalid keys reject as an
invalid directory. Input is cloned and never retained.

The resolver applies the same one-prototype/one-own-descriptor capture rule to
the directory record and its array. Transparent proxies can be accepted if they
present the exact required snapshots; thrown/inconsistent traps become
`invalid-source`, and arbitrary trap execution/nontermination remains the live-
object residual described in section 12. After capture, the resolver never
rereads either source.

It rejects a non-primitive key or any individual key over 128 code units before
calling `parseNodeProfileKey`. It preflights array length before visiting
entries. After those two checks, 32,768 code units is the derived maximum
(`256 * 128`), not a separate reachable rejection branch; boundary tests prove
the exact equation. Duplicate and membership checks use a `Set<string>` or
exact linear comparison, never a plain object map. `constructor` and
`prototype` are valid grammar spellings but therefore have no prototype
semantics; `__proto__` rejects because a local key must begin with an ASCII
letter or digit.

An unavailable v1 snapshot contains no profile keys and accepts only the three
source-unavailability reasons. `not-loaded` means the local directory has not
been supplied to this resolver; `source-unavailable` means a future local owner
could not provide it; `invalid-source` is the fixed caller-safe state for a
quarantined or malformed current source.

The resolution-reason vocabulary additionally contains
`unsupported-revision`, which means the one captured revision descriptor has a
primitive string other than the exact v1 literal. A missing, non-string, or
accessor revision maps to resolution `invalid-source`; it is not a valid v1
source input. Directory validation captures the prototype and own descriptors
first, then checks the revision before interpreting current-version `state`,
`reason`, or `profileKeys`; it never interprets v1 semantic fields under a
foreign revision. These are local availability statements, not server evidence
states.

R04.1 supplies no directory constructor with storage or alias-issuance
authority. Synthetic tests may build exact inputs directly; that structural
input does not prove public-alias provenance. Presentation fixtures must remain
visibly fixture-only in R04.2.

## 11. Resolution

The resolver is:

```ts
export function resolveShellRoute(
  path: unknown,
  directory: unknown,
): ShellRouteResolution;
```

Its closed result is:

```ts
export type ShellRouteResolution =
  | Readonly<{
      readonly route: Extract<ShellRoute, { readonly kind: "landing" }>;
      readonly state: "resolved";
    }>
  | Readonly<{
      readonly route: Extract<ShellRoute, { readonly kind: "workspace" }>;
      readonly state: "resolved";
    }>
  | Readonly<{
      readonly route: Extract<ShellRoute, { readonly kind: "workspace" }>;
      readonly state: "profile-missing";
    }>
  | Readonly<{
      readonly reason: ShellProfileDirectoryResolutionReason;
      readonly route: Extract<ShellRoute, { readonly kind: "workspace" }>;
      readonly state: "profile-directory-unavailable";
    }>
  | Readonly<{
      readonly reason: ShellRouteInvalidReason;
      readonly state: "invalid-route";
    }>;
```

Resolution order is exact:

1. Parse the path without reflecting on the directory.
2. Return resolved landing without reading the directory. Landing is useful
   even when the local directory is unavailable.
3. Validate and detach the directory for a workspace route.
4. A captured primitive non-v1 directory revision becomes
   `profile-directory-unavailable` with `unsupported-revision` before any v1
   semantic field is interpreted.
5. Other invalid directory input becomes `profile-directory-unavailable` with
   `invalid-source`.
6. A valid unavailable v1 directory preserves its exact fixed reason.
7. An available directory containing the exact node key resolves the workspace.
8. An available directory without that key returns `profile-missing`.

No state creates, adopts, repairs, deletes, connects to, or starts a profile or
node. Missing is not empty, unavailable, unauthorized, or unsupported. A later
profile owner decides whether a missing key can be created or recovered.

The resolver never falls back from an invalid or missing node-scoped path to
landing or overview. It never returns a caller-controlled message.

## 12. Immutability, hostile input, and resource bounds

All exported vocabulary arrays and successful/failure results are frozen.
Nested routes and directory copies are recursively frozen. Repeated calls with
equivalent approved input are deeply equal and independent of call order.

Public functions:

- perform bounded synchronous work after any required live-object reflection
  returns;
- retain no input, route, path, directory, key, result, exception, or closure;
- install no global hook;
- accept no explicit caller callback and never deliberately invoke captured
  property values or methods;
- capture each required prototype and own-descriptor set once, catch thrown or
  inconsistent reflection, and never reread the live source;
- do not inspect error messages, stacks, causes, or thrown values; and
- do not traverse beyond the exact shallow route/directory shapes.

The path is capped at 142 code units and a directory at 256 keys. Aggregate key
characters are therefore capped at 32,768 code units before cloning. No silent
truncation or eviction is permitted.

Live JavaScript reflection is the explicit residual: proxy traps and engine
construction of a hostile own-key/descriptor result can execute or allocate
before the module can apply its caps, and a trap can never return. Reentrant
reflection is safe only in the narrower sense that this pure module owns no
global mutable state, registry, authority, or partially published result to
corrupt. A future decoder for genuinely untrusted cross-realm data must accept
bounded bytes or run behind a worker/time/resource gate.

## 13. Privacy and authority invariants

1. `NodeProfileKey` is a grammar brand only. It is not proof that a value was
   owner-issued, non-secret, public, or safe for history; nor is it an endpoint,
   node identity, actor, credential, or authorization proof.
2. The route schema has no dedicated protected-payload or upstream-object field,
   but a caller can misuse its syntactic key slot. R04.1 does not claim semantic
   content privacy.
3. Invalid-path and serialization failures never echo rejected path/object
   input; invalid-directory handling never returns directory input. Resolved,
   profile-missing, and profile-directory-unavailable outcomes intentionally
   return the already valid parsed route, including its syntactic key, which is
   why those outcomes remain sink-unsafe without future public-alias provenance.
4. A directory row proves only membership in one supplied local snapshot.
5. Route resolution cannot publish R03 context, capability, parameter, command,
   request, stream, or diagnostic authority.
6. No result uses `connected`, `healthy`, `authorized`, `supported`, `live`,
   `success`, or equivalent engine language.
7. Unknown/missing/unavailable distinctions are not collapsed into booleans.
8. No R03 opaque capability, review, intent, lease, receipt, context snapshot,
   or request object can enter or leave this API.
9. No route, serialized path, or result is persistence-, browser-history-,
   DOM-, log-, diagnostic-, clipboard-, or export-safe merely because it is
   structurally valid. Those sinks need owner-issued public-alias provenance and
   their own review.
10. A future profile owner must issue immutable non-user-authored public aliases
    that encode no protected input before any slice can serialize to a browser
    sink.
11. A later context switch must synchronously remove prior protected
    presentation state before exposing a new route. R04.1 retains no state, so
    it cannot restore prior actor/token/transaction context through navigation.

## 14. Deterministic golden fixture

`fixtures/golden/r04-shell-route-contract-v1.json` will record only synthetic,
non-secret values and must contain:

- both contract revisions;
- the exact limits;
- the ordered eight-workspace vocabulary;
- the exact invalid and serialization-failure vocabularies;
- the exact three v1 source-unavailability reasons and four resolver-output
  reasons;
- canonical landing plus one canonical route for every workspace using the
  synthetic key `fixture-node`;
- the exact resolved, missing, unavailable, invalid-route states; and
- an explicit statement that fixture membership is local-only and no node was
  contacted.

The fixture contains no real endpoint, DID, token, actor, DocID, CID, peer ID,
query, variable, policy, schema, filesystem path, credential, or protected
evidence.

Changing the fixture to make a failing implementation pass is forbidden unless
the normative contract and revision decision change first.

## 15. Acceptance matrix A-012

Before source:

1. this contract, ADR-0008, architecture, security, requirements, state, and
   A-012 agree;
2. fresh independent contract/API, security/privacy, and test/architecture
   reviews are clean after correction and exact replay; and
3. content validation and `git diff --check` pass.

Source exit requires:

1. exact vocabulary, order, revision, route-shape, limit, and fixture tests;
2. landing plus all eight workspace parse/serialize/resolve round trips;
3. maximum/minimum and oversized primitive node-key boundary tests;
4. every invalid-reason precedence branch, including exact structural
   `non-canonical-path` examples before separate invalid-key and unknown-
   workspace outcomes;
5. hostile path corpus covering empty, overlong, full/scheme-relative URLs,
   query/fragment sentinels, `%2f`, `%5c`, `%00`, `%252f`, malformed percent,
   slash/backslash, dot segments, duplicate/trailing/extra segments, controls,
   bidi/non-ASCII, Unicode separators, case drift, and unknown workspaces;
6. hostile route-object corpus covering primitives, arrays, prototypes,
   subclasses, accessors, symbols, extras, missing fields, mutation, `toJSON`,
   `toString`, transparent proxies with an exact presented snapshot, throwing/
   inconsistent traps, reentrant reflection, every primitive non-v1 revision,
   and invalid branded casts; tests assert detached-capture behavior rather than
   impossible proxy-identity or trap-time guarantees;
7. directory matrix covering available/unavailable states, every primitive
   foreign revision, exact membership,
   zero/one/256/257 entries, individual oversize, the exact `256 * 128 = 32,768`
   derived maximum, duplicates, sparse
   arrays, aliases, invalid keys, mutation isolation, arrays/accessors/symbols/
   extras/prototypes, transparent proxies, throwing/inconsistent/reentrant
   reflection, plus rejected `__proto__` and accepted `constructor`/`prototype`
   cases through Set/linear membership only;
8. invalid-path short-circuit and landing short-circuit tests proving the
   directory is not reflected;
9. recursive freeze, deterministic output, no retained alias, and no rejected-
   input sentinel echo tests; a valid-grammar protected-looking key is accepted
   structurally to prove that this API cannot attest content provenance or sink
   safety;
10. property/generative tests proving canonical round trip, dedicated-field
    exclusion, and that serialization emits only the v1 grammar, without
    claiming semantic privacy for the key slot;
11. package-root export and boundary tests proving no new presentation,
    candidate-workbench, adapter, browser, Node, storage, network, timer, or R03
    authority path;
12. unchanged R03 focused/aggregate behavior and golden fixtures;
13. focused tests, format, lint, strict TypeScript, content, boundaries,
    production/workbench build and distribution checks, determinism, license,
    `git diff --check`, and canonical `npm run check`; and
14. fresh independent post-source API/contract and security/privacy audits,
    plus corrected evidence/documentation review, all clean with no unresolved
    P0/P1 or correction-required P2 finding.

Browser, screenshot, keyboard, screen-reader, touch, 360px, theme, contrast,
motion, focus, React StrictMode, popstate, and visual audits are not applicable
to this pure source-only routing slice. Static semantic checks may apply to a
later fixture-presentation slice, but live evidence remains mandatory when the
corresponding behavior is introduced and at the full R04 exit. Raw browser/
server URL normalization, owner-issued public-alias provenance, and browser-
history sink safety are gates for the first browser-navigation sink, not for a
fixture facade that keeps every path and key outside React. No such result may
be inferred from A-012 or a server-rendered fixture.

## 16. Explicit deferrals

R04.1 deliberately defers:

- semantic React shell and its narrow application import;
- global context band and authentic safe context projection;
- adaptive primary navigation and command palette;
- typed inspector selection and route addressability;
- transaction/action tray;
- loading, empty, unauthorized, unsupported, partial, stale, error, and global
  safe-error presentation components;
- appearance preference model and every production visual token/asset;
- compact/medium/wide/canvas composition and 360px behavior;
- keyboard/focus restoration, browser history, refresh, scroll restoration,
  route cancellation, and SPA fallback;
- profile creation/persistence, live sessions, adapters, capability handshake,
  node calls, and all command/request/result behavior;
- specialist and object routes, including collection, document, query-tab,
  commit, peer, policy, operation, and settings detail; and
- full R04 exit, all later delivery phases, and CLI parity.

These are preserved seams, not descoped features.
