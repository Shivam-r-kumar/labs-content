/* Activity 2: potential energy of a magnetic dipole, U = −m·B = −mB cosθ (zero at θ = 90°).
   θ = 0° is the bottom of the energy valley (stable), θ = 180° the top of the hill (unstable).
   Let go and the magnet swings down the curve; a little friction lets it settle at θ = 0°. */
(function () {
  var C = LAB.COLORS, R2D = MAG.R2D;
  var st, s = 1, m = 0.36, B = 0.25, phi = 120 / R2D, w0 = 0, running = false, target = null, phase = 0;
  var I = 9.1e-3, GAMMA = 0.7;           // moment of inertia (kg m²) and damping (s⁻¹) of the pivoted magnet
  var cx = 0, cy = 0, L = 120, gbox = null, Emark = null;

  function degNow() { return MAG.norm(phi) * R2D; }
  function thDeg() { var d = Math.abs(degNow()); return running ? d : Math.round(d); }
  function cosTh() { var t = thDeg(); return t === 90 ? 0 : Math.cos(t / R2D); }
  function U() { return -m * B * cosTh(); }
  function KE() { return 0.5 * I * w0 * w0; }
  function fJ(v) { return Math.abs(v) < 5e-7 ? '0 J' : (v < 0 ? '−' : '') + MAG.num(Math.abs(v)) + ' J'; }

  function update() {
    var t = thDeg(), u = U(), Wd = m * B * (1 - cosTh()), te = Math.round(t);
    LAB.$('e-th').textContent = te + '°';
    LAB.$('e-U').innerHTML = fJ(u);
    LAB.$('e-W').innerHTML = fJ(Wd);
    LAB.$('e-KE').innerHTML = running ? fJ(KE()) : '0 J <small>(held still)</small>';
    var state, cls = '';
    if (!running && te === 0) { state = 'stable equilibrium'; cls = 'ok'; }
    else if (!running && te === 180) { state = 'unstable equilibrium'; cls = 'pos'; }
    else if (running) state = 'swinging';
    else state = 'not in equilibrium';
    LAB.$('e-state').innerHTML = '<span class="tag ' + cls + '">' + state + '</span>';
    LAB.$('e-formula').innerHTML = '<span class="eq">U = −m·B = −mB cos θ</span><br>= −' + m.toFixed(2) + ' × ' + B.toFixed(2) + ' × cos ' + te + '° = <b>' + fJ(-m * B * (te === 90 ? 0 : Math.cos(te / R2D))) + '</b>' +
      '<br>Lowest U = −mB = ' + fJ(-m * B) + ' (θ = 0°), highest U = +mB = ' + fJ(m * B) + ' (θ = 180°)' +
      '<br>Work to turn it from 0° to ' + te + '°: <span class="eq">W = mB(1 − cos θ)</span> = <b>' + fJ(m * B * (1 - (te === 90 ? 0 : Math.cos(te / R2D)))) + '</b>';
    var x;
    if (running) {
      x = 'Let go, the magnet swings <b>down the energy curve</b>: potential energy turns into kinetic energy, it overshoots θ = 0°, climbs the other side and comes back, just like a ball rolling in a valley. Friction at the pivot slowly drains the energy, so it settles at the <b>bottom of the valley, θ = 0°</b>.';
      if (Emark !== null && Emark > m * B * 0.97) x = 'It started from (almost) the top of the hill at θ = 180°. The tiny nudge was enough: it falls all the way down and swings through θ = 0°. That is what <b>unstable</b> means.';
    } else if (te === 0) x = 'm points along B: this is the <b>lowest energy</b>, U = −mB. Pull it a little either way and the torque pulls it back, so θ = 0° is a <b>stable equilibrium</b>. Press <b>Nudge</b> to see it rock back.';
    else if (te === 180) x = 'm points against B: the <b>highest energy</b>, U = +mB, and the torque is zero, so it can balance here. But the slightest disturbance makes it swing away — an <b>unstable equilibrium</b>, like a ball on a hilltop. Press <b>Nudge</b>.';
    else x = 'You are holding the magnet at θ = ' + te + '°. Turning it from θ = 0° took work W = mB(1 − cos θ) = ' + fJ(Wd) + ', which is stored as potential energy. ' +
      (te === 90 ? 'At 90°, U = 0: that is just where NCERT chooses the zero of U. ' : '') + 'Press <b>Let go</b> to see the energy turn into motion.';
    LAB.$('e-explain').innerHTML = x;
  }

  function layout(w, h) {
    // the magnet, its angle marks and torque arrows sweep a circle of radius ≈ 0.62L + 45 round (cx, cy)
    var R;
    if (w >= 620) {
      var gw = Math.min(220, w * 0.26), gh = Math.min(124, h * 0.25);
      gbox = [w - gw - 22, 74, gw, gh];
      cx = (gbox[0] - 40) / 2 + 4; cy = h / 2 + 14;
      R = Math.min(cx - 8, cy - 62, h - 46 - cy);
    } else {
      var gh2 = LAB.clamp(h * 0.16, 60, 96);
      gbox = [52, h - gh2 - 40, w - 76, gh2];
      cx = w / 2; cy = (66 + gbox[1] - 44) / 2;
      R = Math.min(cx - 6, cy - 58, gbox[1] - 44 - cy);
      L = LAB.clamp((R - 34) / 0.6, 90, 300);
      return;
    }
    L = LAB.clamp((R - 45) / 0.62, 90, 300);
  }


  function step(dt) {
    var n = 20, h = dt / n, k = m * B / I;
    for (var i = 0; i < n; i++) {
      // semi-implicit Euler is plenty for a damped swing
      w0 += (-k * Math.sin(phi) - GAMMA * w0) * h;
      phi += w0 * h;
    }
    phi = MAG.norm(phi);
    if (Math.abs(w0) < 0.004 && Math.abs(MAG.norm(phi)) < 0.004) { phi = 0; w0 = 0; running = false; Emark = null; LAB.$('e-go').textContent = 'Let go'; }
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (running) { step(dt); update(); }
    else if (target !== null) {
      var d = MAG.norm(target - phi), stp = Math.min(Math.abs(d), dt * 3.2);
      phi += (d > 0 ? 1 : -1) * stp;
      if (Math.abs(MAG.norm(target - phi)) < 1e-4) { phi = target; target = null; }
      update();
    }
    phase = (phase + dt * 30 * (0.4 + B * 2)) % 1000;
    layout(w, h);
    MAG.uniform(ctx, w, h, LAB.clamp(34 * s * Math.sqrt(0.25 / B), 18, 64), 0, h, phase);
    // pivot stand
    ctx.fillStyle = 'rgba(0,33,71,.06)'; ctx.beginPath(); ctx.arc(cx, cy, L * 0.56, 0, Math.PI * 2); ctx.fill();
    LAB.dashed(ctx, cx, cy, cx + L * 0.74, cy, 'rgba(0,33,71,.5)', 1.5);
    MAG.bar(ctx, cx, cy, phi, L, L * 0.17);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    var t = thDeg();
    if (t >= 1) {
      MAG.angle(ctx, cx, cy, L * 0.62, 0, MAG.norm(phi), C.oxford);
      var mid = MAG.norm(phi) / 2, ra = L * 0.62 + 18;
      LAB.pill(ctx, 'θ = ' + Math.round(t) + '°', cx + Math.cos(mid) * ra, cy - Math.sin(mid) * ra, { bg: '#fff', color: C.oxford, size: 11.5 });
    }
    var by = w >= 620 ? h - 22 : gbox[1] - 26;
    LAB.pill(ctx, 'uniform B = ' + B.toFixed(2) + ' T', w - 14, by, { align: 'right', bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, 'U = ' + (Math.abs(U()) < 5e-7 ? '0' : LAB.sci(U(), 2, false)) + ' J', 14, by, { align: 'left', size: 12 });
    // U–θ graph from −180° to 180°
    var mb = m * B, g = LAB.graph(ctx, gbox[0], gbox[1], gbox[2], gbox[3], { x0: -180, x1: 180, y0: -mb * 1.2, y1: mb * 1.2, xl: 'θ (°)', yl: 'U', xt: [-180, 0, 180] });
    LAB.label(ctx, '+mB', gbox[0] - 6, g.y(mb), { size: 10.5, align: 'right', color: C.oxford });
    LAB.label(ctx, '−mB', gbox[0] - 6, g.y(-mb), { size: 10.5, align: 'right', color: C.oxford });
    LAB.plot(ctx, g, function (x) { return -mb * Math.cos(x / R2D); }, -180, 180, C.pos, 2.5, gbox);
    if (running) {
      var E = U() + KE();
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gbox[0], g.y(E)); ctx.lineTo(gbox[0] + gbox[2], g.y(E)); ctx.stroke(); ctx.restore();
      LAB.label(ctx, 'U + KE', gbox[0] + gbox[2] - 2, g.y(E) - 8, { size: 10, align: 'right', color: C.oxford });
    }
    var dx = g.x(degNow()), dy = g.y(U());
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    LAB.label(ctx, 'stable', g.x(0), g.y(-mb) - 10, { size: 10, color: '#117a4f' });
  }

  function hold() { running = false; w0 = 0; Emark = null; LAB.$('e-go').textContent = 'Let go'; }

  LAB.register('energy', {
    init: function () {
      var cv = LAB.$('c-energy');
      st = LAB.canvas(cv, function (x) { st = x; });
      function inGraph(p) { return gbox && p.x > gbox[0] - 40 && p.x < gbox[0] + gbox[2] + 16 && p.y > gbox[1] - 14 && p.y < gbox[1] + gbox[3] + 38; }
      function setFrom(p) {
        var deg = Math.round(Math.atan2(-(p.y - cy), p.x - cx) * R2D);
        [0, 90, -90, 180, -180].forEach(function (k) { if (Math.abs(deg - k) <= 2) deg = k; });
        hold(); target = null; phi = deg / R2D; update();
      }
      LAB.drag(cv, {
        hover: function (p) { return !inGraph(p) && Math.hypot(p.x - cx, p.y - cy) < L * 0.75; },
        down: function (p) { if (inGraph(p) || Math.hypot(p.x - cx, p.y - cy) < 10) return false; setFrom(p); },
        move: setFrom,
      });
      LAB.range('e-m', function (v) { return v.toFixed(2) + ' J T<sup>−1</sup>'; }, function (v) { m = v; update(); });
      LAB.range('e-B', function (v) { return v.toFixed(2) + ' T'; }, function (v) { B = v; update(); });
      LAB.$('e-pre').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { hold(); target = +b.dataset.a / R2D; update(); });
      });
      LAB.$('e-go').addEventListener('click', function () {
        if (running) { hold(); update(); return; }
        target = null; running = true; w0 = 0; Emark = U(); this.textContent = 'Hold';
        if (thDeg() < 0.5) { running = false; Emark = null; this.textContent = 'Let go'; }
        update();
      });
      LAB.$('e-nudge').addEventListener('click', function () {
        target = null;
        if (!running) { Emark = U(); running = true; LAB.$('e-go').textContent = 'Hold'; }
        w0 += 0.35;
        update();
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
