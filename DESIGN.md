# DefraStudio Design System

Status: R01 working contract. The Causal Aperture silhouette, its exact
Spectral Aperture bridge colors, and the P11 Polar Aurora application palette
are locked design decisions. This is not release approval: optical correction,
rendered accessibility, export, provenance, asset authorization, and production
implementation validation remain open. The maintainer has accepted all eight
selected theme/viewport/mark conditions; saved rendered/DOM evidence remains
open. Formal trademark/legal clearance remains a release gate.

Workshop interaction/state revision: `R01-SPECTRAL-06`. Immutable brand asset
payload revision: `R01-SPECTRAL-03`.

Design read: a dense technical decision and operations instrument for DefraDB
maintainers and node operators, with polar clarity, aurora evidence color, and
an inspectable causal spine.

- DESIGN_VARIANCE: 7/10
- MOTION_INTENSITY: 5/10
- VISUAL_DENSITY: 7/10 by default, configurable from 5 through 9

## 1. Visual theme and atmosphere

The application direction is called Polar Aurora Instrument. Polar Console
supplies the disciplined navy shell, hard pane boundaries, and long-session
calm. Aurora Current supplies teal atmosphere, periwinkle evidence, and a
restrained rose and gold data spectrum. The interface should feel like a
precise engineering tool with a live causal field behind it, not a generic
neon dashboard.

The memorable signature is Causal Aperture: two open contexts joined by one
evidence rail. In product screens, the mark geometry reappears as comparison
dividers, timeline nodes, pane openings, and selection traces without turning
every surface into brand decoration.

Brand personality: precise, sovereign, illuminating.

Emotional promise: every action, state, authority boundary, and unknown can be
inspected without losing its context.

Avoid: closed product-family cubes, generic AI purple glows, glass on every pane,
rainbow control states, terminal cosplay, and tiny unreadable dashboard chrome.

## 2. Color namespaces and roles

Brand identity and application color are independent namespaces. Matching hex
values are deliberate copies, never aliases: a later application-theme change
must not recolor Causal Aperture, and a brand correction must not change a
control, status, chart, or evidence state.

### Locked brand - Spectral Aperture bridge

Spectral Aperture carries P01 Spectral Instrument's conceptual lineage - indigo
precision, cyan energy, and spectral evidence - through the exact
surface-calibrated colors already pictured in the selected Causal Aperture
lockups. Those pictured values are locked; no asset recolor is requested.

| Brand role | On dark | On light |
|---|---|---|
| Presentation surface | `#06101C` | `#EEF8FC` |
| Context A | `#47E0E5` | `#007A91` |
| Evidence rail | `#69D8E8` | `#007A91` |
| Context B | `#8FA7FF` | `#4E5FD1` |
| Wordmark ink | `#F0FAFD` | `#102033` |
| Qualifier ink | `#A4C0CB` | `#506476` |
| Strong boundary | `#4D7183` | `#6D8A9B` |

Brand presentation atmosphere may use dark teal `#10B9C1`, violet `#6E66F4`,
rose `#D95DAE`, magenta `#EE80C6`, and gold `#E7D85F`; light presentation may
use aqua `#BFEFF1`, periwinkle `#D9D2FF`, and rose `#FFD7E7`. These colors do
not acquire interaction, status, or chart meaning merely because they appear
in brand media.

The current pairs clear the static graphical-contrast threshold on their
intended surfaces: Context A / rail / Context B are respectively 11.89:1 /
11.46:1 / 8.32:1 on dark and 4.64:1 / 4.64:1 / 5.02:1 on light. Wordmark and
qualifier contrast are 18.02:1 / 9.99:1 on dark and 15.25:1 / 5.68:1 on light.
Rendered antialiasing, small-size recognition, forced colors, and optical
balance still require the recorded manual gates.

### Locked application - P11 Polar Aurora dark

Only Polar Aurora cyan is an application interaction accent. Periwinkle, rose,
coral, and gold are data or atmosphere roles and never substitute for success,
warning, or danger. Full-color brand marks use the brand namespace above, not
application action or evidence tokens.

