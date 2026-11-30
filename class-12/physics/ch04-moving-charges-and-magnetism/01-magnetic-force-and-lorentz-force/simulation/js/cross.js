/* Activity 1: magnetic force on a moving charge, F = q(v × B), drawn in 3D.
   B lies along the floor (+y), v lies on the floor at angle θ to B, so v × B points straight up
   or down (±z): F_z = qvB sin φ, where φ is measured from B towards +x. */
(function () {
  var C = LAB.COLORS, GREEN = '#117a4f';
  var PARTS = {
    p: { name: 'proton', q: 1, m: 1.673e-27 },
    e: { name: 'electron', q: -1, m: 9.109e-31 },
    a: { name: 'alpha particle', q: 2, m: 6.645e-27 },
  };
  var st, s = 1, kind = 'p', phi = 60, v = 2, B = 0.5, comp = true;   // phi in degrees (signed), v in 10⁶ m/s, B in T
  var yaw = -0.62, EL = 0.5, cx = 0, cy = 0, k = 100, mode = null, lastX = 0, setTh = null;

  function proj(x, y, z) {
    var c = Math.cos(yaw), sn = Math.sin(yaw), xr = x * c - y * sn, yr = x * sn + y * c;
    return { x: cx + xr * k, y: cy - (z * Math.cos(EL) + yr * Math.sin(EL)) * k };
  }
  /** Screen point → point on the floor (z = 0). */
  function unproj(px, py) {
    var xr = (px - cx) / k, yr = (cy - py) / (k * Math.sin(EL)), c = Math.cos(yaw), sn = Math.sin(yaw);
    return { x: xr * c + yr * sn, y: -xr * sn + yr * c };
  }
  function rad() { return phi * Math.PI / 180; }
  function force() { var P = PARTS[kind]; return P.q * LAB.E * v * 1e6 * B * Math.sin(rad()); }   // F_z in newtons
  function vLen() { return 0.42 + 0.055 * v; }
  function fLen() { var P = PARTS[kind]; return (0.42 + 0.55 * Math.sqrt(Math.abs(P.q) * v * B / 40)) * Math.abs(Math.sin(rad())); }

  function update() {
    var P = PARTS[kind], th = Math.abs(phi), Fz = force(), F = Math.abs(Fz), sn = Math.sin(th * Math.PI / 180);
    var zero = F < 1e-30;
    LAB.$('x-q').innerHTML = LAB.fmtC(P.q * LAB.E);
    LAB.$('x-vp').innerHTML = (Math.abs(v * sn) < 1e-9 ? '0' : LAB.sci(v * 1e6 * sn, 2, true)) + ' m/s';
    LAB.$('x-F').innerHTML = zero ? '0 N' : LAB.sci(F, 2, true) + ' N';
    LAB.$('x-dir').innerHTML = zero ? 'no force' : Fz > 0 ? 'up, out of the floor' : 'down, into the floor';
    LAB.$('x-formula').innerHTML = '<span class="eq">F = q (v × B),  |F| = qvB sin θ</span><br>= (' + LAB.sci(Math.abs(P.q) * LAB.E, 2, true) + ') × (' + LAB.sci(v * 1e6, 1, true) + ') × ' + B.toFixed(1) + ' × sin ' + th + '°' +
      '<br>= <b>' + (zero ? '0' : LAB.sci(F, 2, true)) + ' N</b>' + '<br>F is at right angles to <b>both</b> v and B.';
    var t;
    if (zero) t = 'The ' + P.name + ' is moving <b>' + (th === 0 ? 'along' : 'exactly against') + ' the field</b> (θ = ' + th + '°), so sin θ = 0 and there is <b>no magnetic force</b> at all. A magnetic field only pushes on the part of the velocity that cuts <b>across</b> the field lines.';
    else if (th === 90) t = 'v is at <b>right angles</b> to B, so sin θ = 1 and the force has its <b>largest</b> value, F = qvB. Use the right-hand rule: fingers along v, curl them towards B, and your thumb gives v × B. ' +
      (P.q > 0 ? 'The charge is positive, so F points along v × B.' : 'The electron is <b class="neg">negative</b>, so F points the <b>opposite</b> way to v × B.');
    else t = 'Only the part of v <b>across</b> the field, v sin θ, matters, so F = qvB sin θ. F is always at right angles to both v and B, here ' + (Fz > 0 ? '<b>up</b>' : '<b>down</b>') + ' out of the floor. ' +
      (P.q < 0 ? 'The electron is negative, so its force is <b>opposite</b> to what a proton would feel. ' : '') + 'Swing v to the other side of B and the force flips.';
    if (!zero && kind === 'a') t += ' The alpha particle has charge 2e, so it feels twice the force of a proton at the same speed.';
    LAB.$('x-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(66, 54 * s + 16), bottom = 34;
    k = Math.min((h - top - bottom) / 1.7, w / 2.35);
    cx = w / 2; cy = top + (h - top - bottom) / 2;
    // floor and grid
    var c1 = proj(-0.8, -0.8, 0), c2 = proj(0.8, -0.8, 0), c3 = proj(0.8, 0.8, 0), c4 = proj(-0.8, 0.8, 0);
    ctx.fillStyle = 'rgba(0,33,71,.045)'; ctx.strokeStyle = 'rgba(0,33,71,.25)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y); ctx.lineTo(c4.x, c4.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    // field lines along +y
    [-0.6, -0.3, 0.3, 0.6].forEach(function (x) {
      var a = proj(x, -0.76, 0), b = proj(x, 0.76, 0), m1 = proj(x, 0.36, 0), m2 = proj(x, 0.5, 0);
      ctx.strokeStyle = 'rgba(0,33,71,.22)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      LAB.arrow(ctx, m1.x, m1.y, m2.x - m1.x, m2.y - m1.y, 'rgba(0,33,71,.4)', 1.4);
    });
    // vertical axis through the charge
    var up = proj(0, 0, 1.0), dn = proj(0, 0, -1.0);
    LAB.dashed(ctx, dn.x, dn.y, up.x, up.y, 'rgba(0,33,71,.18)', 1.2);
    // B through the charge
    var b0 = proj(0, -0.78, 0), b1 = proj(0, 0.78, 0), o = proj(0, 0, 0);
    LAB.arrow(ctx, b0.x, b0.y, b1.x - b0.x, b1.y - b0.y, C.oxford, 2.6);
    LAB.label(ctx, 'B', b1.x + 12, b1.y - 8, { size: 16, weight: 800, color: C.oxford });
    var r = rad(), L = vLen(), vt = proj(L * Math.sin(r), L * Math.cos(r), 0);
    // angle arc on the floor
    if (Math.abs(phi) > 0) {
      ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = 0; i <= 30; i++) { var a = r * i / 30, pp = proj(0.25 * Math.sin(a), 0.25 * Math.cos(a), 0); if (i) ctx.lineTo(pp.x, pp.y); else ctx.moveTo(pp.x, pp.y); }
      ctx.stroke(); ctx.restore();
      var tl = proj(0.33 * Math.sin(r * 0.4), 0.33 * Math.cos(r * 0.4), 0);
      LAB.label(ctx, 'θ', tl.x, tl.y, { size: 14, weight: 700, color: C.oxford });
    }
    // parts of v along and across B
    if (comp && Math.abs(Math.sin(r)) > 0.02 && Math.abs(Math.cos(r)) > 0.02) {
      var pa = proj(0, L * Math.cos(r), 0);
      LAB.dashed(ctx, o.x, o.y, pa.x, pa.y, GREEN, 2);
      LAB.dashed(ctx, pa.x, pa.y, vt.x, vt.y, GREEN, 2);
      var mp = proj(L * Math.sin(r) / 2, L * Math.cos(r), 0), mdx = mp.x - pa.x, mdy = mp.y - pa.y, ml = Math.hypot(mdx, mdy) || 1;
      var ex = pa.x - o.x, ey = pa.y - o.y, el = Math.hypot(ex, ey) || 1;   // push the label out beyond the end of v cos θ
      LAB.label(ctx, 'v sin θ', mp.x + ex / el * 22, mp.y + ey / el * 22 - 6, { size: 11.5, color: GREEN, weight: 700 });
    }
    // force (drawn under the charge if it points down)
    var Fz = force(), fl = fLen(), ft = proj(0, 0, Fz > 0 ? fl : -fl);
    function drawF() {
      if (Math.abs(Fz) < 1e-30) return;
      LAB.arrow(ctx, o.x, o.y, ft.x - o.x, ft.y - o.y, C.pos, 4);
      LAB.label(ctx, 'F', ft.x + 14, ft.y + (Fz > 0 ? -4 : 6), { size: 16, weight: 800, color: C.pos });
    }
    if (Fz < 0) drawF();
    // velocity
    LAB.arrow(ctx, o.x, o.y, vt.x - o.x, vt.y - o.y, GREEN, 4);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = GREEN; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(vt.x, vt.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    var ux = vt.x - o.x, uy = vt.y - o.y, ul = Math.hypot(ux, uy) || 1;
    LAB.label(ctx, 'v', vt.x + ux / ul * 16, vt.y + uy / ul * 16, { size: 16, weight: 800, color: GREEN });
    var P = PARTS[kind];
    LAB.chargeBall(ctx, o.x, o.y, P.q, 13, P.q > 0 ? (P.q === 2 ? '2+' : '+') : '−');
    if (Fz >= 0) drawF();
    if (Math.abs(Fz) < 1e-30) LAB.pill(ctx, 'F = 0 (v along B)', o.x, o.y - 36, { size: 12 });
    // readings on the canvas
    var F = Math.abs(Fz);
    LAB.pill(ctx, 'F = ' + (F < 1e-30 ? '0' : LAB.sci(F, 2, false)) + ' N', w - 14, w < 600 ? h - 20 : top - 22, { align: 'right', size: 13 });
    LAB.label(ctx, 'Right-hand rule: fingers along v, curl to B, thumb = F (for +q)', w < 600 ? w / 2 : 16, w < 600 ? h - 46 : h - 16, { size: 11, align: w < 600 ? 'center' : 'left' });
  }

  LAB.register('cross', {
    init: function () {
      var canvas = LAB.$('c-cross');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function tip() { var r = rad(), L = vLen(); return proj(L * Math.sin(r), L * Math.cos(r), 0); }
      LAB.drag(canvas, {
        hover: function () { return true; },
        down: function (p) { var t = tip(); mode = Math.hypot(p.x - t.x, p.y - t.y) < 26 ? 'v' : 'rot'; lastX = p.x; },
        move: function (p) {
          if (mode === 'rot') { yaw += (p.x - lastX) * 0.01; lastX = p.x; return; }
          var f = unproj(p.x, p.y), a = Math.round(Math.atan2(f.x, f.y) * 180 / Math.PI / 5) * 5;
          phi = a === -180 ? 180 : a;
          setTh(Math.abs(phi));
        },
        up: function () { mode = null; },
      });
      LAB.seg('x-part', function (v2) { kind = v2; update(); });
      setTh = LAB.range('x-th', function (v2) { return v2 + '°'; }, function (v2) { phi = (phi < 0 ? -1 : 1) * v2; update(); });
      LAB.range('x-v', function (v2) { return v2.toFixed(1) + ' × 10<sup>6</sup> m/s'; }, function (v2) { v = v2; update(); });
      LAB.range('x-B', function (v2) { return v2.toFixed(1) + ' T'; }, function (v2) { B = v2; update(); });
      LAB.$('x-comp').addEventListener('change', function (e) { comp = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
