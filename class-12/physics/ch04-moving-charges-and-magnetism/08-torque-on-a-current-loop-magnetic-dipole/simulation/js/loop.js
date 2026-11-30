/* Shared drawing for this lab's coil (not part of the kit). Coordinates: B along +x, the axle along +y,
   z out of the page. The coil's moment m makes angle th with B in the x-z plane:
   m̂ = (cos th, 0, sin th), and the current runs anticlockwise round m̂ (right-hand rule). */
(function () {
  var TL = (window.TL = {});
  var C = LAB.COLORS;
  TL.WIRE = '#b06a28';

  TL.add = function (a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; };
  /** m̂ and û = ŷ × m̂ (the in-plane direction across the coil, perpendicular to the axle). */
  TL.axes = function (th) { return { m: [Math.cos(th), 0, Math.sin(th)], u: [Math.sin(th), 0, -Math.cos(th)] }; };

  /** Oblique view from slightly above and to the side. Returns p → {x, y, d (depth, larger = nearer)}. */
  TL.projector = function (cx, cy, k) {
    var yaw = 0.42, pitch = 0.3, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return function (p) {
      var X = p[0] * cyw - p[2] * syw, Z = p[0] * syw + p[2] * cyw;
      return { x: cx + X * k, y: cy - p[1] * cp * k + Z * sp * k, d: Z * cp + p[1] * sp };
    };
  };

  /** ⊙ (out = true) or ⊗ marker. */
  TL.dotCross = function (ctx, x, y, r, out, color) {
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = color || C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (out) { ctx.fillStyle = color || C.oxford; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill(); }
    else { var k = r * 0.55; ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke(); }
    ctx.restore();
  };

  /** Curved arrow round (x, y): ccw = true turns anticlockwise on the screen. */
  TL.turnArrow = function (ctx, x, y, r, a0, sweep, ccw, color, w) {
    var a1 = ccw ? a0 - sweep : a0 + sweep;
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, r, a0, a1, ccw); ctx.stroke();
    var hx = x + Math.cos(a1) * r, hy = y + Math.sin(a1) * r, t = a1 + (ccw ? -Math.PI / 2 : Math.PI / 2), hs = 9;
    ctx.beginPath(); ctx.moveTo(hx + Math.cos(t) * hs, hy + Math.sin(t) * hs);
    ctx.lineTo(hx + Math.cos(t + 2.4) * hs, hy + Math.sin(t + 2.4) * hs);
    ctx.lineTo(hx + Math.cos(t - 2.4) * hs, hy + Math.sin(t - 2.4) * hs);
    ctx.closePath(); ctx.fill(); ctx.restore();
  };

  /**
   * Top view, looking down the axle: x to the right, z down the screen. The coil is a line across
   * the field with ⊙ and ⊗ where its long sides cross the page.
   * o: { x0, y0, w, h, th, half (half-width in px), fLen (force arrow px, 0 = none), torque (signed), arm, title, dragging }
   */
  TL.topView = function (ctx, o) {
    var cx = o.x0 + o.w / 2, cy = o.y0 + o.h / 2 + (o.title ? 8 : 0);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    LAB.roundRect(ctx, o.x0, o.y0, o.w, o.h, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(o.x0 + 1, o.y0 + 1, o.w - 2, o.h - 2); ctx.clip();
    // field B along x
    var rows = Math.max(3, Math.round(o.h / 46));
    for (var i = 0; i < rows; i++) {
      var y = o.y0 + (o.title ? 26 : 10) + (i + 0.5) * (o.h - (o.title ? 30 : 14)) / rows;
      LAB.arrow(ctx, o.x0 + 10, y, o.w - 24, 0, 'rgba(0,33,71,.16)', 1.5);
    }
    ctx.restore();
    LAB.label(ctx, 'B', o.x0 + o.w - 12, o.y0 + o.h - 12, { size: 13, weight: 800, color: 'rgba(0,33,71,.5)' });
    if (o.title) LAB.label(ctx, o.title, o.x0 + 10, o.y0 + 14, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    var mx = Math.cos(o.th), mz = Math.sin(o.th), ux = Math.sin(o.th), uz = -Math.cos(o.th), H = o.half;
    var px = cx + ux * H, py = cy + uz * H, qx = cx - ux * H, qy = cy - uz * H;
    // the arm of the couple: the forces act along z, a distance a|sin θ| apart along x
    if (o.arm && Math.abs(px - qx) > 12) {
      var by = mz > 0 ? Math.max(o.y0 + 30, Math.min(py, qy) - 30) : Math.min(o.y0 + o.h - 22, Math.max(py, qy) + 30);
      LAB.dashed(ctx, px, py, px, by, 'rgba(0,33,71,.4)', 1.2); LAB.dashed(ctx, qx, qy, qx, by, 'rgba(0,33,71,.4)', 1.2);
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, by); ctx.lineTo(qx, by); ctx.stroke();
      LAB.label(ctx, 'a sin θ', (px + qx) / 2, by + 11, { size: 11, color: C.oxford, weight: 700 });
    }
    // coil edge-on
    ctx.save(); ctx.strokeStyle = TL.WIRE; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); ctx.restore();
    // moment arrow
    var ml = H * 0.85 + 18;
    LAB.arrow(ctx, cx, cy, mx * ml, mz * ml, C.oxford, 4);
    LAB.label(ctx, 'm', cx + mx * (ml + 12), cy + mz * (ml + 12), { size: 15, weight: 800, color: C.oxford });
    // angle from B to m
    var ang = Math.atan2(mz, mx);
    if (Math.abs(ang) > 0.08) {
      ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, ang, ang < 0); ctx.stroke(); ctx.restore();
      LAB.label(ctx, 'θ', cx + Math.cos(ang / 2) * 36, cy + Math.sin(ang / 2) * 36, { size: 13, weight: 800, color: C.oxford });
    }
    LAB.dashed(ctx, cx, cy, cx + 40, cy, 'rgba(0,33,71,.5)', 1.2);
    // forces on the long sides: F = I(b ŷ) × B is along −z for current up the +û side
    if (o.fLen) {
      LAB.arrow(ctx, px, py, 0, -o.fLen, C.pos, 3.5);
      LAB.arrow(ctx, qx, qy, 0, o.fLen, C.pos, 3.5);
      LAB.label(ctx, 'F', px + 12, py - o.fLen * 0.6, { size: 13, weight: 800, color: C.pos });
      LAB.label(ctx, 'F', qx + 12, qy + o.fLen * 0.6, { size: 13, weight: 800, color: C.pos });
    }
    TL.dotCross(ctx, px, py, 8, true);
    TL.dotCross(ctx, qx, qy, 8, false);
    // torque turns m towards B (anticlockwise on screen when sin θ > 0)
    if (o.torque && Math.abs(o.torque) > 1e-6) TL.turnArrow(ctx, cx, cy, H * 0.45 + 14, ang + (o.torque > 0 ? -0.3 : 0.3), 1.0, o.torque > 0, 'rgba(0,33,71,.75)', 2.5);
    return { cx: cx, cy: cy, tipX: cx + mx * ml, tipY: cy + mz * ml };
  };

  /** Angle in degrees, 0–360. */
  TL.deg = function (th) { var d = th * 180 / Math.PI % 360; return d < 0 ? d + 360 : d; };
})();
