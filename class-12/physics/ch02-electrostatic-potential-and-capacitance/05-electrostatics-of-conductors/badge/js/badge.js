/* Badge: Conductor Keeper. A hollow metal ring in a uniform field: lines bend to meet it at right
   angles and the inside stays empty. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTROSTATICS OF CONDUCTORS',
  chapter: 2,
  topic: 5,
  backLines: ['Electrostatics', 'of Conductors'],
  formula: 'E = 0 inside',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50, R = 105;
    // field lines curving around the conductor
    [-150, 150].forEach(function (dy) {
      H.line([[C - 250, cy + dy], [C - 120, cy + dy], [C - 60, cy + dy * 0.85], [C, cy + dy * 0.8], [C + 60, cy + dy * 0.85], [C + 120, cy + dy], [C + 250, cy + dy]], p.line, 8);
    });
    H.line([[C - 250, cy], [C - R - 6, cy]], p.line, 8);
    H.line([[C + R + 6, cy], [C + 250, cy]], p.line, 8);
    H.arrow(C + 170, cy, C + 245, cy, p.line, 10);
    // the hollow conductor: ring with − on the left, + on the right
    H.line(Array.from({ length: 41 }, function (_, i) { var a = i / 40 * Math.PI * 2; return [C + Math.cos(a) * R, cy + Math.sin(a) * R]; }), p.white, 18);
    H.sphere(C - R, cy, 30, -1);
    H.sphere(C + R, cy, 30, 1);
  },
});
