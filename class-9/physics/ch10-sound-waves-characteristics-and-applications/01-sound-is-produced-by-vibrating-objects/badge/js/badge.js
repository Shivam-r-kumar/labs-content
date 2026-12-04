BADGE.create({
  title: "SOUND IS PRODUCED BY VIBRATING OBJECTS",
  class: 9,
  chapter: 10,
  topic: 1,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 1'],
  formula: "frequency & amplitude",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    ctx.save(); ctx.strokeStyle = p.line; ctx.lineWidth = 16; ctx.beginPath();
    for (var x = -230; x <= 230; x += 4) {
      var y = C + 20 + Math.sin(x / 460 * Math.PI * 6) * 55;
      if (x === -230) ctx.moveTo(C + x, y); else ctx.lineTo(C + x, y);
    }
    ctx.stroke(); ctx.restore();
  },
});
