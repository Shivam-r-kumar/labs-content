/* Bridge circuit helpers shared by the three activities of this lab (not part of the kit):
   a node-voltage solver for the Wheatstone bridge, and drawing pieces (wires, resistors,
   galvanometer, cell, moving "current" dots, the whole diamond bridge). */
(function () {
  var C = LAB.COLORS;
  var CIR = (window.CIR = {});

  /**
   * Wheatstone bridge with a real cell (emf E, internal resistance r) connected + to A, − to C.
   * Arms: P = A–B, Q = B–C, R = A–D, S = D–C; galvanometer G between B and D.
   * Node equations (Kirchhoff's junction rule) with V_C = 0, solved by elimination.
   * Currents: I1 A→B, I2 B→C, I3 A→D, I4 D→C, Ig B→D, I through the cell.
   */
  CIR.solve = function (P, Q, R, S, G, E, r) {
    var a = [
      [1 / r + 1 / P + 1 / R, -1 / P, -1 / R, E / r],
      [-1 / P, 1 / P + 1 / Q + 1 / G, -1 / G, 0],
      [-1 / R, -1 / G, 1 / R + 1 / G + 1 / S, 0],
    ];
    var i, j, k;
    for (i = 0; i < 3; i++) for (j = i + 1; j < 3; j++) {
      var f = a[j][i] / a[i][i];
      for (k = i; k < 4; k++) a[j][k] -= f * a[i][k];
    }
    var x = [0, 0, 0];
    for (i = 2; i >= 0; i--) {
      var sum = a[i][3];
      for (k = i + 1; k < 3; k++) sum -= a[i][k] * x[k];
      x[i] = sum / a[i][i];
    }
    var VA = x[0], VB = x[1], VD = x[2];
    return { VA: VA, VB: VB, VD: VD, I: (E - VA) / r, I1: (VA - VB) / P, I2: VB / Q, I3: (VA - VD) / R, I4: VD / S, Ig: (VB - VD) / G };
  };

  /** Galvanometer needle position in [−1, 1]: very sensitive near zero, saturating for big currents. */
  CIR.needle = function (Ig, I0) { return Math.tanh(Ig / I0); };

  /** "0.123 mA", "45.6 μA", "0" with an optional sign. */
  CIR.fmtI = function (I, signed) {
    var a = Math.abs(I), sg = signed ? (I < 0 ? '−' : '') : '';
    if (a < 5e-10) return '0 A';
    if (a >= 1) return sg + (+a.toPrecision(3)) + ' A';
    if (a >= 1e-3) return sg + (+(a * 1e3).toPrecision(3)) + ' mA';
    return sg + (+(a * 1e6).toPrecision(3)) + ' μA';
  };

  CIR.wire = function (ctx, pts, color, w) {
    ctx.save(); ctx.strokeStyle = color || C.oxford; ctx.lineWidth = w || 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke(); ctx.restore();
  };

  /** Resistor as a zigzag in the middle of the straight line (x1,y1)–(x2,y2). kind: 'plain' | 'variable' | 'unknown'. */
  CIR.resistor = function (ctx, x1, y1, x2, y2, o) {
    o = o || {};
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    var zl = Math.min(o.len || 58, L * 0.5), a = (L - zl) / 2, n = 6, amp = o.amp || 7;
    ctx.save();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + ux * a, y1 + uy * a);
    for (var k = 1; k <= 2 * n; k++) {
      var t = a + zl * (k - 0.5) / (2 * n), off = k % 2 ? amp : -amp;
      ctx.lineTo(x1 + ux * t + nx * off, y1 + uy * t + ny * off);
    }
    ctx.lineTo(x1 + ux * (a + zl), y1 + uy * (a + zl)); ctx.lineTo(x2, y2);
    ctx.strokeStyle = o.color || C.oxford; ctx.stroke();
    var mx = x1 + ux * L / 2, my = y1 + uy * L / 2;
    if (o.kind === 'variable') {
      var c = Math.cos(0.75), sn = Math.sin(0.75), vx = ux * c - uy * sn, vy = uy * c + ux * sn, h = zl * 0.62;
      LAB.arrow(ctx, mx - vx * h, my - vy * h, vx * 2 * h, vy * 2 * h, C.pos, 2);
    }
    if (o.kind === 'unknown') {
      ctx.translate(mx, my); ctx.rotate(Math.atan2(uy, ux));
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6; ctx.strokeStyle = C.pos;
      LAB.roundRect(ctx, -zl / 2 - 8, -amp - 8, zl + 16, 2 * amp + 16, 8); ctx.stroke();
    }
    ctx.restore();
  };

  /** Galvanometer dial centred at (x, y), radius r, needle frac in [−1, 1]. */
  CIR.galvo = function (ctx, x, y, r, frac) {
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    var px = x, py = y + r * 0.45, R = r * 0.86, MAX = 0.9;
    ctx.lineWidth = 1.2;
    for (var i = -4; i <= 4; i++) {
      var a = MAX * i / 4, l = i === 0 ? r * 0.22 : r * 0.12;
      ctx.strokeStyle = i === 0 ? C.oxford : 'rgba(0,33,71,.45)'; ctx.lineWidth = i === 0 ? 2 : 1.2;
      ctx.beginPath(); ctx.moveTo(px + Math.sin(a) * R, py - Math.cos(a) * R); ctx.lineTo(px + Math.sin(a) * (R - l), py - Math.cos(a) * (R - l)); ctx.stroke();
    }
    var na = MAX * LAB.clamp(frac, -1, 1);
    ctx.strokeStyle = C.pos; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.sin(na) * R * 0.92, py - Math.cos(na) * R * 0.92); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, r * 0.09), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    LAB.label(ctx, 'G', x, y + r * 0.78 - 1, { size: Math.max(9, r * 0.3), weight: 800, color: C.oxford });
  };

  /** Horizontal wire from x1 to x2 at height y with a cell centred at xb (long + plate on the left). */
  CIR.cellOnWire = function (ctx, x1, x2, y, xb, s) {
    var g = 5 * Math.max(0.8, s);
    CIR.wire(ctx, [[x1, y], [xb - g, y]]); CIR.wire(ctx, [[xb + g, y], [x2, y]]);
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineCap = 'butt';
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(xb - g, y - 14 * Math.max(0.8, s)); ctx.lineTo(xb - g, y + 14 * Math.max(0.8, s)); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xb + g, y - 7 * Math.max(0.8, s)); ctx.lineTo(xb + g, y + 7 * Math.max(0.8, s)); ctx.stroke();
    ctx.restore();
    LAB.label(ctx, '+', xb - g - 9, y - 12, { size: 12, weight: 800, color: C.pos });
    LAB.label(ctx, '−', xb + g + 9, y - 12, { size: 12, weight: 800, color: C.neg });
  };

  /** Dots moving along a polyline; phase (px) grows in the direction of conventional current. */
  CIR.flow = function (ctx, pts, phase, color) {
    var seg = [], total = 0, i;
    for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    if (total < 1) return;
    var gap = 22, d = ((phase % gap) + gap) % gap;
    ctx.save(); ctx.fillStyle = color || C.pos;
    for (; d < total; d += gap) {
      var rem = d, j = 0;
      while (j < seg.length - 1 && rem > seg[j]) { rem -= seg[j]; j++; }
      var t = seg[j] ? rem / seg[j] : 0, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t;
      ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /** Moves the current dots on: speed proportional to the current, capped so big currents stay readable. */
  CIR.advance = function (phase, key, I, dt) {
    var v = LAB.clamp(I * 320, -220, 220);
    phase[key] = (phase[key] || 0) + v * dt;
  };

  /** Layout of the diamond bridge from the stage size. */
  CIR.layout = function (w, h, s) {
    var top = Math.max(72, 56 * s + 16), foot = 46, batGap = Math.max(52, 60 * s), side = Math.max(40, 56 * s);
    var hh = Math.min((h - top - foot - batGap - 26) / 2, (w / 2 - side) / 1.12);
    var hw = Math.min(w / 2 - side, hh * 1.6);
    var cx = w / 2, cy = top + hh;
    return {
      cx: cx, cy: cy, hw: hw, hh: hh,
      A: [cx - hw, cy], B: [cx, cy - hh], C: [cx + hw, cy], D: [cx, cy + hh],
      yb: cy + hh + batGap, yFoot: Math.min(h - 22, cy + hh + batGap + 52),
      gr: LAB.clamp(30 * s, 20, 34),
    };
  };

  /** Pill placed beside the middle of an arm, on the outside of the diamond. */
  function armLabel(ctx, g, p1, p2, text, sub, color, extra) {
    var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy);
    var nx = -dy / L, ny = dx / L;
    if (nx * (mx - g.cx) + ny * (my - g.cy) < 0) { nx = -nx; ny = -ny; }
    var off = 24 + (extra || 0);
    LAB.pill(ctx, text, mx + nx * off, my + ny * off, { bg: '#fff', color: color || C.oxford, size: 11.5 });
    if (sub) LAB.label(ctx, sub, mx + nx * (off + 22), my + ny * (off + 20), { size: 10.5, color: C.pos, weight: 700 });
  }

  /**
   * Draws the whole bridge. o: { sol, arms: {P,Q,R,S: {text, kind}}, phase (or null), currents (bool),
   * frac (needle), E (volts) }. Returns the layout.
   */
  CIR.bridge = function (ctx, w, h, s, o) {
    var g = CIR.layout(w, h, s), A = g.A, B = g.B, Cn = g.C, D = g.D, sol = o.sol;
    var gTop = g.cy - g.gr, gBot = g.cy + g.gr;
    // cell loop under the diamond: C → down → cell → A
    var loop = [[Cn[0], Cn[1]], [Cn[0], g.yb], [A[0], g.yb], [A[0], A[1]]];
    CIR.wire(ctx, [[A[0], A[1]], [A[0], g.yb]]); CIR.wire(ctx, [[Cn[0], Cn[1]], [Cn[0], g.yb]]);
    CIR.cellOnWire(ctx, A[0], Cn[0], g.yb, g.cx, s);
    LAB.label(ctx, 'cell  E = ' + o.E + ' V', g.cx, g.yb + 24, { size: 11.5, color: C.oxford });
    // arms
    var arms = { P: [A, B], Q: [B, Cn], R: [A, D], S: [D, Cn] };
    Object.keys(arms).forEach(function (k) {
      var p = arms[k], a = o.arms[k];
      CIR.resistor(ctx, p[0][0], p[0][1], p[1][0], p[1][1], { kind: a.kind, len: Math.min(60, 50 * s + 14) });
    });
    // galvanometer branch B–D
    CIR.wire(ctx, [[B[0], B[1]], [B[0], gTop]]); CIR.wire(ctx, [[D[0], gBot], [D[0], D[1]]]);
    // moving dots (conventional current)
    if (o.phase) {
      CIR.flow(ctx, [A, B], o.phase.P); CIR.flow(ctx, [B, Cn], o.phase.Q);
      CIR.flow(ctx, [A, D], o.phase.R); CIR.flow(ctx, [D, Cn], o.phase.S);
      CIR.flow(ctx, [B, [B[0], gTop - 2]], o.phase.G); CIR.flow(ctx, [[D[0], gBot + 2], D], o.phase.G);
      CIR.flow(ctx, loop, o.phase.L);
    }
    CIR.galvo(ctx, g.cx, g.cy, g.gr, o.frac);
    // junctions and their letters
    [[A, 'A', -16, 0], [B, 'B', -15, -6], [Cn, 'C', 16, 0], [D, 'D', -15, 8]].forEach(function (n) {
      ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(n[0][0], n[0][1], 4.5, 0, Math.PI * 2); ctx.fill();
      LAB.label(ctx, n[1], n[0][0] + n[2], n[0][1] + n[3], { size: 15, weight: 800, color: C.oxford });
    });
    // arm labels
    var cur = o.currents;
    armLabel(ctx, g, A, B, o.arms.P.text, cur ? CIR.fmtI(sol.I1) : '');
    armLabel(ctx, g, B, Cn, o.arms.Q.text, cur ? CIR.fmtI(sol.I2) : '');
    armLabel(ctx, g, A, D, o.arms.R.text, cur ? CIR.fmtI(sol.I3) : '');
    armLabel(ctx, g, D, Cn, o.arms.S.text, cur ? CIR.fmtI(sol.I4) : '', o.arms.S.kind === 'unknown' ? C.pos : C.oxford, o.arms.S.kind === 'unknown' ? 10 : 0);
    // potentials at B and D
    LAB.pill(ctx, sol.VB.toFixed(2) + ' V', B[0] + 10, B[1] - 14, { align: 'left', size: 11 });
    LAB.pill(ctx, sol.VD.toFixed(2) + ' V', D[0] + 10, D[1] + 13, { align: 'left', size: 11 });
    // galvanometer current, inside the diamond on the left of G
    var it = Math.abs(sol.Ig) < 5e-10 ? '0' : CIR.fmtI(sol.Ig);
    LAB.label(ctx, it, g.cx - g.gr - 8, g.cy, { size: 11.5, weight: 800, align: 'right', color: Math.abs(sol.Ig) < 5e-10 ? '#117a4f' : C.pos });
    return g;
  };
})();
