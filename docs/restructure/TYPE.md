# Typography

Two families site-wide:

- Display/body/numerals (Latin): Poppins 400–800 (`--type-display`, `--type-body`)
- Arabic display/body: IBM Plex Sans Arabic (body/UI) + Alexandria (Arabic headings only) 400–700 (`--type-ar-display`, `--type-ar-body`)

Self-hosted via Fontsource WOFF2 with `font-display: swap`; Latin subset for Poppins, Arabic subset for IBM Plex Sans Arabic (body/UI) + Alexandria (Arabic headings only). STV Arabic is owner-requested but not shipped until a written commercial webfont/self-host licence is documented.
Arabic: letter-spacing 0, heading line-height at least 1.35, body 17px on mobile.
All stylesheet font-size/weight/line-height/letter-spacing declarations resolve through `--type-*` tokens.
