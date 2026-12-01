// Monday worksheet in a real browser: pages, buttons, help sequence, saved progress, return paths, layouts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, BASE, startServer, startBrowser } from './lib/harness.mjs';
const server = await startServer(), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gml-mon-'));
let b = await startBrowser({ profile });
const url = server.origin + BASE + 'monday-worksheet/';
const shotDir = process.env.SHOTS || path.join(os.tmpdir(), 'monday-shots');
let passed = 0;
const check = (name, ok) => { assert.ok(ok, name); passed++; console.log('PASS ' + name); };
const v = (expr) => b.js('return ' + expr);
const fill = (sel, val) => b.js(`const e=document.querySelector(${JSON.stringify(sel)}); e.value=${JSON.stringify(val)}; e.dispatchEvent(new Event('input',{bubbles:true}));`);
const click = (sel) => b.js(`document.querySelector(${JSON.stringify(sel)}).click()`);
const shot = (n) => b.shot(path.join(shotDir, n + '.png'));
const ANS = { 1: ['value', '12'], 2: ['value', '2.415'], 5: ['value', '3'] };
async function answer(id, a) {
  const c = `#problem-${id} `;
  if (a.value) { if (['<', '>', '='].includes(a.value)) await b.js(`document.querySelector('${c}input[value="${a.value}"]').click()`); else await fill(c + '[data-field=value]', a.value); }
  for (const f of ['whole', 'num', 'den']) if (a[f] !== undefined) await fill(c + `[data-field=${f}]`, a[f]);
}
const RIGHT = { 1: { value: '12' }, 2: { value: '2.415' }, 3: { num: '6', den: '7' }, 4: { whole: '2', num: '6', den: '7' }, 5: { value: '3' }, 6: { value: '<' }, 7: { value: '>' }, 8: { whole: '1', num: '3', den: '8' }, 9: { num: '9', den: '20' }, 10: { whole: '1' } };
try {
  /* ---------- LEARN ---------- */
  await b.viewport(1280, 900, false);
  await b.load(url);
  check('Learn page loads first with no errors', await v(`location.hash`) === '#/learn' || (await v(`document.querySelector('h1').textContent`)) === "Learn Monday's Skills");
  check('skill selector lists 8 skills plus ready', await v(`document.querySelectorAll('#skillSelect option').length===9`));
  const names = ['Greatest common factors', 'Multiplying decimals', 'Simplifying fractions', 'Improper fractions to mixed numbers', 'Dividing decimals', 'Comparing decimals', 'Comparing fractions', 'Adding fractions with different denominators'];
  const ids = ['gcf', 'decmul', 'simplify', 'improper', 'decdiv', 'cmpdec', 'cmpfrac', 'addfrac'];
  const tryOk = { gcf: { value: '8' }, decmul: { value: '0.432' }, simplify: { num: '3', den: '5' }, improper: { whole: '2', num: '3', den: '4' }, decdiv: { value: '7' }, cmpdec: { value: '>' }, cmpfrac: { value: '<' }, addfrac: { num: '5', den: '6' } };
  for (let i = 0; i < 8; i++) {
    await b.hash('/learn/' + ids[i]); await b.wait(80);
    check(`skill ${i + 1} shows "${names[i]}"`, await v(`document.querySelector('.skill-card h2').textContent.includes(${JSON.stringify(names[i])})`));
    check(`skill ${i + 1}: Previous/Next state`, await v(`document.querySelector('[data-go]').disabled===${i === 0}`));
    check(`skill ${i + 1}: Read Aloud, Stop Audio, Show Next Step, Try It present`, await v(`!!document.querySelector('[data-act=read-aloud]')&&!!document.querySelector('[data-act=stop-audio]')&&!!document.querySelector('[data-act=learn-next]')&&!!document.querySelector('.try')`));
    const n = await v(`+document.getElementById('exCount').textContent.split(' of ')[1]`);
    for (let k = 1; k <= n; k++) {
      await click('[data-act=learn-next]');
      check(`skill ${i + 1}: step ${k}/${n} adds exactly one step and a visual`, await v(`document.querySelectorAll('#exSteps li').length===${k}&&document.getElementById('exViz').innerHTML.length>50&&document.getElementById('exCount').textContent==='Step ${k} of ${n}'`));
    }
    check(`skill ${i + 1}: all steps shown disables Show Next Step`, await v(`document.querySelector('[data-act=learn-next]').disabled`));
    await click('[data-act=learn-back]');
    check(`skill ${i + 1}: Back One Step`, await v(`document.querySelectorAll('#exSteps li').length===${n - 1}`));
    await click('[data-act=learn-next]');
    await answer0(tryOk[ids[i]]);
    await click('[data-act=try-check]');
    check(`skill ${i + 1}: Try It Together gives correct feedback`, await v(`document.querySelector('.try .fb-ok')!==null`));
    await b.wait(30);
    if (i === 7) await shot('learn-addfrac-desktop');
  }
  async function answer0(a) {
    if (a.value) { if (['<', '>', '='].includes(a.value)) await b.js(`document.querySelector('.try input[value="${a.value}"]').click()`); else await fill('.try [data-field=value]', a.value); }
    for (const f of ['whole', 'num', 'den']) if (a[f] !== undefined) await fill(`.try [data-field=${f}]`, a[f]);
  }
  await fill('.try [data-field=num]', '1'); await fill('.try [data-field=den]', '2'); await fill('.try [data-field=whole]', ''); await click('[data-act=try-check]');
  check('Try It: a wrong answer gets specific feedback', await v(`document.querySelector('.try .fb-bad .fb-msg').textContent.length>20`));
  await click('.skill-nav [data-go]:last-child');
  check('Finish leads to the ready screen with the big button', await v(`location.hash.startsWith('#/learn/ready')&&document.querySelector('.btn-xl').textContent.trim()==='I’m Ready—Start Monday’s Homework'&&document.querySelector('.btn-xl').getAttribute('href')==='#/homework'`));
  check('Learn has a link straight to homework', await v(`!![...document.querySelectorAll('a')].find(a=>a.getAttribute('href')==='#/homework'&&a.textContent.includes('homework'))`));
  await shot('learn-ready-desktop');

  /* ---------- HOMEWORK ---------- */
  await b.hash('/homework'); await b.wait(100);
  check('Homework: ten cards in order', await v(`[...document.querySelectorAll('.pcard')].map(c=>c.dataset.id).join()==='1,2,3,4,5,6,7,8,9,10'`));
  check('Homework: every card has ?, inputs and Check Answer', await v(`[...document.querySelectorAll('.pcard')].every(c=>c.querySelector('[data-help-toggle]')&&c.querySelector('[data-act=check]')&&c.querySelector('[data-field]'))`));
  check('Homework: instruction wording and stacked fractions', await v(`document.querySelector('#problem-1').textContent.includes('Find the greatest common factor of 12 and 24.')&&document.querySelectorAll('#problem-8 .mathline .frac').length===2&&document.querySelectorAll('#problem-10 .mathline .frac').length===2`));
  check('Homework: Back to Learn and Back to Math Lab present', await v(`!![...document.querySelectorAll('a')].find(a=>a.textContent.includes('Back to Learn'))&&!![...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Back to Math Lab'&&a.getAttribute('href')==='../index.html')`));
  // help sequence on problem 8
  await click('#problem-8 [data-help-toggle]');
  check('Help opens directly below the problem; answer and problem stay visible', await v(`(()=>{const c=document.querySelector('#problem-8'),h=c.querySelector('.help');return !h.hidden&&c.querySelector('[data-help-toggle]').getAttribute('aria-expanded')==='true'&&c.querySelector('.pinstr').offsetParent&&c.querySelector('[data-widget]').offsetParent&&h.getBoundingClientRect().top>c.querySelector('.pcard-head').getBoundingClientRect().bottom-1})()`));
  check('Help offers all six choices', await v(`[...document.querySelectorAll('#problem-8 .help-actions [data-help-act]')].map(e=>e.textContent.trim()).join('|')==='What does this mean?|Help me start|Show next step|Why does this work?|Show full solution|Review this skill'`));
  check('Show next step is off until Help me start', await v(`document.querySelector('#problem-8 [data-help-act=next]').disabled`));
  await click('#problem-8 [data-help-act=meaning]');
  check('What does this mean? explains sum and denominators', await v(`document.querySelector('#problem-8 .hsec').textContent.includes('sum')&&document.querySelectorAll('#problem-8 .help .term').length>=2`));
  await click('#problem-8 [data-help-act=start]');
  check('Help me start: exactly one step, answer not shown', await v(`document.querySelectorAll('#problem-8 .hstep').length===1&&!/11|1 3\\/8/.test(document.querySelector('#problem-8 .hstep').innerText.replace(/Step 1 of 4/,''))`));
  for (let k = 2; k <= 4; k++) {
    await click('#problem-8 [data-help-act=next]');
    check(`Show next step reveals hint ${k} of 4 with a visual and nothing early`, await v(`document.querySelectorAll('#problem-8 .hstep').length===${k}&&document.querySelectorAll('#problem-8 .hstep .viz-box svg, #problem-8 .hstep .viz-box table, #problem-8 .hstep .viz-box pre').length>=${k}`));
  }
  check('Show next step is disabled after the last hint, tells her to try', await v(`document.querySelector('#problem-8 [data-help-act=next]').disabled&&document.querySelector('#problem-8 .help-note').textContent.includes('Now you try')`));
  check('Repeated hints never show the answer or the full solution', await v(`(()=>{const h=document.querySelector('#problem-8 .help-body');return !h.querySelector('.final-answer')&&document.querySelectorAll('#problem-8 .hstep').length===4&&!/1 3\\/8|11\\/8|\\b11\\b/.test(h.innerText)})()`));
  check('Chip is not "Solution viewed" after only hints', await v(`!document.querySelector('#problem-8 .chip').textContent.includes('Solution')`));
  await click('#problem-8 [data-help-act=next]').catch(() => {});
  check('Extra taps on a disabled Show next step change nothing', await v(`document.querySelectorAll('#problem-8 .hstep').length===4&&!document.querySelector('#problem-8 .final-answer')`));
  await click('#problem-8 [data-help-act=solution]');
  check('Show full solution reveals all six steps plus the answer', await v(`document.querySelectorAll('#problem-8 .hstep').length===6&&document.querySelector('#problem-8 .final-answer').textContent.includes('1 and 3 over 8')`));
  check('Step 5 shows two wholes (16 parts) and step 6 regroups', await v(`document.querySelector('#problem-8 #hs-8-5 svg').querySelectorAll('rect[height="46"]').length===16&&document.querySelector('#problem-8 #hs-8-6').textContent.includes('mixed number')`));
  await click('#problem-8 [data-help-act=why]');
  check('Why does this work? appears', await v(`document.querySelector('#problem-8 .help-body').textContent.includes('Why does this work?')&&document.querySelectorAll('#problem-8 .why-list li').length===6`));
  await shot('hw-help-8-desktop');
  await answer(8, RIGHT[8]); await click('#problem-8 [data-act=check]');
  check('Answer after seeing all steps is recorded as solution', await v(`document.querySelector('#problem-8 .chip').textContent.includes('After the solution')`));
  // problem 9: hints but not the answer
  await click('#problem-9 [data-help-toggle]'); await click('#problem-9 [data-help-act=start]'); await click('#problem-9 [data-help-act=next]');
  await answer(9, RIGHT[9]); await click('#problem-9 [data-act=check]');
  check('Answer after partial hints is "With hints"', await v(`document.querySelector('#problem-9 .chip').textContent.includes('With hints')`));
  await click('#problem-10 [data-help-toggle]'); await click('#problem-10 [data-help-act=solution]');
  check('Show full solution reveals every step plus the answer, only on request', await v(`document.querySelectorAll('#problem-10 .hstep').length===6&&document.querySelector('#problem-10 .final-answer').textContent.includes('= 1')`));
  check('Problem 10 marked as solution viewed', await v(`document.querySelector('#problem-10 .chip').textContent==='Solution viewed'`));
  // independent answers for the rest, with a wrong try first on #1
  await answer(1, { value: '6' }); await click('#problem-1 [data-act=check]');
  check('Wrong answer: specific, kind feedback and can try again', await v(`document.querySelector('#problem-1 .fb-bad .fb-msg').textContent.includes('not the greatest')`));
  for (const id of [1, 2, 3, 4, 5, 6, 7]) { await answer(id, RIGHT[id]); await click(`#problem-${id} [data-act=check]`); }
  check('Problems 1-7 correct on their own', await v(`[1,2,3,4,5,6,7].every(i=>document.querySelector('#problem-'+i+' .chip').textContent==='✓ On my own')`));
  check('Summary counts correct', await v(`document.getElementById('hwSummary').textContent.includes('9 of 10')&&document.getElementById('hwSummary').textContent.includes('7 on my own')&&document.getElementById('hwSummary').textContent.includes('1 with hints')`));
  // equivalent / form guidance
  await answer(3, { num: '12', den: '14' }); await click('#problem-3 [data-act=check]');
  check('Unsimplified 12/14 is guided, not marked correct', await v(`document.querySelector('#problem-3 .fb-almost')!==null`));
  await answer(3, RIGHT[3]); await click('#problem-3 [data-act=check]');
  // vocabulary term
  await b.js(`document.querySelector('#problem-2 .pinstr .term').focus()`);
  check('Vocabulary words are real focusable buttons with labels', await v(`document.activeElement.tagName==='BUTTON'&&document.activeElement.getAttribute('aria-label').includes('tap for the meaning')`));
  await b.js(`document.activeElement.click()`);
  check('Vocabulary word opens a definition', await v(`document.querySelector('#problem-2 .defcard')!==null&&document.querySelector('#problem-2 .term').getAttribute('aria-expanded')==='true'`));
  await b.js(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
  check('Escape closes the definition', await v(`document.querySelector('.defcard')===null`));
  await click('#problem-1 [data-help-toggle]'); await click('#problem-1 [data-help-act=meaning]');
  check('All required words are tappable on the page', await v(`['factor','product','simplify','improper fraction','mixed number','quotient','compare','sum'].every(w=>document.querySelector('.term[data-term="'+w+'"]'))`));
  // review path and return
  await click('#problem-8 [data-help-toggle]').catch(() => {});
  await b.js(`document.querySelector('#problem-8 .help').hidden&&document.querySelector('#problem-8 [data-help-toggle]').click()`);
  await b.navigate(`location.hash='#/learn/addfrac?from=8'`).catch(() => {});
  await b.wait(150);
  check('Review this skill: Learn page with return bar to Problem 8', await v(`location.hash==='#/learn/addfrac?from=8'&&document.querySelector('.from-bar a').getAttribute('href')==='#/homework/8'`));
  await b.js(`document.querySelector('#problem-8')`).catch(() => {});
  await click('.from-bar a'); await b.wait(150);
  check('Return lands on Problem 8 with answers kept', await v(`location.hash==='#/homework/8'&&document.querySelector('#problem-8 [data-field=whole]').value==='1'&&document.querySelector('#problem-1 [data-field=value]').value==='12'`));
  // true link click for the Review control
  await click('#problem-8 [data-help-act=review]'); await b.wait(150);
  check('Review control is a real link to the matching skill', await v(`location.hash==='#/learn/addfrac?from=8'`));
  // persistence across refresh
  await b.hash('/homework'); await b.wait(100);
  await b.reload();
  check('After a refresh: answers, statuses and help progress are restored', await v(`document.querySelector('#problem-2 [data-field=value]').value==='2.415'&&document.querySelector('#problem-9 .chip').textContent==='✓ With hints'&&document.querySelector('#problem-10 .chip').textContent==='Solution viewed'&&document.querySelectorAll('#problem-8 .hstep').length===6&&document.querySelector('#problem-6 input[value="<"]').checked`));
  check('After a refresh: feedback is restored', await v(`document.querySelector('#problem-1 .fb-bad')!==null||document.querySelector('#problem-1 .fb-ok')!==null`));
  // restart is confirmed first
  await click('[data-act=reset-ask]');
  check('Starting over asks first', await v(`!!document.querySelector('[data-act=reset-yes]')`));
  await click('[data-act=reset-no]');
  check('Keep my work leaves answers', await v(`document.querySelector('#problem-2 [data-field=value]').value==='2.415'`));
  await b.reload();
  check('No console errors in the whole run', b.errors.length === 0 && server.missing.length === 0);

  /* ---------- LAYOUT at four sizes ---------- */
  for (const [w, h, mob] of [[320, 640, true], [390, 844, true], [768, 1024, true], [1280, 900, false]]) {
    await b.viewport(w, h, mob);
    for (const route of ['/learn/addfrac', '/learn/cmpdec', '/learn/improper', '/learn/gcf', '/homework']) {
      await b.hash(route); await b.wait(60);
      if (route.startsWith('/learn')) for (let k = 0; k < 8; k++) await b.js(`document.querySelector('[data-act=learn-next]').click()`);
      else for (const id of [3, 4, 8]) { await b.js(`const c=document.querySelector('#problem-${id}'); if(c.querySelector('.help').hidden) c.querySelector('[data-help-toggle]').click()`); }
      const m = await b.js(`return {over: document.documentElement.scrollWidth-document.documentElement.clientWidth, small: [...document.querySelectorAll('button:not(.term),a.btn,select,input:not([type=radio])')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<44&&!e.classList.contains('btn-link'))).map(e=>e.textContent.trim().slice(0,20)||e.tagName).slice(0,5)}`);
      check(`${w}px ${route}: no sideways scrolling`, m.over <= 0);
      check(`${w}px ${route}: touch targets at least 44px tall (${m.small.join(',')})`, m.small.length === 0);
    }
    await b.hash('/homework'); await b.wait(60);
    check(`${w}px: cards stack vertically`, await v(`(()=>{const r=[...document.querySelectorAll('.pcard')].map(c=>c.getBoundingClientRect());return r.every((x,i)=>i===0||x.top>=r[i-1].bottom-1)&&r.every(x=>x.left===r[0].left)})()`));
    await shot(`hw-${w}`);
    await b.hash('/learn/addfrac'); await b.wait(60); await shot(`learn-addfrac-${w}`);
  }
  await b.hash('/learn/cmpdec'); await b.wait(60); await shot('learn-cmpdec-final');
  check('No console errors after layout sweep', b.errors.length === 0);
  console.log(`\n${passed} checks passed. Screenshots: ${shotDir}`);
} catch (e) { console.error('FAIL', e.message); console.error(b.errors); process.exitCode = 1; }
finally { await b.close(); server.close(); }
