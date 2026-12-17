# Baseline

Base: `http://127.0.0.1:5173` (local build of main 84c420a; live host verified separately by parent/browser evidence).

| Page                                    | Status | HTML bytes | 390 requests | 1440 requests | Overflow 390 |
| --------------------------------------- | -----: | ---------: | -----------: | ------------: | ------------ |
| /                                       |    200 |     739879 |           36 |           182 | False        |
| /en                                     |    200 |     731217 |          292 |           272 | False        |
| /ar                                     |    200 |     739879 |          210 |           217 | False        |
| /en/about                               |    200 |     216668 |          212 |           228 | False        |
| /ar/about                               |    200 |     219135 |          212 |           228 | False        |
| /en/contact                             |    200 |     229381 |          214 |           214 | False        |
| /ar/contact                             |    200 |     232958 |          214 |           213 | False        |
| /en/pricing                             |    200 |     181296 |          207 |           207 | False        |
| /ar/pricing                             |    200 |     184230 |          207 |           207 | False        |
| /en/work                                |    200 |     498255 |          234 |           271 | False        |
| /ar/work                                |    200 |     503503 |          241 |           291 | False        |
| /en/work/case/intext-contracting        |    200 |     457886 |          215 |           227 | False        |
| /ar/work/case/intext-contracting        |    200 |     462199 |          218 |           238 | False        |
| /en/services                            |    200 |     551789 |          209 |           211 | False        |
| /ar/services                            |    200 |     557432 |          210 |           210 | False        |
| /en/services/market-research            |    200 |     217072 |          212 |           214 | False        |
| /ar/services/market-research            |    200 |     219699 |          214 |           214 | False        |
| /en/insights                            |    200 |     206281 |          223 |           228 | False        |
| /ar/insights                            |    200 |     209279 |          224 |           228 | False        |
| /en/insights/seo-ai-search-people-first |    200 |     182564 |          219 |           219 | False        |
| /ar/insights/seo-ai-search-people-first |    200 |     186435 |          219 |           218 | False        |

Screenshots: 42 PNG files under `tools/baseline/screenshots/` in the working tree (binary; not pushed through the text-only GitHub snapshot connector).
Console errors at baseline were external tunnel failures for remote font/analytics requests in this sandbox plus two hydration warnings; they are recorded in baseline.json.
