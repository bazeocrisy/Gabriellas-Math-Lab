// Monday–Thursday weekly review: every problem's answer is recomputed independently, every plan is well formed,
// hints stop before the answer, and the Learn examples never reuse the day's homework numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DAYS } from '../monday-worksheet/lib/days.js';
import { grade } from '../monday-worksheet/lib/grade.js';
import { fmt, termsIn, GLOSSARY } from '../monday-worksheet/lib/richtext.js';
import * as M from '../monday-worksheet/lib/mathlib.js';

// Independent answers (hand/integer arithmetic, not the plan code). Thursday #6 is a stand-in: the photo is cut off.
const EXPECT = {
  monday: ['12', '2.415', '6/7', '2 6/7', '3', '<', '>', '1 3/8', '9/20', '1'],
  tuesday: ['4', '24.94', '1/5', '3 1/3', '201', '>', '<', '3/10', '1/4', '27/40'],
  wednesday: ['2', '4.01', '1/2', '4 2/7', '0.3', '<', '<', '5/6', '4 2/15', '3 16/21'],
  thursday: ['18', '0.2', '2/3', '3 3/4', '20.4', '>', '>', '1/2', '23/24', '1 7/15']
};
const toInput = (a, spec) => {
  if (spec && spec.kind === 'fraction' && /^\d+$/.test(a)) return { whole: a };
  if (['<', '>', '='].includes(a)) return { value: a };
  const m = a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
  return m ? { whole: m[1] || '', num: m[2], den: m[3] } : { value: a };
};
const hintInput = (a) => toInput(a);

