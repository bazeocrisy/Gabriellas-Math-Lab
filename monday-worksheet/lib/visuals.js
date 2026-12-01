// Teaching visuals for the Monday worksheet. Every function returns an HTML/SVG string and takes a
// `stage` (how many steps have been revealed), so the Learn page and the homework help draw the same
// picture for the same step. All geometry is computed from the numbers: nothing is hand-drawn.
import { gcd, lcm, factors, factorPairs, mixedOf, parseDec, decStr, mulDecStr } from './mathlib.js';
import { fmt } from './richtext.js';

export const COLORS = { a: '#2f6fe0', b: '#e8710a', cut: '#c0185b', mark: '#0b7a5a', ink: '#1d2433' };
let uidN = 0;
const uid = () => 'p' + (++uidN);
const num = (x) => Math.round(x * 100) / 100;

/** A stacked fraction drawn in SVG, centred on x with its bar at cy. */
function svgFrac(x, cy, n, d, fs = 26, whole = null) {
  const w = Math.max(String(n).length, String(d).length) * fs * 0.6 + 10;
  const wholeW = whole === null ? 0 : String(whole).length * fs * 0.62 + 6;
  const x0 = x - (w + wholeW) / 2;
  let s = '';
  if (whole !== null) s += `<text x="${num(x0 + wholeW / 2 - 2)}" y="${num(cy + fs * 0.35)}" text-anchor="middle" font-size="${fs + 4}" font-weight="800" fill="${COLORS.ink}">${whole}</text>`;
  const cx = x0 + wholeW + w / 2;
  s += `<text x="${num(cx)}" y="${num(cy - 5)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${COLORS.ink}">${n}</text>`;
  s += `<line x1="${num(cx - w / 2 + 2)}" x2="${num(cx + w / 2 - 2)}" y1="${cy}" y2="${cy}" stroke="${COLORS.ink}" stroke-width="3"/>`;
  s += `<text x="${num(cx)}" y="${num(cy + fs - 1)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${COLORS.ink}">${d}</text>`;
  return s;
}

/**
 * Rows of equal-length fraction bars.
 * row: { label: {n,d}|{w,n,d}|string, parts, fills: ('a'|'b'|null)[], cutsTo?, groups?: g, marks?: [{from,count}], note? }
 */
