(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HARM = 3;           // ppm: illustrative level at which DDT harms birds (thin eggshells)
  var BIO_KEEP = 0.08;    // fraction of a biodegradable chemical not broken down at each level
  var LEVELS = [
    { name: 'Phytoplankton', role: 'Producer', col: '#2e9d4f' },
    { name: 'Zooplankton', role: 'Primary consumer', col: '#4a8fd6' },
    { name: 'Small fish', role: 'Secondary consumer', col: '#e08a1e' },
    { name: 'Large fish', role: 'Tertiary consumer', col: '#8a5bc4' },
    { name: 'Fish-eating bird', role: 'Top consumer', col: '#7a4a2a' }
  ];
  var SUP = ['⁰', '¹', '²', '³', '⁴'];

  function model(c0, F, n, chem) {
    var eff = chem === 'bio' ? F * BIO_KEEP : F, conc = [];
    for (var k = 1; k <= n; k++) conc.push(c0 * Math.pow(eff, k));
    var top = conc[n - 1];
    return { c0: c0, F: F, n: n, chem: chem, eff: eff, conc: conc, top: top, mag: top / c0 };
  }
  function val() { return model(+$('x').value, +$('y').value, +$('n').value, $('chem').value); }
  function ival() { return model(+$('ix').value, +$('iy').value, +$('in').value, $('chem').value); }
  function fmt(x) {
    if (x === 0) return '0';
    if (x >= 1000) return Math.round(x).toLocaleString('en-IN');
    if (x >= 1) return Number(x.toPrecision(3)).toString();
    return Number(x.toPrecision(2)).toString();
  }
  function stateOf(v) {
    if (v.top >= HARM * 10) return 'Severely poisoned';
    if (v.top >= HARM) return 'Harmful level';
    if (v.top >= HARM / 10) return 'Accumulating';
    return 'Low / safe';
  }
  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold, maxW) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'left';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)';
    if (maxW) { g.strokeText(s, x, y, maxW); g.fillStyle = col; g.fillText(s, x, y, maxW); }
    else { g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
  }

  function organism(g, k, x, y, s, col) {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.5;
    if (k === 0) { g.beginPath(); g.arc(x, y, s * 0.35, 0, Math.PI * 2); g.fill(); }
    else if (k === 1) {
      g.beginPath(); g.ellipse(x, y, s * 0.45, s * 0.28, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.2); g.lineTo(x - s * 0.6, y - s * 0.55); g.moveTo(x + s * 0.3, y - s * 0.2); g.lineTo(x + s * 0.6, y - s * 0.55); g.stroke();
    } else if (k === 4) {
      g.beginPath(); g.ellipse(x, y, s * 0.6, s * 0.35, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.1); g.lineTo(x - s * 0.1, y - s * 0.8); g.lineTo(x + s * 0.2, y - s * 0.1); g.fill();
      g.beginPath(); g.arc(x + s * 0.65, y - s * 0.25, s * 0.22, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x + s * 0.85, y - s * 0.28); g.lineTo(x + s * 1.15, y - s * 0.18); g.lineTo(x + s * 0.85, y - s * 0.14); g.fill();
    } else {
      var L = s * (0.5 + 0.15 * k);
      g.beginPath(); g.ellipse(x, y, L, L * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x - L * 0.9, y); g.lineTo(x - L * 1.4, y - L * 0.4); g.lineTo(x - L * 1.4, y + L * 0.4); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + L * 0.55, y - L * 0.1, Math.max(1, L * 0.09), 0, Math.PI * 2); g.fill();
    }
  }

  var t = 0, last = 0, trials = [];

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(13, w * 0.022));
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#e3eef8'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Pesticide moving up an aquatic food chain', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText(v.chem === 'ddt' ? 'Red dots = DDT stored in body fat (not excreted)' : 'Red dots = biodegradable chemical (mostly broken down)', 16, 46, w - 32);

    var top = 70, bottom = h - 18, rows = v.n + 1, rh = (bottom - top) / rows;
    var leftW = Math.min(w * 0.58, w - 150), barX = leftW + 12, barW = w - barX - 14;
    var logMin = Math.log10(Math.min(v.c0, v.top)) - 0.3, logMax = Math.max(Math.log10(HARM * 30), Math.log10(Math.max(v.top, v.c0)) + 0.3);
    var bx = function (c) { return barX + barW * Math.max(0, Math.min(1, (Math.log10(c) - logMin) / (logMax - logMin))); };
    var hx = bx(HARM);
    g.strokeStyle = '#dc143c'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx, top); g.lineTo(hx, bottom); g.stroke(); g.setLineDash([]);
    text(g, 'harm ~' + HARM + ' ppm', Math.min(hx + 30, w - 6), top - 4, '#dc143c', 10, 'right', true);

    for (var r = 0; r < rows; r++) {
      var k = v.n - r;
      var y0 = top + r * rh, cy = y0 + rh / 2, conc = k === 0 ? v.c0 : v.conc[k - 1];
      g.fillStyle = k === 0 ? '#cfe3f5' : (r % 2 ? '#f6f9fc' : '#ffffff'); g.fillRect(8, y0 + 2, leftW - 8, rh - 4);
      var label = k === 0 ? 'Lake water' : 'T' + k + ' ' + LEVELS[k - 1].name;
      text(g, label, 14, y0 + fs + 4, '#002147', fs, 'left', true, leftW * 0.6);
      if (k > 0 && rh > 2.6 * fs) text(g, LEVELS[k - 1].role, 14, y0 + 2 * fs + 6, '#63758b', fs - 2, 'left', false, leftW * 0.6);
      var s = Math.max(6, Math.min(rh * 0.32, 18));
      if (k > 0) {
        var cnt = Math.max(1, 6 - k);
        for (var i = 0; i < cnt; i++) organism(g, k - 1, leftW * 0.7 + i * (leftW * 0.26 / cnt), cy + 4 + (reduce ? 0 : Math.sin(t * 2 + i + k) * 1.5), s, LEVELS[k - 1].col);
      }
      var dots = Math.round(2 + 4 * Math.max(0, Math.log10(conc / v.c0)));
      dots = Math.min(dots, 40);
      g.fillStyle = '#dc143c';
      for (var j = 0; j < dots; j++) {
        var px = leftW * 0.36 + ((j * 37) % 100) / 100 * leftW * 0.26, py = y0 + rh * 0.3 + ((j * 53 + 17) % 100) / 100 * rh * 0.55;
        g.beginPath(); g.arc(px, py, 2.2, 0, Math.PI * 2); g.fill();
      }
      var ex = bx(conc);
      g.fillStyle = conc >= HARM ? '#dc143c' : '#1f74d6';
      g.fillRect(barX, cy - rh * 0.16, Math.max(2, ex - barX), rh * 0.32);
      var right = ex + 70 > w;
      text(g, fmt(conc) + ' ppm', right ? ex - 4 : ex + 4, cy + 4, right ? '#ffffff' : '#002147', fs - 1, right ? 'right' : 'left', true);
      if (r < rows - 1) {
        var ax = leftW * 0.27, ay1 = y0 + rh + rh * 0.4, ay2 = y0 + rh * 0.7;
        g.strokeStyle = '#d9a400'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay1); g.lineTo(ax, ay2); g.stroke();
        g.fillStyle = '#d9a400'; g.beginPath(); g.moveTo(ax, ay2 - 6); g.lineTo(ax - 5, ay2 + 2); g.lineTo(ax + 5, ay2 + 2); g.fill();
        var p = reduce ? 0.5 : ((t * 0.5 + r * 0.3) % 1), py2 = ay1 + (ay2 - ay1) * p;
        g.fillStyle = '#dc143c'; g.beginPath(); g.arc(ax, py2, 3, 0, Math.PI * 2); g.fill();
        text(g, '×' + fmt(v.eff), ax - 8, (ay1 + ay2) / 2 + 4, '#002147', fs - 1, 'right', true);
      }
    }
    text(g, 'Concentration (log scale) →', barX, h - 4, '#63758b', 10, 'left', false, barW);
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 15px system-ui'; g.textAlign = 'left';
    g.fillText('Concentration at each trophic level (ppm, log scale)', 14, 26, w - 28);
    var L = 58, R = w - 40, T = 46, B = h - 46, lo = -4, hi = 4;
    var X = function (k) { return L + (R - L) * k / 5; };
    var Y = function (c) { return B - (B - T) * (Math.max(lo, Math.min(hi, Math.log10(c))) - lo) / (hi - lo); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.font = '11px system-ui'; g.fillStyle = '#63758b';
    for (var e = lo; e <= hi; e++) {
      var yy = Y(Math.pow(10, e)); g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); g.stroke();
      g.textAlign = 'right'; g.fillText(e >= 0 ? String(Math.pow(10, e)) : '10⁻' + SUP[-e], L - 5, yy + 4);
    }
    var names = ['Water', 'Phyto', 'Zoo', 'S.fish', 'L.fish', 'Bird'];
    g.textAlign = 'center'; for (var k = 0; k <= 5; k++) g.fillText(names[k], X(k), B + 16);
    g.fillText('Trophic level →', (L + R) / 2, B + 34);
    g.strokeStyle = '#dc143c'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(HARM)); g.lineTo(R, Y(HARM)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#dc143c'; g.textAlign = 'left'; g.fillText('harm ~' + HARM + ' ppm', L + 4, Y(HARM) - 4);
    var cols = ['#1f74d6', '#dc143c', '#2e9d4f', '#8a5bc4', '#e08a1e', '#002147', '#7a4a2a', '#c49a00'];
    var list = trials.length ? trials : [ival()];
    list.forEach(function (v, i) {
      var col = trials.length ? cols[i % cols.length] : '#9aa9bb', pts = [v.c0].concat(v.conc);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath();
      pts.forEach(function (c, kk) { if (kk) g.lineTo(X(kk), Y(c)); else g.moveTo(X(kk), Y(c)); }); g.stroke();
      pts.forEach(function (c, kk) { g.beginPath(); g.arc(X(kk), Y(c), 3.5, 0, Math.PI * 2); g.fill(); });
      g.textAlign = 'left'; g.font = '700 11px system-ui';
      g.fillText(trials.length ? 'T' + (i + 1) : 'current', X(v.n) + 6, Y(v.top) + 4);
    });
  }

  function update() {
    var v = val(), iv = ival();
    $('xout').textContent = v.c0 + ' ppm';
    $('yout').textContent = '×' + v.F;
    $('nout').textContent = v.n + ' levels';
    $('ixout').textContent = iv.c0 + ' ppm'; $('iyout').textContent = '×' + iv.F; $('inout').textContent = iv.n + ' levels';
    $('r1').textContent = fmt(v.conc[0]) + ' ppm';
    $('r2').textContent = LEVELS[v.n - 1].name + ': ' + fmt(v.top) + ' ppm';
    $('r3').textContent = '×' + fmt(v.mag);
    $('state').textContent = stateOf(v);
    $('equation').innerHTML = 'C<sub>top</sub> = C<sub>water</sub> × f<sup>n</sup> = ' + v.c0 + ' × ' + fmt(v.eff) + '<sup>' + v.n + '</sup> = <span style="color:#dc143c">' + fmt(v.top) + ' ppm</span>';
    $('caption').textContent = LEVELS[v.n - 1].name + ' holds ' + fmt(v.mag) + '× the concentration in the water.';
    var ins;
    if (v.chem === 'bio') ins = 'A <strong>biodegradable</strong> chemical is broken down by organisms, so only about ' + Math.round(BIO_KEEP * 100) + '% is kept at each step (effective factor ×' + fmt(v.eff) + '). ' + (v.eff <= 1 ? 'Its concentration does <strong>not</strong> build up the chain — no magnification.' : 'It still rises slightly because the factor is high, but far less than DDT.');
    else ins = '<strong>Biological magnification</strong>: DDT is not broken down or excreted, so each consumer keeps what it eats in its body fat. Eating many organisms of the level below concentrates it ×' + v.F + ' per level, giving ×' + fmt(v.mag) + ' after ' + v.n + ' levels.';
    var extra = v.top >= HARM ? ' At ' + fmt(v.top) + ' ppm the top consumer is above the harm line — in birds DDT causes thin eggshells that break. Humans at the top of many food chains collect the most, which is why such pesticides are banned or restricted.' :
      ' Even a tiny dose in water can become dangerous higher up — the top level always ends with the highest concentration when the chemical is not degraded.';
    $('insight').innerHTML = ins + extra;
    drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'n', 'chem'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['ix', 'iy', 'in'].forEach(function (id) { $(id).addEventListener('input', update); });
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
    trials.forEach(function (v, i) {
      var tr = body.insertRow();
      [i + 1, v.c0, '×' + v.F, v.n, v.chem === 'ddt' ? 'DDT' : 'Biodegradable', fmt(v.top), '×' + fmt(v.mag)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = ival(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: top consumer ' + fmt(v.top) + ' ppm.';
    var a = null, c = null;
    for (var i = trials.length - 1; i >= 0 && !a; i--) {
      for (var j = trials.length - 1; j >= 0; j--) {
        var p = trials[i], q = trials[j];
        if (p.n === 3 && q.n === 5 && p.c0 === q.c0 && p.F === q.F && p.chem === q.chem) { a = p; c = q; break; }
      }
    }
    if (a && c) {
      msg = 'From 3 to 5 levels the top concentration went ' + fmt(a.top) + ' → ' + fmt(c.top) + ' ppm (×' + fmt(c.top / a.top) + ' = ' + fmt(a.eff) + '²). ';
      if (!pick) msg += 'Now choose a prediction to compare.';
      else if (pick.value === 'x100') msg += a.eff === 10 ? 'Your prediction was correct: two extra levels multiply by 10 × 10 = 100.' : 'Right idea — with factor 10 it is ×100; here it is the factor squared.';
      else msg += 'Check your prediction: each extra level multiplies the dose again, so two levels give ×100 at factor 10.';
    } else if (trials.length > 1) {
      var b = trials[trials.length - 2];
      msg += ' That is ×' + fmt(v.top / b.top) + ' compared with the previous trial.' + (pick ? '' : ' Choose a prediction too.');
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
