/* Activity 1: two cells in series. ε_eq = ε1 + ε2 (ε1 − ε2 if cell 2 is reversed), r_eq = r1 + r2,
   I = ε_eq/(R + r_eq). The single equivalent cell below drives the same current through R. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E1 = 2, r1 = 0.5, E2 = 1.5, r2 = 1, R = 5, flip = false, phase = 0;

  function amp(i) { var a = Math.abs(i); return (i < 0 ? '−' : '') + (a < 1 ? a.toFixed(3) : a.toFixed(2)) + ' A'; }
  function volt(v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + ' V'; }
  function n(v) { return +v.toFixed(2); }
  function solve() {
    var e2 = flip ? -E2 : E2, Eeq = E1 + e2, req = r1 + r2, I = Eeq / (R + req);
    return { e2: e2, Eeq: Eeq, req: req, I: I, VAB: E1 - I * r1, VBC: e2 - I * r2, VAC: I * R };
  }

  function update() {
    var o = solve();
    LAB.$('se-Eeq').textContent = volt(o.Eeq);
    LAB.$('se-req').textContent = n(o.req) + ' Ω';
    LAB.$('se-I').textContent = amp(o.I);
    LAB.$('se-VAB').textContent = volt(o.VAB);
    LAB.$('se-VBC').textContent = volt(o.VBC);
    LAB.$('se-VAC').textContent = volt(o.VAC);
    LAB.$('se-formula').innerHTML = '<span class="eq">ε<sub>eq</sub> = ε₁ ' + (flip ? '−' : '+') + ' ε₂</span> = ' + E1 + (flip ? ' − ' : ' + ') + E2 + ' = <b>' + volt(o.Eeq) + '</b><br>' +
      '<span class="eq">r<sub>eq</sub> = r₁ + r₂</span> = ' + r1 + ' + ' + r2 + ' = <b>' + n(o.req) + ' Ω</b><br>' +
      '<span class="eq">I = ε<sub>eq</sub>/(R + r<sub>eq</sub>)</span> = ' + n(o.Eeq) + '/(' + R + ' + ' + n(o.req) + ') = <b>' + amp(o.I) + '</b><br>' +
      'Check: V<sub>AB</sub> + V<sub>BC</sub> = ' + volt(o.VAB) + ' + ' + volt(o.VBC) + ' = ' + volt(o.VAB + o.VBC) + ' = IR';
    var t;
    if (!flip) t = 'In series the <b>same current</b> flows through both cells. Going from A to C you climb through both emfs, so <b>ε<sub>eq</sub> = ε₁ + ε₂ = ' + volt(o.Eeq) + '</b>, and the current also has to pass through both internal resistances, so <b>r<sub>eq</sub> = r₁ + r₂ = ' + n(o.req) + ' Ω</b>. The single cell drawn below, with that emf and internal resistance, drives exactly the same current through R. Now try turning cell 2 round.';
    else if (o.Eeq === 0) t = 'Cell 2 is turned round (+ joined to +) and the two emfs are equal, so they <b>cancel</b>: ε<sub>eq</sub> = 0 and <b>no current</b> flows at all, even though both cells are full.';
    else if (o.Eeq < 0) t = 'Cell 2 is turned round and its emf is bigger, so it wins: ε<sub>eq</sub> = ε₁ − ε₂ is negative and the current flows <b>the other way</b>, backwards through cell 1. The internal resistances still add: r<sub>eq</sub> = r₁ + r₂.';
    else t = 'Cell 2 is now turned round (+ joined to +). Its emf <b>opposes</b> cell 1, so <b>ε<sub>eq</sub> = ε₁ − ε₂ = ' + volt(o.Eeq) + '</b>, but its internal resistance still <b>adds</b>: r<sub>eq</sub> = r₁ + r₂ = ' + n(o.req) + ' Ω. You lose emf and keep all the resistance, which is why a torch with one cell put in backwards is so dim.';
    LAB.$('se-explain').innerHTML = t;
  }

  /** One loop with the cells drawn by drawCells on the top wire, R on the right and an ammeter at the bottom. */
  function loop(ctx, x0, x1, y0, y1, I, drawCells, rLabel) {
    var lp = CIRC.path([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], true);
    CIRC.wire(ctx, lp.pts);
    if (I !== 0) CIRC.dots(ctx, lp, phase, 26);
    drawCells();
    var ym = (y0 + y1) / 2, rh = LAB.clamp((y1 - y0) * 0.3, 16, 30);
    CIRC.resistor(ctx, x1, ym, Math.PI / 2, rh);
    LAB.pill(ctx, rLabel, x1 - rh - 10, Math.min(y1 - 16, Math.max(ym, y0 + 54)), { bg: '#fff', color: C.oxford, size: 11.5, align: 'right' });
    var ax = (x0 + x1) / 2;
    CIRC.meter(ctx, ax, y1, 0, 12, 'A');
    LAB.pill(ctx, 'I = ' + amp(I), ax, y1 + 24, { size: 11.5 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var o = solve(), narrow = w < 560;
    var mx = narrow ? 30 : Math.max(50, (w - 700) / 2), x0 = mx, x1 = w - mx;
    var y0 = 136, gapL = 112, lh = LAB.clamp((h - y0 - 42 - gapL) / 2, 66, 120);
    var y1 = y0 + lh, ye0 = y1 + gapL, ye1 = ye0 + lh;
    phase += LAB.clamp(50 * o.I, -260, 260) * dt;
    var len = Math.min(170, (x1 - x0) * 0.36), c1 = x0 + (x1 - x0) * 0.27, c2 = x0 + (x1 - x0) * 0.66, bh = 22;
    loop(ctx, x0, x1, y0, y1, o.I, function () {
      var a = CIRC.realCell(ctx, c1, y0, 0, len, { bh: bh, stack: true, eLabel: 'ε₁ = ' + E1 + ' V', rLabel: 'r₁ = ' + r1 + ' Ω' });
      var b = CIRC.realCell(ctx, c2, y0, flip ? Math.PI : 0, len, { bh: bh, stack: true, side: flip ? 1 : -1, eLabel: 'ε₂ = ' + E2 + ' V', rLabel: 'r₂ = ' + r2 + ' Ω' });
      CIRC.node(ctx, (c1 + len / 2 + c2 - len / 2) / 2, y0, 3.5);
      LAB.label(ctx, 'A', a.neg[0], y0 + bh + 12, { size: 13, weight: 800, color: C.oxford });
      LAB.label(ctx, 'B', (c1 + len / 2 + c2 - len / 2) / 2, y0 + bh + 12, { size: 13, weight: 800, color: C.oxford });
      LAB.label(ctx, 'C', c2 + len / 2, y0 + bh + 12, { size: 13, weight: 800, color: C.oxford });
      LAB.pill(ctx, 'V(AB) = ' + volt(o.VAB), c1, y0 - bh - 50, { size: 11, bg: '#fff', color: C.oxford });
      LAB.pill(ctx, 'V(BC) = ' + volt(o.VBC), c2, y0 - bh - 50, { size: 11, bg: '#fff', color: C.oxford });
    }, 'R = ' + R + ' Ω');
    // the equivalent single cell
    var lenE = Math.min(200, (x1 - x0) * 0.5), ce = x0 + (x1 - x0) * 0.42, rev = o.Eeq < 0;
    LAB.label(ctx, 'EQUIVALENT SINGLE CELL', x0, ye0 - bh - 46, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
    loop(ctx, x0, x1, ye0, ye1, o.I, function () {
      CIRC.realCell(ctx, ce, ye0, rev ? Math.PI : 0, lenE, { bh: bh, stack: true, side: rev ? 1 : -1, eLabel: 'ε = ' + volt(Math.abs(o.Eeq)), rLabel: 'r = ' + n(o.req) + ' Ω' });
    }, 'R = ' + R + ' Ω');
    LAB.label(ctx, 'same I', (x0 + x1) / 2 + 74, ye1 + 24, { size: 11, align: 'left', color: C.pos, weight: 700 });
  }

  LAB.register('series', {
    init: function () {
      st = LAB.canvas(LAB.$('c-series'), function (x) { st = x; });
      LAB.range('se-E1', function (v) { return v + ' V'; }, function (v) { E1 = v; update(); });
      LAB.range('se-r1', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { r1 = v; update(); });
      LAB.range('se-E2', function (v) { return v + ' V'; }, function (v) { E2 = v; update(); });
      LAB.range('se-r2', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { r2 = v; update(); });
      LAB.range('se-R', function (v) { return v + ' Ω'; }, function (v) { R = v; update(); });
      LAB.$('se-flip').addEventListener('change', function (e) { flip = e.target.checked; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
