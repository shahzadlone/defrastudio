# DefraStudio Makeover direction lab

This is a no-dependency decision prototype for the R00 visual-direction gate.
It is not the DefraStudio application, a production component library, an
approved logo, or a final token system.

The lab renders three meaningfully different workbench compositions:

- A - Causal Atlas: warm systems atlas with a selected-row evidence rail;
- B - Sovereign Instrument: cool, dense operations instrument with
  illustrative coordinate and depth calibration marks;
- C - Ledger and Signal: evidence ledger with numbered sections and explicit
  provenance annotations.

Every direction has independently tuned light and dark themes. Together they
show SourceHub and Local DAC alongside NAC, representative DefraDB workflows,
typed validation, visible causal caveats, and focusable/clickable/hoverable
`?` help. Essential warnings remain visible outside help.

## Make and export the decisions

Open [`review.html`](review.html) for the guided review workspace. It embeds all
six direction/theme combinations and can resize them between specified wide
and 360px phone viewports. The folio visually compares brand relationships,
typography, density, motion, source strategy, and the browser/WASM/local-
companion boundary.

The seven required choices are never silently preselected. Use **Apply
recommended baseline** when you want the proposed starting point, then override
any choice independently. The folio also supports:

- explicit wide/phone review checks for every direction and theme;
- per-direction and per-decision notes;
- versioned draft persistence in local browser storage;
- an explicit R01 approval checkbox separate from ordinary selections; and
- copyable or downloadable Markdown plus a JSON backup.

No choice is submitted over a network. Copy the generated brief and paste it
into the working conversation when ready.

## Open the lab

Open [`index.html`](index.html) directly in a browser, or serve it from the
repository root when local browser policy prefers an HTTP origin:

```bash
python3 -m http.server 4173 --directory design-lab
```

Then open `http://127.0.0.1:4173/`.

The URL hash is safe and shareable inside a local review:

- `#a-light` and `#a-dark`
- `#b-light` and `#b-dark`
- `#c-light` and `#c-dark`

No external font, image, analytics, or runtime request is made. The prototype
uses local system-font fallbacks because production font files and brand marks
remain behind the maintainer selection and provenance gates.

## Interaction

- Choose A/B/C in the top direction tabs. Left/right arrow keys move between
  tabs; Home/End jump to the first/last direction.
- Switch Light/Dark in the top-right control.
- Hover or focus a `?` for a preview; click/touch to pin it. Escape or Close
  dismisses the panel and restores focus.
- Product-looking commands intentionally show `Visual prototype only. No
  request was sent.` They never simulate a successful node mutation.
- At 720 CSS pixels and below, the workspace becomes one pane, moves primary
  navigation to the bottom, uses 44px touch targets, converts result tables to
  labeled records, and carries selected evidence inline.

## Local checks

```bash
node design-lab/checks.mjs
```

The check inspects source structure for candidate/theme coverage, all seven
review decisions, local persistence/export wiring, local-only resources,
required DefraDB safety copy, declared responsive/reduced-motion/forced-color
hooks, keyboard direction-switching code, help focus restoration, unique IDs,
selected semantic-token contrast pairs, and the product-facing reference
boundary. It does not render the pages, measure layout, evaluate every
composited contrast case, exercise focus order, or prove browser behavior.
Those remain manual review items in this environment.

## Selection questions

Review every direction in both themes at 1440px and 360px, then decide:

1. Brand relationship: DefraDB-endorsed, standalone DefraStudio, or a broader
   ecosystem shell?
2. Direction: A, B, C, or a specific named hybrid?
3. Typography: Funnel/Inter lineage, all-sans instrument, or constrained
   editorial serif?
4. Default density: 7, 9, or 6 out of 10?
5. Motion: 5, 3, or 6 out of 10?
6. Source strategy: clean-room MIT implementation with selectively reviewed
   MIT utilities, or a controlled source migration?
7. Node lifecycle: approve the browser/WASM/local-companion three-tier model,
   or name a different security boundary?

Only after those decisions will R01 create production `DESIGN.md`, copy and
register approved assets/fonts, lock tokens, or style application code.
