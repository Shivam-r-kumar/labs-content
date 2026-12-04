/* Activity 2: moving a test charge along an equipotential costs no work; across one costs qΔV. */
(function () {
  var C = LAB.COLORS;
  var Q = 2e-6, q = 1e-6, RINGS = [0.06, 0.09, 0.13, 0.19];
  var st, s = 1, cx = 0, cy = 0, ppm = 1, ring = 1, pos, start, dist = 0, anim = null, drag = false, trail = [], lastMove = '';

  function V(p) { return LAB.K * Q / Math.max(0.02, Math.hypot(p.x, p.y)); }
  function kv(v) { return (+(v / 1e3).toPrecision(3)) + ' kV'; }
  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }
  function at(r, a) { return { x: r * Math.cos(a), y: r * Math.sin(a) }; }

  function reset() { ring = 1; pos = at(RINGS[1], -0.7); start = { x: pos.x, y: pos.y }; dist = 0; trail = [pos]; lastMove = ''; anim = null; update(); }

  function moveTo(p) { dist += Math.hypot(p.x - pos.x, p.y - pos.y); pos = p; trail.push(p); if (trail.length > 600) trail.shift(); }

  function update() {
    var W = q * (V(pos) - V(start));
    LAB.$('wk-dist').textContent = (dist * 100).toFixed(1) + ' cm';
    LAB.$('wk-V').textContent = kv(V(start)) + ' → ' + kv(V(pos));
    var el = LAB.$('wk-W'); el.innerHTML = Math.abs(W) < 1e-6 ? '0 J' : LAB.sci(W, 3, true) + ' J'; el.className = Math.abs(W) < 1e-6 ? '' : LAB.signClass(W);
    var t;
    if (lastMove === 'along') t = 'You carried the charge ' + (dist * 100).toFixed(0) + ' cm round the ring, yet the work is <b>zero</b>. Every point on an equipotential has the same V, so W = q(V<sub>B</sub> − V<sub>A</sub>) = 0. That also tells us the field has no component along the surface: <b>E is always at right angles to an equipotential</b>.';
    else if (lastMove === 'across') t = 'Crossing from one equipotential to another changes V, so work is needed: W = qΔV. Moving <b>in</b>, towards the positive charge, takes positive work; stepping <b>out</b> gives work back. Only the start and end surfaces matter, not the route.';
    else if (lastMove === 'drag') t = 'However you wander, the work only depends on which equipotential you start on and which one you finish on. Bring the charge back to its starting ring and the total work returns to <b>zero</b>.';
    else t = 'The dashed circles are <b>equipotentials</b> around Q: every point on one circle has the same potential. Walk the test charge along a ring, then step across to another ring, and compare the work.';
    LAB.$('wk-explain').innerHTML = t;
  }

  function step(dt) {
    anim.t = Math.min(1, anim.t + dt / anim.dur);
    var k = anim.t < 0.5 ? 2 * anim.t * anim.t : 1 - Math.pow(-2 * anim.t + 2, 2) / 2;
    var r = anim.r0 + (anim.r1 - anim.r0) * k, a = anim.a0 + (anim.a1 - anim.a0) * k;
    moveTo(at(r, a));
    if (anim.t >= 1) {
      if (anim.snap) moveTo(at(anim.r1, anim.a1));
      anim = null;
    }
    update();
  }

  function go(kindMove, dir) {
    if (anim) return;
    var r = Math.hypot(pos.x, pos.y), a = Math.atan2(pos.y, pos.x);
    if (kindMove === 'along') {
      // snap onto the nearest ring first
      var best = 0; RINGS.forEach(function (R, i) { if (Math.abs(R - r) < Math.abs(RINGS[best] - r)) best = i; }); ring = best;
      anim = { t: 0, dur: 2.6, r0: RINGS[ring], r1: RINGS[ring], a0: a, a1: a + Math.PI * 1.4, snap: false };
      if (Math.abs(r - RINGS[ring]) > 1e-4) moveTo(at(RINGS[ring], a));
      lastMove = 'along';
    } else {
      var ni = LAB.clamp(ring + dir, 0, RINGS.length - 1); if (ni === ring) return;
      anim = { t: 0, dur: 0.9, r0: r, r1: RINGS[ni], a0: a, a1: a, snap: true }; ring = ni; lastMove = 'across';
    }
  }

  function frame(dt) {
    if (anim) step(dt);
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    cx = w / 2; cy = h / 2 + 10; ppm = Math.min(w - 20, h - 60) / 2 / 0.205;
    // radial field lines
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2;
      LAB.arrow(ctx, cx + Math.cos(a) * 0.035 * ppm, cy + Math.sin(a) * 0.035 * ppm, Math.cos(a) * 0.16 * ppm, Math.sin(a) * 0.16 * ppm, 'rgba(0,33,71,.18)', 1.4);
    }
    RINGS.forEach(function (R, i) {
      ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = C.yellow; ctx.lineWidth = i === ring ? 3.5 : 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, R * ppm, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      var la = 0.35 + i * 0.32; // stagger the labels so they do not pile up
      LAB.pill(ctx, kv(LAB.K * Q / R), cx + R * ppm * Math.cos(la), cy + R * ppm * Math.sin(la), { bg: '#fff', color: C.oxford, size: 10.5 });
    });
    if (trail.length > 1) {
      ctx.strokeStyle = 'rgba(220,20,60,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      trail.forEach(function (p, j) { var t = toPx(p); if (j) ctx.lineTo(t.x, t.y); else ctx.moveTo(t.x, t.y); }); ctx.stroke();
    }
    LAB.chargeBall(ctx, cx, cy, 1, 18, '+2');
    var sp = toPx(start);
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2); ctx.stroke();
    var p = toPx(pos);
    LAB.chargeBall(ctx, p.x, p.y, 1, 11, 'q');
    var W = q * (V(pos) - V(start));
    LAB.pill(ctx, 'W = ' + (Math.abs(W) < 1e-6 ? '0' : LAB.sci(W, 2, false)) + ' J', w - 12, w < 600 ? h - 20 : 22, { align: 'right', size: 12.5 });
  }

  LAB.register('work', {
    init: function () {
      var canvas = LAB.$('c-work');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { var t = toPx(pos); return Math.hypot(p.x - t.x, p.y - t.y) < 20; },
        down: function (p) { var t = toPx(pos); if (anim || Math.hypot(p.x - t.x, p.y - t.y) > 22) return false; drag = true; },
        move: function (p) {
          var m = { x: (LAB.clamp(p.x, 10, st.w - 10) - cx) / ppm, y: (LAB.clamp(p.y, 40, st.h - 10) - cy) / ppm }, r = Math.hypot(m.x, m.y);
          if (r < 0.035) { m.x *= 0.035 / (r || 1); m.y *= 0.035 / (r || 1); }
          moveTo(m); lastMove = 'drag';
          var best = 0; RINGS.forEach(function (R, i) { if (Math.abs(R - Math.hypot(m.x, m.y)) < Math.abs(RINGS[best] - Math.hypot(m.x, m.y))) best = i; }); ring = best;
          update();
        },
        up: function () { drag = false; },
      });
      LAB.$('wk-along').addEventListener('click', function () { go('along'); });
      LAB.$('wk-out').addEventListener('click', function () { go('across', 1); });
      LAB.$('wk-in').addEventListener('click', function () { go('across', -1); });
      LAB.$('wk-reset').addEventListener('click', reset);
      reset();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
