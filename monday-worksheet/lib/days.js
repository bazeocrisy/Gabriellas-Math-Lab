// The four days of the weekly review (Monday–Thursday): the skills taught on each Learn page and the ten
// homework problems of each Homework page. Monday is exactly as first built; Tuesday–Thursday reuse the same
// teaching plans with their own numbers. The Learn examples never use the day's homework numbers.
import { skill, prob } from './helpers.js';

const MON_SKILLS = [
  skill('gcf', 'gcf', 'Greatest common factors',
    'A [[factor]] is a number that divides another number evenly, with nothing left over. The [[greatest common factor]] (GCF) of two numbers is the biggest factor that both numbers share. We use it to simplify fractions.',
    'Find the greatest common factor of 18 and 30.', [18, 30],
    'Find the [[greatest common factor]] of 16 and 40.', [16, 40], { text: '16 and 40' }),
  skill('decmul', 'decMul', 'Multiplying decimals',
    'To multiply decimals, multiply the numbers like whole numbers. Then put the decimal point back: count the [[decimal places]] in both numbers and add them. The [[product]] has that many decimal places.',
    'Find the product of 4.7 × 0.23.', ['4.7', '0.23'],
    'Find the [[product]].', ['3.6', '0.12'], { text: '3.6 × 0.12 =' }),
  skill('simplify', 'simplify', 'Simplifying fractions',
    'To [[simplify]] a fraction means to write it with smaller numbers without changing its amount. Divide the top and the bottom by the same number until they share no factor except 1.',
    'Simplify {8/12}.', [8, 12],
    '[[Simplify]] the fraction.', [9, 15], { text: '{9/15}' }),
  skill('improper', 'improper', 'Improper fractions to mixed numbers',
    'An [[improper fraction]] is one whole or more, so its top number is as big as or bigger than its bottom number. A [[mixed number]] shows the same amount as a whole number plus a fraction. To change one into the other, count how many full wholes fit.',
    'Change {17/5} to a mixed number.', [17, 5],
    'Change the improper fraction to a mixed number.', [11, 4], { text: '{11/4}' }),
  skill('decdiv', 'decDiv', 'Dividing decimals',
    'Dividing asks how many equal groups fit. The answer is the [[quotient]]. Multiply both numbers by 10, 100 or 1,000 so that neither has a decimal point. The quotient stays the same.',
    'Find the quotient of 0.36 ÷ 0.09.', ['0.36', '0.09'],
    'Find the [[quotient]].', ['0.56', '0.08'], { text: '0.56 ÷ 0.08 =' }),
  skill('cmpdec', 'cmpDec', 'Comparing decimals',
    'To [[compare]] decimals, line up the decimal points and look at the digits from the left. The first place where the digits are different tells you which number is greater.',
    'Compare 3.47 and 3.52.', ['3.47', '3.52'],
    '[[Compare]] using >, <, =.', ['5.36', '5.29'], { compare: ['5.36', '5.29'] }),
  skill('cmpfrac', 'cmpFrac', 'Comparing fractions',
    'To [[compare]] fractions, the pieces must be the same size. Rename both fractions with a [[common denominator]], then compare how many pieces each one has.',
    'Compare {2/3} and {3/5}.', [2, 3, 3, 5],
    '[[Compare]] using >, <, =.', [3, 8, 1, 2], { compare: ['{3/8}', '{1/2}'] }),
  skill('addfrac', 'addFrac', 'Adding fractions with different denominators',
    'You can only add pieces that are the same size. When the [[denominator|denominators]] are different, rename both fractions with a [[common denominator]]. Then add the tops. The answer is the [[sum]].',
    'Find the sum of {2/3} + {3/4}.', [2, 3, 3, 4],
    'Find the [[sum]].', [1, 2, 1, 3], { text: '{1/2} + {1/3} =' })
];

