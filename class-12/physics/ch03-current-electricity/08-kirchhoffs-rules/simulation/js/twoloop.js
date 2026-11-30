/* Activity 3: a two-loop circuit. Left branch F→A has ε1, top wires A–B (R1) and B–C (R2), middle branch
   B–E has R3, right branch D→C has ε2. Assumed currents: I1 up through ε1 into B, I2 up through ε2 into B,
   I3 down through R3. Junction B: I1 + I2 = I3. Loop 1 (F A B E): ε1 − I1R1 − I3R3 = 0.
   Loop 2 (D C B E): ε2 − I2R2 − I3R3 = 0. Solved via V_B (V_E = 0). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E1 = 12, E2 = 6, flip = false, R1 = 2, R2 = 3, R3 = 6, chk = 'j', ph = [0, 0, 0];

  function solve() {
    var e2 = flip ? -E2 : E2, VB = (E1 / R1 + e2 / R2) / (1 / R1 + 1 / R2 + 1 / R3);
    return { e2: e2, VB: VB, I1: (E1 - VB) / R1, I2: (e2 - VB) / R2, I3: VB / R3 };
  }
  function a(v) { return (v < -5e-4 ? '−' : '') + Math.abs(v).toFixed(3) + ' A'; }
  function f2(v) { return (v < -5e-4 ? '−' : '') + Math.abs(v).toFixed(2); }
  function ok(v) { return Math.abs(v) < 1e-6 ? ' = <b>0 ✓</b>' : ' = ' + v.toFixed(3); }

  function update() {
    var o = solve();
    [['k-I1', o.I1], ['k-I2', o.I2], ['k-I3', o.I3]].forEach(function (p) {
      LAB.$(p[0]).innerHTML = a(p[1]) + (p[1] < -5e-4 ? ' <small>(opposite to assumed)</small>' : '');
    });
    var e2s = flip ? '(−' + E2 + ')' : E2, f;
    if (chk === 'j') f = '<b>Junction B</b>: current in = current out<br><span class="eq">I₁ + I₂ = I₃</span><br>' + f2(o.I1) + ' + (' + f2(o.I2) + ') = ' + f2(o.I1 + o.I2) + ' A, and I₃ = ' + f2(o.I3) + ' A<br><span class="eq">I₁ + I₂ − I₃</span>' + ok(o.I1 + o.I2 - o.I3);
    else if (chk === 'l1') f = '<b>Loop 1</b> (F → A → B → E → F):<br><span class="eq">+ε₁ − I₁R₁ − I₃R₃ = 0</span><br>' + E1 + ' − ' + f2(o.I1) + ' × ' + R1 + ' − ' + f2(o.I3) + ' × ' + R3 + ok(E1 - o.I1 * R1 - o.I3 * R3);
    else if (chk === 'l2') f = '<b>Loop 2</b> (D → C → B → E → D):<br><span class="eq">+ε₂ − I₂R₂ − I₃R₃ = 0</span><br>' + e2s + ' − (' + f2(o.I2) + ') × ' + R2 + ' − ' + f2(o.I3) + ' × ' + R3 + ok(o.e2 - o.I2 * R2 - o.I3 * R3);
    else f = '<b>Outer loop</b> (F → A → B → C → D → F):<br><span class="eq">+ε₁ − I₁R₁ + I₂R₂ − ε₂ = 0</span><br>' + E1 + ' − ' + f2(o.I1) + ' × ' + R1 + ' + (' + f2(o.I2) + ') × ' + R2 + ' − ' + e2s + ok(E1 - o.I1 * R1 + o.I2 * R2 - o.e2) + '<br>It is not a new equation: it is Loop 1 minus Loop 2.';
    f += '<br><small>Solving the three equations: I₁ = ' + a(o.I1) + ', I₂ = ' + a(o.I2) + ', I₃ = ' + a(o.I3) + '</small>';
    LAB.$('k-formula').innerHTML = f;
    var neg = o.I1 < -5e-4 ? 1 : o.I2 < -5e-4 ? 2 : 0, t;
    t = 'Kirchhoff\'s rules turn the circuit into equations. Give each branch a current and a direction (the readout lists the assumed ones). The <b>junction rule</b> at B gives I₁ + I₂ = I₃, and the <b>loop rule</b> for loops 1 and 2 gives two more: three equations for three unknowns.';
    if (neg) t += ' I' + (neg === 1 ? '₁' : '₂') + ' came out <b>negative</b>: that current really flows <b>opposite</b> to the direction we assumed, down through ε' + (neg === 1 ? '₁' : '₂') + ', so that cell is being <b>charged</b>. You never need to guess right: the sign tells you.';
    else if (Math.abs(o.I3) < 5e-4) t += ' Here I₃ = 0: B is at the same potential as E, so no current flows through R₃.';
    else t += ' All three currents came out positive, so every assumed direction was right.';
    if (chk !== 'j') t += ' Pick a loop and walk round it: the rises (cells − to +) and drops (IR along the current) always add up to <b>zero</b>.';
    LAB.$('k-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var o = solve(), narrow = w < 560;
    var x0 = narrow ? 40 : Math.max(70, (w - 640) / 2), x1 = w - x0, xm = (x0 + x1) / 2;
    var y0 = narrow ? 104 : 116, y1 = Math.min(h - 70, y0 + (narrow ? 230 : 300)), ym = (y0 + y1) / 2;
    var rh = LAB.clamp(24 * s, 16, 28), spd = 30;
    // highlight the chosen loop / junction
    ctx.save(); ctx.strokeStyle = 'rgba(255,194,14,.55)'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
    var ins = 14;
    if (chk === 'j') { ctx.beginPath(); ctx.arc(xm, y0, 16, 0, Math.PI * 2); ctx.stroke(); }
    else {
      var bx0 = chk === 'l2' ? xm : x0, bx1 = chk === 'l1' ? xm : x1;
      ctx.beginPath(); ctx.rect(bx0 + ins, y0 + ins, bx1 - bx0 - 2 * ins, y1 - y0 - 2 * ins); ctx.stroke();
    }
    ctx.restore();
    var p1 = CIRC.path([[xm, y1], [x0, y1], [x0, y0], [xm, y0]]), p2 = CIRC.path([[xm, y1], [x1, y1], [x1, y0], [xm, y0]]), p3 = CIRC.path([[xm, y0], [xm, y1]]);
    [p1, p2, p3].forEach(function (p) { CIRC.wire(ctx, p.pts); });
    ph[0] += o.I1 * spd * dt; ph[1] += o.I2 * spd * dt; ph[2] += o.I3 * spd * dt;
    CIRC.dots(ctx, p1, ph[0], 24); CIRC.dots(ctx, p2, ph[1], 24); CIRC.dots(ctx, p3, ph[2], 24);
    CIRC.cell(ctx, x0, ym, -Math.PI / 2, 1.15, { side: -1 });
    CIRC.cell(ctx, x1, ym, flip ? Math.PI / 2 : -Math.PI / 2, 1.15, { side: 1 });
    CIRC.resistor(ctx, (x0 + xm) / 2, y0, 0, rh); CIRC.resistor(ctx, (xm + x1) / 2, y0, 0, rh);
    CIRC.resistor(ctx, xm, ym, Math.PI / 2, rh);
    LAB.label(ctx, 'ε₁ = ' + E1 + ' V', x0 + 24, ym, { size: 12, align: 'left', color: C.oxford, weight: 800 });
    LAB.label(ctx, 'ε₂ = ' + E2 + ' V', x1 - 24, ym, { size: 12, align: 'right', color: C.oxford, weight: 800 });
    LAB.label(ctx, 'R₁ = ' + R1 + ' Ω', (x0 + xm) / 2, y0 - 20, { size: 12, color: C.oxford, weight: 800 });
    LAB.label(ctx, 'R₂ = ' + R2 + ' Ω', (xm + x1) / 2, y0 - 20, { size: 12, color: C.oxford, weight: 800 });
    LAB.label(ctx, 'R₃ = ' + R3 + ' Ω', xm - rh * 0.6 - 8, ym - rh - 12, { size: 12, align: 'right', color: C.oxford, weight: 800 });
    // current pills with the actual direction
    function pill(txt, x, y, al) { LAB.pill(ctx, txt, x, y, { size: 11.5, align: al }); }
    pill('I₁ ' + (o.I1 >= 0 ? '→ ' : '← ') + Math.abs(o.I1).toFixed(2) + ' A', (x0 + xm) / 2, y0 + 26);
    pill('I₂ ' + (o.I2 >= 0 ? '← ' : '→ ') + Math.abs(o.I2).toFixed(2) + ' A', (xm + x1) / 2, y0 + 26);
    pill('I₃ ' + (o.I3 >= 0 ? '↓ ' : '↑ ') + Math.abs(o.I3).toFixed(2) + ' A', xm + 10, ym + rh + 22, 'left');
    [['A', x0, y0, -1, -1], ['B', xm, y0, 0, -1], ['C', x1, y0, 1, -1], ['D', x1, y1, 1, 1], ['E', xm, y1, 0, 1], ['F', x0, y1, -1, 1]].forEach(function (c) {
      CIRC.node(ctx, c[1], c[2], c[0] === 'B' || c[0] === 'E' ? 4.5 : 3);
      LAB.label(ctx, c[0], c[1] + c[3] * 13 + (c[3] ? 0 : 12), c[2] + c[4] * 13, { size: 13, weight: 800, color: C.oxford });
    });
    if (!narrow || w > 360) {
      LAB.label(ctx, 'loop 1', (x0 + xm) / 2, y1 - 22, { size: 11, color: chk === 'l1' ? C.oxford : C.muted, weight: 700 });
      LAB.label(ctx, 'loop 2', (xm + x1) / 2, y1 - 22, { size: 11, color: chk === 'l2' ? C.oxford : C.muted, weight: 700 });
    }
    LAB.label(ctx, 'V(B) − V(E) = ' + o.VB.toFixed(2) + ' V', w / 2, Math.min(h - 16, y1 + 30), { size: 11.5, color: C.oxford, weight: 700 });
  }

  LAB.register('twoloop', {
    init: function () {
      st = LAB.canvas(LAB.$('c-twoloop'), function (x) { st = x; });
      var fv = function (v) { return v + ' V'; }, fo = function (v) { return v + ' Ω'; };
      LAB.range('k-E1', fv, function (v) { E1 = v; update(); });
      LAB.range('k-E2', fv, function (v) { E2 = v; update(); });
      LAB.range('k-R1', fo, function (v) { R1 = v; update(); });
      LAB.range('k-R2', fo, function (v) { R2 = v; update(); });
      LAB.range('k-R3', fo, function (v) { R3 = v; update(); });
      LAB.$('k-flip').addEventListener('change', function (e) { flip = e.target.checked; update(); });
      LAB.seg('k-chk', function (v) { chk = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
