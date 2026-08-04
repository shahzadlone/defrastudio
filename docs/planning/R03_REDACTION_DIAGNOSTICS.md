# R03.4 central redaction and diagnostic event contract

> Status: completed normative implementation contract. A-010 and both fresh
> post-source audits are CLEAN after two P1 corrections and exact replay, with
> no unresolved P0/P1/P2.
> R03.4 remains source-only; R03.5 command-gateway work or later command
> execution is not authorized by this document.

## 1. Purpose

R03.4 defines the only safe path from the R03 evidence/context, request,
stream, parameter, and Studio-build kernels into DefraStudio diagnostics. It
must preserve useful lifecycle truth and explicit evidence gaps without copying
the protected values and stable correlations those kernels need internally.

The central rule is:

> Construct a reviewed safe schema from an authentic source; never accept an
> arbitrary record or arbitrary prose and try to clean it afterward.

The slice supplies a versioned closed event union, a bounded session-local
diagnostic authority, source-specific projections, non-stable correlation, and
a deterministic safe manifest preview. It adds no adapter, UI, log sink,
analytics, telemetry, persistence, platform integration, protected-detail
store, network request, node call, or command execution.

## 2. Contract revisions and ownership

R03.4 introduces four independent revisions:

| Meaning | Revision |
|---|---|
| Safe event schema | `defrastudio-diagnostic-event-v1` |
| Sensitivity/exposure policy | `defrastudio-diagnostic-policy-v1` |
| Manifest preview | `defrastudio-diagnostic-manifest-v1` |
| Fixed presentation catalog | `defrastudio-safe-message-catalog-v1` |

The layer boundary is:

```text
@defrastudio/domain
  closed event taxonomy, safe enums and buckets, sensitivity classes,
  immutable DTO meanings, fixed message-template catalog

@defrastudio/application
  authentic source projection, diagnostic authority, bounded ledger,
  local aliases, export re-aliasing, manifest preview, disposal

future adapters
  raw-protocol normalization into already reviewed application contracts

future infrastructure
  keyed session pseudonyms, clock, protected-detail storage, persistence,
  copy/download/telemetry sinks
```

Domain and application production code import no React, browser, Node,
network, filesystem, environment, Git, storage, clipboard, download, console,
analytics, telemetry, clock, timer, or crypto API. R03.4 adds no dependency and
no workspace.

One diagnostic authority belongs to one active Studio workspace/runtime
session. It is passed explicitly; there is no process-global logger, singleton,
ambient event bus, or static retention registry.

## 3. Terms and threat boundary

### 3.1 Secret

A **secret** is material whose disclosure can grant, extend, or recover access.
It includes authorization/bearer values, HTTP authorization headers, cookies,
passwords, private keys, recovery phrases, seeds, decrypted key/vault content,
signing material, signer capability handles, and equivalent derived secret
material. Real secrets are absolutely forbidden from every R03.4 input, event,
counter label, alias seed, manifest, test fixture, and future override. Tests
use conspicuously synthetic sentinel strings only as hostile candidate input to
prove rejection/omission; no sentinel may enter retained state or an expected
output fixture.

The authority does not hash, truncate, tokenize, bucket by content, or retain a
secret. A caller that attempts to pass one has already violated the boundary;
the API is designed so there is no field into which it can be passed.

### 3.2 Protected content

**Protected content** is data that may be useful under a future deliberate
diagnostic-detail workflow but is unsafe in the default ledger or manifest. It
includes raw endpoints and addresses, node/peer/actor/credential identifiers,
DIDs and key IDs, queries and variables, policies, schemas and Lens programs,
document values, request/response/event bodies, raw errors/messages/stacks,
logs, filesystem paths, environment values, host/user names, and CLI arguments.

R03.4 retains none of it. Version 1 emits only the fixed protected-detail
`unavailable` marker. No R03.4 object contains a handle, key, path, ID,
callback, closure, or accessor through which that detail can be recovered. A
future `available` state would require a new event/policy revision and a
separately audited protected-detail authority.

### 3.3 Correlation metadata

**Correlation metadata** includes request/attempt/owner/stream/epoch/operation
IDs, evidence references, transaction/schema/temporal IDs, structural context
keys, hashes, digests, and fingerprints. These values may be essential to the
kernel that owns them, but they are linkable and are not redaction. R03.4 never
copies one into an event or manifest.

An internal diagnostic correlation is instead an opaque alias assigned from an
authentic source object's identity for one authority lifetime. An export
correlation is a second alias created afresh for one manifest preview. Neither
is an authorization capability or a stable pseudonym.

### 3.4 Safe message

A **safe message** is prose selected from the fixed, versioned domain catalog.
Bounded, trimmed, single-line shape remains an internal assertion on catalog
literals; it does not make arbitrary input safe. Package-root
`attestSafeMessage(unknown)` is not a diagnostic authority and must be removed
or made package-internal. No public cast, parser, or constructor can mint a
`SafeMessage` from caller text.

Events carry only `DiagnosticMessageTemplateId`. Resolved prose is a later
presentation concern and is absent from the default manifest. Adapter error
text, even if one line, never becomes a template.

### 3.5 Diagnostic event and manifest

A **diagnostic event** is one immutable member of the closed
`DiagnosticEventV1` union created by the application diagnostic authority from
an authentic source. It is not a log record and cannot carry arbitrary tags or
metadata.

A **diagnostic manifest** is the immutable, deterministic safe JSON tree
returned by a preview operation. It is the only R03.4 value eligible for a
future reviewed Copy or Export action. It is not itself copied, downloaded,
persisted, or sent by this slice.

## 4. Normative sensitivity and exposure matrix

The policy verbs are exact:

- **forbid**: no field, retention, alias, hash, count-by-content, or override;
- **omit**: do not retain the value; emit only a reviewed state if specified;
- **project**: map to the exact closed enum shown by the source contract;
- **bucket**: replace a numeric value with the fixed range in section 7;
- **local-alias**: assign an authority-lifetime opaque alias from authentic
  object identity;
- **export-alias**: replace a local alias inside one fresh preview scope;
- **catalog-id**: retain only a fixed template identifier, never prose; and
- **self-reported**: include a reviewed build field while preserving its
  non-attested evidence strength.

| Source value/class | Session event | Default manifest | Override in R03.4 |
|---|---|---|---|
| Authorization values, cookies, passwords, private keys, seeds, signer/vault/decrypted-key material | **forbid** | **forbid** | Never |
| Raw query/DQL, variables, document values, policies, schemas, Lens programs, request/response/event bodies | **omit**; protected-detail state only | **omit**; report privacy omission posture | None |
| Raw error/message/stack/log, arbitrary adapter metadata, tags, labels, URLs, paths, environment values, CLI arguments | **omit**; fixed result/reason only | **omit**; report privacy omission posture | None |
| Endpoint, network/peer address, node/actor/credential/DID/key identity | **omit**; actor kind only; node pseudonym unavailable | **omit** | None |
| Request/attempt/owner/stream/epoch/operation IDs | **local-alias** from authentic lease/source identity; operation is a fixed family | **export-alias** | None |
| Context instance/revision/key and transaction/schema/temporal IDs | **local-alias** from authentic `ContextSnapshot` object identity; safe closed modes only | **export-alias** | None |
| Parameter/query/evidence/build/source/lockfile/compatibility fingerprints or digests | **omit** | **omit** | None |
| Git/source revision, branch, dirty-file names, hostname, username | **omit** | **omit** | None |
| Runtime and environment | **project** from the domain enum | **project** | None |
| Actor | **project** only `anonymous`, `identified`, or `unresolved` | **project** | None |
| API/capability contract evidence | **project** state only; exact revision text is omitted until a closed registry proves it is safe | **project** | None |
| NAC/DAC, credential, schema, temporal, and transaction content | **omit** except explicitly listed safe transaction mode/binding | **omit** except that projection | None |
| Lifecycle/result/cancellation/cleanup/gap/retry state | **project** from the closed source enum without strengthening | **project** | None |
| Exact duration, item count, byte count, ordinal, capacity | **bucket**; ledger sequence is local only | **bucket**; events re-numbered | None |
| Exact occurrence time | validate supplied canonical instant, then retain only `known-withheld` or `unavailable`; never retain or generate the instant | retain that state | None |
| Product-version availability, artifact, channel, build contract and release-evidence gap codes | **self-reported**; exact version text is omitted until a closed registry proves it is safe | **self-reported** | None |
| Build fingerprint, source/lockfile/toolchain/compatibility fingerprints and exact toolchain versions | **omit** | **omit** | None |
| Message text | **catalog-id** only | template ID only; no resolved prose | None |
| Protected-detail availability | fixed **project** `unavailable` in v1 | **project** | No retrieval; `available` requires a new contract/revision |
| Unknown or extra field | Reject before admission | Impossible in fixed tree | None |

