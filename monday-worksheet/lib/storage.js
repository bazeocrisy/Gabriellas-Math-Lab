// Saved progress for the Monday worksheet. One small JSON record in this browser only.
// Reading is defensive: anything unexpected is dropped, and a record that cannot be parsed is kept
// under a ":corrupt" key instead of being silently overwritten.
export const keyFor = (day = 'monday') => `gml:${day}-worksheet:v1`;
export const KEY = keyFor('monday');

export const blank = () => ({ version: 1, learn: { current: 'gcf', steps: {}, tries: {} }, hw: { answers: {}, results: {}, help: {}, feedback: {}, practice: {}, last: null } });

const str = (v, max = 40) => (typeof v === 'string' ? v.slice(0, max) : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : 0);
const bool = (v) => v === true;
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const inputOf = (v) => { const o = obj(v), out = {}; for (const k of ['value', 'whole', 'num', 'den']) if (typeof o[k] === 'string') out[k] = o[k].slice(0, 40); return out; };

/** Keep only well-formed data. skillIds and problemIds say which keys are allowed. */
export function sanitize(raw, skillIds, problemIds) {
  const s = blank(), r = obj(raw), L = obj(r.learn), H = obj(r.hw);
  if (skillIds.includes(L.current)) s.learn.current = L.current;
  for (const id of skillIds) {
    if (Number.isInteger(obj(L.steps)[id])) s.learn.steps[id] = int(L.steps[id], 0, 12);
    const t = obj(obj(L.tries)[id]);
    if (Object.keys(t).length) s.learn.tries[id] = { input: inputOf(t.input), status: str(t.status, 10), msg: str(t.msg, 500) };
  }
  for (const id of problemIds) {
    const k = String(id);
    if (obj(H.answers)[k]) s.hw.answers[k] = inputOf(H.answers[k]);
    const res = obj(obj(H.results)[k]);
    if (Object.keys(res).length) s.hw.results[k] = { correct: bool(res.correct), mode: ['independent', 'hinted', 'solution'].includes(res.mode) ? res.mode : null, attempts: int(res.attempts, 0, 9999), hinted: bool(res.hinted), solutionViewed: bool(res.solutionViewed) };
    const hp = obj(obj(H.help)[k]);
    if (Object.keys(hp).length) s.hw.help[k] = { open: bool(hp.open), meaning: bool(hp.meaning), steps: int(hp.steps, 0, 12), why: bool(hp.why) };
    const fb = obj(obj(H.feedback)[k]);
    if (Object.keys(fb).length) s.hw.feedback[k] = { status: str(fb.status, 10), msg: str(fb.msg, 500) };
    const pc = obj(obj(H.practice)[k]);
    if (Object.keys(pc).length) s.hw.practice[k] = { n: int(pc.n, 0, 49), input: inputOf(pc.input), status: str(pc.status, 10), msg: str(pc.msg, 500) };
  }
  if (problemIds.includes(Number(H.last))) s.hw.last = Number(H.last);
  return s;
}

export function load(storage, skillIds, problemIds, day = 'monday') {
  const KEY = keyFor(day);
  let raw;
  try { raw = storage.getItem(KEY); } catch { return { state: blank(), canSave: false, recovered: false }; }
  if (!raw) return { state: blank(), canSave: true, recovered: false };
  try { return { state: sanitize(JSON.parse(raw), skillIds, problemIds), canSave: true, recovered: false }; }
  catch {
    try { storage.setItem(KEY + ':corrupt', raw); } catch { /* nothing more we can do */ }
    return { state: blank(), canSave: true, recovered: true };
  }
}
export function save(storage, state, day = 'monday') {
  try { storage.setItem(keyFor(day), JSON.stringify(state)); return true; } catch { return false; }
}
