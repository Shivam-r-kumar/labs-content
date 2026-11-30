/* Badge: Biot–Savart Builder. A wire carrying current out of the badge, with circular field lines
   going round anticlockwise (right-hand thumb rule). Drawn with the shared engine. */
BADGE.create({
  title: 'BIOT–SAVART LAW',
  chapter: 4,
  topic: 3,
  backLines: ['Biot–Savart Law'],
  formula: 'dB ∝ I dl sinθ / r²',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    ctx.strokeStyle = p.line; ctx.lineWidth = 8;
    [95, 160, 230].forEach(function (r, i) {
      ctx.beginPath(); ctx.arc(C, cy, r, 0, Math.PI * 2); ctx.stroke();
      var a = -Math.PI / 4 + i * 0.5, x = C + r * Math.cos(a), y = cy + r * Math.sin(a);
      H.arrow(x - 20 * Math.sin(a), y + 20 * Math.cos(a), x + 30 * Math.sin(a), y - 30 * Math.cos(a), p.line, 8);   // anticlockwise: current out of the badge
    });
    H.sphere(C, cy, 48, 0);
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.arc(C, cy, 16, 0, Math.PI * 2); ctx.fill();
  },
});
