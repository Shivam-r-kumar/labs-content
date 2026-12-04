/* Badge: Solenoid Sleuth. A bar magnet above a solenoid, joined by an "equals" sign, with the moment
   arrow m along both. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'EQUIVALENT SOLENOID',
  chapter: 5,
  topic: 2,
  backLines: ['Bar Magnet as an', 'Equivalent Solenoid'],
  formula: 'm = NIA',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, y1 = C - 175, y2 = C + 10;
    // bar magnet
    ctx.fillStyle = p.neg; ctx.fillRect(C - 170, y1 - 40, 170, 80);
    ctx.fillStyle = p.pos; ctx.fillRect(C, y1 - 40, 170, 80);
    H.text('S', C - 95, y1 + 4, 62, p.white);
    H.text('N', C + 95, y1 + 4, 62, p.white);
    // equals sign
    H.line([[C - 45, y1 + 72], [C + 45, y1 + 72]], p.line, 10);
    H.line([[C - 45, y1 + 98], [C + 45, y1 + 98]], p.line, 10);
    // solenoid: a row of loops
    for (var i = 0; i < 8; i++) {
      var x = C - 150 + i * 43;
      ctx.save(); ctx.strokeStyle = p.line; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(x, y2, 18, 52, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.restore();
    }
    H.line([[C - 150, y2 - 52], [C + 151, y2 - 52]], p.line, 4);
    H.line([[C - 150, y2 + 52], [C + 151, y2 + 52]], p.line, 4);
    H.arrow(C - 120, y2, C + 130, y2, p.pos, 12);
  },
});
