/* Activity 3: dipole in a uniform field. U = −pE cosθ, τ = pE sinθ, W(θ₁→θ₂) = pE(cosθ₁ − cosθ₂).
   Drag to rotate; released, it swings about θ = 0 (stable) with a little damping. */
(function () {
  var C = LAB.COLORS;
  var P = 4e-8;                        // ±1 μC, 4 cm apart
  var st, s = 1, E = 5e4, th = 2.2, om = 0, swinging = false, grab = null, drag = false, lay = {};

  function deg(a) { var d = ((a * 180 / Math.PI) % 360 + 360) % 360; return d > 180 ? 360 - d : d; }
  function U(a) { return -P * E * Math.cos(a); }
  function mj(e) { return Math.abs(e) < 1e-9 ? '0 J' : LAB.sci(e, 3, true) + ' J'; }

  function update() {
    LAB.$('dU-th').textContent = deg(th).toFixed(0) + '°';
    var u = LAB.$('dU-U'); u.innerHTML = mj(U(th)); u.className = LAB.signClass(Math.abs(U(th)) < 1e-9 ? 0 : U(th));
    LAB.$('dU-tau').innerHTML = (Math.abs(Math.sin(th)) < 1e-3 ? '0' : LAB.sci(Math.abs(P * E * Math.sin(th)), 3, true)) + ' N m';
    LAB.$('dU-W').innerHTML = grab === null ? '—' : mj(U(th) - U(grab));
    var d = deg(th), t;
    if (d < 3) t = 'At θ = 0° the dipole points along the field: U = −pE is the <b>lowest</b> it can be and there is no torque. This is <b>stable equilibrium</b>: nudge it and it swings back.';
    else if (d > 177) t = 'At θ = 180° the dipole points against the field: U = +pE is the <b>highest</b>. The torque is zero, but the slightest nudge makes it flip round: <b>unstable equilibrium</b>.';
    else if (Math.abs(d - 90) < 3) t = 'At θ = 90°, U = 0 (this is where the zero of U is chosen) and the torque pE sinθ is at its <b>largest</b>.';
    else t = 'The field pushes +q one way and −q the other, giving a torque <b>τ = pE sinθ</b> that turns the dipole towards the field. Turning it from θ₁ to θ₂ takes work <b>W = pE(cosθ₁ − cosθ₂)</b>, stored as potential energy <b>U = −pE cosθ</b>.';
    if (swinging) t += ' Released, it swings about θ = 0, trading potential energy for rotational kinetic energy.';
    LAB.$('dU-explain').innerHTML = t;
  }

  function frame(dt) {
    if (swinging && !drag) {
      var I = 2.2e-4, damp = 0.45, sub = 6, h = Math.min(dt, 0.05) / sub; // I chosen so it swings at a watchable ~3 rad/s
      for (var i = 0; i < sub; i++) { om += (-P * E * Math.sin(th) / I - damp * om) * h; th += om * h; }
      if (Math.abs(om) < 0.02 && Math.abs(Math.sin(th)) < 0.01) swinging = false;
      update();
    }
    var ctx = st.ctx, w = st.w, hh = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, hh);
    var wide = w > 620;
    var fw = wide ? w * 0.55 : w, fh = wide ? hh : hh * 0.58;
    lay.cx = fw / 2; lay.cy = wide ? hh / 2 + 18 : 66 + (fh - 66) / 2; lay.L = Math.min(fw, fh - 80) * (wide ? 0.26 : 0.34);
    // field lines
    for (var y = 66; y < fh - 10; y += Math.max(34, (fh - 70) / 7)) LAB.arrow(ctx, 16, y, fw - 40, 0, 'rgba(0,33,71,.18)', 1.4);
    LAB.pill(ctx, 'E = ' + (E / 1e4).toFixed(0) + ' × 10⁴ N/C →', fw / 2, fh - 18, { bg: '#fff', color: C.oxford, size: 11 });
    // dipole: +q at the head of p
    var dx = Math.cos(th) * lay.L, dy = -Math.sin(th) * lay.L;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lay.cx - dx, lay.cy - dy); ctx.lineTo(lay.cx + dx, lay.cy + dy); ctx.stroke();
    LAB.arrow(ctx, lay.cx - dx * 0.5, lay.cy - dy * 0.5, dx, dy, C.yellow, 4);
    LAB.label(ctx, 'p', lay.cx + dx * 0.6 - dy * 0.15, lay.cy + dy * 0.6 + dx * 0.15 - 4, { size: 14, weight: 800, color: C.oxford });
    // forces on the charges
    var fl = 34 * s;
    LAB.arrow(ctx, lay.cx + dx, lay.cy + dy, fl, 0, C.pos, 3);
    LAB.arrow(ctx, lay.cx - dx, lay.cy - dy, -fl, 0, C.neg, 3);
    LAB.chargeBall(ctx, lay.cx + dx, lay.cy + dy, 1, 15, '+q');
    LAB.chargeBall(ctx, lay.cx - dx, lay.cy - dy, -1, 15, '−q');
    // θ arc
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.3; LAB.dashed(ctx, lay.cx, lay.cy, lay.cx + lay.L * 0.9, lay.cy);
    var a = Math.atan2(Math.sin(th), Math.cos(th));
    ctx.beginPath(); ctx.arc(lay.cx, lay.cy, 26, 0, -a, a > 0); ctx.stroke();
    LAB.label(ctx, 'θ', lay.cx + 38 * Math.cos(-a / 2), lay.cy + 38 * Math.sin(-a / 2), { size: 12, weight: 700, color: C.oxford });
    // U(θ) graph
    var gx, gy, gw, gh;
    if (wide) { gx = fw + 46; gy = 70; gw = w - gx - 22; gh = Math.min(200, hh - 150); }
    else { gx = 52; gy = fh + 20; gw = w - gx - 22; gh = hh - fh - 70; }
    if (gh > 60 && gw > 120) {
      var pe = P * E, g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 360, y0: -pe * 1.15, y1: pe * 1.15, xl: 'θ (°)', yl: 'U', xt: [0, 90, 180, 270, 360] });
      LAB.plot(ctx, g, function (d) { return -pe * Math.cos(d * Math.PI / 180); }, 0, 360, C.pos, 2.5, [gx, gy, gw, gh]);
      var dd = ((a * 180 / Math.PI) + 360) % 360;
      ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(dd), g.y(U(th)), 6, 0, Math.PI * 2); ctx.fill();
      LAB.label(ctx, 'U = −pE cosθ', gx + gw - 4, gy + 12, { size: 11.5, align: 'right', color: C.oxford });
    }
  }

  function onDipole(p) {
    var dx = Math.cos(th) * lay.L, dy = -Math.sin(th) * lay.L;
    return Math.hypot(p.x - (lay.cx + dx), p.y - (lay.cy + dy)) < 26 || Math.hypot(p.x - (lay.cx - dx), p.y - (lay.cy - dy)) < 26;
  }

  LAB.register('dipole', {
    init: function () {
      var canvas = LAB.$('c-dipole');
      st = LAB.canvas(canvas, function (z) { st = z; });
      var flip = 1;
      LAB.drag(canvas, {
        hover: onDipole,
        down: function (p) {
          if (!onDipole(p)) return false;
          drag = true; swinging = false; om = 0; grab = th;
          var dx = Math.cos(th) * lay.L, dy = -Math.sin(th) * lay.L;
          flip = Math.hypot(p.x - (lay.cx + dx), p.y - (lay.cy + dy)) < Math.hypot(p.x - (lay.cx - dx), p.y - (lay.cy - dy)) ? 1 : -1;
          update();
        },
        move: function (p) {
          var ang = Math.atan2(-(p.y - lay.cy), p.x - lay.cx) + (flip < 0 ? Math.PI : 0);
          // keep θ continuous so the work sign is right when passing 180°
          while (ang - th > Math.PI) ang -= 2 * Math.PI; while (ang - th < -Math.PI) ang += 2 * Math.PI;
          th = ang; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('dU-E', function (v) { return v + ' × 10<sup>4</sup> N/C'; }, function (v) { E = v * 1e4; update(); });
      document.querySelectorAll('#act-dipole [data-a]').forEach(function (b) {
        b.addEventListener('click', function () { swinging = false; om = 0; grab = th; th = +b.dataset.a * Math.PI / 180; update(); });
      });
      LAB.$('dU-go').addEventListener('click', function () { if (Math.abs(Math.sin(th)) < 1e-3 && Math.cos(th) < 0) th += 0.02; swinging = true; om = 0; grab = null; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
