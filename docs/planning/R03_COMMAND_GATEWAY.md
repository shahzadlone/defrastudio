# R03.5 source-only command gateway and adapter-preparation authority

> Status: normative frozen contract; source-only implementation complete.
> This contract, ADR-0007, the R03.5 threat-model update, and A-011 passed fresh
> independent feasibility/API, security, and contract/API audits on 2026-08-04
> with no unresolved P0, P1, or correction-required P2 finding. The bounded
> source implementation completed its exact-tree A-011 exit gate on 2026-08-08.
> This document authorizes no
> adapter, node, network, filesystem, process, keyring, storage, timer,
> diagnostic-schema, UI, or production-style change.

## 1. Purpose

R03.5 creates the one application authority through which every non-read
operation must pass. It closes two open safety boundaries:

1. an admitted request hash is correlation metadata, not authority to dispatch;
   the exact retained R03.3 parameter snapshot must move through a one-shot
   command-bound lease; and
2. at the pre-R03.5 baseline, the R03.2 request coordinator accepted side-effect
   request specs directly, so a caller could bypass risk review unless side-
   effect admission was restricted to an authentic gateway grant.

The strongest claim of this source-only slice is deliberately narrow:

> A stale, forged, unreviewed, caller-reclassified, replayed, wrong-authority,
> wrong-capability, or wrong-context command cannot produce a second adapter-
> preparation lease. A valid acknowledgement can seal the exact normalized
> application intent inside one opaque, non-dispatchable lease. R03.5 cannot
> materialize a wire request, mark a request dispatched, yield executable
> parameters, accept a terminal observation, or perform an external effect.

DefraDB remains authoritative for command behavior, DAC/NAC applicability and
authorization, transaction behavior, and returned postconditions. The gateway
enforces Studio eligibility and review; it does not predict server permission.

## 2. Revisions and ownership

R03.5 introduces independent revisions so catalog, review, preparation-lease,
and preparation-receipt changes cannot drift silently:

| Meaning | Revision |
|---|---|
| Command definition/catalog | `defrastudio-command-catalog-v1` |
| Application intent schema | `defrastudio-command-intent-v1` |
| Current-publication parameter binding | `defrastudio-command-parameter-binding-v1` |
| Capability-decision snapshot | `defrastudio-command-capability-snapshot-v1` |
| Review projection | `defrastudio-command-review-v1` |
| Adapter-preparation lease | `defrastudio-command-adapter-preparation-v1` |
| Local preparation receipt | `defrastudio-command-preparation-receipt-v1` |

Ownership is exact:

```text
@defrastudio/domain
  closed command meanings, risk facets, boundary/retry/reversibility/
  confirmation and preparation-state vocabularies, immutable review and
  preparation-receipt DTOs

@defrastudio/application
  fixed catalog, family validators/classifiers, current-context authority,
  deployment-policy and capability-decision authorities, bounded command
  gateway, current-publication parameter binding, acknowledgement, one-shot
  parameter sealing, non-read request grant, preparation-receipt reduction,
  cancellation and disposal

future adapter integration
  one-shot materialization of the sealed application intent, exact GraphQL/
  HTTP/WASM/companion request construction, redacted wire preview, preview-to-
  execution binding, final wire acknowledgement, one execution claim
  immediately before I/O, protocol decoding, typed observation issuance and
  postcondition evidence

future infrastructure/UI
  clocks, persistence, protected receipt detail, copy/export, browser gestures,
  typed phrase surfaces, companion transport, nodes and every actual side effect
```

Domain and application production code import no React, browser, Node, HTTP,
GraphQL, SSE, WebSocket, WASM, filesystem, process, keyring, storage, clipboard,
download, timer, clock, console, analytics, telemetry, or adapter implementation.
No new dependency or workspace is part of R03.5.

## 3. Terms

### 3.1 Studio eligibility is not authorization

**Studio eligibility** means that the selected runtime, local safety policy,
current context, command capability evidence, and command-specific preconditions
permit the application to create an adapter-preparation lease. It is a local
guard.

**DefraDB authorization** is the server or ACP authority's decision for the
actual actor and operation. R03.5 never converts capability support,
authentication, an identified actor, NAC administrator status, a confirmation,
or a receipt into a positive authorization claim. Local eligibility permits only
creation of an adapter-preparation lease, not a dispatch instruction.

### 3.2 Review acknowledgement is not human-presence proof

An R03.5 acknowledgement proves only that the trusted presentation composition
recorded the exact required acknowledgement for the exact review. Source-only
JavaScript cannot prove that a human saw, understood, or physically entered it.
User-presence, reauthentication, operating-system confirmation, and native
companion ceremonies remain separate presentation/control-plane gates.

### 3.3 Prepared, materialized, claimed, and externally attempted are distinct

- **adapter-preparation-ready**: application-intent review and acknowledgement
  passed, and the exact parameter snapshot plus a future non-read admission
  grant are sealed inside an opaque lease;
- **wire-materialized**: a future trusted adapter encoder consumed that lease,
  retained one sealed executable request, and returned its exact redacted wire
  preview without marking the R03.2 request dispatched;
- **claimed**: after final wire acknowledgement, a future one-shot execution
  lease marked the R03.2 request dispatched immediately before making the sealed
  request available to its trusted executor; and
- **externally attempted**: a future adapter actually attempted network, node,
  process, filesystem, key, or provider work.

R03.5 proves only the first local fact. It deliberately exports no materialize
or execution-claim operation. The later adapter contract must prove the next
two transitions in that order. If an adapter claims execution and crashes
before I/O, `outcome-unknown` is conservative. Executing before the execution
claim is forbidden.

### 3.4 Receipt is evidence, not a capability

A receipt is a bounded immutable statement about one authentic gateway attempt.
It is not an authorization token, request lease, idempotency key, cancellation
receipt, retry permission, diagnostic event, or proof that a user understood a
review.

## 4. Fixed v1 command catalog

### 4.1 Catalog rule

The gateway accepts a command key and resolves it through one internal,
revisioned, immutable registry. A caller never supplies a command definition or
per-attempt safety metadata. There is no package-root generic command-definition
constructor, registry extension hook, metadata override, or arbitrary handler
registration API.

Adding a command is a source change requiring:

- a fixed catalog entry;
- an exact inert parameter schema;
- a pure family validator/classifier;
- a capability ID and runtime matrix;
- baseline and parameter-escalated risk tests;
- a review projection and receipt policy;
- CLI-parity and preservation-manifest reconciliation; and
- renewed A-011 focused and independent review.

An unlisted DefraDB/companion command is unavailable, not implicitly mapped to a
generic mutation. The catalog foundation does not claim any CLI-parity row is
shipped because R03.5 has no adapter or product workflow.

### 4.2 Representative catalog entries

Version 1 covers a deliberately small cross-boundary proof set. These are
application intents, not wire requests and not shipped workflows:

| Command key | Intent shape | Boundary | Baseline facets | Context/precondition highlights |
|---|---|---|---|---|
| `defradb.document.update-one` | exact collection-version ID, DocID and non-empty update object | DefraDB transactional | mutation | selected schema/version must match; identified or anonymous actor remains subject to server DAC |
| `defradb.transaction.commit` | exact bound transaction ID | DefraDB transactional | mutation, consequential, irreversible | bound read-write transaction, proved server binding and exact ID match |
| `defradb.collection.truncate` | exact selected collection-version ID | DefraDB immediate/nontransactional | mutation, destructive, irreversible | selected version match; no transaction may imply rollback |
| `defradb.nac.admin.add` | exact direct actor DID and literal `admin` relation | DefraDB immediate/nontransactional | mutation, consequential, authority-changing | identified acting actor and credential; target `*` is categorically rejected |
| `companion.node.stop-graceful` | exact local profile key | companion process/filesystem/keyring | mutation, consequential, privileged-host | local-companion runtime and exact current profile match |
| `companion.node.kill-force` | exact local profile key | companion process/filesystem/keyring | mutation, consequential, destructive, privileged-host | separate critical intent; never emitted by graceful-stop timeout |
| `companion.keyring.secret-reveal` | opaque key handle and reveal/export purpose | companion process/filesystem/keyring | consequential, secret, privileged-host, destructive-read | local-companion runtime; protected result and critical ceremony |

The rest of each v1 definition is locked below. `remote` means all four current
Studio runtime modes, with browser-WASM still blocked unless its exact command
capability is supported. `companion` means `local-companion` only. Every retry
is manual or never; none authorizes automatic replay.

The exact normalized runtime tuples are `remote = ["embedded-same-origin",
"hosted-direct", "browser-wasm", "local-companion"]` and `companion =
["local-companion"]`, in existing domain `runtimeModes` order.

| Command key | Operation ID | Capability | Runtime | Request class | Reversibility | Idempotency | Retry | Concurrency | Confirmation / ceremony | Postcondition |
|---|---|---|---|---|---|---|---|---|---|---|
| `defradb.document.update-one` | `document-update-one` | `document-update` | remote | mutation | conditionally-reversible | non-idempotent | manual after verification | exact document | routine mutation / review action | authoritative normalized result sufficient |
| `defradb.transaction.commit` | `transaction-commit` | `transaction-commit` | remote | transaction-control | irreversible | unknown | manual after verification | exact bound transaction | irreversible / explicit acknowledgement | exact transaction-close proof required |
| `defradb.collection.truncate` | `collection-truncate` | `collection-truncate` | remote | destructive | irreversible | unknown | manual after verification | selected collection version | irreversible / typed critical | collection-truncate postcondition required |
| `defradb.nac.admin.add` | `nac-admin-add` | `nac-admin-add` | remote | authority-write | reversible | idempotent | manual after verification | current node authority | authority-changing / explicit acknowledgement | relationship-add postcondition required |
| `companion.node.stop-graceful` | `node-stop-graceful` | `node-stop-graceful` | companion | mutation | conditionally-reversible | unknown | manual after verification | local node profile | consequential / explicit acknowledgement | exact process-stopped proof required |
| `companion.node.kill-force` | `node-kill-force` | `node-kill-force` | companion | destructive | conditionally-reversible | unknown | manual after verification | local node profile | destructive / typed critical | exact process-absent proof required |
| `companion.keyring.secret-reveal` | `keyring-secret-reveal` | `keyring-secret-reveal` | companion | destructive | irreversible | unknown | never | opaque key handle | secret / typed critical | protected result receipt required |