- Polar Night `#06101C`, `oklch(17.0% 0.030 252.6)`: application canvas.
- Deep Current `#0A1A26`, `oklch(21.0% 0.032 242.8)`: primary work surface.
- Current Pane `#10283A`, `oklch(26.7% 0.045 243.3)`: controls and secondary panes.
- Raised Evidence `#19364A`, `oklch(32.0% 0.050 240.9)`: selected and raised surfaces.
- Frost Ink `#F0FAFD`, `oklch(97.8% 0.011 217.5)`: primary text.
- Tide Text `#A4C0CB`, `oklch(79.0% 0.034 223.5)`: secondary text.
- Quiet Boundary `#294758`, `oklch(38.2% 0.046 234.6)`: dividers.
- Strong Boundary `#4D7183`, `oklch(52.8% 0.050 230.6)`: focusable control edges.
- Polar Action `#47E0E5`, `oklch(83.1% 0.125 198.2)`: primary action and focus.
- Aurora Evidence `#8FA7FF`, `oklch(74.6% 0.130 271.4)`: selected evidence only.
- Ambient field: Current `#10B9C1`, Orbit `#6E66F4`, Rose `#D95DAE`.

Dark ordered chart series: `#58DEE1`, `#8EA6FF`, `#EE80C6`, `#FF967B`,
`#E7D85F`. The order is stable across charts.

### Locked application - P11 Polar Aurora light / Luminous Frost

- Luminous Frost `#EEF8FC`, `oklch(97.3% 0.012 223.5)`: application canvas.
- Clear Surface `#FCFEFF`, `oklch(99.6% 0.003 228.8)`: primary work surface.
- Aqua Wash `#E1F3F5`, `oklch(95.1% 0.019 204.8)`: secondary panes.
- Violet Wash `#E9E7FA`, `oklch(93.5% 0.026 290.7)`: selected and raised surfaces.
- Polar Ink `#102033`, `oklch(24.0% 0.043 253.7)`: primary text.
- Harbor Text `#506476`, `oklch(49.4% 0.038 245.8)`: secondary text.
- Mist Boundary `#BCD4DF`, `oklch(85.6% 0.030 227.1)`: dividers.
- Strong Harbor `#6D8A9B`, `oklch(61.7% 0.042 234.1)`: control edges.
- Deep Polar Action `#006E83`, `oklch(49.6% 0.089 217.1)`: accessible primary action.
- Violet Evidence `#665FE8`, `oklch(56.9% 0.201 280.2)`: selected evidence only.
- Ambient field: Aqua `#BFEFF1`, Periwinkle `#D9D2FF`, Rose `#FFD7E7`.

Light ordered chart series: `#007A91`, `#4E5FD1`, `#A33C94`, `#C34B48`,
`#826800`. Bright dark-theme colors become saturated mid-tones in light mode,
not muddy near-black substitutions.

Semantic colors remain separate in both themes: success green, warning amber,
danger rose-red, and unknown violet. Every semantic state also has an icon,
label, or line pattern, so color is never the only carrier.

## 3. Typography rules

- Display: Funnel Display, 500 through 700. Use for the DefraStudio wordmark,
  page titles, major workspace titles, high-level empty states, and other
  display text at 32px and above.
- Operational: Inter variable, 450 through 700. This is an explicit ecosystem
  lineage choice, not a generic default. It owns controls, reading text, tables,
  and inspectors.
- Monospace: production family remains pending a verified local font and license.
  Until then use the documented system mono stack for code and identifiers.
- Display scale: `clamp(2rem, 4.5vw, 4.5rem)` with `0.94` to `1.05` line height.
- Workspace scale: 10 px metadata, 12 to 14 px controls, 14 to 16 px reading.
- Use tabular figures for timings, counts, heights, ports, and receipt indexes.
- Body measures stay between 45 and 70 characters. Use sentence case for labels
  unless a short instrument code needs uppercase and tracking.

