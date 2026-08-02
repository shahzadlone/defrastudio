# DefraStudio resource workspace

DefraStudio is a local-first development and operations interface for DefraDB.
It is designed to make logical data, causal history, schema interpretation,
replica state, and authority legible without collapsing those states into a
generic database dashboard.

The goal is a complete DefraDB-native workbench: connect to or start nodes,
model collections, inspect and change documents, write and analyze queries,
manage identities and access, understand causal and peer state, and perform
safe operations without requiring the CLI for ordinary work.

This directory is the only write target for the current planning and design
stage. All external and historical research inputs remain read-only, internal
to the development process, and excluded from product-facing navigation,
onboarding, help, examples, marketing, and screenshots.

## Current outcome

The current slice is a research and decision workspace, not production UI.
It is building toward:

- a source-backed master delivery plan;
- a preservation manifest for both historical products;
- a proposed application and package architecture;
- a full UI-library blueprint for light, dark, high-contrast, and reduced
  motion behavior;
- three concrete visual directions; and
- a no-dependency real-pixel direction lab after the expanded capability and
  command-surface research is complete.

The visual candidates are intentionally provisional. Makeover requires the
maintainer to select the brand relationship, visual direction, typography,
motion, and density before a production `DESIGN.md` or production styling is
created.

## Review order

1. Read [state](docs/STATE.md).
2. Read the [product requirements](docs/PRODUCT_REQUIREMENTS.md).
3. Review the [master plan](docs/planning/MASTER_PLAN.md).
4. Review the [workbench synthesis](docs/planning/WORKBENCH_SYNTHESIS.md).
5. Review the [query analysis contract](docs/planning/QUERY_ANALYSIS_WORKBENCH.md)
   and [node control plane](docs/planning/NODE_CONTROL_PLANE.md).
6. Compare the [visual directions](docs/design/DIRECTION_CANDIDATES.md).
7. After the research gate, open the direction lab and switch every direction
   between light and dark.
8. Answer the direction and architecture questions recorded in
   [state](docs/STATE.md).

## Non-negotiable product rules

- Unknown, unsupported, not authorized, failed, and absent are distinct.
- Causal height is not time.
- Connected, subscribed, replicating, synchronized, authorized, decryptable,
  and converged are distinct.
- Node identity is not actor identity.
- Every mutation passes through one command gateway.
- Every graph has a synchronized table or list alternative.
- Generated DQL or request payloads remain inspectable.
- Embedded mode requires no third-party runtime request.
- Light, dark, high-contrast, reduced-motion, keyboard, touch, and 360 CSS
  pixel operation are release requirements.
- SourceHub mint, Orbis lime, and LensVM orange remain integration identities;
  they are not generic semantic colors.
- Normal DefraDB use should not require a CLI when a safe graphical workflow
  can expose the same capability.
- Historical and competing tools are internal research only. DefraStudio does
  not name, link to, or imitate them in product navigation, help, onboarding,
  marketing, or ordinary documentation. Required dependency/license notices
  remain isolated in a legal notices surface.

## Status

Stage R00 is in progress. DefraDB capability discovery, complete CLI parity,
node lifecycle/control-plane design, workbench-pattern synthesis, and visual
direction selection come before production UI implementation.

## License

DefraStudio-authored code and documentation are available under the
[MIT License](LICENSE). Third-party material, if introduced later, retains its
own required notices and must pass the provenance gate described in
[Third-party notices](THIRD_PARTY_NOTICES.md).