### 4.3 Closed metadata vocabularies and v1 golden

The following tuple order is normative wherever values are sorted, serialized,
compared, or emitted in a golden. None is an open string union:

```text
CommandReadWriteClass
  ["write", "sensitive-read"]

SideEffectBoundary
  ["defradb-transactional", "defradb-immediate",
   "local-acp-immediate", "sourcehub-transaction", "p2p-distributed",
   "companion-host", "external-provider"]

RiskFacet
  ["mutation", "consequential", "destructive", "irreversible",
   "authority-changing", "secret", "privileged-host", "destructive-read"]

ConfirmationClass, weakest to strongest
  ["routine-mutation", "consequential", "destructive", "irreversible",
   "secret", "authority-changing"]

ConfirmationCeremony
  ["review-action", "explicit-acknowledgement", "typed-critical"]

SensitivityClass
  ["protected-input", "protected-target", "protected-actor",
   "protected-authority", "protected-profile", "protected-handle",
   "protected-result", "secret-result"]

ConcurrencyScope
  ["exact-document", "exact-bound-transaction",
   "selected-collection-version", "current-node-authority",
   "local-node-profile", "opaque-key-entry"]

CommandTargetKind
  ["document", "bound-transaction", "collection-version", "nac-relation",
   "local-node-profile", "key-entry"]

PostconditionClass
  ["authoritative-normalized-result", "transaction-close-proof",
   "collection-truncate-proof", "relationship-add-proof",
   "process-stopped-proof", "process-absent-proof",
   "protected-secret-result"]

TransactionPosture
  ["allow-none-or-exact-bound-read-write",
   "require-exact-bound-read-write-close", "require-none"]

EvidencePosture
  ["remote-live", "local-profile"]

TemporalPosture
  ["current-only"]
```

Risk and sensitivity sets are sorted by their tuple above and contain no
duplicates. Confirmation class is derived by the stated precedence; ceremony
is an independent fixed catalog value and need not have the same ordinal. The
R03.2 request class is also independent: the sensitive read intentionally uses
the conservative `destructive` request class, so it cannot enter a normal read
path.

The remaining exact metadata for every v1 row is:

| Command key | Read/write | Concurrency | Sensitivity | Transaction posture | Evidence | Temporal | Postcondition |
|---|---|---|---|---|---|---|---|
| `defradb.document.update-one` | write | exact-document | protected-input, protected-result | allow-none-or-exact-bound-read-write | remote-live | current-only | authoritative-normalized-result |
| `defradb.transaction.commit` | write | exact-bound-transaction | protected-target, protected-result | require-exact-bound-read-write-close | remote-live | current-only | transaction-close-proof |
| `defradb.collection.truncate` | write | selected-collection-version | protected-target, protected-result | require-none | remote-live | current-only | collection-truncate-proof |
| `defradb.nac.admin.add` | write | current-node-authority | protected-actor, protected-authority | require-none | remote-live | current-only | relationship-add-proof |
| `companion.node.stop-graceful` | write | local-node-profile | protected-profile, protected-result | require-none | local-profile | current-only | process-stopped-proof |
| `companion.node.kill-force` | write | local-node-profile | protected-profile, protected-result | require-none | local-profile | current-only | process-absent-proof |
| `companion.keyring.secret-reveal` | sensitive-read | opaque-key-entry | protected-handle, secret-result | require-none | local-profile | current-only | protected-secret-result |

The v1 validators perform hard rejection but no parameter-dependent escalation,
so every accepted review has `escalationReasonIds: []` and final facets equal its
baseline facets. A later source revision may add a closed escalation-reason
union but may only add facets or strengthen ceremony.

Safety-facing review prose is represented by closed message IDs, never arbitrary
strings. Their canonical order is:

```text
["application-intent-not-wire-request", "role-provenance-pending",
 "external-authorization-pending", "effect-outside-defradb-transaction",
 "automatic-retry-forbidden", "postcondition-required"]
```

Every row includes all IDs except `effect-outside-defradb-transaction`, which is
included exactly for `defradb-immediate`, `local-acp-immediate`,
`sourcehub-transaction`, `p2p-distributed`, `companion-host`, and
`external-provider`. Recovery is `verify-before-new-attempt` for the first six
rows and `retry-prohibited` for key reveal/export. Cancellation is always
`known-local-before-request-admission`. Their locked semantic meanings are:

| ID | Locked semantic meaning |
|---|---|
| `application-intent-not-wire-request` | reviewed parameters are not the adapter's exact wire request |
| `role-provenance-pending` | structural context does not prove actor/node/credential/profile source roles |
| `external-authorization-pending` | neither DefraDB/ACP nor companion authorization has been decided |
| `effect-outside-defradb-transaction` | the boundary cannot participate in current DefraDB rollback |
| `automatic-retry-forbidden` | idempotency metadata does not permit automatic replay |
| `postcondition-required` | future command success needs the catalog postcondition |
| `verify-before-new-attempt` | verify or prove no effect before a manually reviewed new attempt |
| `retry-prohibited` | this command family exposes no retry path |
| `known-local-before-request-admission` | R03.5 cancellation occurs before request admission or external attempt |

The exact UI copy for these semantic IDs belongs to a later presentation catalog
and must preserve their meaning; R03.5 emits no prose variant. The protected-
review omission tuple is:

```text
["wire-request-unavailable", "role-provenance-unverified",
 "external-authorization-unverified", "human-presence-unproved",
 "external-outcome-unavailable", "wall-clock-unavailable"]
```

The safe-receipt omission tuple is:

```text
["exact-parameters-withheld", "stable-identifiers-withheld",
 "wire-request-unavailable", "role-provenance-unverified",
 "external-authorization-unverified", "external-outcome-unavailable",
 "wall-clock-unavailable"]
```

Every entry fixes owner policy to `reject-occupied`, R03.2 replay to `never`,
and cancellation to `detach-only` after future dispatch. Only transaction commit
has `close-bound`; every other entry has transaction effect `none`. Sensitive
classes are: protected input/result for document update; protected target/result
for transaction and truncate; protected actor/authority for NAC; protected
profile/result for node control; and protected handle plus secret output for
key reveal. These values are part of the catalog golden, not implementation
defaults.

The fixed definitions therefore declare:

- capability ID;
- fixed R03.2 operation ID;
- supported Studio runtime modes;
- read/write class;
- reversibility;
- idempotency evidence;
- retry policy;
- concurrency scope;
- sensitive input/output classes;
- confirmation class and ceremony;
- postcondition requirement;
- R03.2 request class and cancellation contract; and
- receipt schema revision.

Every v1 entry derives exactly one of these tagged protected-review target
shapes; there are no optional or additional members:

```text
{ kind: "document", collectionVersionId, documentId }
{ kind: "bound-transaction", transactionId }
{ kind: "collection-version", collectionVersionId }
{
  kind: "nac-relation"
  actorDid
  relation: "admin"
  authorityBinding: {
    kind: "current-node-authority"
    contextGeneration
  }
}
{ kind: "local-node-profile", profileKey }
{ kind: "key-entry", keyHandle }
```

The NAC target's protected `authorityBinding` points to the same current
publication generation carried by the review. The record privately binds the
complete structural context identity, including the current NAC authority
evidence; it does not expose that authority fingerprint or claim source
provenance. `safeTargetSummary.kind` and the preparation receipt target `kind`
use exactly the corresponding `CommandTargetKind` tag, while withholding every
identifier.

Reserved future target meanings—current remote node, explicit file/directory
grant, process instance, Local DAC authority, SourceHub authority, and NAC
authority handles—are not v1 union members and cannot be emitted by the v1
catalog. Each needs a later tagged-shape and golden revision.

Raw paths, executables, argument vectors, environment maps, DIDs used in the
wrong semantic role, and arbitrary caller concurrency strings are never target
authority. A new or stopped local node may legitimately have unknown endpoint,
node-identity or NAC evidence; its companion command is instead bound to the
exact current profile handle and command-specific evidence. A live remote-node
command requires the relevant observed node/context evidence. The gateway does
not force these distinct target kinds into one “connected node” shape.

The seven side-effect-boundary values remain available to later catalog
revisions even when the v1 proof set does not instantiate every one:

1. DefraDB transactional;
2. DefraDB immediate/nontransactional;
3. Local ACP immediate;
4. SourceHub external transaction;
5. P2P distributed request;
6. companion process/filesystem/keyring; and
7. external embedding/provider request.

A command has exactly one boundary. A multi-boundary workflow is an explicit
saga of commands and per-step receipts with partial-recovery truth; it is never
represented as one atomic command.

In the v1 table, “DefraDB transactional” serializes as
`defradb-transactional`, “DefraDB immediate/nontransactional” as
`defradb-immediate`, and “companion process/filesystem/keyring” as
`companion-host`.

### 4.4 Exact intent validation and protected review

Each family validator reads only the authority-owned canonical inert snapshot.
It requires an exact plain JSON schema: missing, extra, symbol, accessor,
non-enumerable, cyclic, non-plain, malformed, oversize, or wrong-type values
reject. The earlier R03.3 canonicalizer has already removed live object/proxy
behavior; the command validator never receives the caller's original object.

The validator:

- may reject;
- may add risk facets or strengthen the ceremony;
- may derive a bounded protected review target and concurrency identity; and
- may declare a command-specific postcondition requirement.

It can never remove a catalog facet, weaken confirmation, broaden runtime
support, change boundary, make retry automatic, or turn unknown evidence into
support. Parameter-dependent hard guards include NAC `admin -> *`; later
families must add no-encryption start, broad delete, overwrite, anonymous
policy-bound creation, and equivalent checks before those commands enter the
catalog.

