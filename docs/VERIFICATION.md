# Verification report

Run on 24 December 2026 against the production build, in Chromium on Linux. Every example is a real row from `companies.csv`. Screenshots are in `docs/evidence/`.

Results: 87 of 87 unit tests, 44 of 44 browser tests, 3,842 search-quality queries.

## The eight mandatory criteria

| # | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Find by name, old name or number, even misspelled | Pass | `Bluepeak Infra India Limited` and `blupeak infra` find U26441RJ1988PLC100137. `Everline Foods Pvt Ltd` and `evreline fods` find Quillon Agro India (U91543WB1991PTC100411) by its old name. `U63241UP2023PTC100000`, `u63241 up 2023 ptc 100000` and `100000` find Chandika Textiles. The same number ending in 9 shows it as a possible match with the digit marked. Unit tests find all 600 names and all 90 old names. Files `1-*` |
| 2 | Tell similar companies apart | Pass | The 5 companies named Manthan Logistics Private Limited show 5 different sets of facts. Comparing two marks State as Same and Incorporated as Different. Files `2-*` |
| 3 | State and status filters | Pass | `kaveriya trading` + Karnataka gives 2, + Active gives U80190KA2024PTC165760 only. Removing one and clearing all restore the list. Unit tests check every state and status count against the CSV. File `3-filters` |
| 4 | Clear when nothing matches | Pass | `reliance industries` gives "We couldn't find a matching company." with next steps. `bluepeak trading` + Kerala + Active gives "Your filters hide every match" and a button that restores 3. Files `4-*` |
| 5 | Usable at first sight | Pass, with a limit | Search is focused, no pop-up opens, and all four examples lead to the promised record. No new user has been observed. File `5-first-visit` |
| 6 | Layout, type, spacing, colour | Checked, but a judgement | One set of tokens built on the seven blues. axe finds no contrast failures in either theme. I reviewed the screens by eye. How good it looks is for you and FileSure to decide |
| 7 | Phone and laptop | Pass, emulated | At 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px, six screens have no sideways scroll, no clipped buttons and nothing off screen. Real phones not tested. Files `7-*` |
| 8 | Empty, wrong, very long input | Pass | Empty, spaces only, symbols, emoji, markup, legal words only, and 5,000 characters each reach the right screen. The 5,000-character paste resolved in under 2 seconds and listed Girnar Foods India, which it mentioned. Files `8-*` |

## Lighthouse 13

Measured on localhost with default settings. This machine has no graphics chip, so the 3D scene and the live background shader did not run. Scores online, or with 3D running, may be lower.

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home, mobile | 100 | 100 | 100 | 100 |
| Results, mobile | 99 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Results, desktop | 100 | 100 | 100 | 100 |

An earlier run scored 98 for home on mobile. Lighthouse 13 also has an experimental "agentic browsing" score, which was 50 because the site has no `llms.txt` or agent manifest. That is outside the brief.

## Everything else

| Feature | Implemented | Tested |
| --- | --- | --- |
| Reasons and highlighting on each result | Yes | Yes |
| Plain-language search, chips, editing | Yes | Yes |
| Sorting, year and capital filters | Yes | Yes |
| Details: copy, name history, focus return, Escape, scroll position | Yes | Yes |
| Compare, saved, recent | Yes | Yes |
| Shareable links, bad links, back button | Yes | Yes. The phone share sheet is not tested |
| Theme and motion settings | Yes | Yes |
| Animated background, reduced motion | Yes | Yes |
| 3D scene, states, fallback | Yes | Loads with software rendering. Fallback states tested. Smoothness not measured |
| Discover AI by rules | Yes | Yes |
| Discover AI with Gemini | Yes | **With a stand-in only.** Needs a key |
| Quick guide and tour | Yes | Yes, at 1366 and 390 px |
| Manifest, icons, installability | Yes | Chrome reports no installability errors |
| Offline search, filters, details, compare, saved, recent, guide | Yes | Yes, with the network off |
| Update notice | Yes | Yes |
| Installing and opening as an app | Yes | **Not verified** |
| Voice input | Yes | **Not verified**, needs a microphone |
| Virtual keyboard on phones | Handled in the layout | **Not verified** |
| Safari and Firefox | Standard features used | **Not verified** |
| Hosting files for Vercel and Netlify | Yes | Headers and functions tested locally |
| Public deployment over HTTPS | No | **Blocked:** needs your account |

## Bugs the tests found, now fixed

- A company number typed with spaces was read as a year and a state.
- The letter O typed for zero several times in a row was not recognised as a number.
- `company no.` in front of a number stopped an exact match.
- The build tool was removing the background blur.
- On 320 px screens, result cards were wider than the screen.
