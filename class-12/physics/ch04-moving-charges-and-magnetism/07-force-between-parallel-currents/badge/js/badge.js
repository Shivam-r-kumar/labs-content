/* Badge: Parallel Current Pro. Two parallel wires with currents in the same direction, each wire's
   field symbol at the other and the forces pulling them together. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'FORCE BETWEEN CURRENTS',
  chapter: 4,
  topic: 7,
  backLines: ['Force Between Parallel', 'Currents · the Ampere'],
  formula: 'F/L = μ₀I₁I₂/2πd',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 70;
    // the two wires and their currents (upwards)
    H.line([[C - 150, cy + 210], [C - 150, cy - 210]], p.pos, 20);
    H.line([[C + 150, cy + 210], [C + 150, cy - 210]], p.pos, 20);
    H.arrow(C - 200, cy + 40, C - 200, cy - 110, p.white, 10);
    H.arrow(C + 200, cy + 40, C + 200, cy - 110, p.white, 10);
    // forces pulling them together
    H.arrow(C - 125, cy + 120, C - 20, cy + 120, p.line, 14);
    H.arrow(C + 125, cy + 120, C + 20, cy + 120, p.line, 14);
    // field of each wire at the other: ⊗ at the right wire, ⊙ at the left wire
    ctx.save(); ctx.strokeStyle = p.neg; ctx.fillStyle = p.neg; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(C + 60, cy - 60, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(C + 42, cy - 78); ctx.lineTo(C + 78, cy - 42); ctx.moveTo(C + 78, cy - 78); ctx.lineTo(C + 42, cy - 42); ctx.stroke();
    ctx.beginPath(); ctx.arc(C - 60, cy - 60, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(C - 60, cy - 60, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
});
