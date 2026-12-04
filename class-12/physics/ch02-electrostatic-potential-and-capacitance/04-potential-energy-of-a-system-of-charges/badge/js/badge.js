/* Badge: Energy Architect. Three charges joined in a triangle, one bond for every pair of charges.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'POTENTIAL ENERGY',
  chapter: 2,
  topic: 4,
  backLines: ['Potential Energy of a', 'System of Charges'],
  formula: 'U = Σ kqᵢqⱼ/rᵢⱼ',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 40;
    var A = [C - 160, cy + 95], B = [C + 160, cy + 95], T = [C, cy - 165];
    H.line([A, B, T, A], p.line, 10);
    H.sphere(T[0], T[1], 58, 1);
    H.sphere(A[0], A[1], 58, 1);
    H.sphere(B[0], B[1], 58, -1);
  },
});
