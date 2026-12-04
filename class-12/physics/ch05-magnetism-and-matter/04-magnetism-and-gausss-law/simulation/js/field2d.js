/* Field models for this lab, drawn as a slice through the middle of the magnet (canvas pixels).
   - Bar magnet: two sheets of current along its long faces, like a flattened solenoid. Its B is
     divergence-free, so every field line is a closed loop that runs S → N inside the magnet.
     Lines are spaced by equal flux using the flux function A (B = (∂A/∂y, −∂A/∂x)).
   - Electric dipole: E = Σ q r̂ / r (a slice through two long charged rods), so lines start on + and end on −.
   Also: tracing lines, counting where they cross a closed surface (a circle), and drawing helpers. */
(function () {
  var C = LAB.COLORS, F = (window.F2 = {});

  // ── bar magnet ───────────────────────────────────────────────────────────
  function sheetB(x, y, x1, x2, y0, K, o) {
    var d = y - y0; if (Math.abs(d) < 1e-6) d = d < 0 ? -1e-6 : 1e-6;
    var a1 = x - x1, a2 = x - x2;
    o.x += -K * (Math.atan(a1 / d) - Math.atan(a2 / d));
    o.y += K * 0.5 * Math.log((a1 * a1 + d * d) / (a2 * a2 + d * d));
  }
  function prim(u, d) { return u * 0.5 * Math.log(u * u + d * d) - u + d * Math.atan(u / d); }
  function sheetA(x, y, x1, x2, y0, K) {
    var d = y - y0; if (Math.abs(d) < 1e-6) d = d < 0 ? -1e-6 : 1e-6;
    return -K * (prim(x - x1, d) - prim(x - x2, d));
  }
  /** Magnet centred at (x, y), length L, thickness W, N end on the right. */
  F.magnet = function (x, y, L, W) { return { x: x, y: y, L: L, W: W }; };
  F.B = function (mags, x, y) {
    var o = { x: 0, y: 0 };
    for (var i = 0; i < mags.length; i++) {
      var m = mags[i], x1 = m.x - m.L / 2, x2 = m.x + m.L / 2;
      sheetB(x, y, x1, x2, m.y - m.W / 2, -1, o);   // top face
      sheetB(x, y, x1, x2, m.y + m.W / 2, 1, o);    // bottom face
    }
    return o;
  };
  F.A = function (mags, x, y) {
    var a = 0;
    for (var i = 0; i < mags.length; i++) {
      var m = mags[i], x1 = m.x - m.L / 2, x2 = m.x + m.L / 2;
      a += sheetA(x, y, x1, x2, m.y - m.W / 2, -1) + sheetA(x, y, x1, x2, m.y + m.W / 2, 1);
    }
    return a;
  };
  F.inMagnet = function (mags, x, y) {
    for (var i = 0; i < mags.length; i++) { var m = mags[i]; if (Math.abs(x - m.x) < m.L / 2 && Math.abs(y - m.y) < m.W / 2) return true; }
    return false;
  };

  /**
   * Field lines of a set of magnets, spaced so that each line carries the same flux dA.
   * Seeds sit on the middle line of each magnet (every loop passes through a magnet once per turn).
   * Returns [{pts, closed}], each oriented along B.
   */
  F.magnetLines = function (mags, dA, bounds) {
    var lines = [], done = {};
    var field = function (x, y) { return F.B(mags, x, y); };
    mags.forEach(function (m, j) {
      var aTop = F.A(mags, m.x, m.y - m.W / 2 + 0.3), aBot = F.A(mags, m.x, m.y + m.W / 2 - 0.3);
      var lo = Math.min(aTop, aBot), hi = Math.max(aTop, aBot);
      for (var k = Math.ceil(lo / dA - 0.5); k + 0.5 < hi / dA; k++) {
        var lev = (k + 0.5) * dA;
        if (lev <= lo || lev >= hi || done[j + ':' + k]) continue;
        // find the seed on the middle line by bisection (A is monotonic across the magnet)
        var y0 = m.y - m.W / 2 + 0.3, y1 = m.y + m.W / 2 - 0.3, f0 = aTop - lev;
        for (var it = 0; it < 40; it++) {
          var ym = (y0 + y1) / 2, fm = F.A(mags, m.x, ym) - lev;
          if ((fm < 0) === (f0 < 0)) { y0 = ym; f0 = fm; } else y1 = ym;
        }
        var sy = (y0 + y1) / 2;
        var mark = function (px, py, x, y) {
          for (var q = 0; q < mags.length; q++) {
            var mq = mags[q];
            if (((px < mq.x && x >= mq.x) || (px > mq.x && x <= mq.x)) && Math.abs(y - mq.y) < mq.W / 2) {
              done[q + ':' + k] = true;
              if (q === j) return true;
            }
          }
          return false;
        };
        var fw = F.trace(field, m.x + 0.01, sy, 1, bounds, mark);
        var pts = fw.pts;
        if (!fw.closed) {
          var bw = F.trace(field, m.x - 0.01, sy, -1, bounds, mark);
          pts = bw.pts.reverse().concat(fw.pts);
        } else pts.push([m.x + 0.01, sy]);
        lines.push({ pts: pts, closed: fw.closed });
        done[j + ':' + k] = true;
      }
    });
    return lines;
  };

  /** RK4 trace along (dir = 1) or against (−1) a field. mark(px, py, x, y) returns true to close the loop. */
  F.trace = function (field, x, y, dir, b, mark) {
    var pts = [[x, y]], closed = false, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    function u(px, py) { var e = field(px, py), n = Math.hypot(e.x, e.y) || 1; return [dir * e.x / n, dir * e.y / n]; }
    for (var s = 0; s < 4000; s++) {
      var d = Math.hypot(x - cx, y - cy), h = Math.min(14, 2.2 + Math.max(0, d - 120) / 45);
      var k1 = u(x, y), k2 = u(x + k1[0] * h / 2, y + k1[1] * h / 2), k3 = u(x + k2[0] * h / 2, y + k2[1] * h / 2), k4 = u(x + k3[0] * h, y + k3[1] * h);
      var nx = x + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), ny = y + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      if (mark && s > 3 && mark(x, y, nx, ny)) { closed = true; break; }
      x = nx; y = ny; pts.push([x, y]);
      if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) break;
      if (mark && mark.stop && mark.stop(x, y)) break;
    }
    return { pts: pts, closed: closed };
  };

  // ── electric dipole (line charges) ──────────────────────────────────────
  F.E = function (qs, x, y) {
    var o = { x: 0, y: 0 };
    for (var i = 0; i < qs.length; i++) {
      var dx = x - qs[i].x, dy = y - qs[i].y, r2 = dx * dx + dy * dy + 1;
      o.x += qs[i].q * dx / r2; o.y += qs[i].q * dy / r2;
    }
    return o;
  };
  /** n lines from each charge of a ± pair; returns [{pts, closed}] oriented along E. */
  F.chargeLines = function (qs, n, bounds, r0) {
    var field = function (x, y) { return F.E(qs, x, y); }, lines = [];
    var pos = qs.filter(function (c) { return c.q > 0; }), neg = qs.filter(function (c) { return c.q < 0; });
    function near(list, x, y) { return list.some(function (c) { return Math.hypot(x - c.x, y - c.y) < r0; }); }
    pos.forEach(function (c) {
      for (var i = 0; i < n; i++) {
        var a = (i + 0.5) / n * Math.PI * 2;
        var stop = function () { return false; }; stop.stop = function (x, y) { return near(neg, x, y); };
        var t = F.trace(field, c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0, 1, bounds, stop);
        lines.push({ pts: t.pts, closed: false });
      }
    });
    neg.forEach(function (c) {
      for (var i = 0; i < n; i++) {
        var a = (i + 0.5) / n * Math.PI * 2;
        var stop = function () { return false; }; stop.stop = function (x, y) { return near(pos, x, y); };
        var t = F.trace(field, c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0, -1, bounds, stop);
        var last = t.pts[t.pts.length - 1];
        if (!near(pos, last[0], last[1])) lines.push({ pts: t.pts.reverse(), closed: false });   // came in from far away
      }
    });
    return lines;
  };

  // ── closed surface ──────────────────────────────────────────────────────
  /** Points where lines cross the circle s = {x, y, r}: [{x, y, out}] */
  F.crossings = function (lines, s) {
    var res = [];
    lines.forEach(function (ln) {
      var p = ln.pts, inPrev = Math.hypot(p[0][0] - s.x, p[0][1] - s.y) < s.r;
      for (var i = 1; i < p.length; i++) {
        var inNow = Math.hypot(p[i][0] - s.x, p[i][1] - s.y) < s.r;
        if (inNow !== inPrev) {
          // point on the circle by bisection along the segment
          var t0 = 0, t1 = 1;
          for (var it = 0; it < 14; it++) {
            var tm = (t0 + t1) / 2, x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * tm, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * tm;
            if ((Math.hypot(x - s.x, y - s.y) < s.r) === inPrev) t0 = tm; else t1 = tm;
          }
          var tt = (t0 + t1) / 2;
          res.push({ x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * tt, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * tt, out: inPrev });
        }
        inPrev = inNow;
      }
    });
    return res;
  };
  /** Flux of a field out of the circle, split into outward and inward parts: {out, in} (field units × px). */
  F.flux = function (field, s) {
    var n = 720, out = 0, inn = 0, dl = 2 * Math.PI * s.r / n;
    for (var i = 0; i < n; i++) {
      var a = (i + 0.5) / n * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a), e = field(s.x + nx * s.r, s.y + ny * s.r);
      var f = (e.x * nx + e.y * ny) * dl;
      if (f > 0) out += f; else inn += f;
    }
    return { out: out, in: inn };
  };

  // ── drawing ─────────────────────────────────────────────────────────────
  F.drawLines = function (ctx, lines, color, arrowEvery) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    lines.forEach(function (ln) {
      var p = ln.pts;
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
      for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
      ctx.stroke();
      // arrowheads every ~arrowEvery px along the line
      var acc = arrowEvery * 0.45;
      for (var k = 1; k < p.length; k++) {
        var dx = p[k][0] - p[k - 1][0], dy = p[k][1] - p[k - 1][1], d = Math.hypot(dx, dy);
        acc += d;
        if (acc >= arrowEvery && d > 0) {
          acc = 0;
          var x = p[k][0], y = p[k][1];
          if (x < -10 || y < -10 || x > ctx.canvas.clientWidth + 10 || y > ctx.canvas.clientHeight + 10) continue;
          var ang = Math.atan2(dy, dx), hs = 5.5;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(ang) * hs, y + Math.sin(ang) * hs);
          ctx.lineTo(x + Math.cos(ang + 2.55) * hs, y + Math.sin(ang + 2.55) * hs);
          ctx.lineTo(x + Math.cos(ang - 2.55) * hs, y + Math.sin(ang - 2.55) * hs);
          ctx.closePath(); ctx.fill();
        }
      }
    });
    ctx.restore();
  };
  /** Bar magnet (N right). alpha < 1 gives an "X-ray" view of the lines inside. */
  F.drawMagnet = function (ctx, m, alpha, letters) {
    var x0 = m.x - m.L / 2, y0 = m.y - m.W / 2, r = Math.min(6, m.W * 0.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (alpha > 0.9) { ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; }
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, x0, y0, m.L, m.W, r); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save(); LAB.roundRect(ctx, x0, y0, m.L, m.W, r); ctx.clip();
    ctx.fillStyle = C.neg; ctx.fillRect(x0, y0, m.L / 2, m.W);
    var g = ctx.createLinearGradient(0, y0, 0, y0 + m.W);
    g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, m.L, m.W);
    ctx.restore();
    ctx.globalAlpha = Math.max(alpha, 0.6);
    ctx.strokeStyle = alpha > 0.9 ? 'rgba(0,33,71,.35)' : C.oxford; ctx.lineWidth = alpha > 0.9 ? 1 : 1.5;
    LAB.roundRect(ctx, x0, y0, m.L, m.W, r); ctx.stroke();
    ctx.restore();
    if (letters !== false) {
      var fs = LAB.clamp(m.W * 0.42, 9, 17), col = alpha > 0.9 ? '#fff' : C.oxford;
      if (m.L > 2.2 * fs) {
        LAB.label(ctx, 'N', m.x + m.L / 2 - Math.min(m.L * 0.2, 16), m.y, { size: fs, weight: 800, color: alpha > 0.9 ? '#fff' : '#a00f2d' });
        LAB.label(ctx, 'S', m.x - m.L / 2 + Math.min(m.L * 0.2, 16), m.y, { size: fs, weight: 800, color: alpha > 0.9 ? '#fff' : '#0b4c94' });
      }
    }
  };
  F.drawSurface = function (ctx, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,194,14,.13)'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([7, 5]); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    var hx = s.x + s.r * Math.cos(-0.785), hy = s.y + s.r * Math.sin(-0.785);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 3, hy + 3); ctx.lineTo(hx + 3, hy - 3); ctx.stroke();
    ctx.restore();
  };
  F.drawCrossings = function (ctx, xs) {
    xs.forEach(function (c) {
      ctx.save(); ctx.fillStyle = c.out ? C.pos : C.neg; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(c.x, c.y, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    });
  };

  /** Drag handling for the surface: move by the inside, resize by the rim. Returns hit-test fn. */
  F.surfaceDrag = function (canvas, getS, onChange, getBounds) {
    var mode = null, off = { x: 0, y: 0 };
    function hit(p) {
      var s = getS(), d = Math.hypot(p.x - s.x, p.y - s.y);
      if (Math.abs(d - s.r) < 14) return 'rim';
      if (d < s.r) return 'move';
      return null;
    }
    LAB.drag(canvas, {
      hover: function (p) { return !!hit(p); },
      down: function (p) { mode = hit(p); if (!mode) return false; var s = getS(); off.x = s.x - p.x; off.y = s.y - p.y; },
      move: function (p) {
        var s = getS(), b = getBounds();
        if (mode === 'move') { s.x = LAB.clamp(p.x + off.x, b[0], b[2]); s.y = LAB.clamp(p.y + off.y, b[1], b[3]); }
        else s.r = LAB.clamp(Math.hypot(p.x - s.x, p.y - s.y), b[4], b[5]);
        onChange(mode);
      },
      up: function () { mode = null; },
    });
    return hit;
  };
})();
