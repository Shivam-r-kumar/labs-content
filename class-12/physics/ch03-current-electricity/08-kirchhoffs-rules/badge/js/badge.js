/* Badge: Loop Legend. A junction with currents flowing in and out, inside a circular loop arrow.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "KIRCHHOFF'S RULES",
  chapter: 3,
  topic: 8,
  backLines: ["Kirchhoff's Rules"],
  formula: 'ΣI = 0   ΣΔV = 0',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // loop arrow round the junction
    ctx.strokeStyle = p.line; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(C, cy, 200, -Math.PI * 0.35, Math.PI * 1.45); ctx.stroke();
    H.arrow(C + 200 * Math.cos(Math.PI * 1.4), cy + 200 * Math.sin(Math.PI * 1.4), C + 200 * Math.cos(Math.PI * 1.62), cy + 200 * Math.sin(Math.PI * 1.62), p.line, 12);
    // four wires meeting at the junction: two currents in, two out
    H.line([[C - 150, cy], [C + 150, cy]], p.white, 10);
    H.line([[C, cy - 150], [C, cy + 150]], p.white, 10);
    H.arrow(C - 150, cy - 30, C - 50, cy - 30, p.pos, 10);
    H.arrow(C - 30, cy - 150, C - 30, cy - 50, p.pos, 10);
    H.arrow(C + 50, cy + 30, C + 150, cy + 30, p.neg, 10);
    H.arrow(C + 30, cy + 50, C + 30, cy + 150, p.neg, 10);
    H.sphere(C, cy, 30, 0);
  },
});
