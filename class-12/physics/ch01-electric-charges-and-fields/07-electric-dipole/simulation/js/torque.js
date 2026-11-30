/* Activity 2: a dipole in a uniform field feels no net force but a torque τ = pE sin θ that turns
   it to line up with E. Energy U = −pE cos θ is lowest when aligned. */
(function () {
  var P = 2e-9; // C m
  var st, s = 1, Ek = 5, th = Math.PI / 3, om = 0, free = true, dragging = false, setTh;

  function vals() { var E = Ek * 1e3; return { E: E, tau: P * E * Math.sin(th), U: -P * E * Math.cos(th) }; }
  function deg() { return Math.round(((th * 180 / Math.PI) % 360 + 360) % 360); }

  function update() {
    var v = vals(), d = deg(), d180 = d > 180 ? 360 - d : d;
    LAB.$('t-tau').innerHTML = Math.abs(v.tau) < 1e-9 ? '0 N m' : LAB.sci(Math.abs(v.tau), 2) + ' N m';
    LAB.$('t-U').innerHTML = Math.abs(v.U) < 1e-9 ? '0 J' : (v.U < 0 ? '−' : '') + LAB.sci(Math.abs(v.U), 2) + ' J';
    var t;
    if (Ek === 0) t = 'No field, no forces: the dipole stays wherever you leave it.';
    else if (d180 < 3) t = 'p points <b>along</b> E (θ = 0°): the torque is zero and the energy is at its <b>lowest</b>, −pE. This is <b>stable equilibrium</b>: nudge it and it swings back.';
    else if (d180 > 177) t = 'p points <b>against</b> E (θ = 180°): the torque is zero again, but the energy is at its <b>highest</b>, +pE. This is <b>unstable equilibrium</b>: the slightest nudge and it flips over.';
    else t = 'The field pushes +q one way and −q the other way with <b>equal and opposite</b> forces qE, so the <b>net force is zero</b>: the dipole does not move along. But the two forces act along different lines, so they make a <b>couple</b> with torque τ = pE sin θ that turns p towards E. It is biggest at θ = 90°.';
    LAB.$('t-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    if (free && !dragging && Ek > 0) {
      var alpha = -Ek * 6 * Math.sin(th) - 1.6 * om;
      om += alpha * dt; th += om * dt;
      if (Math.abs(om) > 1e-3 || Math.abs(Math.sin(th)) > 1e-3) { var d = deg(); setTh(d > 180 ? 360 - d : d, true); update(); }
    }
    ctx.clearRect(0, 0, w, h);
    // uniform field lines
    var gw = w * (w > 600 ? 0.62 : 1), cx = gw / 2, cy = h * 0.46;
    ctx.save(); ctx.globalAlpha = Ek ? 0.25 + Ek * 0.05 : 0.1;
    for (var y = 30; y < h - 20; y += 46 * s) LAB.arrow(ctx, 10, y, gw - 20, 0, '#56677f', 1.5);
    ctx.restore();
    LAB.label(ctx, 'E', gw - 14, 18, { size: 15, weight: 800, color: '#56677f' });
    // dipole: rod + charges; θ measured from E (pointing right) to p
    var L = Math.min(gw, h) * (gw < 500 ? 0.19 : 0.26), ux = Math.cos(th), uy = -Math.sin(th);
    var pp = { x: cx + ux * L, y: cy + uy * L }, nn = { x: cx - ux * L, y: cy - uy * L };
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(nn.x, nn.y); ctx.lineTo(pp.x, pp.y); ctx.stroke();
    if (Ek) {
      var f = 30 + Ek * 7 * s;
      LAB.arrow(ctx, pp.x, pp.y, f, 0, LAB.COLORS.pos, 3.5); LAB.label(ctx, '+qE', pp.x + f + 18, pp.y, { size: 12, color: LAB.COLORS.pos, weight: 700 });
      LAB.arrow(ctx, nn.x, nn.y, -f, 0, LAB.COLORS.neg, 3.5); LAB.label(ctx, '−qE', nn.x - f - 18, nn.y, { size: 12, color: LAB.COLORS.neg, weight: 700 });
    }
    LAB.chargeBall(ctx, pp.x, pp.y, 1, 16 * Math.max(0.8, s), '+'); LAB.chargeBall(ctx, nn.x, nn.y, -1, 16 * Math.max(0.8, s), '−');
    // angle arc
    ctx.strokeStyle = LAB.COLORS.yellow; ctx.lineWidth = 3; ctx.beginPath();
    var dth = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), sweep = dth > Math.PI ? dth - 2 * Math.PI : dth;
    ctx.arc(cx, cy, 34, 0, -sweep, sweep > 0); ctx.stroke();
    LAB.label(ctx, 'θ = ' + (deg() > 180 ? 360 - deg() : deg()) + '°', cx + 46, cy + 18, { size: 12.5, weight: 700, color: '#002147', align: 'left' });
    // U(θ) graph on the right (or bottom on narrow screens)
    if (w > 600) {
      var bx = w * 0.7, bw = w * 0.25, by = h * 0.22, bh = h * 0.42;
      var g = LAB.graph(ctx, bx, by, bw, bh, { x0: 0, x1: 180, y0: -1.1, y1: 1.1, xl: 'θ (°)', yl: 'U / pE', xt: [0, 90, 180], yt: [-1, 0, 1] });
      LAB.plot(ctx, g, function (d) { return -Math.cos(d * Math.PI / 180); }, 0, 180, LAB.COLORS.oxford, 2.5);
      var dd = deg() > 180 ? 360 - deg() : deg();
      ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(dd), g.y(-Math.cos(dd * Math.PI / 180)), 6, 0, 7); ctx.fill();
    }
  }

  function onDipole(p) { var cx = st.w * (st.w > 600 ? 0.31 : 0.5), cy = st.h * 0.46; return Math.hypot(p.x - cx, p.y - cy) < Math.min(st.w, st.h) * 0.32; }

  LAB.register('torque', {
    init: function () {
      var canvas = LAB.$('c-torque');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: onDipole,
        down: function (p) { if (!onDipole(p)) return false; dragging = true; om = 0; },
        move: function (p) {
          var cx = st.w * (st.w > 600 ? 0.31 : 0.5), cy = st.h * 0.46;
          th = Math.atan2(-(p.y - cy), p.x - cx); om = 0;
          var d = deg(); setTh(d > 180 ? 360 - d : d, true); update();
        },
        up: function () { dragging = false; },
      });
      LAB.range('t-E', function (v) { return v + ' × 10³ N/C'; }, function (v) { Ek = v; update(); });
      setTh = (function () {
        var el = LAB.$('t-th'), out = LAB.$('t-th-out');
        function apply(fromSim) { if (!fromSim) { th = +el.value * Math.PI / 180; om = 0; } out.textContent = el.value + '°'; }
        el.addEventListener('input', function () { apply(false); update(); });
        apply(false);
        return function (v, fromSim) { el.value = v; apply(fromSim); };
      })();
      LAB.$('t-free').addEventListener('change', function (e) { free = e.target.checked; om = 0; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
