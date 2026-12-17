# System inventory

Binding source: `DESIGN-SYSTEM.md`; tokens: `src/styles.css`.
Checkpoint: no tool checkpoint feature used; rollback branch is `restructure/stage-0-baseline` from main `84c420a`.

| Skill                       | Governs                                         | Followed                      |
| --------------------------- | ----------------------------------------------- | ----------------------------- |
| website-delivery-acceptance | acceptance gates, rendered verification         | yes                           |
| ui-ux-pro-max               | hierarchy, touch, responsive UX                 | yes, subordinate to brand kit |
| animation-performance       | transform/opacity, frame budget, reduced motion | yes                           |
| seo                         | canonical/hreflang/sitemap/structured data      | yes                           |
| supabase-rls-audit          | RLS/grants evidence                             | yes                           |
| arabic-rtl                  | direction, logical CSS, bidi                    | yes                           |
| better-accessibility        | focus, targets, labels, motion                  | yes                           |

Token groups found: color, radius, three font generations, ease/duration, gradients, component utilities, keyframes.
Font files in repo at baseline: none; four Google families loaded remotely (Space Grotesk, Manrope, Changa, IBM Plex Sans Arabic). Historical baseline only — current shipped type is two self-hosted Fontsource families (Space Grotesk Variable + IBM Plex Sans Arabic); see TYPE.md and DESIGN-SYSTEM.md.
