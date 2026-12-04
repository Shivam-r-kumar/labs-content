(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = reduce;
  var RENAL_THRESHOLD = 180; // mg/dL: above this, tubule cannot reabsorb all glucose

  function model(gfr, reab, glu) {
    var filtrate = gfr * 1440 / 1000;            // L/day
    var urine = filtrate * (1 - reab / 100);     // L/day
    var water = filtrate - urine;
    var excessGlu = Math.max(0, glu - RENAL_THRESHOLD);
    var gluUrine = excessGlu * gfr * 1440 / 100 / 1000; // g/day of filtered load above threshold
    var conc = filtrate / Math.max(urine, 0.01) * 0.5; // urea: ~50% reabsorbed
    return { filtrate: filtrate, urine: urine, water: water, gluUrine: gluUrine, conc: conc };
  }
  function fmt(n, d) { return n.toFixed(d); }

  /* ---------- canvas helpers ---------- */
  function setup(cv) {
    var dpr = window.devicePixelRatio || 1, r = cv.getBoundingClientRect();
    var w = Math.max(1, r.width), h = Math.max(1, r.height);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, w: w, h: h };
  }
  function label(c, t, x, y, col, align) {
    c.font = '600 12px system-ui, sans-serif'; c.textAlign = align || 'left';
    c.lineWidth = 3; c.strokeStyle = '#ffffffd0'; c.strokeText(t, x, y);
    c.fillStyle = col || '#182c46'; c.fillText(t, x, y);
  }
  // polyline path utilities
  function pathLen(p) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
  function at(p, f) {
    var L = pathLen(p) * f;
    for (var i = 1; i < p.length; i++) {
      var s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      if (L <= s || i === p.length - 1) { var k = s ? Math.min(1, L / s) : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; }
      L -= s;
    }
    return p[p.length - 1];
  }
  function stroke(c, p, col, w) {
    c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  }

  /* ---------- explore drawing ---------- */
  var t = 0;
  function drawModel() {
    var s = setup($('model')), c = s.c, W = s.w, H = s.h;
    c.clearRect(0, 0, W, H);
    var gfr = +$('gfr').value, reab = +$('reab').value, glu = +$('glu').value, m = model(gfr, reab, glu);
    var narrow = W < 560;
    // Left inset: kidneys, ureters, bladder
    var ix = narrow ? 8 : 14, iw = narrow ? W * 0.30 : W * 0.24, iy = 14;
    var kx = ix + iw * 0.25, ky = iy + 70, kr = Math.max(4, Math.min(iw * 0.2, 34));
    [kx, ix + iw * 0.75].forEach(function (x, i) {
      c.beginPath(); c.ellipse(x, ky, kr * 0.65, kr, 0, 0, Math.PI * 2);
      c.fillStyle = '#b5524d'; c.fill(); c.strokeStyle = '#7d2b28'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(x + (i ? -kr * 0.45 : kr * 0.45), ky, kr * 0.28, 0, Math.PI * 2); c.fillStyle = '#f2d36b'; c.fill();
    });
    var by = ky + kr + 70, bx = ix + iw / 2;
    var fill = Math.min(1, ((t * 0.02 * m.urine) % 40) / 40 + 0.15);
    c.beginPath(); c.ellipse(bx, by, kr * 0.9, kr * 0.7, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#7d2b28'; c.stroke();
    c.save(); c.beginPath(); c.ellipse(bx, by, kr * 0.9, kr * 0.7, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#f4d24a'; c.fillRect(bx - kr, by + kr * 0.7 - kr * 1.4 * fill, kr * 2, kr * 1.4 * fill); c.restore();
    stroke(c, [[kx + kr * 0.3, ky + kr * 0.5], [bx - kr * 0.5, by - kr * 0.5]], '#e0b83a', 3);
    stroke(c, [[ix + iw * 0.75 - kr * 0.3, ky + kr * 0.5], [bx + kr * 0.5, by - kr * 0.5]], '#e0b83a', 3);
    stroke(c, [[bx, by + kr * 0.7], [bx, by + kr * 0.7 + 18]], '#e0b83a', 3);
    label(c, 'Kidneys', bx, iy + 10, '#7d2b28', 'center');
    label(c, 'Ureters', bx, ky + kr + 30, '#8a6d10', 'center');
    label(c, 'Bladder', bx, by + kr * 0.7 + 32, '#8a6d10', 'center');
    label(c, 'Urethra', bx, by + kr * 0.7 + 46, '#63758b', 'center');
    c.setLineDash([4, 4]); c.strokeStyle = '#94a3b8'; c.lineWidth = 1;
    c.strokeRect(ix - 4, iy - 4, iw + 8, by + kr * 0.7 + 56 - iy); c.setLineDash([]);

    // Nephron
    var nx = ix + iw + (narrow ? 14 : 30), nw = W - nx - 14, top = narrow ? 40 : 60, nh = H - top - 30;
    var g = [nx + nw * 0.12, top + nh * 0.16]; // glomerulus centre
    var gr = Math.max(4, Math.min(nw, nh) * 0.09);
    var tube = [
      [g[0] + gr * 1.5, g[1]], [nx + nw * 0.45, g[1] - gr * 0.4], [nx + nw * 0.55, g[1] + gr * 0.8], [nx + nw * 0.4, g[1] + gr * 1.8],
      [nx + nw * 0.42, top + nh * 0.86], [nx + nw * 0.58, top + nh * 0.86], [nx + nw * 0.6, top + nh * 0.35],
      [nx + nw * 0.72, g[1] + gr * 0.6], [nx + nw * 0.86, g[1]], [nx + nw * 0.9, top + nh * 0.98]
    ];
    // capillaries around tubule
    var cap = tube.map(function (p, i) { return [p[0] + (i % 2 ? 10 : -10), p[1] + 8]; });
    stroke(c, cap, '#f3b2b2', 4);
    // afferent / efferent arterioles
    var aff = [[nx, g[1] - gr * 2.2], [g[0] - gr * 0.3, g[1] - gr * 0.6]];
    var eff = [[g[0] + gr * 0.3, g[1] - gr * 0.6], [g[0] + gr * 1.2, g[1] - gr * 2.4]];
    stroke(c, aff, '#c81e3a', 6); stroke(c, eff, '#a01530', 5);
    // Bowman's capsule
    c.beginPath(); c.arc(g[0], g[1], gr * 1.55, -Math.PI * 0.35, Math.PI * 1.35, false);
    c.strokeStyle = '#1f74d6'; c.lineWidth = 4; c.stroke();
    // glomerulus knot
    for (var k = 0; k < 7; k++) {
      var a = k / 7 * Math.PI * 2;
      c.beginPath(); c.arc(g[0] + Math.cos(a) * gr * 0.45, g[1] + Math.sin(a) * gr * 0.45, gr * 0.42, 0, Math.PI * 2);
      c.strokeStyle = '#c81e3a'; c.lineWidth = 3; c.stroke();
    }
    // tubule
    stroke(c, tube, '#1f74d6', 12); stroke(c, tube, '#e7f1fd', 7);

    // particles: filtrate flows along tubule; reabsorbed water leaves toward capillaries
    var n = 26, conc = Math.min(1, 1 - (reab - 95) / 5);
    for (var i = 0; i < n; i++) {
      var f = ((i / n) + t * 0.0016 * (gfr / 125)) % 1;
      var p = at(tube, f);
      var keep = (i * 7919 % 100) / 100; // stable random per particle
      var reabsorbedBy = 0.55 + 0.4 * keep;
      if (keep < reab / 100 && f > reabsorbedBy) continue; // already reabsorbed
      var isGlu = i % 5 === 0;
      if (isGlu && f > 0.3 && glu <= RENAL_THRESHOLD) continue; // glucose reabsorbed in PCT
      c.beginPath(); c.arc(p[0], p[1], isGlu ? 3 : 2.4, 0, Math.PI * 2);
      c.fillStyle = isGlu ? '#16a34a' : (f > 0.7 ? 'rgba(220,170,20,' + (0.5 + conc * 0.5) + ')' : '#5fa8f0'); c.fill();
    }
    // reabsorption arrows (water returning to blood)
    var arrows = Math.round(3 + (reab - 95) * 1.5);
    for (var j = 0; j < arrows; j++) {
      var ff = 0.35 + 0.5 * j / arrows, q = at(tube, ff), ph = ((t * 0.02 + j * 0.3) % 1);
      c.beginPath(); c.arc(q[0] + (j % 2 ? 1 : -1) * (6 + ph * 10), q[1] + 4 + ph * 4, 2, 0, Math.PI * 2);
      c.fillStyle = 'rgba(31,116,214,' + (1 - ph) + ')'; c.fill();
    }
    // blood cells in arteriole (not filtered)
    for (var b = 0; b < 4; b++) {
      var bp = at(aff, ((b / 4) + t * 0.004) % 1);
      c.beginPath(); c.arc(bp[0], bp[1], 3, 0, Math.PI * 2); c.fillStyle = '#7f1022'; c.fill();
    }
    var fs = narrow ? 'center' : 'left';
    label(c, 'Glomerulus', g[0], g[1] + gr * 2.3, '#c81e3a', 'center');
    label(c, "Bowman's capsule", g[0], g[1] + gr * 2.3 + 14, '#1f74d6', 'center');
    label(c, 'Afferent arteriole', aff[0][0] + 4, aff[0][1] - 6, '#c81e3a', fs === 'center' ? 'left' : 'left');
    label(c, 'Tubule (reabsorption)', tube[2][0] + 8, tube[2][1] + 4, '#1f74d6');
    label(c, 'Capillaries', tube[4][0] - 12, tube[4][1] - 30, '#c05a5a', 'right');
    label(c, 'Collecting duct', tube[9][0] - 6, tube[9][1] - 4, '#8a6d10', 'right');
    label(c, '→ ureter', tube[9][0] - 6, tube[9][1] + 12 > H - 4 ? tube[9][1] - 18 : tube[9][1] + 12, '#8a6d10', 'right');
    // legend
    var ly = H - 12, lx = nx;
    [['#5fa8f0', 'filtrate'], ['#16a34a', 'glucose'], ['#dcaa14', 'urine']].forEach(function (e, i) {
      c.beginPath(); c.arc(lx + i * 78, ly - 4, 4, 0, Math.PI * 2); c.fillStyle = e[0]; c.fill();
      label(c, e[1], lx + i * 78 + 8, ly, '#63758b');
    });
  }

  /* ---------- explore UI ---------- */
  function updateExplore() {
    var gfr = +$('gfr').value, reab = +$('reab').value, glu = +$('glu').value, m = model(gfr, reab, glu);
    $('gfrout').textContent = gfr + ' mL/min';
    $('reabout').textContent = fmt(reab, 1) + ' %';
    $('gluout').textContent = glu + ' mg/dL';
    $('r1').textContent = fmt(m.filtrate, 0) + ' L';
    $('r2').textContent = fmt(m.water, 1) + ' L';
    $('r3').textContent = fmt(m.urine, 2) + ' L';
    $('r4').textContent = m.gluUrine > 0 ? fmt(m.gluUrine, 0) + ' g/day' : 'None';
    $('r5').textContent = '×' + fmt(m.conc, 0);
    var state;
    if (m.gluUrine > 0) state = 'Glucose in urine';
    else if (m.urine > 3) state = 'Dilute, excess urine';
    else if (m.urine < 0.8) state = 'Concentrated, scanty urine';
    else if (gfr < 70) state = 'Low filtration';
    else state = 'Healthy balance';
    $('state').textContent = state;
    $('equation').textContent = 'Urine = filtrate − water reabsorbed = ' + fmt(m.filtrate, 0) + ' − ' + fmt(m.water, 1) + ' = ' + fmt(m.urine, 2) + ' L/day';
    $('caption').textContent = 'Blood → glomerulus (filtration) → tubule (reabsorption) → collecting duct → ureter → bladder';
    var ins = 'The glomerulus filters about <strong>' + fmt(m.filtrate, 0) + ' L</strong> a day into Bowman’s capsule: water, glucose, amino acids, salts and urea pass, but blood cells and proteins stay in the blood. ';
    if (m.gluUrine > 0) ins += 'Blood glucose (' + glu + ' mg/dL) is above the kidney threshold (~180 mg/dL), so the tubule cannot reabsorb it all and <strong>glucose appears in urine</strong> — a sign of diabetes. ';
    else ins += 'All the useful glucose is <strong>selectively reabsorbed</strong> in the tubule and returned to the blood capillaries. ';
    if (m.urine > 3) ins += 'With less water reabsorbed, a large volume of <strong>dilute urine</strong> forms — like after drinking a lot of water.';
    else if (m.urine < 0.8) ins += 'Very high water reabsorption makes a small volume of <strong>concentrated urine</strong> — how the body saves water when dehydrated.';
    else ins += 'Reabsorbing about ' + fmt(reab, 1) + '% of the water leaves ~' + fmt(m.urine, 1) + ' L of urine; the amount reabsorbed depends on how much excess water the body has.';
    $('insight').innerHTML = ins;
    if (paused) drawModel();
  }

  /* ---------- investigate ---------- */
  var trials = [];
  function updateInv() {
    $('igfrout').textContent = $('igfr').value + ' mL/min';
    $('ireabout').textContent = fmt(+$('ireab').value, 1) + ' %';
    drawInv();
  }
  function drawInv() {
    var s = setup($('investigation')), c = s.c, W = s.w, H = s.h;
    c.clearRect(0, 0, W, H);
    var cur = model(+$('igfr').value, +$('ireab').value, 100);
    var rows = trials.slice(-6).concat([{ n: 'Now', gfr: +$('igfr').value, reab: +$('ireab').value, m: cur }]);
    var pad = 44, bw = (W - pad - 16) / rows.length, maxU = Math.max(10, Math.ceil(Math.max.apply(null, rows.map(function (r) { return r.m.urine; })) / 2) * 2), chartH = H - 90;
    label(c, 'Urine output (L/day) for each trial', pad, 24, '#002147');
    c.strokeStyle = '#dce4ee'; c.lineWidth = 1;
    for (var v = 0; v <= maxU; v += 2) {
      var y = 40 + chartH * (1 - v / maxU);
      c.beginPath(); c.moveTo(pad, y); c.lineTo(W - 10, y); c.stroke();
      label(c, String(v), pad - 6, y + 4, '#63758b', 'right');
    }
    rows.forEach(function (r, i) {
      var u = Math.min(maxU, r.m.urine), hgt = chartH * u / maxU, x = pad + i * bw + bw * 0.18;
      c.fillStyle = r.n === 'Now' ? '#ffc20e' : '#1f74d6';
      c.fillRect(x, 40 + chartH - hgt, bw * 0.64, hgt);
      label(c, fmt(r.m.urine, 2), x + bw * 0.32, 34 + chartH - hgt, '#002147', 'center');
      label(c, r.n === 'Now' ? 'Now' : 'T' + r.n, x + bw * 0.32, 56 + chartH, '#182c46', 'center');
      label(c, r.reab.toFixed(1) + '%', x + bw * 0.32, 70 + chartH, '#63758b', 'center');
    });
  }
  function renderTable() {
    var tb = $('trials');
    if (!trials.length) { tb.innerHTML = '<tr><td colspan="5">No readings yet</td></tr>'; return; }
    tb.innerHTML = trials.map(function (r) {
      return '<tr><td>' + r.n + '</td><td>' + r.gfr + '</td><td>' + r.reab.toFixed(1) + '</td><td>' + fmt(r.m.filtrate, 0) + '</td><td>' + fmt(r.m.urine, 2) + '</td></tr>';
    }).join('');
  }
  function feedback() {
    var pred = document.querySelector('input[name=pred]:checked');
    var a = trials.filter(function (r) { return Math.abs(r.reab - 99) < 0.05; })[0];
    var b = trials.filter(function (r) { return Math.abs(r.reab - 97) < 0.05 && a && r.gfr === a.gfr; })[0];
    if (a && b) {
      var ratio = b.m.urine / a.m.urine;
      var msg = 'Urine went from ' + fmt(a.m.urine, 2) + ' to ' + fmt(b.m.urine, 2) + ' L/day — about ×' + fmt(ratio, 1) + '. Unreabsorbed water rose from 1% to 3% of a huge filtrate. ';
      msg += pred ? (pred.value === 'triple' ? 'Your prediction was correct!' : 'Compare this with your prediction.') : '';
      return msg;
    }
    return 'Trial ' + trials.length + ' recorded. ' + (a ? 'Now record 97% at the same GFR.' : 'Record trials at 99% and 97% with the same GFR to test your prediction.');
  }

  /* ---------- wiring ---------- */
  ['gfr', 'reab', 'glu'].forEach(function (id) { $(id).addEventListener('input', updateExplore); });
  ['igfr', 'ireab'].forEach(function (id) { $(id).addEventListener('input', updateInv); });
  $('pause').addEventListener('click', function () {
    paused = !paused; this.textContent = paused ? 'Play animation' : 'Pause animation'; drawModel();
  });
  if (paused) $('pause').textContent = 'Play animation';
  $('reset').addEventListener('click', function () { $('gfr').value = 125; $('reab').value = 99; $('glu').value = 100; updateExplore(); });
  $('record').addEventListener('click', function () {
    var gfr = +$('igfr').value, reab = +$('ireab').value;
    trials.push({ n: trials.length + 1, gfr: gfr, reab: reab, m: model(gfr, reab, 100) });
    renderTable(); drawInv(); $('feedback').textContent = feedback();
  });
  $('clear').addEventListener('click', function () { trials = []; renderTable(); drawInv(); $('feedback').textContent = 'Readings cleared.'; });

  var tabs = document.querySelectorAll('.tabs button');
  function select(btn) {
    tabs.forEach(function (b) {
      var on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      $(b.dataset.page).hidden = !on;
    });
    drawModel(); drawInv();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { select(b); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var nb = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; nb.focus(); select(nb);
      }
    });
  });
  window.addEventListener('resize', function () { drawModel(); drawInv(); });

  function loop() {
    if (!paused && !$('explore').hidden) { t++; drawModel(); }
    requestAnimationFrame(loop);
  }
  updateExplore(); updateInv(); renderTable(); drawModel();
  requestAnimationFrame(loop);
})();