For every v1 family, the protected in-memory application-intent review contains
the complete normalized canonical parameter tree, not merely a target summary.
V1 intentionally contains no secret input value: key reveal accepts an opaque
handle and may return a secret later, but never accepts or reveals that secret
during review. Document fields and identifiers are protected, so the review is
not diagnostic-, persistence-, route-, clipboard-, export-, or general-store-
safe; nevertheless their exact values remain visible in the deliberate review
surface. A separate safe summary is used only for preparation receipts.

Acknowledgement is privately bound to the exact current parameter binding,
underlying prepared identity, and complete normalized parameter tree. Two
payloads with identical target/count summaries
cannot share a review or acknowledgement. Any future command with a secret
input needs a separately specified exact redacted-wire placeholder and hidden-
value binding; it cannot reuse v1's complete-tree display rule.

### 4.5 Exact v1 normalized intent shapes

The seven top-level v1 objects have no optional or additional members. Field
names and literal values are exact and case-sensitive:

```text
defradb.document.update-one {
  collectionVersionId: CollectionVersionId
  documentId: DocumentId
  update: non-empty canonical plain object
}

defradb.transaction.commit {
  transactionId: TransactionId
}

defradb.collection.truncate {
  collectionVersionId: CollectionVersionId
}

defradb.nac.admin.add {
  actorDid: ActorDidCandidate
  relation: "admin"
}

companion.node.stop-graceful {
  profileKey: NodeProfileKey
}

companion.node.kill-force {
  profileKey: NodeProfileKey
}

companion.keyring.secret-reveal {
  keyHandle: KeyEntryHandle
  purpose: "reveal" | "export"
}
```

`CollectionVersionId`, `TransactionId`, and `NodeProfileKey` reuse the existing
domain parsers. R03.5 adds dedicated, non-interchangeable branded parsers for
`DocumentId`, `ActorDidCandidate`, and `KeyEntryHandle`; it does not cast a
generic opaque string to those roles.

`DocumentId` v1 is the exact canonical round-tripping spelling emitted by
DefraDB revision `30498038191bd9c4a46e44cfd6a5f25f6ba92c51` for `DocIDV0`:

```text
^bae-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$
```

`bae` is the lowercase Base32 multibase encoding of DocIDV0's `0x01` byte,
and the UUID is the lowercase hyphenated `8-4-4-4-12` spelling. R03.5 performs
no alias normalization: uppercase, compact, braced, URN, alternate multibase,
alternate valid-version spelling, surrounding whitespace, and every non-round-
tripping form reject before review even when the audited Go UUID/multibase
parsers could decode them to the same DocID. The parser does not add an unstated
UUID-version/variant or non-nil restriction that the audited DefraDB parser does
not enforce. Future adapter materialization must still apply the then-
authoritative DefraDB parser and require `parsed.String() === reviewedDocumentId`
before wire preview; upstream version/canonicalization drift blocks and requires
a parser/catalog/claim revision rather than refining a live resource claim.

Actor DID candidates are non-empty, trim-preserving bounded strings of at most
512 UTF-16 code units that begin exactly with `did:`. This is only Studio shape
evidence: the future DefraDB/ACP adapter must apply the authoritative DID parser
before request admission. Key-entry handles are local keys of at most 128 UTF-16
code units and use the same restricted ASCII grammar as `NodeProfileKey`, under
a distinct brand. None may contain control characters or surrounding whitespace.

`update` must contain at least one own enumerable string-keyed member after
canonical preparation. Its nested values remain within the R03.3 canonical JSON
contract and the stricter per-command byte ceiling. The family validator does
not interpret document field names as authority and never treats an empty object
as a valid update.

The exact v1 preconditions are:

- document update and collection truncate require the parameter collection-
  version ID to equal the current selected schema version;
- document update permits no transaction or the exact current bound read-write
  transaction with proved server binding; a read-only or unproved binding
  rejects;
- transaction commit requires the exact current bound read-write transaction,
  proved server-binding evidence, and an exact transaction-ID match;
- collection truncate and NAC administrator addition require
  `transaction.kind === "none"` because both are immediate/nontransactional;
- NAC administrator addition requires an identified acting actor and credential,
  known observed NAC authority with status `enabled`, rejects target `*` before
  DID parsing, requires the literal `admin` relation, and repeats the wildcard
  and no-transaction guards immediately before sealing;
- both node-control commands require the exact current local profile key, local-
  companion runtime, and no bound DefraDB transaction; and
- key reveal/export requires local-companion runtime, no bound DefraDB
  transaction, and retains only the opaque handle. R03.5 never resolves it.

Every v1 command requires `temporal.kind === "current"`; a historical pane may
issue future read/query work but cannot stage any v1 command. `remote-live`
requires endpoint evidence in `known` state from a source trusted for endpoint
input, plus node-identity, API-contract, capability-contract, and capability-
profile evidence in `known` state from sources trusted as observed proof. These
structural evidence checks still make no role/source-provenance claim. For the
NAC row, NAC authority must additionally be known from observed proof and have
status `enabled`. `local-profile` requires local-companion runtime, the exact
current profile key, and a supported command decision; endpoint, node identity,
node API, and node capability evidence may be absent/unknown for stopped or
partially initialized local profiles and is reported honestly in the receipt.

Stage, acknowledgement, and sealing repeat the exact row's transaction,
temporal, evidence, runtime, actor/credential, target, deployment, and capability
guards. A future catalog row with `defradb-immediate`, `local-acp-immediate`,
`sourcehub-transaction`, `p2p-distributed`, `companion-host`, or
`external-provider` boundary defaults to `require-none` and cannot opt into a
bound DefraDB transaction without a new contract proving real atomicity.

The exact typed phrases are `TRUNCATE <collectionVersionId>`,
`FORCE KILL <profileKey>`, and `<PURPOSE> KEY <keyHandle>`, where `PURPOSE` is
the selected uppercase `REVEAL` or `EXPORT` literal. A derived phrase longer
than 1,024 UTF-16 code units rejects the command before review. Phrase input is
compared byte-for-byte as a JavaScript string with no trimming, case folding,
Unicode normalization, truncation, or coercion.

## 5. Risk, retry, and confirmation taxonomy

### 5.1 Orthogonal facets

Risk is a duplicate-free set sorted by the exact `RiskFacet` order in section
4.3:

- `mutation`;
- `consequential`;
- `destructive`;
- `irreversible`;
- `authority-changing`;
- `secret`;
- `privileged-host`; and
- `destructive-read`.

One severity enum is insufficient because the facets compose. The catalog owns
the baseline; the family classifier can only escalate it.

### 5.2 Reversibility, idempotency, and retry

Reversibility is one of `reversible`, `conditionally-reversible`,
`irreversible`, `not-applicable`, or `unknown`. Idempotency evidence is one of
`idempotent`, `content-addressed`, `idempotent-with-key`, `non-idempotent`, or
`unknown`.

Every v1 command's retry policy is `manual-new-attempt-after-verification` or
`never`. Idempotency is descriptive evidence, not permission to replay. R03.5
emits no automatic retry, reconnect, force-kill escalation, duplicate request,
or mutation replay effect.

### 5.3 Confirmation class and ceremony

The derived class is the strongest applicable member under the exact weakest-
to-strongest `ConfirmationClass` precedence in section 4.3:

- routine mutation;
- consequential;
- destructive;
- irreversible;
- secret; and
- authority-changing.

The catalog separately declares one ceremony:

- `review-action`: the deliberate command action acknowledges the exact review;
- `explicit-acknowledgement`: a separate affirmative control is required; or
- `typed-critical`: an exact bounded phrase derived by the trusted family
  review projection is required.

Typed phrase entry is reserved for critical operations. V1 uses it for
truncate, force kill, and secret reveal/export. The phrase input is captured
once, compared without coercion, never echoed in a failure, never persisted,
and never included in a diagnostic or receipt.

## 6. Authority topology

One bounded command gateway belongs to one Studio workspace/runtime session and
is bound at creation to exactly one authentic prepared-parameter authority, one
authentic R03.2 request coordinator, one current-context read capability, one
deployment-policy read capability, and one capability-decision verifier. There
is no singleton, ambient registry, global current-context variable, event bus,
or persistent ledger. Wrong-authority composition rejects before registration.
Each read/verifier capability is bind-once; a second gateway binding rejects.
The request coordinator must itself be bound to the same prepared-parameter
authority.

Gateway creation also performs one package-private, all-or-nothing exclusive
registration against **both** that authentic coordinator and that authentic
parameter authority. Either object having ever been registered to any command
gateway rejects the composition, including the same pair, a different
coordinator sharing the authority, a different authority offered with the
coordinator, and package-internal construction attempts. The two permanent
registrations commit only after every other factory validation succeeds; no
partial registration is observable. They are never released by gateway,
coordinator, or parameter-authority disposal: starting another session requires
fresh authorities. This prevents two same-realm gateways from owning separate
attempt/concurrency maps over one request or parameter kernel. The registration
helper and authority-association verifier are package-private, accept no caller
callback, and are absent from root exports.

`RequestSettlementCoordinator` is a public class, so today's broad WeakSet
membership from its base constructor is not sufficient composition proof. R03.5
adds a private direct-construction record populated only when `new.target ===
RequestSettlementCoordinator`; subclass construction can never enter it, even
if code later rewrites the instance prototype. Gateway registration requires
that direct-base record and `Object.getPrototypeOf(coordinator) ===
RequestSettlementCoordinator.prototype`, rejects every subclass/proxy/alternate-
prototype object, and rejects an own property descriptor for any lifecycle-
critical name: `begin`, `dispatch`, `settle`, `stop`, `dispose`, `revalidate`,
`snapshot`, or `resolveTransaction`. It also verifies the base prototype's
critical data-method descriptors still equal the module-captured originals.

