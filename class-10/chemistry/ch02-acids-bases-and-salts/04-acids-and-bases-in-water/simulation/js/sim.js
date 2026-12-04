(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KW = 1e-14, K_WEAK = 1.8e-5; // Ka(acetic acid) ≈ Kb(ammonia) ≈ 1.8e-5 at 25 °C
  var S = {
    HCl:    { name: 'HCl', acid: true, n: 1, strong: true, ion: 'Cl⁻', eq: 'HCl(aq) + H₂O(l) → H₃O⁺(aq) + Cl⁻(aq)', dry: 'HCl(g): no water, so no H⁺ ions form' },
    HNO3:   { name: 'HNO₃', acid: true, n: 1, strong: true, ion: 'NO₃⁻', eq: 'HNO₃(aq) + H₂O(l) → H₃O⁺(aq) + NO₃⁻(aq)', dry: 'HNO₃ molecules only: no ions without water' },
    H2SO4:  { name: 'H₂SO₄', acid: true, n: 2, strong: true, ion: 'SO₄²⁻', eq: 'H₂SO₄(aq) + 2H₂O(l) → 2H₃O⁺(aq) + SO₄²⁻(aq)', dry: 'H₂SO₄ molecules only: no ions without water' },
    CH3COOH:{ name: 'CH₃COOH', acid: true, n: 1, strong: false, ion: 'CH₃COO⁻', eq: 'CH₃COOH(aq) + H₂O(l) ⇌ H₃O⁺(aq) + CH₃COO⁻(aq)', dry: 'Pure (glacial) acetic acid: molecules, almost no ions' },
    NaOH:   { name: 'NaOH', acid: false, n: 1, strong: true, ion: 'Na⁺', eq: 'NaOH(s) → Na⁺(aq) + OH⁻(aq)  (in water)', dry: 'Solid NaOH: ions locked in the crystal, cannot move' },
    KOH:    { name: 'KOH', acid: false, n: 1, strong: true, ion: 'K⁺', eq: 'KOH(s) → K⁺(aq) + OH⁻(aq)  (in water)', dry: 'Solid KOH: ions locked in the crystal, cannot move' },
    CaOH2:  { name: 'Ca(OH)₂', acid: false, n: 2, strong: true, ion: 'Ca²⁺', eq: 'Ca(OH)₂(s) → Ca²⁺(aq) + 2OH⁻(aq)  (in water)', dry: 'Solid Ca(OH)₂: ions locked in the crystal, cannot move' },
    NH4OH:  { name: 'NH₄OH', acid: false, n: 1, strong: false, ion: 'NH₄⁺', eq: 'NH₄OH(aq) ⇌ NH₄⁺(aq) + OH⁻(aq)', dry: 'NH₃ gas only: no OH⁻ ions without water' }
  };
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sci(x) {
    if (x === 0) return '0';
    var p = Math.floor(Math.log10(x) + 1e-9), m = x / Math.pow(10, p);
    if (p >= -2 && p <= 0) return Number(x.toPrecision(2)).toString();
    return m.toFixed(1) + '×10' + String(p).replace('-', '⁻').replace(/\d/g, function (d) { return SUP[d]; });
  }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  // strong -> complete ionisation; weak -> Ka/Kb equilibrium; water's own ionisation included
  function model(key, c0, dil, dry) {
    var s = S[key], c = c0 / dil, main, alpha;
    if (dry) return { s: s, c: c, h: 0, oh: 0, ph: null, alpha: 0, ions: 0, dil: dil, dry: true, key: key };
    if (s.strong) { main = s.n * c; alpha = 1; }
    else { main = (-K_WEAK + Math.sqrt(K_WEAK * K_WEAK + 4 * K_WEAK * c)) / 2; alpha = main / c; }
    var x = (main + Math.sqrt(main * main + 4 * KW)) / 2;
    var h = s.acid ? x : KW / x, oh = KW / h;
    var counter = main / s.n;
    return { s: s, c: c, h: h, oh: oh, ph: -Math.log10(h), alpha: alpha, ions: h + oh + counter, dil: dil, dry: false, key: key };
  }
  function glow(m) { return m.dry ? 0 : Math.max(0, Math.min(1, (Math.log10(m.ions) + 6) / 6)); }
  function bulbText(m) { var g = glow(m); return g === 0 ? 'Off' : g < 0.35 ? 'Very dim' : g < 0.6 ? 'Dim' : g < 0.85 ? 'Bright' : 'Very bright'; }
  function litmus(m) { if (m.dry) return 'No change (dry)'; if (m.ph < 6.5) return 'Blue → red'; if (m.ph > 7.5) return 'Red → blue'; return 'No change'; }
  function phColour(ph) {
    var st = [[0, [200, 20, 30]], [3, [240, 110, 30]], [5, [235, 200, 40]], [7, [70, 170, 70]], [9, [40, 120, 190]], [11, [60, 60, 170]], [14, [110, 30, 140]]];
    for (var i = 1; i < st.length; i++) if (ph <= st[i][0]) {
      var k = Math.max(0, (ph - st[i - 1][0]) / (st[i][0] - st[i - 1][0])), A = st[i - 1][1], B = st[i][1];
      return 'rgb(' + A.map(function (v, j) { return Math.round(v + k * (B[j] - v)); }).join(',') + ')';
    }
    return 'rgb(110,30,140)';
  }
  function val() { return model($('sub').value, Math.pow(10, +$('x').value), Math.pow(10, +$('y').value), $('dry').checked); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  var parts = []; for (var i = 0; i < 70; i++) parts.push({ x: Math.random(), y: Math.random(), vx: Math.random() * 2 - 1, vy: Math.random() * 2 - 1, p: Math.random() * 6.28 });
  var t = 0, last = 0;

  function drawModel(m) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    var fs = Math.max(10, Math.min(13, w * 0.022));
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(m.s.name + (m.dry ? ' without water' : ' in water'), 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText(m.dry ? 'No water → no free ions → no acidic/basic behaviour' : (m.s.strong ? 'Strong: ionises completely' : 'Weak: only ' + f(m.alpha * 100, m.alpha < 0.1 ? 1 : 0) + '% of molecules ionised'), 16, 46, w - 32);

    // beaker (liquid level rises with dilution)
    var bw = Math.min(w * 0.5, h * 0.55), bh = bw * 0.9, bx = w * 0.42 - bw / 2, by = h * 0.32;
    var fillTop = m.dry ? by + bh * 0.72 : by + bh * (0.32 - 0.24 * Math.log10(m.dil) / 3);
    g.fillStyle = m.dry ? '#e8e2d4' : phColour(m.ph); g.globalAlpha = m.dry ? 1 : 0.22;
    g.fillRect(bx, fillTop, bw, by + bh - fillTop); g.globalAlpha = 1;
    g.strokeStyle = '#4a5d75'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(bx + bw, by); g.stroke();
    text(g, m.dry ? 'dry substance' : 'solution: ' + sci(m.c) + ' mol/L', bx + bw / 2, by + bh + 18, '#182c46', fs);

    // electrodes, battery and bulb
    var e1 = bx + bw * 0.2, e2 = bx + bw * 0.8, ey = by + bh * 0.88, top = by - h * 0.1, gl = glow(m);
    g.fillStyle = '#7d8a99'; g.fillRect(e1 - 4, top, 8, ey - top); g.fillRect(e2 - 4, top, 8, ey - top);
    g.strokeStyle = '#33475e'; g.lineWidth = 2; g.beginPath(); g.moveTo(e1, top); g.lineTo(e1, top - 18); g.lineTo(e2, top - 18); g.lineTo(e2, top); g.stroke();
    var lbx = (e1 + e2) / 2 - bw * 0.12, lby = top - 28;
    if (gl > 0) { var rr = 14 + 40 * gl, rg = g.createRadialGradient(lbx, lby, 2, lbx, lby, rr); rg.addColorStop(0, 'rgba(255,214,60,' + (0.9 * gl) + ')'); rg.addColorStop(1, 'rgba(255,214,60,0)'); g.fillStyle = rg; g.beginPath(); g.arc(lbx, lby, rr, 0, 7); g.fill(); }
    g.fillStyle = gl > 0 ? 'rgb(255,' + Math.round(200 + 50 * gl) + ',' + Math.round(80 + 100 * (1 - gl)) + ')' : '#eef1f5';
    g.strokeStyle = '#33475e'; g.beginPath(); g.arc(lbx, lby, 10, 0, 7); g.fill(); g.stroke();
    var btx = (e1 + e2) / 2 + bw * 0.12; g.fillStyle = '#33475e'; g.fillRect(btx - 12, top - 24, 24, 12);
    text(g, '6 V', btx, top - 30, '#33475e', 10);
    text(g, 'Bulb: ' + bulbText(m), lbx, lby - 16, '#7a5a00', fs, 'center', true);

    // particles: count ∝ log of concentration (10⁻⁷ mol/L ≈ 1 particle)
    var inner = { x: bx + 10, y: fillTop + 10, w: bw - 20, h: Math.max(10, by + bh - fillTop - 20) };
    var nH = m.dry ? 0 : Math.max(0, Math.round((Math.log10(m.h) + 7.4) * 3)), nOH = m.dry ? 0 : Math.max(0, Math.round((Math.log10(m.oh) + 7.4) * 3));
    var nMol = m.dry ? 14 : (m.s.strong ? 0 : Math.round((1 - m.alpha) * 12));
    var nCounter = Math.round((m.s.acid ? nH : nOH) / m.s.n);
    var list = [];
    function add(n, col, lab) { for (var k = 0; k < n; k++) list.push([col, lab]); }
    add(Math.min(22, nH), '#c8102e', 'H₃O⁺'); add(Math.min(22, nOH), '#1f74d6', 'OH⁻');
    if (!m.dry) add(Math.min(12, nCounter), '#7a5aa8', m.s.ion);
    add(nMol, '#5b6b7d', m.dry && !m.s.acid && m.key !== 'NH4OH' ? 'ions*' : (m.key === 'NH4OH' && m.dry ? 'NH₃' : m.s.name));
    var r = Math.max(9, Math.min(15, bw * 0.035));
    list.forEach(function (it, k) {
      var P0 = parts[k % parts.length], px, py;
      if (m.dry) { px = inner.x + ((k % 7) + 0.5) / 7 * inner.w; py = inner.y + (Math.floor(k / 7) + 0.5) / 2 * inner.h; }
      else {
        var a1 = reduce ? 0 : t * 0.35;
        px = inner.x + (0.5 + 0.46 * Math.sin(P0.x * 6.28 + a1 * P0.vx + P0.p)) * inner.w;
        py = inner.y + (0.5 + 0.46 * Math.sin(P0.y * 6.28 + a1 * P0.vy * 0.8)) * inner.h;
      }
      g.fillStyle = it[0]; g.globalAlpha = 0.9; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.font = '700 ' + Math.max(7, r * 0.6) + 'px system-ui'; g.textAlign = 'center'; g.fillText(it[1], px, py + r * 0.22, r * 2.4);
    });

    // pH scale
    var sx = Math.min(w - 48, bx + bw + Math.max(44, w * 0.08)), sy = by - 10, sh = bh + 10;
    for (var p = 0; p < 14; p++) { g.fillStyle = phColour(p + 0.5); g.fillRect(sx, sy + sh * p / 14, 18, sh / 14 + 1); }
    g.strokeStyle = '#4a5d75'; g.lineWidth = 1; g.strokeRect(sx, sy, 18, sh);
    [0, 7, 14].forEach(function (q) { text(g, String(q), sx + 24, sy + sh * q / 14 + 4, '#182c46', 11, 'left'); });
    text(g, 'pH', sx + 9, sy - 8, '#002147', fs, 'center', true);
    if (!m.dry) {
      var my = sy + sh * Math.max(0, Math.min(14, m.ph)) / 14;
      g.fillStyle = '#002147'; g.beginPath(); g.moveTo(sx - 2, my); g.lineTo(sx - 12, my - 6); g.lineTo(sx - 12, my + 6); g.fill();
      text(g, f(m.ph, 1), sx - 15, my + 4, '#002147', fs, 'right', true);
    }
    // legend
    var ly = h - 14, cw = (w - 32) / 4;
    [['#c8102e', 'H₃O⁺ (acidic)'], ['#1f74d6', 'OH⁻ (basic)'], ['#7a5aa8', 'other ion'], ['#5b6b7d', 'un-ionised']].forEach(function (L, k) {
      var lx = 16 + k * cw; g.fillStyle = L[0]; g.beginPath(); g.arc(lx + 6, ly - 4, 6, 0, 7); g.fill();
      g.fillStyle = '#182c46'; g.font = '11px system-ui'; g.textAlign = 'left'; g.fillText(L[1], lx + 16, ly, Math.max(10, cw - 20));
    });
  }

  var trials = [];
  function invModel() { return model($('isub').value, 0.1, Math.pow(10, +$('iy').value), false); }
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h);
    var L = 52, R = w - 24, T = 50, B = h - 50;
    g.fillStyle = '#002147'; g.font = '700 16px system-ui'; g.textAlign = 'left'; g.fillText('pH after dilution (start: 0.1 mol/L)', 16, 28, w - 32);
    for (var p = 0; p < 14; p++) { var y = T + (B - T) * p / 14; g.fillStyle = phColour(p + 0.5); g.globalAlpha = 0.13; g.fillRect(L, y, R - L, (B - T) / 14 + 0.5); g.globalAlpha = 1; }
    for (p = 0; p <= 14; p += 2) { g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.textAlign = 'right'; g.fillText(p, L - 6, T + (B - T) * p / 14 + 4); }
    g.strokeStyle = '#2b9d48'; g.lineWidth = 1; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L, (T + B) / 2); g.lineTo(R, (T + B) / 2); g.stroke(); g.setLineDash([]);
    text(g, 'neutral, pH 7', R - 4, (T + B) / 2 - 5, '#2b9d48', 11, 'right');
    g.strokeStyle = '#4a5d75'; g.strokeRect(L, T, R - L, B - T);
    var xs = function (d) { return L + (R - L) * (d + 0.4) / 3.8; };
    [0, 1, 2, 3].forEach(function (d) { text(g, '×' + Math.pow(10, d), xs(d), B + 18, '#182c46', 11); });
    text(g, 'Dilution factor', (L + R) / 2, B + 36, '#63758b', 12);
    g.save(); g.translate(18, (T + B) / 2); g.rotate(-Math.PI / 2); text(g, 'pH', 0, 0, '#63758b', 12); g.restore();
    var cols = ['#c8102e', '#1f74d6', '#7a5aa8', '#d97706', '#2b9d48', '#33475e', '#9b2c6f', '#0e7490'], groups = {};
    trials.forEach(function (tr) { (groups[tr.key] = groups[tr.key] || []).push(tr); });
    Object.keys(groups).forEach(function (k, gi) {
      var arr = groups[k].slice().sort(function (a, b) { return a.dil - b.dil; }), c = cols[gi % cols.length];
      g.strokeStyle = c; g.lineWidth = 2; g.beginPath();
      arr.forEach(function (tr, j) { var X = xs(Math.log10(tr.dil)), Y = T + (B - T) * tr.ph / 14; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
      arr.forEach(function (tr) { g.fillStyle = c; g.beginPath(); g.arc(xs(Math.log10(tr.dil)), T + (B - T) * tr.ph / 14, 5, 0, 7); g.fill(); });
      var lt = arr[arr.length - 1]; text(g, S[k].name, Math.min(R - 40, xs(Math.log10(lt.dil)) + 8), T + (B - T) * lt.ph / 14 - 8, c, 11, 'left', true);
    });
    var cur = invModel();
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(xs(Math.log10(cur.dil)), T + (B - T) * cur.ph / 14, 8, 0, 7); g.stroke();
    if (!trials.length) text(g, 'Record trials to plot them (ring = current setting)', (L + R) / 2, T + 24, '#63758b', 12);
  }

  function update() {
    var m = val();
    $('xout').textContent = sci(Math.pow(10, +$('x').value)) + ' mol/L';
    $('yout').textContent = '×' + f(m.dil, m.dil < 10 ? 1 : 0);
    $('iyout').textContent = '×' + Math.pow(10, +$('iy').value);
    $('x').setAttribute('aria-valuetext', $('xout').textContent); $('y').setAttribute('aria-valuetext', $('yout').textContent); $('iy').setAttribute('aria-valuetext', $('iyout').textContent);
    $('y').disabled = m.dry;
    $('r1').textContent = m.dry ? 'no solution' : sci(m.c) + ' mol/L';
    $('r2').textContent = m.dry ? 'none' : sci(m.h) + ' mol/L';
    $('r3').textContent = m.dry ? 'none' : sci(m.oh) + ' mol/L';
    $('r4').textContent = m.dry ? 'not defined' : f(m.ph, 2) + (m.ph < 6.5 ? ' (acidic)' : m.ph > 7.5 ? ' (basic)' : ' (≈ neutral)');
    $('r5').textContent = litmus(m); $('state').textContent = bulbText(m);
    $('equation').textContent = m.dry ? m.s.dry : m.s.eq + '   |   pH = −log[H₃O⁺] = −log(' + sci(m.h) + ') = ' + f(m.ph, 2);
    $('caption').textContent = m.dry ? 'No water: no mobile ions, bulb off' : (m.s.acid ? 'H⁺ cannot exist alone: H⁺ + H₂O → H₃O⁺' : 'Alkali in water → OH⁻ ions');
    var ins;
    if (m.dry) ins = m.s.acid ? 'Without water, ' + m.s.name + ' does not separate into H⁺ ions, so it does not turn dry blue litmus red and does not conduct. <strong>Acidic behaviour needs water.</strong>' : 'Without water the base gives no mobile OH⁻ ions, so it shows no basic behaviour and the bulb stays off.';
    else if (m.s.acid) ins = m.s.name + ' gives <strong>H₃O⁺ ions</strong> in water: [H₃O⁺] = ' + sci(m.h) + ' mol/L, so pH = ' + f(m.ph, 2) + '. ' + (m.s.strong ? 'It is a strong acid: almost every molecule ionises, so the bulb is ' + bulbText(m).toLowerCase() + '.' : 'Acetic acid is weak: only ' + f(m.alpha * 100, 1) + '% of molecules ionise, so the bulb is dimmer than for HCl at the same concentration.') + (m.dil > 1.05 ? ' Diluting ×' + f(m.dil, 0) + ' lowered [H₃O⁺] and raised the pH towards 7, but never past it.' : '');
    else ins = m.s.name + ' dissolves to give <strong>OH⁻ ions</strong>: [OH⁻] = ' + sci(m.oh) + ' mol/L, pH = ' + f(m.ph, 2) + '. Bases that dissolve in water are called <strong>alkalis</strong>. ' + (m.s.strong ? '' : 'NH₄OH is a weak base, only ' + f(m.alpha * 100, 1) + '% ionised. ') + (m.dil > 1.05 ? 'Dilution lowered [OH⁻], so the pH fell towards 7.' : 'In every solution [H₃O⁺] × [OH⁻] = 10⁻¹⁴.');
    $('insight').innerHTML = ins;
    drawModel(m); drawInvestigation();
  }

  function frame(ts) {
    t += Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'sub', 'dry', 'isub', 'iy'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.s.name, '×' + tr.dil, sci(tr.c), sci(tr.h), f(tr.ph, 2), bulbText(tr)].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var m = invModel(); m.dil = Math.round(m.dil); trials.push(m); if (trials.length > 12) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Recorded ' + m.s.name + ' ×' + m.dil + ': pH ' + f(m.ph, 2) + '.';
    var a = trials.filter(function (x) { return x.key === 'HCl' && x.dil === 1; }).pop(), b = trials.filter(function (x) { return x.key === 'HCl' && x.dil === 10; }).pop();
    if (a && b) {
      msg = 'HCl: pH ' + f(a.ph, 2) + ' at ×1 → ' + f(b.ph, 2) + ' at ×10 (up by ' + f(b.ph - a.ph, 2) + '). ' +
        (pick ? (pick.value === 'up1' ? 'Your prediction was correct: 10× less H₃O⁺ per litre means pH rises by 1.' : 'Check your prediction: [H₃O⁺] falls tenfold, so pH rises by 1 and the solution is still acidic.') : 'Now choose a prediction to compare.');
      var wk = trials.filter(function (x) { return x.key === 'CH3COOH' && x.dil === 1; }).pop();
      if (wk) msg += ' At the same 0.1 mol/L, acetic acid has pH ' + f(wk.ph, 2) + ' (higher) because it is a weak acid.';
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
