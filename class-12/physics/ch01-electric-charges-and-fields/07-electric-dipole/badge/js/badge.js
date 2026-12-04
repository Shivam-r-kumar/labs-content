/* Badge: Dipole Dynamo. A tilted dipole in a uniform field with its moment p and the turning
   forces ±qE. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTRIC DIPOLE',
  topic: 7,
  backLines: ['Electric Dipole'],
  formula: 'τ = p × E',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    [-140, -50, 40, 130].forEach(function (dy) { H.line([[C - 300, cy + dy], [C + 300, cy + dy]], p.line, 4, [22, 18]); });
    var a = Math.PI / 5, L = 150, px = C + Math.cos(a) * L, py = cy - Math.sin(a) * L, nx = C - Math.cos(a) * L, ny = cy + Math.sin(a) * L;
    H.line([[nx, ny], [px, py]], p.color ? '#ffffff' : p.white, 14);
    H.arrow(px, py, px + 150, py, p.pos, 12);
    H.arrow(nx, ny, nx - 150, ny, p.neg, 12);
    H.sphere(px, py, 56, 1);
    H.sphere(nx, ny, 56, -1);
  },
});
