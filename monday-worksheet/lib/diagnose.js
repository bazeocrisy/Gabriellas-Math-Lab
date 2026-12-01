// "Why was my answer wrong?": explains the likely mistake from the student's own answer, and gives a check she
// can do herself. It never states the correct answer outright; it points at the step in the plan to look at.
import * as M from './mathlib.js';
import { readFraction } from './grade.js';

const tok = (w, n, d) => (n === 0 || n === undefined ? String(w) : w ? `{${w} ${n}/${d}}` : `{${n}/${d}}`);
const dec2 = (n, d) => M.decStr(Math.round((n * 100) / d), 2);          // about-values for estimating (2 places)
const around = (v) => M.trimDec(v);
const sizeWord = (hers, target) => (M.ratCmp(hers, target) > 0 ? 'too big' : 'too small');

/** { answer, what: [text], check: text|null, step: RegExp|null } */
export function diagnose(p, input) {
  const k = p.kind, q = p.params;
  if (k === 'cmpDec' || k === 'cmpFrac') return diagCompare(p, input);
  if (p.spec.kind === 'number') return diagNumber(p, input, k, q);
  return diagFraction(p, input, k, q);
}

function diagNumber(p, input, k, q) {
  const raw = String(input.value ?? '').trim(), pr = M.parseDec(raw), t = p.spec.value;
  const base = { answer: raw };
  if (!pr) return { ...base, what: ['That is not a number the checker can read. Use digits and one decimal point.'], check: null, step: null };
  const sameDigits = M.sigDigits(raw) === M.sigDigits(t);
  if (k === 'gcf') {
    const [a, b] = q, v = pr.n;
    if (pr.places || v === 0) return { ...base, what: ['A greatest common factor is a whole number bigger than 0.'], check: null, step: /factor pairs/i };
    const fa = a % v === 0, fb = b % v === 0;
    if (!fa || !fb) return { ...base, what: [`${v} is not a factor of ${!fa && !fb ? `${a} or ${b}` : !fa ? a : b}. A factor divides the number with nothing left over.`], check: `${!fa ? a : b} ÷ ${v} leaves a remainder, so ${v} cannot be a common factor.`, step: /factor pairs/i };
    return { ...base, what: [`${v} divides both ${a} and ${b}, so it is a common factor. But it is not the greatest one: a bigger number also divides both.`], check: `Try the factor pairs again and look for a bigger number that appears in both lists.`, step: /common factors/i };
  }
  if (k === 'decMul') {
    const [x, y] = q, A = M.parseDec(x), B = M.parseDec(y), P = A.places + B.places;
    if (sameDigits) return { ...base, what: [`Your digits are right, but the decimal point is in the wrong place. ${x} has ${A.places} decimal ${A.places === 1 ? 'place' : 'places'} and ${y} has ${B.places}, so the answer needs ${P} decimal places.`], check: `Count ${P} places in from the right end of the whole-number product ${A.n} × ${B.n}.`, step: /place value|decimal places|place the decimal/i };
    const rx = Math.round(A.n / 10 ** A.places), ry = Math.round(B.n / 10 ** B.places), est = rx * ry;
    const hers = M.decToRat(pr), em = M.decToRat({ n: est, places: 0 });
    const far = M.ratCmp(hers, M.ratNorm(em.n, em.d * 2)) < 0 || M.ratCmp(hers, M.ratNorm(em.n * 2, em.d)) > 0;
    return { ...base, what: far ? [`Your answer is ${sizeWord(hers, M.decToRat(M.parseDec(t)))}. Estimate first: ${x} is about ${rx} and ${y} is about ${ry}, so the product should be near ${est}.`] : [`Your answer is the right size, so check the digits. Multiply ${A.n} × ${B.n} again as whole numbers, one row at a time.`], check: `Estimate: ${rx} × ${ry} = ${est}. Is ${raw} close to ${est}?`, step: /rows|whole numbers|multiply by each digit/i };
  }
  if (k === 'decDiv' || k === 'decDivLong') {
    const [x, y] = q, back = M.mulDecStr(raw, y);
    if (sameDigits) return { ...base, what: ['Your digits are right, but the decimal point is in the wrong place.', 'After you move both decimal points, the point in the answer goes straight above the point in the dividend.'], check: `${raw} × ${y} = ${back}, but it should be ${x}.`, step: /decimal point|move both/i };
    return { ...base, what: [`Check by multiplying: dividing and multiplying undo each other. ${raw} × ${y} = ${back}, but it should come back to ${x}, so the quotient is not right yet.`], check: `${raw} × ${y} = ${back}  (should be ${x})`, step: /long division|divide/i };
  }
  return { ...base, what: ['That answer does not match. Check each step again.'], check: null, step: null };
}

