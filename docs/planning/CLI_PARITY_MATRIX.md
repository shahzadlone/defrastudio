# DefraDB CLI parity matrix

## 1. Contract

This matrix accounts for every leaf command in DefraDB revision
`30498038191bd9c4a46e44cfd6a5f25f6ba92c51`
(`v1.0.0-17-g304980381`). It is the coverage contract for making ordinary
DefraDB use CLI-optional.

Coverage at this revision:

- 10 root/local leaf commands;
- 57 `client` leaf commands;
- 67 total leaf commands;
- 67 specified graphical outcomes;
- 0 command workflows currently implemented. The committed R03.1 domain kernel
  and completed source-only R03.2 application coordination kernel claim no CLI-
  parity row; neither opens a node request or stream.

A row marked browser-capable describes a source/API-audited candidate in the
current DefraDB contract, not an implemented or behaviorally certified
DefraStudio screen. `STUDIO.md` owns the public feature status.

## 2. Runtime legend

| Code | Runtime | Meaning |
|---|---|---|
| HTTP | Browser direct | Existing DefraDB HTTP/GraphQL endpoint can perform the operation against a running node |
| WASM | Browser embedded candidate | Source/API audit found an embedded path. Release availability remains gated on a browser conformance probe observing the expected postcondition; export presence alone is insufficient |
| WASM-PROVEN | Browser embedded certified | A recorded browser conformance probe observed the operation and expected postcondition for the tracked build/environment |
| COMP | Local companion | Native filesystem, process, port, keyring, or binary access is required |
| LOCAL | Browser or companion | Pure local generation/inspection can be implemented without a running node |
| BROKER | Hosted service | A trusted tenant broker may perform the operation under separate policy; never implied by direct-connect mode |
| GAP | Contract gap | A safe/complete product needs a new or corrected engine/API contract |

Runtime policy:

- HTTP is preferred for normal commands against a running node.
- No row in this revision is yet labeled `WASM-PROVEN`; bare `WASM` is a
  candidate label, never behavioral certification.
- COMP replaces node-side path arguments with scoped native file handles or
  streaming adapters.
- Hosted mode disables unsafe node-side path, dump, and purge endpoints.
- A remote node profile never grants remote process/filesystem control.

## 3. Safety legend

| Code | Class | Required treatment |
|---|---|---|
| R | Read | No confirmation; cancellable/refreshable only as the contract supports |
| M | Mutation | Staged exact request, context capture, validation, result receipt |
| C | Consequential | Impact review, dependency/context verification, explicit confirmation |
| D | Destructive | Route-sized danger review, exact target, recovery/partial-failure statement |
| I | Irreversible | Typed confirmation and proof that preconditions still match |
| A | Authority-changing | Actor, authority mode, resource/relation/permission review and receipt |
| S | Secret-bearing | Protected input/output, no plaintext persistence/logging, encrypted-vault or memory-only handling, reveal/export ceremony |
| P | Privileged host | Companion permission, resolved path/process target, local audit |

Classes compose. `A/S`, for example, means authority-changing and
secret-bearing.

## 4. Common command context

All root commands inherit:

- `--rootdir`;
- `--log-level`;
- `--log-output`;
- `--log-format`;
- `--log-stacktrace`;
- `--log-source`;
- `--log-overrides`;
- `--no-log-color`.

All `client` commands inherit:

- `-i, --identity`;
- `--tx`;
- `--url`;
- `--audience`;
- `--source-hub-address`;
- the root logging flags.

The current CLI client always uses HTTP. Supplying `--identity` mints a token
with a 15-minute lifetime. The CLI auth path accepts a secp256k1 private key,
even though identity generation can also create Ed25519 identities. DefraStudio
must use opaque identity/vault handles and cannot assume both key types work in
every auth path.

