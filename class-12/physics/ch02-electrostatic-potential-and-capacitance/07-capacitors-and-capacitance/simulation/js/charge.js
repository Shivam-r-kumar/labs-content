/* Activity 1: battery → switch → resistor → capacitor. Charging: dQ/dt = (V − Q/C)/R, so
   Q = CV(1 − e^(−t/RC)). Discharging (battery out, plates joined through R): dQ/dt = −Q/RC. RC = 1 s. */
(function () {
  var C = LAB.COLORS, CAP = 10e-6, R = 1e5;
  var st, s = 1, V = 9, Q = 0, mode = 'off', I = 0, phase = 0, last = '';

  function update() {
    var vc = Q / CAP, tau = R * CAP;
    LAB.$('c-Q').textContent = (Q * 1e6).toFixed(1) + ' μC';
    LAB.$('c-VC').textContent = vc.toFixed(2) + ' V';
    LAB.$('c-I').textContent = Math.abs(I) < 1e-7 ? '0' : (Math.abs(I) * 1e6).toFixed(1) + ' μA' + (I < 0 ? ' (reversed)' : '');
    LAB.$('c-formula').innerHTML = '<span class="eq">Q = CV</span> when full = 10 μF × ' + V + ' V = <b>' + (CAP * V * 1e6).toFixed(0) + ' μC</b>' +
      '<br><span class="eq">C = Q/V<sub>C</sub></span> = ' + (vc > 0.05 ? (Q / vc * 1e6).toFixed(1) + ' μF at every moment' : '—') +
      '<br>time constant RC = ' + tau.toFixed(1) + ' s';
    var t, key;
    if (mode === 'off' && Q < 1e-7) { key = 'a'; t = 'A capacitor is two conductors separated by an insulator. Right now both plates are neutral. Press <b>Charge</b> to connect the battery.'; }
    else if (mode === 'charge' && vc < V * 0.97) { key = 'b'; t = 'The battery pulls electrons off the top plate and pushes the same number onto the bottom plate. The plates get <b>equal and opposite</b> charges +Q and −Q, and a voltage V<sub>C</sub> = Q/C builds up between them. As V<sub>C</sub> rises, the current gets smaller. No charge ever crosses the gap.'; }
    else if (mode === 'charge') { key = 'c'; t = 'Charging stops when V<sub>C</sub> equals the battery voltage: the current is now zero. The capacitor holds <b>Q = CV</b>. Double the battery voltage and it holds twice the charge: Q/V is a constant, the <b>capacitance</b> C, measured in farads (1 F = 1 C/V).'; }
    else if (mode === 'discharge' && Q > 1e-7) { key = 'd'; t = 'With the battery removed and the plates joined through the resistor, the extra electrons flow back from the bottom plate to the top plate. The current runs the <b>other way</b> and dies away as the charge falls.'; }
    else { key = 'e'; t = 'The capacitor is empty again. The total charge on the two plates was zero all along: charging only <b>separated</b> +Q and −Q.'; }
    if (key !== last) { LAB.$('c-explain').innerHTML = t; last = key; }
  }

  function frame(dt) {
    var tau = R * CAP;
    for (var k = 0; k < 4; k++) {
      var h = Math.min(dt, 0.05) / 4;
      if (mode === 'charge') I = (V - Q / CAP) / R;
      else if (mode === 'discharge') I = -Q / tau / 1;
      else I = 0;
      Q = Math.max(0, Q + I * h);
    }
    phase += I * 2e4 * Math.min(dt, 0.05);
    update();
    var ctx = st.ctx, w = st.w, ht = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, ht);
    var Lx = Math.max(60, w * 0.16), Rx = w - Math.max(60, w * 0.16), Ty = 70 * s + 14, By = ht - 54 * s - 14, my = (Ty + By) / 2;
    var gap = 26 * s, plateW = Math.min(120 * s, (Rx - Lx) * 0.4);
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.lineCap = 'round';
    // wires (with breaks for the battery, switch, resistor and capacitor)
    var swX = Lx + (Rx - Lx) * 0.28, resX = Lx + (Rx - Lx) * 0.62;
    ctx.beginPath();
    ctx.moveTo(Lx, my - 18); ctx.lineTo(Lx, Ty); ctx.lineTo(swX - 22, Ty);
    ctx.moveTo(swX + 22, Ty); ctx.lineTo(resX - 36 * s, Ty);
    ctx.moveTo(resX + 36 * s, Ty); ctx.lineTo(Rx, Ty); ctx.lineTo(Rx, my - gap / 2);
    ctx.moveTo(Rx, my + gap / 2); ctx.lineTo(Rx, By); ctx.lineTo(Lx, By); ctx.lineTo(Lx, my + 18);
    ctx.stroke();
    // battery (long plate = +, at the top) — replaced by a plain wire while discharging
    if (mode !== 'discharge') {
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Lx - 22, my - 10); ctx.lineTo(Lx + 22, my - 10); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Lx - 12, my + 10); ctx.lineTo(Lx + 12, my + 10); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Lx, my - 18); ctx.lineTo(Lx, my - 10); ctx.moveTo(Lx, my + 10); ctx.lineTo(Lx, my + 18); ctx.stroke();
      LAB.label(ctx, '+', Lx + 30, my - 14, { size: 14, weight: 800, color: C.pos });
      LAB.label(ctx, V + ' V', Lx - 36, my, { size: 12, weight: 800, color: C.oxford });
    } else {
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Lx, my - 18); ctx.lineTo(Lx, my + 18); ctx.stroke();
      LAB.label(ctx, 'battery removed', Lx + 8, my, { size: 11, align: 'left', color: C.muted });
    }
    // switch
    var closed = mode !== 'off';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(swX - 22, Ty, 3, 0, 7); ctx.arc(swX + 22, Ty, 3, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(swX - 22, Ty); ctx.lineTo(swX + 22, closed ? Ty : Ty - 22); ctx.stroke();
    LAB.label(ctx, 'switch', swX, Ty - 30, { size: 11 });
    // resistor
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(resX - 36 * s, Ty);
    for (var z = 0; z < 6; z++) ctx.lineTo(resX - 36 * s + (z + 0.5) * 12 * s, Ty + (z % 2 ? 8 : -8));
    ctx.lineTo(resX + 36 * s, Ty); ctx.stroke();
    LAB.label(ctx, 'R', resX, Ty - 20, { size: 12, weight: 800, color: C.oxford });
    // capacitor plates
    ctx.lineWidth = 6; ctx.strokeStyle = '#8a94a6';
    ctx.beginPath(); ctx.moveTo(Rx - plateW / 2, my - gap / 2); ctx.lineTo(Rx + plateW / 2, my - gap / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(Rx - plateW / 2, my + gap / 2); ctx.lineTo(Rx + plateW / 2, my + gap / 2); ctx.stroke();
    var n = Math.round(Q / (CAP * 12) * 10);
    for (var i = 0; i < n; i++) {
      var px = Rx - plateW / 2 + (i + 0.5) * plateW / Math.max(n, 1);
      LAB.charge(ctx, px, my - gap / 2 - 9, 1, 5); LAB.charge(ctx, px, my + gap / 2 + 9, -1, 5);
    }
    if (n) for (var f = 0; f < 3; f++) { var fx = Rx - plateW / 3 + f * plateW / 3; LAB.arrow(ctx, fx, my - gap / 2 + 3, 0, gap - 6, 'rgba(0,33,71,.35)', 1.5); }
    LAB.label(ctx, 'C', Rx + plateW / 2 + 16, my, { size: 12, weight: 800, color: C.oxford });
    LAB.pill(ctx, '+' + (Q * 1e6).toFixed(0) + ' μC', Rx, my - gap / 2 - 30, { bg: '#fff', color: C.pos, size: 11 });
    LAB.pill(ctx, '−' + (Q * 1e6).toFixed(0) + ' μC', Rx, my + gap / 2 + 30, { bg: '#fff', color: C.neg, size: 11 });
    // moving electrons in the wires (they move opposite to the conventional current)
    if (Math.abs(I) > 2e-7) {
      var path = [[Rx, my - gap / 2], [Rx, Ty], [Lx, Ty], [Lx, my - 18]], path2 = [[Lx, my + 18], [Lx, By], [Rx, By], [Rx, my + gap / 2]];
      [path, path2].forEach(function (pp) {
        var segs = [], tot = 0;
        for (var j = 0; j < pp.length - 1; j++) { var l = Math.hypot(pp[j + 1][0] - pp[j][0], pp[j + 1][1] - pp[j][1]); segs.push(l); tot += l; }
        for (var d = ((phase % 34) + 34) % 34; d < tot; d += 34) {
          var acc = 0, sgi = 0; while (sgi < segs.length - 1 && acc + segs[sgi] < d) { acc += segs[sgi]; sgi++; }
          var u = (d - acc) / segs[sgi], x = pp[sgi][0] + (pp[sgi + 1][0] - pp[sgi][0]) * u, y = pp[sgi][1] + (pp[sgi + 1][1] - pp[sgi][1]) * u;
          ctx.fillStyle = C.neg; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
        }
      });
    }
    LAB.label(ctx, 'blue dots: electrons in the wires', w / 2, ht - 14, { size: 11 });
  }

  LAB.register('charge', {
    init: function () {
      st = LAB.canvas(LAB.$('c-charge'), function (x) { st = x; });
      LAB.range('c-V', function (v) { return v + ' V'; }, function (v) { V = v; last = ''; });
      LAB.$('c-go').addEventListener('click', function () { mode = 'charge'; last = ''; });
      LAB.$('c-dis').addEventListener('click', function () { mode = 'discharge'; last = ''; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
