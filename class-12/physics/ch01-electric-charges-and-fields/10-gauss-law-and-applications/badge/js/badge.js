/* Badge: Gauss's Law Guardian. A charge inside a dashed Gaussian sphere with field lines passing out
   through it. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: "GAUSS'S LAW",
  topic: 10,
  backLines: ["Gauss's Law &", 'Its Applications'],
  formula: '∮E·dS = q/ε₀',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 70, gr = 165;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, H.S, C + 125); ctx.clip(); // keep everything clear of the formula below
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2 - Math.PI / 2;
      H.line([[C + Math.cos(a) * 85, cy + Math.sin(a) * 85], [C + Math.cos(a) * 300, cy + Math.sin(a) * 300]], p.white, 7);
      H.arrow(C + Math.cos(a) * (gr - 30), cy + Math.sin(a) * (gr - 30), C + Math.cos(a) * (gr + 45), cy + Math.sin(a) * (gr + 45), p.line, 9);
    }
    ctx.setLineDash([30, 20]); ctx.strokeStyle = p.line; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(C, cy, gr, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    H.sphere(C, cy, 70, 1);
  },
});
