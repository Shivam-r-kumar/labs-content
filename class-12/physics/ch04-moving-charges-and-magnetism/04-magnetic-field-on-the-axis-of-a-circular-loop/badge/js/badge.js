/* Badge: Loop Field Leader. A current loop seen at an angle with current arrows, and the field
   arrow along its axis rising out of the bell-shaped B–x curve. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'FIELD OF A CURRENT LOOP',
  chapter: 4,
  topic: 4,
  backLines: ['Magnetic Field on the Axis', 'of a Circular Current Loop'],
  formula: 'B = μ₀NI/2R',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 70;
    // B–x curve (bell shape) behind the loop
    var pts = [];
    for (var i = 0; i <= 40; i++) { var x = -1 + i / 20, b = 1 / Math.pow(1 + 9 * x * x, 1.5); pts.push([C + x * 250, cy + 150 - b * 150]); }
    H.line(pts, p.line, 8, [18, 14]);
    // the loop (ellipse): back half thin, front half thick
    ctx.save(); ctx.strokeStyle = p.pos; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(C, cy, 62, 170, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke(); ctx.restore();
    // the axis and B arrow
    H.line([[C - 260, cy], [C - 10, cy]], p.white, 8);
    H.arrow(C - 10, cy, C + 250, cy, p.line, 16);
    ctx.save(); ctx.strokeStyle = p.pos; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.ellipse(C, cy, 62, 170, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.restore();
    H.arrow(C + 40, cy - 150, C + 62, cy - 60, p.white, 10);
    H.arrow(C + 60, cy + 60, C + 38, cy + 150, p.white, 10);
  },
});
