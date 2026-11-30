/* Badge: Charge Smoother. A charged rod made of many small pieces with one element dq highlighted
   and its field arrow. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'CONTINUOUS CHARGE',
  topic: 8,
  backLines: ['Continuous Charge', 'Distribution'],
  formula: 'dq = λ dl',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, ry = C - 170;
    H.line([[C - 270, ry], [C + 270, ry]], p.color ? '#f6b7c4' : p.pos, 64);
    for (var i = 0; i < 9; i++) H.sphere(C - 240 + i * 60, ry, 22, 1);
    ctx.strokeStyle = p.line; ctx.lineWidth = 10; ctx.strokeRect(C + 85, ry - 48, 70, 96);
    H.text('λ', C - 200, ry + 110, 90, p.line, true);
    H.text('σ', C, ry + 110, 90, p.line, true);
    H.text('ρ', C + 200, ry + 110, 90, p.line, true);
  },
});
