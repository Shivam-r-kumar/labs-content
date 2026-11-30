/* Lab helpers: circuit drawing (wires, capacitor and battery symbols), a small network layout engine
   for series/parallel trees, and μF/μC formatting. */
(function () {
  var C = LAB.COLORS;

  LAB.uF = function (c) { return (+c.toPrecision(3)) + ' μF'; };
  LAB.uC = function (q) { return (+q.toPrecision(3)) + ' μC'; };
  LAB.volts = function (v) { return (+v.toPrecision(3)) + ' V'; };

  LAB.wire = function (ctx, pts, color) {
    ctx.save(); ctx.strokeStyle = color || C.oxford; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.stroke(); ctx.restore();
  };

  /**
   * Capacitor symbol centred at (x, y) on a wire. horizontal=true: wire runs left–right, plates vertical.
   * marks: number of + / − drawn on the plates (+ on the left/top plate). Returns the gap so callers can break the wire.
   */
  LAB.capSym = function (ctx, x, y, horizontal, size, marks, hot) {
    var g = 7, L = size || 30;
    ctx.save();
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    if (horizontal) {
      ctx.strokeStyle = C.pos; ctx.beginPath(); ctx.moveTo(x - g, y - L / 2); ctx.lineTo(x - g, y + L / 2); ctx.stroke();
      ctx.strokeStyle = C.neg; ctx.beginPath(); ctx.moveTo(x + g, y - L / 2); ctx.lineTo(x + g, y + L / 2); ctx.stroke();
    } else {
      ctx.strokeStyle = C.pos; ctx.beginPath(); ctx.moveTo(x - L / 2, y - g); ctx.lineTo(x + L / 2, y - g); ctx.stroke();
      ctx.strokeStyle = C.neg; ctx.beginPath(); ctx.moveTo(x - L / 2, y + g); ctx.lineTo(x + L / 2, y + g); ctx.stroke();
    }
    ctx.restore();
    var m = Math.min(6, Math.round(marks || 0));
    for (var i = 0; i < m; i++) {
      var k = m === 1 ? 0 : (i / (m - 1) - 0.5) * (L - 8);
      if (horizontal) { LAB.charge(ctx, x - g - 8, y + k, 1, 3.6); LAB.charge(ctx, x + g + 8, y + k, -1, 3.6); }
      else { LAB.charge(ctx, x + k, y - g - 8, 1, 3.6); LAB.charge(ctx, x + k, y + g + 8, -1, 3.6); }
    }
    if (hot) { ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.strokeRect(x - L / 2 - 6, y - L / 2 - 6, L + 12, L + 12); ctx.restore(); }
    return g;
  };

  /** Battery symbol on a vertical wire at (x, y): long (+) plate on top. */
  LAB.battSym = function (ctx, x, y, label) {
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineCap = 'round';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 16, y - 5); ctx.lineTo(x + 16, y - 5); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 8, y + 5); ctx.lineTo(x + 8, y + 5); ctx.stroke();
    ctx.restore();
    if (label) LAB.pill(ctx, label, x, y + 28, { bg: '#fff', color: C.oxford, size: 11.5 });
  };

  // ── series / parallel trees ──
  // node: {cap: index} | {ser: [nodes]} | {par: [nodes]}
  LAB.ceq = function (n, caps) {
    if (n.cap !== undefined) return caps[n.cap];
    if (n.ser) return 1 / n.ser.reduce(function (s, c) { return s + 1 / LAB.ceq(c, caps); }, 0);
    return n.par.reduce(function (s, c) { return s + LAB.ceq(c, caps); }, 0);
  };
  function size(n) {
    if (n.cap !== undefined) return { w: 1, h: 1 };
    var ss = (n.ser || n.par).map(size);
    if (n.ser) return { w: ss.reduce(function (a, b) { return a + b.w; }, 0), h: Math.max.apply(null, ss.map(function (b) { return b.h; })) };
    return { w: Math.max.apply(null, ss.map(function (b) { return b.w; })) + 0.5, h: ss.reduce(function (a, b) { return a + b.h; }, 0) };
  }
  LAB.netSize = size;
  /** Draws node n with its left terminal at (x, y), unit cell u px. Returns the x of its right terminal. */
  LAB.netDraw = function (ctx, n, x, y, u, caps, info) {
    var sz = size(n), x1 = x + sz.w * u;
    if (n.cap !== undefined) {
      var mid = x + u / 2;
      LAB.wire(ctx, [[x, y], [mid - 7, y]]); LAB.wire(ctx, [[mid + 7, y], [x1, y]]);
      LAB.capSym(ctx, mid, y, true, Math.min(34, u * 0.5), info && info.marks ? info.marks(n.cap) : 0);
      LAB.label(ctx, 'C' + '₁₂₃₄'[n.cap] + ' = ' + LAB.uF(caps[n.cap]), mid, y - Math.min(34, u * 0.5) / 2 - 12, { size: 11, color: C.oxford, weight: 700 });
      if (info && info.onCap) info.onCap(n.cap, mid, y, Math.min(34, u * 0.5));
      return x1;
    }
    if (n.ser) {
      var xx = x;
      n.ser.forEach(function (c) { xx = LAB.netDraw(ctx, c, xx, y, u, caps, info); });
      return x1;
    }
    // parallel: children stacked, rails at both ends
    var top = y - sz.h * u / 2, ys = [], cy = top;
    var inner = x + u * 0.25, innerEnd = x1 - u * 0.25;
    n.par.forEach(function (c) {
      var h = size(c).h * u, yc = cy + h / 2, cw = size(c).w * u;
      ys.push(yc);
      var cx0 = inner + (innerEnd - inner - cw) / 2;
      LAB.wire(ctx, [[inner, yc], [cx0, yc]]);
      var end = LAB.netDraw(ctx, c, cx0, yc, u, caps, info);
      LAB.wire(ctx, [[end, yc], [innerEnd, yc]]);
      cy += h;
    });
    LAB.wire(ctx, [[inner, ys[0]], [inner, ys[ys.length - 1]]]);
    LAB.wire(ctx, [[innerEnd, ys[0]], [innerEnd, ys[ys.length - 1]]]);
    LAB.wire(ctx, [[x, y], [inner, y]]); LAB.wire(ctx, [[innerEnd, y], [x1, y]]);
    return x1;
  };
})();
