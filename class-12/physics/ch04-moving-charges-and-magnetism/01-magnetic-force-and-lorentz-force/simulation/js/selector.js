/* Activity 2: Lorentz force F = q(E + v × B) in crossed fields (a velocity selector).
   E points down (top plate +), B points into the page. For a positive charge moving right,
   qE is down and q(v × B) is up; they cancel when v = E/B, whatever the charge or mass.
   Paths are worked out exactly in real units (metres, seconds) and played back in slow motion. */
(function () {
  var C = LAB.COLORS, GREEN = '#117a4f';
  var PARTS = {
    p: { name: 'proton', q: 1, m: 1.673e-27 },
    e: { name: 'electron', q: -1, m: 9.109e-31 },
    a: { name: 'alpha particle', q: 2, m: 6.645e-27 },
  };
  var LP = 0.12, GAP = 0.04, X0 = -0.03, XS = 0.17, SLIT = 0.0015, YMAX = 0.032;   // metres
  var st, s = 1, kind = 'p', E = 40, B = 80, v = 4, Eon = true, Bon = true;      // E in kV/m, B in mT, v in 10⁵ m/s
  var shots = [], beam = null, ppm = 1, ox = 0, oy = 0, DUR = 2.4;

  function Ef() { return Eon ? E * 1e3 : 0; }
  function Bf() { return Bon ? B * 1e-3 : 0; }
  function vSel() { return E * 1e3 / (B * 1e-3); }

  /**
   * Path of a particle fired at the given speed: [[x, y, t], ...] plus whether it got through the slit.
   * Inside the plates the motion is exact: with B on, the velocity is the drift E/B (along x) plus a part
   * Δ = v − E/B that turns at Ω = qB/m, so x = (E/B)t + (Δ/Ω) sin Ωt and y = (Δ/Ω)(1 − cos Ωt).
   * With B off it is a parabola, y = −½(qE/m)t².
   */
  function trace(P, speed) {
    var q = P.q * LAB.E, m = P.m, e = Ef(), b = Bf(), qm = q / m;
    var Om = qm * b, vd = b ? e / b : 0, D = speed - vd;
    function at(t) {
      if (b) { var c = Math.cos(Om * t), sn = Math.sin(Om * t); return { x: vd * t + D / Om * sn, y: D / Om * (1 - c), vx: vd + D * c, vy: D * sn }; }
      return { x: speed * t, y: -0.5 * qm * e * t * t, vx: speed, vy: -qm * e * t };
    }
    function bad(p) { return Math.abs(p.y) >= GAP / 2 || p.x >= LP || p.x < 0; }
    var tEnd, hit = null;
    if (b && 2 * Math.abs(D / Om) < GAP / 2 && vd > Math.abs(D)) {
      // never reaches a plate and always moves forward: find the exit time by bisection on x
      var lo = 0, hi = LP / (vd - Math.abs(D));
      for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (at(mid).x < LP) lo = mid; else hi = mid; }
      tEnd = hi;
    } else {
      var T = b ? 2 * Math.PI / Math.abs(Om) : Infinity, dt = Math.min(LP / Math.max(speed, vd) / 400, T / 48), t0 = 0, n = 0;
      while (n < 400000) { var t1 = t0 + dt; if (bad(at(t1))) { var a = t0, z = t1; for (var j = 0; j < 50; j++) { var md = (a + z) / 2; if (bad(at(md))) z = md; else a = md; } tEnd = z; break; } t0 = t1; n++; }
      if (tEnd === undefined) tEnd = t0;
    }
    var pe = at(tEnd);
    if (Math.abs(pe.y) >= GAP / 2 - 1e-9) hit = 'plate'; else if (pe.x < 0) hit = 'back';
    var t = (0 - X0) / speed, pts = [[X0, 0, 0]];
    for (var k = 0; k <= 500; k++) { var p = at(tEnd * k / 500); pts.push([p.x, LAB.clamp(p.y, -GAP / 2, GAP / 2), t + tEnd * k / 500]); }
    t += tEnd;
    var pass = false, x = pe.x, y = LAB.clamp(pe.y, -GAP / 2, GAP / 2), vx = pe.vx, vy = pe.vy;
    if (!hit && vx > 0) {
      var tt = (XS - x) / vx, y2 = y + vy * tt;
      if (Math.abs(y2) > YMAX) { tt = (Math.sign(y2) * YMAX - y) / vy; y2 = Math.sign(y2) * YMAX; pts.push([x + vx * tt, y2, t + tt]); }
      else {
        pts.push([XS, y2, t + tt]);
        pass = Math.abs(y2) < SLIT;
        if (pass) { var t3 = 0.016 / vx; pts.push([XS + 0.016, y2 + vy * t3, t + tt + t3]); }
      }
    }
    return { pts: pts, pass: pass, hit: hit, speed: speed, P: P };
  }

  function fire(speed, delay) {
    var sh = trace(PARTS[kind], speed);
    sh.t = -(delay || 0); sh.T = sh.pts[sh.pts.length - 1][2];
    shots.push(sh);
    if (shots.length > 24) shots.shift();
    return sh;
  }

  function fmtV(x) { return LAB.sci(x, 2, true) + ' m/s'; }

  function update() {
    var P = PARTS[kind], q = Math.abs(P.q) * LAB.E, sp = v * 1e5, FE = q * Ef(), FB = q * sp * Bf(), net = P.q * LAB.E * (sp * Bf() - Ef());
    LAB.$('s-FE').innerHTML = FE ? LAB.sci(FE, 2, true) + ' N' : '0 N';
    LAB.$('s-FB').innerHTML = FB ? LAB.sci(FB, 2, true) + ' N' : '0 N';
    var tiny = Math.abs(net) <= 1e-3 * Math.max(FE, FB, 1e-40);
    LAB.$('s-Fn').innerHTML = tiny ? '0 N' : LAB.sci(Math.abs(net), 2, true) + ' N ' + (net > 0 ? 'up' : 'down');
    LAB.$('s-vs').innerHTML = fmtV(vSel());
    LAB.$('s-formula').innerHTML = '<span class="eq">F = q (E + v × B)</span><br>Balanced when <span class="eq">qE = qvB</span>, so <span class="eq">v = E/B</span><br>= ' + LAB.sci(E * 1e3, 1, true) + ' / ' + (B * 1e-3).toFixed(3) + ' = <b>' + fmtV(vSel()) + '</b><br>Your speed: ' + fmtV(sp);
    var t, d = (sp - vSel()) / vSel(), towards = P.q > 0 ? 'bottom (−)' : 'top (+)';
    if (!Eon && !Bon) t = 'Both fields are off, so there is <b>no force</b> and every particle flies straight on.';
    else if (Eon && !Bon) t = 'Only the <b>electric force</b> qE acts. It is constant and does not depend on speed, so the ' + P.name + ' bends in a <b>parabola</b> towards the ' + towards + ' plate, like a ball thrown sideways.';
    else if (!Eon && Bon) t = 'Only the <b>magnetic force</b> q(v × B) acts. It is always at right angles to v, so it changes the direction but <b>not the speed</b>: the ' + P.name + ' moves on a <b>circular arc</b>.';
    else if (Math.abs(d) < 0.005) t = '<b>qE = qvB</b>: the electric and magnetic forces are equal and opposite, so the net Lorentz force is zero and the ' + P.name + ' flies <b>straight through the slit</b>. This only happens at <b>v = E/B</b>.';
    else if (d < 0) t = 'This ' + P.name + ' is <b>slower</b> than E/B, so the magnetic force qvB is smaller than the electric force qE. The electric force wins and it bends towards the ' + towards + ' plate.';
    else t = 'This ' + P.name + ' is <b>faster</b> than E/B, so the magnetic force qvB is bigger than qE. The magnetic force wins and bends it the other way.';
    if (Eon && Bon) t += ' ' + (P.q < 0 ? 'For a negative charge <b>both</b> forces reverse, so the same speed E/B still passes.' : 'The balance speed E/B does not depend on the charge or the mass, so this device <b>selects a speed</b>.');
    if (beam && beam.done) {
      var through = beam.shots.filter(function (sh) { return sh.pass; });
      var exact = through.every(function (sh) { return Math.abs(sh.speed / beam.vs - 1) < 0.01; });
      t += ' Mixed beam: <b>' + through.length + ' of ' + beam.shots.length + '</b> got through' + (!through.length ? '.' : exact ? ', all with <b>v = E/B</b> = ' + LAB.sci(beam.vs, 2, true) + ' m/s.' :
        ', some of them not at E/B. A light electron runs round tiny loops while it drifts along at E/B, so whether it lines up with the slit depends on where its last loop ends. Heavier ions are selected much more cleanly.');
    }
    LAB.$('s-explain').innerHTML = t;
  }

  function X(x) { return ox + x * ppm; }
  function Y(y) { return oy - y * ppm; }

  function pointAt(sh, tt) {
    var p = sh.pts, i = 1;
    while (i < p.length - 1 && p[i][2] < tt) i++;
    var a = p[i - 1], b = p[i], f = b[2] > a[2] ? LAB.clamp((tt - a[2]) / (b[2] - a[2]), 0, 1) : 1;
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, i: i };
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(64, 54 * s + 14), bottom = w < 600 ? 92 : 64;
    ppm = Math.min((w - 28) / 0.235, (h - top - bottom) / 0.085);
    ox = (w - 0.235 * ppm) / 2 + 0.045 * ppm; oy = top + (h - top - bottom) / 2;
    // field region
    var fx0 = X(0), fx1 = X(LP), fy0 = Y(GAP / 2), fy1 = Y(-GAP / 2);
    ctx.fillStyle = 'rgba(0,33,71,.035)'; ctx.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
    var sp = Math.max(22, 30 * s), cols = Math.max(2, Math.round((fx1 - fx0) / sp)), rws = Math.max(1, Math.round((fy1 - fy0) / sp));
    for (var i = 0; i < cols; i++) for (var j = 0; j < rws; j++) {
      var gx = fx0 + (i + 0.5) * (fx1 - fx0) / cols, gy = fy0 + (j + 0.5) * (fy1 - fy0) / rws;
      if (Bon) {
        ctx.strokeStyle = 'rgba(0,33,71,.3)'; ctx.lineWidth = 1.3; var d = 4;
        ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI * 2); ctx.moveTo(gx - d, gy - d); ctx.lineTo(gx + d, gy + d); ctx.moveTo(gx + d, gy - d); ctx.lineTo(gx - d, gy + d); ctx.stroke();
      }
      if (Eon && i % 2 === 1 && j === 0) LAB.arrow(ctx, gx + sp / 2, fy0 + 6, 0, fy1 - fy0 - 12, 'rgba(220,20,60,.22)', 1.6);
    }
    // plates
    ctx.fillStyle = Eon ? C.pos : '#b9c3d1'; LAB.roundRect(ctx, fx0, fy0 - 10, fx1 - fx0, 9, 3); ctx.fill();
    ctx.fillStyle = Eon ? C.neg : '#b9c3d1'; LAB.roundRect(ctx, fx0, fy1 + 1, fx1 - fx0, 9, 3); ctx.fill();
    if (Eon) for (var k = 0; k < 6; k++) {
      var px = fx0 + (k + 0.5) * (fx1 - fx0) / 6;
      LAB.charge(ctx, px, fy0 - 5.5, 1, 4); LAB.charge(ctx, px, fy1 + 5.5, -1, 4);
    }
    LAB.label(ctx, (Eon ? 'E ↓ ' + E + ' kV/m' : 'E off') + '   ·   ' + (Bon ? 'B ⊗ ' + B + ' mT' : 'B off'), (fx0 + fx1) / 2, fy0 - 24, { size: 12, color: C.oxford, weight: 700 });
    // source and slit screen
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, X(X0) - 26, oy - 9, 24, 18, 4); ctx.fill();
    LAB.label(ctx, 'source', X(X0) - 14, oy + 22, { size: 10.5 });
    ctx.fillStyle = '#7d8aa0';
    ctx.fillRect(X(XS) - 3, Y(YMAX), 6, Y(SLIT) - Y(YMAX)); ctx.fillRect(X(XS) - 3, Y(-SLIT), 6, Y(-YMAX) - Y(-SLIT));
    LAB.label(ctx, 'slit', X(XS), Y(YMAX) - 10, { size: 10.5 });
    LAB.dashed(ctx, X(X0), oy, X(XS + 0.016), oy, 'rgba(0,33,71,.15)', 1);
    // shots
    var running = false;
    shots.forEach(function (sh) {
      sh.t += dt;
      if (sh.t < 0) { running = true; return; }
      var tt = Math.min(1, sh.t / DUR) * sh.T, p = pointAt(sh, tt), done = sh.t >= DUR;
      if (!done) running = true;
      var col = done ? (sh.pass ? GREEN : 'rgba(220,20,60,.45)') : (sh.P.q > 0 ? C.pos : C.neg);
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = done ? 1.8 : 2.4; ctx.beginPath(); ctx.moveTo(X(sh.pts[0][0]), Y(sh.pts[0][1]));
      for (var n = 1; n < p.i; n++) ctx.lineTo(X(sh.pts[n][0]), Y(sh.pts[n][1]));
      ctx.lineTo(X(p.x), Y(p.y)); ctx.stroke(); ctx.restore();
      if (!done) {
        LAB.charge(ctx, X(p.x), Y(p.y), sh.P.q, sh.P.q === 2 ? 7 : 5.5);
        if (p.x > 0 && p.x < LP) {     // the two forces while inside the fields
          var q = sh.P.q, FE = Math.abs(q) * Ef(), FB = Math.abs(q) * sh.speed * Bf(), mx = Math.max(FE, FB) || 1, Lm = 34 * Math.max(0.8, s);
          if (FE) LAB.arrow(ctx, X(p.x), Y(p.y), 0, (q > 0 ? 1 : -1) * Lm * FE / mx, C.oxford, 2.4);
          if (FB) LAB.arrow(ctx, X(p.x) + 1, Y(p.y), 0, (q > 0 ? -1 : 1) * Lm * FB / mx, C.pos, 2.4);
        }
      }
    });
    if (beam && !beam.done && !running) { beam.done = true; update(); }
    // legend and the selected speed
    var ly = h - (w < 600 ? 62 : 26);
    LAB.pill(ctx, 'passes only if v = E/B = ' + LAB.sci(vSel(), 2, false) + ' m/s', w / 2, ly, { size: 12 });
    if (w < 600) {
      LAB.label(ctx, 'arrows: navy qE, crimson q(v × B)', w / 2, h - 28, { size: 11 });
    } else {
      LAB.label(ctx, 'arrows on the particle: navy = qE, crimson = q(v × B)', w / 2, oy + (GAP / 2) * ppm + 34, { size: 11 });
    }
  }

  LAB.register('selector', {
    init: function () {
      st = LAB.canvas(LAB.$('c-selector'), function (x) { st = x; });
      LAB.range('s-E', function (x) { return x + ' kV/m'; }, function (x) { E = x; update(); });
      LAB.range('s-B', function (x) { return x + ' mT'; }, function (x) { B = x; update(); });
      LAB.range('s-v', function (x) { return x.toFixed(1) + ' × 10<sup>5</sup> m/s'; }, function (x) { v = x; update(); });
      LAB.seg('s-part', function (x) { kind = x; update(); });
      LAB.$('s-Eon').addEventListener('change', function (e) { Eon = e.target.checked; update(); });
      LAB.$('s-Bon').addEventListener('change', function (e) { Bon = e.target.checked; update(); });
      LAB.$('s-fire').addEventListener('click', function () { fire(v * 1e5, 0); beam = null; update(); });
      LAB.$('s-beam').addEventListener('click', function () {
        var f = [0.7, 1.1, 0.9, 1.0, 1.3, 0.8, 1.05, 0.95, 1.2, 0.6, 1.4];
        beam = { shots: f.map(function (k, i) { return fire(vSel() * k, i * 0.3); }), done: false, vs: vSel() };
        update();
      });
      LAB.$('s-clear').addEventListener('click', function () { shots = []; beam = null; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
