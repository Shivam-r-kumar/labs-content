/* Activity 1: free electrons in copper. Fast random (thermal) motion with collisions at random times
   (mean free time τ); a field E adds an acceleration eE/m opposite to E between collisions, which
   averages out to a slow drift v_d = eEτ/m. On screen the drift is exaggerated about 10^7 times. */
(function () {
  var C = LAB.COLORS, ME = 9.109e-31, TAU = 2.5e-14;
  var st, s = 1, E = 0, trace = true, showAvg = true;
  var els = [], trail = [], vavg = 0, geo = {}, TS = 0.35;

  function make() {
    els = [];
    for (var i = 0; i < 46; i++) {
      var a = Math.random() * 6.283;
      els.push({ u: Math.random(), v: Math.random(), vx: Math.cos(a), vy: Math.sin(a), sp: 0.7 + Math.random() * 0.6 });
    }
    els.forEach(function (e) { e.vx *= 150 * e.sp; e.vy *= 150 * e.sp; });
    trail = [];
  }

  function step(dt) {
    var W = geo.W, H = geo.H; if (!W) return;
    var U = 150 * s, acc = 130 * s * E, sum = 0;
    els.forEach(function (e, i) {
      if (Math.random() < 1 - Math.exp(-dt / TS)) {          // collision: new random direction
        var a = Math.random() * 6.283, sp = U * (0.7 + Math.random() * 0.6);
        e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp;
        if (i === 0) trail.push({ u: e.u, v: e.v, hit: true });
      }
      e.vx -= acc * dt;                                      // E points right, force on an electron points left
      var wrapped = false;
      e.u += e.vx * dt / W; e.v += e.vy * dt / H;
      if (e.v < 0) { e.v = -e.v; e.vy = -e.vy; } if (e.v > 1) { e.v = 2 - e.v; e.vy = -e.vy; }
      if (e.u < 0) { e.u += 1; wrapped = true; } if (e.u > 1) { e.u -= 1; wrapped = true; }
      if (i === 0) { trail.push({ u: e.u, v: e.v, br: wrapped }); if (trail.length > 260) trail.shift(); }
      sum += e.vx;
    });
    vavg += (sum / els.length - vavg) * Math.min(1, dt / 2.5);
  }

  function update() {
    var a = LAB.E * E / ME, vd = a * TAU;
    LAB.$('r-a').innerHTML = E ? LAB.sci(a, 2, true) + ' m/s²' : '0';
    LAB.$('r-vd').innerHTML = E ? (vd * 1000).toFixed(2) + ' mm/s' : '0';
    LAB.$('r-formula').innerHTML = '<span class="eq">v<sub>d</sub> = eEτ/m</span><br>= (1.6 × 10<sup>−19</sup> × ' + E.toFixed(2) + ' × 2.5 × 10<sup>−14</sup>) ÷ (9.11 × 10<sup>−31</sup>)<br>= <b>' + (E ? LAB.sci(vd, 2, true) + ' m/s' : '0') + '</b>' +
      (E ? '<br>v<sub>d</sub> ÷ thermal speed ≈ ' + LAB.sci(vd / 1e5, 1, true) : '');
    var t;
    if (E === 0) t = 'With no field, every free electron darts about at a huge <b>thermal speed</b> (about 10<sup>5</sup> m/s), changing direction at every collision with the vibrating ions. The directions are random, so the <b>average velocity is zero</b>: as many electrons go left as right, and there is <b>no current</b>.';
    else {
      t = 'The field E points to the right, so each electron feels a force eE to the <b>left</b> and gains a little extra velocity, a = eE/m, between collisions. A collision scrambles its direction again, so this extra velocity never builds up. On average it is <b>v<sub>d</sub> = aτ = eEτ/m</b>, just ' + (LAB.E * E / ME * TAU * 1000).toFixed(2) + ' mm/s.';
      t += trace ? ' Follow the yellow trail: between collisions its paths bend slightly to the left, like a ball thrown in gravity.' : '';
      t += ' Doubling E doubles v<sub>d</sub>. On screen the drift is exaggerated about 10<sup>7</sup> times: in a real wire it is a tiny creep compared with the random motion.';
    }
    LAB.$('r-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var x0 = 16, x1 = w - 16, y0 = 62, y1 = h - Math.max(86, 96 * s);
    geo = { W: x1 - x0, H: y1 - y0 };
    step(dt);
    ctx.clearRect(0, 0, w, h);
    // the metal
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#f7f9fc'); g.addColorStop(1, '#e8eef6');
    ctx.fillStyle = g; LAB.roundRect(ctx, x0, y0, x1 - x0, y1 - y0, 14); ctx.fill();
    ctx.strokeStyle = '#c3cfdd'; ctx.lineWidth = 1.5; ctx.stroke();
    // fixed ions (lattice)
    var sp = LAB.clamp(46 * s, 30, 54);
    for (var ix = x0 + sp / 2; ix < x1; ix += sp) for (var iy = y0 + sp / 2; iy < y1; iy += sp) {
      LAB.charge(ctx, ix, iy, 1, 6, 0.28);
    }
    // field arrows
    if (E > 0) {
      var al = 0.08 + 0.12 * E;
      for (var fy = y0 + sp; fy < y1; fy += sp * 2) for (var fx = x0 + 30; fx < x1 - 50; fx += 110) LAB.arrow(ctx, fx, fy, 40, 0, 'rgba(0,33,71,' + al + ')', 2);
      LAB.pill(ctx, 'E = ' + E.toFixed(2) + ' V/m →', x1 - 8, y0 + 18, { align: 'right', size: 11.5, bg: '#fff', color: C.oxford });
    }
    // trail of one electron
    if (trace && trail.length > 1) {
      ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      trail.forEach(function (p, i) {
        var x = x0 + p.u * geo.W, y = y0 + p.v * geo.H;
        if (i === 0 || p.br) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.fillStyle = C.oxford;
      trail.forEach(function (p) { if (p.hit) { ctx.beginPath(); ctx.arc(x0 + p.u * geo.W, y0 + p.v * geo.H, 2.5, 0, 7); ctx.fill(); } });
      ctx.restore();
    }
    // electrons
    els.forEach(function (e, i) {
      var x = x0 + e.u * geo.W, y = y0 + e.v * geo.H;
      if (i === 0 && trace) { ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); }
      LAB.charge(ctx, x, y, -1, 5.5);
    });
    // ends of the wire
    var ly = y1 + 16;
    LAB.label(ctx, '← to the + terminal', x0 + 4, ly, { size: 11, align: 'left' });
    LAB.label(ctx, 'to the − terminal →', x1 - 4, ly, { size: 11, align: 'right' });
    // average velocity
    var ay = y1 + Math.max(50, 58 * s);
    if (showAvg) {
      var len = vavg * 2.2, cx = w < 560 ? Math.max(90, w * 0.28) : w / 2;
      ctx.fillStyle = 'rgba(0,33,71,.25)'; ctx.beginPath(); ctx.arc(cx, ay, 3.5, 0, 7); ctx.fill();
      if (Math.abs(len) > 5) LAB.arrow(ctx, cx, ay, len, 0, C.neg, 4);
      var expl = E === 0 ? 'average velocity ≈ 0' : 'average velocity = drift ←';
      LAB.label(ctx, expl, cx, ay + 18, { size: 12, color: C.neg, weight: 700 });
    }
    var vd = LAB.E * E / ME * TAU;
    if (E > 0) LAB.pill(ctx, 'real drift speed: ' + (vd * 1000).toFixed(2) + ' mm/s', w - 14, ay, { align: 'right', size: 11.5, bg: '#fff', color: C.oxford });
  }

  LAB.register('drift', {
    init: function () {
      st = LAB.canvas(LAB.$('c-drift'), function (x) { st = x; });
      make();
      LAB.range('r-E', function (v) { return v.toFixed(2) + ' V/m'; }, function (v) { E = v; update(); });
      LAB.$('r-trace').addEventListener('change', function (e) { trace = e.target.checked; trail = []; update(); });
      LAB.$('r-avg').addEventListener('change', function (e) { showAvg = e.target.checked; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
