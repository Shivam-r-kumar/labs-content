/* Badge: Lorentz Legend. A proton crossing a field that points into the page (⊗ crosses), with its
   velocity along the page and the magnetic force at right angles to it. Drawn with the shared engine. */
BADGE.create({
  title: 'MAGNETIC & LORENTZ FORCE',
  chapter: 4,
  topic: 1,
  backLines: ['Magnetic Force &', 'Lorentz Force'],
  formula: 'F = q(v × B)',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 55;
    // field into the page: a grid of crosses
    for (var i = -2; i <= 2; i++) for (var j = -1; j <= 1; j++) {
      var x = C + i * 105, y = cy + j * 105, d = 20;
      if (Math.abs(i) === 2 && Math.abs(j) === 1) continue;
      if (i === 0 && j === 0) continue;
      H.line([[x - d, y - d], [x + d, y + d]], p.line, 8);
      H.line([[x + d, y - d], [x - d, y + d]], p.line, 8);
    }
    // the moving proton, its velocity (along) and the force (up, at right angles)
    H.sphere(C - 40, cy + 40, 52, 1);
    H.arrow(C + 20, cy + 40, C + 205, cy + 40, p.line, 13);
    H.arrow(C - 40, cy - 22, C - 40, cy - 175, p.pos, 13);
  },
});
