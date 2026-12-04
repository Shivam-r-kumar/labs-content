/* Badge: Plate Pro. Two plates with a yellow dielectric slab between them and field arrows.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'PARALLEL PLATE CAPACITOR',
  chapter: 2,
  topic: 8,
  backLines: ['Parallel Plate Capacitor', '& Dielectrics'],
  formula: 'C = Kε₀A/d',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    H.line([[C - 200, cy - 130], [C + 200, cy - 130]], p.pos, 22);
    H.line([[C - 200, cy + 130], [C + 200, cy + 130]], p.neg, 22);
    // dielectric slab drawn as a thick yellow band
    H.line([[C - 170, cy], [C + 170, cy]], p.line, 90);
    // field arrows through the gap
    H.arrow(C - 120, cy - 105, C - 120, cy + 105, p.white, 9);
    H.arrow(C, cy - 105, C, cy + 105, p.white, 9);
    H.arrow(C + 120, cy - 105, C + 120, cy + 105, p.white, 9);
  },
});
