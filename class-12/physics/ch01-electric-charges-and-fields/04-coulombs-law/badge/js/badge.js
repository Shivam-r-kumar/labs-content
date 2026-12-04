/* Badge: Coulomb Champion. Two charges with equal and opposite force arrows and the distance r
   between them. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "COULOMB'S LAW",
  topic: 4,
  backLines: ["Coulomb's Law"],
  formula: 'F = kq₁q₂/r²',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    H.sphere(C - 150, cy, 78, 1);
    H.sphere(C + 150, cy, 78, -1);
    H.arrow(C - 60, cy - 130, C + 60, cy - 130, p.line, 12);
    H.arrow(C + 60, cy - 130, C - 60, cy - 130, p.line, 12);
    H.line([[C - 150, cy + 105], [C + 150, cy + 105]], p.line, 6);
    H.line([[C - 150, cy + 85], [C - 150, cy + 125]], p.line, 6);
    H.line([[C + 150, cy + 85], [C + 150, cy + 125]], p.line, 6);
    H.text('r', C, cy + 150, 64, p.line, true);
  },
});
