/* Badge: Helix Hunter. A charge circling in a field into the page (crosses), with its velocity along
   the circle and the force towards the centre, beside a helix. Drawn with the shared engine. */
BADGE.create({
  title: 'CHARGE IN A MAGNETIC FIELD',
  chapter: 4,
  topic: 2,
  backLines: ['Motion of a Charge', 'in a Magnetic Field'],
  formula: 'r = mv/qB',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60, R = 135;
    [[-210, -150], [210, -150], [-230, 60], [230, 60]].forEach(function (o) {
      var x = C + o[0], y = cy + o[1], d = 18;
      H.line([[x - d, y - d], [x + d, y + d]], p.line, 7);
      H.line([[x + d, y - d], [x - d, y + d]], p.line, 7);
    });
    ctx.strokeStyle = p.line; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(C, cy, R, 0, Math.PI * 2); ctx.stroke();
    H.sphere(C, cy + R, 40, 1);
    H.arrow(C + 40, cy + R, C + 170, cy + R - 30, p.line, 11);
    H.arrow(C, cy + R - 44, C, cy + 25, p.pos, 11);
    H.text('r', C + 28, cy + 50, 60, p.line, true);
  },
});
