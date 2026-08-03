# Security policy

## Reporting a vulnerability

Report security concerns privately to the repository maintainer with the
affected revision, reproduction steps, impact, and any suggested mitigation.
Do not publish secrets, private keys, protected documents, or an exploitable
proof in a public issue.

## Supported versions

DefraStudio is in non-production R01 candidate implementation/technical
validation with a disjoint R02 tooling preflight. No release is supported yet.
Security defects in the planning and decision artifacts, isolated component
workbench, npm workspace, neutral sentinel, lockfile, build/quality tools, or
CI definition should still be reported and corrected before production
promotion.

## Current R01/R02 posture

- The decision pages are static, local-only artifacts. They connect to no node,
  analytics service, font host, or external runtime.
- Draft choices and notes use versioned browser localStorage only. Query text,
  credentials, private keys, and node data are not part of this artifact.
- Generated builder output is escaped or assigned as text, and persisted state
  is normalized against a revisioned model before use.
- Product-looking controls are inert fixtures and state that no request was
  sent.
- Third-party fonts retain their OFL files and hashes; DefraStudio assets are
  repository-authored MIT work.
- The R02 sentinel is static, intentionally unstyled, and contains no node
  adapter, product command, credential flow, remote asset, or network request.
- The R01 component workbench builds separately into
  `dist/component-workbench`, is visibly candidate-only and no-indexed, uses a
  local-only CSP and illustrative fixtures, and contains no adapter, request,
  credential, or node/network call. It is not imported by the production entry.
- The lockfile pins React/React DOM 19.2.6 and patched Vite 8.0.16. A
  registry-backed `npm ci --ignore-scripts`, complete `npm ls --all`, and live
  `npm audit --audit-level=high` remain pending because the managed shell cannot
  resolve the registry. Cache-available Vite 8.0.3 was used only for a
  non-server build probe; its development or preview server must never be
  started.

## Current R01/R02 threat model

Assets:

- maintainer choices and notes;
- exact source/provenance records;
- integrity of downloaded Markdown/JSON and brand assets;
- integrity of candidate assets and their provenance;
- integrity and isolation of both static build outputs; and
- integrity of the npm lockfile and quality evidence.

Trust boundaries:

- browser localStorage into the normalized decision model;
- form/user input into generated policy/schema source;
- local static files into the page;
- clipboard and download APIs out of the page;
- package registry input into the reviewed lockfile and installed dependency
  tree.

Abuse and failure cases:

- corrupt or stale localStorage;
- crafted names/strings attempting HTML or source injection;
- storage quota or privacy-mode failure hidden from the user;
- downloaded output falsely implying submission or production approval;
- a fixture accidentally becoming interactive;
- candidate code or assets entering the production entry without promotion;
- stale or substituted dependencies being mistaken for the locked graph.

Mitigations:

- revision normalization and invalidation;
- HTML escaping and text-only generated-source sinks;
- visible plus announced storage errors and local-only disclosures;
- inert fixture boundaries and no network adapter;
- separate candidate build/import boundaries, local CSP, and no-index metadata;
- incomplete exports remain labeled draft feedback;
- exact dependency pins, lifecycle-script suppression during canonical install,
  lockfile license/runtime checks, and a fail-closed exact-install gate before
  any development server is used.

Residual risk:

- The managed environment cannot complete live browser, screen-reader,
  200-percent-zoom, or Windows forced-colors verification and cannot bind the
  local preview socket. These are explicit R01 gates in
  `TESTING_CHECKLIST.md`; they are not treated as passed.
- The same environment cannot complete the registry-backed exact install or
  live advisory audit. Cached or source-only results are not release security
  evidence; the exact pending commands are recorded in
  `planning/DEPENDENCY_REGISTER.md`.

## Future production requirements

The canonical security, identity, ACP, companion, privacy, dependency, CI, and
release requirements live in `STUDIO.md`, `PRODUCT_REQUIREMENTS.md`, and
`planning/QUALITY_PLAN.md`. Update this threat model in the same stage as every
future auth, secret, file, network, permission, or external-input surface.
