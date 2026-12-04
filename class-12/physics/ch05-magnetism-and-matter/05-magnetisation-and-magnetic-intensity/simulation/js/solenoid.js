/* Drawing helpers for this lab: a solenoid seen from the side, its core, field lines inside it,
   and small atomic-dipole arrows. B points to the right inside the coil (N end on the right). */
(function () {
  var C = LAB.COLORS, SOL = (window.SOL = {});
  SOL.MU0 = 4 * Math.PI * 1e-7;
  SOL.COPPER = '#b8662f';

  /** Back halves of the turns (drawn before the core). */
  SOL.back = function (ctx, x0, x1, cy, R, n) {
    var p = (x1 - x0) / n;
    ctx.save(); ctx.strokeStyle = 'rgba(184,102,47,.35)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var xa = x0 + i * p + p * 0.5, xb = x0 + (i + 1) * p;
      ctx.beginPath(); ctx.moveTo(xa, cy + R); ctx.quadraticCurveTo((xa + xb) / 2 - p * 0.35, cy, xb, cy - R); ctx.stroke();
    }
    ctx.restore();
  };
  /** Front halves of the turns, with arrows showing the current (down the front for B to the right). */
  SOL.front = function (ctx, x0, x1, cy, R, n, I, phase) {
    var p = (x1 - x0) / n;
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var xa = x0 + i * p, xb = xa + p * 0.5;
      ctx.strokeStyle = SOL.COPPER; ctx.lineWidth = Math.max(2.4, Math.min(4.5, p * 0.32));
      ctx.beginPath(); ctx.moveTo(xa, cy - R); ctx.quadraticCurveTo((xa + xb) / 2 + p * 0.35, cy, xb, cy + R); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xa - 0.8, cy - R); ctx.quadraticCurveTo((xa + xb) / 2 + p * 0.35 - 0.8, cy, xb - 0.8, cy + R); ctx.stroke();
    }
    // current arrows on a few turns, moving down the front
    if (I > 0) {
      var every = Math.max(1, Math.round(n / 5));
      for (var k = Math.floor(every / 2); k < n; k += every) {
        var xm = x0 + k * p + p * 0.25 + p * 0.17, t = ((phase || 0) % 1), ym = cy - R * 0.55 + t * R * 1.1;
        ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.moveTo(xm, ym + 6); ctx.lineTo(xm - 4.5, ym - 3); ctx.lineTo(xm + 4.5, ym - 3); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };
  /** Core block inside the coil. */
  SOL.core = function (ctx, x0, x1, cy, h, fill, edge) {
    ctx.save();
    ctx.fillStyle = fill; LAB.roundRect(ctx, x0, cy - h / 2, x1 - x0, h, 6); ctx.fill();
    var g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
    g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
    ctx.fillStyle = g; LAB.roundRect(ctx, x0, cy - h / 2, x1 - x0, h, 6); ctx.fill();
    ctx.strokeStyle = edge || 'rgba(0,33,71,.3)'; ctx.lineWidth = 1.2; LAB.roundRect(ctx, x0, cy - h / 2, x1 - x0, h, 6); ctx.stroke();
    ctx.restore();
  };
  /** n straight field lines through the coil, pointing right, with moving arrowheads. */
  SOL.lines = function (ctx, x0, x1, cy, h, n, color, phase) {
    if (n < 1) return;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.5;
    for (var i = 0; i < n; i++) {
      var y = cy - h / 2 + h * (i + 0.5) / n;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      var step = 70, off = ((phase || 0) * 40 + (i % 2) * 35) % step;
      for (var x = x0 + off + 10; x < x1 - 6; x += step) {
        ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x - 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };
  /** A small dipole arrow at (x, y) pointing at angle a (canvas radians), length len. */
  SOL.dipole = function (ctx, x, y, a, len, color) {
    var dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
    LAB.arrow(ctx, x - dx, y - dy, 2 * dx, 2 * dy, color, Math.max(1.5, len * 0.12));
  };
  /** Stratified, shuffled angles in (−π, π): n random-looking directions that add to zero. */
  SOL.angles = function (n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(-Math.PI + 2 * Math.PI * (i + 0.5) / n);
    for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  };
  /** "1.23 × 10⁵" style for readouts (html). */
  SOL.num = function (v, d) { return v === 0 ? '0' : LAB.sci(v, d === undefined ? 2 : d, true); };
  SOL.tesla = function (B) {
    var a = Math.abs(B);
    if (a === 0) return '0 T';
    if (a >= 0.1) return B.toPrecision(3) + ' T';
    if (a >= 1e-4) return (B * 1e3).toPrecision(3) + ' mT';
    return (B * 1e6).toPrecision(3) + ' μT';
  };
})();
