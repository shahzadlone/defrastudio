# R04.3 local profile-reference authority contract

## Status

Accepted pre-source contract. A-014's pre-source gate is PASS after three
independent final exact-tree reviews found no P0/P1/P2/P3 issue and the
canonical repository gate plus `git diff --check` passed. No R04.3 source,
application export, golden fixture, boundary change, candidate provider,
persistence behavior, or browser authorization exists. The pass authorizes
only the bounded source work and source-exit evidence enumerated below.

## 1. Purpose

R04.1 owns canonical route syntax and bounded local profile-directory
membership. Its `NodeProfileKey` proves syntax only. A valid key may still be
user-authored, secret-shaped, correlated with an endpoint, or otherwise unsafe
for a browser pathname, history, referrer, log, or presentation sink.

R04.2 deliberately keeps paths, keys, directories, and route results outside
React. It proves a static semantic frame but no profile-reference provenance.

R04.3 establishes the smaller runtime ownership invariant required before
durable aliases or navigation can be considered. One application-owned
authority creates fixed-format aliases independently of the profile key at its
candidate-source call boundary, owns a private one-to-one mapping, prevents
in-authority reassignment, and returns only bounded opaque capabilities and
alias-only projections.

R04.3 does **not** make an alias durable, globally unique, browser-safe,
authenticated, authorized, connected, or live. Every projection says that
durability is runtime-only and browser serialization is forbidden.

## 2. Terminology

- **Private profile key**: an existing `NodeProfileKey`. It is application
  coordination data and never public provenance.
- **Candidate token**: an untrusted primitive string returned by the captured
  candidate source. Grammar validation does not prove quality or origin.
- **Runtime profile alias**: the authority-constructed `p1_` plus candidate
  token string. It is fixed-format, but its secrecy and provider provenance
  are unproved; treat it as potentially sensitive and neither durable nor
  browser eligible.
- **Registration**: one active private-key/runtime-alias binding owned by one
  authority instance.
- **Registration lease**: an opaque authority-and-record-bound runtime object
  required to retire its registration. It remains valid across unrelated
  mutations and becomes stale when its record retires or the authority is
  disposed.
- **Selection lease**: an opaque authority-and-global-generation-bound runtime
  object returned by selecting an active alias. Every successful registration
  or retirement makes every earlier selection lease stale.
- **Tombstone**: a retired alias retained for the lifetime of the authority so
  it cannot be reassigned.
- **Authority lineage**: the current runtime authority instance only. R04.3
  provides no restart, restore, or cross-instance continuity.

`LocalProfileReferenceAuthority` is intentionally not called a profile owner.
It is unrelated to DefraDB node ownership, NAC owner identity, DAC document
ownership, actor identity, or authorization.

## 3. Authorized slice

R04.3 may add only:

- one dependency-free `packages/application/src/profile-reference-authority.ts`
  module;
- explicit named exports from the authority-bearing
  `@defrastudio/application` package root;
- one file-specific application production boundary allowing that module a
  type-only import from `@defrastudio/domain/node-profile-key`, plus one exact
  `packages/application/src/profile-reference-authority.test.ts` allowance for
  parser-conformance evidence from the same entry;
- a synchronous runtime authority factory and its `register`, `select`,
  `resolve`, `retire`, `inspect`, and `dispose` operations;
- fixed revisions, alias grammar, resource caps, state/failure vocabularies,
  result unions, projections, snapshots, and opaque lease types;
- private active key/alias indexes, bounded registration records, bounded
  tombstones, candidate-source retention, and mutation-generation state;
- focused type, behavior, model, hostile-source, privacy, resource, golden,
  export, boundary, distribution-quarantine, and regression tests;
- one deterministic application-owned alias-only golden fixture; and
- documentation and evidence-ledger changes governing that source.

R04.3 adds no:

- Studio import, new package subpath, React/DOM component, hook, handler, link,
  navigation control, or presentation state;
- pathname, URL, `window.location`, History API, router, redirect, referrer,
  query, fragment, object route, service worker, or SPA fallback behavior;
- localStorage, sessionStorage, IndexedDB, cookie, cache, vault, filesystem,
  persistence codec, import/export, migration, corruption quarantine, quota,
  transaction, rollback, recovery, or cross-tab behavior;
- real entropy, Web Crypto, randomness, hash, clock, timer, worker, adapter,
  network, process, node, DefraDB, WASM, SourceHub, Lens, or companion provider;
- profile label, endpoint, environment, node identity, actor, credential, token,
  keyring handle, read-only policy, capability, connection, or live observation;
- R03 context, parameter, build, command, request, stream, diagnostic,
  authority, registry, receipt, dispatch, or effect;
- caller-selected alias, alias parser that grants provenance, alias derived
  from protected input, silent collision suffix, eviction, reuse, or fallback;
- production token, font, icon, mark, style, theme, motion, density, responsive
  behavior, or R01 promotion; or
