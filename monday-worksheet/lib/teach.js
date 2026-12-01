// One "plan" per skill: ordered steps (what to do + why it works) and a visual for each stage.
// The Learn page builds plans from example numbers; the homework help builds the same plans from the
// homework numbers. So the explanation a student sees on Learn matches the help beside the problem.
import * as M from './mathlib.js';
import * as V from './visuals.js';
import { partName, partNameOne } from './richtext.js';

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sym2word = { '<': 'less than', '>': 'greater than', '=': 'equal to' };

/* 1 ─ greatest common factor */
export function gcfPlan(a, b) {
  const g = M.gcd(a, b), common = M.factors(a).filter((x) => M.factors(b).includes(x));
  return {
    kind: 'gcf', hintCount: 4, last: 5,
    answerText: `The greatest common factor of ${a} and ${b} is ${g}.`,
    steps: [
      { title: `List the factor pairs of ${a}`, text: `A [[factor]] pair is two numbers that multiply to make ${a}. Start with 1 × ${a}, then try 2, 3, 4 and so on.`, why: `Every factor of ${a} belongs to a pair, so listing pairs makes sure you do not miss one.` },
      { title: `List the factor pairs of ${b}`, text: `Do the same for ${b}: find every pair of numbers that multiplies to make ${b}.`, why: `We need the factors of both numbers, because we are looking for factors they share.` },
      { title: 'Write the factors in order', text: 'Put the factors from the pairs in a list for each number, smallest to largest.', why: 'Two lists in order make it easy to spot which numbers are in both.' },
      { title: 'Find the common factors', text: `The numbers in both lists are the [[common factor|common factors]]: ${common.join(', ')}.`, why: 'A common factor divides both numbers with nothing left over.' },
      { title: 'Pick the greatest one', text: `The biggest number in both lists is ${g}. So the [[greatest common factor]] is ${g}.`, why: `Check: ${a} ÷ ${g} = ${a / g} and ${b} ÷ ${g} = ${b / g}. Both come out even, and no bigger number works for both.` }
    ],
    visual: (k) => V.factorLists(a, b, k)
  };
}

/* 2 ─ multiplying decimals */
export function decMulPlan(x, y) {
  const A = M.parseDec(x), B = M.parseDec(y), P = A.places + B.places, prod = A.n * B.n, ans = M.mulDecStr(x, y);
  const rx = Math.floor((2 * A.n + 10 ** A.places) / (2 * 10 ** A.places)), est = M.mulDecStr(String(rx), y);
  const w = Math.max(x.length, y.length, 5);
  return {
    kind: 'decMul', hintCount: 3, last: 7, answer: ans,
    answerText: `${x} × ${y} = ${ans}`,
    steps: [
      { title: 'Look at the place value', text: `Count the [[decimal places]] in each number: ${x} has ${A.places} and ${y} has ${B.places}.`, why: 'The decimal places tell us where the decimal point will go at the end.' },
      { title: 'Set up as whole numbers', text: `Ignore the decimal points for now. Multiply ${A.n} × ${B.n} like whole numbers.`, why: `${x} is ${A.n} ${['', 'tenths', 'hundredths', 'thousandths'][A.places] || 'parts'} and ${y} is ${B.n} ${['', 'tenths', 'hundredths', 'thousandths'][B.places] || 'parts'}. First count the pieces, then decide how big the pieces are.` },
      { title: 'Multiply by each digit', text: `Multiply ${A.n} by each digit of ${B.n}, one row at a time. Write each row under the line.`, why: 'Each row is one small multiplication. Doing them one at a time keeps the work easy.' },
      { title: 'Add the rows', text: `Add the rows to get the whole-number [[product]]: ${A.n} × ${B.n} = ${prod}.`, why: 'Adding the rows gives the whole-number product. The decimal point comes later.' },
      { title: 'Count the decimal places', text: `${A.places} + ${B.places} = ${P}, so the answer needs ${P} decimal places.`, why: 'Multiplying makes the pieces smaller (tenths times hundredths gives thousandths), so the number of decimal places adds up.' },
      { title: 'Place the decimal point', text: `Start at the right end of ${prod}. Move left ${P} places and put the decimal point there: ${ans}.`, why: `The ${P} places show the size of the pieces. If there are not enough digits, write zeros in front.` },
      { title: 'Check with an estimate', text: `${x} is close to ${rx}, and ${rx} × ${y} = ${est}. Our answer ${ans} is close to ${est}, so it makes sense.`, why: 'An estimate catches decimal-point mistakes. An answer ten times too big or too small would not be close.' }
    ],
    visual: (k) => {
      if (k === 1) return V.pvChart([x, y]);
      if (k === 2) return V.columnMult(A.n, B.n, false);
      if (k === 3) return V.columnMult(A.n, B.n, 'rows');
      if (k === 4) return V.columnMult(A.n, B.n, true);
      if (k === 5) return V.calc([`${x.padEnd(w)}  → ${plural(A.places, 'decimal place')}`, `${y.padEnd(w)}  → ${plural(B.places, 'decimal place')}`, '─'.repeat(w + 22), `${'total'.padEnd(w)}  → ${plural(P, 'decimal place')}`, '', `${prod}  → count ${P} from the right`], `${x} has ${A.places} decimal places, ${y} has ${B.places}, total ${P}`);
      if (k === 6) return V.pvChart([ans]) + V.callout(`${x} × ${y} = ${ans}`);
      return V.calc([`${x} is about ${rx}`, `${rx} × ${y} = ${est}`, `${ans} is close to ${est}  ✓`], `estimate: ${rx} times ${y} is ${est}`) + V.callout(`${x} × ${y} = ${ans}`);
    }
  };
}

