# Visual direction candidates

## R00 evidence status

These are the historical R00 Makeover candidates, not a final design system.
The maintainer's draft feedback preferred Causal Atlas in dark mode and
Sovereign Instrument in light mode, density 7, motion 5, Funnel/Inter lineage,
and clean-room MIT. It rejected the warm-mineral, cool-gray, and parchment
palettes and requested a more futuristic spectral direction.

R01 therefore keeps one stable composition - Causal Atlas evidence/provenance
with Sovereign Instrument pane discipline - and moves palette, surface depth,
type, motion, and a newly authored DefraStudio symbol into the
[spectral refinement workshop](../../design-lab/refinement.html). The R00
candidate descriptions below remain unchanged where possible as decision
evidence; they must not be read as the current recommendation.

Open the no-dependency
[real-pixel direction lab](../../design-lab/README.md) to compare A/B/C in
light and dark, then use the
[visual decision folio](../../design-lab/review.html) to inspect the original
seven selections. These are historical decision artifacts and do not lock
production tokens, fonts, assets, components, or application architecture.

All candidates share these invariants:

- precise, sovereign, lucid;
- DefraDB cyan `#10CBFF` is a signal, not a neon atmosphere;
- light and dark are semantic peers, not an inverted afterthought;
- no pure black/white as large UI surfaces;
- no indiscriminate glassmorphism, gradient-filled controls, generic metric-
  card grids, invented charts, or excessive rounding; the explicit R01
  spectral brief permits low-alpha ambient color behind opaque work panes;
- flat layers, exact rules, evidence-bearing statuses, and visible structure;
- product integration colors never substitute for semantic statuses;
- tables remain primary for inventory; graphs are for topology or ancestry;
- 360px critical operation, high contrast, forced colors, reduced motion, and
  WCAG 2.2 AA are required;
- production fonts and icons are local.

## Candidate A - Causal Atlas (recommended)

### Idea

A systems atlas for verifiable data: warm mineral surfaces, deep blue-black
ink, precise cyan evidence rails, and sparse coral risk marks. It reconciles
the editorial product thesis with a dense developer cockpit.

This direction best expresses the confirmed `precise, sovereign, lucid`
personality and continues the strongest parts of the prior visual study
without turning the application into a marketing page.

### Brand architecture

- DefraDB-endorsed DefraStudio.
- Preserve the current DefraDB cyan symbol unchanged.
- Pair it with a distinct typeset `DefraStudio` name after brand approval.
- Use `by Source` only as a small endorsement in About/onboarding/release.
- SourceHub mint appears only on SourceHub authority/integration evidence.

### Typography

- Display: Funnel Display variable, weight 600-700, at 32px and above.
- UI/body: Inter variable, optical sizing enabled.
- Code/data: locally bundled monospace selected after license/readability
  comparison; JetBrains Mono is the initial class reference.
- Large statements may use stronger Funnel scale/spacing, but tables,
  controls, data, and navigation remain sans/mono. No serif enters dense UI.

### Geometry and composition

- 8px base rhythm with 2px/4px/8px functional radii and 12px only on major
  workspace sheets.
- One-pixel rules and stepped surfaces instead of floating card shadows.
- Asymmetric page hierarchy, but strongly aligned rows within data surfaces.
- Persistent cyan evidence rail connects selected value, commit, actor, and
  provenance detail.
- Pixel/node patterns appear at very low density in onboarding and empty
  states, not under data tables.

### Candidate semantic palette

The raw cyan is reserved for marks, focus, selection, and high-signal accents.
Text on light backgrounds uses the deeper accessible cyan derivative.

| Token | Light | Dark |
|---|---|---|
| canvas | `oklch(97.7% 0.012 92)` | `oklch(12.5% 0.022 248)` |
| surface-1 | `oklch(99.2% 0.006 92)` | `oklch(15.7% 0.024 248)` |
| surface-2 | `oklch(95.3% 0.015 91)` | `oklch(19.2% 0.026 248)` |
| surface-3 | `oklch(91.4% 0.019 90)` | `oklch(23.5% 0.028 248)` |
| text-1 | `oklch(18% 0.025 246)` | `oklch(94% 0.010 90)` |
| text-2 | `oklch(38% 0.023 246)` | `oklch(76% 0.017 232)` |
| text-3 | `oklch(49% 0.019 246)` | `oklch(62% 0.019 232)` |
| border | `oklch(84% 0.022 90)` | `oklch(30% 0.028 248)` |
| border-strong | `oklch(64% 0.025 246)` | `oklch(45% 0.035 228)` |
| brand-raw | `#10CBFF` | `#10CBFF` |
| accent | `oklch(47% 0.130 224)` | `oklch(77% 0.140 218)` |
| accent-soft | `oklch(91% 0.075 214)` | `oklch(26% 0.070 222)` |
| selection | `oklch(89% 0.090 213)` | `oklch(29% 0.085 222)` |
| success | `oklch(49% 0.125 151)` | `oklch(72% 0.120 151)` |
| warning | `oklch(54% 0.145 68)` | `oklch(79% 0.125 70)` |
| danger | `oklch(53% 0.180 28)` | `oklch(71% 0.160 28)` |
| unknown | `oklch(50% 0.105 302)` | `oklch(75% 0.105 302)` |