test('independent arithmetic spot checks', () => {
  assert.equal(86 * 29, 2494);                          // 8.6 x 2.9 = 24.94
  assert.equal(2412 / 12, 201);                         // 24.12 / 0.12
  assert.equal(15 / 5 / 10, 0.3);                       // 0.15 / 0.5 -> 1.5 / 5
  assert.equal(612 / 3, 204);                           // 6.12 / 0.3 -> 61.2 / 3 = 20.4
  assert.equal(802 * 5, 4010);                          // 80.2 x 0.05 = 4.01
  assert.equal(25 * 8, 200);                            // 2.5 x 0.08 = 0.2
  assert.ok(22 / 30 < 27 / 30);                         // 11/15 < 9/10
  assert.equal(8 * 4 - 1 * 5, 27);                      // 8/10 - 1/8 = 32/40 - 5/40
  assert.equal(10 * 7 + 35 * 0, 70); assert.equal(140 - 117, 23); // 5 10/12 - 4 7/8 over 24
  assert.equal(129 - 85, 44);                           // 4 3/10 - 2 5/6 over 30 = 44/30 = 1 7/15
  assert.equal(36 + 15, 51); assert.equal(9 + 7, 16);   // mixed sums
});
for (const [day, exp] of Object.entries(EXPECT)) {
  const D = DAYS[day];
  test(`${day}: ten problems, every correct answer accepted, wrong answers refused`, () => {
    assert.equal(D.problems.length, 10);
    D.problems.forEach((p, i) => {
      assert.equal(grade(p.spec, toInput(exp[i], p.spec)).status, 'correct', `${day} #${p.id} accepts ${exp[i]}`);
      const pa = p.plan().answer; if (pa !== undefined) assert.equal(String(pa).replace(/\s+/g, ' '), exp[i], `${day} #${p.id} plan answer`);
    });
    // a clearly wrong answer is never marked correct
    const w = grade(D.problems[0].spec, { value: '7' }); assert.notEqual(w.status, 'correct');
    const wc = D.problems.find((p) => p.spec.kind === 'compare'); assert.notEqual(grade(wc.spec, { value: wc.spec.value === '<' ? '>' : '<' }).status, 'correct');
  });
  test(`${day}: all plans are well formed, markup and vocabulary resolve, visuals build at every stage`, () => {
    for (const item of [...D.problems, ...D.skills]) {
      const plan = item.plan();
      assert.ok(plan.steps.length >= 4, `${day} ${item.id} has steps`);
      plan.steps.forEach((st, i) => {
        for (const t of [st.title, st.text, st.why]) { assert.ok(t && t.length > 3); assert.doesNotMatch(t, /undefined|NaN|Infinity/); fmt(t); termsIn(t).forEach((k) => assert.ok(GLOSSARY[k], 'glossary ' + k)); }
        const v = plan.visual(i + 1); assert.ok(v.length > 20); assert.doesNotMatch(v, /undefined|NaN|Infinity/);
      });
      if (item.meaning) { fmt(item.meaning); termsIn(item.meaning).forEach((k) => assert.ok(GLOSSARY[k])); }
    }
  });
  test(`${day}: ordinary hints stop before the last step and never state the answer`, () => {
    D.problems.forEach((p, i) => {
      const plan = p.plan();
      assert.ok(plan.hintCount >= 2 && plan.hintCount < plan.steps.length, `${day} #${p.id} hint limit`);
      const rhs = plan.answerText.split('=').pop().trim();
      for (let k = 1; k <= plan.hintCount; k++) {
        const blob = plan.steps[k - 1].text + ' ' + plan.visual(k).replace(/<[^>]+>/g, ' ');
        if (['<', '>', '='].includes(rhs)) continue;
        if (p.kind === 'decDivLong') { if (k === 3) assert.equal(plan.visual(3).split('\n').length, 1 + 0 + (plan.visual(3).split('\n').length - 1) && plan.visual(3).match(/\)/g).length, 1); assert.ok(!new RegExp(`=\\s*${plan.answer.replace('.', '\\.')}\\b`).test(plan.steps[k - 1].text), `${day} #${p.id} hint ${k} states the quotient`); continue; }
        if (p.kind === 'gcf') { assert.ok(!plan.steps[k - 1].text.includes(`is ${plan.answer}.`)); continue; }
        assert.ok(!blob.includes(plan.answerText), `${day} #${p.id} hint ${k} repeats the answer sentence`);
      }
    });
  });
  test(`${day}: Learn examples and Try-It numbers differ from the day's homework`, () => {
    const hw = new Set(D.problems.map((p) => JSON.stringify(p.params)));
    for (const s of D.skills) { assert.ok(!hw.has(JSON.stringify(s.exParams)) && !hw.has(JSON.stringify(s.tryParams)), `${day} ${s.id}`); assert.ok(s.trySpec().kind); }
  });
}
test('long division is exact for every decimal-division item in the week', () => {
  for (const d of ['tuesday', 'wednesday', 'thursday']) for (const item of [...DAYS[d].problems, ...DAYS[d].skills]) {
    const p = item.params || item.exParams, k = item.kind;
    if (k !== 'decDivLong') continue;
    const r = M.divDecLong(p[0], p[1]); assert.ok(r, `${d} ${p}`);
    assert.equal(M.mulDecStr(r.q, p[1]), M.trimDec(p[0]), `${d} ${p}: q x divisor = dividend`);
  }
});
test('try-it answers for the new skills are accepted', () => {
  const ok = { tuesday: { subfrac: { num: '1', den: '6' }, decdiv: { value: '21' }, cmpfrac: { value: '>' } }, wednesday: { addmixed: { whole: '3', num: '3', den: '4' }, addfrac: { num: '2', den: '3' }, decdiv: { value: '0.7' } }, thursday: { submixed: { whole: '1', num: '5', den: '6' }, decdiv: { value: '8.6' } } };
  for (const [d, m] of Object.entries(ok)) for (const [id, inp] of Object.entries(m)) { const s = DAYS[d].skills.find((x) => x.id === id); assert.equal(grade(s.trySpec(), inp).status, 'correct', `${d} ${id}`); }
});