/* 3 ─ simplifying a fraction */
export function simplifyPlan(n, d) {
  const g = M.gcd(n, d), n2 = n / g, d2 = d / g;
  return {
    kind: 'simplify', hintCount: 2, last: 5, answer: `${n2}/${d2}`,
    answerText: `{${n}/${d}} simplified is {${n2}/${d2}}.`,
    steps: [
      { title: 'Picture the fraction', text: `{${n}/${d}} means ${n} out of ${d} equal parts. Here is ${n} of ${d} parts shaded.`, why: 'A bar lets us see the amount, so we can check that it stays the same.' },
      { title: 'Find the greatest common factor', text: `The [[greatest common factor]] of ${n} and ${d} is ${g}. So we can group the parts in sets of ${g}. Next, try dividing the top and the bottom by ${g}.`, why: `${g} is the biggest number that divides both the top and the bottom evenly, so it makes the biggest groups.` },
      { title: 'Join each group into one bigger part', text: `Each group of ${g} small parts becomes 1 bigger part. Now the bar has ${d2} parts and ${n2} are shaded.`, why: 'Joining parts does not change how much is shaded. Both bars are the same length, so it is the same amount.' },
      { title: `Divide the top and the bottom by ${g}`, text: `${n} ÷ ${g} = ${n2} and ${d} ÷ ${g} = ${d2}. So {${n}/${d}} = {${n2}/${d2}}.`, why: 'Dividing the top and the bottom by the same number makes [[equivalent fractions]]: the fraction names the same amount.' },
      { title: 'Check that it is in simplest form', text: `${n2} and ${d2} share no factor except 1, so {${n2}/${d2}} is in [[simplest form]].`, why: 'If they still shared a factor, you could group the parts again.' }
    ],
    visual: (k) => V.simplifyVisual(n, d, k)
  };
}

/* 4 ─ improper fraction to mixed number */
export function improperPlan(n, d) {
  const { whole, num: rem } = M.mixedOf(n, d);
  return {
    kind: 'improper', hintCount: 2, last: 5, answer: `${whole} ${rem}/${d}`,
    answerText: `{${n}/${d}} = {${whole} ${rem}/${d}}`,
    steps: [
      { title: 'Picture the pieces', text: `{${n}/${d}} means ${n} pieces, and each piece is {1/${d}} of a whole.`, why: 'The top number counts the pieces. The bottom number tells how big each piece is.' },
      { title: `Make groups of ${d}`, text: `${d} pieces of {1/${d}} make 1 whole. Put every ${d} pieces into a box.`, why: `{${d}/${d}} is exactly 1 whole, so each full box is one whole.` },
      { title: 'Count the wholes and the leftovers', text: `There ${whole === 1 ? 'is' : 'are'} ${plural(whole, 'full box')}, so ${plural(whole, 'whole')}. There ${rem === 1 ? 'is' : 'are'} ${plural(rem, 'piece')} left over.`, why: `The leftover pieces are not enough to make another whole, so they stay as a fraction.` },
      { title: 'Write the mixed number', text: `${n} ÷ ${d} = ${whole} remainder ${rem}. The [[quotient]] is the whole number and the remainder is the new top: {${whole} ${rem}/${d}}.`, why: `The whole number counts the full boxes. The fraction counts the leftover pieces, which are still {1/${d}} each, so the bottom number stays ${d}.` },
      { title: 'Check by changing it back', text: `${whole} × ${d} + ${rem} = ${whole * d} + ${rem} = ${n}. So {${whole} ${rem}/${d}} = {${n}/${d}}.`, why: `Each whole holds ${d} pieces, so wholes × ${d} plus the leftovers gets back to all ${n} pieces.` }
    ],
    visual: (k) => V.improperVisual(n, d, k) + (k === 5 ? V.callout(`{${n}/${d}} = {${whole} ${rem}/${d}}`) : '')
  };
}

