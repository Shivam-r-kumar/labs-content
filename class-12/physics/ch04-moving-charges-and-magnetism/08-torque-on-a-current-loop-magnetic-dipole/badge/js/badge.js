/* Badge: Torque Tamer. A rectangular coil in field lines, with the two opposite forces of the couple
   and a turning arrow round the axle. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'TORQUE ON A CURRENT LOOP',
  chapter: 4,
  topic: 8,
  backLines: ['Torque on a Current Loop', '& Magnetic Dipole'],
  formula: 'τ = m × B',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // field lines
    [-150, -50, 50, 150].forEach(function (dy) { H.arrow(C - 250, cy + dy, C + 250, cy + dy, p.white, 4); });
    // coil seen in perspective
    H.line([[C - 120, cy - 110], [C + 60, cy - 160], [C + 60, cy + 110], [C - 120, cy + 160], [C - 120, cy - 110]], p.line, 16);
    // axle
    H.line([[C - 30, cy - 220], [C - 30, cy + 220]], p.line, 5, [18, 14]);
    // the couple
    H.arrow(C + 60, cy - 10, C + 190, cy + 60, p.pos, 14);
    H.arrow(C - 120, cy + 20, C - 250, cy - 50, p.pos, 14);
    // turning arrow
    ctx.save(); ctx.strokeStyle = p.line; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(C - 30, cy - 205, 75, 22, 0, 0.2, Math.PI * 1.5); ctx.stroke(); ctx.restore();
    H.arrow(C - 50, cy - 228, C - 15, cy - 228, p.line, 9);
  },
});
