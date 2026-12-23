# Design decisions

Short reasons for the main choices, for use in an interview.

**Show duplicates instead of hiding them.** Over half the list shares a name with another company. A search that returns "Manthan Logistics Private Limited" and stops can send a CA to the wrong one. So facts sit in fixed columns, the unique digits of the number are bold, and each result says how many others have the same name.

**My own matcher instead of only Fuse.js.** Fuse.js compares characters across the whole string, and "Private Limited" is most of that string. It ranks well but returns dozens of weak matches. Matching word by word against the words that actually occur keeps the list near 3. I kept a Fuse.js baseline in the tests so the claim can be checked.

**Numbers are never corrected silently.** A company number is an identifier, so "close" may mean "someone else". Close numbers get a warning, a different label and marked characters.

**The text and the filters cannot disagree.** Conditions are read from the text live. If you change one by hand, its phrase leaves the box and becomes a normal filter.

**Two kinds of nothing.** "No such company" and "your filters hide it" need different fixes, so they are different screens. The second says what removing each filter would show.

**Long input is a clue, not only an error.** People paste emails and board notes. Past 100 characters the search stops, explains the limit, and lists any companies mentioned in the text.

**The model interprets, the list answers.** The model can only return allowed states, statuses, numbers and words. It cannot write a sentence that reaches the screen, so it cannot invent a company. The trade-off is plainer wording.

**No database, no search service.** 600 rows are about 16 KB compressed. Searching in the browser is instant, free and works offline. At a few hundred thousand rows I would move matching to a server with the same rules.

**Views live in the query string.** `?q=girnar&state=Kerala` works on any static host with no redirect rules, and every search is shareable.

**Decoration must earn its place.** The search box works before any effect loads. The hero drawing shows at once and 3D replaces it only on capable devices. The middle 3D card shows the real top match, and the magnifier follows the real state of the search box. Phones get a light drawing and a CSS background.

**Colour.** The seven approved blues are all pale, so none can carry text. Navy does the reading, the blues mark surfaces and selection, and the deepest blue is the main action. Green, red and amber appear only for status and warnings, always with words.

**Two animation libraries, one job each.** Motion handles panels and the nav marker. GSAP handles only the 3D scene and loads with it.

**Changes from the brief**

- The magnifier uses clear glass instead of true refraction. Refraction turned grey over a transparent page and cost an extra drawing pass.
- On phones the AI orb sits in the bottom bar and the guide in the header, so nothing floats over the results.
- On phones the placeholder is "Name, old name or number", because the full sentence is cut off.