Status hues always pair with shape, label, reason, and evidence. `unknown` is
not danger. `not-authorized` uses a lock/occlusion treatment plus neutral or
violet status styling without revealing hidden object detail.

### Motion

- Dial: 5/10.
- 120-180ms control and focus transitions.
- 180-260ms pane/inspector context continuity.
- Graph path emphasis shows ancestry or selected provenance, never ambient
  animation.
- Live state uses one restrained pulse only while connecting/retrying.
- Reduced motion removes movement and retains state changes through outline,
  opacity, and text.

### Density

- Dial: 7/10.
- Comfortable default; compact table/editor chrome is optional.
- Metadata stays visible through structured rows and evidence rails rather
  than being hidden in hover-only UI.

### Strengths

- Most distinct without breaking Source/DefraDB lineage.
- Warm light mode is easier to inhabit for long sessions.
- Deep dark mode keeps the technical confidence of existing products.
- Editorial identity and dense UI remain cleanly separated by scale.

### Risks

- Warm neutrals can become lifestyle/premium beige if texture and display type
  leak into controls.
- Editorial asymmetry must not reduce table or inspector scanability.
- Requires careful accessibility tuning for cyan on warm light surfaces.

## Candidate B - Sovereign Instrument

### Idea

A calibrated operations instrument: cooler smoked-metal neutrals, sharper
pane docking, compact status rails, coordinate ticks, and restrained motion.
It looks like purpose-built systems software rather than an editorial atlas.

### Brand architecture

Works best as a DefraDB-native tool with a very small Source endorsement. The
DefraDB cyan symbol is the only persistent product color in shell chrome.

### Typography

- Display/UI: Inter variable with 9-10px coordinate/calibration labels, an 11px
  floor for operational values and actions, and workspace titles up to 30px.
- Funnel Display only for onboarding, About, or release surfaces above 36px.
- Monospace is more prominent in context, coordinates, route IDs, and status
  evidence.

### Geometry and composition

- 0px/2px/4px functional radii; 8px only for major overlays.
- Stronger pane boundaries and docking rails.
- Calibration ticks and coordinate labels show selected depth, causal height,
  row/column, or graph bounds when that information is real.
- Minimal elevation; selected pane uses border, inset line, and contrast.

### Candidate semantic palette

| Token | Light | Dark |
|---|---|---|
| canvas | `oklch(96.5% 0.007 240)` | `oklch(9.8% 0.014 252)` |
| surface-1 | `oklch(98.7% 0.004 240)` | `oklch(13.2% 0.016 252)` |
| surface-2 | `oklch(93.4% 0.010 240)` | `oklch(17.6% 0.019 252)` |
| surface-3 | `oklch(88.8% 0.013 240)` | `oklch(22.1% 0.022 252)` |
| text-1 | `oklch(15.8% 0.020 252)` | `oklch(95% 0.006 240)` |
| text-2 | `oklch(36% 0.019 250)` | `oklch(76% 0.012 240)` |
| text-3 | `oklch(45% 0.017 248)` | `oklch(61% 0.014 240)` |
| border | `oklch(78% 0.015 240)` | `oklch(29% 0.022 252)` |
| border-strong | `oklch(55% 0.025 240)` | `oklch(48% 0.035 225)` |
| brand-raw | `#10CBFF` | `#10CBFF` |
| accent | `oklch(45% 0.135 224)` | `oklch(79% 0.145 216)` |
| accent-soft | `oklch(89% 0.060 216)` | `oklch(24% 0.075 225)` |
| selection | `oklch(86% 0.085 214)` | `oklch(27% 0.095 224)` |
| success | `oklch(46% 0.115 153)` | `oklch(70% 0.115 153)` |
| warning | `oklch(50% 0.140 72)` | `oklch(78% 0.125 76)` |
| danger | `oklch(50% 0.175 27)` | `oklch(69% 0.165 27)` |
| unknown | `oklch(47% 0.085 290)` | `oklch(73% 0.095 290)` |

### Motion

- Dial: 3/10.
- 100-160ms state transitions; almost no spatial animation.
- Live and graph updates use discrete highlights and counters.
- Pane resizing is direct with no spring or overshoot.

### Density

- Dial: 9/10.
- Best for operators and large data surfaces.
- Requires an explicit touch/compact adaptation because desktop density cannot
  simply shrink.

### Strengths

- Fastest scanning and strongest technical-tool credibility.
- Minimal motion and decoration reduce long-session fatigue.
- Easiest path from the strongest audited dark developer-tool character.

### Risks

- Can feel severe or generic without the calibration motif and strong
  typography.
- Least welcoming for onboarding and conceptual education.
- High density demands excellent focus, spacing, and responsive rules.

## Candidate C - Ledger and Signal