Any future `available` state would not itself be permission to reveal. A later protected-detail contract must
define authority, consent, storage, retention, reveal, copy/export, and audit
semantics independently. It may not weaken the absolute-forbidden row.

## 5. Closed diagnostic event schema

### 5.1 Common envelope

Every retained event has exactly these common meanings:

| Field | Contract |
|---|---|
| `schemaRevision` | literal `defrastudio-diagnostic-event-v1` |
| `sequence` | positive safe integer assigned after complete validation and sizing; local ordering only |
| `event` | one of the four event names in section 5.2 |
| `source` | literal `studio-application` |
| `operation` | fixed family derived from the event name: `request`, `stream`, `parameter-preparation`, or `studio-build` |
| `priority` | `ordinary` or `terminal`, derived from the projected state; never caller-selected |
| `severity` | `information`, `warning`, or `error`, exhaustively derived from `(event, result, approved detail)` by section 5.4; never caller-selected |
| `occurrence` | `{ state: "unavailable" }` or `{ state: "known-withheld", source: "supplied" }`; the validated instant is discarded before event construction |
| `context` | known safe context projection or a fixed unavailable state as defined below |
| `correlation` | opaque authority-local alias derived from the authentic request/stream/result object |
| `nodePseudonym` | literal `{ state: "unavailable", reason: "keyed-session-service-unavailable" }` in v1 |
| `result` | event-specific closed result projection |
| `duration` | one duration bucket; `unavailable` unless supplied through the separate exact duration input |
| `messageTemplate` | one event/state-derived `DiagnosticMessageTemplateId` |
| `protectedDetail` | fixed v1 unavailable marker; no available/retrieval variant exists in this schema |
| `detail` | exactly one event-specific projection from section 5.2 |

No index signature is permitted. Unknown own keys, symbol keys, accessors,
non-enumerable fields, custom prototypes, cycles, or values outside a closed
enum reject before an event object exists. Event objects and every nested value
are detached and recursively frozen.

`context` is exactly one of:

- `{ state: "known", runtime, environment, actor, contracts, contextEpoch }`,
  where runtime/environment are their domain enums, actor contains only its
  three-way kind, API/capability contracts contain evidence states only, and
  `contextEpoch` is the authority-local alias of the exact authentic captured
  `ContextSnapshot`; or
- `{ state: "unavailable", reason: "invalid-source-context" | "source-context-not-captured" | "source-has-no-context" }`.

Request and stream projections require `known` context matching the owning
coordinator snapshot. Parameter preparation uses `known` only when its
privately registered result captured an authentic context. A result produced
before capture, including `authority-disposed`, uses
`source-context-not-captured`; a rejected context uses
`invalid-source-context`. Studio build resolution has no context input and
therefore always uses `source-has-no-context`. A caller cannot supply a
replacement context for a result that did not capture one. Unavailable context
is a truth state, not an anonymous actor or a synthetic runtime/environment.
An in-flight preparation that captured a valid context and was later revoked
keeps that exact `known` context projection while its outcome reason remains
`invalid-context`; revocation does not retroactively erase the capture.

The `IsoInstant` accepted by `DiagnosticOccurrenceInput` is an exact canonical UTC value in
`YYYY-MM-DDTHH:mm:ss.sssZ` form whose Gregorian date/time components are valid.
It is supplied; R03.4 has no clock. Other offsets, leap-second spellings,
extended years, fractional precisions, whitespace, coercion, and invalid dates
reject. A validated instant is not retained in the event, ledger, alias state,
counter, or manifest; only `known-withheld` survives.

Contract evidence uses the complete source evidence state without claiming
more: `known`, `absent`, `unknown`, `stale`, `unsupported`,
`not-authorized`, `not-applicable`, `partial`, and `error` retain only their
closed state. Exact revision text, capability identifiers, evidence provenance,
references, reasons, and messages are omitted. A future closed non-secret
revision registry requires a separate policy revision before exact revision
text may enter diagnostics.

### 5.2 Event union

The exact event names are:

```text
request-lifecycle
stream-lifecycle
parameter-preparation
studio-build-identity
```

There is no `custom`, `log`, `message`, `exception`, `analytics`, or generic
event variant.

#### `request-lifecycle`

The authority obtains the snapshot from an authentic
`RequestSettlementCoordinator` and exact authentic owner lease; a caller-
supplied `RequestLifecycleSnapshot` is never accepted. `detail` contains only:

- request class;
- phase;
- cancellation-contract kind;
- ownership kind and, when modeled, its closed revocation reason;
- replay policy;
- transaction kind, mode, server-binding state, and transaction effect;
- outcome kind and its closed cause when a cause is modeled; and
- the derived result below.

It excludes request, attempt, owner, operation and transaction IDs; generation;
parameter hash; error code; evidence reference; context identity; and every
payload.

Request result projection is exact:

| Source outcome | Diagnostic result |
|---|---|
| `pending` | `pending` |
| `completed` | `completed` |
| `partial` | `partial` |
| `server-failure` | `failed` |
| `read-failed` | `failed` |
| `cancelled-before-dispatch` | `cancelled` |
| `server-cancelled-proven` | `cancelled-proven` |
| `detached` | `outcome-unverified` |
| `outcome-unknown` | `outcome-unknown` |

`partial`, `detached`, `outcome-unknown`, stale/revoked ownership, and
suppressed publication never become completed. Error/evidence payloads are
discarded before projection.

#### `stream-lifecycle`

The authority obtains the snapshot from an authentic
`StreamOwnershipCoordinator` and exact authentic stream lease. `detail`
contains only:

- stream phase and close-contract kind;
- retry-policy kind; a bounded maximum is bucketed, never exact;
- terminal reason when one is modeled;
- cleanup-confirmed and ingress-claimed booleans;
- overflow policy and `gapped` state;
- retained/dropped item and approximate-byte buckets;
- declared limit buckets; and
- the derived result below.

It excludes stream, epoch, owner and operation IDs; epoch number and generation;
parameter hash; error code; context identity; exact counters/limits/ordinals;
event tokens; payloads; and cleanup evidence.

| Source phase/state | Diagnostic result |
|---|---|
| `connecting` | `pending` |
| `open` | `active` |
| `retry-wait` | `retrying-with-gap` |
| `paused-local` | `paused-local` |
| `close-requested` or `draining` | `closing` |
| `detached-unconfirmed` | `cleanup-unconfirmed` |
| `closed` with `gapped: false` | `closed` |
| `closed` with `gapped: true` | `closed-with-gap` |
| `failed` | `failed` |

A gap, drop, overflow, retry, timeout, transport loss, suppressed event, or
unconfirmed cleanup remains explicit and is never presented as gap-free
success.

#### `parameter-preparation`

The authority accepts only a result object privately registered by an
authentic `PreparedParameterAuthority`. When preparation captured an authentic
context, it must receive that exact object; shape-valid copied success/failure
objects, copied identities, and replacement contexts reject. An authentic
result produced before context capture or after initial context validation
rejects carries its fixed unavailable-context state instead of accepting a
caller context. Later revocation does not erase an already captured context.

For an accepted result, `detail` contains:

- outcome `accepted`;
- canonicalization revision;
- canonical-byte and value-node buckets;
- authority active-identity and retained-byte buckets;
- authority-disposed state; and
- `pendingProviderWork: "unobserved"`.

For a rejected result, `detail` contains outcome `rejected`, the closed
`ParameterPreparationFailureReason`, authority-state buckets when they can be
obtained from the same authentic authority, and
`pendingProviderWork: "unobserved"`.

It excludes parameters, canonical JSON/bytes, original object, identity,
parameter hash, exact byte/node/capacity counts, and provider input/output.
`activeIdentities: 0` and `retainedCanonicalBytes: 0` never imply that no
non-cancellable provider call is pending because the R03.3 public snapshot does
not observe pending reservations.

#### `studio-build-identity`

The authority accepts only a result privately registered by
`resolveStudioBuildIdentity`; it does not accept a descriptor, identity,
result-shaped record, or unrelated caller context directly. Build events use
the fixed `source-has-no-context` projection.

For a resolved identity, `detail` contains only:

- outcome `resolved`;
- product literal `defrastudio`;
- product-version state `known-withheld`, with exact version text omitted;
- artifact and channel;
- build contract revision;
- `evidenceStrength: "self-reported-structural"`;
- `releaseEvidenceComplete`; and
- the closed release-evidence gap codes.

For an unresolved result, `detail` contains outcome `unavailable` or `invalid`
and only the fixed top-level resolution reason. Descriptor parse paths/values,
provider errors, messages, and thrown objects are omitted.

