# Access Studio: DAC, NAC, identity, policies, and relationships

## 1. Contract

- Status: source-backed R00 product contract.
- Evidence date: 2026-08-02.
- DefraDB evidence revision:
  `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.
- Scope: document access control (DAC), node access control (NAC), Local and
  SourceHub DAC, identities/tokens/audiences, policies, collection bindings,
  ownership, actor relationships, P2P access, configuration, validation,
  diagnostics and missing contracts.
- Product implementation status: specified, not implemented.
- R01 selection overlay: DefraStudio configures no additional NAC recovery
  administrator, never exposes node identity as an ordinary actor, supports
  browser and companion SourceHub signer bridges, and uses encrypted-vault
  identity persistence after an explicit ceremony. These are product choices;
  they do not alter DefraDB engine semantics.

This document owns access-control behavior. The product summary is in
[STUDIO.md](../../STUDIO.md). Node host/keyring boundaries are in
[NODE_CONTROL_PLANE.md](NODE_CONTROL_PLANE.md).

## 2. Access layers

DefraStudio presents four independent layers:

| Layer | Question | Current authority |
|---|---|---|
| Transport authentication | Who signed this request/token and for which audience? | HTTP/P2P token verification |
| DAC | May this actor access this document or branch history? | Local or SourceHub document ACP |
| NAC | May this actor perform this node operation? | Local node ACP |
| Studio safety policy | May this UI session issue a change? | Local command gateway/read-only policy |

Authentication does not imply DAC or NAC authorization. NAC administrator does
not imply document ownership unless a bypass permission applies. Studio read-
only mode is not a DefraDB policy.

DefraStudio visualizes configuration, applicability, returned verdicts, and
postconditions; DefraDB and the selected ACP backend remain authoritative. The
UI may block a separately specified Studio safety hazard or validate a request
locally, but it never duplicates policy evaluation or presents a local preview
as the node's access decision.

## 3. Strong domain types

The implementation should use branded/discriminated types rather than generic
strings:

- `DacBackend = Local | SourceHubNative | SourceHubWasm`;
- `NacStatus = NotConfigured | Enabled | DisabledTemporarily`;
- `PolicyID`;
- `PolicyResourceName`;
- `CollectionID`;
- `CollectionVersionID`;
- `DocID`;
- `SourceHubObjectUUID`;
- `DID`;
- `PeerID`;
- `SourceHubAccount`;
- `AudienceHost`;
- `PermissionName`;
- `RelationName`;
- `PermissionExpr` AST;
- `RelationshipSubject = ActorDID | AllActors | Object | Userset`;
- `AccessVerdict` plus explicit evidence basis.

Public DefraDB relationship mutation currently supports only direct actor and
wildcard subjects. Object/userset variants remain representable for policy
understanding but disabled in the mutation form with an engine-gap explanation.

## 4. DAC model and truth table

Document ACP is constructed for normal nodes and defaults to Local DAC. The
effective evaluation at the audited revision is:

| State | Current result |
|---|---|
| Collection has no policy | Public |
| Collection has policy but document object is unregistered | Public |
| Document object registered | Evaluate policy |
| Enabled NAC grants `bypass-dac` | Allowed |
| Exact direct-document path uses current node identity | Allowed by that path's audited short circuit; do not generalize to query, history, P2P, transfer, or control-plane paths |
| Relevant actor relationship is `*` | Anonymous and authenticated actors can qualify |

### 4.1 Critical public-document hazard

Creating a document in a policy-bound collection without an identity skips ACP
registration. The document remains public.

DefraStudio rules:

- if the collection has a policy and no actor identity is active, block normal
  creation;
- explain **This document will not be registered with DAC and will be public**;
- an expert intentional-public override, if retained, requires explicit
  acknowledgement and a receipt;
- after creation, verify registration/owner when a public inspection contract
  exists;
- until verification exists, report **Registration requested; not observable**
  rather than protected.

This warning is not a small toast and cannot be hidden behind `?` help.

### 4.2 Bypass paths

- The exact direct-document access path has a current-node-identity short
  circuit. Query filtering uses a different generic DAC check, and history,
  P2P, import/export, and control-plane paths have their own contracts. Studio
  never advertises one universal node-identity DAC bypass.
- Enabled NAC can authorize `bypass-dac`.
- Configured replicator peers are trusted as a P2P document-read bypass.

Each basis must be visible in access evidence when the selected public contract
can expose it. DefraStudio never reduces these to `allowed` without basis.

The primary applicability vocabulary is:

- `not applicable`;
- `public - no policy`;
- `public - unregistered`;
- `enforced`;
- `bypassed - <exact basis>`;
- `unknown`;
- `upstream ungated`;
- `blocked by Studio safety policy`.

Backend, collection binding, object registration, actor, bypass, returned
verdict, provenance, and observation time are separate fields. Query rows,
counts, and aggregates are actor-visible results, never global totals unless
the server proves them.

## 5. Branchable collection access

A branchable collection adds a collection-level ACP object using CollectionID
when created with an identity.

Document visibility and history visibility can differ:

- direct document read permission can expose a document;
- a public/unregistered document inside a private branchable collection can
  still require collection-object read authority to expose collection history;
- protected history can therefore appear empty while current document data is
  visible.

Access Studio shows two rows:

- **Document state access**;
- **Branchable collection history access**.

It never assumes one verdict from the other.

## 6. DAC backends

### 6.1 Local DAC

- default document authority;
- in-memory when its configured path is empty;
- persistent data under the node's Local DAC store when configured;
- reset closes, deletes and recreates that local store;
- supplied DID becomes policy creator;
- relationships remain node-local and do not synchronize automatically.

Local DAC is suitable for one node or deliberately node-local authority. In a
multi-node comparison, identical policies/relationships cannot be assumed.

### 6.2 SourceHub DAC, native

Requires:

- chain ID;
- gRPC address;
- Comet RPC address;
- signer;
- node/request identity as required by each operation;
- configured token audience/account context.

Current mutations broadcast and await chain transactions with a fixed gas
setting. The configured signer account is the actual chain creator even though
DefraDB also validates a creator DID input. Object/relationship commands use a
TokenIdentity carried in a node-signed bearer policy command.

Access Studio distinguishes:

1. request actor DID;
2. requested policy creator;
3. SourceHub transaction signer;
4. bearer `authorized_account`;
5. resulting chain transaction/finality observation.

ResetState is not implemented for native SourceHub DAC; a global node purge can
log this failure and continue. Product purge receipts cannot claim SourceHub
authority was erased.

### 6.3 SourceHub DAC, browser/WASM

R01 selects both supported signing routes: a companion/native signer bridge
and a browser bridge. They are separate capabilities with separate readiness,
actor, account, network, and receipt evidence; selecting both never permits a
silent fallback between them.

The JS bridge depends on external global functions for policy, registration,
relationship and access operations. Its response contract is looser than the
native client and mutation identity is externalized to JavaScript. The current
Go wrapper does not pass the selected requester/creator actor to several bridge
mutations, so an external wallet/session account can drift from Studio context.

DefraStudio capability-gates every bridge function and validates return shapes
before use. Before a write, a versioned bridge handshake reports bridge
revision/capabilities, selected actor DID, bearer authorized account, external
signer/session account, network, and intended creator. Mismatch blocks dispatch
unless an exact supported delegation contract explains it. A missing/malformed
policy ID is an adapter error, not a product crash. Native and JS reset/finality
semantics remain separate. Raw signer keys never enter general UI state.

### 6.4 No silent fallback

Every access screen displays the backend and readiness. A Local failure does
not switch to SourceHub; a SourceHub failure does not switch to Local. Cached
access evidence is keyed by backend, network/chain, node, actor and policy
revision.

## 7. Current policy source contract

The accepted strict YAML shape is array-based:

```yaml
name: policy-name
description: Optional description
spec: ""
meta:
  key: value