/* 5 ─ dividing decimals */
export function decDivPlan(x, y) {
  const r = M.divDecWhole(x, y), { A, B, q, scale } = r, unit = ['', 'tenth', 'hundredth', 'thousandth'][String(scale).length - 1] || 'part';
  const check = M.mulDecStr(String(q), y);
  return {
    kind: 'decDiv', hintCount: 3, last: 5, answer: String(q),
    answerText: `${x} ÷ ${y} = ${q}`,
    steps: [
      { title: `Picture ${x}`, text: `Each small square is one ${unit}. ${x} is ${A} squares.`, why: 'Dividing asks: how many equal groups fit? First we look at the amount we are dividing.' },
      { title: `Make equal groups of ${y}`, text: `${y} is ${B} squares. Put the ${A} squares into equal groups of ${B}. How many groups fit? Count them.`, why: 'Division finds how many groups of the [[divisor]] fit into the [[dividend]]. The answer is the [[quotient]].' },
      { title: 'Scale both numbers by the same amount', text: `Multiply both ${x} and ${y} by ${scale}. Now they are whole numbers: ${A} ÷ ${B}. The groups look exactly the same.`, why: `Making the total and the group size ${scale} times bigger keeps the number of groups the same. Think: 6 ÷ 2 = 3 and 60 ÷ 20 = 3.` },
      { title: 'Divide the whole numbers', text: `${A} ÷ ${B} = ${q}. So ${x} ÷ ${y} = ${q}.`, why: 'Scaling does not change the quotient, so the whole-number answer is the answer to the decimal problem.' },
      { title: 'Check by multiplying', text: `${q} × ${y} = ${check}, and that is ${x}. It checks out.`, why: 'Multiplying undoes dividing: number of groups × size of each group = the total.' }
    ],
    visual: (k) => {
      if (k === 1) return V.groupsVisual(A, B, 1);
      let h = V.groupsVisual(A, B, 2, k >= 4);
      if (k >= 3) h += V.calc([`${x} ÷ ${y}`, `   ↓ × ${scale}   ↓ × ${scale}`, `${A} ÷ ${B}`], `${x} divided by ${y} becomes ${A} divided by ${B} after multiplying both by ${scale}`);
      if (k >= 4) h += V.callout(`${A} ÷ ${B} = ${q}, so ${x} ÷ ${y} = ${q}`);
      if (k >= 5) h += V.calc([`${q} × ${y} = ${check}  ✓`], `${q} times ${y} equals ${check}`);
      return h;
    }
  };
}

