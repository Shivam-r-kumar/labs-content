/* Activity 1: field of an electric dipole. Exact field (superposition) vs the short-dipole formulas
   E_axial = 2kp/r³ and E_equatorial = kp/r³. */
(function () {
  var st, s = 1, ppm, q = 2, a2 = 4, probe = { x: 0.1, y: 0 }, drag = false;

  function px(p) { return { x: st.w / 2 + p.x * ppm, y: st.h / 2 + p.y * ppm }; }
  function m(p) { return { x: (p.x - st.w / 2) / ppm, y: (p.y - st.h / 2) / ppm }; }
  function charges() { var a = a2 / 200; return [{ x: -a, y: 0, q: -q }, { x: a, y: 0, q: q }]; }
  function E(x, y) {
    var ex = 0, ey = 0;
    charges().forEach(function (c) { var dx = x - c.x, dy = y - c.y, r = Math.max(Math.hypot(dx, dy), 0.004), e = LAB.K * c.q * 1e-9 / (r * r); ex += e * dx / r; ey += e * dy / r; });
    return { x: ex, y: ey, mag: Math.hypot(ex, ey) };
  }

  function update() {
    var p = q * 1e-9 * a2 / 100, r = Math.hypot(probe.x, probe.y), e = E(probe.x, probe.y);
    var th = Math.atan2(Math.abs(probe.y), Math.abs(probe.x)), name, approx;
    if (th < 0.12) { name = 'Axial: 2kp / r³'; approx = 2 * LAB.K * p / Math.pow(r, 3); }
    else if (th > Math.PI / 2 - 0.12) { name = 'Equatorial: kp / r³'; approx = LAB.K * p / Math.pow(r, 3); }
    else { name = 'General: kp√(3cos²θ+1) / r³'; var c = Math.cos(th); approx = LAB.K * p * Math.sqrt(3 * c * c + 1) / Math.pow(r, 3); }
    LAB.$('d-p').innerHTML = LAB.sci(p, 2) + ' C m';
    LAB.$('d-r').textContent = (r * 100).toFixed(1) + ' cm  (r/a = ' + (r / (a2 / 200)).toFixed(1) + ')';
    LAB.$('d-E').innerHTML = LAB.sci(e.mag, 2) + ' N/C';
    LAB.$('d-approx-name').textContent = name;
    LAB.$('d-approx').innerHTML = LAB.sci(approx, 2) + ' N/C';
    var err = Math.abs(approx - e.mag) / e.mag * 100;
    var t = 'A dipole is a pair of equal and opposite charges a small distance 2a apart. Its strength is the <b>dipole moment p = q × 2a</b>, a vector pointing from −q to +q. ';
    if (th < 0.12) t += 'On the <b>axis</b> the field points the same way as p and is <b>twice</b> as strong as at the same distance on the equator. ';
    else if (th > Math.PI / 2 - 0.12) t += 'On the <b>equator</b> the field points <b>opposite to p</b> and is half the axial value at the same distance. ';
    t += 'Far away (r ≫ a) the field falls as <b>1/r³</b>, faster than the 1/r² of a single charge, because the fields of +q and −q nearly cancel. Right now the short-dipole formula is ' + (err < 1 ? 'within 1%' : 'off by ' + err.toFixed(0) + '%') + (err > 10 ? ': move further out.' : '.');
    LAB.$('d-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx; s = LAB.scale(st); ppm = Math.max(Math.min(st.w, st.h * 1.35) / 0.5, 1100);
    ctx.clearRect(0, 0, st.w, st.h);
    var cs = charges().map(function (c) { var P = px(c); return { x: P.x, y: P.y, q: c.q > 0 ? 1 : -1 }; });
    // axis and equator
    LAB.dashed(ctx, 0, st.h / 2, st.w, st.h / 2, 'rgba(0,33,71,.18)'); LAB.dashed(ctx, st.w / 2, 0, st.w / 2, st.h, 'rgba(0,33,71,.18)');
    LAB.label(ctx, 'axis', st.w - 10, st.h / 2 - 10, { align: 'right', size: 11 }); LAB.label(ctx, 'equator', st.w / 2 + 8, 34, { align: 'left', size: 11 });
    LAB.fieldLines(ctx, cs, { w: st.w, h: st.h, perUnit: 10, step: 3, stopR: 15, color: 'rgba(0,33,71,.35)', width: 1.3, maxSteps: 1600 });
    // dipole moment vector
    LAB.arrow(ctx, cs[0].x, st.h / 2 + 30 * Math.max(0.8, s), cs[1].x - cs[0].x, 0, LAB.COLORS.yellow, 4);
    LAB.label(ctx, 'p', (cs[0].x + cs[1].x) / 2, st.h / 2 + 46 * Math.max(0.8, s), { size: 14, weight: 800, color: '#002147' });
    cs.forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, 14 * Math.max(0.8, s), c.q > 0 ? '+q' : '−q'); });
    // probe
    var P = px(probe), e = E(probe.x, probe.y);
    LAB.dashed(ctx, st.w / 2, st.h / 2, P.x, P.y, 'rgba(220,20,60,.5)');
    LAB.arrow(ctx, P.x, P.y, e.x / e.mag * 60 * s, e.y / e.mag * 60 * s, LAB.COLORS.pos, 4);
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.x, P.y, 9, 0, 7); ctx.fill(); ctx.stroke();
    LAB.pill(ctx, 'E', P.x + e.x / e.mag * 74 * s, P.y + e.y / e.mag * 74 * s, { bg: LAB.COLORS.pos, size: 11 });
  }

  LAB.register('field', {
    init: function () {
      var canvas = LAB.$('c-field');
      st = LAB.canvas(canvas, function (x) { st = x; ppm = Math.max(Math.min(st.w, st.h * 1.35) / 0.5, 1100); });
      function set(p) {
        var v = m(p), lx = st.w / 2 / ppm - 0.01, ly = st.h / 2 / ppm - 0.01, a = a2 / 200;
        v.x = LAB.clamp(v.x, -lx, lx); v.y = LAB.clamp(v.y, -ly, ly);
        if (Math.abs(v.y) < 0.006) v.y = 0; if (Math.abs(v.x) < 0.006) v.x = 0;   // snap onto axis / equator
        if (Math.hypot(v.x - a, v.y) < 0.015 || Math.hypot(v.x + a, v.y) < 0.015) return;
        probe = v; update();
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: set, move: set });
      LAB.range('d-q', function (v) { return v + ' nC'; }, function (v) { q = v; update(); });
      LAB.range('d-a', function (v) { return v + ' cm'; }, function (v) { a2 = v; update(); });
      LAB.$('d-axial').addEventListener('click', function () { probe = { x: Math.min(0.2, st.w / 2 / ppm - 0.02), y: 0 }; update(); });
      LAB.$('d-equ').addEventListener('click', function () { probe = { x: 0, y: -Math.min(0.15, st.h / 2 / ppm - 0.03) }; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
