/* Badge: Compass Commander. A compass needle turned away from a uniform field, with the torque
   arrow that swings it back towards B. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'DIPOLE IN A UNIFORM FIELD',
  chapter: 5,
  topic: 3,
  backLines: ['Magnetic Dipole', 'in a Uniform Field'],
  formula: 'τ = m × B',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 55, a = 35 * Math.PI / 180, L = 205, w = 46;
    // uniform field B: lines with arrowheads pointing right
    [-150, 150].forEach(function (dy) { H.line([[C - 290, cy + dy], [C + 290, cy + dy]], p.line, 7); H.arrow(C + 120, cy + dy, C + 205, cy + dy, p.line, 7); });
    H.line([[C - 290, cy], [C - 120, cy]], p.line, 7);
    H.line([[C + 120, cy], [C + 290, cy]], p.line, 7);
    // needle: N half crimson, S half blue
    var ux = Math.cos(a), uy = -Math.sin(a), vx = -uy, vy = ux;
    ctx.fillStyle = p.pos; ctx.beginPath();
    ctx.moveTo(C + ux * L, cy + uy * L); ctx.lineTo(C + vx * w, cy + vy * w); ctx.lineTo(C - vx * w, cy - vy * w); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.neg; ctx.beginPath();
    ctx.moveTo(C - ux * L, cy - uy * L); ctx.lineTo(C + vx * w, cy + vy * w); ctx.lineTo(C - vx * w, cy - vy * w); ctx.closePath(); ctx.fill();
    // torque: curved arrow turning the N end back towards B
    ctx.strokeStyle = p.white; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(C, cy, L + 38, -a - 0.42, -a + 0.22, false); ctx.stroke();
    var ea = -a + 0.3; H.arrow(C + Math.cos(ea - 0.12) * (L + 38), cy + Math.sin(ea - 0.12) * (L + 38), C + Math.cos(ea) * (L + 38), cy + Math.sin(ea) * (L + 38), p.white, 12);
    H.sphere(C, cy, 30, 0);
  },
});
