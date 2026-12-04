/* Badge: Field Line Artist. A positive charge with radial field lines and arrowheads.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTRIC FIELD LINES',
  topic: 6,
  backLines: ['Electric Field &', 'Field Lines'],
  formula: 'E = kQ / r²',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, H.S, C + 120); ctx.clip(); // keep the lines clear of the formula below
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2 + Math.PI / 12;
      var x1 = C + Math.cos(a) * 110, y1 = cy + Math.sin(a) * 110;
      var x2 = C + Math.cos(a) * 300, y2 = cy + Math.sin(a) * 300;
      H.line([[x1, y1], [x2, y2]], p.line, 9);
      H.arrow(C + Math.cos(a) * 170, cy + Math.sin(a) * 170, C + Math.cos(a) * 230, cy + Math.sin(a) * 230, p.line, 10);
    }
    ctx.restore();
    H.sphere(C, cy, 90, 1);
  },
});
