// Tuesday–Thursday (and the day bar on all four) in a real browser, driven by the same data the pages use.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BASE, startServer, startBrowser } from './lib/harness.mjs';
import { DAYS } from '../monday-worksheet/lib/days.js';
const server = await startServer(), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gml-wk-'));
const b = await startBrowser({ profile });
let passed = 0;
const check = (name, ok) => { assert.ok(ok, name); passed++; console.log('PASS ' + name); };
const v = (expr) => b.js('return ' + expr);
const fill = (sel, val) => b.js(`const e=document.querySelector(${JSON.stringify(sel)}); e.value=${JSON.stringify(val)}; e.dispatchEvent(new Event('input',{bubbles:true}));`);
const click = (sel) => b.js(`document.querySelector(${JSON.stringify(sel)}).click()`);
const shotDir = process.env.SHOTS || path.join(os.tmpdir(), 'weekly-shots');
const EXP = {
  tuesday: ['4', '24.94', '1/5', '3 1/3', '201', '>', '<', '3/10', '1/4', '27/40'],
  wednesday: ['2', '4.01', '1/2', '4 2/7', '0.3', '<', '<', '5/6', '4 2/15', '3 16/21'],
  thursday: ['18', '0.2', '2/3', '3 3/4', '20.4', '>', '>', '1/2', '23/24', '1 7/15']
};
const input = (a, widget) => (['<', '>', '='].includes(a) ? { value: a } : /^(?:(\d+) )?(\d+)\/(\d+)$/.test(a) ? (([, w, n, d]) => ({ whole: w || '', num: n, den: d }))(a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/)) : widget === 'fraction' ? { whole: a } : { value: a });
async function answer(id, a) {
  const c = `#problem-${id} `;
  if (a.value) { if (['<', '>', '='].includes(a.value)) await b.js(`document.querySelector('${c}input[value="${a.value}"]').click()`); else await fill(c + '[data-field=value]', a.value); }
  for (const f of ['whole', 'num', 'den']) if (a[f] !== undefined && (a[f] !== '' || await v(`!!document.querySelector('${c}[data-field=${f}]')`))) await fill(c + `[data-field=${f}]`, a[f]);
}
try {
  await b.viewport(390, 844, true);
  for (const day of ['monday', 'tuesday', 'wednesday', 'thursday']) {
    await b.load(server.origin + BASE + `${day}-worksheet/`);
    check(`${day}: day bar links to all four days and marks this one`, await v(`[...document.querySelectorAll('.day-bar a')].length===4&&document.querySelector('.day-bar a[aria-current=page]').textContent.toLowerCase()==='${day}'`));
  }
  for (const day of ['tuesday', 'wednesday', 'thursday']) {
    const D = DAYS[day], url = server.origin + BASE + `${day}-worksheet/`, label = D.label;
    await b.load(url); await b.js('localStorage.clear()'); await b.load(url);
    check(`${day}: Learn page title and skill count`, await v(`document.querySelector('h1').textContent==="Learn ${label}'s Skills"&&document.querySelectorAll('#skillSelect option').length===${D.skills.length + 1}`));
    for (let i = 0; i < D.skills.length; i++) {
      const s = D.skills[i];
      await b.hash('/learn/' + s.id); await b.wait(60);
      const n = s.plan().steps.length;
      for (let k = 0; k < n; k++) await click('[data-act=learn-next]');
      check(`${day} skill ${i + 1} (${s.id}): all ${n} steps reveal, visual present, Next Step then disabled`, await v(`document.querySelectorAll('#exSteps li').length===${n}&&document.getElementById('exViz').innerHTML.length>50&&document.querySelector('[data-act=learn-next]').disabled`));
      const t = s.trySpec(); const sample = { gcf: null };
      void sample; void t;
    }
    // Try-It: correct answers for the three new skills
    const TRY = { tuesday: { subfrac: { num: '1', den: '6' } }, wednesday: { addmixed: { whole: '3', num: '3', den: '4' } }, thursday: { submixed: { whole: '1', num: '5', den: '6' } } }[day];
    for (const [id, inp] of Object.entries(TRY)) {
      await b.hash('/learn/' + id); await b.wait(60);
      for (let k = 0; k < 9; k++) await b.js(`const x=document.querySelector('[data-act=learn-next]'); if(x&&!x.disabled) x.click()`);
      for (const f of ['whole', 'num', 'den']) if (inp[f] !== undefined) await fill(`.try [data-field=${f}]`, inp[f]);
      await click('[data-act=try-check]');
      check(`${day}: Try It Together (${id}) gives correct feedback`, await v(`document.querySelector('.try .fb-ok')!==null`));
    }
    await b.hash('/learn/ready'); await b.wait(60);
    check(`${day}: ready page has the big homework button`, await v(`document.querySelector('.ready-cta a').textContent.includes("Start ${label}’s Homework")`));
    /* ---- homework ---- */
    await b.hash('/homework'); await b.wait(100);
    check(`${day}: ten cards with a visible ? Help button each`, await v(`document.querySelectorAll('.pcard').length===10&&[...document.querySelectorAll('.help-btn')].every(e=>e.offsetParent)`));
    // hint cap + full solution on every problem
    for (const p of D.problems) {
      const hc = p.plan().hintCount, n = p.plan().steps.length, id = p.id, c = `#problem-${id}`;
      await click(`${c} [data-help-toggle]`); await click(`${c} [data-help-act=start]`);
      for (let k = 1; k < hc + 2; k++) await b.js(`const x=document.querySelector('${c} [data-help-act=next]'); if(x&&!x.disabled) x.click()`);
      check(`${day} #${id}: hints stop at ${hc}, next step disabled, no answer block`, await v(`document.querySelectorAll('${c} .hstep').length===${hc}&&document.querySelector('${c} [data-help-act=next]').disabled&&!document.querySelector('${c} .final-answer')&&!document.querySelector('${c} .chip').textContent.includes('olution')`));
      await click(`${c} [data-help-act=solution]`);
      check(`${day} #${id}: Show full solution reveals all ${n} steps and the answer`, await v(`document.querySelectorAll('${c} .hstep').length===${n}&&!!document.querySelector('${c} .final-answer')`));
      await click(`${c} [data-help-act=close]`);
    }
    // answers: independent attempts on a fresh page
    await b.js('localStorage.clear()'); await b.load(url); await b.hash('/homework'); await b.wait(100);
    const widget = (p) => p.widget;
    for (const p of D.problems) { await answer(p.id, input(EXP[day][p.id - 1], widget(p))); await click(`#problem-${p.id} [data-act=check]`); }
    check(`${day}: all ten correct answers are accepted`, await v(`[...document.querySelectorAll('.pcard .chip')].every(e=>e.textContent==='✓ On my own')`));
    check(`${day}: summary shows 10 of 10 on my own`, await v(`document.getElementById('hwSummary').textContent.includes('10 of 10')`));
    await b.reload();
    check(`${day}: answers survive a refresh`, await v(`[...document.querySelectorAll('.pcard .chip')].every(e=>e.textContent==='✓ On my own')`));
    if (day === 'thursday') check('thursday: stand-in problem is flagged for the grown-up', await v(`document.querySelector('#problem-6 .pnote').textContent.includes('stand-in')`));
    check(`${day}: no console errors`, b.errors.length === 0 && server.missing.length === 0);
  }
  // layout sweep on the new content
  for (const [w, h, mob] of [[320, 640, true], [390, 844, true], [768, 1024, true], [1280, 900, false]]) {
    await b.viewport(w, h, mob);
    for (const [day, routes, helpIds] of [['tuesday', ['/learn/decdiv', '/learn/subfrac'], [5, 8]], ['wednesday', ['/learn/addmixed', '/learn/decdiv'], [5, 9]], ['thursday', ['/learn/submixed', '/learn/decdiv'], [5, 9]]]) {
      await b.load(server.origin + BASE + `${day}-worksheet/`);
      for (const route of [...routes, '/homework']) {
        await b.hash(route); await b.wait(60);
        if (route.startsWith('/learn')) for (let k = 0; k < 9; k++) await b.js(`const x=document.querySelector('[data-act=learn-next]'); if(x&&!x.disabled) x.click()`);
        else for (const id of helpIds) await b.js(`const c=document.querySelector('#problem-${id}'); if(c.querySelector('.help').hidden) c.querySelector('[data-help-toggle]').click(); const s=c.querySelector('[data-help-act=solution]'); if(s&&!s.disabled) s.click()`);
        const m = await b.js(`return {over: document.documentElement.scrollWidth-document.documentElement.clientWidth, small: [...document.querySelectorAll('button:not(.term),a.btn,select,input:not([type=radio])')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<44&&!e.classList.contains('btn-link'))).map(e=>e.textContent.trim().slice(0,20)||e.tagName).slice(0,5)}`);
        check(`${w}px ${day}${route}: no sideways scrolling`, m.over <= 0);
        check(`${w}px ${day}${route}: touch targets at least 44px (${m.small.join(',')})`, m.small.length === 0);
      }
    }
  }
  check('no console errors after layout sweep', b.errors.length === 0);
  console.log(`\n${passed} checks passed.`);
} catch (e) { console.error('FAIL', e.message); console.error(b.errors); process.exitCode = 1; }
finally { await b.close(); server.close(); }