### Idea

An evidence ledger interrupted by precise cyan signals: warmer parchment,
annotated proof stamps, generous section titles, and more human narrative
transitions. It emphasizes accountability and interpretability.

### Brand architecture

Works best as a more independent DefraStudio identity that remains `for
DefraDB`. This is the largest brand divergence and therefore needs the most
explicit approval.

### Typography

- Display: a locally bundled editorial serif selected after license and screen
  rendering tests. The prototype uses a Georgia/Iowan class fallback only.
- UI/body: Inter variable.
- Code/data: selected local monospace.
- Serif is limited to workspace statements, onboarding, and evidence summaries;
  controls/data remain sans/mono.

### Geometry and composition

- 4px/8px/12px radii with square tables and code panes.
- Ledger rules, marginal evidence notes, proof-stamp shapes, and numbered
  sections.
- More whitespace around major reasoning summaries; data regions remain dense.
- Cyan is a proof annotation; coral marks consequential actions.

### Candidate semantic palette

| Token | Light | Dark |
|---|---|---|
| canvas | `oklch(96.8% 0.022 86)` | `oklch(13.5% 0.018 55)` |
| surface-1 | `oklch(99% 0.010 86)` | `oklch(17.2% 0.020 55)` |
| surface-2 | `oklch(93.2% 0.028 84)` | `oklch(21.1% 0.024 55)` |
| surface-3 | `oklch(88.5% 0.032 80)` | `oklch(25.5% 0.027 55)` |
| text-1 | `oklch(21% 0.035 48)` | `oklch(94% 0.018 85)` |
| text-2 | `oklch(40% 0.032 50)` | `oklch(76% 0.022 78)` |
| text-3 | `oklch(46% 0.026 56)` | `oklch(63% 0.023 72)` |
| border | `oklch(80% 0.032 76)` | `oklch(31% 0.030 58)` |
| border-strong | `oklch(60% 0.045 58)` | `oklch(48% 0.042 64)` |
| brand-raw | `#10CBFF` | `#10CBFF` |
| accent | `oklch(46% 0.125 224)` | `oklch(77% 0.135 218)` |
| accent-soft | `oklch(90% 0.072 212)` | `oklch(27% 0.068 222)` |
| selection | `oklch(88% 0.085 210)` | `oklch(30% 0.078 220)` |
| success | `oklch(47% 0.110 150)` | `oklch(71% 0.110 150)` |
| warning | `oklch(50% 0.135 64)` | `oklch(78% 0.120 67)` |
| danger | `oklch(53% 0.170 31)` | `oklch(72% 0.150 31)` |
| unknown | `oklch(49% 0.095 306)` | `oklch(74% 0.100 306)` |

### Motion

- Dial: 6/10.
- 160-280ms transitions preserve origin/destination context.
- Evidence notes may reveal in a short ordered sequence after a user request.
- No ambient floating or decorative scroll animation.

### Density

- Dial: 6/10.
- More space for explanation and learning; optional compact data density.

### Strengths

- Strongest emotional connection to proof, accountability, and explanation.
- Best onboarding and evidence-summary storytelling.
- Warmest light mode and most distinctive product voice.

### Risks

- Most likely to drift into a premium editorial aesthetic that fights dense
  operations.
- Requires an additional approved/licensed serif asset.
- Larger divergence from the established Source typographic system.

## Candidate comparison

| Axis | Causal Atlas | Sovereign Instrument | Ledger and Signal |
|---|---|---|---|
| Best at | Balanced daily Studio | Dense operations | Explanation and onboarding |
| Brand continuity | Strong | Strongest | Moderate |
| Light theme | Warm mineral | Cool technical | Parchment ledger |
| Dark theme | Deep carbon-blue | Near-black graphite | Warm night ink |
| UI density | 7 | 9 | 6 |
| Motion | 5 | 3 | 6 |
| Design variance | 7 | 5 | 8 |
| Primary signature | Evidence rail | Calibration ticks | Proof annotations |
| Main risk | Beige/editorial leakage | Generic/severe | Storytelling overwhelms work |

## Recommendation

Select **Causal Atlas** with:

- DefraDB-endorsed brand architecture;
- Funnel Display + Inter + approved local monospace;
- variance 7, motion 5, density 7;
- SourceHub as an integration identity;
- compact density as a user preference, not a separate theme.

It gives DefraStudio a distinct systems-atlas character while staying close to
the canonical Source/DefraDB assets and preserving the density required by the
strongest audited workflows.

## What the selection locks

After selection, production `DESIGN.md` will lock:

- brand relationship and logo/endorsement rules;
- exact token values and contrast evidence;
- display/UI/mono font files and licensing;
- spacing, geometry, elevation, density, and responsive behavior;
- motion durations/easing and reduced-motion equivalents;
- semantic status, graph, syntax, and data-viz palettes;
- component anatomy and anti-patterns;
- asset matrix and provenance rules;
- design QA and screenshot baselines.

Until then, the real-pixel lab remains a decision prototype only.