function diagFraction(p, input, k, q) {
  const r = readFraction(input);
  if (!r.ok) return { answer: '', what: [r.msg], check: null, step: null };
  const hers = r.value, t = p.spec.value, ans = tok(r.w, r.hasFrac ? r.n : 0, r.d);
  const base = { answer: ans };
  if (k === 'simplify') {
    const [n, d] = q;
    if (M.ratEq(hers, t)) {
      const g = M.gcd(r.n, r.d);
      return { ...base, what: [`You found the right amount, but ${tok(0, r.n, r.d)} is not in simplest form yet: ${r.n} and ${r.d} can both still be divided by ${g}.`], check: `Simplest form means the top and the bottom share no factor except 1.`, step: /greatest common factor|simplify/i };
    }
    if (r.n === n && r.d === d) return { ...base, what: ['That is the fraction you started with. Divide the top and the bottom by the same number to make it simpler.'], check: null, step: /greatest common factor/i };
    const same = M.ratEq(hers, M.ratNorm(n, d));
    return { ...base, what: same ? ['This fraction names the same amount, but it is not in simplest form yet.'] : [`${tok(0, r.n, r.d)} is not the same amount as ${tok(0, n, d)}. Whatever you divide the top by, you must divide the bottom by the same number.`], check: same ? null : `Check: ${n} × ${r.d} = ${n * r.d} and ${d} × ${r.n} = ${d * r.n}. Same amount fractions give the same number both ways.`, step: /greatest common factor/i };
  }
  if (k === 'improper') {
    const [n, d] = q;
    const back = r.w * d + (r.hasFrac ? r.n : 0);
    if (r.hasFrac && r.d !== d) return { ...base, what: [`The bottom number should stay ${d}. Only the top changes when you regroup into wholes.`], check: `Check: wholes × ${d} + leftover must make ${n}.`, step: /groups|wholes/i };
    return { ...base, what: [`Check it by turning it back: ${r.w} × ${d} + ${r.hasFrac ? r.n : 0} = ${back}, but the original top number is ${n}. So this mixed number is not the same amount.`], check: `How many full groups of ${d} fit into ${n}? What is left over?`, step: /groups|wholes|pieces/i };
  }
  // add / subtract fractions and mixed numbers: estimate with decimals, then look for the usual slips
  const sub = k === 'subFrac' || k === 'subMixed', mixed = k === 'addMixed' || k === 'subMixed';
  let items, labels;
  if (mixed) { const [w1, n1, d1, w2, n2, d2] = q; items = [{ n: w1 * d1 + n1, d: d1 }, { n: w2 * d2 + n2, d: d2 }]; labels = [tok(w1, n1, d1), tok(w2, n2, d2)]; }
  else { const [a, b, c, d] = q; items = [{ n: a, d: b }, { n: c, d }]; labels = [tok(0, a, b), tok(0, c, d)]; }
  const e1 = dec2(items[0].n, items[0].d), e2 = dec2(items[1].n, items[1].d), eh = dec2(hers.n, hers.d), et = dec2(t.n, t.d);
  const what = [];
  const raw = readFraction(input);
  if (!mixed && !sub && M.ratEq(hers, M.ratNorm(items[0].n + items[1].n, items[0].d + items[1].d))) what.push('It looks like you added the tops and also added the bottoms. The parts are different sizes, so first rename both fractions with the same denominator. Then add only the tops.');
  else if (!mixed && sub && items[0].d !== items[1].d && M.ratEq(hers, M.ratNorm(items[0].n - items[1].n, items[0].d - items[1].d))) what.push('It looks like you subtracted the tops and also subtracted the bottoms. The parts are different sizes, so first rename both fractions with the same denominator. Then subtract only the tops.');
  else what.push(`Your answer is ${sizeWord(hers, t)}. Estimate with decimals: ${labels[0]} is about ${e1} and ${labels[1]} is about ${e2}, so ${sub ? 'the difference' : 'the sum'} should be about ${sub ? M.decStr(Math.round((Number(e1.replace('.', '')) - Number(e2.replace('.', '')))), 2) : M.decStr(Number(e1.replace('.', '')) + Number(e2.replace('.', '')), 2)}. Yours is about ${eh}.`);
  if (mixed && sub) what.push('If the top fraction is too small to take the second fraction away, trade 1 whole for equal parts first (regroup), then subtract.');
  if (mixed && !sub) what.push('If the fractions together make 1 whole or more, trade them for wholes and add those to the whole numbers.');
  void raw; void et;
  return { ...base, what, check: `Estimate: about ${e1} ${sub ? '−' : '+'} about ${e2}. Is your answer close?`, step: /common denominator|rename/i };
}

function diagCompare(p, input) {
  const v = input.value, q = p.params, k = p.kind;
  if (k === 'cmpDec') {
    const [x, y] = q, A = M.parseDec(x), B = M.parseDec(y), m = Math.max(A.places, B.places);
    const sx = M.decStr(A.n * 10 ** (m - A.places), m), sy = M.decStr(B.n * 10 ** (m - B.places), m);
    const names = ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
    const ix = sx.replace('.', ''), iy = sy.replace('.', ''), ip = sx.indexOf('.') === -1 ? sx.length : sx.indexOf('.');
    let i = 0; while (i < ix.length && ix[i] === iy[i]) i++;
    if (i >= ix.length) return { answer: v, what: [`Line up the decimal points: ${sx} and ${sy}. Every digit matches, so look again at what you picked.`], check: `${sx} and ${sy}`, step: /line up/i };
    const place = i < ip ? names[ip - 1 - i] || 'a place left of the ones' : names[i - ip + 1];
    return { answer: v, what: [`Line up the decimal points and compare from the left: ${sx} and ${sy}. They first differ in the ${place} place: ${ix[i]} and ${iy[i]}.`, `Which digit is bigger there? That number is the greater number. Then choose the symbol whose small end points to the smaller number.`], check: `Longer does not mean bigger: only the first place that is different decides.`, step: /first different|compare from the left/i };
  }
  const [a, b, c, d] = q, L = M.lcm(b, d), a2 = (a * L) / b, c2 = (c * L) / d;
  return { answer: v, what: [`The pieces are different sizes, so you cannot compare the tops yet. Rename both fractions with a common denominator: ${tok(0, a, b)} = ${tok(0, a2, L)} and ${tok(0, c, d)} = ${tok(0, c2, L)}.`, `Now the pieces match. Compare ${a2} and ${c2}: which is more pieces? Pick the symbol whose small end points to the smaller fraction.`], check: `A bigger bottom number does not make a bigger fraction. Compare after the pieces are the same size.`, step: /common denominator|rename|same|cut/i };
}
