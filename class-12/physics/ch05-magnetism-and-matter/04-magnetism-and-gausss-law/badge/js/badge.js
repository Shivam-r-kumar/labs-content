/* Badge: Monopole Hunter. A bar magnet whose field lines close through it, with a dashed closed
   surface round the N end: as many lines go in as come out. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "MAGNETISM AND GAUSS'S LAW",
  chapter: 5,
  topic: 4,
  backLines: ["Magnetism and", "Gauss's Law"],
  formula: '∮ B·dS = 0',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 50, hl = 150, ht = 38;
    // closed field-line loops above and below the magnet
    [70, 130, 200].forEach(function (r, i) {
      ctx.strokeStyle = p.line; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(C, cy - ht - r * 0.55 + 20, hl + 30 + i * 40, r * 0.55 + 6, 0, Math.PI, 2 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(C, cy + ht + r * 0.55 - 20, hl + 30 + i * 40, r * 0.55 + 6, 0, 0, Math.PI); ctx.stroke();
    });
    // the magnet: S blue on the left, N crimson on the right, with a line running through it
    ctx.fillStyle = p.neg; ctx.fillRect(C - hl, cy - ht, hl, 2 * ht);
    ctx.fillStyle = p.pos; ctx.fillRect(C, cy - ht, hl, 2 * ht);
    H.arrow(C - hl + 30, cy, C + hl - 20, cy, p.white, 9);
    // dashed closed surface round the N end
    ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = p.white; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(C + hl, cy, 100, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  },
});
