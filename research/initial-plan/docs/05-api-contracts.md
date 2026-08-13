# 05 — API and capability contracts

## 1. Purpose

Defra Studio can build a substantial beta on DefraDB’s current HTTP, DQL, and GraphQL SSE surfaces. A trustworthy v1 also needs server-authoritative contracts for facts that the UI must not infer.

This document defines:

- the current public surface Studio can use;
- the gaps that constrain truthful UX;
- proposed versioned contracts;
- authorization, redaction, caching, and error rules;
- compatibility and contract-test requirements.

Proposed paths use `/api/v1/studio` as a planning namespace. Backend owners may choose a different stable namespace before implementation, but the resource semantics, versioning, and evidence rules are binding.

## 2. Current public surface

Validated against DefraDB commit `30498038191bd9c4a46e44cfd6a5f25f6ba92c51`.

### 2.1 Unversioned node routes

| Route | Use |
|---|---|
| `GET /health-check` | basic reachability |
| `GET /openapi.json` | HTTP contract discovery |
| static root | embedded Explorer/Studio assets when built with the Explorer tag |

### 2.2 Versioned API routes

The same router is mounted under `/api`, `/api/v0`, and `/api/v1`. Studio selects `/api/v1` after contract negotiation and does not rely on the unversioned alias for long-lived compatibility.

| Area | Current routes/capabilities |
|---|---|
| Node | public node identity, sanitized node options, NAC status, development purge |
| Collections | add, describe, patch, delete, set active/default version, set migration |
| Documents | create, get, update, soft delete, filtered update/delete, show deleted |
| Query | DQL GET/POST, introspection, variables, explain, GraphQL SSE |
| History | `_commits`, links, heads, depth, CID reconstruction, signature fields |
| Verification | block signature verification with supplied public key |
| Indexes | create/list/delete regular and encrypted indexes; lifecycle through actual list response/actions |
| Views/Lenses | add/list Lens, add view, refresh view |
| P2P | local peer info, active peers, connect/disconnect, interests, replicators, three one-shot sync scopes |
| ACP | add DAC policy, add/delete DAC relationship, add/delete NAC relationship, NAC enable/disable/status |
| Transactions | create with read-only and optional idle TTL, commit, discard, `x-defradb-tx` request header |
| Actions | list exposed action executions |
| Backup | server-path import/export in development mode |

### 2.3 DQL capability

The generated schema supports:

- typed collection queries and mutations;
- filters, nested relationships, order, limit, offset;
- groups and aggregates;
- aliases and variables;
- soft-deleted visibility;
- subscriptions over SSE;
- CID-based reconstruction;
- `_commits` with DocID/CID/depth/filter/order/group/page;
- simple and execution-backed explain;
- similarity fields for configured vectors.

Commit fields include causal height, CID, DocID, collection version ID, field name, encoded delta, heads, links, and signature details.

## 3. Confirmed current gaps

| Gap | Product consequence |
|---|---|
| No versioned capability/status document | UI must provisionally infer features from OpenAPI and node options. |
| No authoritative active-actor endpoint | Browser can parse token claims but cannot ask the server which identity/context it accepted without a benign request. |
| No policy/relationship list or access simulation | Access Lab cannot provide authoritative policy inspection or a decision trace. |
| Current verification returns empty success/error and requires a public key | UI cannot produce a complete structured signature state or signer-resolution evidence. |
| Commit delta is exposed as a string without a stable explanation contract | Browser-side “Why this value?” risks semantic drift. |
| Sync operations return only request completion/error | No durable job ID, progress, history, or unambiguous result lookup after disconnect. |
| Internal operational event bus is not publicly exposed | No authorized merge/action/peer lifecycle stream. |
| Action execution has no ID, timestamps, phases, progress, history, or declared retry/cancel | UI must show only current type/status/subject/reason. |
| P2P surface lacks scoped remote heads/auth/schema/key evidence | Matrix cells must remain unknown. |
| Transaction create returns only ID; no status endpoint | Remaining idle TTL and staged request list are client estimates. |
| No schema/Lens dry-run | Migration preview cannot be authoritative. |
| Current CORS omits `x-defradb-tx` | Hosted cross-origin transactions fail preflight. |
| OpenAPI index response schema is behind actual handler response | Generated-client-only UI would lose index lifecycle state. |