const MON_PROBLEMS = [
  prob(1, 'gcf', 'gcf', [12, 24], 'Find the [[greatest common factor]] of 12 and 24.', { text: '12 and 24' }),
  prob(2, 'decmul', 'decMul', ['6.9', '0.35'], 'Find the [[product]].', { text: '6.9 × 0.35 =' }),
  prob(3, 'simplify', 'simplify', [12, 14], '[[Simplify]] the fraction.', { text: '{12/14}' }),
  prob(4, 'improper', 'improper', [20, 7], 'Change the [[improper fraction]] to a [[mixed number]].', { text: '{20/7}' }),
  prob(5, 'decdiv', 'decDiv', ['0.21', '0.07'], 'Find the [[quotient]].', { text: '0.21 ÷ 0.07 =' }),
  prob(6, 'cmpdec', 'cmpDec', ['1.24', '2.14'], '[[Compare]] using >, <, =.', { compare: ['1.24', '2.14'] }),
  prob(7, 'cmpfrac', 'cmpFrac', [3, 6, 1, 3], '[[Compare]] using >, <, =.', { compare: ['{3/6}', '{1/3}'] }),
  prob(8, 'addfrac', 'addFrac', [3, 4, 5, 8], 'Find the [[sum]].', { text: '{3/4} + {5/8} =' }),
  prob(9, 'addfrac', 'addFrac', [1, 4, 1, 5], 'Find the [[sum]].', { text: '{1/4} + {1/5} =' }),
  prob(10, 'addfrac', 'addFrac', [2, 4, 1, 2], 'Find the [[sum]].', { text: '{2/4} + {1/2} =' })
];

/* ---- shared skill templates for Tuesday–Thursday ---- */
const f = (a, b) => `{${a}/${b}}`;
const mx = (w, n, d) => `{${w} ${n}/${d}}`;
const TPL = {
  gcf: { kind: 'gcf', name: 'Greatest common factors', mean: 'A [[factor]] is a number that divides another number evenly, with nothing left over. The [[greatest common factor]] (GCF) of two numbers is the biggest factor that both numbers share. We use it to simplify fractions.', ex: (p) => `Find the greatest common factor of ${p[0]} and ${p[1]}.`, tp: (p) => `Find the [[greatest common factor]] of ${p[0]} and ${p[1]}.`, td: (p) => ({ text: `${p[0]} and ${p[1]}` }) },
  decmul: { kind: 'decMul', name: 'Multiplying decimals', mean: 'To multiply decimals, multiply the numbers like whole numbers. Then put the decimal point back: count the [[decimal places]] in both numbers and add them. The [[product]] has that many decimal places.', ex: (p) => `Find the product of ${p[0]} × ${p[1]}.`, tp: () => 'Find the [[product]].', td: (p) => ({ text: `${p[0]} × ${p[1]} =` }) },
  simplify: { kind: 'simplify', name: 'Simplifying fractions', mean: 'To [[simplify]] a fraction means to write it with smaller numbers without changing its amount. Divide the top and the bottom by the same number until they share no factor except 1.', ex: (p) => `Simplify ${f(p[0], p[1])}.`, tp: () => '[[Simplify]] the fraction.', td: (p) => ({ text: f(p[0], p[1]) }) },
  improper: { kind: 'improper', name: 'Improper fractions to mixed numbers', mean: 'An [[improper fraction]] is one whole or more, so its top number is as big as or bigger than its bottom number. A [[mixed number]] shows the same amount as a whole number plus a fraction. To change one into the other, count how many full wholes fit.', ex: (p) => `Change ${f(p[0], p[1])} to a mixed number.`, tp: () => 'Change the improper fraction to a mixed number.', td: (p) => ({ text: f(p[0], p[1]) }) },
  decdiv: { kind: 'decDivLong', name: 'Dividing decimals', mean: 'Dividing asks how many equal groups fit. The answer is the [[quotient]]. First make the divisor a whole number: move the decimal point in both numbers the same number of places. Then use long division, and put the decimal point in the answer straight above the point in the dividend.', ex: (p) => `Find the quotient of ${p[0]} ÷ ${p[1]}.`, tp: () => 'Find the [[quotient]].', td: (p) => ({ text: `${p[0]} ÷ ${p[1]} =` }) },
  cmpdec: { kind: 'cmpDec', name: 'Comparing decimals', mean: 'To [[compare]] decimals, line up the decimal points and look at the digits from the left. The first place where the digits are different tells you which number is greater.', ex: (p) => `Compare ${p[0]} and ${p[1]}.`, tp: () => '[[Compare]] using >, <, =.', td: (p) => ({ compare: [p[0], p[1]] }) },
  cmpfrac: { kind: 'cmpFrac', name: 'Comparing fractions', mean: 'To [[compare]] fractions, the pieces must be the same size. Rename both fractions with a [[common denominator]], then compare how many pieces each one has.', ex: (p) => `Compare ${f(p[0], p[1])} and ${f(p[2], p[3])}.`, tp: () => '[[Compare]] using >, <, =.', td: (p) => ({ compare: [f(p[0], p[1]), f(p[2], p[3])] }) },
  addfrac: { kind: 'addFrac', name: 'Adding fractions with different denominators', mean: 'You can only add pieces that are the same size. When the [[denominator|denominators]] are different, rename both fractions with a [[common denominator]]. Then add the tops. The answer is the [[sum]].', ex: (p) => `Find the sum of ${f(p[0], p[1])} + ${f(p[2], p[3])}.`, tp: () => 'Find the [[sum]].', td: (p) => ({ text: `${f(p[0], p[1])} + ${f(p[2], p[3])} =` }) },
  subfrac: { kind: 'subFrac', name: 'Subtracting fractions with different denominators', mean: 'You can only take away pieces that are the same size. When the [[denominator|denominators]] are different, rename both fractions with a [[common denominator]]. Then subtract the tops. The answer is the [[difference]].', ex: (p) => `Find the difference of ${f(p[0], p[1])} − ${f(p[2], p[3])}.`, tp: () => 'Find the [[difference]].', td: (p) => ({ text: `${f(p[0], p[1])} − ${f(p[2], p[3])} =` }) },
  addmixed: { kind: 'addMixed', name: 'Adding mixed numbers', mean: 'A [[mixed number]] is a whole number and a fraction together. To add them, add the whole numbers, add the fractions (using a [[common denominator]] if needed), and regroup if the fractions make a whole or more. The answer is the [[sum]].', ex: (p) => `Find the sum of ${mx(p[0], p[1], p[2])} + ${mx(p[3], p[4], p[5])}.`, tp: () => 'Find the [[sum]].', td: (p) => ({ text: `${mx(p[0], p[1], p[2])} + ${mx(p[3], p[4], p[5])} =` }) },
  submixed: { kind: 'subMixed', name: 'Subtracting mixed numbers', mean: 'To subtract [[mixed number|mixed numbers]], rename the fractions with a [[common denominator]]. If the top fraction is too small, trade 1 whole for equal parts. That is called regrouping. Then subtract the wholes and the fractions. The answer is the [[difference]].', ex: (p) => `Find the difference of ${mx(p[0], p[1], p[2])} − ${mx(p[3], p[4], p[5])}.`, tp: () => 'Find the [[difference]].', td: (p) => ({ text: `${mx(p[0], p[1], p[2])} − ${mx(p[3], p[4], p[5])} =` }) }
};
const mkSkill = (id, exP, tryP) => { const t = TPL[id]; return skill(id, t.kind, t.name, t.mean, t.ex(exP), exP, t.tp(tryP), tryP, t.td(tryP)); };

