/* Badge: Field Line Finder. A bar magnet (S blue, N crimson) with closed field lines looping from
   N round to S. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'BAR MAGNET & FIELD LINES',
  chapter: 5,
  topic: 1,
  backLines: ['The Bar Magnet', '& Magnetic Field Lines'],
  formula: 'N → S outside',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // field-line loops above and below, leaving N (right) and entering S (left)
    [70, 125, 185].forEach(function (k, i) {
      ctx.save(); ctx.strokeStyle = p.line; ctx.lineWidth = 8 - i; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(C + 130, cy - 20); ctx.bezierCurveTo(C + 200 + k * 0.6, cy - 60 - k * 1.2, C - 200 - k * 0.6, cy - 60 - k * 1.2, C - 130, cy - 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(C + 130, cy + 20); ctx.bezierCurveTo(C + 200 + k * 0.6, cy + 60 + k * 1.2, C - 200 - k * 0.6, cy + 60 + k * 1.2, C - 130, cy + 20); ctx.stroke();
      ctx.restore();
    });
    H.arrow(C + 10, cy - 128, C - 20, cy - 128, p.line, 10);
    H.arrow(C + 10, cy + 128, C - 20, cy + 128, p.line, 10);
    // the magnet itself
    ctx.fillStyle = p.neg; ctx.fillRect(C - 150, cy - 42, 150, 84);
    ctx.fillStyle = p.pos; ctx.fillRect(C, cy - 42, 150, 84);
    H.text('S', C - 85, cy + 4, 70, p.white);
    H.text('N', C + 85, cy + 4, 70, p.white);
  },
});
