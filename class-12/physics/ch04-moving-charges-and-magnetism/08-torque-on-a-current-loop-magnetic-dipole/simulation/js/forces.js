/* Activity 1: a rectangular coil (sides b = 10 cm along the axle, width a) in a uniform field B.
   The sides b feel F = NIbB, equal and opposite but not in line, so they form a couple of arm a sin θ:
   τ = NIbB · a sin θ = NIAB sin θ. The sides a feel NIaB cos θ along the axle, which cancel. */
(function () {
  var C = LAB.COLORS, BSIDE = 0.10;
  var st, s = 1, th = Math.PI / 3, N = 10, I = 2, B = 0.5, a = 0.06, run = false, om = 0, drag = null, lastX = 0;
  var IM_DEFAULT = 10 * 2 * 0.06 * BSIDE * 0.5 / 6.25;     // moment of inertia: ω0 = 2.5 rad/s for the default coil
  var lay = {};

  function A() { return a * BSIDE; }
  function tau(t) { return N * I * A() * B * Math.sin(t); }
  function fmtN(f) { return Math.abs(f) < 0.005 ? '0 N' : (+f.toPrecision(3)) + ' N'; }
  function fmtT(t) { return Math.abs(t) < 5e-5 ? '0 N m' : (+t.toPrecision(3)) + ' N m'; }
  function setSlider() { var el = LAB.$('f-th'); el.value = Math.round(TL.deg(th)) % 360; LAB.$('f-th-out').textContent = Math.round(TL.deg(th)) % 360 + '°'; }

  function update() {
    var F = N * I * BSIDE * B, Fa = N * I * a * B * Math.abs(Math.cos(th)), arm = a * Math.abs(Math.sin(th)), T = tau(th), d = TL.deg(th);
    LAB.$('f-F').textContent = fmtN(F);
    LAB.$('f-Fa').textContent = fmtN(Fa) + ', cancel';
    LAB.$('f-arm').textContent = (arm * 100).toFixed(1) + ' cm';
    LAB.$('f-tau').textContent = fmtT(Math.abs(T));
    LAB.$('f-formula').innerHTML = '<span class="eq">τ = F × a sin θ = NIAB sin θ</span><br>= ' + N + ' × ' + I.toFixed(1) + ' × (' + a.toFixed(3) + ' × ' + BSIDE.toFixed(2) + ') × ' + B.toFixed(2) + ' × sin ' + Math.round(d) + '°<br>= <b>' + fmtT(Math.abs(T)) + '</b>' +
      ' &nbsp;<small>(largest: NIAB = ' + fmtT(N * I * A() * B) + ')</small>';
    var sn = Math.sin(th), cs = Math.cos(th), t;
    if (Math.abs(sn) < 0.04 && cs > 0) t = '<b>m points along B</b> (θ = 0°). The two forces F now act <b>along the same line</b>, so they cancel completely and the torque is <b>zero</b>. This is <b>stable equilibrium</b>: turn the coil a little and it is pulled back.';
    else if (Math.abs(sn) < 0.04) t = '<b>m points opposite to B</b> (θ = 180°). The forces are in line again and the torque is zero, but this balance is <b>unstable</b>: the smallest turn and the coil flips right round.';
    else if (Math.abs(cs) < 0.05) t = 'The plane of the coil is <b>parallel to B</b> (θ = 90°): the arm of the couple is the whole width a, so the torque is the <b>largest possible</b>, τ = NIAB.';
    else t = 'The sides b carry current across the field, so each feels <b>F = NIbB = ' + fmtN(F) + '</b>, at right angles to both B and the wire. The two forces are <b>equal and opposite but not in line</b>: they form a <b>couple</b> with arm a sin θ. The forces on the short sides a lie along the axle and cancel.';
    if (run) t += ' The released coil swings towards <b>m along B</b>, overshoots and oscillates; friction slowly stops it.';
    else if (Math.abs(sn) >= 0.04) t += ' The torque turns m <b>towards B</b>. Watch the graph: τ = NIAB sin θ.';
    LAB.$('f-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h, wide = w >= 620, top = w < 600 ? 66 : 52;
    if (wide) {
      lay.v = { x0: 0, y0: top, w: w * 0.6, h: h - top - 10 };
      var rw = w - lay.v.w - 14;
      lay.tv = { x0: lay.v.w, y0: 12, w: rw, h: Math.min(h * 0.46, rw * 0.95) };
      lay.g = { x: lay.v.w + 46, y: lay.tv.y0 + lay.tv.h + 34, w: rw - 62, h: h - (lay.tv.y0 + lay.tv.h + 34) - 46 };
    } else {
      lay.v = { x0: 0, y0: top, w: w, h: (h - top) * 0.58 };
      lay.tv = null;
      lay.g = { x: 50, y: top + lay.v.h + 22, w: w - 50 - 22, h: h - (top + lay.v.h + 22) - 44 };
    }
  }

  function draw3D(ctx) {
    var V = lay.v, k = Math.min(V.w * 0.62, V.h * 0.62) / 0.16, cx = V.x0 + V.w / 2, cy = V.y0 + V.h / 2 + 4, P = TL.projector(cx, cy, k);
    // pole pieces
    var pw = Math.max(16, 22 * s), ph = 0.17 * k;
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, V.x0 + 8, cy - ph / 2, pw, ph, 6); ctx.fill();
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, V.x0 + V.w - 8 - pw, cy - ph / 2, pw, ph, 6); ctx.fill();
    LAB.label(ctx, 'N', V.x0 + 8 + pw / 2, cy, { size: 14, weight: 800, color: '#fff' });
    LAB.label(ctx, 'S', V.x0 + V.w - 8 - pw / 2, cy, { size: 14, weight: 800, color: '#fff' });
    // field lines between the poles
    for (var yy = -0.06; yy <= 0.061; yy += 0.04) for (var zz = -0.05; zz <= 0.051; zz += 0.05) {
      var p0 = P([-0.1, yy, zz]), p1 = P([0.1, yy, zz]);
      LAB.arrow(ctx, p0.x, p0.y, p1.x - p0.x, p1.y - p0.y, 'rgba(0,33,71,.14)', 1.4);
    }
    var pb = P([0.105, -0.075, 0.05]);
    LAB.label(ctx, 'B = ' + B.toFixed(2) + ' T', pb.x, pb.y + 14, { size: 11.5, color: C.oxford, weight: 700 });
    // axle
    var a0 = P([0, -0.085, 0]), a1 = P([0, 0.085, 0]);
    LAB.dashed(ctx, a0.x, a0.y, a1.x, a1.y, 'rgba(0,33,71,.55)', 2);
    // the coil: corners P1 (−a/2 û, −b/2), P2 (+a/2 û, −b/2), P3 (+a/2 û, +b/2), P4 (−a/2 û, +b/2); current P1→P2→P3→P4
    var ax = TL.axes(th), hb = BSIDE / 2, ha = a / 2;
    var c = [TL.add([0, -hb, 0], ax.u, -ha), TL.add([0, -hb, 0], ax.u, ha), TL.add([0, hb, 0], ax.u, ha), TL.add([0, hb, 0], ax.u, -ha)];
    var Fb = N * I * BSIDE * B, Fa = N * I * a * B * Math.cos(th);
    var fk = 95 * s;           // px per newton (default F = 1 N → 55 px)
    var flen = function (f) { return LAB.clamp(Math.abs(f) * fk, 0, 130 * Math.max(0.8, s)) * Math.sign(f); };
    var sides = [
      { p: c[0], q: c[1], F: [0, -Fa, 0], name: '' },      // bottom (a): force down the axle when cos θ > 0
      { p: c[1], q: c[2], F: [0, 0, -Fb], name: 'F' },     // side b at +a/2 û, current up
      { p: c[2], q: c[3], F: [0, Fa, 0], name: '' },       // top (a)
      { p: c[3], q: c[0], F: [0, 0, Fb], name: 'F' },      // side b at −a/2 û, current down
    ];
    sides.forEach(function (sd) { sd.mid = TL.add(sd.p, sd.q, 0); sd.mid = [(sd.p[0] + sd.q[0]) / 2, (sd.p[1] + sd.q[1]) / 2, (sd.p[2] + sd.q[2]) / 2]; sd.d = P(sd.mid).d; });
    sides.slice().sort(function (x, y) { return x.d - y.d; }).forEach(function (sd) {
      var p = P(sd.p), q = P(sd.q), m = P(sd.mid);
      ctx.save(); ctx.strokeStyle = TL.WIRE; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = sd.d < -0.01 ? 0.75 : 1;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#6b3a10'; MAG.head(ctx, m.x, m.y, Math.atan2(q.y - p.y, q.x - p.x), 6);
      var fm = Math.hypot(sd.F[0], sd.F[1], sd.F[2]);
      if (fm > 1e-6) {
        var L = Math.abs(flen(fm)) / k, tip = P(TL.add(sd.mid, sd.F, L / fm));
        LAB.arrow(ctx, m.x, m.y, tip.x - m.x, tip.y - m.y, sd.name ? C.pos : 'rgba(220,20,60,.55)', sd.name ? 3.5 : 2.2);
        if (sd.name) LAB.label(ctx, 'F', tip.x + 10, tip.y - 6, { size: 13, weight: 800, color: C.pos });
      }
    });
    // moment
    var o = P([0, 0, 0]), mt = P(TL.add([0, 0, 0], ax.m, 0.07));
    LAB.arrow(ctx, o.x, o.y, mt.x - o.x, mt.y - o.y, C.oxford, 4);
    LAB.label(ctx, 'm', mt.x + (mt.x - o.x) * 0.18, mt.y + (mt.y - o.y) * 0.18 - 4, { size: 15, weight: 800, color: C.oxford });
    // torque: a turning arrow round the top of the axle
    var T = tau(th);
    if (Math.abs(Math.sin(th)) > 0.03) {
      var pts = [], dir = T > 0 ? -1 : 1, base = th;
      for (var i = 0; i <= 16; i++) { var ph = base + dir * (0.25 + 1.1 * i / 16); pts.push(P([0.035 * Math.cos(ph), hb + 0.022, 0.035 * Math.sin(ph)])); }
      ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath();
      pts.forEach(function (p, j) { if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.stroke(); ctx.restore();
      var e = pts[16], e0 = pts[14]; ctx.fillStyle = C.oxford; MAG.head(ctx, e.x, e.y, Math.atan2(e.y - e0.y, e.x - e0.x), 7);
      LAB.label(ctx, 'τ', a1.x + 16, a1.y - 4, { size: 14, weight: 800, color: C.oxford });
    }
    LAB.label(ctx, 'b = 10 cm', P(TL.add([0, 0, 0], ax.u, -ha)).x - 34, P(TL.add([0, 0, 0], ax.u, -ha)).y, { size: 10.5 });
  }

  function graph(ctx) {
    var g = lay.g; if (g.h < 60 || g.w < 120) return;
    var tm = N * I * A() * B, map = LAB.graph(ctx, g.x, g.y, g.w, g.h, { x0: 0, x1: 360, y0: -tm * 1.15, y1: tm * 1.15, xl: 'θ (°)', yl: 'τ (N m)', xt: [0, 90, 180, 270, 360] });
    LAB.plot(ctx, map, function (x) { return tau(x * Math.PI / 180); }, 0, 360, C.pos, 2.5);
    LAB.label(ctx, '+' + (+tm.toPrecision(2)), g.x - 4, map.y(tm), { size: 10, align: 'right' });
    LAB.label(ctx, '−' + (+tm.toPrecision(2)), g.x - 4, map.y(-tm), { size: 10, align: 'right' });
    var d = TL.deg(th), x = map.x(d), y = map.y(tau(th));
    LAB.dashed(ctx, x, g.y, x, g.y + g.h, 'rgba(0,33,71,.35)', 1.2);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'τ = NIAB sin θ', g.x + g.w - 4, g.y + 6, { size: 11, align: 'right', color: C.pos, weight: 700 });
    LAB.label(ctx, 'stable', map.x(0) + 4, map.y(0) - 10, { size: 9.5, align: 'left', color: C.oxford });
    LAB.label(ctx, 'unstable', map.x(180), map.y(0) - 10, { size: 9.5, color: C.oxford });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    layout();
    if (run && !drag) {
      var Im = IM_DEFAULT, n = 8;
      for (var i = 0; i < n; i++) { var al = -tau(th) / Im - 0.8 * om; om += al * dt / n; th += om * dt / n; }
      th = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      setSlider(); update();
      if (Math.abs(om) < 0.01 && Math.abs(Math.sin(th)) < 0.004 && Math.cos(th) > 0) { run = false; om = 0; th = 0; setSlider(); LAB.$('f-go').textContent = 'Release the coil'; update(); }
    }
    ctx.clearRect(0, 0, w, h);
    draw3D(ctx);
    if (lay.tv) {
      var tvH = lay.tv.h, Fb = N * I * BSIDE * B;
      TL.topView(ctx, { x0: lay.tv.x0, y0: lay.tv.y0, w: lay.tv.w, h: tvH, th: th, half: a / 2 / 0.05 * Math.min(lay.tv.w, tvH) * 0.24, fLen: LAB.clamp(Fb * 34, 12, tvH * 0.3), torque: tau(th), arm: true, title: 'Top view, looking down the axle' });
    }
    graph(ctx);
  }

  LAB.register('forces', {
    init: function () {
      var canvas = LAB.$('c-forces');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function () { return true; },
        down: function (p) { drag = true; lastX = p.x; om = 0; },
        move: function (p) { th -= (p.x - lastX) * 0.012; lastX = p.x; th = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); setSlider(); update(); },
        up: function () { drag = null; },
      });
      LAB.range('f-th', function (v) { return v + '°'; }, function (v) { th = v * Math.PI / 180; om = 0; update(); });
      LAB.range('f-N', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('f-I', function (v) { return v.toFixed(1) + ' A'; }, function (v) { I = v; update(); });
      LAB.range('f-B', function (v) { return v.toFixed(2) + ' T'; }, function (v) { B = v; update(); });
      LAB.range('f-a', function (v) { return v.toFixed(1) + ' cm'; }, function (v) { a = v / 100; update(); });
      LAB.$('f-go').addEventListener('click', function () {
        run = !run; om = 0;
        LAB.$('f-go').textContent = run ? 'Hold the coil' : 'Release the coil';
        update();
      });
      LAB.$('f-rev').addEventListener('click', function () { th = (th + Math.PI) % (2 * Math.PI); om = -om; setSlider(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
