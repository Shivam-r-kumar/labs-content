(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TRAITS = {
    h: { key: 'h', L: 'T', dom: 'Tall', rec: 'Dwarf', name: 'plant height' },
    f: { key: 'f', L: 'V', dom: 'Violet', rec: 'White', name: 'flower colour' },
    s: { key: 's', L: 'R', dom: 'Round', rec: 'Wrinkled', name: 'seed shape' },
    c: { key: 'c', L: 'Y', dom: 'Yellow', rec: 'Green', name: 'seed colour' }
  };
  var DOMC = '#1f74d6', RECC = '#dc143c';
  function gstr(n, L) { var l = L.toLowerCase(); return n === 2 ? L + L : n === 1 ? L + l : l + l; }
  function gametes(n) { return n === 2 ? [1, 1] : n === 1 ? [1, 0] : [0, 0]; } // 1 = dominant allele
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function ratio(arr) { var g = arr.reduce(gcd, 0) || 1; return arr.map(function (x) { return x / g; }); }

  function expected(p1, p2) {
    var g1 = gametes(p1), g2 = gametes(p2), c = [0, 0, 0]; // boxes giving tt, Tt, TT
    g1.forEach(function (a) { g2.forEach(function (b) { c[a + b]++; }); });
    return { g1: g1, g2: g2, geno: c };
  }
  function grow(p1, p2, n) { // random fertilisation: each parent passes one of its two alleles at random
    var g1 = gametes(p1), g2 = gametes(p2), out = [];
    for (var i = 0; i < n; i++) out.push(g1[Math.random() < 0.5 ? 0 : 1] + g2[Math.random() < 0.5 ? 0 : 1]);
    return out;
  }
  function fmtGeno(e, L) {
    var labels = [gstr(2, L), gstr(1, L), gstr(0, L)], r = ratio([e.geno[2], e.geno[1], e.geno[0]]), parts = [];
    r.forEach(function (x, i) { if (x) parts.push(x + ' ' + labels[i]); });
    return parts.length === 1 ? 'All ' + parts[0].split(' ')[1] : parts.join(' : ');
  }
  function fmtPheno(e, T) {
    var d = e.geno[1] + e.geno[2], r = e.geno[0];
    if (!r) return 'All ' + T.dom.toLowerCase();
    if (!d) return 'All ' + T.rec.toLowerCase();
    var q = ratio([d, r]); return q[0] + ' ' + T.dom.toLowerCase() + ' : ' + q[1] + ' ' + T.rec.toLowerCase();
  }
  function genName(p1, p2) {
    if ((p1 === 2 && p2 === 0) || (p1 === 0 && p2 === 2)) return 'Parents (P) → F1';
    if (p1 === 1 && p2 === 1) return 'F1 × F1 → F2';
    if ((p1 === 1 && p2 === 0) || (p1 === 0 && p2 === 1)) return 'Test cross';
    if (p1 === 1 || p2 === 1) return 'Hybrid × pure dominant';
    return 'Pure-breeding line';
  }

  var batch = [], batchKey = '', anim = 1, last = 0;
  function val() { return { T: TRAITS[$('trait').value], p1: +$('p1').value, p2: +$('p2').value, n: +$('y').value }; }
  function regrow(v) { batch = grow(v.p1, v.p2, v.n); batchKey = v.p1 + '|' + v.p2 + '|' + v.n; anim = reduce ? 1 : 0; }

  function resize(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width < 1 || r.height < 1) return null;
    var w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function plant(g, x, y, s, dom, T) { // small icon showing the phenotype
    var k = T.key;
    if (k === 'h') {
      var hh = dom ? s * 1.6 : s * 0.7;
      g.strokeStyle = '#13875b'; g.lineWidth = Math.max(1, s * 0.15); g.beginPath(); g.moveTo(x, y + s * 0.8); g.lineTo(x, y + s * 0.8 - hh); g.stroke();
      g.fillStyle = '#2fa36b'; g.beginPath(); g.ellipse(x, y + s * 0.8 - hh, s * 0.35, s * 0.2, 0, 0, Math.PI * 2); g.fill();
    } else if (k === 'f') {
      g.fillStyle = dom ? '#7b3fb5' : '#ffffff'; g.strokeStyle = '#7d6a90'; g.lineWidth = 1;
      for (var j = 0; j < 5; j++) { var a = j * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.3, y + Math.sin(a) * s * 0.3, s * 0.28, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(x, y, s * 0.15, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = k === 'c' ? (dom ? '#f2c618' : '#6aaa3a') : '#d9c27a'; g.strokeStyle = '#7a6a30'; g.lineWidth = 1; g.beginPath();
      if (k === 's' && !dom) { for (var i = 0; i <= 24; i++) { var t = i / 24 * Math.PI * 2, r = s * 0.4 * (1 + 0.14 * Math.sin(t * 6)); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.closePath(); }
      else g.arc(x, y, s * 0.42, 0, Math.PI * 2);
      g.fill(); g.stroke();
    }
  }

  function drawModel(v) {
    var C = resize($('model')); if (!C) return;
    var g = C.g, w = C.w, h = C.h, T = v.T, e = expected(v.p1, v.p2), up = T.L, lo = up.toLowerCase();
    g.clearRect(0, 0, w, h);
    var top = 16, wide = w > 620;
    var sq = Math.max(80, Math.min(wide ? w * 0.4 : w * 0.66, h * (wide ? 0.6 : 0.4))), cell = sq / 2;
    var ox = wide ? 40 + cell * 0.5 : (w - sq) / 2 + 20, oy = top + 66;
    g.textAlign = 'center'; g.fillStyle = '#002147'; g.font = '700 13px system-ui';
    g.fillText('Parent 1: ' + gstr(v.p1, up) + ' (' + (v.p1 ? T.dom : T.rec) + ')', ox + sq / 2, top + 10);
    g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.fillText('gametes carry ONE allele each', ox + sq / 2, top + 26);
    g.save(); g.translate(ox - 48, oy + sq / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#002147'; g.font = '700 13px system-ui';
    g.fillText('Parent 2: ' + gstr(v.p2, up) + ' (' + (v.p2 ? T.dom : T.rec) + ')', 0, 0); g.restore();
    var br = Math.max(10, cell * 0.15);
    function bubble(x, y, d) {
      g.fillStyle = d ? '#e3eefb' : '#fde7ec'; g.strokeStyle = d ? DOMC : RECC; g.lineWidth = 2; g.beginPath(); g.arc(x, y, br, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = d ? DOMC : RECC; g.font = '800 ' + Math.round(br * 1.1) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d ? up : lo, x, y + 1); g.textBaseline = 'alphabetic';
    }
    for (var i = 0; i < 2; i++) { bubble(ox + cell * (i + 0.5), oy - br - 6, e.g1[i]); bubble(ox - br - 6, oy + cell * (i + 0.5), e.g2[i]); }
    var fill = Math.min(1, anim * 2);
    for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
      var n = e.g1[c] + e.g2[r], x = ox + c * cell, y = oy + r * cell;
      g.fillStyle = n ? '#f2f7fd' : '#fff3f5'; g.strokeStyle = '#9fb3c8'; g.lineWidth = 1.5; g.fillRect(x, y, cell, cell); g.strokeRect(x, y, cell, cell);
      if (fill < (r * 2 + c + 1) / 4) continue;
      g.fillStyle = n ? DOMC : RECC; g.font = '800 ' + Math.round(Math.max(13, cell * 0.18)) + 'px system-ui'; g.textAlign = 'center';
      g.fillText(gstr(n, up), x + cell / 2, y + cell * 0.3);
      plant(g, x + cell / 2, y + cell * 0.64, Math.max(8, cell * 0.2), n > 0, T);
    }
    g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.textAlign = 'center';
    g.fillText('Each box = 1/4 (25 %) chance', ox + sq / 2, oy + sq + 16);
    var fx, fy, fw, fh;
    if (wide) { fx = ox + sq + 34; fy = top + 110; fw = w - fx - 16; fh = h - fy - 44; }
    else { fx = 16; fy = oy + sq + 44; fw = w - 32; fh = h - fy - 36; }
    if (fw < 40 || fh < 30 || !batch.length) return;
    g.fillStyle = '#002147'; g.font = '700 12px system-ui'; g.textAlign = 'left';
    g.fillText('Offspring grown: ' + batch.length, fx, fy - 8);
    var cols = Math.max(1, Math.ceil(Math.sqrt(batch.length * fw / fh))), rows = Math.ceil(batch.length / cols), s = Math.min(fw / cols, fh / rows);
    var shown = Math.floor(batch.length * anim), dc = 0;
    for (var q = 0; q < shown; q++) {
      var d = batch[q] > 0; if (d) dc++;
      plant(g, fx + (q % cols + 0.5) * s, fy + (Math.floor(q / cols) + 0.5) * s, s * 0.5, d, T);
    }
    g.font = '700 12px system-ui'; g.fillStyle = DOMC; g.fillText(T.dom + ': ' + dc, fx, h - 14);
    g.fillStyle = RECC; g.fillText(T.rec + ': ' + (shown - dc), fx + Math.min(150, fw / 2), h - 14);
  }

  var trials = [];
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var L = 52, R = w - 18, Tp = 34, B = h - 56, Y = function (p) { return B - p / 100 * (B - Tp); };
    g.strokeStyle = '#dce4ee'; g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.lineWidth = 1;
    for (var p = 0; p <= 100; p += 25) { g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(R, Y(p)); g.stroke(); g.textAlign = 'right'; g.fillText(p + '%', L - 6, Y(p) + 4); }
    g.save(); g.translate(14, (Tp + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('% dwarf offspring', 0, 0); g.restore();
    g.fillStyle = '#182c46'; g.textAlign = 'center'; g.font = '600 12px system-ui'; g.fillText('Recorded trials (cross, number of offspring)', (L + R) / 2, h - 10);
    if (!trials.length) { g.fillStyle = '#63758b'; g.fillText('Record a trial to plot observed vs expected % dwarf', (L + R) / 2, (Tp + B) / 2); return; }
    var bw = (R - L) / 8;
    trials.forEach(function (t, i) {
      var x = L + i * bw + bw * 0.2, ww = bw * 0.6;
      g.fillStyle = RECC; g.fillRect(x, Y(t.obs), ww, B - Y(t.obs));
      g.strokeStyle = '#002147'; g.lineWidth = 2.5; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(x - 4, Y(t.exp)); g.lineTo(x + ww + 4, Y(t.exp)); g.stroke(); g.setLineDash([]);
      g.textAlign = 'center'; g.fillStyle = '#002147'; g.font = '700 11px system-ui'; g.fillText(f(t.obs, 0) + '%', x + ww / 2, Y(t.obs) - 6);
      g.fillStyle = '#63758b'; g.font = '10px system-ui'; g.fillText(t.cross, x + ww / 2, B + 14); g.fillText('n=' + t.n, x + ww / 2, B + 27);
    });
    g.textAlign = 'right'; g.fillStyle = '#002147'; g.font = '11px system-ui'; g.fillText('dashed line = expected from Punnett square', R, Tp - 14);
  }

  function update(newBatch) {
    var v = val(), T = v.T, e = expected(v.p1, v.p2), up = T.L, lo = up.toLowerCase();
    if (newBatch === true || v.p1 + '|' + v.p2 + '|' + v.n !== batchKey) regrow(v);
    $('yout').textContent = v.n + ' plants';
    var gc = [0, 0, 0]; batch.forEach(function (x) { gc[x]++; });
    var dObs = gc[1] + gc[2], rObs = gc[0];
    var gl = function (arr) { return arr[0] === arr[1] ? (arr[0] ? up : lo) + ' only' : up + ' and ' + lo; };
    $('r1').textContent = gl(e.g1) + ' | ' + gl(e.g2);
    $('r2').textContent = fmtGeno(e, up);
    $('r3').textContent = fmtPheno(e, T);
    $('r4').textContent = gc[2] + ' ' + gstr(2, up) + ', ' + gc[1] + ' ' + gstr(1, up) + ', ' + gc[0] + ' ' + gstr(0, up);
    $('r5').textContent = rObs ? f(dObs / rObs, 2) + ' : 1' : dObs + ' : 0';
    $('state').textContent = genName(v.p1, v.p2);
    var a1 = e.g1.filter(function (a) { return !a; }).length / 2, a2 = e.g2.filter(function (a) { return !a; }).length / 2;
    $('equation').textContent = 'P(' + gstr(0, up) + ') = P(' + lo + ' from P1) × P(' + lo + ' from P2) = ' + f(a1, 2) + ' × ' + f(a2, 2) + ' = ' + f(a1 * a2, 2) + ' → expect ' + f(a1 * a2 * v.n, 0) + ' ' + T.rec.toLowerCase() + ' of ' + v.n;
    $('caption').textContent = gstr(v.p1, up) + ' × ' + gstr(v.p2, up) + ' → ' + fmtPheno(e, T);
    var ins;
    if (e.geno[1] === 4) ins = 'Every offspring is <strong>' + gstr(1, up) + '</strong> and looks ' + T.dom.toLowerCase() + '. The ' + T.rec.toLowerCase() + ' trait has not been lost: allele ' + lo + ' is present but hidden by the <strong>dominant</strong> allele ' + up + '. Press "Self-cross the F1" to see it reappear in F2.';
    else if (v.p1 === 1 && v.p2 === 1) ins = 'Each hybrid parent makes ' + up + ' and ' + lo + ' gametes in equal numbers. Random fusion gives <strong>1 ' + gstr(2, up) + ' : 2 ' + gstr(1, up) + ' : 1 ' + gstr(0, up) + '</strong>, so the phenotypes are <strong>3 ' + T.dom.toLowerCase() + ' : 1 ' + T.rec.toLowerCase() + '</strong>. This batch gave ' + dObs + ' : ' + rObs + (v.n < 40 ? '; with few offspring, chance makes the ratio wobble.' : ', close to 3 : 1 because the sample is large.');
    else if (e.geno[0] === 2) ins = 'This <strong>test cross</strong> with ' + gstr(0, up) + ' reveals a hidden recessive allele: about half the offspring are ' + T.rec.toLowerCase() + ' (1 : 1). A pure ' + gstr(2, up) + ' parent would give none.';
    else if (e.geno[0] === 4) ins = 'Both parents carry only ' + lo + ', so all offspring are ' + T.rec.toLowerCase() + '. A recessive trait shows only when <strong>both copies</strong> are recessive.';
    else ins = 'Every offspring receives at least one ' + up + ' allele, so all are ' + T.dom.toLowerCase() + '. A single copy of a dominant allele is enough for the trait to be expressed.';
    $('insight').innerHTML = ins + ' Each parent contributes <strong>equally</strong>: one copy of the gene for ' + T.name + '.';
    if (reduce || anim >= 1) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (anim < 1) { anim = Math.min(1, anim + dt / 1.6); if (!$('explore').hidden) drawModel(val()); }
    requestAnimationFrame(frame);
  }

  ['trait', 'p1', 'p2', 'y'].forEach(function (id) { $(id).addEventListener('input', function () { update(); }); $(id).addEventListener('change', function () { update(); }); });
  $('regrow').addEventListener('click', function () { update(true); });
  $('f1').addEventListener('click', function () { $('p1').value = '1'; $('p2').value = '1'; update(true); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      anim = 1; update();
    });
  });

  function iupd() { $('iyout').textContent = $('iy').value + ' plants'; }
  ['ip1', 'ip2', 'iy'].forEach(function (id) { $(id).addEventListener('input', iupd); $(id).addEventListener('change', iupd); });
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) { var tr = body.insertRow(); [i + 1, t.cross, t.n, t.d, t.r, f(t.obs, 1), f(t.exp, 0)].forEach(function (c) { tr.insertCell().textContent = String(c); }); });
  }
  $('record').addEventListener('click', function () {
    var p1 = +$('ip1').value, p2 = +$('ip2').value, n = +$('iy').value;
    var kids = grow(p1, p2, n), r = kids.filter(function (x) { return x === 0; }).length, e = expected(p1, p2);
    var t = { cross: gstr(p1, 'T') + '×' + gstr(p2, 'T'), n: n, d: n - r, r: r, obs: r / n * 100, exp: e.geno[0] / 4 * 100 };
    trials.push(t); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Trial: ' + t.d + ' tall, ' + t.r + ' dwarf (' + f(t.obs, 1) + '% dwarf; expected ' + f(t.exp, 0) + '%).';
    var ff = trials.filter(function (x) { return x.cross === 'Tt×Tt'; });
    if (ff.length >= 2) {
      var sm = ff.reduce(function (a, b) { return a.n <= b.n ? a : b; }), lg = ff.reduce(function (a, b) { return a.n >= b.n ? a : b; });
      if (sm.n !== lg.n) msg += ' Tt×Tt with ' + sm.n + ' plants was ' + f(Math.abs(sm.obs - 25), 1) + ' points from 25%; with ' + lg.n + ' it was ' + f(Math.abs(lg.obs - 25), 1) + ' points away. Larger samples usually land closer to the expected ratio.';
    }
    if (pick && t.cross === 'Tt×Tt') msg += pick.value === '25' ? ' Your prediction (one quarter) matches Mendel’s 3 : 1 ratio.' : ' Compare with your prediction: about one quarter are dwarf (tt).';
    else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { anim = 1; update(); });
  iupd(); render(); update();
  if (!reduce) requestAnimationFrame(frame);
})();
