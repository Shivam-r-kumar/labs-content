/* Badge: Solenoid Specialist. A tightly wound coil with straight, evenly spaced field lines running
   through it and curving round outside, N and S at the ends. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'THE SOLENOID',
  chapter: 4,
  topic: 6,
  backLines: ['The Solenoid'],
  formula: 'B = μ₀nI',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 70, L = 190, R = 82;
    // return lines outside
    H.line([[C + L + 10, cy - 30], [C + L + 70, cy - 150], [C, cy - 205], [C - L - 70, cy - 150], [C - L - 10, cy - 30]], p.neg, 7);
    H.line([[C + L + 10, cy + 30], [C + L + 70, cy + 150], [C, cy + 205], [C - L - 70, cy + 150], [C - L - 10, cy + 30]], p.neg, 7);
    // back halves of the turns
    for (var i = 0; i < 9; i++) {
      var x = C - L + (i + 0.5) * 2 * L / 9;
      ctx.save(); ctx.strokeStyle = p.pos; ctx.lineWidth = 7; ctx.globalAlpha = p.color ? 0.45 : 1;
      ctx.beginPath(); ctx.ellipse(x, cy, 22, R, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke(); ctx.restore();
    }
    // uniform field inside
    [-40, 0, 40].forEach(function (dy) { H.line([[C - L - 40, cy + dy], [C + L + 10, cy + dy]], p.line, 9); });
    H.arrow(C + L - 20, cy, C + L + 60, cy, p.line, 12);
    // front halves
    for (i = 0; i < 9; i++) {
      x = C - L + (i + 0.5) * 2 * L / 9;
      ctx.save(); ctx.strokeStyle = p.pos; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.ellipse(x, cy, 22, R, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.restore();
    }
    H.text('N', C + L + 70, cy + 95, 64, p.white);
    H.text('S', C - L - 70, cy + 95, 64, p.white);
  },
});
