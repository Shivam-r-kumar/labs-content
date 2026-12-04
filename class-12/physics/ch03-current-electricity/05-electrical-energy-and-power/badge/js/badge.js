/* Badge: Watt Wizard. A glowing light bulb with rays, its filament fed by a current arrow.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTRICAL ENERGY & POWER',
  chapter: 3,
  topic: 5,
  backLines: ['Electrical Energy', 'and Power'],
  formula: 'P = VI = I²R',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cx = C, cy = C - 70;
    // rays
    for (var i = 0; i < 9; i++) {
      var a = Math.PI + i * Math.PI / 8;
      H.line([[cx + Math.cos(a) * 150, cy + Math.sin(a) * 150], [cx + Math.cos(a) * 205, cy + Math.sin(a) * 205]], p.line, 12);
    }
    // glass bulb and base
    H.line([[cx - 52, cy + 92], [cx - 52, cy + 60]], p.line, 12);
    H.line([[cx + 52, cy + 92], [cx + 52, cy + 60]], p.line, 12);
    ctx.strokeStyle = p.line; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy - 10, 112, Math.PI * 0.7, Math.PI * 2.3); ctx.stroke();
    H.line([[cx - 56, cy + 104], [cx + 56, cy + 104]], p.pos, 14);
    H.line([[cx - 48, cy + 128], [cx + 48, cy + 128]], p.pos, 14);
    // filament zigzag
    H.line([[cx - 40, cy + 60], [cx - 40, cy - 10], [cx - 24, cy - 40], [cx - 8, cy - 10], [cx + 8, cy - 40], [cx + 24, cy - 10], [cx + 40, cy - 40], [cx + 40, cy + 60]], p.pos, 9);
    // current arrow into the base
    H.arrow(cx - 210, cy + 116, cx - 80, cy + 116, p.line, 11);
  },
});
