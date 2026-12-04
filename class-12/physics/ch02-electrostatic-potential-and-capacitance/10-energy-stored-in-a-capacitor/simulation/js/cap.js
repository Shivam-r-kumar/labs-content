/* Lab helpers: draws a parallel-plate capacitor (side view) with free charges, field lines and an
   optional dielectric slab with its bound (polarisation) charges. Also unit formatters. */
(function () {
  var C = LAB.COLORS;

  /** "44.3 pF", "1.20 nF", "3.5 μF" */
  LAB.fmtF = function (f) {
    var a = Math.abs(f);
    if (a === 0) return '0 F';
    if (a < 1e-9) return (+(f * 1e12).toPrecision(3)) + ' pF';
    if (a < 1e-6) return (+(f * 1e9).toPrecision(3)) + ' nF';
    if (a < 1e-3) return (+(f * 1e6).toPrecision(3)) + ' μF';
    return (+f.toPrecision(3)) + ' F';
  };
  /** "531 pC", "1.2 nC", "60 μC" */
  LAB.fmtQ = function (q) {
    var a = Math.abs(q);
    if (a === 0) return '0 C';
    if (a < 1e-9) return (+(q * 1e12).toPrecision(3)) + ' pC';
    if (a < 1e-6) return (+(q * 1e9).toPrecision(3)) + ' nC';
    if (a < 1e-3) return (+(q * 1e6).toPrecision(3)) + ' μC';
    return (+q.toPrecision(3)) + ' C';
  };
  /** "3.20 kV/m" */
  LAB.fmtE = function (e) {
    var a = Math.abs(e);
    if (a >= 1e6) return (+(e / 1e6).toPrecision(3)) + ' MV/m';
    if (a >= 1e3) return (+(e / 1e3).toPrecision(3)) + ' kV/m';
    return (+e.toPrecision(3)) + ' V/m';
  };
  /** "2.4 nJ" etc. */
  LAB.fmtJ = function (u) {
    var a = Math.abs(u);
    if (a === 0) return '0 J';
    if (a < 1e-9) return (+(u * 1e12).toPrecision(3)) + ' pJ';
    if (a < 1e-6) return (+(u * 1e9).toPrecision(3)) + ' nJ';
    if (a < 1e-3) return (+(u * 1e6).toPrecision(3)) + ' μJ';
    if (a < 1) return (+(u * 1e3).toPrecision(3)) + ' mJ';
    return (+u.toPrecision(3)) + ' J';
  };

  /**
   * o: cx, cy, w (plate length px), gap (px), marks (number of + / − drawn on each plate),
   *    lines (number of field lines), slab {f: 0–1 inserted from the left, t: px thickness, K, bound: marks}
   *    hideField, plateLabel (bool)
   */
  LAB.cap = function (ctx, o) {
    var top = o.cy - o.gap / 2, bot = o.cy + o.gap / 2, x0 = o.cx - o.w / 2, x1 = o.cx + o.w / 2, pt = 9;
    var sl = o.slab && o.slab.f > 0.001 ? o.slab : null, sx1 = sl ? x0 + sl.f * o.w : x0, st0 = sl ? o.cy - sl.t / 2 : 0, st1 = sl ? o.cy + sl.t / 2 : 0;
    // slab body
    if (sl) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,194,14,.28)'; ctx.strokeStyle = '#c99a0c'; ctx.lineWidth = 1.5;
      LAB.roundRect(ctx, x0 - 2, st0, sx1 - x0 + 2, sl.t, 3); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // field lines (top plate +, so E points down)
    if (!o.hideField && o.lines > 0) {
      var n = Math.round(o.lines);
      for (var i = 0; i < n; i++) {
        var x = x0 + (i + 0.5) / n * o.w, inSlab = sl && x < sx1;
        ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.5)'; ctx.lineWidth = 1.4;
        if (inSlab) {
          ctx.beginPath(); ctx.moveTo(x, top + 4); ctx.lineTo(x, st0); ctx.moveTo(x, st1); ctx.lineTo(x, bot - 4); ctx.stroke();
          // weaker field inside the dielectric: faint dashed line (only 1/K of the lines pass through)
          ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(0,33,71,' + (0.5 / Math.max(1, sl.K) + 0.08).toFixed(2) + ')';
          ctx.beginPath(); ctx.moveTo(x, st0); ctx.lineTo(x, st1); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(x, top + 4); ctx.lineTo(x, bot - 4); ctx.stroke();
        }
        ctx.restore();
        var ay = inSlab ? (top + st0) / 2 : o.cy;
        if (!inSlab || st0 - top > 16) LAB.arrow(ctx, x, ay - 6, 0, 10, 'rgba(0,33,71,.7)', 1.4);
      }
    }
    // bound charges on the slab faces: − near the + plate, + near the − plate
    if (sl && sl.bound > 0) {
      var nb = Math.max(1, Math.round(sl.bound * sl.f));
      for (var b = 0; b < nb; b++) {
        var bx = x0 + (b + 0.5) / nb * (sx1 - x0);
        LAB.charge(ctx, bx, st0 + 6, -1, 4.5, 0.85);
        LAB.charge(ctx, bx, st1 - 6, 1, 4.5, 0.85);
      }
    }
    // plates
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, x0 - 6, top - pt, o.w + 12, pt, 3); ctx.fill();
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, x0 - 6, bot, o.w + 12, pt, 3); ctx.fill();
    var m = Math.round(o.marks || 0);
    for (var k = 0; k < m; k++) {
      var mx = x0 + (k + 0.5) / m * o.w;
      LAB.charge(ctx, mx, top - pt - 8, 1, 5.5);
      LAB.charge(ctx, mx, bot + pt + 8, -1, 5.5);
    }
    return { top: top, bot: bot, x0: x0, x1: x1, pt: pt };
  };

  /** Simple battery symbol with wires to the two plates. connected=false leaves a visible break. */
  LAB.battery = function (ctx, o) {
    // o: plateTop {x,y}, plateBot {x,y}, bx (battery x), V label, connected
    var mid = (o.top.y + o.bot.y) / 2, bx = o.bx;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(o.top.x, o.top.y); ctx.lineTo(bx, o.top.y); ctx.lineTo(bx, mid - 14);
    ctx.moveTo(bx, mid + 14); ctx.lineTo(bx, o.bot.y); ctx.lineTo(o.bot.x, o.bot.y);
    if (!o.connected) { ctx.stroke(); ctx.restore(); ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; }
    ctx.stroke();
    // battery cells
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 14, mid - 6); ctx.lineTo(bx + 14, mid - 6); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx - 7, mid + 6); ctx.lineTo(bx + 7, mid + 6); ctx.stroke();
    ctx.restore();
    if (!o.connected) {
      // cut marks on the top wire
      var cx = (o.top.x + bx) / 2;
      ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - 10, o.top.y - 4, 20, 8); ctx.fillRect(cx - 10, o.bot.y - 4, 20, 8); ctx.restore();
      LAB.label(ctx, '✂', cx, o.top.y - 12, { size: 13, color: C.pos });
    }
    LAB.pill(ctx, o.label, bx, mid + 34, { bg: '#fff', color: C.oxford, size: 11.5 });
  };
})();
