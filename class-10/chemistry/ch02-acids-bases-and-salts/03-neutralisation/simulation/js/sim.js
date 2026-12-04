(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = 0.10;          // mol/L of acid and base
  var DH = 57.1;         // kJ released per mol of water formed (strong acid + strong base)
  var ACIDS = {
    HCl: { f: 'HCl', n: 1, an: 'Cl⁻', saltK: { NaOH: 'NaCl (sodium chloride)', KOH: 'KCl (potassium chloride)' } },
    HNO3: { f: 'HNO₃', n: 1, an: 'NO₃⁻', saltK: { NaOH: 'NaNO₃ (sodium nitrate)', KOH: 'KNO₃ (potassium nitrate)' } },
    H2SO4: { f: 'H₂SO₄', n: 2, an: 'SO₄²⁻', saltK: { NaOH: 'Na₂SO₄ (sodium sulphate)', KOH: 'K₂SO₄ (potassium sulphate)' } }
  };
  var BASES = { NaOH: { f: 'NaOH', cat: 'Na⁺', m: 'Na' }, KOH: { f: 'KOH', cat: 'K⁺', m: 'K' } };
  var EQN = {
    HCl: function (m) { return m + 'OH + HCl → ' + m + 'Cl + H₂O'; },
    HNO3: function (m) { return m + 'OH + HNO₃ → ' + m + 'NO₃ + H₂O'; },
    H2SO4: function (m) { return '2' + m + 'OH + H₂SO₄ → ' + m + '₂SO₄ + 2H₂O'; }
  };

  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function pHof(acidKey, va, vb) {
    var nH = ACIDS[acidKey].n * C * va, nOH = C * vb, V = (va + vb) / 1000; // mmol, L
    var d = (nH - nOH) / 1000 / V;                     // net mol/L of H+ (negative = excess OH-)
    var h = d / 2 + Math.sqrt(d * d / 4 + 1e-14);       // includes self-ionisation of water
    return -Math.log10(h);
  }
  function indColour(ind, pH) {
    function mix(c1, c2, t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(c1[i] + (c2[i] - c1[i]) * t); }).join(',') + ')'; }
    if (ind === 'php') {
      var t = (pH - 8.2) / 1.8;
      return { c: pH < 8.2 ? 'rgb(232,242,250)' : mix([246, 214, 232], [222, 40, 140], t), name: pH < 8.2 ? 'Colourless' : pH < 10 ? 'Pale pink' : 'Pink' };
    }
    if (ind === 'mo') {
      if (pH < 3.1) return { c: 'rgb(220,50,40)', name: 'Red' };
      if (pH > 4.4) return { c: 'rgb(245,200,40)', name: 'Yellow' };
      return { c: mix([220, 50, 40], [245, 200, 40], (pH - 3.1) / 1.3), name: 'Orange' };
    }
    if (pH < 5) return { c: 'rgb(205,50,70)', name: 'Red' };
    if (pH > 8) return { c: 'rgb(60,90,200)', name: 'Blue' };
    return { c: mix([205, 50, 70], [60, 90, 200], (pH - 5) / 3), name: 'Purple' };
  }
  function val() {
    var acid = $('acid').value, base = $('base').value, va = +$('y').value, vb = +$('x').value, ind = $('ind').value;
    var A = ACIDS[acid], nH = A.n * C * va, nOH = C * vb;
    var water = Math.min(nH, nOH);                       // mmol H2O formed
    var pH = pHof(acid, va, vb);
    var eq = nH / C;                                      // mL base needed for neutralisation
    return {
      acid: acid, base: base, va: va, vb: vb, ind: ind, nH: nH, nOH: nOH, water: water, pH: pH, eq: eq,
      salt: water / A.n,                                  // mmol of salt formula units
      dT: water / 1000 * DH * 1000 / ((va + vb) * 4.18),  // J / (g × 4.18 J/g°C)
      col: indColour(ind, pH)
    };
  }
  function stateOf(v) {
    if (Math.abs(v.pH - 7) < 0.5) return 'Neutral (end point)';
    return v.pH < 7 ? 'Acidic (excess H⁺)' : 'Basic (excess OH⁻)';
  }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }

  // ---------- particles (scaled: 1 dot ≈ 0.1 mmol) ----------
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var spots = []; for (var i = 0; i < 160; i++) spots.push([rnd(), rnd(), rnd() * 6.28]);
  var t0 = 0, drop = 0, lastVb = null, drops = [];

  function drawModel(v, ts) {
    var S = resize($('model')); if (!S) return; var g = S.g, w = S.w, h = S.h;
    g.clearRect(0, 0, w, h);
    var narrow = w < 560;
    var fx = narrow ? w * 0.5 : w * 0.3, top = 40;
    var fw = Math.min(w * (narrow ? 0.62 : 0.4), 260), fb = h * (narrow ? 0.62 : 0.9), fh = Math.min(fb - h * 0.42, 240);
    // burette
    var bx = fx, bTop = top, bBot = fb - fh - 30, bw = 18;
    g.fillStyle = '#eef3f9'; g.strokeStyle = '#7d8ea3'; g.lineWidth = 1.5;
    g.fillRect(bx - bw / 2, bTop, bw, bBot - bTop); g.strokeRect(bx - bw / 2, bTop, bw, bBot - bTop);
    var lvl = bTop + (bBot - bTop) * Math.min(1, v.vb / 50);
    g.fillStyle = 'rgba(31,116,214,.25)'; g.fillRect(bx - bw / 2, lvl, bw, bBot - lvl);
    g.fillStyle = '#63758b'; g.font = '10px system-ui'; g.textAlign = 'right';
    for (var m = 0; m <= 50; m += 10) { var yy = bTop + (bBot - bTop) * m / 50; g.fillRect(bx - bw / 2, yy, 6, 1); g.fillText(m, bx - bw / 2 - 3, yy + 3); }
    g.fillStyle = '#7d8ea3'; g.fillRect(bx - 3, bBot, 6, 18); g.fillRect(bx - 12, bBot + 6, 24, 5);
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'left';
    g.fillText(v.base + ' (0.10 M)', bx + bw / 2 + 6, bTop + 12);
    g.font = '11px system-ui'; g.fillStyle = '#63758b'; g.fillText(f(v.vb, 1) + ' mL run out', bx + bw / 2 + 6, bTop + 28);
    // drops
    drops = drops.filter(function (d) { return d.y < 1; });
    drops.forEach(function (d) { var y = bBot + 18 + d.y * (fb - fh * 0.45 - bBot - 18); g.fillStyle = 'rgba(31,116,214,.7)'; g.beginPath(); g.ellipse(bx, y, 3, 4.5, 0, 0, 6.29); g.fill(); });
    // conical flask
    var neck = fw * 0.16, nTop = fb - fh, nBot = fb - fh * 0.72;
    function flask() { g.beginPath(); g.moveTo(fx - neck, nTop); g.lineTo(fx - neck, nBot); g.lineTo(fx - fw / 2, fb - 8); g.quadraticCurveTo(fx - fw / 2, fb, fx - fw / 2 + 10, fb); g.lineTo(fx + fw / 2 - 10, fb); g.quadraticCurveTo(fx + fw / 2, fb, fx + fw / 2, fb - 8); g.lineTo(fx + neck, nBot); g.lineTo(fx + neck, nTop); }
    var frac = Math.min(0.68, 0.22 + (v.va + v.vb) / 75 * 0.46), surf = fb - fh * frac;
    g.save(); flask(); g.clip();
    g.fillStyle = v.col.c; g.globalAlpha = 0.85; g.fillRect(0, surf, w, h); g.globalAlpha = 1;
    // ions in solution
    var scale = 10, nH = Math.round(Math.max(0, v.nH - v.nOH) * scale), nOH = Math.round(Math.max(0, v.nOH - v.nH) * scale), nW = Math.round(v.water * scale);
    nH = Math.min(nH, 40); nOH = Math.min(nOH, 40); nW = Math.min(nW, 40);
    var list = []; for (i = 0; i < nH; i++) list.push(['H⁺', '#dc143c']); for (i = 0; i < nOH; i++) list.push(['OH⁻', '#1f74d6']); for (i = 0; i < nW; i++) list.push(['H₂O', '#13875b']);
    var cats = Math.min(12, Math.round(v.nOH * 3)), ans = Math.min(12, Math.round(v.nH / ACIDS[v.acid].n * 3));
    for (i = 0; i < cats; i++) list.push([BASES[v.base].cat, '#7a4fb3']); for (i = 0; i < ans; i++) list.push([ACIDS[v.acid].an, '#b36b00']);
    g.font = '700 9px system-ui'; g.textAlign = 'center';
    var tt = reduce ? 0 : ts / 1000;
    list.forEach(function (p, k) {
      var s = spots[k % spots.length], x = fx - fw * 0.42 + s[0] * fw * 0.84 + Math.sin(tt * 1.3 + s[2]) * 4;
      var y = surf + 10 + s[1] * (fb - surf - 18) + Math.cos(tt + s[2]) * 3;
      g.fillStyle = p[1]; g.fillText(p[0], x, y);
    });
    g.restore();
    g.strokeStyle = '#4b5d73'; g.lineWidth = 2; flask(); g.stroke();
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'center';
    g.fillText(v.va + ' mL ' + ACIDS[v.acid].f + ' + ' + ({ php: 'phenolphthalein', mo: 'methyl orange', lit: 'litmus' })[v.ind], fx, fb + 18);
    // thermometer reading
    g.fillStyle = '#dc143c'; g.font = '700 12px system-ui'; g.fillText('Temperature +' + f(v.dT, 2) + ' °C', fx, fb + 34);
    // pH curve
    var gx = narrow ? 16 : w * 0.56, gy = narrow ? h * 0.7 : h * 0.18, gw = narrow ? w - 32 : w * 0.4, gh = narrow ? h * 0.25 : h * 0.55;
    if (gw > 60 && gh > 40) drawCurve(g, v, gx, gy, gw, gh, []);
  }

  function drawCurve(g, v, L, T, W, H, trials) {
    var R = L + W, B = T + H;
    var X = function (vb) { return L + vb / 50 * W; }, Y = function (p) { return B - p / 14 * H; };
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(L, T, W, H);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '10px system-ui';
    for (var p = 0; p <= 14; p += 2) { g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(R, Y(p)); g.stroke(); g.textAlign = 'right'; g.fillText(p, L - 4, Y(p) + 3); }
    for (var x = 0; x <= 50; x += 10) { g.textAlign = 'center'; g.fillText(x, X(x), B + 13); }
    g.fillStyle = '#182c46'; g.font = '600 11px system-ui'; g.textAlign = 'center'; g.fillText('Base added (mL)', (L + R) / 2, B + 27);
    g.textAlign = 'left'; g.fillText('pH', L + 4, T + 12);
    g.strokeStyle = 'rgba(19,135,91,.5)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(7)); g.lineTo(R, Y(7)); g.stroke();
    if (v.eq <= 50) { g.beginPath(); g.moveTo(X(v.eq), T); g.lineTo(X(v.eq), B); g.stroke(); g.fillStyle = '#13875b'; g.font = '10px system-ui'; g.fillText('end point ' + f(v.eq, 1) + ' mL', Math.min(X(v.eq) + 3, R - 80), T + 24); }
    g.setLineDash([]);
    g.strokeStyle = '#1f74d6'; g.lineWidth = 2; g.beginPath();
    for (var q = 0; q <= 50; q += 0.1) { var yy = Y(pHof(v.acid, v.va, q)); if (q === 0) g.moveTo(X(q), yy); else g.lineTo(X(q), yy); }
    g.stroke();
    trials.forEach(function (tr, i) {
      g.fillStyle = '#dc143c'; g.beginPath(); g.arc(X(tr.vb), Y(tr.pH), 5, 0, 6.29); g.fill();
      g.fillStyle = '#002147'; g.font = '700 10px system-ui'; g.textAlign = 'center'; g.fillText(String(i + 1), X(tr.vb), Y(tr.pH) - 8);
    });
    g.fillStyle = v.col.c; g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(v.vb), Y(v.pH), 7, 0, 6.29); g.fill(); g.stroke();
  }

  function drawInvestigation() {
    var S = resize($('investigation')); if (!S) return; var g = S.g, w = S.w, h = S.h;
    g.clearRect(0, 0, w, h);
    var v = val();
    g.fillStyle = '#182c46'; g.font = '700 13px system-ui'; g.textAlign = 'left';
    g.fillText('Titration curve: ' + v.va + ' mL ' + ACIDS[v.acid].f + ' with ' + v.base + ' (both 0.10 mol/L)', 16, 26);
    drawCurve(g, v, 46, 44, w - 70, h - 100, trials);
  }

  function update() {
    var v = val(), A = ACIDS[v.acid], m = BASES[v.base].m;
    $('xout').textContent = f(v.vb, 1) + ' mL'; $('yout').textContent = v.va + ' mL';
    $('ix').value = v.vb; $('iy').value = v.va; $('ixout').textContent = f(v.vb, 1) + ' mL'; $('iyout').textContent = v.va + ' mL';
    $('r1').textContent = f(v.nH, 2); $('r2').textContent = f(v.nOH, 2);
    $('r3').textContent = f(v.pH, 2); $('r4').textContent = f(v.salt, 2) + ' mmol ' + A.saltK[v.base].split(' ')[0];
    $('r5').textContent = v.col.name; $('state').textContent = stateOf(v);
    $('equation').innerHTML = EQN[v.acid](m) + '<br>H⁺(aq) + OH⁻(aq) → H₂O(l): ' + f(v.water, 2) + ' mmol water formed';
    $('caption').textContent = 'End point at ' + f(v.eq, 1) + ' mL of ' + v.base + ' · pH ' + f(v.pH, 1);
    var txt;
    if (v.nOH < v.nH - 1e-9) txt = 'All ' + f(v.nOH, 2) + ' mmol of OH⁻ added has reacted with H⁺, but <strong>' + f(v.nH - v.nOH, 2) + ' mmol H⁺ is left over</strong>, so the solution is still acidic. Add about ' + f(v.eq - v.vb, 1) + ' mL more base to reach the end point.';
    else if (v.nOH > v.nH + 1e-9) txt = 'Every H⁺ has been neutralised, and <strong>' + f(v.nOH - v.nH, 2) + ' mmol OH⁻ is now in excess</strong>, so the solution is basic. Only ' + f(v.eq, 1) + ' mL of base was needed.';
    else txt = '<strong>Exactly neutralised:</strong> moles of OH⁻ = moles of H⁺. The flask holds only ' + A.saltK[v.base] + ' solution and water, pH 7.';
    var indNote = { php: ' Phenolphthalein is colourless in acid and neutral solution and turns pink in basic solution (above pH ≈ 8.2), so one extra drop of base past the end point turns it pink.', mo: ' Methyl orange is red in acid and yellow in neutral or basic solution.', lit: ' Litmus is red in acid, purple near neutral and blue in base.' }[v.ind];
    var extra = v.acid === 'H2SO4' ? ' H₂SO₄ is dibasic: each molecule gives 2 H⁺, so it needs twice as much base.' : '';
    $('insight').innerHTML = txt + indNote + extra + ' The reaction is exothermic, so the flask warms by about ' + f(v.dT, 2) + ' °C.';
    if (lastVb !== null && v.vb > lastVb && !reduce) drops.push({ y: 0 });
    lastVb = v.vb;
    if (reduce) drawModel(v, 0);
    drawInvestigation();
  }

  var last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    drops.forEach(function (d) { d.y += dt * 2.2; });
    if (!$('explore').hidden) drawModel(val(), ts);
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'acid', 'base', 'ind'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  var trials = [];
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, ACIDS[t.acid].f, t.va, f(t.vb, 1), f(t.pH, 2), t.col.name, f(t.dT, 2)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Trial ' + trials.length + ': ' + f(v.vb, 1) + ' mL base → pH ' + f(v.pH, 2) + ', ' + v.col.name.toLowerCase() + '.';
    var below = trials.filter(function (t) { return t.vb < t.eq; }).length, above = trials.filter(function (t) { return t.vb > t.eq; }).length;
    if (below && above) {
      var maxT = trials.reduce(function (a, b) { return b.dT > a.dT ? b : a; });
      msg += ' Your trials straddle the end point: the pH jumps sharply near ' + f(v.eq, 1) + ' mL, and the largest temperature rise (' + f(maxT.dT, 2) + ' °C) is at trial ' + (trials.indexOf(maxT) + 1) + '.';
    } else msg += below ? ' Still acidic — add more base in another trial.' : ' Already basic — try a smaller volume too.';
    if (pick) msg += pick.value === '10' ? ' Prediction: correct — 10 mL of 0.10 M NaOH supplies exactly the 1.0 mmol OH⁻ needed for 1.0 mmol H⁺.' : ' Prediction check: equal concentrations of a monobasic acid and NaOH neutralise at equal volumes, so about 10 mL.';
    else msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