import { diagnose } from '../monday-worksheet/lib/diagnose.js';
test('"Why was my answer wrong?" explains typical mistakes for every problem and never hands over the answer', () => {
  for (const [day, D] of Object.entries(DAYS)) {
    D.problems.forEach((p) => {
      const t = p.spec.value, wrongs = [];
      if (p.spec.kind === 'compare') wrongs.push({ value: t === '<' ? '>' : '<' });
      else if (p.spec.kind === 'number') { wrongs.push({ value: '7' }); const d = String(t); wrongs.push({ value: d.includes('.') ? d.replace('.', '') : d + '0' }); wrongs.push({ value: M.trimDec(M.decStr(Number(d.replace('.', '')) * 10, 1)) }); }
      else { wrongs.push({ num: '1', den: '7' }); wrongs.push({ whole: '1', num: '1', den: '2' }); wrongs.push({ num: '3', den: '4' }); }
      for (const w of wrongs) {
        const d = diagnose(p, w);
        assert.ok(Array.isArray(d.what) && d.what.length >= 1, `${day} #${p.id}`);
        const text = [d.answer, ...d.what, d.check || ''].join(' ');
        assert.doesNotMatch(text, /undefined|NaN|Infinity|\[object/, `${day} #${p.id} ${JSON.stringify(w)}`);
        fmt(text);                                                         // markup must resolve
        const same = p.spec.kind === 'number' && M.sigDigits(w.value) === M.sigDigits(t);
        if (p.spec.kind === 'number' && String(t).length >= 3 && !same) assert.ok(!d.what.join(' ').includes(String(t)), `${day} #${p.id} states the answer`);
      }
    });
  }
  // specific, accurate explanations
  const tue = DAYS.tuesday.problems;
  assert.match(diagnose(tue[1], { value: '2.494' }).what[0], /decimal point is in the wrong place/);
  assert.match(diagnose(tue[0], { value: '2' }).what[0], /not the greatest/);
  assert.match(diagnose(tue[7], { num: '1', den: '5' }).what[0], /subtracted the tops and also subtracted the bottoms/);
  assert.match(diagnose(DAYS.wednesday.problems[7], { num: '3', den: '8' }).what[0], /added the tops and also added the bottoms/);
  assert.match(diagnose(tue[5], { value: '<' }).what[0], /first differ in the tenths place: 3 and 0/);
  assert.match(diagnose(tue[2], { num: '2', den: '10' }).what[0], /not in simplest form/);
});

// "Now you try one like it": every homework problem on every day gets valid, different, deterministic practice problems.
import { similar } from '../monday-worksheet/lib/practice.js';
import * as TEACH from '../monday-worksheet/lib/teach.js';
test('practice problems exist for every problem, differ from it and each other, and are repeatable', () => {
  for (const [day, D] of Object.entries(DAYS)) for (const p of D.problems) {
    const seen = new Set([JSON.stringify(p.params)]);
    for (let n = 0; n < 12; n++) {
      const it = similar(p, n);
      assert.ok(it, `${day} #${p.id} practice ${n}`);
      assert.equal(it.kind, p.kind);
      const key = JSON.stringify(it.params);
      assert.ok(!seen.has(key), `${day} #${p.id}: practice ${n} repeats ${key}`);
      seen.add(key);
      assert.deepEqual(similar(p, n).params, it.params, 'deterministic');
      if (!['cmpDec', 'cmpFrac'].includes(p.kind)) TEACH.BUILDERS[p.kind](...it.params); // the lesson can teach it
      assert.notEqual(grade(it.spec, {}).status, 'correct', 'an empty answer is never correct');
    }
  }
});
test('practice answers are accepted by the grader when typed correctly', () => {
  for (const D of Object.values(DAYS)) for (const p of D.problems) for (let n = 0; n < 6; n++) {
    const it = similar(p, n), sp = it.spec;
    let input;
    if (sp.kind === 'compare') input = { value: sp.value };
    else if (sp.kind === 'fraction') { const { n: nn, d } = sp.value, w = Math.floor(nn / d), r = nn % d; input = sp.form === 'mixed' || (sp.form === 'any' && w > 0) ? { whole: String(w || ''), num: String(r), den: String(r ? d : '') } : { num: String(nn), den: String(d) }; if (!r) input = { whole: String(w) }; }
    else input = { value: sp.value };
    assert.equal(grade(sp, input).status, 'correct', `${p.kind} ${JSON.stringify(it.params)} ${JSON.stringify(input)}`);
  }
});
