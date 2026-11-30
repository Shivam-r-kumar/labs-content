/* Activity 2: two cells in parallel. ε_eq = (ε1 r2 + ε2 r1)/(r1 + r2), r_eq = r1 r2/(r1 + r2),
   I = ε_eq/(R + r_eq). Branch currents I1 = (ε1 − V)/r1, I2 = (ε2 − V)/r2: a weaker cell can be charged. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E1 = 2, r1 = 0.5, E2 = 2, r2 = 1, R = 5, load = true, ph = { a: 0, b: 0, c: 0, d: 0, e: 0 };

  function amp(i) { var a = Math.abs(i); return (i < 0 ? '−' : '') + (a < 1 ? a.toFixed(3) : a.toFixed(2)) + ' A'; }
  function volt(v) { return v.toFixed(3) + ' V'; }
  function n(v) { return +v.toFixed(3); }
  function solve() {
    var Eeq = (E1 * r2 + E2 * r1) / (r1 + r2), req = r1 * r2 / (r1 + r2);
    var I = load ? Eeq / (R + req) : 0, V = Eeq - I * req;
    return { Eeq: Eeq, req: req, I: I, V: V, I1: (E1 - V) / r1, I2: (E2 - V) / r2 };
  }

  function update() {
    var o = solve();
    LAB.$('pa-Eeq').textContent = volt(o.Eeq);
    LAB.$('pa-req').textContent = n(o.req) + ' Ω';
    LAB.$('pa-I').textContent = amp(o.I);
    LAB.$('pa-V').textContent = volt(o.V);
    LAB.$('pa-I1').textContent = amp(o.I1) + (o.I1 < -1e-9 ? ' (charging)' : '');
    LAB.$('pa-I2').textContent = amp(o.I2) + (o.I2 < -1e-9 ? ' (charging)' : '');
    LAB.$('pa-formula').innerHTML = '<span class="eq">ε<sub>eq</sub> = (ε₁r₂ + ε₂r₁)/(r₁ + r₂)</span><br>= (' + E1 + ' × ' + r2 + ' + ' + E2 + ' × ' + r1 + ')/(' + r1 + ' + ' + r2 + ') = <b>' + volt(o.Eeq) + '</b><br>' +
      '<span class="eq">r<sub>eq</sub> = r₁r₂/(r₁ + r₂)</span> = ' + r1 + ' × ' + r2 + '/(' + r1 + ' + ' + r2 + ') = <b>' + n(o.req) + ' Ω</b><br>' +
      (load ? '<span class="eq">I = ε<sub>eq</sub>/(R + r<sub>eq</sub>)</span> = <b>' + amp(o.I) + '</b><br>' : '') +
      'Junction: I₁ + I₂ = ' + amp(o.I1) + ' + ' + amp(o.I2) + ' = ' + amp(o.I1 + o.I2) + ' = I';
    var t, weak = o.I1 < -1e-9 ? 1 : o.I2 < -1e-9 ? 2 : 0;
    if (!load && E1 !== E2) t = 'Nothing is connected to the cells, yet a current <b>(ε₁ − ε₂)/(r₁ + r₂) = ' + amp(Math.abs(E1 - E2) / (r1 + r2)) + '</b> circulates between them: the stronger cell is pushing current backwards through the weaker one. Cells of different emf left in parallel <b>drain</b> each other.';
    else if (!load) t = 'With no load and equal emfs, the two cells balance exactly: no current flows and the terminal voltage is ε = ' + E1 + ' V.';
    else if (weak) t = 'Cell ' + weak + ' has an emf (' + (weak === 1 ? E1 : E2) + ' V) <b>lower than the terminal voltage</b> V = ' + volt(o.V) + ', so current is pushed <b>backwards</b> through it: the stronger cell is charging the weaker one and wasting energy. That is why cells of different emf should not be joined in parallel.';
    else if (E1 === E2) t = 'Both cells have the same emf, so the pair still has <b>ε<sub>eq</sub> = ' + E1 + ' V</b>, but their internal resistances are in parallel: <b>r<sub>eq</sub> = ' + n(o.req) + ' Ω</b>, smaller than either. Each cell gives only part of the current (the one with the smaller r gives more), so the pair can supply more current and lasts longer. Now make ε₂ smaller and watch I₂.';
    else t = 'With different emfs, ε<sub>eq</sub> is a <b>weighted average</b> of ε₁ and ε₂ (the cell with the smaller internal resistance counts for more), and <b>r<sub>eq</sub> = r₁r₂/(r₁ + r₂)</b>. Both cells still give current, I₁ = ' + amp(o.I1) + ' and I₂ = ' + amp(o.I2) + ', which add up to I at the junction.';
    LAB.$('pa-explain').innerHTML = t;
  }

  function branchLabel(ctx, txt, x, y, align, neg) {
    LAB.label(ctx, txt, x, y, { size: 11, align: align, color: neg ? C.neg : C.oxford, weight: 700 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var o = solve(), narrow = w < 560;
    var mx = narrow ? 30 : Math.max(50, (w - 700) / 2), x0 = mx, x1 = w - mx;
    var y0 = 76, lh = LAB.clamp(h - y0 - 192, 116, 220), y1 = y0 + lh, ym = (y0 + y1) / 2;
    var xa = x0, xb = x0 + (x1 - x0) * 0.42, xc = x1, bh = 20, len = lh * 0.56, spd = 60, cy = ym - lh * 0.06;
    ph.a += o.I1 * spd * dt; ph.b += o.I2 * spd * dt; ph.c += o.I * spd * dt;
    var pa = CIRC.path([[xa, y1], [xa, y0], [xb, y0]]), pb = CIRC.path([[xb, y1], [xb, y0]]);
    var pc = CIRC.path([[xb, y0], [xc, y0], [xc, y1], [xb, y1]]), pd = CIRC.path([[xb, y1], [xa, y1]]);
    [pa, pb, pc, pd].forEach(function (p) { CIRC.wire(ctx, p.pts); });
    CIRC.dots(ctx, pa, ph.a, 24); CIRC.dots(ctx, pd, ph.a, 24); CIRC.dots(ctx, pb, ph.b, 24); if (load) CIRC.dots(ctx, pc, ph.c, 24);
    CIRC.realCell(ctx, xa, cy, -Math.PI / 2, len, { bh: bh, side: 1, eLabel: 'ε₁ = ' + E1 + ' V', rLabel: 'r₁ = ' + r1 + ' Ω' });
    CIRC.realCell(ctx, xb, cy, -Math.PI / 2, len, { bh: bh, side: 1, eLabel: 'ε₂ = ' + E2 + ' V', rLabel: 'r₂ = ' + r2 + ' Ω' });
    var rh = LAB.clamp(lh * 0.14, 14, 28), ry = ym - lh * 0.28, sy = ym + lh * 0.2;
    CIRC.resistor(ctx, xc, ry, Math.PI / 2, rh);
    CIRC.sw(ctx, xc, sy, Math.PI / 2, 15, load);
    LAB.pill(ctx, 'R = ' + R + ' Ω', xc - rh - 8, ry, { bg: '#fff', color: C.oxford, size: 11, align: 'right' });
    CIRC.node(ctx, xb, y0); CIRC.node(ctx, xb, y1);
    LAB.pill(ctx, 'V = ' + volt(o.V), (xb + xc) / 2, y0 - 18, { size: 11.5 });
    branchLabel(ctx, 'I₁ ' + (o.I1 >= 0 ? '↑ ' : '↓ ') + amp(Math.abs(o.I1)), xa + 8, y1 - 13, 'left', o.I1 < -1e-9);
    branchLabel(ctx, 'I₂ ' + (o.I2 >= 0 ? '↑ ' : '↓ ') + amp(Math.abs(o.I2)), xb + 8, y1 - 13, 'left', o.I2 < -1e-9);
    branchLabel(ctx, 'I ↓ ' + amp(o.I), xc - 8, y1 - 13, 'right', false);
    if (o.I1 < -1e-9) LAB.label(ctx, 'being charged', xa + 8, y1 - 28, { size: 10.5, align: 'left', color: C.neg });
    if (o.I2 < -1e-9) LAB.label(ctx, 'being charged', xb + 8, y1 - 28, { size: 10.5, align: 'left', color: C.neg });
    // the equivalent single cell
    var ye0 = y1 + 84, ye1 = ye0 + LAB.clamp(h - ye0 - 48, 56, 100), lenE = Math.min(200, (x1 - x0) * 0.5), ce = x0 + (x1 - x0) * 0.4;
    LAB.label(ctx, 'EQUIVALENT SINGLE CELL', x0, ye0 - 66, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
    ph.e += o.I * spd * dt;
    var le = CIRC.path([[x0, ye1], [x0, ye0], [x1, ye0], [x1, ye1]], true);
    CIRC.wire(ctx, le.pts);
    if (load) CIRC.dots(ctx, le, ph.e, 24);
    CIRC.realCell(ctx, ce, ye0, 0, lenE, { bh: bh, stack: true, eLabel: 'ε = ' + volt(o.Eeq), rLabel: 'r = ' + n(o.req) + ' Ω' });
    var rhe = LAB.clamp((ye1 - ye0) * 0.3, 14, 26);
    CIRC.resistor(ctx, x1, (ye0 + ye1) / 2, Math.PI / 2, rhe);
    CIRC.sw(ctx, x0 + (x1 - x0) * 0.22, ye1, 0, 14, load);
    var ax = x0 + (x1 - x0) * 0.6;
    CIRC.meter(ctx, ax, ye1, 0, 12, 'A');
    LAB.pill(ctx, 'I = ' + amp(o.I) + ' (same)', ax, ye1 + 24, { size: 11.5 });
  }

  LAB.register('parallel', {
    init: function () {
      st = LAB.canvas(LAB.$('c-parallel'), function (x) { st = x; });
      LAB.range('pa-E1', function (v) { return v + ' V'; }, function (v) { E1 = v; update(); });
      LAB.range('pa-r1', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { r1 = v; update(); });
      LAB.range('pa-E2', function (v) { return v + ' V'; }, function (v) { E2 = v; update(); });
      LAB.range('pa-r2', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { r2 = v; update(); });
      LAB.range('pa-R', function (v) { return v + ' Ω'; }, function (v) { R = v; update(); });
      LAB.$('pa-load').addEventListener('change', function (e) { load = e.target.checked; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
