/* Badge: Bridge Balancer. The diamond of four resistor arms with the galvanometer across the middle,
   its needle resting at zero (the bridge is balanced). Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'WHEATSTONE BRIDGE',
  chapter: 3,
  topic: 9,
  backLines: ['Wheatstone Bridge'],
  formula: 'P/Q = R/S',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 55, hw = 215, hh = 150;
    var A = [C - hw, cy], B = [C, cy - hh], Cn = [C + hw, cy], D = [C, cy + hh];
    // four arms, each with a zigzag resistor in the middle
    [[A, B], [B, Cn], [A, D], [D, Cn]].forEach(function (arm) {
      var x1 = arm[0][0], y1 = arm[0][1], x2 = arm[1][0], y2 = arm[1][1], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
      var ux = dx / L, uy = dy / L, nx = -uy, ny = ux, a = L * 0.3, z = L * 0.4, pts = [[x1, y1], [x1 + ux * a, y1 + uy * a]];
      for (var k = 1; k <= 6; k++) { var t = a + z * (k - 0.5) / 6, o = k % 2 ? 22 : -22; pts.push([x1 + ux * t + nx * o, y1 + uy * t + ny * o]); }
      pts.push([x1 + ux * (a + z), y1 + uy * (a + z)], [x2, y2]);
      H.line(pts, p.line, 11);
    });
    // galvanometer branch with the needle at zero
    H.line([B, [C, cy - 62]], p.line, 11);
    H.line([[C, cy + 62], D], p.line, 11);
    ctx.strokeStyle = p.line; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(C, cy, 62, 0, Math.PI * 2); ctx.stroke();
    H.line([[C, cy + 30], [C, cy - 40]], p.pos, 10);
    // junctions
    H.sphere(A[0], A[1], 26, 1);
    H.sphere(Cn[0], Cn[1], 26, -1);
    H.sphere(B[0], B[1], 18, 0);
    H.sphere(D[0], D[1], 18, 0);
  },
});
