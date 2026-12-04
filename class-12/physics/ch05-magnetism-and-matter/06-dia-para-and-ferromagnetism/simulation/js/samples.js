/* Activity 1: samples hung beside the pointed pole of a strong electromagnet, where the field is non-uniform.
   Force on a sample: F = M V dB/dx with M = χB/μ₀ — towards the stronger field if χ > 0 (para, ferro),
   away from it if χ < 0 (dia). Field lines (a slice, using the exact image solution for a cylinder of
   permeability μ_r beside a pole tip) are pulled into para/ferro samples and pushed out of dia ones;
   the bending is exaggerated for the weak materials. */
(function () {
  var C = LAB.COLORS, MU0 = 4 * Math.PI * 1e-7, V = 1e-6, G = 9.8, B0 = 0.8, GRAD0 = 16;
  var MATS = {
    bi: { name: 'Bismuth', chi: -1.66e-5, rho: 9780, kv: -0.4, col: '#d9c6d6', type: 'diamagnetic' },
    cu: { name: 'Copper', chi: -9.8e-6, rho: 8960, kv: -0.3, col: '#d99a6c', type: 'diamagnetic' },
    al: { name: 'Aluminium', chi: 2.3e-5, rho: 2700, kv: 0.3, col: '#cfd6de', type: 'paramagnetic' },
    pt: { name: 'Platinum', chi: 2.9e-4, rho: 21450, kv: 0.42, col: '#e6e6e0', type: 'paramagnetic' },
    fe: { name: 'Iron', chi: 5000, rho: 7870, kv: 0.92, col: '#9aa3ad', type: 'ferromagnetic' },
    sc: { name: 'Superconductor', chi: -1, rho: 6300, kv: -1, col: '#3b4d66', type: 'perfect diamagnet' },
  };
  var st, s = 1, cur = 'bi', f = 1, phi = 0, om = 0, lines = [], lkey = '';
  var tip = { x: 0, y: 0 }, piv = { x: 0, y: 0 }, ell = 100, a = 20;

  function real() {
    var m = MATS[cur], B = B0 * f, grad = GRAD0 * f;   // B and its gradient both scale with the current
    var M = m.chi * B / MU0, Ms = 1.7e6;
    if (m.chi > 1) M = Math.min(M, Ms);
    var F = M * V * grad, W = m.rho * V * G;
    return { m: m, B: B, grad: grad, M: M, F: F, W: W, ang: Math.atan2(F, W) * 180 / Math.PI };
  }
  function target(r) {
    if (f === 0) return 0;
    if (cur === 'fe') return touchAngle();
    if (cur === 'sc') return -32;
    return LAB.clamp(r.ang * 60, -30, 30);
  }
  function touchAngle() { var dx = piv.x - (tip.x + 6 + a); return Math.asin(LAB.clamp(dx / ell, -1, 1)) * 180 / Math.PI; }
  function centre() { var p = phi / 180 * Math.PI; return { x: piv.x - ell * Math.sin(p), y: piv.y + ell * Math.cos(p) }; }

  // field: line source at the tip, plus the cylinder's images (k = (μr − 1)/(μr + 1))
  function field(x, y, S, k) {
    var dx = x - tip.x, dy = y - tip.y, r2 = dx * dx + dy * dy + 4;
    var inside = (x - S.x) * (x - S.x) + (y - S.y) * (y - S.y) < a * a;
    if (inside) return { x: (1 + k) * dx / r2, y: (1 + k) * dy / r2 };
    var px = tip.x - S.x, py = tip.y - S.y, d2 = px * px + py * py, ix = S.x + a * a * px / d2, iy = S.y + a * a * py / d2;
    var ex = dx / r2, ey = dy / r2, qx = x - ix, qy = y - iy, q2 = qx * qx + qy * qy + 1e-6, cx = x - S.x, cy = y - S.y, c2 = cx * cx + cy * cy;
    return { x: ex - k * qx / q2 + k * cx / c2, y: ey - k * qy / q2 + k * cy / c2 };
  }
  function trace(S, k) {
    var out = [], n = 27, w = st.w, h = st.h;
    for (var i = 0; i < n; i++) {
      var ang = -1.35 + 2.7 * i / (n - 1), x = tip.x + Math.cos(ang) * 10, y = tip.y + Math.sin(ang) * 10, pts = [[x, y]];
      for (var j = 0; j < 700; j++) {
        var e = field(x, y, S, k), m = Math.hypot(e.x, e.y);
        if (m < 1e-9) break;
        var hs = 3, mx = x + e.x / m * hs / 2, my = y + e.y / m * hs / 2, e2 = field(mx, my, S, k), m2 = Math.hypot(e2.x, e2.y);
        if (m2 < 1e-9) break;
        x += e2.x / m2 * hs; y += e2.y / m2 * hs; pts.push([x, y]);
        if (x < -20 || y < -20 || x > w + 20 || y > h + 20) break;
      }
      out.push(pts);
    }
    return out;
  }

  function update() {
    var r = real(), m = r.m, dir = r.F > 0 ? 'towards the pole (stronger field)' : r.F < 0 ? 'away from the pole (weaker field)' : 'none';
    LAB.$('s-chi').innerHTML = (m.chi > 1 ? '≈ ' + m.chi : m.chi === -1 ? '−1' : LAB.sci(m.chi, 2, true)) + ' <small>(' + m.type + ')</small>';
    LAB.$('s-B').innerHTML = r.B.toFixed(2) + ' T, dB/dx = ' + r.grad.toFixed(1) + ' T m<sup>−1</sup>';
    LAB.$('s-M').innerHTML = (r.M === 0 ? '0' : LAB.sci(r.M, 2, true)) + ' A m<sup>−1</sup>' + (m.chi > 1 ? ' <small>(saturated)</small>' : '');
    LAB.$('s-W').innerHTML = LAB.sci(r.W, 2, true) + ' N';
    LAB.$('s-F').innerHTML = (r.F === 0 ? '0' : LAB.sci(Math.abs(r.F), 2, true)) + ' N';
    LAB.$('s-dir').textContent = dir;
    LAB.$('s-formula').innerHTML = '<span class="eq">M = χB/μ<sub>0</sub>,  F = MV dB/dx</span>' +
      (m.chi > 1 ? '<br>Iron saturates: M ≈ 1.7 × 10<sup>6</sup> A m<sup>−1</sup> at most' : '<br>M = ' + (m.chi === -1 ? '−1' : LAB.sci(m.chi, 2, true)) + ' × ' + r.B.toFixed(2) + ' / (4π × 10<sup>−7</sup>) = ' + (r.M ? LAB.sci(r.M, 2, true) : '0') + ' A m<sup>−1</sup>') +
      '<br>F = ' + (r.M ? LAB.sci(r.M, 2, true) : '0') + ' × 10<sup>−6</sup> × ' + r.grad.toFixed(1) + ' = <b>' + (r.F ? LAB.sci(r.F, 2, true) : '0') + ' N</b>' +
      '<br>Thread angle tan θ = F/mg → <b>θ = ' + (Math.abs(r.ang) < 1 ? Math.abs(r.ang).toFixed(3) : Math.abs(r.ang).toFixed(1)) + '°</b>' + (cur === 'fe' ? ' (it hits the pole first)' : '');
    var x;
    if (f === 0) x = 'Magnet off: every sample just hangs straight down. Switch the electromagnet on.';
    else if (cur === 'bi' || cur === 'cu') x = m.name + ' is <b>diamagnetic</b> (χ &lt; 0): the field induces tiny atomic moments <b>opposite</b> to B, so field lines are pushed out of it (B inside is a little smaller) and it is <b>pushed towards the weaker field</b>, away from the pole. The force, ' + LAB.sci(Math.abs(r.F), 2, true) + ' N, is tiny next to its weight, so the real tilt is only ' + Math.abs(r.ang).toFixed(2) + '°.';
    else if (cur === 'al' || cur === 'pt') x = m.name + ' is <b>paramagnetic</b> (0 &lt; χ ≪ 1): its atoms have permanent moments that line up slightly with B, so a few more field lines crowd into it and it is <b>pulled weakly towards the stronger field</b>. Real tilt: ' + Math.abs(r.ang).toFixed(2) + '°.';
    else if (cur === 'fe') x = 'Iron is <b>ferromagnetic</b> (χ ≫ 1): its domains swing into line, field lines crowd into it, and the pull (' + LAB.sci(r.F, 2, true) + ' N) is hundreds of times its weight — it <b>jumps to the pole</b> and sticks.';
    else x = 'A superconductor (cooled below its critical temperature) is a <b>perfect diamagnet</b>, χ = −1: it lets <b>no field lines in at all</b> (the Meissner effect) and is pushed away hard — strong enough to make a magnet levitate above it.';
    if (f > 0 && f < 1 && m.chi < 1 && m.chi > -1) x += ' Halving the current halves both B and dB/dx, so the force drops to a quarter (F ∝ B dB/dx).';
    LAB.$('s-explain').innerHTML = x;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w >= 620;
    tip.x = wide ? w * 0.2 : w * 0.14; tip.y = h * 0.56;
    a = LAB.clamp(Math.min(w, h) * 0.085, 20, 44);
    piv.x = wide ? w * 0.5 : w * 0.6; piv.y = 64; ell = tip.y - piv.y;
    var r = real(), tg = target(r);
    om += (-9 * (phi - tg) - 2.4 * om) * dt; phi += om * dt;
    if (cur === 'fe' && f > 0 && phi > touchAngle()) { phi = touchAngle(); om = 0; }
    var S = centre(), k = f > 0 ? MATS[cur].kv : 0;
    var key = [Math.round(S.x), Math.round(S.y), k, Math.round(w), Math.round(h)].join();
    if (key !== lkey) { lines = trace(S, k); lkey = key; }
    // field strength glow near the tip
    if (f > 0) {
      var g = ctx.createRadialGradient(tip.x, tip.y, 4, tip.x, tip.y, w * 0.55);
      g.addColorStop(0, 'rgba(220,20,60,' + (0.22 * f).toFixed(2) + ')'); g.addColorStop(1, 'rgba(220,20,60,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.5)'; ctx.fillStyle = 'rgba(0,33,71,.5)'; ctx.lineWidth = 1.4;
      lines.forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.stroke();
        var ai = Math.min(p.length - 2, 40);
        if (ai > 2) { var an = Math.atan2(p[ai + 1][1] - p[ai][1], p[ai + 1][0] - p[ai][0]), X = p[ai][0], Y = p[ai][1];
          ctx.beginPath(); ctx.moveTo(X + Math.cos(an) * 5, Y + Math.sin(an) * 5); ctx.lineTo(X + Math.cos(an + 2.5) * 5, Y + Math.sin(an + 2.5) * 5); ctx.lineTo(X + Math.cos(an - 2.5) * 5, Y + Math.sin(an - 2.5) * 5); ctx.closePath(); ctx.fill(); }
      });
      ctx.restore();
    }
    // pole piece (N) with a pointed tip
    ctx.save(); ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 10;
    ctx.fillStyle = C.pos; ctx.beginPath(); ctx.moveTo(-2, tip.y - h * 0.26); ctx.lineTo(tip.x - 26, tip.y - h * 0.26); ctx.lineTo(tip.x, tip.y); ctx.lineTo(tip.x - 26, tip.y + h * 0.26); ctx.lineTo(-2, tip.y + h * 0.26); ctx.closePath(); ctx.fill();
    ctx.restore();
    LAB.label(ctx, 'N', (tip.x - 26) / 2, tip.y, { size: 18, weight: 800, color: '#fff' });
    // support, thread and sample
    ctx.fillStyle = C.oxford; ctx.fillRect(piv.x - 40, piv.y - 8, 80, 6);
    ctx.strokeStyle = 'rgba(0,33,71,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(piv.x, piv.y - 2); ctx.lineTo(S.x, S.y - a); ctx.stroke();
    LAB.dashed(ctx, piv.x, piv.y, piv.x, piv.y + ell + a + 8, 'rgba(0,33,71,.25)', 1);
    var m = MATS[cur];
    ctx.save(); ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8;
    var sg = ctx.createRadialGradient(S.x - a * 0.35, S.y - a * 0.4, a * 0.1, S.x, S.y, a);
    sg.addColorStop(0, '#fff'); sg.addColorStop(1, m.col); ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(S.x, S.y, a, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(S.x, S.y, a, 0, Math.PI * 2); ctx.stroke();
    // force arrow
    if (f > 0 && Math.abs(phi) > 0.3) LAB.arrow(ctx, S.x + (r.F > 0 ? -a - 6 : a + 6), S.y, (r.F > 0 ? -1 : 1) * 34 * s, 0, C.oxford, 3);
    LAB.pill(ctx, m.name, S.x, S.y + a + 18, { bg: '#fff', color: C.oxford, size: 11.5 });
    if (f > 0 && (cur === 'bi' || cur === 'cu' || cur === 'al' || cur === 'pt')) LAB.pill(ctx, 'tilt drawn ×60, line bending exaggerated', w - 14, h - 22, { align: 'right', bg: '#fff', color: C.oxford, size: 11 });
    LAB.label(ctx, 'stronger B', tip.x + 30, h - 50, { size: 11, align: 'left', color: C.pos });
    LAB.label(ctx, 'weaker B →', w - 14, h - 50, { size: 11, align: 'right', color: C.muted });
  }

  LAB.register('samples', {
    init: function () {
      st = LAB.canvas(LAB.$('c-samples'), function (x) { st = x; lkey = ''; });
      LAB.seg('s-mat', function (v) { cur = v; update(); });
      LAB.range('s-I', function (v) { return v + '%'; }, function (v) { f = v / 100; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
