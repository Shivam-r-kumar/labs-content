/* Badge: Polarisation Pro. A dielectric slab between charged plates with aligned molecular dipoles
   and bound charges on its faces. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'DIELECTRICS & POLARISATION',
  chapter: 2,
  topic: 6,
  backLines: ['Dielectrics', '& Polarisation'],
  formula: 'E = E₀/K',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    // charged plates
    H.line([[C - 240, cy - 160], [C - 240, cy + 160]], p.pos, 20);
    H.line([[C + 240, cy - 160], [C + 240, cy + 160]], p.neg, 20);
    // slab outline
    H.line([[C - 150, cy - 150], [C + 150, cy - 150], [C + 150, cy + 150], [C - 150, cy + 150], [C - 150, cy - 150]], p.line, 8);
    // aligned dipoles (− left, + right) in two rows
    [-75, 75].forEach(function (dy) {
      [-70, 70].forEach(function (dx) {
        H.sphere(C + dx - 32, cy + dy, 24, -1);
        H.sphere(C + dx + 32, cy + dy, 24, 1);
      });
    });
    // field arrows in the gaps
    H.arrow(C - 225, cy, C - 165, cy, p.line, 10);
    H.arrow(C + 165, cy, C + 225, cy, p.line, 10);
  },
});