## 4. Contract conventions

### 4.1 Versioning

Every Studio-support contract contains:

- a stable contract name;
- semantic major/minor version;
- response schema revision;
- server DefraDB version;
- a request correlation ID.

Compatibility rules:

- Major version mismatch is incompatible.
- A newer minor version may add optional fields and enum values.
- Unknown enum values are preserved and rendered unsupported.
- Existing field meaning cannot change in a minor version.
- Removing a field or changing authorization semantics requires a major version.

### 4.2 Envelope

```json
{
  "contract": "defra.studio.capabilities",
  "version": "1.0",
  "revision": "sha256:2e95b683e4fbff431dd3ba8f466b66a6c9da2fc66db31ad51ec070fd046f0677",
  "serverVersion": "0.0.0-development",
  "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
  "data": {}
}
```

`serverVersion` above is illustrative development metadata, not a promise about DefraDB’s release numbering.

### 4.3 Evidence values

Fields that may be unavailable without making the whole response fail use:

```json
{
  "state": "known",
  "value": true,
  "source": "node-config"
}
```

Allowed `state` values:

- `known`
- `unknown`
- `unsupported`
- `not_authorized`
- `error`

An endpoint must not return a protected identifier inside `reason`.

### 4.4 Errors

Error body:

```json
{
  "error": {
    "code": "transaction_not_found",
    "message": "The transaction is no longer available.",
    "retryable": false,
    "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
    "details": {}
  }
}
```

Rules:

- `message` is safe for end users.
- `details` is schema-bound and authorization-filtered.
- Token-integrity errors do not reveal signature-oracle detail.
- Authorization-filtered absence uses the existing non-disclosure policy; responses do not prove an object exists.
- A partial success uses `200` with field-level evidence states, not an unstructured warning string.

### 4.5 Time

Server lifecycle timestamps are RFC 3339 UTC and state their meaning:

- `createdAt`
- `startedAt`
- `updatedAt`
- `finishedAt`
- `expiresAt`

Commit evidence does not gain a server timestamp unless the database introduces a separately defined verifiable or observation-time field. Causal height remains causal height.

### 4.6 Pagination

Cursor pagination shape:

```json
{
  "items": [],
  "page": {
    "nextCursor": null,
    "hasMore": false,
    "limit": 100
  }
}
```

Cursors are opaque, actor-bound, scope-bound, and short-lived. Clients do not parse them.

## 5. P0-01 — Capability and status

### Endpoint

`GET /api/v1/studio/capabilities`

### Authorization

Public safe metadata by default. Deployment may protect the endpoint through NAC, but doing so reduces hosted diagnostics. The response never includes paths, keys, tokens, peer private data, or credentials.

### Response