export const INSTR = { decDiv: () => 'Find the [[quotient]].', gcf: (p) => `Find the [[greatest common factor]] of ${p[0]} and ${p[1]}.`, decMul: () => 'Find the [[product]].', simplify: () => '[[Simplify]] the fraction.', improper: () => 'Change the [[improper fraction]] to a [[mixed number]].', decDivLong: () => 'Find the [[quotient]].', cmpDec: () => '[[Compare]] using >, <, =.', cmpFrac: () => '[[Compare]] using >, <, =.', addFrac: () => 'Find the [[sum]].', addMixed: () => 'Find the [[sum]].', subFrac: () => 'Find the [[difference]].', subMixed: () => 'Find the [[difference]].' };
export const DISPLAY = {
  decDiv: (p) => ({ text: `${p[0]} ÷ ${p[1]} =` }),
  gcf: (p) => ({ text: `${p[0]} and ${p[1]}` }), decMul: (p) => ({ text: `${p[0]} × ${p[1]} =` }), simplify: (p) => ({ text: f(p[0], p[1]) }), improper: (p) => ({ text: f(p[0], p[1]) }),
  decDivLong: (p) => ({ text: `${p[0]} ÷ ${p[1]} =` }), cmpDec: (p) => ({ compare: [p[0], p[1]] }), cmpFrac: (p) => ({ compare: [f(p[0], p[1]), f(p[2], p[3])] }),
  addFrac: (p) => ({ text: `${f(p[0], p[1])} + ${f(p[2], p[3])} =` }), subFrac: (p) => ({ text: `${f(p[0], p[1])} − ${f(p[2], p[3])} =` }),
  addMixed: (p) => ({ text: `${mx(p[0], p[1], p[2])} + ${mx(p[3], p[4], p[5])} =` }), subMixed: (p) => ({ text: `${mx(p[0], p[1], p[2])} − ${mx(p[3], p[4], p[5])} =` })
};
const SKILL_OF = { gcf: 'gcf', decMul: 'decmul', simplify: 'simplify', improper: 'improper', decDivLong: 'decdiv', cmpDec: 'cmpdec', cmpFrac: 'cmpfrac', addFrac: 'addfrac', subFrac: 'subfrac', addMixed: 'addmixed', subMixed: 'submixed' };
const mkProbs = (list) => list.map(([kind, params], i) => prob(i + 1, SKILL_OF[kind], kind, params, INSTR[kind](params), DISPLAY[kind](params)));