The successful all-or-nothing registration commit makes the exact coordinator
non-extensible, preventing later own-method or prototype replacement. Every
package-private classification-grant/admission operation and future trusted
lifecycle call uses the module-captured intrinsic with the exact authenticated
receiver; it never performs caller-observable `coordinator[method]` lookup.
Later mutation of the shared prototype therefore cannot redirect the trusted
path. Any failed reflection or mismatch collapses to `invalid-gateway-options`
before registration and without invoking a caller property.

### 6.1 Current-context authority

R03.5 adds an object-capability pair:

- a controller publishes or clears the current authentic `ContextSnapshot`;
- a read capability is bound into one gateway; and
- every publish returns a new opaque `CurrentContextPublication` lease and
  generation even when the same snapshot object is republished.

The controller validates all command-relevant closed values. Publication
rejects invalid runtime, environment, mutation policy, profile, actor,
credential, transaction, schema, temporal, evidence, or structural identity. A
gateway caller cannot satisfy a freshness check by passing the previously
captured snapshot back as “current.”

This authority proves only which structurally valid snapshot the trusted Studio
composition published as current. It does **not** prove that the snapshot's
actor, node, credential, or evidence values came from the correct external
source: `createContextSnapshot` is public, and actor/node fingerprints share a
runtime string grammar despite distinct TypeScript roles. R03.5 must not claim
role provenance, server identity, authentication, or authorization from this
publication. It rejects code paths that automatically copy node identity into
actor fields and rejects an identified actor fingerprint equal to the known
node-identity fingerprint, but a future adapter/context-ingress contract still
owns authentic role-specific source evidence before execution can be enabled.

Current-context-bound command parameters are prepared only through
`prepareCurrentParameters(parameters)`. That method captures the gateway's
current publication internally, reserves bounded pending capacity, delegates
canonicalization/hashing to its bound R03.3 authority, and rechecks the exact
publication after the await. On success it returns only an opaque
`CurrentCommandParameterBinding`; the underlying R03.3 identity and snapshot
remain private. A publication change, authority disposal, over-limit result, or
failed post-await recheck releases the underlying identity and returns a fixed
failure. Raw `PreparedParameterIdentity` objects, including live structurally
equal identities created before a same-object republication, are never accepted
by `stage`.

The exact success is `{ binding }`; it exposes no hash, canonical bytes, tree,
raw identity, context, or release callback. `releaseCurrentParameters(binding)`
accepts only an authentic unconsumed binding from that gateway and returns
`{ released: true }`; copied, forged, staged, already released, stale, wrong-
gateway, or disposed values return the fixed applicable failure without state.

The binding is generation-, context-, gateway-, and parameter-authority-bound.
It can be explicitly released before staging. Successful stage consumes it into
exactly one command record, so one parameter snapshot cannot support two active
reviews even when command summaries or shapes overlap. Context clear/replace,
same-object republication, gateway disposal, and parameter-authority release or
disposal revoke pending and live bindings; an in-flight preparation that later
resolves releases rather than mints a usable binding. Tests must cover
prepublication identities, same-object republication, in-flight hashing, raw-
identity casts, post-result release, and cross-gateway/authority binding.

Stage, acknowledgement, sealing, cancellation, and disposal re-read the bound
authority synchronously. Context publication first asks its single bound gateway
to invalidate and release prior-context parameter bindings, reviews,
acknowledgements, adapter-preparation leases, retained command bytes, and
active concurrency reservations; retained safe preparation records transition
to `revoked-before-request-admission` but are not silently evicted. Accepted
attempt IDs remain burned for the gateway lifetime. Only after all synchronous
invalidation completes does the new generation become current. There is no
callback into caller code. Any clear,
replacement, generation change, or structural mismatch invalidates pre-
execution state. Future context change after execution claim cannot rewrite
remote outcome truth.

### 6.2 Deployment-policy authority

Deployment lock is not present in `ContextSnapshot`, so it has a separate
gateway-bound controller/read-capability pair. Its exact state is `unlocked` or
`locked`, and every publish/clear receives a new opaque generation. A lock-state
change uses the same invalidate-before-visible critical section as context
replacement. Missing, cleared, stale, wrong-authority or `locked` state rejects
stage, acknowledgement and sealing. The caller cannot pass a per-command lock
override. R03.5 has no “temporarily bypass” state.

### 6.3 Capability-decision authority

The current context contains capability contract/profile fingerprints, not a
per-command decision. R03.5 therefore adds one whole-snapshot publisher/read-
verifier pair. The trusted future capability adapter receives the publisher;
the gateway receives only the bind-once verifier.

`publishCapabilitySnapshot` accepts exactly:

```text
{
  revision: "defrastudio-command-capability-snapshot-v1"
  contextPublication: CurrentContextPublication
  decisions: readonly CapabilityDecision[]
}

CapabilityDecision {
  commandKey: CommandKey
  capabilityId: CapabilityId
  state: "supported" | "unsupported" | "unknown" | "stale" |
         "not-authorized-to-inspect" | "error"
}
```

The publication lease must be authentic, current, and owned by the exact bound
current-context authority. The array has at most one row for each fixed catalog
command, rejects unknown keys, extra/missing object fields, symbols, accessors,
non-enumerables, prototypes and command/capability mismatches, and is normalized
to catalog order. Omitted catalog rows remain explicitly `missing`; they are not
filled with support. A successful whole-snapshot publish mints one new opaque
generation even when its normalized content is identical. Individual rows
cannot be patched or issued independently.

Only `supported` permits progress. Missing, wrong-authority, wrong-context,
unsupported, unknown, stale, inspection-denied, and error remain distinct fixed
failure reasons. A decision says the runtime contract supports an operation; it
says nothing about whether DefraDB will authorize this actor's request.

Capability state is read internally and rechecked at stage, acknowledgement,
and sealing. Whole-snapshot replace or clear first synchronously revokes the
bound gateway's parameter bindings/reviews/acknowledgements/preparation leases
and transitions retained receipts; only then does the new generation become
visible. Invalid publication changes nothing. Current-context replacement also
makes the old capability snapshot unusable even before another capability
snapshot is published.

### 6.4 Session command-resource authority

Gateway creation also creates exactly one private `CommandResourceAuthority`
for that exclusive coordinator/parameter-authority composition. Its concurrency
occupancy index and aggregate retained-command-byte counter are the single
sources of local resource truth. The gateway retains their admission/check
capability for its lifetime. A successfully returned current-parameter binding
owns a byte-only resource lease for its canonical-byte charge; successful stage
atomically extends that same lease with the command's exact ordered shared/
exclusive claim set. No root API exposes a key, reserves/releases an arbitrary
key or byte amount, or reports whether a guessed protected resource is occupied.

Cancellation or revocation before future transfer releases the exact lease once.
Future materialization must atomically transfer ownership of that same live
lease into the materialization authority without deleting/replacing its index
entry or decrementing its byte counter. The gateway therefore continues to
reject a newly staged conflicting command or over-budget preparation even after
ownership has moved. Repeated materialize/refill cycles cannot accumulate more
than the same section 10 aggregate retained-byte ceiling. A known pre-I/O
cancellation, verified result, or separately authenticated reconciliation may
release the lease; request completion alone, `outcome-unknown`, `result-
unverified`, context/actor switching, gateway disposal, or materialization alone
cannot. Gateway disposal rejects new staging but cannot erase an adapter-owned
occupancy or byte charge.

The authority is internal, bind-once to the gateway and future materializer,
bounded by section 10, and absent from package-root exports. Ownership transfer
changes only the authentic owner token; the occupied claim set, claim count, and
byte charge do not change, so no free interval, budget refill, or double charge
is observable. One command may own multiple claims; section 10's active-claim limit
and aggregate byte limit are independently reserved all-or-nothing.

This is session-local safety, not a distributed lock or durable replay ledger.
It cannot serialize a separate tab, process, device, or fresh session and does
not survive restart. A future external-execution slice may not claim global or
restart-safe conflict/replay protection without separately audited durable or
backend arbitration plus reconciliation.

### 6.5 Future role provenance, materialization, and observation authorities

A later adapter contract must add three separately audited authorities. First,
a role-provenance issuer/verifier must bind one closed decision to the exact
current-context publication, command, protected target, capability generation,
and adapter/context-ingress revision. Only `proved` permits materialization;
missing, unknown, stale, unsupported, inspection-denied, error, wrong-role,
wrong-authority, or wrong-publication evidence rejects. `remote-live` must prove
the endpoint/node source roles and the exact anonymous/no-credential or
identified/credential actor posture; NAC additionally proves its acting actor
and NAC-authority roles. `local-profile` must prove the companion session and
profile/target-handle roles. This evidence authenticates sources and roles, not
DefraDB/ACP authorization, and exposes no credential or secret.

A wire-materialization authority then consumes one R03.5 adapter-preparation
lease without marking R03.2 dispatched, holds the exact executable request
privately, and returns the exact redacted wire preview plus an opaque binding.
After final wire acknowledgement, a one-shot execution claim marks the request
dispatched and releases that already materialized request immediately before
I/O.

A future trusted adapter normalizer then receives an observation issuer while
the gateway receives its verifier. An observation is bound to one claimed
command attempt and carries only a closed transport result, error code,
verification state, and bounded postcondition class. Arbitrary booleans,
strings, status codes, logs, response bodies, or caller objects cannot mint
success.

None of these future authorities is created, exported, or simulated by R03.5 production
source. A package-internal synthetic test seam may prove sealed snapshot
ownership and disposal but cannot materialize a wire preview, mark R03.2
dispatched, or mint a terminal result.

Compromised bundled code or a lying trusted adapter remains outside what
TypeScript brands and same-realm WeakMaps can contain. Object capabilities
prevent structural forgery and accidental cross-authority use; they are not an
XSS sandbox or remote attestation.

## 7. Gateway lifecycle

The lifecycle is:

```text
stage -> intent-review-required -> acknowledged -> adapter-preparation-ready
  |                |                    |                       |
  +----------------+--------------------+----------------> cancelled/revoked

future adapter gate only:
adapter-preparation-ready -> wire-materialized -> wire-acknowledged
  -> execution-ready -> execution-claimed/dispatched -> terminal
```

### 7.1 Stage

`stage` accepts only:

- a catalog command key;
- bounded attempt/request/owner identifiers; and
- an authentic unconsumed `CurrentCommandParameterBinding` minted by that exact
  gateway under the still-current publication.

The gateway itself reads current context and capability state. It resolves the
definition, validates the retained inert snapshot, applies escalation-only
classification, enforces runtime/read-only/deployment/actor/credential/
transaction/authority guards, reserves bounded attempt and concurrency state,
and returns an immutable protected review plus an opaque review lease.

It also creates one bounded session-local preparation-record handle and returns
the initial safe `reviewed` receipt snapshot. The record reservation occurs in
the same all-or-nothing stage admission; failure creates neither review nor
record. The handle can retrieve or explicitly release only safe receipt
snapshots and authorizes no command transition. Successful stage also returns
one opaque `CommandCancellationLease`. The exact success shape is
`{ review, reviewLease, cancellationLease, preparationRecordHandle, receipt }`;
no other lease or parameter identity is exposed.

It does not admit or dispatch an R03.2 request. Successful stage consumes the
current parameter binding into the review record but leaves its underlying
snapshot retained by the R03.3 authority until sealing. A failed stage consumes
no binding, attempt ID, resource claim, capacity, acknowledgement, or parameter
identity and returns a fixed non-echoing reason.

### 7.2 Review

The review binds:

- catalog and review revision;
- command key and application intent revision;
- exact current-context authority/generation/structural identity;
- exact prepared-parameter authority/identity/hash privately;
- capability-decision generation privately;
- complete normalized canonical parameters as protected in-memory detail;
- safe command/target kind and a separate bounded receipt summary;
- runtime and side-effect boundary;
- read/write class, baseline/final risk facets, and escalation reason;
- reversibility, idempotency, retry and concurrency policy;
- sensitive input/output classes and redaction posture;
- confirmation class/ceremony and any required typed phrase;
- transaction and ACP non-atomicity warnings where applicable;
- expected postcondition, uncertainty, recovery, and cancellation language; and
- exact review omissions.

Its closed public DTO is exactly:

```text
CommandIntentReview {
  catalogRevision
  intentRevision
  parameterBindingRevision
  reviewRevision
  commandKey
  operationId
  contextGeneration
  runtime
  boundary
  readWriteClass
  requestClass
  applicationIntent
  target
  safeTargetSummary
  baselineRiskFacets
  finalRiskFacets
  escalationReasonIds
  reversibility
  idempotency
  retryPolicy
  concurrencyScope
  sensitivityClasses
  transactionPosture
  evidencePosture
  temporalPosture
  confirmation
  postconditionClass
  noticeIds
  recoveryMessageId
  cancellationMessageId
  omissionIds
  redactionPosture: "protected-memory-only"
  wireStatus: "not-materialized"
  authorizationStatus: "not-evaluated"
}
```

`applicationIntent` is the complete detached canonical tree. The v1 `target`
is exactly one of the six tagged shapes in section 4.3. `safeTargetSummary` is
exactly `{ kind: CommandTargetKind, cardinality: "one", identifiers:
"withheld" }`. `confirmation` is one of:

```text
{ class, ceremony: "review-action" }
{ class, ceremony: "explicit-acknowledgement" }
{ class, ceremony: "typed-critical", requiredPhrase }
```

All arrays use the canonical orders in section 4.3 and are recursively frozen.
V1 escalation reasons are the empty tuple. Notice/recovery/cancellation/omission
fields use only the locked IDs in section 4.3; no implementation-authored prose,
error cause, context snapshot, credential, or reusable authority is accepted.

The protected review contains the full normalized v1 application intent,
including document values and target identifiers. It contains no credential,
authorization header, private key, secret value, raw environment, filesystem
path, or reusable authority accessor. It is an immutable command-bound copy,
not a generic snapshot getter, and is not eligible for persistence,
diagnostics, routes, general stores, copy, or export.

The review is the exact normalized **application intent**. It is not the exact
GraphQL/HTTP/WASM/companion wire request required by R-CMD-005. Adapters own wire
construction, so exact redacted wire preview, copy warning, review digest, and
request/preview equality are deferred to adapter integration. R03.5 must never
mislabel its intent review as an exact wire request.

### 7.3 Acknowledge

`acknowledge` accepts only the authentic review lease and the exact ceremony
input. The gateway reads current context, deployment, capability, parameter,
transaction, temporal, evidence, and target state internally. It returns an
opaque one-shot acknowledgement lease.
It also atomically replaces the retained current receipt with an immutable
`acknowledged` snapshot and returns that safe value; previously returned receipt
values remain immutable historical evidence.
Wrong-gateway, copied, forged, released, cancelled, replaced, already consumed,
wrong-ceremony, wrong-phrase, stale-context, or stale-capability input rejects
before any parameter or request state changes.

Acknowledging a review does not reserve external authority, create a request,
consume parameters, or establish user presence. With no clock in this slice,
there is no time-based expiry claim. Context/capability generation, cancellation,
replacement, consumption, and disposal provide synchronous invalidation.

The closed ceremony input union is exactly:

```text
{ kind: "review-action" }
{ kind: "explicit-acknowledgement", acknowledged: true }
{ kind: "typed-critical", phrase: string }
```

Each member has no extra, symbol, accessor, or non-enumerable properties and
must match the review's ceremony. The typed phrase follows section 4.5 and is
captured once. The exact acknowledgement success is
`{ acknowledgementLease, receipt }`; failures expose only a fixed reason.

### 7.4 Seal adapter-preparation lease

`sealForAdapterPreparation` revalidates all guards and constructs/freezes every
fallible result before mutation. It then performs one synchronous no-callback
critical section:

1. stage an inactive private future non-read classification grant bound to the
   exact request coordinator, command, context, parameter identity/hash, request
   class, fixed operation, IDs and policies;
2. consume the acknowledgement lease;
3. atomically remove the live parameter identity/snapshot from the prepared-
   parameter authority;
4. activate and seal the snapshot and grant together inside one opaque adapter-
   preparation lease; and
5. replace and return the frozen safe `adapter-preparation-ready` receipt plus
   that opaque lease.

R03.5 does **not** call R03.2 `begin` or `dispatch`. The sealed grant cannot be
used through a package-root R03.5 API. A future adapter-integration contract must
consume the preparation lease, materialize and review the exact wire request,
then use the grant for R03.2 admission only after final wire acknowledgement.

There is no await, untrusted reflection, callback, diagnostic call, or caller
code inside sealing. Before sealing, exactly one successful seal or cancel/
authority-revocation transition wins. A successful seal deliberately preserves
the phase-spanning cancellation lease; it does not consume or invalidate it.
The original prepared identity is invalid after successful transfer. Prepared-
authority accounting drops its bytes/identity exactly once, while the gateway
separately charges the retained command bytes until post-seal cancellation,
disposal, or a future atomic ownership transfer. Materialization transfers that
charge; it never merely releases it.

The parameter authority exposes this transfer only through a package-internal
gateway-bound function that authenticates both authorities and the exact live
identity/context. It has no package-root export. All validation, canonical copy,
safe-projection construction, capacity reservation, and freezing happen before
the commit. A validation/reservation failure consumes neither acknowledgement
nor parameter state and destroys the staged inactive grant; after the first
commit mutation there is no fallible application work or callback. No observable
grant-only, snapshot-only, or half-accounted result exists.

Gateway binding also installs package-internal, non-user-callable per-identity
and authority-lifecycle revocation notifications on the prepared-parameter
authority and locks this non-recursive two-path protocol:

1. **Parameter-authority-initiated release/disposal.** Public per-identity
   `release` invokes the total no-throw gateway notification before deleting a
   still-authority-owned snapshot. Separately, `releaseContext` and `dispose`
   notify from a bounded association registry independent of the authority's
   live identity map. `releaseContext` snapshots every associated active gateway
   record for that structural context; `dispose` snapshots every associated
   record. Both therefore include byte-only bindings, reviews, acknowledgements,
   and already sealed adapter-preparation bundles whose identities/snapshots left
   the live map. The gateway transition never calls a parameter release function.
   For still-authority-owned identities it marks the external lifecycle mode, so
   the following per-identity delete notification is a no-op; the authority then
   deletes/accounts each live snapshot exactly once. Frozen worklists plus exact-
   once record markers prevent map mutation from skipping or repeating entries.
2. **Gateway-initiated release or transfer.** Explicit cancel, context/deployment/
   capability revocation, gateway disposal, and seal first win and mark the exact
   record with an authentic private release/transfer mode after every fallible
   result is built. They then invoke a total exact-record parameter operation.
   The closure recognizes that mode and is a no-op; the parameter authority
   deletes or transfers the snapshot once, after which the gateway commits the
   prebuilt receipt and resource accounting. No recursive callback, second
   transition, alternate termination reason, or half-release is possible.

The successful seal mode transfers rather than deletes the snapshot. Explicit
cancel always records `explicit-cancel`; context/deployment/capability/gateway
revocation records its initiating closed reason; only an externally initiated
parameter release/disposal records `parameter-released` or `parameter-authority-
disposed`. A post-seal external `releaseContext` therefore still records
`parameter-released`, and post-seal authority disposal still records `parameter-
authority-disposed` and destroys the preparation lease. Raw `release(identity)`
after seal returns the existing released/invalid result because no live identity
remains; it cannot address or preserve the sealed bundle.

The bounded association registration remains with the gateway after local seal.
Future materialization must move it atomically to the future authority with the
other revocation hooks; no instant exists in which `releaseContext` or `dispose`
can miss both owners. The notifications, exact-record release/transfer functions,
modes, retained snapshot, and registries are absent from package-root exports and
accept no arbitrary callback.