```json
{
  "contract": "defra.studio.capabilities",
  "version": "1.0",
  "revision": "sha256:2e95b683e4fbff431dd3ba8f466b66a6c9da2fc66db31ad51ec070fd046f0677",
  "serverVersion": "0.0.0-development",
  "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
  "data": {
    "api": {
      "versions": ["v1"],
      "preferred": "v1",
      "openapiRevision": "sha256:43a7161f9168c6819800f140407f5c026f1b92cc9664f52e4fb43728dc3f77f9"
    },
    "dql": {
      "enabled": true,
      "subscriptions": true,
      "explainModes": ["simple", "execute"],
      "timeTravel": true,
      "commitQueries": true
    },
    "features": {
      "p2p": {"state": "known", "value": true, "source": "node-config"},
      "pubsub": {"state": "known", "value": true, "source": "node-config"},
      "dac": {"state": "known", "value": "sourcehub", "source": "node-config"},
      "nac": {"state": "known", "value": "enabled", "source": "nac-status"},
      "blockSigning": {"state": "known", "value": true, "source": "node-config"},
      "documentEncryption": {"state": "known", "value": true, "source": "build"},
      "searchableEncryption": {"state": "known", "value": true, "source": "node-config"},
      "kms": {"state": "known", "value": "peer-to-peer", "source": "node-config"},
      "views": {"state": "known", "value": true, "source": "build"},
      "lenses": {"state": "known", "value": true, "source": "build"},
      "actions": {"state": "known", "value": true, "source": "build"},
      "operationalEvents": {"state": "unsupported", "requiredVersion": "1.0"},
      "accessSimulation": {"state": "unsupported", "requiredVersion": "1.0"},
      "commitExplanation": {"state": "unsupported", "requiredVersion": "1.0"},
      "syncJobs": {"state": "unsupported", "requiredVersion": "1.0"},
      "developmentOperations": {"state": "known", "value": false, "source": "node-config"}
    },
    "limits": {
      "defaultTransactionIdleTTLms": 60000,
      "maximumTransactionIdleTTLms": 60000,
      "maximumHistoryDepth": null,
      "maximumEventPageSize": 500,
      "maximumSyncJobHistory": 1000
    },
    "links": {
      "openapi": "/openapi.json",
      "graphql": "/api/v1/graphql",
      "identityContext": "/api/v1/studio/session",
      "events": "/api/v1/studio/events"
    }
  }
}
```

### Requirements

- Capability values reflect compiled and configured availability.
- A feature behind authorization can be supported even if the active actor cannot use it.
- Safe limits are authoritative.
- `revision` changes when capability semantics or values change.
- Cache response briefly and revalidate; configuration changes can alter it.

## 6. P0-02 — Accepted session and actor context

### Endpoint

`GET /api/v1/studio/session`

### Authorization

Optional bearer token under normal authentication middleware.

### Anonymous response

```json
{
  "contract": "defra.studio.session",
  "version": "1.0",
  "revision": "anonymous",
  "serverVersion": "0.0.0-development",
  "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
  "data": {
    "authentication": {
      "state": "anonymous"
    },
    "nodeIdentity": {
      "did": "did:key:z6MkhaXgBZDvotDgE4vT6CmhN7H5w6xJxFG4ByqYw3wV9x9U",
      "publicKey": "03b28dbeb320e0d4a08c1662159554e57dba9fbbb7e55cc5d8ebedeb82cfda7f1b"
    },
    "nac": {
      "state": "known",
      "value": "enabled",
      "source": "nac-status"
    }
  }
}
```

### Authenticated response

```json
{
  "contract": "defra.studio.session",
  "version": "1.0",
  "revision": "token-claims-v1",
  "serverVersion": "0.0.0-development",
  "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
  "data": {
    "authentication": {
      "state": "authenticated",
      "subjectPublicKey": "03b28dbeb320e0d4a08c1662159554e57dba9fbbb7e55cc5d8ebedeb82cfda7f1b",
      "did": "did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme",
      "keyType": "secp256k1",
      "audience": ["localhost:9181"],
      "expiresAt": "2026-07-28T16:30:00Z",
      "notBefore": "2026-07-28T15:30:00Z",
      "issuer": "did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme",
      "authorizedAccount": "cosmos1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqmcn030"
    },
    "nodeIdentity": {
      "did": "did:key:z6MkhaXgBZDvotDgE4vT6CmhN7H5w6xJxFG4ByqYw3wV9x9U",
      "publicKey": "03b28dbeb320e0d4a08c1662159554e57dba9fbbb7e55cc5d8ebedeb82cfda7f1b"
    },
    "nac": {
      "state": "known",
      "value": "enabled",
      "source": "nac-status"
    }
  }
}
```

### Requirements

