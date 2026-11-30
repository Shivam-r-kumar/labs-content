/* Activity 1: torque on a bar magnet in a uniform field B (pointing right).
   The field pushes the N end along B and the S end against B: equal and opposite forces (a couple),
   so the net force is zero but there is a torque τ = m × B, |τ| = mB sinθ. Drag the magnet to turn it. */
(function () {
  var C = LAB.COLORS, R2D = MAG.R2D;
  var st, s = 1, m = 0.36, B = 0.25, phi = 30 / R2D, target = null, phase = 0;
  var cx = 0, cy = 0, L = 120, gbox = null;

  function thDeg() { return Math.round(Math.abs(MAG.norm(phi)) * R2D); }      // angle between m and B, 0–180°
  function sinTh() { var t = thDeg(); return t === 0 || t === 180 ? 0 : Math.sin(t / R2D); }
  function tau() { return m * B * sinTh(); }

  function update() {
    var t = thDeg(), T = tau(), side = MAG.norm(phi);
    LAB.$('t-th').textContent = t + '°';
    LAB.$('t-tau').innerHTML = MAG.num(T) + ' N m';
    LAB.$('t-dir').innerHTML = T === 0 ? 'no turning' : side > 0 ? 'clockwise <small>(τ into the page ⊗)</small>' : 'anticlockwise <small>(τ out of the page ⊙)</small>';
    LAB.$('t-max').innerHTML = MAG.num(m * B) + ' N m';
    LAB.$('t-formula').innerHTML = '<span class="eq">τ = m × B,  |τ| = mB sin θ</span><br>= ' + m.toFixed(2) + ' × ' + B.toFixed(2) + ' × sin ' + t + '°' +
      '<br>= <b>' + MAG.num(T) + ' N m</b>' +
      (T > 0 ? '<br>Working backwards: <span class="eq">m = τ / (B sin θ)</span> = ' + MAG.num(T) + ' / (' + B.toFixed(2) + ' × ' + (+sinTh().toFixed(3)) + ') = <b>' + m.toFixed(2) + ' J T<sup>−1</sup></b>' : '');
    var x;
    if (t === 0) x = 'The magnet points <b>along B</b> (θ = 0°). The two pushes act along the same line, so they cancel completely: <b>no force and no torque</b>. Left alone, this is where a magnet settles — a compass needle does exactly this.';
    else if (t === 180) x = 'The magnet points <b>exactly against B</b> (θ = 180°). The pushes again act along one line, so the torque is <b>zero</b> — but turn it even slightly and the torque spins it right round. Balanced, but on a knife-edge.';
    else if (t === 90) x = 'At θ = 90° the pushes on the ends are as far apart as they can be, so the torque is the <b>largest possible</b>: τ = mB = ' + MAG.num(m * B) + ' N m. This is why sin θ appears: the torque depends on how far apart the two lines of push are.';
    else x = 'The field pushes the N end <b>along B</b> and the S end <b>against B</b>. These forces are equal and opposite, so the <b>net force is zero</b> (the magnet does not slide), but they form a couple that turns the magnet ' + (side > 0 ? 'clockwise' : 'anticlockwise') + ', <b>towards B</b>. ' +
      (t < 90 ? 'Turn it further: τ = mB sin θ grows until θ = 90°.' : 'Past 90° the torque gets smaller again, falling to zero at 180°.');
    x += ' Doubling m or B doubles the torque.';
    LAB.$('t-explain').innerHTML = x;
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


  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (target !== null) {
      var d = MAG.norm(target - phi), stp = Math.min(Math.abs(d), dt * 3.2);
      phi += (d > 0 ? 1 : -1) * stp;
      if (Math.abs(MAG.norm(target - phi)) < 1e-4) { phi = target; target = null; }
      update();
    }
    phase = (phase + dt * 30 * (0.4 + B * 2)) % 1000;
    layout(w, h);
    var gap = LAB.clamp(34 * s * Math.sqrt(0.25 / B), 18, 64);
    MAG.uniform(ctx, w, h, gap, 0, h, phase);
    var thick = L * 0.17, a = phi, t = thDeg();
    // B direction through the centre, and the angle θ
    LAB.dashed(ctx, cx, cy, cx + L * 0.74, cy, 'rgba(0,33,71,.5)', 1.5);
    // lines of action of the two pushes, and the pushes themselves
    var d0 = L * 0.39, nx = cx + Math.cos(a) * d0, ny = cy - Math.sin(a) * d0, sxp = cx - Math.cos(a) * d0, syp = cy + Math.sin(a) * d0;
    var fl = (42 + 26 * Math.min(1, m * B / 0.2)) * s;
    if (Math.abs(ny - syp) > 6) {
      LAB.dashed(ctx, nx - L * 0.5, ny, nx + fl + 10, ny, 'rgba(220,20,60,.4)', 1.2);
      LAB.dashed(ctx, sxp - fl - 10, syp, sxp + L * 0.5, syp, 'rgba(31,116,214,.4)', 1.2);
    }
    MAG.bar(ctx, cx, cy, a, L, thick);
    MAG.push(ctx, nx, ny, fl, C.pos);
    MAG.push(ctx, sxp, syp, -fl, C.neg);
    LAB.label(ctx, 'F', nx + fl * 0.62, ny - 13, { size: 13, weight: 800, color: C.pos });
    LAB.label(ctx, 'F', sxp - fl * 0.62, syp - 13, { size: 13, weight: 800, color: C.neg });
    // m: the arrow drawn on the magnet, labelled beside it
    var ml = a - Math.PI / 2, mo = thick * 0.5 + 13;
    LAB.label(ctx, 'm', cx + Math.cos(a) * L * 0.18 + Math.cos(ml) * mo, cy - Math.sin(a) * L * 0.18 - Math.sin(ml) * mo, { size: 14, weight: 800, color: C.oxford });
    // angle θ, marked outside the magnet
    if (t > 0) {
      var ra = L * 0.62;
      MAG.angle(ctx, cx, cy, ra, 0, MAG.norm(a), C.oxford);
      var na = MAG.norm(a), lp = na + (na >= 0 ? 0.24 : -0.24);   // just beyond the N end, clear of the pushes
      LAB.pill(ctx, 'θ = ' + t + '°', cx + Math.cos(lp) * (ra + 18), cy - Math.sin(lp) * (ra + 18), { bg: '#fff', color: C.oxford, size: 11.5 });
    }
    // torque: curved arrows at both ends, turning m towards B
    var T = tau();
    if (T > 0) {
      var sense = MAG.norm(a) > 0 ? -1 : 1, span = (0.25 + 0.6 * sinTh()), rr = L / 2 + 8;
      [a, a + Math.PI].forEach(function (b) {
        MAG.turn(ctx, cx, cy, rr, b - sense * span / 2, b + sense * span / 2, C.oxford, 3.2);
      });
      var lb = a + Math.PI / 2;
      LAB.pill(ctx, 'τ = ' + LAB.sci(T, 2, false) + ' N m', cx + Math.cos(lb) * (thick * 0.5 + 30), cy - Math.sin(lb) * (thick * 0.5 + 30), { size: 11.5 });
    }
    // labels
    var bx = gbox[0] + gbox[2], by = w >= 620 ? h - 22 : gbox[1] - 26;
    LAB.pill(ctx, 'uniform B = ' + B.toFixed(2) + ' T', w - 14, by, { align: 'right', bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, 'net force = 0', 14, by, { align: 'left', bg: '#fff', color: C.oxford, size: 11.5 });
    // τ–θ graph
    var g = LAB.graph(ctx, gbox[0], gbox[1], gbox[2], gbox[3], { x0: 0, x1: 180, y0: 0, y1: m * B * 1.15, xl: 'θ (°)', yl: 'τ (N m)', xt: [0, 90, 180] });
    ctx.save(); ctx.strokeStyle = '#e8edf4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gbox[0], g.y(m * B)); ctx.lineTo(bx, g.y(m * B)); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'mB', gbox[0] - 6, g.y(m * B), { size: 10.5, align: 'right', color: C.oxford });
    LAB.plot(ctx, g, function (x) { return m * B * Math.sin(x / R2D); }, 0, 180, C.pos, 2.5, gbox);
    LAB.dashed(ctx, g.x(t), g.y(0), g.x(t), g.y(T), 'rgba(0,33,71,.4)', 1.2);
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(t), g.y(T), 5, 0, Math.PI * 2); ctx.fill();
  }

  LAB.register('torque', {
    init: function () {
      var cv = LAB.$('c-torque');
      st = LAB.canvas(cv, function (x) { st = x; });
      function inGraph(p) { return gbox && p.x > gbox[0] - 40 && p.x < gbox[0] + gbox[2] + 16 && p.y > gbox[1] - 14 && p.y < gbox[1] + gbox[3] + 38; }
      function setFrom(p) {
        var a = Math.atan2(-(p.y - cy), p.x - cx), deg = Math.round(a * R2D);
        [0, 90, -90, 180, -180].forEach(function (k) { if (Math.abs(deg - k) <= 2) deg = k; });
        phi = deg / R2D; target = null; update();
      }
      LAB.drag(cv, {
        hover: function (p) { return !inGraph(p) && Math.hypot(p.x - cx, p.y - cy) < L * 0.75; },
        down: function (p) { if (inGraph(p) || Math.hypot(p.x - cx, p.y - cy) < 10) return false; setFrom(p); },
        move: setFrom,
      });
      LAB.range('t-m', function (v) { return v.toFixed(2) + ' J T<sup>−1</sup>'; }, function (v) { m = v; update(); });
      LAB.range('t-B', function (v) { return v.toFixed(2) + ' T'; }, function (v) { B = v; update(); });
      LAB.$('t-pre').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { target = +b.dataset.a / R2D; });
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
