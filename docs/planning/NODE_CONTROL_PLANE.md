# Node control plane

## 1. Decision

DefraStudio uses an optional authenticated local companion for filesystem,
keyring, binary, and process operations. Browser-only modes continue to manage
running nodes through public APIs and never receive an arbitrary shell.

The companion is required to make the GUI replace root-level CLI work such as
identity/keyring setup, SDL generation, local server dump, node creation,
start/stop/restart, local configuration, logs, and filesystem-backed transfer.

## 2. Boundary

```text
browser UI
  -> application command gateway
    -> generated versioned companion client
      -> authenticated loopback transport
        -> permission/session guard
          -> typed command handlers
            -> DefraDB library or exact binary invocation
              -> bounded structured events/results
```

No layer accepts a free-form command string, shell fragment, working directory,
environment map, or arbitrary executable path from the browser.

## 3. Deployment forms

### Initial release sequence

A small separately installed native companion:

- binds an ephemeral loopback port or operating-system local socket;
- displays its own one-time pairing code/approval;
- launches no browser automatically unless requested;
- exposes health, version, capabilities, pairing, and typed command endpoints;
- can be stopped independently;
- owns no remote account or cloud dependency.

The reviewed packaging order is Linux, then macOS, then Windows. The contract
is cross-platform from the start: each release must pass the same command,
path, process, keyring, update, and recovery suites before that platform is
claimed. The companion scope is broader reviewed local automation, not only
node start/stop, but every capability still enters through an allowlisted,
typed handler rather than a shell escape hatch.

### Later options

- Desktop wrapper that starts the same companion contract.
- DefraDB-bundled companion with a pinned protocol revision.
- Separately authorized remote agent for fleet operations.

The browser contract stays the same. Packaging does not change safety
semantics.

## 4. Pairing and session security

1. Companion starts unpaired and shows a short-lived one-time code locally.
2. Browser discovers only loopback candidates or accepts an explicit local
   address.
3. User verifies the application origin and enters/confirms the code.
4. Companion creates an origin-bound, short-lived, least-privilege session.
5. Browser stores the session handle in memory; a durable OS vault option can
   be added later.
6. Every request uses a nonce/sequence and anti-replay protection.
7. Idle and absolute expiry are visible. Re-pairing never resumes a command.
8. Companion UI/tray can list and revoke paired sessions.

Requirements:

- loopback only by default;
- deny wildcard origins;
- explicit allowed-origin match including scheme and port;
- TLS or operating-system local socket where practical; if loopback HTTP is
  used, strong bearer proof plus origin checking and anti-CSRF are mandatory;
- no browser private-network guidance that combines wildcard CORS and
  credentials;
- rate and body-size limits;
- structured audit events without secrets or private content;
- version negotiation before capability use.

## 5. Permission model

Permissions are granted by command family and optional resource scope:

| Permission | Examples | Default |
|---|---|---|
| inspect | binary version, paths, process status, effective config | allow after pairing |
| node-read | health and structured logs | allow after pairing |
| node-control | start, graceful stop, restart | ask once per profile or session |
| config-write | create/update typed profile config | ask per root/profile |
| file-read | import/SDL/config source | explicit file chooser/grant |
| file-write | export/dump/config destination | explicit file/directory grant |
| keyring-list | list safe entry metadata | explicit grant |
| keyring-secret | create/import/reveal/export key material | per-operation critical approval |
| destructive | purge, force kill, overwrite, remove local profile data | per-operation critical approval |

A permission grants a typed capability, not general access to a directory or
shell. The companion revalidates the resolved target on every command.

## 6. Typed command contract

Every command request contains:

- protocol revision;
- session and anti-replay data;
- command ID and correlation ID;
- command type and schema revision;
- expected profile/context revision;
- capability and permission requirements;
- structured, validated parameters;
- sensitive-field annotations;
- idempotency/retry class;
- user review digest;
- requested timeout and output budget.

Every response/event contains:

- command and correlation ID;
- accepted/rejected state;
- resolved safe target summary;
- lifecycle state and observation time;
- normalized result or typed error;
- effective version/capability context;
- redacted diagnostics;
- receipt data and verification status.

Command handlers cannot return raw environment variables, full process command
lines containing secrets, or unlimited stdout/stderr.

## 7. Command families

### Companion/system