- The endpoint reports the context accepted by server middleware.
- It never echoes the bearer token or private key.
- Expired, not-yet-valid, wrong-audience, malformed, and invalid-subject cases use stable safe error codes.
- The response may omit optional claims but cannot invent a DID.
- Cache is `private, no-store`.

## 7. P0-03 — Structured commit inspection and value explanation

### 7.1 Commit detail

`GET /api/v1/studio/history/commits/{cid}`

Query parameters:

- `docID` when ownership disambiguation is required;
- `include=delta,signature,encryption,dependencies`;
- `depth` with server maximum.

Response data:

```json
{
  "cid": "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
  "docID": {
    "state": "known",
    "value": "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8"
  },
  "collectionID": {
    "state": "known",
    "value": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy"
  },
  "collectionVersionID": {
    "state": "known",
    "value": "bafyreigxlgq4hdq7hsekw5zcv5t7dskr3yx64brlptu7uhgd6mwr6s5c2m"
  },
  "causalHeight": {
    "state": "known",
    "value": 12
  },
  "layer": {
    "state": "known",
    "value": "field"
  },
  "fieldName": {
    "state": "known",
    "value": "title"
  },
  "heads": [
    "bafyreif6p2acqj5ucxq4v3pk6ox3x3q2siqk4wpvq2jrrhrj6b72w4j5ne"
  ],
  "links": [],
  "delta": {
    "state": "known",
    "value": {
      "crdtType": "lww-register",
      "operation": "set",
      "decodedValue": "The Dispossessed",
      "encoding": "dag-cbor"
    }
  },
  "signature": {
    "state": "known",
    "value": {
      "presence": "signed",
      "signatureCID": "bafyreiahroau2f6p4frl5mfsr4cx2n44omjgt7r22kk3e6a6mrk4k6qaqi",
      "keyType": "secp256k1",
      "signer": "did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme"
    }
  },
  "encryption": {
    "state": "known",
    "value": {
      "encrypted": false,
      "encryptionCID": null,
      "keyAvailability": "not_applicable"
    }
  },
  "dependencies": {
    "state": "known",
    "value": {
      "complete": true,
      "reachableCount": 8,
      "missing": []
    }
  }
}
```

### 7.2 Why this value

`POST /api/v1/studio/history/explanations`

Request:

```json
{
  "collectionID": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy",
  "docID": "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8",
  "fieldName": "title",
  "heads": [
    "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
    "bafyreidw4e2qq7gqbmk6e3rmzluj7qv5z5e5dwjrhf7hldtz3jiqzv2tni"
  ]
}
```

Response data:

```json
{
  "scope": {
    "collectionID": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy",
    "docID": "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8",
    "fieldName": "title",
    "heads": [
      "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
      "bafyreidw4e2qq7gqbmk6e3rmzluj7qv5z5e5dwjrhf7hldtz3jiqzv2tni"
    ]
  },
  "crdt": {
    "type": "lww-register",
    "contractVersion": "1.0"
  },
  "candidates": [
    {
      "cid": "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
      "causalHeight": 12,
      "decodedValue": "The Dispossessed"
    },
    {
      "cid": "bafyreidw4e2qq7gqbmk6e3rmzluj7qv5z5e5dwjrhf7hldtz3jiqzv2tni",
      "causalHeight": 12,
      "decodedValue": "The Dispossessed: A Novel"
    }
  ],
  "resolution": {
    "kind": "deterministic_tie_break",
    "selectedCID": "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
    "rule": "highest_lexicographic_cbor_value",
    "summary": "Both candidates have causal height 12. The LWW register selected the higher deterministic encoded value."
  },
  "dependencies": {
    "state": "known",
    "value": {
      "complete": true,
      "missing": []
    }
  }
}
```

### Requirements

- Explanation executes in server/shared authoritative semantics.
- It accepts an explicit head set so the result is reproducible.
- It never calls causal height a time.
- It distinguishes collection, document-composite, and field layers.
- Missing or protected dependencies produce evidence states.
- Decoded values obey the active actor’s authorization and encryption context.
- Response is bounded by depth/count limits.

