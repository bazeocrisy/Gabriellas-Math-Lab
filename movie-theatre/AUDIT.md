# Forensic Audit: Movie Theatre Math Workbook

The application was compared against all nine pages of the original PDF, and every question, number, table, answer field, explanation, `?` button, navigation button and saving feature was tested. The automated part is `tests/audit-test.js`. Its result on the final build:

```
Worksheet 1: 11 "?" / 11 fields, printed pages: answers 1, blank 1
Worksheet 2: 7 "?" / 7 fields, printed pages: answers 1, blank 1
Worksheet 3: 11 "?" / 11 fields, printed pages: answers 1, blank 1
Worksheet 4: 10 "?" / 10 fields, printed pages: answers 1, blank 1
Worksheet 5: 8 "?" / 8 fields, printed pages: answers 1, blank 1
Worksheet 6: 7 "?" / 7 fields, printed pages: answers 1, blank 1
Worksheet 7: 12 "?" / 12 fields, printed pages: answers 1, blank 1
Worksheet 8: 9 "?" / 9 fields, printed pages: answers 1, blank 1
Worksheet 9: 5 "?" / 17 fields, printed pages: answers 1, blank 1

Tutors opened: 80, paper visuals stepped: 142, individual steps clicked: 1026
ALL CHECKS PASSED
```

## What was checked

1. **Wording and numbers.** The PDF's own text (`pdftotext -layout`) was split into segments. Every segment was found in the rebuilt page. This covers titles, intros, every question, every table heading and cell, the graphic labels (ADMIT ONE, TAKE ONE, DIRECTOR, POP CORN, SODA POP, DOTS / CANDY / MILK DUDS / RAISINETS) and the © line. The only words the app adds inside a worksheet are on Worksheet 9: the graph maker's labels ("Graph title", "Label", "Number", and the "your bar graph will appear here" hint) and the word "Answer:" before the doubling answer box.
2. **Handwritten answers removed.** No answers are pre-filled. Every blank in the original is an empty field.
3. **Blanks.** Each worksheet has exactly as many answer fields and `?` buttons as the original has blanks, and every field has its own `?`. On Worksheet 9, the graph box has one `?`, the doubling box has one for the answer and one for the "show your work" box, and each writing box has one.
4. **Teacher.** All 80 `?` buttons were opened. For each one the audit checked:
   - All five parts are present: what it asks, which operation and why, step by step, the answer, and how to check it.
   - The stated answer matches an answer key worked out separately in the test file, not taken from the app.
   - Every paper layout steps from 0 to its last step with Next. Back, Start over and Show all steps work.
   - The digits drawn on paper (quotient, remainder, product, sum, difference) equal an independent calculation.
   - Her answer box is never filled in, "Go to my answer box" focuses the right box, and ✕ and Esc close the teacher.
5. **Navigation.** Home, Previous and Next links on every page are correct. Previous is disabled on Worksheet 1 and Next on Worksheet 9. The test clicked Next from Home through all nine worksheets, Previous all the way back, Home, and a Home ticket. The "Now showing" label and the highlighted ticket match the open worksheet.
6. **Saving.** Text was typed into all 92 fields, and every value came back after a reload and after moving between pages. "Erase my answers on this page" erased only that page, and "Erase ALL" erased everything. The "✓ Saved" indicator updates as she types.
7. **Printing.** Both print buttons call the browser's print in the right mode. In blank mode typed answers are hidden, and the graph box prints as empty grid paper. Every worksheet prints on one letter page in both modes.
8. **No script errors** on any page.

## Answer key (for a grown-up)

