/* Badge: Capacitance Captain. A capacitor symbol: two plates holding +Q and −Q, connected by wires,
   with the field between them. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'CAPACITORS & CAPACITANCE',
  chapter: 2,
  topic: 7,
  backLines: ['Capacitors', '& Capacitance'],
  formula: 'C = Q/V',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    // wires
    H.line([[C, cy - 230], [C, cy - 60]], p.line, 10);
    H.line([[C, cy + 60], [C, cy + 230]], p.line, 10);
    // plates
    H.line([[C - 170, cy - 60], [C + 170, cy - 60]], p.pos, 22);
    H.line([[C - 170, cy + 60], [C + 170, cy + 60]], p.neg, 22);
    // charges on the plates
    [-110, 0, 110].forEach(function (dx) { H.sphere(C + dx, cy - 112, 28, 1); H.sphere(C + dx, cy + 112, 28, -1); });
    // field between the plates
    [-120, 120].forEach(function (dx) { H.arrow(C + dx, cy - 40, C + dx, cy + 40, p.line, 9); });
  },
});
