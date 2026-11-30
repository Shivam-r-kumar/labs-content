/* Badge: Domain Detective. A hysteresis loop drawn over B–H axes, with domain arrows.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'DIA, PARA AND FERROMAGNETISM',
  chapter: 5,
  topic: 6,
  backLines: ['Magnetic Properties', 'of Materials'],
  formula: 'χ = C/T',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // axes
    H.arrow(C - 230, cy, C + 240, cy, p.white, 7);
    H.arrow(C, cy + 190, C, cy - 220, p.white, 7);
    // hysteresis loop: rising (crimson) and falling (yellow) branches
    var up = [], dn = [];
    for (var i = 0; i <= 40; i++) {
      var x = -1 + 2 * i / 40;
      up.push([C + x * 200, cy - 150 * Math.tanh((x - 0.35) * 3.2)]);
      dn.push([C + x * 200, cy - 150 * Math.tanh((x + 0.35) * 3.2)]);
    }
    H.line(up, p.pos, 12);
    H.line(dn, p.line, 12);
    // domain arrows
    H.arrow(C - 210, cy - 175, C - 130, cy - 175, p.pos, 10);
    H.arrow(C + 210, cy + 165, C + 130, cy + 165, p.neg, 10);
  },
});
