(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COND = {
    air: { tube: 'A', name: 'Air + water', o2: true, h2o: true, salt: false },
    oil: { tube: 'B', name: 'Boiled water + oil', o2: false, h2o: true, salt: false },
    dry: { tube: 'C', name: 'Dry air (CaCl₂)', o2: true, h2o: false, salt: false },
    salt: { tube: 'D', name: 'Air + salt water', o2: true, h2o: true, salt: true }
  };
  var PROT = { none: 'Bare iron', paint: 'Paint/grease', zinc: 'Galvanised', chrome: 'Chrome-plated', steel: 'Stainless steel' };
  var K = 0.045; // per day, bare iron in tap water + air at 100% humidity (illustrative rate)

  function model(c, p, days, hum, scratch) {
    var C = COND[c], reach = C.o2 && C.h2o;
    var k = reach ? K * (0.45 + 0.55 * hum / 100) * (C.salt ? 2.6 : 1) : 0;
    var f = 1, corroding = 'Iron (Fe)';
    if (p === 'paint' || p === 'chrome') { f = scratch ? 0.22 : 0; }
    else if (p === 'zinc') { f = 0; corroding = reach ? 'Zinc coat (Zn) — iron protected' : 'None'; }
    else if (p === 'steel') { f = 0.015; }
    var rust = 100 * (1 - Math.exp(-k * f * days));
    var zincLoss = p === 'zinc' ? 100 * (1 - Math.exp(-k * 0.25 * days * (scratch ? 1.6 : 1))) : 0;
    if (p !== 'zinc' && rust < 0.5) corroding = 'None (no visible rust)';
    var obs;
    if (p === 'zinc') obs = zincLoss > 3 ? 'Dull white ZnO; iron shiny' : 'Nail stays grey, no rust';
    else if (rust < 0.5) obs = 'Nail stays shiny';
    else if (rust < 10) obs = 'Few reddish-brown spots';
    else if (rust < 40) obs = 'Reddish-brown rust patches';
    else obs = 'Heavy flaky rust';
    return { c: c, p: p, days: days, hum: hum, scratch: scratch, C: C, reach: reach, k: k, f: f, rust: rust, zincLoss: zincLoss, corroding: corroding, obs: obs };
  }
  function val() { return model($('cond').value, $('prot').value, +$('x').value, +$('y').value, $('scratch').checked); }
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
  function lead(g, x1, y1, x2, y2, s, align) {
    g.strokeStyle = '#63758b'; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    text(g, s, x2 + (align === 'left' ? 4 : -4), y2 + 4, '#182c46', 12, align === 'left' ? 'left' : 'right');
  }
  function rnd(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  var t = 0, last = 0;
  function drawModel(v) {
    var R = resize($('model')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var cx = w * 0.45, tw = Math.min(110, w * 0.2), top = h * 0.14, bot = h * 0.88, x0 = cx - tw / 2;
    var liq = v.c === 'dry' ? bot - (bot - top) * 0.12 : top + (bot - top) * 0.55;
    // tube body
    g.save(); g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot - tw / 2); g.arc(cx, bot - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(x0 + tw, top); g.closePath(); g.clip();
    g.fillStyle = '#f4f8fc'; g.fillRect(x0, top, tw, bot - top);
    if (v.c === 'dry') { // anhydrous CaCl2 granules + cotton plug
      for (var i = 0; i < 60; i++) { g.fillStyle = '#ffffff'; g.strokeStyle = '#b8c4d2'; g.beginPath(); g.arc(x0 + rnd(i) * tw, bot - rnd(i + 99) * (bot - liq), 4, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = '#eceff3'; g.fillRect(x0, liq - 12, tw, 12);
    } else {
      g.fillStyle = v.c === 'salt' ? '#cfe4f5' : '#d6ebfb'; g.fillRect(x0, liq, tw, bot - liq);
      if (v.c === 'oil') { g.fillStyle = '#f3d36b'; g.fillRect(x0, liq - 14, tw, 14); }
    }
    g.restore();
    g.strokeStyle = '#7d8fa5'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, top - 8); g.lineTo(x0, bot - tw / 2); g.arc(cx, bot - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(x0 + tw, top - 8); g.stroke();
    if (v.c !== 'air' && v.c !== 'salt') { g.fillStyle = '#b07a46'; g.fillRect(x0 - 4, top - 22, tw + 8, 22); }

    // molecules
    var airTop = top + 4, airBot = (v.c === 'oil' ? liq - 14 : v.c === 'dry' ? liq - 12 : liq);
    var nO2 = v.C.o2 ? 9 : 0, nVap = v.C.h2o && v.c !== 'oil' ? Math.round(v.hum / 12) : 0;
    for (i = 0; i < nO2; i++) {
      var mx = x0 + 8 + ((rnd(i) * tw + t * 14 * (rnd(i + 5) - .5)) % (tw - 16) + (tw - 16)) % (tw - 16);
      var my = airTop + 6 + ((rnd(i + 20) * (airBot - airTop) + t * 9) % Math.max(1, airBot - airTop - 12));
      g.fillStyle = '#d0312d'; g.beginPath(); g.arc(mx - 3, my, 3.2, 0, 7); g.arc(mx + 3, my, 3.2, 0, 7); g.fill();
    }
    for (i = 0; i < nVap + (v.C.h2o && v.c !== 'dry' ? 10 : 0); i++) {
      var inLiq = i >= nVap, ya = inLiq ? liq + 6 : airTop + 6, yb = inLiq ? bot - tw * 0.4 : airBot - 6;
      mx = x0 + 6 + ((rnd(i + 40) * tw + t * 10 * (rnd(i + 7) - .5)) % (tw - 12) + (tw - 12)) % (tw - 12);
      my = ya + ((rnd(i + 60) * (yb - ya) + t * 6) % Math.max(1, yb - ya));
      g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(mx, my, 2.8, 0, 7); g.fill();
    }

    // nail
    var nw = Math.max(9, tw * 0.13), nt = top + (bot - top) * 0.1, nb = bot - tw * 0.35;
    var base = { none: '#8d96a3', paint: '#2a6fbf', zinc: '#b9c4cc', chrome: '#dfe6ee', steel: '#c5ccd4' }[v.p];
    g.fillStyle = base; g.fillRect(cx - nw / 2, nt, nw, nb - nt - 10);
    g.beginPath(); g.moveTo(cx - nw / 2, nb - 10); g.lineTo(cx, nb + 6); g.lineTo(cx + nw / 2, nb - 10); g.fill();
    g.fillRect(cx - nw * 1.3, nt - 6, nw * 2.6, 7);
    if (v.p === 'chrome' || v.p === 'steel') { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx - nw / 2 + 2, nt + 4, 2, nb - nt - 20); }
    var sy0 = nt + (nb - nt) * 0.45, sy1 = sy0 + (nb - nt) * 0.12;
    if (v.scratch && v.p !== 'none' && v.p !== 'steel') { g.fillStyle = '#8d96a3'; g.fillRect(cx - nw / 2, sy0, nw, sy1 - sy0); }
    // rust spots
    var n = Math.round(v.rust / 100 * 70);
    for (i = 0; i < n; i++) {
      var ry = v.f < 1 && v.p !== 'steel' ? sy0 + rnd(i + 200) * (sy1 - sy0) : nt + rnd(i + 200) * (nb - nt - 10);
      g.fillStyle = i % 3 ? '#a0451c' : '#7a3211'; g.beginPath(); g.ellipse(cx - nw / 2 + rnd(i + 300) * nw, ry, 2 + rnd(i) * 3, 1.5 + rnd(i + 1) * 2, 0, 0, 7); g.fill();
    }
    if (v.p === 'zinc') { n = Math.round(v.zincLoss / 100 * 40); for (i = 0; i < n; i++) { g.fillStyle = '#f7f7f2'; g.beginPath(); g.arc(cx - nw / 2 + rnd(i + 500) * nw, nt + rnd(i + 600) * (nb - nt - 10), 2, 0, 7); g.fill(); } }

    // labels
    var lx = x0 + tw + 12, rx = Math.min(w - 8, lx + 40);
    text(g, 'Tube ' + v.C.tube + ': ' + v.C.name, cx, top - 30, '#002147', 14, 'center', true);
    if (v.C.o2) lead(g, x0 + tw - 6, airTop + 20, rx, airTop + 18, 'O₂ (air)', 'left');
    if (v.c === 'oil') { lead(g, x0 + tw - 4, liq - 7, rx, liq - 20, 'Oil layer: keeps air out', 'left'); lead(g, x0 + tw - 4, liq + 20, rx, liq + 14, 'Boiled water (no dissolved air)', 'left'); }
    else if (v.c === 'dry') lead(g, x0 + tw - 4, liq + 10, rx, liq - 4, 'Anhydrous CaCl₂ absorbs moisture', 'left');
    else lead(g, x0 + tw - 4, liq + 20, rx, liq + 14, v.c === 'salt' ? 'Salt water (H₂O + NaCl)' : 'Water (H₂O)', 'left');
    if (v.c !== 'air' && v.c !== 'salt') lead(g, x0 + tw + 4, top - 12, rx, top - 4, 'Stopper', 'left');
    var lx2 = Math.max(70, x0 - 14);
    lead(g, cx - nw / 2, nt + (nb - nt) * 0.25, lx2, nt + (nb - nt) * 0.2, PROT[v.p] + ' nail', 'right');
    if (v.rust >= 0.5) lead(g, cx - nw / 2, v.f < 1 && v.p !== 'steel' ? (sy0 + sy1) / 2 : nt + (nb - nt) * 0.6, lx2, nt + (nb - nt) * 0.62, 'Rust Fe₂O₃·xH₂O', 'right');
    if (v.p === 'zinc' && v.zincLoss > 3) lead(g, cx - nw / 2, nt + (nb - nt) * 0.7, lx2, nt + (nb - nt) * 0.8, 'ZnO (zinc corrodes)', 'right');
    // legend
    g.fillStyle = '#d0312d'; g.beginPath(); g.arc(16, h - 34, 3, 0, 7); g.arc(22, h - 34, 3, 0, 7); g.fill(); text(g, 'O₂', 30, h - 30, '#182c46', 12, 'left');
    g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(19, h - 16, 3, 0, 7); g.fill(); text(g, 'H₂O', 30, h - 12, '#182c46', 12, 'left');
    text(g, 'Day ' + v.days, w - 12, h - 14, '#dc143c', 15, 'right', true);
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var L = 46, B = h - 56, T = 40, Rr = w - 16;
    text(g, 'Rust formed on the nail (%)', w / 2, 24, '#002147', 14, 'center', true);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var p = 0; p <= 100; p += 25) { var y = B - (B - T) * p / 100; g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); text(g, p + '', L - 6, y + 4, '#63758b', 11, 'right'); }
    if (!trials.length) { text(g, 'Record trials to compare them here', w / 2, h / 2, '#63758b', 13); return; }
    var bw = (Rr - L) / trials.length;
    trials.forEach(function (tr, i) {
      var bh = (B - T) * tr.rust / 100, x = L + i * bw + bw * 0.18;
      g.fillStyle = tr.rust < 0.5 ? '#9fb3c8' : '#a0451c'; g.fillRect(x, B - bh, bw * 0.64, Math.max(1, bh));
      text(g, fx(tr.rust, 1), x + bw * 0.32, B - bh - 5, '#182c46', 11);
      text(g, tr.C.tube + ' · ' + tr.days + 'd', x + bw * 0.32, B + 16, '#002147', 11, 'center', true);
      text(g, PROT[tr.p].split(' ')[0], x + bw * 0.32, B + 32, '#63758b', 10);
    });
  }

  function update() {
    var v = val();
    $('xout').textContent = v.days + (v.days === 1 ? ' day' : ' days');
    $('yout').textContent = v.hum + ' %';
    $('ixout').textContent = $('ix').value + ' days';
    $('r1').textContent = fx(v.rust, 1) + ' %';
    $('r2').textContent = (v.C.o2 ? 'O₂ yes' : 'O₂ no') + ' · ' + (v.C.h2o ? 'H₂O yes' : 'H₂O no');
    $('r3').textContent = v.corroding;
    $('state').textContent = v.obs;
    $('caption').textContent = 'Rate constant k = ' + fx(v.k * v.f, 4) + ' per day';
    var eq;
    if (!v.reach) eq = 'No rusting: iron needs BOTH O₂ and H₂O (' + (v.C.o2 ? 'water' : 'air') + ' missing)';
    else if (v.p === 'zinc') eq = '2Zn + O₂ → 2ZnO (zinc, more reactive, corrodes first) · iron rust = ' + fx(v.rust, 1) + ' %';
    else eq = '4Fe + 3O₂ + 2xH₂O → 2Fe₂O₃·xH₂O · rust = 100(1 − e^(−' + fx(v.k * v.f, 4) + '×' + v.days + ')) = ' + fx(v.rust, 1) + ' %';
    $('equation').textContent = eq;
    var ins;
    if (!v.reach) ins = v.c === 'oil' ? 'Boiling removes dissolved air and the oil layer stops fresh air dissolving, so the nail has water but <strong>no oxygen</strong> — it does not rust.' : 'Anhydrous calcium chloride absorbs moisture, so the nail has air but <strong>no water</strong> — it does not rust.';
    else if (v.p === 'none') ins = 'With both air and water the iron slowly forms reddish-brown hydrated iron(III) oxide, <strong>rust</strong>. ' + (v.c === 'salt' ? 'Salt water speeds rusting — why ships and coastal structures corrode fast.' : 'Higher humidity and longer time give more rust.');
    else if (v.p === 'paint' || v.p === 'chrome') ins = v.scratch ? 'The coating is a <strong>barrier</strong> only: once it is scratched, air and water reach the exposed iron and rust forms there.' : 'Paint, oil/grease and chrome plating keep air and water away from the iron, so no rust forms while the layer is unbroken.';
    else if (v.p === 'zinc') ins = '<strong>Galvanisation</strong> coats iron with zinc. Zinc is more reactive than iron, so it reacts with oxygen instead; the iron stays protected <strong>even if the zinc coating is broken</strong>.';
    else ins = '<strong>Stainless steel</strong> is an alloy of iron with nickel and chromium; it hardly rusts. Alloying changes properties: brass (Cu + Zn) and bronze (Cu + Sn) are harder than copper, solder (Pb + Sn) melts at a low temperature, and 22-carat gold is alloyed with Ag/Cu to make it harder than pure 24-carat gold.';
    $('insight').innerHTML = ins;
    if (reduce || $('explore').hidden) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['cond', 'prot', 'x', 'y', 'scratch'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  function sync() { $('cond').value = $('icond').value; $('prot').value = $('iprot').value; $('x').value = $('ix').value; update(); }
  ['icond', 'iprot', 'ix'].forEach(function (id) { $(id).addEventListener('input', sync); $(id).addEventListener('change', sync); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (q) { q.setAttribute('aria-selected', q === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      if (b.dataset.page === 'investigate') { $('icond').value = $('cond').value; $('iprot').value = $('prot').value; $('ix').value = $('x').value; }
      update(); drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.C.tube + ' (' + tr.C.name + ')', PROT[tr.p], tr.days, fx(tr.rust, 1), tr.obs].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = model($('icond').value, $('iprot').value, +$('ix').value, +$('y').value, $('scratch').checked);
    trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var msg = 'Trial recorded: tube ' + v.C.tube + ', ' + PROT[v.p] + ', ' + v.days + ' days → ' + fx(v.rust, 1) + ' % rust.';
    var bare = function (tb) { return trials.filter(function (q) { return q.C.tube === tb && q.p === 'none' && q.days > 0; }).pop(); };
    var A = bare('A'), Bt = bare('B'), Cc = bare('C'), pick = document.querySelector('input[name=pred]:checked');
    if (A && Bt && Cc) {
      msg = 'Bare nails: A ' + fx(A.rust, 1) + ' %, B ' + fx(Bt.rust, 1) + ' %, C ' + fx(Cc.rust, 1) + ' %. Only A rusts — both air and water are needed. ' +
        (pick ? (pick.value === 'A' ? 'Your prediction was correct.' : 'Your prediction did not match: water alone (B) or air alone (C) is not enough.') : 'Choose a prediction to compare.');
    } else {
      var bareSame = trials.filter(function (q) { return q.c === v.c && q.days === v.days && q.p === 'none'; }).pop();
      if (v.p !== 'none' && bareSame) msg += ' Bare iron under the same conditions: ' + fx(bareSame.rust, 1) + ' % — ' + PROT[v.p] + ' cut rusting by ' + fx(bareSame.rust - v.rust, 1) + ' points.';
      else msg += ' Record bare nails in tubes A, B and C to test your prediction.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); drawModel(val()); });
  update(); drawModel(val());
  if (!reduce) requestAnimationFrame(frame);
})();