- claim of durable/public/browser-ready identity, authentication,
  authorization, full R04, CLI parity, R01 validation, R02 certification, or a
  release.

## 4. Contract revisions, grammar, and bounds

The exact revisions are:

```ts
export const localProfileReferenceAuthorityContractRevision =
  "defrastudio-local-profile-reference-authority-v1" as const;

export const localProfileReferenceSnapshotContractRevision =
  "defrastudio-local-profile-reference-snapshot-v1" as const;
```

The exact alias constants are:

```ts
export const runtimeProfileAliasPrefix = "p1_" as const;
export const runtimeProfileAliasTokenCodeUnits = 32 as const;
export const runtimeProfileAliasCodeUnits = 35 as const;
```

A candidate source returns only the 32-character token. The authority accepts
exactly `[0-9a-f]{32}` and constructs the alias by prefixing `p1_`. It performs
no trimming, case folding, normalization, decoding, coercion, interpolation of
profile data, or alternate spelling. The complete alias therefore matches
exactly `p1_[0-9a-f]{32}` and is 35 ASCII code units.

The exact resource constants are:

```ts
export const maximumActiveProfileReferences = 256 as const;
export const maximumLifetimeProfileReferences = 4_096 as const;
export const maximumProfileAliasCandidateAttempts = 8 as const;
```

Lifetime count means every successful registration in the authority lineage,
whether currently active or retired. Retirement never reduces it. No
tombstone is evicted. The hard lifetime cap bounds all registration records and
tombstones. At most 256 records may be active simultaneously.

The authority generation starts at zero and advances exactly once after every
successful registration or retirement. The lifetime cap bounds successful
mutations to at most 8,192, so the implementation needs no independent
unbounded generation source and cannot approach unsafe-integer overflow.

## 5. Candidate-source boundary and factory

The source type is:

```ts
export type ProfileAliasCandidateSource = () => unknown;
```

The factory is:

```ts
export function createLocalProfileReferenceAuthority(
  candidateSource: unknown,
): LocalProfileReferenceAuthorityCreationResult;
```

The only creation failure is:

```ts
export const localProfileReferenceCreationFailureReasons = [
  "invalid-candidate-source",
] as const;
```

Creation accepts only a JavaScript function. It captures that function value
once, publishes no authority on failure, does not invoke the function, and
does not retain a rejected caller value. It creates no ambient registry.

Registration invokes the captured source with `Reflect.apply(source,
undefined, [])`: no arguments and no authority-supplied receiver carrying
profile or authority state. The protected key, alias indexes, generation,
leases, caps, labels, endpoints, identities, credentials, and caller objects
are never passed.

That statement covers only arguments and the receiver supplied by the
authority. A caller-provided bound function may retain its own bound receiver;
a non-strict function may substitute the realm global for `undefined`; and a
function or proxy may close over ambient values. None receives authority state,
but R04.3 cannot inspect or certify those external bindings.

The source is still an untrusted live callback. It may close over or bind
ambient data, encode that data into a canonical token, correlate timing, return
predictable tokens, retain its own values, throw, reenter, mutate unrelated
state, allocate, or never return. R04.3 contains throws, malformed returns,
collisions, and synchronous reentrancy. It cannot
prove source quality, isolation, non-retention, time, allocation, or
termination. No production source is composed in this slice.

The authority stores a mutable reference to the captured function only so
`dispose` can remove it from reachable authority state. Physical JavaScript
memory erasure is not claimed.

### 5.1 Captured-intrinsic boundary

The module captures its required JavaScript constructors and intrinsic
operations once at module evaluation, before any candidate source can run. At
minimum this includes the `Map` and `WeakMap` constructors; `Map`/`WeakMap`
membership, read, and write operations; `Map` delete and clear;
`Object.freeze`; `Reflect.apply`; `Reflect.construct`;
`Reflect.defineProperty` for bounded output arrays; and
`String.prototype.charCodeAt` for validation. Map/WeakMap instances are created
with the captured constructors through captured `Reflect.construct`. Ordinary
intrinsic methods are invoked through captured `Reflect.apply`. The authority
never dispatches through a mutable caller-reachable prototype after a candidate
callback has executed.

The authority validates both profile keys and candidate tokens with local,
bounded ASCII code-unit loops. A profile key is accepted exactly when it is a
primitive string of 1 through 128 code units matching
`[A-Za-z0-9][A-Za-z0-9_-]*`; candidate validation remains exactly 32 lowercase
hexadecimal code units. The profile-key validator must pass exhaustive boundary
and representative conformance tests against the imported
`parseNodeProfileKey` contract, but production authority calls do not dispatch
through that parser after a hostile callback could mutate realm prototypes.
The narrow domain entry is therefore a type and test-conformance dependency,
not a post-callback dynamic-dispatch dependency.

