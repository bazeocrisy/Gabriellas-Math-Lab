// "Now you try one like it": a fresh problem of the same kind and about the same difficulty, with different
// numbers. Deterministic for a given (problem, n), so a refresh shows the same one. Every candidate is built with
// the real teaching plan (which throws on anything unsuitable) and its answer is checked before it is offered.
import * as M from './mathlib.js';
import * as T from './teach.js';
import { specFor, WIDGET } from './helpers.js';
import { INSTR, DISPLAY } from './days.js';

const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const from = (r, list) => list[Math.floor(r() * list.length)];
const DENS = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15];
const frac = (r, b) => pick(r, 1, b - 1);

const GEN = {
  gcf: (r) => { const g = pick(r, 2, 9); let x, y; do { x = pick(r, 2, 8); y = pick(r, 2, 8); } while (x === y || M.gcd(x, y) !== 1); return [g * x, g * y]; },
  decMul: (r) => [M.decStr(pick(r, 12, 99), 1), r() < 0.5 ? M.decStr(pick(r, 12, 99), 1) : M.decStr(pick(r, 3, 19), 2)].map((s) => (s.endsWith('0') ? s.slice(0, -1) + '1' : s)),
  simplify: (r) => { const g = pick(r, 2, 6); let n, d; do { d = pick(r, 3, 9); n = pick(r, 1, d - 1); } while (M.gcd(n, d) !== 1); return [n * g, d * g]; },
  improper: (r) => { const d = pick(r, 3, 9), w = pick(r, 2, 6); return [d * w + pick(r, 1, d - 1), d]; },
  decDiv: (r) => { const b = pick(r, 2, 9), q = pick(r, 2, 9); return [M.decStr(b * q, 2), M.decStr(b, 2)]; },
  decDivLong: (r) => {
    const places = r() < 0.5 ? 1 : 2, b = places === 1 ? pick(r, 2, 9) : pick(r, 11, 19), y = M.decStr(b, places);
    const qn = r() < 0.5 ? pick(r, 12, 90) : pick(r, 100, 260), qDec = r() < 0.4 ? 1 : 0;
    const q = M.decStr(qn, qDec), x = M.mulDecStr(q, y);
    return [x.includes('.') || qDec ? x : x, y];
  },
  cmpDec: (r) => { const base = pick(r, 1, 19), len = pick(r, 2, 3), a = String(pick(r, 10 ** (len - 1), 10 ** len - 1)); const i = pick(r, 0, len - 1); let b = a; const dgt = String((Number(a[i]) + pick(r, 1, 8)) % 10); b = a.slice(0, i) + dgt + a.slice(i + 1); return [`${base}.${a}`, `${base}.${b}`]; },
  cmpFrac: (r) => { const b = from(r, DENS); let d; do { d = from(r, DENS); } while (d === b); return [frac(r, b), b, frac(r, d), d]; },
  addFrac: (r) => { const b = from(r, DENS); let d; do { d = from(r, DENS); } while (d === b); return [frac(r, b), b, frac(r, d), d]; },
  subFrac: (r) => { const b = from(r, DENS); let d; do { d = from(r, DENS); } while (d === b); return [frac(r, b), b, frac(r, d), d]; },
  addMixed: (r) => { const b = from(r, DENS); let d; do { d = from(r, DENS); } while (d === b); return [pick(r, 1, 4), frac(r, b), b, pick(r, 1, 4), frac(r, d), d]; },
  subMixed: (r) => { const b = from(r, DENS); let d; do { d = from(r, DENS); } while (d === b); return [pick(r, 3, 6), frac(r, b), b, pick(r, 1, 2), frac(r, d), d]; }
};

function valid(kind, params) {
  const spec = specFor(kind, params);
  if (kind !== 'cmpDec' && kind !== 'cmpFrac') T.BUILDERS[kind](...params); // throws on anything the lesson cannot teach
  return spec;
}

/** The nth practice problem for homework problem p (n = 0, 1, 2, ...). Never repeats p or an earlier practice. */
export function similar(p, n) {
  const gen = GEN[p.kind]; if (!gen) return null;
  const seen = new Set([JSON.stringify(p.params)]);
  let out = null;
  for (let i = 0; i <= n; i++) {
    const r = rng(p.id * 7919 + i * 104729 + 17);
    for (let tries = 0; tries < 400; tries++) {
      const params = gen(r), key = JSON.stringify(params);
      if (seen.has(key)) continue;
      try { const sp = valid(p.kind, params); if (sp.kind === 'compare' && sp.value === '=') continue; } catch { continue; }
      seen.add(key); out = params; break;
    }
    if (!out) return null;
  }
  const spec = specFor(p.kind, out);
  return { kind: p.kind, params: out, instr: INSTR[p.kind](out), display: DISPLAY[p.kind](out), widget: WIDGET[p.kind], spec, skill: p.skill };
}