| WS | Question | Answer | Operation |
|---|---|---|---|
| 1 | How much (how many posters) can you purchase? | **56 posters** | 504 ÷ 9 |
| 1 | How much is each movie? | **$550** | 1,650 ÷ 3 |
| 1 | Name, location, theme, 3 posters, 3 movies | her choice | none |
| 2 | Maximum number of people | **1,440** | 160 × 9 |
| 2 | Rows in each theatre | **20** | 160 ÷ 8 |
| 2 | Doors in each theatre | **8** | 72 ÷ 9 |
| 2 | Restrooms you must build | **9** | 54 ÷ 6 (see flag 2) |
| 2 | Men's / Women's restrooms | **5 / 5** | 9 ÷ 2 = 4 R 1, so 5 each (see flag 2) |
| 2 | Sinks in each restroom | **3** | 30 ÷ 10 |
| 3 | Price each: lights, film projectors, popcorn maker, soda machine, nacho cheese dispenser, cash registers, ticket dispenser, red ropes, paper for tickets, movie screens | **$125, $7,000, $1,345, $3,232, $125, $556, $459, $123, $79, $9,856** | total ÷ number |
| 3 | Total cost of seats | **$141,120** | 1,440 × 98 |
| 4 | Employees in each group / working each night | **9 / 36** | 72 ÷ 8; 9 × 4 |
| 4 | Hours per week / all employees' total | **38 / 2,736** | 342 ÷ 9; 72 × 38 |
| 4 | Workers at each theatre / not in a theatre | **1 / 27** | 36 ÷ 4 = 9, 9 ÷ 9; 36 − 9 (see flag 3) |
| 4 | Concessions / ticket sales / cleanup crew | **13 / 13 / 1** | 27 ÷ 2 = 13 R 1 |
| 4 | Bonus for each worker | **$250** | 2,250 ÷ 9 |
| 5 | Disney tickets / matinee tickets | **2,301 / 283** | 16,107 ÷ 7; 1,415 ÷ 5 |
| 5 | Full movie theatres | **1** | 283 ÷ 160 = 1 R 123 (see flag 4) |
| 5 | Divergent tickets | **455** | 4,095 ÷ 9 |
| 5 | Tickets sold: Shrek, Harry Potter, Hunger Games, Percy Jackson | **915, 452, 985, 754** | sales ÷ price |
| 6 | Length: Shrek, Harry Potter, Hunger Games, Princess Diaries, Star Wars, Transformers | **93, 152, 142, 115, 136, 157 min** | total ÷ times |
| 6 | Percy Jackson total minutes | **2,142** | 119 × 18 |
| 7 | Hot dog, drink, popcorn, nachos, candy: equation and amount | **3,600 ÷ 4 = 900; 6,075 ÷ 5 = 1,215; 15,276 ÷ 6 = 2,546; 3,384 ÷ 6 = 564; 2,955 ÷ 3 = 985** | earned ÷ price |
| 7 | Calories in each hot dog | **567** | 2,268 ÷ 4 |
| 7 | Popcorn buckets | **567** | 3,402 ÷ 6 |
| 8 | Turns: Pac Man, Motorcycle Racing, Deal or No Deal, Air Hockey, Skee-Ball, Basketball Hoops, Sledgehammer | **563, 652, 352, 457, 976, 741, 287** | earned ÷ cost per turn |
| 8 | Arcade earnings per week | **$10,686** | 85,488 ÷ 8 |
| 8 | Stuffed animals | **1,035** | 4,140 ÷ 4 |
| 9 | Doubled weekly money (Arcade + Movies + Concessions) | **$116,166** with the numbers chosen in flag 7 | (10,686 + 16,107 + 31,290) × 2 |
| 9 | Graph, three more items, more or fewer theatres | her choice | none (the teacher gives guidance) |

## Flagged: unclear or inconsistent questions in the original

The original wording is kept exactly. The teacher explains the interpretation it uses and shows a 🚩 note on these questions. The same notes appear on the Home page under "For grown-ups" (there the sinks note is listed separately, so it shows 10).

1. **WS 1, "How much can you purchase?"** It means how *many posters* (56), not a dollar amount.
2. **WS 1, "How much is each movie?"** The page never says the three movies cost the same. $550 assumes they do.
3. **WS 2, restrooms.** 54 ÷ 6 = **9** restrooms "must" be built, but the next question needs equal men's and women's restrooms, and 9 can't be split evenly. Meeting both rules takes **10** (5 + 5, 60 stalls). The sinks question (30 sinks) divides evenly only by 10 (3 each), not by 9 (3 R 3), which supports 10.
4. **WS 4, "one fourth of the total number of workers at your theatre."** This could mean the 36 working that night or all 72 employees. We teach 36 ÷ 4 = 9 in theatres, which is 1 per theatre, leaves 27, then 13 + 13 with **1 left over** for cleanup. This is the only reading that produces the remainder the worksheet says is the cleanup crew. With 72 the answers would be 18 in theatres (2 each), and there would be no remainder. "At each theatre" could also be read as the total in theatres (9).
5. **WS 4, "all of your employees working in total."** We use all 72 × 38 = 2,736. If only one night's 36 workers were meant, it would be 1,368.
6. **WS 5, "full movie theatres."** This depends on the 160 seats per theatre from WS 2, which this page doesn't restate. 283 ÷ 160 = 1 R 123, so 1 full theatre.
7. **WS 7, "DRINK."** The table says DRINK, but the price list only has "Soda $5". We use $5.
8. **WS 8, two different weekly arcade amounts.** The table's weekly earnings add up to **$10,153**, but Video Game Fortune gives **$10,686** a week (85,488 ÷ 8). Both are on the same page.
9. **WS 9, doubled weekly money.** No single "weekly movie money" number exists. WS 5 gives a *weekend* Disney total ($16,107) and four *daily* totals. The arcade has the two numbers above. We use Arcade $10,686, Concessions $31,290 (the sum of WS 7's weekly amounts) and Movies $16,107, so one week is $58,083 and doubled is **$116,166**. The teacher says to use the same steps if her teacher picks other numbers.

Minor original-text details kept as printed: WS 3 says "Complete the tables" although there is one table. WS 4's "HOW MANY WORKERS WILL BE ASSIGNED TO CLEANUP CREW" and WS 5's "HOW MANY TICKETS DID YOU SELL" have no question marks. WS 7's two separate answers are both 567, which is a coincidence and not an error.

## Not automated

- Real printers and paper (print output was checked as PDF, letter size).
- The site is laid out for a desktop screen, 1100 px wide or more. It was checked at 1440 × 900.
- Saved answers live in one browser on one computer. Clearing browsing data erases them.