- `companion.capabilities`
- `companion.session.inspect`
- `companion.session.revoke`
- `filesystem.chooseFile` through native user gesture integration
- `filesystem.chooseDirectory`
- `filesystem.inspectTarget`
- `filesystem.hashFile`

### DefraDB binary

- `binary.inspect`
- `binary.version`
- `binary.selectExisting`
- `binary.verifyDigest`

Automatic binary download, install, or upgrade is deferred until release
manifests, signatures/digests, provenance, rollback, and platform packaging are
specified. The first release uses an existing user-selected or bundled binary.

### Node profile/configuration

- `nodeProfile.create`
- `nodeProfile.inspect`
- `nodeProfile.update`
- `nodeProfile.compareEffective`
- `nodeProfile.validatePorts`
- `nodeProfile.validatePaths`
- `nodeProfile.archive` without deleting node data

### Process lifecycle

- `node.start`
- `node.status`
- `node.stopGraceful`
- `node.killForce` as a separate critical command
- `node.restart` as a composed stop/status/start/status workflow
- `node.logs.open`
- `node.logs.close`

### Root CLI-equivalent work

- `identity.new`
- `keyring.new`
- `keyring.add`
- `keyring.list`
- `keyring.get` with secret-safe variants
- `sdl.generate`
- `server.dump`
- `setup.wizard` as an application workflow, not invocation of an interactive
  terminal wizard
- `version.get`

Client commands against a running HTTP node should normally use the browser's
typed HTTP/GraphQL adapters. The companion is used only when file access,
keyring integration, same-machine network policy, or a local command contract
provides a real advantage.

## 8. Node profile schema

### Identity

- local profile ID and display name;
- environment label;
- binary reference and observed version/digest;
- root directory reference;
- created/last-run observations;
- local read-only and mutation confirmation policy.

### API and origins

- listen/connect URL;
- allowed origins;
- token audience;
- TLS public/private key path references;
- secret-file reference.

### Store

- datastore type: Badger or memory where supported;
- value-log file size;
- max transaction retries;
- root and store path evidence.

### Identity, keys, and encryption

- default key type;
- selected identity reference;
- keyring backend, namespace, and relative keyring path;
- no-keyring/ephemeral behavior;
- encryption-at-rest enabled/disabled at initialization;
- searchable encryption enabled/disabled;
- signing enabled/disabled.

### Access control

- document ACP backend as a discriminated Local DAC, native SourceHub DAC, or
  browser/WASM SourceHub bridge configuration;
- Local DAC in-memory/persistent path consequence;
- native SourceHub chain ID, gRPC, Comet RPC, signer reference, audience, and
  authorized-account context where relevant;
- requested NAC enablement, bootstrap owner identity, and the separately
  observed persisted status (`not configured`, `enabled`, or `disabled
  temporarily`);
- node identity, NAC owner, request actor, policy creator, SourceHub signer,
  and authorized account as different typed references.

### P2P

- P2P enabled;
- listen multiaddresses;
- bootstrap/explicit peers;
- pubsub;
- relay;
- replicator retry intervals.

### Operations

- development bundle;
- telemetry enablement/build support;
- log level, format, output, source, stack traces, color, and component
  overrides.

Every field maps to a DefraDB version/capability and has source, default,
validation, mutability, secret class, restart requirement, and consequence
metadata.

## 9. Configuration workflow

```text
choose intent -> select binary/root -> inspect existing state -> configure
typed groups -> validate -> show exact effective invocation/config -> review
irreversible choices -> create/update profile -> start -> compare accepted
node options -> record deviations
```

Intent templates:

- Ephemeral browser/local development.
- Persistent local development.
- Production-intent local node.
- Join an existing P2P environment.
- Custom advanced.

Templates populate fields but never hide their consequences. The user can
switch to the full reviewed configuration before creation.

## 10. Irreversible and consequential setup choices

### Encryption disabled

The node's `no-encryption` option warns that the choice cannot be undone. The
review names the new root directory, store, identity/keyring choices, and data
confidentiality consequence. It cannot be applied to a non-empty root through
an ordinary edit.

### Ephemeral/no keyring

The review explains restart identity/key loss and its effect on signatures,
authorization, encrypted data, and peer identity where applicable.

### Signing disabled

The review explains that future commit signature evidence will be absent; it
does not call the node insecure in every dimension.

### P2P disabled