## 8. P0-04 — Structured signature verification

### Endpoint

`POST /api/v1/studio/verifications`

### Request

```json
{
  "targets": [
    {
      "cid": "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
      "publicKey": null,
      "keyType": null
    }
  ],
  "includeDependencies": true
}
```

When the signature carries resolvable signer information, the server resolves the public key within authorized semantics. Expert callers may supply a public key explicitly.

### Response data

```json
{
  "verifier": {
    "name": "defradb-block-verifier",
    "version": "1.0"
  },
  "results": [
    {
      "cid": "bafyreic3v7j4cr2u6qxd5qzifn7ngbp4lqgxw7uh3fcfj5u2x4lme4u5ty",
      "status": "valid",
      "signaturePresence": "signed",
      "signer": "did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme",
      "keyType": "secp256k1",
      "dependencies": {
        "state": "known",
        "value": {
          "complete": true,
          "verifiedCount": 8,
          "missing": []
        }
      }
    }
  ]
}
```

Allowed `status`:

- `valid`
- `invalid`
- `unsigned`
- `signer_unknown`
- `key_unavailable`
- `not_authorized`
- `unsupported_algorithm`
- `verification_error`

Only `invalid` means cryptographic verification completed and failed.

## 9. P0-05 — Sync jobs

### Create endpoint

`POST /api/v1/studio/sync-jobs`

Header:

`Idempotency-Key: 01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF`

Request for documents:

```json
{
  "kind": "documents",
  "scope": {
    "collectionName": "Books",
    "docIDs": [
      "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8"
    ]
  },
  "peerIDs": [],
  "timeoutMs": 30000
}
```

Request kinds:

- `documents`
- `collection_versions`
- `branchable_collection`

### Create response

`202 Accepted`

```json
{
  "contract": "defra.studio.sync-job",
  "version": "1.0",
  "revision": "sync-job-v1",
  "serverVersion": "0.0.0-development",
  "requestID": "01J3ZX6CB0CDJ9PQJ9RGQ0Q3WF",
  "data": {
    "id": "01J3ZX9RYA62EJQ5KBBT27Z57Y",
    "kind": "documents",
    "state": "queued",
    "createdAt": "2026-07-28T15:45:00Z",
    "startedAt": null,
    "finishedAt": null,
    "scope": {
      "collectionName": "Books",
      "docIDs": [
        "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8"
      ]
    },
    "target": {
      "direction": "network_to_local",
      "peerIDs": []
    },
    "progress": {
      "state": "unknown",
      "reason": "The sync implementation does not expose count progress."
    },
    "result": null
  }
}
```

### Read/list endpoints

- `GET /api/v1/studio/sync-jobs/{id}`
- `GET /api/v1/studio/sync-jobs?state=running,failed&limit=100&cursor={cursor}`

### State

Allowed job states:

- `queued`
- `running`
- `succeeded`
- `failed`
- `cancelled`
- `timed_out`
- `outcome_unknown`

`cancelled` is supported only if cancellation semantics are safe and implemented. Capability data declares whether a kind is cancellable.

### Result

```json
{
  "code": "completed",
  "summary": "The requested document synchronization completed.",
  "counts": {
    "requestedDocuments": 1,
    "resolvedDocuments": 1,
    "receivedBlocks": 8
  },
  "blockers": []
}
```

Counts may be absent. The server must not emit zero to mean unavailable.

### Requirements

- Idempotency lookup returns the original job for a repeated key and equivalent body.
- Job read is actor-authorized.
- Timeout does not imply rollback and reports known partial result.
- Job history has a retention contract.
- One-shot sync does not change passive subscriptions.

## 10. P1-01 — Authorized operational events

### Endpoint

`GET /api/v1/studio/events`

Query:

- `types=merge,action,sync,peer,replicator,schema`
- `collectionID`
- `docID`
- `peerID`
- `cursor`

Headers:

- `Accept: text/event-stream`
- `Authorization` when present
- `Last-Event-ID` when resuming

