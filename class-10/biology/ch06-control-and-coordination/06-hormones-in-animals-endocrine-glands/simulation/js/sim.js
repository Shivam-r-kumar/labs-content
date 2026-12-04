(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SET = 90, K = 0.03;            // glucose set point (mg/dL) and feedback rate constant (per min)
  var NEED_I = 150;                  // adult iodine requirement, µg/day
  var Gnow = 160, simMin = 0, last = 0, parts = [];

  function insulinOf(g) { return g <= SET ? 2 : Math.min(100, 2 + (g - SET) / 110 * 98); }
  function thyOf(i) { return Math.min(100, i / NEED_I * 100); }
  function timeToNormal(g) { return g <= SET + 5 ? 0 : Math.log((g - SET) / 5) / K; }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function val() {
    var g0 = +$('x').value, io = +$('y').value, st = $('stress').checked;
    return { g0: g0, io: io, stress: st, ins0: insulinOf(g0), ins: insulinOf(Gnow), g: Gnow,
      thy: thyOf(io), hr: st ? 120 : 72, t: timeToNormal(g0), focus: $('focus').value };
  }
  function stateOf(v) {
    var s = [];
    if (v.stress) s.push('Fight-or-flight');
    if (v.thy < 50) s.push('Goitre risk');
    if (v.g > 180) s.push('High blood sugar');
    else if (v.g <= SET + 5) s.push('Glucose normal');
    else s.push('Glucose falling');
    return s.join(' · ');
  }
  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.fillStyle = col; g.fillText(s, x, y);
  }

  // gland positions in body units; tgt = organ the hormone acts on
  function layout(w, h) {
    var u = Math.min(h / 10.5, w / 7.5), cx = w * 0.42, top = h * 0.06;
    var P = function (dx, dy) { return [cx + dx * u, top + dy * u]; };
    return { u: u, cx: cx, top: top, P: P, gl: {
      hypothalamus: { p: P(0.12, 0.85), c: '#8e44ad', name: 'Hypothalamus', hor: 'Releasing hormones', tgt: P(0.05, 1.15), side: -1 },
      pituitary: { p: P(0.05, 1.15), c: '#1f74d6', name: 'Pituitary', hor: 'Growth hormone', tgt: P(0.45, 9.5), side: 1 },
      pineal: { p: P(-0.3, 0.6), c: '#7f8c8d', name: 'Pineal', hor: '', side: -1 },
      thyroid: { p: P(0, 2.05), c: '#d35400', name: 'Thyroid', hor: 'Thyroxine', tgt: P(-0.8, 3.2), side: 1 },
      adrenal: { p: P(-0.45, 4.1), c: '#c0392b', name: 'Adrenal', hor: 'Adrenaline', tgt: P(0.2, 3.0), side: -1 },
      pancreas: { p: P(0.35, 4.45), c: '#13875b', name: 'Pancreas', hor: 'Insulin', tgt: P(-0.45, 3.75), side: 1 },
      gonads: { p: P(0, 5.65), c: '#b8860b', name: 'Testes / ovaries', hor: 'Testosterone / oestrogen', tgt: P(0, 3.4), side: 1 }
    } };
  }
  function rate(key, v) {
    return { pancreas: v.ins / 100, thyroid: v.thy / 100, adrenal: v.stress ? 1 : 0.05, pituitary: 0.4, hypothalamus: 0.4, gonads: 0.3, pineal: 0 }[key];
  }

  function body(g, L) {
    var u = L.u, cx = L.cx, P = L.P;
    g.fillStyle = '#f4dfcf'; g.strokeStyle = '#c9a58c'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx, P(0, 1)[1], 0.85 * u, 1 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillRect(cx - 0.28 * u, P(0, 1.9)[1], 0.56 * u, 0.6 * u);
    g.beginPath(); var t = P(0, 2.4)[1];
    g.moveTo(cx - 1.4 * u, t); g.lineTo(cx + 1.4 * u, t); g.lineTo(cx + 1.1 * u, t + 3.6 * u); g.lineTo(cx + 0.75 * u, t + 7.6 * u);
    g.lineTo(cx + 0.15 * u, t + 7.6 * u); g.lineTo(cx, t + 3.9 * u); g.lineTo(cx - 0.15 * u, t + 7.6 * u); g.lineTo(cx - 0.75 * u, t + 7.6 * u);
    g.lineTo(cx - 1.1 * u, t + 3.6 * u); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#efd0d6'; g.beginPath(); g.ellipse(cx, P(0, 0.75)[1], 0.65 * u, 0.5 * u, 0, 0, Math.PI * 2); g.fill();
    var hp = P(0.2, 3.0); g.fillStyle = '#e57373'; g.beginPath(); g.ellipse(hp[0], hp[1], 0.28 * u, 0.32 * u, 0.4, 0, Math.PI * 2); g.fill();
    var lp = P(-0.45, 3.75); g.fillStyle = '#a0522d'; g.beginPath(); g.ellipse(lp[0], lp[1], 0.55 * u, 0.25 * u, -0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c98b8b'; [-0.45, 0.45].forEach(function (dx) { var k = P(dx, 4.35); g.beginPath(); g.ellipse(k[0], k[1], 0.14 * u, 0.24 * u, 0, 0, Math.PI * 2); g.fill(); });
    var fs = Math.max(9, Math.min(11, u * 0.2));
    text(g, 'heart', hp[0] + 0.4 * u, hp[1] - 0.35 * u, '#9b2c2c', fs, 'left', false);
    text(g, 'liver', lp[0] - 0.62 * u, lp[1] + 4, '#6b3a1f', fs, 'right', false);
    g.strokeStyle = 'rgba(200,16,46,.35)'; g.lineWidth = Math.max(3, u * 0.08);
    g.beginPath(); g.moveTo(hp[0], hp[1]); g.lineTo(cx + 0.05 * u, P(0, 1.7)[1]); g.moveTo(hp[0], hp[1]); g.lineTo(cx + 0.05 * u, P(0, 5.8)[1]); g.stroke();
  }

  function drawModel(v, dt) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h);
    var L = layout(w, h), u = L.u, fs = Math.max(10, Math.min(13, u * 0.24));
    body(g, L);
    var hp = L.P(0.2, 3.0), beat = (simMin * v.hr / 10) % 1;   // heartbeat shown slowed 10x
    g.strokeStyle = '#dc143c'; g.lineWidth = 2; g.beginPath(); g.arc(hp[0], hp[1], 0.38 * u + (beat < 0.3 && !reduce ? 4 : 0), 0, Math.PI * 2); g.stroke();
    if (dt > 0) Object.keys(L.gl).forEach(function (k) {
      if (L.gl[k].tgt && Math.random() < rate(k, v) * dt * 8) parts.push({ k: k, s: 0 });
    });
    parts = parts.filter(function (p) { p.s += dt * 0.5; return p.s < 1; });
    parts.forEach(function (p) {
      var G = L.gl[p.k], a = G.p, b = G.tgt, mx = (a[0] + b[0]) / 2 + 0.8 * u * G.side, my = (a[1] + b[1]) / 2;
      var s = p.s, x = (1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * mx + s * s * b[0], y = (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * my + s * s * b[1];
      var on = p.k === v.focus; g.globalAlpha = on ? 1 : 0.35; g.fillStyle = G.c; g.beginPath(); g.arc(x, y, on ? 4 : 3, 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1;
    if (reduce) Object.keys(L.gl).forEach(function (k) {   // static arrows instead of moving particles
      var G = L.gl[k]; if (!G.tgt || k !== v.focus) return;
      g.strokeStyle = G.c; g.setLineDash([5, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(G.p[0], G.p[1]);
      g.quadraticCurveTo((G.p[0] + G.tgt[0]) / 2 + 0.8 * u * G.side, (G.p[1] + G.tgt[1]) / 2, G.tgt[0], G.tgt[1]); g.stroke(); g.setLineDash([]);
    });
    Object.keys(L.gl).forEach(function (k) {
      var G = L.gl[k], on = k === v.focus, r = 0.17 * u;
      g.fillStyle = G.c;
      if (k === 'thyroid') {
        if (v.thy < 50) r = 0.17 * u * (1 + (50 - v.thy) / 50 * 1.3);   // goitre: thyroid swells
        g.beginPath(); g.ellipse(G.p[0] - r * 0.8, G.p[1], r, r * 1.2, 0, 0, Math.PI * 2); g.ellipse(G.p[0] + r * 0.8, G.p[1], r, r * 1.2, 0, 0, Math.PI * 2); g.fill();
      } else if (k === 'gonads') { [-1, 1].forEach(function (s) { g.beginPath(); g.arc(G.p[0] + s * 0.3 * u, G.p[1], r, 0, Math.PI * 2); g.fill(); }); }
      else if (k === 'pancreas') { g.beginPath(); g.ellipse(G.p[0], G.p[1], 0.42 * u, 0.13 * u, -0.25, 0, Math.PI * 2); g.fill(); }
      else if (k === 'adrenal') { [-0.45, 0.45].forEach(function (dx) { var q = L.P(dx, 4.08); g.beginPath(); g.moveTo(q[0] - 0.13 * u, q[1] + 0.02 * u); g.lineTo(q[0], q[1] - 0.18 * u); g.lineTo(q[0] + 0.13 * u, q[1] + 0.02 * u); g.closePath(); g.fill(); }); }
      else { g.beginPath(); g.arc(G.p[0], G.p[1], r * 0.75, 0, Math.PI * 2); g.fill(); }
      if (on) { g.strokeStyle = '#ffc20e'; g.lineWidth = 3; g.beginPath(); g.arc(G.p[0], G.p[1], r + 0.3 * u, 0, Math.PI * 2); g.stroke(); }
      var lx = G.side > 0 ? L.cx + 1.7 * u : L.cx - 1.7 * u, al = G.side > 0 ? 'left' : 'right', off = G.side > 0 ? 4 : -4;
      g.strokeStyle = on ? G.c : '#b7c4d3'; g.lineWidth = 1; g.beginPath(); g.moveTo(G.p[0], G.p[1]); g.lineTo(lx, G.p[1]); g.stroke();
      text(g, G.name, lx + off, G.p[1] - 1, on ? G.c : '#182c46', fs, al, on);
      if (G.hor && w > 420) text(g, G.hor, lx + off, G.p[1] + fs + 1, '#63758b', fs - 2, al, false);
    });
    var gx = w - Math.max(40, w * 0.07), gt = h * 0.2, gb = h * 0.82, Y = function (gl) { return gb - (gl - 50) / 220 * (gb - gt); };
    g.fillStyle = '#e8eef6'; g.fillRect(gx - 10, gt, 20, gb - gt);
    g.fillStyle = v.g > 180 ? '#dc143c' : v.g > SET + 5 ? '#e69500' : '#13875b'; g.fillRect(gx - 10, Y(v.g), 20, gb - Y(v.g));
    g.strokeStyle = '#002147'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(gx - 16, Y(SET)); g.lineTo(gx + 16, Y(SET)); g.stroke(); g.setLineDash([]);
    text(g, 'Blood', gx, gt - 22, '#002147', fs - 1, 'center', true); text(g, 'glucose', gx, gt - 8, '#002147', fs - 1, 'center', true);
    text(g, f(v.g, 0), gx, gb + 16, '#002147', fs, 'center', true); text(g, 'mg/dL', gx, gb + 30, '#63758b', fs - 2, 'center', false);
    text(g, 'set point', gx - 14, Y(SET) - 4, '#002147', fs - 3, 'right', false);
    text(g, 'Hormones travel in blood → target organs', 14, h - 12, '#63758b', fs - 1, 'left', false);
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h, v = val();
    g.clearRect(0, 0, w, h);
    text(g, 'Insulin release vs blood glucose', 16, 28, '#002147', Math.max(14, Math.min(18, w * 0.033)), 'left', true);
    var L = 58, R = w - 22, T = 60, B = h - 52, X = function (gl) { return L + (gl - 70) / 180 * (R - L); }, Y = function (p) { return B - p / 100 * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var c = 0; c <= 100; c += 20) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); g.stroke(); text(g, String(c), L - 6, Y(c) + 4, '#63758b', 11, 'right', false); }
    for (var r = 70; r <= 250; r += 30) text(g, String(r), X(r), B + 16, '#63758b', 11, 'center', false);
    text(g, 'Blood glucose (mg/dL)', (L + R) / 2, B + 36, '#182c46', 12, 'center', true);
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); text(g, 'Insulin release (%)', 0, 0, '#182c46', 12, 'center', true); g.restore();
    g.fillStyle = 'rgba(19,135,91,.10)'; g.fillRect(X(70), T, X(110) - X(70), B - T); text(g, 'normal range', X(90), T + 14, '#13875b', 11, 'center', false);
    g.strokeStyle = '#1f74d6'; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath();
    for (var gl = 70; gl <= 250; gl += 5) { if (gl === 70) g.moveTo(X(gl), Y(insulinOf(gl))); else g.lineTo(X(gl), Y(insulinOf(gl))); } g.stroke(); g.setLineDash([]);
    trials.forEach(function (tr, i) {
      g.fillStyle = tr.thy < 50 ? '#d35400' : '#dc143c'; g.beginPath(); g.arc(X(tr.g0), Y(tr.ins0), 6, 0, Math.PI * 2); g.fill();
      text(g, String(i + 1), X(tr.g0), Y(tr.ins0) - 10, '#002147', 11, 'center', true);
    });
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(v.g0), Y(v.ins0), 8, 0, Math.PI * 2); g.stroke();
  }

  function readings() {
    var v = val();
    $('r1').textContent = f(v.g, 0) + ' mg/dL';
    $('r2').textContent = f(v.ins, 0) + ' %';
    $('phase').textContent = v.g > SET + 5 ? 'Insulin ↑ → glucose ↓' : 'Set point reached, insulin low';
    $('state').textContent = stateOf(v);
    $('equation').textContent = 'Glucose ' + f(v.g, 0) + ' mg/dL (set point ' + SET + ') → insulin ' + f(v.ins, 0) + '% → cells take up glucose → glucose falls';
    return v;
  }
  function update() {
    var v = val();
    $('xout').textContent = v.g0 + ' mg/dL'; $('yout').textContent = v.io + ' µg/day';
    $('ix').value = v.g0; $('iy').value = v.io; $('ixout').textContent = v.g0 + ' mg/dL'; $('iyout').textContent = v.io + ' µg/day';
    $('r3').textContent = f(v.thy, 0) + ' % of normal';
    $('r4').textContent = v.hr + ' beats/min';
    $('caption').textContent = 'Ductless glands → blood → target organs. Highlighted: ' + $('focus').options[$('focus').selectedIndex].textContent;
    readings();
    var ins = {
      pancreas: 'The <strong>pancreas</strong> senses blood sugar. At ' + v.g0 + ' mg/dL it releases about <strong>' + f(v.ins0, 0) + '% insulin</strong>; insulin makes cells and the liver take up glucose, so sugar returns to normal in about ' + f(v.t, 0) + ' min. As sugar falls, insulin release falls too: a <strong>feedback mechanism</strong>. If insulin is not secreted in proper amounts, sugar stays high: <strong>diabetes</strong>.',
      thyroid: 'The <strong>thyroid</strong> needs <strong>iodine</strong> to make thyroxine, which regulates carbohydrate, protein and fat metabolism. With ' + v.io + ' µg/day it makes ' + f(v.thy, 0) + '% of normal thyroxine. ' + (v.thy < 50 ? 'This is too little: the gland swells into a <strong>goitre</strong> (swollen neck). Iodised salt prevents this.' : 'Iodised salt in the diet supplies enough iodine.'),
      adrenal: 'The <strong>adrenal glands</strong> (on the kidneys) secrete <strong>adrenaline</strong> straight into the blood in danger. ' + (v.stress ? 'Now the heart beats faster (' + v.hr + ' beats/min), breathing quickens, and blood is diverted from the digestive system and skin to the skeletal muscles: the body is ready to fight or run.' : 'Tick "Danger / fear" to see its fight-or-flight effect on the heart.'),
      pituitary: 'The <strong>pituitary</strong> secretes <strong>growth hormone</strong>, which regulates growth and development of the body. Too little in childhood causes <strong>dwarfism</strong>; too much causes <strong>gigantism</strong>.',
      hypothalamus: 'The <strong>hypothalamus</strong> releases <strong>releasing hormones</strong> that stimulate the pituitary to secrete its hormones (e.g. growth hormone releasing factor). It links the nervous system with the endocrine system.',
      gonads: 'At puberty, <strong>testes</strong> secrete <strong>testosterone</strong> and <strong>ovaries</strong> secrete <strong>oestrogen</strong>, causing changes such as facial hair, voice change and development of the reproductive organs.'
    }[v.focus];
    $('insight').innerHTML = ins + ' Hormones act more slowly but reach every cell through the blood, unlike nerve impulses that reach only the cells their nerves end on.';
    if (reduce) drawModel(v, 0);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    var dm = dt * 10;                                   // 1 s real = 10 min of body time
    Gnow = Math.max(SET, Gnow - K * (Gnow - SET) * dm);
    simMin += dm;
    var v = readings();
    if (!$('explore').hidden) drawModel(v, dt);
    requestAnimationFrame(frame);
  }
  function resetGlucose() { Gnow = +$('x').value; }

  ['x', 'y', 'stress', 'focus'].forEach(function (id) {
    $(id).addEventListener('input', function () { if (id === 'x') resetGlucose(); update(); });
    $(id).addEventListener('change', update);
  });
  $('ix').addEventListener('input', function () { $('x').value = this.value; resetGlucose(); update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  var trials = [];
  function outcome(t) {
    var s = t.g0 > 180 ? 'High sugar, much insulin' : t.g0 <= SET + 5 ? 'Normal, little insulin' : 'Insulin lowers sugar';
    return t.thy < 50 ? s + '; goitre risk' : s;
  }
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.g0, t.io, f(t.ins0, 0), f(t.t, 0), f(t.thy, 0), outcome(t)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: insulin ' + f(v.ins0, 0) + '% at ' + v.g0 + ' mg/dL.';
    var a = trials.filter(function (t) { return t.g0 === 100; }).pop(), c = trials.filter(function (t) { return t.g0 === 200; }).pop();
    if (a && c) {
      msg = 'At 100 → 200 mg/dL, insulin went from ' + f(a.ins0, 0) + '% to ' + f(c.ins0, 0) + '%. ' +
        (pick ? (pick.value === 'more' ? 'Correct: more sugar triggers more insulin, which brings sugar back down (feedback).' : 'Check your prediction: higher sugar makes the pancreas release more insulin.') : 'Now choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += v.g0 === p.g0 ? ' Same glucose as last trial, so insulin is unchanged.' : ' Compared with the last trial, glucose ' + (v.g0 > p.g0 ? 'rose' : 'fell') + ' and insulin ' + (v.ins0 > p.ins0 ? 'rose' : v.ins0 < p.ins0 ? 'fell' : 'stayed the same') + '.';
      if (v.thy < 50 && p.thy >= 50) msg += ' Low iodine: thyroxine is below half, so goitre may develop.';
    }
    if (!pick && !(a && c)) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  resetGlucose(); update();
  if (reduce) drawModel(val(), 0); else requestAnimationFrame(frame);
})();
