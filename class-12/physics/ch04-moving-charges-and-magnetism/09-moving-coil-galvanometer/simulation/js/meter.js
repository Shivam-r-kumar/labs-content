/* Drawing helpers for this lab (not part of the kit): a meter dial and ⊙/⊗ markers. */
(function () {
  var GV = (window.GV = {});
  var C = LAB.COLORS;
  GV.WIRE = '#b06a28';

  /**
   * Meter dial centred at (x, y) with radius R. o: { deg (pointer angle from the centre line),
   * max (degrees each way), zeroLeft (scale starts at the left stop), ticks: [{deg, text}], title, unit }
   */
  GV.dial = function (ctx, x, y, R, o) {
    var max = o.max || 50, rad = function (d) { return -Math.PI / 2 + d * Math.PI / 180; };
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; ctx.lineWidth = 1.2;
    LAB.roundRect(ctx, x - R * 1.12, y - R * 1.18, R * 2.24, R * 1.18 + Math.max(R * 0.32, 34), 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, R * 0.92, rad(-max), rad(max)); ctx.stroke();
    (o.ticks || []).forEach(function (t) {
      var a = rad(t.deg), big = !!t.text;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92); ctx.lineTo(x + Math.cos(a) * R * (big ? 0.8 : 0.85), y + Math.sin(a) * R * (big ? 0.8 : 0.85)); ctx.stroke();
      if (t.text) LAB.label(ctx, t.text, x + Math.cos(a) * R * 0.68, y + Math.sin(a) * R * 0.68, { size: 10, color: C.oxford });
    });
    ctx.restore();
    var d = LAB.clamp(o.deg, -max - 3, max + 3), a = rad(d), off = Math.abs(o.deg) > max + 3;
    ctx.save(); ctx.strokeStyle = off ? C.pos : C.oxford; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (o.title) LAB.label(ctx, o.title, x, y - R * 1.05, { size: 11, color: C.oxford, weight: 700 });
    if (o.reading) LAB.pill(ctx, o.reading, x, y + Math.max(R * 0.32, 34) - 17, { size: 11.5, bg: off ? C.pos : C.oxford });
    if (off) LAB.label(ctx, 'off scale!', x, y - R * 0.35, { size: 11, color: C.pos, weight: 800 });
  };

  GV.dotCross = function (ctx, x, y, r, out) {
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (out) { ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill(); }
    else { var k = r * 0.55; ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke(); }
    ctx.restore();
  };

  /** Simple damped follower: moves state {v, w} towards target with a little overshoot. */
  GV.follow = function (o, target, dt, w0) {
    w0 = w0 || 7; var n = 6;
    for (var i = 0; i < n; i++) { var acc = w0 * w0 * (target - o.v) - 2 * 0.45 * w0 * o.w; o.w += acc * dt / n; o.v += o.w * dt / n; }
  };

  /** Resistor zig-zag from (x1, y) to (x2, y). */
  GV.resistor = function (ctx, x1, y1, x2, y2, label, color) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, z = 8;
    var a = 0.3, b = 0.7;
    ctx.save(); ctx.strokeStyle = color || C.oxford; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + ux * L * a, y1 + uy * L * a);
    for (var i = 0; i <= 8; i++) { var t = a + (b - a) * i / 8, sgn = i === 0 || i === 8 ? 0 : (i % 2 ? 1 : -1); ctx.lineTo(x1 + ux * L * t - uy * z * sgn, y1 + uy * L * t + ux * z * sgn); }
    ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    if (label) LAB.label(ctx, label, (x1 + x2) / 2 - uy * 22, (y1 + y2) / 2 + ux * 22 * (uy ? 1 : 1) - (uy ? 0 : 0), { size: 12, weight: 800, color: color || C.oxford });
  };
})();
