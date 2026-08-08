# DefraStudio dependency register

## Status and scope

- Gate revision: `R03-APPLICATION-01`
- Reviewed: 2026-08-04
- Scope: the neutral R02 web foundation and exact private R03 workspace links
- Canonical manager: npm with one root lockfile
- Third-party runtime dependency count: two
- Private internal workspace dependency count: one
- Product-feature dependency count: zero

This register is the evidence owner for every package added to the repository.
It implements the dependency gate in
[`QUALITY_PLAN.md`](QUALITY_PLAN.md#8-dependency-and-asset-gate). A package may
not enter `package.json` or `package-lock.json` until its row is accepted here.
An upgrade repeats the review; an unchanged row is not a standing exception.

The canonical machine-readable allowlist is
`tools/quality/dependency-allowlist.json`. It records each direct dependency's
manifest, exact version, scope, and SPDX license, plus the exact runtime closure
that may enter a static distribution. It separately records exact links between
private repository workspaces with source manifest, target manifest, scope, and
version. `npm run check:licenses` discovers every repository manifest and
rejects undeclared rows, stale policy rows, manifest or lock drift, internal
source or target manifests outside the root `workspaces` declaration, public or
mismatched internal targets, unreviewed internal workspace licenses, invalid
npm workspace links, unreviewed external licenses, non-registry external
resolutions, missing external SHA-512 integrity, and unexpected runtime
transitive packages. Internal workspace links are not third-party distributed
packages and do not weaken any external-package check. A discovered private
manifest and a hand-authored lock link are insufficient on their own: both ends
must be selected by the root npm workspace patterns. This prose register
explains the review evidence; it does not override the machine policy.

The lockfile scan validates every `node_modules/**` entry marked `link: true`,
not only links named by a direct internal-dependency row. Each link must resolve
through a safe repository-relative path to a trusted root workspace whose
manifest is present, private, permissively licensed, and name/version-identical
to both the link path and workspace lock entry. This closes the unreferenced or
transitive-link path; a link cannot hide an outside vendor package from the
ordinary external runtime scan.

## Accepted foundation set

| Package | Version | Scope | License | Why platform code is insufficient |
|---|---:|---|---|---|
| `react` | 19.2.6 | runtime | MIT | Declarative presentation composition and the selected component boundary |
| `react-dom` | 19.2.6 | runtime | MIT | Browser mounting plus deterministic server rendering for the sentinel test |
| `vite` | 8.0.16 | development | MIT | Static application graph, production bundling, and later local development |
| `typescript` | 6.0.3 | development | Apache-2.0 | Strict compile-time contracts and project references |
| `eslint` | 10.2.1 | development | MIT | Semantic lint rules beyond compiler diagnostics |
| `@typescript-eslint/eslint-plugin` | 8.59.3 | development | MIT | Type-aware TypeScript lint rules |
| `@typescript-eslint/parser` | 8.59.3 | development | MIT | Type-aware TypeScript parsing for ESLint |
| `prettier` | 3.9.6 | development | MIT | One deterministic source-format contract |
| `globals` | 17.6.0 | development | MIT | Maintained browser and Node global declarations for linting |
| `@types/node` | 24.10.13 | development | MIT | Node 24 quality-tool and test-runner declarations |
| `@types/react` | 19.2.14 | development | MIT | React 19 presentation declarations |
| `@types/react-dom` | 19.2.3 | development | MIT | React DOM 19 declarations |

Exact pins are deliberate. npm is the only lockfile truth; consumer-manager
examples must not add another lockfile. React, React DOM, and Scheduler are the
only third-party code that enters the browser bundle. DefraStudio-authored
presentation code, the exact fixture-shell facade, R04.1 routing, and the
narrow node-profile-key parser also enter that bundle. All other external
packages are build-time tools or type declarations.

No Vite React plugin is included in this slice. The sentinel uses ordinary
ESM/TypeScript transforms and does not promise React Fast Refresh; adding that
plugin is a separate dependency decision after the exact foundation install is
certified.

## Accepted private workspace graph

| Source workspace | Exact dependency | Target workspace | Scope | Distribution treatment |
|---|---|---|---|---|
| `@defrastudio/application` | `@defrastudio/domain@0.0.0` | `packages/domain/package.json` | runtime | Private internal link; not a third-party runtime package |
| `@defrastudio/studio` | `@defrastudio/application@0.0.0` | `packages/application/package.json` | runtime | Private internal link; only `@defrastudio/application/fixture-shell` is presentation-authorized |

ADR-0004 authorizes the application-to-domain edge; ADR-0009 authorizes the
Studio-to-application edge. Every source and target must remain private,
permissively licensed repository workspaces selected from
the root `package.json` npm `workspaces` declaration. The application
declaration must use the target's exact manifest version, its lockfile workspace
declaration must match, and npm's `node_modules/@defrastudio/domain` entry must
be a `link: true` edge resolving exactly to `packages/domain`. A range, registry
tarball, external vendor directory, unreviewed or missing workspace license,
non-private target, name/version mismatch, missing link, or link to another
workspace fails the gate.

The internal edge has no separate third-party license, integrity, registry,
vulnerability, or distribution-notice row because it resolves to
DefraStudio-authored source in this repository. The domain package remains MIT
and dependency/platform independent. React, React DOM, Scheduler, and every
other external lockfile package retain the existing registry, integrity,
license, scope, and distributed-runtime closure checks.

### Locked R04.2 internal edge

ADR-0009 and A-013 authorize this second private link for the bounded source
implementation:

| Source workspace | Exact dependency | Target workspace | Scope | Authorized import |
|---|---|---|---|---|
| `@defrastudio/studio` | `@defrastudio/application@0.0.0` | `packages/application/package.json` | runtime | `@defrastudio/application/fixture-shell` only |

The dependency adds no third-party package. It is present atomically in the
manifest, lockfile, and machine allowlist revision `R04-FIXTURE-SHELL-01`.
Boundary policy permits only the exact subpath and rejects the application root
and all other subpaths. The application package remains private MIT source
selected by the root npm workspaces declaration; the existing workspace-link
identity, version, target, license, and runtime-closure checks apply unchanged.

Application routing imports only `@defrastudio/domain/node-profile-key`, whose
entry exposes the syntactic key parser/type without the domain root's unrelated
R03 catalogs. The Studio distribution gate rejects representative R03
parameter, request, stream, and build-identity catalog fragments. No registry-
backed third-party install was required; ordinary exact-tree license and
distribution gates still apply.

### Accepted R04.3 dependency posture

The accepted local profile-reference authority adds no third-party package,
workspace, manifest edge, or presentation import. It must live in the existing
private `@defrastudio/application` root and reuse only
`@defrastudio/domain/node-profile-key`. Source landing must extend the existing
file-specific boundary override to the exact authority file's type-only import
and `packages/application/src/profile-reference-authority.test.ts` parser
conformance import while continuing to reject that narrow domain entry from
every other application file except the already
authorized R04.1 shell-routing module, and from all Studio source. The
conformance test must reject the domain root and every other subpath.
The machine allowlist remains revision
`R04-FIXTURE-SHELL-01` until an accepted source changeset requires a reviewed
revision update; no dependency record changes at the pre-source stage.

## Gate evidence

### Maintenance and release health

- React 19.2 is the current stable minor. The repository remains exactly pinned
  to React and React DOM 19.2.6, which is the actual locked graph. The official
  React release page marks 19.2.8, released 2026-07-21, as the latest release;
  this documentation review records it as the next upgrade candidate only. It
  does not change either manifest, regenerate the lockfile, install 19.2.8, or
  approve a range widening. A 19.2.8 upgrade must repeat the dependency gate
  with manifest/lockfile changes, a registry-backed exact install and live
  audit, tests, build/bundle evidence, and license review.
- Vite 8.0 is an upstream-supported line receiving important fixes and security
  patches. Version 8.0.16 is above the security floor recorded below.
- TypeScript 6.0.3 is the current stable upstream release represented by the
  accepted strict compiler contract.
- ESLint 10 is the current major; 10.2.1 has an immutable upstream release
  record. The exact formatter and lint integration versions resolve one peer
  graph in the committed lockfile.
- Every version is exact so a routine install cannot cross a patch boundary
  without review, regenerated evidence, and a lockfile diff.

Primary release references:

- [React versions](https://react.dev/versions)
- [React 19.2.6 release](https://github.com/facebook/react/releases/tag/v19.2.6)
- [React 19.2.8 release](https://github.com/facebook/react/releases/tag/v19.2.8)
- [Vite supported releases](https://v8.vite.dev/releases)
- [Vite 8.0.16 release](https://github.com/vitejs/vite/releases/tag/v8.0.16)
- [TypeScript 6.0.3 release](https://github.com/microsoft/TypeScript/releases/tag/v6.0.3)
- [ESLint 10.2.1 release](https://github.com/eslint/eslint/releases/tag/v10.2.1)

### Vulnerability review

The first cache-available Vite candidate, 8.0.3, was rejected before it entered
the repository. GitHub's reviewed
[GHSA-p9ff-h696-f583](https://github.com/advisories/GHSA-p9ff-h696-f583)
marks Vite 8.0.0 through 8.0.4 affected by a high-severity development-server
file-read issue and identifies 8.0.5 as the first patched 8.0 release. The
accepted 8.0.16 pin is above that floor.

React's previously reviewed server-component advisories identify patched 19.2
releases no later than the 19.2.6 foundation version locked here. The current
19.2.8 release is newer, but this documentation review neither installs nor
security-certifies it. This client-only static application does not expose a
React Server Components transport; the runtime pin is still re-audited as a normal
dependency and is not exempted by that architecture choice.

An isolated npm advisory-cache probe reported zero findings for the available
foundation graph. That cache did not contain the later Vite advisory and is
therefore supporting evidence only, not a live-audit substitute. The current
managed shell cannot resolve the npm registry. A registry-backed `npm audit`
must run before this scaffold is promoted beyond tooling preflight; CI owns the
same command when network access is available. No release may cite the cached
zero-finding result as current evidence.

### Static ESM, browsers, and CSP

- The application build is static ESM with a relative Vite base and an explicit
  ES2022 output target. There is no runtime Node dependency.
- The bounded semantic fixture has no dynamic import, worker, remote asset, inline
  script, inline style, WebAssembly, or network request.
- The distribution check rejects direct, indirect, computed, reflective, and
  constructor-chain dynamic-code variants; string timers; source maps; any
  emitted resource that is not local-relative and present inside the static
  distribution; unexpected file types; and budget overflow.
- The static entry must carry the exact reviewed CSP directive set. Missing,
  duplicate, weakened, or unreviewed directives fail the output gate.
- Every static distribution includes `THIRD_PARTY_NOTICES.txt`, containing a
  complete MIT notice for React, React DOM, and Scheduler. The output gate
  derives their versions from the lockfile, validates every notice section,
  and requires the emitted file to match its reviewed source byte-for-byte.
- A clean-room pre-lock probe with the same React 19.2.6 runtime produced one
  59.84 KiB gzip JavaScript entry and a 0.24 KiB gzip HTML entry. That is below
  the 250 KiB compressed JavaScript and 600 KiB initial-route budgets. The
  committed exact-version build is authoritative once install access is
  available; the probe is not a substituted release measurement.
- Browser execution and CSP-header validation remain explicit R02 browser
  gates. Static source/output checks do not claim those manual gates passed.

### Accessibility and deterministic tests

None of the accepted dependencies is a UI component or interaction primitive,
so dependency-specific keyboard and screen-reader behavior is not applicable.
The bounded semantic fixture uses native landmarks and text only. Node's built-in test
runner renders it through `react-dom/server`; no test framework or DOM emulator
is added. Browser and assistive-technology suites remain open rather than being
represented by placeholder scripts.

The quality harness builds the static artifact twice in isolated temporary
directories and compares paths, sizes, and SHA-256 digests. A pre-lock build
probe produced identical HTML and JavaScript hashes across two builds. The
committed exact-version determinism gate remains the source of truth.

### License and bundle conclusion

All direct packages use MIT or Apache-2.0 licenses. The generated lockfile is
checked for missing license metadata and against the reviewed permissive set:
`0BSD`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `BlueOak-1.0.0`, `ISC`,
`MIT`, and `MPL-2.0`. MPL-2.0 packages are development-only Lightning CSS
artifacts; no MPL source is copied into DefraStudio-authored code.

The foundation set is accepted for the neutral R02 scaffold. This acceptance
does not approve a router, state manager, server-state client, editor, graph,
icon set, component library, browser test runner, DefraDB client, ACP package,
WASM runtime, companion bridge, or persistence library.

## Required recheck commands

Once registry access is available:

```bash
npm ci --ignore-scripts
npm ls --all
npm audit --audit-level=high
npm run check
```

The canonical install suppresses dependency lifecycle scripts. Any package
that cannot install without an exception requires a new dependency/security
decision before that exception is allowed.

Record the exact command date and result in [`STATE.md`](../STATE.md) and the
stage row in [`TESTING_CHECKLIST.md`](../TESTING_CHECKLIST.md). A failure blocks
advance; it is never converted into a passing placeholder.