### Event

```text
id: 01J3ZXB64PDQXJHM76KJQ31STW
event: action
data: {"contract":"defra.studio.event","version":"1.0","occurredAt":"2026-07-28T15:47:00Z","data":{"executionID":"01J3ZXB4T9T7AMK4QK51MNBJJB","action":"backfill_index","state":"failed","collectionID":"bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy","subject":"7","reasonCode":"unique_constraint","safeMessage":"The index backfill found duplicate values."}}

```

### Requirements

- Filters are applied server-side before authorization-safe serialization.
- A user never receives an event proving an unauthorized object exists.
- Cursor scope includes actor and filters.
- Reconnect with an expired cursor returns a typed `cursor_expired`.
- Heartbeats contain no domain data.
- Event retention and maximum replay are declared in capabilities.

## 11. P1-02 — Rich actions

### Endpoints

- `GET /api/v1/studio/actions`
- `GET /api/v1/studio/actions/{executionID}`
- `POST /api/v1/studio/actions/{executionID}/retry` only for declared retryable actions
- `POST /api/v1/studio/actions/{executionID}/cancel` only for declared cancellable actions

### Action data

```json
{
  "executionID": "01J3ZXB4T9T7AMK4QK51MNBJJB",
  "action": "backfill_index",
  "collectionID": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy",
  "subject": "7",
  "state": "failed",
  "createdAt": "2026-07-28T15:40:00Z",
  "startedAt": "2026-07-28T15:40:01Z",
  "updatedAt": "2026-07-28T15:41:20Z",
  "finishedAt": "2026-07-28T15:41:20Z",
  "progress": {
    "kind": "items",
    "completed": 842,
    "total": 1200
  },
  "failure": {
    "code": "unique_constraint",
    "safeMessage": "The index backfill found duplicate values."
  },
  "retryable": false,
  "cancellable": false
}
```

No progress object is returned when progress is not measurable.

## 12. P1-03 — Transaction status

### Endpoint

`GET /api/v1/tx/{id}`

### Response

```json
{
  "id": 42,
  "state": "active",
  "readOnly": false,
  "idleTTLms": 60000,
  "expiresAt": "2026-07-28T15:50:00Z",
  "serverTime": "2026-07-28T15:49:20Z",
  "requestCount": {
    "state": "unknown",
    "reason": "The server does not retain a request manifest."
  }
}
```

This endpoint makes TTL authoritative without requiring the server to expose query text or staged values.

## 13. P1-04 — Per-collection/per-peer evidence

### Endpoint

`GET /api/v1/studio/network/evidence?collectionID={collectionID}&peerID={peerID}`

### Response data

```json
{
  "scope": {
    "collectionID": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy",
    "peerID": "12D3KooWLA9mYJxPBYjWnKc2gtDvMN9SNQmtMws5gSwvPNqRzY41"
  },
  "transport": {
    "state": "known",
    "value": "connected",
    "source": "local-host"
  },
  "localInterest": {
    "state": "known",
    "value": true,
    "source": "local-p2p-config"
  },
  "outboundReplicator": {
    "state": "known",
    "value": "active",
    "source": "local-replicator"
  },
  "lastExchange": {
    "state": "known",
    "value": {
      "completedAt": "2026-07-28T15:48:00Z",
      "jobID": "01J3ZX9RYA62EJQ5KBBT27Z57Y"
    },
    "source": "sync-job"
  },
  "remoteAuthorization": {
    "state": "not_authorized"
  },
  "remoteSchema": {
    "state": "unknown",
    "reason": "The remote node did not provide a scoped schema summary."
  },
  "remoteKeys": {
    "state": "unknown",
    "reason": "Remote key availability is not observable."
  },
  "convergence": {
    "state": "unknown",
    "reason": "No authorized head summary was exchanged."
  }
}
```

The endpoint returns separate evidence cells and never a universal `synced` Boolean.

## 14. P1-05 — Schema and Lens dry-run