## 5. Root and local commands: 10

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-001 | `defradb start` | Node profile editor; validate; start; readiness; logs; effective options; stop/restart | COMP | C/P; I for no-encryption | Missing config can be created by start; no separate init command. Typed controls must cover every start flag. No shell string. |
| CLI-002 | `defradb server-dump` | Offline internal-store diagnostic/export | COMP | C/S/P | Reads local Badger internals and can expose the entire store. Require stopped/exclusive root lease and sensitive-output review. Not ordinary remote diagnostics. |
| CLI-003 | `defradb identity new` | Identity creation ceremony and encrypted-vault import by default | LOCAL or COMP | S | Supports secp256k1 and Ed25519; output includes private/public key and DID. Private material is hidden, never logged, and either encrypted in the unlocked local vault after ceremony or kept memory-only. |
| CLI-004 | `defradb keyring new` | Initialize system/file keyring and required node keys | COMP | C/S/P; I on overwrite/no-encryption | Flags include no-encryption, no-peer-key, and force. Show every key omitted/created and exact overwrite target. |
| CLI-005 | `defradb keyring add` | Import one named secret/key | COMP | C/S/P | Current command accepts arbitrary name/value and may overwrite. Validate known key types where possible and separate create from overwrite review. |
| CLI-006 | `defradb keyring get` | High-risk private secret reveal/export | COMP | S/P | Raw hex output. Require reauthentication, explicit reveal/export, clipboard timeout guidance, and local audit; never used for normal identity selection. |
| CLI-007 | `defradb keyring list` | Key inventory with safe metadata | COMP | R/S/P | Lists names only. Do not automatically fetch values. Distinguish system/file backend and locked/unavailable state. |
| CLI-008 | `defradb sdl generate` | Select source structs/files or stdin, preview generated SDL, download/scoped save | LOCAL or COMP | R/P for files; C on overwrite | Supports multiple paths or `-`, output/overwrite, and searchable-encryption inclusion. Browser implementation needs parser/generator equivalence; companion uses scoped file handles. |
| CLI-009 | `defradb version` | Local binary/runtime compatibility panel | LOCAL or COMP | R | Supports text/JSON and full build details. Running-node version still needs capability/version evidence; local binary version is not proof of remote node version. |
| CLI-010 | `defradb wizard` | Graphical first-run node setup | COMP | C/S/P; I choices possible | Reimplement as typed workflow; do not automate the interactive TTY. Current CLI wizard hardcodes default root/address in places and must not be copied literally. |

### `start` option coverage

The node profile schema must cover:

- peers and P2P listen addresses;
- max transaction retries;
- Badger or memory store;
- value-log file size;
- P2P enabled, pubsub, and relay;
- allowed origins, URL, and token audience;
- TLS public/private key paths as a required pair;
- development mode;
- encryption at rest, searchable encryption, signing, and telemetry;
- default key type, selected identity, keyring backend/namespace/path, and
  no-keyring behavior;
- node ACP enablement, document ACP local/SourceHub mode, and SourceHub address;
- replicator retry intervals;
- root directory, secret file, and logging options.

`no-encryption` is irreversible for the datastore. Signing defaults on. A
development node without a keyring can use an ephemeral identity. The profile
must show requested options separately from effective node options.

## 6. Collections and documents: 10

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-011 | `client collection add` | SDL editor/import, authoritative validation, collection preview/create | HTTP, WASM | M | SDL argument/stdin/files in CLI. Studio uses a real AST and never drops unsupported directives. |
| CLI-012 | `client collection describe` | Collection/schema/version catalogue and detail | HTTP, WASM | R | Select by name, collection ID, or version ID; include inactive versions explicitly. Empty, unavailable, and unauthorized remain distinct. |
| CLI-013 | `client collection patch` | JSON Patch plus Lens migration proposal, diff, compatibility review | HTTP, WASM | C | Patch and migration can come from args/files. Preserve exact authoritative inputs and missing migration-path state. |
| CLI-014 | `client collection set-active` | Promote a selected schema version | HTTP, WASM | C | Activation is node-local. Show branch/LCA route, required verified inverse/forward stages, reindexing, saved-query impact, overlays, peers, and exact VersionID. |
| CLI-015 | `client collection delete` | Dependency-impact review and eligible collection/version deletion | HTTP, WASM | D | Only empty branch heads are eligible. Require explicit active-head, selected-heads, or all-versions scope because current default and stale comments disagree. |
| CLI-016 | `client collection truncate` | Permanent collection-state removal job in Danger Zone | HTTP; WASM capability review | D/I | Nontransactional and may partially complete. Show export option, affected scope, partial recovery, and action status. Not a normal delete-all button. |
| CLI-017 | `client document add` | Typed/JSON single or bulk add with encryption/signing choices | HTTP, WASM | M; S when encrypted | Supports object/array, selectors, document/field encryption, and tri-state signing. Block policy-bound creation without an actor: current DefraDB skips DAC registration and leaves it public. |
| CLI-018 | `client document get` | Document inspector with deleted/history context | HTTP, WASM | R | Select collection and optionally show deleted. Returned map is not automatically a complete history. |
| CLI-019 | `client document update` | Update one DocID or filter-selected documents with affected-result review | HTTP, WASM | M/C for filter | Requires updater plus exactly one DocID/filter. Filter mode returns count/IDs; single-ID response may have no body. Unknown outcome is not zero updates. |
| CLI-020 | `client document delete` | Soft-delete one/filter-selected documents with causal/history link | HTTP, WASM | C | This is a signed/encryption-aware CRDT soft deletion, not hard erasure. Filter mode can return count/IDs; history remains queryable. |

