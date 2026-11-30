/* Activity 1: C = ε0 A / d. Plate area and separation sliders, battery voltage fixed by a slider.
   Q = CV, σ = Q/A, E = σ/ε0 = V/d. */
(function () {
  var C = LAB.COLORS;
  var st, A = 200, d = 4, V = 12; // cm², mm, volts
  function vals() {
    var Am = A * 1e-4, dm = d * 1e-3, Cap = LAB.EPS0 * Am / dm, Q = Cap * V;
    return { Am: Am, dm: dm, C: Cap, Q: Q, sigma: Q / Am, E: V / dm };
  }

  function update() {
    var v = vals();
    LAB.$('ar-C').textContent = LAB.fmtF(v.C);
    LAB.$('ar-Q').textContent = LAB.fmtQ(v.Q);
    LAB.$('ar-s').innerHTML = LAB.sci(v.sigma, 2, true) + ' C/m²';
    LAB.$('ar-E').textContent = LAB.fmtE(v.E);
    LAB.$('ar-formula').innerHTML = '<span class="eq">C = ε₀A/d</span><br>= 8.85 × 10<sup>−12</sup> × ' + v.Am.toFixed(4) + ' / ' + v.dm.toFixed(3) + '<br>= <b>' + LAB.fmtF(v.C) + '</b>' +
      '<br><span class="eq">E = σ/ε₀ = V/d</span> = <b>' + LAB.fmtE(v.E) + '</b>';
    LAB.$('ar-explain').innerHTML = 'Two flat metal plates of area A, a small distance d apart, store charge +Q and −Q. Between them the field is <b>uniform</b>, E = σ/ε₀, and almost zero outside (apart from a little fringing at the edges).' +
      ' Since V = Ed = Qd/(ε₀A), the capacitance is <b>C = ε₀A/d</b>: it depends only on the <b>size and spacing</b> of the plates, not on Q or V.' +
      ' Bigger plates hold more charge at the same voltage; moving them closer also raises C. Halve d and C doubles.' +
      (A * 1e-4 < 0.005 && d > 6 ? ' Real capacitors use huge areas and tiny gaps: even 1 F would need plates kilometres wide at 1 mm spacing.' : '');
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st), v = vals();
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 520;
    var maxW = w * (narrow ? 0.62 : 0.55), plateW = maxW * Math.sqrt(A / 500);
    var gap = (40 + d * 18) * Math.max(0.7, s);
    var cx = narrow ? w * 0.42 : w * 0.45, cy = h * 0.5;
    var marks = LAB.clamp(Math.round(v.Q / 8e-11), 1, 16), lines = LAB.clamp(Math.round(plateW / 26 * Math.sqrt(v.E / 3000)), 3, 22);
    var g = LAB.cap(ctx, { cx: cx, cy: cy, w: plateW, gap: gap, marks: marks, lines: lines });
    LAB.battery(ctx, { top: { x: g.x1 + 6, y: g.top - 4 }, bot: { x: g.x1 + 6, y: g.bot + 4 }, bx: Math.min(w - 40, g.x1 + 50 * s + 20), connected: true, label: V + ' V' });
    // dimension markers
    if (!narrow) {
      LAB.dashed(ctx, g.x0 - 18, g.top, g.x0 - 18, g.bot, 'rgba(0,33,71,.5)');
      LAB.label(ctx, 'd = ' + d + ' mm', g.x0 - 24, cy, { align: 'right', size: 12, color: C.oxford });
    }
    LAB.label(ctx, 'plate side ≈ ' + Math.sqrt(A).toFixed(1) + ' cm', cx, g.top - 42, { size: 12, color: C.oxford });
    LAB.pill(ctx, 'C = ' + LAB.fmtF(v.C) + (narrow ? '  ·  d = ' + d + ' mm' : ''), cx, g.bot + 46, { size: 13 });
    LAB.label(ctx, narrow ? 'more marks = more charge · more lines = stronger E' : 'side view · more + / − marks = more charge · more lines = stronger field', w / 2, h - 14, { size: narrow ? 10.5 : 11.5 });
  }

  LAB.register('area', {
    init: function () {
      st = LAB.canvas(LAB.$('c-area'), function (x) { st = x; });
      LAB.range('ar-A', function (v) { return v + ' cm²'; }, function (v) { A = v; update(); });
      LAB.range('ar-d', function (v) { return v + ' mm'; }, function (v) { d = v; update(); });
      LAB.range('ar-V', function (v) { return v + ' V'; }, function (v) { V = v; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
