/* Badge: Drift Detective. The zigzag path of a free electron bouncing off fixed ions, with its slow
   overall drift against the field. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'DRIFT VELOCITY & MOBILITY',
  chapter: 3,
  topic: 2,
  backLines: ['Drift Velocity', 'and Mobility'],
  formula: 'vd = eEτ/m',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // fixed ions of the lattice
    [[-190, -120], [-30, -150], [130, -120], [-120, 40], [60, 20], [210, 50]].forEach(function (o) { H.sphere(C + o[0], cy + o[1], 26, 1); });
    // zigzag path of one electron, drifting left overall
    H.line([[C + 250, cy - 40], [C + 150, cy + 40], [C + 110, cy - 50], [C - 10, cy + 90], [C - 60, cy - 50], [C - 170, cy + 60], [C - 230, cy - 20]], p.line, 9);
    H.sphere(C - 230, cy - 20, 40, -1);
    // drift arrow (against E)
    H.arrow(C + 190, cy + 175, C - 190, cy + 175, p.neg, 14);
  },
});
