(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Simple box model of stratospheric chlorine from CFCs
  var CL_NATURAL = 0.6;   // ppb chlorine from natural sources (e.g. methyl chloride)
  var TAU = 50;           // years: typical atmospheric lifetime of CFCs
  var K = 1.1e-4;         // ppb chlorine per (kt/yr of CFC x year of build-up)
  var DU0 = 300;          // healthy ozone column, Dobson units
  var RAF = 1.2;          // UV-B rises ~1.2 % for each 1 % ozone lost (radiation amplification)
  var HOLE = 220;         // ozone 'hole' threshold, DU
  var O3C = '#1f74d6', CLC = '#13875b', CFCC = '#c07a00';

  function model(E, T1, T2, loc) {
    var clEx = K * E * TAU * (1 - Math.exp(-T1 / TAU)) * Math.exp(-T2 / TAU);
    var loss = loc === 'polar' ? Math.min(70, 25 * clEx) : Math.min(60, 1.7 * clEx);   // % ozone lost
    var du = DU0 * (1 - loss / 100);
    var uv = (Math.pow(DU0 / du, RAF) - 1) * 100;                                      // % extra UV-B
    return { E: E, T1: T1, T2: T2, loc: loc, clEx: clEx, cl: CL_NATURAL + clEx, loss: loss, du: du, uv: uv };
  }
  function val() { return model(+$('x').value, +$('y').value, +$('z').value, $('loc').value); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function stateOf(v) {
    if (v.du < HOLE) return 'Ozone hole (< 220 DU)';
    if (v.loss < 1) return 'Healthy';
    if (v.loss < 5) return 'Slightly thinned';
    return 'Thinning';
  }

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
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,33,71,.75)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function rnd(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  var t = 0, last = 0;
  var REACT = ['CFCl₃ + UV → CFCl₂ + Cl', 'Cl + O₃ → ClO + O₂', 'ClO + O → Cl + O₂ (Cl freed)'];

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, fs = Math.max(10, Math.min(13, w * 0.022));
    var L = 46, R = w - 12, top = 60, ground = h - 46;
    var Y = function (km) { return ground - km / 50 * (ground - top); };
    var sky = g.createLinearGradient(0, top, 0, ground); sky.addColorStop(0, '#0b1d3a'); sky.addColorStop(0.45, '#2d5d9a'); sky.addColorStop(1, '#bfe0ff');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = sky; g.fillRect(L, top, R - L, ground - top);
    g.fillStyle = '#4f7d31'; g.fillRect(L, ground, R - L, h - ground);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Ozone layer and UV radiation', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText(v.loc === 'polar' ? 'Antarctic spring, cold polar stratosphere' : 'Global average atmosphere', 16, 46, w - 32);
    // altitude axis
    g.font = '11px system-ui'; g.textAlign = 'right';
    for (var km = 0; km <= 50; km += 10) {
      g.fillStyle = '#63758b'; g.fillText(km + ' km', L - 4, Y(km) + 4);
      g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Y(km)); g.lineTo(R, Y(km)); g.stroke();
    }
    // ozone band (15-35 km), opacity from ozone amount
    var frac = v.du / DU0;
    var band = g.createLinearGradient(0, Y(35), 0, Y(15));
    band.addColorStop(0, 'rgba(120,190,255,0)'); band.addColorStop(0.5, 'rgba(120,200,255,' + (0.55 * frac).toFixed(2) + ')'); band.addColorStop(1, 'rgba(120,190,255,0)');
    g.fillStyle = band; g.fillRect(L, Y(35), R - L, Y(15) - Y(35));
    text(g, 'Stratosphere: ozone layer (O₃), 15–35 km', (L + R) / 2, Y(37), '#fff', fs, 'center', true);
    text(g, 'Troposphere', L + 6, Y(4), '#fff', fs - 1, 'left', false);
    // ozone molecules
    var total = 36, n = Math.round(total * frac);
    for (var i = 0; i < total; i++) {
      var ox = L + 20 + rnd(i) * (R - L - 40), oy = Y(17 + rnd(i + 50) * 16) + Math.sin(t * 0.8 + i) * 2;
      var alive = i < n, r = 3.2;
      g.fillStyle = alive ? O3C : 'rgba(255,255,255,.25)';
      g.beginPath(); g.arc(ox - r, oy, r, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(ox + r, oy, r, 0, Math.PI * 2); g.fill();
      if (alive) { g.beginPath(); g.arc(ox, oy - r * 1.4, r, 0, Math.PI * 2); g.fill(); }
    }
    // chlorine atoms wandering in the band
    var nCl = Math.min(18, Math.round(v.clEx * 5)), span = Math.max(1, R - L - 30);
    for (var c = 0; c < nCl; c++) {
      var cx = L + 15 + (((rnd(c + 200) * span + t * 36 * (rnd(c + 300) - 0.5)) % span) + span) % span;
      var cy = Y(18 + rnd(c + 400) * 14) + Math.sin(t * 1.3 + c) * 6;
      g.fillStyle = CLC; g.beginPath(); g.arc(cx, cy, 4.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke();
      if (w > 480 && c < 3) text(g, 'Cl', cx, cy - 7, '#c9ffd9', 10, 'center', true);
    }
    // CFC molecules rising (only while still being emitted; a few linger after the ban)
    var emitting = v.T2 === 0 && v.E > 0 && v.T1 > 0;
    var nCfc = emitting ? Math.round(v.E / 100) : (v.clEx > 0.05 ? 2 : 0);
    for (var m = 0; m < nCfc; m++) {
      var p = (t * 0.07 + rnd(m + 600)) % 1;
      var mx = L + 30 + rnd(m + 700) * (R - L - 60) * 0.55, my = ground - p * (ground - Y(20));
      g.fillStyle = CFCC; g.beginPath(); g.arc(mx, my, 3.5, 0, Math.PI * 2); g.fill();
      if (m === 0 && w > 420) text(g, 'CFC', mx + 8, my + 4, '#ffe3a8', 10, 'left', true);
    }
    // sources on ground
    if (emitting) {
      g.fillStyle = '#e8eef6'; g.fillRect(L + 18, ground - 22, 16, 22); g.fillRect(L + 40, ground - 14, 8, 14);
      text(g, 'Refrigerators, ACs, aerosol sprays', L + 56, ground - 6, '#fff', fs - 1, 'left', true);
    } else if (v.T2 > 0) text(g, 'CFCs banned ' + v.T2 + ' yr ago', L + 10, ground - 6, '#fff', fs - 1, 'left', true);
    // Sun and UV rays
    var sx = R - 26, sy = top + 22;
    g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(sx, sy, 15, 0, Math.PI * 2); g.fill();
    var rays = 8, through = Math.min(rays, Math.round(1 + (v.uv / 100) * 2.5));
    g.lineWidth = 2.5; g.setLineDash([8, 6]); g.lineDashOffset = -t * 30;
    for (var u = 0; u < rays; u++) {
      var ex = L + 30 + u * (R - L - 90) / rays, reach = u < through;
      var ey = reach ? ground : Y(20 + rnd(u + 900) * 10);
      g.strokeStyle = reach ? '#ff3cb4' : 'rgba(200,160,255,.9)';
      g.beginPath(); g.moveTo(sx - 10, sy + 10); g.lineTo(ex, ey); g.stroke();
      if (!reach) { g.setLineDash([]); g.fillStyle = '#e6d4ff'; g.beginPath(); g.arc(ex, ey, 3, 0, Math.PI * 2); g.fill(); g.setLineDash([8, 6]); }
    }
    g.setLineDash([]); g.lineDashOffset = 0;
    text(g, 'Most UV is absorbed by O₃', (L + R) / 2, Y(13), '#e6d4ff', fs - 1, 'center', true);
    text(g, through + ' of ' + rays + ' UV-B rays reach the ground', R - 6, ground + 18, '#fff', fs - 1, 'right', true);
    // legend
    var lx = L + 4, ly = h - 8;
    [[O3C, 'O₃'], [CLC, 'Cl'], [CFCC, 'CFC'], ['#ff3cb4', 'UV-B']].forEach(function (it, k) {
      var x0 = lx + k * 60; g.fillStyle = it[0]; g.beginPath(); g.arc(x0 + 5, ly - 4, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = '600 11px system-ui'; g.textAlign = 'left'; g.fillText(it[1], x0 + 13, ly);
    });
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, v = val();
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Ozone recovery after the CFC ban', 16, 28, w - 32);
    var L = 58, R = w - 22, T = 60, B = h - 52, xmax = 100, ymax = 320;
    var X = function (yr) { return L + yr / xmax * (R - L); }, Y = function (du) { return B - du / ymax * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var c = 0; c <= ymax; c += 40) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); g.stroke(); g.textAlign = 'right'; g.fillText(c, L - 6, Y(c) + 4); }
    for (var r = 0; r <= 100; r += 20) { g.textAlign = 'center'; g.fillText(r, X(r), B + 16); }
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'center'; g.fillText('Years since CFCs were banned', (L + R) / 2, B + 36);
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('Ozone column (DU)', 0, 0); g.restore();
    g.fillStyle = 'rgba(220,20,60,.08)'; g.fillRect(L, Y(HOLE), R - L, B - Y(HOLE));
    g.fillStyle = '#dc143c'; g.textAlign = 'right'; g.font = '11px system-ui'; g.fillText('ozone hole (< 220 DU)', R - 4, Y(HOLE) + 14);
    g.strokeStyle = '#13875b'; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L, Y(DU0)); g.lineTo(R, Y(DU0)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#13875b'; g.textAlign = 'left'; g.fillText('healthy ≈ 300 DU', L + 4, Y(DU0) - 5);
    g.strokeStyle = '#1f74d6'; g.lineWidth = 2; g.beginPath();
    for (var yr = 0; yr <= xmax; yr++) { var m = model(v.E, v.T1, yr, v.loc); if (yr) g.lineTo(X(yr), Y(m.du)); else g.moveTo(X(yr), Y(m.du)); }
    g.stroke();
    trials.forEach(function (tr, i) {
      g.fillStyle = '#dc143c'; g.beginPath(); g.arc(X(tr.T2), Y(tr.du), 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText(String(i + 1), X(tr.T2), Y(tr.du) - 10);
    });
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(v.T2), Y(v.du), 8, 0, Math.PI * 2); g.stroke();
  }

  function update() {
    var v = val();
    $('xout').textContent = v.E + ' kt/yr'; $('yout').textContent = v.T1 + ' years'; $('zout').textContent = v.T2 + ' years';
    $('ix').value = v.E; $('iz').value = v.T2; $('ixout').textContent = v.E + ' kt/yr'; $('izout').textContent = v.T2 + ' years';
    $('r1').textContent = f(v.cl, 2) + ' ppb';
    $('r2').textContent = f(v.du, 0) + ' DU';
    $('r3').textContent = f(v.loss, 1) + ' %';
    $('r4').textContent = '+' + f(v.uv, 0) + ' %';
    $('state').textContent = stateOf(v);
    $('equation').innerHTML = 'Cl + O₃ → ClO + O₂ &nbsp;·&nbsp; ClO + O → Cl + O₂<br>Ozone = 300 DU × (1 − ' + f(v.loss, 1) + ' %) = ' + f(v.du, 0) + ' DU';
    $('caption').textContent = 'Chlorine ' + f(v.cl, 2) + ' ppb → ozone ' + f(v.du, 0) + ' DU, UV-B +' + f(v.uv, 0) + ' %';
    var ins;
    if (v.clEx < 0.05) ins = 'With almost no CFCs, ozone forms (O₂ + UV → O + O; O + O₂ → O₃) as fast as it breaks down, so the layer stays near <strong>300 DU</strong> and absorbs most of the harmful UV-B.';
    else ins = 'UV light splits CFC molecules in the stratosphere and releases <strong>chlorine atoms</strong>. Each Cl atom acts as a catalyst: it destroys O₃ and is freed again, so one atom can break thousands of ozone molecules. Ozone has fallen by <strong>' + f(v.loss, 1) + ' %</strong>, letting about <strong>' + f(v.uv, 0) + ' % more UV-B</strong> reach the ground, which raises the risk of skin cancer and cataracts and harms plants and plankton.';
    if (v.loc === 'polar' && v.clEx >= 0.05) ins += ' Over Antarctica, icy polar clouds speed up these reactions each spring, producing the <strong>ozone hole</strong>.';
    if (v.T2 > 0 && v.clEx >= 0.05) ins += ' ' + v.T2 + ' years after the ban, excess chlorine is still ' + f(100 * Math.exp(-v.T2 / TAU), 0) + ' % of what it was, because CFCs last for decades.';
    else if (v.T2 > 0) ins += ' The Montreal Protocol (1987), which froze and then phased out CFC production, is why the layer can heal.';
    $('insight').innerHTML = ins;
    drawModel(v);
    drawInvestigation();
  }

  var ri = -1;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) {
      drawModel(val());
      var k = Math.floor(t / 2.5) % 3; if (k !== ri) { ri = k; $('phase').textContent = REACT[k]; }
    }
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'z', 'loc'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('iz').addEventListener('input', function () { $('z').value = this.value; update(); });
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
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.E, tr.T1, tr.T2, f(tr.cl, 2), f(tr.du, 0), '+' + f(tr.uv, 0)].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.du, 0) + ' DU at ' + v.T2 + ' years after the ban.';
    var same = trials.filter(function (q) { return q.E === v.E && q.T1 === v.T1 && q.loc === v.loc; });
    var ts2 = same.map(function (q) { return q.T2; });
    if (same.length >= 2 && Math.max.apply(null, ts2) > Math.min.apply(null, ts2)) {
      same.sort(function (a2, b2) { return a2.T2 - b2.T2; });
      var a = same[0], z = same[same.length - 1];
      msg = 'From ' + a.T2 + ' to ' + z.T2 + ' years after the ban, ozone rose from ' + f(a.du, 0) + ' to ' + f(z.du, 0) + ' DU and extra UV-B fell from +' + f(a.uv, 0) + ' % to +' + f(z.uv, 0) + ' %. ';
      msg += pick ? (pick.value === 'slow' ? 'Your prediction fits: recovery is gradual and takes decades.' : 'Compare with your prediction: long-lived CFCs keep releasing chlorine, so recovery is slow, but it does happen.') : 'Now choose a prediction to compare.';
    } else if (v.clEx < 0.05) msg += ' Little CFC was released, so there is little to recover from. Raise the emission rate or years of use.';
    else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (reduce) $('phase').textContent = REACT[1];
  else requestAnimationFrame(frame);
})();
