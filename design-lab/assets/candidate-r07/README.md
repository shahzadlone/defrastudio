# R01 candidate asset revision 07

Status: validation-only candidate. Not production or release approved.

This directory adds missing validation exports without changing the immutable
`R01-SPECTRAL-03` asset payload. The light-surface mark copies the locked Causal
Aperture geometry and the locked Spectral Aperture light-surface color values.
It exists so the isolated component workbench can compare the two-tone mark on
both intended surfaces.

[`provenance.json`](provenance.json) records the clean-room geometry source,
locked light-surface color roles, MIT status, and SHA-256 inventory.

Promotion requires optical, small-size, forced-color, provenance, asset-
authorization, and rendered browser evidence. A later complete revision must
also include the qualifier-free outlined lockups, optically simplified 16px
mark, and bounded 1.34-second motion export.