### Endpoint

`POST /api/v1/studio/schema-dry-runs`

### Request

```json
{
  "sourceVersionID": "bafyreigxlgq4hdq7hsekw5zcv5t7dskr3yx64brlptu7uhgd6mwr6s5c2m",
  "patch": "[{\"op\":\"add\",\"path\":\"/Books/Fields/-\",\"value\":{\"Name\":\"subtitle\",\"Kind\":\"String\"}}]",
  "migration": {
    "lensCID": "bafyreifbhs4mj7p3u57lsou5l3wykqbjzojckeuqw35z34ckn74h7q5sdu",
    "arguments": {},
    "inverse": false
  },
  "sample": {
    "kind": "authorized_documents",
    "limit": 25
  }
}
```

### Response data

```json
{
  "valid": true,
  "predictedVersion": {
    "name": "Books",
    "versionID": "bafyreih7ot4ar7bq3mkgx3gxt5ue3qy75wzp4ivnhxpq2zfzntbv2fdvna",
    "active": false
  },
  "diff": {
    "fieldsAdded": ["subtitle"],
    "fieldsRemoved": [],
    "fieldsChanged": [],
    "relationshipsChanged": []
  },
  "migration": {
    "sampled": 25,
    "succeeded": 24,
    "failed": 1,
    "lossWarnings": [
      {
        "code": "value_dropped",
        "field": "legacySubtitle",
        "affectedSamples": 1
      }
    ],
    "failures": [
      {
        "sampleRef": "sample-17",
        "code": "lens_runtime_error",
        "safeMessage": "The transform rejected the source value."
      }
    ]
  },
  "created": false,
  "activated": false
}
```

Requirements:

- The endpoint performs no schema creation or activation.
- Samples are authorized under the active actor.
- `sampleRef` does not leak a protected DocID unless authorized.
- Provider/Lens runtime errors are sanitized.
- Result states information loss explicitly.

## 15. P1-06 — Access inspection and simulation

### List contracts

- `GET /api/v1/studio/access/policies`
- `GET /api/v1/studio/access/policies/{policyID}`
- `GET /api/v1/studio/access/relationships?collectionID={collectionID}&docID={docID}&cursor={cursor}`

All lists are actor-authorized and may be partial.

### Simulation endpoint

`POST /api/v1/studio/access/simulations`

Request:

```json
{
  "actor": {
    "kind": "did",
    "value": "did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme"
  },
  "resource": {
    "collectionID": "bafyreie4z6s5xwkwywg44plxqvd7p2hg6z64skm3tt5nltq3evvly7sopy",
    "docID": "bae-5b88ebde-7a8f-5479-b9fd-032d6f94a6d8"
  },
  "operation": "update_document",
  "hypotheticalRelationships": []
}
```

Response data:

```json
{
  "decision": "allow",
  "authoritative": true,
  "policy": {
    "policyID": "bafyreih7ot4ar7bq3mkgx3gxt5ue3qy75wzp4ivnhxpq2zfzntbv2fdvna",
    "resource": "books"
  },
  "trace": [
    {
      "step": 1,
      "kind": "authentication",
      "result": "pass",
      "summary": "The simulated actor identity is valid."
    },
    {
      "step": 2,
      "kind": "dac_relation",
      "result": "pass",
      "summary": "The actor has the editor relation."
    },
    {
      "step": 3,
      "kind": "dac_permission",
      "result": "pass",
      "summary": "The editor relation satisfies can_update."
    },
    {
      "step": 4,
      "kind": "nac_permission",
      "result": "pass",
      "summary": "The node permits document update."
    }
  ],
  "keyAvailability": {
    "state": "known",
    "value": "not_required",
    "source": "kms"
  },
  "policyRevision": "sha256:77d3fbb9f864935fa96f9f232c8140d03965a373a8db98d7d45ee726c6694e41"
}
```

Allowed decisions:

- `allow`
- `deny`
- `indeterminate`

