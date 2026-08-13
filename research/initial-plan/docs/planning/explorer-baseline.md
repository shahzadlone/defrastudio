# Explorer pre-import baseline

> This record separates what DefraDB runs today from what the public Explorer
> repository contains today. It is Stage 01 readiness evidence, not an
> authorization to import source.

## 1. Audit record

| Field | Value |
|---|---|
| Record date | 2026-07-28 |
| DefraDB evidence repository | `../../../befradb` |
| DefraDB revision | `30498038191bd9c4a46e44cfd6a5f25f6ba92c51` |
| DefraDB branch observed | `develop` |
| Explorer integration commit | `2b060a515b32584146e11c4fafbf0585850b73e2` |
| Explorer release-pin commit | `e3ad48e1855163fc4b3cc1a8248f6e3296729c25` |
| Runtime release named by DefraDB | `v1.0.0` |
| Runtime archive named by DefraDB | `dist.tar.gz` |
| Public source repository | `https://github.com/sourcenetwork/defradb-explorer` |
| Public default branch | `main` |
| Public repository shape observed | React, TypeScript, Vite, npm lockfile, `src`, `public`, workflows, and Wrangler configuration |
| Public license label observed | Apache-2.0 |
| Exact upstream `main` revision | Not established; GitHub commit and file endpoints were unavailable in this environment |
| Source or release artifact present locally | No |
| Import status | No Explorer source or history has been imported |

The sibling DefraDB checkout remained unchanged. Its three pre-existing
untracked files remain `CONTEXT_REVIEW_STYLE.md`, `WHY_20X.md`, and
`dac-commits-plan.md`.

## 2. Two baselines, not one

Stage 01 must audit two independently identified inputs:

1. **Runtime preservation baseline:** the exact Explorer `v1.0.0` static
   artifact consumed by the pinned DefraDB revision.
2. **Migration candidate baseline:** an exact reviewed commit from upstream
   `main`.

The release tag, release archive, and current branch may differ. A matching
product name or repository is not proof that they contain the same source,
dependencies, routes, behavior, or generated assets. DefraStudio therefore
does not use `main` as a substitute for the release compatibility baseline,
and it does not use the release tarball as a substitute for source history.

ADR
[0006](decisions/0006-separate-runtime-release-and-upstream-main.md)
makes this distinction binding.

## 3. Current DefraDB integration

### 3.1 Build and serve path

```text
make deps:explorer
  -> go generate -tags explorer ./explorer/...
  -> platform download script
  -> GitHub release v1.0.0/dist.tar.gz
  -> extract dist into the DefraDB explorer package
  -> go:embed dist
  -> fs.Sub(explorer.Dist, "dist")
  -> http.FileServer
  -> root catch-all after API, OpenAPI, and health routes
```

Source evidence:

- `../../../befradb/Makefile:180-182` defines `deps:explorer`.
- `../../../befradb/explorer/explorer.go:11-22` runs the Unix generator and
  embeds `dist`.
- `../../../befradb/explorer/explorer_windows.go:11-22` does the same through
  PowerShell.
- `../../../befradb/tools/scripts/download_explorer.sh:3-7` pins the Unix
  release URL.
- `../../../befradb/tools/scripts/download_explorer.ps1:1-23` pins, downloads,
  extracts, and removes the Windows archive.
- `../../../befradb/http/handler_explorer.go:22-28` exposes the embedded
  filesystem through `http.FileServer`.
- `../../../befradb/http/handler.go:116-134` gives `/api`, `/openapi.json`, and
  `/health-check` precedence over the root static handler.

### 3.2 Packaging behavior

- `.goreleaser.yaml` runs `make deps:explorer` before release builds.
- The default `defradb` build uses the `explorer,telemetry` tags.
- The `defradb_lite` build omits those tags.
- `tools/defradb.containerfile` downloads Explorer during its build and
  compiles with `explorer,telemetry`.
- The default HTTP address is `127.0.0.1:9181`.
- The node log reports whether Explorer support is compiled in.

### 3.3 Repository history