/* 6 ─ comparing decimals */
export function cmpDecPlan(x, y) {
  const info = V.cmpDecInfo(x, y), sym = M.cmpDecStr(x, y);
  const same = info.names.slice(0, Math.max(info.first, 0)), diffName = info.names[info.first];
  return {
    kind: 'cmpDec', hintCount: 3, last: 4, answer: sym,
    answerText: `${x} ${sym} ${y}`,
    steps: [
      { title: 'Line up the decimal points', text: `Write both numbers in a place-value chart with the decimal points lined up.${info.zerosAdded ? ' Add a zero at the end of the shorter number so both have the same places. That does not change its value.' : ''}`, why: 'Digits in the same column have the same [[place value]], so we can compare them fairly.' },
      { title: 'Compare from the left', text: same.length ? `Start at the biggest place. The ${same.join(' and ').toLowerCase()} digit${same.length > 1 ? 's match' : ' matches'}, so keep moving right.` : `Start at the biggest place: the ${info.names[0].toLowerCase()} place. These digits are already different.`, why: 'The biggest places matter most, so we check them first.' },
      { title: 'Find the first different digit', text: `In the ${diffName.toLowerCase()} place, ${x} has ${info.da} and ${y} has ${info.db}. This is the first place that is different.`, why: 'Once two digits differ, the places to the right cannot change which number is greater.' },
      { title: 'Decide which is greater', text: `${info.da} ${info.da < info.db ? '<' : '>'} ${info.db}, so ${x} is ${sym2word[sym]} ${y}: ${x} ${sym} ${y}.`, why: 'The number with the greater digit in that place is the greater number.' }
    ],
    visual: (k) => V.cmpDecVisual(x, y, k) + (k === 4 ? V.callout(`${x} ${sym} ${y}`) : '')
  };
}

/* 7 ─ comparing fractions */
export function cmpFracPlan(a, b, c, d) {
  const L = M.lcm(b, d), a2 = (a * L) / b, c2 = (c * L) / d, sym = a2 < c2 ? '<' : a2 > c2 ? '>' : '=';
  const split = (den, who) => (den === L ? `The ${who} bar already has ${L} parts.` : `In the ${who} bar, each {1/${den}} splits into ${L / den} equal parts.`);
  return {
    kind: 'cmpFrac', hintCount: 3, last: 5, answer: sym,
    answerText: `{${a}/${b}} ${sym} {${c}/${d}}`,
    steps: [
      { title: 'Draw both fractions as bars', text: `Draw {${a}/${b}} and {${c}/${d}} as bars of the same length.`, why: 'To compare fairly, both fractions must be pieces of the same-size whole.' },
      { title: 'Notice the parts are different sizes', text: `{${a}/${b}} has ${b} parts in the whole, and {${c}/${d}} has ${d}. The parts are not the same size, so we cannot just count the shaded parts.`, why: `${cap(partName(b))} and ${cap(partName(d))} are different sizes. It is like comparing 3 big slices with 4 small slices.` },
      { title: `Cut both bars into ${L} equal parts`, text: `${L} is a [[common denominator]]: ${b} and ${d} both fit evenly into it. ${split(b, 'first')} ${split(d, 'second')}`, why: 'Cutting every part into smaller equal parts does not change how much is shaded. It only makes the pieces match.' },
      { title: 'Rename each fraction', text: `{${a}/${b}} = {${a2}/${L}} because ${a} × ${L / b} = ${a2}. {${c}/${d}} = {${c2}/${L}} because ${c} × ${L / d} = ${c2}.`, why: 'Multiplying the top and the bottom by the same number makes [[equivalent fractions]]: the same amount with smaller pieces.' },
      { title: 'Compare the shaded parts', text: `The parts are now the same size, so compare the counts: ${a2} ${sym} ${c2}. So {${a}/${b}} ${sym} {${c}/${d}}.`, why: 'When the pieces are the same size, the fraction with more shaded pieces is greater. This is how we [[compare]] fractions.' }
    ],
    visual: (k) => V.cmpFracVisual(a, b, c, d, k) + (k === 5 ? V.callout(`{${a}/${b}} ${sym} {${c}/${d}}`) : '')
  };
}

