/* Badge: Ohm's Law Inspector. V–I axes with the straight line of an ohmic conductor and the bending
   curve of a non-ohmic one. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "OHM'S LAW & ITS LIMITS",
  chapter: 3,
  topic: 3,
  backLines: ["Ohm's Law", 'and Its Limitations'],
  formula: 'V = RI',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, ox = C - 210, oy = C + 90;
    // axes
    H.arrow(ox, oy, ox, C - 230, p.white, 9);
    H.arrow(ox, oy, C + 250, oy, p.white, 9);
    H.text('I', ox + 40, C - 210, 54, p.white, true);
    H.text('V', C + 230, oy - 44, 54, p.white, true);
    // ohmic: straight line through the origin
    H.line([[ox, oy], [C + 190, C - 200]], p.line, 12);
    // non-ohmic: lamp-like curve that bends over
    var pts = [];
    for (var i = 0; i <= 24; i++) { var x = i / 24; pts.push([ox + x * 420, oy - 260 * Math.pow(x, 0.5)]); }
    H.line(pts, p.pos, 12);
    H.sphere(ox + 230, oy - 220, 30, 0);
  },
});
