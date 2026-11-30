/* Activity 3: using Ampère's law for a long straight wire of radius a with current spread evenly
   over its cross-section. Outside: B = μ0I/2πr. Inside: I_enc = I r²/a², so B = μ0Ir/2πa² (∝ r).
   A probe P sets the radius of the Amperian circle; a B–r graph shows both parts. */
(function () {
  var C = LAB.COLORS, RMAX = 0.08;
  var st, s = 1, I = 10, a = 0.015, P = { x: 0.03, y: 0.012 }, wide = true;
  var cx = 0, cy = 0, ppm = 1, box = null, drag = false;

  function rOf() { return Math.max(0.001, Math.hypot(P.x, P.y)); }
  function Ienc(r) { return r < a ? I * r * r / (a * a) : I; }
  function Bof(r) { return r < a ? 2e-7 * I * r / (a * a) : 2e-7 * I / r; }
  function cm(m, d) { return (+(m * 100).toFixed(d === undefined ? 2 : d)) + ' cm'; }

  function update() {
    var r = rOf(), inside = r < a, B = Bof(r), ie = Ienc(r);
    LAB.$('t-r').innerHTML = cm(r, 2) + ' <small>(' + (inside ? 'inside' : 'outside') + ' the wire)</small>';
    LAB.$('t-enc').innerHTML = inside ? (+ie.toPrecision(3)) + ' A <small>= I r²/a²</small>' : I + ' A <small>(all of it)</small>';
    LAB.$('t-B').innerHTML = LAB.tesla(B);
    LAB.$('t-formula').innerHTML = '<span class="eq">B (2πr) = μ<sub>0</sub>I<sub>enc</sub></span><br>' + (inside ?
      '<span class="eq">B = μ<sub>0</sub>I r / 2πa<sup>2</sup></span> = (4π × 10<sup>−7</sup> × ' + I + ' × ' + r.toFixed(4) + ') / (2π × ' + a.toFixed(4) + '<sup>2</sup>)' :
      '<span class="eq">B = μ<sub>0</sub>I / 2πr</span> = (4π × 10<sup>−7</sup> × ' + I + ') / (2π × ' + r.toFixed(4) + ')') + '<br>= <b>' + LAB.sci(B, 2, true) + ' T</b>' +
      '<br>Greatest at the surface (r = a): <b>' + LAB.tesla(2e-7 * I / a) + '</b>';
    var t = '<b>Symmetry</b> makes Ampère\'s law easy here: on a circle centred on the wire, B has the <b>same size</b> everywhere and always points <b>along</b> the circle, so ∮ B·dl = B × 2πr. ';
    if (inside) t += 'P is <b>inside</b> the wire, so the circle encloses only the fraction r²/a² of the current (the dark part): I<sub>enc</sub> = ' + (+ie.toPrecision(3)) + ' A. Then B = μ<sub>0</sub>Ir/2πa², which <b>grows in proportion to r</b>: a straight line on the graph, and B = 0 on the axis.';
    else t += 'P is <b>outside</b>, so the circle encloses all ' + I + ' A and <b>B = μ<sub>0</sub>I/2πr</b>, the same as for a thin wire. Double r and B halves.' + (r < a * 1.15 ? ' Just at the surface B is at its <b>largest</b>.' : '');
    LAB.$('t-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h; s = LAB.scale(st);
    wide = w >= 600;
    var Rv;
    if (wide) {
      var gw = Math.min(330, w * 0.38);
      box = [w - gw - 22, Math.max(70, h * 0.18), gw, Math.min(200, h * 0.42)];
      Rv = Math.min((box[0] - 50) / 2 - 10, (h - 90) / 2);
      cx = Math.min(box[0] - 50 - Rv, w * 0.3); cy = h / 2 + 18;
    } else {
      Rv = Math.max(60, Math.min(w / 2 - 16, (h * 0.58 - 70) / 2)); cx = w / 2; cy = 70 + Rv;
      var gy = cy + Rv + 34;
      box = [44, gy, w - 62, Math.max(60, h - gy - 40)];
    }
    ppm = Rv / RMAX;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h;
    layout();
    ctx.clearRect(0, 0, w, h);
    var r = rOf(), ap = a * ppm, rp = r * ppm, B = Bof(r), Bmax = 2e-7 * I / a;
    // field lines: circles, closer together where B is stronger
    [0.5, 1, 1.5, 2.2, 3, 4, 5.2, 6.6, 8].forEach(function (k, i) {
      var rpx = k <= 1 ? k * ap : k / 100 * ppm;   // k ≤ 1: fraction of a; otherwise cm
      if (k === 1 || (k > 1 && rpx < ap * 1.15)) return;
      ctx.strokeStyle = 'rgba(31,116,214,.22)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, rpx, 0, Math.PI * 2); ctx.stroke();
      var an = -0.5 - i * 0.8;
      LAB.arrow(ctx, cx + rpx * Math.cos(an) + 5 * Math.sin(an), cy + rpx * Math.sin(an) - 5 * Math.cos(an), 10 * Math.sin(an), -10 * Math.cos(an), 'rgba(31,116,214,.45)', 1.2);
    });
    // the wire: uniform current (⊙ dots), the enclosed part darker when P is inside
    var g = ctx.createRadialGradient(cx - ap * 0.3, cy - ap * 0.3, ap * 0.1, cx, cy, ap);
    g.addColorStop(0, '#fff3f5'); g.addColorStop(1, '#ffd0da');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, ap, 0, Math.PI * 2); ctx.fill();
    if (r < a) { ctx.fillStyle = 'rgba(220,20,60,.22)'; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = C.pos; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, ap, 0, Math.PI * 2); ctx.stroke();
    var sp = Math.max(9, ap / 4);
    ctx.fillStyle = 'rgba(220,20,60,.75)';
    for (var yy = -ap; yy <= ap; yy += sp) for (var xx = -ap; xx <= ap; xx += sp) {
      if (Math.hypot(xx, yy) < ap - 4) { ctx.beginPath(); ctx.arc(cx + xx, cy + yy, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }
    // Amperian circle through P with tangent B arrows
    ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    var bl = Math.min(LAB.clamp(B / Bmax, 0, 1) * 34 * s + 4, rp * 0.9), na = rp < 50 ? 4 : 8;
    for (var k = 0; k < na; k++) {
      var an = k * 2 * Math.PI / na + 0.39, x = cx + rp * Math.cos(an), y = cy - rp * Math.sin(an);
      if (bl > 6 && rp > 14) LAB.arrow(ctx, x, y, -Math.sin(an) * bl, -Math.cos(an) * bl, LAB.BCOL, 2.4);
    }
    // radius line and probe
    var px = cx + P.x * ppm, py = cy - P.y * ppm;
    LAB.dashed(ctx, cx, cy, px, py, 'rgba(0,33,71,.55)', 1.4);
    LAB.label(ctx, 'r', (cx + px) / 2 + 8, (cy + py) / 2 - 8, { size: 13, weight: 800, color: C.oxford, baseline: 'middle' });
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', px, py + 1, { size: 11, weight: 800, color: C.oxford });
    LAB.pill(ctx, 'B = ' + LAB.tesla(B), LAB.clamp(px, 60, wide ? box[0] - 100 : w - 60), py - 24 < 60 ? py + 26 : py - 24, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.label(ctx, 'a = ' + cm(a), cx, cy + ap + 13, { size: 11, color: C.pos, weight: 700 });
    // B–r graph
    var gx = box[0], gy = box[1], gw = box[2], gh = box[3];
    var unitBig = Bmax >= 0.9995e-3, fac = unitBig ? 1e3 : 1e6, ymax = LAB.niceMax(Bmax * fac * 1.12);
    var gr = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: RMAX * 100, y0: 0, y1: ymax, xl: 'r (cm)', yl: 'B (' + (unitBig ? 'mT' : 'μT') + ')', xt: [0, 2, 4, 6, 8], yt: [0, ymax / 2, ymax].map(function (t) { return +t.toPrecision(3); }) });
    LAB.dashed(ctx, gr.x(a * 100), gy, gr.x(a * 100), gy + gh, 'rgba(220,20,60,.45)', 1.2);
    LAB.label(ctx, 'r = a', gr.x(a * 100) + 4, gy + 10, { size: 10.5, align: 'left', color: C.pos });
    LAB.plot(ctx, gr, function (rc) { return Bof(rc / 100) * fac; }, 0, RMAX * 100, LAB.BCOL, 2.6, [gx, gy, gw, gh]);
    var dpx = gr.x(Math.min(RMAX, r) * 100), dpy = gr.y(B * fac);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dpx, dpy, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (gw > 200) {
      LAB.label(ctx, 'B ∝ r', gr.x(a * 50) + 8, gr.y(Bof(a / 2) * fac) + 10, { size: 11, color: C.oxford, align: 'left' });
      LAB.label(ctx, 'B ∝ 1/r', gr.x(Math.min(6.5, a * 100 * 2.6)), gr.y(Bof(Math.min(0.065, a * 2.6)) * fac) - 14, { size: 11, color: C.oxford });
    }
  }

  function setP(p) {
    var x = (p.x - cx) / ppm, y = (cy - p.y) / ppm, r = Math.hypot(x, y);
    if (r > RMAX) { x *= RMAX / r; y *= RMAX / r; }
    if (r < 0.001) { x = 0.001; y = 0; }
    P.x = x; P.y = y; update();
  }

  LAB.register('wire', {
    init: function () {
      var canvas = LAB.$('c-wire');
      st = LAB.canvas(canvas, function (x) { st = x; layout(); });
      layout();
      LAB.drag(canvas, {
        hover: function (p) { return Math.hypot(p.x - cx, p.y - cy) < RMAX * ppm + 12; },
        down: function (p) { if (Math.hypot(p.x - cx, p.y - cy) > RMAX * ppm + 12) return false; drag = true; setP(p); },
        move: setP,
        up: function () { drag = false; },
      });
      LAB.range('t-I', function (v) { return v + ' A'; }, function (v) { I = v; update(); });
      LAB.range('t-a', function (v) { return v + ' cm'; }, function (v) { a = v / 100; update(); });
      function place(r) { var r0 = rOf(); P.x = P.x / r0 * r; P.y = P.y / r0 * r; update(); }
      LAB.$('t-in').addEventListener('click', function () { place(a / 2); });
      LAB.$('t-out').addEventListener('click', function () { place(Math.min(RMAX, 2 * a)); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