The projection excludes exact Studio product-version text, Studio build
fingerprint, Git/source revision, source-inventory fingerprint, package-lock
fingerprint, exact toolchain versions, compatibility fingerprint, node build
evidence, artifact checksum, signature, and attestation. The current semantic-
version parser proves shape, not safe catalog membership. Exact product-version
text therefore needs a future closed registry and policy revision.
`releaseEvidenceComplete` remains a structural self-report and never becomes
release approval.

### 5.3 Message templates

Every `(event, result)` combination maps exhaustively to one fixed catalog ID.
There is no caller override. The catalog contains bounded one-line product
prose, but events and manifests carry the ID only. A missing mapping is a build-
time/type-check failure, not an invitation to insert raw text.

The exact catalog, ID order, and prose are:

```text
request-lifecycle:pending                The request is still pending.
request-lifecycle:completed              The request completed.
request-lifecycle:partial                The request returned partial evidence.
request-lifecycle:failed                 The request ended with a failure.
request-lifecycle:cancelled              The request was cancelled before dispatch.
request-lifecycle:cancelled-proven       The server proved request cancellation.
request-lifecycle:outcome-unverified     The client detached; the remote outcome is unverified.
request-lifecycle:outcome-unknown        The request outcome is unknown.
stream-lifecycle:pending                 The stream is connecting.
stream-lifecycle:active                  The stream is open.
stream-lifecycle:retrying-with-gap       The stream is waiting to retry with a continuity gap.
stream-lifecycle:paused-local            The stream is paused locally.
stream-lifecycle:closing                 The stream is closing.
stream-lifecycle:cleanup-unconfirmed     Stream cleanup is not yet confirmed.
stream-lifecycle:closed                  The stream closed.
stream-lifecycle:closed-with-gap         The stream closed with a continuity gap.
stream-lifecycle:failed                  The stream ended with a failure.
parameter-preparation:accepted           Parameter preparation completed.
parameter-preparation:rejected           Parameter preparation was rejected.
studio-build-identity:resolved           Studio build identity resolved.
studio-build-identity:unavailable        Studio build identity is unavailable.
studio-build-identity:invalid            Studio build identity is invalid.
```

The domain exports this frozen catalog as an exact
`Readonly<Record<DiagnosticMessageTemplateId, SafeMessage>>`. It is the only
package-root runtime source of `SafeMessage`. Catalog construction uses the
package-internal shape assertion once at module initialization; failure is a
build/test defect, not a caller-visible fallback.

Severity is equally exhaustive and follows only the exact derivation table in
section 5.4. No current v1 source can mint a caller-selected or unmapped
severity.

Changing, adding, removing, or reassigning an ID bumps the catalog revision.
Changing an event/result meaning also bumps the event-schema revision.

### 5.4 Exact version-1 DTOs and key order

The following TypeScript shapes are normative. Each record is constructed with
own enumerable string-keyed data properties in exactly the written order.
Union variants have only the keys shown by their selected member. `Readonly`
and the aliases below add compile-time meaning; they add no runtime symbol key.
Every `Diagnostic*` source-lifecycle union below is independently owned by
`@defrastudio/domain`; it does not import an application request, stream, or
parameter type. Section 5.5 alone describes application ingress. Application
projection must map every owning source-union member exhaustively into these
domain literals, and either source union changing requires compile-time mapping
failure plus diagnostic-schema review.

```ts
type DiagnosticEvidenceState =
  | "known"
  | "absent"
  | "unknown"
  | "unsupported"
  | "not-authorized"
  | "not-applicable"
  | "partial"
  | "stale"
  | "error";

type DiagnosticDurationBucket =
  | "unavailable"
  | "under-1-ms"
  | "1-9-ms"
  | "10-49-ms"
  | "50-99-ms"
  | "100-249-ms"
  | "250-499-ms"
  | "500-999-ms"
  | "1-4-seconds"
  | "5-29-seconds"
  | "30-seconds-or-more";

type DiagnosticCountBucket =
  | "unavailable"
  | "zero"
  | "one"
  | "2-9"
  | "10-99"
  | "100-999"
  | "1k-9k"
  | "10k-or-more";

type DiagnosticByteBucket =
  | "unavailable"
  | "zero"
  | "under-1-kib"
  | "1-15-kib"
  | "16-255-kib"
  | "256-kib-under-1-mib"
  | "1-15-mib"
  | "16-mib-or-more";

interface DiagnosticSaturatingCountV1 {
  readonly value: number;
  readonly saturated: boolean;
}

interface DiagnosticCapacityLossV1 {
  readonly terminalReserveProtected: DiagnosticSaturatingCountV1;
  readonly eventCapacityExhausted: DiagnosticSaturatingCountV1;
  readonly byteCapacityExhausted: DiagnosticSaturatingCountV1;
}

type DiagnosticOccurrence =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{
      readonly state: "known-withheld";
      readonly source: "supplied";
    }>;

type DiagnosticLocalAlias = Readonly<{
  readonly namespace:
    | "context"
    | "request"
    | "stream"
    | "parameter-result"
    | "build-result";
  readonly ordinal: number;
}>;

type DiagnosticExportAlias = Readonly<{
  readonly scope: number;
  readonly namespace: DiagnosticLocalAlias["namespace"];
  readonly ordinal: number;
}>;

type DiagnosticKnownContext<Alias> = Readonly<{
  readonly state: "known";
  readonly runtime: RuntimeMode;
  readonly environment: EnvironmentKind;
  readonly actor: Readonly<{
    readonly kind: "anonymous" | "identified" | "unresolved";
  }>;
  readonly contracts: Readonly<{
    readonly api: Readonly<{ readonly state: DiagnosticEvidenceState }>;
    readonly capability: Readonly<{
      readonly state: DiagnosticEvidenceState;
    }>;
  }>;
  readonly contextEpoch: Alias;
}>;

type DiagnosticUnavailableContext = Readonly<{
  readonly state: "unavailable";
  readonly reason:
    | "invalid-source-context"
    | "source-context-not-captured"
    | "source-has-no-context";
}>;

type DiagnosticContext<Alias> =
  | DiagnosticKnownContext<Alias>
  | DiagnosticUnavailableContext;

type DiagnosticNodePseudonym = Readonly<{
  readonly state: "unavailable";
  readonly reason: "keyed-session-service-unavailable";
}>;

type DiagnosticProtectedDetail = Readonly<{
  readonly state: "unavailable";
  readonly reason: "not-captured-by-diagnostic-v1";
}>;
```

The exact request detail is:

```ts
type DiagnosticRequestOwnership =
  | Readonly<{ readonly kind: "active" | "released" }>
  | Readonly<{
      readonly kind: "revoked";
      readonly reason: DiagnosticRequestRevocationReason;
    }>;

type DiagnosticRequestRevocationReason =
  | "context-mismatch"
  | "owner-replaced"
  | "owner-disposed"
  | "user-stop";

type DiagnosticRequestClass =
  | "read"
  | "mutation"
  | "authority-write"
  | "transaction-control"
  | "destructive";

type DiagnosticRequestPhase = "prepared" | "dispatched" | "terminal";
type DiagnosticRequestCancellation =
  | "detach-only"
  | "client-abort"
  | "server-cancel";
type DiagnosticReplayPolicy = "never" | "safe-read-new-attempt";

type DiagnosticRequestTransaction =
  | Readonly<{ readonly kind: "none"; readonly effect: "none" }>
  | Readonly<{
      readonly kind: "bound";
      readonly mode: "read-only" | "read-write";
      readonly serverBinding: "proved" | "unproved";
      readonly effect: "close-bound" | "none";
    }>;

type DiagnosticRequestOutcome =
  | Readonly<{ readonly kind: "pending" }>
  | Readonly<{
      readonly kind: "detached";
      readonly reason: DiagnosticRequestRevocationReason;
      readonly remoteOutcome: "unverified";
    }>
  | Readonly<{
      readonly kind: "cancelled-before-dispatch";
      readonly reason: DiagnosticRequestRevocationReason;
    }>
  | Readonly<{ readonly kind: "completed" }>
  | Readonly<{ readonly kind: "partial" }>
  | Readonly<{ readonly kind: "server-failure" }>
  | Readonly<{
      readonly kind: "outcome-unknown";
      readonly cause:
        | "deadline"
        | "partial-response"
        | "connection-lost"
        | "protocol-closed"
        | "adapter-unavailable"
        | DiagnosticRequestRevocationReason;
    }>
  | Readonly<{
      readonly kind: "read-failed";
      readonly cause:
        | "deadline"
        | "connection-lost"
        | "protocol-closed"
        | "adapter-unavailable";
    }>
  | Readonly<{ readonly kind: "server-cancelled-proven" }>;

interface DiagnosticRequestDetailV1 {
  readonly requestClass: DiagnosticRequestClass;
  readonly phase: DiagnosticRequestPhase;
  readonly cancellation: DiagnosticRequestCancellation;
  readonly ownership: DiagnosticRequestOwnership;
  readonly replayPolicy: DiagnosticReplayPolicy;
  readonly transaction: DiagnosticRequestTransaction;
  readonly outcome: DiagnosticRequestOutcome;
}
```

