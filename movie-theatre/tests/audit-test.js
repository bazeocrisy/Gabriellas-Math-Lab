/* Forensic audit for the Movie Theatre Math Workbook.
   Run:  node movie-theatre/tests/audit-test.js [screenshotDir]
   Needs Node + Playwright (Chromium).

   What it checks, page by page:
   1. Wording: every text segment of the ORIGINAL PDF (original-text.txt, made with
      `pdftotext -layout` from the supplied workbook) appears in the recreated page.
      Text the app adds inside the worksheet is listed for review.
   2. Blanks: the number of answer fields and "?" buttons matches the original's blanks,
      and every field has its own "?" (the graph maker's inputs share the graph box's "?").
   3. Tutor: every "?" opens the teacher with all five parts, the answer matches an answer
      key computed HERE (independently of content.js), every paper visual steps from
      0 to its last step, the digits drawn on paper equal an independent calculation,
      and the student's answer box is never filled in.
   4. Navigation: Home / Previous / Next on every page, plus the worksheet strip.
   5. Saving: values typed in every field survive reload and navigation; erase works.
   6. Printing: both print buttons call print with the right mode; PDF page counts. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), BASE = 'file://' + ROOT + '/';
const SHOTS = process.argv[2];
const ORIG = fs.readFileSync(path.join(__dirname, 'original-text.txt'), 'utf8').split('\f');

/* ---------- independent answer key (worked out by hand from the PDF) ---------- */
const KEY = {
  1: { posters: 56, eachMovie: 550 },
  2: { maxPeople: 1440, rows: 20, doors: 8, restrooms: 9, mens: 5, womens: 5, sinks: 3 },
  3: { 'price-lights': 125, 'price-film-projectors': 7000, 'total-seats': 141120, 'price-popcorn-maker': 1345, 'price-soda-machine': 3232,
    'price-nacho-cheese-dispenser': 125, 'price-cash-registers': 556, 'price-ticket-dispenser': 459, 'price-red-ropes': 123,
    'price-paper-for-tickets': 79, 'price-movie-screens': 9856 },
  4: { groupSize: 9, nightly: 36, hours: 38, totalHours: 2736, eachTheatre: 1, notInTheatre: 27, concessions: 13, tickets: 13, cleanup: 1, bonus: 250 },
  5: { disney: 2301, matinee: 283, fullTheatres: 1, divergent: 455, 'sold-shrek': 915, 'sold-harry-potter': 452, 'sold-hunger-games': 985, 'sold-percy-jackson': 754 },
  6: { 'len-shrek': 93, 'len-harry-potter': 152, 'len-hunger-games': 142, 'total-percy-jackson': 2142, 'len-princess-diaries': 115, 'len-star-wars': 136, 'len-transformers': 157 },
  7: { 'eq-hot-dog': 900, 'amt-hot-dog': 900, 'eq-drink': 1215, 'amt-drink': 1215, 'eq-popcorn': 2546, 'amt-popcorn': 2546, 'eq-nachos': 564, 'amt-nachos': 564,
    'eq-candy': 985, 'amt-candy': 985, calories: 567, buckets: 567 },
  8: { 'turns-pac-man': 563, 'turns-motorcycle-racing': 652, 'turns-deal-or-no-deal': 352, 'turns-air-hockey': 457, 'turns-skee-ball': 976,
    'turns-basketball-hoops': 741, 'turns-sledgehammer': 287, arcadeWeekly: 10686, animals: 1035 },
  9: { double: 116166, doubleWork: 116166 }
};
const CREATIVE = { 1: ['name', 'location', 'theme', 'poster1', 'poster2', 'poster3', 'movie1', 'movie2', 'movie3'], 9: ['graph', 'items', 'theatres'] };
// blanks on the original worksheets ("?" buttons expected) and answer fields expected
const EXPECT_Q = { 1: 11, 2: 7, 3: 11, 4: 10, 5: 8, 6: 7, 7: 12, 8: 9, 9: 5 };
const EXPECT_F = { 1: 11, 2: 7, 3: 11, 4: 10, 5: 8, 6: 7, 7: 12, 8: 9, 9: 17 };

