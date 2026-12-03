(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEM = ['meth', 'eth', 'prop', 'but', 'pent', 'hex'];
  var SUF = { 1: 'ane', 2: 'ene', 3: 'yne' };
  var FAM = { 1: 'Alkane', 2: 'Alkene', 3: 'Alkyne' };
  var GEN = { 1: 'CₙH₂ₙ₊₂', 2: 'CₙH₂ₙ', 3: 'CₙH₂ₙ₋₂' };
  var BSYM = { 1: '–', 2: '=', 3: '≡' };
  var SUBS = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return SUBS[+d]; }); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function model(n, bond) {
    if (bond > 1 && n < 2) n = 2;
    var h = 2 * n + 2 - 2 * (bond - 1);
    var br = bond - 1;                         // Br2 molecules added across the multiple bond
    var M = 12 * n + h;
    var hc = [];                               // H atoms on each carbon
    for (var i = 0; i < n; i++) {
      var cb = 0;                              // bonds to other carbons
      if (i > 0) cb += (i === 1 ? bond : 1);
      if (i < n - 1) cb += (i === 0 ? bond : 1);
      hc.push(4 - cb);
    }
    return {
      n: n, bond: bond, h: h, br: br, M: M, hc: hc, sat: bond === 1,
      name: STEM[n - 1] + SUF[bond], formula: 'C' + sub(n) + 'H' + sub(h),
      ch: h, ccSingle: Math.max(0, n - 1 - (bond > 1 ? 1 : 0)),
      brMass: br * 160 / M                     // g of Br2 decolourised per g of compound
    };
  }
  function combustion(m) {
    var o = m.n + m.h / 4, k = (o % 1) ? 2 : 1;
    var c = function (v) { return v === 1 ? '' : v + ' '; };
    return c(k) + m.formula + ' + ' + c(o * k) + 'O₂ → ' + c(m.n * k) + 'CO₂ + ' + c(m.h / 2 * k) + 'H₂O';
  }
  function addEq(m) {
    if (m.sat) return m.formula + ' + Br₂ → no addition (all C–C bonds single: saturated)';
    var p = 'C' + sub(m.n) + 'H' + sub(m.h) + 'Br' + sub(2 * m.br);
    return m.formula + ' + ' + (m.br === 1 ? '' : '2 ') + 'Br₂ → ' + p + '  (orange → colourless)';
  }

  function val() { return model(+$('x').value, +$('bond').value); }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function atom(g, x, y, r, fill, label, col) {
    g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = '#00214733'; g.lineWidth = 1; g.stroke();
    g.font = '800 ' + Math.max(10, r * 1.05) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = col; g.fillText(label, x, y + 0.5);
  }
  function bondLines(g, x1, y1, x2, y2, k, col, gap) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * gap, ny = dx / L * gap;
    g.strokeStyle = col; g.lineWidth = 2.6; g.lineCap = 'round';
    for (var i = 0; i < k; i++) {
      var o = i - (k - 1) / 2;
      g.beginPath(); g.moveTo(x1 + nx * o, y1 + ny * o); g.lineTo(x2 + nx * o, y2 + ny * o); g.stroke();
    }
  }

  // ---------- structural formula ----------
  function drawStructure(g, m, x0, y0, w, h, addedBr) {
    var L = Math.max(24, Math.min(w / (m.n + 1.4), h / 3.2, 78)), cr = L * 0.24, hr = L * 0.17;
    var sx = x0 + (w - (m.n - 1) * L) / 2, y = y0 + h / 2;
    var cs = [], i;
    for (i = 0; i < m.n; i++) cs.push([sx + i * L, y]);
    var atoms = [];
    cs.forEach(function (c, idx) {
      var slots, hn = m.hc[idx], end = idx === 0 ? -1 : (idx === m.n - 1 ? 1 : 0);
      if (m.n === 1) slots = [[0, -1], [0, 1], [-1, 0], [1, 0]];
      else if (hn === 1 && end) slots = [[end, 0]];
      else if (hn === 3) slots = [[0, -1], [0, 1], [end, 0]];
      else slots = [[0, -1], [0, 1]];
      for (var k = 0; k < hn; k++) atoms.push({ x: c[0] + slots[k][0] * L * 0.78, y: c[1] + slots[k][1] * L * 0.78, cx: c[0], cy: c[1], t: 'H' });
    });
    // Br atoms added across C1–C2 once bromine water has reacted
    var done = addedBr >= 1 && !m.sat;
    if (done) {
      for (var b = 0; b < 2 * m.br; b++) {
        var ci = b % 2, row = b < 2 ? -1 : 1, c0 = cs[ci];
        atoms.push({ x: c0[0] + (ci ? 0.45 : -0.45) * L, y: c0[1] + row * L * 1.1, cx: c0[0], cy: c0[1], t: 'Br' });
      }
    }
    atoms.forEach(function (a) { bondLines(g, a.cx, a.cy, a.x, a.y, 1, '#8a9bb0', 0); });
    var order = m.bond - (done ? m.br : 0);
    for (i = 1; i < m.n; i++) {
      var k = i === 1 ? order : 1;
      bondLines(g, cs[i - 1][0], cs[i - 1][1], cs[i][0], cs[i][1], k, k > 1 ? '#dc143c' : '#3a4d66', Math.max(4, L * 0.09));
    }
    atoms.forEach(function (a) {
      if (a.t === 'H') atom(g, a.x, a.y, hr, '#ffffff', 'H', '#182c46');
      else atom(g, a.x, a.y, hr * 1.25, '#b5541c', 'Br', '#fff');
    });
    cs.forEach(function (c) { atom(g, c[0], c[1], cr, '#2d3e55', 'C', '#fff'); });
    if (!m.sat) text(g, order > 1 ? (order === 2 ? 'C=C double bond' : 'C≡C triple bond') : 'Br added: now single C–C', (cs[0][0] + cs[1][0]) / 2, y - L * 1.6, '#dc143c', 12, 'center', true);
  }

  // ---------- test tube / flame ----------
  var testT = 0, last = 0, t = 0;
  function drawTube(g, m, x, y, w, h, p) {
    var tw = Math.min(w * 0.32, 60), th = Math.max(60, Math.min(h * 0.7, 230)), tx = x + w / 2 - tw / 2, ty = y + (h - th) / 2;
    var liq = ty + th * 0.42, rr = tw / 2;
    var fade = m.sat ? 0 : Math.min(1, p);
    g.fillStyle = 'rgba(214,112,24,' + (0.9 * (1 - fade)).toFixed(3) + ')';
    g.beginPath(); g.moveTo(tx + 2, liq); g.lineTo(tx + 2, ty + th - rr); g.arc(tx + rr, ty + th - rr, rr - 2, Math.PI, 0, true); g.lineTo(tx + tw - 2, liq); g.closePath(); g.fill();
    if (fade > 0.6) { g.fillStyle = 'rgba(200,225,245,.35)'; g.fill(); }
    if (p < 1.3) for (var i = 0; i < 6; i++) {
      var by = ty + th - tw * 0.6 - ((t * 40 + i * 23) % (th * 0.5));
      if (by > liq + 4) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 1.2; g.beginPath(); g.arc(tx + tw * (0.3 + 0.04 * ((i * 37) % 10)), by, 2.5 + (i % 3), 0, 7); g.stroke(); }
    }
    g.strokeStyle = '#3a4d66'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + th - rr); g.arc(tx + rr, ty + th - rr, rr, Math.PI, 0, true); g.lineTo(tx + tw, ty); g.stroke();
    g.beginPath(); g.moveTo(tx + rr + 3, ty - 22); g.lineTo(tx + rr + 3, ty + th - tw * 0.5); g.stroke();
    text(g, m.formula + ' gas bubbled in', tx + rr, ty - 32, '#002147', 12, 'center', true);
    text(g, m.sat ? 'stays orange' : (fade >= 1 ? 'colourless' : 'decolourising…'), tx + rr, ty + th + 14, m.sat ? '#b5541c' : '#1f74d6', 13, 'center', true);
    text(g, 'bromine water', tx + rr, ty + th + 31, '#63758b', 11);
  }
  function drawFlame(g, m, x, y, w, h, p) {
    var cx = x + w / 2, base = y + h * 0.74, fh = Math.min(h * 0.5, 160) * Math.min(1, 0.3 + p), fw = fh * 0.32;
    var fl = reduce ? 0 : Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04;
    g.fillStyle = '#7f8ea3'; g.fillRect(cx - 10, base, 20, h * 0.12); g.fillRect(cx - 26, base + h * 0.12 - 6, 52, 8);
    var top = base - fh * (1 + fl);
    var grd = g.createLinearGradient(0, base, 0, top);
    if (m.sat) { grd.addColorStop(0, '#1f4fd6'); grd.addColorStop(0.6, '#5b8cff'); grd.addColorStop(1, 'rgba(120,170,255,.2)'); }
    else { grd.addColorStop(0, '#ff9b1a'); grd.addColorStop(0.5, '#ffd23a'); grd.addColorStop(1, 'rgba(255,200,60,.3)'); }
    g.fillStyle = grd; g.beginPath(); g.moveTo(cx - fw / 2, base);
    g.quadraticCurveTo(cx - fw, base - fh * 0.5, cx, top); g.quadraticCurveTo(cx + fw, base - fh * 0.5, cx + fw / 2, base); g.closePath(); g.fill();
    if (!m.sat) {
      g.fillStyle = 'rgba(30,30,30,.55)';
      for (var i = 0; i < 14; i++) {
        var s = reduce ? (i * 0.07) % 1 : (t * 0.5 + i * 0.07) % 1;
        g.beginPath(); g.arc(cx + Math.sin(i * 2.1 + s * 5) * (8 + s * 30), top - s * h * 0.22, 2 + s * 5, 0, 7); g.fill();
      }
    }
    text(g, m.sat ? 'clean blue flame' : 'yellow, sooty flame', cx, base + h * 0.2, m.sat ? '#1f4fd6' : '#a8650b', 13, 'center', true);
  }

  function drawModel() {
    var R = resize($('model')); if (!R) return;
    var g = R.g, w = R.w, h = R.h, m = val(), test = $('test').value;
    g.clearRect(0, 0, w, h);
    var p = reduce ? 2 : testT / 3;
    var none = test === 'none', stack = w < 560 && !none;
    var sw = none || stack ? w : w * 0.62, sh = stack ? h * 0.5 : h;
    drawStructure(g, m, 10, 56, sw - 20, sh - 70, test === 'br2' ? p : 0);
    text(g, m.name.charAt(0).toUpperCase() + m.name.slice(1) + '  ' + m.formula, 16, 22, '#002147', 16, 'left', true);
    text(g, FAM[m.bond] + ' · ' + (m.sat ? 'saturated' : 'unsaturated'), 16, 42, m.sat ? '#1b7f45' : '#dc143c', 13, 'left', true);
    if (test === 'br2') {
      if (stack) drawTube(g, m, 0, h * 0.5, w, h * 0.46, p); else drawTube(g, m, w * 0.62, 40, w * 0.38, h - 80, p);
    } else if (test === 'burn') {
      if (stack) drawFlame(g, m, 0, h * 0.5, w, h * 0.48, p); else drawFlame(g, m, w * 0.62, 30, w * 0.38, h - 60, p);
    }
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return;
    var g = R.g, w = R.w, h = R.h; g.clearRect(0, 0, w, h);
    var l = 40, r = 14, tp = 64, bt = 56, pw = w - l - r, ph = h - tp - bt;
    text(g, 'Hydrogen atoms per molecule', l, 20, '#002147', 15, 'left', true);
    text(g, '◆ = maximum possible (2n+2)', l, 38, '#63758b', 11, 'left');
    text(g, 'orange bar: bromine water stays orange · blue bar: decolourised', l, 53, '#63758b', 11, 'left');
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var v = 0; v <= 14; v += 2) {
      var yy = tp + ph - v / 14 * ph;
      g.beginPath(); g.moveTo(l, yy); g.lineTo(l + pw, yy); g.stroke();
      text(g, String(v), l - 8, yy, '#63758b', 11, 'right');
    }
    if (!trials.length) { text(g, 'Record trials to compare compounds', l + pw / 2, tp + ph / 2, '#63758b', 14); return; }
    var bw = pw / trials.length;
    trials.forEach(function (m, i) {
      var x = l + i * bw + bw * 0.18, bwid = bw * 0.64, top = tp + ph - m.h / 14 * ph;
      g.fillStyle = m.sat ? '#d6701880' : '#1f74d680'; g.fillRect(x, top, bwid, tp + ph - top);
      g.strokeStyle = m.sat ? '#b5541c' : '#1f74d6'; g.lineWidth = 1.5; g.strokeRect(x, top, bwid, tp + ph - top);
      var my = tp + ph - (2 * m.n + 2) / 14 * ph, mx = x + bwid / 2;
      g.fillStyle = '#002147'; g.beginPath(); g.moveTo(mx, my - 6); g.lineTo(mx + 6, my); g.lineTo(mx, my + 6); g.lineTo(mx - 6, my); g.fill();
      text(g, String(m.h), mx, m.sat ? top - 16 : top + 12, '#002147', 12, 'center', true);
      text(g, m.formula, mx, tp + ph + 14, '#002147', 12, 'center', true);
      text(g, m.name, mx, tp + ph + 31, '#63758b', 11);
    });
  }

  function update() {
    var bond = +$('bond').value;
    $('x').min = bond > 1 ? 2 : 1; if (+$('x').value < +$('x').min) $('x').value = $('x').min;
    var m = val(), test = $('test').value;
    $('xout').textContent = m.n + ' C';
    $('ix').min = $('x').min; $('ix').value = m.n; $('ixout').textContent = m.n + ' C'; $('ibond').value = String(bond);
    $('r1').textContent = m.name + ', ' + m.formula;
    $('r2').textContent = m.M + ' g/mol';
    $('r3').textContent = m.ch + ' C–H, ' + m.ccSingle + ' C–C' + (m.sat ? '' : ', 1 C' + BSYM[m.bond] + 'C');
    $('r4').textContent = m.br + ' Br₂' + (m.br ? ' (' + f(m.brMass, 2) + ' g per g)' : '');
    $('r5').textContent = test === 'br2' ? (m.sat ? 'Bromine water stays orange' : 'Orange colour disappears') : test === 'burn' ? (m.sat ? 'Clean blue flame' : 'Yellow flame, black smoke') : 'Choose a test';
    $('state').textContent = (m.sat ? 'Saturated ' : 'Unsaturated ') + FAM[m.bond].toLowerCase();
    $('equation').innerHTML = 'General formula ' + GEN[m.bond] + ', n = ' + m.n + ' → <b>' + m.formula + '</b><br>' +
      (test === 'burn' ? combustion(m) : addEq(m));
    $('caption').textContent = m.sat ? 'Every carbon uses all 4 valencies in single bonds' : 'C' + BSYM[m.bond] + 'C: ' + (2 * m.br) + ' fewer H than ' + STEM[m.n - 1] + 'ane';
    $('hydro').disabled = m.sat;
    $('insight').innerHTML = m.sat
      ? '<strong>' + m.name + '</strong> has only single bonds, so its carbons hold the most hydrogen possible (2n+2 = ' + m.h + '). It is <strong>saturated</strong>: nothing can add across its bonds, so bromine water stays orange. Saturated hydrocarbons usually burn with a clean blue flame.'
      : '<strong>' + m.name + '</strong> has a ' + (m.bond === 2 ? 'double' : 'triple') + ' bond, so it has ' + (2 * m.br) + ' fewer H than ' + STEM[m.n - 1] + 'ane (' + (2 * m.n + 2) + '). It is <strong>unsaturated</strong>: ' + m.br + ' Br₂ adds across the multiple bond and decolourises bromine water. Adding H₂ over a nickel catalyst (hydrogenation, as when vegetable oil is made into vanaspati ghee) turns it into ' + STEM[m.n - 1] + 'ane. Unsaturated compounds burn with a yellow, sooty flame.';
    drawModel(); drawInvestigation();
  }

  function restartTest() { testT = 0; }
  ['x', 'bond', 'test'].forEach(function (id) {
    $(id).addEventListener('input', function () { restartTest(); update(); });
    $(id).addEventListener('change', function () { restartTest(); update(); });
  });
  $('ix').addEventListener('input', function () { $('x').value = this.value; restartTest(); update(); });
  $('ibond').addEventListener('change', function () { $('bond').value = this.value; restartTest(); update(); });
  $('replay').addEventListener('click', function () { restartTest(); update(); });
  $('hydro').addEventListener('click', function () {
    var m = val(); if (m.sat) return;
    var after = model(m.n, 1);
    $('bond').value = '1'; restartTest(); update();
    $('caption').textContent = m.formula + ' + ' + (m.br === 1 ? '' : '2 ') + 'H₂ —Ni→ ' + after.formula + ' (now saturated)';
  });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t2) { t2.setAttribute('aria-selected', t2 === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t2, i) {
      var tr = body.insertRow();
      [i + 1, t2.name, t2.formula, t2.n === 1 ? 'none' : (t2.sat ? 'single' : (t2.bond === 2 ? 'double' : 'triple')), t2.h,
        t2.sat ? 'stays orange' : 'decolourised', t2.sat ? 'blue, clean' : 'yellow, sooty'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var m = val(); trials.push(m); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Recorded ' + m.name + ': bromine water ' + (m.sat ? 'stays orange.' : 'is decolourised.');
    var two = {}; trials.forEach(function (t2) { if (t2.n === 2) two[t2.bond] = t2; });
    if (two[1] && two[2] && two[3]) {
      msg = 'Ethane (6 H) left bromine water orange; ethene (4 H) and ethyne (2 H) decolourised it. ' +
        (pick ? (pick.value === 'unsat' ? 'Your prediction was correct: only unsaturated compounds add bromine.' : 'Check your prediction: only the compounds with C=C or C≡C react.') : 'Now choose a prediction to compare.');
    } else {
      var miss = [1, 2, 3].filter(function (b) { return !two[b]; }).map(function (b) { return 'eth' + SUF[b]; });
      msg += ' Still to test with 2 C: ' + miss.join(', ') + '.';
      if (!pick) msg += ' Choose a prediction too.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt; testT += dt;
    if (!$('explore').hidden) drawModel();
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
