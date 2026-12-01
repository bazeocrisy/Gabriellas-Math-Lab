# Monday's Math Review (Learn + Homework) — review report

Branch: `claude/monday-worksheet-learn-homework`. Not merged, not deployed.
Open at `monday-worksheet/` (linked from the NumberNova landing page). Routes: `#/learn`, `#/learn/<skill>`, `#/learn/ready`, `#/homework`, `#/homework/<n>`.

## What was built
- **Learn Monday's Skills**: 8 skills, one at a time, with Previous/Next and a skill selector. Each has a plain-language meaning, a worked example (different numbers from the homework), Show Next Step / Back One Step / Start Over, a "why it works" line per step, a Try It Together question with feedback, and Read Aloud / Stop Audio (browser speech; disabled with a note if unsupported). A final screen has the prominent "I’m Ready—Start Monday’s Homework" button. "Go straight to homework" is on every Learn page.
- **Monday's Homework**: the ten exact problems as separate stacked cards with large stacked fractions, answer boxes, Check Answer, and a visible ? Help button beside each problem.
- **? help panel** (opens below the answer row; problem and answer stay visible): What does this mean? · Help me start · Show next step (one per tap) · Why does this work? · Show full solution · Review this skill. Each step has a short explanation plus a visual or aligned calculation. 3/4 + 5/8 follows the six required steps in the full solution. **Hints stop before the answer** (see below).
- **Vocabulary**: factor, product, simplify, improper fraction, mixed number, quotient, compare, sum (and more) are real buttons with accessible names; Escape closes the definition.
- **Saving**: answers, feedback, help progress, step progress and Try It answers survive refresh. Storage key `gml:monday-worksheet:v1`; corrupt data is kept under `:corrupt`; if the browser blocks storage a notice is shown.

## Design decisions to review
- "Supernova" does not appear in the repo; I built into `Gabriellas-Math-Lab` (branded NumberNova). Tell me if you meant a different project.
- Built as a self-contained section like Chapter 5 (no changes to the existing lessons or their storage). Only edits outside `monday-worksheet/`: one landing-page card (`js/app.js`, `css/styles.css`), the test script and a CI matrix entry.
- Help panel sits below the answer row (not between problem and answer) so her answer is always visible while she reads steps.
- Equivalent answers: #3 and #4 require the requested form (simplest fraction; whole + fraction) and say what is missing. #8–#10 accept any equivalent amount (e.g. 11/8, 4/4) and show the neatest form.
- Status: **On my own** (no help used; retries are fine), **With hints** (Help me start / Show next step / Why used), **After the solution** (only if Show full solution was tapped). "What does this mean?" and "Review this skill" do not count as hints.
- **Answer reveal (changed after review):** each problem has a hint limit (2–4 steps, always short of the final step). Show next step stops there, is disabled, and says "That is all the hints. Now you try! If you are still stuck, tap Show full solution." Only the explicit **Show full solution** button shows every step and the boxed answer. Decimal multiplication now splits "multiply by each digit" (rows shown, not added) from "add the rows" so the hints do not hand over the product.
- Honest limit: in a few hint pictures the *grouping* is drawn (e.g. 20/7 boxed into sevens, 0.21 ÷ 0.07 as groups) while the written answer is withheld. She still has to count and write it, but a careful child could read the picture. I judged that is what “see how the math works” needs; say if you want those pictures hidden until the solution.
- Shared generators: the Learn example and the homework help are built from the same code with different numbers, so they cannot disagree.

## Verified
- `npm test`: 290/290 (12 new in `tests/monday.test.mjs`): every answer recomputed independently; correct answer accepted for all 10; wrong/equivalent/format cases; every allowed hint step (text, titles and picture alt text) is checked against the answer, hints stop before the last step; shaded-part counts in fraction models equal the numbers (e.g. 3/4+5/8 = 6 + 5 parts across two 8-part wholes); all text markup and vocabulary resolve; storage sanitising.
- `npm run test:monday:browser`: 179/179 in headless Chrome — all 8 skills step by step, Try It, ready button, all 10 cards, hint sequence on 3/4 + 5/8 (4 hints, then disabled, no answer; full solution only by button), three answer modes, vocabulary, Review → return bar → back to the same problem with answers kept, refresh persistence, restart confirmation, no console errors, and no sideways scrolling or touch targets under 44px at 320, 390, 768, 1280 px on Learn and Homework (with help open).
- Existing suites still pass: legacy browser 829/829, devices 197/197.
- All 10 hint panels and the 8 Learn examples were reviewed by eye at phone width (390px). Screenshots in this folder: `1-learn-page-phone.png`, `2-learn-visual-example-addfrac-phone.png`, `3-homework-page-phone.png`, `4-homework-help-open-problem8-phone.png`.
- Clarity is the acceptance goal, not test counts: please judge the screenshots / open the preview.

## Not verified / limits
- No physical phone/tablet, Safari, Firefox, or screen reader testing. Read Aloud was only checked for presence (speech output is not testable headless).
- Keyboard: vocabulary words and controls are native buttons/links/radios; Enter/Space activation relies on that rather than a simulated key test.
- Division skill covers exact whole-number quotients only (all Monday items are).
- Progress is per browser, like the rest of the site.

## Added: "Give me a hint", "Teach me this one", and "Now you try one like it"

- The help panel now opens with two large buttons. **Give me a hint** walks through the hint steps one at a time and stops before the last step (it never states the answer). **Teach me this one** shows every step and the full solution at once.
- Whenever the full solution has been shown (either button), a **Now you try one like it** problem appears under it: same kind of problem, different numbers, checked with the same grader. **Try another one like it** gives a fresh one. Practice never changes the homework score or status, is saved on the device, and survives a refresh.
- Tests: 22 weekly unit tests (all 40 problems x 12 practice variants valid, different from the original and each other, repeatable, accepted by the grader), 235 weekly browser checks, 179 Monday browser checks. Screenshots: `5-hint-and-teach-buttons-phone.png`, `6-practice-like-it-phone.png`.
- Still open: Thursday problem 6's real second number (5.33 is a stand-in).