## 7. Query and transactions: 4

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-021 | `client query` | Persistent DQL workbench, variables, operation selection, results, subscriptions, Explain | HTTP, WASM | R/M based on parsed operation | Supports argument/stdin/file, operation, variables. Partial GraphQL data/errors stay together. Ordinary cancellation is Stop waiting unless a typed server receipt proves cancellation. A dispatched side effect remains outcome unknown after stop/loss/deadline. Browser-WASM subscriptions are unavailable at this revision because iterator cleanup is unproved; explicit-transaction subscriptions are unsupported because each event is evaluated in a fresh transaction. |
| CLI-022 | `client tx new` | Create read-only/writable transaction in transaction tray | HTTP, WASM | C for writable | Supports read-only and TTL. HTTP default idle TTL is 60s, but authoritative remaining TTL is not returned. Cross-origin use is currently blocked by missing `x-defradb-tx` CORS allowance. HTTP transaction IDs are not actor/token-bound server-side, so shared or untrusted-node use is quarantined. |
| CLI-023 | `client tx commit` | Commit reviewed transaction | HTTP, WASM | C | Show locally known issued operations, not an invented server write set. Commit conflict can leave transaction available for retry/discard. Possession of an ID is not server-proven actor ownership at this revision. |
| CLI-024 | `client tx discard` | Discard/roll back transaction and verify result | HTTP, WASM | C | Verify HTTP discard directly; one current Go client path drops discard transport errors. Interrupted transaction remains uncertain until verified, and an ID alone is not an actor-bound authorization fact. |

Explain is a query directive rather than a separate CLI command. DefraStudio
still treats its three modes as product capabilities:

- Simple: non-executing semantic plan.
- Debug: non-executing internal plan structure.
- Execute: executes the plan and returns work counters instead of ordinary
  results.

Mutation Execute Explain can commit and remains disabled until the dedicated
always-discard transaction safety gate in `QUERY_ANALYSIS_WORKBENCH.md` passes.

## 8. Standard and encrypted indexes: 6

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-025 | `client index new` | Index designer and asynchronous backfill action | HTTP, WASM | C | Fields include ASC/DESC, optional name and uniqueness. Accumulated counter fields cannot be indexed. Permissioned collections work at this revision despite a stale client comment. |
| CLI-026 | `client index list` | Index inventory with lifecycle and field definitions | HTTP, WASM | R | Lifecycle includes building, failed, ready. Never call building ready because descriptor exists. |
| CLI-027 | `client index delete` | Drop impact review and asynchronous removal action | HTTP, WASM | C/D | Stops query use immediately while entry removal continues asynchronously. No action cancellation contract. |
| CLI-028 | `client encrypted-index new` | Equality searchable-encryption index setup and readiness checks | HTTP, WASM with P2P/key limits | C/S | Equality-only. Requires searchable-encryption key and P2P/peer readiness; not an ordinary local index. |
| CLI-029 | `client encrypted-index list` | Per-collection/field encrypted-index inventory | HTTP, WASM with limits | R/S | Expose index state separately from encryption-at-rest, document encryption, and signing. |
| CLI-030 | `client encrypted-index delete` | Remove encrypted lookup capability with artifact-access warning | HTTP, WASM with limits | D/S | Can make corresponding remote artifacts inaccessible. Require capability/key/P2P consequence review. |

## 9. Lenses and views: 5

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-031 | `client lens add` | Lens configuration editor, validator, tester, registry add | HTTP, WASM | M | Config is content-addressed/idempotent. Module file/URL loads and runtime are untrusted/unbounded in current paths; use bounded bytes and preserve exact CID/config. |
| CLI-032 | `client lens list` | Lens library and dependency lookup | HTTP, WASM | R | Current listing returns full module payloads as data URIs, not metadata only. Lazy-load under quotas and map CIDs to authoritative configs. |
| CLI-033 | `client lens set` | Source-to-destination schema migration edge builder | HTTP, WASM; JS P2P gap | C | Missing definitions create placeholders. Missing inverse can degrade to identity; verify every reverse stage. Ordinary edge transforms are node-local and JS cannot sync/share them. |
| CLI-034 | `client view add` | Query/SDL/Lens-backed view creator with source/dependency preview | HTTP, WASM | C | Accepts query and SDL via direct/file forms plus optional Lens CID. Definition must round-trip authoritatively. |
| CLI-035 | `client view refresh` | Manual refresh action with actor/access warning | HTTP, WASM | C/A-sensitive | Current implementation can cache the refreshing actor's DAC-filtered result for future callers and clears then rebuilds non-atomically. Warn about shared/partial cache and block by default for actor-varying sources. |

