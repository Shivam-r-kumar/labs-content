/* Activity 2: current sensitivity φ/I = NAB/k and voltage sensitivity φ/V = NAB/(kG).
   Two dials: one carries a test current of 50 μA, the other has a test voltage of 2 mV across it.
   With the same wire, G grows in proportion to N, so more turns raise φ/I but leave φ/V unchanged. */
(function () {
  var C = LAB.COLORS, IT = 50e-6, VT = 2e-3, MAXD = 50, RPT = 0.5;
  var st, s = 1, N = 100, A = 2e-4, B = 0.2, k = 8e-7, grow = true, rows = [], d1 = { v: 0, w: 0 }, d2 = { v: 0, w: 0 };

  function G() { return grow ? RPT * N : 50; }
  function CS() { return N * A * B / k; }             // rad per ampere
  function VS() { return CS() / G(); }                // rad per volt
  function deg(r) { return r * 180 / Math.PI; }

  function table() {
    var el = LAB.$('s-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record, then double N and record again.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>N</th><th>G (Ω)</th><th>φ/I (°/μA)</th><th>φ/V (°/mV)</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + r.N + '</td><td>' + r.G + '</td><td>' + r.cs.toFixed(3) + '</td><td>' + r.vs.toFixed(2) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var cs = CS(), vs = VS();
    LAB.$('s-G').textContent = G() + ' Ω';
    LAB.$('s-CS').innerHTML = (+cs.toPrecision(3)) + ' rad/A <small>(' + deg(cs * 1e-6).toFixed(3) + '°/μA)</small>';
    LAB.$('s-VS').innerHTML = (+vs.toPrecision(3)) + ' rad/V <small>(' + deg(vs * 1e-3).toFixed(2) + '°/mV)</small>';
    LAB.$('s-formula').innerHTML = '<span class="eq">φ/I = NAB/k</span> = ' + N + ' × ' + (A * 1e4).toFixed(1) + ' × 10<sup>−4</sup> × ' + B.toFixed(2) + ' / ' + (k * 1e7).toFixed(1) + ' × 10<sup>−7</sup> = <b>' + (+cs.toPrecision(3)) + ' rad/A</b>' +
      '<br><span class="eq">φ/V = NAB/(kG)</span> = ' + (+cs.toPrecision(3)) + ' / ' + G() + ' = <b>' + (+vs.toPrecision(3)) + ' rad/V</b>';
    var t = 'A more <b>sensitive</b> galvanometer gives a bigger deflection for the same current. <b>φ/I = NAB/k</b>: more turns, a bigger coil, a stronger magnet or a weaker spring all help. ';
    var byN = {}; rows.forEach(function (r) { byN[r.N] = r; });
    var Ns = Object.keys(byN).map(Number).sort(function (a, b) { return a - b; });
    if (Ns.length >= 2 && grow) {
      var a = byN[Ns[0]], b = byN[Ns[Ns.length - 1]];
      t += 'Your table: going from ' + a.N + ' to ' + b.N + ' turns multiplies the current sensitivity by <b>' + (b.cs / a.cs).toFixed(2) + '</b>, but the voltage sensitivity by only <b>' + (b.vs / a.vs).toFixed(2) + '</b>, because G grew in the same ratio. ';
    }
    t += grow ? 'Adding turns of the same wire also adds <b>resistance</b>: G = ' + G() + ' Ω. Since <b>φ/V = (φ/I)/G</b>, more turns do <b>not</b> raise the voltage sensitivity.'
      : 'Here G is held at 50 Ω (as if a thicker wire were used), so more turns raise both sensitivities.';
    if (deg(cs * IT) > MAXD) t += ' The 50 μA dial is now <b>off scale</b>: a very sensitive meter can only measure tiny currents.';
    LAB.$('s-explain').innerHTML = t;
  }

  function ticks() { var o = []; for (var d = -MAXD; d <= MAXD; d += 10) o.push({ deg: d, text: d % 20 === 0 ? String(d) : '' }); return o; }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var top = w < 600 ? 72 : 56, side = w >= 560;
    GV.follow(d1, deg(CS() * IT), dt); GV.follow(d2, deg(VS() * VT), dt);
    ctx.clearRect(0, 0, w, h);
    var R, p1, p2;
    if (side) { R = Math.min(w * 0.2, (h - top) * 0.42); p1 = { x: w * 0.27, y: top + R * 1.25 + (h - top - R * 1.6) / 2 }; p2 = { x: w * 0.73, y: p1.y }; }
    else { R = Math.min(w * 0.36, (h - top - 30) * 0.3); p1 = { x: w / 2, y: top + R * 1.22 }; p2 = { x: w / 2, y: top + R * 1.22 + R * 1.62 }; }
    var r1 = deg(CS() * IT), r2 = deg(VS() * VT);
    GV.dial(ctx, p1.x, p1.y, R, { deg: d1.v, max: MAXD, ticks: ticks(), title: 'test current I = 50 μA', reading: (r1 > MAXD ? '>' + MAXD : r1.toFixed(1)) + '°' });
    GV.dial(ctx, p2.x, p2.y, R, { deg: d2.v, max: MAXD, ticks: ticks(), title: 'test voltage V = 2 mV', reading: (r2 > MAXD ? '>' + MAXD : r2.toFixed(1)) + '°' });
    LAB.label(ctx, 'N = ' + N + ' · A = ' + (A * 1e4).toFixed(1) + ' cm² · B = ' + B.toFixed(2) + ' T · k = ' + (k * 1e7).toFixed(1) + ' × 10⁻⁷ N m/rad · G = ' + G() + ' Ω', w / 2, h - 14, { size: 11, color: C.oxford });
  }

  LAB.register('sens', {
    init: function () {
      st = LAB.canvas(LAB.$('c-sens'), function (x) { st = x; });
      LAB.range('s-N', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('s-A', function (v) { return v.toFixed(1) + ' cm²'; }, function (v) { A = v * 1e-4; update(); });
      LAB.range('s-B', function (v) { return v.toFixed(2) + ' T'; }, function (v) { B = v; update(); });
      LAB.range('s-k', function (v) { return v.toFixed(1) + ' × 10<sup>−7</sup> N m/rad'; }, function (v) { k = v * 1e-7; update(); });
      LAB.$('s-grow').addEventListener('change', function (e) { grow = e.target.checked; rows = []; table(); update(); });
      LAB.$('s-rec').addEventListener('click', function () { rows.push({ N: N, G: G(), cs: deg(CS() * 1e-6), vs: deg(VS() * 1e-3) }); table(); update(); });
      LAB.$('s-clear').addEventListener('click', function () { rows = []; table(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
