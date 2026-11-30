/* Activity 2: the energy lives in the field. For a parallel plate capacitor ½CV² equals
   (½ε0E²) × (A d): energy density times the volume between the plates. */
(function () {
  var C = LAB.COLORS;
  var st, A = 200, d = 4, V = 100; // cm², mm, V

  function vals() {
    var Am = A * 1e-4, dm = d * 1e-3, Cap = LAB.EPS0 * Am / dm, E = V / dm, u = 0.5 * LAB.EPS0 * E * E, vol = Am * dm;
    return { C: Cap, E: E, u: u, vol: vol, U1: 0.5 * Cap * V * V, U2: u * vol };
  }

  function update() {
    var v = vals();
    LAB.$('de-E').textContent = LAB.fmtE(v.E);
    LAB.$('de-u').innerHTML = LAB.sci(v.u, 3, true) + ' J/m³';
    LAB.$('de-vol').innerHTML = LAB.sci(v.vol * 1e6, 3, true) + ' cm³';
    LAB.$('de-U1').textContent = LAB.fmtJ(v.U1);
    LAB.$('de-U2').textContent = LAB.fmtJ(v.U2);
    LAB.$('de-formula').innerHTML = '<span class="eq">u = ½ε₀E²</span> = ½ × 8.85×10<sup>−12</sup> × (' + LAB.fmtE(v.E) + ')² = ' + LAB.sci(v.u, 3, true) + ' J/m³' +
      '<br><span class="eq">U = u × Ad</span> = ' + LAB.fmtJ(v.U2) + '<br><span class="eq">U = ½CV²</span> = ½ × ' + LAB.fmtF(v.C) + ' × ' + V + '² = <b>' + LAB.fmtJ(v.U1) + '</b>';
    LAB.$('de-explain').innerHTML = 'Where is the energy stored? We can think of it as stored in the <b>electric field</b> between the plates. The field is uniform, E = V/d, and fills a volume A × d.' +
      ' Writing C = ε₀A/d and V = Ed in U = ½CV² gives U = ½ε₀E² × (Ad), so the energy per unit volume is <b>u = ½ε₀E²</b>. Both columns always agree.' +
      ' Double the voltage and E doubles, so the energy density (and the stored energy) goes up <b>four times</b>. This result holds for any electric field, not just in a capacitor.';
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st), v = vals();
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 520, maxW = w * (narrow ? 0.7 : 0.6), plateW = maxW * Math.sqrt(A / 500);
    var gap = (40 + d * 16) * Math.max(0.7, s), cx = narrow ? w * 0.46 : w / 2, cy = h * 0.48;
    // energy density shading (stronger field → deeper colour)
    var umin = 0.5 * LAB.EPS0 * 1e6, umax = 0.5 * LAB.EPS0 * 2.5e11; // 10 V over 10 mm … 500 V over 1 mm
    var a = LAB.clamp(0.08 + 0.55 * Math.log10(v.u / umin) / Math.log10(umax / umin), 0.08, 0.63);
    ctx.fillStyle = 'rgba(255,194,14,' + a.toFixed(2) + ')';
    ctx.fillRect(cx - plateW / 2, cy - gap / 2, plateW, gap);
    var g = LAB.cap(ctx, { cx: cx, cy: cy, w: plateW, gap: gap, marks: LAB.clamp(Math.round(v.C * V / 4e-10), 2, 16), lines: LAB.clamp(Math.round(plateW / 24 * Math.sqrt(v.E / 25000)), 3, 22) });
    LAB.battery(ctx, { top: { x: g.x1 + 6, y: g.top - 4 }, bot: { x: g.x1 + 6, y: g.bot + 4 }, bx: Math.min(w - 36, g.x1 + 44 * s + 16), connected: true, label: V + ' V' });
    LAB.pill(ctx, 'u = ' + LAB.sci(v.u, 2, false) + ' J/m³', cx, cy, { bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, 'U = ' + LAB.fmtJ(v.U1), cx, g.bot + 44, { size: 13 });
    LAB.label(ctx, narrow ? 'shaded volume A × d holds the energy' : 'the shaded volume A × d holds the energy · deeper colour = higher energy density', w / 2, h - 14, { size: narrow ? 10.5 : 11.5 });
  }

  LAB.register('density', {
    init: function () {
      st = LAB.canvas(LAB.$('c-density'), function (x) { st = x; });
      LAB.range('de-A', function (v) { return v + ' cm²'; }, function (v) { A = v; update(); });
      LAB.range('de-d', function (v) { return v + ' mm'; }, function (v) { d = v; update(); });
      LAB.range('de-V', function (v) { return v + ' V'; }, function (v) { V = v; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
