# Decisions
- Two font families total: Space Grotesk Variable (Latin display) + IBM Plex Sans Arabic (body/Arabic), self-hosted Fontsource.
- Public media uses stable public URLs; documents stays private/signed per AGENTS.md. Stable public content-plan PDFs are an owner decision (move to media/public) because opening the documents bucket would expose every object.
- Logo served as cacheable external SVG asset, image bytes unchanged.
- DB rows win over code fallback; fallback fills missing only.
- Pricing ranges single source `src/lib/pricing-ranges.ts`.
- Analytics dormant until owner supplies provider IDs and consent decision.
- Turnstile/domain/SITE_URL/badge are owner dashboard steps (see SITE-URL.md).
