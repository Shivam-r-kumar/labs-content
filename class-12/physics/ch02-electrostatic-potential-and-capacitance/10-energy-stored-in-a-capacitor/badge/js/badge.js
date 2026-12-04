/* Badge: Energy Keeper. A V–Q graph whose triangle (the stored energy) is filled with strips,
   with a small charged capacitor beside it. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ENERGY IN A CAPACITOR',
  chapter: 2,
  topic: 10,
  backLines: ['Energy Stored', 'in a Capacitor'],
  formula: 'U = ½CV²',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, ox = C - 210, oy = C + 90;
    // axes
    H.arrow(ox, oy, ox + 420, oy, p.white, 8);
    H.arrow(ox, oy, ox, oy - 300, p.white, 8);
    // the energy triangle as vertical strips under V = Q/C
    for (var i = 0; i < 7; i++) {
      var x = ox + 30 + i * 46, top = oy - (x - ox) * 0.62;
      H.line([[x, oy - 6], [x, top]], p.line, 30);
    }
    H.line([[ox, oy], [ox + 360, oy - 360 * 0.62]], p.pos, 10);
  },
});
