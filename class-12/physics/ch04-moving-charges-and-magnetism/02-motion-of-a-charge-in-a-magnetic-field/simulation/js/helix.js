/* Activity 2: helical motion. B points along +x. The proton's velocity makes angle θ with B:
   v∥ = v cos θ is untouched, v⊥ = v sin θ turns in a circle of radius r = mv⊥/qB with period
   T = 2πm/qB. Together they make a helix of pitch p = v∥T. Drawn in 3D (drag to turn the view). */
(function () {
  var C = LAB.COLORS, GREEN = '#117a4f';
  var M = 1.673e-27, Q = 1.602e-19, LC = 0.5, TS = 50e-9;   // proton; chamber length (m); slow motion
  var st, s = 1, th = 60, v = 2, B = 0.5, t = 0;
  var yaw = 0.5, EL = 0.45, aim = null, cx = 0, cy = 0, k = 1, lastP = null;

  function parts() {
    var a = th * Math.PI / 180, vp = v * 1e6 * Math.cos(a), vq = v * 1e6 * Math.sin(a), om = Q * B / M, T = 2 * Math.PI / om;
    if (Math.abs(vp) < 1) vp = 0;
    return { vp: vp, vq: vq, om: om, T: T, r: vq / om, p: vp * T, x0: vp > 0 ? -LC / 2 : 0 };
  }
  /** Position on the helix at time tt (axis along x through the origin). */
  function pos(h, tt) { return { x: h.x0 + h.vp * tt, y: -h.r * Math.cos(h.om * tt), z: h.r * Math.sin(h.om * tt) }; }
  function proj(x, y, z) {
    var c = Math.cos(yaw), sn = Math.sin(yaw), xr = x * c - y * sn, yr = x * sn + y * c;
    return { x: cx + xr * k, y: cy - (z * Math.cos(EL) + yr * Math.sin(EL)) * k, d: yr * Math.cos(EL) - z * Math.sin(EL) };
  }
  function cm(m) { return (m * 100).toFixed(m < 0.1 ? 2 : 1) + ' cm'; }
  function ms(x) { return Math.abs(x) < 1 ? '0' : LAB.sci(x, 2, true) + ' m/s'; }

  function update() {
    var h = parts();
    LAB.$('h-vpar').innerHTML = ms(h.vp);
    LAB.$('h-vperp').innerHTML = ms(h.vq);
    LAB.$('h-r').textContent = cm(h.r);
    LAB.$('h-T').textContent = (h.T * 1e9).toFixed(0) + ' ns';
    LAB.$('h-p').textContent = h.vp ? cm(h.p) : '0 (a circle)';
    LAB.$('h-formula').innerHTML = '<span class="eq">r = mv sin θ / qB</span> = ' + cm(h.r) + '<br><span class="eq">T = 2πm/qB</span> = ' + (h.T * 1e9).toFixed(0) + ' ns' +
      '<br><span class="eq">p = v cos θ × T</span> = ' + LAB.sci(Math.max(h.vp, 0), 2, true) + ' × ' + LAB.sci(h.T, 2, true) + ' = <b>' + (h.vp ? cm(h.p) : '0') + '</b>';
    var t2;
    if (th === 0) t2 = 'v points exactly <b>along B</b>, so v × B = 0: there is <b>no magnetic force</b> and the proton flies straight along the field lines.';
    else if (th === 90) t2 = 'v is entirely <b>across B</b>, so v<sub>∥</sub> = 0 and the proton goes round a <b>circle</b> of radius ' + cm(h.r) + ' without moving along the field: the pitch is zero.';
    else t2 = 'Split v into two parts. The part <b>along B</b>, v<sub>∥</sub> = v cos θ, feels no force, so it carries the proton steadily along the field. The part <b>across B</b>, v<sub>⊥</sub> = v sin θ, is turned in a circle of radius mv<sub>⊥</sub>/qB. Together they make a <b>helix</b>. In one period T it moves along B by the <b>pitch p = v<sub>∥</sub>T</b> = ' + cm(h.p) + '.' +
      (th < 30 ? ' At a small angle the helix is narrow and stretched out.' : th > 70 ? ' At a large angle the helix is wide and tightly wound.' : '');
    t2 += ' A stronger field shrinks both r and p, since both have qB underneath.';
    LAB.$('h-explain').innerHTML = t2;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h0 = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h0);
    if (aim) {   // ease the camera towards a preset view
      yaw += (aim.yaw - yaw) * Math.min(1, dt * 5); EL += (aim.EL - EL) * Math.min(1, dt * 5);
      if (Math.abs(aim.yaw - yaw) < 0.002 && Math.abs(aim.EL - EL) < 0.002) aim = null;
    }
    var top = Math.max(66, 54 * s + 16), bottom = 58;
    k = Math.min((w - 30) / 0.56, (h0 - top - bottom) / 0.44);
    cx = w / 2; cy = top + (h0 - top - bottom) / 2;
    var h = parts();
    t += dt * TS;
    var tEnd = h.vp ? LC / h.vp : 3 * h.T;
    if (t > tEnd) t = 0;
    // field lines along +x, on a ring around the axis
    for (var i = 0; i < 6; i++) {
      var an = i / 6 * Math.PI * 2, fy = 0.125 * Math.cos(an), fz = 0.125 * Math.sin(an);
      var a = proj(-LC / 2 - 0.02, fy, fz), b = proj(LC / 2 + 0.02, fy, fz), m1 = proj(0.1, fy, fz), m2 = proj(0.14, fy, fz);
      ctx.strokeStyle = 'rgba(0,33,71,.14)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      LAB.arrow(ctx, m1.x, m1.y, m2.x - m1.x, m2.y - m1.y, 'rgba(0,33,71,.3)', 1.3);
    }
    var ax0 = proj(-LC / 2 - 0.03, 0, 0), ax1 = proj(LC / 2 + 0.05, 0, 0);
    LAB.arrow(ctx, ax0.x, ax0.y, ax1.x - ax0.x, ax1.y - ax0.y, 'rgba(0,33,71,.55)', 2);
    LAB.label(ctx, 'B', ax1.x + (ax1.x > cx ? 12 : -12), ax1.y - 10, { size: 15, weight: 800, color: C.oxford });
    // predicted path, lighter on the far side
    var n = 700, prev = null;
    for (var j = 0; j <= n; j++) {
      var q = pos(h, tEnd * j / n), pp = proj(q.x, q.y, q.z);
      if (prev) {
        var past = tEnd * j / n <= t;
        ctx.strokeStyle = past ? (pp.d > 0 ? 'rgba(220,20,60,.45)' : C.pos) : (pp.d > 0 ? 'rgba(0,33,71,.12)' : 'rgba(0,33,71,.3)');
        ctx.lineWidth = past ? 2.6 : 1.3;
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pp.x, pp.y); ctx.stroke();
      }
      prev = pp;
    }
    // pitch bracket under the helix
    if (h.vp && h.p < LC) {
      var zb = -(h.r + 0.03), b0 = proj(h.x0, 0, zb), b1 = proj(h.x0 + h.p, 0, zb);
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
      [b0, b1].forEach(function (e) { ctx.beginPath(); ctx.moveTo(e.x, e.y - 5); ctx.lineTo(e.x, e.y + 5); ctx.stroke(); });
      LAB.label(ctx, 'pitch p = ' + cm(h.p), (b0.x + b1.x) / 2, (b0.y + b1.y) / 2 + 14, { size: 11.5, color: C.oxford, weight: 700 });
    }
    // the proton, its velocity and the force towards the axis
    var P = pos(h, t), pp0 = proj(P.x, P.y, P.z), axisP = proj(P.x, 0, 0);
    if (h.r > 0) {
      LAB.dashed(ctx, axisP.x, axisP.y, pp0.x, pp0.y, 'rgba(0,33,71,.5)', 1.2);
      LAB.label(ctx, 'r', (axisP.x + pp0.x) / 2 - 8, (axisP.y + pp0.y) / 2, { size: 12, weight: 800, color: C.oxford });
    }
    var sc = 0.045, vy = h.vq * Math.sin(h.om * t), vz = h.vq * Math.cos(h.om * t);
    var vt = proj(P.x + sc * h.vp / 1e6, P.y + sc * vy / 1e6, P.z + sc * vz / 1e6);
    LAB.arrow(ctx, pp0.x, pp0.y, vt.x - pp0.x, vt.y - pp0.y, GREEN, 3);
    LAB.label(ctx, 'v', vt.x + 10, vt.y - 8, { size: 14, weight: 800, color: GREEN });
    if (h.r > 0) {
      var fl = 0.05, rl = Math.hypot(P.y, P.z) || 1, ft = proj(P.x, P.y - P.y / rl * fl, P.z - P.z / rl * fl);
      LAB.arrow(ctx, pp0.x, pp0.y, ft.x - pp0.x, ft.y - pp0.y, C.pos, 3);
    }
    LAB.charge(ctx, pp0.x, pp0.y, 1, 7);
    // end-on inset: looking along B
    if (w >= 520 && h.r > 0) {
      var ib = Math.min(120, w * 0.18), ix = w - ib / 2 - 14, iy = top + ib / 2 - 6 + (w < 700 ? 30 : 0), ir = ib * 0.32;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = C.line; ctx.lineWidth = 1; LAB.roundRect(ctx, ix - ib / 2, iy - ib / 2, ib, ib + 16, 10); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(0,33,71,.4)'; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      var ang = h.om * t, ex = ix + ir * Math.cos(ang), ey = iy - ir * Math.sin(ang);
      LAB.label(ctx, '⊗ B', ix, iy, { size: 11, color: C.oxford });
      LAB.charge(ctx, ex, ey, 1, 5);
      LAB.label(ctx, 'looking along B', ix, iy + ib / 2 + 2, { size: 10 });
    }
    LAB.pill(ctx, 'r = ' + cm(h.r) + '   p = ' + (h.vp ? cm(h.p) : '0'), w / 2, h0 - 22, { size: 12 });
  }

  LAB.register('helix', {
    init: function () {
      var canvas = LAB.$('c-helix'), lx = 0, ly = 0;
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function () { return true; },
        down: function (p) { lx = p.x; ly = p.y; aim = null; },
        move: function (p) { yaw += (p.x - lx) * 0.01; EL = LAB.clamp(EL + (p.y - ly) * 0.008, -0.2, 1.5); lx = p.x; ly = p.y; },
      });
      LAB.range('h-th', function (x) { return x + '°'; }, function (x) { th = x; t = 0; update(); });
      LAB.range('h-v', function (x) { return x.toFixed(1) + ' × 10<sup>6</sup> m/s'; }, function (x) { v = x; t = 0; update(); });
      LAB.range('h-B', function (x) { return x.toFixed(2) + ' T'; }, function (x) { B = x; t = 0; update(); });
      LAB.$('h-go').addEventListener('click', function () { t = 0; });
      LAB.$('h-end').addEventListener('click', function () { aim = { yaw: Math.PI / 2, EL: 0 }; });
      LAB.$('h-side').addEventListener('click', function () { aim = { yaw: 0.5, EL: 0.45 }; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
