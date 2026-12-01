// Exact arithmetic for the weekly review worksheets. Integers only: no floating point is used for any answer.

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const factors = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
export const factorPairs = (n) => { const p = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) p.push([i, n / i]); return p; };

/** "6.9" -> { n: 69, places: 1 }. Accepts 5, 5., .5, 0.50. Returns null for anything else. */
export function parseDec(s) {
  if (typeof s !== 'string') return null;
  s = s.trim();
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const [i, f = ''] = s.split('.');
  const digits = (i || '0') + f;
  if (digits.length > 12) return null;
  return { n: Number(digits), places: f.length };
}
export const ratNorm = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
export const decToRat = (x) => ratNorm(x.n, 10 ** x.places);
export const ratEq = (a, b) => a.n * b.d === b.n * a.d;
export const ratAdd = (a, b) => ratNorm(a.n * b.d + b.n * a.d, a.d * b.d);
export const ratCmp = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
export const mixedOf = (n, d) => ({ whole: Math.floor(n / d), num: n % d, den: d });

/** n scaled by 10^places as a decimal string with exactly `places` decimals. */
export function decStr(n, places) {
  const s = String(n).padStart(places + 1, '0');
  return places ? s.slice(0, -places) + '.' + s.slice(-places) : s;
}
export const trimDec = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
/** Exact decimal product of two decimal strings, trailing zeros removed. */
export function mulDecStr(x, y) {
  const a = parseDec(x), b = parseDec(y);
  return trimDec(decStr(a.n * b.n, a.places + b.places));
}
/** Exact decimal quotient when it is a whole number; otherwise null. */
export function divDecWhole(x, y) {
  const a = parseDec(x), b = parseDec(y), m = Math.max(a.places, b.places);
  const A = a.n * 10 ** (m - a.places), B = b.n * 10 ** (m - b.places);
  return B !== 0 && A % B === 0 ? { A, B, q: A / B, scale: 10 ** m } : null;
}
/** Decimal strings compared exactly: returns '<', '>' or '='. */
export function cmpDecStr(x, y) {
  const a = parseDec(x), b = parseDec(y), m = Math.max(a.places, b.places);
  const A = a.n * 10 ** (m - a.places), B = b.n * 10 ** (m - b.places);
  return A < B ? '<' : A > B ? '>' : '=';
}
/** Digits with leading and trailing zeros removed: used to tell "right digits, wrong place". */
export const sigDigits = (s) => String(s).replace(/[^0-9]/g, '').replace(/^0+/, '').replace(/0+$/, '');

/**
 * Exact decimal division the way it is taught: move both decimal points until the divisor is whole,
 * then divide digit by digit. Returns null unless the digits divide out exactly (no extra zeros needed).
 * { shift, B, digits: dividend digits as a string, pt: decimals in the moved dividend, q: quotient string, qDigits }
 */
export function divDecLong(x, y) {
  const a = parseDec(x), b = parseDec(y);
  if (!a || !b || b.n === 0) return null;
  const shift = b.places;
  let D = a.n, pt = a.places - shift;
  if (pt < 0) { D *= 10 ** -pt; pt = 0; }
  const B = b.n;
  let rem = 0, qd = '';
  for (const ch of String(D)) { rem = rem * 10 + Number(ch); qd += Math.floor(rem / B); rem %= B; }
  if (rem !== 0) return null;
  const digits = String(D), qn = Number(qd);
  return { shift, B, digits, pt, qn, q: trimDec(decStr(qn, pt)), moved: decStr(D, pt) };
}
