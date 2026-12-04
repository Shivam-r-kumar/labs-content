/* Badge: Battery Builder. Three cells joined in series on top and two cells joined in parallel below.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'CELLS IN SERIES & PARALLEL',
  chapter: 3,
  topic: 7,
  backLines: ['Cells in Series', 'and Parallel'],
  formula: 'ε = ε₁ + ε₂',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, ys = C - 170, yp = C + 10;
    // three cells in series (long thin + plate, short thick − plate)
    H.line([[C - 270, ys], [C - 165, ys]], p.line, 9);
    for (var i = 0; i < 3; i++) {
      var x = C - 150 + i * 110;
      H.line([[x, ys - 55], [x, ys + 55]], p.line, 10);
      H.line([[x + 32, ys - 28], [x + 32, ys + 28]], p.line, 24);
      H.line([[x + 32, ys], [x + 95, ys]], p.line, 9);
    }
    H.line([[C + 180, ys], [C + 270, ys]], p.line, 9);
    // two cells in parallel between two rails
    H.line([[C - 200, yp - 70], [C - 200, yp + 70]], p.pos, 9);
    H.line([[C + 200, yp - 70], [C + 200, yp + 70]], p.pos, 9);
    [yp - 70, yp + 70].forEach(function (y) {
      H.line([[C - 200, y], [C - 22, y]], p.line, 9);
      H.line([[C - 22, y - 42], [C - 22, y + 42]], p.line, 10);
      H.line([[C + 12, y - 22], [C + 12, y + 22]], p.line, 22);
      H.line([[C + 12, y], [C + 200, y]], p.line, 9);
    });
  },
});
