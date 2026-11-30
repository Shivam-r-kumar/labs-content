/* Badge: Flux Finder. Uniform field lines passing through a tilted surface with its normal n̂.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTRIC FLUX',
  topic: 9,
  backLines: ['Electric Flux'],
  formula: 'φ = E · S',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // tilted surface (parallelogram)
    ctx.fillStyle = p.color ? 'rgba(255,194,14,0.28)' : p.line;
    ctx.beginPath(); ctx.moveTo(C - 70, cy - 200); ctx.lineTo(C + 70, cy - 130); ctx.lineTo(C + 70, cy + 190); ctx.lineTo(C - 70, cy + 120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p.line; ctx.lineWidth = 9; ctx.stroke();
    [-120, -40, 40, 120].forEach(function (dy) { H.arrow(C - 300, cy + dy, C + 300, cy + dy, p.white, 9); });
    H.arrow(C, cy, C + 170, cy - 110, p.pos, 14);
    H.text('n̂', C + 205, cy - 150, 70, p.pos, true);
  },
});
