// Checking answers. Equivalent answers are accepted where that is fair, and the student is guided toward
// the form the problem asks for. Nothing here uses floating point.
import * as M from './mathlib.js';

const isInt = (s) => /^\d+$/.test(s);
const neatToken = (r) => { const m = M.mixedOf(r.n, r.d); return m.num === 0 ? String(m.whole) : m.whole ? `{${m.whole} ${m.num}/${r.d}}` : `{${m.num}/${r.d}}`; };

/** Result: { status: 'correct'|'almost'|'wrong'|'empty'|'invalid', msg }  (msg uses the richtext markup) */
export function grade(spec, input) {
  if (spec.kind === 'number') return gradeNumber(spec, input || {});
  if (spec.kind === 'fraction') return gradeFraction(spec, input || {});
  if (spec.kind === 'compare') return gradeCompare(spec, input || {});
  throw new Error('Unknown answer kind ' + spec.kind);
}

function gradeNumber(spec, input) {
  const raw = String(input.value ?? '').trim();
  if (!raw) return { status: 'empty', msg: 'Type your answer in the box first.' };
  const p = M.parseDec(raw);
  if (!p) return { status: 'invalid', msg: 'Use only digits and one decimal point, like 12 or 0.5.' };
  const exp = M.parseDec(spec.value);
  if (M.ratEq(M.decToRat(p), M.decToRat(exp))) return { status: 'correct', msg: spec.okMsg || 'Correct! Great work.' };
  const custom = spec.mistakes && spec.mistakes(p, raw);
  if (custom) return { status: 'wrong', msg: custom };
  if (spec.placeMsg && M.sigDigits(raw) === M.sigDigits(spec.value)) return { status: 'wrong', msg: spec.placeMsg };
  return { status: 'wrong', msg: spec.generic || 'Not yet. Try again, or tap the ? for a hint.' };
}

export function readFraction(input) {
  const W = String(input.whole ?? '').trim(), N = String(input.num ?? '').trim(), D = String(input.den ?? '').trim();
  if (!W && !N && !D) return { status: 'empty', msg: 'Type your answer in the box first.' };
  if ((N || D) && !(N && D)) return { status: 'invalid', msg: 'Fill in both the top number and the bottom number of the fraction.' };
  if ((W && !isInt(W)) || (N && !isInt(N)) || (D && !isInt(D))) return { status: 'invalid', msg: 'Use whole numbers only in these boxes.' };
  if (D && Number(D) === 0) return { status: 'invalid', msg: 'The bottom number cannot be 0.' };
  const w = W ? Number(W) : 0, n = N ? Number(N) : 0, d = D ? Number(D) : 1;
  return { ok: true, w, n, d, hasFrac: !!N, value: M.ratNorm(w * d + n, d) };
}

function gradeFraction(spec, input) {
  const r = readFraction(input);
  if (!r.ok) return r;
  const { w, n, d, hasFrac, value } = r, target = spec.value;
  if (!M.ratEq(value, target)) {
    const custom = spec.mistakes && spec.mistakes(r);
    return { status: 'wrong', msg: custom || spec.generic || 'Not yet. Try again, or tap the ? for a hint.' };
  }
  const lowest = hasFrac ? M.gcd(n, d) === 1 : true;
  if (spec.form === 'simplest') {
    if (spec.original && n === spec.original.n && d === spec.original.d && !w) return { status: 'almost', msg: `That is the fraction you started with. Divide the top and the bottom by the same number to make it simpler.` };
    if (!lowest) return { status: 'almost', msg: `Right amount! But {${n}/${d}} can be simplified more: ${n} and ${d} can both still be divided by ${M.gcd(n, d)}.` };
    return { status: 'correct', msg: spec.okMsg || 'Correct! It is in simplest form.' };
  }
  if (spec.form === 'mixed') {
    if (!hasFrac || w === 0) return { status: 'almost', msg: `Right amount! But the problem asks for a mixed number: a whole number and a fraction together. ${spec.mixedHint || 'How many whole ones are in there?'}` };
    if (n >= d) return { status: 'almost', msg: `Right amount! But the fraction part should be less than 1. Regroup the extra pieces into more wholes.` };
    if (!lowest) return { status: 'almost', msg: `Right amount! The fraction part {${n}/${d}} can be simplified more.` };
    return { status: 'correct', msg: spec.okMsg || 'Correct! That is a mixed number.' };
  }
  // 'any': any equivalent form is correct; point out the neatest form when different.
  const tm = M.mixedOf(target.n, target.d), neat = !hasFrac ? true : (w === tm.whole && n === tm.num && d === target.d);
  if (neat) return { status: 'correct', msg: spec.okMsg || 'Correct! Great work.' };
  if (!hasFrac) return { status: 'correct', msg: 'Correct! Great work.' };
  const why = w === 0 && n >= d ? (n % d === 0 ? `${n}/${d} is exactly ${n / d} whole${n / d === 1 ? '' : 's'}` : `{${n}/${d}} is an improper fraction`) : (lowest ? 'there is another way to write it' : `{${n}/${d}} can be simplified`);
  return { status: 'correct', msg: `Correct! Your answer is the right amount. For the neatest answer, ${why}: write it as ${neatToken(target)}.` };
}

function gradeCompare(spec, input) {
  const v = input.value;
  if (!['<', '>', '='].includes(v)) return { status: 'empty', msg: 'Pick a symbol first: >, < or =.' };
  if (v === spec.value) return { status: 'correct', msg: spec.okMsg || 'Correct!' };
  const custom = spec.mistakes && spec.mistakes(v);
  return { status: 'wrong', msg: custom || 'Not yet. Try again, or tap the ? for a hint.' };
}
