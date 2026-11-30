/* Badge: Superposition Strategist. Three charges pull on a test charge; two force arrows and their
   vector sum form a parallelogram. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'SUPERPOSITION',
  topic: 5,
  backLines: ['Forces Between', 'Multiple Charges'],
  formula: 'F = F₁ + F₂ + F₃',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, ox = C - 40, oy = C - 10;
    H.sphere(C - 230, C - 200, 46, 1);
    H.sphere(C + 220, C - 200, 46, -1);
    H.sphere(C - 220, C + 70, 40, 1);
    // two forces and their sum (parallelogram)
    var a = [ox + 210, oy - 150], b = [ox + 40, oy + 150];
    H.line([[a[0], a[1]], [a[0] + 40, a[1] + 150]], p.line, 5, [14, 12]);
    H.line([[b[0], b[1]], [a[0] + 40, a[1] + 150]], p.line, 5, [14, 12]);
    H.arrow(ox, oy, a[0], a[1], p.pos, 12);
    H.arrow(ox, oy, b[0], b[1], p.neg, 12);
    H.arrow(ox, oy, a[0] + 40, a[1] + 150, p.line, 16);
    H.sphere(ox, oy, 34, 0);
  },
});