A candidate source may replace global constructors or prototype properties.
Such mutation may damage unrelated realm code, but it must not observe a later
profile key through authority validation, alter an authority result, corrupt an
authority invariant, or redirect a later authority intrinsic call. A realm
whose intrinsics were already compromised before this module evaluated remains
an explicit platform-bootstrap residual outside R04.3.

## 6. Public API shape

The authority has this exact method vocabulary and order:

```ts
export interface LocalProfileReferenceAuthority {
  readonly register: (
    profileKey: unknown,
  ) => LocalProfileReferenceRegisterResult;
  readonly select: (
    alias: unknown,
  ) => LocalProfileReferenceSelectResult;
  readonly resolve: (
    selectionLease: unknown,
  ) => LocalProfileReferenceResolveResult;
  readonly retire: (
    registrationLease: unknown,
  ) => LocalProfileReferenceRetireResult;
  readonly inspect: () => LocalProfileReferenceInspectResult;
  readonly dispose: () => LocalProfileReferenceDisposeResult;
}
```

The returned authority object and all method properties are frozen. Methods do
not depend on dynamic `this`. No internal map, set, source, record, generation,
or private helper is exported.

The package root uses explicit named exports for every R04.3 addition. R04.3
authorizes no new `export *`; the pre-existing parameter-identity type export
remains unchanged. The runtime export additions are limited to:

- `createLocalProfileReferenceAuthority`;
- `localProfileReferenceAuthorityContractRevision` and
  `localProfileReferenceSnapshotContractRevision`;
- `runtimeProfileAliasPrefix`, `runtimeProfileAliasTokenCodeUnits`, and
  `runtimeProfileAliasCodeUnits`;
- `maximumActiveProfileReferences`, `maximumLifetimeProfileReferences`, and
  `maximumProfileAliasCandidateAttempts`; and
- `localProfileReferenceCreationFailureReasons`,
  `localProfileReferenceRegisterFailureReasons`,
  `localProfileReferenceSelectFailureReasons`,
  `localProfileReferenceResolveFailureReasons`,
  `localProfileReferenceRetireFailureReasons`,
  `localProfileReferenceInspectFailureReasons`,
  `localProfileReferenceDisposeFailureReasons`, and
  `localProfileReferenceStates`.

The exact associated type-export additions are:

- `ProfileAliasCandidateSource`, `RuntimeProfileAlias`,
  `LocalProfileReferenceAuthority`, `LocalProfileReferenceProjection`,
  `LocalProfileReferenceRegistrationLease`,
  `LocalProfileReferenceSelectionLease`, `LocalProfileReferenceSnapshot`, and
  `LocalProfileReferenceState`;
- `LocalProfileReferenceCreationFailureReason`,
  `LocalProfileReferenceRegisterFailureReason`,
  `LocalProfileReferenceSelectFailureReason`,
  `LocalProfileReferenceResolveFailureReason`,
  `LocalProfileReferenceRetireFailureReason`,
  `LocalProfileReferenceInspectFailureReason`, and
  `LocalProfileReferenceDisposeFailureReason`;
- `LocalProfileReferenceCreationFailure`,
  `LocalProfileReferenceRegisterFailure`,
  `LocalProfileReferenceSelectFailure`,
  `LocalProfileReferenceResolveFailure`,
  `LocalProfileReferenceRetireFailure`,
  `LocalProfileReferenceInspectFailure`, and
  `LocalProfileReferenceDisposeFailure`; and
- `LocalProfileReferenceAuthorityCreationResult`,
  `LocalProfileReferenceRegisterResult`, `LocalProfileReferenceSelectResult`,
  `LocalProfileReferenceResolveResult`, `LocalProfileReferenceRetireResult`,
  `LocalProfileReferenceInspectResult`, and
  `LocalProfileReferenceDisposeResult`.

No other R04.3 type is exported. No package subpath is added, and no authority
symbol is re-exported by `@defrastudio/application/fixture-shell`.

## 7. Runtime types and fixed truth

`RuntimeProfileAlias` is an application-owned opaque subtype of
`NodeProfileKey`. It can be created only by a successful authority
registration. There is no exported parser or caster that converts an arbitrary
string into issuance provenance.

```ts
export type RuntimeProfileAlias = NodeProfileKey &
  Readonly<{ readonly __runtimeProfileAlias: unique symbol }>;

export type LocalProfileReferenceProjection = Readonly<{
  readonly alias: RuntimeProfileAlias;
  readonly authorization: "not-observed";
  readonly browserSerialization: "forbidden";
  readonly durability: "runtime-only";
  readonly issuance: "authority-bound";
  readonly live: "not-observed";
  readonly node: "not-observed";
  readonly observedGeneration: number;
  readonly revision: typeof localProfileReferenceAuthorityContractRevision;
  readonly state: LocalProfileReferenceState;
}>;
```

A projection is a detached point-in-generation observation. Its
`observedGeneration` is the authority mutation generation after the operation
that produced it. A retained `state: "active"` projection does not update after
a later mutation and is never evidence that the alias is still active; a fresh
`select` or `inspect` is required. A projection never grants resolution.

