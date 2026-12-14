# Gabriella's Movie Theatre Math Workbook

An interactive version of the nine-page *Movie Theatre* math workbook (©Teaching With A Mountain View), with a built-in math teacher, "Professor Popcorn", beside every question.

## Open it

Open `movie-theatre/index.html` in Chrome, Edge, Firefox or Safari on a desktop computer. It works offline and needs no login, no internet and no AI service. If the repository is published with GitHub Pages, the same page is served at `…/movie-theatre/`.

- **Home** lists the nine worksheets. Each worksheet is its own page: `worksheet-1.html` … `worksheet-9.html`.
- **Home / Previous / Next** buttons sit at the top, and the ticket strip shows which worksheet is open.
- **Answers save automatically** in this browser on this computer (`localStorage`) every time a key is pressed. They stay after closing the browser. A different browser or computer starts empty.
- **? buttons** open the teacher beside the worksheet. The teacher explains what the question asks, which operation to use and why, works the real problem on "paper" one step at a time (long division, multiplication with carries or partial products, addition and subtraction with regrouping), gives the answer and shows how to check it. It never types into her answer boxes.
- **Print with my answers** or **Print blank worksheet**. Each worksheet prints on one letter-size page.
- **Erase my answers on this page…** (bottom of each worksheet) and **Erase ALL saved answers…** (bottom of Home) both ask before erasing.

## Files

| File | What it holds |
|---|---|
| `index.html`, `worksheet-1.html` … `worksheet-9.html` | Page shells |
| `js/content.js` | The nine worksheets (original wording, numbers, tables) and every teacher explanation |
| `js/math-visuals.js` | Draws the step-by-step paper layouts. All digits are calculated from the problem's own numbers |
| `js/gfx.js` | Movie-theatre graphics (tickets, reels, camera, popcorn, …) as inline SVG |
| `js/app.js` | Navigation, auto-save, teacher panel, graph maker, printing |
| `css/style.css` | Look, layout and print rules |
| `tests/audit-test.js` | The forensic audit (see `AUDIT.md`) |
| `tests/original-text.txt` | Text of the original PDF (`pdftotext -layout`), used by the audit |

## Run the audit

```
node movie-theatre/tests/audit-test.js [folder-for-screenshots-and-print-PDFs]
```

Needs Node and Playwright with Chromium.
