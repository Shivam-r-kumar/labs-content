/* Activity 1: a charge moving at right angles to a uniform field moves in a circle.
   qvB = mv²/r gives r = mv/qB, and T = 2πr/v = 2πm/qB does not depend on the speed.
   Particles start at the same point moving right; time runs in slow motion (1 s = 50 ns). */
(function () {
  var C = LAB.COLORS, GREEN = '#117a4f';
  var PARTS = {
    p: { name: 'proton', q: 1, m: 1.673e-27 },
    a: { name: 'alpha particle', q: 2, m: 6.645e-27 },
  };
  var TS = 50e-9;                         // seconds of real time per second on screen
  var st, s = 1, kind = 'p', v = 2, B = 0.5, dir = 'in';
  var runs = [], clock = 0, raced = false, together = false, ppm = 1;

  function P() { return PARTS[kind]; }
  function radius(sp) { return P().m * sp / (P().q * LAB.E * B); }      // metres
  function period() { return 2 * Math.PI * P().m / (P().q * LAB.E * B); } // seconds
  function cm(m) { return (m * 100).toFixed(2) + ' cm'; }
  function ns(t) { return (t * 1e9).toFixed(t < 1e-7 ? 1 : 0) + ' ns'; }

  function reset() { runs = []; clock = 0; raced = false; together = false; }

  function update() {
    var p = P(), r = radius(v * 1e6), T = period(), F = p.q * LAB.E * v * 1e6 * B;
    LAB.$('c-r').textContent = cm(r);
    LAB.$('c-T').textContent = ns(T);
    LAB.$('c-f').textContent = (1 / T / 1e6).toFixed(2) + ' MHz';
    LAB.$('c-formula').innerHTML = '<span class="eq">qvB = mv²/r  ⇒  r = mv/qB</span><br>r = (' + LAB.sci(p.m, 2, true) + ' × ' + LAB.sci(v * 1e6, 1, true) + ') / (' + LAB.sci(p.q * LAB.E, 2, true) + ' × ' + B.toFixed(2) + ') = <b>' + cm(r) + '</b>' +
      '<br><span class="eq">T = 2πr/v = 2πm/qB</span> = <b>' + ns(T) + '</b> (no v in it!)' +
      '<br>Force F = qvB = ' + LAB.sci(F, 2, true) + ' N, always towards the centre';
    var t, rot = dir === 'in' ? 'anticlockwise' : 'clockwise';
    if (raced && together) t = '<b>All three came back to the start together!</b> The faster ' + p.name + ' goes round a <b>bigger circle</b> (r ∝ v), so the extra distance exactly makes up for the extra speed: <b>T = 2πr/v = 2πm/qB</b> is the same for all of them. This is the idea behind the <b>cyclotron</b>.';
    else if (raced) t = 'Three ' + p.name + 's with speeds 1, 2 and 3 × 10<sup>6</sup> m/s start together. The fastest has the biggest circle. Watch the clock: which one gets back to the start first?';
    else if (runs.length) t = 'The magnetic force qvB is always at right angles to v, pointing to the <b>centre</b>. It changes the direction but <b>does no work</b>, so the speed never changes and the path is a <b>circle</b>, gone round ' + rot + ' here. One lap takes T = ' + ns(T) + '. Now press <b>Race 3 speeds</b>: does a faster particle take longer to go round?';
    else t = 'A charge moving at right angles to B feels a force qvB at right angles to its velocity. That force provides the centripetal force: <b>qvB = mv²/r</b>, so <b>r = mv/qB</b>. Press <b>Launch</b>.';
    if (kind === 'a') t += ' The alpha particle has twice the charge but four times the mass of a proton, so its m/q is <b>twice</b> as big: r and T are both doubled.';
    if (dir === 'out' && runs.length) t += ' Reversing B reverses the force, so the particle now circles the other way.';
    LAB.$('c-explain').innerHTML = t;
  }

  function launch(speeds) {
    reset();
    runs = speeds.map(function (sp, i) { return { sp: sp, t: 0, lap: 0, label: speeds.length > 1 ? (sp / 1e6) + ' × 10⁶ m/s' : '' }; });
    raced = speeds.length > 1;
    update();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(66, 54 * s + 16), bottom = 58, p = P(), up = dir === 'in';
    var rmax = p.m * 3e6 / (p.q * LAB.E * 0.3);
    ppm = Math.min((h - top - bottom) / (2.16 * rmax), (w - 60) / (2.16 * rmax));
    var midY = (top + h - bottom) / 2, Lx = w / 2, Ly = up ? midY + rmax * ppm : midY - rmax * ppm;
    // field symbols
    var sp = Math.max(30, 40 * s);
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.2)'; ctx.fillStyle = 'rgba(0,33,71,.25)'; ctx.lineWidth = 1.2;
    for (var gx = sp / 2; gx < w; gx += sp) for (var gy = top + sp / 2 - 10; gy < h - 10; gy += sp) {
      ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.stroke();
      if (up) { ctx.beginPath(); ctx.moveTo(gx - 3.3, gy - 3.3); ctx.lineTo(gx + 3.3, gy + 3.3); ctx.moveTo(gx + 3.3, gy - 3.3); ctx.lineTo(gx - 3.3, gy + 3.3); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    LAB.pill(ctx, 'B = ' + B.toFixed(2) + ' T ' + (up ? '⊗' : '⊙'), 14, h - 20, { align: 'left', size: 12, bg: '#fff', color: C.oxford });
    // scale bar
    var bar = rmax > 0.15 ? 0.1 : 0.05, bx = w - 16 - bar * ppm;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, h - 18); ctx.lineTo(w - 16, h - 18); ctx.moveTo(bx, h - 23); ctx.lineTo(bx, h - 13); ctx.moveTo(w - 16, h - 23); ctx.lineTo(w - 16, h - 13); ctx.stroke();
    LAB.label(ctx, (bar * 100) + ' cm', (bx + w - 16) / 2, h - 30, { size: 11, color: C.oxford });
    // launcher
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, Lx - 46, Ly - 8, 30, 16, 4); ctx.fill();
    LAB.dashed(ctx, Lx - 16, Ly, Lx, Ly, C.oxford, 2);
    // the circles
    var T = period(), om = 2 * Math.PI / T;
    if (runs.length) clock += dt * TS;
    var laps = [];
    runs.forEach(function (rn, i) {
      rn.t += dt * TS;
      var r = radius(rn.sp) * ppm, cy = up ? Ly - r : Ly + r, a = om * rn.t;
      rn.lap = Math.floor(a / (2 * Math.PI)); laps.push(rn.lap);
      ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(0,33,71,.3)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(Lx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      // trail of the current lap
      var a0 = a % (2 * Math.PI);
      ctx.save(); ctx.strokeStyle = C.pos; ctx.lineWidth = 2.6; ctx.beginPath();
      for (var k = 0; k <= 40; k++) {
        var ak = (rn.lap > 0 ? a0 - 2 * Math.PI * 0.85 : 0) + (rn.lap > 0 ? 2 * Math.PI * 0.85 : a0) * k / 40;
        var xk = Lx + r * Math.sin(ak), yk = up ? cy + r * Math.cos(ak) : cy - r * Math.cos(ak);
        if (k) ctx.lineTo(xk, yk); else ctx.moveTo(xk, yk);
      }
      ctx.stroke(); ctx.restore();
      var x = Lx + r * Math.sin(a), y = up ? cy + r * Math.cos(a) : cy - r * Math.cos(a);
      // velocity (tangent) and force (to the centre)
      var tx = Math.cos(a), ty = up ? -Math.sin(a) : Math.sin(a), vl = 22 + 10 * rn.sp / 1e6;
      LAB.arrow(ctx, x, y, tx * vl * Math.max(0.8, s), ty * vl * Math.max(0.8, s), GREEN, 2.6);
      var fx = Lx - x, fy = cy - y, fl = Math.hypot(fx, fy) || 1, Fl = Math.min(30 * Math.max(0.8, s), r * 0.7);
      LAB.arrow(ctx, x, y, fx / fl * Fl, fy / fl * Fl, C.pos, 2.6);
      LAB.charge(ctx, x, y, 1, kind === 'a' ? 8 : 6.5);
      if (rn.label) LAB.label(ctx, rn.label, Lx, up ? cy - r - 10 : cy + r + 12, { size: 10.5, color: C.oxford, weight: 700 });
      if (i === runs.length - 1 && !raced) {
        LAB.dashed(ctx, Lx, cy, x, y, 'rgba(0,33,71,.45)', 1.2);
        LAB.label(ctx, 'r', (Lx + x) / 2 + 8, (cy + y) / 2 - 8, { size: 13, weight: 800, color: C.oxford });
      }
    });
    if (raced && !together && laps.length && laps.every(function (l) { return l >= 1; })) { together = true; update(); }
    LAB.pill(ctx, 't = ' + ns(clock) + (runs.length ? '   laps: ' + Math.max.apply(null, laps) : ''), w - 14, top - 26 + (w < 600 ? 34 : 0), { align: 'right', size: 12 });
    if (together) LAB.pill(ctx, 'all back together every T = ' + ns(T), w - 14, top + 8 + (w < 600 ? 34 : 0), { align: 'right', size: 12, bg: '#fff', color: C.pos });
    LAB.$('c-clock').textContent = ns(clock);
    // legend
    LAB.label(ctx, 'green arrow: v   crimson arrow: F = qvB', w / 2, h - 44, { size: 10.5 });
  }

  LAB.register('circle', {
    init: function () {
      st = LAB.canvas(LAB.$('c-circle'), function (x) { st = x; });
      LAB.seg('c-part', function (x) { kind = x; reset(); update(); });
      LAB.range('c-v', function (x) { return x.toFixed(1) + ' × 10<sup>6</sup> m/s'; }, function (x) { v = x; update(); });
      LAB.range('c-B', function (x) { return x.toFixed(2) + ' T'; }, function (x) { B = x; reset(); update(); });
      LAB.seg('c-dir', function (x) { dir = x; reset(); update(); });
      LAB.$('c-go').addEventListener('click', function () { launch([v * 1e6]); });
      LAB.$('c-race').addEventListener('click', function () { launch([1e6, 2e6, 3e6]); });
      LAB.$('c-clear').addEventListener('click', function () { reset(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
