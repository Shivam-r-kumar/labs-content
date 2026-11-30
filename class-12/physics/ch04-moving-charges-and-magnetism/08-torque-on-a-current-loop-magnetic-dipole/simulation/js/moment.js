/* Activity 2: the coil as a magnetic moment m = NIA (right-hand rule, any shape of the same area gives
   the same m). In a field B = 0.5 T: τ = m × B, U = −m·B = −mB cos θ, stable equilibrium at θ = 0° and
   unstable at 180°; turning from 0° to 180° takes work 2mB. */
(function () {
  var C = LAB.COLORS, B = 0.5;
  var st, s = 1, shape = 'rect', Acm = 50, N = 20, I = 2, dir = 1, th = Math.PI / 3, om = 0, run = false, drag = false, phase = 0, lay = {}, tvInfo = null;
  var IM = 20 * 2 * 50e-4 * 0.5 / 6.25;                  // ω0 = 2.5 rad/s for the default coil

  function m() { return N * I * Acm * 1e-4; }
  function wrap(t) { t = t % (2 * Math.PI); return t < 0 ? t + 2 * Math.PI : t; }
  function sgnDeg() { var d = TL.deg(th); return d > 180 ? d - 360 : d; }   // −180…180
  /** Width of the coil across the axle (m), for the top view. */
  function width() { var A = Acm * 1e-4; return shape === 'rect' ? Math.sqrt(2 * A) : shape === 'square' ? Math.sqrt(A) : 2 * Math.sqrt(A / Math.PI); }
  function fmt(v, u) { return Math.abs(v) < 5e-5 ? '0 ' + u : (+v.toPrecision(3)) + ' ' + u; }

  function update() {
    var mm = m(), d = sgnDeg(), T = mm * B * Math.sin(th), U = -mm * B * Math.cos(th);
    LAB.$('m-m').textContent = fmt(mm, 'A m²');
    LAB.$('m-tau').textContent = fmt(Math.abs(T), 'N m');
    LAB.$('m-U').textContent = (U < 0 ? '−' : U > 0 ? '+' : '') + fmt(Math.abs(U), 'J');
    LAB.$('m-W').textContent = fmt(2 * mm * B, 'J');
    LAB.$('m-formula').innerHTML = '<span class="eq">m = NIA</span> = ' + N + ' × ' + I.toFixed(1) + ' A × ' + Acm + ' × 10<sup>−4</sup> m² = <b>' + fmt(mm, 'A m²') + '</b>' +
      '<br><span class="eq">τ = m × B</span>, |τ| = ' + fmt(mm, '') + '× ' + B + ' × sin ' + Math.abs(Math.round(d)) + '° = <b>' + fmt(Math.abs(T), 'N m') + '</b>' +
      '<br><span class="eq">U = −m·B</span> = −' + fmt(mm, '') + '× ' + B + ' × cos ' + Math.abs(Math.round(d)) + '° = <b>' + (U < 0 ? '−' : '') + fmt(Math.abs(U), 'J') + '</b>';
    var t = 'Curl the fingers of your <b>right hand</b> along the current: your thumb points along <b>m</b>. Seen from the front the current is ' + (dir > 0 ? '<b>anticlockwise</b>, so m points <b>out of the screen</b> (⊙).' : '<b>clockwise</b>, so m points <b>into the screen</b> (⊗).') + ' ';
    var ad = Math.abs(d);
    if (ad < 3) t += 'Now <b>m is along B</b>: no torque and the <b>lowest energy</b>, U = −mB. This is <b>stable equilibrium</b>: nudge it and the torque pulls it back, so it oscillates about 0°.';
    else if (ad > 177) t += 'Now <b>m is opposite to B</b>: no torque, but the <b>highest energy</b>, U = +mB. This is <b>unstable equilibrium</b>: press Nudge and it swings all the way round to 0°, giving up 2mB = ' + fmt(2 * mm * B, 'J') + '.';
    else t += 'The torque <b>τ = m × B</b> turns m towards B, just as a compass needle turns towards the field. On the energy graph the coil rolls downhill towards U = −mB.';
    t += ' The <b>shape does not matter</b>: a ' + (shape === 'circle' ? 'square or rectangle' : shape === 'square' ? 'circle or rectangle' : 'circle or square') + ' of the same area gives the same m.';
    LAB.$('m-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h, wide = w >= 620, top = w < 600 ? 66 : 52;
    if (wide) {
      var fw = Math.min(w * 0.38, 300);
      lay.front = { x0: 10, y0: top, w: fw, h: (h - top) * 0.62 - 10 };
      lay.tv = { x0: fw + 22, y0: 12, w: w - fw - 34, h: (h - 12) * 0.62 - 6 };
      lay.g = { x: 54, y: (h - 12) * 0.62 + 40, w: w - 54 - 26, h: h - ((h - 12) * 0.62 + 40) - 40 };
    } else {
      lay.front = { x0: 8, y0: top, w: w - 16, h: (h - top) * 0.36 };
      lay.tv = { x0: 8, y0: top + lay.front.h + 10, w: w - 16, h: h - top - lay.front.h - 18 };
      lay.g = null;
    }
  }

  function front(ctx) {
    var F = lay.front, cx = F.x0 + F.w / 2, cy = F.y0 + F.h / 2 + 8, A = Acm * 1e-4;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = C.line; LAB.roundRect(ctx, F.x0, F.y0, F.w, F.h, 14); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'Front view: the coil face-on', F.x0 + 10, F.y0 + 14, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    var k = Math.min(F.w * 0.36, (F.h - 40) * 0.42) / Math.sqrt(100e-4 / Math.PI) * 0.92;   // px per metre (largest circle fits)
    // the outline as a list of points, anticlockwise on the screen
    var pts = [], i, n = 120;
    if (shape === 'circle') { var R = Math.sqrt(A / Math.PI) * k; for (i = 0; i < n; i++) { var an = -i / n * Math.PI * 2; pts.push([cx + R * Math.cos(an), cy + R * Math.sin(an)]); } }
    else {
      var wd = (shape === 'rect' ? Math.sqrt(2 * A) : Math.sqrt(A)) * k / 2, ht = (shape === 'rect' ? Math.sqrt(A / 2) : Math.sqrt(A)) * k / 2;
      var cs = [[wd, ht], [wd, -ht], [-wd, -ht], [-wd, ht]];   // anticlockwise on screen (y down)
      for (i = 0; i < 4; i++) { var p = cs[i], q = cs[(i + 1) % 4]; for (var j = 0; j < 30; j++) pts.push([cx + p[0] + (q[0] - p[0]) * j / 30, cy + p[1] + (q[1] - p[1]) * j / 30]); }
    }
    ctx.save(); ctx.strokeStyle = TL.WIRE; ctx.lineWidth = Math.min(8, 2 + N * 0.15); ctx.lineJoin = 'round'; ctx.beginPath();
    pts.forEach(function (p, j) { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore();
    // moving current arrows
    var L = pts.length;
    for (i = 0; i < 6; i++) {
      var f = ((i / 6 + phase * dir * 0.15) % 1 + 1) % 1, idx = Math.floor(f * L), a1 = pts[idx], a2 = pts[(idx + dir + L) % L];
      ctx.fillStyle = C.pos; MAG.head(ctx, a1[0], a1[1], Math.atan2(a2[1] - a1[1], a2[0] - a1[0]), 7);
    }
    TL.dotCross(ctx, cx, cy, 13, dir > 0, C.oxford);
    LAB.label(ctx, 'm', cx + 22, cy - 14, { size: 15, weight: 800, color: C.oxford });
    LAB.label(ctx, (dir > 0 ? 'anticlockwise → m out (⊙)' : 'clockwise → m in (⊗)') + ' · A = ' + Acm + ' cm²', cx, F.y0 + F.h - 12, { size: 10.5, color: C.oxford });
  }

  function energy(ctx) {
    var g = lay.g; if (!g || g.h < 60) return;
    var mb = m() * B, map = LAB.graph(ctx, g.x, g.y, g.w, g.h, { x0: -180, x1: 180, y0: -mb * 1.2, y1: mb * 1.2, xl: 'θ (°)', yl: 'U (J)', xt: [-180, -90, 0, 90, 180] });
    LAB.plot(ctx, map, function (x) { return -mb * Math.cos(x * Math.PI / 180); }, -180, 180, C.oxford, 2.5);
    var d = sgnDeg(), x = map.x(d), y = map.y(-mb * Math.cos(th));
    ctx.save(); ctx.shadowColor = C.pos; ctx.shadowBlur = 10; ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(x, y - 7, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    LAB.label(ctx, 'stable', map.x(0), map.y(-mb) + 14, { size: 10, color: C.oxford, weight: 700 });
    LAB.label(ctx, 'unstable', map.x(-180) + 6, map.y(mb) + 12, { size: 10, color: C.oxford, weight: 700, align: 'left' });
    LAB.label(ctx, 'U = −mB cos θ', g.x + g.w - 4, g.y + 6, { size: 11, align: 'right', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'U from −' + (+mb.toPrecision(2)) + ' J to +' + (+mb.toPrecision(2)) + ' J', g.x + 6, map.y(-mb) + 4, { size: 10, align: 'left' });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    layout();
    phase += dt;
    if (run && !drag) {
      var mb = m() * B, n = 8;
      for (var i = 0; i < n; i++) { var al = -mb * Math.sin(th) / IM - 0.35 * om; om += al * dt / n; th += om * dt / n; }
      th = wrap(th); update();
    }
    ctx.clearRect(0, 0, w, h);
    front(ctx);
    var T = lay.tv, half = width() / 2 / Math.sqrt(2 * 100e-4) * 2 * Math.min(T.w, T.h) * 0.3;
    tvInfo = TL.topView(ctx, { x0: T.x0, y0: T.y0, w: T.w, h: T.h, th: th, half: half, fLen: 0, torque: m() * B * Math.sin(th), title: 'Top view in a field B = 0.5 T' });
    // drag handle on the tip of m
    ctx.save(); ctx.strokeStyle = drag ? C.pos : 'rgba(0,33,71,.45)'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(tvInfo.tipX, tvInfo.tipY, 13, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    LAB.pill(ctx, 'θ = ' + Math.round(Math.abs(sgnDeg())) + '°', T.x0 + T.w - 12, T.y0 + 16, { align: 'right', size: 11.5 });
    energy(ctx);
  }

  function hit(p) { return tvInfo && Math.hypot(p.x - tvInfo.tipX, p.y - tvInfo.tipY) < 28; }

  LAB.register('moment', {
    init: function () {
      var canvas = LAB.$('c-moment');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; om = 0; },
        move: function (p) { th = wrap(Math.atan2(p.y - tvInfo.cy, p.x - tvInfo.cx)); update(); },
        up: function () { drag = false; },
      });
      LAB.seg('m-shape', function (v) { shape = v; update(); });
      LAB.range('m-A', function (v) { return v + ' cm²'; }, function (v) { Acm = v; update(); });
      LAB.range('m-N', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('m-I', function (v) { return v.toFixed(1) + ' A'; }, function (v) { I = v; update(); });
      LAB.seg('m-dir', function (v) { var nd = +v; if (nd !== dir) { dir = nd; th = wrap(th + Math.PI); om = -om; } update(); });
      LAB.$('m-go').addEventListener('click', function () { run = !run; om = 0; LAB.$('m-go').textContent = run ? 'Hold' : 'Release'; update(); });
      LAB.$('m-stable').addEventListener('click', function () { th = 0; om = 0; update(); });
      LAB.$('m-unstable').addEventListener('click', function () { th = Math.PI; om = 0; update(); });
      LAB.$('m-nudge').addEventListener('click', function () { th = wrap(th + 5 * Math.PI / 180); if (!run) { run = true; LAB.$('m-go').textContent = 'Hold'; } update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
