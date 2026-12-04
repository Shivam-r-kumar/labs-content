(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KW = 1e-14, K_WEAK = 1.8e-5; // Ka of acetic acid ~ Kb of ammonia solution at 25 °C
  var SOL = {
    hcl: { name: 'HCl', type: 'acid', strong: true, eq: 'HCl(aq) → H⁺(aq) + Cl⁻(aq)', anion: 'Cl⁻' },
    ch3cooh: { name: 'CH₃COOH', type: 'acid', strong: false, eq: 'CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)', anion: 'CH₃COO⁻' },
    water: { name: 'Water', type: 'neutral', strong: true, eq: 'H₂O(l) ⇌ H⁺(aq) + OH⁻(aq)' },
    nh4oh: { name: 'NH₄OH', type: 'base', strong: false, eq: 'NH₄OH(aq) ⇌ NH₄⁺(aq) + OH⁻(aq)', cation: 'NH₄⁺' },
    naoh: { name: 'NaOH', type: 'base', strong: true, eq: 'NaOH(aq) → Na⁺(aq) + OH⁻(aq)', cation: 'Na⁺' }
  };
  var EVERYDAY = [[1.2, 'Gastric juice'], [2.2, 'Lemon juice'], [4.5, 'Tomato'], [6.5, 'Milk'], [7, 'Pure water'], [7.4, 'Blood'], [10, 'Milk of magnesia'], [14, '1 M NaOH']];

  function ionise(c, strong) { // concentration of H+ (acid) or OH- (base) released by the solute
    if (c <= 0) return 0;
    if (strong) return c;
    return (-K_WEAK + Math.sqrt(K_WEAK * K_WEAK + 4 * K_WEAK * c)) / 2;
  }
  function model(solKey, logc, dil) {
    var s = SOL[solKey], c0 = Math.pow(10, logc), c = s.type === 'neutral' ? 0 : c0 / Math.pow(10, dil);
    var x = s.type === 'neutral' ? 0 : ionise(c, s.strong);
    var major = (x + Math.sqrt(x * x + 4 * KW)) / 2; // includes self-ionisation of water
    var h = s.type === 'base' ? KW / major : major, oh = KW / h;
    return { key: solKey, s: s, c0: c0, c: c, dil: dil, x: x, h: h, oh: oh, ph: -Math.log10(h), frac: c > 0 ? x / c : 0 };
  }
  function val() { return model($('sol').value, +$('x').value, +$('y').value); }
  function sup(n) { var map = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }; return String(n).split('').map(function (ch) { return map[ch]; }).join(''); }
  function sci(v) {
    var ex = Math.floor(Math.log10(v)), m = v / Math.pow(10, ex);
    if (m >= 9.95) { m /= 10; ex++; }
    return m.toFixed(1) + '×10' + sup(ex);
  }
  function concTxt(c) { return c >= 0.01 ? Number(c.toPrecision(2)) + ' M' : sci(c) + ' M'; }
  function uiColour(ph) {
    var stops = [[0, [200, 20, 30]], [2, [235, 60, 40]], [4, [250, 150, 30]], [6, [240, 220, 40]], [7, [60, 170, 60]], [8, [30, 150, 140]], [10, [40, 80, 200]], [12, [90, 50, 170]], [14, [110, 30, 130]]];
    ph = Math.max(0, Math.min(14, ph));
    for (var i = 1; i < stops.length; i++) if (ph <= stops[i][0]) {
      var k = (ph - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]), A = stops[i - 1][1], B = stops[i][1];
      return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(A[j] + k * (B[j] - A[j])); }).join(',') + ')';
    }
    return 'rgb(110,30,130)';
  }
  function uiName(ph) {
    if (ph < 3) return 'Red'; if (ph < 5) return 'Orange'; if (ph < 6.5) return 'Yellow';
    if (ph <= 7.5) return 'Green'; if (ph < 11) return 'Blue'; return 'Violet';
  }
  function nature(ph) {
    if (ph < 3) return 'Strongly acidic'; if (ph < 6.5) return 'Weakly acidic';
    if (ph <= 7.5) return 'Neutral'; if (ph < 11) return 'Weakly basic'; return 'Strongly basic';
  }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }

  var seeds = []; for (var i = 0; i < 80; i++) seeds.push([Math.random(), Math.random(), Math.random() * 6.28, 0.4 + Math.random()]);
  var tAnim = 0, last = 0;

  function counts(v) { // ion counts drawn on a log scale: 3 extra ions per pH unit away from 7
    var ions = Math.round(Math.abs(7 - v.ph) * 3);
    var mol = v.s.strong ? 0 : Math.min(30, Math.round(ions * 1.6) + 4);
    return { hp: v.ph < 7 ? Math.max(1, ions) : 1, ohm: v.ph > 7 ? Math.max(1, ions) : 1, mol: mol };
  }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(13, w * 0.022));
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Ions in solution and the pH scale', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Universal indicator added · ion counts drawn on a log scale', 16, 46, w - 32);

    var scaleH = Math.max(100, h * 0.27), bw = Math.min(w * 0.5, 300), bh = Math.max(110, h - scaleH - 100);
    var bx = (w - bw) / 2, by = 64, liq = by + bh * 0.18;
    g.fillStyle = uiColour(v.ph); g.globalAlpha = 0.33; g.fillRect(bx, liq, bw, by + bh - liq); g.globalAlpha = 1;
    g.strokeStyle = '#6d7f94'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 8, by); g.lineTo(bx, by + 6); g.lineTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(bx + bw, by + 6); g.lineTo(bx + bw + 8, by); g.stroke();
    text(g, v.s.type === 'neutral' ? 'Pure water' : concTxt(v.c) + ' ' + v.s.name, w / 2, by + bh + 18, '#002147', fs, 'center', true);

    var n = counts(v), list = [], k;
    for (k = 0; k < n.hp; k++) list.push(['H⁺', '#dc143c']);
    for (k = 0; k < n.ohm; k++) list.push(['OH⁻', '#1f74d6']);
    var spect = v.s.type === 'acid' ? v.s.anion : v.s.type === 'base' ? v.s.cation : null;
    if (spect) for (k = 0; k < Math.max(n.hp, n.ohm) - 1; k++) list.push([spect, '#7a8797']);
    for (k = 0; k < n.mol; k++) list.push([v.s.name, '#13875b', true]);
    list = list.slice(0, seeds.length);
    var r = Math.max(9, Math.min(15, bw * 0.045));
    list.forEach(function (p, i) {
      var sd = seeds[i], ang = sd[2] + tAnim * sd[3];
      var fx = (((sd[0] + 0.03 * Math.sin(ang)) % 1) + 1) % 1, fy = Math.min(1, Math.max(0, sd[1] + 0.03 * Math.cos(ang)));
      var px = bx + r * 1.6 + (bw - 3.2 * r) * fx, py = liq + r + 4 + Math.max(0, by + bh - liq - 2 * r - 8) * fy;
      if (p[2]) {
        g.fillStyle = '#d9efe3'; g.strokeStyle = p[1]; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(px, py, r * 1.5, r * 0.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = p[1]; g.font = '700 ' + Math.max(8, r * 0.6) + 'px system-ui'; g.textAlign = 'center'; g.fillText(p[0], px, py + 3);
      } else {
        g.fillStyle = p[1]; g.beginPath(); g.arc(px, py, r * (p[0].length > 3 ? 1.2 : 0.85), 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.font = '700 ' + Math.max(8, r * 0.6) + 'px system-ui'; g.textAlign = 'center'; g.fillText(p[0], px, py + 3);
      }
    });
    if (w > 420) {
      var lx = bx + bw + 18;
      if (lx + 90 < w) {
        text(g, '● H⁺ ion', lx, by + 30, '#dc143c', fs, 'left', true);
        text(g, '● OH⁻ ion', lx, by + 50, '#1f74d6', fs, 'left', true);
        if (spect) text(g, '● ' + spect, lx, by + 70, '#7a8797', fs, 'left', true);
        if (n.mol) text(g, '⬭ un-ionised', lx, by + 90, '#13875b', fs, 'left', true);
      }
    }

    var L = 22, R = w - 22, Y0 = h - scaleH + 24, bar = 22;
    for (var p = 0; p < 14; p += 0.1) { g.fillStyle = uiColour(p + 0.05); g.fillRect(L + p / 14 * (R - L), Y0, (R - L) / 140 + 0.6, bar); }
    g.strokeStyle = '#6d7f94'; g.lineWidth = 1; g.strokeRect(L, Y0, R - L, bar);
    g.font = '11px system-ui'; g.textAlign = 'center'; g.fillStyle = '#182c46';
    for (var t = 0; t <= 14; t++) g.fillText(t, L + t / 14 * (R - L), Y0 + bar + 13);
    text(g, '← more acidic (more H⁺)', L, Y0 - 24, '#dc143c', fs - 1, 'left', true);
    text(g, 'more basic (more OH⁻) →', R, Y0 - 24, '#1f74d6', fs - 1, 'right', true);
    if (w > 480) EVERYDAY.forEach(function (ex, i) {
      var xx = L + ex[0] / 14 * (R - L), yy = Y0 + bar + 28 + (i % 2) * 14;
      g.fillStyle = '#63758b'; g.font = '10px system-ui'; g.textAlign = 'center'; g.fillText(ex[1], Math.max(L + 30, Math.min(R - 30, xx)), yy);
    });
    var mx = L + Math.max(0, Math.min(14, v.ph)) / 14 * (R - L);
    g.fillStyle = '#002147'; g.beginPath(); g.moveTo(mx, Y0 - 1); g.lineTo(mx - 7, Y0 - 12); g.lineTo(mx + 7, Y0 - 12); g.fill();
    g.strokeStyle = '#002147'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, Y0); g.lineTo(mx, Y0 + bar); g.stroke();
    text(g, 'pH ' + f(v.ph, 2), Math.max(L + 30, Math.min(R - 30, mx)), Y0 - 15, '#002147', fs + 1, 'center', true);
  }

  var trials = [];
  function invVal() { return model($('isol').value, +$('ix').value, +$('iy').value); }
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, v = invVal();
    g.clearRect(0, 0, w, h); var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('pH against concentration of solute', 16, 28, w - 32);
    var L = 52, R = w - 22, T = 56, B = h - 52, xmin = -7, xmax = 0;
    var X = function (lc) { return L + (lc - xmin) / (xmax - xmin) * (R - L); }, Y = function (ph) { return B - ph / 14 * (B - T); };
    for (var p = 0; p < 14; p += 0.5) { g.fillStyle = uiColour(p + 0.25); g.globalAlpha = 0.12; g.fillRect(L, Y(p + 0.5), R - L, Y(p) - Y(p + 0.5)); }
    g.globalAlpha = 1; g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var q = 0; q <= 14; q += 2) { g.beginPath(); g.moveTo(L, Y(q)); g.lineTo(R, Y(q)); g.stroke(); g.textAlign = 'right'; g.fillText(q, L - 6, Y(q) + 4); }
    for (var lc = xmin; lc <= xmax; lc++) { g.textAlign = 'center'; g.fillText('10' + sup(lc), X(lc), B + 16); }
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'center'; g.fillText('Concentration after dilution (M, log scale)', (L + R) / 2, B + 36);
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('pH', 0, 0); g.restore();
    g.strokeStyle = '#002147'; g.lineWidth = 1; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(7)); g.lineTo(R, Y(7)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#002147'; g.textAlign = 'left'; g.font = '11px system-ui'; g.fillText('neutral, pH 7', L + 4, Y(7) - 4);
    var cols = { hcl: '#dc143c', ch3cooh: '#e07a00', nh4oh: '#1f8fa0', naoh: '#1f4fd6' };
    Object.keys(cols).forEach(function (key) {
      g.strokeStyle = cols[key]; g.lineWidth = key === v.key ? 3 : 1.4; g.globalAlpha = key === v.key ? 1 : 0.5; g.beginPath();
      for (var j = 0; j <= 140; j++) { var s = xmin + j * 0.05, m = model(key, s, 0); if (!j) g.moveTo(X(s), Y(m.ph)); else g.lineTo(X(s), Y(m.ph)); }
      g.stroke(); g.globalAlpha = 1;
      var end = model(key, 0, 0); g.fillStyle = cols[key]; g.textAlign = 'right'; g.font = '700 11px system-ui';
      g.fillText(SOL[key].name, R - 4, Y(end.ph) + (end.ph < 7 ? 14 : -6));
    });
    trials.forEach(function (tr, i) {
      if (tr.c <= 0) return;
      var tx = X(Math.log10(tr.c)), ty = Y(tr.ph);
      g.fillStyle = '#002147'; g.beginPath(); g.arc(tx, ty, 6, 0, Math.PI * 2); g.fill();
      g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText(String(i + 1), tx, ty - 10);
    });
    if (v.c > 0) { g.strokeStyle = '#ffc20e'; g.lineWidth = 3; g.beginPath(); g.arc(X(Math.log10(v.c)), Y(v.ph), 9, 0, Math.PI * 2); g.stroke(); }
  }

  function dilTxt(v) { return '×' + Math.pow(10, v.dil) + ' → ' + concTxt(v.c); }
  function syncInv() {
    var v = invVal(), neutral = v.s.type === 'neutral';
    $('ix').disabled = $('iy').disabled = neutral;
    $('ixout').textContent = neutral ? '—' : concTxt(v.c0);
    $('iyout').textContent = neutral ? '—' : dilTxt(v);
    drawInvestigation();
  }
  function update() {
    var v = val(), neutral = v.s.type === 'neutral';
    $('x').disabled = $('y').disabled = neutral;
    $('xout').textContent = neutral ? '—' : concTxt(v.c0);
    $('yout').textContent = neutral ? '—' : dilTxt(v);
    $('r1').textContent = sci(v.h) + ' M';
    $('r2').textContent = sci(v.oh) + ' M';
    $('r3').textContent = f(v.ph, 2);
    $('r4').textContent = uiName(v.ph);
    $('r5').textContent = neutral ? 'Tiny (water only)' : f(v.frac * 100, v.frac > 0.1 ? 0 : 2) + ' %';
    $('state').textContent = nature(v.ph);
    var lead = neutral ? 'H₂O(l) ⇌ H⁺(aq) + OH⁻(aq); [H⁺] = [OH⁻] = 1.0×10⁻⁷ M'
      : v.s.type === 'acid' ? v.s.eq + ' | c = ' + concTxt(v.c) + ', [H⁺] = ' + sci(v.h) + ' M'
      : v.s.eq + ' | [OH⁻] = ' + sci(v.oh) + ' M, so [H⁺] = 10⁻¹⁴ ÷ [OH⁻] = ' + sci(v.h) + ' M';
    $('equation').textContent = lead + ' → pH = −log₁₀(' + sci(v.h) + ') = ' + f(v.ph, 2);
    $('caption').textContent = 'Universal indicator: ' + uiName(v.ph).toLowerCase() + ' · pH ' + f(v.ph, 1);
    var ins;
    if (neutral) ins = 'Pure water has equal tiny amounts of H⁺ and OH⁻ ions, so its pH is <strong>7 (neutral)</strong> and universal indicator turns green.';
    else if (v.s.type === 'acid') ins = (v.s.strong ? '<strong>HCl is a strong acid</strong>: it ionises completely, so [H⁺] equals the acid concentration.' : '<strong>Acetic acid is a weak acid</strong>: only about ' + f(v.frac * 100, 1) + ' % of its molecules ionise (green molecules stay whole), so it gives fewer H⁺ ions and a higher pH than HCl of the same concentration.') + ' The more H⁺ ions, the <strong>lower the pH</strong>.';
    else ins = (v.s.strong ? '<strong>NaOH is a strong base</strong>: it dissociates completely into Na⁺ and OH⁻ ions.' : '<strong>NH₄OH is a weak base</strong>: only about ' + f(v.frac * 100, 1) + ' % gives OH⁻ ions, so its pH stays closer to 7 than NaOH of the same concentration.') + ' The more OH⁻ ions, the <strong>higher the pH</strong>.';
    if (!neutral) ins += v.dil > 0 ? ' Adding water (×' + Math.pow(10, v.dil) + ') lowers the ion concentration and moves pH towards 7, but dilution alone never takes it past 7.' : ' pH is a log scale: a tenfold change in [H⁺] changes pH by 1 unit.';
    $('insight').innerHTML = ins;
    drawModel(v);
    syncInv();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; tAnim += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['sol', 'x', 'y'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['isol', 'ix', 'iy'].forEach(function (id) { $(id).addEventListener('input', syncInv); $(id).addEventListener('change', syncInv); });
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
      [i + 1, t.s.name, t.c > 0 ? concTxt(t.c).replace(' M', '') : '0', sci(t.h), f(t.ph, 2), uiName(t.ph)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = invVal();
    trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + v.s.name + ', pH ' + f(v.ph, 2) + '.';
    var near = function (x, y) { return Math.abs(x - y) < 1e-6 * y; };
    var A = trials.filter(function (t) { return t.key === 'hcl' && near(t.c, 0.1); }).pop(), B = trials.filter(function (t) { return t.key === 'hcl' && near(t.c, 0.01); }).pop();
    if (A && B) {
      msg = '0.1 M HCl: pH ' + f(A.ph, 2) + '; 0.01 M HCl: pH ' + f(B.ph, 2) + '. Tenfold dilution raised pH by ' + f(B.ph - A.ph, 2) + ' unit. ' +
        (pick ? (pick.value === '2' ? 'Your prediction was correct: pH is a log scale.' : 'Check your prediction: [H⁺] fell ten times, so pH rose by one unit.') : 'Now choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += ' Compared with the previous trial (pH ' + f(p.ph, 2) + '), [H⁺] is ' + (v.h >= p.h ? f(v.h / p.h, 1) + ' times higher.' : f(p.h / v.h, 1) + ' times lower.');
      if (!pick) msg += ' Choose a prediction too.';
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
