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
async function answer2(root, a, widget) {
  if (a.value && ['<', '>', '='].includes(a.value)) await b.js(`document.querySelector('${root}input[value="${a.value}"]').click()`);
  else if (a.value) await fill(root + '[data-field=value]', a.value);
  for (const f of ['whole', 'num', 'den']) if (a[f]) await fill(root + `[data-field=${f}]`, a[f]);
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
  // "Why was my answer wrong?"
  {
    const url = server.origin + BASE + 'tuesday-worksheet/';
    await b.load(url); await b.js('localStorage.clear()'); await b.load(url); await b.hash('/homework'); await b.wait(100);
    check('no "Why was my answer wrong?" button before a wrong answer', await v(`!document.querySelector('#problem-2 [data-act=why-wrong]')`));
    await answer(2, { value: '2.494' }); await click('#problem-2 [data-act=check]');
    check('wrong answer offers the optional "Why was my answer wrong?" button, closed at first', await v(`(()=>{const x=document.querySelector('#problem-2 [data-act=why-wrong]');return !!x&&x.getAttribute('aria-expanded')==='false'&&!document.querySelector('#problem-2 .diag')})()`));
    await click('#problem-2 [data-act=why-wrong]');
    check('explanation names the mistake, shows her answer and a self-check, and a step with a picture', await v(`(()=>{const d=document.querySelector('#problem-2 .diag');return !!d&&d.textContent.includes('decimal point is in the wrong place')&&d.textContent.includes('2.494')&&d.textContent.includes('Check it yourself')&&!!d.querySelector('.hstep .viz-box')&&!/24\\.94/.test(d.textContent)})()`));
    check('opening the explanation counts as using help, not independent work', await v(`document.querySelector('#problem-2 .chip').textContent!=='✓ On my own'&&!document.querySelector('#problem-2 .chip').textContent.includes('Solution')`));
    await answer(1, { value: '2' }); await click('#problem-1 [data-act=check]'); await click('#problem-1 [data-act=why-wrong]');
    check('GCF: says it is a common factor but not the greatest, without giving the answer', await v(`(()=>{const d=document.querySelector('#problem-1 .diag').textContent;return d.includes('not the greatest')&&!/greatest common factor of 16 and 28 is 4/i.test(d)})()`));
    await b.reload();
    check('after a refresh the button is still there for wrong answers', await v(`!!document.querySelector('#problem-2 [data-act=why-wrong]')&&!document.querySelector('#problem-2 .diag')`));
    await answer(2, { value: '24.94' }); await click('#problem-2 [data-act=check]');
    check('a correct answer removes the button and counts as "with hints" because help was used', await v(`!document.querySelector('#problem-2 [data-act=why-wrong]')&&document.querySelector('#problem-2 .chip').textContent==='✓ With hints'`));
    for (const w of [320, 390, 1280]) {
      await b.viewport(w, 800, w < 1024); await b.hash('/homework'); await b.wait(60);
      await b.js(`const c=document.querySelector('#problem-1'); if(!c.querySelector('.diag')) c.querySelector('[data-act=why-wrong]').click()`);
      check(`${w}px: explanation open without sideways scrolling`, await v(`document.documentElement.scrollWidth-document.documentElement.clientWidth<=0`));
    }
    check('no console errors from the explanation panel', b.errors.length === 0);
  }
  // "Give me a hint", "Teach me this one" and "Now you try one like it"
  for (const day of ['tuesday', 'wednesday', 'thursday']) {
    const D = DAYS[day], url = server.origin + BASE + `${day}-worksheet/`;
    await b.viewport(390, 844, true); await b.load(url); await b.js('localStorage.clear()'); await b.load(url); await b.hash('/homework'); await b.wait(60);
    const id = 4, c = `#problem-${id} `, p = D.problems[id - 1], hc = p.plan().hintCount;
    await click(c + '[data-help-toggle]');
    check(`${day}: help panel shows both big buttons`, await v(`document.querySelector('${c}[data-help-act=hint]').textContent==='Give me a hint'&&document.querySelector('${c}[data-help-act=teach]').textContent==='Teach me this one'`));
    check(`${day}: no practice problem before the solution`, await v(`!document.querySelector('${c}.practice')`));
    for (let i = 0; i < hc + 2; i++) await b.js(`const x=document.querySelector('${c}[data-help-act=hint]'); if(x&&!x.disabled) x.click()`);
    check(`${day}: hints stop at ${hc} and say so`, await v(`document.querySelectorAll('${c}.hstep').length===${hc}&&document.querySelector('${c}[data-help-act=hint]').disabled&&document.querySelector('${c}[data-help-act=hint]').textContent==='That is all the hints'&&!document.querySelector('${c}.final')`));
    await click(c + '[data-help-act=teach]');
    check(`${day}: Teach me shows every step, the answer and a practice problem`, await v(`document.querySelectorAll('${c}.hstep').length===${p.plan().steps.length}&&!!document.querySelector('${c}.final')&&!!document.querySelector('${c}.practice')`));
    const before = await v(`document.querySelector('${c}.practice .pdisplay').textContent`);
    check(`${day}: practice problem is different from the homework`, before !== (await v(`document.querySelector('${c}[data-display]').textContent`)));
    await click(c + '[data-act=practice-check]');
    check(`${day}: empty practice check asks for an answer`, await v(`/Check your answer/.test(document.querySelector('${c}[data-pfeedback]').textContent)`));
    const it = (await import('../monday-worksheet/lib/practice.js')).similar(p, 0), wr = it.spec.kind === 'compare' ? { value: it.spec.value === '>' ? '<' : '>' } : it.spec.kind === 'fraction' ? { whole: '', num: '1', den: '97' } : { value: '987654' };
    const pc = `${c}.practice `;
    await answer2(pc, wr, it.widget);
    await click(c + '[data-act=practice-check]');
    check(`${day}: wrong practice answer says Not yet and does not give the answer`, await v(`/Not yet|Almost/.test(document.querySelector('${c}[data-pfeedback]').textContent)`));
    check(`${day}: practice does not change the homework problem's answer or status`, await v(`!document.querySelector('${c}[data-feedback]').textContent.trim()`));
    await click(c + '[data-act=practice-next]');
    check(`${day}: Try another gives new numbers and clears feedback`, await v(`document.querySelector('${c}.practice .pdisplay').textContent!==${JSON.stringify(before)}&&!document.querySelector('${c}[data-pfeedback]').textContent.trim()`));
    await b.reload(); await b.hash('/homework'); await b.wait(60);
    check(`${day}: practice survives a refresh`, await v(`!!document.querySelector('${c}.practice')&&document.querySelector('${c}.practice .pdisplay').textContent!==${JSON.stringify(before)}`));
    for (const w of [320, 390]) { await b.viewport(w, 800, true); check(`${w}px ${day}: practice fits`, await v(`document.documentElement.scrollWidth-document.documentElement.clientWidth<=0`)); }
  }
  check('no console errors from hint/teach/practice', b.errors.length === 0);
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
