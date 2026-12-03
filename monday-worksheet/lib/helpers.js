// All teaching content: the 8 skills (Learn page) and the 10 Monday problems (Homework page).
import * as M from './mathlib.js';
import * as T from './teach.js';
import { cmpDecInfo } from './visuals.js';

/* ------------------------------------------------------------ answer specs */
export function specFor(kind, p) {
  switch (kind) {
    case 'gcf': {
      const [a, b] = p, g = M.gcd(a, b);
      return { kind: 'number', value: String(g), okMsg: `Correct! The greatest common factor of ${a} and ${b} is ${g}.`,
        mistakes: (x) => {
          if (x.places) return 'A greatest common factor is a whole number.';
          const v = x.n;
          if (v === 0) return 'A factor cannot be 0. Try listing the factor pairs.';
          if (a % v === 0 && b % v === 0) return `${v} is a common factor of ${a} and ${b}, but it is not the greatest. Is there a bigger number that divides both?`;
          return `${v} does not divide both ${a} and ${b} evenly. Try listing the factor pairs of each number.`;
        } };
    }
    case 'decMul': {
      const [x, y] = p, A = M.parseDec(x), B = M.parseDec(y), P = A.places + B.places, ans = M.mulDecStr(x, y);
      return { kind: 'number', value: ans, okMsg: `Correct! ${x} × ${y} = ${ans}.`,
        placeMsg: `The digits are right! Now check the decimal point: ${x} has ${A.places} decimal place${A.places === 1 ? '' : 's'} and ${y} has ${B.places}, so the answer needs ${P} decimal places.`,
        generic: `Not yet. Multiply ${A.n} × ${B.n} as whole numbers first, then count the decimal places.` };
    }
    case 'simplify': {
      const [n, d] = p, g = M.gcd(n, d), n2 = n / g, d2 = d / g;
      return { kind: 'fraction', form: 'simplest', value: M.ratNorm(n, d), original: { n, d }, okMsg: `Correct! {${n}/${d}} simplifies to {${n2}/${d2}}.`,
        mistakes: (r) => (r.hasFrac && r.w === 0 && ((r.n === n2 && r.d === d) || (r.n === n && r.d === d2)) ? 'You changed only the top or only the bottom. Whatever you do to the top, do to the bottom too.' : null),
        generic: `Not yet. Divide the top and the bottom by the same number. What number goes into both ${n} and ${d}?` };
    }
    case 'improper': {
      const [n, d] = p, m = M.mixedOf(n, d);
      return { kind: 'fraction', form: 'mixed', value: M.ratNorm(n, d), mixedHint: `How many full groups of ${d} fit into ${n}?`, okMsg: `Correct! {${n}/${d}} = {${m.whole} ${m.num}/${d}}.`,
        mistakes: (r) => (r.hasFrac && r.d === d ? `${r.w} × ${d} + ${r.n} = ${r.w * d + r.n}, but it should be ${n}. How many full groups of ${d} fit into ${n}?` : null),
        generic: `Not yet. How many full groups of ${d} fit into ${n}? What is left over?` };
    }
    case 'decDiv': {
      const [x, y] = p, r = M.divDecWhole(x, y);
      return { kind: 'number', value: String(r.q), okMsg: `Correct! ${x} ÷ ${y} = ${r.q}.`,
        mistakes: (v, raw) => (M.sigDigits(raw) === M.sigDigits(String(r.q))
          ? `The digits are right. Check the size: multiply both numbers by ${r.scale} to get ${r.A} ÷ ${r.B}, a division of whole numbers.`
          : `Check by multiplying: ${raw} × ${y} = ${M.mulDecStr(raw, y)}, but it should equal ${x}.`) };
    }
    case 'cmpDec': {
      const [x, y] = p, sym = M.cmpDecStr(x, y);
      return { kind: 'compare', value: sym, okMsg: `Correct! ${x} ${sym} ${y}.`,
        mistakes: (v) => (v === '=' ? 'These numbers are not equal. Line up the decimal points and find the first place where the digits are different.' : 'Line up the decimal points and compare from the left. Which place is the first one that is different? Which digit is greater there?') };
    }
    case 'cmpFrac': {
      const [a, b, c, d] = p, L = M.lcm(b, d), sym = a * (L / b) < c * (L / d) ? '<' : a * (L / b) > c * (L / d) ? '>' : '=';
      return { kind: 'compare', value: sym, okMsg: `Correct! {${a}/${b}} ${sym} {${c}/${d}}.`,
        mistakes: (v) => (sym === '=' ? 'Careful: these fractions might name the same amount. Rename both with the same denominator and compare the tops.' : v === '=' ? 'Check again. Rename both fractions so they have the same denominator, then compare the tops.' : 'A bigger bottom number does not make a bigger fraction. Rename both fractions with the same denominator, then compare the tops.') };
    }
    case 'decDivLong': {
      const [x, y] = p, r = M.divDecLong(x, y);
      return { kind: 'number', value: r.q, okMsg: `Correct! ${x} ÷ ${y} = ${r.q}.`,
        mistakes: (v, raw) => (M.sigDigits(raw) === M.sigDigits(r.q)
          ? `The digits are right. Check the decimal point: after moving the points, you divide ${r.moved} by ${r.B}. Put the point in the answer straight above the point in ${r.moved}${r.pt ? '' : ' (there is none, so the answer is a whole number)'}.`
          : `Check by multiplying: ${raw} × ${y} = ${M.mulDecStr(raw, y)}, but it should equal ${x}.`) };
    }
    case 'subFrac': {
      const [a, b, c, d] = p, L = M.lcm(b, d), D = (a * L) / b - (c * L) / d;
      return { kind: 'fraction', form: 'any', value: M.ratNorm(D, L), okMsg: `Correct! {${a}/${b}} − {${c}/${d}} is right.`,
        mistakes: (r) => (b !== d && M.ratEq(r.value, M.ratNorm(a - c, b - d)) ? 'It looks like you subtracted the tops and also subtracted the bottoms. The parts are different sizes, so first rename the fractions so they have the same denominator. Then subtract only the tops.' : null),
        generic: 'Not yet. Rename both fractions so they have the same denominator, then subtract only the tops. Tap the ? if you want to see how.' };
    }
    case 'addMixed': {
      const [w1, n1, d1, w2, n2, d2] = p, tot = M.ratNorm((w1 * d1 + n1) * d2 + (w2 * d2 + n2) * d1, d1 * d2);
      return { kind: 'fraction', form: 'any', value: tot, okMsg: 'Correct! Great work with those mixed numbers.',
        generic: 'Not yet. Add the whole numbers, rename the fractions with a common denominator and add them. If the fraction part is 1 or more, regroup it into wholes. Tap the ? if you want to see how.' };
    }
    case 'subMixed': {
      const [w1, n1, d1, w2, n2, d2] = p, tot = M.ratNorm((w1 * d1 + n1) * d2 - (w2 * d2 + n2) * d1, d1 * d2);
      return { kind: 'fraction', form: 'any', value: tot, okMsg: 'Correct! Great work with those mixed numbers.',
        generic: 'Not yet. Rename the fractions with a common denominator. If the top fraction is too small, regroup 1 whole first. Then subtract the wholes and subtract the fractions. Tap the ? if you want to see how.' };
    }
    case 'addFrac': {
      const [a, b, c, d] = p, L = M.lcm(b, d), S = (a * L) / b + (c * L) / d;
      return { kind: 'fraction', form: 'any', value: M.ratNorm(S, L), okMsg: `Correct! {${a}/${b}} + {${c}/${d}} is right.`,
        mistakes: (r) => (M.ratEq(r.value, M.ratNorm(a + c, b + d)) ? 'It looks like you added the tops and also added the bottoms. The parts are different sizes, so first rename the fractions so they have the same denominator. Then add only the tops.' : null),
        generic: 'Not yet. Rename both fractions so they have the same denominator, then add only the tops. Tap the ? if you want to see how.' };
    }
  }
  throw new Error('Unknown kind ' + kind);
}

