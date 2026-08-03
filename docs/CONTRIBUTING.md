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

```bash
node design-lab/refinement-checks.mjs
node design-lab/checks.mjs
node --check design-lab/refinement.js
node --check design-lab/refinement-model.js
sh -n design-lab/serve.sh
git diff --check
```

These source checks do not replace the rendered and assistive-technology items
in [`TESTING_CHECKLIST.md`](TESTING_CHECKLIST.md).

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

The canonical repository package manager is npm. Commit the npm lockfile once
the production workspace is initialized; documentation may show supported
consumer commands for other package managers without creating competing
canonical lockfiles. The current decision theater remains dependency-free at
runtime. Add production dependencies only through the recorded architecture,
license, provenance, bundle, and maintenance review.
