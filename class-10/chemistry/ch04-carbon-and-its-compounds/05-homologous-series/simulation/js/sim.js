(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROOT = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  // Boiling points (°C) of straight-chain members, index = n-1 (null where the member cannot exist)
  var S = {
    alkane: { label: 'Alkanes', short: 'alkane', gen: 'CₙH₂ₙ₊₂', min: 1, suffix: 'ane', group: 'C–C single bonds only (saturated)', col: '#1f74d6',
      bp: [-162, -89, -42, -0.5, 36, 69, 98, 126, 151, 174] },
    alkene: { label: 'Alkenes', short: 'alkene', gen: 'CₙH₂ₙ', min: 2, suffix: 'ene', group: 'C=C double bond', col: '#0f8a5f',
      bp: [null, -104, -47, -6, 30, 63, 94, 121, 147, 171] },
    alkyne: { label: 'Alkynes', short: 'alkyne', gen: 'CₙH₂ₙ₋₂', min: 2, suffix: 'yne', group: 'C≡C triple bond', col: '#7a3fb0',
      bp: [null, -84, -23, 8, 40, 71, 100, 126, 151, 174] },
    alcohol: { label: 'Alcohols', short: 'alcohol', gen: 'CₙH₂ₙ₊₁OH', min: 1, suffix: 'anol', group: '–OH (alcohol) group', col: '#c8102e',
      bp: [65, 78, 97, 117, 138, 157, 176, 195, 213, 231] },
    aldehyde: { label: 'Aldehydes', short: 'aldehyde', gen: 'Cₙ₋₁H₂ₙ₋₁CHO', min: 1, suffix: 'anal', group: '–CHO (aldehyde) group', col: '#b46a00',
      bp: [-19, 20, 49, 75, 103, 131, 153, 171, 191, 208] },
    acid: { label: 'Carboxylic acids', short: 'carboxylic acid', gen: 'Cₙ₋₁H₂ₙ₋₁COOH', min: 1, suffix: 'anoic acid', group: '–COOH (carboxylic acid) group', col: '#a0306e',
      bp: [101, 118, 141, 164, 186, 205, 223, 239, 254, 270] }
  };
  function sub(k) { return String(k).split('').map(function (d) { return SUB[+d]; }).join(''); }
  function cn(k, el) { return k === 0 ? '' : el + (k === 1 ? '' : sub(k)); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function member(type, n) {
    var s = S[type]; n = Math.min(10, Math.max(s.min, n));
    var H, O = 0, formula;
    if (type === 'alkane') { H = 2 * n + 2; formula = cn(n, 'C') + cn(H, 'H'); }
    else if (type === 'alkene') { H = 2 * n; formula = cn(n, 'C') + cn(H, 'H'); }
    else if (type === 'alkyne') { H = 2 * n - 2; formula = cn(n, 'C') + cn(H, 'H'); }
    else if (type === 'alcohol') { H = 2 * n + 2; O = 1; formula = cn(n, 'C') + cn(2 * n + 1, 'H') + 'OH'; }
    else if (type === 'aldehyde') { H = 2 * n; O = 1; formula = n === 1 ? 'HCHO' : cn(n - 1, 'C') + cn(2 * n - 1, 'H') + 'CHO'; }
    else { H = 2 * n; O = 2; formula = n === 1 ? 'HCOOH' : cn(n - 1, 'C') + cn(2 * n - 1, 'H') + 'COOH'; }
    var name = ROOT[n - 1] + s.suffix; name = name.charAt(0).toUpperCase() + name.slice(1);
    var bp = s.bp[n - 1];
    return { type: type, s: s, n: n, H: H, O: O, formula: formula, mol: cn(n, 'C') + cn(H, 'H') + cn(O, 'O'),
      mass: 12 * n + H + 16 * O, bp: bp, name: name, state: bp < 25 ? 'Gas' : 'Liquid' };
  }
  function val() { return member($('series').value, +$('x').value); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  // Structural formula: atoms in chain units, bonds [a, b, order]. Valency of C = 4, O = 2, H = 1.
  function structure(m) {
    var n = m.n, atoms = [], bonds = [], taken = {}, i;
    for (i = 0; i < n; i++) atoms.push({ el: 'C', x: i, y: 0 });
    for (i = 0; i < n - 1; i++) bonds.push([i, i + 1, i === 0 && m.type === 'alkene' ? 2 : i === 0 && m.type === 'alkyne' ? 3 : 1]);
    function add(el, from, dx, dy, order) { atoms.push({ el: el, x: atoms[from].x + dx, y: atoms[from].y + dy }); bonds.push([from, atoms.length - 1, order]); return atoms.length - 1; }
    var last = n - 1;
    if (m.type === 'aldehyde' || m.type === 'acid') { add('O', last, 0, -1, 2); taken[last + 'u'] = 1; }
    if (m.type === 'alcohol' || m.type === 'acid') { var o = add('O', last, 1, 0, 1); add('H', o, 0.75, 0, 1); taken[last + 'r'] = 1; }
    for (i = 0; i < n; i++) {
      var v = 0; bonds.forEach(function (b) { if (b[0] === i || b[1] === i) v += b[2]; });
      var h = 4 - v, slots = [['u', 0, -0.85], ['d', 0, 0.85]];
      if (i === 0) slots.push(['l', -0.85, 0]);
      if (i === n - 1) slots.push(['r', 0.85, 0]);
      if (m.type === 'alkyne' && i === 0) slots = [['l', -0.85, 0]];
      if (m.type === 'alkyne' && i === 1) slots = n === 2 ? [['r', 0.85, 0]] : slots;
      slots.forEach(function (sl) { if (h > 0 && !taken[i + sl[0]]) { add('H', i, sl[1], sl[2], 1); h--; } });
    }
    return { atoms: atoms, bonds: bonds };
  }

  var t0 = 0, pulse = 0, lastKey = '', fresh = 1;
  function drawModel(m) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, showLadder = $('ladder').checked;
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(m.name + '  (' + m.formula + ')', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText(m.s.label + ': ' + m.s.gen + ' · ' + m.s.group, 16, 46, w - 32);

    var st = structure(m), minx = 1e9, maxx = -1e9;
    st.atoms.forEach(function (a) { minx = Math.min(minx, a.x); maxx = Math.max(maxx, a.x); });
    var topH = showLadder ? h * 0.55 : h - 20;
    var unit = Math.max(14, Math.min(64, (w - 40) / (maxx - minx + 0.8), (topH - 80) / 3));
    var ox = w / 2 - (minx + maxx) / 2 * unit, oy = 60 + (topH - 60) / 2;
    var P = function (a) { return [ox + a.x * unit, oy + a.y * unit]; };
    // highlight the –CH2– unit this member has compared with the previous one
    if (m.n > m.s.min) {
      var hc = (m.type === 'alkene' || m.type === 'alkyne') ? m.n - 1 : Math.max(0, m.n - 2);
      var p = P(st.atoms[hc]), k = reduce ? 0 : 0.5 + 0.5 * Math.sin(pulse * 3);
      g.fillStyle = 'rgba(255,194,14,' + (0.2 + 0.25 * k * fresh) + ')'; g.strokeStyle = '#e0a800'; g.lineWidth = 2; g.setLineDash([5, 4]);
      g.beginPath(); g.rect(p[0] - unit * 0.42, p[1] - unit * 1.15, unit * 0.84, unit * 2.3); g.fill(); g.stroke(); g.setLineDash([]);
      text(g, '+CH₂', p[0], p[1] + unit * 1.4, '#8a6200', Math.max(11, unit * 0.22), 'center', true);
    }
    st.bonds.forEach(function (b) {
      var A = P(st.atoms[b[0]]), B = P(st.atoms[b[1]]), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L, ny = dx / L, gap = Math.max(3, unit * 0.08), cut = unit * 0.2;
      g.strokeStyle = b[2] > 1 ? m.s.col : '#3b4f66'; g.lineWidth = b[2] > 1 ? 2.4 : 2;
      for (var j = 0; j < b[2]; j++) {
        var off = (j - (b[2] - 1) / 2) * gap;
        g.beginPath(); g.moveTo(A[0] + nx * off + dx / L * cut, A[1] + ny * off + dy / L * cut);
        g.lineTo(B[0] + nx * off - dx / L * cut, B[1] + ny * off - dy / L * cut); g.stroke();
      }
    });
    st.atoms.forEach(function (a, i) {
      var p = P(a), jit = reduce ? 0 : Math.sin(pulse * 2 + i) * 1.2;
      var fg = a.el === 'O' || (a.el === 'H' && st.bonds.some(function (b) { return b[1] === i && st.atoms[b[0]].el === 'O'; }));
      if (fg) { g.fillStyle = m.s.col + '26'; g.beginPath(); g.arc(p[0], p[1] + jit, unit * 0.3, 0, Math.PI * 2); g.fill(); }
      var col = a.el === 'C' ? '#2b2f36' : a.el === 'O' ? '#c8102e' : '#6c7c90';
      text(g, a.el, p[0], p[1] + jit, col, Math.max(11, unit * (a.el === 'H' ? 0.26 : 0.32)), 'center', true);
    });
    if (!showLadder) return;
    var x0 = 50, x1 = w - 16, y0 = h - 28, y1 = h * 0.64, lo = -180, hi = 280;
    var Y = function (t) { return y0 - (t - lo) / (hi - lo) * (y0 - y1); };
    g.strokeStyle = '#d4deea'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.textAlign = 'right'; g.textBaseline = 'middle';
    [-150, -50, 100, 200].forEach(function (t) { g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(x1, Y(t)); g.stroke(); g.fillText(t + '°', x0 - 4, Y(t)); });
    var bw = (x1 - x0) / 10;
    for (var n = 1; n <= 10; n++) {
      var bp = m.s.bp[n - 1], cx = x0 + (n - 0.5) * bw;
      g.fillStyle = '#63758b'; g.textAlign = 'center'; g.font = '11px system-ui'; g.fillText('C' + sub(n), cx, y0 + 12);
      if (bp === null) continue;
      var cur = n === m.n, top = Y(bp);
      g.fillStyle = cur ? m.s.col : m.s.col + '55';
      g.fillRect(cx - bw * 0.32, top, bw * 0.64, Math.max(1, y0 - top));
      if (cur || bw > 36) text(g, f(bp, 0), cx, top - 8, cur ? '#002147' : '#63758b', cur ? 12 : 10, 'center', cur);
    }
    g.strokeStyle = '#e0a800'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, Y(25)); g.lineTo(x1, Y(25)); g.stroke(); g.setLineDash([]);
    text(g, '25 °C room temp.', x0 + 4, Y(25) - 8, '#8a6200', 10, 'left', true);
    g.fillStyle = '#002147'; g.font = '700 12px system-ui'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('Boiling point (°C) of each member', x0, y1 - 16, x1 - x0);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, x0 = 56, x1 = w - 20, y0 = h - 48, y1 = 56, lo = -180, hi = 280;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 16px system-ui'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('Boiling point (°C) vs number of carbon atoms', 16, 28, w - 32);
    var X = function (n) { return x0 + (n - 1) / 9 * (x1 - x0); }, Y = function (t) { return y0 - (t - lo) / (hi - lo) * (y0 - y1); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.textBaseline = 'middle';
    for (var n = 1; n <= 10; n++) { g.beginPath(); g.moveTo(X(n), y0); g.lineTo(X(n), y1); g.stroke(); g.textAlign = 'center'; g.fillText(n, X(n), y0 + 14); }
    [-150, -50, 50, 150, 250].forEach(function (t) { g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(x1, Y(t)); g.stroke(); g.textAlign = 'right'; g.fillText(t, x0 - 6, Y(t)); });
    g.textAlign = 'center'; g.fillText('n (carbon atoms)', (x0 + x1) / 2, y0 + 32);
    Object.keys(S).forEach(function (k) {
      var pts = trials.filter(function (t) { return t.type === k; }).sort(function (a, b) { return a.n - b.n; });
      if (!pts.length) return;
      g.strokeStyle = S[k].col; g.lineWidth = 2; g.beginPath();
      pts.forEach(function (t, i) { if (i) g.lineTo(X(t.n), Y(t.bp)); else g.moveTo(X(t.n), Y(t.bp)); }); g.stroke();
      pts.forEach(function (t) { g.fillStyle = S[k].col; g.beginPath(); g.arc(X(t.n), Y(t.bp), 5, 0, Math.PI * 2); g.fill(); });
      var lp = pts[pts.length - 1], right = lp.n > 7;
      text(g, S[k].label, X(lp.n) + (right ? -8 : 8), Y(lp.bp) - 12, S[k].col, 11, right ? 'right' : 'left', true);
    });
    if (!trials.length) text(g, 'Record trials to plot them here', (x0 + x1) / 2, (y0 + y1) / 2, '#63758b', 13, 'center', false);
  }

  function update() {
    var s = S[$('series').value]; $('x').min = s.min; $('ix').min = s.min;
    var m = val(), prev = m.n > m.s.min ? member(m.type, m.n - 1) : null;
    $('x').value = m.n; $('ix').value = m.n; $('iseries').value = m.type;
    $('xout').textContent = 'n = ' + m.n; $('ixout').textContent = 'n = ' + m.n;
    $('r1').textContent = m.name;
    $('r2').textContent = m.formula + (m.formula !== m.mol ? ' (' + m.mol + ')' : '');
    $('r3').textContent = m.mass + ' u';
    $('r4').textContent = prev ? '+CH₂ = +' + (m.mass - prev.mass) + ' u' : 'First member';
    $('r5').textContent = f(m.bp, 1) + ' °C';
    $('state').textContent = m.state;
    $('equation').textContent = m.s.gen + ', n = ' + m.n + ' → ' + m.formula + ';  M = ' + m.n + '×12 + ' + m.H + '×1' + (m.O ? ' + ' + m.O + '×16' : '') + ' = ' + m.mass + ' u';
    var key = m.type + m.n; if (key !== lastKey) { fresh = 1; lastKey = key; }
    $('caption').textContent = prev ? prev.name + ' (' + prev.formula + ') + CH₂ → ' + m.name + ' (' + m.formula + ')' : m.name + ': first member of the ' + m.s.label.toLowerCase();
    var ins;
    if (!prev) ins = '<strong>' + m.name + '</strong> is the simplest ' + m.s.short + (m.s.min === 2 ? ' — a ' + m.s.group + ' needs at least two carbon atoms.' : '.') + ' Increase n to build the next member by adding one –CH₂– unit.';
    else ins = 'Going from ' + prev.name + ' to <strong>' + m.name + '</strong> adds one –CH₂– unit: mass rises by <strong>14 u</strong> (' + prev.mass + ' → ' + m.mass + ' u) and boiling point rises from ' + f(prev.bp, 1) + ' to ' + f(m.bp, 1) + ' °C. The ' + m.s.group + ' is unchanged, so the <strong>chemical properties stay similar</strong>.';
    ins += m.state === 'Gas' ? ' It is a gas at room temperature.' : ' It is a liquid at room temperature.';
    $('insight').innerHTML = ins;
    drawModel(m); drawInvestigation();
  }

  function frame(t) {
    var dt = Math.min(0.05, (t - t0) / 1000 || 0); t0 = t; pulse += dt; fresh = Math.max(0, fresh - dt * 0.4);
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  $('series').addEventListener('change', update);
  $('x').addEventListener('input', update);
  $('ladder').addEventListener('change', update);
  $('iseries').addEventListener('change', function () { $('series').value = this.value; update(); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.s.label, t.n, t.formula, t.mass, f(t.bp, 1)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var m = val();
    trials = trials.filter(function (t) { return !(t.type === m.type && t.n === m.n); });
    trials.push(m); if (trials.length > 10) trials.shift(); render(); drawInvestigation();
    var same = trials.filter(function (t) { return t.type === m.type && t !== m; }).sort(function (a, b) { return Math.abs(a.n - m.n) - Math.abs(b.n - m.n); });
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Recorded ' + m.name + ' (' + m.formula + '): ' + m.mass + ' u, b.p. ' + f(m.bp, 1) + ' °C.';
    if (same.length) {
      var a = same[0].n < m.n ? same[0] : m, b = same[0].n < m.n ? m : same[0], dn = b.n - a.n;
      msg = a.name + ' → ' + b.name + ': ' + dn + ' × CH₂ added, mass +' + (b.mass - a.mass) + ' u (= ' + dn + ' × 14 u), b.p. ' + f(a.bp, 1) + ' → ' + f(b.bp, 1) + ' °C. ';
      msg += pick ? (pick.value === 'up' ? 'Your prediction is supported: boiling point rises as the chain gets longer.' : 'Check your prediction: longer chains have higher boiling points, while chemical properties stay similar.') : 'Now choose a prediction to compare.';
    } else msg += ' Record another member of the same series to compare.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
