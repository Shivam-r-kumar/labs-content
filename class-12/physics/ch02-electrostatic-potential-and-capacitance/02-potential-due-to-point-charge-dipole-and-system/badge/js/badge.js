/* Badge: Potential Mapper. A dipole with its dashed zero-potential equatorial line and the dipole
   moment arrow. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'POTENTIAL OF CHARGES',
  chapter: 2,
  topic: 2,
  backLines: ['Potential of a Point Charge,', 'Dipole & System'],
  formula: 'V = Σ kqᵢ/rᵢ',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    // zero-potential equatorial line (dashed)
    for (var y = cy - 190; y < cy + 150; y += 46) H.line([[C, y], [C, y + 24]], p.line, 8);
    H.sphere(C - 140, cy, 66, -1);
    H.sphere(C + 140, cy, 66, 1);
    H.arrow(C - 120, cy + 120, C + 120, cy + 120, p.line, 12);
  },
});