The review explains that local query/storage can remain available while peer
movement features are unavailable.

### Development mode

The review enumerates the current DefraDB bundle, including purge availability
and temporary identity behavior, instead of relying on the label `development`.
It also states that current HTTP purge, Data Import/Export, and debug dump have
authorization gaps. Studio disables those direct routes and uses only the
trusted local companion with its own session/origin/target policy.

### NAC bootstrap and persistence

First NAC bootstrap requires a recoverable identity. The stored NAC status
wins on restart; startup flags cannot silently override an already configured
enabled or temporarily disabled node. `Disabled temporarily` is fail-open for
ordinary node operations and receives its own Access Studio workflow rather
than a profile toggle.

The launchpad always shows three separate references:

- node cryptographic identity/keyring handle;
- original configured NAC bootstrap-owner actor for an unconfigured node (not
  replaceable through ordinary relationship/startup APIs);
- ordinary request actor selected for later Studio commands.

For a provably new target, the user may enable NAC and select the bootstrap
owner before first start. The companion must pass that actor through the native
node-start context and verify observed NAC status after readiness. Current
DefraDB exposes no stable public contract for inspecting persisted NAC state or
ownership while an existing node is stopped. Such a target therefore shows
**unknown until started** and does not offer to replace an owner or override NAC
through a startup flag. Internal store layouts and `server-dump` output are not
a supported authority-inspection API. Any owner evidence that cannot be
enumerated remains unknown rather than inferred from the request actor or node
identity. If a controlled start without an owner override authoritatively
observes `not configured`, Studio may stop under the same exclusive target
lease and offer a separately reviewed owner-bootstrap restart.

### Node-identity replacement

Replacing the node identity for an existing root changes an inherently NAC-
authorized principal. The review shows the old and new public fingerprints,
exact root/store evidence, keyring source, and NAC consequence; requires an
explicit authority-changing confirmation; and verifies identity and NAC state
after restart. The workflow never presents the node identity as an ordinary
actor or as proof of the persisted bootstrap owner.

The audited Browser-WASM `open` path cannot carry the selected actor into fresh
NAC bootstrap. The same graphical field is therefore unavailable in that
runtime with an exact reason; it is never accepted and ignored.

## 11. Process state machine

```text
unknown -> stopped -> starting -> ready
                    |            |  |
                    v            |  v
                  failed <-------+ stopping -> stopped
                                      |
                                      v
                                  stop-failed

ready -> degraded only when concrete checks fail; no numeric health score
```

Observations include companion process state, OS process state, port state,
DefraDB health endpoint, node identity/API readiness, and configuration match.
`ready` requires the documented minimum set; a responding process without a
healthy API is not ready.

### Start

1. Validate session, permission, binary, root, path types, port, config, and
   secret references.
2. Classify a newly created target from Studio-owned creation evidence. Treat
   a stopped existing target's NAC state as unknown unless a versioned public
   offline inspection contract can prove otherwise.
3. When bootstrapping NAC, validate the selected recoverable owner and prove
   the chosen adapter passes it into node-start context.
4. Recompute the review digest.
5. Refuse if profile, target store, actor, identity, or persisted NAC evidence
   changed after review.
6. Start without shell interpolation using an argument vector or library API.
7. Capture bounded structured logs.
8. Observe process, ports, health, node identity, NAC status, and capabilities.
9. Return requested versus effective evidence, owner/status uncertainty, and
   receipt.

### Stop

1. Confirm exact profile/process identity.
2. Request graceful shutdown.
3. Observe process and port termination until the reviewed timeout.
4. If still running, return `stop timed out`; do not auto-kill.
5. Offer a separate force-kill review with data-loss/incomplete-write warning.

### Restart

Restart records separate stop and start results. If stop is uncertain or
failed, start does not proceed automatically.

## 12. Filesystem safety

- Paths are absolute after native selection and canonicalization.
- Never accept `$HOME`, `~`, unresolved variables, shell expansions, or globs.
- A directory grant is tied to a stable platform identity where possible and
  rechecked for replacement/symlink changes.
- Never recursively delete a workspace root, home, drive root, mount root, or
  ambiguous parent directory.
- Existing files are inspected before write; overwrite is a distinct command.
- Writes use same-directory temporary files, flush/close, hash/validate, then
  atomic rename where supported.