DefraDB commit `2b060a515` replaced the prior Playground integration with
Explorer and initially pinned `v1.0.0-beta.1`. Its recorded validation was a
manual macOS run. Commit `e3ad48e18` changed both platform scripts to
`v1.0.0`; its recorded validation was `make deps` plus a manual Linux run.

No Explorer-specific Go test was found for:

- release acquisition or archive integrity;
- embedded-file availability;
- root document serving;
- asset MIME behavior;
- client-side deep-link refresh;
- API-route precedence relative to the static catch-all.

This does not prove those behaviors fail. It means the integration has no
located automated regression evidence at the pinned revision.

## 4. Artifact integrity and reproducibility

| Control | Observed state | Disposition |
|---|---|---|
| Exact release tag | `v1.0.0` appears in both scripts | Preserve, then bind to an immutable source revision |
| Archive digest | No expected digest is checked | Release blocker |
| Signature or provenance | No verification located | Release blocker |
| SBOM or dependency manifest for archive | Not located | Required before adoption |
| Staged download | Unix streams directly to `tar`; Windows writes a fixed local filename | Replace with isolated staging |
| Archive path validation | No explicit pre-extraction validation located | Required before extraction |
| Atomic replacement | No staged validation and rename located | Required for reliable updates |
| Source-to-artifact mapping | Not recorded in DefraDB | Required for both baselines |
| Embedded runtime metadata | No Explorer version or revision exposed by this integration | Required before DefraStudio release |
| Reproducible build comparison | No evidence located | Required before adoption |
| Rollback verification | No evidence located | Required before DefraStudio release |

The Unix pipeline also makes it impossible to verify the complete download
before extraction begins. A future integration must download to an isolated
temporary path, verify identity and contents, then replace the target
atomically.

## 5. Public upstream boundary

The public repository front page was inspected on 2026-07-28. It confirms:

- a public `main` branch with 21 commits shown by GitHub;
- an Apache-2.0 license label;
- `src`, `public`, and `.github/workflows` directories;
- `package.json`, `package-lock.json`, Vite and TypeScript configuration,
  ESLint configuration, an environment example, and `wrangler.jsonc`;
- a repository README that still contains the generic React + TypeScript +
  Vite template copy.

The following were not established because neither shell GitHub access nor
GitHub's public file, commit, tag, and release views were available from this
managed environment:

- exact `main` commit;
- exact `v1.0.0` tag commit and source tree;
- package scripts and dependency versions;
- route, component, state, API, storage, asset, and environment behavior;
- existing automated test commands and counts;
- build output and release archive contents;
- license text and third-party attribution inventory;
- relationship between the `v1.0.0` artifact and current `main`.

These are acquisition gates, not assumptions that the repository lacks the
corresponding behavior.

## 6. Confirmed preservation contract

The source-independent integration behaviors below are the first entries in
the Stage 01 feature-preservation manifest.

| ID | Behavior to preserve or deliberately migrate | Evidence | Verification after import |
|---|---|---|---|
| EP-001 | A tagged build can embed one static `dist` tree into the DefraDB binary. | `explorer/explorer.go` and Windows equivalent | Build-tagged static artifact smoke test |
| EP-002 | The embedded UI is served from the same origin as DefraDB. | `http/handler_explorer.go` | Browser network and origin inspection |
| EP-003 | `/api`, `/openapi.json`, and `/health-check` take precedence over the static catch-all. | `http/handler.go` | Route-precedence integration test |
| EP-004 | A build without the Explorer tag returns no root application while the API remains available. | default not-found handler and release build variants | Tagged and untagged binary matrix |
| EP-005 | The default node address remains `127.0.0.1:9181` unless configured otherwise. | `http/server.go` | startup smoke test |
| EP-006 | Linux/macOS and Windows acquisition paths select the same release URL. | paired download scripts | cross-platform URL, expected digest, and output manifest comparison |
| EP-007 | Container and release builds include the same verified static artifact when Explorer is enabled. | container file and GoReleaser hook | artifact-manifest comparison |
| EP-008 | Operators can determine whether the UI was compiled into the running node. | `ExplorerEnabled` log state | startup log or version metadata assertion |

