/* Magnetism helpers for this lab's activities (classic script, loaded after common.js):
   μ0, tesla formatting, wire cross-sections ⊙ / ⊗, the exact field of a circular loop,
   field-line tracing and arrowheads along a traced line. */
(function () {
  var LAB = window.LAB;
  LAB.MU0 = 4 * Math.PI * 1e-7;     // permeability of free space, T m A⁻¹
  LAB.BCOL = '#1f74d6';             // colour for magnetic field lines and B vectors

  /** "6.28 mT", "12.5 μT", "320 nT" (canvas and readouts). */
  LAB.tesla = function (B, digits) {
    var a = Math.abs(B), sg = B < 0 ? '−' : '', d = digits || 3;
    if (!isFinite(a)) return '∞';
    if (a === 0) return '0 T';
    var v, u;
    if (a >= 0.9995) { v = a; u = ' T'; }
    else if (a >= 0.9995e-3) { v = a * 1e3; u = ' mT'; }
    else if (a >= 0.9995e-6) { v = a * 1e6; u = ' μT'; }
    else { v = a * 1e9; u = ' nT'; }
    return sg + (+v.toPrecision(d)) + u;
  };

  /** Cross-section of a wire: dir +1 = current out of the page (⊙), −1 = into the page (⊗). */
  LAB.wire = function (ctx, x, y, r, dir, alpha) {
    var C = LAB.COLORS;
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffdbe3');
    ctx.shadowColor = 'rgba(220,20,60,.45)'; ctx.shadowBlur = 8;
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = C.pos; ctx.fillStyle = C.pos; ctx.lineWidth = Math.max(2, r * 0.17); ctx.lineCap = 'round';
    ctx.stroke();
    if (dir > 0) { ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, r * 0.27), 0, Math.PI * 2); ctx.fill(); }
    else if (dir < 0) {
      var k = r * 0.42;
      ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke();
    }
    ctx.restore();
  };

  /** Complete elliptic integrals K(m) and E(m), m = k², by the arithmetic–geometric mean. */
  function ellipKE(m) {
    var a = 1, b = Math.sqrt(1 - m), sum = m / 2, pow = 0.5;
    for (var i = 0; i < 14; i++) {
      var c = (a - b) / 2, an = (a + b) / 2;
      b = Math.sqrt(a * b); a = an; pow *= 2; sum += pow * c * c;
      if (Math.abs(c) < 1e-13) break;
    }
    var K = Math.PI / (2 * a);
    return { K: K, E: K * (1 - sum) };
  }

  /**
   * Exact field of a circular loop of radius a carrying 1 A, at axial distance z and distance rho
   * from the axis (metres or any unit). Returns { z, r } in tesla × (1 m / unit): multiply by I.
   * Positive z component = along the axis in the right-hand (thumb) direction.
   */
  LAB.loopB = function (a, rho, z) {
    var rr = Math.abs(rho), s = (a + rr) * (a + rr) + z * z, d = (a - rr) * (a - rr) + z * z;
    d = Math.max(d, 1e-10 * a * a);
    var m = Math.min(4 * a * rr / s, 1 - 1e-12), ke = ellipKE(m), k0 = 2e-7 / Math.sqrt(s); // μ0/2π = 2 × 10⁻⁷
    var bz = k0 * (ke.K + (a * a - rr * rr - z * z) / d * ke.E);
    var br = rr < 1e-9 * a ? 0 : k0 * z / rr * (-ke.K + (a * a + rr * rr + z * z) / d * ke.E);
    return { z: bz, r: rho < 0 ? -br : br };
  };

  /**
   * Traces a field line through (x0, y0). f(x, y) → {x, y}. o: { step(x, y), maxSteps, box: [x0, y0, x1, y1],
   * stop(x, y) }. Points run in the direction of the field. Returns { pts: [[x, y]…], closed }.
   */
  LAB.traceLine = function (f, x0, y0, o) {
    var box = o.box, maxSteps = o.maxSteps || 1500;
    function run(dir) {
      var pts = [[x0, y0]], x = x0, y = y0, travelled = 0;
      for (var i = 0; i < maxSteps; i++) {
        var h = o.step(x, y);
        var b = f(x, y), m = Math.hypot(b.x, b.y); if (!m || !isFinite(m)) break;
        var mx = x + dir * b.x / m * h / 2, my = y + dir * b.y / m * h / 2;
        var b2 = f(mx, my), m2 = Math.hypot(b2.x, b2.y); if (!m2 || !isFinite(m2)) break;
        x += dir * b2.x / m2 * h; y += dir * b2.y / m2 * h; travelled += h;
        pts.push([x, y]);
        if (travelled > 25 * h && Math.hypot(x - x0, y - y0) < h * 1.6) { pts.push([x0, y0]); return { pts: pts, closed: true }; }
        if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) break;
        if (o.stop && o.stop(x, y)) break;
      }
      return { pts: pts, closed: false };
    }
    var fwd = run(1);
    if (fwd.closed) return fwd;
    var back = run(-1);
    return { pts: back.pts.reverse().concat(fwd.pts.slice(1)), closed: false };
  };

  /** Strokes a traced line (screen points) and puts arrowheads at the given fractions of its length. */
  LAB.strokeLine = function (ctx, pts, color, width, fracs, head) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width || 1.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    var len = [0];
    for (i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var total = len[len.length - 1], hs = head || 6;
    (fracs || []).forEach(function (f) {
      var target = total * f, j = 1;
      while (j < len.length - 1 && len[j] < target) j++;
      var p0 = pts[j - 1], p1 = pts[j];
      if (!p1 || (p1[0] === p0[0] && p1[1] === p0[1])) return;
      var t = (target - len[j - 1]) / Math.max(1e-9, len[j] - len[j - 1]);
      var x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      if (x < -10 || y < -10 || x > ctx.canvas.clientWidth + 10 || y > ctx.canvas.clientHeight + 10) return;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * hs, y + Math.sin(ang) * hs);
      ctx.lineTo(x + Math.cos(ang + 2.5) * hs, y + Math.sin(ang + 2.5) * hs);
      ctx.lineTo(x + Math.cos(ang - 2.5) * hs, y + Math.sin(ang - 2.5) * hs);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  };

  /** A "nice" axis maximum at or above v: 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 × 10ⁿ. */
  LAB.niceMax = function (v) {
    if (!(v > 0)) return 1;
    var e = Math.pow(10, Math.floor(Math.log10(v))), steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * e >= v * 0.9999) return steps[i] * e;
    return 10 * e;
  };
  /** Trims a number for an axis label: 0.5, 2.5, 120. */
  LAB.tick = function (v) { return String(+v.toPrecision(3)); };

  /** Compass needle at (x, y) pointing at angle ang (radians, screen); north end crimson. */
  LAB.compass = function (ctx, x, y, r, ang) {
    var C = LAB.COLORS;
    ctx.save();
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.stroke();
    ctx.translate(x, y); ctx.rotate(ang);
    var L = r * 0.82, W = r * 0.24;
    ctx.fillStyle = C.pos; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -W); ctx.lineTo(0, W); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9d3e1'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, -W); ctx.lineTo(0, W); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
})();