export const WIDGET = { gcf: 'number', decMul: 'number', decDiv: 'number', decDivLong: 'number', subFrac: 'fraction', addMixed: 'fraction', subMixed: 'fraction', simplify: 'fraction', improper: 'fraction', addFrac: 'fraction', cmpDec: 'compare', cmpFrac: 'compare' };

export const CORE_WHY = {
  gcf: 'Factors come in pairs that multiply to make the number. Two numbers can share factors, and the greatest one is the biggest piece that fits evenly into both.',
  decMul: 'A decimal is a whole number counted in tenths, hundredths or thousandths. So we multiply the whole numbers first, and the size of the pieces tells us where the decimal point goes.',
  simplify: 'Joining small parts into bigger ones changes the number of parts but not the amount that is shaded. Dividing the top and the bottom by the same number does exactly that.',
  improper: 'A whole is a full group of pieces. Counting how many full groups of the bottom number fit into the top number gives the wholes. The leftover pieces stay as a fraction.',
  decDiv: 'Division asks how many equal groups fit. If you make the total and the size of each group 10 or 100 times bigger together, the number of groups stays the same.',
  cmpDec: 'Places to the left are worth more than places to the right. So the first difference, going from left to right, decides which number is greater.',
  cmpFrac: 'You can only compare pieces that are the same size. Renaming with a common denominator makes the pieces match without changing either amount.',
  decDivLong: 'Division asks how many equal groups fit. If you make the total and the size of each group 10 or 100 times bigger together, the number of groups stays the same. Then long division finds the groups one digit at a time.',
  subFrac: 'You can only take away pieces that are the same size. Cutting each part into smaller equal parts does not change the amount. Once the pieces match, we simply count what is left.',
  addMixed: 'A mixed number is a whole number plus a fraction, so we can add the wholes and the fractions separately. When the fractions make a whole or more, we trade them for wholes.',
  subMixed: 'A mixed number is a whole number plus a fraction. We take the fractions away from the fractions and the wholes from the wholes. If the top fraction is too small, we trade 1 whole for equal parts so there is enough to take away.',
  addFrac: 'You can only add pieces that are the same size. Cutting each part into smaller equal parts does not change the amount. Once the pieces match, we simply count them.'
};

