/* Contour lines (marching squares) for this lab: draws the curves where f(x, y) equals each level. */
(function () {
  /**
   * fn(x, y) → value at a canvas point. levels: array of values. opts: cell (px), color, width, dash, maxJump.
   * Cells where the values jump by more than maxJump (near a point charge) are skipped.
   */
  LAB.isolines = function (ctx, fn, w, h, levels, opts) {
    opts = opts || {};
    var cell = opts.cell || 6, nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1, g = new Float64Array(nx * ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) g[j * nx + i] = fn(i * cell, j * cell);
    ctx.save();
    ctx.strokeStyle = opts.color || 'rgba(0,33,71,.6)'; ctx.lineWidth = opts.width || 1.6;
    if (opts.dash) ctx.setLineDash(opts.dash);
    ctx.beginPath();
    levels.forEach(function (L) {
      for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
        var a = g[j * nx + i], b = g[j * nx + i + 1], c = g[(j + 1) * nx + i + 1], d = g[(j + 1) * nx + i];
        if (!isFinite(a + b + c + d)) continue;
        if (opts.maxJump && Math.max(a, b, c, d) - Math.min(a, b, c, d) > opts.maxJump) continue;
        var x = i * cell, y = j * cell, pts = [];
        function edge(v1, v2, x1, y1, x2, y2) {
          if ((v1 < L) !== (v2 < L)) { var t = (L - v1) / (v2 - v1); pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); }
        }
        edge(a, b, x, y, x + cell, y); edge(b, c, x + cell, y, x + cell, y + cell);
        edge(c, d, x + cell, y + cell, x, y + cell); edge(d, a, x, y + cell, x, y);
        if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
        if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
      }
    });
    ctx.stroke();
    ctx.restore();
  };
})();