The endpoint does not execute the operation. Hypothetical changes are evaluated in memory and returned in the trace as hypothetical.

## 16. P2 — Remote comparison and proof bundles

### Scoped remote summary

A node may request an authorized remote summary containing:

- collection/version IDs;
- document or branchable-collection head set;
- selected reachable block manifest;
- signature summary;
- schema capability;
- proof contract revision.

It must not expose:

- unauthorized document existence;
- field values;
- private relationships;
- key material;
- unrestricted collection inventory.

### Proof bundle

A proof-bundle contract defines:

- manifest;
- scoped IPLD blocks;
- signatures;
- encryption references without keys;
- verifier version;
- authorization/redaction statement;
- content hashes.

Offline verification reports content/signature integrity separately from authority and decryptability.

## 17. OpenAPI correctness requirements

### 17.1 Single source

Handler response types and OpenAPI schemas must be generated or validated from one source. Manually pointing a list operation at an older component type is prohibited.

### 17.2 CI checks

For every documented operation:

1. build the router-generated OpenAPI;
2. start an instrumented node fixture;
3. invoke success and representative error cases;
4. validate request and response against OpenAPI;
5. regenerate the TypeScript client;
6. compile the adapter compatibility suite;
7. fail on undocumented fields only when the contract’s additional-property rule forbids them;
8. fail on missing lifecycle fields used by Studio.

Index list tests must prove that `Description` and `Execution` are represented in OpenAPI.

## 18. CORS and browser contract

Required allowed request headers:

- `Accept`
- `Authorization`
- `Content-Type`
- `x-defradb-tx`
- `Idempotency-Key` for asynchronous jobs
- `Last-Event-ID` for event resumption when sent as a request header

Required methods:

- GET
- HEAD
- POST
- PATCH
- DELETE
- OPTIONS

Rules:

- CORS origin matching uses normalized exact origins unless an operator intentionally configures wildcard.
- Wildcard origin with bearer credentials is rejected by deployment validation.
- Preflight tests cover DQL, transaction-bound DQL, REST mutation, event streaming, and sync-job creation.
- Proxies must not buffer SSE indefinitely.

## 19. Authorization and non-disclosure

New introspection contracts can leak more than ordinary reads. They must:

- run through existing authentication and NAC/DAC checks;
- filter policy, relationship, commit, event, and peer evidence server-side;
- prevent count and timing side channels where practical;
- return `not_authorized` or the normal non-disclosing not-found semantics;
- never return private key, token, KMS secret, decrypted value outside normal read authorization, or sensitive node configuration;
- bind cursors and job IDs to the authorized actor;
- redact logs and traces before serialization;
- security-review every new field.

An administrative actor does not automatically gain access to document values unless the policy model grants it.

## 20. Contract delivery order

### Phase 0 blockers

1. Correct OpenAPI index lifecycle schema.
2. Add hosted CORS transaction header.
3. Capability/status contract.
4. Accepted session/actor contract.
5. Structured commit/verification contract.
6. Value-explanation contract.
7. Sync-job contract.

### Phase 1/P2 enablers

1. Operational events.
2. Rich actions.
3. Transaction status.
4. Per-collection/per-peer evidence.
5. Safe statistics.

### Phase 3 enablers

1. Schema/Lens dry-run.
2. Policy and relationship inspection.
3. Access simulation.

### Phase 4 enablers

1. Authorized remote summaries.
2. Proof bundles.
3. Shared workspace and fleet contracts.

## 21. Contract acceptance

A contract is ready when:

1. its OpenAPI or equivalent schema is versioned;
2. success, partial evidence, authorization, validation, and forward-compatible enum fixtures exist;
3. sensitive fields have a threat review;
4. pagination and limits are explicit;
5. event/job retention is explicit;
6. Studio domain normalization tests pass;
7. older supported server fixtures still pass;
8. unknown fields and enum values do not crash the client;
9. the UI can render every evidence state;
10. no current-source semantic is reimplemented differently in the browser.