resources:
  - name: books
    description: Optional description
    specs:
      - name: optional-spec
        args:
          key: value
    relations:
      - name: reader
        doc: Can read
        manages: []
        types:
          - actor
    permissions:
      - name: read
        doc: Read documents
        expr: reader
actor:
  relations: []
```

JSON is also accepted. Older map-shaped examples are incompatible and must not
seed templates.

### 7.1 Strict parsing

- resources, relations and permissions are arrays;
- unknown fields and duplicate keys are rejected;
- policy name is required;
- identifiers follow the selected policy grammar;
- source and normalized/effective views remain available.

### 7.2 Reserved and automatic structures

- `actor` is a reserved automatically created resource;
- `owner` is added automatically to every resource;
- owner manages every relation;
- owner is injected into every permission;
- users must not declare the local owner relation;
- local permission expressions must not explicitly reference owner.

The effective-policy preview shows these automatic additions without rewriting
the saved author source.

### 7.3 Current semantic traps

- Blank permission expression is valid and becomes owner-only. Lint warns:
  **Only the owner will receive this permission**.
- Adding identical policy definitions produces different IDs because IDs
  include sequence state.
- `resources[].specs` parses but current mapping drops it.
- Unknown top-level `spec` values can fall back to `NO_SPEC` rather than fail.
- `spec: defra` describes ACP Core generic read/write behavior, not DefraDB's
  required document permission interface.
- A policy can be persisted with no Defra-compatible resource; collection
  binding then fails later.

Studio flags dropped/ambiguous fields before persistence and never claims the
normalized policy equals the authored source without a round-trip proof.

### 7.4 Required DefraDB document permissions

A resource bound to a DefraDB collection must contain permission labels named
exactly:

- `read`;
- `update`;
- `delete`.

Current validation checks that the names exist, not that expressions are
semantically useful. Update/delete imply read through the document bridge.

## 8. Permission expression language

Current expression grammar supports:

- identifier: `reader`;
- tuple-to-userset: `group->member`;
- union: `+`;
- difference: `-`;
- intersection: `&`;
- parentheses.

Identifiers use `[A-Za-z][A-Za-z0-9_]*`.

The editor stores an expression AST and offers:

- token/source mode;
- visual expression tree;
- explicit parentheses in serialization;
- symbol completion from the selected resource;
- direct relation versus tuple-to-userset distinction;
- cycle/unknown symbol diagnostics;
- truth-table/simulation only through a local audited simulator or future
  server contract.

It never relies on users memorizing precedence, and visual/source switching is
lossless.

## 9. Relations, subjects, and management

Policy relation types can describe:

- direct actors;
- objects/resources;
- object usersets such as `resource->relation`.

Current DefraDB mutation endpoints construct only direct actor relationships;
wildcard `*` means all actors and can authorize anonymous requests.

`manages` grants the ability to mutate relationships. It does not itself grant
document data access unless the relation also appears in a permission
expression.

Owner tuples cannot be added/deleted as ordinary relationships. Registration
creates ownership. Ownership transfer, archive and unarchive exist in the
underlying ACP system but are not exposed by DefraDB.

### 9.1 Add relation workflow

1. Resolve selected collection VersionID, policy ID and resource.
2. Resolve exact DocID/object registration when API support exists.
3. Select relation from the policy resource.
4. Select direct actor DID or explicit `All actors (*)`.
5. Validate subject/relation/resource types.
6. Show management-authority requirement where knowable.
7. Preview potentially resulting permissions without calling it authoritative
   unless simulated by a real contract.
8. Highlight wildcard as a high-risk anonymous grant.
9. Show Local or SourceHub backend, identity/signer and transaction consequence.
10. Dispatch once, record new/already-existed result if available, then verify.

### 9.2 Remove relation workflow

1. Resolve exact actor/resource/relation tuple.
2. Show other observable permission paths without claiming completeness.
3. Show current actor and lockout/visibility consequence.
4. For SourceHub, show transaction/finality state.
5. For P2P, warn that a positive access cache can remain for about three
   seconds.
6. Explain that relationship deletion emits no equivalent resync event.
7. Dispatch once and verify removed/not-found/unknown.

### 9.3 Policy add, revise, unbind, and remove

- **Add policy** is engine-backed.
- **Edit policy definition** is not exposed by current DefraDB.
- **Delete policy definition** is not exposed.
- **List/get policy catalogue/source** is not exposed publicly.
- **Change/remove a collection policy binding** is rejected as an in-place
  patch at this revision.

DefraStudio therefore must not fake Remove Policy. It can:

- preserve locally authored policy files and receipts;
- add a new policy;
- create a new collection design/version through whatever future supported
  migration contract can bind a replacement;
- show `Remove definition` or `Unbind` as Engine gap with the exact missing API;
- never directly manipulate Local ACP storage or SourceHub behind DefraDB's
  public contract.

## 10. Collection policy binding

SDL syntax:

```graphql
@policy(id: "...", resource: "...")
```

Although GraphQL arguments appear optional, semantic validation requires both.
Validation categories include:

- both arguments missing;
- empty policy ID;
- empty resource name;
- ACP validation failed;
- policy does not exist;
- resource absent;
- missing required read/update/delete permission.

A binding is immutable on an existing version under current validation.
Materialized views cannot have their own policy.

The binding review shows policy/source availability, selected resource,
required permissions, auto-owner behavior, backend/network, new document
registration behavior and the no-anonymous-create safety rule.

## 11. NAC model

NAC is always backed by the local ACP engine even when logically disabled.
Exact public statuses are:

- `not configured`;
- `enabled`;
- `disabled temporarily`.

### 11.1 Bootstrap and persistence

- First bootstrap with NAC enabled requires an identity.
- The bootstrap identity owns the fixed node object.
- Persisted NAC status wins across restart; startup flags cannot override an
  already configured enabled/disabled instance.
- The current node identity is inherently authorized by the NAC check at the
  audited revision. Its DAC behavior remains path-specific as described in
  section 4.2.
- Owner authority cannot be removed through ordinary relationship APIs.
- Node identity, the original configured bootstrap owner, and mutable
  administrator grantees are separate. The configured owner is not replaceable
  through ordinary relationship/startup APIs; purge/reset may return the store
  to unconfigured for a later new bootstrap. Node identity is never shown in
  the ordinary actor picker.
- The public surface does not enumerate complete owner/admin membership;
  unavailable evidence remains unknown/not enumerable.
- A stopped node has no public, stable offline contract for reading persisted
  NAC status or ownership. Unless Studio already holds verifiable evidence for
  a newly created target, the launchpad reports **unknown until started** and
  does not derive an owner or startup override by reading internal store files.
  A controlled no-override start may observe `not configured`; only after a
  verified stop under the same target lease may Studio offer a new bootstrap
  restart.
- The audited Browser-WASM open path cannot pass a selected actor into fresh
  NAC bootstrap, so that workflow is unavailable pending a tested bridge.

### 11.2 Disabled temporarily is fail-open

Disabling NAC permits ordinary node operations while preserving the policy
used to authorize re-enable. UI copy must state **Node operations become
unrestricted while disabled**. It is not a pause icon or harmless toggle.

### 11.3 Administrator relation

The built-in policy has one explicit relation, `admin`. It manages itself and
backs the broad current node-permission vocabulary. The product does not invent
fine-grained roles because many current permission expressions resolve through
the same admin relation.

The command gateway categorically rejects NAC `admin -> *`. The wildcard can
match an empty/anonymous actor and the built-in administrator relation grants
every permission declared by the built-in NAC policy, including DAC bypass.
Document-relation wildcard is a separate high-risk workflow; it does not
justify wildcard node administrator.

The selected Studio recovery posture adds no dedicated recovery administrator
and prioritizes a safeguarded bootstrap owner in its guided recovery ceremony.
This does not remove DefraDB's ordinary exact-admin management or the current
node identity's inherent NAC authorization. Those are engine facts, not extra
Studio recovery principals. Node identity remains absent from the ordinary
actor picker, and unreadable owner/admin membership is never reduced to an
`owner only` inventory claim.

### 11.4 NAC workflows

- status/readiness;
- bootstrap owner review;
- add administrator;
- remove administrator;
- disable temporarily;
- re-enable;
- exact permission-family reference;
- lockout/recovery analysis;
- post-change verification.

Removing an administrator requires another recoverable owner/admin path where
observable. Disable/re-enable uses a route-sized safety review.

## 12. NAC enforcement gaps

Current definitions cover many node permissions, but enforcement is incomplete.
Important currently ungated or insufficiently gated operations include:

- global development purge;
- development Data Import/Export;
- remote debug dump;
- node options;
- node identity;
- transaction control;
- some host/configuration operations outside DefraDB's data plane.

Several declared DAC/NAC lifecycle permissions have no current runtime call
sites. Some high-level operations first require generic collection access, so
the first denial may name a prerequisite rather than the intended operation.

DefraStudio's command gateway applies an additional product safety policy and
hosted mode disables known unsafe endpoints. It does not claim this repairs
node-side authorization for other clients.

## 13. ACP atomicity and lifecycle

ACP writes live in a separate Local store or SourceHub chain. They are not
transactionally coupled to DefraDB transactions:

- rolling back a DefraDB transaction does not remove a created policy;
- document relationship add/delete remains;
- NAC relationship changes remain;
- SourceHub transactions may already be broadcast/finalized;
- NAC in-memory status and a rolled-back descriptor write can diverge.

Rules:

- ACP mutations cannot be placed inside a transaction group implying atomic
  data/schema rollback;
- transaction tray marks them **Immediate external side effect**;
- schema preflight never adds a real policy as a disposable step;
- a combined schema+policy workflow executes separate commands and receipts
  with explicit partial-success recovery;
- outcome unknown requires inspection rather than blind retry.

Other gaps:

- policy edit/delete absent;
- collection binding immutable;
- soft delete does not archive object registration;
- no ACP-specific audit stream;
- relationship add emits a generic update replay, deletion does not.

## 14. Authentication and identity

### 14.1 Key types and algorithms

- secp256k1 / ES256K;
- Ed25519 / EdDSA.

Current CLI identity authentication accepts only secp256k1 private bytes even
though identity generation supports both. Capability checks attach supported
key type to each login/import path.

### 14.2 Token claims

Current JWT context can include:

- `sub`: encoded public key;
- `iss`: `did:key`;
- `iat`, `nbf`, `exp`;
- mandatory HTTP audience;
- custom key type;
- optional `authorized_account`.

HTTP audience is based on normalized request host/origin and includes the port.
Missing Authorization means anonymous. Current authentication failures can use
bare HTTP 403 rather than the normal JSON error envelope.

The adapter never trusts identity parsed from unverified claims; full token
verification is required before an authenticated context becomes active.

CLI-minted tokens currently default to 15 minutes; internal node/P2P tokens can
use a different lifetime. The UI shows issuer, subject, audience, key type,
not-before and expiry observations separately.

### 14.3 Identity roles

1. node signing/network identity;
2. NAC bootstrap owner;
3. current request actor;
4. policy creator;
5. SourceHub signer;
6. SourceHub authorized account;
7. HTTP audience host;
8. P2P audience peer.

No UI label uses just `Identity` when more than one role is present.

### 14.4 Vault persistence and node-identity replacement

Encrypted local-vault persistence is the R01 default after an explicit vault
creation/unlock ceremony. Plaintext private material and decrypted vault
contents are memory-only, are never placed in workspace drafts or telemetry,
and are cleared on lock, sign-out, or session expiry. A user can choose a
memory-only private session instead of durable encrypted persistence.

Replacing the configured node identity for an existing root is an authority-
changing operation because the current node identity is inherently NAC-
authorized. Studio requires the old and new public fingerprints, exact root/store
evidence, a NAC consequence warning, explicit confirmation, and a post-start
receipt. It never describes this as a cosmetic signer or networking change and
never equates the replacement identity with the original bootstrap owner.

## 15. P2P and access

Permissioned P2P, replicators and indexes are supported at this revision;
older prohibition comments/errors are stale.

Serving behavior includes:

- broad rules for definition, signature and Lens blocks;
- configured replicator peers bypassing ordinary document-read checks;
- other peers presenting a node identity token whose audience matches the
  serving peer ID;
- shared block access if the peer may read any owning document.

Positive access decisions are cached for roughly three seconds. Revocation can
therefore take that long to affect serving. New DAC relationship addition
emits a generic update replay to help newly authorized peers sync; deletion
does not emit an equivalent event.

Local DAC relation state does not automatically synchronize across nodes.
SourceHub DAC is the shared authority option for identity-based multi-node
relations.

## 16. Access verdict and error model

### 16.1 Verdict states

- granted;
- denied;
- public because no policy;
- public because unregistered;
- owner;
- wildcard;
- exact audited direct-document node-identity shortcut;
- NAC `bypass-dac`;
- trusted replicator bypass;
- unknown/protected;
- unsupported to inspect;
- backend unavailable;
- invalid request;
- unauthenticated;
- transport failure.

Only states directly proven by an exposed contract may be emitted. Current
public APIs lack complete decision explanation, so many reads remain unknown.

### 16.2 Error phases

- policy source parsing;
- policy structural validation;
- permission-expression validation;
- collection binding;
- actor/subject validation;
- authentication/token/audience;
- management authorization;
- DAC data authorization;
- NAC operation authorization;
- Local store;
- SourceHub broadcast/finality;
- P2P cached decision;
- transport/adapter;
- partial or unknown outcome.

Current ambiguous document errors can mean missing or unauthorized. The UI
uses **Not found or not authorized** and does not leak existence.

### 16.3 Fix cards

Safe deterministic suggestions include:

- convert obsolete map-shaped policy source to the current array shape after a
  reviewed diff;
- remove unknown/duplicate keys;
- add required policy name;
- remove explicit reserved actor/owner definitions;
- add exact read/update/delete permission labels;
- parenthesize a permission expression;
- choose a direct actor DID supported by the mutation API;
- explicitly select a supported document-relation wildcard with high-risk
  review; reject NAC administrator wildcard;
- activate an identity before creating a protected document;
- correct token audience host/port;
- configure missing SourceHub dependency;
- open policy/binding/relationship evidence.

Guidance never guesses a grant, changes backend, adds/removes a tuple, changes
actor, disables NAC, retries a SourceHub transaction or reveals a protected
object automatically.

## 17. Policy editor

### Layout

```text
backend/context band
source editor | structured policy tree
resources / relations / permissions / expression builder
effective owner additions and lints
validation / local simulation evidence
generated request and persistence review
```

Every structured option updates YAML/JSON live and has contextual `?` help.
Saved Studio drafts may be referenced by a collection/schema draft, but the
reference remains local until Add Policy returns and verifies an actual policy
ID/resource/backend. Collection creation is then a second command review; the
two writes are never presented as one atomic transaction.

### Strong checks

- strict YAML/JSON parse;
- duplicate/unknown fields;
- required policy name;
- identifier grammar;
- reserved actor/owner;
- relation types and `manages` references;
- expression AST symbols and tuple-to-userset shape;
- required DefraDB permission labels;
- blank owner-only expression warning;
- ignored specs and unknown spec warning;
- unsupported object/userset mutation coverage;
- selected collection resource compatibility;
- source/effective normalized diff.

### Simulation

The underlying ACP ecosystem has richer validation/explanation primitives, but
DefraDB does not expose them publicly. DefraStudio can ship local pure-policy
simulation only after conformance tests prove it matches the selected ACP Core
version. It remains labeled **Local simulation**, never node decision.

## 18. Access visualizations

### Exact tables first

- policies and local authored receipts;
- collection bindings;
- resources/permissions/relations;
- readable actor relationships;
- DAC backend/network status;
- NAC status/administrators;
- identity/token roles;
- access checks and observations.

### Graph overlay

Distinct node shapes:

- actor;
- all actors;
- object/resource;
- userset;
- policy resource;
- permission;
- relation;
- collection binding;
- node/NAC object.

Distinct edges:

- direct relation tuple;
- manages;
- permission expression reference;
- collection policy binding;
- owner automatic authority;
- tuple-to-userset expansion;
- observed bypass basis.

Protected/unreadable relationships become explicit unknown boundaries. Every
graph has synchronized tables, keyboard traversal, legend, counts, source and
freshness. The product does not construct a complete effective graph from an
empty/denied response.

## 19. Contextual `?` help

Required focusable/clickable/hoverable topics:

- DAC versus NAC and evaluation order;
- Local versus SourceHub DAC;
- transport auth versus authorization;
- node/request/policy-creator/signer/account identity;
- token audience and reverse proxy host/port;
- public unregistered document hazard;
- automatic owner authority;
- wildcard/anonymous access;
- update/delete implying read;
- document versus branch-history access;
- branchable collection ACP object;
- `bypass-dac`;
- trusted replicator bypass;
- relation management versus data permission;
- expression union/difference/intersection/tuple-to-userset;
- unsupported object/userset mutations;
- immutable collection policy binding;
- ACP immediate nontransactional side effect;
- existence-hiding error;
- P2P revocation cache;
- NAC disabled/fail-open;
- owner/admin lockout.

Help contains definition and consequence. Blocking public-document, wildcard,
NAC-disable, lockout and nontransactional warnings remain visible outside
hover.

## 20. Missing public APIs

High-value DefraDB gaps for a complete Access Studio:

- policy list/catalogue/get/raw source;
- normalized/effective policy view;
- validate/lint/dry-run without persistence;
- edit/delete policy;
- resource/relation/permission discovery;
- list/filter relationships;
- object registration and owner inspection;
- batch access simulation;
- decision/path explanation;
- management-authority check;
- collections using a policy;
- archive/unarchive/ownership transfer;
- object/userset relation mutation;
- DAC backend status and SourceHub health/finality;
- NAC policy/admin introspection;
- ACP-specific audit/event history;
- adequate NAC gates for purge/import/export/dump/options/identity;
- atomic composition or an explicit saga contract across data and ACP.

A local simulator or broker can expose only narrowly audited pure validation.
It must not reach behind DefraDB to mutate ACP storage.

## 21. Acceptance matrix

### Policy

- current YAML and JSON arrays;
- obsolete map-shape diagnostic and reviewed conversion;
- duplicate/unknown fields;
- missing name;
- reserved actor/owner;
- blank owner-only permission;
- required read/update/delete labels;
- `specs`/unknown `spec` warnings;
- direct, union, difference, intersection and tuple-to-userset expressions;
- invalid/cyclic/unknown symbols;
- unsupported object/userset administration;
- source/effective owner additions;
- add policy success, duplicate-definition/new-ID behavior, failure and unknown
  SourceHub outcome;
- edit/delete/list shown as unavailable, not fake controls.

### Binding and document lifecycle

- collection without policy public;
- policy-bound anonymous document creation blocked;
- intentional-public expert acknowledgement if retained;
- registered owner access;
- wildcard anonymous access;
- update/delete implies read;
- immutable policy binding;
- materialized view policy rejection;
- document versus branchable history visibility;
- soft delete leaving ACP registration.

### Relationships

- valid direct actor add/remove;
- wildcard high-risk add/remove;
- invalid DID/relation/resource;
- owner tuple prohibited;
- already-exists/not-found/idempotence evidence;
- manages does not imply data permission;
- other observable grant paths on revoke;
- Local versus SourceHub result/finality;
- P2P three-second revocation window;
- addition replay versus deletion no replay.

### NAC

- not configured/enabled/disabled temporarily;
- bootstrap requires identity;
- node identity/owner behavior;
- persisted status overriding start flag;
- add/remove admin;
- lockout prevention;
- disabled fail-open warning;
- re-enable authorized by saved policy;
- known ungated route matrix.

### Identity/authentication

- secp256k1 and Ed25519 roles/capability;
- CLI auth narrower than generation;
- missing token anonymous;
- valid/expired/not-yet-valid/malformed token;
- missing/wrong audience including port;
- missing/invalid key type or subject;
- bare 403 normalization;
- node/actor/signer/account role separation;
- access-context cache invalidation.

### Atomicity and distributed behavior

- ACP mutation persists after DefraDB transaction discard;
- combined schema/ACP partial success and recovery receipt;
- Local relationships differ across nodes;
- SourceHub dependency/finality failure;
- replicator bypass;
- P2P shared block ownership;
- no unauthorized graph inference.

### Accessibility and resilience

- keyboard policy tree/expression/graph;
- table alternatives and non-color status;
- `?` help on focus/click/touch;
- visible blocking warnings;
- long DIDs/policy IDs/expressions/Unicode;
- 360 CSS pixels and 200 percent zoom;
- large policy/relationship lists with bounds;
- screen reader actor/resource/relation and authority-backend announcements.

## 22. Source evidence index

Primary audited paths in the read-only DefraDB checkout:

- `acp/acp.go`
- `acp/types/types.go`
- `acp/validation.go`
- `acp/dac/bridge.go`
- `internal/db/acp/register.go`
- `internal/db/acp/check.go`
- `internal/db/acp/nac.go`
- `internal/db/collection_acp.go`
- `internal/db/db_dac.go`
- `internal/db/db_nac.go`
- `internal/request/graphql/schema/types/types.go`
- `client/acp.go`
- `client/options/node.go`
- `http/handler_acp.go`
- `http/middleware.go`
- `internal/db/p2p/p2p.go`
- `node/node.go`
- `node/acp_dac.go`
- `node/acp_dac_source_hub.go`
- `acp/dac/source_hub_js.go`
- `examples/policy/dac_policy.yml`
- `tests/integration/acp/`

This index is internal audit evidence. Shipped help uses the selected node's
actual build/capabilities and does not expose checkout paths.
