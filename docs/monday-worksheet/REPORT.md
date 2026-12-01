# Monday's Math Review (Learn + Homework) — review report

Branch: `claude/monday-worksheet-learn-homework`. Not merged, not deployed.
Open at `monday-worksheet/` (linked from the NumberNova landing page). Routes: `#/learn`, `#/learn/<skill>`, `#/learn/ready`, `#/homework`, `#/homework/<n>`.

## What was built
- **Learn Monday's Skills**: 8 skills, one at a time, with Previous/Next and a skill selector. Each has a plain-language meaning, a worked example (different numbers from the homework), Show Next Step / Back One Step / Start Over, a "why it works" line per step, a Try It Together question with feedback, and Read Aloud / Stop Audio (browser speech; disabled with a note if unsupported). A final screen has the prominent "I’m Ready—Start Monday’s Homework" button. "Go straight to homework" is on every Learn page.
- **Monday's Homework**: the ten exact problems as separate stacked cards with large stacked fractions, answer boxes, Check Answer, and a visible ? Help button beside each problem.
- **? help panel** (opens below the answer row; problem and answer stay visible): What does this mean? · Help me start · Show next step (one per tap) · Why does this work? · Show full solution · Review this skill. Each step has a short explanation plus a visual or aligned calculation. 3/4 + 5/8 follows the six required steps; the first hint never shows the answer.
- **Vocabulary**: factor, product, simplify, improper fraction, mixed number, quotient, compare, sum (and more) are real buttons with accessible names; Escape closes the definition.
- **Saving**: answers, feedback, help progress, step progress and Try It answers survive refresh. Storage key `gml:monday-worksheet:v1`; corrupt data is kept under `:corrupt`; if the browser blocks storage a notice is shown.

## Design decisions to review
- "Supernova" does not appear in the repo; I built into `Gabriellas-Math-Lab` (branded NumberNova). Tell me if you meant a different project.
- Built as a self-contained section like Chapter 5 (no changes to the existing lessons or their storage). Only edits outside `monday-worksheet/`: one landing-page card (`js/app.js`, `css/styles.css`), the test script and a CI matrix entry.
- Help panel sits below the answer row (not between problem and answer) so her answer is always visible while she reads steps.
- Equivalent answers: #3 and #4 require the requested form (simplest fraction; whole + fraction) and say what is missing. #8–#10 accept any equivalent amount (e.g. 11/8, 4/4) and show the neatest form.
- Status: **On my own** (no help used; retries are fine), **With hints** (Help me start / Show next step / Why used before the answer was shown), **After the solution** (full solution used, or the last step — which contains the answer — was revealed). "What does this mean?" and "Review this skill" do not count as hints.
- Last step of every help sequence shows the answer (as in your 3/4 + 5/8 example); a note warns before it. Show full solution adds a boxed final answer.
- Shared generators: the Learn example and the homework help are built from the same code with different numbers, so they cannot disagree.

## Verified
- `npm test`: 289/289 (11 new in `tests/monday.test.mjs`): every answer recomputed independently; correct answer accepted for all 10; wrong/equivalent/format cases; first hint never leaks the answer; shaded-part counts in fraction models equal the numbers (e.g. 3/4+5/8 = 6 + 5 parts across two 8-part wholes); all text markup and vocabulary resolve; storage sanitising.
- `npm run test:monday:browser`: 176/176 in headless Chrome — all 8 skills step by step, Try It, ready button, all 10 cards, help sequence on 3/4 + 5/8, three answer modes, vocabulary, Review → return bar → back to the same problem with answers kept, refresh persistence, restart confirmation, no console errors, and no sideways scrolling or touch targets under 44px at 320, 390, 768, 1280 px on Learn and Homework (with help open).
- Existing suites still pass: legacy browser 829/829, devices 197/197.
- Screenshots reviewed by eye at 390 and 1280 (see this folder).

## Not verified / limits
- No physical phone/tablet, Safari, Firefox, or screen reader testing. Read Aloud was only checked for presence (speech output is not testable headless).
- Keyboard: vocabulary words and controls are native buttons/links/radios; Enter/Space activation relies on that rather than a simulated key test.
- Division skill covers exact whole-number quotients only (all Monday items are).
- Progress is per browser, like the rest of the site.