## 4. Component styling

The current coded specimen is an R01 validation implementation at
`apps/studio/workbench.html`. It builds separately, uses fixtures only, and is
not imported by the production application. Candidate tokens remain scoped to
that workbench until the open technical gates pass.

- Instrument shell: hard 1px boundaries with restrained ambient translucency
  only at the outer frame, launcher, and bounded overlays. Use 3 to 6px inner
  radii and one 12 to 20px outer radius only where the shell itself is raised.
  Reduced-transparency mode uses an opaque equivalent.
- Work panes: rely on boundaries and substrate steps, not card shadows.
- Buttons: cyan only for the primary action. Secondary actions use a strong
  boundary and tinted substrate. Press feedback is a 1 px Y translation.
- Fields: label above, helper or error below, 38 px desktop and 44 px touch
  minimum height. Focus uses a 2 px polar-cyan ring with a 2 px offset.
- Context help: a visible `?` target must work on hover, focus, click, touch, and
  Escape dismissal. Its accessible description is never hidden from assistive
  technology.
- Status: label plus icon or pattern. Do not use color alone.
- Data charts: discrete reported points and edges. Never imply interpolated time,
  unknown ancestry, delivery, authorization, or server metrics.
- Series colors: always pair color with a direct label plus a marker, dash, or
  line shape. Coral and gold series must never appear as unlabeled dots because
  those hues can sit near danger and warning semantics.
- Comparison: the primary Decision Theater shows one question at a time with
  every alternative in the same view, aligned change/trade-off/invariant copy,
  live specimens or truthful boundary diagrams, staged audition, and explicit
  per-field locking. The secondary expert workbench uses one aligned A/B wipe
  at readable scale with exact textual deltas. Audition state never silently
  changes the saved decision; its explicit Adopt action is labeled as an
  immediate local revision and names whether it writes one axis or all three.

## 5. Layout principles

- Grid-first application architecture with one stable information hierarchy in
  light and dark.
- The guided Decision Theater gets the initial viewport. It loads the accepted
  eighteen-choice maintainer baseline, keeps all alternatives for the active
  question visible, and exposes baseline/local-revision/open state through a
  compact queue. The active stage labels an audition as staged until Lock. The
  advanced A/B workbench, detailed rationale, checks, builders, and export
  remain below it.
- Dense panes use dividers and negative space instead of nested cards.
- Max application width is 1920 px; long-form content is contained at 1720 px.
- Density 7 is the global balanced default. Users may set explicit workspace
  and selected-pane overrides. Density 5 increases row/control breathing room;
  density 9 increases information throughput without removing evidence.
- Spacing follows a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64.

## 6. Responsive behavior

- The active Decision Theater question remains a same-view comparison at every
  width. Desktop uses equal option columns; narrow layouts use a compact grid or
  synchronized specimen strip plus a selected detail region, never a one-card
  memory carousel.
- On narrow screens, the eighteen-question queue becomes a keyboard/touch-
  operable decision sheet and Lock/Next actions remain visible with safe-area
  padding. Every option name and essential consequence remains present.
- At 881 px and wider, the mixer uses a left control rack and a full-size
  aligned wipe canvas.
- At 880 px and below, the compact control rack becomes a toggleable,
  internally scrollable tray over the lower comparison area. While open, the
  covered divider/replay controls leave the focus order; closing the tray
  restores them. The sticky tray header provides Close, and Escape closes it
  with focus restored to the command-bar toggle. The live canvas remains
  visible above the tray.
- Narrow screens default to the 360 px fixture lens so operational labels stay
  legible. Wide remains an explicit stress lens, not an unreadable default.
- At 640 px and below, controls use 44 px targets, selects use a 16 px text
  size, and the exact-difference strip is keyboard-scrollable.
- Wide fixture and 360 px fixture are shared comparison lenses so A/B geometry
  remains honest.
- Touch targets, including range-input hit areas, are at least 44 by 44 px. No
  core capability depends on hover, swipe, or a desktop-only shortcut.