- Material deletions prefer trash/quarantine and record recovery location.
- Imports validate file type, size, archive paths/links/counts, and expanded
  size before extraction or parse.
- Dumps/exports state whether output is sensitive and whether an existing file
  will be replaced.
- Logs and config previews redact secret values while showing their source
  reference.

## 13. Keyring and secret safety

The default Studio identity-persistence route is an encrypted local vault after
an explicit creation/unlock ceremony. A memory-only private session remains
available. Plaintext and decrypted private material never enters durable
browser drafts, logs, analytics, command receipts, or general renderer state.
Companion-backed OS/file keyrings remain distinct stores referenced through
opaque handles; the Studio vault does not silently copy or replace them.

- System and file keyring backends are distinct.
- The UI lists safe metadata without retrieving private values.
- Key creation/import is a critical secret workflow with clipboard and backup
  guidance.
- Private key entry uses a protected input, no spellcheck/autocomplete, no
  analytics/logging, and clears memory references promptly.
- `get` can return public identity/fingerprint separately from an explicitly
  approved private reveal/export path.
- File-keyring paths remain relative to the approved DefraDB root where the
  CLI contract requires it and are checked for traversal.
- Companion never returns all key material in a list response.
- Key deletion is outside the first contract until recovery and engine
  semantics are specified.

## 14. Logs and observation

Log streams are bounded by:

- item count and approximate bytes;
- maximum line size;
- field/key allowlist or redaction rules;
- backpressure/drop counter;
- stream expiry and explicit stop;
- selected level/component/time filter.

The UI separates process stdout/stderr observations from node API health and
from telemetry. Log presence is not proof of command success.

## 15. Companion errors

Normalized categories:

- session expired/revoked;
- permission denied;
- protocol/capability mismatch;
- invalid command/parameter;
- review digest/context changed;
- target missing/wrong type/replaced;
- binary missing/unsupported/digest mismatch;
- path conflict/unsafe root;
- port conflict;
- process already running/not found/identity mismatch;
- start/stop timeout;
- command outcome unknown;
- output budget exceeded;
- keyring unavailable/locked/cancelled;
- file exists/overwrite not approved;
- DefraDB command rejected;
- internal companion failure.

Raw OS errors may be shown in a redacted advanced detail but never become the
application's only error model.

## 16. Audit and receipts

Local receipts contain:

- command type and schema/protocol revision;
- redacted parameter summary and review digest;
- user-visible profile/node target;
- companion and DefraDB version/digest;
- permission class;
- accepted/start/finish observations;
- normalized outcome and verification;
- output file hash or process identity where applicable;
- recovery or uncertainty notes.

Receipts exclude secrets, raw environment, private key values, secret file
content, and unredacted log lines. Receipt persistence is user-controlled.

## 17. Testing contract

### Unit/property

- generated command schema validation;
- path normalization/root rejection/link replacement;
- argument-vector generation with hostile strings;
- redaction invariants;
- permission and confirmation classification;
- review digest and context revision;
- process state reduction;
- log bounding/backpressure;
- config/version mapping round trips.

### Integration

- pair/revoke/expire and origin denial;
- each typed command against fixture binaries;
- process already running, port conflict, invalid root, locked keyring;
- graceful stop timeout and separate force kill;
- existing export target and atomic write failure;
- corrupted/malicious imports;
- companion/browser protocol skew;
- command outcome unknown and verification recovery.

### End to end

- create persistent development profile, start, query, stop;
- production-intent profile with no-encryption blocked until critical review;
- keyring identity creation without secret persistence/logging;
- configuration requested/effective comparison;
- server dump and Data Export (engine `backup export`) to an explicitly
  selected target;
- purge development node with exact target review;
- revoked companion session cannot issue or resume work.

Security review and platform-specific path/process tests are release blockers.

## 18. Initial implementation sequence

1. Command schema, evidence/error unions, generated client, and fake companion.
2. Pairing/session/permission protocol and conformance suite.
3. Binary inspect/version and node profile validation.
4. Start/status/logs/graceful stop against a disposable development fixture.
5. Effective node-options comparison.
6. Identity/keyring flows.
7. SDL generation and selected file operations.
8. Data Import/Export and server dump.
9. Purge and force-kill critical paths.
10. Packaging, update/provenance/rollback after the behavior is stable.

No production feature begins with purge, key reveal, or arbitrary binary
installation. The safe narrow protocol is proven first.
