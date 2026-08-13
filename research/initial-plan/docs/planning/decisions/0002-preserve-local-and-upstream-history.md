# 0002 - Preserve local and upstream history

- Status: accepted
- Date: 2026-07-28
- Owners: maintainer and DefraStudio technical lead
- Decision gate: Stage 00 before git initialization or source import

## Context

The DefraStudio directory contains original research, a visual product brief,
and a complete specification package, but it is not a git worktree. The public
`sourcenetwork/defradb-explorer` repository contains the current application
source and its own history.

All new DefraStudio work must live in this directory. Losing either planning
history or upstream implementation history would make migration and audit
harder.

## Options

### Option A - Clean DefraStudio history, copy upstream files

Benefits:

- simplest repository shape;
- no unrelated-history merge.

Costs:

- upstream blame and change history are lost;
- feature preservation and regression archaeology become harder;
- future upstream synchronization has no ancestry.

### Option B - Use an upstream clone as the repository and copy planning files

Benefits:

- full upstream history remains the primary ancestry;
- normal future upstream fetch and merge behavior.

Costs:

- requires relocating or staging the current DefraStudio artifacts;
- increases risk of overwriting or losing the current planning package;
- conflicts with the current non-empty directory and empty `.git` placeholder.

### Synthesis - Commit planning, then merge upstream history

1. Initialize git in DefraStudio only after maintainer approval.
2. Create the initial planning baseline on `main` and publish it to the
   maintainer-provided `origin`.
3. Create a Stage 01 integration branch.
4. Add the public Explorer repository as `upstream`.
5. Fetch an exact reviewed upstream commit.
6. Merge the upstream root with explicit unrelated-histories handling.
7. Resolve root collisions deliberately.
8. Record the upstream commit and integration commit in STATE.

Benefits:

- preserves both histories;
- leaves every final file in DefraStudio;
- supports future upstream comparison;
- makes collision resolution auditable.

Costs:

- one complex integration commit;
- root README, assets, and configuration conflicts require careful review;
- the current empty `.git` directory must be handled by `git init`.

## Decision

The maintainer accepted the synthesis on 2026-07-28 and authorized:

- an initial DefraStudio repository;
- an initial planning and visual-identity commit on `main`;
- `git@github.com:shahzadlone/defrastudio.git` as `origin`;
- publication of that initial commit.

This decision does not authorize fetching or importing Explorer source. Stage
01 still requires the separate S00-D4 source-audit and import gate.

## Consequences

- Stage 01 is a high-risk integration stage.
- A complete pre-merge backup or recoverable copy is required.
- Existing DefraStudio artifacts are inventoried and checksummed before merge.
- Stage 01 work occurs on a dedicated branch after the published planning
  baseline.
- Root conflicts are resolved file by file; no broad overwrite command is
  permitted.
- The upstream remote remains read-only unless separately authorized.

## Validation

- Both local planning and upstream application commits are reachable from the
  integration branch.
- Every pre-merge DefraStudio artifact remains present and byte-valid.
- Upstream application builds from the merged tree.
- The feature-preservation manifest matches the upstream baseline.
- The sibling `../befradb` repository remains unchanged.
