/* Drawing helpers for this lab: a bar magnet, a compass needle, a uniform field and a turning arrow.
   Angles are physics angles: radians, anticlockwise from +x (the direction of B). N crimson, S blue. */
(function () {
  var C = LAB.COLORS, MAG = (window.MAG = {});
  MAG.N = C.pos; MAG.S = C.neg;

  function sx(a, r) { return Math.cos(a) * r; }
  function sy(a, r) { return -Math.sin(a) * r; }   // canvas y grows downwards

  /** Bar magnet centred at (x, y); its moment m (S → N) points at angle a. */
  MAG.bar = function (ctx, x, y, a, len, thick, opts) {
    opts = opts || {};
    var hl = len / 2, ht = thick / 2, r = Math.min(7, ht * 0.45);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-a);
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
    ctx.fillStyle = MAG.N; LAB.roundRect(ctx, -hl, -ht, len, thick, r); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save(); LAB.roundRect(ctx, -hl, -ht, len, thick, r); ctx.clip();
    ctx.fillStyle = MAG.S; ctx.fillRect(-hl, -ht, hl, thick);
    var g = ctx.createLinearGradient(0, -ht, 0, ht);
    g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)');
    ctx.fillStyle = g; ctx.fillRect(-hl, -ht, len, thick);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1; LAB.roundRect(ctx, -hl, -ht, len, thick, r); ctx.stroke();
    if (opts.arrow !== false) {   // the moment m, from S to N, drawn on the magnet
      LAB.arrow(ctx, -hl * 0.62, 0, hl * 1.24, 0, 'rgba(255,255,255,.92)', Math.max(2, thick * 0.09));
    }
    ctx.restore();
    // letters stay upright
    var fs = Math.max(11, Math.min(18, thick * 0.42));
    LAB.label(ctx, 'N', x + sx(a, hl * 0.78), y + sy(a, hl * 0.78), { size: fs, weight: 800, color: '#fff' });
    LAB.label(ctx, 'S', x - sx(a, hl * 0.78), y - sy(a, hl * 0.78), { size: fs, weight: 800, color: '#fff' });
  };

  /** Compass needle centred at (x, y) pointing (N end) at angle a. */
  MAG.needle = function (ctx, x, y, a, len) {
    var hl = len / 2, hw = Math.max(5, len * 0.075);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-a);
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = MAG.N; ctx.beginPath(); ctx.moveTo(hl, 0); ctx.lineTo(0, -hw); ctx.lineTo(0, hw); ctx.closePath(); ctx.fill();
    ctx.fillStyle = MAG.S; ctx.beginPath(); ctx.moveTo(-hl, 0); ctx.lineTo(0, -hw); ctx.lineTo(0, hw); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.moveTo(hl, 0); ctx.lineTo(0, -hw); ctx.lineTo(-hl, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, Math.max(4, hw * 0.7), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /** Uniform field B pointing right: faint horizontal lines with arrowheads. gap = line spacing (px). */
  MAG.uniform = function (ctx, w, h, gap, y0, y1, phase) {
    y0 = y0 || 0; y1 = y1 === undefined ? h : y1;
    var mid = (y0 + y1) / 2, n = Math.ceil((mid - y0) / gap) + 1, step = Math.max(110, gap * 3.2);
    ctx.save();
    for (var i = -n; i <= n; i++) {
      var y = mid + i * gap;
      if (y < y0 + 4 || y > y1 - 4) continue;
      ctx.strokeStyle = 'rgba(0,33,71,.14)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      var off = ((phase || 0) + (i % 2 ? step / 2 : 0)) % step;
      for (var x = off + 30; x < w - 10; x += step) {
        ctx.fillStyle = 'rgba(0,33,71,.30)';
        ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x - 4, y - 4.5); ctx.lineTo(x - 4, y + 4.5); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };

  /** Curved arrow round (x, y) at radius r from angle a0 to a1 (physics angles), head at a1. */
  MAG.turn = function (ctx, x, y, r, a0, a1, color, width) {
    var n = 24, pts = [];
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([x + sx(a, r), y + sy(a, r)]); }
    var head = Math.min(11, Math.abs(a1 - a0) * r * 0.45) + (width || 3);
    var dir = a1 > a0 ? 1 : -1, tip = pts[n];
    // tangent at the tip, in canvas coordinates
    var tx = -Math.sin(a1) * dir, ty = -Math.cos(a1) * dir;
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width || 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var k = 1; k < n - 1; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tip[0] + tx * head * 0.35, tip[1] + ty * head * 0.35);
    ctx.lineTo(tip[0] - tx * head * 0.75 - ty * head * 0.55, tip[1] - ty * head * 0.75 + tx * head * 0.55);
    ctx.lineTo(tip[0] - tx * head * 0.75 + ty * head * 0.55, tip[1] - ty * head * 0.75 - tx * head * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  /** Thin arc marking the angle from a0 to a1 (physics angles). */
  MAG.angle = function (ctx, x, y, r, a0, a1, color) {
    ctx.save();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(x, y, r, -a0, -a1, a1 > a0); ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = color || C.oxford; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, r, -a0, -a1, a1 > a0); ctx.stroke();
    ctx.restore();
  };

  /** Horizontal push arrow from (x, y), length dx, with a white halo so it shows on top of the magnet. */
  MAG.push = function (ctx, x, y, dx, color) {
    LAB.arrow(ctx, x, y, dx + (dx > 0 ? 2 : -2), 0, 'rgba(255,255,255,.95)', 7);
    LAB.arrow(ctx, x, y, dx, 0, color, 3.5);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  };

  MAG.norm = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  MAG.R2D = 180 / Math.PI;
  /** Number for readouts: plain between 0.01 and 9999, else × 10ⁿ (html). */
  MAG.num = function (v, d) { return Math.abs(v) < 1e-15 ? '0' : LAB.sci(v, d === undefined ? 2 : d, true); };
})();
