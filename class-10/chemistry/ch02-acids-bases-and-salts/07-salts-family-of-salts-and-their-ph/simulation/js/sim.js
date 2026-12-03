(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // n = basicity of acid; pKa is for the conjugate-anion hydrolysis (carbonate uses pKa2 of H2CO3 = 10.33)
  var ACIDS = {
    HCl: { f: 'HCl', n: 1, an: 'Cl', ion: 'Cl⁻', fam: 'Chloride', strong: true },
    H2SO4: { f: 'H₂SO₄', n: 2, an: 'SO₄', ion: 'SO₄²⁻', fam: 'Sulphate', strong: true },
    HNO3: { f: 'HNO₃', n: 1, an: 'NO₃', ion: 'NO₃⁻', fam: 'Nitrate', strong: true },
    CH3COOH: { f: 'CH₃COOH', n: 1, an: 'CH₃COO', ion: 'CH₃COO⁻', fam: 'Acetate', strong: false, pKa: 4.76 },
    H2CO3: { f: 'H₂CO₃', n: 2, an: 'CO₃', ion: 'CO₃²⁻', fam: 'Carbonate', strong: false, pKa: 10.33 }
  };
  var BASES = {
    NaOH: { f: 'NaOH', cat: 'Na', ion: 'Na⁺', fam: 'Sodium', strong: true },
    KOH: { f: 'KOH', cat: 'K', ion: 'K⁺', fam: 'Potassium', strong: true },
    NH4OH: { f: 'NH₄OH', cat: 'NH₄', ion: 'NH₄⁺', fam: 'Ammonium', strong: false, pKb: 4.75 }
  };
  function saltFormula(A, B) {
    if (A.n === 1) return B.cat + A.an;
    return (B.cat === 'NH₄' ? '(NH₄)' : B.cat) + '₂' + A.an;
  }
  function calc(a, b, C) {
    var A = ACIDS[a], B = BASES[b], pH, why, lc = Math.log10(C);
    if (A.strong && B.strong) { pH = 7; why = 'neither ion reacts with water'; }
    else if (A.strong) { pH = 7 - 0.5 * (B.pKb + lc); why = 'NH₄⁺ + H₂O ⇌ NH₄OH + H⁺ releases extra H⁺ ions'; }
    else if (B.strong) { pH = 7 + 0.5 * (A.pKa + lc); why = A.ion + ' + H₂O ⇌ ' + (A.n === 2 ? 'HCO₃⁻' : 'CH₃COOH') + ' + OH⁻ releases extra OH⁻ ions'; }
    else { pH = 7 + 0.5 * (A.pKa - B.pKb); why = 'both ions react with water and their effects nearly cancel'; }
    pH = Math.max(0, Math.min(14, pH));
    var nature = pH < 6.8 ? 'Acidic' : pH > 7.2 ? 'Basic' : 'Neutral';
    return { a: a, b: b, A: A, B: B, C: C, pH: pH, nature: nature, why: why, salt: saltFormula(A, B), name: B.fam.toLowerCase() + ' ' + A.fam.toLowerCase(), H: Math.pow(10, -pH) };
  }
  function eqn(v) { var k = v.A.n > 1 ? String(v.A.n) : ''; return k + v.B.f + ' + ' + v.A.f + ' → ' + v.salt + ' + ' + k + 'H₂O'; }
  var UI = ['#d7191c', '#e8331b', '#f0581d', '#f68a24', '#fbb03b', '#e8c51a', '#a9c92e', '#3fae49', '#16a085', '#1f8fbf', '#2f6fd6', '#3b4fc4', '#4a3aa8', '#5a2a8f', '#4b1f6f'];
  function mix(a, b, t) { var p = function (h, i) { return parseInt(h.substr(i, 2), 16); }; return 'rgb(' + [1, 3, 5].map(function (i) { return Math.round(p(a, i) + (p(b, i) - p(a, i)) * t); }).join(',') + ')'; }
  function uiColour(pH) { var i = Math.floor(pH); return mix(UI[Math.min(14, i)], UI[Math.min(14, i + 1)], pH - i); }
  function colourName(pH) { return pH < 3 ? 'Red' : pH < 5 ? 'Orange' : pH < 6.5 ? 'Yellow' : pH <= 7.5 ? 'Green' : pH < 10 ? 'Blue' : 'Violet'; }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function sci(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.95) { m = 1; e++; } return f(m, 1) + '×10^' + e + ' mol/L'; }
  function val() { return calc($('a').value, $('b').value, +$('c').value); }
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
  var parts = [];
  for (var i = 0; i < 26; i++) parts.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, s: 0.6 + Math.random() });
  function wrap01(x) { return ((x % 1) + 1) % 1; }

  function drawPHScale(g, x, y, w, h, pH, fs) {
    for (var i = 0; i < 14; i++) { g.fillStyle = uiColour(i + 0.5); g.fillRect(x + w * i / 14, y, w / 14 + 0.5, h); }
    g.fillStyle = '#182c46'; g.font = fs + 'px system-ui'; g.textAlign = 'center';
    for (i = 0; i <= 14; i += 2) g.fillText(String(i), x + w * i / 14, y + h + fs + 4);
    text(g, 'acidic', x + w * 0.2, y - 5, '#8a1022', fs, 'center', true); text(g, 'neutral', x + w / 2, y - 5, '#1f6b2d', fs, 'center', true); text(g, 'basic', x + w * 0.8, y - 5, '#3b2a8f', fs, 'center', true);
    var mx = x + w * pH / 14; g.fillStyle = '#002147'; g.fillRect(mx - 1.5, y - 3, 3, h + 6);
  }

  function drawModel(v, t) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    var fs = Math.max(10, Math.min(13, w * 0.022)), wide = w > 560;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(v.salt + ' solution (' + v.name + ')', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Universal indicator added · ' + f(v.C, 2) + ' mol/L', 16, 46, w - 32);
    // beaker
    var bw = wide ? w * 0.38 : w * 0.56, bh = Math.max(80, Math.min(h * (wide ? 0.55 : 0.33), bw * 1.05)), bx = wide ? w * 0.05 : (w - bw) / 2, by = 64;
    var lvl = by + bh * 0.18;
    g.globalAlpha = 0.78; g.fillStyle = uiColour(v.pH); g.fillRect(bx, lvl, bw, by + bh - lvl); g.globalAlpha = 1;
    g.strokeStyle = '#5b6b80'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 6, by); g.lineTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(bx + bw, by); g.stroke();
    var extra = v.nature === 'Acidic' ? 'H⁺' : v.nature === 'Basic' ? 'OH⁻' : null;
    var nExtra = extra ? Math.min(8, Math.round(Math.abs(v.pH - 7) * 1.6)) : 0;
    var r = 3 + fs * 0.95;
    parts.forEach(function (p, i) {
      var kind = i < 9 ? 'c' : i < 18 ? 'a' : (i - 18 < nExtra ? 'x' : null); if (!kind) return;
      if (v.A.n === 2 && kind === 'a' && i % 2) return; // divalent anion: half as many as cations
      var px = bx + r + 4 + (bw - 2 * r - 8) * wrap01(p.x + 0.03 * Math.sin(t * p.s + p.p));
      var py = lvl + r + 4 + Math.max(0, by + bh - lvl - 2 * r - 8) * wrap01(p.y + 0.04 * Math.cos(t * p.s * 0.8 + p.p));
      var col = kind === 'c' ? '#1f74d6' : kind === 'a' ? '#dc143c' : '#002147', lab = kind === 'c' ? v.B.ion : kind === 'a' ? v.A.ion : extra;
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(px, py, r, 0, 6.29); g.fill(); g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = col; g.font = '700 ' + (fs - 2) + 'px system-ui'; g.textAlign = 'center'; g.fillText(lab, px, py + 4, 2 * r + 10);
    });
    text(g, 'pH ≈ ' + f(v.pH, 1) + ' · ' + colourName(v.pH) + ' · ' + v.nature, bx + bw / 2, by + bh + 20, '#002147', fs + 1, 'center', true);
    // family grid
    var gx = wide ? w * 0.48 : 12, gy = wide ? 84 : by + bh + 46, gw = wide ? w * 0.5 : w - 24;
    var gh = wide ? h * 0.5 : Math.max(90, h - gy - 70);
    var ak = Object.keys(ACIDS), bk = Object.keys(BASES), cw = gw / (ak.length + 1), ch = Math.max(18, gh / (bk.length + 1.3));
    text(g, 'Families: row = same base radical, column = same acid radical', gx + gw / 2, gy - 6, '#002147', fs - 1, 'center', true);
    ak.forEach(function (k, j) { text(g, ACIDS[k].fam, gx + cw * (j + 1.5), gy + ch * 0.75, '#dc143c', Math.max(9, fs - 2), 'center', true); });
    bk.forEach(function (bkk, rr) {
      text(g, BASES[bkk].fam, gx + cw * 0.5, gy + ch * (rr + 1.65), '#1f74d6', Math.max(9, fs - 2), 'center', true);
      ak.forEach(function (akk, j) {
        var s = calc(akk, bkk, v.C), cx = gx + cw * (j + 1), cy = gy + ch * (rr + 1.1);
        var inFam = akk === v.a || bkk === v.b, sel = akk === v.a && bkk === v.b;
        g.globalAlpha = inFam ? 1 : 0.3; g.fillStyle = uiColour(s.pH); g.fillRect(cx + 2, cy + 2, cw - 4, ch - 4); g.globalAlpha = 1;
        if (sel) { g.strokeStyle = '#002147'; g.lineWidth = 3; g.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2); }
        g.fillStyle = '#fff'; g.font = '700 ' + Math.max(9, Math.min(fs - 1, cw / 6)) + 'px system-ui'; g.textAlign = 'center';
        g.fillText(s.salt, cx + cw / 2, cy + ch / 2, cw - 6);
        g.font = '600 ' + Math.max(8, Math.min(fs - 2, cw / 7)) + 'px system-ui'; g.fillText('pH ' + f(s.pH, 1), cx + cw / 2, cy + ch / 2 + fs, cw - 6);
      });
    });
    drawPHScale(g, 20, h - 42, w - 40, 12, v.pH, fs - 1);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(13, w * 0.022));
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.032)) + 'px system-ui'; g.textAlign = 'left'; g.fillText('pH of recorded salt solutions', 16, 28, w - 32);
    var L = 44, R = w - 16, T = 50, B = h - 50;
    for (var p = 0; p <= 14; p += 2) { var y = B - (B - T) * p / 14; g.strokeStyle = '#e4ebf3'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); g.fillStyle = '#63758b'; g.font = fs + 'px system-ui'; g.textAlign = 'right'; g.fillText(String(p), L - 6, y + 4); }
    var y7 = B - (B - T) / 2; g.strokeStyle = '#3fae49'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, y7); g.lineTo(R, y7); g.stroke(); g.setLineDash([]);
    text(g, 'neutral (pH 7)', R - 4, y7 - 5, '#1f6b2d', fs - 1, 'right', true);
    if (!trials.length) { text(g, 'Record a trial to plot it here', (L + R) / 2, (T + B) / 2 + 30, '#63758b', fs + 1, 'center', true); return; }
    var bw = (R - L) / Math.max(4, trials.length);
    trials.forEach(function (t, i) {
      var x = L + bw * i + bw * 0.15, top = B - (B - T) * t.pH / 14;
      g.fillStyle = uiColour(t.pH); g.fillRect(x, top, bw * 0.7, B - top);
      text(g, f(t.pH, 1), x + bw * 0.35, top - 5, '#002147', fs, 'center', true);
      text(g, t.salt, x + bw * 0.35, B + 16, '#182c46', fs - 1, 'center', true);
      text(g, f(t.C, 2) + ' M', x + bw * 0.35, B + 30, '#63758b', fs - 2, 'center', false);
    });
  }

  function update() {
    var v = val();
    $('cout').textContent = f(v.C, 2) + ' mol/L';
    $('icout').textContent = f(+$('ic').value, 2) + ' mol/L';
    $('r1').textContent = v.salt + ' (' + v.name + ')';
    $('r2').textContent = v.B.fam + ' salts; ' + v.A.fam.toLowerCase() + 's';
    $('r3').textContent = f(v.pH, 1);
    $('r4').textContent = colourName(v.pH);
    $('state').textContent = v.nature;
    $('r5').textContent = sci(v.H);
    $('equation').textContent = eqn(v) + '   (pH ≈ ' + f(v.pH, 1) + ')';
    $('caption').textContent = (v.A.strong ? 'Strong' : 'Weak') + ' acid + ' + (v.B.strong ? 'strong' : 'weak') + ' base → ' + v.nature.toLowerCase() + ' salt';
    var ins;
    if (v.A.strong && v.B.strong) ins = '<strong>' + v.salt + ' is a neutral salt.</strong> It comes from a strong acid (' + v.A.f + ') and a strong base (' + v.B.f + '): ' + v.why + ', so the pH stays 7 at any concentration and universal indicator stays green.';
    else if (v.A.strong) ins = '<strong>' + v.salt + ' is an acidic salt (pH ≈ ' + f(v.pH, 1) + ').</strong> Strong acid + weak base: ' + v.why + '. It turns blue litmus red. Diluting moves the pH towards 7, but it stays below 7.';
    else if (v.B.strong) ins = '<strong>' + v.salt + ' is a basic salt (pH ≈ ' + f(v.pH, 1) + ').</strong> Weak acid + strong base: ' + v.why + '. It turns red litmus blue.' + (v.a === 'H2CO3' && v.b === 'NaOH' ? ' Na₂CO₃ is the salt in washing soda (Na₂CO₃·10H₂O).' : '');
    else ins = '<strong>' + v.salt + ' is nearly neutral (pH ≈ ' + f(v.pH, 1) + ').</strong> Weak acid + weak base: ' + v.why + '.';
    ins += ' Salts in the same row share the ' + v.B.ion + ' ion; salts in the same column share the ' + v.A.ion + ' ion.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v, 0);
    drawInvestigation();
  }
  function frame(ts) {
    if (!$('explore').hidden) drawModel(val(), ts / 1000);
    requestAnimationFrame(frame);
  }
  ['a', 'b', 'c'].forEach(function (id) {
    var fwd = function () { $('i' + id).value = $(id).value; update(); };
    var back = function () { $(id).value = $('i' + id).value; update(); };
    $(id).addEventListener('input', fwd); $(id).addEventListener('change', fwd);
    $('i' + id).addEventListener('input', back); $('i' + id).addEventListener('change', back);
  });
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
      [i + 1, t.salt, t.A.f + ' + ' + t.B.f, f(t.C, 2), f(t.pH, 1), t.nature].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  var NEED = [['HCl', 'NaOH', 'NaCl'], ['HCl', 'NH4OH', 'NH4Cl'], ['H2CO3', 'NaOH', 'Na2CO3']];
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var msg = 'Recorded ' + v.salt + ': pH ' + f(v.pH, 1) + ' (' + v.nature.toLowerCase() + ').';
    var got = {}; trials.forEach(function (t) { got[t.a + t.b] = t; });
    var have = NEED.filter(function (n) { return got[n[0] + n[1]]; });
    if (have.length === 3) {
      var best = have.map(function (n) { return [n[2], got[n[0] + n[1]].pH]; }).sort(function (x, y) { return y[1] - x[1]; })[0][0];
      var pick = document.querySelector('input[name=pred]:checked');
      msg += ' Highest pH: ' + got[NEED.filter(function (n) { return n[2] === best; })[0].slice(0,2).join('')].salt + '. ' + (pick ? (pick.value === best ? 'Your prediction was correct: a weak acid + strong base salt is basic.' : 'Not your prediction: the salt of a weak acid (H₂CO₃) and strong base (NaOH) is basic, NH₄Cl is acidic and NaCl is neutral.') : 'Choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += ' Previous: ' + p.salt + ' pH ' + f(p.pH, 1) + '. Still to test: ' + NEED.filter(function (n) { return !got[n[0] + n[1]]; }).map(function (n) { return calc(n[0], n[1], 0.1).salt; }).join(', ') + '.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', update);
  update();
  if (reduce) drawModel(val(), 0); else requestAnimationFrame(frame);
})();
