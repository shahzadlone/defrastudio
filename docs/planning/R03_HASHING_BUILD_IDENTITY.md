# R03.3 deterministic parameter preparation and Studio build identity

> Status: completed source-only implementation contract. A-009, the aggregate,
> and independent API, contract, and security audits pass after correction and
> replay. Centralized redaction/diagnostics remains a separate R03.4 slice.

## 1. Purpose

R03.3 closes two trust seams left deliberately open by R03.1 and R03.2:

1. a syntactically valid `sha256:` value does not prove which parameter value
   was hashed; and
2. a version or Git revision alone does not identify the Studio source/build
   inputs that produced a runtime artifact.

The slice prepares a bounded immutable JSON parameter snapshot, derives its
domain-separated SHA-256 identity through an application-owned port, and mints
an opaque, runtime-verifiable parameter capability. Request, stream, and query-
key admission then accept that capability instead of a caller-supplied digest.

It also validates and fingerprints a deterministic DefraStudio build descriptor
whose missing or dirty evidence remains explicit. Studio build identity stays
separate from node build evidence, upstream compatibility certification,
emitted artifact checksums, signatures, and release attestations.

This slice adds no browser/Node crypto implementation, adapter, request/stream
execution, cache, storage, clock, timer, persistence, export, diagnostics,
redaction, analytics, UI, node behavior, or command execution.

## 2. Layer and dependency boundary

R03.3 adds no third-party dependency and no new workspace.

```text
@defrastudio/domain
  canonical hash/build meaning, brands, parsers, immutable DTO contracts

@defrastudio/application
  SHA-256 port, provider conformance gate, bounded canonical preparation,
  opaque parameter authority, Studio build-identity resolution

future infrastructure
  Web Crypto/companion hashing and compile-time metadata providers
```

Domain and application production code import no Node, browser, crypto,
filesystem, environment, Git, build-tool, storage, network, or clock API. Native
Node crypto is permitted only as a test oracle. A future infrastructure package
must implement the application port and pass the same checked-in vectors before
it can mint identities.

## 3. Threat boundary

### 3.1 Bare digest forgery

`parseParamsHash` validates representation only. It is an untrusted ingress
parser and cannot attest derivation. A caller could otherwise choose the same
shape-valid digest for materially different same-context parameters and force a
cache or coordination collision.

R03.3 therefore introduces an opaque `PreparedParameterIdentity`. Only a
successfully initialized parameter authority can mint one. Runtime provenance
is checked through private object-identity records, not a public property or a
TypeScript brand alone.

### 3.2 Hash/handoff time of check and time of use

Hashing a mutable object and later dispatching the original alias is unsafe.
Preparation canonicalizes and captures the exact parameter snapshot before the
asynchronous digest call. Mutating the source afterward cannot change the
prepared snapshot or its identity. The R03.5 command gateway must transfer and
seal that captured snapshot through the authority without dispatching it; a
later adapter must consume it once, materialize and review the exact wire
request, then admit/claim immediately before I/O. Neither stage may re-read the
original object.

### 3.3 Hashes are correlatable metadata

Plain SHA-256 is integrity/correlation data, not redaction, confidentiality, or
anonymity. Low-entropy parameters may be guessable. A parameter hash may enter
an internal query key and source-only lifecycle snapshot, but it is excluded
from general diagnostic/export schemas unless a later, separate review contract
explicitly allows it. It never authorizes an operation.

### 3.4 Live object inspection

The canonicalizer accepts bounded inert application data, not arbitrary host
objects. It never invokes accessors or coercion hooks. It rejects accessors,
symbol/non-enumerable properties, non-plain prototypes, sparse arrays, and
unsupported types. Proxy reflection can execute a proxy trap and a hostile trap
can fail to terminate; adapters must parse untrusted bytes into bounded inert
data before preparation. Reflection failures are caught and mapped to a fixed
error with no exception text.

## 4. Canonical parameter contract

### 4.1 Revision and hash envelope

The canonicalization contract is `defrastudio-json-v1`.

The exact digest input is UTF-8 encoding of:

```text
defrastudio.params\0defrastudio-json-v1\0<canonical-json>
```

The result is `sha256:` followed by exactly 64 lowercase hexadecimal digits.
No other algorithm, encoding, domain, or fallback is accepted.

