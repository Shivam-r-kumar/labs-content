(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BOY = '#1f74d6', GIRL = '#dc143c', NAVY = '#002147', MUTED = '#63758b';

  // Turtle-type TSD: warm eggs -> females, cool eggs -> males; pivotal temperature ~29 C
  function pFemale(mode, T) { return mode === 'human' ? 0.5 : 1 / (1 + Math.exp(-(T - 29) / 0.8)); }

  var kids = [];          // 'F' or 'M' (with sperm 'X'/'Y' in human mode)
  var anim = 0, animKid = null;

  function run() {
    var n = +$('x').value, mode = $('mode').value, p = pFemale(mode, +$('y').value);
    kids = [];
    for (var i = 0; i < n; i++) kids.push(Math.random() < p ? 'F' : 'M');
    animKid = kids[kids.length - 1]; anim = reduce ? 1 : 0;
    update();
  }
  function val() {
    var mode = $('mode').value, T = +$('y').value, n = kids.length;
    var f = kids.filter(function (k) { return k === 'F'; }).length;
    return { mode: mode, T: T, n: n, girls: f, boys: n - f, pct: n ? f / n * 100 : 0, exp: pFemale(mode, T) * 100 };
  }
  function fx(x, d) { return Number(x.toFixed(d)).toString(); }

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
  function chrom(g, x, y, s, label, col) { // little chromosome pill with letter
    var w = s * 0.55, h = s;
    g.fillStyle = col; g.beginPath();
    if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, w / 2); else g.rect(x - w / 2, y - h / 2, w, h);
    g.fill();
    g.fillStyle = '#fff'; g.font = '800 ' + Math.round(s * 0.55) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, x, y + 1); g.textBaseline = 'alphabetic';
  }
  function cell(g, x, y, r, fill, stroke) { g.fillStyle = fill; g.strokeStyle = stroke; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); }

  function drawHuman(g, w, h, v, fs) {
    var s = Math.max(16, Math.min(28, w * 0.04));
    var top = 70, momX = w * 0.25, dadX = w * 0.75;
    // parents
    text(g, 'Mother (female)', momX, top, GIRL, fs, 'center', true);
    text(g, 'Father (male)', dadX, top, BOY, fs, 'center', true);
    chrom(g, momX - s * 0.4, top + s * 0.9, s, 'X', GIRL); chrom(g, momX + s * 0.4, top + s * 0.9, s, 'X', GIRL);
    chrom(g, dadX - s * 0.4, top + s * 0.9, s, 'X', GIRL); chrom(g, dadX + s * 0.4, top + s * 0.9 + s * 0.15, s * 0.7, 'Y', BOY);
    text(g, '22 pairs + XX', momX, top + s * 1.9, MUTED, fs * 0.9);
    text(g, '22 pairs + XY', dadX, top + s * 1.9, MUTED, fs * 0.9);
    // gametes
    var gy = top + s * 3.1;
    text(g, 'Meiosis → gametes (one sex chromosome each)', w / 2, gy - s * 0.6, MUTED, fs * 0.85);
    [momX - s * 1.3, momX + s * 1.3].forEach(function (x) { cell(g, x, gy + s * 0.4, s * 0.65, '#fde3e6', GIRL); chrom(g, x, gy + s * 0.4, s * 0.6, 'X', GIRL); });
    text(g, 'all eggs: X', momX, gy + s * 1.55, GIRL, fs * 0.85, 'center', true);
    [[dadX - s * 1.3, 'X', GIRL], [dadX + s * 1.3, 'Y', BOY]].forEach(function (q) {
      cell(g, q[0], gy + s * 0.4, s * 0.45, '#e6f0fb', BOY);
      g.strokeStyle = BOY; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0] + s * 0.45, gy + s * 0.4); g.quadraticCurveTo(q[0] + s, gy, q[0] + s * 1.2, gy + s * 0.5); g.stroke();
      chrom(g, q[0], gy + s * 0.4, s * 0.5, q[1], q[2]);
    });
    text(g, 'sperm: 50% X, 50% Y', dadX, gy + s * 1.55, BOY, fs * 0.85, 'center', true);
    // Punnett square
    var py = gy + s * 2.2, cs = Math.max(34, Math.min(62, h * 0.09, w * 0.11)), px = w / 2 - cs;
    g.fillStyle = NAVY; g.font = '700 ' + fs + 'px system-ui'; g.textAlign = 'center';
    g.fillText('X', px + cs * 0.5, py - 4); g.fillText('Y', px + cs * 1.5, py - 4);
    g.textAlign = 'right'; g.fillText('X', px - 6, py + cs * 0.6); g.fillText('X', px - 6, py + cs * 1.6);
    for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
      var girl = c === 0;
      g.fillStyle = girl ? '#fde3e6' : '#e6f0fb'; g.strokeStyle = '#9fb2c8'; g.lineWidth = 1;
      g.fillRect(px + c * cs, py + r * cs, cs, cs); g.strokeRect(px + c * cs, py + r * cs, cs, cs);
      text(g, girl ? 'XX' : 'XY', px + c * cs + cs / 2, py + r * cs + cs * 0.45, girl ? GIRL : BOY, fs, 'center', true);
      text(g, girl ? 'girl' : 'boy', px + c * cs + cs / 2, py + r * cs + cs * 0.78, MUTED, fs * 0.8);
    }
    // fertilisation animation: last sperm swims to egg
    if (animKid) {
      var ex = w * 0.12, ey = py + cs, isY = animKid === 'M', t = Math.min(1, anim);
      cell(g, ex, ey, cs * 0.45, '#fde3e6', GIRL); chrom(g, ex - (t >= 1 ? s * 0.25 : 0), ey, s * 0.5, 'X', GIRL);
      var sx = ex + (w * 0.2) * (1 - t), sy = ey - cs * 0.3 * (1 - t) + Math.sin(t * 12) * 4 * (1 - t);
      if (t < 1) { cell(g, sx, sy, s * 0.25, '#e6f0fb', BOY); chrom(g, sx, sy, s * 0.3, isY ? 'Y' : 'X', isY ? BOY : GIRL); }
      else chrom(g, ex + s * 0.25, ey, s * 0.5, isY ? 'Y' : 'X', isY ? BOY : GIRL);
      text(g, t < 1 ? 'Fertilisation…' : 'Zygote ' + (isY ? 'XY → boy' : 'XX → girl'), ex + 6, ey + cs * 0.75, isY ? BOY : GIRL, fs * 0.85, 'left', true);
    }
    return py + 2 * cs + 16;
  }

  function drawReptile(g, w, h, v, fs) {
    var top = 70;
    text(g, 'Turtle eggs: no sex chromosomes decide sex', w / 2, top, NAVY, fs, 'center', true);
    // thermometer scale
    var x0 = w * 0.12, x1 = w * 0.88, y = top + 40;
    var grad = g.createLinearGradient(x0, 0, x1, 0); grad.addColorStop(0, BOY); grad.addColorStop(1, GIRL);
    g.fillStyle = grad; g.fillRect(x0, y, x1 - x0, 10);
    for (var T = 24; T <= 34; T += 2) { var tx = x0 + (T - 24) / 10 * (x1 - x0); text(g, T + ' °C', tx, y + 28, MUTED, fs * 0.8); }
    var mx = x0 + (v.T - 24) / 10 * (x1 - x0);
    g.fillStyle = NAVY; g.beginPath(); g.moveTo(mx, y - 2); g.lineTo(mx - 7, y - 14); g.lineTo(mx + 7, y - 14); g.fill();
    text(g, 'cool → mostly males', x0, y - 8, BOY, fs * 0.8, 'left', true);
    text(g, 'warm → mostly females', x1, y - 8, GIRL, fs * 0.8, 'right', true);
    // nest of eggs coloured by expected sex
    var ey = y + 70, n = 10, sp = (x1 - x0) / n;
    for (var i = 0; i < n; i++) {
      var k = kids[i], ex = x0 + sp * (i + 0.5);
      g.fillStyle = k ? (k === 'F' ? '#fde3e6' : '#e6f0fb') : '#f4efe2'; g.strokeStyle = k ? (k === 'F' ? GIRL : BOY) : '#c9b98f'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(ex, ey, sp * 0.32, sp * 0.4, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (k) text(g, k === 'F' ? '♀' : '♂', ex, ey + 5, k === 'F' ? GIRL : BOY, fs, 'center', true);
    }
    text(g, 'First ' + n + ' eggs of the nest at ' + v.T + ' °C', w / 2, ey + sp * 0.4 + 18, MUTED, fs * 0.85);
    return ey + sp * 0.4 + 36;
  }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(14, w * 0.024));
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = NAVY; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(v.mode === 'human' ? 'Sex determination in humans' : 'Temperature-dependent sex (turtles)', 16, 28, w - 32);
    var yb = v.mode === 'human' ? drawHuman(g, w, h, v, fs) : drawReptile(g, w, h, v, fs);
    // tally bar
    var bx = 16, bw = w - 32, by = Math.min(h - 46, Math.max(yb, h - 90)), bh = 18;
    g.fillStyle = '#e8eef6'; g.fillRect(bx, by, bw, bh);
    if (v.n) {
      var gw = bw * v.girls / v.n;
      g.fillStyle = GIRL; g.fillRect(bx, by, gw, bh); g.fillStyle = BOY; g.fillRect(bx + gw, by, bw - gw, bh);
    }
    var ex = bx + bw * v.exp / 100;
    g.strokeStyle = '#ffc20e'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, by - 6); g.lineTo(ex, by + bh + 6); g.stroke();
    text(g, 'Girls ' + v.girls, bx, by + bh + 18, GIRL, fs, 'left', true);
    text(g, 'Boys ' + v.boys, bx + bw, by + bh + 18, BOY, fs, 'right', true);
    text(g, 'expected ' + fx(v.exp, 0) + '%', Math.min(bx + bw - 50, Math.max(bx + 50, ex)), by - 10, '#8a6a00', fs * 0.85, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(13, w * 0.024));
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    var L = 52, R = w - 18, T = 48, B = h - 46;
    g.fillStyle = NAVY; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.032)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('% girls vs number of children', 16, 28, w - 32);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    var lx = function (n) { return L + (Math.log10(n) - Math.log10(4)) / (3 - Math.log10(4)) * (R - L); };
    var ly = function (p) { return B - p / 100 * (B - T); };
    [0, 25, 50, 75, 100].forEach(function (p) { g.beginPath(); g.moveTo(L, ly(p)); g.lineTo(R, ly(p)); g.stroke(); text(g, p + '%', L - 6, ly(p) + 4, MUTED, fs, 'right'); });
    [4, 10, 100, 1000].forEach(function (n) { text(g, String(n), lx(n), B + 18, MUTED, fs); });
    text(g, 'Number of children (log scale)', (L + R) / 2, B + 36, MUTED, fs);
    g.strokeStyle = '#ffc20e'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, ly(50)); g.lineTo(R, ly(50)); g.stroke(); g.setLineDash([]);
    // expected spread band: 50 +/- 2*SD where SD = 50/sqrt(n)
    g.fillStyle = 'rgba(31,116,214,.10)'; g.beginPath();
    for (var n = 4; n <= 1000; n *= 1.1) g.lineTo(lx(n), ly(Math.min(100, 50 + 100 / Math.sqrt(n))));
    for (n = 1000; n >= 4; n /= 1.1) g.lineTo(lx(n), ly(Math.max(0, 50 - 100 / Math.sqrt(n))));
    g.fill();
    text(g, 'usual spread of chance', R - 4, ly(50) - 30, BOY, fs * 0.85, 'right');
    trials.forEach(function (t, i) { g.fillStyle = GIRL; g.beginPath(); g.arc(lx(t.n), ly(t.pct), 6, 0, Math.PI * 2); g.fill(); text(g, String(i + 1), lx(t.n), ly(t.pct) - 9, NAVY, fs * 0.85); });
    if (!trials.length) text(g, 'Record trials to plot them here', (L + R) / 2, (T + B) / 2, MUTED, fs);
  }

  function update() {
    var v = val(), human = v.mode === 'human';
    $('xout').textContent = $('x').value + ' children'; $('ixout').textContent = $('ix').value + ' children';
    $('yout').textContent = $('y').value + ' °C' + (human ? ' (not used)' : '');
    $('y').disabled = human;
    $('r1').textContent = v.boys; $('r2').textContent = v.girls;
    $('r3').textContent = v.n ? fx(v.pct, 1) + ' %' : '—'; $('r4').textContent = fx(v.exp, 1) + ' %';
    $('last').textContent = animKid ? (human ? (animKid === 'M' ? 'Y sperm + X egg → XY boy' : 'X sperm + X egg → XX girl') : (animKid === 'M' ? 'egg → male' : 'egg → female')) : '—';
    var gap = Math.abs(v.pct - v.exp);
    $('state').textContent = !v.n ? 'Not run' : gap < 3 ? 'Close to expected' : gap < 10 ? 'Some chance variation' : 'Large chance variation';
    $('equation').innerHTML = human
      ? 'XX × XY → ½ XX (girl) + ½ XY (boy)<br>' + v.n + ' children: ' + v.girls + ' girls : ' + v.boys + ' boys (expected ' + fx(v.n / 2, 1) + ' : ' + fx(v.n / 2, 1) + ')'
      : 'P(female) = 1 / (1 + e<sup>−(T − 29)/0.8</sup>) = ' + fx(v.exp / 100, 2) + ' at ' + v.T + ' °C<br>' + v.n + ' eggs: ' + v.girls + ' female : ' + v.boys + ' male';
    $('caption').textContent = human ? 'Egg always X · sperm X or Y decides sex' : 'Sex set by nest temperature, not chromosomes';
    $('insight').innerHTML = human
      ? 'The mother can only pass on an <strong>X</strong> chromosome. Half the father\'s sperm carry X and half carry Y, so the <strong>sperm decides the sex</strong>: X sperm → XX girl, Y sperm → XY boy. ' +
        (v.n < 30 ? 'With only ' + v.n + ' children the split can be far from 50 : 50 by chance — each birth is a fresh 50 % chance regardless of earlier children.' : 'With ' + v.n + ' children the observed ' + fx(v.pct, 1) + ' % girls is close to the expected 50 %: large numbers reveal the 1 : 1 ratio.')
      : 'In some reptiles the <strong>temperature at which eggs are incubated</strong> decides sex; there are no XX/XY sex chromosomes for this. ' +
        (v.T < 28 ? 'At ' + v.T + ' °C almost all hatchlings are male.' : v.T > 30 ? 'At ' + v.T + ' °C almost all hatchlings are female.' : 'Near the pivotal temperature (~29 °C) both sexes hatch.') + ' Snails can even change sex, so sex is not always genetically fixed.';
    if (reduce || !raf) drawModel(v);
    drawInvestigation();
  }

  var raf = false, last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (anim < 1) { anim = Math.min(1, anim + dt / 1.6); if (anim >= 1) update(); }
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  $('mode').addEventListener('change', run);
  $('x').addEventListener('input', function () { $('ix').value = this.value; run(); });
  $('y').addEventListener('input', run);
  $('run').addEventListener('click', run);
  $('ix').addEventListener('input', function () { $('mode').value = 'human'; $('x').value = this.value; run(); });
  $('irun').addEventListener('click', function () { $('mode').value = 'human'; run(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      if (b.dataset.page === 'investigate' && $('mode').value !== 'human') { $('mode').value = 'human'; run(); } else update();
      drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.n, t.boys, t.girls, fx(t.pct, 1), fx(Math.abs(t.pct - 50), 1)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    if ($('mode').value !== 'human') { $('mode').value = 'human'; run(); }
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Trial recorded: ' + v.girls + ' girls, ' + v.boys + ' boys (' + fx(v.pct, 1) + ' % girls). Press "Run new fertilisations" for a fresh sample.';
    var small = trials.filter(function (t) { return t.n < 50; }), big = trials.filter(function (t) { return t.n >= 300; });
    if (small.length && big.length) {
      var avg = function (a) { return a.reduce(function (s, t) { return s + Math.abs(t.pct - 50); }, 0) / a.length; };
      var gs = avg(small), gb = avg(big);
      msg = 'Average gap from 50 %: small families ' + fx(gs, 1) + ' %, large samples ' + fx(gb, 1) + ' %. ' +
        (pick ? (pick.value === 'closer' ? 'Your prediction was correct: the proportion approaches 1 : 1 as numbers grow.' : 'Check your prediction: each birth is a 50 : 50 chance, so large samples settle near 50 %.') : 'Now choose a prediction to compare.');
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { drawModel(val()); drawInvestigation(); });
  run();
  if (!reduce) { raf = true; requestAnimationFrame(frame); }
})();
