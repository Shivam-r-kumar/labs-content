(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var M = { NaCl: 58.5, NaOH: 40, Cl2: 71, H2: 2, CaOH2: 74, CaOCl2: 127, NaHCO3: 84, NH4Cl: 53.5, Na2CO3: 106, WS: 286 };
  var VM = 22.4; // L/mol at STP
  var NAMES = { naoh: 'Chlor-alkali', bleach: 'Bleaching powder', soda: 'Baking soda', wash: 'Washing soda' };
  var SHORT = { naoh: 'NaOH', bleach: 'CaOCl₂', soda: 'NaHCO₃', wash: 'Na₂CO₃·10H₂O' };
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function calc(proc, m, ext) {
    var n = m / M.NaCl * ext; // mol NaCl reacted
    var r = { proc: proc, m: m, ext: ext, n: n, nacl: n * M.NaCl };
    if (proc === 'naoh') {
      r.main = n * M.NaOH; r.mainL = 'Sodium hydroxide (NaOH)';
      r.by = n / 2 * M.Cl2; r.byL = 'Chlorine at anode (Cl₂)';
      r.gas = n * VM; r.gasL = 'Gases at STP';
      r.other = f(n / 2 * VM, 2) + ' L Cl₂ + ' + f(n / 2 * VM, 2) + ' L H₂';
      r.eq = '2NaCl(aq) + 2H₂O(l) → 2NaOH(aq) + Cl₂(g) + H₂(g) | ' + f(r.nacl, 1) + ' g NaCl → ' + f(r.main, 1) + ' g NaOH + ' + f(r.by, 1) + ' g Cl₂ + ' + f(n / 2 * M.H2, 2) + ' g H₂';
      r.obs = 'Bubbles at both electrodes';
      r.type = 'Strong base (alkali)';
    } else if (proc === 'bleach') {
      r.main = n / 2 * M.CaOCl2; r.mainL = 'Bleaching powder (CaOCl₂)';
      r.by = n / 2 * M.CaOH2; r.byL = 'Dry slaked lime used (Ca(OH)₂)';
      r.gas = n / 2 * VM; r.gasL = 'Cl₂ absorbed at STP';
      r.other = f(r.gas, 2) + ' L Cl₂';
      r.eq = 'Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O | ' + f(r.by, 1) + ' g Ca(OH)₂ + ' + f(n / 2 * M.Cl2, 1) + ' g Cl₂ → ' + f(r.main, 1) + ' g CaOCl₂';
      r.obs = 'Yellow-green Cl₂ absorbed; white powder smells of chlorine';
      r.type = 'Bleaching agent / disinfectant';
    } else if (proc === 'soda') {
      r.main = n * M.NaHCO3; r.mainL = 'Baking soda (NaHCO₃)';
      r.by = n * M.NH4Cl; r.byL = 'Ammonium chloride (NH₄Cl)';
      r.gas = n * VM; r.gasL = 'CO₂ and NH₃ used at STP';
      r.other = f(r.gas, 2) + ' L CO₂ + ' + f(r.gas, 2) + ' L NH₃';
      r.eq = 'NaCl + H₂O + CO₂ + NH₃ → NH₄Cl + NaHCO₃ | ' + f(r.nacl, 1) + ' g NaCl → ' + f(r.main, 1) + ' g NaHCO₃ + ' + f(r.by, 1) + ' g NH₄Cl';
      r.obs = 'White NaHCO₃ precipitates';
      r.type = 'Mild non-corrosive base';
    } else {
      var na2 = n / 2 * M.Na2CO3;
      r.main = n / 2 * M.WS; r.mainL = 'Washing soda (Na₂CO₃·10H₂O)';
      r.by = na2; r.byL = 'Anhydrous Na₂CO₃ (soda ash)';
      r.gas = n / 2 * VM; r.gasL = 'CO₂ given off at STP';
      r.other = f(r.gas, 2) + ' L CO₂';
      r.eq = '2NaHCO₃ →(heat) Na₂CO₃ + H₂O + CO₂; Na₂CO₃ + 10H₂O → Na₂CO₃·10H₂O | ' + f(n * M.NaHCO3, 1) + ' g NaHCO₃ → ' + f(na2, 1) + ' g Na₂CO₃ → ' + f(r.main, 1) + ' g crystals';
      r.obs = 'CO₂ turns lime water milky; crystals form';
      r.type = 'Basic salt with water of crystallisation';
    }
    return r;
  }
  function val() { return calc($('proc').value, +$('x').value, +$('y').value / 100); }
  function ival() { return calc($('iproc').value, +$('ix').value, 1); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function txt(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.fillStyle = col; g.fillText(s, x, y);
  }
  function beaker(g, x, y, w, h, fill, lvl) {
    g.fillStyle = fill; g.fillRect(x, y + h * (1 - lvl), w, h * lvl);
    g.strokeStyle = '#41556f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w, y); g.stroke();
  }
  function bubbles(g, x, y0, y1, n, col, t, spread) {
    g.fillStyle = col; g.strokeStyle = 'rgba(65,85,111,.35)'; g.lineWidth = 1;
    for (var i = 0; i < n; i++) {
      var p = ((t * 0.5 + i / n) % 1), yy = y0 - p * (y0 - y1), xx = x + Math.sin(i * 7 + p * 6) * spread;
      g.beginPath(); g.arc(xx, yy, 3 + (i % 3), 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }

  var T = 0, last = 0, raf = false;
  function drawModel(v) {
    var C = resize($('model')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var t = reduce ? 0.4 : T, act = v.ext > 0, nb = Math.round(4 + 10 * v.ext * v.m / 234);
    txt(g, NAMES[v.proc] + ' — ' + Math.round(v.ext * 100) + '% complete', 16, 28, '#002147', 15, 'left', true);
    var cx = w / 2, by = h * 0.3, bw = Math.min(w * 0.6, 360), bh = h * 0.45, bx = cx - bw / 2;
    if (v.proc === 'naoh') {
      var k = v.ext;
      beaker(g, bx, by, bw, bh, 'rgba(' + Math.round(200 - 60 * k) + ',' + Math.round(225 - 40 * k) + ',255,.55)', 0.82);
      var ax = bx + bw * 0.28, kx = bx + bw * 0.72;
      g.fillStyle = '#3a3a3a'; g.fillRect(ax - 7, by - 30, 14, bh * 0.75 + 30); g.fillStyle = '#9aa7b6'; g.fillRect(kx - 7, by - 30, 14, bh * 0.75 + 30);
      g.strokeStyle = '#41556f'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, by - 30); g.lineTo(ax, by - 55); g.lineTo(kx, by - 55); g.lineTo(kx, by - 30); g.stroke();
      g.fillStyle = '#fff'; g.fillRect(cx - 26, by - 66, 52, 22); g.strokeRect(cx - 26, by - 66, 52, 22); txt(g, '+ DC −', cx, by - 50, '#182c46', 11, 'center', true);
      if (act) { bubbles(g, ax, by + bh * 0.7, by + bh * 0.2, nb, 'rgba(190,210,60,.9)', t, 8); bubbles(g, kx, by + bh * 0.7, by + bh * 0.2, nb, 'rgba(255,255,255,.95)', t + 0.3, 8); }
      txt(g, 'Brine: Na⁺, Cl⁻, H₂O', cx, by + bh - 8, '#182c46', 12);
      txt(g, 'Anode (+): Cl₂', ax, by + bh + 22, '#6b7d10', 13, 'center', true);
      txt(g, 'Cathode (−): H₂', kx, by + bh + 22, '#1f74d6', 13, 'center', true);
      txt(g, 'NaOH solution forms near the cathode', cx, by + bh + 44, '#182c46', 12);
    } else if (v.proc === 'bleach') {
      var ch = bh * 0.7;
      g.fillStyle = 'rgba(190,210,60,' + (act ? 0.12 + 0.3 * (1 - v.ext) : 0.05) + ')'; g.fillRect(bx, by, bw, ch);
      g.strokeStyle = '#41556f'; g.lineWidth = 2; g.strokeRect(bx, by, bw, ch);
      g.fillStyle = '#eef0ee'; g.fillRect(bx + 10, by + ch - 30, bw - 20, 24);
      g.fillStyle = 'rgba(215,215,170,.9)'; g.fillRect(bx + 10, by + ch - 30, (bw - 20) * v.ext, 24);
      g.fillStyle = '#c3d23c'; g.fillRect(bx - 40, by + 20, 40, 10); txt(g, 'Cl₂ in', bx - 20, by + 14, '#6b7d10', 12, 'center', true);
      if (act) for (var i = 0; i < nb; i++) { var p = (t * 0.3 + i / nb) % 1; g.fillStyle = 'rgba(150,170,20,.8)'; g.beginPath(); g.arc(bx + 6 + p * (bw - 12), by + 25 + (i % 4) * (ch * 0.15), 3, 0, Math.PI * 2); g.fill(); }
      txt(g, 'Dry slaked lime Ca(OH)₂ → CaOCl₂ (shaded part converted)', cx, by + ch + 22, '#182c46', 12);
      txt(g, 'Chlorine comes from the chlor-alkali cell', cx, by + ch + 42, '#63758b', 12);
    } else if (v.proc === 'soda') {
      beaker(g, bx, by, bw, bh, 'rgba(200,225,255,.55)', 0.8);
      txt(g, 'Ammoniacal brine (NaCl + NH₃ + H₂O)', cx, by + bh * 0.4, '#182c46', 12);
      g.fillStyle = '#7d8a99'; g.fillRect(cx - 4, by - 40, 8, bh * 0.9 + 40); txt(g, 'CO₂ in', cx + 30, by - 26, '#41556f', 12, 'center', true);
      if (act) bubbles(g, cx, by + bh * 0.9, by + bh * 0.25, nb, 'rgba(255,255,255,.95)', t, 30);
      var pile = 2 + 30 * v.ext * v.m / 234;
      g.fillStyle = '#fbfbfb'; g.strokeStyle = '#b9c3cf'; g.beginPath(); g.ellipse(cx, by + bh - 2, bw * 0.4, pile, 0, Math.PI, 2 * Math.PI); g.fill(); g.stroke();
      txt(g, 'White NaHCO₃ precipitate; NH₄Cl stays dissolved', cx, by + bh + 22, '#182c46', 12);
    } else {
      var tx = bx + bw * 0.12, th = bh * 0.7;
      g.strokeStyle = '#41556f'; g.lineWidth = 2; g.strokeRect(tx, by, 30, th);
      g.fillStyle = '#f4f4f4'; g.fillRect(tx + 2, by + th - 30 * (1 - 0.35 * v.ext), 26, 30 * (1 - 0.35 * v.ext) - 2);
      txt(g, 'NaHCO₃ heated', tx + 15, by + th + 66, '#182c46', 12);
      var fl = reduce ? 1 : 0.8 + 0.2 * Math.sin(T * 12);
      if (act) { g.fillStyle = 'rgba(255,140,0,.85)'; g.beginPath(); g.ellipse(tx + 15, by + th + 26, 9, 20 * fl, 0, 0, Math.PI * 2); g.fill(); }
      var px = bx + bw * 0.55;
      g.strokeStyle = '#41556f'; g.beginPath(); g.moveTo(tx + 15, by); g.lineTo(tx + 15, by - 36); g.lineTo(px, by - 36); g.lineTo(px, by + bh * 0.62); g.stroke();
      var lw = bw * 0.3, lx = px - lw / 2;
      beaker(g, lx, by + bh * 0.25, lw, bh * 0.5, 'rgba(232,236,240,' + (0.3 + 0.65 * v.ext) + ')', 0.8);
      if (act) bubbles(g, px, by + bh * 0.68, by + bh * 0.4, Math.min(8, nb), 'rgba(255,255,255,.95)', t, 6);
      txt(g, v.ext > 0.3 ? 'Lime water turns milky (CO₂)' : 'Lime water', px, by + bh * 0.75 + 20, '#182c46', 12);
      var cs = 3 + 10 * v.ext;
      for (var q = 0; q < 5; q++) { var qx = bx + bw * 0.92 + (q % 2) * 16, qy = by + bh * 0.9 - q * 16; g.strokeStyle = '#1f74d6'; g.fillStyle = 'rgba(200,230,255,.7)'; g.beginPath(); g.moveTo(qx, qy - cs); g.lineTo(qx + cs, qy); g.lineTo(qx, qy + cs); g.lineTo(qx - cs, qy); g.closePath(); g.fill(); g.stroke(); }
      txt(g, 'Na₂CO₃·10H₂O crystals', bx + bw * 0.92, by + bh + 22, '#1f74d6', 12, 'center', true);
    }
  }

  var trials = [];
  var COLS = { naoh: '#1f74d6', bleach: '#6b7d10', soda: '#13875b', wash: '#dc143c' };
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return; var g = C.g, w = C.w, h = C.h, v = ival();
    g.clearRect(0, 0, w, h);
    var L = 58, R = w - 18, Tp = 30, B = h - 50, ymax = 600, xmax = 240;
    var X = function (m) { return L + m / xmax * (R - L); }, Y = function (p) { return B - p / ymax * (B - Tp); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var c = 0; c <= ymax; c += 100) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); g.stroke(); txt(g, String(c), L - 6, Y(c) + 4, '#63758b', 11, 'right'); }
    for (var r = 0; r <= xmax; r += 40) txt(g, String(r), X(r), B + 16, '#63758b', 11);
    txt(g, 'Common salt used (g)', (L + R) / 2, B + 36, '#182c46', 12);
    g.save(); g.translate(16, (Tp + B) / 2); g.rotate(-Math.PI / 2); txt(g, 'Main product (g)', 0, 0, '#182c46', 12); g.restore();
    Object.keys(COLS).forEach(function (p) {
      var e = calc(p, xmax, 1); g.strokeStyle = COLS[p]; g.lineWidth = p === v.proc ? 2.5 : 1; g.setLineDash(p === v.proc ? [] : [5, 5]);
      g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(xmax), Y(e.main)); g.stroke(); g.setLineDash([]);
      txt(g, SHORT[p], X(xmax) - 4, Y(e.main) - 6, COLS[p], 11, 'right', true);
    });
    trials.forEach(function (tr, i) {
      g.fillStyle = COLS[tr.proc]; g.beginPath(); g.arc(X(tr.m), Y(tr.main), 6, 0, Math.PI * 2); g.fill();
      txt(g, String(i + 1), X(tr.m), Y(tr.main) - 10, '#002147', 11, 'center', true);
    });
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(v.m), Y(v.main), 8, 0, Math.PI * 2); g.stroke();
  }

  var INS = {
    naoh: 'Passing electricity through <strong>brine</strong> (aqueous NaCl) is the <strong>chlor-alkali process</strong>: chlor for chlorine, alkali for sodium hydroxide. Chlorine gas is given off at the anode, hydrogen gas at the cathode, and NaOH solution forms near the cathode. Uses: NaOH for soaps, detergents, paper and degreasing metals; Cl₂ for water treatment, PVC, pesticides and bleaching powder; H₂ for fuels, margarine and ammonia.',
    bleach: 'Chlorine from the chlor-alkali process acts on <strong>dry slaked lime</strong> to give bleaching powder, written CaOCl₂ (its real composition is quite complex). It is used to bleach cotton and linen, wood pulp and washed clothes, as an oxidising agent in industry, and to <strong>disinfect drinking water</strong>.',
    soda: 'Baking soda (sodium hydrogencarbonate) is made using NaCl as a raw material. It is a <strong>mild non-corrosive base</strong>: it neutralises excess stomach acid (antacid), and in baking powder (with a mild edible acid such as tartaric acid) the CO₂ released on heating or wetting makes bread and cakes soft and spongy. Soda-acid fire extinguishers also use it.',
    wash: 'Heating baking soda gives <strong>sodium carbonate</strong>; recrystallising it gives washing soda, which holds <strong>10 molecules of water of crystallisation</strong>. That water is why the crystals weigh far more than the anhydrous salt. Uses: glass, soap and paper industries, making borax, household cleaning, and removing permanent hardness of water.'
  };
  function update() {
    var v = val();
    $('xout').textContent = v.m + ' g (' + f(v.m / M.NaCl, 2) + ' mol)'; $('yout').textContent = Math.round(v.ext * 100) + '%';
    $('r1').textContent = f(v.nacl, 1) + ' g (' + f(v.n, 2) + ' mol)';
    $('r2l').textContent = v.mainL; $('r2').textContent = f(v.main, 1) + ' g';
    $('r3l').textContent = v.byL; $('r3').textContent = f(v.by, 1) + ' g';
    $('r4l').textContent = v.gasL; $('r4').textContent = v.other;
    $('obs').textContent = v.ext ? v.obs : 'No reaction yet';
    $('state').textContent = v.type;
    $('equation').textContent = v.eq;
    $('caption').textContent = f(v.m, 0) + ' g NaCl → ' + f(v.main, 1) + ' g ' + SHORT[v.proc];
    var extra = v.ext < 1 ? ' Only ' + Math.round(v.ext * 100) + '% has reacted, so each product mass is ' + Math.round(v.ext * 100) + '% of its maximum.' : ' The reaction is complete: masses follow the mole ratio in the balanced equation (molar mass of NaCl = 58.5 g/mol).';
    $('insight').innerHTML = INS[v.proc] + extra;
    $('ixout').textContent = $('ix').value + ' g';
    if (!raf) drawModel(v);
    drawInvestigation();
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; T += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'proc', 'ix', 'iproc'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 5; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, NAMES[t.proc], t.m, f(t.main, 1), f(t.gas, 2)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = ival(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + v.m + ' g NaCl → ' + f(v.main, 1) + ' g ' + SHORT[v.proc] + '.';
    var na = trials.filter(function (t) { return t.proc === 'naoh'; });
    var a = na.filter(function (t) { return Math.abs(t.m - 58.5) <= 1; }).pop(), c = na.filter(function (t) { return Math.abs(t.m - 117) <= 1; }).pop();
    if (a && c) {
      msg = 'NaOH went from ' + f(a.main, 1) + ' g to ' + f(c.main, 1) + ' g (×' + f(c.main / a.main, 2) + '). ' +
        (pick ? (pick.value === 'double' ? 'Your prediction was correct: 2 NaCl give 2 NaOH, so doubling the salt doubles the NaOH.' : 'Check your prediction: the fixed 2 NaCl : 2 NaOH ratio means the product doubles.') : 'Now choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += p.proc === v.proc ? ' Compared with the last trial: salt ×' + f(v.m / p.m, 2) + ', product ×' + f(v.main / p.main, 2) + ' (the same factor).' : ' A different process from the last trial: the same salt gives a different product mass because molar masses and mole ratios differ.';
      if (!pick) msg += ' Choose a prediction too.';
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); drawModel(val()); });
  update();
  if (!reduce) { raf = true; requestAnimationFrame(frame); }
})();
