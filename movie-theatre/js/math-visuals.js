/* Paper-style math layouts that the tutor reveals one step at a time.
   Every number in these layouts is computed here from the problem's own
   numbers, so a layout can never disagree with its problem.

   MV.build(spec) -> { title, html, phases: [narration, ...], result }
     spec.type 'div' : a ÷ b long division (with remainder if any)
     spec.type 'mul' : a × b standard algorithm (carries / partial products)
     spec.type 'add' : column addition of spec.nums with carries
     spec.type 'sub' : a − b column subtraction with regrouping
   Each cell carries data-k: 0 = always shown, n = shown from phase n on. */
(function () {
  'use strict';
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands', 'hundred-thousands', 'millions'];
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function grid(cells, cols, cls) {
    return '<div class="pv ' + (cls || '') + '" style="grid-template-columns:' + cols + '">' +
      cells.map(function (c) {
        return '<span class="pc ' + (c.cls || '') + '" data-k="' + c.k + '" style="grid-row:' + c.r + ';grid-column:' + c.c + '">' + esc(c.text) + '</span>';
      }).join('') + '</div>';
  }

  /* ---------------- Long division ---------------- */
  function longDiv(a, b) {
    var D = String(a), n = D.length, cells = [], phases = [], steps = [], cur = 0, started = false, i;
    for (i = 0; i < n; i++) {
      cur = cur * 10 + (+D[i]);
      if (!started && cur < b && i < n - 1) continue;
      started = true;
      var q = Math.floor(cur / b);
      steps.push({ col: i, cur: cur, q: q, prod: q * b, rem: cur - q * b });
      cur = cur - q * b;
    }
    function C(r, c, t, cls, k) { cells.push({ r: r, c: c, text: t, cls: cls, k: k }); }
    C(2, 1, String(b), 'dv', 0);
    for (i = 0; i < n; i++) C(2, i + 2, D[i], 'dd' + (i === 0 ? ' dd-first' : ''), 0);
    var Q = Math.floor(a / b), R = a % b, curLen = String(steps[0].cur).length;

    steps.forEach(function (s, si) {
      var k = si * 4, last = si === steps.length - 1, pr = 3 + si * 2, rr = pr + 1;
      var place = PLACE[n - 1 - s.col];
      // 1. divide
      C(1, s.col + 2, String(s.q), 'qd', k + 1);
      var t = '';
      if (si === 0 && s.col > 0) t += b + ' does not fit into ' + D.slice(0, s.col) + ', so we start with the first ' + (s.col + 1) + ' digits: <b>' + fmt(s.cur) + '</b>. ';
      if (s.q > 0) {
        t += '<b>Divide:</b> How many ' + fmt(b) + 's fit into ' + fmt(s.cur) + '? ' + fmt(b) + ' × ' + s.q + ' = ' + fmt(s.prod) +
          ', and ' + fmt(b) + ' × ' + (s.q + 1) + ' = ' + fmt((s.q + 1) * b) + ' is too big. So write <b>' + s.q + '</b> on top, above the ' + D[s.col] + ' (the ' + place + ' place).';
      } else {
        t += '<b>Divide:</b> How many ' + fmt(b) + 's fit into ' + fmt(s.cur) + '? None, because ' + fmt(s.cur) + ' is smaller than ' + fmt(b) + '. Write <b>0</b> on top, above the ' + D[s.col] + ', to hold the ' + place + ' place.';
      }
      phases.push(t);
      // 2. multiply
      var P = String(s.prod), w = Math.max(curLen, P.length), end = s.col + 2;
      for (var c = end - w + 1; c <= end; c++) {
        var j = P.length - 1 - (end - c);
        C(pr, c, j >= 0 ? P[j] : '', 'pd ul', k + 2);
      }
      C(pr, end - w, '−', 'op', k + 2);
      phases.push('<b>Multiply:</b> ' + s.q + ' × ' + fmt(b) + ' = ' + fmt(s.prod) + '. Write ' + fmt(s.prod) + ' under ' + fmt(s.cur) + ' and draw a line.');
      // 3. subtract
      var Rs = String(s.rem);
      for (var j2 = 0; j2 < Rs.length; j2++) C(rr, end - (Rs.length - 1 - j2), Rs[j2], 'rd', k + 3);
      phases.push('<b>Subtract:</b> ' + fmt(s.cur) + ' − ' + fmt(s.prod) + ' = ' + fmt(s.rem) + '. ' +
        fmt(s.rem) + ' is smaller than ' + fmt(b) + ' ✔, so ' + s.q + ' was the right number to write on top.');
      // 4. bring down, or finish
      if (!last) {
        var d = D[s.col + 1];
        C(rr, end + 1, d, 'bd', k + 4);
        C(2, end + 1, '', 'bd-mark', k + 4);
        curLen = Rs.length + 1;
        phases.push('<b>Bring down</b> the next digit, <b>' + d + '</b>, next to the ' + s.rem + '. Now we have <b>' + fmt(s.rem * 10 + (+d)) + '</b>. Start again with Divide.');
      } else {
        if (R > 0) C(1, n + 2, ' R ' + R, 'qr', k + 4);
        phases.push(R === 0
          ? '<b>Finish:</b> There are no more digits to bring down, and 0 is left over. The answer on top is <b>' + fmt(Q) + '</b>.'
          : '<b>Finish:</b> There are no more digits to bring down. <b>' + R + '</b> is left over, so the answer is <b>' + fmt(Q) + ' R ' + R + '</b> (' + fmt(Q) + ' with ' + R + ' left over).');
      }
    });
    return {
      title: 'Long division: ' + fmt(a) + ' ÷ ' + fmt(b),
      html: grid(cells, 'auto repeat(' + n + ', var(--cw)) auto', 'pv-div'),
      phases: phases, result: R ? fmt(Q) + ' R ' + R : fmt(Q)
    };
  }

  /* ---------------- Multiplication ---------------- */
  function mul(a, b) {
    var A = String(a), B = String(b), res = a * b, R = String(res), cells = [], phases = [];
    function C(r, c, t, cls, k) { cells.push({ r: r, c: c, text: t, cls: cls, k: k }); }
    var W, i, t;
    if (B.length === 1) {
      W = Math.max(R.length, A.length + 1);
      for (i = 0; i < A.length; i++) C(2, W - (A.length - 1 - i), A[i], 'num', 0);
      C(3, W, B, 'num', 0); C(3, 1, '×', 'op', 0);
      for (i = 1; i <= W; i++) C(4, i, '', 'sum', 0);
      var carry = 0;
      for (t = 0; t < A.length; t++) {
        var dgt = +A[A.length - 1 - t], prod = dgt * b, tot = prod + carry, lastDigit = t === A.length - 1, k = t + 1;
        var txt = '<b>' + PLACE[t].charAt(0).toUpperCase() + PLACE[t].slice(1) + ':</b> ' + b + ' × ' + dgt + ' = ' + prod;
        if (carry) txt += ', plus the ' + carry + ' you carried = ' + tot;
        if (lastDigit) {
          var Ts = String(tot);
          for (i = 0; i < Ts.length; i++) C(4, W - t - (Ts.length - 1 - i), Ts[i], 'rs', k);
          txt += '. This is the last digit, so write <b>' + tot + '</b>.';
        } else {
          C(4, W - t, String(tot % 10), 'rs', k);
          var nc = Math.floor(tot / 10);
          if (nc) { C(1, W - t - 1, String(nc), 'cy', k); txt += '. Write <b>' + (tot % 10) + '</b> and carry the <b>' + nc + '</b> to the ' + PLACE[t + 1] + ' place.'; }
          else txt += '. Write <b>' + tot + '</b>. Nothing to carry.';
          carry = nc;
        }
        phases.push(txt);
      }
      phases.push('<b>Read the answer:</b> ' + fmt(a) + ' × ' + b + ' = <b>' + fmt(res) + '</b>.');
      // the last phase shows nothing new; it just reads the answer
      return { title: 'Multiplication on paper: ' + fmt(a) + ' × ' + b, html: grid(cells, 'repeat(' + W + ', var(--cw))', 'pv-mul'), phases: phases, result: fmt(res) };
    }
    // multi-digit multiplier: partial products
    W = Math.max(R.length, B.length + 1, A.length) + 1;
    for (i = 0; i < A.length; i++) C(1, W - (A.length - 1 - i), A[i], 'num', 0);
    for (i = 0; i < B.length; i++) C(2, W - (B.length - 1 - i), B[i], 'num', 0);
    C(2, 1, '×', 'op', 0);
    for (i = 1; i <= W; i++) C(3, i, '', 'line', 0);
    var m = B.length, partials = [];
    for (var j = 0; j < m; j++) {
      var bd = +B[m - 1 - j], pp = a * bd * Math.pow(10, j), Ps = String(pp), row = 3 + j;
      if (pp === 0) Ps = new Array(j + 2).join('0');
      partials.push(pp);
      for (i = 0; i < Ps.length; i++) {
        var fromRight = Ps.length - 1 - i;
        C(row, W - fromRight, Ps[i], fromRight < j ? 'ph' : 'rs', j + 1);
      }
      if (j === 0) phases.push('<b>Multiply by the ones digit (' + bd + '):</b> ' + fmt(a) + ' × ' + bd + ' = <b>' + fmt(a * bd) + '</b>. Write it on the first row. (Do it one digit at a time from the right and carry, just like with one-digit numbers.)');
      else phases.push('<b>Multiply by the ' + PLACE[j] + ' digit (' + bd + '):</b> this ' + bd + ' really means ' + fmt(bd * Math.pow(10, j)) + '. First write ' + (j === 1 ? 'a placeholder <b>0</b>' : j + ' placeholder <b>0</b>s') + ' on the right (shown in purple). Then ' + fmt(a) + ' × ' + bd + ' = ' + fmt(a * bd) + ', so this row is <b>' + fmt(pp) + '</b>.');
    }
    var sumRow = 3 + m;
    C(sumRow - 1, 1, '+', 'op', m + 1);
    for (i = 1; i <= W; i++) C(sumRow, i, '', 'sum', m + 1);
    for (i = 0; i < R.length; i++) C(sumRow, W - (R.length - 1 - i), R[i], 'rs', m + 1);
    phases.push('<b>Add the rows:</b> ' + partials.map(fmt).join(' + ') + ' = <b>' + fmt(res) + '</b>. So ' + fmt(a) + ' × ' + fmt(b) + ' = <b>' + fmt(res) + '</b>.');
    return { title: 'Multiplication on paper: ' + fmt(a) + ' × ' + fmt(b), html: grid(cells, 'repeat(' + W + ', var(--cw))', 'pv-mul'), phases: phases, result: fmt(res) };
  }

  /* ---------------- Addition ---------------- */
  function add(nums) {
    var S = nums.reduce(function (x, y) { return x + y; }, 0), Ss = String(S), W = Ss.length + 1, cells = [], phases = [];
    function C(r, c, t, cls, k) { cells.push({ r: r, c: c, text: t, cls: cls, k: k }); }
    var strs = nums.map(String), maxLen = Math.max.apply(null, strs.map(function (s) { return s.length; }));
    strs.forEach(function (s, ri) {
      for (var i = 0; i < s.length; i++) C(2 + ri, W - (s.length - 1 - i), s[i], 'num', 0);
    });
    C(1 + strs.length, 1, '+', 'op', 0);
    var sr = 2 + strs.length, i, carry = 0;
    for (i = 1; i <= W; i++) C(sr, i, '', 'sum', 0);
    for (var t = 0; t < maxLen; t++) {
      var ds = strs.map(function (s) { return s.length - 1 - t >= 0 ? +s[s.length - 1 - t] : null; }).filter(function (x) { return x !== null; });
      var tot = ds.reduce(function (x, y) { return x + y; }, 0) + carry, k = t + 1, last = t === maxLen - 1;
      var txt = '<b>' + PLACE[t].charAt(0).toUpperCase() + PLACE[t].slice(1) + ' column:</b> ' + ds.join(' + ') + (carry ? ' + ' + carry + ' (carried)' : '') + ' = ' + tot;
      if (last) {
        var Ts = String(tot);
        for (i = 0; i < Ts.length; i++) C(sr, W - t - (Ts.length - 1 - i), Ts[i], 'rs', k);
        txt += '. This is the last column, so write <b>' + tot + '</b>.';
      } else {
        C(sr, W - t, String(tot % 10), 'rs', k);
        var nc = Math.floor(tot / 10);
        if (nc) { C(1, W - t - 1, String(nc), 'cy', k); txt += '. Write <b>' + (tot % 10) + '</b> and carry <b>' + nc + '</b> to the ' + PLACE[t + 1] + ' column.'; }
        else txt += '. Write <b>' + tot + '</b>.';
        carry = nc;
      }
      phases.push(txt);
    }
    phases.push('<b>Read the answer:</b> ' + nums.map(fmt).join(' + ') + ' = <b>' + fmt(S) + '</b>.');
    return { title: 'Adding on paper: ' + nums.map(fmt).join(' + '), html: grid(cells, 'repeat(' + W + ', var(--cw))', 'pv-add'), phases: phases, result: fmt(S) };
  }

  /* ---------------- Subtraction ---------------- */
  function sub(a, b) {
    var A = String(a), B = String(b), Rv = a - b, n = A.length, W = n + 1, cells = [], phases = [], i;
    function C(r, c, t, cls, k) { cells.push({ r: r, c: c, text: t, cls: cls, k: k }); }
    var top = A.split('').reverse().map(Number), bot = B.split('').reverse().map(Number);
    for (i = 0; i < n; i++) C(2, W - (n - 1 - i), A[i], 'num', 0);
    for (i = 0; i < B.length; i++) C(3, W - (B.length - 1 - i), B[i], 'num', 0);
    C(3, 1, '−', 'op', 0);
    for (i = 1; i <= W; i++) C(4, i, '', 'sum', 0);
    var R = String(Rv).split('').reverse();
    for (var t = 0; t < n; t++) {
      var k = t + 1, bd = bot[t] || 0, txt = '<b>' + PLACE[t].charAt(0).toUpperCase() + PLACE[t].slice(1) + ':</b> ';
      if (top[t] < bd) {
        var s = t + 1;
        while (top[s] === 0) s++;
        txt += top[t] + ' − ' + bd + '? ' + top[t] + ' is smaller than ' + bd + ', so <b>regroup</b>: take 1 from the ' + PLACE[s] + ' place (' + top[s] + ' ' + PLACE[s] + ' becomes ' + (top[s] - 1) + ' ' + PLACE[s] + ')';
        C(2, W - s, '', 'strike', k); C(1, W - s, String(top[s] - 1), 'cy', k);
        top[s] -= 1;
        for (var z = s - 1; z > t; z--) { C(2, W - z, '', 'strike', k); C(1, W - z, '9', 'cy', k); top[z] = 9; }
        top[t] += 10;
        C(2, W - t, '', 'strike', k); C(1, W - t, String(top[t]), 'cy', k);
        txt += ', making ' + top[t] + ' ' + PLACE[t] + '. Now ' + top[t] + ' − ' + bd + ' = <b>' + (top[t] - bd) + '</b>.';
      } else {
        txt += top[t] + ' − ' + bd + ' = <b>' + (top[t] - bd) + '</b>.';
      }
      if (t < R.length) C(4, W - t, R[t], 'rs', k);
      phases.push(txt);
    }
    phases.push('<b>Read the answer:</b> ' + fmt(a) + ' − ' + fmt(b) + ' = <b>' + fmt(Rv) + '</b>.');
    return { title: 'Subtracting on paper: ' + fmt(a) + ' − ' + fmt(b), html: grid(cells, 'repeat(' + W + ', var(--cw))', 'pv-sub'), phases: phases, result: fmt(Rv) };
  }

  window.MV = {
    fmt: fmt,
    build: function (spec) {
      if (spec.type === 'div') return longDiv(spec.a, spec.b);
      if (spec.type === 'mul') return mul(spec.a, spec.b);
      if (spec.type === 'add') return add(spec.nums);
      if (spec.type === 'sub') return sub(spec.a, spec.b);
      throw new Error('Unknown visual ' + spec.type);
    }
  };
})();
