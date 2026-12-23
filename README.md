# FileSure Discover

Search 600 sample companies by name, old name or company number, even with a spelling mistake, and tell companies with the same name apart.

This is an internship assessment submission for FileSure, not an official FileSure product. Every company in it is made up.

## The task

> People rarely type a company's name the way it's registered. Build a search page over our list of 600 made-up companies that finds the right one anyway.

| Asked for | What this does |
| --- | --- |
| Find by name, old name or number, even misspelled | Word-level search with spelling, sound-alike, split-word and abbreviation handling. Numbers have their own matcher. |
| Tell two similar companies apart | Every result shows number, old name, state, date, status and capital in aligned columns, and says how many others share the exact name. Up to 3 can be compared. |
| Filter by state and status | Both work alone and together, with live counts and removable chips. |
| Clear when nothing matches, and what next | "No match" and "your filters hide every match" are separate screens, each with actions that work. |
| Clear on first use | One search box, four real examples, no onboarding in the way. |
| Phone and laptop | Checked at nine widths from 320 to 1920 px. Phones get a bottom bar and a filter sheet. |
| Empty, wrong or very long input | A designed state for each. Long pasted text is scanned for company names and numbers. |

## What the data showed

- 600 rows, 600 unique numbers, 10 states, 4 statuses. Only `old_name` has gaps: 90 companies have one.
- **308 companies share their exact name with at least one other.** In 28 cases the state is the same too.
- 5 old names belong to more than one company. 49 of the 84 distinct old names are also another company's current name.

That shaped the design: finding a name is half the job, and choosing between identical names is the other half.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev        # development
npm run build      # production build in dist/
npm run preview    # serves dist/ on http://localhost:4173
```

The service worker runs only in the production build.

## How search works

`src/search/` has no dependencies on the interface.

1. **Read conditions** (`parser.ts`). Rules pull states, statuses, years, capital and "formerly" out of the text, and remember which characters each came from. Removing a chip removes that phrase from the box. Words it does not understand stay in the search.
2. **Normalise** (`normalize.ts`). Case, accents, punctuation, `Pvt`, `(P)`, `Ltd` and common short forms. The original names are never changed.
3. **Number or name.** Text shaped like a company number goes to the number matcher: exact, then partial, then close. Close numbers are always labelled as possible matches and the differing characters are marked.
4. **Match words** (`engine.ts`). Each typed word is compared with the 40 distinct words in the names: exact, prefix, middle, sounds alike, then edit distance. Longer words allow more mistakes and words under 4 letters almost none. A correctly spelled word never matches loosely.
5. **Weigh words by rarity.** Weights come from the data, so "Vasundhra" counts for more than "Chemicals". "Private" and "Limited" never decide a match.
6. **Rank in bands.** Ties break by name, then number, so order is stable.

| Band | Score |
| --- | --- |
| Exact number | 1000 |
| Exact current name | 950, or 920 without the legal ending |
| Exact old name | 935, or 870 without the legal ending |
| Partial number | 800 and up |
| All words match a current name | 700 to 790 |
| All words match an old name | 600 to 690 |
| Spelling match, current then old name | 420 to 520 |
| Close number | 240 to 340 |
| Initials, such as BTPL | 210 to 220 |
| Only some words match (with a notice) | 100 to 185 |

**Where Fuse.js fits.** Fuse.js runs on the "no match" screen to suggest the nearest names. It does not produce results, because plain Fuse.js returned far too many (below).

### Measured quality

`npm run eval` types 3,842 queries built from the CSV, with a fixed random seed. "Shown" is the average number of results.

| Test set | Queries | Top 1 | Top 5 | Shown | Fuse.js top 1 | Fuse.js top 5 | Fuse.js shown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Exact current name | 600 | 100% | 100% | 3.2 | 100% | 100% | 166 |
| Name, 1 typo in first word | 600 | 100% | 100% | 3.2 | 96.7% | 100% | 43.5 |
| Name, typo in both words | 600 | 100% | 100% | 3.2 | 96% | 100% | 26.2 |
| Exact old name | 90 | 100% | 100% | 3.1 | 100% | 100% | 116 |
| Old name, 1 typo in first word | 90 | 100% | 100% | 3.1 | 98.9% | 100% | 43.2 |
| Exact company number | 600 | 100% | 100% | 1 | 100% | 100% | 5.7 |
| Last 6 digits | 600 | 100% | 100% | 1 | 100% | 100% | 19.7 |
| Number, 1 wrong digit | 600 | 100% | 100% | 1 | 100% | 100% | 4.7 |
| Hand-written misspellings | 62 | 80.6% | 100% | 3.7 | 64.5% | 98.4% | 40.2 |

56 unrelated queries ("Tata Motors", "pizza", "!!!") returned nothing. Fuse.js returned something for 5.

How to read this honestly:

- A hit means the right **name** was found. When several companies share that name, no search can know which was meant, so all are shown.
- The hand-written top-1 figure is lower because "yashodip foods" fits both *Yashodeep Foods Limited* and *Yashodeep Foods Private Limited*. Both are listed.
- I tuned the search on these same sets, and the list uses only 40 distinct words. Expect lower numbers on real registry data.
- Fuse.js ranks well too. The gain is precision: about 3 results instead of dozens.

## Discover AI

The model never supplies facts. It returns search criteria in a fixed shape, and the app answers from the list.

```
question -> /api/discover -> Gemini -> criteria (checked on the server, checked again in the browser)
                                          -> local search -> sentences built from templates
