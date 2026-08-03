# Contributing to DefraStudio

## Start with the project state

Read, in order:

1. [`STATE.md`](STATE.md)
2. [`SPEC.md`](SPEC.md)
3. [`../AGENTS.md`](../AGENTS.md)
4. [`../DESIGN.md`](../DESIGN.md) for UI work
5. the specialist contract that owns the feature

All writes for the current effort stay inside this resource repository. Source
research checkouts remain read-only.

## Open the R01 workshop

```bash
./design-lab/serve.sh
```

Open `http://127.0.0.1:4173/refinement.html`. Pass another port as the first
argument if 4173 is occupied.

## Required local checks

Use Node 24.13.1 and npm 11. The repository records npm 11.17.0 as the
canonical contributor version.

```bash
npm ci --ignore-scripts
npm ls --all
npm audit --audit-level=high
npm run check
git diff --check
```

The canonical install suppresses dependency lifecycle scripts. Any package
that requires an exception needs a new dependency and security review before
the exception is allowed.

`npm run check` formats, lints, typechecks, runs native tests, preserves the R01
source suite, checks package boundaries, builds the relative static artifact,
enforces CSP and compressed-size limits, compares two isolated output
directories built sequentially in one process, and
audits lockfile licenses/runtime scope. The registry-backed audit remains a
separate command so an unavailable network is reported rather than disguised
as a pass. These checks do not replace the rendered browser and
assistive-technology items in [`TESTING_CHECKLIST.md`](TESTING_CHECKLIST.md).

Exact registry-backed installation of locked Vite 8.0.16 and the live audit
remain pending in the managed environment. Cache-available Vite 8.0.3 was used
only for a non-server build probe and must not run a development or preview
server. Use `npm run dev` only after `npm ci --ignore-scripts` and
`npm ls --all` pass against the locked graph.

## Workflow

- Follow the Leveloper loop recorded in `AGENTS.md`: frame, design, build, test,
  manual checklist, independent audit, reflection, accounting, commit.
- Ask before assuming; record unavoidable assumptions in `ASSUMPTIONS.md`.
- Never descope testing. Any actual scope removal requires maintainer approval
  and a `DESCOPED.md` entry.
- Keep behavior/spec/state/design changes in the same logical commit.
- Use Conventional Commits and inspect the exact staged diff.
- Commit locally; never push without explicit maintainer instruction.
- Keep product-facing text free of historical-tool names and links.
- Keep source ASCII unless a dedicated fixture tests other scripts.

## Current dependency policy

The canonical repository package manager is npm and the root
`package-lock.json` is the only lockfile truth. Documentation may show supported
consumer commands for other package managers without creating competing
canonical lockfiles. The current decision theater remains dependency-free at
runtime. Review [`DEPENDENCY_REGISTER.md`](planning/DEPENDENCY_REGISTER.md)
before adding or upgrading any package; manifest and lockfile changes must land
together with vulnerability, license, maintenance, browser, CSP, bundle, and
determinism evidence.