- At 200 percent zoom or short viewport heights, the mixer may scroll as a normal
  section and must never cover the focused control.

## 7. Motion and interaction

- Fast feedback: 100 to 150 ms.
- State changes: 180 to 260 ms.
- Larger spatial transitions: 320 to 480 ms.
- Primary easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- No bounce or elastic easing.
- Signature motion: a bounded causal trace preserves continuity from selected
  result to commit and evidence context without fabricating an edge or outcome.
- Decision Theater options are static until an explicit Replay. Selecting an
  option there stages it; only Lock writes one field to the local R01 brief and
  advances progress. The detailed long-form controls intentionally write an
  immediate local revision and disclose that behavior before the form.
- A/B motion is paused by default and replays once in sync on request.
- Animate transform and opacity. Do not animate width, height, top, or left.
- Under `prefers-reduced-motion`, use the static resolved end state.
- Brand motion is static by default and plays one bounded 1.34 second preview
  only after an explicit action; it then returns to the resolved poster.

## 8. Imagery, iconography, and assets

Causal Aperture is the primary mark. Use custom open geometry with round caps and
one consistent stroke family. Product icons should describe objects and actions,
not generic rockets, shields, sparkles, or mascots.

The working asset system lives in `design-lab/assets/brand/`. Its pictured
colors already implement the locked Spectral Aperture bridge and remain
unchanged:

- `logo/`: master, mono, horizontal, stacked, raster exports, construction.
- `favicon/`: adaptive favicon, app icons, mask, manifest, platform metadata.
- `motion/`: animated SVG, dark/light GIFs, and static posters.
- `social/`: social master, OG, repository preview, square and round profiles.
- `data-viz/`: ordered Polar Aurora application-series reference; it is not a
  brand palette.

`design-lab/assets/candidate-r07/` is a separate validation-only revision. It
adds the missing light-surface two-tone mark needed by the isolated component
workbench without rewriting or promoting the immutable R01-SPECTRAL-03 payload.

Keep the mark inside its documented clear space. Never close the right context,
add an ecosystem letter monogram, recolor it from application state, or recolor
it with semantic status colors. Optical, minimum-size, outlined-wordmark,
export, rendered-accessibility, provenance, asset authorization, and release
validation remain required even though the silhouette, pictured colors, and
eight selected visual conditions are maintainer-accepted. Formal trademark/
legal clearance is required before release, not before R01 design closure.

The accepted compact policy uses a simplified or monochrome mark at 16px and
the full two-tone mark from 20px upward. `FOR DEFRADB` appears only on About and
formal brand-detail surfaces, never ordinary application chrome. Current R03
qualifier-bearing lockups, two-tone compact exports, and looping GIF studies
remain immutable evidence; a later asset revision must add and validate
qualifier-free lockups, the compact master, and a true single-cycle 1.34 second
deliverable.

## 9. Voice, do, and never do

Do:

- State what is observed, configured, inferred, unknown, or unavailable.
- Keep every control keyboard-operable and every product fixture explicitly inert.
- Show authority, identity, node, actor, and storage boundaries at the decision.
- Preserve feature parity across theme, density, viewport, and input method.
- Prefer precise nouns and verbs: inspect, compare, explain, bind, dispatch, stop.

Never do:

- Never say DefraDB-endorsed.
- Never claim a node request, authorization, metric, delivery, or persistence that
  the active runtime did not prove.
- Never use generic AI gradient backgrounds, neon outer glows, or rainbow controls.
- Never use pure black or pure white for large surfaces.
- Never use three equal marketing cards as a default composition.
- Never shrink two complete workbenches into illegible side-by-side thumbnails.
- Never make audition controls silently alter the saved decision.
- Never count a staged theater alternative as locked or export it as a resolved
  choice.
- Never hide required evidence at compact density or on mobile.
- Never use fake round metrics, generic names, filler copy, emojis, or decorative
  animation with no state meaning.
