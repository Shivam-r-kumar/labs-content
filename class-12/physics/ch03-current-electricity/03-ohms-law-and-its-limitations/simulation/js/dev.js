/* Activity 2: non-ohmic devices. I–V characteristic of a resistor, a filament lamp, a silicon diode and
   a GaAs device, with a movable operating point, the chord from the origin (slope 1/R) and a sweep. */
(function () {
  var C = LAB.COLORS, M = OHM.models;
  var st, s = 1, dev = 'res', V = 3, chord = true, sweep = null, pts = [], setV = null, peak = 0, valley = 0;
  var YR = { res: [-0.6, 0.6], lamp: [-0.6, 0.6], diode: [-5, 45], gaas: [-40, 40] };   // A, or mA when model.mA
  var VDEF = { res: 3, lamp: 3, diode: 0.65, gaas: 3 };
  (function () { // negative-resistance region of the GaAs curve
    var last = 0, f = M.gaas.I;
    for (var v = 0.01; v < 9; v += 0.01) { var d = f(v + 0.005) - f(v - 0.005); if (last > 0 && d <= 0) peak = v; if (last < 0 && d >= 0) valley = v; last = d; }
  })();

  function cur(v) { return M[dev].I(v); }
  function slope(v) { var hh = (M[dev].vmax - M[dev].vmin) * 1e-4; return (cur(v + hh) - cur(v - hh)) / (2 * hh); }

  function setDevice(d) {
    dev = d; pts = []; sweep = null; LAB.$('d-sweep').disabled = false;
    var el = LAB.$('d-V'), m = M[d];
    el.min = m.vmin; el.max = m.vmax; el.step = d === 'diode' ? 0.01 : 0.05;
    setV(VDEF[d]);
  }

  function update() {
    var m = M[dev], I = cur(V), sl = slope(V), R = V / I;
    LAB.$('d-I').innerHTML = OHM.fmtI(I, m.mA);
    LAB.$('d-slope').innerHTML = (sl < 0 ? '<span class="pos">negative</span> ' : 'positive ') + (m.mA ? (sl * 1000).toFixed(1) + ' mA/V' : sl.toFixed(3) + ' A/V').replace('-', '−');
    LAB.$('d-R').innerHTML = Math.abs(V) < 1e-6 ? '–' : OHM.fmtR(R);
    var f = '<span class="eq">R = V/I</span>';
    if (Math.abs(V) < 1e-6) f += ': no voltage, no current.';
    else f += ' = ' + V.toFixed(2) + ' V ÷ ' + OHM.fmtI(I, m.mA) + ' = <b>' + OHM.fmtR(R) + '</b>';
    if (dev === 'lamp') f += '<br>Cold filament: 1.5 Ω · at 6 V: 12 Ω';
    if (dev === 'gaas') f += '<br>Negative-resistance region: ' + peak.toFixed(1) + ' V to ' + valley.toFixed(1) + ' V';
    LAB.$('d-formula').innerHTML = f;
    var a = Math.abs(V), t;
    if (dev === 'res') t = 'A straight line through the origin: V/I = <b>10 Ω at every voltage</b>, and reversing V simply reverses I. The resistor obeys <b>Ohm\'s law</b>. The dashed chord lies right on the graph everywhere.';
    else if (dev === 'lamp') t = (a < 1.5 ? 'At low voltage the filament stays cool and its resistance is small (V/I ≈ ' + OHM.fmtR(R) + ').' : 'The current heats the filament until it glows. Hot tungsten has a much larger resistance, so V/I has risen to ' + OHM.fmtR(R) + '.') +
      ' The graph <b>bends over</b>: doubling V does not double I. This is the first limitation: <b>V is not proportional to I</b> when the conductor heats up. (Reversing V gives the same shape, flipped.)';
    else if (dev === 'diode') t = V < 0 ? 'Reverse voltage: almost <b>no current</b> flows (about 10<sup>−14</sup> A), so V/I is enormous. Forward, the same size of voltage would drive a large current. This is the second limitation: the relation <b>depends on the sign of V</b>; the diode conducts one way only.'
      : V < 0.55 ? 'Forward, but below about 0.6 V hardly any current flows yet. Keep increasing V.'
      : 'Above about 0.6 V the current rises <b>very steeply</b>: a few hundredths of a volt more gives many times the current. V/I is far from constant, and reversing V gives almost no current at all.';
    else {
      if (a < peak) t = 'At first the current rises with the voltage, but already not in a straight line.';
      else if (a <= valley) t = 'In the shaded region, <b>increasing V makes I smaller</b>: the slope of the graph is negative (<b>negative resistance</b>).';
      else t = 'Past the dip, the current rises again.';
      t += ' Because the curve goes up, down and up again, one current value (for example 20 mA) happens at <b>three different voltages</b>. This is the third limitation: the relation between V and I is <b>not unique</b>.';
    }
    LAB.$('d-explain').innerHTML = t;
  }

  function frame(dt) {
    var m = M[dev];
    if (sweep) {
      sweep.t += dt;
      var f = Math.min(1, sweep.t / 4), v = m.vmin + (m.vmax - m.vmin) * f;
      if (f >= sweep.next / 40) { pts.push(v); sweep.next++; }
      setV(+v.toFixed(3));
      if (f >= 1) { sweep = null; LAB.$('d-sweep').disabled = false; }
    }
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w >= 640, dx, dy, gx, gy, gw, gh;
    if (wide) { dx = Math.max(90, w * 0.15); dy = h * 0.42; gx = w * 0.3 + 56; gy = 84; gw = w - gx - 28; gh = Math.min(h - 84 - 56, 380); }
    else { dx = w * 0.3; dy = 106; gx = 50; gy = 196; gw = w - 50 - 26; gh = Math.max(80, h - gy - 42); }
    var k = LAB.clamp(s, 0.75, 1.1), I = cur(V), sc = m.mA ? 1000 : 1, yr = YR[dev];
    // device
    OHM.draw(ctx, dev, dx, dy, k, { V: V, I: I, P: Math.abs(V * I) });
    var px = wide ? dx : w * 0.72, py = wide ? dy + 62 * k : dy - 14;
    LAB.pill(ctx, 'V = ' + V.toFixed(2) + ' V', px, py, { size: 12, bg: '#fff', color: C.oxford });
    LAB.pill(ctx, 'I = ' + OHM.plain(OHM.fmtI(I, m.mA)), px, py + 30, { size: 12 });
    if (dev === 'lamp') {
      var P = Math.abs(V * I), glow = P < 0.15 ? 'filament cold' : P < 0.8 ? 'dull red glow' : P < 2 ? 'orange glow' : 'white hot';
      LAB.label(ctx, glow + ' (' + P.toFixed(2) + ' W)', px, py + 56, { size: 11, color: C.oxford });
    }
    if (dev === 'diode') LAB.label(ctx, I > 0.002 ? 'conducting' : V < 0 ? 'blocking' : 'not yet conducting', px, py + 56, { size: 11, color: I > 0.002 ? C.pos : C.oxford, weight: 700 });
    // graph
    var box = [gx, gy, gw, gh];
    var g = OHM.axes(ctx, box, m.vmin, m.vmax, yr[0], yr[1], 'V (volt)', m.mA ? 'I (mA)' : 'I (A)');
    if (dev === 'gaas') {
      ctx.fillStyle = 'rgba(220,20,60,.08)';
      ctx.fillRect(g.x(peak), gy, g.x(valley) - g.x(peak), gh); ctx.fillRect(g.x(-valley), gy, g.x(-peak) - g.x(-valley), gh);
      LAB.label(ctx, 'negative R', (g.x(peak) + g.x(valley)) / 2, gy + gh - 10, { size: 10.5, color: C.pos, weight: 700 });
      LAB.dashed(ctx, gx, g.y(20), gx + gw, g.y(20), 'rgba(0,33,71,.3)', 1.2);
      LAB.label(ctx, '20 mA', gx + 4, g.y(20) - 9, { size: 10, align: 'left', color: C.oxford });
    }
    ctx.save(); ctx.setLineDash([3, 4]);
    LAB.plot(ctx, g, function (v) { return cur(v) * sc; }, m.vmin, m.vmax, 'rgba(0,33,71,.3)', 2, box);
    ctx.restore();
    ctx.fillStyle = C.pos;
    pts.forEach(function (v) { var y = LAB.clamp(cur(v) * sc, yr[0], yr[1]); ctx.beginPath(); ctx.arc(g.x(v), g.y(y), 3.5, 0, 7); ctx.fill(); });
    var lo = Math.min(0, V), hi = Math.max(0, V);
    if (hi - lo > 1e-6) LAB.plot(ctx, g, function (v) { return cur(v) * sc; }, lo, hi, C.oxford, 3, box);
    if (chord && Math.abs(V) > 1e-3) {
      ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
      LAB.dashed(ctx, g.x(0), g.y(0), g.x(V), g.y(I * sc), C.pos, 2); ctx.restore();
    }
    var yp = LAB.clamp(I * sc, yr[0], yr[1]);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x(V), g.y(yp), 6.5, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, M[dev].name, gx + gw - 6, gy + 10, { size: 11.5, align: 'right', color: C.oxford, weight: 800 });
  }

  LAB.register('dev', {
    init: function () {
      var canvas = LAB.$('c-dev');
      st = LAB.canvas(canvas, function (x) { st = x; });
      setV = LAB.range('d-V', function (v) { return v.toFixed(2) + ' V'; }, function (v) { V = v; update(); });
      LAB.seg('d-dev', setDevice);
      LAB.$('d-chord').addEventListener('change', function (e) { chord = e.target.checked; });
      LAB.$('d-sweep').addEventListener('click', function () { pts = []; sweep = { t: 0, next: 0 }; LAB.$('d-sweep').disabled = true; });
      setDevice('res');
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
