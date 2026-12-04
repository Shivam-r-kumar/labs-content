/* Activity 1: E = Σ kQ r̂ / r² at any point. A movable probe reads the field; arrows show it everywhere. */
(function () {
  var st, s = 1, ppm, grid = true, drag = null;
  var Q = [{ x: -0.08, y: 0.02, q: 2 }, { x: 0.12, y: 0.02, q: 0 }, { x: 0.02, y: -0.14, q: 0 }];
  var probe = { x: 0.08, y: -0.06 };
  var SUB = ['₁', '₂', '₃'];

  function px(p) { return { x: st.w / 2 + p.x * ppm, y: st.h / 2 + p.y * ppm }; }
  function m(p) { return { x: (p.x - st.w / 2) / ppm, y: (p.y - st.h / 2) / ppm }; }
  function E(x, y) {
    var ex = 0, ey = 0;
    Q.forEach(function (c) {
      if (!c.q) return;
      var dx = x - c.x, dy = y - c.y, r = Math.max(Math.hypot(dx, dy), 0.008), e = LAB.K * c.q * 1e-9 / (r * r);
      ex += e * dx / r; ey += e * dy / r;
    });
    return { x: ex, y: ey, mag: Math.hypot(ex, ey) };
  }
  function nc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' nC'; }
  function arrowLen(mag) { return LAB.clamp((Math.log10(mag) - 1.3) * 11 * s, 4, 26 * s); }

  function update() {
    var e = E(probe.x, probe.y);
    LAB.$('p-E').innerHTML = e.mag < 1 ? '≈ 0 N/C' : LAB.sci(e.mag, 2) + ' N/C';
    var ang = (Math.atan2(-e.y, e.x) * 180 / Math.PI + 360) % 360;
    LAB.$('p-dir').textContent = e.mag < 1 ? '-' : ang.toFixed(0) + '° from →';
    LAB.$('p-F').innerHTML = e.mag < 1 ? '0 N' : LAB.sci(e.mag * 1e-9, 2) + ' N';
    var n = Q.filter(function (c) { return c.q; }).length, one = n === 1 ? Q.filter(function (c) { return c.q; })[0] : null, t;
    if (!n) t = 'No charges, no field. Set a charge with the sliders.';
    else if (one) {
      var r = Math.hypot(probe.x - one.x, probe.y - one.y);
      t = 'The electric field is the force a tiny <b>+1 C test charge</b> would feel, per coulomb: E = F/q₀. Around a single charge E = kQ/r². Here r = ' + (r * 100).toFixed(1) + ' cm, so E = 9×10⁹ × ' + Math.abs(one.q) + '×10⁻⁹ / ' + r.toFixed(3) + '² ≈ ' + LAB.sci(e.mag, 2) + ' N/C. ' +
        (one.q > 0 ? 'It points <b>away from</b> a positive charge.' : 'It points <b>towards</b> a negative charge.') + ' Double the distance and E falls to a quarter.';
    } else t = 'With several charges, the field at a point is the <b>vector sum</b> of the fields of each charge (superposition). The field exists at every point, whether or not a test charge is there.';
    LAB.$('p-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx; s = LAB.scale(st); ppm = Math.min(st.w, st.h * 1.35) / 0.6;
    ctx.clearRect(0, 0, st.w, st.h);
    if (grid) {
      var step = Math.max(30, 38 * s);
      for (var gy = step / 2; gy < st.h; gy += step) for (var gx = step / 2; gx < st.w; gx += step) {
        var p = m({ x: gx, y: gy }), e = E(p.x, p.y);
        if (e.mag < 1) continue;
        var near = Q.some(function (c) { return c.q && Math.hypot(p.x - c.x, p.y - c.y) * ppm < 24; });
        if (near) continue;
        var L = arrowLen(e.mag), a = Math.min(1, 0.25 + (Math.log10(e.mag) - 1) * 0.18);
        ctx.save(); ctx.globalAlpha = LAB.clamp(a, 0.2, 0.9);
        LAB.arrow(ctx, gx - e.x / e.mag * L / 2, gy - e.y / e.mag * L / 2, e.x / e.mag * L, e.y / e.mag * L, '#56677f', 1.6);
        ctx.restore();
      }
    }
    Q.forEach(function (c, i) {
      if (!c.q) return;
      var P = px(c);
      LAB.chargeBall(ctx, P.x, P.y, c.q, 20 * Math.max(0.8, s), (c.q > 0 ? '+' : '−') + Math.abs(c.q));
      LAB.label(ctx, 'Q' + SUB[i], P.x, P.y - 30 * Math.max(0.8, s), { size: 12, weight: 800, color: '#002147' });
    });
    var Pp = px(probe), e2 = E(probe.x, probe.y);
    if (e2.mag > 1) { var L2 = LAB.clamp((Math.log10(e2.mag) - 1) * 30 * s, 14, 120 * s); LAB.arrow(ctx, Pp.x, Pp.y, e2.x / e2.mag * L2, e2.y / e2.mag * L2, LAB.COLORS.pos, 4); }
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(Pp.x, Pp.y, 10, 0, 7); ctx.fill(); ctx.stroke();
    LAB.pill(ctx, e2.mag < 1 ? 'E ≈ 0' : 'E = ' + LAB.sci(e2.mag, 2, false) + ' N/C', Pp.x, Pp.y + 26, { size: 11.5 });
    LAB.label(ctx, 'arrow length grows with E (log scale)', st.w - 12, st.h - 16, { size: 11, align: 'right' });
  }

  function hit(p) {
    var P = px(probe); if (Math.hypot(p.x - P.x, p.y - P.y) < 22) return 'probe';
    for (var i = 0; i < 3; i++) { if (!Q[i].q) continue; var C = px(Q[i]); if (Math.hypot(p.x - C.x, p.y - C.y) < 26) return i; }
    return null;
  }

  LAB.register('probe', {
    init: function () {
      var canvas = LAB.$('c-probe');
      st = LAB.canvas(canvas, function (x) { st = x; ppm = Math.min(st.w, st.h * 1.35) / 0.6; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) !== null; },
        down: function (p) { drag = hit(p); if (drag === null) { probe = m(p); update(); drag = 'probe'; } },
        move: function (p) {
          var v = m(p), lx = st.w / 2 / ppm - 0.01, ly = st.h / 2 / ppm - 0.01;
          v.x = LAB.clamp(v.x, -lx, lx); v.y = LAB.clamp(v.y, -ly, ly);
          if (drag === 'probe') probe = v; else { Q[drag].x = v.x; Q[drag].y = v.y; }
          update();
        },
        up: function () { drag = null; },
      });
      for (var i = 0; i < 3; i++) (function (i) { LAB.range('p-q' + i, nc, function (v) { Q[i].q = v; update(); }); })(i);
      LAB.$('p-grid').addEventListener('change', function (e) { grid = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