No Explorer product route, control, modal, data behavior, or visual state is
listed yet because the application source and artifact are absent. The full
manifest must be generated from both baselines before any current behavior is
changed or removed.

## 7. Risk register

| ID | Severity | Finding | Required control |
|---|---|---|---|
| EX-001 | P0 | DefraDB downloads and extracts a release archive without verifying a digest, signature, or provenance. | Pin an immutable artifact identity, verify before extraction, publish provenance and SBOM, and test rollback. |
| EX-002 | P0 | The runtime `v1.0.0` release and upstream `main` could be treated as interchangeable without evidence. | Record exact tag and branch commits, audit both, and compare source and generated manifests. |
| EX-003 | P1 | Plain `http.FileServer` may return 404 for a client-side route entered directly instead of serving `index.html`. This is a risk hypothesis, not a confirmed defect. | Test every client route by direct request and refresh; add a bounded SPA fallback that never swallows API or real-asset 404s if required. |
| EX-004 | P1 | The embedded runtime does not expose located Explorer version, source revision, contract version, or artifact digest metadata. | Add machine-readable build metadata and display it in diagnostics. |
| EX-005 | P1 | No Explorer-specific automated integration tests were located at the pinned DefraDB revision. | Add static serving, route precedence, MIME, deep-link, tagged-build, and disabled-build tests. |
| EX-006 | P1 | Download and extraction are not isolated, content-validated, or atomically installed. | Use a fresh temporary directory, validate the archive manifest and bounds, then rename the verified tree. |
| EX-007 | P2 | DefraDB documentation says "latest" while scripts pin `v1.0.0`, and the deployment guide describes a local Node/npm build even though `make deps:explorer` downloads a release archive. | Make version, acquisition, build, verification, and size language source-backed. |
| EX-008 | P2 | The upstream README is generic template content, so it cannot serve as the product behavior or release runbook. | Write source-backed setup, architecture, testing, release, embed, and compatibility documentation. |

EX-001 is the concrete instance of product risk R-022 in
[07-risks-and-decisions.md](../07-risks-and-decisions.md).

## 8. Stage 01 acquisition gate

Source import remains gated until all of the following can be recorded:

1. Resolve the immutable commit for the Explorer `v1.0.0` tag.
2. Resolve the exact upstream `main` commit selected for audit.
3. Acquire both histories through an approved network path without modifying
   the sibling DefraDB repository.
4. Download the runtime archive into an isolated directory and record its
   SHA-256 before extraction.
5. Obtain and verify any publisher checksum, signature, provenance, and SBOM;
   treat absence as a release finding.
6. Validate archive paths, file count, total expanded bytes, file types, and
   absence of links or unexpected executables before extraction.
7. Inventory license text, generated assets, fonts, icons, and third-party
   notices.
8. Record package manager, engine range, scripts, direct dependencies,
   transitive risk, and clean frozen-install result for both source baselines.
9. Record routes, controls, states, API calls, storage, environment
   variables, workers, hosted behavior, and production network requests.
10. Run build, typecheck, lint, and every existing test without changing
    dependencies.
11. Compare the locally built output manifest to the release archive and
    explain every difference.
12. Serve the release artifact and current source build at representative
    routes and viewports; capture checked, non-blank screenshots, console,
    network, accessibility, and deep-link evidence.
13. Complete the product feature-preservation manifest before any redesign,
    dependency upgrade, route change, or framework decision.
14. Obtain explicit maintainer authorization before merging Explorer history
    or source into DefraStudio.

## 9. Pre-import acceptance

This readiness slice is complete when:

- every local claim above resolves to the pinned DefraDB revision;
- the public claims are limited to the reachable repository inventory;
- unknown package and source details remain explicitly unknown;
- the two-baseline rule is represented in STATE, the roadmap, testing, and
  an accepted ADR;
- no Explorer source is imported and the sibling DefraDB repository remains
  unchanged;
- local documentation validation and credential scans pass;
- the slice is preserved in a clean local commit and recovery bundle.

Stage 01 itself is not complete until the acquisition gate, source import,
full existing-interface audit, independent review, and all Stage 01 exit
criteria pass.
