/* Badge: Induction Master. A negative rod points at a metal sphere whose charges have separated:
   + on the near side, − on the far side. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'CHARGING BY INDUCTION',
  topic: 3,
  backLines: ['Charging by', 'Induction'],
  formula: 'no contact needed',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 70;
    // rod (negative) on the left
    H.line([[C - 300, cy], [C - 150, cy]], p.color ? '#2a2a33' : p.text, 56);
    [C - 270, C - 215, C - 160].forEach(function (x) { H.sphere(x, cy, 20, -1); });
    // metal sphere
    var sx = C + 70, sr = 140;
    if (p.color) {
      var g = ctx.createRadialGradient(sx - 50, cy - 60, 10, sx, cy, sr);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c9d1dc'); g.addColorStop(1, '#6f7a8b'); ctx.fillStyle = g;
    } else ctx.fillStyle = p.white;
    ctx.beginPath(); ctx.arc(sx, cy, sr, 0, Math.PI * 2); ctx.fill();
    for (var i = 0; i < 4; i++) {
      var a = Math.PI + (i - 1.5) * 0.36;
      H.sphere(sx + Math.cos(a) * (sr - 28), cy + Math.sin(a) * (sr - 28), 22, 1);
      H.sphere(sx - Math.cos(a) * (sr - 28), cy + Math.sin(a) * (sr - 28), 22, -1);
    }
    H.arrow(C - 110, cy - 190, C + 20, cy - 190, p.line, 10);
  },
});