The compile-time brand is ergonomic only. Runtime authenticity belongs to the
authority's private mapping and lease identity. Matching a string or object
shape never grants authenticity.

Registration and selection leases are frozen opaque objects with fixed public
kind/revision only. Authenticity is object identity in module-private weak
tables. Reflection, JSON serialization, structured cloning, or copying their
public fields cannot reproduce that identity; a reconstructed shape is invalid.
The authority does not reflect on untrusted lease objects.

```ts
export type LocalProfileReferenceRegistrationLease = Readonly<{
  readonly kind: "local-profile-reference-registration";
  readonly revision: typeof localProfileReferenceAuthorityContractRevision;
}>;

export type LocalProfileReferenceSelectionLease = Readonly<{
  readonly kind: "local-profile-reference-selection";
  readonly revision: typeof localProfileReferenceAuthorityContractRevision;
}>;
```

Every result uses exactly `ok` plus the fields named below. No result has a
direct callback field, ambient metadata, timestamp, error object, rejected
value, diagnostic, or extension bag. The creation success intentionally carries
the authority that privately owns the captured source; registration and
selection successes intentionally carry authority-bound leases. Those
capability-bearing successes are frozen but are not called detached. Failures,
projections, and snapshots are detached.

```ts
export type LocalProfileReferenceAuthorityCreationResult =
  | Readonly<{
      readonly authority: LocalProfileReferenceAuthority;
      readonly ok: true;
    }>
  | LocalProfileReferenceCreationFailure;

export type LocalProfileReferenceRegisterResult =
  | Readonly<{
      readonly ok: true;
      readonly projection: LocalProfileReferenceProjection &
        Readonly<{ readonly state: "active" }>;
      readonly registrationLease: LocalProfileReferenceRegistrationLease;
    }>
  | LocalProfileReferenceRegisterFailure;

export type LocalProfileReferenceSelectResult =
  | Readonly<{
      readonly ok: true;
      readonly projection: LocalProfileReferenceProjection &
        Readonly<{ readonly state: "active" }>;
      readonly selectionLease: LocalProfileReferenceSelectionLease;
    }>
  | LocalProfileReferenceSelectFailure;

export type LocalProfileReferenceResolveResult =
  | Readonly<{
      readonly ok: true;
      readonly profileKey: NodeProfileKey;
    }>
  | LocalProfileReferenceResolveFailure;

export type LocalProfileReferenceRetireResult =
  | Readonly<{
      readonly ok: true;
      readonly projection: LocalProfileReferenceProjection &
        Readonly<{ readonly state: "retired" }>;
    }>
  | LocalProfileReferenceRetireFailure;

export type LocalProfileReferenceInspectResult =
  | Readonly<{
      readonly ok: true;
      readonly snapshot: LocalProfileReferenceSnapshot;
    }>
  | LocalProfileReferenceInspectFailure;

export type LocalProfileReferenceDisposeResult =
  | Readonly<{
      readonly ok: true;
      readonly state: "disposed";
    }>
  | LocalProfileReferenceDisposeFailure;
```

Every named failure type is the exact frozen `{ ok: false, reason, messageId }`
variant for its operation's closed reason vocabulary. `messageId` equals
`reason` exactly.

## 8. Private state and invariants

One authority owns:

- one active map from private profile key to an active registration record;
- one active map from runtime alias to the same active record;
- one active-record index by bounded numeric record ID;
- one alias-only lifetime ledger of at most 4,096 entries in issuance order;
- one lifetime alias index covering both active entries and tombstones;
- one registration lease per lifetime entry;
- at most one strongly retained cached selection lease per active record total;
  that cache records one generation and is replaced when selected after it
  becomes stale;
- weak registration-lease metadata containing only its numeric record ID;
- weak selection-lease metadata containing only its numeric record ID and
  captured mutation generation;
- active, lifetime, and retired counts;
- one monotonic mutation generation;
- one synchronous busy flag;
- one disposed flag; and
- the captured candidate-source reference until disposal.

After every completed operation:

```text
activeByKey.size === activeByAlias.size === activeCount
lifetimeCount === activeCount + retiredCount
activeCount <= 256
lifetimeCount <= 4096
every active key and alias map to the same unique record
no tombstoned alias is active
no issued alias belongs to more than one record
no active profile key belongs to more than one record
no retired lifetime entry or lease metadata retains a profile key
```

The implementation may use captured `Map` and `WeakMap` intrinsics internally.
It performs
bounded map membership work and at most eight source calls per registration.
It does not scan all records to register, select, resolve, or retire. Inspection
may traverse at most 4,096 records once in issuance order.

