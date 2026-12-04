/* Activity 2: record Q at several voltages for 2, 5 and 10 μF capacitors. Q ∝ V: straight lines
   through the origin with slope C = Q/V. */
(function () {
  var C = LAB.COLORS, COL = { 2: '#1f74d6', 5: '#DC143C', 10: '#002147' };
  var st, s = 1, cap = 5, V = 6, pts = [];

  function update() {
    var el = LAB.$('q-table');
    if (!pts.length) { el.className = 'sub'; el.innerHTML = 'Record Q at a few different voltages.'; }
    else {
      el.className = 'formula';
      el.innerHTML = '<table><tr><th>C</th><th>V (V)</th><th>Q (μC)</th><th>Q/V (μF)</th></tr>' + pts.slice(-8).map(function (p) {
        return '<tr><td>' + p.c + ' μF</td><td>' + p.v + '</td><td>' + (p.c * p.v).toFixed(1) + '</td><td>' + (p.v ? p.c.toFixed(1) : '—') + '</td></tr>';
      }).join('') + '</table>';
    }
    var caps = {}; pts.forEach(function (p) { caps[p.c] = (caps[p.c] || 0) + 1; });
    var nc = Object.keys(caps).length, enough = Object.keys(caps).some(function (k) { return caps[k] >= 3; });
    var t = 'A capacitor connected to a voltage V stores a charge Q on its plates (+Q on one, −Q on the other). ';
    if (!pts.length) t += 'Record Q at a few voltages for this capacitor.';
    else if (!enough) t += 'Record a few more points: what shape does the graph make?';
    else t += 'The points lie on a <b>straight line through the origin</b>: Q ∝ V. The ratio Q/V is the same at every voltage. That constant is the <b>capacitance</b>, C = Q/V, the slope of the line.' +
      (nc >= 2 ? ' A capacitor with a bigger C has a <b>steeper</b> line: it stores more charge at the same voltage.' : ' Now try another capacitor.') +
      ' One farad is huge (1 C at 1 V), so real capacitors are measured in μF (10<sup>−6</sup> F) and pF (10<sup>−12</sup> F).';
    LAB.$('q-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var bx = 64, by = w < 480 ? 74 : 64 * s + 12, bw = w - bx - 34, bh = h - by - 70;
    var g = LAB.graph(ctx, bx, by, bw, bh, { x0: 0, x1: 12, y0: 0, y1: 130, xl: 'V (volts)', yl: 'Q (μC)', xt: [0, 3, 6, 9, 12], yt: [0, 30, 60, 90, 120] });
    // lines for capacitors that have points
    var caps = {}; pts.forEach(function (p) { caps[p.c] = 1; });
    Object.keys(caps).forEach(function (c) {
      c = +c;
      LAB.plot(ctx, g, function (v) { return c * v; }, 0, 12, COL[c], 1.6, [bx, by, bw, bh]);
      var lv = Math.min(12, 120 / c);
      LAB.label(ctx, 'C = ' + c + ' μF', g.x(lv) - 6, g.y(c * lv) - 12, { size: 11.5, align: 'right', color: COL[c], weight: 800 });
    });
    pts.forEach(function (p) { ctx.fillStyle = COL[p.c]; ctx.beginPath(); ctx.arc(g.x(p.v), g.y(p.c * p.v), 5.5, 0, 7); ctx.fill(); });
    // live reading
    var lx = g.x(V), ly = g.y(cap * V);
    LAB.dashed(ctx, lx, ly, lx, by + bh); LAB.dashed(ctx, bx, ly, lx, ly);
    ctx.strokeStyle = COL[cap]; ctx.lineWidth = 2.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx, ly, 7, 0, 7); ctx.fill(); ctx.stroke();
    LAB.pill(ctx, 'Q = ' + (cap * V).toFixed(1) + ' μC', Math.min(lx + 12, w - 120), Math.max(ly - 18, by + 10), { align: 'left', size: 12 });
  }

  LAB.register('qv', {
    init: function () {
      st = LAB.canvas(LAB.$('c-qv'), function (x) { st = x; });
      LAB.seg('q-C', function (v) { cap = +v; });
      LAB.range('q-V', function (v) { return v + ' V'; }, function (v) { V = v; });
      LAB.$('q-rec').addEventListener('click', function () {
        if (!pts.some(function (p) { return p.c === cap && p.v === V; })) pts.push({ c: cap, v: V });
        update();
      });
      LAB.$('q-clear').addEventListener('click', function () { pts = []; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
