/* Activity 3: a charged particle fired between parallel plates. Constant force qE → a parabola,
   just like a ball thrown sideways under gravity. Plates 5 cm long, 2 cm apart. */
(function () {
  var E0 = 1.602e-19, ME = 9.109e-31, MP = 1.673e-27, LP = 0.05, GAP = 0.02;
  var st, s = 1, part = 'e', Ek = 8, v7 = 3, t = 0, running = false, trail = [];

  function phys() {
    var q = part === 'e' ? -E0 : E0, mass = part === 'e' ? ME : MP, E = Ek * 1000, v = v7 * 1e7;
    var a = q * E / mass;               // signed, + means towards the bottom plate (E points down)
    var tEnd = LP / v, yEnd = 0.5 * a * tEnd * tEnd, hit = Math.abs(yEnd) >= GAP / 2;
    var xHit = hit ? v * Math.sqrt(GAP / Math.abs(a)) : null;
    return { q: q, m: mass, E: E, v: v, a: a, yEnd: yEnd, hit: hit, xHit: xHit };
  }
  function cmf(m) { return Math.abs(m) < 1e-4 ? (Math.abs(m) * 1e6).toFixed(2) + ' μm' : (Math.abs(m) * 100).toFixed(2) + ' cm'; }

  function update() {
    var P = phys();
    LAB.$('u-a').innerHTML = Ek === 0 ? '0' : LAB.sci(Math.abs(P.a), 2) + ' m/s² ' + (P.a < 0 ? '↑' : '↓');
    LAB.$('u-y').innerHTML = P.hit ? '-' : cmf(P.yEnd) + (P.yEnd < 0 ? ' up' : P.yEnd > 0 ? ' down' : '');
    var o = LAB.$('u-out');
    o.textContent = Ek === 0 ? 'Goes straight through' : P.hit ? 'Hits the ' + (P.a < 0 ? 'top (+) plate' : 'bottom (−) plate') + ' at ' + (P.xHit * 100).toFixed(1) + ' cm' : 'Passes through, deflected';
    o.className = P.hit ? 'pos' : '';
    var t2 = Ek === 0 ? 'With no field there is no force, so the particle goes straight on at constant speed.' :
      'Between the plates the field is <b>uniform</b>: the same size and direction everywhere, from the + plate to the − plate. So the force F = qE is <b>constant</b>. ' +
      (part === 'e' ? 'An electron is negative, so it is pushed <b>against</b> the field, towards the + plate.' : 'A proton is positive, so it is pushed <b>along</b> the field, towards the − plate.') +
      ' Its sideways speed stays the same while it speeds up across the gap, so its path is a <b>parabola</b>, like a ball thrown sideways.';
    if (part === 'p') t2 += ' The proton is 1836 times heavier than an electron, so with the same speed and field it bends 1836 times less.';
    LAB.$('u-explain').innerHTML = t2;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var P = phys();
    // geometry: 5 cm of plate takes ~62% of the width; the gap is drawn bigger than to scale
    var x0 = w * 0.17, x1 = w * 0.79, scaleX = (x1 - x0) / LP, cy = h * 0.48, half = Math.min(h * 0.28, 120 * s), scaleY = half / (GAP / 2);
    // plates
    ctx.fillStyle = '#DC143C'; LAB.roundRect(ctx, x0, cy - half - 12, x1 - x0, 12, 4); ctx.fill();
    ctx.fillStyle = '#1f74d6'; LAB.roundRect(ctx, x0, cy + half, x1 - x0, 12, 4); ctx.fill();
    for (var i = 0; i < 10; i++) {
      var px = x0 + (i + 0.5) * (x1 - x0) / 10;
      LAB.label(ctx, '+', px, cy - half - 6, { color: '#fff', size: 12, weight: 800 });
      LAB.label(ctx, '−', px, cy + half + 6, { color: '#fff', size: 12, weight: 800 });
    }
    // field arrows
    if (Ek > 0) {
      ctx.save(); ctx.globalAlpha = LAB.clamp(0.15 + Ek / 25, 0.15, 0.8);
      for (i = 0; i < 6; i++) { var ax = x0 + (i + 0.5) * (x1 - x0) / 6; LAB.arrow(ctx, ax, cy - half + 10, 0, 2 * half - 20, '#56677f', 1.6); }
      ctx.restore();
      LAB.label(ctx, 'E', x1 + 14, cy, { size: 15, weight: 800, color: '#56677f', align: 'left' });
    }
    // source
    ctx.fillStyle = '#002147'; LAB.roundRect(ctx, x0 - 70 * s, cy - 14, 50 * s, 28, 6); ctx.fill();
    LAB.label(ctx, 'gun', x0 - 45 * s, cy - 24, { size: 11 });
    // screen
    ctx.fillStyle = '#e8edf4'; ctx.fillRect(w - 26, cy - half - 40, 12, 2 * half + 80);
    // particle motion (animation time stretched so it takes ~1.6 s to cross)
    if (running) {
      t += dt;
      var tx = t / 1.6 * LP;  // metres travelled along x
      var stop = P.hit && tx >= P.xHit, xm = stop ? P.xHit : tx;
      var ym = 0.5 * P.a * Math.pow(xm / P.v, 2);
      if (xm > LP) ym = P.yEnd + (P.a * LP / (P.v * P.v)) * (xm - LP); // straight line after the plates
      var X = x0 + xm * scaleX, Y = cy + LAB.clamp(ym * scaleY, -half, half);
      trail.push([X, Y]);
      if (stop || X > w - 26) running = false;
    }
    if (trail.length) {
      ctx.strokeStyle = part === 'e' ? LAB.COLORS.neg : LAB.COLORS.pos; ctx.lineWidth = 2.5; ctx.beginPath();
      trail.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
      var last = trail[trail.length - 1];
      LAB.charge(ctx, last[0], last[1], part === 'e' ? -1 : 1, 7);
    } else LAB.charge(ctx, x0 - 14, cy, part === 'e' ? -1 : 1, 7);
    LAB.label(ctx, 'plates 5 cm long, 2 cm apart (gap drawn larger so the bend shows)', w / 2, h - 16, { size: 11.5 });
  }

  function fire() { t = 0; trail = []; running = true; }

  LAB.register('uniform', {
    init: function () {
      st = LAB.canvas(LAB.$('c-uniform'), function (x) { st = x; trail = []; running = false; });
      LAB.seg('u-part', function (v) { part = v; update(); fire(); });
      LAB.range('u-E', function (v) { return v + ' × 10³ N/C'; }, function (v) { Ek = v; update(); });
      LAB.range('u-v', function (v) { return v + ' × 10⁷ m/s'; }, function (v) { v7 = v; update(); });
      LAB.$('u-fire').addEventListener('click', fire);
      update(); fire();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