The authority strongly retains at most 256 cached selection leases. Across the
maximum 8,192 registration/retirement generations, it can issue at most
`256 * 8_192 = 2_097_152` distinct selection-lease identities. Registration
adds at most 4,096 registration-lease identities, so the conservative total weak
identity-table envelope is 2,101,248 entries while callers retain every lease.
Older selection leases are not strongly retained by the authority; their
numeric record/generation metadata remains only in a weak identity table while
a caller retains the lease object. This upper envelope is an accepted trusted-
application residual, not a public/untrusted API budget. Behavior/model tests
prove identity reuse, staleness, and the formulas without allocating the full
envelope. Static source review proves that both identity tables are `WeakMap`s,
their values contain only numeric record ID and optional generation, at most one
selection lease per active record is strongly cached, and stale replacement
removes the prior strong cache edge. No GC or retention observer is authorized.

## 9. Closed failure vocabularies

The exact ordered registration failures are:

```ts
export const localProfileReferenceRegisterFailureReasons = [
  "authority-disposed",
  "authority-busy",
  "invalid-profile-key",
  "profile-already-registered",
  "active-capacity-reached",
  "lifetime-capacity-reached",
  "candidate-source-unavailable",
  "invalid-candidate",
  "collision-exhausted",
] as const;
```

The exact ordered selection failures are:

```ts
export const localProfileReferenceSelectFailureReasons = [
  "authority-disposed",
  "authority-busy",
  "invalid-alias",
  "alias-retired",
  "alias-not-found",
] as const;
```

The exact ordered resolution failures are:

```ts
export const localProfileReferenceResolveFailureReasons = [
  "authority-disposed",
  "authority-busy",
  "invalid-selection-lease",
  "stale-selection-lease",
] as const;
```

The exact ordered retirement failures are:

```ts
export const localProfileReferenceRetireFailureReasons = [
  "authority-disposed",
  "authority-busy",
  "invalid-registration-lease",
  "stale-registration-lease",
] as const;
```

The exact ordered inspection failures are:

```ts
export const localProfileReferenceInspectFailureReasons = [
  "authority-disposed",
  "authority-busy",
] as const;
```

The only disposal failure is:

```ts
export const localProfileReferenceDisposeFailureReasons = [
  "authority-busy",
] as const;
```

The exact failure types are:

```ts
type LocalProfileReferenceFailure<Reason extends string> = Readonly<{
  readonly messageId: Reason;
  readonly ok: false;
  readonly reason: Reason;
}>;

export type LocalProfileReferenceCreationFailureReason =
  (typeof localProfileReferenceCreationFailureReasons)[number];
export type LocalProfileReferenceRegisterFailureReason =
  (typeof localProfileReferenceRegisterFailureReasons)[number];
export type LocalProfileReferenceSelectFailureReason =
  (typeof localProfileReferenceSelectFailureReasons)[number];
export type LocalProfileReferenceResolveFailureReason =
  (typeof localProfileReferenceResolveFailureReasons)[number];
export type LocalProfileReferenceRetireFailureReason =
  (typeof localProfileReferenceRetireFailureReasons)[number];
export type LocalProfileReferenceInspectFailureReason =
  (typeof localProfileReferenceInspectFailureReasons)[number];
export type LocalProfileReferenceDisposeFailureReason =
  (typeof localProfileReferenceDisposeFailureReasons)[number];

export type LocalProfileReferenceCreationFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceCreationFailureReason>;
export type LocalProfileReferenceRegisterFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceRegisterFailureReason>;
export type LocalProfileReferenceSelectFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceSelectFailureReason>;
export type LocalProfileReferenceResolveFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceResolveFailureReason>;
export type LocalProfileReferenceRetireFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceRetireFailureReason>;
export type LocalProfileReferenceInspectFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceInspectFailureReason>;
export type LocalProfileReferenceDisposeFailure =
  LocalProfileReferenceFailure<LocalProfileReferenceDisposeFailureReason>;
```

`LocalProfileReferenceFailure` is module-private. Every exported failure-reason
type and failure type above is added explicitly to the application root.

Every failure is a recursively frozen object containing only `ok: false` and
the same fixed `reason`/`messageId`. It includes no rejected input, candidate,
profile key, alias, callback, thrown value, stack, error text, count, lease,
record, or partial state.

## 10. Registration

`register(profileKey)` applies this exact precedence:

1. if disposed, return `authority-disposed` without inspecting the input;
2. if busy, return `authority-busy` without inspecting the input;
3. require a primitive string of 1 through 128 code units matching the exact
   local `NodeProfileKey` ASCII grammar, otherwise `invalid-profile-key`;
4. if that key is active, return `profile-already-registered`;
5. if active count is 256, return `active-capacity-reached`;
6. if lifetime count is 4,096, return `lifetime-capacity-reached`;
7. set the synchronous busy guard;
8. invoke the captured source no more than eight times until a non-colliding
   canonical token is obtained;
9. validate, prepare, and atomically commit one new record; and
10. clear the guard in `finally` before returning a result.

A thrown source call returns `candidate-source-unavailable` immediately. A
non-primitive, wrong-length, or non-lowercase-hex return produces
`invalid-candidate` immediately; malformed candidates are not retried. A valid
candidate whose complete alias is active or tombstoned is a collision and
consumes one attempt. Eight collisions return `collision-exhausted`.

