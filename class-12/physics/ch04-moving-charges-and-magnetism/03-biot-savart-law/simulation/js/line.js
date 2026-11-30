/* Activity 2: field around a long straight wire seen end-on, B = μ₀I/2πr (from adding up the
   Biot–Savart contributions of all its elements). Field lines are circles round the wire; with the
   current out of the page (⊙) they go anticlockwise (right-hand thumb rule). Circles are drawn at
   radii that grow by a fixed factor, so they spread out where B gets weaker. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I = 10, out = true, lines = true, comps = false, graph = true;
  var Pm = { x: 5, y: 0 }, cx = 0, cy = 0, ppc = 1, drag = false;   // compass position in cm

  function Bat(r) { return 2e-7 * I / (Math.max(r, 0.5) / 100); }
  function fmtT(b) { return b >= 1e-3 ? (+(b * 1e3).toPrecision(3)) + ' mT' : (+(b * 1e6).toPrecision(3)) + ' μT'; }
  function toPx(p) { return { x: cx + p.x * ppc, y: cy - p.y * ppc }; }

  /** Compass needle at (x, y) px pointing along the field there: crimson end = north = along B. */
  function needle(ctx, x, y, mx, my, L, w2) {
    var r = Math.hypot(mx, my) || 1, tx = (out ? -my : my) / r, ty = (out ? mx : -mx) / r;   // tangent in physics axes
    var ux = tx, uy = -ty;                                                                  // to screen axes
    ctx.save();
    ctx.fillStyle = C.pos; ctx.beginPath(); ctx.moveTo(x + ux * L, y + uy * L); ctx.lineTo(x - uy * w2, y + ux * w2); ctx.lineTo(x + uy * w2, y - ux * w2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9aa7ba'; ctx.beginPath(); ctx.moveTo(x - ux * L, y - uy * L); ctx.lineTo(x - uy * w2, y + ux * w2); ctx.lineTo(x + uy * w2, y - ux * w2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function update() {
    var r = Math.hypot(Pm.x, Pm.y), B = Bat(r);
    LAB.$('l-r').textContent = r.toFixed(1) + ' cm';
    LAB.$('l-B').textContent = fmtT(B);
    LAB.$('l-sense').textContent = out ? 'anticlockwise' : 'clockwise';
    LAB.$('l-formula').innerHTML = '<span class="eq">B = μ<sub>0</sub>I / 2πr</span><br>= (4π × 10<sup>−7</sup> × ' + I + ') / (2π × ' + (r / 100).toFixed(3) + ')<br>= <b>' + fmtT(B) + '</b>' +
      '<br>At 2r it would be ' + fmtT(B / 2) + ': B ∝ 1/r';
    var t = 'Around a long straight wire the field lines are <b>circles</b> centred on the wire, in planes at right angles to it. <b>Right-hand thumb rule:</b> point your thumb along the current (' + (out ? 'out of the page' : 'into the page') + ') and your fingers curl the way the field goes, <b>' + (out ? 'anticlockwise' : 'clockwise') + '</b> here. ';
    t += 'The compass needle lines up along the circle through it, never pointing at the wire. B = μ<sub>0</sub>I/2πr falls off as <b>1/r</b>: the compass is ' + r.toFixed(1) + ' cm away, so B = ' + fmtT(B) + '.';
    if (r > 10) t += ' Far from the wire the field is weak, which is why the circles are spaced further apart.';
    LAB.$('l-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(60, 50 * s + 14), bottom = 30, showG = graph && w > 600;
    cx = showG ? w * 0.4 : w / 2; cy = top + (h - top - bottom) / 2;
    ppc = Math.min(cx - 10, (h - top - bottom) / 2) / 13;
    // field lines
    if (lines) {
      for (var r = 1.2; r * ppc < Math.max(w, h); r *= 1.45) {
        var R = r * ppc;
        ctx.strokeStyle = 'rgba(0,33,71,' + (0.18 + 0.025 * I).toFixed(2) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        [Math.PI / 4, Math.PI * 5 / 4].forEach(function (a) {   // arrowheads along the circle
          var x = cx + R * Math.cos(a), y = cy - R * Math.sin(a), tx = out ? -Math.sin(a) : Math.sin(a), ty = out ? Math.cos(a) : -Math.cos(a);
          LAB.arrow(ctx, x - tx * 6, y + ty * 6, tx * 12, -ty * 12, 'rgba(0,33,71,.6)', 1.6);
        });
      }
    }
    // small compasses on a grid
    if (comps) {
      var stp = Math.max(40, 52 * s);
      for (var gx = cx % stp; gx < w; gx += stp) for (var gy = top + 10; gy < h - 10; gy += stp) {
        var mx = (gx - cx) / ppc, my = (cy - gy) / ppc;
        if (Math.hypot(mx, my) < 2) continue;
        ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(gx, gy, 11, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        needle(ctx, gx, gy, mx, my, 9, 3);
      }
    }
    // the wire, end-on
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle = C.pos; ctx.lineWidth = 2.6;
    if (out) { ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8); ctx.stroke(); }
    ctx.restore();
    LAB.label(ctx, 'I = ' + I + ' A ' + (out ? '⊙' : '⊗'), cx, cy + 28, { size: 12, weight: 800, color: C.oxford });
    // draggable compass
    var P = toPx(Pm), rr = Math.hypot(Pm.x, Pm.y);
    LAB.dashed(ctx, cx, cy, P.x, P.y, 'rgba(0,33,71,.35)', 1.2);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = drag ? C.pos : C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x, P.y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    needle(ctx, P.x, P.y, Pm.x, Pm.y, 17, 5);
    LAB.pill(ctx, 'B = ' + fmtT(Bat(rr)), LAB.clamp(P.x, 60, w - 60), P.y - 36 < top ? P.y + 40 : P.y - 36, { size: 12 });
    // B–r graph
    if (showG) {
      var gw = Math.min(220, w * 0.28), gh = 140, gxx = w - gw - 22, gyy = 50;
      var Bmax = 2e-7 * 20 / 0.02;
      var g = LAB.graph(ctx, gxx, gyy, gw, gh, { x0: 0, x1: 15, y0: 0, y1: Bmax * 1e6, xl: 'r (cm)', yl: 'B (μT)', xt: [0, 5, 10, 15], yt: [0, 100, 200] });
      LAB.plot(ctx, g, function (r2) { return r2 < 0.5 ? NaN : Bat(r2) * 1e6; }, 0, 15, C.pos, 2.4, [gxx, gyy, gw, gh]);
      if (rr <= 15 && Bat(rr) * 1e6 <= Bmax * 1e6) { ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(rr), g.y(Bat(rr) * 1e6), 5, 0, Math.PI * 2); ctx.fill(); }
      LAB.label(ctx, 'B ∝ 1/r', gxx + gw - 4, gyy + 12, { size: 12, align: 'right', color: C.oxford });
    }
    LAB.label(ctx, 'crimson end of each needle points along B', w / 2, h - 12, { size: 11 });
  }

  LAB.register('line', {
    init: function () {
      var canvas = LAB.$('c-line');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function hit(p) { var P = toPx(Pm); return Math.hypot(p.x - P.x, p.y - P.y) < 30; }
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; },
        move: function (p) {
          var m = { x: (LAB.clamp(p.x, 20, st.w - 20) - cx) / ppc, y: (cy - LAB.clamp(p.y, 20, st.h - 20)) / ppc }, r = Math.hypot(m.x, m.y);
          if (r < 2) { m.x = m.x * 2 / (r || 1); m.y = r ? m.y * 2 / r : 2; }
          Pm.x = Math.round(m.x * 10) / 10; Pm.y = Math.round(m.y * 10) / 10; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('l-I', function (x) { return x + ' A'; }, function (x) { I = x; update(); });
      LAB.seg('l-dir', function (x) { out = x === 'out'; update(); });
      LAB.$('l-lines').addEventListener('change', function (e) { lines = e.target.checked; });
      LAB.$('l-comp').addEventListener('change', function (e) { comps = e.target.checked; });
      LAB.$('l-graph').addEventListener('change', function (e) { graph = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
