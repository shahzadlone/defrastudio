# Third-party notices

DefraStudio-authored code and documentation are licensed under the MIT License
in `LICENSE`.

No third-party application source has been incorporated into the current
planning workspace. Read-only research repositories are not part of
DefraStudio and are not distributed by this project.

## Funnel Display

- Component: Funnel Display variable font, weights 300-800.
- Copyright: Copyright 2024 The Funnel Project Authors.
- License: SIL Open Font License 1.1.
- Audited ecosystem source: Source brand-kit revision
  `1dfd5e7128d56bd49635f66aec48373d71759644`.
- Upstream project identified by the notice:
  `https://github.com/Dicotype/Funnel`.
- Local files:
  `design-lab/assets/fonts/FunnelDisplay-VariableFont_wght.ttf`,
  `design-lab/assets/fonts/FunnelDisplay-Latin.ttf`, and
  `design-lab/assets/fonts/Funnel-OFL.txt`.
- Use: retained unmodified R01 master and a FontTools-generated Latin/Latin-1
  variable runtime subset.
- Master SHA-256:
  `fc66ad2d7950e93ab691382cc7ae189a9c36a976f3baac51d3a02590239590dd`.
- Runtime-subset SHA-256:
  `a2303bb64ba3ebf9e51bc338e0d956b1b0b657da5bf7a1098dde238c51e2306d`.

## Inter

- Component: Inter roman variable font, optical-size and weight axes.
- Copyright: Copyright 2020 The Inter Project Authors.
- License: SIL Open Font License 1.1.
- Audited ecosystem source: Source brand-kit revision
  `1dfd5e7128d56bd49635f66aec48373d71759644`.
- Upstream project identified by the notice:
  `https://github.com/rsms/inter`.
- Local files:
  `design-lab/assets/fonts/Inter-VariableFont_opsz,wght.ttf`,
  `design-lab/assets/fonts/Inter-Latin.ttf`, and
  `design-lab/assets/fonts/Inter-OFL.txt`.
- Use: retained unmodified R01 master and a FontTools-generated Latin/Latin-1
  variable runtime subset.
- Master SHA-256:
  `0be2399ea925f1f83ff974764761da9860ec50742ed29a5d4c1ffd0c5c7ac3a8`.
- Runtime-subset SHA-256:
  `7c57f909766d74fc07769d7d2db75072b70cd0901d08aac7833f291b2f2de8b3`.

The archived SVG mark studies under `design-lab/assets/marks` and the active
Causal Aperture asset system under `design-lab/assets/brand` are original
DefraStudio-authored MIT assets, not copied Source or DefraDB marks.

## R02 web runtime

- Components: React 19.2.6, React DOM 19.2.6, and their Scheduler 0.27.0
  transitive dependency.
- Copyright: their respective upstream contributors and copyright holders.
- License: MIT.
- Source: exact npm registry packages recorded with integrity digests in
  `package-lock.json`.
- Use: dependencies only; no upstream source file was copied into
  DefraStudio-authored source. Production Vite output contains the minified
  runtime needed by the neutral React sentinel.
- Distribution notice: `apps/studio/public/THIRD_PARTY_NOTICES.txt` contains a
  complete MIT license section for each runtime package and is copied beside
  every static build. `npm run check:dist` verifies package versions from the
  exact lockfile, validates all three sections, and requires the emitted notice
  to match this reviewed source byte-for-byte.

## R02 development toolchain

- Components: Vite 8.0.16, TypeScript 6.0.3, ESLint 10.2.1,
  `@typescript-eslint/eslint-plugin` 8.59.3,
  `@typescript-eslint/parser` 8.59.3, Prettier 3.9.6, Globals 17.6.0, and the
  exact type/transitive packages in `package-lock.json`.
- Licenses: reviewed permissive SPDX set recorded in
  `docs/planning/DEPENDENCY_REGISTER.md`; the lockfile gate rejects missing or
  unreviewed license metadata.
- Source: exact npm registry packages with lockfile integrity digests.
- Use: development dependencies only. Their source is not copied into
  DefraStudio-authored source or the browser runtime artifact.

The canonical package versions, security review, bundle evidence, and recheck
policy are maintained in
`docs/planning/DEPENDENCY_REGISTER.md`. A release still generates a complete
machine-derived dependency notice and SBOM from the exact release lockfile.

Before third-party code, fonts, icons, fixtures, media, or brand assets enter a
release, this file must record:

- component and version or immutable revision;
- copyright holder;
- license and required notice text;
- upstream source location in the internal provenance registry;
- local files or generated artifact that contain it;
- whether it was copied, modified, generated from, or used as a dependency.

Build-generated dependency notices may supplement this file, but they do not
replace file-level provenance review.