The exact stream detail is:

```ts
type DiagnosticStreamRetry =
  | Readonly<{ readonly kind: "never" }>
  | Readonly<{
      readonly kind: "bounded-manual";
      readonly maximumEpochs: DiagnosticCountBucket;
    }>;

type DiagnosticStreamTerminal =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{
      readonly state: "known";
      readonly reason: DiagnosticStreamTerminalReason;
    }>;

type DiagnosticStreamPhase =
  | "connecting"
  | "open"
  | "retry-wait"
  | "paused-local"
  | "close-requested"
  | "draining"
  | "detached-unconfirmed"
  | "closed"
  | "failed";

type DiagnosticStreamCloseContract =
  | "detach-only"
  | "subscription-context-cancel"
  | "transport-close"
  | "upstream-handle-close";

type DiagnosticStreamTerminalReason =
  | "adapter-failed"
  | "cleanup-confirmed"
  | "cleanup-timeout"
  | "remote-complete"
  | "transport-closed";

type DiagnosticStreamOverflowPolicy = "drop-newest" | "pause-local";

interface DiagnosticStreamBufferV1 {
  readonly overflow: DiagnosticStreamOverflowPolicy;
  readonly gapped: boolean;
  readonly retainedItems: DiagnosticCountBucket;
  readonly droppedItems: DiagnosticCountBucket;
  readonly retainedApproximateBytes: DiagnosticByteBucket;
  readonly droppedApproximateBytes: DiagnosticByteBucket;
  readonly itemLimit: DiagnosticCountBucket;
  readonly approximateByteLimit: DiagnosticByteBucket;
  readonly eventApproximateByteLimit: DiagnosticByteBucket;
}

interface DiagnosticStreamDetailV1 {
  readonly phase: DiagnosticStreamPhase;
  readonly closeContract: DiagnosticStreamCloseContract;
  readonly retry: DiagnosticStreamRetry;
  readonly terminal: DiagnosticStreamTerminal;
  readonly cleanupConfirmed: boolean;
  readonly ingressClaimed: boolean;
  readonly epochCount: DiagnosticCountBucket;
  readonly buffer: DiagnosticStreamBufferV1;
}
```

The exact parameter/build details are:

```ts
type DiagnosticParameterOutcome =
  | Readonly<{
      readonly kind: "accepted";
      readonly canonicalizationRevision: "defrastudio-json-v1";
      readonly canonicalBytes: DiagnosticByteBucket;
      readonly valueNodes: DiagnosticCountBucket;
    }>
  | Readonly<{
      readonly kind: "rejected";
      readonly reason: DiagnosticParameterPreparationFailureReason;
    }>;

type DiagnosticParameterPreparationFailureReason =
  | "accessor-property"
  | "canonical-byte-limit-exceeded"
  | "container-depth-limit-exceeded"
  | "container-member-limit-exceeded"
  | "cyclic-value"
  | "invalid-number"
  | "malformed-unicode"
  | "non-enumerable-property"
  | "non-plain-object"
  | "object-key-limit-exceeded"
  | "reflection-failed"
  | "sparse-array"
  | "string-limit-exceeded"
  | "symbol-property"
  | "unsupported-value"
  | "value-node-limit-exceeded"
  | "authority-byte-capacity-exhausted"
  | "authority-capacity-exhausted"
  | "authority-disposed"
  | "hash-provider-unavailable"
  | "invalid-context";

interface DiagnosticParameterDetailV1 {
  readonly outcome: DiagnosticParameterOutcome;
  readonly authority: Readonly<{
    readonly state: "active" | "disposed";
    readonly activeIdentities: DiagnosticCountBucket;
    readonly retainedCanonicalBytes: DiagnosticByteBucket;
    readonly pendingProviderWork: "unobserved";
  }>;
}

type DiagnosticBuildOutcome =
  | Readonly<{
      readonly kind: "resolved";
      readonly product: "defrastudio";
      readonly productVersion: Readonly<{
        readonly state: "known-withheld";
      }>;
      readonly artifact: StudioBuildArtifact;
      readonly channel: StudioBuildChannel;
      readonly contractRevision: "defrastudio-studio-build-v1";
      readonly evidenceStrength: "self-reported-structural";
      readonly releaseEvidenceComplete: boolean;
      readonly releaseEvidenceGaps: readonly StudioBuildReleaseEvidenceGap[];
    }>
  | Readonly<{
      readonly kind: "unavailable";
      readonly reason:
        | "build-metadata-provider-unavailable"
        | "build-fingerprint-unavailable";
    }>
  | Readonly<{
      readonly kind: "invalid";
      readonly reason: "invalid-build-descriptor";
    }>;

interface DiagnosticBuildDetailV1 {
  readonly outcome: DiagnosticBuildOutcome;
}
```

`DiagnosticEventV1` is the four-member union below. `Alias` is
`DiagnosticLocalAlias` in the ledger and `DiagnosticExportAlias` in a manifest.
The base keys and then `detail` are emitted in this exact order:

```ts
type DiagnosticRequestResult =
  | "pending"
  | "completed"
  | "partial"
  | "failed"
  | "cancelled"
  | "cancelled-proven"
  | "outcome-unverified"
  | "outcome-unknown";

type DiagnosticStreamResult =
  | "pending"
  | "active"
  | "retrying-with-gap"
  | "paused-local"
  | "closing"
  | "cleanup-unconfirmed"
  | "closed"
  | "closed-with-gap"
  | "failed";

type DiagnosticResult =
  | DiagnosticRequestResult
  | DiagnosticStreamResult
  | "accepted"
  | "rejected"
  | "resolved"
  | "unavailable"
  | "invalid";

type DiagnosticMessageTemplateId =
  | `request-lifecycle:${DiagnosticRequestResult}`
  | `stream-lifecycle:${DiagnosticStreamResult}`
  | "parameter-preparation:accepted"
  | "parameter-preparation:rejected"
  | "studio-build-identity:resolved"
  | "studio-build-identity:unavailable"
  | "studio-build-identity:invalid";

interface DiagnosticEventBaseV1<Alias, Result extends DiagnosticResult> {
  readonly schemaRevision: "defrastudio-diagnostic-event-v1";
  readonly sequence: number;
  readonly event:
    | "request-lifecycle"
    | "stream-lifecycle"
    | "parameter-preparation"
    | "studio-build-identity";
  readonly source: "studio-application";
  readonly operation:
    | "request"
    | "stream"
    | "parameter-preparation"
    | "studio-build";
  readonly priority: "ordinary" | "terminal";
  readonly severity: "information" | "warning" | "error";
  readonly occurrence: DiagnosticOccurrence;
  readonly duration: DiagnosticDurationBucket;
  readonly context: DiagnosticContext<Alias>;
  readonly correlation: Alias;
  readonly nodePseudonym: DiagnosticNodePseudonym;
  readonly result: Result;
  readonly messageTemplate: DiagnosticMessageTemplateId;
  readonly protectedDetail: DiagnosticProtectedDetail;
}

type DiagnosticEventV1<Alias = DiagnosticLocalAlias> =
  | (DiagnosticEventBaseV1<Alias, DiagnosticRequestResult> & Readonly<{
      readonly event: "request-lifecycle";
      readonly operation: "request";
      readonly result: DiagnosticRequestResult;
      readonly detail: DiagnosticRequestDetailV1;
    }>)
  | (DiagnosticEventBaseV1<Alias, DiagnosticStreamResult> & Readonly<{
      readonly event: "stream-lifecycle";
      readonly operation: "stream";
      readonly result: DiagnosticStreamResult;
      readonly detail: DiagnosticStreamDetailV1;
    }>)
  | (DiagnosticEventBaseV1<Alias, "accepted" | "rejected"> & Readonly<{
      readonly event: "parameter-preparation";
      readonly operation: "parameter-preparation";
      readonly result: "accepted" | "rejected";
      readonly detail: DiagnosticParameterDetailV1;
    }>)
  | (DiagnosticEventBaseV1<Alias, "resolved" | "unavailable" | "invalid"> & Readonly<{
      readonly event: "studio-build-identity";
      readonly operation: "studio-build";
      readonly result: "resolved" | "unavailable" | "invalid";
      readonly detail: DiagnosticBuildDetailV1;
    }>);
```