### 4.2 Accepted value grammar

The accepted value is exactly one recursively composed JSON value:

- `null`;
- boolean;
- finite ECMAScript number;
- string containing well-formed UTF-16;
- dense array, preserving item order; or
- plain `Object.prototype`/null-prototype record with own, enumerable,
  string-keyed data properties.

Object keys sort lexicographically by UTF-16 code unit before serialization.
Valid strings are preserved exactly; NFC/NFD normalization is forbidden because
it could alias distinct values actually sent to DefraDB. JSON escaping is
deterministic. Finite numbers use ECMAScript JSON number serialization and
negative zero canonicalizes to `0`.

The root value counts as one value node. Object keys do not count as value
nodes. A root primitive has container depth 0; entering a root array/object sets
container depth to 1, and each nested array/object increments it. Limits are
inclusive: exactly the maximum passes and maximum plus one rejects.

After Unicode/number validation, string keys/values and numbers use exact
ECMAScript JSON scalar serialization. Array/object punctuation is the literal
ASCII JSON grammar with no whitespace. `canonicalByteLength` and the authority's
retained-byte budget count only the canonical JSON UTF-8 payload; the fixed hash
domain envelope is excluded. The byte ceiling is enforced incrementally before
each emitted token is retained or concatenated, so an over-limit value is never
first materialized as an unbounded canonical string.

The canonicalizer rejects:

- `undefined`, `bigint`, symbol, function, `NaN`, and infinities;
- lone UTF-16 surrogates;
- sparse arrays and custom array properties;
- cycles;
- accessors;
- symbol-keyed or non-enumerable properties;
- dates, maps, sets, typed arrays, class instances, and other prototypes; and
- values whose reflection fails.

Duplicate JSON source keys must be rejected by the future adapter parser before
materialization; an already materialized object cannot prove whether its source
contained duplicates.

### 4.3 Hard ceilings

The implementation fails closed at these non-configurable maxima:

| Budget | Maximum |
|---|---:|
| Container depth | 64 |
| Total value nodes | 100,000 |
| Members/items in one container | 10,000 |
| Object-key length | 1,024 UTF-16 code units |
| Individual string length | 1,048,576 UTF-16 code units |
| Canonical UTF-8 bytes | 16 MiB |
| Active identities per authority | 100,000 |
| Retained canonical bytes per authority | 256 MiB |

An authority defaults to at most 1,000 active identities and 64 MiB retained
canonical bytes. The exported 100,000/256 MiB values are absolute contract
ceilings for any future authority implementation, not selectable settings in
this source authority: its built-in 1,000/64 MiB policy is also its current
maximum configurable policy, and callers may only lower it. Counters use safe
integers and reject before overflow.

Large binary, file, upload, and streaming identities are later explicit
contracts. They are not coerced into this JSON grammar.

## 5. SHA-256 port and conformance gate

The application owns a minimal asynchronous byte-digest port. Initialization
must pass known-answer vectors for empty input, ASCII, embedded NUL, BMP Unicode,
and supplementary-plane Unicode. Each result must be an independent 32-byte
`Uint8Array`, and the provider must not mutate the supplied bytes.

Thrown/rejected calls, mutation, a wrong digest, a wrong length/type, or any
failed vector returns a fixed `hash-provider-unavailable` result. The failure
does not include the thrown value, error, message, stack, input, or digest. No
empty, weak, caller-supplied, or alternative hash is used as fallback.

For every real digest, the authority passes a disposable copy of the UTF-8 hash
envelope, never its retained canonical snapshot. It compares that disposable
copy with a pre-call copy after the await and rejects a mutating provider. A
provider may still retain its disposable input; infrastructure implementations
are trusted with protected transient bytes and must prove non-retention in their
own gate.

The conformance test proves algorithm/UTF-8 wiring against known vectors. It
does not make a malicious provider trustworthy and must not be described as a
cryptographic attestation.

## 6. Prepared parameter authority

One parameter authority belongs to an active Studio workspace/runtime session.
Preparation receives the complete structural `ContextSnapshot` plus inert
parameters and returns either a controlled error or an opaque frozen identity
containing only:

- canonicalization revision;
- canonical SHA-256 identity;
- canonical byte length; and
- value-node count.