```

- Without a key, offline, on error or when rate-limited, rules on the device answer instead, and the panel says so.
- Only the typed text is sent. Saved companies, history and records never leave the browser.
- The endpoint checks origin and size, times out after 7 seconds, and allows 15 requests a minute per address on each server instance. For a strict limit, add your host's firewall rule.

To switch it on, set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in your host's environment settings. See `.env.example`.

## Offline and installable

`vite-plugin-pwa` stores the app, fonts and data on the first visit (about 820 KB). The 3D scene is stored only after it has been used. A new version shows a notice and loads only when the person chooses it.

## Structure

```
data/companies.csv     the original file, unchanged
scripts/               CSV to JSON (stops the build on a bad row), icons, API bundling
src/search/            engine, parser, normalising, edit distance
src/data/ src/state/   records; address bar, saved lists, settings
src/pages/ src/components/
src/three/             3D scene and its drawn fallback
src/ai/ src/guide/ src/pwa/
server/                AI endpoint source; bundled into api/ and netlify/functions/
tests/unit/ tests/e2e/
docs/                  design decisions, verification report, evidence screenshots
```

React 19, TypeScript, Vite, Tailwind CSS with custom tokens, Lucide, Motion (interface), GSAP (3D scene only), Three.js with React Three Fiber and Drei, Fuse.js, Papa Parse (build time), Workbox, Vitest, Testing Library, Playwright, axe, Lighthouse.

## Tests

```bash
npm test                          # 87 unit tests
npm run eval                      # quality table, writes docs/search-quality.json
npm run build && npm run test:e2e # 44 browser tests
```

First time: `npx playwright install chromium`, or set `CHROME_PATH` to an installed Chrome.

## Put it online

**Vercel (recommended).** Push this folder to a GitHub repository, then import it at vercel.com/new. Settings come from `vercel.json`. Add `GEMINI_API_KEY` under Environment Variables if you want generative AI.

**Netlify.** Import the repository. Settings come from `netlify.toml`.

**Fastest, no Git.** Run `npm run build` and drag `dist/` onto app.netlify.com/drop. Discover AI then uses its built-in rules.

**GitHub Pages** works too, with the same limit. All addresses are relative and views live in the query string, so shared links need no redirect rules.

## Accessibility

Aims for WCAG 2.2 AA. Dialogs trap and return focus, results are announced, status always has an icon and words, and motion follows the device setting plus an in-app choice. axe reports no violations on 14 screens and panels in both themes at two widths. No screen-reader user has tested it.

## Known limits

- Not deployed, and the live Gemini call is untested, because both need your accounts.
- Tested in Chromium only, with phone sizes emulated. Check Safari and a real phone before submitting.
- 3D was tested with software rendering, so its smoothness on a graphics chip is unmeasured. "Automatic" skips it on phones, on devices with little memory or few cores, and with software rendering. Settings has "Always". For testing, `?gpu=force` skips the graphics check.
- The rules read one year range and one capital range. "Not in Delhi" and full dates are not understood.
- Cities map to states ("Mumbai" means Maharashtra). The CSV has no cities, so this only reads the question.
- Voice input uses the browser's speech service, which may send audio to the browser's maker. Not tested with a real microphone.
- `npm audit` lists 4 moderate issues in build tools, none in shipped code.
