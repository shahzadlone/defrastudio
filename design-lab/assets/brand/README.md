# DefraStudio brand assets

Status: R01 locked silhouette, locked Spectral Aperture bridge colorway, and
locked P11 Polar Aurora application palette. Wordmark outlines, optical review,
maintainer brand approval, and asset authorization remain open. Formal
trademark/legal clearance remains a release gate.

## Brand idea

Causal Aperture joins two open contexts with one evidence rail. The contexts can
read as current and historical state, query and evidence, object and authority,
or local and network state. The right context must stay visibly open so the mark
never becomes a closed cube or a DefraDB letter mark.

## Structure

- `logo/` contains the master color mark, monochrome marks, horizontal and stacked
  lockups, and a construction sheet.
- `favicon/` contains the adaptive SVG favicon, app-icon master, raster app icons,
  Safari mask, Windows tile metadata, and web manifest.
- `motion/` contains the animated SVG, dark/light GIFs, and static posters.
- `social/` contains the vector social master and its initial raster exports.
- `data-viz/` records the ordered dark/light Polar Aurora series.
- `provenance/` records the immutable source snapshot, toolchain, core hashes,
  and full SHA-256 payload inventory for this revision.

## Clear space and minimum size

- Keep at least 10 master-grid units of clear space around the standalone mark.
- The selected small-mark strategy uses an optically simplified monochrome mark
  at 16 px and the full two-tone mark from 20 px. The current detailed 16 px
  study remains validation evidence, not the production compact export.
- Use the horizontal lockup at 128 px wide or larger.
- Never close either context, add a D or S monogram, skew the evidence rail, or
  recolor the mark with semantic success, warning, or danger colors.

## Locked color system

The logo colorway is named **Spectral Aperture bridge**. It carries the
high-chroma instrumental idea explored in P01 Spectral Instrument, but its exact
values are calibrated to the locked P11 Polar Aurora application palette. The
name records conceptual lineage; it does not introduce a second application
palette.

On dark surfaces:

- Polar cyan `#47E0E5`: the left context and primary interaction lineage.
- Aurora periwinkle `#8FA7FF`: the right context and evidence lineage.
- Rail cyan `#69D8E8`: the bridge between contexts.

On light surfaces:

- Deep polar cyan `#007A91`: the left context and evidence rail.
- Deep periwinkle `#4E5FD1`: the right context.

P11 Polar Aurora remains the application palette. Its presentation substrates
are Polar navy `#06101C` and Luminous frost `#EEF8FC`.

The full-color mark is for brand moments. Product controls use one interaction
accent at a time; violet, rose, coral, and gold remain data or atmosphere colors.

## Integrity and reproduction

The exact R01-SPECTRAL-03 asset snapshot was introduced by Git commit
`a9f8f704934cd0f11cd4e21bfe6fb8c5f7af9d3d`; its original brand tree is
`961d32777c7b012482cca0de0731d75c4a603884`. The current visual payload is
byte-locked by [r01-spectral-03.sha256](provenance/r01-spectral-03.sha256), with
generation notes and core hashes in
[r01-spectral-03.json](provenance/r01-spectral-03.json).

From this directory, verify all 39 payload files with:

```sh
sha256sum -c provenance/r01-spectral-03.sha256
```

Logo and app-icon PNG exports reproduce byte-for-byte with `rsvg-convert`
2.59.2. ImageMagick reproduces the social preview pixels, but embedded creation
timestamps can change file hashes. The GIF, profile, and ICO build scripts were
not retained; their committed binaries are canonical and must not be silently
regenerated or overwritten.

## Motion

The signature animation traces both contexts inward, resolves the evidence rail,
then reveals the two nodes. The selected product profile is one bounded
1.34-second reveal using causal-trace continuity; it becomes a static end state
under `prefers-reduced-motion`. The immutable R01-SPECTRAL-03 GIFs are looping
exploration media, not the selected product animation. Product UI embeds the
poster by default and may expose only a user-initiated one-cycle replay. A new
versioned asset revision must supply that bounded export.

## Companion line

The qualifier-free DefraStudio wordmark is the default product lockup.
`FOR DEFRADB` appears only on About and brand-detail surfaces. The current R03
lockups remain study evidence; qualifier-free production lockups require a new
versioned asset revision.

## Source and license

These assets were authored in this repository for DefraStudio and are available
under the repository MIT license. Funnel Display and Inter remain separately
licensed under the OFL files in `../fonts/`.
