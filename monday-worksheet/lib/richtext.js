// Tiny markup for lesson text:
//   {3/4}  -> stacked fraction      {2 6/7} -> stacked mixed number
//   [[product]] or [[product|multiplied]] -> tappable vocabulary word
// Everything else is escaped. speech() turns the same text into words for Read Aloud.

export const GLOSSARY = {
  'factor': ['factor', 'A number that divides another number with nothing left over. 3 is a factor of 12 because 12 ÷ 3 = 4.'],
  'common factor': ['common factor', 'A factor that two numbers share. 4 is a common factor of 8 and 12.'],
  'greatest common factor': ['greatest common factor', 'The biggest factor that two numbers share. It is also called the GCF.'],
  'product': ['product', 'The answer to a multiplication problem. The product of 3 and 4 is 12.'],
  'decimal places': ['decimal places', 'How many digits are to the right of the decimal point. 0.35 has 2 decimal places.'],
  'place value': ['place value', 'The value a digit has because of where it sits: ones, tenths, hundredths and so on.'],
  'simplify': ['simplify', 'Write a fraction with smaller numbers so it names the same amount. 4/8 simplifies to 1/2.'],
  'simplest form': ['simplest form', 'A fraction where the top and bottom share no factor except 1, so it cannot be simplified any more.'],
  'numerator': ['numerator', 'The top number of a fraction. It tells how many parts are counted.'],
  'denominator': ['denominator', 'The bottom number of a fraction. It tells how many equal parts make one whole.'],
  'equivalent fractions': ['equivalent fractions', 'Different fractions that name the same amount, like 1/2 and 2/4.'],
  'improper fraction': ['improper fraction', 'A fraction whose top number is the same as or bigger than its bottom number, so it is one whole or more. 9/4 is improper.'],
  'mixed number': ['mixed number', 'A whole number and a fraction together, like 2 1/4.'],
  'regroup': ['regroup', 'Trade a group of pieces for a bigger unit, like trading 8 eighths for 1 whole.'],
  'quotient': ['quotient', 'The answer to a division problem. The quotient of 12 ÷ 3 is 4.'],
  'dividend': ['dividend', 'The number being divided up. In 12 ÷ 3, the dividend is 12.'],
  'divisor': ['divisor', 'The number you divide by. In 12 ÷ 3, the divisor is 3.'],
  'compare': ['compare', 'Decide which number is greater, which is less, or whether they are equal. Use >, < or =.'],
  'sum': ['sum', 'The answer to an addition problem. The sum of 3 and 4 is 7.'],
  'difference': ['difference', 'The answer to a subtraction problem. The difference of 7 and 3 is 4.'],
  'common denominator': ['common denominator', 'A denominator that two fractions can both be renamed to, so their parts are the same size.']
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TERM = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const FRAC = /\{(?:(\d+) )?(\d+)\/(\d+)\}/g;

export function fracHtml(w, n, d) {
  const sr = (w ? `${w} and ` : '') + `${n} over ${d}`;
  return `<span class="mixed">${w ? `<span class="mw" aria-hidden="true">${w}</span>` : ''}<span class="frac"><span class="sr-only">${sr}</span><span class="fn" aria-hidden="true">${n}</span><span class="fd" aria-hidden="true">${d}</span></span></span>`;
}

export function fmt(text) {
  return esc(text)
    .replace(TERM, (m, key, label) => {
      const k = key.trim().toLowerCase();
      if (!GLOSSARY[k]) throw new Error('Unknown vocabulary word: ' + k);
      const shown = label || key.trim();
      return `<button type="button" class="term" data-term="${k}" aria-expanded="false" aria-label="${shown}: tap for the meaning">${shown}</button>`;
    })
    .replace(FRAC, (m, w, n, d) => fracHtml(w, n, d));
}

/** Terms used in a string, for tests. */
export const termsIn = (text) => [...String(text).matchAll(TERM)].map((m) => m[1].trim().toLowerCase());

const ORD = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 14: ['fourteenth', 'fourteenths'], 15: ['fifteenth', 'fifteenths'], 16: ['sixteenth', 'sixteenths'], 18: ['eighteenth', 'eighteenths'], 20: ['twentieth', 'twentieths'], 21: ['twenty-first', 'twenty-firsts'], 24: ['twenty-fourth', 'twenty-fourths'], 30: ['thirtieth', 'thirtieths'], 36: ['thirty-sixth', 'thirty-sixths'], 40: ['fortieth', 'fortieths'] };
export function fracWords(w, n, d) {
  const part = ORD[d] ? `${n} ${ORD[d][Number(n) === 1 ? 0 : 1]}` : `${n} over ${d}`;
  return w ? `${w} and ${part}` : part;
}
export function speech(text) {
  return String(text)
    .replace(TERM, (m, key, label) => label || key.trim())
    .replace(FRAC, (m, w, n, d) => fracWords(w, n, d))
    .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
    .replace(/=/g, ' equals ').replace(/</g, ' is less than ').replace(/>/g, ' is greater than ')
    .replace(/\s+/g, ' ').trim();
}

/** "fourths", "eighths"... for a denominator; falls back to "1/14-size parts". */
export const partName = (d) => (ORD[d] ? ORD[d][1] : `1/${d}-size parts`);
export const partNameOne = (d) => (ORD[d] ? ORD[d][0] : `1/${d}-size part`);