/* 8 ─ adding fractions with unlike denominators */
export function addFracPlan(a, b, c, d) {
  const L = M.lcm(b, d), a2 = (a * L) / b, c2 = (c * L) / d, S = a2 + c2, whole = Math.floor(S / L), rem = S % L, wholes = Math.ceil(S / L);
  const split = (den, who) => (den === L ? `The ${who} whole is already cut into ${partName(L)}.` : `Each ${partNameOne(den)} in the ${who} whole splits into ${L / den} ${partName(L)}.`);
  const rs = M.ratNorm(rem, L);
  let final, step6, finalText;
  if (S > L && rem > 0) {
    const simp = rs.d !== L ? ` Then simplify {${rem}/${L}} to {${rs.n}/${rs.d}}, so the answer is {${whole} ${rs.n}/${rs.d}}.` : '';
    step6 = { title: 'Regroup into a mixed number', text: `{${S}/${L}} is an [[improper fraction]]. ${L} ${partName(L)} fill 1 whole, so ${S} ${partName(L)} is ${plural(whole, 'whole')} and ${rem} ${partName(L)} left over: {${S}/${L}} = {${whole} ${rem}/${L}}.${simp}`, why: `A [[mixed number]] shows the full wholes first, then the leftover pieces. We trade every group of ${L} ${partName(L)} for 1 whole.` };
    final = `${whole} ${rs.n}/${rs.d}`; finalText = `{${a}/${b}} + {${c}/${d}} = {${S}/${L}} = {${whole} ${rs.n}/${rs.d}}`;
  } else if (S >= L) {
    step6 = { title: 'Regroup into whole numbers', text: `${L} ${partName(L)} fill 1 whole, so {${S}/${L}} = ${whole}.`, why: `We trade every group of ${L} ${partName(L)} for 1 whole. Nothing is left over.` };
    final = String(whole); finalText = `{${a}/${b}} + {${c}/${d}} = {${S}/${L}} = ${whole}`;
  } else if (rs.d !== L) {
    step6 = { title: 'Simplify if you can', text: `{${S}/${L}} can be simplified: divide the top and the bottom by ${L / rs.d} to get {${rs.n}/${rs.d}}.`, why: 'The amount stays the same; the fraction just uses bigger pieces.' };
    final = `${rs.n}/${rs.d}`; finalText = `{${a}/${b}} + {${c}/${d}} = {${S}/${L}} = {${rs.n}/${rs.d}}`;
  } else {
    step6 = { title: 'Check that it is in simplest form', text: `${S} and ${L} share no factor except 1, so {${S}/${L}} cannot be simplified.`, why: 'If they shared a factor, you could group the pieces into bigger ones.' };
    final = `${S}/${L}`; finalText = `{${a}/${b}} + {${c}/${d}} = {${S}/${L}}`;
  }
  return {
    kind: 'addFrac', hintCount: 4, last: 6, answer: final, answerText: finalText,
    steps: [
      { title: 'Show each fraction on its own whole', text: `Draw one whole for {${a}/${b}} and one whole for {${c}/${d}}. The two wholes are the same size.`, why: 'We can only add amounts that are measured against same-size wholes.' },
      { title: 'Notice the parts are different sizes', text: `The first whole is cut into ${b} equal parts and the second into ${d}. ${cap(partName(b))} and ${cap(partName(d))} are different sizes, so we cannot add them yet.`, why: `You can only add pieces that are the same size, like 3 apples + 2 apples. 1 ${partNameOne(b)} + 1 ${partNameOne(d)} is not 2 of anything.` },
      { title: `Cut both wholes into ${L} equal parts`, text: `${L} is a [[common denominator]]. ${split(b, 'first')} ${split(d, 'second')}`, why: 'Cutting every part into smaller equal parts does not change how much is shaded. It makes the pieces match.' },
      { title: 'Rename each fraction', text: `{${a}/${b}} = {${a2}/${L}} because ${a} × ${L / b} = ${a2}. {${c}/${d}} = {${c2}/${L}} because ${c} × ${L / d} = ${c2}.`, why: `${b === L ? '' : `Each ${partNameOne(b)} is ${L / b} ${partName(L)}, so ${a} ${partName(b)} is ${a} × ${L / b} = ${a2} ${partName(L)}. `}Same amount, smaller pieces: the shaded part did not change.` },
      { title: 'Combine the shaded parts', text: `Now every part is the same size, so we can add the shaded parts: ${a2} + ${c2} = ${S} ${partName(L)}. That is {${S}/${L}}${wholes > 1 ? `, which needs ${wholes} wholes` : ''}.`, why: `Same-size pieces can be added. The size of the piece stays the same; only the count changes: ${a2} ${partName(L)} + ${c2} ${partName(L)} = ${S} ${partName(L)}. The [[sum]] is {${S}/${L}}.` },
      step6
    ],
    visual: (k) => V.addFracVisual(a, b, c, d, k) + (k === 6 ? V.callout(finalText) : '')
  };
}

export const BUILDERS = { gcf: gcfPlan, decMul: decMulPlan, simplify: simplifyPlan, improper: improperPlan, decDiv: decDivPlan, cmpDec: cmpDecPlan, cmpFrac: cmpFracPlan, addFrac: addFracPlan };
