(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VM = 24000; // mL per mol of gas at room temperature (~25 °C, 1 atm)
  // k = mol H+ needed per mol solid; rate = relative speed of fizzing in 1 mol/L acid
  var S = {
    Zn: { f: 'Zn', M: 65.38, gas: 'H2', k: 2, rate: 0.5, cl: 'ZnCl₂', so: 'ZnSO₄', col: '#9aa4ad', metal: 1 },
    Mg: { f: 'Mg', M: 24.31, gas: 'H2', k: 2, rate: 1, cl: 'MgCl₂', so: 'MgSO₄', col: '#c9ccd1', metal: 1 },
    Fe: { f: 'Fe', M: 55.85, gas: 'H2', k: 2, rate: 0.22, cl: 'FeCl₂', so: 'FeSO₄', col: '#5d5a57', metal: 1 },
    Cu: { f: 'Cu', M: 63.55, gas: null, k: 2, rate: 0, cl: '—', so: '—', col: '#b8733a', metal: 1 },
    Na2CO3: { f: 'Na₂CO₃', M: 105.99, gas: 'CO2', k: 2, rate: 0.9, cl: 'NaCl', so: 'Na₂SO₄', col: '#f4f4f0' },
    NaHCO3: { f: 'NaHCO₃', M: 84.01, gas: 'CO2', k: 1, rate: 1.1, cl: 'NaCl', so: 'Na₂SO₄', col: '#fbfbf7' },
    CaCO3: { f: 'CaCO₃', M: 100.09, gas: 'CO2', k: 2, rate: 0.45, cl: 'CaCl₂', so: 'CaSO₄', col: '#e9e4da' }
  };
  var EQ = {
    Zn: ['Zn + 2HCl → ZnCl₂ + H₂↑', 'Zn + H₂SO₄ → ZnSO₄ + H₂↑'],
    Mg: ['Mg + 2HCl → MgCl₂ + H₂↑', 'Mg + H₂SO₄ → MgSO₄ + H₂↑'],
    Fe: ['Fe + 2HCl → FeCl₂ + H₂↑', 'Fe + H₂SO₄ → FeSO₄ + H₂↑'],
    Cu: ['Cu + dil. HCl → no reaction', 'Cu + dil. H₂SO₄ → no reaction'],
    Na2CO3: ['Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑', 'Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑'],
    NaHCO3: ['NaHCO₃ + HCl → NaCl + H₂O + CO₂↑', '2NaHCO₃ + H₂SO₄ → Na₂SO₄ + 2H₂O + 2CO₂↑'],
    CaCO3: ['CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑', 'CaCO₃ + H₂SO₄ → CaSO₄ + H₂O + CO₂↑']
  };
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function calc(sub, acid, c, vol, m) {
    var s = S[sub], so4 = acid === 'H2SO4';
    var nS = m / s.M, nH = c * vol / 1000 * (so4 ? 2 : 1);
    var gasMol = 0, lim = 'No reaction', frac = 0;
    var calcium = sub === 'CaCO3' && so4; // insoluble CaSO4 coats the chips and stops the reaction
    if (s.gas) {
      if (nS * s.k <= nH) { lim = s.f + ' (solid)'; gasMol = nS; } else { lim = 'Acid'; gasMol = nH / s.k; }
      if (calcium) { gasMol *= 0.15; lim = 'CaSO₄ coating'; }
      frac = gasMol / nS;
    }
    return { sub: sub, acid: acid, c: c, vol: vol, m: m, s: s, so4: so4, nS: nS, nH: nH, gasMol: gasMol, mL: gasMol * VM, lim: lim,
      frac: frac, calcium: calcium, rate: s.rate * c * (calcium ? 0.3 : 1),
      eq: EQ[sub][so4 ? 1 : 0], salt: s.gas ? (so4 ? s.so : s.cl) : 'None' };
  }
  function val() { return calc($('sub').value, $('acid').value, +$('c').value, +$('v').value, +$('m').value); }
  function ival() { return calc($('isub').value, $('iacid').value, +$('ic').value, +$('iv').value, +$('im').value); }
  function gasName(g) { return g === 'H2' ? 'Hydrogen (H₂)' : g === 'CO2' ? 'Carbon dioxide (CO₂)' : 'None'; }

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
  function tube(g, x, y, w, h) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - w / 2); g.arc(x + w / 2, y + h - w / 2, Math.max(0, w / 2), Math.PI, 0, true); g.lineTo(x + w, y); }
  function geom(w, h) { var sc = Math.min(w / 640, h / 440); return { sc: sc, tw: 70 * sc, th: 200 * sc, tx: w * 0.2, ty: h * 0.3 }; }

  var prog = 0, bubbles = [], last = 0, flash = 0, key = '', tick = 0;
  function restart() { prog = 0; bubbles = []; flash = 0; }
  function stateText(v) { return !v.s.gas ? 'No reaction' : prog >= 1 ? 'Complete' : f(prog * 100, 0) + '% – fizzing'; }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h, G = geom(w, h);
    var sc = G.sc, tw = G.tw, th = G.th, tx = G.tx, ty = G.ty;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#8a6d4b'; g.fillRect(tx - 40 * sc, ty + th + 14 * sc, 150 * sc, 10 * sc);
    var lh = th * (0.3 + 0.4 * v.vol / 50), ly = ty + th - lh;
    g.save(); tube(g, tx, ty, tw, th); g.clip();
    g.fillStyle = 'rgba(150,200,240,' + (0.25 + 0.25 * v.c / 2) + ')'; g.fillRect(tx, ly, tw, lh + 5);
    if (v.sub === 'Fe' && prog > 0.05) { g.fillStyle = 'rgba(140,200,140,' + 0.4 * prog + ')'; g.fillRect(tx, ly, tw, lh + 5); }
    var left = Math.max(0, 1 - v.frac * prog), np = Math.max(1, Math.round(3 + v.m * 4));
    for (var i = 0; i < np; i++) {
      var px = tx + tw * (0.2 + 0.6 * ((i * 37) % 11) / 10), py = ty + th - 10 * sc - (i % 3) * 7 * sc;
      var pr = 6 * sc * Math.sqrt(left) * (v.sub === 'Fe' ? 0.6 : 1);
      g.fillStyle = v.s.col; g.strokeStyle = '#555'; g.lineWidth = 1;
      g.beginPath(); g.arc(px, py, Math.max(0, pr), 0, 7); g.fill(); g.stroke();
      if (v.calcium && prog > 0.1) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    }
    bubbles.forEach(function (b) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.beginPath(); g.arc(tx + b.x * tw, b.y, Math.max(0, b.r * sc), 0, 7); g.stroke(); });
    g.restore();
    g.strokeStyle = '#44607e'; g.lineWidth = 2.5; tube(g, tx, ty, tw, th); g.stroke();
    g.fillStyle = '#a0764a'; g.fillRect(tx - 3 * sc, ty - 14 * sc, tw + 6 * sc, 18 * sc);
    var dx = tx + tw / 2, x2 = w * 0.72, top = ty - 50 * sc;
    var gasAct = v.s.gas && prog < 1 && v.rate > 0;
    g.strokeStyle = gasAct ? '#1f74d6' : '#7f93a8'; g.lineWidth = 5 * sc;
    g.beginPath(); g.moveTo(dx, ty - 14 * sc); g.lineTo(dx, top); g.lineTo(x2, top);
    if (v.s.gas === 'CO2') g.lineTo(x2, ty + th * 0.75); else g.lineTo(x2, top + 30 * sc);
    g.stroke();
    text(g, 'Dilute ' + (v.so4 ? 'H₂SO₄' : 'HCl') + ' + ' + v.s.f, tx + tw / 2, ty + th + 44 * sc, '#002147', 13, 'center', true);
    text(g, 'Delivery tube', (dx + x2) / 2, top - 8 * sc, '#63758b', 11);
    if (v.s.gas === 'H2') {
      var cx = x2, cy = top + 75 * sc;
      g.fillStyle = '#f3efe2'; g.strokeStyle = '#c9c0a8'; g.lineWidth = 1; g.fillRect(cx - 8 * sc, cy, 16 * sc, 60 * sc); g.strokeRect(cx - 8 * sc, cy, 16 * sc, 60 * sc);
      g.fillStyle = flash > 0 ? '#ffde59' : '#ff9d2e';
      g.beginPath(); g.ellipse(cx, cy - 10 * sc, Math.max(0, 6 * sc * (1 + flash)), Math.max(0, 12 * sc * (1 + flash)), 0, 0, 7); g.fill();
      if (flash > 0.2 || (reduce && prog > 0)) text(g, 'POP!', cx + 40 * sc, cy - 20 * sc, '#dc143c', 18, 'center', true);
      text(g, 'Burning candle: H₂ burns with a pop', cx, cy + 82 * sc, '#002147', 12);
    } else if (v.s.gas === 'CO2') {
      var bx = x2 - 30 * sc, by = ty + th * 0.35, bw = 60 * sc, bh = th * 0.8;
      var milky = Math.min(1, prog * Math.min(1, v.mL / 40));
      g.save(); tube(g, bx, by, bw, bh); g.clip();
      g.fillStyle = 'rgba(' + Math.round(200 + 50 * milky) + ',' + Math.round(225 + 25 * milky) + ',245,' + (0.35 + 0.6 * milky) + ')'; g.fillRect(bx, by + bh * 0.3, bw, bh);
      if (gasAct) for (var k = 0; k < 4; k++) { g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(x2, ty + th * 0.75 - ((tick * 60 + k * 25 * sc) % (bh * 0.4)), Math.max(0, 3 * sc), 0, 7); g.stroke(); }
      g.restore(); g.strokeStyle = '#44607e'; g.lineWidth = 2.5; tube(g, bx, by, bw, bh); g.stroke();
      text(g, milky > 0.3 ? 'Lime water turns milky (CaCO₃)' : 'Lime water, Ca(OH)₂', x2, by + bh + 22 * sc, '#002147', 12, 'center', true);
    } else text(g, 'No gas – Cu is below H in reactivity', x2, top + 60 * sc, '#dc143c', 13, 'center', true);
    text(g, 'Gas collected: ' + f(v.mL * prog, 0) + ' of ' + f(v.mL, 0) + ' mL', w / 2, 24, '#002147', 15, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h);
    var L = 50, B = h - 50, T = 40, R = w - 20, max = 50;
    trials.forEach(function (t) { max = Math.max(max, t.mL); }); max = Math.ceil(max / 50) * 50;
    g.strokeStyle = '#9fb1c6'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(R, B); g.stroke();
    for (var i = 0; i <= 5; i++) { var y = B - (B - T) * i / 5; text(g, f(max * i / 5, 0), L - 6, y + 4, '#63758b', 11, 'right'); }
    text(g, 'Gas volume (mL)', L, T - 14, '#002147', 12, 'left', true);
    if (!trials.length) { text(g, 'Record trials to compare gas volumes', (L + R) / 2, (T + B) / 2, '#63758b', 14); return; }
    var bw = (R - L) / trials.length;
    trials.forEach(function (t, i) {
      var bh = (B - T) * t.mL / max, x = L + i * bw + bw * 0.15;
      g.fillStyle = t.s.gas === 'H2' ? '#1f74d6' : t.s.gas ? '#dc143c' : '#9fb1c6'; g.fillRect(x, B - bh, bw * 0.7, bh);
      text(g, f(t.mL, 0), x + bw * 0.35, B - bh - 5, '#002147', 11);
      text(g, (i + 1) + ': ' + t.s.f, x + bw * 0.35, B + 16, '#182c46', 11);
    });
    text(g, 'Blue = H₂, red = CO₂', R, B + 36, '#63758b', 11, 'right');
  }

  function update() {
    var v = val(), iv = ival();
    $('cout').textContent = f(v.c, 1) + ' mol/L'; $('vout').textContent = v.vol + ' mL'; $('mout').textContent = f(v.m, 2) + ' g';
    $('icout').textContent = f(iv.c, 1) + ' mol/L'; $('ivout').textContent = iv.vol + ' mL'; $('imout').textContent = f(iv.m, 2) + ' g';
    var k = [v.sub, v.acid, v.c, v.vol, v.m].join('|'); if (k !== key) { key = k; restart(); }
    if (reduce) prog = v.s.gas ? 1 : 0;
    $('equation').innerHTML = v.eq + '<br><small>n(solid) = ' + f(v.m, 2) + ' g ÷ ' + f(v.s.M, 1) + ' g/mol = ' + f(v.nS * 1000, 2) + ' mmol · n(H⁺) = ' + f(v.nH * 1000, 1) +
      ' mmol<br>V(gas) = ' + f(v.gasMol * 1000, 2) + ' mmol × 24 mL/mmol = ' + f(v.mL, 0) + ' mL</small>';
    $('r1').textContent = gasName(v.s.gas); $('r2').textContent = f(v.mL, 0) + ' mL'; $('r3').textContent = v.lim; $('r4').textContent = v.salt;
    $('r5').textContent = v.s.gas === 'H2' ? 'Burning candle/splint: pop' : v.s.gas ? 'Lime water turns milky' : 'No gas to test';
    $('state').textContent = stateText(v);
    $('caption').textContent = v.s.gas ? 'Acid + ' + (v.s.metal ? 'metal → salt + hydrogen' : 'carbonate → salt + water + CO₂') : 'Copper does not displace H₂ from dilute acids';
    var ins;
    if (!v.s.gas) ins = 'Copper is <strong>less reactive than hydrogen</strong>, so it cannot displace hydrogen from dilute acid. No bubbles form.';
    else if (v.calcium) ins = 'Marble with sulphuric acid soon <strong>stops fizzing</strong>: insoluble CaSO₄ coats the chips. This is why CO₂ is prepared with dilute HCl.';
    else if (v.s.metal) ins = 'Active metals <strong>displace hydrogen</strong> from acids: acid + metal → salt + H₂. Reactivity: Mg &gt; Zn &gt; Fe; Cu does not react. ' + (v.lim === 'Acid' ? 'Here the <strong>acid runs out first</strong>, so extra metal stays unreacted.' : 'All the metal dissolves; acid is in excess.');
    else ins = 'Carbonates and hydrogencarbonates react with acids to give <strong>salt, water and CO₂</strong>. Ca(OH)₂ + CO₂ → CaCO₃↓ (milky) + H₂O; excess CO₂ forms soluble Ca(HCO₃)₂ and the milkiness clears. ' + (v.lim === 'Acid' ? 'The <strong>acid is limiting</strong> here.' : '');
    $('insight').innerHTML = ins;
    drawModel(v); drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; tick += dt;
    var v = val(), G = geom($('model').clientWidth, $('model').clientHeight);
    if (v.s.gas && prog < 1) {
      prog = Math.min(1, prog + dt * v.rate * 0.12 * (1.1 - prog * 0.6));
      if (Math.random() < v.rate * 0.8 * (1 - prog * 0.7)) bubbles.push({ x: 0.2 + Math.random() * 0.6, y: G.ty + G.th - 10 * G.sc, r: 1.5 + Math.random() * 3 });
      if (v.s.gas === 'H2' && Math.random() < dt * 0.6) flash = 1;
    }
    flash = Math.max(0, flash - dt * 2.5);
    var surf = G.ty + G.th - G.th * (0.3 + 0.4 * v.vol / 50);
    bubbles.forEach(function (b) { b.y -= dt * 90 * G.sc; });
    bubbles = bubbles.filter(function (b) { return b.y > surf; }).slice(-60);
    if (!$('explore').hidden) { drawModel(v); $('state').textContent = stateText(v); }
    requestAnimationFrame(frame);
  }

  ['sub', 'acid', 'c', 'v', 'm', 'isub', 'iacid', 'ic', 'iv', 'im'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('run').addEventListener('click', function () { restart(); update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 9; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.s.f, t.so4 ? 'H₂SO₄' : 'HCl', f(t.c, 1), t.vol, f(t.m, 2), t.s.gas ? (t.s.gas === 'H2' ? 'H₂' : 'CO₂') : '—', f(t.mL, 0), t.lim].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = ival(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.mL, 0) + ' mL of ' + (v.s.gas ? gasName(v.s.gas) : 'gas (none)') + '.';
    var carb = {}; trials.forEach(function (t) { if (t.s.gas === 'CO2' && !t.so4 && Math.abs(t.m - 0.5) < 0.01 && t.lim.indexOf('solid') > 0) carb[t.sub] = t.mL; });
    var got = Object.keys(carb).length;
    if (got === 3) {
      msg = 'Equal 0.5 g: Na₂CO₃ ' + f(carb.Na2CO3, 0) + ' mL, NaHCO₃ ' + f(carb.NaHCO3, 0) + ' mL, CaCO₃ ' + f(carb.CaCO3, 0) + ' mL. NaHCO₃ gives most: its molar mass is smallest (84 g/mol), so 0.5 g holds the most moles, and each mole gives one CO₂. ' +
        (pick ? (pick.value === 'NaHCO3' ? 'Your prediction was correct.' : 'Compare this with your prediction.') : 'Now choose a prediction.');
    } else if (got) msg += ' Record 0.5 g of each carbonate with excess HCl (' + got + '/3 done).';
    else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