R03.3 `ContextReleaseResult { releasedCanonicalBytes, releasedIdentities }`
retains its existing meaning: it counts only identities and canonical bytes
still owned by the prepared-parameter authority at that method's entry and
actually deleted from its live map. An already sealed or future-transferred
command contributes zero to that return when the lifecycle notification reaches
its current owner. For an R03.5 sealed bundle or a future transferred bundle
still before execution claim, that owner records known pre-I/O cancellation and
releases command bytes/claims through the command-resource authority. After a
future execution claim, the owner records phase-appropriate detach/revocation
and uncertainty but retains claims/bytes through `outcome-unknown` or `result-
unverified` until verified completion or authenticated reconciliation. The
updated preparation/future receipt, never `ContextReleaseResult`, evidences that
truth. A mixed live-plus-sealed/transferred release reports the live parameter-
authority subset only; no byte or identity is counted twice.

No package-root function can inspect or consume the sealed parameter tree.
Cross-gateway, cross-authority, wrong-context, stale, cancelled, copied, forged,
disposed or already sealed acknowledgements reject. A package-internal test
seam may assert the retained canonical tree and accounting but cannot return it
to the test caller or mark a request dispatched.

### 7.5 Required future wire and execution sequence

The later adapter contract may not reinterpret `adapter-preparation-ready` as
dispatch-ready. It must add this exact sequence:

1. revalidate current context, deployment policy, capability, transaction, and
   an authentic `proved` role-provenance decision bound to the exact command,
   target, and publication; run the then-authoritative command identifier parsers
   and reject unless every result round-trips to its already claimed canonical
   spelling;
2. atomically consume one preparation lease and transfer its parameter snapshot,
   active sealed request grant, cancellation/revocation hooks including the
   parameter authority's context/disposal association, preparation record,
   attempt state, and live command-resource lease with its complete claim set and
   retained-byte charge into one trusted command-family materialization authority
   without changing R03.2 request state;
3. retain the exact executable request privately and return an authentic exact
   redacted preview bound to command, context, full parameters and adapter/
   protocol revisions;
4. present and acknowledge that wire preview, including copy warning and any
   adapter-derived risk escalation;
5. revalidate context, deployment, capability, transaction, and role provenance
   against the same wire binding;
6. admit the R03.2 side-effect request with the sealed private grant;
7. claim one execution lease, synchronously mark R03.2 dispatched, and expose
   the already materialized request immediately before one I/O attempt; and
8. accept only authentic adapter observations and required postconditions.

The ownership transfer is all-or-nothing. A failure before transfer leaves the
R03.5 preparation lease active; a failure after transfer is owned and cancelled
by the future authority. That authority must register with the same context,
deployment, capability, parameter, and future role-provenance invalidation
sources before transfer becomes visible. A dual-materialization race has one
winner, and no old gateway plus new adapter record may both own a reservation or
grant. After sealing, exactly one R03.5 cancel/authority-revocation or future
atomic materialization-transfer transition wins. A successful transfer consumes
the R03.5 cancellation lease and atomically moves equivalent cancellation/
revocation ownership into the future authority; a later R03.5 cancel rejects
without touching adapter-owned state. The later adapter slice must test every
cancel/revoke/materialize permutation and exact byte/concurrency/snapshot/grant
release or transfer equation.

Materialization is not dispatch. Cancellation during wire review remains known
local cancellation and releases the sealed request. After execution claim,
stop/loss/deadline/crash follows R03.2 uncertainty truth. R03.5 contains no
production materializer, preview issuer, final acknowledgement, request
admission, execution claim, terminal observation or final receipt reducer.

### 7.6 Cancel and dispose

All R03.5 cancellation is before request admission and dispatch, so it is known
local cancellation. It releases the review/acknowledgement/preparation lease,
sealed parameter snapshot, future side-effect grant, command-resource claims/
byte charge, and active-record capacity exactly once. It atomically replaces and
returns the retained safe receipt with `cancelled-before-request-admission` or
`revoked-before-request-admission`. The accepted attempt ID remains burned for
the gateway lifetime, and the final receipt remains until explicit receipt
release or gateway disposal; neither is silently recycled.

`cancel` accepts only the authentic still-active `CommandCancellationLease`; it
accepts no caller reason, context, target, or command metadata. The lease remains
valid through review, acknowledgement, and adapter-preparation-ready phases and
is consumed by the first explicit cancel. Context/deployment/capability/
parameter/gateway revocation consumes it internally and records the closed
revocation reason instead. A forged, copied, wrong-gateway, already consumed, or
revoked lease rejects without state. Before seal, exactly one seal or cancel/
authority-revocation transition wins. After seal, cancel or authority revocation
remains valid and releases the sealed bundle exactly once; in the future it will
race only with the atomic materialization transfer described in section 7.5.

Gateway disposal rejects new work, synchronously invalidates every R03.5 lease,
releases retained snapshots and local reservations, and returns bounded exact
accounting. It has no claimed attempt or external side effect to settle. Future
adapter disposal semantics begin only after the complete atomic ownership bundle
has moved into that separately audited authority; gateway disposal cannot then
release or rewrite adapter-owned truth.

## 8. Closing R03.2 classification and side-effect bypasses

The existing caller-selected `requestClass` is not runtime proof that a request
is a read. Gating only values labeled non-read would let a caller label a
mutation `read` and bypass the gateway. R03.2 `begin` therefore stops accepting a
caller-constructed `RequestSpec` and accepts only one opaque, runtime-authentic
`RequestClassificationGrant`:

- a future audited query/operation classifier issues a read grant bound to the
  exact operation, parameters and context; and
- the command gateway issues the non-read grant sealed inside the adapter-
  preparation lease.

R03.5 production source creates no read-grant issuer because no query/parser
adapter exists. A package-internal synthetic issuer may preserve R03.2 read
tests but is absent from package-root exports and production call paths. Until a
real read classifier exists, no production request admission path is enabled.

Each grant is bound privately to one authentic `RequestSettlementCoordinator`
and carries one already captured, immutable admission record: attempt, request
and owner IDs; exact context snapshot and structural identity; fixed operation;
canonical parameter hash and private parameter identity binding; request class;
cancellation, owner, replay and transaction policies; and transaction evidence.
The public grant value exposes none of that record. A caller cannot add or
override fields at `begin`, and a grant for one coordinator rejects at another.
Because command sealing has already consumed the live R03.3 identity, `begin`
authenticates and consumes the grant record and uses its captured canonical hash;
it does not attempt to revalidate or reconstruct the released identity. The
grant can become active only in the successful snapshot-transfer commit, which
is the runtime proof replacing that later identity lookup.

Command sealing first stages the grant inactive. It becomes usable only in the
same synchronous no-callback critical section that successfully removes the
prepared identity and seals its canonical snapshot. A pre-commit failure
destroys the inactive grant without consuming acknowledgement or parameters;
there is no grant-only or snapshot-only success. Cancelling or revoking a
preparation lease also revokes its grant before releasing local accounting.

The coordinator rejects a missing, forged, copied, inactive, wrong-classifier,
cross-gateway, wrong-coordinator, wrong-parameter, wrong-context, wrong-
operation, wrong-attempt, wrong-request-class, consumed, revoked, or released
grant. Grant metadata supplies the accepted lifecycle class and policies.
Invalid or forged input consumes no state. Presenting one authentic active grant
to `begin` consumes it exactly once before any admission outcome is returned; if
capacity, ownership, or transaction admission then fails, the caller must
obtain a new classified attempt rather than replay the grant.

Only a package-internal issuer bound to the authentic request coordinator can
mint this capability. The command gateway can mint only fixed-catalog non-read
grants. R03.5 seals that grant inside the opaque adapter-preparation lease and
exports no grant inspector or R03.2 admission path. A later adapter gateway may
use it only after exact wire materialization and acknowledgement, then retains
both R03.2 leases privately. A package-root caller can no longer start any
request directly with caller-selected `requestClass`, parameter identity,
operation, replay, owner, cancellation, or transaction semantics.

The command catalog derives the R03.2 request class and fixes side-effect replay
to `never` and owner policy to `reject-occupied`. Transaction close semantics
come from the catalog/family validator. A future read classifier separately
owns read cancellation/replay/owner policy. R03.5 does not change R03.2 request
outcome or post-terminal semantics. Request settlement remains the sole owner
of first-terminal request outcome, cancellation, uncertainty, transaction
close, and late-result suppression truth.

## 9. Context and policy guards

All v1 commands are either a side effect or a sensitive destructive read, so
both `context.mutationPolicy === "read-only"` and a locked deployment policy
reject them. Ordinary non-sensitive reads stay outside the command gateway.

Additional rules:

- hosted-direct, embedded-same-origin, and browser-WASM modes reject companion
  process/filesystem/keyring commands;
- a remote profile never implies local process control;
- browser-WASM availability follows certified capabilities, never export
  presence or a catalog runtime alone;
- document update may use no transaction or the exact proved bound read-write
  transaction; transaction commit requires that exact bound read-write
  transaction and closes only it;
- collection truncate, NAC administrator addition, every companion command, and
  every future immediate/external boundary reject whenever any DefraDB
  transaction is bound. The user must deliberately detach or close it first;
- transaction posture is rechecked at stage, acknowledgement, and sealing. The
  gateway never silently strips transaction context or implies that an immediate
  or external effect participates in DefraDB rollback;
- every v1 command rejects historical temporal context, and every remote command
  requires the exact `remote-live` evidence matrix from section 4.5;
- ACP writes are immediate external effects and never inherit DefraDB rollback;
- Local DAC and SourceHub DAC are separate command definitions/boundaries in a
  future catalog revision, not a fallback chosen by the gateway;
- node identity cannot populate an ordinary actor input or picker;
- NAC `admin -> *` rejects before review and again immediately before sealing;
- anonymous policy-bound creation remains blocked until a separately specified
  expert-public workflow exists;
- SourceHub actor, authorized account, signer, network, creator and bridge
  evidence must align in its future command family; and