## 10. ACP and identity administration: 10

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-036 | `client acp document policy add` | Strict policy editor/linter, permission/relation graph, add policy | HTTP, WASM | A/C | Current source is strict array-based YAML/JSON with automatic owner/reserved actor and exact read/update/delete labels. Add is immediate/nontransactional; list/get/edit/delete are engine gaps. |
| CLI-037 | `client acp document relationship add` | Grant relationship to actor for exact document | HTTP, WASM | A | Requires collection, relation, actor, DocID; actor may be wildcard `*`. Direct actors only. Wildcard can authorize anonymous users. ACP side effect is not rolled back by DefraDB transaction. |
| CLI-038 | `client acp document relationship delete` | Revoke relationship with consequence review | HTTP, WASM | A/C | Same exact identifiers as add. Warn about other grant paths, SourceHub finality and roughly three-second positive P2P access cache. Deletion emits no resync replay. |
| CLI-039 | `client acp node disable` | Disable node ACP through Security Center safety flow | HTTP; WASM only after NAC bootstrap/co-persistence proof | A/C | Exact result is `disabled temporarily`, which is fail-open for ordinary operations. Saved policy still controls re-enable. Not an ordinary switch. |
| CLI-040 | `client acp node re-enable` | Re-enable node ACP and verify status | HTTP; WASM only after NAC bootstrap/co-persistence proof | A/C | Dedicated recovery/admin command with result verification. |
| CLI-041 | `client acp node status` | Inspect node ACP state and evidence | HTTP; WASM current-session status | R/A | Exact states are not configured, enabled, disabled temporarily. Status is distinct from DAC backend and Studio read-only policy. Recovered-state claims require co-persistence proof. |
| CLI-042 | `client acp node relationship add` | Grant node admin relation | HTTP; WASM only after NAC bootstrap/persistence proof | A/C | Current node permission vocabulary maps to built-in admin relation. Show exact actor/relation and resulting scope. DefraStudio rejects wildcard `admin -> *` because it can authorize anonymous callers for every permission declared by the built-in NAC policy, including DAC bypass. |
| CLI-043 | `client acp node relationship delete` | Revoke node admin relation | HTTP; WASM only after NAC bootstrap/co-persistence proof | A/C | Prevent self-lockout where determinable; otherwise make uncertainty and recovery explicit. |
| CLI-044 | `client node-identity` | Public node trust/identity card | HTTP, WASM | R | Node identity is not actor identity. Store/display only approved public fingerprint/identifier. |
| CLI-045 | `client node-options` | Sanitized effective options and profile comparison | HTTP; WASM GAP | R | Native endpoint redacts keys/identity/signer. JS does not currently export node options. Requested and effective config are distinct. |

Document permissions include read, update, and delete, with update/delete
implying read. Node ACP has broader permissions currently expressed through
the admin relation. DefraStudio visualizes current contracts without inventing
more granular server behavior.

