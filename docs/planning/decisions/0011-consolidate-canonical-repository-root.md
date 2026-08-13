# 11. Consolidate the canonical repository root

- Status: accepted
- Date: 2026-08-13
- Scope: repository layout, history, and publication only

## Context

The maintainer intended `/home/shahzad/~~/source/defrastudio` to be the
DefraStudio repository and `resources/` to contain read-only reference clones.
The active 27-commit implementation repository was accidentally initialized at
`resources/defrastudio`, while the intended root retained an older planning
snapshot and an empty `.git` directory.

Continuing with two apparent project roots would make agent instructions,
state, publication, and contributor workflows ambiguous. Reinitializing or
squashing at the outer root would discard the authoritative implementation
history. Importing the older recovery bundle would introduce unrelated history.

## Decision

Preserve the active repository's complete Git object database, branch, commit
identities, and tracked tree while relocating its worktree root to
`/home/shahzad/~~/source/defrastudio`.

- The outer root is the sole canonical DefraStudio repository.
- `resources/` remains local, read-only, root-ignored reference material and is
  never committed.
- Unique early product research from the outer snapshot is retained as
  explicitly non-normative research; current owner documents remain
  authoritative.
- The unrelated obsolete recovery bundle is not imported.
- The authorized remote is `git@github.com:shahzadlone/defrastudio.git`, and
  the existing `main` history is published without force.

This decision changes repository placement only. It does not expand R04.3,
authorize product behavior, or close any R01/R02 evidence gate.

## Consequences

- Contributors can clone, inspect, build, and continue from one unsurprising
  repository root.
- Existing commit hashes and implementation evidence remain valid.
- Absolute-path documentation and the handover must point at the canonical
  root.
- Historical references to the former location remain valid only when clearly
  labeled as historical context.
- Reference clones cannot leak into publication through nested `.git`
  directories or generated files.
- Native test discovery is explicitly scoped to DefraStudio source and quality
  trees rather than recursively discovering tests inside ignored references.
- Root manifest discovery excludes the ignored reference boundary while still
  traversing a directory named `resources` when it appears inside a trusted
  repository tree.

## Validation

- `git rev-parse --show-toplevel` returns the canonical outer root.
- `git fsck --full` reports no corrupt or missing objects.
- Pre-migration and post-migration `HEAD` are identical before the
  consolidation commit.
- `git status --ignored` confirms `resources/` is ignored.
- `npm test` reports the canonical 384 DefraStudio tests and does not discover
  tests under `resources/`.
- `npm run check:layout` rejects every tracked path below the root resources
  boundary, including a force-added file or gitlink.
- The license/dependency gate reports only the five trusted repository
  manifests and still passes its nested-resource traversal sentinel.
- The canonical quality gate passes from the new root.
- The remote receives `main` through an ordinary non-force push.
