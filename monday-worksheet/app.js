// Weekly Math Review (one page set per day): a Learn page and a Homework page with step-by-step help.
import { SKILLS, PROBLEMS, skillById, problemById, DAY, DAY_KEY } from './lib/content.js';
import { grade } from './lib/grade.js';
import { diagnose } from './lib/diagnose.js';
import { similar } from './lib/practice.js';
import { fmt, speech, GLOSSARY } from './lib/richtext.js';
import * as store from './lib/storage.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const app = $('#app'), announcer = $('#announcer'), notice = $('#notice');
const L = DAY.label, NUMWORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const skillIds = SKILLS.map((s) => s.id), problemIds = PROBLEMS.map((p) => p.id);

/* ------------------------------------------------------------------ state */
let ls = null;
try { ls = window.localStorage; } catch { ls = null; }
const loaded = ls ? store.load(ls, skillIds, problemIds, DAY_KEY) : { state: store.blank(), canSave: false, recovered: false };
const state = loaded.state;
let canSave = loaded.canSave;
function showNotice(text) { notice.textContent = text; notice.hidden = false; }
if (!canSave) showNotice('This browser is not letting the page save your work. You can keep going, but your answers will be lost if you leave or refresh.');
else if (loaded.recovered) showNotice('Your saved work could not be read, so this page started fresh. A copy was kept in case it can be recovered.');
function persist() {
  if (!canSave) return;
  if (!store.save(ls, state, DAY_KEY)) { canSave = false; showNotice('Your work could not be saved on this device. You can keep going, but it may be lost if you leave or refresh.'); }
}
const announce = (t) => { announcer.textContent = ''; setTimeout(() => { announcer.textContent = t; }, 30); };
const plans = new Map();
const planOf = (item) => { if (!plans.has(item)) plans.set(item, item.plan()); return plans.get(item); };

/* --------------------------------------------------------------- read aloud */
const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
let speaking = false;
function stopSpeech() { if (canSpeak) { try { speechSynthesis.cancel(); } catch { /* ignore */ } } speaking = false; const b = $('[data-act="stop-audio"]'); if (b) b.disabled = true; }
function readAloud(text) {
  if (!canSpeak) return;
  stopSpeech();
  const u = new SpeechSynthesisUtterance(speech(text)); u.rate = 0.92;
  u.onend = u.onerror = () => { speaking = false; const b = $('[data-act="stop-audio"]'); if (b) b.disabled = true; };
  speaking = true; speechSynthesis.speak(u);
  const b = $('[data-act="stop-audio"]'); if (b) b.disabled = false;
}

/* ------------------------------------------------------ answer widgets (shared) */
function widgetHtml(kind, uid, saved = {}, noWhole = false) {
  if (kind === 'number') return `<label class="ans-label" for="${uid}-v">Your answer</label><input id="${uid}-v" class="ans ans-number" data-field="value" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(saved.value || '')}">`;
  if (kind === 'fraction') {
    return `<div class="fin" role="group" aria-label="Your answer">
      ${noWhole ? '' : `<div class="fin-whole"><label for="${uid}-w">Whole number<small> (if any)</small></label><input id="${uid}-w" class="ans ans-int" data-field="whole" inputmode="numeric" autocomplete="off" value="${esc(saved.whole || '')}"></div>`}
      <div class="fin-frac"><input class="ans ans-int" data-field="num" inputmode="numeric" autocomplete="off" aria-label="Top number of the fraction (numerator)" value="${esc(saved.num || '')}"><span class="fin-bar" aria-hidden="true"></span><input class="ans ans-int" data-field="den" inputmode="numeric" autocomplete="off" aria-label="Bottom number of the fraction (denominator)" value="${esc(saved.den || '')}"></div>
    </div>`;
  }
  const opts = [['>', 'greater than'], ['<', 'less than'], ['=', 'equal to']];
  return `<fieldset class="cmp"><legend>Choose the symbol</legend>${opts.map(([sym, word]) => `<label class="cmp-opt"><input type="radio" name="${uid}-cmp" data-field="value" value="${sym}"${saved.value === sym ? ' checked' : ''}><span class="cmp-face"><span aria-hidden="true">${sym === '>' ? '&gt;' : sym === '<' ? '&lt;' : '='}</span><span class="sr-only">${word}</span></span></label>`).join('')}</fieldset>`;
}
function readWidget(root) {
  const o = {};
  $$('[data-field]', root).forEach((el) => { if (el.type === 'radio') { if (el.checked) o.value = el.value; } else o[el.dataset.field] = el.value; });
  return o;
}
function displayHtml(display, uid, saved = {}) {
  if (display.compare) {
    const [l, r] = display.compare, sym = saved.value || '';
    return `<span class="mathline">${fmt(l)}<span class="slot" data-slot="${uid}"><span aria-hidden="true">${sym ? esc(sym) : '?'}</span><span class="sr-only">${sym ? (sym === '>' ? 'greater than' : sym === '<' ? 'less than' : 'equal to') : 'your symbol goes here'}</span></span>${fmt(r)}</span>`;
  }
  return `<span class="mathline">${fmt(display.text)}</span>`;
}
const SYM_WORD = { '>': 'greater than', '<': 'less than', '=': 'equal to' };
function updateSlot(root) {
  const slot = $('.slot', root); if (!slot) return;
  const r = $('input[type=radio]:checked', root), sym = r ? r.value : '';
  slot.innerHTML = `<span aria-hidden="true">${sym ? esc(sym) : '?'}</span><span class="sr-only">${sym ? SYM_WORD[sym] : 'your symbol goes here'}</span>`;
}
function feedbackHtml(fb, extra = '') {
  if (!fb || !fb.status) return '';
  const label = { correct: '✓ Correct', almost: 'Almost', wrong: 'Not yet', empty: 'Check your answer', invalid: 'Check your answer' }[fb.status] || '';
  const cls = fb.status === 'correct' ? 'ok' : fb.status === 'almost' ? 'almost' : 'bad';
  return `<div class="fb fb-${cls}"><strong class="fb-label">${label}</strong><span class="fb-msg">${fmt(fb.status === 'correct' ? (fb.msg || '').replace(/^Correct! ?/, '') || 'Great work.' : fb.msg || '')}</span>${extra}</div>`;
}