## 11. P2P and replication: 16

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-046 | `client p2p info` | Node P2P identity/listen information | HTTP; WASM dial-only/listener-less candidate | R | Does not imply connectivity, peer health, or replication. Browser-WASM has no reachable listener; do not present its configured/local address as dialable. Established sessions are full-duplex. |
| CLI-047 | `client p2p active-peers` | Live active-peer list and coordinated topology | HTTP; WASM constraints | R | Active connection only; no current latency, version, throughput, lag, or convergence metrics. |
| CLI-048 | `client p2p connect` | Validate multiaddrs and request connections | HTTP; WASM WebTransport-compatible only | C | Show each address result; transport connection is not interest or replication. |
| CLI-049 | `client p2p disconnect` | Disconnect selected addresses | HTTP; WASM constraints | C | Does not remove persistent interests or replicators unless separately commanded. |
| CLI-050 | `client p2p collection add` | Add persistent collection pubsub interests | HTTP, WASM | C | Interest/subscription is not outbound replicator or one-shot sync. |
| CLI-051 | `client p2p collection delete` | Remove collection interests with movement-impact review | HTTP, WASM | C | State what continuing replicators/connections remain. |
| CLI-052 | `client p2p collection list` | Collection-interest inventory | HTTP, WASM | R | Distinguish collection name/version/scope and observation freshness. |
| CLI-053 | `client p2p collection sync-versions` | One-shot schema-version sync job | HTTP; audited WASM unavailable/no-op | C | Optional timeout; may wait indefinitely without it. The current WASM implementation returns success without work, so export presence is not capability proof. Use a visible finite policy and real cancellation semantics where implemented. |
| CLI-054 | `client p2p collection sync-branchable` | One-shot branchable history sync | HTTP, WASM | C | Help/default timeout currently drifts from behavior; set explicit timeout. Does not create subscription. |
| CLI-055 | `client p2p document add` | Add persistent document interests | HTTP, WASM | C | Persistent interest is distinct from immediate document presence. |
| CLI-056 | `client p2p document delete` | Remove document interests | HTTP, WASM | C | Explain what locally present data and other movement intent remain. |
| CLI-057 | `client p2p document list` | Document-interest inventory | HTTP, WASM | R | Do not call the list replicated or synchronized documents. |
| CLI-058 | `client p2p document sync` | Bounded one-shot document sync job | HTTP, WASM | C | Requires collection and DocIDs; optional timeout. Final local presence/convergence requires separate verification. |
| CLI-059 | `client p2p replicator add` | Add outbound replicator for current/selected collection snapshot | HTTP; WASM source candidate, product proof-gated | C/A | Empty collection scope expands at dispatch to IDs of collections visible to the current actor; future collections are not included. Configuration commits before asynchronous connect/head push. Configured replicators are a P2P document-read bypass; show actor, exact snapshot, direction, peer, retry and unknown initial delivery. Browser exposure waits for dial and established-session interoperability proof. |
| CLI-060 | `client p2p replicator delete` | Remove all/selected replicator scope | HTTP; WASM source candidate, product proof-gated | C | A removal that leaves zero configured collection scope can asynchronously disconnect the peer; a removal that leaves scope does not. Neither removes separate interests. Show remaining scope, interests and connection state independently. |
| CLI-061 | `client p2p replicator list` | Replicator configuration and retry-state inventory | HTTP; WASM source candidate, product proof-gated | R | `active/inactive` and `LastStatusChange` are retry bookkeeping, not peer health, last successful delivery, lag, remote acceptance or convergence. For a never-failed active replicator the timestamp is creation time; while inactive it is the failure/inactive-since transition; after recovery it can be zero. |

## 12. Operations and sensitive commands: 6

| ID | Command | Graphical job | Runtime/API | Safety | Current caveats and acceptance |
|---|---|---|---|---|---|
| CLI-062 | `client action list` | Active/errored background-job center | HTTP, WASM | R | Current actions include truncate, view refresh, index backfill/drop. No completed history, rich progress, or public cancel. |
| CLI-063 | `client backup export` | Data Export: select collections, scope, destination, manifest | HTTP path endpoint exists; COMP/stream required; hosted disabled | C/S/P | This is document snapshot export, not complete backup: no history/ownership, DocIDs may change. Existing path can be overwritten. Development mode required. |
| CLI-064 | `client backup import` | Data Import: select file, validate, map target, execute, verify | HTTP path endpoint exists; COMP/stream required; hosted disabled | C/D/P | Development mode required. Target collections must exist. Node-side arbitrary path endpoint lacks NAC check; browser must not expose it directly. Not guaranteed reversible restore. |
| CLI-065 | `client block verify-signature` | Verify commit/block signature using public key/CID/type | HTTP, WASM | R | Distinguish valid, invalid, unsigned, malformed, missing key, unsupported, unauthorized, and failed. |
| CLI-066 | `client dump` | Development-only sensitive server diagnostic | HTTP endpoint exists; hosted disabled; WASM GAP | D/S | Current endpoint logs the entire store, returns no useful body, and lacks endpoint access check. Do not ship as ordinary remote button. |
| CLI-067 | `client purge` | Erase persistent state and restart local development node | HTTP endpoint exists but unsafe; COMP only in product; WASM GAP | D/I/P | Development-only. HTTP bypasses CLI force confirmation and lacks endpoint NAC check. Require exact root/node target, typed confirmation, local companion, and post-restart verification. |

## 13. Coverage by runtime

### Remote browser, same origin

