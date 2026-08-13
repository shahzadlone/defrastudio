# 0004 - Static embedded-first delivery

- Status: accepted
- Date: 2026-07-28
- Owners: product and DefraStudio architecture
- Decision gate: inherited product specification

## Context

DefraDB already embeds static Explorer assets and serves them from the node.
DefraStudio must work locally without a Source-operated proxy, account, or
cloud state. Hosted direct-connect remains useful, but CORS, TLS, browser
network policy, and credential handling make it a stricter environment.

## Options

### Option A - Hosted application with a backend proxy

This simplifies browser connectivity but sends node data and credentials
through an additional control plane, contradicting local-first privacy.

### Option B - Embedded application only

This has the strongest same-origin behavior but limits users who need a
separately updated static tool.

### Synthesis - Embedded primary, hosted direct-connect secondary

Build one immutable static artifact. Embed it in DefraDB as the primary
release path. Permit a separately hosted copy to connect directly from the
browser to a selected node after CORS and threat-model gates pass.

## Decision

Use the synthesis.

No runtime Node.js server or Source-operated data proxy is required.

## Consequences

- Static asset size, CSP, client routing, and checksum verification are
  release-critical.
- Embedded mode is the first blocking browser environment.
- Hosted mode requires explicit origin, method, header, TLS, audience, and
  credential tests.
- Desktop mode cannot become a prerequisite.

## Validation

- One artifact passes embedded and hosted harnesses.
- Production embedded mode makes no required third-party runtime request.
- Hosted traffic goes from the browser directly to the selected node.
- Rollback to the prior static artifact is tested.
