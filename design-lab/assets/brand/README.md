# DefraStudio brand assets

Status: R01 working assets. The Causal Aperture silhouette is locked; optical
corrections, exact production color tokens, wordmark outlines, and trademark
review remain open.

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

## Clear space and minimum size

- Keep at least 10 master-grid units of clear space around the standalone mark.
- Use the detailed mark at 16 px only after optical review; prefer 20 px or larger
  in product UI.
- Use the horizontal lockup at 128 px wide or larger.
- Never close either context, add a D or S monogram, skew the evidence rail, or
  recolor the mark with semantic success, warning, or danger colors.

## Color roles

- Polar cyan `#47E0E5`: the left context and primary interaction lineage.
- Aurora periwinkle `#8FA7FF`: the right context and evidence lineage.
- Rail cyan `#69D8E8`: the bridge between contexts.
- Polar navy `#06101C`: the dark presentation substrate.
- Luminous frost `#EEF8FC`: the light presentation substrate.

The full-color mark is for brand moments. Product controls use one interaction
accent at a time; violet, rose, coral, and gold remain data or atmosphere colors.

## Motion

The signature animation traces both contexts inward, resolves the evidence rail,
then reveals the two nodes. It uses exponential ease-out, loops only in exported
brand media, and becomes a static end state under `prefers-reduced-motion`.
Product UI embeds the poster by default and may expose only a bounded one-cycle
replay; the looping exports are for deliberate download and presentation use.

## Source and license

These assets were authored in this repository for DefraStudio and are available
under the repository MIT license. Funnel Display and Inter remain separately
licensed under the OFL files in `../fonts/`.
