/* Movie-theatre graphics, drawn as inline SVG so the site works offline.
   Each one recreates a graphic from the original worksheets, in color. */
(function () {
  'use strict';
  var P = '#6d28d9', P2 = '#a78bfa', P3 = '#ede9fe', GOLD = '#fbbf24', RED = '#e11d48', INK = '#2e1065';

  function svg(vb, cls, body, label) {
    return '<svg class="gfx ' + cls + '" viewBox="' + vb + '" role="img" aria-label="' + label + '" focusable="false">' + body + '</svg>';
  }

  var G = {};

  G.ticket = function (tilt) {
    var r = tilt == null ? -8 : tilt;
    return svg('0 0 130 76', 'gfx-ticket', '<g transform="rotate(' + r + ' 65 38)">' +
      '<path d="M10 10 H120 V28 A10 10 0 0 0 120 48 V66 H10 V48 A10 10 0 0 0 10 28 Z" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M22 18 H108 V58 H22 Z" fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<text x="65" y="36" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="13" font-weight="900" fill="' + INK + '">ADMIT</text>' +
      '<text x="65" y="52" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="13" font-weight="900" fill="' + INK + '">ONE</text></g>', 'Admit one ticket');
  };

  G.reel = function () {
    var holes = '';
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3, x = 50 + 24 * Math.cos(a), y = 50 + 24 * Math.sin(a);
      holes += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>';
    }
    return svg('0 0 100 100', 'gfx-reel', '<circle cx="50" cy="50" r="46" fill="' + P2 + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="50" cy="50" r="40" fill="none" stroke="' + P + '" stroke-width="2"/>' + holes +
      '<circle cx="50" cy="50" r="6" fill="' + INK + '"/>', 'Film reel');
  };

  G.camera = function () {
    return svg('0 0 130 130', 'gfx-camera',
      '<circle cx="50" cy="24" r="18" fill="' + P2 + '" stroke="' + INK + '" stroke-width="3"/><circle cx="50" cy="24" r="5" fill="' + INK + '"/>' +
      '<circle cx="88" cy="24" r="18" fill="' + P2 + '" stroke="' + INK + '" stroke-width="3"/><circle cx="88" cy="24" r="5" fill="' + INK + '"/>' +
      '<rect x="32" y="42" width="76" height="44" rx="5" fill="' + P + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M32 52 L10 44 V82 L32 74 Z" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="92" cy="54" r="4" fill="' + RED + '"/>' +
      '<path d="M70 86 L48 126 M70 86 L92 126 M70 86 V122" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>', 'Movie camera');
  };

  G.chair = function () {
    return svg('0 0 110 120', 'gfx-chair',
      '<rect x="10" y="8" width="90" height="26" rx="3" fill="' + INK + '"/>' +
      '<text x="55" y="26" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="13" font-weight="900" fill="#fff">DIRECTOR</text>' +
      '<path d="M16 34 V112 M94 34 V112" stroke="' + P + '" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="12" y="60" width="86" height="10" rx="3" fill="' + RED + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M18 72 L92 112 M92 72 L18 112" stroke="' + P + '" stroke-width="5" stroke-linecap="round"/>', 'Director’s chair');
  };

  G.clapper = function () {
    return svg('0 0 110 90', 'gfx-clapper',
      '<g transform="rotate(-10 10 30)"><rect x="8" y="10" width="94" height="20" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M20 10 L32 30 M44 10 L56 30 M68 10 L80 30 M92 10 L102 26" stroke="' + INK + '" stroke-width="7"/></g>' +
      '<rect x="8" y="34" width="94" height="52" rx="3" fill="' + INK + '"/>' +
      '<text x="55" y="57" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="16" font-weight="900" fill="' + GOLD + '">TAKE</text>' +
      '<text x="55" y="78" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="16" font-weight="900" fill="' + GOLD + '">ONE</text>', 'Clapperboard: take one');
  };

  G.popcorn = function () {
    var puffs = '', pts = [[30, 30], [46, 22], [62, 20], [78, 22], [94, 30], [38, 40], [54, 34], [70, 34], [86, 40], [24, 44], [100, 44]];
    pts.forEach(function (p) { puffs += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#fff8dc" stroke="' + INK + '" stroke-width="2"/>'; });
    return svg('0 0 124 140', 'gfx-popcorn', puffs +
      '<path d="M14 46 H110 L98 136 H26 Z" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M30 46 L38 136 H52 L50 46 Z M74 46 L72 136 H86 L94 46 Z" fill="' + RED + '"/>' +
      '<path d="M14 46 H110 L98 136 H26 Z" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="62" cy="88" rx="26" ry="18" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<text x="62" y="86" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="11" font-weight="900" fill="' + INK + '">POP</text>' +
      '<text x="62" y="99" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="11" font-weight="900" fill="' + INK + '">CORN</text>', 'Popcorn bucket');
  };

  G.soda = function () {
    return svg('0 0 100 130', 'gfx-soda',
      '<path d="M58 30 L74 4 L86 6" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M58 30 L74 4" stroke="' + P2 + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M14 30 H86 L76 126 H24 Z" fill="' + P + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="12" y="26" width="76" height="10" rx="3" fill="' + P2 + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<text x="50" y="74" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="14" font-weight="900" fill="#fff">SODA</text>' +
      '<text x="50" y="92" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="14" font-weight="900" fill="#fff">POP</text>', 'Soda cup');
  };

  G.hotdog = function () {
    return svg('0 0 150 80', 'gfx-hotdog', '<g transform="rotate(14 75 40)">' +
      '<rect x="10" y="26" width="130" height="34" rx="17" fill="#f4c27a" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="18" y="32" width="114" height="18" rx="9" fill="#c2410c" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M30 41 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0" stroke="' + GOLD + '" stroke-width="3" fill="none"/></g>', 'Hot dog');
  };

  G.nachos = function () {
    var chips = '', pts = [[36, 30], [56, 26], [76, 28], [96, 32], [46, 44], [66, 42], [86, 46], [58, 58], [78, 58]];
    pts.forEach(function (p, i) {
      var x = p[0], y = p[1];
      chips += '<path d="M' + (x - 9) + ' ' + (y + 7) + ' L' + x + ' ' + (y - 9) + ' L' + (x + 9) + ' ' + (y + 7) + ' Z" fill="' + (i % 2 ? '#fcd34d' : '#fbbf24') + '" stroke="' + INK + '" stroke-width="2"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="2.5" fill="#b45309"/>';
    });
    return svg('0 0 130 90', 'gfx-nachos', '<ellipse cx="66" cy="50" rx="60" ry="34" fill="' + P3 + '" stroke="' + INK + '" stroke-width="3"/>' + chips, 'Nachos');
  };

  G.candy = function () {
    var rows = [['DOTS', 22, 6, '#f472b6'], ['CANDY', 42, 22, GOLD], ['MILK DUDS', 4, 38, '#a78bfa'], ['RAISINETS', 34, 54, '#34d399'], ['CANDY', 18, 70, '#fb923c']], b = '';
    rows.forEach(function (r) {
      b += '<rect x="' + r[1] + '" y="' + r[2] + '" width="88" height="15" fill="' + r[3] + '" stroke="' + INK + '" stroke-width="2"/>' +
        '<text x="' + (r[1] + 44) + '" y="' + (r[2] + 11.5) + '" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="8.5" font-weight="900" fill="' + INK + '">' + r[0] + '</text>';
    });
    return svg('0 0 134 90', 'gfx-candy', b, 'Boxes of candy');
  };

  G.controller = function () {
    return svg('0 0 150 80', 'gfx-controller',
      '<path d="M30 10 H120 A28 28 0 0 1 120 70 C104 70 96 58 75 58 C54 58 46 70 30 70 A28 28 0 0 1 30 10 Z" fill="' + P2 + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="34" cy="40" r="13" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/><circle cx="34" cy="40" r="6" fill="' + INK + '"/>' +
      '<circle cx="112" cy="28" r="5.5" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.5"/><circle cx="124" cy="40" r="5.5" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<circle cx="100" cy="40" r="5.5" fill="#34d399" stroke="' + INK + '" stroke-width="1.5"/><circle cx="112" cy="52" r="5.5" fill="#60a5fa" stroke="' + INK + '" stroke-width="1.5"/>', 'Video game controller');
  };

  G.ropes = function () {
    var posts = '';
    [14, 62, 110].forEach(function (x) {
      posts += '<rect x="' + (x - 3) + '" y="16" width="6" height="58" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1.5"/><circle cx="' + x + '" cy="13" r="7" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="2"/><ellipse cx="' + x + '" cy="76" rx="13" ry="4" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="2"/>';
    });
    return svg('0 0 124 84', 'gfx-ropes',
      '<path d="M14 20 Q38 58 62 20 Q86 58 110 20" fill="none" stroke="' + RED + '" stroke-width="6" stroke-linecap="round"/>' + posts, 'Red velvet ropes');
  };

  G.filmstrip = function () {
    var f = '';
    for (var i = 0; i < 3; i++) {
      var x = 4 + i * 58, h = '';
      for (var j = 0; j < 6; j++) h += '<rect x="' + (x + 5 + j * 8.5) + '" y="5" width="5" height="4" fill="#fff"/><rect x="' + (x + 5 + j * 8.5) + '" y="35" width="5" height="4" fill="#fff"/>';
      f += '<rect x="' + x + '" y="2" width="54" height="40" fill="' + INK + '"/>' + h + '<rect x="' + (x + 5) + '" y="12" width="44" height="20" fill="' + P2 + '"/>';
    }
    return svg('0 0 182 44', 'gfx-film', f, 'Film strip');
  };

  G.puff = function () {
    return svg('0 0 40 30', 'gfx-puff', '<path d="M8 24 C2 24 2 14 9 14 C9 6 20 4 22 11 C26 4 37 8 33 16 C40 18 37 26 31 25 Z" fill="#fff8dc" stroke="' + INK + '" stroke-width="2"/>', 'Popcorn');
  };

  /* The tutor's mascot: a smiling popcorn bucket. */
  G.mascot = function () {
    return svg('0 0 80 90', 'gfx-mascot',
      '<circle cx="22" cy="20" r="10" fill="#fff8dc" stroke="' + INK + '" stroke-width="2"/><circle cx="40" cy="14" r="11" fill="#fff8dc" stroke="' + INK + '" stroke-width="2"/><circle cx="58" cy="20" r="10" fill="#fff8dc" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M8 28 H72 L64 86 H16 Z" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M20 28 L25 86 H33 L32 28 Z M48 28 L47 86 H55 L60 28 Z" fill="' + RED + '"/>' +
      '<path d="M8 28 H72 L64 86 H16 Z" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="31" cy="50" r="5" fill="#fff" stroke="' + INK + '" stroke-width="2"/><circle cx="49" cy="50" r="5" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="32" cy="51" r="2.2" fill="' + INK + '"/><circle cx="50" cy="51" r="2.2" fill="' + INK + '"/>' +
      '<path d="M30 62 Q40 72 50 62" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="24" y="40" width="14" height="3" fill="' + INK + '" transform="rotate(-8 31 41)"/>', 'Professor Popcorn');
  };

  window.GFX = G;
})();