- no capability, acknowledgement, or local eligibility result is shown as a
  DefraDB authorization verdict.

## 10. Concurrency, bounds, and replay

The gateway has configurable defaults no larger than hard maxima for:

- total attempt IDs accepted for its lifetime;
- pending/current command-parameter bindings;
- active reviews and acknowledgements;
- sealed adapter-preparation leases;
- total command-retained canonical bytes across bindings/reviews/leases;
- active concurrency claims; and
- retained preparation receipt snapshots.

The v1 numbers are exact:

| Resource | Default | Hard maximum |
|---|---:|---:|
| Lifetime accepted attempt IDs | 10,000 | 100,000 |
| Pending/current command-parameter bindings | 128 | 4,096 |
| Simultaneous review/acknowledgement/preparation records | 128 | 4,096 |
| One command's retained canonical parameters | 1 MiB | 4 MiB |
| Total command-retained canonical bytes | 16 MiB | 64 MiB |
| Active concurrency claims | 128 | 4,096 |
| Retained preparation receipts | 1,000 | 10,000 |
| Typed critical phrase UTF-16 code units | derived, at most 1,024 | 1,024 |

The per-command limit is an additional gateway ceiling below R03.3's general
canonicalization ceiling. User-facing large imports/files/streams require a
future typed bounded handle or streaming contract and cannot enter v1 as one
generic JSON parameter tree.

All counters are safe integers. Admission reserves before mutation, never
silently evicts live state, and fails closed on capacity or counter exhaustion.
Invalid input consumes no sequence, key, attempt ID, alias, capacity, or loss
counter. Every successfully staged attempt ID remains used until gateway
disposal, including after cancellation or receipt release; this prevents replay.
Pending binding, active-record, resource-claim, retained-byte, and receipt
reservations are accounted separately. An over-limit asynchronous parameter
result is immediately released and never returned as a binding. A terminal
preparation receipt can be explicitly released; v1 does not persist or silently
rotate it.

Resource keys are derived by family validators from the canonical snapshot and
exact current context. They are private, never caller-selected, and use these
exact arrays:

```text
transaction
  ["defrastudio-command-resource-v1", "remote-node",
   nodeIdentityFingerprint, "transaction", transactionId]

collection contents
  ["defrastudio-command-resource-v1", "remote-node",
   nodeIdentityFingerprint, "collection-contents", collectionVersionId]

document
  ["defrastudio-command-resource-v1", "remote-node",
   nodeIdentityFingerprint, "document", collectionVersionId, documentId]

NAC authority on current node
  ["defrastudio-command-resource-v1", "remote-node",
   nodeIdentityFingerprint, "nac-authority"]

local node process
  ["defrastudio-command-resource-v1", "local-profile",
   profileKey, "node-process"]

local key entry
  ["defrastudio-command-resource-v1", "local-profile",
   profileKey, "key-entry", keyHandle]
```

Claim mode is the closed tuple `["shared", "exclusive"]`. Two claims conflict
exactly when their arrays are element-for-element equal and at least one is
`exclusive`. A command's full claim set is sorted in the resource order shown
above, contains no duplicate key, and is reserved atomically:

| Command | Exact ordered claim set |
|---|---|
| document update without transaction | collection contents `shared`; document `exclusive` |
| document update in exact bound transaction | transaction `shared`; collection contents `shared`; document `exclusive` |
| transaction commit | transaction `exclusive` |
| collection truncate | collection contents `exclusive` |
| NAC administrator addition | current-node NAC authority `exclusive` |
| graceful node stop | local node process `exclusive` |
| force node kill | local node process `exclusive` |
| key reveal/export | local key entry `exclusive` |

This makes truncate conflict in both directions with every staged/materialized
document update in that node and collection, while different documents may
coexist. Commit conflicts in both directions with every staged/materialized
command bound to that node and transaction; every future transaction-bound
catalog row must add the same shared transaction claim. Same-document, same-NAC-
authority, same-process, and same-key claims conflict normally.

Remote keys require the known observed node-identity evidence already required
by `remote-live`. Local keys deliberately use the exact profile key because a
stopped node may have no node identity. Actor, credential, command key,
operation, attempt, request, owner, current publication/generation, labels, and
evidence-source metadata are excluded from resource identity. Thus actor or
publication switching cannot bypass an adapter-owned conflict, graceful stop
and force kill collide, and equal collection/DocID values on different proved
nodes do not collide.

Conflicting commands reject as occupied through R03.5 cancellation or atomic
ownership transfer. The shared command-resource authority retains the same
claims and byte reservation through wire review and execution. It releases only
after known pre-I/O cancellation, a verified command result, or a separate
reconciliation proving a safe terminal state. `outcome-unknown` and `result-
unverified` retain the claims and charge; neither ordinary request terminality,
materialization, nor post-transfer actor/context switching alone releases them.
Before transfer, a context replacement is known-local revocation and releases
the command. A later batch/saga owns independent per-command receipts but
reserves through this same index; v1 performs no cross-node fan-out.

Attempt, review, acknowledgement and adapter-preparation capabilities are
authority-local, one-shot where applicable, and never reusable across gateway
instances. A later retry creates a new attempt, newly prepared parameters,
current capability evidence, and fresh application and wire review. R03.5
emits no retry or verification effect.

## 11. Preparation receipt and future terminal truth

### 11.1 R03.5 preparation receipt

Every R03.5 local preparation receipt is deterministic after normalization,
bounded, recursively frozen, and tied privately to one authentic attempt,
review and sealed preparation record. Its safe public DTO is exactly:

```text
CommandPreparationReceipt {
  receiptRevision
  catalogRevision
  intentRevision
  parameterBindingRevision
  reviewRevision
  commandKey
  operationId
  boundary
  readWriteClass
  requestClass
  contextGeneration
  deploymentPolicyGeneration
  capabilityGeneration
  actorKind: "anonymous" | "identified" | "unresolved"
  nodeEvidenceState
  capabilityState: "supported"
  target: { kind, cardinality: "one", identifiers: "withheld" }
  riskFacets
  confirmationClass
  acknowledgement: "not-recorded" | "recorded"
  reversibility
  idempotency
  retryPolicy
  concurrencyScope
  postconditionClass
  state: "reviewed" | "acknowledged" | "adapter-preparation-ready" |
         "cancelled-before-request-admission" |
         "revoked-before-request-admission"
  terminationReason
  request: "not-admitted"
  dispatch: "not-dispatched"
  externalAttempt: "not-attempted"
  outcome: "unavailable"
  omissionIds
  redactionPosture: "safe-local-summary"
}
```

The two terminal state names describe the invariant boundary, not the immediately
preceding local phase: cancellation or revocation may occur before or after local
sealing, but in R03.5 it is always known to occur before any R03.2 request
admission. Neither name claims that adapter preparation was never ready.

`terminationReason` is `none` for the first three states, `explicit-cancel` for
local cancellation, or one of `context-cleared`, `context-replaced`,
`context-republished`, `deployment-cleared`, `deployment-locked`,
`deployment-replaced`, `capability-cleared`, `capability-replaced`,
`parameter-released`, `parameter-authority-disposed`, or `gateway-disposed` for
revocation. `nodeEvidenceState` uses the existing closed evidence-state union.
Risk and omission arrays use the section 4.3 canonical tuples. No field accepts
arbitrary prose or an implementation-selected marker.

It excludes credentials, authorization values, private keys, seed/recovery
material, signer/vault content, raw environment, filesystem paths, raw queries/
documents/policies/schemas/Lens modules, exact parameters, raw request/response
bodies, unredacted errors/logs, typed phrases, hashes, and stable actor/node/
endpoint/target identifiers. The protected review is not copied into this safe
receipt. Protected receipt detail, persistence, copy and export require a later
user-controlled contract. No clock exists, so the receipt invents no time.

`stage` returns the first receipt and one opaque `PreparationRecordHandle`.
`acknowledge`, `sealForAdapterPreparation`, explicit cancellation, and authority
revocation atomically replace the record's current immutable receipt and return
the new safe snapshot when invoked directly. `snapshotPreparationReceipt`
accepts only that authentic gateway-local handle and returns the current safe
snapshot; `releasePreparationReceipt` drops the retained record exactly once.
The handle is a retrieval/release capability, while every returned receipt is a
detached evidence value and never a command capability. Forged, copied, wrong-
gateway, released, or disposed handles reject without changing state. Previously
returned immutable receipt values are not rewritten, and releasing the current
record cannot make an attempt ID reusable.

Receipt release is terminal-only. While the current state is `reviewed`,
`acknowledged`, or `adapter-preparation-ready`, release returns
`active-preparation-record` and changes nothing; callers must cancel first. A
cancelled or revoked record can be released exactly once. This keeps later
receipt replacement and accounting unambiguous. Gateway disposal internally
revokes active records before clearing them; previously returned detached
receipts remain immutable evidence, while their handles become disposed.

The preparation receipt is not a final command receipt and has no succeeded,
failed, partial, outcome-unknown, verified, backend-accepted or externally-
attempted variant. No R03.5 API accepts an observation.

### 11.2 Future request and command outcomes

The future adapter reducer must preserve two separate terminal truths:

- R03.2 owns the immutable first-terminal **request outcome**. A completed
  transport remains request `completed`; timeout/loss and existing transaction
  ambiguity retain R03.2 `outcome-unknown`. R03.5 does not extend or reinterpret
  that union.
- The future command receipt owns **command result verification**. When the
  catalog requires a postcondition and the completed request lacks it, the
  command result is `result-unverified`, not succeeded and not a rewritten
  R03.2 request outcome.

Later verification is a separate read/evidence workflow with its own request
attempt. It cannot call `settle` again, mutate the original R03.2 terminal
snapshot, or republish a late original result. A future immutable reconciliation
receipt may reference and supersede the local interpretation of the original
command receipt while preserving both artifacts and evidence strength. Its API,
identity, authorization, adapter and persistence rules are explicitly deferred.

