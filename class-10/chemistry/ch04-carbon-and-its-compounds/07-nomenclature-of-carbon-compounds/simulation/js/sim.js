(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEMS = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex'];
  var MASS = { C: 12, H: 1, O: 16, Cl: 35.5, Br: 80 };
  // group definitions (NCERT Table 4.4)
  var G = {
    ane: { label: 'Alkane', series: 'Alkanes  CₙH₂ₙ₊₂', min: 1, part: '-ane', kind: 'suffix' },
    ene: { label: 'Alkene', series: 'Alkenes  CₙH₂ₙ', min: 2, part: '-ene', kind: 'suffix' },
    yne: { label: 'Alkyne', series: 'Alkynes  CₙH₂ₙ₋₂', min: 2, part: '-yne', kind: 'suffix' },
    cl: { label: 'Chloroalkane', series: 'Haloalkanes  CₙH₂ₙ₊₁Cl', min: 1, part: 'chloro-', kind: 'prefix' },
    br: { label: 'Bromoalkane', series: 'Haloalkanes  CₙH₂ₙ₊₁Br', min: 1, part: 'bromo-', kind: 'prefix' },
    ol: { label: 'Alcohol', series: 'Alcohols  CₙH₂ₙ₊₁OH', min: 1, part: '-ol', kind: 'suffix' },
    al: { label: 'Aldehyde', series: 'Aldehydes  Cₙ₋₁H₂ₙ₋₁CHO', min: 1, part: '-al', kind: 'suffix' },
    one: { label: 'Ketone', series: 'Ketones  CₙH₂ₙO', min: 3, part: '-one', kind: 'suffix' },
    oic: { label: 'Carboxylic acid', series: 'Carboxylic acids  Cₙ₋₁H₂ₙ₋₁COOH', min: 1, part: '-oic acid', kind: 'suffix' }
  };
  var COL = { ane: '#1f74d6', ene: '#7a3db8', yne: '#7a3db8', cl: '#1f8a4c', br: '#a0522d', ol: '#dc143c', al: '#dc143c', one: '#dc143c', oic: '#dc143c' };
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n) { return n === 1 ? '' : String(n).split('').map(function (d) { return SUB[+d]; }).join(''); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function compute(n, g) {
    var def = G[g]; if (n < def.min) n = def.min;
    var stem = STEMS[n], low = stem.toLowerCase(), name, loc, c = n, h, o = 0, x = 0, xs = '', formula;
    switch (g) {
      case 'ane': name = low + 'ane'; loc = name; h = 2 * n + 2; break;
      case 'ene': name = low + 'ene'; loc = n > 3 ? low + '-1-ene' : name; h = 2 * n; break;
      case 'yne': name = low + 'yne'; loc = n > 3 ? low + '-1-yne' : name; h = 2 * n - 2; break;
      case 'cl': case 'br':
        name = (g === 'cl' ? 'chloro' : 'bromo') + low + 'ane'; loc = n > 2 ? '1-' + name : name; h = 2 * n + 1; x = 1; xs = g === 'cl' ? 'Cl' : 'Br'; break;
      case 'ol': name = low + 'anol'; loc = n > 2 ? low + 'an-1-ol' : name; h = 2 * n + 2; o = 1; break;
      case 'al': name = low + 'anal'; loc = name; h = 2 * n; o = 1; break;
      case 'one': name = low + 'anone'; loc = n > 4 ? low + 'an-2-one' : name; h = 2 * n; o = 1; break;
      case 'oic': name = low + 'anoic acid'; loc = name; h = 2 * n; o = 2; break;
    }
    name = name.charAt(0).toUpperCase() + name.slice(1);
    loc = loc.charAt(0).toUpperCase() + loc.slice(1);
    // condensed formula as NCERT writes it
    var R = n === 1 ? '' : (n === 2 ? 'CH₃' : 'C' + sub(n - 1) + 'H' + sub(2 * n - 1));
    if (g === 'ol') formula = (n === 1 ? 'CH₃' : 'C' + sub(n) + 'H' + sub(2 * n + 1)) + 'OH';
    else if (g === 'cl' || g === 'br') formula = (n === 1 ? 'CH₃' : 'C' + sub(n) + 'H' + sub(2 * n + 1)) + xs;
    else if (g === 'al') formula = n === 1 ? 'HCHO' : R + 'CHO';
    else if (g === 'oic') formula = n === 1 ? 'HCOOH' : R + 'COOH';
    else formula = (n === 1 ? 'C' : 'C' + sub(n)) + 'H' + sub(h) + (o ? 'O' : '');
    var mass = c * MASS.C + h * MASS.H + o * MASS.O + (x ? MASS[xs] : 0);
    return { n: n, g: g, def: def, stem: stem, name: name, loc: loc, formula: formula, mass: mass, h: h, o: o, xs: xs };
  }

  // ---------- structure: list atoms + bonds in grid units ----------
  function structure(m) {
    var n = m.n, g = m.g, atoms = [], bonds = [], i;
    var DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    for (i = 0; i < n; i++) atoms.push({ el: 'C', x: i, y: 0, grp: false, idx: i + 1 });
    for (i = 0; i < n - 1; i++) {
      var ord = (i === 0 && g === 'ene') ? 2 : (i === 0 && g === 'yne') ? 3 : 1;
      bonds.push({ a: i, b: i + 1, o: ord, grp: ord > 1 });
    }
    if (g === 'ene' || g === 'yne') atoms[0].grp = atoms[1].grp = true;
    function add(ci, dir, el, ord, grp, len) {
      var c = atoms[ci], d = DIR[dir], L = len || 1;
      atoms.push({ el: el, x: c.x + d[0] * L, y: c.y + d[1] * L, grp: grp });
      bonds.push({ a: ci, b: atoms.length - 1, o: ord, grp: grp });
      return atoms.length - 1;
    }
    var used = []; for (i = 0; i < n; i++) used.push({});
    function valence(ci) { var s = 0; bonds.forEach(function (b) { if (b.a === ci || b.b === ci) s += b.o; }); return s; }
    // functional groups
    if (g === 'cl' || g === 'br') { add(0, 'left', m.xs, 1, true); used[0].left = 1; }
    if (g === 'ol') { var oi = add(0, 'left', 'O', 1, true); atoms.push({ el: 'H', x: atoms[oi].x - 0.8, y: 0, grp: true }); bonds.push({ a: oi, b: atoms.length - 1, o: 1, grp: true }); used[0].left = 1; }
    if (g === 'al') { add(0, 'up', 'O', 2, true); used[0].up = 1; add(0, 'left', 'H', 1, true); used[0].left = 1; }
    if (g === 'oic') { add(0, 'up', 'O', 2, true); used[0].up = 1; var o2 = add(0, 'left', 'O', 1, true); atoms.push({ el: 'H', x: atoms[o2].x - 0.8, y: 0, grp: true }); bonds.push({ a: o2, b: atoms.length - 1, o: 1, grp: true }); used[0].left = 1; }
    if (g === 'one') { add(1, 'up', 'O', 2, true); used[1].up = 1; }
    for (i = 0; i < n; i++) {
      var slots = g === 'yne' && i < 2 ? ['left', 'right', 'up', 'down'] : ['up', 'down', 'left', 'right'];
      slots = slots.filter(function (s) { return !used[i][s] && !(s === 'left' && i > 0) && !(s === 'right' && i < n - 1); });
      var need = 4 - valence(i);
      for (var k = 0; k < need && k < slots.length; k++) add(i, slots[k], 'H', 1, false, 0.8);
    }
    return { atoms: atoms, bonds: bonds };
  }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }

  var buildT = 1, pulse = 0, last = 0;
  function val() {
    var n = +$('x').value, g = $('grp').value, m = compute(n, g);
    if (m.n !== n) { $('x').value = m.n; }
    return m;
  }

  function drawModel(m) {
    var R = resize($('model')); if (!R) return;
    var c = R.g, w = R.w, h = R.h;
    c.clearRect(0, 0, w, h);
    var S = structure(m), minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    S.atoms.forEach(function (a) { minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x); minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y); });
    var areaTop = h * 0.2, areaH = h * 0.5;
    var unit = Math.min((w - 60) / (maxX - minX + 0.8), areaH / (maxY - minY + 0.8), 78);
    var ox = w / 2 - (minX + maxX) / 2 * unit, oy = areaTop + areaH / 2 - (minY + maxY) / 2 * unit;
    var col = COL[m.g], N = S.atoms.length;
    function P(a) { return [ox + a.x * unit, oy + a.y * unit]; }
    function shown(i) { return buildT * (N + 2) >= i + 1; }
    // title
    c.fillStyle = '#002147'; c.font = '800 ' + Math.max(14, Math.min(20, w / 32)) + 'px system-ui'; c.textAlign = 'left';
    c.fillText('Structural formula', 16, 28);
    c.font = '600 12px system-ui'; c.fillStyle = '#63758b'; c.fillText('Every C makes 4 bonds; H fills the remaining valencies', 16, 46);
    // bonds
    S.bonds.forEach(function (b) {
      if (!shown(Math.max(b.a, b.b))) return;
      var p = P(S.atoms[b.a]), q = P(S.atoms[b.b]), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L, ny = dx / L, r = unit * 0.2;
      var sx = p[0] + dx / L * r, sy = p[1] + dy / L * r, ex = q[0] - dx / L * r, ey = q[1] - dy / L * r;
      c.strokeStyle = b.grp ? col : '#425a75'; c.lineWidth = b.grp ? 3 : 2.2;
      var offs = b.o === 1 ? [0] : b.o === 2 ? [-3.5, 3.5] : [-5.5, 0, 5.5];
      offs.forEach(function (o) { c.beginPath(); c.moveTo(sx + nx * o, sy + ny * o); c.lineTo(ex + nx * o, ey + ny * o); c.stroke(); });
    });
    // atoms
    var pr = 1 + 0.12 * Math.sin(pulse * Math.PI * 2);
    S.atoms.forEach(function (a, i) {
      if (!shown(i)) return;
      var p = P(a), isC = a.el === 'C', r = unit * (isC ? 0.2 : 0.16) * (a.grp && !isC ? pr : 1);
      if (a.grp) { c.fillStyle = col + '26'; c.beginPath(); c.arc(p[0], p[1], r + 6, 0, 7); c.fill(); }
      c.fillStyle = isC ? '#2b2f36' : a.el === 'H' ? '#ffffff' : a.el === 'O' ? '#dc143c' : a.el === 'Cl' ? '#1f8a4c' : '#a0522d';
      c.strokeStyle = '#2b2f36'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = a.el === 'H' ? '#182c46' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 ' + Math.max(10, r * 0.95) + 'px system-ui'; c.fillText(a.el, p[0], p[1] + 0.5);
      if (isC && $('loc').checked) {
        c.fillStyle = '#c8102e'; c.font = '800 12px system-ui';
        c.fillText(String(a.idx), p[0] + r * 0.95, p[1] + r * 1.25);
      }
    });
    c.textBaseline = 'alphabetic';
    // name builder boxes
    var parts = m.def.kind === 'prefix'
      ? [[m.def.part, 'Prefix: ' + G[m.g].label.replace('alkane', ''), col], [m.stem.toLowerCase() + '-', 'Stem: ' + m.n + ' C', '#1f74d6'], ['-ane', 'Saturated chain', '#425a75']]
      : m.g === 'ane' || m.g === 'ene' || m.g === 'yne'
        ? [[m.stem.toLowerCase() + '-', 'Stem: ' + m.n + ' C', '#1f74d6'], [m.def.part, m.g === 'ane' ? 'Single bonds' : m.g === 'ene' ? 'C=C double bond' : 'C≡C triple bond', col]]
        : [[m.stem.toLowerCase() + '-', 'Stem: ' + m.n + ' C', '#1f74d6'], ['-an-', 'Chain saturated', '#425a75'], [m.def.part, 'Suffix: ' + m.def.label, col]];
    var bw = Math.min(150, (w - 40) / parts.length - 10), bh = 44, total = parts.length * (bw + 10) - 10, bx = w / 2 - total / 2, by = h * 0.76;
    c.font = '600 11px system-ui';
    parts.forEach(function (p, i) {
      var x = bx + i * (bw + 10);
      c.fillStyle = '#fff'; c.strokeStyle = p[2]; c.lineWidth = 2;
      c.beginPath(); if (c.roundRect) c.roundRect(x, by, bw, bh, 9); else c.rect(x, by, bw, bh); c.fill(); c.stroke();
      c.fillStyle = p[2]; c.textAlign = 'center'; c.font = '800 16px system-ui'; c.fillText(p[0], x + bw / 2, by + 21);
      c.fillStyle = '#63758b'; c.font = '600 11px system-ui'; c.fillText(p[1], x + bw / 2, by + 37);
      if (i < parts.length - 1) { c.fillStyle = '#002147'; c.font = '800 14px system-ui'; c.fillText('+', x + bw + 5, by + 26); }
    });
    c.fillStyle = '#002147'; c.font = '850 ' + Math.max(16, Math.min(24, w / 26)) + 'px system-ui'; c.textAlign = 'center';
    c.fillText('= ' + m.name + '   (' + m.formula + ')', w / 2, Math.min(h - 10, by + bh + 28));
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return;
    var c = R.g, w = R.w, h = R.h, L = 54, Rt = 18, T = 40, B = 46;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#002147'; c.font = '800 15px system-ui'; c.textAlign = 'left'; c.fillText('Molecular mass vs number of carbon atoms', 16, 24);
    var maxM = 140, X = function (n) { return L + (n - 0.5) / 6 * (w - L - Rt); }, Y = function (m) { return h - B - m / maxM * (h - T - B); };
    c.strokeStyle = '#dce4ee'; c.lineWidth = 1; c.fillStyle = '#63758b'; c.font = '600 11px system-ui';
    for (var m = 0; m <= maxM; m += 20) { c.beginPath(); c.moveTo(L, Y(m)); c.lineTo(w - Rt, Y(m)); c.stroke(); c.textAlign = 'right'; c.fillText(m, L - 6, Y(m) + 4); }
    for (var n = 1; n <= 6; n++) { c.textAlign = 'center'; c.fillText(n, X(n), h - B + 16); }
    c.fillText('Carbon atoms (n)', (L + w) / 2, h - 10);
    c.save(); c.translate(14, h / 2); c.rotate(-Math.PI / 2); c.fillText('Mass (u)', 0, 0); c.restore();
    var byG = {};
    trials.forEach(function (t) { (byG[t.g] = byG[t.g] || []).push(t); });
    Object.keys(byG).forEach(function (g) {
      var pts = byG[g].slice().sort(function (a, b) { return a.n - b.n; }), col = COL[g];
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
      pts.forEach(function (t, i) { if (i) c.lineTo(X(t.n), Y(t.mass)); else c.moveTo(X(t.n), Y(t.mass)); }); c.stroke();
      pts.forEach(function (t) { c.fillStyle = col; c.beginPath(); c.arc(X(t.n), Y(t.mass), 5, 0, 7); c.fill(); });
      var e = pts[pts.length - 1]; c.textAlign = 'left'; c.font = '700 11px system-ui';
      c.fillText(G[g].label, Math.min(X(e.n) + 8, w - 90), Y(e.mass) - 8);
    });
    if (!trials.length) { c.fillStyle = '#63758b'; c.textAlign = 'center'; c.font = '600 13px system-ui'; c.fillText('Record trials to plot each homologous series', w / 2, h / 2); }
  }

  function update() {
    var m = val();
    $('xout').textContent = m.n + ' C (' + m.stem.toLowerCase() + '-)';
    $('ixout').textContent = $('ix').value + ' C';
    $('r1').textContent = m.name; $('r2').textContent = m.formula;
    $('r3').textContent = m.stem.toLowerCase() + '- · ' + (m.def.kind === 'prefix' ? m.def.part + ' (prefix)' : m.def.part + ' (suffix)');
    $('r4').textContent = m.def.series; $('r5').textContent = f(m.mass, 1) + ' u';
    $('state').textContent = m.loc;
    $('equation').textContent = (m.def.kind === 'prefix' ? m.def.part + ' + ' + m.stem.toLowerCase() + ' + ane' : m.stem.toLowerCase() + ' + ' + (['ane', 'ene', 'yne'].indexOf(m.g) < 0 ? 'an + ' : '') + m.def.part.replace(/^-/, '')) + ' → ' + m.name + '  |  M = ' + m.n + '×12 + ' + m.h + '×1' + (m.o ? ' + ' + m.o + '×16' : '') + (m.xs ? ' + ' + MASS[m.xs] : '') + ' = ' + f(m.mass, 1) + ' u';
    $('caption').textContent = m.def.label + ': ' + m.name;
    var ins;
    if (m.g === 'ane') ins = 'A saturated chain of <strong>' + m.n + '</strong> carbon(s) takes the stem <strong>' + m.stem.toLowerCase() + '-</strong> and the ending <strong>-ane</strong>. Try adding a functional group.';
    else if (m.g === 'ene' || m.g === 'yne') ins = 'The final “e” of <em>' + m.stem.toLowerCase() + 'ane</em> becomes <strong>' + m.def.part + '</strong> for a ' + (m.g === 'ene' ? 'double' : 'triple') + ' bond. An unsaturated chain needs at least 2 carbons, and each C still makes exactly 4 bonds — so there are fewer H atoms (' + m.formula + ').';
    else if (m.def.kind === 'prefix') ins = 'Halogens are named with a <strong>prefix</strong>: ' + m.def.part + ' is written before the stem — <strong>' + m.name + '</strong>. The –' + m.xs + ' replaces one H atom.';
    else ins = 'For this group the final “e” of <em>' + m.stem.toLowerCase() + 'ane</em> is dropped and the <strong>suffix ' + m.def.part + '</strong> is added: <strong>' + m.name + '</strong>. The carbon of ' + (m.g === 'al' || m.g === 'oic' ? 'the –CHO/–COOH group is counted in the chain.' : m.g === 'one' ? 'the C=O is inside the chain, so a ketone needs at least 3 C.' : 'the chain carries the –OH group.');
    if (+$('x').value !== m.n || m.n === m.def.min && m.def.min > 1) ins += ' <em>(Minimum chain for this group: ' + m.def.min + ' C.)</em>';
    $('insight').innerHTML = ins;
    if (reduce || !raf) drawModel(m);
    drawInvestigation();
  }

  var prevKey = '', raf = false;
  function rebuild() { var k = $('x').value + $('grp').value; if (k !== prevKey) { prevKey = k; buildT = reduce ? 1 : 0; } update(); }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    buildT = Math.min(1, buildT + dt * 1.2); pulse = (pulse + dt * 0.8) % 1;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  $('x').addEventListener('input', function () { $('ix').value = this.value; rebuild(); });
  $('grp').addEventListener('change', function () { $('igrp').value = this.value; rebuild(); $('ix').value = $('x').value; });
  $('loc').addEventListener('change', update);
  $('ix').addEventListener('input', function () { $('x').value = this.value; rebuild(); this.value = $('x').value; update(); });
  $('igrp').addEventListener('change', function () { $('grp').value = this.value; rebuild(); $('ix').value = $('x').value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.n, t.def.label, t.name, t.formula, f(t.mass, 1)].forEach(function (v) { tr.insertCell().textContent = String(v); });
    });
  }
  $('record').addEventListener('click', function () {
    var m = val(); trials.push(m); if (trials.length > 10) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Recorded ' + m.name + ' (' + m.formula + ', ' + f(m.mass, 1) + ' u).';
    var pair = null;
    trials.forEach(function (a) { trials.forEach(function (b) { if (a.g === b.g && b.n === a.n + 1) pair = [a, b]; }); });
    if (pair) {
      msg = pair[0].name + ' → ' + pair[1].name + ': formula gains CH₂, mass rises by ' + f(pair[1].mass - pair[0].mass, 1) + ' u. ';
      msg += pick ? (pick.value === 'ch2' ? 'Your prediction was correct: successive members of a homologous series differ by –CH₂– (14 u).' : 'Check your prediction: each step adds –CH₂– = 12 + 2 = 14 u, not ' + (pick.value === 'ch3' ? '–CH₃.' : 'a bare C atom.')) : 'Now choose a prediction to compare.';
    } else msg += ' Record the same group with one more (or one fewer) carbon to compare.' + (pick ? '' : ' Choose a prediction too.');
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); drawModel(val()); });
  rebuild();
  if (!reduce) { raf = true; requestAnimationFrame(frame); }
  else drawModel(val());
})();
