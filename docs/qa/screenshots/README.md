# R01 rendered evidence

This directory is reserved for maintainer-reviewed R01 screenshots and the
small text records that identify their environment. No rendered evidence was
captured in the managed Codex sandbox because it cannot bind a preview socket
or launch Chrome beyond Crashpad initialization.

For each accepted capture, record:

- workshop revision and Git commit;
- browser, operating system, zoom, pixel ratio, viewport CSS width and height;
- theme, mixer recipe, A/B slot values, wipe or solo mode, and density;
- reduced-motion, forced-colors, touch, or assistive-technology settings;
- the checklist IDs the capture supports; and
- reviewer, UTC timestamp, verdict, and any issue link.

Suggested names use sortable evidence rather than subjective labels, for
example `V-001_1440x900_dark_hybrid-parity_wipe.png`. A screenshot supports a
check but does not replace keyboard, screen-reader, motion, persistence, or
state-transition notes in [`../../TESTING_CHECKLIST.md`](../../TESTING_CHECKLIST.md).
