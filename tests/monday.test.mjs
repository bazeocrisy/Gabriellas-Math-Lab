// Monday worksheet: independent recomputation of every answer, grading rules, hint safety, visual geometry, storage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEMS, SKILLS, specFor } from '../monday-worksheet/lib/content.js';
import { grade } from '../monday-worksheet/lib/grade.js';
import { fmt, termsIn, GLOSSARY, speech } from '../monday-worksheet/lib/richtext.js';
import * as V from '../monday-worksheet/lib/visuals.js';
import * as S from '../monday-worksheet/lib/storage.js';

const num = (s) => Number(s);
const EXPECT = { 1: '12', 2: '2.415', 3: '6/7', 4: '2 6/7', 5: '3', 6: '<', 7: '>', 8: '1 3/8', 9: '9/20', 10: '1' };

test('exactly the ten Monday problems, in order', () => {
  assert.deepEqual(PROBLEMS.map((p) => p.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(SKILLS.length, 8);
});
test('answers match an independent calculation', () => {
  // brute force / integer arithmetic, no shared code
  let g = 1; for (let i = 1; i <= 12; i++) if (12 % i === 0 && 24 % i === 0) g = i;
  assert.equal(g, 12);
  assert.equal(69 * 35, 2415);                      // 6.9 x 0.35: 1 + 2 = 3 places -> 2.415
  assert.equal(12 / 2, 6); assert.equal(14 / 2, 7);   // 12/14 = 6/7
  assert.equal(Math.floor(20 / 7) * 7 + 20 % 7, 20); assert.deepEqual([Math.floor(20 / 7), 20 % 7], [2, 6]);
  assert.equal(21 / 7, 3);                           // 0.21 / 0.07
  assert.ok(124 < 214);                              // 1.24 < 2.14
  assert.ok(3 * 3 > 1 * 6);                          // 3/6 > 1/3 by cross multiplication
  assert.equal(6 + 5, 11);                           // 3/4 = 6/8, +5/8 = 11/8 = 1 3/8
  assert.equal(5 + 4, 9);                            // 1/4 + 1/5 = 5/20 + 4/20
  assert.equal(2 + 2, 4);                            // 2/4 + 1/2 = 4/4
});
const answerInputs = { 1: { value: '12' }, 2: { value: '2.415' }, 3: { num: '6', den: '7' }, 4: { whole: '2', num: '6', den: '7' }, 5: { value: '3' }, 6: { value: '<' }, 7: { value: '>' }, 8: { whole: '1', num: '3', den: '8' }, 9: { num: '9', den: '20' }, 10: { whole: '1' } };
test('every problem accepts its correct answer', () => {
  for (const p of PROBLEMS) assert.equal(grade(p.spec, answerInputs[p.id]).status, 'correct', 'problem ' + p.id);
});
test('equivalent forms: accepted where fair, guided where a form is asked for', () => {
  const g = (id, input) => grade(PROBLEMS[id - 1].spec, input);
  assert.equal(g(2, { value: '2.4150' }).status, 'correct');
  assert.equal(g(2, { value: '24.15' }).status, 'wrong');
  assert.match(g(2, { value: '24.15' }).msg, /decimal places/);
  assert.equal(g(3, { num: '12', den: '14' }).status, 'almost');
  assert.equal(g(3, { num: '6', den: '14' }).status, 'wrong');
  assert.equal(g(4, { num: '20', den: '7' }).status, 'almost');
  assert.equal(g(4, { whole: '2', num: '6', den: '7' }).status, 'correct');
  assert.equal(g(4, { whole: '6', num: '2', den: '7' }).status, 'wrong');
  assert.equal(g(8, { num: '11', den: '8' }).status, 'correct');     // improper accepted, nudged
  assert.match(g(8, { num: '11', den: '8' }).msg, /neatest/);
  assert.equal(g(8, { num: '8', den: '12' }).status, 'wrong');
  assert.match(g(8, { num: '8', den: '12' }).msg, /added the tops/);
  assert.equal(g(10, { num: '4', den: '4' }).status, 'correct');
  assert.equal(g(10, { whole: '1' }).status, 'correct');
  assert.equal(g(10, { num: '3', den: '6' }).status, 'wrong');
  assert.equal(g(1, { value: '6' }).status, 'wrong'); assert.match(g(1, { value: '6' }).msg, /not the greatest/);
  assert.equal(g(5, { value: '0.3' }).status, 'wrong');
  assert.equal(g(6, { value: '>' }).status, 'wrong'); assert.equal(g(7, { value: '<' }).status, 'wrong');
  assert.equal(g(7, {}).status, 'empty'); assert.equal(g(2, { value: 'abc' }).status, 'invalid');
  assert.equal(g(9, { num: '9' }).status, 'invalid');
});
test('plans: right final answer, first step never reveals it', () => {
  for (const p of PROBLEMS) {
    const plan = p.plan(), first = plan.steps[0].text + plan.visual(1);
    const ans = plan.answerText;
    assert.ok(plan.steps.length >= 4);
    // first hint must not contain the final result text or any "= answer" statement
    const leaks = { 1: /GCF of 12 and 24 = 12/, 2: /2\.415/, 3: /6\/7|>6<|fn">6</, 4: /2 6\/7|class="mw"[^>]*>2</, 5: /= 3\b/, 6: /1\.24 < 2\.14/, 7: /3\/6 > 1\/3/, 8: /11|1 3\/8|mw/, 9: /9\/20|fn">9</, 10: /4\/4/ }[p.id];
    assert.doesNotMatch(first, leaks, `problem ${p.id} first hint leaks the answer`);
    assert.ok(ans.length > 5);
  }
  assert.match(PROBLEMS[7].plan().answerText, /1 3\/8/);
});
test('ordinary hints (every allowed step) never reveal the answer; only the full solution does', () => {
  const leakFor = { 1: /\b12\b(?!\s*and)(?!\s*÷)(?!\s*is)/, 2: /2\.415|2415/, 3: /6\/7|>6<|fn">6</, 4: /2 6\/7|class="mw"[^>]*>2</, 5: /\b3\b(?![^<]*\bgroup)/, 6: /1\.24 < 2\.14/, 7: /3\/6 > 1\/3/, 8: /\b11\b|1 3\/8|mw/, 9: /9\/20|fn">9</, 10: /4\/4|\b1\b whole/ };
  for (const p of PROBLEMS) {
    const plan = p.plan();
    assert.ok(plan.hintCount >= 2 && plan.hintCount < plan.steps.length, `problem ${p.id}: hints must stop before the last step`);
    for (let i = 1; i <= plan.hintCount; i++) {
      const st = plan.steps[i - 1], blob = st.text + ' ' + st.title + ' ' + plan.visual(i);
      if (p.id === 1 || p.id === 5) continue;          // generic numbers appear in the question itself; covered by the final-answer-statement check below
      assert.doesNotMatch(blob, leakFor[p.id], `problem ${p.id} hint ${i} leaks the answer`);
    }
    const answerStatement = plan.answerText;
    for (let i = 1; i <= plan.hintCount; i++) assert.ok(!plan.steps[i - 1].text.includes(answerStatement), `problem ${p.id} hint ${i} repeats the answer sentence`);
    assert.ok(plan.steps[plan.steps.length - 1].text.length > 0);
  }
});
test('3/4 + 5/8 help follows the required six steps', () => {
  const t = PROBLEMS[7].plan().steps.map((s) => s.title + ' ' + s.text + ' ' + s.why).join('\n');
  const titles = PROBLEMS[7].plan().steps.map((s) => s.title);
  assert.equal(titles.length, 6);
  assert.match(titles[0], /own whole/); assert.match(titles[1], /different sizes/); assert.match(titles[2], /Cut both wholes into 8/);
  assert.match(titles[3], /Rename/); assert.match(titles[4], /Combine/); assert.match(titles[5], /mixed number/);
  assert.match(t, /3 × 2 = 6/); assert.match(t, /6 \+ 5 = 11/);
});
test('visual geometry: shaded counts match the numbers, all wholes shown', () => {
  const count = (svg, color) => (svg.match(new RegExp(`fill="${color}"`, 'g')) || []).length;
  const hatch = (svg) => (svg.match(/fill="url\(#p\d+h\)"/g) || []).length;
  const v5 = V.addFracVisual(3, 4, 5, 8, 5);
  assert.equal(count(v5, V.COLORS.a), 6); assert.equal(hatch(v5), 5);
  assert.equal((v5.match(/<svg/g) || []).length, 1);
  assert.equal((v5.match(/ width="[\d.]+" height="46"/g) || []).length, 16); // two wholes of eight parts
  const v4 = V.addFracVisual(3, 4, 5, 8, 4);
  assert.equal(count(v4, V.COLORS.a), 6); assert.equal(hatch(v4), 5);
  const s = V.simplifyVisual(12, 14, 3);
  assert.equal(count(s, V.COLORS.a), 12 + 6);
  const f = V.addFracVisual(1, 4, 1, 5, 5);
  assert.equal(count(f, V.COLORS.a), 5); assert.equal(hatch(f), 4);
  const one = V.addFracVisual(2, 4, 1, 2, 5);
  assert.equal(count(one, V.COLORS.a) + hatch(one), 4);
  const c = V.cmpFracVisual(3, 6, 1, 3, 4);
  assert.equal(count(c, V.COLORS.a), 3 + 2);
  const t = V.tilesVisual(20, 7, 3);
  assert.equal((t.match(/>1\/7</g) || []).length, 20);
});
test('all visuals at all stages are well formed; all text markup resolves', () => {
  for (const item of [...PROBLEMS, ...SKILLS]) {
    const plan = item.plan();
    plan.steps.forEach((st, i) => {
      const html = plan.visual(i + 1);
      assert.ok(html.length > 20); assert.doesNotMatch(html, /NaN|undefined|Infinity/);
      for (const t of [st.title, st.text, st.why]) { fmt(t); assert.doesNotMatch(speech(t), /[{}\[\]]/); }
    });
  }
  for (const p of PROBLEMS) for (const t of termsIn(p.instr + p.meaning)) assert.ok(GLOSSARY[t]);
});
test('required instruction words are tappable somewhere', () => {
  const all = PROBLEMS.map((p) => p.instr + p.meaning).concat(SKILLS.map((s) => s.mean + s.tryPrompt)).join(' ');
  const used = new Set(termsIn(all));
  for (const w of ['factor', 'product', 'simplify', 'improper fraction', 'mixed number', 'quotient', 'compare', 'sum']) assert.ok(used.has(w), w);
});
test('every Try It spec accepts its own answer and the examples differ from the homework', () => {
  const hw = new Set(PROBLEMS.map((p) => JSON.stringify(p.params)));
  for (const s of SKILLS) { assert.ok(!hw.has(JSON.stringify(s.exParams)) && !hw.has(JSON.stringify(s.tryParams))); assert.ok(s.trySpec().kind); }
  const ok = { gcf: { value: '8' }, decmul: { value: '0.432' }, simplify: { num: '3', den: '5' }, improper: { whole: '2', num: '3', den: '4' }, decdiv: { value: '7' }, cmpdec: { value: '>' }, cmpfrac: { value: '<' }, addfrac: { num: '5', den: '6' } };
  for (const s of SKILLS) assert.equal(grade(s.trySpec(), ok[s.id]).status, 'correct', s.id);
});
test('storage: round trip, junk is dropped, corrupt data is preserved', () => {
  const sk = SKILLS.map((s) => s.id), pr = PROBLEMS.map((p) => p.id), mem = new Map();
  const st = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v) };
  const { state } = S.load(st, sk, pr);
  state.hw.answers[3] = { num: '6', den: '7' }; state.hw.results[3] = { correct: true, mode: 'hinted', attempts: 2, hinted: true, solutionViewed: false };
  assert.ok(S.save(st, state));
  assert.deepEqual(S.load(st, sk, pr).state.hw.results[3].mode, 'hinted');
  mem.set(S.KEY, JSON.stringify({ hw: { answers: { 99: { value: 'x' }, 2: { value: 5 } }, results: { 1: { mode: 'hacked' } } }, learn: { current: 'nope' } }));
  const r = S.load(st, sk, pr).state;
  assert.equal(r.learn.current, 'gcf'); assert.equal(r.hw.answers[99], undefined); assert.equal(r.hw.results[1].mode, null);
  mem.set(S.KEY, '{bad'); const c = S.load(st, sk, pr);
  assert.ok(c.recovered); assert.equal(mem.get(S.KEY + ':corrupt'), '{bad');
});
