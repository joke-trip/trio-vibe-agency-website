# Findings map

| Item  | File                                  | Line | Confirmed | Note                            |
| ----- | ------------------------------------- | ---: | --------- | ------------------------------- |
| S1-01 | `src/lib/site-url.ts`                 |   18 | yes       | needle `isIndexableSiteUrl`     |
| S1-02 | `src/routes/sitemap[.]xml.ts`         |    5 | yes       | needle `isIndexableSiteUrl`     |
| S1-03 | `src/components/seo/meta.ts`          |   39 | yes       | needle `og:image`               |
| S1-04 | `src/routes/$lang.index.tsx`          |   21 | yes       | needle `Organization`           |
| S1-05 | `src/components/seo/meta.ts`          |   78 | yes       | needle `marketTitle`            |
| S1-06 | `src/routes/$.tsx`                    |    2 | yes       | needle `getRedirect`            |
| S1-07 | `src/lib/contact.functions.ts`        |    6 | yes       | needle `TURNSTILE`              |
| S1-08 | `Lovable settings`                    |    - | no        | needle `Edit with Lovable`      |
| S2-01 | `src/server.ts`                       |    7 | yes       | needle `fetch`                  |
| S2-02 | `src/lib/media.server.ts`             |   60 | yes       | needle `signPaths`              |
| S2-03 | `src/routes/$lang.index.tsx`          |    3 | yes       | needle `HomePage`               |
| S2-04 | `public/_headers`                     |    3 | yes       | needle `X-Frame-Options`        |
| S2-05 | `src/routes/__root.tsx`               |  198 | yes       | needle `fonts.googleapis`       |
| S2-06 | `src/routes/__root.tsx`               |  226 | yes       | needle `loading-screen`         |
| S3-01 | `src/styles.css`                      |   25 | yes       | needle `--font-sans`            |
| S3-02 | `src/styles.css`                      |  298 | yes       | needle `--font-display-en`      |
| S3-03 | `src/styles.css`                      |   85 | yes       | needle `letter-spacing`         |
| S3-04 | `src/styles.css`                      |   83 | yes       | needle `font-size`              |
| S4-01 | `src/styles.css`                      |  114 | yes       | needle `@keyframes`             |
| S4-02 | `src/lib/motion.ts`                   |    - | no        | needle `motion`                 |
| S4-03 | `src/styles.css`                      |  120 | yes       | needle `prefers-reduced-motion` |
| S5-01 | `src/lib/pages.functions.ts`          |   10 | yes       | needle `fallback`               |
| S5-02 | `src/lib/fallback-content.ts`         |  113 | yes       | needle `400`                    |
| S5-03 | `supabase/migrations`                 |    - | no        | needle `create table`           |
| S6-01 | `src/components/layout/analytics.tsx` |    3 | yes       | needle `analytics`              |
| S6-02 | `.gitignore`                          |    2 | yes       | needle `!.env`                  |
| S6-03 | `src/components/ui`                   |    - | no        | needle `button`                 |
| S6-04 | `docs/restructure/README.md`          |    - | no        | needle `README`                 |
| S7-01 | `src/styles.css`                      |   72 | yes       | needle `focus-visible`          |
| S7-02 | `src/styles.css`                      |   68 | yes       | needle `overflow-x`             |
| S7-03 | `src/routes/__root.tsx`               |  219 | yes       | needle `dir=`                   |
