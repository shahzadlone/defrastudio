# R01 local font assets

The R01 decision lab uses locally stored, OFL-licensed Funnel Display and Inter
sources audited from the Source brand inputs. It makes no network font request.

## Runtime files

- `FunnelDisplay-Latin.ttf` - variable-weight Latin/Latin-1 runtime subset;
- `Inter-Latin.ttf` - variable optical-size/weight Latin/Latin-1 runtime subset.

Both subsets contain `U+0020-007E` and `U+00A0-00FF`. The CSS declares the same
`unicode-range`, so text outside that range falls through to the documented
system stacks instead of displaying a missing glyph. A production globalized
application must generate script-specific subsets from the masters or ship the
complete sources; it must not treat this R01 subset as universal coverage.

The subsets were generated locally with FontTools `pyftsubset`, preserving all
layout features, name data, recommended glyphs, and the variable axes. WOFF2
was attempted first but the local FontTools environment does not include its
Brotli encoder, so this no-dependency lab uses compact TTF subsets.

## Audited masters and licenses

- `FunnelDisplay-VariableFont_wght.ttf` - retained master;
- `Inter-VariableFont_opsz,wght.ttf` - retained master;
- `Funnel-OFL.txt` and `Inter-OFL.txt` - license texts.

Do not replace, rename, or regenerate the masters without updating the R01
integrity hashes and provenance record.
