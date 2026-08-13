# 0005 - Use a normalized evidence domain

- Status: accepted
- Date: 2026-07-28
- Owners: DefraStudio architecture and DefraDB API
- Decision gate: inherited product and technical specification

## Context

DefraStudio consumes REST/OpenAPI, DQL, GraphQL SSE, current legacy routes,
future Studio contracts, local observations, and user input. Raw response
absence can mean unsupported, unauthorized, unknown, disabled, missing, or
error. Components cannot safely infer which one.

## Options

### Option A - Components consume raw responses

This is initially fast but duplicates interpretation, leaks transport details,
and creates false status claims.

### Option B - One normalized domain with exhaustive evidence values

Adapters own transport interpretation. Components receive known, unknown,
unsupported, not-authorized, or error with provenance.

## Decision

Use Option B.

Domain packages are independent of React, browser APIs, storage, and network
clients. Raw response objects stop at adapters.

## Consequences

- Adapter and fixture work happens before broad UI implementation.
- New server enum values fail safely into a typed unsupported/unknown path.
- Provenance can be shown consistently.
- Contract drift becomes an adapter/contract-test failure instead of a visual
  ambiguity.

## Validation

- Exhaustiveness is enforced by TypeScript.
- UI packages cannot import raw transport response types.
- Fixtures cover every evidence state.
- A product claim without provenance fails acceptance.