The intersections above describe key sets, not construction order: the runtime
constructor always emits all base keys in the base order, followed by `detail`.
The implementation exports no caller-usable event constructor.

For every known context, `contextEpoch.namespace` is exactly `context`.
Correlation namespace is exactly `request`, `stream`, `parameter-result`, or
`build-result` for the corresponding union member. The manifest preserves that
namespace while adding its prospective export `scope`. Any other alias/event
combination is invalid even if its ordinal is in range.

The result, priority, severity, and message ID are derived exactly as follows:

- request `result` follows the table in section 5.2; priority is `terminal`
  exactly when phase is `terminal`; severity is `information` for `pending`,
  `completed`, and `cancelled-proven`, `warning` for `partial`, `cancelled`, and
  `outcome-unverified`, and `error` for `failed` and `outcome-unknown`;
- stream `result` follows the table in section 5.2; priority is `terminal` for
  `detached-unconfirmed`, `closed`, or `failed`; severity is `error` for
  `failed`, `warning` for `retrying-with-gap`, `paused-local`,
  `cleanup-unconfirmed`, and `closed-with-gap`, and `information` otherwise;
- parameter priority is always `terminal`; accepted is `information` and
  rejected is `warning`; and
- build priority is always `terminal`; invalid is `error`, unavailable is
  `warning`, resolved with `releaseEvidenceComplete: false` is `warning`, and
  resolved with it true is `information`.

Severity is therefore derived from `(event, result, approved detail)`, never
from caller input. Message ID is the fixed `${event}:${result}` catalog member;
the two resolved-build severities intentionally share one message ID.

### 5.5 Exact structural observation inputs

The authority receives one of these exact plain records. The metadata unions
are validated before their canonical instant is discarded or duration bucketed.

```ts
type DiagnosticOccurrenceInput =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{ readonly state: "known"; readonly instant: IsoInstant }>;

type DiagnosticDurationInput =
  | Readonly<{ readonly state: "unavailable" }>
  | Readonly<{ readonly state: "known"; readonly milliseconds: number }>;

interface RequestDiagnosticInput {
  readonly coordinator: RequestSettlementCoordinator;
  readonly lease: RequestOwnerLease;
  readonly context: ContextSnapshot;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

interface StreamDiagnosticInput {
  readonly coordinator: StreamOwnershipCoordinator;
  readonly lease: StreamLease;
  readonly context: ContextSnapshot;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

interface ParameterDiagnosticInput {
  readonly authority: PreparedParameterAuthority;
  readonly result: ParameterPreparationResult;
  readonly context: ContextSnapshot | null;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}

interface StudioBuildDiagnosticInput {
  readonly resolution: StudioBuildIdentityResolution;
  readonly occurrence: DiagnosticOccurrenceInput;
  readonly duration: DiagnosticDurationInput;
}
```

For a parameter result whose private provenance records a captured context,
`context` must be that exact object regardless of the final outcome reason,
including an in-flight preparation later revoked as `invalid-context`. It must
be `null` exactly when private provenance records no capture, including an
initial invalid context or disposal before capture. Any object/null or object-
identity mismatch rejects. Studio build input contains no context field.
Missing, extra, symbol, non-enumerable, or accessor properties reject under
section 6. Input data-property insertion order is irrelevant.

## 6. Authenticity and hostile-input rules

### 6.1 Source authenticity

R03.4 adds narrow private provenance checks without weakening the existing
public APIs:

- authentic request and stream coordinators are tracked by object identity;
- owner/stream leases are validated by the coordinator that minted them;
- request/stream context must be an authentic `ContextSnapshot` matching the
  coordinator's exact capture proof; parameter context must match the privately
  registered preparation capture or remain explicitly unavailable;
- parameter authorities and every preparation result are privately registered;
- Studio build identities/resolution results are privately registered; and
- diagnostic authorities and their preview results are authority-minted.

Request/stream modules capture their original class `snapshot` method in a
module-private constant after class definition. The diagnostic inspection seam
first checks private instance membership and exact base prototype, then invokes
that captured intrinsic with `Reflect.apply` and the authentic receiver. It
never reads or dispatches `coordinator.snapshot` dynamically. An own-property
override, subclass, `Reflect.construct` alternate prototype, proxy wrapper, or
later prototype-method replacement therefore cannot supply diagnostic truth.
These inspection helpers are package-internal and absent from the application
root export.

Weak-set/map membership is checked before reflection or method invocation.
TypeScript brands, property copying, prototype forgery, proxies around an
authentic target, same-value hashes, same structural context, and `as` casts do
not confer authenticity. The projection consumes one coherent source snapshot;
it does not read the same hostile/provider object twice.

The new provenance checks are observation-only. They do not authorize a
request, create a dispatch receipt, expose a parameter snapshot, extend a lease,
settle a transition, release capacity, or affect coordinator results.

### 6.2 Structural ingress

Authority limits and optional occurrence/duration descriptors are exact plain
records with an `Object.prototype` or null prototype, the exact documented own
enumerable string-keyed data properties, and no symbol/non-enumerable/accessor
properties. Count/byte/limit values are bounded safe integers. Duration is a
finite non-negative number no greater than `Number.MAX_SAFE_INTEGER` and is
bucketed before retention. Unknown keys and coercion are rejected.

All reflection and source access is guarded. A throwing getter, proxy trap,
method, iterator, `toJSON`, `toString`, or symbol hook cannot inject output. A
reflection failure returns a fixed rejection such as `invalid-source` or
`invalid-diagnostic-options`; the returned object never includes the exception,
field value, source object, or stringified input.

Hostile proxies may execute traps during the minimum reflection needed to
reject them, and a malicious non-terminating trap cannot be made safe in pure
JavaScript. Future adapters must parse untrusted bytes into bounded inert data
before calling application APIs.

### 6.3 Output isolation

Every accepted event and manifest is constructed field by field, detached from
the caller, recursively frozen, and JSON-safe without invoking source hooks.
Repeated reads return immutable snapshots rather than a live array. Mutation of
the source, returned event, returned ledger snapshot, or manifest cannot change
authority state or another result.

The package root exports no generic redactor, serializer, logger, arbitrary
event constructor, raw-event accessor, raw-detail accessor, or bare
arbitrary-string safe-message attester.

## 7. Exact bucket contracts

Buckets are semantic values, not display strings. Duration accepts a finite
non-negative number no greater than `Number.MAX_SAFE_INTEGER` and uses
continuous half-open ranges. Counts and approximate bytes require non-negative
safe integers. Negative, non-finite, unsafe, and fractional count/byte inputs
reject rather than falling into a bucket.

### 7.1 Duration in milliseconds

| Bucket | Exact range |
|---|---:|
| `unavailable` | no reviewed duration supplied |
| `under-1-ms` | `0 <= value < 1` |
| `1-9-ms` | `1 <= value < 10` |
| `10-49-ms` | `10 <= value < 50` |
| `50-99-ms` | `50 <= value < 100` |
| `100-249-ms` | `100 <= value < 250` |
| `250-499-ms` | `250 <= value < 500` |
| `500-999-ms` | `500 <= value < 1,000` |
| `1-4-seconds` | `1,000 <= value < 5,000` |
| `5-29-seconds` | `5,000 <= value < 30,000` |
| `30-seconds-or-more` | `value >= 30,000` |

R03.4 has no timer and does not derive duration from occurrence instants. A
duration is accepted only through the exact structural observation input and
is bucketed before retention.

### 7.2 Counts

| Bucket | Exact range |
|---|---:|
| `unavailable` | source does not observe the count |
| `zero` | `0` |
| `one` | `1` |
| `2-9` | `2..9` |
| `10-99` | `10..99` |
| `100-999` | `100..999` |
| `1k-9k` | `1,000..9,999` |
| `10k-or-more` | `>= 10,000` |

### 7.3 Approximate bytes

| Bucket | Exact range |
|---|---:|
| `unavailable` | source does not observe the value |
| `zero` | `0` |
| `under-1-kib` | `1..1,023` |
| `1-15-kib` | `1,024..16,383` |
| `16-255-kib` | `16,384..262,143` |
| `256-kib-under-1-mib` | `262,144..1,048,575` |
| `1-15-mib` | `1,048,576..16,777,215` |
| `16-mib-or-more` | `>= 16,777,216` |

Changing a boundary, name, input unit, inclusivity rule, or unavailable meaning
requires a diagnostic-policy revision bump and new goldens.

## 8. Correlation and linkability

### 8.1 Session-local aliases

The authority maintains separate monotonic namespaces for request, stream,
parameter-result, build-result, and context objects. An alias is assigned on
first accepted use of an authentic object and remains stable only within that
authority. The mapping key is object identity, never an ID string, structural
key, revision, fingerprint, digest, endpoint, or content hash.

