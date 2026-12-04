/* Badge: Potential Pioneer. A charge carried up a potential "staircase" between a low and a high
   plate, with the work arrow. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTROSTATIC POTENTIAL',
  chapter: 2,
  topic: 1,
  backLines: ['Electrostatic Potential', '& Potential Difference'],
  formula: 'V = W/q',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    // low (−) plate on the left, high (+) plate on the right
    H.line([[C - 230, cy - 150], [C - 230, cy + 150]], p.neg, 20);
    H.line([[C + 230, cy - 150], [C + 230, cy + 150]], p.pos, 20);
    // equipotential steps rising towards the + plate
    H.line([[C - 175, cy + 120], [C - 90, cy + 120], [C - 90, cy + 40], [C, cy + 40], [C, cy - 40], [C + 90, cy - 40], [C + 90, cy - 120], [C + 175, cy - 120]], p.line, 9);
    // the charge being carried up, and the work arrow
    H.sphere(C - 130, cy + 60, 52, 1);
    H.arrow(C - 60, cy + 110, C + 150, cy - 70, p.line, 12);
  },
});
