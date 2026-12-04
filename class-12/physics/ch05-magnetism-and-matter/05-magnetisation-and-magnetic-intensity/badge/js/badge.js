/* Badge: Magnetisation Master. A solenoid wound round a core whose atomic dipoles have lined up
   with the field. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'MAGNETISATION AND INTENSITY',
  chapter: 5,
  topic: 5,
  backLines: ['Magnetisation and', 'Magnetic Intensity'],
  formula: 'B = μ₀(H + M)',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60, x0 = C - 230, x1 = C + 230, R = 120;
    // core with lined-up dipoles
    ctx.strokeStyle = p.white; ctx.lineWidth = 8; ctx.strokeRect(x0 + 20, cy - 80, x1 - x0 - 40, 160);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) H.arrow(x0 + 50 + i * 105, cy - 40 + j * 80, x0 + 125 + i * 105, cy - 40 + j * 80, p.pos, 12);
    // windings
    for (var k = 0; k < 7; k++) {
      var x = x0 + 10 + k * 70;
      ctx.strokeStyle = p.line; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, cy - R); ctx.quadraticCurveTo(x + 45, cy, x + 30, cy + R); ctx.stroke();
    }
  },
});