No source call occurs for steps 1 through 6. Every enumerated failure branch,
source exception, invalid return, collision exhaustion, and contained
reentrant call leaves every map, record, counter, lease, tombstone, and
generation unchanged. Catastrophic host-runtime failures such as allocation
failure are outside the result and rollback contract; R04.3 adds no fault-
injection seam and does not claim recovery from an unusable JavaScript realm.

Successful registration atomically:

- creates the branded runtime alias;
- creates one record and registration lease;
- inserts both active directions;
- records an alias-only lifetime entry in issuance order;
- increments active and lifetime counts;
- increments mutation generation exactly once;
- invalidates all prior selection leases by generation; and
- returns a detached frozen projection plus the registration lease.

The source does not receive the key. The alias string is formed only from the
fixed prefix and validated source token. Tests with identical candidate
transcripts and different protected keys must produce identical alias strings
in separate fresh authorities, proving no application dataflow from key to
alias. This is not proof of real-provider entropy quality.

## 11. Selection and resolution

`select(alias)` applies this precedence:

1. disposed;
2. busy;
3. require a primitive exact 35-code-unit `p1_[0-9a-f]{32}` value, otherwise
   `invalid-alias`;
4. if the alias is tombstoned, return `alias-retired`;
5. if it is not active, return `alias-not-found`; and
6. return the fixed projection plus an opaque selection lease bound to the
   authority, record, and current mutation generation.

Repeated selection of the same record within one generation returns the same
cached lease identity. This bounds authority-held current selection objects to
the active-record cap. A later mutation creates a new generation; an old lease
remains an inert caller-held object but can no longer resolve.

`resolve` is non-consuming. Reusing the exact authentic current selection lease
may resolve repeatedly while its record remains active and the generation is
unchanged. “Replay rejection” applies only after a registration, retirement,
record retirement, or disposal makes that lease stale, or when fields are
copied/rehydrated into a different object.

`resolve(selectionLease)` applies this precedence:

1. disposed;
2. busy;
3. if the exact object identity is unknown to this authority, return
   `invalid-selection-lease` without reflection;
4. if its generation differs from the current authority generation or its
   record is no longer active, return `stale-selection-lease`; and
5. return a frozen trusted-application result containing the private
   `NodeProfileKey`.

Resolution success is the only API result that contains a private profile key.
It is not a public projection, diagnostic, golden value, browser value,
persistence object, or presentation contract. Future consumers require their
own authority and invalidation review.

Selection proves only active saved-reference intent. It proves no node exists,
is connected, is healthy, supports a capability, has an actor, or authorizes an
operation. Alias possession is not authentication.

## 12. Retirement

`retire(registrationLease)` applies this precedence:

1. disposed;
2. busy;
3. if the exact object identity is unknown to this authority, return
   `invalid-registration-lease` without reflection;
4. if its record is already retired, return `stale-registration-lease`; and
5. atomically retire the record.

A registration lease is bound to its authority and record, not the global
mutation generation. Unrelated registrations or retirements do not prevent the
lease from retiring its own still-active record.

Successful retirement atomically removes both active directions and the active
record index, clears its current selection cache, removes the raw private key
from every authority-managed map, record, and lease-metadata value, marks only
the alias-only lifetime entry retired, retains that alias as a tombstone,
decrements active count, increments
retired count, advances mutation generation exactly once, invalidates every
prior selection lease, and returns only the alias projection with fixed retired
state. Registration-lease metadata retains only the numeric record ID so a
repeat retirement can return `stale-registration-lease`; it never retains or
returns the private key.

The alias remains issued for lifetime accounting and is never reassigned in
that authority. The same private key may later register only if the candidate
source supplies a fresh non-active, non-tombstoned alias. Retirement does not
delete a saved profile, stop a node, clear a vault, revoke an actor, or alter
DefraDB authorization.

## 13. Inspection snapshot

Inspection states are exactly:

```ts
export const localProfileReferenceStates = ["active", "retired"] as const;
export type LocalProfileReferenceState =
  (typeof localProfileReferenceStates)[number];
```

`inspect()` applies disposed then busy precedence and otherwise returns:

```ts
export type LocalProfileReferenceSnapshot = Readonly<{
  readonly activeCount: number;
  readonly authorization: "not-observed";
  readonly authorityRevision:
    typeof localProfileReferenceAuthorityContractRevision;
  readonly browserSerialization: "forbidden";
  readonly durability: "runtime-only";
  readonly generation: number;
  readonly issuance: "authority-bound";
  readonly lifetimeCount: number;
  readonly live: "not-observed";
  readonly node: "not-observed";
  readonly references: readonly Readonly<{
    readonly alias: RuntimeProfileAlias;
    readonly state: LocalProfileReferenceState;
  }>[];
  readonly retiredCount: number;
  readonly revision: typeof localProfileReferenceSnapshotContractRevision;
}>;
```

