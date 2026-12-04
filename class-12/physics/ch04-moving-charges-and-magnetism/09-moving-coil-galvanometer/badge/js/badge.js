/* Badge: Galvanometer Guru. A meter scale with a deflected pointer above a coil between curved
   magnet poles round a core. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'MOVING COIL GALVANOMETER',
  chapter: 4,
  topic: 9,
  backLines: ['Moving Coil', 'Galvanometer'],
  formula: 'φ = (NAB/k) I',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C + 20;
    // scale arc and pointer
    ctx.save(); ctx.strokeStyle = p.line; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(C, cy, 250, -Math.PI / 2 - 0.8, -Math.PI / 2 + 0.8); ctx.stroke();
    for (var i = -4; i <= 4; i++) { var a = -Math.PI / 2 + i * 0.2; ctx.beginPath(); ctx.moveTo(C + Math.cos(a) * 250, cy + Math.sin(a) * 250); ctx.lineTo(C + Math.cos(a) * 220, cy + Math.sin(a) * 220); ctx.stroke(); }
    ctx.restore();
    H.arrow(C, cy, C + Math.cos(-1.1) * 230, cy + Math.sin(-1.1) * 230, p.white, 10);
    // curved poles and core
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.arc(C, cy, 120, Math.PI - 0.8, Math.PI + 0.8); ctx.lineTo(C - 190, cy - 86); ctx.lineTo(C - 190, cy + 86); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.neg; ctx.beginPath(); ctx.arc(C, cy, 120, -0.8, 0.8); ctx.lineTo(C + 190, cy + 86); ctx.lineTo(C + 190, cy - 86); ctx.closePath(); ctx.fill();
    H.sphere(C, cy, 55, 0);
    H.line([[C - 85, cy + 30], [C + 85, cy - 30]], p.line, 12);
  },
});