const fails = [], notes = [];
function fail(where, msg) { fails.push(where + ': ' + msg); }
function nums(text) { return (text.match(/\d[\d,]*/g) || []).map(s => +s.replace(/,/g, '')); }
function fmt(n) { return Number(n).toLocaleString('en-US'); }

/* independent evaluation of a visual from its title */
function expectedFromTitle(t) {
  let m;
  if ((m = t.match(/division: ([\d,]+) ÷ ([\d,]+)/))) { const a = +m[1].replace(/,/g, ''), b = +m[2].replace(/,/g, ''); return { kind: 'div', q: Math.floor(a / b), r: a % b }; }
  if ((m = t.match(/paper: ([\d,]+) × ([\d,]+)/))) return { kind: 'mul', v: +m[1].replace(/,/g, '') * +m[2].replace(/,/g, '') };
  if ((m = t.match(/Adding on paper: (.*)/))) return { kind: 'add', v: m[1].split(' + ').reduce((s, x) => s + +x.replace(/,/g, ''), 0) };
  if ((m = t.match(/Subtracting on paper: ([\d,]+) − ([\d,]+)/))) return { kind: 'sub', v: +m[1].replace(/,/g, '') - +m[2].replace(/,/g, '') };
  return null;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', d => d.accept());
  await page.goto(BASE + 'index.html');
  await page.evaluate(() => localStorage.clear());
  let tutorCount = 0, vizCount = 0, stepCount = 0;
  const summary = [];

  for (let n = 1; n <= 9; n++) {
    const W = 'Worksheet ' + n;
    await page.goto(BASE + `worksheet-${n}.html`);

    /* 1. wording */
    const pageText = await page.evaluate(() => {
      const c = document.getElementById('paper').cloneNode(true);
      c.querySelectorAll('.q, .ws-badge, .viz').forEach(e => e.remove());
      c.querySelectorAll('*').forEach(e => e.insertAdjacentText('beforebegin', ' '));
      return c.textContent;
    });
    const squash = s => s.replace(/\s+/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    const hay = squash(pageText);
    const segs = ORIG[n - 1].split('\n').flatMap(l => l.split(/\s{3,}/)).map(s => s.trim()).filter(Boolean);
    let missing = segs.filter(s => !hay.includes(squash(s)));
    if (missing.length) fail(W, 'original text missing: ' + JSON.stringify(missing));
    const origWords = new Set(squash(ORIG[n - 1]).length ? ORIG[n - 1].toUpperCase().match(/[A-Z']+/g) : []);
    const extra = [...new Set((pageText.toUpperCase().replace(/[’]/g, "'").match(/[A-Z']+/g) || []).filter(w => !origWords.has(w)))];
    if (extra.length) notes.push(W + ' words added by the app inside the worksheet (UI labels): ' + extra.join(' '));

    /* 2. blanks */
    const qIds = await page.$$eval('#paper button.q', bs => bs.map(b => b.getAttribute('data-help')));
    const fIds = await page.$$eval('#paper .field', fs => fs.map(f => f.getAttribute('data-id')));
    if (qIds.length !== EXPECT_Q[n]) fail(W, `expected ${EXPECT_Q[n]} "?" buttons, found ${qIds.length}`);
    if (fIds.length !== EXPECT_F[n]) fail(W, `expected ${EXPECT_F[n]} answer fields, found ${fIds.length}`);
    if (new Set(qIds).size !== qIds.length) fail(W, 'duplicate ? ids');
    for (const id of fIds) {
      const ok = await page.$eval(`[data-id="${id}"]`, f => !!(f.closest('.ans') && f.closest('.ans').querySelector('button.q')) || !!f.closest('.graph-maker'));
      if (!ok) fail(W, 'field without its own ?: ' + id);
    }
    const keyIds = Object.keys(KEY[n] || {}).concat(CREATIVE[n] || []);
    for (const id of qIds) if (!keyIds.includes(id)) fail(W, '? button not covered by the answer key: ' + id);
    for (const id of keyIds) if (!qIds.includes(id)) fail(W, 'answer-key question has no ? button: ' + id);

    /* 3. every tutor */
    for (const id of qIds) {
      const where = `${W} ?[${id}]`;
      await page.click(`button.q[data-help="${id}"]`);
      await page.waitForSelector('#tutor:not([hidden])');
      tutorCount++;
      const info = await page.evaluate(() => {
        const t = document.getElementById('tutor'), g = s => (t.querySelector(s) || {}).textContent || '';
        return { for: t.getAttribute('data-for'), title: g('#tutor-title'), ask: g('.t-ask'), op: g('.t-op'), solve: g('.t-solve'), ans: g('.t-ans'), check: g('.t-check'), vizN: t.querySelectorAll('.viz').length };
      });
      if (info.for !== id) fail(where, 'tutor opened for ' + info.for);
      for (const k of ['title', 'ask', 'op', 'solve', 'ans', 'check']) if (info[k].trim().length < 8) fail(where, 'tutor part empty: ' + k);
      if (KEY[n] && KEY[n][id] != null) {
        if (!nums(info.ans).includes(KEY[n][id])) fail(where, `answer section does not state ${fmt(KEY[n][id])}: "${info.ans}"`);
        if (!info.vizN) fail(where, 'no step-by-step paper visual');
        if (!/Division|Multiplication|Subtraction|Addition/.test(info.op)) fail(where, 'operation not named: ' + info.op);
      }
      // step every visual through to the end
      for (let v = 0; v < info.vizN; v++) {
        vizCount++;
        const sel = `#tutor #viz-${v}`;
        const max = +(await page.getAttribute(sel, 'data-max'));
        const hidden0 = await page.$$eval(sel + ' .pc.hide', e => e.length);
        if (max > 0 && hidden0 === 0) fail(where, `visual ${v} shows everything at step 0`);
        for (let s = 1; s <= max; s++) {
          await page.$eval(sel + ' [data-v="next"]', b => b.click());
          stepCount++;
          const st = await page.evaluate(sel => {
            const z = document.querySelector(sel);
            return { phase: +z.getAttribute('data-phase'), shownLis: z.querySelectorAll('.viz-steps li.shown').length, nowLi: (z.querySelector('.viz-steps li.now') || {}).textContent || '' };
          }, sel);
          if (st.phase !== s || st.shownLis !== s || !st.nowLi) fail(where, `visual ${v} step ${s} did not advance correctly`);
        }
        const nextDisabled = await page.$eval(sel + ' [data-v="next"]', b => b.disabled);
        if (!nextDisabled) fail(where, `visual ${v}: Next still enabled at the last step`);
        const fin = await page.evaluate(sel => {
          const z = document.querySelector(sel);
          const cells = [...z.querySelectorAll('.pc')];
          const row = c => +c.style.gridRow.split('/')[0];
          const rs = cells.filter(c => c.classList.contains('rs'));
          const maxRow = Math.max(...rs.map(row));
          return {
            title: z.querySelector('.viz-title').textContent,
            stillHidden: cells.filter(c => c.classList.contains('hide') && !c.classList.contains('bd-mark')).length,
            q: cells.filter(c => c.classList.contains('qd')).map(c => c.textContent).join(''),
            rem: (cells.find(c => c.classList.contains('qr')) || {}).textContent || '',
            res: rs.filter(c => row(c) === maxRow).sort((a, b) => +a.style.gridColumn - +b.style.gridColumn).map(c => c.textContent).join(''),
            last: [...z.querySelectorAll('.viz-steps li')].pop().textContent
          };
        }, sel);
        if (fin.stillHidden) fail(where, `visual ${v}: ${fin.stillHidden} cells still hidden after the last step`);
        const exp = expectedFromTitle(fin.title);
        if (!exp) fail(where, 'cannot read visual title ' + fin.title);
        else if (exp.kind === 'div') {
          if (fin.q !== String(exp.q)) fail(where, `${fin.title}: quotient on paper ${fin.q}, expected ${exp.q}`);
          if (exp.r && fin.rem.replace(/\s/g, '') !== 'R' + exp.r) fail(where, `${fin.title}: remainder shows "${fin.rem}", expected R${exp.r}`);
          if (!exp.r && fin.rem) fail(where, `${fin.title}: shows a remainder but there is none`);
          if (!nums(fin.last).includes(exp.q)) fail(where, `${fin.title}: last step does not state ${exp.q}`);
        } else {
          if (fin.res !== String(exp.v)) fail(where, `${fin.title}: result on paper ${fin.res}, expected ${exp.v}`);
          if (!nums(fin.last).includes(exp.v)) fail(where, `${fin.title}: last step does not state ${fmt(exp.v)}`);
        }
        // back / reset buttons
        await page.$eval(sel + ' [data-v="back"]', b => b.click());
        if (+(await page.getAttribute(sel, 'data-phase')) !== max - 1) fail(where, 'Back did not go back one step');
        await page.$eval(sel + ' [data-v="reset"]', b => b.click());
        if (+(await page.getAttribute(sel, 'data-phase')) !== 0) fail(where, 'Start over did not reset');
        await page.$eval(sel + ' [data-v="all"]', b => b.click());
        if (+(await page.getAttribute(sel, 'data-phase')) !== max) fail(where, 'Show all steps did not show all');
      }
      // never fills in the answer
      const filled = await page.$$eval('#paper .field', fs => fs.filter(f => f.value !== '').map(f => f.getAttribute('data-id')));
      if (filled.length) fail(where, 'tutor filled in fields: ' + filled.join(','));
      // go to my answer box
      await page.click('#t-goto');
      const focused = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-id'));
      if (!focused) fail(where, '"Go to my answer box" did not focus a field');
      else if (id !== 'graph' && focused !== id) fail(where, '"Go to my answer box" focused ' + focused);
      await page.click('#t-close');
      if (!(await page.$eval('#tutor', t => t.hidden))) fail(where, 'tutor did not close');
    }
    // Escape closes too
    await page.click(`button.q[data-help="${qIds[0]}"]`);
    await page.keyboard.press('Escape');
    if (!(await page.$eval('#tutor', t => t.hidden))) fail(W, 'Escape did not close the tutor');
    if (SHOTS) {
      await page.click(`button.q[data-help="${qIds[qIds.length - 1]}"]`);
      await page.$$eval('#tutor .viz [data-v="all"]', bs => bs.forEach(b => b.click()));
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(SHOTS, `audit-ws${n}-tutor.png`) });
      await page.click('#t-close');
    }

    /* 4. navigation */
    const nav = await page.evaluate(() => {
      const g = k => document.querySelector(`.topbar [data-nav="${k}"]`);
      return { home: g('home').getAttribute('href'), prev: g('prev').getAttribute('href'), next: g('next').getAttribute('href'),
        cur: document.getElementById('current-ws').textContent, strip: document.querySelector('.strip-tix.current').textContent };
    });
    if (nav.home !== 'index.html') fail(W, 'Home link wrong');
    if (nav.prev !== (n > 1 ? `worksheet-${n - 1}.html` : null)) fail(W, 'Previous link wrong: ' + nav.prev);
    if (nav.next !== (n < 9 ? `worksheet-${n + 1}.html` : null)) fail(W, 'Next link wrong: ' + nav.next);
    if (!nav.cur.startsWith(`Worksheet ${n} of 9`)) fail(W, 'current worksheet label wrong: ' + nav.cur);
    if (!nav.strip.startsWith(String(n))) fail(W, 'worksheet strip highlights the wrong ticket');

    /* 5. saving: type in every field */
    for (const id of fIds) await page.fill(`[data-id="${id}"]`, /^gV/.test(id) ? String(100 * +id.slice(2)) : `ans-${n}-${id}`);
    await page.reload();
    for (const id of fIds) {
      const v = await page.inputValue(`[data-id="${id}"]`);
      const want = /^gV/.test(id) ? String(100 * +id.slice(2)) : `ans-${n}-${id}`;
      if (v !== want) fail(W, `field ${id} not restored after reload (got "${v}")`);
    }
    if (n === 9) {
      const bars = await page.$$eval('.gm-chart rect.gm-bar', r => r.length);
      if (bars !== 6) fail(W, 'graph maker drew ' + bars + ' bars, expected 6');
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'audit-ws9-filled.png'), fullPage: true });
    }

    /* 6. printing */
    await page.evaluate(() => { window.__printed = []; window.print = () => window.__printed.push(document.body.classList.contains('print-blank') ? 'blank' : 'answers'); });
    await page.click('#print-answers');
    await page.click('#print-blank');
    const printed = await page.evaluate(() => window.__printed.join(','));
    if (printed !== 'answers,blank') fail(W, 'print buttons: ' + printed);
    await page.evaluate(() => document.body.classList.remove('print-blank'));
    await page.emulateMedia({ media: 'print' });
    const pdfA = await page.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true });
    const blankVisible = await page.evaluate(() => { document.body.classList.add('print-blank'); const f = document.querySelector('#paper .field'); return getComputedStyle(f).color; });
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(blankVisible)) fail(W, 'blank print still shows typed answers (color ' + blankVisible + ')');
    const pdfB = await page.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true });
    if (SHOTS) { fs.writeFileSync(path.join(SHOTS, `print-ws${n}-answers.pdf`), pdfA); fs.writeFileSync(path.join(SHOTS, `print-ws${n}-blank.pdf`), pdfB); }
    const pages = b => (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    summary.push(`Worksheet ${n}: ${qIds.length} "?" / ${fIds.length} fields, printed pages: answers ${pages(pdfA)}, blank ${pages(pdfB)}`);
    if (pages(pdfA) > 1 || pages(pdfB) > 1) notes.push(`${W} prints on ${Math.max(pages(pdfA), pages(pdfB))} pages`);
    await page.evaluate(() => document.body.classList.remove('print-blank'));
    await page.emulateMedia({ media: 'screen' });
  }

  /* navigation by clicking, Home -> 9 -> Home, and saving survives navigation */
  await page.goto(BASE + 'index.html');
  const startedCount = await page.$$eval('.ht-started', e => e.length);
  if (startedCount !== 9) fail('Home', `"Started" shown on ${startedCount} worksheets, expected 9`);
  const flagsN = await page.$$eval('.grownups li', e => e.length);
  notes.push('Home lists ' + flagsN + ' flagged (unclear) original questions');
  await page.click('.topbar [data-nav="next"]');
  for (let n = 1; n <= 9; n++) {
    const cur = await page.textContent('#current-ws');
    if (!cur.startsWith(`Worksheet ${n} of 9`)) fail('Clicking Next', `expected worksheet ${n}, at "${cur}"`);
    const v = await page.inputValue('#paper .field');
    if (!v) fail('Saving across navigation', `worksheet ${n} lost its answers`);
    if (n < 9) await page.click('.topbar [data-nav="next"]');
  }
  for (let n = 8; n >= 1; n--) {
    await page.click('.topbar [data-nav="prev"]');
    const cur = await page.textContent('#current-ws');
    if (!cur.startsWith(`Worksheet ${n} of 9`)) fail('Clicking Previous', `expected worksheet ${n}, at "${cur}"`);
  }
  await page.click('.topbar [data-nav="home"]');
  if (!(await page.textContent('#current-ws')).startsWith('Home')) fail('Clicking Home', 'did not reach home');
  await page.click('.home-ticket:nth-child(5)');
  if (!(await page.textContent('#current-ws')).startsWith('Worksheet 5 of 9')) fail('Home ticket', 'ticket 5 did not open worksheet 5');

  /* erase this page */
  await page.click('#erase-page');
  await page.reload();
  const left = await page.$$eval('#paper .field', fs => fs.filter(f => f.value).length);
  if (left) fail('Erase page', left + ' fields still filled');
  await page.goto(BASE + 'worksheet-4.html');
  if (!(await page.inputValue('#paper .field'))) fail('Erase page', 'erased another worksheet too');

  /* saved indicator */
  await page.fill('#paper .field', 'x');
  const savedTxt = await page.textContent('#saved');
  if (!/Saved/.test(savedTxt)) fail('Saved indicator', savedTxt);

  /* erase everything from home */
  await page.goto(BASE + 'index.html');
  await page.click('#erase-all');
  await page.waitForLoadState();
  const total = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('gabriella-movie-theatre-workbook:v1') || '{}')).length);
  if (total) fail('Erase all', total + ' answers remain');

  if (errors.length) fail('Console', errors.join(' | '));
  await browser.close();

  console.log(summary.join('\n'));
  console.log(`\nTutors opened: ${tutorCount}, paper visuals stepped: ${vizCount}, individual steps clicked: ${stepCount}`);
  if (notes.length) console.log('\nNOTES\n- ' + notes.join('\n- '));
  console.log(fails.length ? '\nFAILURES (' + fails.length + ')\n- ' + fails.join('\n- ') : '\nALL CHECKS PASSED');
  process.exit(fails.length ? 1 : 0);
})();