Rows are in successful issuance order. The snapshot is detached and
recursively frozen. Its counts exactly match private state, but it contains no
key, key hash, map, record, lease, source, token separate from its alias,
endpoint, label, identity, actor, credential, capability, node observation,
R03 value, callback, rejected value, or thrown value.

The snapshot is a runtime inspection projection, not a persistence snapshot.
It must never be passed to storage, browser history, a route serializer, log,
diagnostic, clipboard, export, analytics, or network merely because it contains
fixed-format aliases.

## 14. Disposal and reentrancy

Outside a candidate-source call, `dispose()` is terminal and idempotent. Its
first call marks the authority disposed, clears active/lifetime indexes,
records, tombstones, cached leases, counters, and the candidate-source
reference from reachable authority state, and returns the fixed frozen success
`{ ok: true, state: "disposed" }`. Later calls return the same success without
work.

If any operation is reentered while the candidate source is active,
`register`, `select`, `resolve`, `retire`, and `inspect` return their
`authority-busy` failure before inspecting input. Reentrant `dispose` returns
its `authority-busy` failure and does not interrupt the outer registration.
The outer call may then complete or fail based only on its source return. The
busy flag is always cleared through `finally`.

A candidate source may call the factory to create a separate authority. That
is not same-authority reentrancy: the nested factory validates only its own
candidate source, shares no registry or state with the outer authority, and
follows the ordinary creation contract.

Disposal makes every prior lease unusable. All later operations except
idempotent `dispose` return `authority-disposed` without invoking the source or
examining caller input. JavaScript garbage collection and physical string
erasure are not claimed.

## 15. Hostile values and residual JavaScript behavior

Public methods accept `unknown` at runtime. They use primitive checks, fixed
length checks, captured-intrinsic ASCII code-unit validation, and private weak-
map identity only. They perform no object-key enumeration, descriptor read,
prototype read, getter access, string conversion, iterator call, `toJSON`,
error inspection, or caller callback other than the captured candidate source.

Boxed strings, arrays, objects, functions, symbols, accessors, proxies,
subclasses, sparse arrays, forged brands, copied leases, revoked proxies, and
values with throwing coercion therefore reject without reflection. A callable
proxy accepted as the source can execute an `apply` trap when invoked; its
time, allocation, unrelated side effects, ambient closure, and nontermination
remain the explicit live-callback residual.

Inputs and source returns are capped before regular-expression or domain-parser
work. Failure messages are fixed and never echo values. The authority retains
accepted private keys only while their registrations are active. Retired state
contains only issued aliases, bounded alias-only lifetime entries/tombstones,
numeric record IDs, key-free lease metadata, and fixed counters. The captured
source remains until disposal. A hostile source may derive a canonical token
from ambient data unknown to the authority, so fixed grammar alone is never a
secrecy or sink-safety claim.

## 16. Package and distribution boundary

R04.3 introduces no manifest or lockfile dependency. The machine dependency
allowlist remains unchanged unless source landing requires a metadata revision
that records no graph change.

The exact application source file may type-import
`@defrastudio/domain/node-profile-key`;
`packages/application/src/profile-reference-authority.test.ts` may import that
same entry only to compare the local validator with `parseNodeProfileKey`.
Boundary rules must add production/test-file-specific overrides alongside
R04.1 shell routing and prove:

- the authority file accepts the narrow entry but rejects the domain root,
  trailing slash, deeper path, query-like variant, Node/server module, adapter,
  Studio, tools, and reverse source path;
- every other application production/test file rejects that new direct use
  unless explicitly owned by its prior contract, and the R04.3 test allowance
  rejects the domain root and every other subpath;
- Studio continues to accept only
  `@defrastudio/application/fixture-shell` plus reviewed React imports; and
- domain cannot reverse-import application.

The application root adds only exact named authority exports. The fixture-shell
entry remains unchanged. Production Studio source and emitted-JavaScript checks
must reject both R04.3 revision literals and representative alias/failure/lease
markers. The Studio build digest may change for unrelated tool output, but no
R04.3 authored symbol or fixture may enter its runtime closure.

## 17. Deterministic golden

The application-owned golden path is:

```text
fixtures/golden/r04-profile-reference-authority-contract-v1.json
```

It records only:

- both revisions;
- alias prefix/token/total lengths;
- exact resource caps;
- exact operation, state, and failure vocabularies;
- a fixed synthetic candidate-token transcript;
- successful registration projections;
- duplicate/collision/invalid/capacity failure expectations;
- selection generation and stale-resolution expectations;
- retirement, re-registration with a fresh alias, and tombstone non-reuse;
- the alias-only deterministic inspection snapshot;
- disposal behavior; and
- ordered scope exclusions.

