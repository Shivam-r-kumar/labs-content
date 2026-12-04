/* Badge: Equipotential Explorer. A charge inside concentric equipotential rings, crossed at right
   angles by radial field lines. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'EQUIPOTENTIAL SURFACES',
  chapter: 2,
  topic: 3,
  backLines: ['Equipotential Surfaces'],
  formula: 'E = −dV/dr',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    function ring(r) { var pts = []; for (var i = 0; i <= 72; i++) { var a = i / 72 * Math.PI * 2; pts.push([C + Math.cos(a) * r, cy + Math.sin(a) * r]); } H.line(pts, p.line, 8); }
    [95, 150, 205].forEach(ring);
    for (var k = 0; k < 8; k++) {
      var a = k / 8 * Math.PI * 2 + Math.PI / 8;
      H.arrow(C + Math.cos(a) * 62, cy + Math.sin(a) * 62, C + Math.cos(a) * 225, cy + Math.sin(a) * 225, p.neg, 7);
    }
    H.sphere(C, cy, 52, 1);
  },
});
