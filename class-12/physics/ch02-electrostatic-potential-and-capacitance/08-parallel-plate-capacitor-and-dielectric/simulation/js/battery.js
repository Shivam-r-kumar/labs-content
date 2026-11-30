/* Activity 3: fill the gap with a dielectric with the battery connected (V fixed) or disconnected
   (Q fixed). Compare C, Q, V and E before and after. */
(function () {
  var C = LAB.COLORS;
  var st, mode = 'on', K = 5, f = 0, A = 200, d = 4, V0 = 12;   // f = fraction of the gap filled (full thickness)

  function base() { var C0 = LAB.EPS0 * A * 1e-4 / (d * 1e-3); return { C: C0, Q: C0 * V0, V: V0, E: V0 / (d * 1e-3) }; }
  function now() {
    var b = base(), Cn = b.C * (1 - f + f * K);
    if (mode === 'on') return { C: Cn, Q: Cn * V0, V: V0, E: V0 / (d * 1e-3) };
    var Vn = b.Q / Cn;
    return { C: Cn, Q: b.Q, V: Vn, E: Vn / (d * 1e-3) };
  }

  function cell(a, b, fmt) {
    var r = b / a, tag = Math.abs(r - 1) < 0.005 ? '<span class="tag">same</span>' : '<span class="tag ' + (r > 1 ? 'pos' : 'neg') + '">× ' + r.toFixed(2) + '</span>';
    return '<td>' + fmt(a) + '</td><td>' + fmt(b) + ' ' + tag + '</td>';
  }

  function update() {
    var b = base(), n = now();
    LAB.$('bt-table').innerHTML = '<table><tr><th></th><th>Empty</th><th>Now</th></tr>' +
      '<tr><th>C</th>' + cell(b.C, n.C, LAB.fmtF) + '</tr>' +
      '<tr><th>Q</th>' + cell(b.Q, n.Q, LAB.fmtQ) + '</tr>' +
      '<tr><th>V</th>' + cell(b.V, n.V, function (x) { return (+x.toPrecision(3)) + ' V'; }) + '</tr>' +
      '<tr><th>E</th>' + cell(b.E, n.E, LAB.fmtE) + '</tr></table>';
    var t;
    if (f < 0.02) t = mode === 'on'
      ? 'The battery stays connected, so it holds the potential difference at <b>' + V0 + ' V</b> whatever happens. Slide the dielectric in and watch Q.'
      : 'The capacitor was charged to ' + V0 + ' V and then the battery was removed. Now the charge Q has nowhere to go: it stays <b>fixed</b>. Slide the dielectric in and watch V.';
    else if (mode === 'on') t = 'With the battery connected <b>V stays the same</b>. The dielectric raises C, so the battery pushes <b>more charge</b> onto the plates: Q = CV grows by the same factor as C' + (f > 0.98 ? ' (K = ' + K + ' times)' : '') + '. The field between the plates, E = V/d, is unchanged.';
    else t = 'With the battery removed <b>Q stays the same</b>. The dielectric raises C, so the potential difference <b>falls</b>: V = Q/C' + (f > 0.98 ? ' becomes V₀/K = ' + (+(V0 / K).toPrecision(3)) + ' V' : '') + '. The field E = V/d falls too, because the bound charges on the dielectric partly cancel the field of the free charges.';
    LAB.$('bt-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st), b = base(), n = now();
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 520, plateW = w * (narrow ? 0.6 : 0.5), gap = 140 * Math.max(0.7, s);
    var cx = narrow ? w * 0.42 : w * 0.44, cy = h * 0.48;
    var marks = LAB.clamp(Math.round(n.Q / b.Q * 6), 2, 18), lines = LAB.clamp(Math.round(plateW / 26 * n.E / b.E), 2, 22);
    var g = LAB.cap(ctx, { cx: cx, cy: cy, w: plateW, gap: gap, marks: marks, lines: lines, slab: { f: f, t: gap - 6, K: K, bound: Math.round(12 * (1 - 1 / K)) } });
    LAB.battery(ctx, { top: { x: g.x1 + 6, y: g.top - 4 }, bot: { x: g.x1 + 6, y: g.bot + 4 }, bx: Math.min(w - 36, g.x1 + 46 * s + 16), connected: mode === 'on', label: mode === 'on' ? V0 + ' V' : 'removed' });
    // voltmeter reading
    LAB.pill(ctx, 'V = ' + (+n.V.toPrecision(3)) + ' V', cx, g.top - 40, { size: 13 });
    LAB.pill(ctx, 'Q = ' + LAB.fmtQ(n.Q), cx, g.bot + 44, { bg: '#fff', color: C.oxford, size: 12.5 });
    LAB.label(ctx, mode === 'on' ? 'battery connected: V fixed' : 'battery removed: Q fixed', w / 2, h - 14, { size: narrow ? 10.5 : 12, color: C.oxford, weight: 700 });
  }

  LAB.register('battery', {
    init: function () {
      st = LAB.canvas(LAB.$('c-battery'), function (x) { st = x; });
      LAB.seg('bt-mode', function (v) { mode = v; update(); });
      LAB.seg('bt-K', function (v) { K = +v; update(); });
      LAB.range('bt-f', function (v) { return v + '%'; }, function (v) { f = v / 100; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