Aliases are opaque branded values. Their textual debug representation, if one
is package-visible at all, is a fixed namespace plus positive local ordinal.
Callers cannot select, parse, or use an alias as an operation capability.
Validation and canonical sizing finish before a new alias ordinal is consumed,
so invalid input cannot create alias gaps or probe identity state.

Context aliases follow the authentic context object. Two different authentic
objects with equal structural values do not share an alias unless a future
explicit context-epoch authority proves they are the same capture. Two events
using the exact same captured object do share one local alias.

Node pseudonym remains:

```text
unavailable / keyed-session-service-unavailable
```

R03.4 performs no unkeyed hash fallback. A future implementation must use a
rotating keyed per-session service, destroy its key on disposal, and pass a
separate threat review before the policy may change.

### 8.2 Export-scope re-aliasing

Manifest preview never serializes a session alias. Each successful preview
allocates one fresh authority-local export-scope ordinal and builds new alias
names by namespace and first appearance in the selected event sequence. The
export-scope ordinal participates in every exported alias so two previews from
the same authority do not reuse a value. It is sequencing metadata, not a
stable source ID.

The preview is deterministic for the atomic retained ledger snapshot and the
allocated export-scope ordinal: the same pair produces the same tree and UTF-8
JSON bytes. A later preview from that authority intentionally receives a new
scope and therefore different aliases. A separate authority may reuse the same
ordinal spelling; aliases are meaningful only inside their enclosing authority
snapshot or manifest, and equal spellings across trees never prove equal source
subjects. Re-aliasing removes a direct stable join key but does not claim
anonymity or resistance to inference from event order/content. Stronger cross-
session unlinkability requires a future keyed/random service. The scope ordinal
is consumed only after the complete candidate manifest validates and fits its
bounds.

Events in a manifest are re-numbered from one in retained order. Original
session sequence numbers and exact occurrence instants are omitted. This
preserves within-preview causality without carrying a direct stable join key to
the live ledger or another preview.

## 9. Bounded diagnostic authority

The package-public application API is exactly:

```ts
interface DiagnosticAuthorityLimits {
  readonly eventCapacity: number;
  readonly retainedByteCapacity: number;
}

type DiagnosticAuthorityCreation =
  | Readonly<{
      readonly authority: DiagnosticAuthority;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason: "invalid-diagnostic-options";
    }>;

interface DiagnosticAuthority {
  readonly recordRequest: (
    input: RequestDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordStream: (
    input: StreamDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordParameter: (
    input: ParameterDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly recordStudioBuild: (
    input: StudioBuildDiagnosticInput,
  ) => DiagnosticRecordResult;
  readonly snapshot: () => DiagnosticAuthoritySnapshot;
  readonly previewManifest: () => DiagnosticManifestPreviewResult;
  readonly dispose: () => DiagnosticDisposeResult;
}

declare function createDiagnosticAuthority(
  limits?: DiagnosticAuthorityLimits,
): DiagnosticAuthorityCreation;
```

No other record/log/redact/serialize method exists. Omitting `limits` selects
both defaults. When supplied, it must be an exact inert record containing both
properties in any insertion order. `eventCapacity` is a safe integer from 32
through 10,000 inclusive. `retainedByteCapacity` is a safe integer from 128 KiB
through 16 MiB inclusive. The fixed reserve cannot be configured.

The package-public administrative records are exactly:

```ts
interface DiagnosticAuthoritySnapshot {
  readonly eventSchemaRevision: "defrastudio-diagnostic-event-v1";
  readonly policyRevision: "defrastudio-diagnostic-policy-v1";
  readonly disposed: boolean;
  readonly acceptedEventCount: number;
  readonly retainedCanonicalBytes: number;
  readonly capacityLoss: DiagnosticCapacityLossV1;
  readonly terminalReserve: Readonly<{
    readonly eventSlotsRemain: boolean;
    readonly bytesRemain: boolean;
  }>;
  readonly partial: boolean;
}

interface DiagnosticDisposeResult {
  readonly alreadyDisposed: boolean;
  readonly releasedEvents: DiagnosticCountBucket;
  readonly releasedCanonicalBytes: DiagnosticByteBucket;
}

type DiagnosticManifestPreviewResult =
  | Readonly<{
      readonly canonicalByteLength: number;
      readonly manifest: DiagnosticManifestV1;
      readonly ok: true;
    }>
  | Readonly<{
      readonly ok: false;
      readonly reason:
        | "authority-disposed"
        | "export-scope-exhausted";
    }>;
```

`DiagnosticSaturatingCountV1` and `DiagnosticCapacityLossV1` are the safe
domain DTOs from section 5.4; the application snapshot reuses rather than owns
their meaning. Snapshot exposes no event array, alias table/scope, source object, rejected
input, or raw serializer. `partial` is true exactly when a capacity-loss counter
is non-zero or saturated. While live, `terminalReserve.eventSlotsRemain` is
true exactly when
`eventCapacity - acceptedEventCount >= 32`, and
`terminalReserve.bytesRemain` is true exactly when
`retainedByteCapacity - retainedCanonicalBytes >= 131072`. Both are false
after disposal. These booleans report whether the complete protected reserve
remains intact; they do not assert that any particular terminal candidate will
fit. Disposal clears retained events, exact totals,
counters, and alias maps after deriving the two release buckets; a repeated
dispose reports `alreadyDisposed: true` with both release buckets `zero`.

### 9.1 Capacity policy

The exact hard ceilings are:

| Budget | Default | Hard maximum |
|---|---:|---:|
| Accepted events | 2,000 | 10,000 |
| Canonical retained bytes | 2 MiB | 16 MiB |
| One canonical event | 4 KiB | 4 KiB |
| Session alias records | 4,000 | 20,000 |
| Terminal reserve | 32 events / 128 KiB | 32 events / 128 KiB |

Callers may lower total event/byte limits but cannot raise a hard maximum,
change the per-event ceiling, or shrink the fixed terminal reserve below the
space available under their selected totals. A configured total smaller than
the reserve is invalid. The default policy is used when no exact options record
is supplied.

Every event requires at most one known-context alias and one source-correlation
alias, so the fixed alias ceiling is twice the corresponding event ceiling.
Callers do not configure it independently. Preview-scope and counter ordinals
are positive safe integers and fail closed rather than wrap at
`Number.MAX_SAFE_INTEGER`.

The authority uses a private deterministic canonical JSON encoder over the
already constructed closed event tree to count UTF-8 bytes. It is not exported
as a generic serializer and never receives raw source input. Byte accounting
includes the complete retained event representation and excludes only the
outer ledger-array punctuation, which is never retained as state.

The private encoder emits no whitespace, emits record keys in the exact order
specified by section 5.4/10.2, preserves array order, uses ECMAScript JSON
escaping/finite-number spelling, preserves well-formed Unicode without
normalization, and counts the UTF-8 bytes of that compact form. None of the
closed DTOs contains `undefined`, negative zero, a non-finite number, bigint,
symbol, function, accessor, custom prototype, cycle, or `toJSON` hook. Event and
manifest goldens assert both the exact compact string and byte count through a
test-only internal helper; production exports expose only typed trees and byte
counts, not a generic encoder.

### 9.2 Admission order

For every attempted record:

1. verify authority is live;
2. capture and validate the exact outer structural input record through guarded
   reflection, without mutating authority state;
3. verify authentic coordinator/lease/result/context provenance before reading
   or calling anything on those supplied source objects;
4. obtain one coherent source snapshot through the owning source;
5. project only the reviewed fields;
6. validate the exact event union and catalog mapping;
7. calculate the prospective sequence and aliases without committing them;
8. construct, recursively detach/freeze, and canonically size the complete
   candidate, enforcing the 4 KiB event ceiling;
9. enforce ordinary versus terminal capacity/reserve policy; then
10. atomically commit the prospective aliases/sequence and retain the final
   event.

A rejection in steps 1 through 8 cannot consume a sequence, alias, event slot,
retained byte, counter, or any other authority state. In particular, invalid,
inauthentic, malformed, and oversize attempts return only their fixed rejection
result and are not counted. A completely valid candidate dropped by step 9 is
the sole exception: it increments exactly one matching capacity-loss counter
but consumes no sequence, alias, event slot, retained byte, or other authority
state. The authority reserves for the exact complete final size before
mutation. Synchronous JavaScript admission is the ordering authority;
timestamps never decide order.

Ordinary events cannot consume the last 32 slots or 128 KiB. Terminal events
may consume that reserve. Once either total hard limit is exhausted, later
events are dropped; accepted events are never evicted or overwritten. A
terminal classification is derived only from the exact state projection:
terminal request phase, closed/failed/detached-unconfirmed stream state,
settled parameter result, and settled build result. A caller cannot label an
event terminal to bypass capacity.

