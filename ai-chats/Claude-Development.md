# FileSure company search requirements

Exported from Claude on Dec 25, 2026 · 2 messages · [Open in Claude](https://claude.ai/chat/4b395eeb-d11c-3a84-abf9-47819ba2c60c)

---

## You

> 📎 Pasted text (50 KB)

> 📎 companies.csv (60 KB)

IMPORTANT — NON-NEGOTIABLE TASK REQUIREMENTS
Before proceeding with implementation, ensure that the following eight original FileSure evaluation criteria receive the highest priority:

1. Find companies by name, old name or company number, even with spelling mistakes.
2. Display sufficient information to distinguish similar companies.
3. Provide fully functional state and status filters.
4. Clearly communicate when no companies match and suggest useful next actions.
5. Ensure first-time users can understand and use the application without instructions.
6. Maintain exceptional layout, typography, spacing and colour consistency.
7. Ensure excellent functionality and appearance on both mobile phones and laptops.
8. Professionally handle empty, incorrect and excessively long search inputs.

All additional features, including interactive 3D models, AI assistance, animated backgrounds, glassmorphism, Discover Guide and cinematic transitions, must enhance these requirements rather than compromise them.
Do not sacrifice search accuracy, usability, accessibility, responsiveness, performance or PWA functionality for visual effects.
Before declaring the project complete, individually test all eight mandatory requirements using actual records from the uploaded CSV and provide a verification report with supporting evidence.
Do not mark any requirement as completed unless its implementation has been verified.

---

## Claude

I'll read the full dataset first, then give you a short plan and build, test and package the whole app.

**What the data shows (all 600 rows checked)**
- The file is clean: 600 unique company numbers, all in the same 21-character format, and no missing values apart from `old_name` (90 companies have one).
- **308 of the 600 companies share their exact name with at least one other company.** "Manthan Logistics Private Limited" appears 5 times. In 28 cases, even the name *and* state are the same.
- 5 old names are shared by several companies, and 49 of the 84 distinct old names are also another company's *current* name.
- So the hard part is telling identical names apart, as well as fixing typos. I'm designing around that.

**Plan**
- **Search:** my own word-level ranking engine, with spelling and sound-alike tolerance and rare words weighted above common ones. Company numbers get separate handling. I'll measure it against a plain Fuse.js baseline.
- **Plain-language filters** ("active logistics companies in Rajasthan"): a rule-based parser that runs on the device, shown as removable chips.
- **Design:** your seven blues with navy text. Result cards line up their facts in columns so duplicates can be compared by eye.
- **Order:** search → results, filters and edge states → details, compare and saved → aurora, 3D, AI and guide → PWA → tests.
- **AI:** a server endpoint for Gemini that only *interprets* the question. Every fact shown comes from the CSV. Without a key it falls back to on-device rules, and says so.
- **Not possible from here:** publishing to your Vercel or Netlify account, and testing live Gemini calls (no key). Both will be set up and marked as unverified.

Building now.

Search is solid: on 3,242 test queries the right name is always in the top 5, and none of the 56 irrelevant queries return anything. Next is the interface foundation.

Built cleanly. I'll point the tests at the browser already installed here.

FileSure Discover is built and working, but it isn't online yet: publishing needs your own hosting account. All 87 unit tests and 44 browser tests pass on the final build.

## The eight mandatory criteria

| # | Criterion | Result |
|---|---|---|
| 1 | Name, old name or number, even misspelled | **Pass.** `evreline fods` finds Quillon Agro India by its old name. A mistyped number is only ever shown as a "possible match", with the wrong digit marked. |
| 2 | Tell similar companies apart | **Pass.** The five companies named Manthan Logistics Private Limited each show different details, and you can compare up to three side by side. |
| 3 | State and status filters | **Pass.** Every state and status count matches the CSV. |
| 4 | Nothing matches | **Pass.** "No match" and "your filters hide every match" are separate screens, each with next steps. |
| 5 | Clear on first use | **Pass in tests**, but no real first-time user has tried it. |
| 6 | Layout, type, spacing, colour | **Your call.** Automated contrast checks pass in light and dark, and I reviewed the main screens by eye. |
| 7 | Phone and laptop | **Pass at nine widths, 320 to 1920 px.** Phone sizes were simulated, not real phones. |
| 8 | Empty, wrong or very long input | **Pass.** Pasting 5,000 characters even lists the companies mentioned in the text. |

- **Search quality:** across 3,842 test queries (I said 3,242 earlier, which was wrong), the right name was always in the top 5. None of the 56 unrelated queries returned anything. I tuned the search on these same queries, so expect lower accuracy on real company data.
- **Lighthouse:** 99–100 in all four main categories, measured on this machine without the 3D scene running. Your live scores may be lower.

## Not verified
- **Gemini:** tested only with a stand-in, because I have no key. Without one, Discover AI uses built-in rules and says so.
- **Devices:** Safari, Firefox, real phones, voice input and actually installing the app are untested.
- **3D smoothness:** this machine has no graphics chip. By default, phones and weaker devices get a drawn version instead.

## Before you submit
1. **Put it online.** The quickest way is to unzip `filesure-discover-ready-to-host.zip` and drag the folder onto app.netlify.com/drop. For Gemini, import the source into Vercel and add your key there.
2. **Open the link on your own phone and laptop**, including Safari if you can.
3. **Read `docs/DESIGN_DECISIONS.md`** in the source zip. It explains each main choice, including where I departed from your brief, and will help in an interview.

**For your interview:** 308 of the 600 companies share their exact name with another one. That is why the design focuses on telling companies apart as well as finding them.

> 🖼️ preview.jpg (427 KB)

> 📎 filesure-discover-source.zip (3.7 MB)

> 📎 filesure-discover-ready-to-host.zip (1.2 MB)

> 📎 VERIFICATION.md (5 KB)