A success-returning no-op, empty body, HTTP 2xx, boolean, log line or arbitrary
caller object can never mint verified command success.

## 12. Diagnostics boundary

R03.4 diagnostic schema version 1 has exactly request, stream, parameter-
preparation, and Studio-build events. R03.5 does not silently add a command
event and creates no R03.2 request to project. Diagnostic rejection, disposal,
or capacity exhaustion never blocks, retries, seals, acknowledges, authorizes,
or changes command-preparation truth.

Adding a command diagnostic requires a diagnostic event/policy/manifest
revision, fixed catalog messages, privacy corpus, new golden, and renewed R03.4
audit. Receipts are not routed through diagnostics.

## 13. Failure taxonomy

Public failures use only the following exact non-echoing code union; each method
documents a closed subset in its TypeScript result:

```text
["invalid-gateway-options", "gateway-disposed", "invalid-publication",
 "no-current-context", "invalid-current-context", "current-context-stale",
 "parameter-preparation-rejected", "parameter-binding-capacity-exhausted",
 "parameter-byte-capacity-exhausted", "invalid-parameter-binding",
 "stale-parameter-binding", "unknown-command", "invalid-intent",
 "unsupported-runtime", "historical-context-prohibited", "read-only-policy",
 "invalid-deployment-policy", "deployment-policy-missing",
 "deployment-policy-locked", "deployment-policy-stale",
 "invalid-capability-snapshot", "capability-missing", "capability-unknown",
 "capability-unsupported", "capability-stale",
 "capability-inspection-denied", "capability-error",
 "capability-authority-mismatch", "remote-evidence-unavailable",
 "actor-precondition", "credential-precondition", "schema-precondition",
 "transaction-required", "transaction-prohibited", "transaction-mismatch",
 "transaction-scope-unproved", "nac-authority-unavailable",
 "nac-wildcard-prohibited", "attempt-already-used",
 "concurrency-occupied", "gateway-capacity-exhausted",
 "counter-exhausted", "invalid-review-lease", "invalid-ceremony",
 "invalid-acknowledgement-lease", "invalid-cancellation-lease",
 "invalid-preparation-lease", "parameter-seal-failed",
 "active-preparation-record", "invalid-preparation-record"]
```

Wrong authority, forgery, copying, release, consumption, cancellation, and
cross-gateway misuse collapse to the applicable `invalid-*-lease` or
`invalid-parameter-binding` code; public output never reveals which capability
check failed. Capability evidence states remain distinct because they are useful
eligibility facts, while structural capability forgery collapses to
`capability-authority-mismatch`.

Failures contain no original input, reflected key, command payload, typed
phrase, path, target identifier, digest, context key, error cause, stack, or
arbitrary message. Validation and reflection failures occur before state is
consumed.

## 14. Adversarial and acceptance matrix

A-011 must cover at least:

1. exact catalog revisions, definitions, enums, sort order and immutable public
   metadata golden;
2. no caller-defined command/metadata/handler and no safety downgrade;
3. every fixed family schema, parameter escalation and hard rejection,
   including canonical DocIDV0 golden/alias rejection and future authoritative
   round-trip mismatch deferral;
4. unknown/unlisted commands unavailable;
5. current-context publication, same-object republication, clear, every context-
   axis change, invalid cast/enum, explicit no-source-provenance claim, and stale
   pending/result parameter bindings, review, acknowledgement and seal;
6. deployment-policy authority state/generation/clear/replacement/wrong-
   authority matrix and invalidate-before-visible behavior;
7. exact whole capability-snapshot shape, unique normalized rows, replace/clear,
   context/generation matrix, every evidence state, and no authorization claim;
8. exact per-row read-only, deployment, runtime, temporal, remote/local evidence,
   actor, credential, schema, NAC wildcard and transaction-posture guards at
   stage, acknowledgement and seal;
9. current parameter preparation before/after publication, same-object
   republication, in-flight hashing, raw R03.3 identity forgery, wrapper copy,
   release, disposal, cross-authority/gateway, wrong-context and source mutation,
   plus explicit-cancel/internal-release, every authority-revoke/internal-release,
   external release, post-seal `releaseContext`/authority-dispose, both
   seal-versus-lifecycle orders, dispose-many and reentrant/double-release two-
   path proofs;
10. full protected application-intent review, all six exact tagged target shapes
    and matching safe target-kind golden, separate safe summary, exact parameter
    binding, and proof that equal summaries cannot share review or
    acknowledgement;
11. exact one-shot review, closed ceremony DTOs, phase-spanning cancellation
    lease, acknowledgement and parameter sealing, including cross-gateway,
    pre-seal seal/cancel/revocation races, successful-seal preservation, and
    sequential/post-seal cancel/revocation permutations;
12. exactly one winner and exact capacity release for every race;
13. direct R03.2 begin rejects for both caller-labeled reads and non-reads, while
    an authentic package-internal synthetic read-classifier grant preserves
    kernel tests without creating a production admission path;
14. opaque future admission grant and adapter-preparation lease expose no
    request owner/ingress lease, parameter tree, materializer or claim API;
15. all R03.5 cancellation is known pre-admission/pre-dispatch cancellation;
    active receipt release rejects, terminal release succeeds once, and receipt
    handles never authorize cancellation;
16. no automatic retry or graceful-stop-to-force-kill escalation, including
    idempotent/content-addressed declarations;
17. truncate/NAC/companion `require-none`, ACP non-atomicity, and no silent
    transaction detach for any immediate/external boundary;
18. R03.2 request outcome remains unchanged; future result-unverified versus
    request-completed distinction and verification deferral are locked in docs;
19. deterministic bounded immutable preparation receipts and protected/secret
    corpus absence from every safe summary, failure, snapshot and receipt;
20. accessor, symbol, non-enumerable, prototype, proxy, cycle, `toJSON`, Unicode,
    depth/member/byte and post-mint mutation attacks with no reflection echo;
21. pending-binding/attempt/review/acknowledgement/retained-byte/concurrency/
    receipt ceilings, exact v1 concurrency tuples, shared resource authority,
    repeated transfer/refill, disposal and no silent eviction;
22. diagnostics absence/non-influence and unchanged R03.4 exact golden;
23. package-root quarantine: no raw prepared-snapshot or sealed-lease inspector,
    arbitrary registry hook, generic success attester, wire materializer,
    execution claim, terminal observer, adapter executor or platform primitive;
24. import and boundary proof excluding UI/runtime/adapter/platform dependencies;
25. focused type/lint/unit/property/golden/privacy tests and full `npm run check`
    on the exact tree; and
26. future role-provenance proof and atomic materialization ownership transfer
    are locked before admission, and gateway-visible conflict plus aggregate byte
    ownership survives materialization and unknown/unverified outcomes;
27. fresh independent API/contract and security audits CLEAN after every
    correction and exact replay; and
28. permanent exclusive gateway registration for both coordinator and matching
    parameter authority, including same-pair, either-object reuse, disposed-
    object rebinding, failed-factory rollback, and package-internal construction
    attempts.

Synthetic fixtures use no real endpoint, DID, DocID, key, token, path, query,
policy, document, or secret. A conspicuous hostile sentinel corpus proves
omission and non-echoing behavior; sentinels never enter expected output
goldens.

## 15. Explicit deferrals

R03.5 does not provide:

- an actual DefraDB, GraphQL, HTTP, SSE, WASM, SourceHub or companion adapter;
- network, node, process, filesystem, keyring, storage or provider execution;
- exact wire-request materialization, preview, redaction, copy or review digest;
- final wire acknowledgement, R03.2 request admission/dispatch, executable
  parameter/request handoff, adapter observation, terminal settlement, command-
  result receipt or later verification/reconciliation API;
- the complete 67-command catalog or any shipped CLI-parity row;
- command-specific node start/identity-owner/no-encryption, policy-bound
  document creation, DAC Local/SourceHub, SourceHub signer/account/network,
  import/export, purge, overwrite, Lens, P2P or filesystem-path schemas;
- server DAC/NAC authorization prediction or local policy simulation;
- protected receipt details, persistence, export or a receipt ledger UI;
- user-presence, reauthentication, operating-system permission or native
  confirmation proof;
- time-based expiry, scheduling, automatic retry, reconnect or saga execution;
- command-specific verification adapters or production postcondition evidence;
- command diagnostic events or a diagnostic schema revision; or
- production UI, route, state store, styling, motion, asset or R01 promotion.

Each deferred command enters through a closed family source change. No generic
fallback, arbitrary shell, executable, argument vector, environment map,
working directory, glob, unresolved path, transport request, or caller-defined
handler is permitted.

## 16. Exit gate

Before source work:

- this contract, ADR-0007, `SECURITY.md`, architecture/requirements ownership,
  and A-011 agree;
- documentation format/content/link checks pass; and
- a fresh independent contract/security audit is CLEAN with no unresolved P0,
  P1, or correction-required P2 finding.

After source work:

- all A-011 focused tests and the complete aggregate pass on the exact tree;
- every P0/P1 or correction-required P2 finding is corrected and affected/full
  checks replayed;
- fresh independent API/contract and security reviewers return CLEAN;
- state/spec/testing/change records are current; and
- the focused source changes are committed without pushing.

Completion evidence, 2026-08-08: the bounded source implementation is present,
including the fixed proof catalog, authorities, shared command-resource owner,
current-publication parameter lifecycle, protected review, acknowledgement/
cancellation, adapter-preparation seal, safe receipts, and coordinator-bound
request grants. The focused matrix passes 170/170, the native aggregate passes
340/340, and canonical `npm run check` is PASS. Fresh final API/contract,
security, and corrected evidence/documentation audits are CLEAN with no
unresolved P0/P1 or correction-required P2. A-011 is PASS.

Neither gate closes R01 rendered evidence or R02 registry-backed install/audit/
CI certification. Makeover's locked Polar Aurora, Spectral Aperture, Causal
Aperture, density and motion decisions remain untouched because R03.5 has no UI.