Capacity classification is mutually exclusive and uses this exact precedence:

1. an ordinary candidate that would enter either terminal reserve is dropped
   as `terminal-reserve-protected`, even if it would also exceed a total;
2. otherwise, a candidate that would exceed the selected total event capacity
   is dropped as `event-capacity-exhausted`;
3. otherwise, a candidate that would exceed the selected retained-byte
   capacity is dropped as `byte-capacity-exhausted`; and
4. otherwise it is retained.

Exactly one corresponding loss counter increments for a dropped candidate.
The fixed record-result union is:

```ts
type DiagnosticRecordResult =
  | Readonly<{
      readonly disposition: "retained";
      readonly event: DiagnosticEventV1;
      readonly ok: true;
    }>
  | Readonly<{
      readonly disposition: "rejected";
      readonly ok: false;
      readonly reason:
        | "authority-disposed"
        | "invalid-diagnostic-input"
        | "invalid-source"
        | "event-too-large"
        | "sequence-exhausted"
        | "alias-capacity-exhausted";
    }>
  | Readonly<{
      readonly disposition: "dropped";
      readonly ok: false;
      readonly reason:
        | "terminal-reserve-protected"
        | "event-capacity-exhausted"
        | "byte-capacity-exhausted";
    }>;
```

All result records have the written key set and insertion order. A rejected or
dropped result carries no candidate event, alias, counter snapshot, source
field, arbitrary message, or nested error.

### 9.3 Counters and gaps

The authority keeps saturating non-negative safe-integer counters for:

- ordinary events blocked by the terminal reserve;
- events blocked by total event capacity;
- events blocked by total byte capacity.

These event-count counters change only after an authentic event candidate has
passed complete schema validation and sizing. Counters have fixed labels and
never include a byte total, error, source value, event, identifier, or arbitrary
reason. Malformed/inauthentic/oversize
rejection is visible only in the fixed return value and leaves no counter.
Capacity loss does not recursively create a diagnostic event. Saturation is
reported as `saturated: true`; wraparound is forbidden. If a selected capacity
counter already equals `Number.MAX_SAFE_INTEGER`, it stays there. Capacity
checking still uses live retained event/byte totals and cannot wrap.

The ledger snapshot reports accepted-event count, retained canonical bytes,
each fixed capacity-loss counter, whether terminal reserve remains, and
disposed state. It does not report aliases, event content, exact protected-content sizes, pending
provider state, or a claim of completeness. Any non-zero capacity-loss counter
makes the manifest explicitly partial.

### 9.4 Disposal

Disposal is idempotent. It permanently closes admission and preview, clears
retained events and counters, releases strong references used by alias maps,
rotates/drops alias state and future key material, and returns only fixed count/
bucket summaries. Asynchronous continuation cannot resurrect a disposed
authority. R03.4 creates no background work, so disposal waits on nothing.

## 10. Deterministic manifest preview

### 10.1 Eligibility and side-effect boundary

Only a live diagnostic authority can preview its own retained events. A copied
ledger array, arbitrary event list, previous manifest, or caller-built record
is not accepted. Preview reads one atomic immutable ledger snapshot.

Preview is pure except for allocating a fresh local export scope after all
other validation succeeds. Truncation is computed and reported only inside the
returned manifest; it does not mutate an authority counter. Preview performs no
clipboard, file, storage, network,
analytics, telemetry, console, or UI action. Future Copy and Export commands
must both show and use this exact safe preview; neither may bypass it with a raw
ledger dump.

### 10.2 Exact manifest tree

A successful manifest has exactly these top-level keys:

```text
manifestRevision
eventSchemaRevision
policyRevision
messageCatalogRevision
source
scope
occurrence
summary
privacy
transforms
events
```

Their meanings are:

- `manifestRevision`: literal `defrastudio-diagnostic-manifest-v1`;
- `eventSchemaRevision`, `policyRevision`, and `messageCatalogRevision`: the
  exact revisions in section 2;
- `source`: product literal `defrastudio` and literal evidence strength
  `self-reported` only;
- `scope`: fresh non-stable export-scope ordinal and literal
  `correlation: "re-aliased"`;
- `occurrence`: literal `{ state: "unavailable" }` because R03.4 has no clock;
- `summary`: exact retained, included, truncated, gapped-event, and three
  mutually exclusive capacity-loss counts plus saturation/partial/gapped
  booleans; malformed, inauthentic, and oversize attempts are intentionally
  absent because they consume no authority state;
- `privacy`: literal policy posture including `safe-default-only`,
  `absoluteSecretsIncluded: false`, `protectedContentIncluded: false`,
  `rawDetailIncluded: false`, `plainDigestsIncluded: false`,
  `stableIdentifiersIncluded: false`, and `exactOccurrencesIncluded: false`;
- `transforms`: a fixed ordered tuple naming `schema-projection`,
  `numeric-bucketing`, `catalog-message-id`, `correlation-realias`,
  `exact-occurrence-omission`, and `protected-content-omission`;
- `events`: retained-order `DiagnosticManifestEventV1` values, re-numbered and
  re-aliased for this scope.

The exact nested tree and key order are:

```ts
interface DiagnosticManifestV1 {
  readonly manifestRevision: "defrastudio-diagnostic-manifest-v1";
  readonly eventSchemaRevision: "defrastudio-diagnostic-event-v1";
  readonly policyRevision: "defrastudio-diagnostic-policy-v1";
  readonly messageCatalogRevision: "defrastudio-safe-message-catalog-v1";
  readonly source: Readonly<{
    readonly product: "defrastudio";
    readonly evidenceStrength: "self-reported";
  }>;
  readonly scope: Readonly<{
    readonly ordinal: number;
    readonly correlation: "re-aliased";
  }>;
  readonly occurrence: Readonly<{ readonly state: "unavailable" }>;
  readonly summary: Readonly<{
    readonly retainedEventCount: number;
    readonly includedEventCount: number;
    readonly truncatedEventCount: number;
    readonly gappedEventCount: number;
    readonly capacityDropped: DiagnosticCapacityLossV1;
    readonly saturated: boolean;
    readonly partial: boolean;
    readonly gapped: boolean;
  }>;
  readonly privacy: Readonly<{
    readonly posture: "safe-default-only";
    readonly absoluteSecretsIncluded: false;
    readonly protectedContentIncluded: false;
    readonly rawDetailIncluded: false;
    readonly plainDigestsIncluded: false;
    readonly stableIdentifiersIncluded: false;
    readonly exactOccurrencesIncluded: false;
  }>;
  readonly transforms: readonly [
    "schema-projection",
    "numeric-bucketing",
    "catalog-message-id",
    "correlation-realias",
    "exact-occurrence-omission",
    "protected-content-omission",
  ];
  readonly events: readonly DiagnosticEventV1<DiagnosticExportAlias>[];
}
```

Every nested counter retains the `value`, then `saturated` key order from
section 9. Manifest-event records use the exact section 5.4 base/detail key
order. A known context's export alias and the event correlation are
`DiagnosticExportAlias` records in `scope`, `namespace`, `ordinal` order. No
other manifest key or optional extension map exists.

Every manifest event contains exactly the safe common/event-specific fields in
section 5 except that:

- `sequence` becomes a one-based manifest ordinal;
- a known local context alias and every local correlation alias become export
  aliases, while an unavailable context remains unavailable;
- `occurrence` remains only `known-withheld` or `unavailable`;
- resolved message prose is absent and only the catalog ID remains; and
- no field omitted by the matrix can be reintroduced.

The exact final tree is recursively frozen and serializable with no `undefined`,
non-finite number, bigint, symbol, function, accessor, custom prototype, cycle,
or `toJSON` call. The authority returns the tree plus its deterministic
canonical UTF-8 byte length and no alternate/raw representation.

### 10.3 Bounds and manifest truth

The default preview includes all retained events that fit the application hard
manifest ceiling. R03.4 does not expose caller-selectable fields, raw modes, or
content filters. The manifest shares the ledger's 16 MiB and 10,000-event hard
ceilings; truncation accounts for manifest envelope and re-aliasing overhead
within those same limits. If an implementation cannot
include all retained events within the final tree limit, it retains the oldest
complete prefix, reports exact `truncatedEventCount`, and marks
`partial: true`; it never emits half an event or silently truncates a string.