/* ------------------------------------------------------------- definitions */
let lastTerm = null;
function toggleTerm(btn) {
  const key = btn.dataset.term, host = btn.closest('p, li, h3, h4, .callout, .mathline, .pinstr') || btn.parentElement;
  const next = host.nextElementSibling;
  if (next && next.classList.contains('defcard') && next.dataset.term === key) { next.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
  $$('.defcard').forEach((d) => { const b = $(`.term[aria-controls="${d.id}"]`); if (b) b.setAttribute('aria-expanded', 'false'); d.remove(); });
  const [name, def] = GLOSSARY[key], id = 'def-' + Math.random().toString(36).slice(2, 8);
  const card = document.createElement('div');
  card.className = 'defcard'; card.id = id; card.dataset.term = key; card.setAttribute('role', 'note');
  card.innerHTML = `<p><strong>${esc(name)}</strong>: ${esc(def)}</p><button type="button" class="btn btn-small" data-act="close-def">Got it</button>`;
  host.after(card);
  btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', id); lastTerm = btn;
}
function closeDefs() {
  $$('.defcard').forEach((d) => d.remove());
  $$('.term[aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (lastTerm && document.contains(lastTerm)) lastTerm.focus();
}

/* ============================================================= LEARN PAGE */
const learnQuery = (from) => (from ? `?from=${from}` : '');
let learnFrom = null;

function renderLearn(idArg, params) {
  stopSpeech();
  const ids = [...skillIds, 'ready'];
  const id = ids.includes(idArg) ? idArg : state.learn.current;
  learnFrom = problemIds.includes(Number(params.get('from'))) ? Number(params.get('from')) : null;
  if (id !== 'ready') { state.learn.current = id; persist(); }
  const idx = ids.indexOf(id), total = skillIds.length;
  const tried = skillIds.filter((s) => state.learn.tries[s] && state.learn.tries[s].status === 'correct').length;
  const fromBar = learnFrom ? `<div class="from-bar"><a class="btn btn-primary" href="#/homework/${learnFrom}">← Back to Problem ${learnFrom}</a><span>Your homework answers are saved.</span></div>` : '';
  const nav = (pos) => `<nav class="skill-nav" aria-label="${pos === 'top' ? 'Choose a skill' : 'Skill navigation'}">
      <button type="button" class="btn" data-go="${idx > 0 ? ids[idx - 1] : ''}"${idx === 0 ? ' disabled' : ''}>← Previous</button>
      ${pos === 'top' ? `<div class="select-wrap"><label for="skillSelect">Skill</label><select id="skillSelect">${SKILLS.map((s, i) => `<option value="${s.id}"${s.id === id ? ' selected' : ''}>${i + 1}. ${esc(s.name)}</option>`).join('')}<option value="ready"${id === 'ready' ? ' selected' : ''}>✓ I'm ready for homework</option></select></div>` : '<span class="nav-gap"></span>'}
      <button type="button" class="btn btn-primary" data-go="${idx < ids.length - 1 ? ids[idx + 1] : ''}"${idx === ids.length - 1 ? ' disabled' : ''}>${id === skillIds[total - 1] ? 'Finish →' : 'Next →'}</button>
    </nav>`;
  app.className = 'page page-learn';
  let body;
  if (id === 'ready') body = readyHtml(tried);
  else body = skillCardHtml(skillById(id), idx);
  app.innerHTML = `
    <section class="page-head"><p class="eyebrow">${L}'s Math Review</p><h1 id="page-title" tabindex="-1">Learn ${L}'s Skills</h1>
      <p class="lead">${cap(NUMWORD[SKILLS.length])} skills, one at a time. Tap <b>Show Next Step</b> to see how each one works, then try one yourself.</p>
      <a class="btn" href="#/homework">Go straight to homework →</a></section>
    ${fromBar}
    ${nav('top')}
    <p class="progress-line">${id === 'ready' ? `All ${SKILLS.length} skills seen` : `Skill ${idx + 1} of ${total}`} · Try It Together done: ${tried} of ${total}</p>
    ${body}
    ${nav('bottom')}`;
  const skill = id === 'ready' ? null : skillById(id);
  document.title = (skill ? `Skill ${idx + 1}: ${skill.name}` : 'Ready for homework') + ` · ${L}'s Math Review`;
  if (skill) { updateExample(skill); restoreTry(skill); }
}

function skillCardHtml(skill, idx) {
  const plan = planOf(skill), spec = skill.trySpec(), kind = spec.kind;
  const widgetKind = kind === 'compare' ? 'compare' : kind === 'fraction' ? 'fraction' : 'number';
  const uid = 'try-' + skill.id;
  return `<article class="skill-card" data-skill="${skill.id}" aria-labelledby="skill-h">
    <h2 id="skill-h"><span class="skill-num">${idx + 1}</span> ${esc(skill.name)}</h2>
    <section class="means" aria-labelledby="means-h"><h3 id="means-h">What it means</h3><p>${fmt(skill.mean)}</p></section>
    <div class="audio-row" role="group" aria-label="Read aloud">
      <button type="button" class="btn" data-act="read-aloud"${canSpeak ? '' : ' disabled'}>🔊 Read Aloud</button>
      <button type="button" class="btn" data-act="stop-audio" disabled>⏹ Stop Audio</button>
      ${canSpeak ? '' : '<span class="muted">Read Aloud is not available on this device.</span>'}
    </div>
    <section class="example" aria-labelledby="ex-h">
      <h3 id="ex-h">Worked example</h3>
      <p class="ex-title">${fmt(skill.exTitle)}</p>
      <div class="step-controls">
        <button type="button" class="btn btn-primary btn-big" data-act="learn-next">Show Next Step</button>
        <button type="button" class="btn" data-act="learn-back">Back One Step</button>
        <button type="button" class="btn btn-link" data-act="learn-reset">Start Over</button>
        <span class="step-count" id="exCount"></span>
      </div>
      <div class="viz-box" id="exViz"></div>
      <ol class="steps" id="exSteps"></ol>
    </section>
    <section class="try" aria-labelledby="try-h" data-skill-try="${skill.id}">
      <h3 id="try-h">Try It Together</h3>
      <p class="pinstr">${fmt(skill.tryPrompt)}</p>
      <div class="pdisplay" id="${uid}-disp">${displayHtml(skill.tryDisplay, uid, (state.learn.tries[skill.id] || {}).input)}</div>
      <div class="answer-row" data-widget>${widgetHtml(widgetKind, uid, (state.learn.tries[skill.id] || {}).input, skill.kind === 'simplify')}
        <button type="button" class="btn btn-primary btn-big" data-act="try-check">Check Answer</button></div>
      <div class="feedback" data-feedback role="status" aria-live="polite"></div>
    </section>
    <p class="to-hw"><a class="btn" href="#/homework">Go to ${L}'s homework →</a></p>
  </article>`;
}

function readyHtml(tried) {
  const hwDone = PROBLEMS.filter((p) => (state.hw.results[p.id] || {}).correct).length;
  return `<section class="ready-card" aria-labelledby="ready-h">
    <h2 id="ready-h">You have seen all ${SKILLS.length} skills!</h2>
    <p>Use this page any time you want to look at a skill again. Your homework answers stay saved.</p>
    <ul class="ready-list">${SKILLS.map((s, i) => `<li><a href="#/learn/${s.id}${learnQuery(learnFrom)}">${i + 1}. ${esc(s.name)}</a> <span class="tag ${(state.learn.tries[s.id] || {}).status === 'correct' ? 'tag-ok' : ''}">${(state.learn.tries[s.id] || {}).status === 'correct' ? '✓ Tried it' : 'Not tried yet'}</span></li>`).join('')}</ul>
    <p class="ready-cta"><a class="btn btn-primary btn-xl" href="#/homework">I’m Ready—Start ${L}’s Homework</a></p>
    ${hwDone ? `<p class="muted">You have already finished ${hwDone} of 10 homework problems.</p>` : ''}
  </section>`;
}

function updateExample(skill) {
  const plan = planOf(skill), n = plan.steps.length, k = Math.min(state.learn.steps[skill.id] || 0, n);
  $('#exViz').innerHTML = k ? plan.visual(k) : '<p class="viz-empty">Tap <b>Show Next Step</b> to start building the solution.</p>';
  $('#exSteps').innerHTML = plan.steps.slice(0, k).map((s, i) => `<li class="step${i === k - 1 ? ' latest' : ''}"><h4>${esc(s.title)}</h4><p>${fmt(s.text)}</p><p class="why"><b>Why it works:</b> ${fmt(s.why)}</p></li>`).join('');
  $('#exCount').textContent = `Step ${k} of ${n}`;
  const next = $('[data-act="learn-next"]'); next.disabled = k >= n; next.textContent = k >= n ? 'All steps shown' : k === 0 ? 'Show Next Step' : 'Show Next Step';
  $('[data-act="learn-back"]').disabled = k === 0;
  $('[data-act="learn-reset"]').disabled = k === 0;
}
function restoreTry(skill) {
  const t = state.learn.tries[skill.id];
  if (t && t.status) $('[data-feedback]', app).innerHTML = feedbackHtml(t);
}
function learnReadText(skill) {
  const plan = planOf(skill), k = state.learn.steps[skill.id] || 0;
  return `${skill.name}. ${skill.mean} Worked example. ${skill.exTitle} ` + plan.steps.slice(0, k).map((s, i) => `Step ${i + 1}. ${s.title}. ${s.text} Why it works: ${s.why}`).join(' ') + (k === 0 ? ' Tap Show Next Step to build the solution.' : '');
}

/* ========================================================== HOMEWORK PAGE */
const resultOf = (id) => state.hw.results[id] || (state.hw.results[id] = { correct: false, mode: null, attempts: 0, hinted: false, solutionViewed: false });
const helpOf = (id) => state.hw.help[id] || (state.hw.help[id] = { open: false, meaning: false, steps: 0, why: false });
function statusOf(id) {
  const r = state.hw.results[id] || {};
  if (r.correct) return { cls: 'done-' + (r.mode || 'independent'), label: r.mode === 'solution' ? '✓ After the solution' : r.mode === 'hinted' ? '✓ With hints' : '✓ On my own' };
  if (r.solutionViewed) return { cls: 'viewed', label: 'Solution viewed' };
  if (r.hinted) return { cls: 'hinting', label: 'Using hints' };
  if (r.attempts) return { cls: 'trying', label: 'Keep trying' };
  return { cls: 'todo', label: 'Not started' };
}
function summaryHtml() {
  const all = PROBLEMS.map((p) => state.hw.results[p.id] || {});
  const done = all.filter((r) => r.correct).length;
  const own = all.filter((r) => r.correct && r.mode === 'independent').length, hint = all.filter((r) => r.correct && r.mode === 'hinted').length;
  const sol = all.filter((r) => (r.correct && r.mode === 'solution') || (!r.correct && r.solutionViewed)).length;
  return `<h2 id="sum-h">My progress</h2><p class="sum-big"><b>${done}</b> of 10 correct</p>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${done}" aria-label="Problems correct"><span style="width:${done * 10}%"></span></div>
    <ul class="sum-list"><li><b>${own}</b> on my own</li><li><b>${hint}</b> with hints</li><li><b>${sol}</b> with the solution</li></ul>`;
}
function updateSummary() { const s = $('#hwSummary'); if (s) s.innerHTML = summaryHtml(); }

function cardHtml(p) {
  const uid = 'p' + p.id, saved = state.hw.answers[p.id] || {}, st = statusOf(p.id), h = helpOf(p.id);
  const noWhole = p.kind === 'simplify';
  return `<article class="pcard" id="problem-${p.id}" data-id="${p.id}" tabindex="-1" aria-labelledby="ph-${p.id}">
    <header class="pcard-head">
      <span class="pnum" id="ph-${p.id}"><span class="sr-only">Problem </span>${p.id}</span>
      <div class="ptext"><p class="pinstr">${fmt(p.instr)}</p><div class="pdisplay" data-display>${displayHtml(p.display, uid, saved)}</div></div>
      <button type="button" class="help-btn" data-help-toggle aria-expanded="${h.open ? 'true' : 'false'}" aria-controls="help-${p.id}" aria-label="Help with problem ${p.id}"><span class="help-q" aria-hidden="true">?</span><span class="help-word" aria-hidden="true">Help</span></button>
    </header>
    <p class="pstatus"><span class="chip chip-${st.cls}" data-status>${st.label}</span></p>${p.note ? `<p class="pnote">${esc(p.note)}</p>` : ''}
    <div class="answer-row" data-widget>${widgetHtml(p.widget, uid, saved, noWhole)}<button type="button" class="btn btn-primary btn-big" data-act="check">Check Answer</button></div>
    <div class="feedback" data-feedback role="status" aria-live="polite">${feedbackHtml(state.hw.feedback[p.id], modeNote(p.id))}</div>
    <div class="why-slot" data-why>${whyHtml(p.id)}</div>
    <section class="help" id="help-${p.id}" aria-label="Help for problem ${p.id}"${h.open ? '' : ' hidden'}>${h.open ? helpHtml(p) : ''}</section>
  </article>`;
}
function modeNote(id) {
  const r = state.hw.results[id], fb = state.hw.feedback[id];
  if (!r || !fb || fb.status !== 'correct') return '';
  return `<span class="fb-note">${r.mode === 'solution' ? 'You finished this one after seeing the solution.' : r.mode === 'hinted' ? 'You finished this one with hints.' : 'You did this one on your own!'}</span>`;
}

function helpHtml(p) {
  const h = helpOf(p.id), plan = planOf(p), r = state.hw.results[p.id] || {};
  const hc = plan.hintCount, n = r.solutionViewed ? plan.steps.length : hc, k = r.solutionViewed ? n : Math.min(h.steps, hc);
  const btn = (act, label, extra = '') => `<button type="button" class="btn help-act" data-help-act="${act}"${extra}>${label}</button>`;
  const hintLabel = r.solutionViewed || k >= hc ? 'That is all the hints' : k < 1 ? 'Give me a hint' : 'Give me another hint';
  let s = `<div class="help-primary" role="group" aria-label="Quick help for problem ${p.id}">
      ${btn('hint', hintLabel, r.solutionViewed || k >= hc ? ' disabled' : '')}
      ${btn('teach', 'Teach me this one', r.solutionViewed ? ' disabled' : '')}
    </div>
    <div class="help-actions" role="group" aria-label="Help choices for problem ${p.id}">
      ${btn('meaning', 'What does this mean?', ` aria-expanded="${h.meaning}"`)}
      ${btn('start', 'Help me start', k >= 1 ? ' disabled' : '')}
      ${btn('next', 'Show next step', k < 1 || k >= hc || r.solutionViewed ? ' disabled' : '')}
      ${btn('why', 'Why does this work?', ` aria-expanded="${h.why}"`)}
      ${btn('solution', 'Show full solution', r.solutionViewed ? ' disabled' : '')}
      <a class="btn help-act" data-help-act="review" href="#/learn/${p.skill}?from=${p.id}">Review this skill</a>
    </div>`;
  if (!r.solutionViewed && k >= hc) s += '<p class="help-note">That is all the hints. Now you try! If you are still stuck, tap Show full solution.</p>';
  else s += '<p class="help-note help-note-soft">Show full solution shows every step and the answer.</p>';
  s += '<div class="help-body">';
  if (h.meaning) s += `<section class="hsec"><h4>What does this mean?</h4><p>${fmt(p.meaning)}</p></section>`;
  for (let i = 1; i <= k; i++) {
    const st = plan.steps[i - 1];
    s += `<section class="hstep" id="hs-${p.id}-${i}" tabindex="-1" aria-label="Step ${i} of ${n}: ${esc(st.title)}"><h4><span class="hs-num">Step ${i} of ${n}</span> ${esc(st.title)}</h4><p>${fmt(st.text)}</p><div class="viz-box">${plan.visual(i)}</div></section>`;
  }
  if (h.why) s += `<section class="hsec"><h4>Why does this work?</h4><p>${fmt(p.coreWhy)}</p>${k ? `<ul class="why-list">${plan.steps.slice(0, k).map((st, i) => `<li><b>Step ${i + 1}:</b> ${fmt(st.why)}</li>`).join('')}</ul>` : ''}</section>`;
  if (r.solutionViewed) s += `<section class="hsec final"><h4>Full solution</h4><p class="final-answer">${fmt(plan.answerText)}</p></section>`;
  if (r.solutionViewed) s += practiceHtml(p);
  s += `</div><p class="help-close"><button type="button" class="btn btn-link" data-help-act="close">Close help</button></p>`;
  return s;
}
/* ------------------------------------------- "Now you try one like it" */
const prOf = (id) => state.hw.practice[id] || (state.hw.practice[id] = { n: 0, input: {}, status: '', msg: '' });
function practiceHtml(p) {
  const pr = prOf(p.id), it = similar(p, pr.n);
  if (!it) return '';
  const uid = `pr-${p.id}`;
  return `<section class="hsec practice" id="practice-${p.id}" tabindex="-1" aria-label="Practice problem like number ${p.id}">${practiceInner(p, it, pr, uid)}</section>`;
}
function practiceInner(p, it, pr, uid) {
  const done = pr.status === 'correct';
  return `<h4>Now you try one like it</h4><p class="pinstr">${fmt(it.instr)}</p>
    <div class="pdisplay" data-pdisplay>${displayHtml(it.display, uid, pr.input)}</div>
    <div class="answer-row" data-widget>${widgetHtml(it.widget, uid, pr.input, p.kind === 'simplify')}<button type="button" class="btn btn-primary" data-act="practice-check">Check</button></div>
    <div class="feedback" data-pfeedback aria-live="polite">${feedbackHtml(pr)}</div>
    <p class="practice-note">This is practice. It does not change your homework score.</p>
    <p><button type="button" class="btn${done ? ' btn-primary' : ''}" data-act="practice-next">Try another one like it</button></p>`;
}
function renderPractice(id) {
  const p = problemById(id), sec = $(`#practice-${id}`), it = similar(p, prOf(id).n);
  if (sec && it) sec.innerHTML = practiceInner(p, it, prOf(id), `pr-${id}`);
}
/* ----------------------------------------------- "Why was my answer wrong?" */
const whyOpen = new Set();
function whyHtml(id) {
  const fb = state.hw.feedback[id];
  if (!fb || !['wrong', 'almost'].includes(fb.status)) return '';
  const open = whyOpen.has(id);
  let s = `<button type="button" class="btn why-btn" data-act="why-wrong" aria-expanded="${open}" aria-controls="why-${id}">${open ? 'Hide the explanation' : 'Why was my answer wrong?'}</button>`;
  if (!open) return s;
  const p = problemById(id), d = diagnose(p, state.hw.answers[id] || {}), plan = planOf(p);
  s += `<section class="diag" id="why-${id}" aria-label="Why my answer to problem ${id} was not right"><h4>Your answer</h4><p class="diag-ans">${fmt(d.answer || '—')}</p><h4>What went wrong</h4>${d.what.map((w) => `<p>${fmt(w)}</p>`).join('')}`;
  if (d.check) s += `<h4>Check it yourself</h4><p>${fmt(d.check)}</p>`;
  const i = d.step ? plan.steps.findIndex((st) => d.step.test(st.title)) : -1;
  if (i >= 0 && i + 1 <= plan.hintCount) { const st = plan.steps[i]; s += `<h4>Look at this step</h4><section class="hstep"><h4><span class="hs-num">Step ${i + 1}</span> ${esc(st.title)}</h4><p>${fmt(st.text)}</p><div class="viz-box">${plan.visual(i + 1)}</div></section>`; }
  else if (i >= 0) s += `<h4>Where to look</h4><p>Look at the step called “${esc(plan.steps[i].title)}”. Tap the <b>?</b> for hints on it.</p>`;
  s += `<p class="diag-end">Fix it, then tap <b>Check Answer</b> again.</p></section>`;
  return s;
}
function renderWhy(id) { const slot = $(`#problem-${id} [data-why]`); if (slot) slot.innerHTML = whyHtml(id); }

function renderHelp(id, focusAct) {
  const card = $(`#problem-${id}`), p = problemById(id), h = helpOf(id), panel = $('.help', card), tog = $('[data-help-toggle]', card);
  panel.hidden = !h.open; tog.setAttribute('aria-expanded', String(h.open));
  panel.innerHTML = h.open ? helpHtml(p) : '';
  if (focusAct) { const el = $(`[data-help-act="${focusAct}"]:not([disabled])`, panel); if (el) el.focus(); }
}
function refreshStatus(id) {
  const card = $(`#problem-${id}`); if (!card) return;
  const st = statusOf(id), chip = $('[data-status]', card);
  chip.className = 'chip chip-' + st.cls; chip.textContent = st.label;
  updateSummary();
}

function renderHomework(idArg) {
  stopSpeech();
  app.className = 'page page-homework';
  app.innerHTML = `
    <section class="page-head"><p class="eyebrow">${L}'s Math Review</p><h1 id="page-title" tabindex="-1">${L}’s Homework</h1>
      <p class="lead">${cap(NUMWORD[PROBLEMS.length])} problems, one card each. Tap the <b>?</b> beside any problem to get help one step at a time.</p>
      <div class="head-actions"><a class="btn" href="#/learn">← Back to Learn</a><a class="btn btn-ghost" href="../index.html">Back to Math Lab</a></div></section>
    <section class="hw-summary" id="hwSummary" aria-labelledby="sum-h">${summaryHtml()}</section>
    <div class="cards">${PROBLEMS.map(cardHtml).join('')}</div>
    <section class="hw-foot">
      <a class="btn" href="#/learn">← Back to Learn</a><a class="btn" href="../index.html">Back to Math Lab</a>
      <span id="resetSlot"><button type="button" class="btn btn-link" data-act="reset-ask">Start ${L}’s homework over</button></span>
    </section>`;
  document.title = `${L}'s Homework · ${L}'s Math Review`;
  const id = Number(idArg);
  if (problemIds.includes(id)) { const c = $(`#problem-${id}`); c.scrollIntoView({ block: 'start' }); c.focus({ preventScroll: true }); }
}

function checkHomework(id) {
  const p = problemById(id), card = $(`#problem-${id}`), input = readWidget($('[data-widget]', card));
  state.hw.answers[id] = input;
  const res = grade(p.spec, input), r = resultOf(id);
  if (res.status !== 'empty' && res.status !== 'invalid') {
    r.attempts += 1;
    r.correct = res.status === 'correct';
    if (r.correct && !r.mode) r.mode = r.solutionViewed ? 'solution' : r.hinted ? 'hinted' : 'independent';
  }
  state.hw.feedback[id] = { status: res.status, msg: res.msg };
  state.hw.last = id;
  persist();
  $('[data-feedback]', card).innerHTML = feedbackHtml(state.hw.feedback[id], modeNote(id));
  whyOpen.delete(id); renderWhy(id);
  refreshStatus(id);
  announce(res.status === 'correct' ? 'Correct.' : res.status === 'almost' ? 'Almost.' : 'Not yet.');
}

function helpAction(id, act) {
  const h = helpOf(id), p = problemById(id), plan = planOf(p), n = plan.steps.length, hc = plan.hintCount, r = resultOf(id);
  let focus = act;
  if (act === 'meaning') h.meaning = !h.meaning;
  else if (act === 'why') { h.why = !h.why; if (h.why) r.hinted = true; }
  else if (act === 'hint') { if (h.steps < 1) h.steps = 1; else if (h.steps < hc) h.steps += 1; r.hinted = true; focus = 'hint'; }
  else if (act === 'teach') { h.steps = n; r.solutionViewed = true; r.hinted = true; focus = 'close'; }
  else if (act === 'start') { if (h.steps < 1) h.steps = 1; r.hinted = true; focus = 'next'; }
  else if (act === 'next') { if (h.steps >= 1 && h.steps < hc) h.steps += 1; r.hinted = true; }
  else if (act === 'solution') { h.steps = n; r.solutionViewed = true; r.hinted = true; focus = 'close'; }
  else if (act === 'close') { h.open = false; }
  persist();
  if (act === 'close') { renderHelp(id); const t = $(`#problem-${id} [data-help-toggle]`); t.focus(); }
  else renderHelp(id, focus);
  refreshStatus(id);
  if (act === 'start' || act === 'next' || act === 'solution' || act === 'hint' || act === 'teach') {
    const shown = r.solutionViewed ? n : Math.min(h.steps, hc), el = $(`#hs-${id}-${shown}`);
    if (act === 'teach') { const pe = $(`#practice-${id}`); if (pe) pe.scrollIntoView({ block: 'nearest' }); }
    else if (el) { el.scrollIntoView({ block: 'nearest' }); if (!$(`[data-help-act="${focus}"]:not([disabled])`, $(`#problem-${id}`))) el.focus({ preventScroll: true }); }
    announce(act === 'solution' || act === 'teach' ? 'Full solution shown. A practice problem is below it.' : `Step ${shown} of ${r.solutionViewed ? n : hc} shown.`);
  }
}

/* ------------------------------------------------------------------ events */
app.addEventListener('click', (e) => {
  const t = e.target.closest('button, a, .term');
  if (!t) return;
  if (t.classList.contains('term')) { toggleTerm(t); return; }
  if (t.dataset.act === 'close-def') { closeDefs(); return; }
  const card = t.closest('.pcard');
  if (t.matches('[data-help-toggle]')) {
    const id = Number(card.dataset.id), h = helpOf(id);
    h.open = !h.open; state.hw.last = id; persist(); renderHelp(id);
    if (h.open) $('.help', card).scrollIntoView({ block: 'nearest' });
    return;
  }
  if (t.dataset.helpAct && card && t.tagName === 'BUTTON') { helpAction(Number(card.dataset.id), t.dataset.helpAct); return; }
  if (t.dataset.helpAct === 'review') { state.hw.last = Number(card.dataset.id); persist(); return; }
  switch (t.dataset.act) {
    case 'check': checkHomework(Number(card.dataset.id)); break;
    case 'practice-check': {
      const id = Number(card.dataset.id), p = problemById(id), pr = prOf(id), it = similar(p, pr.n), sec = $(`#practice-${id}`);
      pr.input = readWidget($('[data-widget]', sec));
      const res = grade(it.spec, pr.input); pr.status = res.status; pr.msg = res.msg; persist();
      $('[data-pfeedback]', sec).innerHTML = feedbackHtml(pr);
      announce(res.status === 'correct' ? 'Correct.' : res.status === 'almost' ? 'Almost.' : 'Not yet.');
      break;
    }
    case 'practice-next': {
      const id = Number(card.dataset.id), pr = prOf(id);
      pr.n = (pr.n + 1) % 50; pr.input = {}; pr.status = ''; pr.msg = ''; persist(); renderPractice(id);
      const first = $(`#practice-${id} input:not([type=radio])`) || $(`#practice-${id} input`); if (first) first.focus();
      announce('Here is a new practice problem.');
      break;
    }
    case 'why-wrong': { const id = Number(card.dataset.id); if (whyOpen.has(id)) whyOpen.delete(id); else { whyOpen.add(id); const r = resultOf(id); r.hinted = true; persist(); refreshStatus(id); } renderWhy(id); const b2 = $(`#problem-${id} [data-act=why-wrong]`); if (b2) b2.focus(); break; }
    case 'reset-ask': $('#resetSlot').innerHTML = '<span class="reset-ask">Clear all my homework answers and progress? <button type="button" class="btn btn-danger" data-act="reset-yes">Yes, start over</button> <button type="button" class="btn" data-act="reset-no">Keep my work</button></span>'; $('[data-act="reset-no"]').focus(); break;
    case 'reset-no': $('#resetSlot').innerHTML = `<button type="button" class="btn btn-link" data-act="reset-ask">Start ${L}’s homework over</button>`; $('[data-act="reset-ask"]').focus(); break;
    case 'reset-yes': state.hw = store.blank().hw; persist(); renderHomework(); $('#page-title').focus(); announce('Homework cleared.'); break;
    case 'learn-next': case 'learn-back': case 'learn-reset': {
      const skill = skillById($('.skill-card').dataset.skill), n = planOf(skill).steps.length, k = state.learn.steps[skill.id] || 0;
      state.learn.steps[skill.id] = t.dataset.act === 'learn-next' ? Math.min(n, k + 1) : t.dataset.act === 'learn-back' ? Math.max(0, k - 1) : 0;
      persist(); updateExample(skill);
      const kk = state.learn.steps[skill.id];
      announce(kk ? `Step ${kk} of ${n}: ${planOf(skill).steps[kk - 1].title}` : 'Back at the start.');
      if (!t.disabled) t.focus(); else { const alt = $('[data-act="learn-back"]:not([disabled])') || $('[data-act="learn-next"]:not([disabled])'); if (alt) alt.focus(); }
      break;
    }
    case 'read-aloud': readAloud(learnReadText(skillById($('.skill-card').dataset.skill))); break;
    case 'stop-audio': stopSpeech(); break;
    case 'try-check': {
      const skill = skillById($('.skill-card').dataset.skill), box = $('.try'), input = readWidget($('[data-widget]', box));
      const res = grade(skill.trySpec(), input);
      state.learn.tries[skill.id] = { input, status: res.status, msg: res.msg };
      persist(); $('[data-feedback]', box).innerHTML = feedbackHtml(state.learn.tries[skill.id]);
      $('.progress-line').textContent = $('.progress-line').textContent.replace(/Try It Together done: \d+ of \d+/, `Try It Together done: ${skillIds.filter((s) => (state.learn.tries[s] || {}).status === 'correct').length} of ${skillIds.length}`);
      announce(res.status === 'correct' ? 'Correct.' : res.status === 'almost' ? 'Almost.' : 'Not yet.');
      break;
    }
    default:
      if (t.dataset.go !== undefined && t.dataset.go) { location.hash = `#/learn/${t.dataset.go}${learnQuery(learnFrom)}`; }
  }
});
app.addEventListener('input', (e) => {
  const f = e.target.closest('[data-field]'); if (!f) return;
  const card = f.closest('.pcard'), box = f.closest('.try'), prac = f.closest('.practice');
  if (prac && card) { const pr = prOf(Number(card.dataset.id)); pr.input = readWidget($('[data-widget]', prac)); persist(); if (f.type === 'radio') updateSlot($('[data-pdisplay]', prac)); return; }
  if (card) { const id = Number(card.dataset.id); state.hw.answers[id] = readWidget($('[data-widget]', card)); state.hw.last = id; persist(); if (f.type === 'radio') updateSlot($('[data-display]', card)); }
  else if (box) {
    const id = box.dataset.skillTry, prev = state.learn.tries[id] || {};
    state.learn.tries[id] = { input: readWidget($('[data-widget]', box)), status: prev.status || '', msg: prev.msg || '' }; persist();
    if (f.type === 'radio') updateSlot($('.pdisplay', box));
  }
});
app.addEventListener('change', (e) => { if (e.target.id === 'skillSelect') location.hash = `#/learn/${e.target.value}${learnQuery(learnFrom)}`; });
app.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('input.ans')) {
    const card = e.target.closest('.pcard'), box = e.target.closest('.try');
    if (card && e.target.closest('.practice')) $('[data-act="practice-check"]', card).click();
    else if (card) checkHomework(Number(card.dataset.id));
    else if (box) $('[data-act="try-check"]', box).click();
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('.defcard')) closeDefs(); });

/* ------------------------------------------------------------------ router */
function route(first) {
  const h = location.hash.replace(/^#\/?/, ''), [path, q] = h.split('?'), seg = path.split('/').filter(Boolean), params = new URLSearchParams(q || '');
  const page = seg[0] === 'homework' ? 'homework' : 'learn';
  if (seg[0] === 'homework') renderHomework(seg[1]); else renderLearn(seg[1], params);
  $$('.top-nav [data-nav]').forEach((a) => { if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (!first && !(seg[0] === 'homework' && problemIds.includes(Number(seg[1])))) { window.scrollTo(0, 0); const t = $('#page-title'); if (t) t.focus({ preventScroll: true }); }
}
window.addEventListener('hashchange', () => route(false));
window.addEventListener('pagehide', stopSpeech);
route(true);