Canonical content remains private and unreachable through package-public APIs.
The
identity, lifecycle snapshots, effects, errors, and JSON serialization never
contain the raw/canonical parameter text or source object.

`ParamsHash` remains the R03.1 representation-only brand produced by
`parseParamsHash`. Only a successful authority digest is cast internally to the
distinct `CanonicalParamsHash` role carried by validated metadata, coordination
snapshots, and query-key version 2; no public parser mints that role.

Canonicalization is synchronous. Before awaiting the hash port, the authority
atomically reserves both one active slot and the exact canonical-byte budget.
Concurrent preparations therefore cannot pass capacity checks on stale totals.
Every throw, rejected/malformed/mutating digest, or failed continuation releases
its reservation exactly once. Context revocation marks matching in-flight
preparations obsolete and prevents a late digest from minting an identity, but
their capacity remains charged until the non-cancellable provider call settles.
This prevents repeated revoke-and-reprepare cycles from exceeding the authority
budget while a provider hangs. Authority disposal closes admission permanently,
marks every in-flight preparation obsolete, and may therefore clear its own
accounting immediately. No asynchronous continuation can resurrect a revoked or
disposed authority record.

`authority.snapshot()` reports minted live identities and retained canonical
bytes only. It intentionally excludes pending reservation counts/bytes, so a
revoked preparation waiting on a non-cancellable provider can keep admission at
capacity while the public snapshot reports zero active identities and zero
retained bytes. R03.4 diagnostics must not reinterpret that snapshot as proof
that no provider work is pending.

The private record binds the identity to the structural context captured at
preparation. Resolution fails for a forged, released, wrong-authority, or
wrong-context identity. Release removes retained canonical content and capacity
accounting. Context revocation can synchronously release matching prepared
content. Authority disposal closes future admission and clears registered
records and local counters immediately; it cannot erase canonical data retained
by an in-flight continuation, cancel a provider call, or erase a disposable byte
copy retained by that provider. Capacity exhaustion is explicit and never
evicts a live identity silently.

R03.3 request and stream admission replaced bare `paramsHash` input with the
opaque identity. It validates provenance and exact structural context before
storing only the derived canonical hash. A forged object carrying a copied hash
is rejected. Existing stop, terminal, cleanup, and outcome truth remain
unchanged. Admission is coordination only: releasing the prepared identity
afterward does not retroactively rewrite an admitted lifecycle record, but that
record also does not authorize or execute dispatch.

ADR-0007 subsequently hardens R03.2 request admission so every request requires
an authentic classification grant. For a command, R03.5 first wraps preparation
in an exact current-publication capability, rejects raw/stale identities, then
atomically moves the still-live authority snapshot and its non-read grant into a
non-dispatchable adapter-preparation lease before request admission. A future adapter gate
must materialize and present the exact wire request, then consume the sealed
grant for admission and claim dispatch immediately before I/O. Stream reconnect
uses the already admitted correlation hash and is not parameter re-dispatch.

No package-public R03.3 API returns canonical text, bytes, or the captured value.
Colocated tests may exercise a package-private seam without exporting it. R03.5
owns the first production transfer into a one-shot adapter-preparation lease,
including clone, lifetime, release, and single-consumer rules. A later adapter
contract owns the first executable consumer.

## 7. Query-key revision

The query-key contract advances from version 1 to version 2 and contains both
`defrastudio-json-v1` and the canonical parameter hash. Raw key assembly is not
a package-public domain API. Application
`makePreparedQueryKey(authority, identity, exactContext, operation)` validates
the authority-minted object identity and exact structural context at runtime
before it assembles the frozen key. A TypeScript-only canonical-hash brand is
not accepted as runtime provenance.

No persisted cache exists in the current product. A future cache must still
quarantine or invalidate version-1 entries; it may not silently reinterpret
them as version 2.

## 8. DefraStudio build identity

### 8.1 Exact descriptor

The build contract is `defrastudio-studio-build-v1`. Its exact top-level keys
are `contractRevision`, `product`, `productVersion`, `artifact`, `channel`,
`source`, `packageLockFingerprint`, `toolchain`, and `compatibility`. A
descriptor contains only:

