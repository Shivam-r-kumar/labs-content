(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VM = 24000; // mL per mol of gas at room temperature (~25 °C, 1 atm)
  var LIQ = { Et: { name: 'Ethanol', f: 'CH₃CH₂OH', d: 0.789, M: 46 }, Ac: { name: 'Ethanoic acid', f: 'CH₃COOH', d: 1.05, M: 60 } };
  var RX = {
    naEt: { liq: 'Et', solid: 'Na', sM: 23, sName: 'Sodium', eq: '2CH₃CH₂OH + 2Na → 2CH₃CH₂ONa + H₂↑', gas: 'H₂', ratio: 0.5, prodName: 'sodium ethoxide',
      test: 'Gas burns with a pop', litmus: 'No change (neutral)' },
    naAc: { liq: 'Ac', solid: 'Na', sM: 23, sName: 'Sodium', eq: '2CH₃COOH + 2Na → 2CH₃COONa + H₂↑', gas: 'H₂', ratio: 0.5, prodName: 'sodium ethanoate',
      test: 'Gas burns with a pop', litmus: 'Blue → red (weak acid)' },
    hcAc: { liq: 'Ac', solid: 'NaHCO3', sM: 84, sName: 'NaHCO₃', eq: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑', gas: 'CO₂', ratio: 1, prodName: 'sodium ethanoate',
      test: 'Lime water turns milky', litmus: 'Blue → red (weak acid)' },
    hcEt: { liq: 'Et', solid: 'NaHCO3', sM: 84, sName: 'NaHCO₃', eq: 'CH₃CH₂OH + NaHCO₃ → no reaction', gas: null, ratio: 0, prodName: '',
      test: 'No gas; lime water stays clear', litmus: 'No change (neutral)' },
    ester: { liq: 'Ac', solid: 'Et', eq: 'CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O  (acid catalyst)', gas: null, prodName: 'ethyl ethanoate (ester)',
      test: 'Sweet, fruity smell', litmus: 'Mixture stays acidic' }
  };
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function compute(key, vol, y) {
    var r = RX[key], L = LIQ[r.liq], n1 = vol * L.d / L.M, o = { key: key, r: r, vol: vol, y: y, n1: n1, L: L };
    if (key === 'ester') {
      var n2 = y * LIQ.Et.d / LIQ.Et.M, s = n1 + n2;
      // equilibrium constant K = 4: x^2 / ((a-x)(b-x)) = 4  ->  3x^2 - 4(a+b)x + 4ab = 0
      var x = (4 * s - Math.sqrt(Math.max(0, 16 * s * s - 48 * n1 * n2))) / 6;
      o.n2 = n2; o.prod = x; o.mass = x * 88; o.limiting = n1 < n2 ? 'Ethanoic acid' : (n2 < n1 ? 'Ethanol' : 'Equal amounts');
      o.yield = x / Math.min(n1, n2) * 100; o.gasmL = 0;
    } else {
      var n2b = y / r.sM; o.n2 = n2b;
      if (!r.gas) { o.prod = 0; o.limiting = 'No reaction'; o.gasmL = 0; o.used = 0; }
      else {
        var used = Math.min(n1, n2b); o.used = used;
        o.limiting = n1 < n2b ? L.name : (n2b < n1 ? r.sName : 'Both used up');
        o.prod = used * r.ratio; o.gasmL = o.prod * VM; o.salt = used;
      }
    }
    return o;
  }
  function val() { return compute($('rx').value, +$('x').value, +$('y').value); }

  function resize(c) {
    var rc = c.getBoundingClientRect(); if (!rc.width || !rc.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = rc.width, h = rc.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  var prog = 0, last = 0, bubbles = [];
  function restart() { prog = reduce ? 1 : 0; bubbles = []; }

  var STRUCT = {
    Et: ['    H   H', 'H – C – C – O – H', '    H   H'],
    Ac: ['    H     O', 'H – C – C', '    H     O – H'],
    ester: ['CH₃–C(=O)–O–CH₂–CH₃']
  };
  function drawStruct(g, lines, x, y, col, title) {
    text(g, title, x, y, col, 12, 'left', true);
    g.font = '600 12px ui-monospace,Consolas,monospace'; g.fillStyle = '#182c46'; g.textAlign = 'left';
    lines.forEach(function (l, i) { g.fillText(l, x, y + 17 + i * 15); });
  }

  function drawModel(v) {
    var R = resize($('model')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var r = v.r, reacting = !!r.gas || v.key === 'ester';
    drawStruct(g, STRUCT.Et, 14, 22, '#1f74d6', 'Ethanol (–OH group)');
    drawStruct(g, STRUCT.Ac, Math.max(170, w * 0.36), 22, '#dc143c', 'Ethanoic acid (–COOH group)');
    var tx = w * 0.22, tw = Math.min(70, w * 0.13), top = h * 0.36, bot = h * 0.84;
    var liqTop = bot - (bot - top) * (0.25 + v.vol / 10 * 0.45);
    g.lineWidth = 3; g.strokeStyle = '#63758b';
    g.beginPath(); g.moveTo(tx - tw / 2, top); g.lineTo(tx - tw / 2, bot - tw / 2); g.arc(tx, bot - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(tx + tw / 2, top); g.stroke();
    var col = v.key === 'ester' ? 'rgba(255,194,14,' + (0.25 + 0.35 * prog) + ')' : (r.liq === 'Ac' ? 'rgba(220,20,60,.18)' : 'rgba(31,116,214,.18)');
    g.fillStyle = col; g.beginPath(); g.moveTo(tx - tw / 2 + 2, liqTop); g.lineTo(tx - tw / 2 + 2, bot - tw / 2); g.arc(tx, bot - tw / 2, Math.max(0, tw / 2 - 2), Math.PI, 0, true); g.lineTo(tx + tw / 2 - 2, liqTop); g.fill();
    if (v.key !== 'ester') {
      var frac = r.gas ? Math.max(0, 1 - prog * v.used / v.n2) : 1, sz = Math.min(tw * 0.4, 6 + v.y * 2) * Math.sqrt(frac);
      g.fillStyle = r.solid === 'Na' ? '#9aa6b2' : '#f4f6f8'; g.strokeStyle = '#63758b'; g.lineWidth = 1;
      if (sz > 0.5) { g.beginPath(); g.ellipse(tx, bot - tw / 2 + 4, sz, sz * 0.6, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
      text(g, r.solid === 'Na' ? 'Na (solid)' : 'NaHCO₃ (solid)', tx, bot + 18, '#182c46', 12, 'center', true);
    } else {
      g.strokeStyle = '#1f74d6'; g.lineWidth = 2; g.strokeRect(tx - tw, liqTop + 10, tw * 2, bot - liqTop + 6);
      text(g, 'warm water bath', tx, bot + 32, '#1f74d6', 11);
      text(g, '+ few drops conc. H₂SO₄', tx, top - 8, '#63758b', 11);
    }
    text(g, LIQ[r.liq].name + ' ' + f(v.vol, 1) + ' mL', tx, top - (v.key === 'ester' ? 24 : 30), r.liq === 'Ac' ? '#dc143c' : '#1f74d6', 12, 'center', true);
    var rate = r.gas ? (1 - prog) : 0;
    if (!reduce && Math.random() < rate * 0.9) bubbles.push({ x: tx + (Math.random() - 0.5) * tw * 0.6, y: bot - tw / 2, s: 2 + Math.random() * 3 });
    g.strokeStyle = r.gas === 'CO₂' ? '#63758b' : '#1f74d6'; g.lineWidth = 1.3;
    bubbles = bubbles.filter(function (b) { b.y -= 1.6; g.beginPath(); g.arc(b.x, b.y, b.s, 0, Math.PI * 2); g.stroke(); return b.y > liqTop; });
    if (reduce && r.gas) for (var i = 0; i < 6; i++) { g.beginPath(); g.arc(tx - tw / 4 + (i % 3) * tw / 4, liqTop + 14 + (i >> 1) * 12, 3, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#7a5230'; g.fillRect(tx - tw / 2 - 3, top - 2, tw + 6, 12);
    if (v.key !== 'ester') {
      var sx = w * 0.42, sy = h * 0.42, sl = Math.min(w * 0.5, 300), sh = 26;
      g.strokeStyle = '#63758b'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(tx, top - 2); g.lineTo(tx, top - 18); g.lineTo(sx - 18, top - 18); g.lineTo(sx - 18, sy); g.lineTo(sx, sy); g.stroke();
      g.lineWidth = 2; g.strokeRect(sx, sy - sh / 2, sl, sh);
      var maxmL = 1200, gas = v.gasmL * prog, gx = sl * Math.min(1, gas / maxmL);
      g.fillStyle = r.gas === 'CO₂' ? 'rgba(99,117,139,.25)' : 'rgba(31,116,214,.18)'; g.fillRect(sx + 1, sy - sh / 2 + 1, gx, sh - 2);
      g.fillStyle = '#002147'; g.fillRect(sx + gx, sy - sh / 2 - 4, 5, sh + 8); g.fillRect(sx + gx, sy - 3, Math.min(sl - gx + 14, w - sx - gx - 4), 6);
      for (var k = 0; k <= 6; k++) { var mx = sx + sl * k / 6; g.strokeStyle = '#9aa6b2'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, sy + sh / 2); g.lineTo(mx, sy + sh / 2 + 6); g.stroke(); text(g, String(k * 200), mx, sy + sh / 2 + 18, '#63758b', 10); }
      text(g, 'Gas syringe (mL)', sx + sl / 2, sy - sh / 2 - 10, '#63758b', 12);
      text(g, r.gas ? f(gas, 0) + ' mL ' + r.gas + (v.gasmL > maxmL ? ' (syringe full — excess escapes)' : '') : 'no gas', sx + sl / 2, sy + sh / 2 + 38, '#dc143c', 14, 'center', true);
      var lx = sx + sl * 0.5, ly = h * 0.64;
      if (r.gas === 'CO₂' || v.key === 'hcEt') {
        var milky = r.gas ? Math.min(1, prog * 1.5) : 0;
        g.strokeStyle = '#63758b'; g.lineWidth = 2; g.strokeRect(lx - 30, ly, 60, 50);
        g.fillStyle = 'rgba(' + Math.round(210 + 35 * milky) + ',' + Math.round(230 + 15 * milky) + ',245,' + (0.4 + 0.5 * milky) + ')'; g.fillRect(lx - 29, ly + 15, 58, 34);
        text(g, 'Lime water: ' + (milky > 0.5 ? 'milky (CaCO₃ forms)' : 'clear'), lx, ly + 70, '#182c46', 12, 'center', true);
      } else {
        g.fillStyle = '#ffc20e'; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + 12, ly + 22, lx, ly + 34); g.quadraticCurveTo(lx - 12, ly + 22, lx, ly); g.fill();
        g.fillStyle = '#7a5230'; g.fillRect(lx - 2, ly + 34, 4, 26);
        text(g, prog > 0.3 ? 'Burning splint: “pop!” (H₂)' : 'Burning splint ready', lx, ly + 76, '#182c46', 12, 'center', true);
      }
    } else {
      var ex = w * 0.64, ey = h * 0.5;
      drawStruct(g, STRUCT.ester, ex - 90, ey - 40, '#b8860b', 'Ester formed: ethyl ethanoate');
      text(g, f(v.mass * prog, 2) + ' g ethyl ethanoate', ex, ey + 20, '#dc143c', 15, 'center', true);
      if (prog > 0.4) text(g, '~ sweet fruity smell ~', ex, ey + 46, '#b8860b', 13);
      text(g, 'Equilibrium yield ≈ ' + f(v.yield, 0) + '% of limiting reactant', ex, ey + 72, '#63758b', 12);
    }
    $('caption').textContent = reacting ? (prog < 1 ? 'Reacting… ' + Math.round(prog * 100) + '%' : 'Reaction complete') : 'No reaction: ethanol is not acidic';
    $('state').textContent = reacting ? (prog < 1 ? Math.round(prog * 100) + '% (in progress)' : 'Complete') : 'Nothing happens';
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var L = 52, B = h - 46, T = 40, Rt = w - 20, xmax = 12, ymax = 2400;
    var X = function (m) { return L + (Rt - L) * m / xmax; }, Y = function (v) { return B - (B - T) * v / ymax; };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(L, Y(i * 400)); g.lineTo(Rt, Y(i * 400)); g.stroke(); text(g, String(i * 400), L - 6, Y(i * 400) + 4, '#63758b', 10, 'right'); }
    for (var m = 0; m <= 12; m += 2) text(g, String(m), X(m), B + 16, '#63758b', 10);
    g.strokeStyle = '#182c46'; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(Rt, B); g.stroke();
    text(g, 'Mass of NaHCO₃ (g)', (L + Rt) / 2, B + 34, '#182c46', 12, 'center', true);
    text(g, 'CO₂ volume (mL) from 5 mL liquid', L, T - 14, '#182c46', 12, 'left', true);
    g.strokeStyle = 'rgba(220,20,60,.4)'; g.setLineDash([5, 4]); g.lineWidth = 2; g.beginPath();
    for (var s = 0; s <= 12.01; s += 0.25) { var c = compute('hcAc', 5, s); if (s === 0) g.moveTo(X(s), Y(c.gasmL)); else g.lineTo(X(s), Y(c.gasmL)); }
    g.stroke(); g.setLineDash([]);
    var knee = 5 * 1.05 / 60 * 84; g.strokeStyle = '#ffc20e'; g.beginPath(); g.moveTo(X(knee), T); g.lineTo(X(knee), B); g.stroke();
    text(g, 'acid used up at ' + f(knee, 2) + ' g', X(knee) + 4, T + 12, '#b8860b', 11, 'left');
    trials.forEach(function (t, i) {
      g.fillStyle = t.key === 'hcAc' ? '#dc143c' : '#1f74d6'; g.beginPath(); g.arc(X(t.y), Y(t.gasmL), 6, 0, Math.PI * 2); g.fill();
      text(g, String(i + 1), X(t.y), Y(t.gasmL) - 10, '#182c46', 11, 'center', true);
    });
    var cur = compute($('irx').value, 5, +$('iy').value);
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(cur.y), Y(cur.gasmL), 9, 0, Math.PI * 2); g.stroke();
  }

  function update() {
    var key = $('rx').value, y = $('y');
    if (key === 'ester') { $('ylab').textContent = 'Volume of ethanol'; y.min = 1; y.max = 10; }
    else { $('ylab').textContent = 'Mass of ' + (RX[key].solid === 'Na' ? 'sodium' : 'NaHCO₃'); y.min = 0.5; y.max = RX[key].solid === 'Na' ? 4 : 12; }
    $('xlab').textContent = 'Volume of ' + LIQ[RX[key].liq].name.toLowerCase();
    var v = val(), r = v.r;
    $('xout').textContent = f(v.vol, 1) + ' mL'; $('yout').textContent = f(v.y, 1) + (key === 'ester' ? ' mL' : ' g');
    $('r1').textContent = f(v.n1, 4) + ' mol ' + v.L.f;
    $('r2').textContent = f(v.n2, 4) + ' mol ' + (key === 'ester' ? 'CH₃CH₂OH' : r.sName);
    $('r3').textContent = v.limiting;
    $('r4').textContent = key === 'ester' ? f(v.mass, 2) + ' g ester (' + f(v.prod, 4) + ' mol)' : (r.gas ? f(v.gasmL, 0) + ' mL ' + r.gas + ' + ' + f(v.salt, 4) + ' mol ' + r.prodName : 'None');
    $('r5').textContent = r.test + '; litmus: ' + r.litmus;
    var eq = r.eq;
    if (r.gas) eq += '\n' + f(v.used, 4) + ' mol reacts → ' + f(v.prod, 4) + ' mol ' + r.gas + ' × 24 000 mL/mol = ' + f(v.gasmL, 0) + ' mL';
    else if (key === 'ester') eq += '\nK ≈ 4: ' + f(v.n1, 4) + ' mol acid + ' + f(v.n2, 4) + ' mol ethanol → ' + f(v.prod, 4) + ' mol ester × 88 g/mol = ' + f(v.mass, 2) + ' g';
    $('equation').style.whiteSpace = 'pre-line'; $('equation').textContent = eq;
    var ins;
    if (key === 'naEt') ins = 'Both ethanol and ethanoic acid have an O–H, so <strong>both react with sodium</strong> to give hydrogen — this cannot tell them apart. Limiting reactant here: ' + v.limiting + '.';
    else if (key === 'naAc') ins = 'Ethanoic acid reacts with sodium more vigorously than ethanol, giving sodium ethanoate and H₂. Limiting: <strong>' + v.limiting + '</strong>.';
    else if (key === 'hcAc') ins = 'Ethanoic acid is a weak acid, so it gives <strong>brisk effervescence of CO₂</strong> with NaHCO₃ (lime water turns milky). ' + (v.limiting === 'NaHCO₃' ? 'The acid is still in excess — more solid would give more gas.' : 'The acid is used up — extra NaHCO₃ just stays at the bottom.');
    else if (key === 'hcEt') ins = 'Ethanol is neutral: <strong>no effervescence</strong> with NaHCO₃. This is the NCERT test that distinguishes ethanoic acid from ethanol.';
    else ins = 'Esterification is slow and reversible, so only about ' + f(v.yield, 0) + '% of the limiting reactant becomes ester. Heating the ester with NaOH (<strong>saponification</strong>) gives back ethanol and sodium ethanoate.';
    $('insight').innerHTML = ins;
    $('iyout').textContent = f(+$('iy').value, 1) + ' g';
    drawModel(v); drawInvestigation();
  }

  function frame(t) {
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (prog < 1) prog = Math.min(1, prog + dt / 6);
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  $('rx').addEventListener('change', function () { restart(); update(); });
  ['x', 'y'].forEach(function (id) { $(id).addEventListener('input', function () { restart(); update(); }); });
  $('replay').addEventListener('click', function () { restart(); update(); });
  $('irx').addEventListener('change', drawInvestigation);
  $('iy').addEventListener('input', function () { $('iyout').textContent = f(+this.value, 1) + ' g'; drawInvestigation(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.L.name, f(t.y, 1), f(t.n2, 4), t.limiting, f(t.gasmL, 0), t.gasmL > 0 ? 'Milky' : 'Clear'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = compute($('irx').value, 5, +$('iy').value); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.gasmL, 0) + ' mL CO₂.';
    if (v.key === 'hcEt') msg = 'Ethanol gave no CO₂ at all: it is not an acid, so it does not react with NaHCO₃.';
    var acid = trials.filter(function (t) { return t.key === 'hcAc'; });
    var lo = acid.filter(function (t) { return t.y < 7.35; }), hi = acid.filter(function (t) { return t.y > 7.35; });
    if (v.key === 'hcAc' && lo.length && hi.length && acid.length >= 3) {
      msg = 'Below 7.35 g the CO₂ rose with mass (NaHCO₃ limiting); above it every trial gave ' + f(hi[0].gasmL, 0) + ' mL (acid limiting). ' +
        (pick ? (pick.value === 'levels' ? 'Your prediction was correct: the graph levels off.' : 'Check your prediction: the volume levels off once the acid runs out.') : 'Now choose a prediction to compare.');
    } else if (v.key === 'hcAc' && !pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  restart(); update();
  if (!reduce) requestAnimationFrame(frame);
})();