const TUE_PROBLEMS = mkProbs([['gcf', [16, 28]], ['decMul', ['8.6', '2.9']], ['simplify', [6, 30]], ['improper', [10, 3]], ['decDivLong', ['24.12', '0.12']], ['cmpDec', ['8.33', '8.03']], ['cmpFrac', [11, 15, 9, 10]], ['subFrac', [4, 5, 5, 10]], ['subFrac', [5, 6, 7, 12]], ['subFrac', [8, 10, 1, 8]]]);
const WED_PROBLEMS = mkProbs([['gcf', [10, 8]], ['decMul', ['80.2', '0.05']], ['simplify', [10, 20]], ['improper', [30, 7]], ['decDivLong', ['0.15', '0.5']], ['cmpDec', ['12.05', '12.5']], ['cmpFrac', [3, 7, 6, 8]], ['addFrac', [2, 6, 1, 2]], ['addMixed', [2, 4, 5, 1, 3, 9]], ['addMixed', [1, 3, 7, 2, 2, 6]]]);
const THU_PROBLEMS = mkProbs([['gcf', [18, 36]], ['decMul', ['2.5', '0.08']], ['simplify', [16, 24]], ['improper', [15, 4]], ['decDivLong', ['6.12', '0.3']], ['cmpDec', ['5.334', '5.33']], ['cmpFrac', [5, 6, 8, 12]], ['subMixed', [2, 1, 3, 1, 5, 6]], ['subMixed', [5, 10, 12, 4, 7, 8]], ['subMixed', [4, 3, 10, 2, 5, 6]]]);
// The photo of Thursday's worksheet is cut off at the right edge, so the second number here is a stand-in.
THU_PROBLEMS[5].note = 'Heads-up for the grown-up: the photo cuts off the second number in this problem, so 5.33 is a stand-in. It needs to be checked against the worksheet.';

export const DAYS = {
  monday: { id: 'monday', label: 'Monday', skills: MON_SKILLS, problems: MON_PROBLEMS },
  tuesday: { id: 'tuesday', label: 'Tuesday', problems: TUE_PROBLEMS, skills: [
    mkSkill('gcf', [20, 30], [18, 27]), mkSkill('decmul', ['5.2', '0.31'], ['7.4', '1.5']), mkSkill('simplify', [10, 25], [14, 21]), mkSkill('improper', [13, 4], [14, 5]),
    mkSkill('decdiv', ['3.64', '0.14'], ['2.52', '0.12']), mkSkill('cmpdec', ['4.58', '4.6'], ['7.25', '7.09']), mkSkill('cmpfrac', [3, 4, 5, 8], [2, 5, 3, 10]), mkSkill('subfrac', [3, 4, 2, 3], [1, 2, 1, 3])] },
  wednesday: { id: 'wednesday', label: 'Wednesday', problems: WED_PROBLEMS, skills: [
    mkSkill('gcf', [14, 21], [12, 20]), mkSkill('decmul', ['6.4', '0.07'], ['9.5', '0.4']), mkSkill('simplify', [12, 18], [15, 25]), mkSkill('improper', [22, 5], [19, 6]),
    mkSkill('decdiv', ['0.42', '0.6'], ['0.28', '0.4']), mkSkill('cmpdec', ['3.07', '3.7'], ['6.08', '6.8']), mkSkill('cmpfrac', [2, 5, 3, 8], [4, 9, 1, 2]), mkSkill('addfrac', [1, 3, 1, 4], [1, 2, 1, 6]), mkSkill('addmixed', [1, 1, 2, 2, 1, 3], [2, 1, 2, 1, 1, 4])] },
  thursday: { id: 'thursday', label: 'Thursday', problems: THU_PROBLEMS, skills: [
    mkSkill('gcf', [24, 40], [15, 45]), mkSkill('decmul', ['3.4', '0.06'], ['1.8', '0.5']), mkSkill('simplify', [18, 27], [12, 20]), mkSkill('improper', [17, 6], [13, 3]),
    mkSkill('decdiv', ['4.32', '0.4'], ['5.16', '0.6']), mkSkill('cmpdec', ['2.508', '2.58'], ['4.916', '4.96']), mkSkill('cmpfrac', [2, 3, 6, 9], [3, 4, 9, 12]), mkSkill('submixed', [3, 1, 2, 1, 3, 4], [4, 1, 3, 2, 1, 2])] }
};
export const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday'];
