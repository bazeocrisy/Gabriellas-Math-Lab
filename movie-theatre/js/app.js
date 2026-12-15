/* Gabriella's Movie Theatre Math Workbook: page shell, auto-save, tutor. */
(function () {
  'use strict';
  var WB = window.WORKBOOK.worksheets, G = window.GFX, MV = window.MV;
  var TOTAL = WB.length;
  var n = +document.body.getAttribute('data-ws') || 0;   // 0 = home
  var STORE_KEY = 'gabriella-movie-theatre-workbook:v1';

  /* ---------------- storage ---------------- */
  var storageOK = true, data = {};
  try { data = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { storageOK = false; data = {}; }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); storageOK = true; }
    catch (e) { storageOK = false; }
    showSaved();
  }
  function keyFor(id) { return 'ws' + n + ':' + id; }

  function href(i) { return i === 0 ? 'index.html' : 'worksheet-' + i + '.html'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------------- header + navigation ---------------- */
  function header() {
    var cur = n ? WB[n - 1] : null;
    var prev = n > 1 ? '<a class="nbtn" href="' + href(n - 1) + '" data-nav="prev"><span aria-hidden="true">◀</span> Previous</a>'
      : '<span class="nbtn disabled" aria-disabled="true" data-nav="prev"><span aria-hidden="true">◀</span> Previous</span>';
    var next = n < TOTAL ? '<a class="nbtn" href="' + href(n + 1) + '" data-nav="next">' + (n === 0 ? 'Start Worksheet 1' : 'Next') + ' <span aria-hidden="true">▶</span></a>'
      : '<span class="nbtn disabled" aria-disabled="true" data-nav="next">Next <span aria-hidden="true">▶</span></span>';
    var strip = '';
    for (var i = 1; i <= TOTAL; i++) {
      strip += '<a class="strip-tix' + (i === n ? ' current' : '') + '" href="' + href(i) + '"' + (i === n ? ' aria-current="page"' : '') +
        ' title="Worksheet ' + i + ': ' + esc(WB[i - 1].short) + '"><span class="st-num">' + i + '</span><span class="st-name">' + esc(WB[i - 1].short) + '</span></a>';
    }
    return '<div class="sticky" id="sticky"><header class="topbar">' +
      '<a class="brand" href="index.html" aria-label="Home">' + G.reel() + '<span><small>Gabriella’s</small><b>Movie Theatre Math</b></span></a>' +
      '<nav class="nav" aria-label="Worksheet navigation"><a class="nbtn home' + (n === 0 ? ' current' : '') + '" href="index.html" data-nav="home"><span aria-hidden="true">🏠</span> Home</a>' + prev + next + '</nav>' +
      '<div class="now-showing" aria-live="polite">' + (cur
        ? '<span class="ns-label">NOW SHOWING</span><span class="ns-title" id="current-ws">Worksheet ' + n + ' of ' + TOTAL + ': ' + esc(cur.short) + '</span>'
        : '<span class="ns-label">WELCOME</span><span class="ns-title" id="current-ws">Home: choose a worksheet</span>') + '</div>' +
      '</header>' +
      '<nav class="strip" aria-label="All worksheets">' + strip + '</nav></div>';
  }

  function toolbar() {
    return '<div class="toolbar">' +
      '<button type="button" class="tbtn" id="print-answers"><span aria-hidden="true">🖨️</span> Print with my answers</button>' +
      '<button type="button" class="tbtn" id="print-blank"><span aria-hidden="true">🖨️</span> Print blank worksheet</button>' +
      '<span class="saved" id="saved" role="status">' + (storageOK ? '💾 Your answers save automatically on this computer.' : '⚠️ This browser is not letting the page save answers.') + '</span>' +
      '</div>';
  }

  var savedTimer;
  function showSaved() {
    var el = document.getElementById('saved');
    if (!el) return;
    if (!storageOK) { el.textContent = '⚠️ Could not save. This browser is blocking saving (private mode?).'; el.className = 'saved warn'; return; }
    var t = new Date();
    el.textContent = '✓ Saved at ' + t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    el.className = 'saved flash';
    clearTimeout(savedTimer);
    savedTimer = setTimeout(function () { el.className = 'saved'; }, 1200);
  }

  /* ---------------- home page ---------------- */
  function home() {
    var tix = WB.map(function (w) {
      var filled = Object.keys(data).filter(function (k) { return k.indexOf('ws' + w.n + ':') === 0 && String(data[k]).trim(); }).length;
      return '<a class="home-ticket" href="' + href(w.n) + '">' +
        '<span class="ht-num">' + w.n + '</span>' +
        '<span class="ht-body"><span class="ht-title">' + esc(w.short) + '</span><span class="ht-skill">' + esc(w.skill) + '</span>' +
        (filled ? '<span class="ht-started">✏️ Started</span>' : '') + '</span>' +
        '<span class="ht-stub" aria-hidden="true">ADMIT<br>ONE</span></a>';
    }).join('');
    var flags = [], seen = {};
    WB.forEach(function (w) {
      Object.keys(w.tutors).forEach(function (id) {
        var f = w.tutors[id].flag;
        if (f && !seen[f]) { seen[f] = 1; flags.push('<li><b>Worksheet ' + w.n + ' (' + esc(w.short) + '), ' + esc(w.tutors[id].title) + ':</b> ' + f + '</li>'); }
      });
    });
    return '<section class="marquee">' +
      '<div class="bulbs" aria-hidden="true"></div>' +
      '<div class="marquee-inner">' + G.popcorn() +
      '<div><p class="mq-kicker">Starring Gabriella</p><h1>Movie Theatre Math Workbook</h1>' +
      '<p class="mq-sub">9 worksheets. You run your own movie theatre, and your own math teacher is beside every problem.</p></div>' + G.camera() + '</div>' +
      '<div class="bulbs" aria-hidden="true"></div></section>' +
      '<section class="how">' +
      '<div><b>✏️ Type your answers</b>in the boxes on each worksheet.</div>' +
      '<div><b>💾 Saved automatically</b>on this computer, every time you type.</div>' +
      '<div><b><span class="q fake">?</span> Click a question mark</b>and Professor Popcorn shows you how to solve it, step by step.</div>' +
      '<div><b>🖨️ Print any worksheet</b>blank (to do on paper) or with your answers.</div>' +
      '</section>' +
      '<h2 class="home-h">Choose a worksheet</h2><div class="home-grid">' + tix + '</div>' +
      '<details class="grownups"><summary>For grown-ups: questions in the original worksheets that are unclear (' + flags.length + ')</summary>' +
      '<p>The original wording is kept exactly. Where a question is ambiguous or its numbers do not quite agree, the tutor explains the interpretation it teaches and shows this note.</p><ul>' + flags.join('') + '</ul></details>' +
      '<p class="erase-all"><a class="nbtn small" href="../">← Back to NumberNova</a> <button type="button" class="linkbtn" id="erase-all">Erase ALL saved answers in every worksheet…</button></p>' +
      '<p class="credit">Worksheets ©Teaching With A Mountain View</p>';
  }

  /* ---------------- worksheet page ---------------- */
  function worksheet() {
    var w = WB[n - 1];
    return toolbar() +
      '<article class="paper" id="paper" aria-labelledby="ws-heading">' +
      '<div class="ws-badge" id="ws-heading">Worksheet ' + n + ' of ' + TOTAL + '</div>' +
      w.html() +
      '<p class="credit">©Teaching With A Mountain View</p></article>' +
      '<div class="page-foot"><button type="button" class="linkbtn" id="erase-page">Erase my answers on this page…</button>' +
      '<span class="pf-nav">' + (n > 1 ? '<a class="nbtn small" href="' + href(n - 1) + '">◀ Previous</a>' : '') +
      '<a class="nbtn small" href="index.html">🏠 Home</a>' + (n < TOTAL ? '<a class="nbtn small" href="' + href(n + 1) + '">Next ▶</a>' : '') + '</span></div>';
  }

  /* ---------------- tutor ---------------- */
  var tutorEl, lastHelpBtn;
  function vizHTML(spec, idx) {
    var v = MV.build(spec);
    var steps = v.phases.map(function (p, i) { return '<li data-p="' + (i + 1) + '">' + p + '</li>'; }).join('');
    return '<div class="viz" data-phase="0" data-max="' + v.phases.length + '" id="viz-' + idx + '">' +
      '<div class="viz-title">' + v.title + '</div>' +
      '<div class="viz-body"><div class="viz-paper">' + v.html + '</div>' +
      '<ol class="viz-steps">' + steps + '</ol></div>' +
      '<div class="viz-ctrl"><button type="button" class="vbtn" data-v="back">◀ Back</button>' +
      '<span class="viz-count">Step 0 of ' + v.phases.length + '</span>' +
      '<button type="button" class="vbtn primary" data-v="next">Next step ▶</button>' +
      '<button type="button" class="vbtn" data-v="all">Show all steps</button>' +
      '<button type="button" class="vbtn" data-v="reset">Start over</button></div></div>';
  }
  function setPhase(viz, p) {
    var max = +viz.getAttribute('data-max');
    p = Math.max(0, Math.min(max, p));
    viz.setAttribute('data-phase', p);
    viz.querySelectorAll('.pc').forEach(function (c) {
      var k = +c.getAttribute('data-k');
      c.classList.toggle('hide', k > p);
      c.classList.toggle('now', k === p && k > 0);
    });
    viz.querySelectorAll('.viz-steps li').forEach(function (li) {
      var k = +li.getAttribute('data-p');
      li.classList.toggle('shown', k <= p);
      li.classList.toggle('now', k === p);
    });
    viz.querySelector('.viz-count').textContent = p === 0 ? 'Ready: press Next step' : 'Step ' + p + ' of ' + max;
    viz.querySelector('[data-v="back"]').disabled = p === 0;
    viz.querySelector('[data-v="next"]').disabled = p === max;
    // keep the newest step visible by scrolling only the step list (the paper layout stays in view)
    var ol = viz.querySelector('.viz-steps'), now = ol.querySelector('li.now');
    if (now) { var bottom = now.offsetTop + now.offsetHeight - ol.clientHeight + 6; if (bottom > ol.scrollTop) ol.scrollTop = bottom; if (now.offsetTop < ol.scrollTop) ol.scrollTop = now.offsetTop; }
    else ol.scrollTop = 0;
  }

  function openTutor(id, btn) {
    var t = WB[n - 1].tutors[id];
    if (!t) return;
    lastHelpBtn = btn;
    document.querySelectorAll('.helping').forEach(function (e) { e.classList.remove('helping'); });
    var row = btn.closest('tr') || btn.closest('.qline') || btn.closest('.ext-box') || btn.closest('li') || btn.parentNode;
    row.classList.add('helping');
    var vi = 0, sec = [];
    sec.push('<section class="t-sec t-ask"><h4><span>1</span> What is the question asking?</h4><div>' + t.ask + '</div></section>');
    sec.push('<section class="t-sec t-op"><h4><span>2</span> Which operation? Why?</h4><div class="op-badge">' + t.op + '</div><div>' + t.why + '</div></section>');
    var solve = (t.setup ? '<div>' + t.setup + '</div>' : '') +
      (t.visuals || []).map(function (s) { return vizHTML(s, vi++); }).join('') + (t.after ? '<div class="after">' + t.after + '</div>' : '');
    sec.push('<section class="t-sec t-solve"><h4><span>3</span> ' + (t.creative ? 'How to do it' : 'Let’s solve it, step by step') + '</h4>' + solve + '</section>');
    sec.push('<section class="t-sec t-ans"><h4><span>4</span> ' + (t.creative ? 'What makes a good answer' : 'The answer') + '</h4><div>' + t.answer + '</div></section>');
    sec.push('<section class="t-sec t-check"><h4><span>5</span> ' + (t.creative ? 'Check it' : 'Check it (verify)') + '</h4><div>' + t.check + '</div>' +
      (t.checkVisuals || []).map(function (s) { return vizHTML(s, vi++); }).join('') + '</section>');
    if (t.flag) sec.push('<section class="t-flag"><h4>🚩 Note: this question is unclear in the original worksheet</h4><div>' + t.flag + '</div></section>');

    tutorEl.innerHTML = '<div class="tutor-head">' + G.mascot() + '<div><div class="t-kicker">Professor Popcorn, your math teacher</div><h3 id="tutor-title" tabindex="-1">' + t.title + '</h3></div>' +
      '<button type="button" class="t-close" id="t-close" aria-label="Close the teacher">✕</button></div>' +
      '<div class="tutor-body">' + sec.join('') +
      '<div class="t-foot"><p><b>Now it’s your turn!</b> Professor Popcorn never fills in your answer. Type it in the box yourself.</p>' +
      '<button type="button" class="vbtn primary" id="t-goto">✏️ Go to my answer box</button></div></div>';
    tutorEl.querySelectorAll('.viz').forEach(function (v) { setPhase(v, 0); });
    tutorEl.hidden = false;
    tutorEl.setAttribute('data-for', id);
    document.body.classList.add('tutor-open');
    tutorEl.querySelector('.tutor-body').scrollTop = 0;
    tutorEl.querySelector('#tutor-title').focus({ preventScroll: true });
    row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function closeTutor() {
    if (!tutorEl || tutorEl.hidden) return;
    tutorEl.hidden = true;
    document.body.classList.remove('tutor-open');
    document.querySelectorAll('.helping').forEach(function (e) { e.classList.remove('helping'); });
    if (lastHelpBtn) lastHelpBtn.focus();
  }

  /* ---------------- graph maker (worksheet 9) ---------------- */
  function num(v) { var x = parseFloat(String(v || '').replace(/[$,\s]/g, '')); return isFinite(x) && x >= 0 ? x : null; }
  function niceStep(max) {
    var raw = max / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }
  function drawGraph() {
    var box = document.querySelector('.gm-chart');
    if (!box) return;
    var bars = [];
    for (var i = 1; i <= 6; i++) {
      var l = (data[keyFor('gL' + i)] || '').trim(), v = num(data[keyFor('gV' + i)]);
      if (l || v !== null) bars.push({ l: l || '?', v: v || 0 });
    }
    var title = (data[keyFor('gTitle')] || '').trim();
    if (!bars.length) { box.innerHTML = '<p class="gm-empty">Type labels and numbers in the table, and your bar graph will appear here.</p>'; return; }
    var max = Math.max.apply(null, bars.map(function (b) { return b.v; })) || 1, step = niceStep(max), top = Math.ceil(max / step) * step;
    var Wd = 380, H = 240, L = 54, B = 46, T = 28, plotW = Wd - L - 10, plotH = H - B - T, bw = plotW / bars.length;
    var s = '<svg viewBox="0 0 ' + Wd + ' ' + H + '" class="gm-svg" role="img" aria-label="Bar graph' + (title ? ': ' + esc(title) : '') + '">';
    s += '<text x="' + (Wd / 2) + '" y="18" text-anchor="middle" class="gm-t">' + esc(title || 'My Graph') + '</text>';
    for (var y = 0; y <= top + 1e-9; y += step) {
      var yy = T + plotH - (y / top) * plotH;
      s += '<line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + yy + '" y2="' + yy + '" class="gm-grid"/><text x="' + (L - 6) + '" y="' + (yy + 4) + '" text-anchor="end" class="gm-y">' + MV.fmt(Math.round(y * 100) / 100) + '</text>';
    }
    bars.forEach(function (b, i) {
      var h = (b.v / top) * plotH, x = L + i * bw + bw * 0.15;
      s += '<rect x="' + x + '" y="' + (T + plotH - h) + '" width="' + (bw * 0.7) + '" height="' + h + '" class="gm-bar gm-c' + (i % 6) + '"/>' +
        '<text x="' + (x + bw * 0.35) + '" y="' + (T + plotH - h - 4) + '" text-anchor="middle" class="gm-v">' + MV.fmt(b.v) + '</text>' +
        '<text x="' + (x + bw * 0.35) + '" y="' + (T + plotH + 16) + '" text-anchor="middle" class="gm-l">' + esc(b.l.length > 14 ? b.l.slice(0, 13) + '…' : b.l) + '</text>';
    });
    s += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (T + plotH) + '" class="gm-axis"/><line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + (T + plotH) + '" y2="' + (T + plotH) + '" class="gm-axis"/></svg>';
    box.innerHTML = s;
  }

  /* ---------------- printing ---------------- */
  function doPrint(blank) {
    closeTutor();
    document.body.classList.toggle('print-blank', !!blank);
    window.print();
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-blank'); });

  /* ---------------- boot ---------------- */
  var app = document.getElementById('app');
  app.innerHTML = header() + '<main id="main" class="' + (n ? 'ws-main' : 'home-main') + '">' + (n ? worksheet() : home()) + '</main>' +
    (n ? '<aside class="tutor" id="tutor" hidden aria-labelledby="tutor-title"></aside>' : '');
  document.title = (n ? 'Worksheet ' + n + ': ' + WB[n - 1].short + ' · ' : '') + 'Gabriella’s Movie Theatre Math';
  tutorEl = document.getElementById('tutor');
  function measure() { var h = document.getElementById('sticky').offsetHeight; document.documentElement.style.setProperty('--hdr', h + 'px'); }
  measure(); window.addEventListener('resize', measure);
  function isSmall() { return window.matchMedia('(max-width: 1000px)').matches; }
  // keep the current worksheet's ticket visible in the strip on narrow screens
  var curTix = document.querySelector('.strip-tix.current');
  if (curTix) { var strip = curTix.parentNode; strip.scrollLeft = curTix.offsetLeft - (strip.clientWidth - curTix.offsetWidth) / 2; }
  // wide tables scroll sideways on phones instead of squeezing the answer boxes
  document.querySelectorAll('.ws-table').forEach(function (t) {
    var w = document.createElement('div'); w.className = 'table-scroll' + (t.querySelector('th.wide') ? ' wide' : '');
    t.parentNode.insertBefore(w, t); w.appendChild(t);
    if (t.querySelector('th.wide')) { var hint = document.createElement('p'); hint.className = 'swipe-hint'; hint.textContent = 'Swipe the table sideways to see every column →'; w.parentNode.insertBefore(hint, w); }
  });

  if (n) {
    document.querySelectorAll('.field').forEach(function (f) {
      var k = keyFor(f.getAttribute('data-id'));
      if (data[k] != null) f.value = data[k];
      f.addEventListener('input', function () {
        if (f.value === '') delete data[k]; else data[k] = f.value;
        save();
        if (f.closest('.graph-maker')) drawGraph();
      });
    });
    drawGraph();
    // shrink each worksheet title until it fits on one line, like the printed originals
    var titleEl = document.querySelector('.ws-title');
    function fitTitle() {
      titleEl.style.fontSize = '';
      var size = parseFloat(getComputedStyle(titleEl).fontSize);
      titleEl.style.whiteSpace = '';
      while (titleEl.scrollWidth > titleEl.clientWidth + 1 && size > 24) { size -= 1; titleEl.style.fontSize = size + 'px'; }
      // on a narrow phone a long title may still not fit: let it wrap instead of cutting it off
      if (titleEl.scrollWidth > titleEl.clientWidth + 1) titleEl.style.whiteSpace = 'normal';
    }
    fitTitle();
    if (window.ResizeObserver) new ResizeObserver(fitTitle).observe(document.getElementById('paper'));
    window.addEventListener('beforeprint', fitTitle); window.addEventListener('afterprint', fitTitle);
    document.getElementById('print-answers').addEventListener('click', function () { doPrint(false); });
    document.getElementById('print-blank').addEventListener('click', function () { doPrint(true); });
    document.getElementById('erase-page').addEventListener('click', function () {
      if (!confirm('Erase all of your answers on Worksheet ' + n + '? This cannot be undone.')) return;
      Object.keys(data).forEach(function (k) { if (k.indexOf('ws' + n + ':') === 0) delete data[k]; });
      save();
      document.querySelectorAll('.field').forEach(function (f) { f.value = ''; });
      drawGraph();
    });
  } else {
    document.getElementById('erase-all').addEventListener('click', function () {
      if (!confirm('Erase ALL of Gabriella’s answers on all 9 worksheets? This cannot be undone.')) return;
      data = {}; save(); location.reload();
    });
  }

  document.addEventListener('click', function (e) {
    var q = e.target.closest('button.q');
    if (q) { e.preventDefault(); openTutor(q.getAttribute('data-help'), q); return; }
    if (e.target.closest('#t-close')) { closeTutor(); return; }
    if (e.target.closest('#t-goto')) {
      var id = tutorEl.getAttribute('data-for'), f = document.getElementById('f-' + id);
      var target = f || (lastHelpBtn && lastHelpBtn.closest('.ext-box') && lastHelpBtn.closest('.ext-box').querySelector('.field'));
      if (target) {
        if (isSmall()) closeTutor();   // on phones the teacher covers the page, so close it first
        target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.focus({ preventScroll: true });
      }
      return;
    }
    var vb = e.target.closest('.vbtn[data-v]');
    if (vb) {
      var viz = vb.closest('.viz'), p = +viz.getAttribute('data-phase'), a = vb.getAttribute('data-v');
      setPhase(viz, a === 'next' ? p + 1 : a === 'back' ? p - 1 : a === 'all' ? +viz.getAttribute('data-max') : 0);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTutor(); });
})();