- product literal `defrastudio`;
- semantic product version;
- artifact: `studio` or `component-workbench`;
- channel: `development`, `test`, `preview`, or `release`;
- source evidence:
  - known Git revision (exactly 40 or 64 lowercase hexadecimal digits), clean/
    dirty state, and SHA-256 source-inventory fingerprint; or
  - unavailable with a bounded error code;
- package-lock SHA-256 fingerprint;
- exact toolchain object keys `node`, `npm`, `typescript`, and `vite`, each with
  a canonical Semantic Versioning 2.0.0 value without a leading `v`; and
- audited compatibility-manifest fingerprint or explicit unavailable reason.

Unknown and extra keys are rejected. The descriptor is cloned and recursively
frozen before use.

Product/tool versions use the complete SemVer 2.0.0 grammar: three numeric core
components without leading zeroes except literal zero, optional dot-separated
prerelease identifiers, and optional dot-separated build identifiers. Empty
identifiers, illegal characters, and leading-zero numeric prerelease identifiers
reject. Every version string is bounded to 128 code units.

The build fingerprint hashes the canonical descriptor under a distinct domain:

```text
defrastudio.studio-build\0defrastudio-studio-build-v1\0<canonical-descriptor>
```

Parameter and build domains cannot produce interchangeable branded values.

### 8.2 Release eligibility and evidence strength

A descriptor whose channel is `release` may still parse with dirty or
unavailable evidence so the product can report the exact gap. The derived field
is named `releaseEvidenceComplete`, not `releaseEligible`: it is true only for
the `studio` artifact, known clean source evidence, a known audited compatibility
manifest, and exact declared toolchain versions Node 24.13.1, npm 11.17.0,
TypeScript 6.0.3, and Vite 8.0.16. The candidate-only `component-workbench`
artifact is always false until a separate R01 promotion contract authorizes a
release artifact. A lockfile pin is not an observed tool version: the current
cached Vite 8.0.3 build probe must therefore remain structurally incomplete.
Development/test/preview always report `releaseEvidenceComplete: false` because
they are not release descriptors. This derived value proves only structural
completeness of caller/self-reported metadata; it never authorizes or approves a
release. External install, audit, artifact, signature, provenance, and human
release gates remain authoritative.

The descriptor excludes build time, branch, username, hostname, absolute path,
locale, timezone, arbitrary environment variables, credentials, and source
content. Observation time belongs to a later reproducibility record, not the
deterministic identity.

Studio build identity is self-reported consistency evidence. A modified bundle
can modify the descriptor and fingerprint together. It cannot authorize a
command or prove origin. Emitted artifact checksums, signatures, SBOMs, SLSA or
other attestations remain external release evidence and must use distinct types.
Selected-node build evidence and the upstream compatibility combination also
remain distinct.

Release-evidence assessment accepts only the exact detached descriptor object
minted by `parseStudioBuildDescriptorV1`; a cast, spread copy, or arbitrary
JavaScript object is rejected before property reflection. This runtime
provenance check prevents the public structural helper from turning a
TypeScript-only assertion into `releaseEvidenceComplete: true`.

### 8.3 Application resolver

`resolveStudioBuildIdentity(service, metadataPort)` accepts only an authentic
conformance-gated SHA-256 service and an exact own-data-property
`loadDescriptor` function. On success it returns one recursively immutable
record containing exactly:

- `descriptor`, the validated and detached `StudioBuildDescriptorV1`;
- `fingerprint`, the domain-separated Studio build fingerprint;
- `releaseEvidenceComplete`, the structural completeness boolean; and
- `releaseEvidenceGaps`, the frozen list of exact missing/mismatched evidence.

Its controlled failure categories are `build-metadata-provider-unavailable`,
`invalid-build-descriptor` with a fixed schema error, and
`build-fingerprint-unavailable`. Provider exceptions, values, messages, and
stacks are never echoed. The source-only resolver owns no timeout, cancellation,
environment read, or production metadata provider; a non-settling provider and
trusted observation remain future infrastructure concerns.

## 9. Acceptance criteria

1. Every accepted primitive/container canonicalizes deterministically; object
   insertion order does not matter and array order does.
2. Unsupported, ambiguous, cyclic, accessor-bearing, sparse, malformed Unicode,
   over-depth, over-count, over-string, and over-byte inputs fail with controlled
   codes and no raw reflection.
3. A bounded generated JSON corpus proves canonicalization idempotence and
   equality across object-key permutations. Selected leaf mutations change the
   identity for the corpus without claiming mathematical collision absence.