export function meaningFor(kind, p) {
  switch (kind) {
    case 'gcf': return `A [[factor]] of a number divides it with nothing left over. The [[greatest common factor]] of ${p[0]} and ${p[1]} is the biggest number that is a factor of both. So find the biggest number that divides both ${p[0]} and ${p[1]} evenly.`;
    case 'decMul': return `The [[product]] is the answer to a multiplication problem. Here you multiply two decimals: ${p[0]} × ${p[1]}. Your answer is also a decimal.`;
    case 'simplify': return `To [[simplify]] a fraction means to write it with smaller numbers so it names the same amount. You are finished when the top and the bottom share no factor except 1. That is called [[simplest form]].`;
    case 'improper': return `An [[improper fraction]] has a top number that is bigger than or equal to the bottom number, so it is one whole or more. A [[mixed number]] shows the same amount as a whole number and a fraction together, like {2 1/3}. Change {${p[0]}/${p[1]}} into a mixed number.`;
    case 'decDiv': return `The [[quotient]] is the answer to a division problem. ${p[0]} ÷ ${p[1]} asks: how many groups of ${p[1]} fit into ${p[0]}?`;
    case 'cmpDec': return `To [[compare]] two numbers means to decide which one is greater, which one is less, or whether they are equal. Use > for greater than, < for less than and = for equal. The small end of the symbol points to the smaller number.`;
    case 'cmpFrac': return `To [[compare]] two fractions means to decide which is greater, which is less, or whether they are equal. Use > for greater than, < for less than and = for equal. The small end of the symbol points to the smaller fraction.`;
    case 'decDivLong': return `The [[quotient]] is the answer to a division problem. ${p[0]} ÷ ${p[1]} asks: how many groups of ${p[1]} fit into ${p[0]}? The answer may be a decimal.`;
    case 'subFrac': return `The [[difference]] is the answer to a subtraction problem. You are taking {${p[2]}/${p[3]}} away from {${p[0]}/${p[1]}}. Their [[denominator|denominators]] are different, so the pieces are not the same size yet.`;
    case 'addMixed': return `The [[sum]] is the answer to an addition problem. You are adding two [[mixed number|mixed numbers]]: {${p[0]} ${p[1]}/${p[2]}} and {${p[3]} ${p[4]}/${p[5]}}. A mixed number is a whole number and a fraction together.`;
    case 'subMixed': return `The [[difference]] is the answer to a subtraction problem. You are taking {${p[3]} ${p[4]}/${p[5]}} away from {${p[0]} ${p[1]}/${p[2]}}. These are [[mixed number|mixed numbers]]: a whole number and a fraction together.`;
    case 'addFrac': return `The [[sum]] is the answer to an addition problem. You are adding two fractions, {${p[0]}/${p[1]}} and {${p[2]}/${p[3]}}. Their [[denominator|denominators]] are different, so the pieces are not the same size yet.`;
  }
}

/* ---- builders used by days.js ---- */
export const skill = (id, kind, name, mean, exTitle, exParams, tryPrompt, tryParams, tryDisplay) => ({
  id, kind, name, mean, exTitle, exParams, tryPrompt, tryParams, tryDisplay,
  plan: () => T.BUILDERS[kind](...exParams),
  trySpec: () => specFor(kind, tryParams)
});
export const prob = (id, skillId, kind, params, instr, display) => ({
  id, skill: skillId, kind, params, instr, display,
  widget: WIDGET[kind],
  meaning: meaningFor(kind, params),
  coreWhy: CORE_WHY[kind],
  spec: specFor(kind, params),
  plan: () => T.BUILDERS[kind](...params)
});
