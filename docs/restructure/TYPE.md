# Typography

Two families site-wide:
- Display (Latin): Space Grotesk Variable (`--type-display`)
- Body and Arabic display/body: IBM Plex Sans Arabic (`--type-body`, `--type-ar-display`, `--type-ar-body`)

Self-hosted via Fontsource WOFF2 with `font-display: swap`; Arabic and Latin subsets only for IBM Plex Sans Arabic weights 400–700.
Arabic: letter-spacing 0, heading line-height at least 1.35, body 17px on mobile.
All stylesheet font-size/weight/line-height/letter-spacing declarations resolve through `--type-*` tokens.
