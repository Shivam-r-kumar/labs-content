/* Badge: Ampère Ace. A wire carrying current out of the page, ringed by a dashed Amperian loop
   with the walk direction and the circling field. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "AMPÈRE'S CIRCUITAL LAW",
  chapter: 4,
  topic: 5,
  backLines: ["Ampère's", 'Circuital Law'],
  formula: '∮B·dl = μ₀I',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // irregular Amperian loop (dashed)
    var pts = [];
    for (var i = 0; i <= 72; i++) { var a = i / 72 * Math.PI * 2, r = 205 * (1 + 0.12 * Math.sin(3 * a) + 0.06 * Math.cos(5 * a)); pts.push([C + r * Math.cos(a), cy + r * Math.sin(a) * 0.82]); }
    H.line(pts, p.line, 10, [30, 22]);
    // circling field line and arrows
    ctx.save(); ctx.strokeStyle = p.neg; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(C, cy, 120, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    H.arrow(C + 40, cy - 113, C - 30, cy - 116, p.neg, 10);
    H.arrow(C - 40, cy + 113, C + 30, cy + 116, p.neg, 10);
    // the wire: current out of the page
    ctx.save(); ctx.fillStyle = p.white; ctx.beginPath(); ctx.arc(C, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.pos; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.arc(C, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // walk direction on the loop
    H.arrow(C + 168, cy + 125, C + 205, cy + 45, p.line, 12);
  },
});
