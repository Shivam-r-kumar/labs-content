/* Badge: Conductor Detective. A charged metal sphere (charge on its surface) next to a copper wire
   carrying electrons. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'CONDUCTORS & INSULATORS',
  topic: 2,
  backLines: ['Conductors &', 'Insulators'],
  formula: 'free e⁻ ⇒ conductor',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C;
    // metal sphere with charges round its rim
    var sx = C - 120, sy = C - 70, sr = 120;
    if (p.color) {
      var g = ctx.createRadialGradient(sx - 40, sy - 50, 10, sx, sy, sr);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c9d1dc'); g.addColorStop(1, '#6f7a8b'); ctx.fillStyle = g;
    } else ctx.fillStyle = p.white;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2 - Math.PI / 2;
      H.sphere(sx + Math.cos(a) * (sr - 2), sy + Math.sin(a) * (sr - 2), 24, 1);
    }
    // copper wire with electrons
    var wy = C - 70;
    H.line([[C + 40, wy - 90], [C + 250, wy - 90]], p.color ? '#d4823f' : p.line, 46);
    [C + 80, C + 150, C + 220].forEach(function (x) { H.sphere(x, wy - 90, 17, -1); });
    H.arrow(C + 60, wy - 24, C + 240, wy - 24, p.line, 12);
    // insulator strip (no charges move)
    H.line([[C + 40, wy + 50], [C + 250, wy + 50]], p.color ? '#d24a3a' : p.pos, 46);
    H.text('✕', C + 145, wy + 52, 46, p.color ? '#ffffff' : p.text);
  },
});