Can cover most client commands through HTTP/GraphQL, subject to:

- transaction header CORS gap for cross-origin use;
- unsafe node-side path endpoints excluded;
- dump/purge endpoints excluded by product policy;
- no process, binary, local filesystem, or OS keyring control;
- coarse health and no general event/metrics endpoint.

### Hosted direct-connect and optional broker

Direct-connect can cover browser-safe HTTP/GraphQL/SSE commands when TLS,
origin policy, private-network restrictions, token audience and the node's
capabilities allow it. It cannot fix unsafe node-side file paths, expose remote
process ownership, or forward the current transaction header through a node
whose CORS policy rejects it.

An optional broker can mediate ordinary tenant-scoped database commands. It
must disable or replace node-side paths, block arbitrary private/link-local
destinations, enforce tenant authorization, isolate credentials, and never
imply ownership of remote node processes.

### Browser-WASM

The current JS API covers most database, ACP, P2P, transaction, Lens, view, and
action operations, with notable gaps:

- database Level state and in-memory/default Local DAC/NAC state are not proven
  to persist and recover together;
- fresh NAC bootstrap cannot receive the selected actor through the audited JS
  node-start context;
- dial-only WebTransport with no reachable browser listener, full-duplex
  established sessions, and required certificate-hash compatible dialing;
- no HTTP server;
- no node-options export; purge/reset and collection-version sync include
  unavailable/no-op paths and must not report success;
- file path operations need a virtual filesystem/download bridge;
- calls expose no AbortSignal and transaction handles are not removed after
  commit/discard;
- the subscription async iterator has no repository-proven close/return bridge,
  so Browser-WASM subscriptions remain unavailable rather than leaking a reader
  or claiming cleanup;
- full/public identity parsing lacks a consistent key-type discriminator;
- SourceHub global JS bridge calls need a versioned actor/account/signer
  handshake;
- no P2P Lens sharing in the JS runtime.

Browser P2P is a source-level candidate only. DefraStudio exposes no browser
P2P product controls until recorded tests prove compatible dialing and useful
full-duplex established-session behavior for the pinned runtime/build.

Across runtimes, subscription support requires one application owner and one
ingress reader per epoch plus contract-specific close and continued drain/drop
until cleanup is proved. The current event path has no initial snapshot, resume
cursor, sequence/event ID, replay, exactly-once guarantee, or total ordering.
Explicit-transaction subscription is not a parity claim at this audited
revision.

### Local companion

Required for broader reviewed local automation and full safe CLI parity:

- node start/stop/config/process status/logs;
- binary version/digest and future controlled installation;
- local root/store/port/TLS/secret-file handling;
- OS/file keyring;
- scoped file import/export/SDL/config/dump;
- guarded local purge and offline server dump.

The companion should use native Go/library and HTTP contracts plus a narrow
privileged RPC. The current C ABI alone does not cover backup/import/export,
purge, debug dump, keyring, wizard, or offline server dump.

## 14. Safety exceptions that block literal parity

DefraStudio intentionally does not reproduce unsafe CLI/API ergonomics:

- It does not accept raw private keys as an ordinary connection field.
- It does not expose node-side arbitrary path backup/import endpoints to a
  browser or hosted user.
- It does not expose debug dump as an ordinary remote action.
- It does not expose purge merely because the HTTP route exists.
- It does not call document soft delete a hard delete.
- It does not call document snapshot export a complete backup.
- It does not imply truncate is atomic or recoverable.
- It does not call Execute Explain non-executing.
- It does not silently rely on cross-origin transactions while the required
  header is blocked by CORS.
- It does not treat view cache refresh as identity-neutral.
- It does not treat peer connection, interests, replicators, sync jobs, local
  presence, or convergence as synonyms.

Parity means the user can complete the safe underlying job and inspect the
exact operation. It does not mean reproducing every dangerous input surface.

## 15. Matrix maintenance

On every supported DefraDB revision change:

1. regenerate/list the authoritative command tree;
2. diff leaf commands, inherited flags, options, examples, and HTTP/JS/C ABI
   handlers;
3. update row IDs without reusing removed IDs;
4. update capability/version fixtures;
5. add or change GUI jobs and safety classifications;
6. run parity tests for all implemented rows in every claimed runtime;
7. move removed commands to an append-only compatibility appendix;
8. update `STUDIO.md`, `STATE.md`, release compatibility, and migration notes.

A row is complete only when its UI workflow, command schema, adapter contract,
safety behavior, automated tests, manual evidence, and documentation all pass.