4. The SHA-256 port passes exact known-answer vectors. Every malformed, mutating,
   throwing, rejecting, or incorrect provider fails closed without fallback.
   Real digests use a disposable copy and every failure releases capacity.
5. Original input mutation after preparation cannot change the captured
   snapshot, hash, or query key.
   Concurrent capacity races, context revocation, and disposal while a digest is
   pending cannot mint late identities or leak reservations.
6. Forged, copied, released, cross-authority, and wrong-context parameter
   identities fail before request/stream ownership is claimed or a query key is
   returned.
7. Request and stream public ingress cannot accept a bare `ParamsHash`; compile-
   time and runtime negative tests cover this boundary.
8. Application query-key version 2 includes the canonicalization revision and
   computed canonical hash. Version 1 cannot alias it, and no package-public
   bare/brand-only assembler bypasses the authority.
9. Tokens, effects, lifecycle snapshots, errors, and release results contain no
   raw/canonical parameters. Parameter hashes are documented as linkable and
   non-export-safe.
10. Build metadata rejects missing, extra, malformed, secret-bearing, or
    non-deterministic fields. Every meaningful accepted field changes the build
    fingerprint.
11. Dirty/unavailable release metadata parses with explicit gaps and
    `releaseEvidenceComplete: false`; development channels, the candidate
    workbench, and mismatched declared toolchains are never structurally release-
    complete. Studio source/build, node build, compatibility, and artifact
    attestation types remain distinct, and structural completeness is never
    described as release authorization.
12. Parameter/build domain separation, exact goldens, immutable outputs, strict
    TypeScript, dependency/boundary checks, and the full repository aggregate
    pass.
13. At least one fresh independent audit is CLEAN after all corrections before
    the R03.3 commit.
14. No package-public API returns canonical parameter content. Package exports
    and boundary tests lock this absence through R03.5; the later adapter
    materialization contract must preserve one-shot private access.

## 10. Evolution and bump policy

- Any change to the accepted parameter grammar, scalar serialization, Unicode
  policy, key ordering, limits, domain envelope, identity shape, or retained-
  value semantics requires a new canonicalization revision. Any corresponding
  query-key shape change requires a new query-key version.
- Historical query-key and canonicalization fixtures remain checked in as
  migration/quarantine evidence. A new reader may not reinterpret an older
  tuple or digest under the new contract.
- Any build descriptor key, union, validation rule, domain envelope, or
  fingerprint meaning change requires a new Studio build-contract revision and
  a new golden fingerprint.
- Changing the expected Node, npm, TypeScript, or Vite declaration requires one
  reviewed changeset covering package metadata, the lockfile, toolchain guards,
  the dependency register, build assessment, goldens, A-009, R02 exact-install
  evidence, and a fresh independent audit.
- Compatibility evidence may become `known` and `audited` only after the exact
  DefraDB, Lens, ACP, and SourceHub combination passes the upstream
  compatibility workflow. A caller declaration alone is never certification.

The checked-in ledger entry is A-009. Browser, screenshot, keyboard, screen-
reader, responsive, and visual checks are not applicable to this source-only
slice. R01 rendered validation and R02 registry-backed exact-install/audit/CI
remain separate and open.

## 11. Explicit deferrals

- Web Crypto, companion, worker, or hardware hashing implementation;
- binary/file/streaming and canonical GraphQL-document hashing;
- HMAC pseudonyms, signatures, or collision-response migration;
- persistent cache migration beyond the version-2 quarantine rule;
- runtime build-metadata generation/injection into the production sentinel;
- emitted artifact/SBOM/signature/attestation verification;
- node/DefraDB build handshake and upstream certification execution;
- replacement of the package-private retained-snapshot store with an authority-
  validated, one-shot R03.5 adapter-preparation lease;
- single-capture inert build-metadata decoding and controlled normalization of
  runtime current-context objects at future adapter boundaries;
- redaction, structured diagnostic events, manifests, export, analytics, and
  protected-content review; and
- the command gateway and later actual dispatch of captured parameters.

R03.4 owns centralized redaction and structured diagnostics. R03.5 owns the
command gateway. Each receives its own ADR, ledger, aggregate, independent clean
audit, and focused commit.