export function barsSVG(rows, alt) {
  const id = uid();
  const W = 540, x0 = 100, bw = 424, h = 46, gap = 30, top = 10;
  const H = top + rows.length * (h + gap) - gap + 10;
  let s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt.replace(/"/g, '&quot;')}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<defs><pattern id="${id}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffe3c4"/><line x1="0" y1="0" x2="0" y2="8" stroke="${COLORS.b}" stroke-width="4"/></pattern></defs>`;
  rows.forEach((r, i) => {
    const y = top + i * (h + gap), pw = bw / r.parts;
    // label
    if (typeof r.label === 'string') s += `<text x="${x0 - 12}" y="${y + h / 2 + 7}" text-anchor="end" font-size="20" font-weight="700" fill="${COLORS.ink}">${r.label}</text>`;
    else if (r.label) s += svgFrac(x0 - 40, y + h / 2, r.label.n, r.label.d, 34, r.label.w ?? null);
    // parts
    for (let k = 0; k < r.parts; k++) {
      const f = r.fills[k];
      const fill = f === 'a' ? COLORS.a : f === 'b' ? `url(#${id}h)` : '#ffffff';
      s += `<rect x="${num(x0 + k * pw)}" y="${y}" width="${num(pw)}" height="${h}" fill="${fill}" stroke="${COLORS.ink}" stroke-width="2"/>`;
    }
    // new cuts (drawn only where the bar has no boundary already)
    if (r.cutsTo) for (let j = 1; j < r.cutsTo; j++) if ((j * r.parts) % r.cutsTo !== 0) {
      const cx = num(x0 + (j * bw) / r.cutsTo);
      s += `<line x1="${cx}" x2="${cx}" y1="${y - 4}" y2="${y + h + 4}" stroke="${COLORS.cut}" stroke-width="3" stroke-dasharray="6 4"/>`;
    }
    // grouped outlines
    if (r.groups) for (let k = 0; k < r.parts / r.groups; k++) {
      s += `<rect x="${num(x0 + k * r.groups * pw + 2)}" y="${y - 3}" width="${num(r.groups * pw - 4)}" height="${h + 6}" rx="4" fill="none" stroke="${COLORS.mark}" stroke-width="4"/>`;
    }
    // marked parts (outline + small label)
    (r.marks || []).forEach((m) => {
      s += `<rect x="${num(x0 + m.from * pw + 2)}" y="${y - 3}" width="${num(m.count * pw - 4)}" height="${h + 6}" rx="4" fill="none" stroke="${COLORS.mark}" stroke-width="4"/>`;
      if (m.label && m.count * pw >= 40) s += `<g>${svgFrac(x0 + m.from * pw + (m.count * pw) / 2, y + h / 2, m.label.n, m.label.d, 16)}</g>`;
    });
    if (r.note) s += `<text x="${x0 + bw / 2}" y="${y + h + 22}" text-anchor="middle" font-size="18" font-weight="600" fill="${COLORS.ink}">${r.note}</text>`;
  });
  return s + '</svg>';
}
const fillsOf = (parts, k, kind = 'a') => Array.from({ length: parts }, (_, i) => (i < k ? kind : null));

export const callout = (html) => `<div class="callout">${fmt(html)}</div>`;
export const legend = (aText, bText) => `<div class="legend"><span><i class="sw sw-a"></i>${fmt(aText)}</span><span><i class="sw sw-b"></i>${fmt(bText)}</span></div>`;

/** Plain monospaced calculation. lines: strings. */
export function calc(lines, label) {
  return `<div class="calc" role="group" aria-label="${label}"><pre>${lines.map((l) => l.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('\n')}</pre></div>`;
}
const fracExpr = (top, bottom) => `<span class="frac"><span class="fn">${top}</span><span class="fd">${bottom}</span></span>`;

/* ---------------------------------------------------------------- 1. factors */
export function factorLists(a, b, stage) {
  const pairsCard = (n) => `<div class="fcard"><h4>Factor pairs of ${n}</h4><div class="chips">${factorPairs(n).map(([x, y]) => `<span class="chip">${x} × ${y}</span>`).join('')}</div></div>`;
  const fa = factors(a), fb = factors(b), common = fa.filter((x) => fb.includes(x)), g = gcd(a, b);
  const listCard = (n, f) => `<div class="fcard"><h4>Factors of ${n}</h4><div class="chips">${f.map((x) => {
    const isC = stage >= 4 && common.includes(x), isG = stage >= 5 && x === g;
    return `<span class="chip${isC ? ' common' : ''}${isG ? ' greatest' : ''}">${isG ? '<span aria-hidden="true">★ </span>' : isC ? '<span aria-hidden="true">✓ </span>' : ''}${x}${isG ? '<span class="sr-only"> (greatest common factor)</span>' : isC ? '<span class="sr-only"> (common factor)</span>' : ''}</span>`;
  }).join('')}</div></div>`;
  let h = '<div class="factors">';
  if (stage <= 2) { h += pairsCard(a); if (stage >= 2) h += pairsCard(b); }
  else { h += listCard(a, fa) + listCard(b, fb); }
  h += '</div>';
  if (stage >= 4) h += `<p class="viz-key"><span class="chip common"><span aria-hidden="true">✓ </span>shared</span> = a common factor${stage >= 5 ? ' &nbsp; <span class="chip greatest"><span aria-hidden="true">★ </span>greatest</span> = the biggest shared one' : ''}</p>`;
  if (stage >= 5) h += callout(`GCF of ${a} and ${b} = ${g}`);
  return h;
}

/* ---------------------------------------------------------- place-value chart */
const INT_NAMES = ['Ones', 'Tens', 'Hundreds', 'Thousands'];
const DEC_NAMES = ['Tenths', 'Hundredths', 'Thousandths', 'Ten-thousandths'];
/** nums: decimal strings. mark(colIndex) -> 'same'|'diff'|null. Zeros added only to line up are shown faint. */
export function pvChart(nums, { mark = null, caption = '' } = {}) {
  const parts = nums.map((s) => s.split('.'));
  const intLen = Math.max(1, ...parts.map((p) => p[0].length)), places = Math.max(0, ...parts.map((p) => (p[1] || '').length));
  const cols = [];
  for (let i = intLen - 1; i >= 0; i--) cols.push({ name: INT_NAMES[i] || '10^' + i, kind: 'int', idx: i });
  for (let j = 0; j < places; j++) cols.push({ name: DEC_NAMES[j] || 'Place ' + (j + 1), kind: 'dec', idx: j });
  const markOf = (ci) => (mark ? mark(ci) : null);
  let t = `<table class="pv">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr><th class="pv-rowh" scope="col"><span class="sr-only">Number</span></th>`;
  cols.forEach((c, ci) => {
    if (places && ci === intLen) t += '<th class="pv-dot" scope="col"><span class="sr-only">decimal point</span><span aria-hidden="true">.</span></th>';
    t += `<th scope="col" class="${markOf(ci) || ''}">${c.name}</th>`;
  });
  t += '</tr></thead><tbody>';
  nums.forEach((s, ri) => {
    const [ip, fp = ''] = parts[ri];
    t += `<tr><th scope="row" class="pv-rowh">${s}</th>`;
    cols.forEach((c, ci) => {
      if (places && ci === intLen) t += '<td class="pv-dot" aria-hidden="true">.</td>';
      let d = '', cls = markOf(ci) || '';
      if (c.kind === 'int') d = ip.length > c.idx ? ip[ip.length - 1 - c.idx] : '';
      else if (c.idx < fp.length) d = fp[c.idx]; else { d = '0'; cls += ' padz'; }
      t += `<td class="${cls.trim()}">${d}${cls.includes('padz') ? '<span class="sr-only"> (zero added to line up)</span>' : ''}</td>`;
    });
    t += '</tr>';
  });
  if (mark) {
    t += '<tr class="pv-mark"><th scope="row" class="pv-rowh"><span class="sr-only">Compare</span></th>';
    cols.forEach((c, ci) => {
      if (places && ci === intLen) t += '<td class="pv-dot"></td>';
      const m = markOf(ci);
      t += `<td class="${m || ''}">${m === 'same' ? '✓ same' : m === 'diff' ? '≠ differ' : ''}</td>`;
    });
    t += '</tr>';
  }
  return t + '</tbody></table>';
}

/* ------------------------------------------------------ 2. decimal multiplication */
export function columnMult(nx, ny, full) {
  const total = nx * ny, sx = String(nx), sy = String(ny);
  const partials = [];
  [...sy].reverse().forEach((ch, i) => { const dgt = Number(ch); if (dgt) partials.push({ v: nx * dgt * 10 ** i, note: `${nx} × ${dgt * 10 ** i}` }); });
  const W = Math.max(String(total).length, sx.length, sy.length + 2) + 1;
  const R = (s) => s.padStart(W);
  const lines = [R(sx), R('× ' + sy), '─'.repeat(W)];
  if (full) {
    partials.forEach((p) => lines.push(R(String(p.v)) + `   ← ${p.note}`));
    if (full === true) lines.push('─'.repeat(W), R(String(total)) + '   ← add them');
  }
  return calc(lines, full === true ? `${nx} times ${ny} with partial products, total ${total}` : full ? `${nx} times ${ny} with one row for each digit, not added yet` : `${nx} times ${ny} set up in columns`);
}

/* --------------------------------------------------------------- 3. simplifying */
export function simplifyVisual(n, d, stage) {
  const g = gcd(n, d), n2 = n / g, d2 = d / g;
  const rows = [{ label: { n, d }, parts: d, fills: fillsOf(d, n), groups: stage === 2 ? g : undefined }];
  if (stage >= 3) rows.push({ label: { n: n2, d: d2 }, parts: d2, fills: fillsOf(d2, n2) });
  let h = barsSVG(rows, stage >= 3
    ? `Two bars of the same length. The top bar has ${d} equal parts with ${n} shaded. The bottom bar has ${d2} bigger equal parts with ${n2} shaded. The shaded amount is the same.`
    : `A bar with ${d} equal parts, ${n} shaded${stage === 2 ? `, with the parts circled in groups of ${g}` : ''}.`);
  if (stage === 2) h += `<p class="viz-key">Each green box holds <b>${g}</b> parts: the GCF of ${n} and ${d} is ${g}.</p>`;
  if (stage >= 4) h += `<div class="calc calc-frac" role="group" aria-label="${n} divided by ${g} over ${d} divided by ${g} equals ${n2} over ${d2}">${fracExpr(`${n} ÷ ${g}`, `${d} ÷ ${g}`)} <span class="eq">=</span> ${fracExpr(n2, d2)}</div>`;
  if (stage >= 5) h += callout(`{${n2}/${d2}} is in simplest form: ${n2} and ${d2} share no factor but 1.`);
  return h;
}

/* ----------------------------------------------- 4. improper fraction → mixed number */
export function tilesVisual(n, d, stage) {
  const tw = 40, th = 32, tg = 5, whole = Math.floor(n / d), rem = n % d;
  const tile = (x, y) => `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="5" fill="${COLORS.a}" stroke="${COLORS.ink}" stroke-width="2"/><text x="${x + tw / 2}" y="${y + th / 2 + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1/${d}</text>`;
  let s, alt;
  if (stage <= 1) {
    const per = d === 6 ? 5 : 6, rows = Math.ceil(n / per), W = per * (tw + tg) + 10, H = rows * (th + tg) + 10;
    s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${n} loose pieces, each one 1 over ${d}" xmlns="http://www.w3.org/2000/svg">`;
    for (let i = 0; i < n; i++) s += tile(5 + (i % per) * (tw + tg), 5 + Math.floor(i / per) * (th + tg));
    return s + '</svg>';
  }
  const boxes = whole + (rem ? 1 : 0), rowH = th + 22, boxW = d * (tw + tg) + 6, labW = 130, W = boxW + labW + 10, H = boxes * rowH + 6;
  alt = stage >= 3 ? `${n} pieces grouped: ${whole} complete wholes of ${d} pieces${rem ? `, and ${rem} pieces left over` : ''}` : `${n} pieces put into boxes of ${d}. Each full box is 1 whole.`;
  s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">`;
  for (let b = 0; b < boxes; b++) {
    const count = b < whole ? d : rem, y = 4 + b * rowH, isLeft = b >= whole;
    s += `<rect x="3" y="${y}" width="${boxW}" height="${th + 14}" rx="9" fill="${isLeft ? '#fff7e6' : '#eaf7ef'}" stroke="${isLeft ? COLORS.b : COLORS.mark}" stroke-width="3" ${isLeft ? 'stroke-dasharray="8 5"' : ''}/>`;
    for (let i = 0; i < count; i++) s += tile(8 + i * (tw + tg), y + 7);
    if (stage >= 3) s += `<text x="${boxW + 14}" y="${y + th / 2 + 14}" font-size="20" font-weight="800" fill="${COLORS.ink}">${isLeft ? `${rem} left over` : '1 whole'}</text>`;
  }
  return s + '</svg>';
}
export function improperVisual(n, d, stage) {
  const { whole, num: rem } = mixedOf(n, d);
  let h = tilesVisual(n, d, stage);
  if (stage === 2) h += `<p class="viz-key">Every green box has ${d} pieces of 1/${d}. That makes <b>1 whole</b>.</p>`;
  if (stage >= 4) h += `<div class="calc calc-frac" role="group" aria-label="${n} divided by ${d} is ${whole} remainder ${rem}, so ${whole} and ${rem} over ${d}">${n} ÷ ${d} = ${whole} remainder ${rem} <span class="eq">→</span> ${fmt(`{${whole} ${rem}/${d}}`)}</div>`;
  if (stage >= 5) h += calc([`${whole} × ${d} + ${rem} = ${whole * d} + ${rem} = ${n}  ✓`], `check: ${whole} times ${d} plus ${rem} equals ${n}`);
  return h;
}

/* ------------------------------------------------------------ 5. dividing decimals */
export function groupsVisual(A, B, stage, labels = true) {
  const q = A / B, sq = 20, sg = 3, step = sq + sg;
  let s, alt;
  if (stage <= 1) {
    const per = 10, rows = Math.ceil(A / per), W = per * step + 6, H = rows * step + 6;
    alt = `${A} small squares. Each square is one hundredth.`;
    s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">`;
    for (let i = 0; i < A; i++) s += `<rect x="${3 + (i % per) * step}" y="${3 + Math.floor(i / per) * step}" width="${sq}" height="${sq}" fill="${COLORS.a}" stroke="#fff" stroke-width="1"/>`;
    return s + '</svg>';
  }
  const boxW = B * step + 12, boxH = sq + 40, perLine = Math.max(1, Math.floor(470 / (boxW + 10))), lines = Math.ceil(q / perLine);
  const W = Math.min(q, perLine) * (boxW + 10) + 4, H = lines * (boxH + 10) + 4;
  alt = labels ? `${A} squares split into ${q} equal groups of ${B} squares` : `${A} squares put into equal groups of ${B} squares. Count the groups.`;
  s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">`;
  for (let g = 0; g < q; g++) {
    const bx = 2 + (g % perLine) * (boxW + 10), by = 2 + Math.floor(g / perLine) * (boxH + 10);
    s += `<rect x="${bx}" y="${by}" width="${boxW}" height="${boxH}" rx="8" fill="#eef4ff" stroke="${COLORS.mark}" stroke-width="3"/>${labels ? `<text x="${bx + 8}" y="${by + 22}" font-size="18" font-weight="800" fill="${COLORS.ink}">Group ${g + 1}</text>` : ''}`;
    for (let i = 0; i < B; i++) s += `<rect x="${bx + 6 + i * step}" y="${by + 32}" width="${sq}" height="${sq}" fill="${COLORS.a}" stroke="#fff" stroke-width="1"/>`;
  }
  s += '</svg>';
  return s;
}

/* ------------------------------------------------- 6. comparing decimals (place value) */
/** Column-by-column facts about two decimals, used by both the picture and the step text. */
export function cmpDecInfo(x, y) {
  const a = parseDec(x), b = parseDec(y), m = Math.max(a.places, b.places);
  const sa = decStr(a.n * 10 ** (m - a.places), m), sb = decStr(b.n * 10 ** (m - b.places), m);
  const ints = Math.max(sa.split('.')[0].length, sb.split('.')[0].length);
  const flat = (s) => s.replace('.', '').padStart(ints + m, '0');
  const fa = flat(sa), fb = flat(sb);
  const names = [];
  for (let i = ints - 1; i >= 0; i--) names.push(INT_NAMES[i] || '10^' + i);
  for (let j = 0; j < m; j++) names.push(DEC_NAMES[j] || 'Place ' + (j + 1));
  let first = -1;
  for (let i = 0; i < fa.length; i++) if (fa[i] !== fb[i]) { first = i; break; }
  return { names, first, da: first < 0 ? null : fa[first], db: first < 0 ? null : fb[first], zerosAdded: a.places !== b.places };
}
export function cmpDecVisual(x, y, stage) {
  const info = cmpDecInfo(x, y);
  const mark = stage >= 2 ? (ci) => (info.first === -1 || ci < info.first ? 'same' : ci === info.first && stage >= 3 ? 'diff' : null) : null;
  return pvChart([x, y], { mark });
}

/* ----------------------------------------------- 7. comparing fractions (common denominator) */
export function cmpFracVisual(a, b, c, d, stage) {
  const L = lcm(b, d), a2 = (a * L) / b, c2 = (c * L) / d;
  const one = (st, n, den) => {
    if (st <= 2) return { label: { n, d: den }, parts: den, fills: fillsOf(den, n), marks: st === 2 ? [{ from: 0, count: 1, label: { n: 1, d: den } }] : [] };
    if (st === 3) return { label: { n, d: den }, parts: den, fills: fillsOf(den, n), cutsTo: L };
    return { label: { n: n * (L / den), d: L }, parts: L, fills: fillsOf(L, n * (L / den)) };
  };
  const rows = [one(stage, a, b), one(stage, c, d)];
  const alt = stage >= 4 ? `Two bars of the same length, both cut into ${L} equal parts. The first has ${a2} shaded and the second has ${c2} shaded.` : `Two bars of the same length. The first has ${b} equal parts with ${a} shaded. The second has ${d} equal parts with ${c} shaded.`;
  return barsSVG(rows, alt);
}

/* ------------------------------------------------------ 8. adding unlike fractions */
export function addFracVisual(a, b, c, d, stage) {
  const L = lcm(b, d), a2 = (a * L) / b, c2 = (c * L) / d, S = a2 + c2, wholes = Math.ceil(S / L), rem = S % L;
  if (stage <= 4) {
    const mk = (n, den) => {
      if (stage <= 2) return { label: { n, d: den }, parts: den, fills: fillsOf(den, n), marks: stage === 2 ? [{ from: 0, count: 1, label: { n: 1, d: den } }] : [] };
      if (stage === 3) return { label: { n, d: den }, parts: den, fills: fillsOf(den, n), cutsTo: L };
      return { label: { n: (n * L) / den, d: L }, parts: L, fills: fillsOf(L, (n * L) / den) };
    };
    const rows = [mk(a, b), mk(c, d)];
    rows[1].fills = rows[1].fills.map((f) => (f ? 'b' : f));
    const alt = stage >= 4
      ? `Two wholes, each cut into ${L} equal parts. The first has ${a2} parts shaded and the second has ${c2} parts shaded.`
      : stage === 3 ? `Two wholes with dashed lines showing how each is cut into ${L} equal parts.`
        : `Two wholes of the same size. The first is cut into ${b} equal parts with ${a} shaded. The second is cut into ${d} equal parts with ${c} shaded.`;
    return barsSVG(rows, alt);
  }
  // stage 5 and 6: combine the shaded parts, using as many wholes as needed
  const rows = [];
  for (let w = 0; w < wholes; w++) {
    const fills = Array.from({ length: L }, (_, i) => { const t = w * L + i; return t < a2 ? 'a' : t < S ? 'b' : null; });
    const filled = fills.filter(Boolean).length;
    const row = { label: stage >= 6 ? (filled === L ? '1 whole' : { n: filled, d: L }) : `Whole ${w + 1}`, parts: L, fills };
    if (stage >= 6) row.marks = [{ from: 0, count: filled }];
    rows.push(row);
  }
  let h = barsSVG(rows, `The shaded parts from both fractions combined: ${S} parts of size 1 over ${L}, filling ${wholes} whole${wholes > 1 ? 's' : ''}${rem ? ` with ${rem} parts in the last one` : ''}.`);
  h += legend(`from {${a}/${b}} = {${a2}/${L}}`, `from {${c}/${d}} = {${c2}/${L}}`);
  if (stage >= 5) h += `<div class="calc calc-frac" role="group" aria-label="${a2} plus ${c2} equals ${S} over ${L}">${fmt(`{${a2}/${L}} + {${c2}/${L}}`)} <span class="eq">=</span> ${fmt(`{${S}/${L}}`)}</div>`;
  return h;
}

/* ------------------------------------------------ Tuesday–Thursday: new visuals */

/** Long division laid out in columns. `digits`/`moved` come from M.divDecLong. full=false shows only the set-up. */
export function longDivLines(moved, B, full) {
  const disp = [...moved], digitCols = disp.map((c, i) => (c === '.' ? -1 : i)).filter((i) => i >= 0);
  const pre = ' '.repeat(String(B).length + 1);
  let rem = 0, started = false;
  const qrow = disp.map(() => ' '), rows = [];
  digitCols.forEach((col, k) => {
    const working = rem * 10 + Number(disp[col]), qd = Math.floor(working / B), prod = qd * B;
    rem = working - prod;
    const nextCol = digitCols[k + 1];
    if (qd > 0 || started) {
      started = true; qrow[col] = String(qd);
      const t = '-' + prod;
      rows.push({ t, end: col }, { t: '─'.repeat(t.length), end: col }, { t: String(nextCol !== undefined ? rem * 10 + Number(disp[nextCol]) : rem), end: nextCol !== undefined ? nextCol : col });
    }
  });
  disp.forEach((c, i) => { if (c === '.') qrow[i] = '.'; });
  // a zero before the point when the whole-number part is empty, like 0.3
  const pi = disp.indexOf('.');
  if (pi > 0 && qrow[pi - 1] === ' ') qrow[pi - 1] = '0';
  const need = Math.max(0, ...rows.map((r) => r.t.length - 1 - r.end));
  const pad = ' '.repeat(need);
  const lines = [];
  if (full) lines.push(pad + pre + qrow.join('').replace(/\s+$/, ''));
  lines.push(pad + `${B})${moved}`);
  if (full) rows.forEach((r) => lines.push(' '.repeat(need + pre.length + r.end + 1 - r.t.length) + r.t));
  return lines;
}
export function longDivVisual(x, y, r, stage) {
  const bp = y.includes('.') ? y.split('.')[1].length : 0;
  if (stage === 1) return calc([`${y} ) ${x}`, '', `${y}: ${bp} decimal ${bp === 1 ? 'place' : 'places'}`, `→ point moves ${bp} right`], `${x} divided by ${y}. The divisor has ${bp} decimal places.`);
  if (stage === 2) return calc([`${y} ) ${x}`, `  ↓ both points ${bp} right`, `${r.B} ) ${r.moved}`], `${x} divided by ${y} becomes ${r.moved} divided by ${r.B}`);
  if (stage === 3) return calc(longDivLines(r.moved, r.B, false), `Set up long division: ${r.moved} divided by ${r.B}`);
  if (stage >= 6) return calc([`${r.q} × ${y} = ${mulDecStr(r.q, y)}  ✓`], `${r.q} times ${y} equals ${x}`) + callout(`${x} ÷ ${y} = ${r.q}`);
  let h = calc(longDivLines(r.moved, r.B, true), `Long division of ${r.moved} by ${r.B}, quotient ${r.q}`);
  if (stage >= 5) h += callout(`${x} ÷ ${y} = ${r.q}`);
  return h;
}
const plural0 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** A mixed number drawn as whole boxes plus a fraction bar. */
function mixedSvgBody(w, n, d, y, color) {
  let s = '';
  const bx = 10, box = 54, gap = 8, fw = 170;
  for (let i = 0; i < w; i++) s += `<rect x="${bx + i * (box + gap)}" y="${y}" width="${box}" height="${box}" rx="8" fill="${color}" stroke="${COLORS.ink}" stroke-width="2.5"/><text x="${bx + i * (box + gap) + box / 2}" y="${y + 36}" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">1</text>`;
  const fx = bx + w * (box + gap) + (w ? 6 : 0), pw = fw / d;
  for (let k = 0; k < d; k++) s += `<rect x="${num(fx + k * pw)}" y="${y}" width="${num(pw)}" height="${box}" fill="${k < n ? color : '#fff'}" stroke="${COLORS.ink}" stroke-width="2.5"/>`;
  return s;
}
export function mixedPair(m1, m2, sign) {
  const W = 540, H = 190, a = m1, b = m2;
  let s = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${a.w} whole boxes and ${a.n} out of ${a.d} parts shaded, ${sign === '-' ? 'then take away' : 'plus'} ${b.w} whole boxes and ${b.n} out of ${b.d} parts shaded" xmlns="http://www.w3.org/2000/svg">`;
  s += mixedSvgBody(a.w, a.n, a.d, 8, COLORS.a);
  s += `<text x="${W / 2}" y="${H / 2 + 12}" text-anchor="middle" font-size="40" font-weight="800" fill="${COLORS.ink}">${sign === '-' ? '−' : '+'}</text>`;
  s += mixedSvgBody(b.w, b.n, b.d, 126, COLORS.b);
  return s + '</svg>';
}

/** Taking away shaded parts: one bar, some parts stay, some are taken away (hatched). */
export function subTakeAway(a2, c2, L, stage) {
  const D = a2 - c2;
  const row = { label: { n: a2, d: L }, parts: L, fills: Array.from({ length: L }, (_, i) => (i < D ? 'a' : i < a2 ? 'b' : null)) };
  if (stage >= 6) row.marks = [{ from: 0, count: D, label: D > 0 ? { n: D, d: L } : undefined }];
  let h = barsSVG([row], `A bar cut into ${L} equal parts with ${a2} shaded. ${c2} of the shaded parts are taken away (hatched), leaving ${D} shaded parts.`);
  h += legend(`stays: ${D} of ${L}`, `taken away: ${c2} of ${L}`);
  h += `<div class="calc calc-frac" role="group" aria-label="${a2} minus ${c2} equals ${D}">${fmt(`{${a2}/${L}} − {${c2}/${L}}`)} <span class="eq">=</span> ${fmt(`{${D}/${L}}`)}</div>`;
  return h;
}

/** Regrouping one whole into equal parts so there are enough to take away. */
export function regroupPic(a2, c2, L) {
  const rows = [
    { label: { n: a2, d: L }, parts: L, fills: Array.from({ length: L }, (_, i) => (i < a2 ? 'a' : null)) },
    { label: '1 whole', parts: L, fills: Array.from({ length: L }, () => 'b') }
  ];
  let h = barsSVG(rows, `The fraction bar has ${a2} of ${L} parts shaded. Under it, 1 whole traded in is also ${L} parts. Together that is ${a2 + L} parts, enough to take away ${c2}.`);
  h += legend(`what we have: {${a2}/${L}}`, `1 whole traded in = {${L}/${L}}`);
  h += callout(`{${a2}/${L}} + {${L}/${L}} = {${a2 + L}/${L}}`);
  return h;
}
