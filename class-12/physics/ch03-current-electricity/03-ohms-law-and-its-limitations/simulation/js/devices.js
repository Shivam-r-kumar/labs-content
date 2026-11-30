/* Shared I–V models and drawings for this lab (used by dev.js and lim.js). Currents in amperes.
   - resistor 10 Ω, copper coil 4 Ω: ohmic
   - filament lamp: R rises from 1.5 Ω (cold) to 12 Ω at 6 V as it heats (6 V, 0.5 A lamp)
   - silicon diode: I = I_s (e^{V/V_T} − 1), I_s = 10⁻¹⁴ A, V_T = 25.85 mV
   - LED: same law with I_s = 10⁻¹⁸ A and ideality 2 (turns on near 1.8 V)
   - GaAs (Gunn-type) device: N-shaped curve with a negative-resistance region, odd in V
   - NTC thermistor: R falls from 100 Ω as it warms */
(function () {
  var VT = 0.02585, OHM = (window.OHM = {});
  function lampR(V) { return 1.5 + 10.5 * Math.pow(Math.min(1, Math.abs(V) / 6), 0.6); }
  function gaas(V) { var a = Math.abs(V), f = 20 * a * Math.exp(-a * a / 9) + 0.05 * a * a * a; return (V < 0 ? -1 : 1) * f / 1000; }
  OHM.models = {
    res: { name: 'Resistor (10 Ω)', I: function (V) { return V / 10; }, vmin: -6, vmax: 6, mA: false },
    lamp: { name: 'Filament lamp', I: function (V) { return V / lampR(V); }, vmin: -6, vmax: 6, mA: false },
    diode: { name: 'Silicon diode', I: function (V) { return 1e-14 * (Math.exp(V / VT) - 1); }, vmin: -1, vmax: 0.75, mA: true },
    gaas: { name: 'GaAs device', I: gaas, vmin: -9, vmax: 9, mA: true },
    coil: { name: 'Copper coil (4 Ω)', I: function (V) { return V / 4; }, vmin: -6, vmax: 6, mA: false },
    led: { name: 'Light-emitting diode', I: function (V) { return 1e-18 * (Math.exp(V / (2 * VT)) - 1); }, vmin: -2, vmax: 2, mA: true },
    ntc: { name: 'NTC thermistor', I: function (V) { return V * (1 + 0.15 * V * V) / 100; }, vmin: -6, vmax: 6, mA: false },
  };
  OHM.lampR = lampR;

  /** Current as text, in A or mA. Tiny reverse currents are shown in scientific notation. */
  OHM.fmtI = function (I, mA) {
    var a = Math.abs(I);
    if (a < 1e-6 && a > 0) return (I < 0 ? '−' : '') + LAB.sci(a, 1, true) + ' A';
    if (mA) return (I < 0 ? '−' : '') + (a * 1000).toFixed(a * 1000 < 10 ? 2 : 1) + ' mA';
    return (I < 0 ? '−' : '') + a.toFixed(3) + ' A';
  };
  /** HTML from fmtI/fmtR as canvas text: <sup>…</sup> becomes superscript characters. */
  OHM.plain = function (html) {
    var SUP = { '−': '⁻', '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return html.replace(/<sup>(.*?)<\/sup>/g, function (m, e) { return e.split('').map(function (c) { return SUP[c] || c; }).join(''); }).replace(/ × /g, '×').replace(/<[^>]+>/g, '');
  };
  OHM.fmtR = function (R) {
    if (!isFinite(R)) return '–';
    var a = Math.abs(R);
    if (a >= 1e6) return LAB.sci(a, 1, true) + ' Ω';
    if (a >= 1000) return (a / 1000).toFixed(2) + ' kΩ';
    return a.toFixed(a < 10 ? 2 : 1) + ' Ω';
  };
  OHM.nice = function (v) {
    var e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e;
    var steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (m <= steps[i] + 1e-9) return steps[i] * e;
    return 10 * e;
  };
  OHM.tick = function (v) { return (Math.abs(v) < 1e-9 ? 0 : +v.toPrecision(3)).toString().replace('-', '−'); };

  /** I–V axes through the origin. Returns the LAB.graph mapper. */
  OHM.axes = function (ctx, box, x0, x1, y0, y1, xl, yl) {
    var xt = [x0, x0 / 2, 0, x1 / 2, x1].filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (x0 >= 0) xt = [0, x1 / 2, x1];
    var g = LAB.graph(ctx, box[0], box[1], box[2], box[3], { x0: x0, x1: x1, y0: y0, y1: y1, xl: xl, yl: yl, xt: [], yt: [] });
    xt.forEach(function (t) { LAB.label(ctx, OHM.tick(t), g.x(t), box[1] + box[3] + 11, { size: 10.5 }); });
    var yt = Math.abs(y0 + y1) < 1e-9 ? [y0, y0 / 2, 0, y1 / 2, y1] : [y0, 0, y1 / 2, y1];
    yt.forEach(function (t) {
      ctx.save(); ctx.strokeStyle = '#e8edf4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(box[0], g.y(t)); ctx.lineTo(box[0] + box[2], g.y(t)); ctx.stroke(); ctx.restore();
      LAB.label(ctx, OHM.tick(t), box[0] - 6, g.y(t), { size: 10.5, align: 'right' });
    });
    ctx.save(); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(box[0], g.y(0)); ctx.lineTo(box[0] + box[2], g.y(0)); ctx.stroke(); ctx.restore();
    if (x0 < 0) {
      ctx.save(); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(g.x(0), box[1]); ctx.lineTo(g.x(0), box[1] + box[3]); ctx.stroke(); ctx.restore();
    }
    return g;
  };

  /** Small picture of a device centred at (x, y). st: { V, I, P } */
  OHM.draw = function (ctx, kind, x, y, k, st) {
    var C = LAB.COLORS;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var Lw = 46 * k;
    ctx.beginPath(); ctx.moveTo(x - Lw * 1.4, y); ctx.lineTo(x - Lw * 0.6, y); ctx.moveTo(x + Lw * 0.6, y); ctx.lineTo(x + Lw * 1.4, y); ctx.stroke();
    if (kind === 'res' || kind === 'coil') {
      ctx.beginPath(); ctx.moveTo(x - Lw * 0.6, y);
      for (var i = 0; i < 6; i++) ctx.lineTo(x - Lw * 0.6 + (i + 0.5) * Lw * 0.2, y + (i % 2 ? 9 : -9) * k);
      ctx.lineTo(x + Lw * 0.6, y); ctx.stroke();
    } else if (kind === 'lamp') {
      var p = Math.min(1, (st.P || 0) / 3), r = 22 * k;
      if (p > 0.02) {
        var g = ctx.createRadialGradient(x, y, 2, x, y, r * 3);
        g.addColorStop(0, 'rgba(255,' + Math.round(150 + 80 * p) + ',' + Math.round(40 + 120 * p) + ',' + (0.35 + 0.6 * p) + ')'); g.addColorStop(1, 'rgba(255,194,14,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
      ctx.strokeStyle = p > 0.05 ? 'rgb(255,' + Math.round(120 + 100 * p) + ',20)' : C.oxford; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - Lw * 0.6, y); ctx.lineTo(x - r * 0.5, y);
      for (var j = 0; j < 5; j++) ctx.lineTo(x - r * 0.5 + (j + 0.5) * r * 0.2, y + (j % 2 ? 5 : -5) * k);
      ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x + Lw * 0.6, y); ctx.stroke();
    } else if (kind === 'diode' || kind === 'led') {
      var on = (st.I || 0) > 0.002, s = 16 * k;
      ctx.beginPath(); ctx.moveTo(x - Lw * 0.6, y); ctx.lineTo(x - s, y); ctx.moveTo(x + s, y); ctx.lineTo(x + Lw * 0.6, y); ctx.stroke();
      ctx.fillStyle = on ? C.pos : '#fff';
      ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x - s, y + s); ctx.lineTo(x + s * 0.8, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * 0.8, y - s); ctx.lineTo(x + s * 0.8, y + s); ctx.stroke();
      if (kind === 'led' && on) { LAB.arrow(ctx, x + 4, y - s - 4, 12, -12, C.pos, 2); LAB.arrow(ctx, x + 14, y - s, 12, -12, C.pos, 2); }
    } else if (kind === 'gaas') {
      ctx.fillStyle = '#e8edf5'; LAB.roundRect(ctx, x - Lw * 0.6, y - 16 * k, Lw * 1.2, 32 * k, 6); ctx.fill(); ctx.stroke();
      LAB.label(ctx, 'GaAs', x, y, { size: 12, weight: 800, color: C.oxford });
    } else if (kind === 'ntc') {
      ctx.strokeRect(x - Lw * 0.6, y - 9 * k, Lw * 1.2, 18 * k);
      ctx.beginPath(); ctx.moveTo(x - Lw * 0.7, y + 18 * k); ctx.lineTo(x - Lw * 0.4, y + 18 * k); ctx.lineTo(x + Lw * 0.6, y - 18 * k); ctx.stroke();
    } else { // mystery box
      ctx.fillStyle = C.oxford; LAB.roundRect(ctx, x - Lw * 0.6, y - 22 * k, Lw * 1.2, 44 * k, 8); ctx.fill();
      ctx.restore();
      LAB.label(ctx, '?', x, y + 1, { size: 24 * k, weight: 800, color: C.yellow });
      return;
    }
    ctx.restore();
  };
})();