It contains no real or protected profile key, endpoint, label, identity,
credential, actor, query, payload, policy, document value, raw lease, private
mapping, thrown value, machine path, timestamp, random value, browser path, or
durability claim. Synthetic private-key sentinels may appear only in tests, not
the golden. Changing the golden to bless a failing implementation is forbidden
unless this normative contract and ADR change first.

## 18. Acceptance matrix A-014

Before source:

1. this contract, ADR-0010, A-014, architecture, requirements, security,
   dependency policy, state, master plan, and public summaries agree;
2. no document calls a runtime alias durable, browser-ready, authenticated,
   authorized, connected, or globally unique;
3. exact API, failures, precedence, caps, lease semantics, callback residual,
   boundary, golden, and deferrals are implementable without a dependency;
4. fresh independent contract/API, security/privacy/boundary, and evidence/
   testability reviews are clean after every correction and exact replay; and
5. content, boundaries, canonical `npm run check`, and `git diff --check` pass.

Source exit requires:

1. exact revisions, constants, grammar, vocabularies, named exports, types, and
   golden tests;
2. factory capture and invalid-source tests with no call on creation;
3. exact factory/register/select/resolve/retire/inspect/dispose precedence
   matrices, including disposed/busy short-circuiting without input reflection
   or source invocation;
4. protected-sentinel tests proving no profile input reaches the source or any
   alias/failure/projection/snapshot/golden/distribution/unauthorized sink
   through authority-supplied dataflow, without claiming that a hostile source
   lacks independent ambient or bound data;
5. source throw, malformed value, callable proxy, reentrancy, mutation, and
   non-echo tests, including prototype/global-intrinsic poisoning after module
   evaluation and profile-key grammar conformance;
6. collision attempts one through eight, invalid-candidate immediate failure,
   and ninth-call absence;
7. active counts 0/255/256 and lifetime counts 0/4,095/4,096 with no unnecessary
   source invocation at capacity;
8. model/property tests for the private bijection, atomic rollback, generation,
   deterministic order, and bounded state;
9. duplicate key, retire, same-key fresh re-registration, active/tombstoned
   collision, and no-reassignment tests;
10. authentic, forged, copied, proxied, cross-authority, stale, retired, and
    disposed registration/selection lease tests;
11. repeat-select/current-lease reuse, cache replacement, exact weak-metadata
    envelope, global selection invalidation, and unrelated-mutation
    registration-lease continuity tests;
12. recursively frozen/detached/non-echoing failure, projection, and alias-only
    snapshot tests; frozen capability-bearing result tests; and static review
    that retirement destroys the active record and retains only alias/state plus
    numeric, key-free lease metadata;
13. terminal/idempotent disposal, reentrant-dispose, and no-post-dispose source
    invocation/inspection tests, plus static implementation review that the
    mutable captured-source reference is cleared, without a test-only retention
    observer, deterministic garbage-collection test, or memory-erasure claim;
14. exact application-root additions, file-specific narrow-domain import,
    fixture-subpath absence, Studio source and bundle quarantine, and no graph
    change;
15. unchanged R03, R04.1, and R04.2 focused/aggregate tests, exports, goldens,
    semantics, presentation, and distributions;
16. format, lint, strict TypeScript, content, boundaries, both builds/dist
    checks, determinism, dependency/license policy, `git diff --check`, and
    canonical `npm run check`; and
17. fresh independent post-source contract/API, security/privacy/boundary, and
    evidence/testability reviews, all clean with no unresolved P0/P1 or
    correction-required P2 before one focused local commit without push.

No browser, accessibility, screenshot, responsive, theme, or motion evidence
is applicable because R04.3 adds no presentation or browser behavior. Those
checks remain mandatory for their first applicable slice and full R04.

## 19. Explicit later sequence

R04.3 preserves this required order:

1. **Candidate-provider certification and durable mapping.** Define the real
   provider, versioned private persistence codec, authority lineage, atomic
   commit/restore, tombstones, migration, corruption quarantine, quota,
   concurrency, rollback residual, export/delete, and vault separation. Only a
   successful durable commit plus reload proof may mint a distinct
   browser-eligible reference.
2. **Profile-selection coordination.** Before a different profile becomes
   visible, synchronously invalidate protected current context, requests,
   streams, caches, drafts, transactions, commands, and publication owners.
   Selected/saved remains distinct from connected/live.
3. **Raw browser and server routing.** Prove pathname base handling, canonical
   raw input, untrusted inbound resolution, `pushState`, `replaceState`,
   `popstate`, back/forward, refresh, history-state forgery, scroll restoration,
   failure behavior, and SPA/server fallback without private values.
4. **Mounted navigation.** Add semantic links/navigation, StrictMode-safe
   listener ownership, focus restoration, keyboard, screen-reader, touch,
   360px, zoom, forced-colors, theme, motion, and responsive evidence.
5. **Authentic context.** Publish endpoint, node, identity, actor, capability,
   authorization, and freshness only from separately validated adapter
   evidence.

R04.3 alone authorizes none of these later stages.