Summary arithmetic is checked with safe integers.
`includedEventCount + truncatedEventCount === retainedEventCount`.
Capacity-loss counts describe valid candidate admission history and are not
added to retained count. Invalid, inauthentic, malformed, and oversize attempts
leave no history in the authority. Saturated counters remain marked; they are
never represented as exact totals. `gappedEventCount` counts included stream
events whose source snapshot has `gapped: true` or whose result is
`retrying-with-gap`/`closed-with-gap`. `gapped` is true when that count,
`truncatedEventCount`, or any capacity-loss counter is non-zero/saturated.
`saturated` is true exactly when at least one of the three nested
`capacityDropped` counters has `saturated: true`; manifest truncation has no
persistent saturating counter and does not affect that boolean.
`partial` is true when `gapped` is true or any included event has unavailable
context, unavailable protected detail/node pseudonym, or withheld/unavailable
occurrence. Consequently an otherwise empty, loss-free v1 manifest is the only
one that may report `partial: false`; this deliberate posture never strengthens
event truth.

The canonical tree and byte count are covered by checked-in exact goldens. A
manifest revision change is required before key sets/order, alias format,
transform meanings, summary arithmetic, or omission behavior changes.

## 11. Truth-preserving projection rules

Diagnostics are observations, never evidence upgrades:

1. `unknown`, `stale`, `unsupported`, `not-applicable`, untrusted, unavailable,
   partial, cancelled, suppressed, detached, gapped, dropped, rejected, and
   cleanup-unconfirmed states remain distinct where the source models them.
2. Absence of a field does not mean a negative fact. It means the policy omitted
   it or the source did not prove it, as stated by the schema.
3. A request that stopped waiting does not become cancelled remotely. A side-
   effect outcome unknown remains unknown.
4. A closed stream with any continuity gap does not become gap-free. Local
   cleanup proof does not become server cancellation.
5. Zero active parameter identities/bytes does not mean there is no pending
   digest provider work; pending state remains `unobserved`.
6. A resolved Studio build identity remains self-reported structure. It does not
   prove artifact authenticity, selected-node compatibility, or release
   approval.
7. A diagnostic correlation, template ID, event sequence, manifest, or preview
   is never an authorization, lease, receipt, cache key, release gate, command
   result, or eligibility decision.

Event recording may not call a coordinator transition, parameter release,
build resolver, adapter, retry, cancel, cleanup, dispatch, or persistence API.
Failure to record never changes the observed operation's result.

## 12. Explicit non-goals and deferrals

R03.4 does not implement or authorize:

- a generic string/object redactor, logger, serializer, arbitrary event, tags,
  breadcrumbs, or user-authored diagnostic prose;
- raw/protected-detail capture, retention, reveal, copy, export, encryption,
  access control, consent, or deletion workflow;
- API tokens, secrets, private keys, signer/vault material, or secret recovery
  in any diagnostic mode;
- a keyed node pseudonym, key generation/storage/rotation, or unkeyed fallback;
- wall/monotonic clocks, timers, performance observers, or automatic duration;
- browser, Node, filesystem, environment, Git, clipboard, download, storage,
  database, network, console, analytics, telemetry, tracing, or crash-reporting
  sinks;
- adapter normalization, endpoint calls, SSE/WASM/native integration, node
  control, command dispatch, transaction execution, or schema/policy tooling;
- background upload, opt-out analytics, or a merely disabled analytics branch;
- persisted ledgers, cross-session IDs, cross-preview aliases, shared global
  authorities, or import of an old manifest as live state;
- changes to the locked R01 Polar Aurora/Causal Aperture UI, assets, motion,
  typography, or responsive behavior; or
- R02 exact registry certification, R03.5 one-shot parameter consumption, or
  the R03.5 command gateway.

Future metadata adapters must capture provider records once into bounded inert
data before validation so getters/proxies cannot present non-atomic values.
Future adapter boundaries must map forged current-context shapes to controlled
rejections. R03.5 must replace the package-private retained parameter snapshot
store with an authority-validated one-shot consumption lease. Those follow-ups
remain independent of this diagnostic authority.

## 13. Evolution and compatibility policy

The schemas are closed. Parsers reject an unknown revision, unknown event,
unknown key, unknown enum, and extra property. No implementation may silently
reinterpret or best-effort parse another revision.

The corresponding revision must change for any addition, removal, rename,
bucket-boundary change, sensitivity reclassification, message reassignment,
correlation format/scope change, capacity semantic, manifest key/order,
projection-strength change, or new event source. Tests and goldens for the old
revision remain immutable. A future migration is explicit, one-way, bounded,
and cannot recover fields omitted by the old policy.

Relaxing an omission, adding a protected-detail channel, adding a node
pseudonym, or introducing a sink requires a new threat model and ADR, not only
a schema bump. Absolute secret prohibition cannot be relaxed by a policy or
manifest revision.

Internal R03 source types may grow without changing the diagnostic revision
only when the schema-first projection intentionally ignores the new fields and
tests prove they cannot appear in serialized output. Adding or changing a
projected meaning requires a revision bump.

## 14. A-010 acceptance and evidence mapping

Ledger A-010 must map these normative gates before implementation is marked
complete:

| A-010 gate | Required evidence |
|---|---|
| A10-01 Contract before source | ADR-0006, this contract, and the A-010 ledger entry predate production source changes |
| A10-02 Safe-message authority | Package root exposes no arbitrary-string diagnostic attester; every event uses an exhaustive catalog ID |
| A10-03 Sensitivity policy | Versioned exact matrix exists; absolute-secret rows have no override |
| A10-04 Protected-detail truth | v1's fixed `unavailable` marker never becomes empty-string ambiguity and exposes no retrieval handle; future `available` requires a revision and separate gate |
| A10-05 Closed event schema | Exact common envelope and four-event union reject extra fields and arbitrary text/tags |
| A10-06 Truth preservation | Partial/unknown/stale/cancelled/suppressed/dropped/gapped states never map to completed/gap-free truth |
| A10-07 Identity separation | Source IDs/digests, local aliases, export aliases, and authorization capabilities are runtime-distinct |
| A10-08 Exact buckets | Every boundary, below/at/above case, invalid number, and unavailable state passes golden/property coverage |
| A10-09 Deterministic manifest | Fixed tree, field order, re-aliasing, transforms, arithmetic, bounds, and canonical bytes match exact goldens |
| A10-10 Controlled rejection | Runtime-forged sources and invalid structural inputs return fixed non-echoing reasons; authentic coordinator inspection uses captured intrinsic readers rather than dynamic method dispatch |
| A10-11 Hostile shapes | Accessors, proxies, own-method overrides, subclasses/alternate prototypes, prototype-method replacement, symbols, extras, cycles, deep/wide objects, `toJSON`, coercion hooks, controls, and bidi secret sentinels cannot enter output |
| A10-12 Privacy corpus | Tokens, headers, cookies, keys, seeds, DIDs, endpoints, queries, values, policies, errors, stacks, paths, fingerprints, and their plain digests are absent from every serialized event/manifest/snapshot/result |
| A10-13 Output isolation | Events, snapshots, counters, and manifests are detached, recursively frozen, alias-safe, and stable under source/result mutation |
| A10-14 Export quarantine | Package roots expose no generic redactor/logger/serializer/raw accessor/arbitrary event constructor/bare safe-message attester |
| A10-15 Source-only boundary | No platform, sink, persistence, analytics, telemetry, adapter, UI, node, or command code/dependency enters the slice |
| A10-16 Verification gates | Exact goldens, focused tests, format/lint/typecheck/content checks, and full aggregate all pass |
| A10-17 Independent audit | At least one fresh independent contract/API/security audit is clean after every correction and replay |
| A10-18 Sequencing truth | R03.5 remains next; one-shot parameter consumption and future adapter/metadata hardening stay explicitly assigned |
| A10-19 Evolution | Taxonomy, schema, message, bucket, sensitivity, correlation, bound, or manifest changes require the documented revision and fixture update |

Required automated coverage includes exhaustive event/result mappings;
authentic/cross-authority/released/disposed provenance; exact capacity and
reserve boundaries; drop-counter saturation; export-scope re-aliasing;
manifest partial arithmetic; repeated preview/disposal; all bucket edges;
catalog exhaustiveness; compile-time rejection of arbitrary events/messages;
known/unavailable context cases; and a bounded adversarial privacy corpus. The
corpus must search all own keys
and serialized values, including Unicode escape and bidi variants, and must
also prove that plain SHA-256 values of its sentinels do not appear.

Browser, screenshot, keyboard, screen-reader, responsive, and visual checks are
not applicable to this source-only slice. The locked R01 rendered and R02 exact-
install gates remain separate. Before production source work, this exact ADR,
contract, threat model, and A-010 ledger must receive a fresh independent clean
contract/security audit with no unresolved P0/P1. After implementation and
correction, the final focused tests, complete repository aggregate, evidence
ledger, and a separate fresh clean implementation audit are mandatory before
the focused R03.4 commit.
