/* Activity 3: in a system of three charges each one feels the vector sum of the other two.
   The pair forces come in equal and opposite pairs, so the three net forces always add to zero. */
(function () {
  var V = LAB.V, NAMES = ['A', 'B', 'C'];
  var st, s = 1, view, pairs = false, drag = -1;
  var q = [{ x: -0.15, y: 0.08, q: 2 }, { x: 0.15, y: 0.08, q: -3 }, { x: 0, y: -0.13, q: 1 }];

  function nets() {
    return q.map(function (c, i) {
      var parts = q.map(function (o, j) { return i === j || !o.q || !c.q ? { x: 0, y: 0, mag: 0 } : V.force(o, c); });
      var n = V.add(parts); n.parts = parts; return n;
    });
  }

  function update() {
    var ns = nets(), sum = V.add(ns);
    LAB.$('s-list').innerHTML = ns.map(function (n, i) {
      return '<div class="row"><span>On ' + NAMES[i] + ' (' + V.uc(q[i].q) + ')</span><b>' + V.N(V.mag(n)) + '</b></div>';
    }).join('');
    LAB.$('s-sum').innerHTML = V.mag(sum) < 1e-6 ? '0 N' : V.N(V.mag(sum));
    LAB.$('s-explain').innerHTML = 'Each charge feels two forces, one from each of the others, and its net force is their <b>vector sum</b>. ' +
      'Every pair pushes (or pulls) its two charges with <b>equal and opposite</b> forces, so when you add up all three net forces they <b>cancel to zero</b>. ' +
      'Internal forces cannot move a system as a whole. Turn on the pair forces to see the matching pairs.';
  }

  function frame() {
    var ctx = st.ctx; s = LAB.scale(st); view = V.view(st, 0.6);
    ctx.clearRect(0, 0, st.w, st.h);
    var ns = nets(), P = q.map(function (c) { return view.px(c); });
    var biggest = Math.max.apply(null, ns.map(function (n) { return Math.max(V.mag(n), Math.max.apply(null, n.parts.map(function (p) { return p.mag; }))); }).concat([1e-9]));
    var k = 110 * s / biggest;
    // lines joining the charges
    for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (q[i].q && q[j].q) LAB.dashed(ctx, P[i].x, P[i].y, P[j].x, P[j].y, 'rgba(0,33,71,.15)', 1);
    ns.forEach(function (n, i) {
      if (!q[i].q) return;
      if (pairs) n.parts.forEach(function (f, j) { if (f.mag) LAB.arrow(ctx, P[i].x, P[i].y, f.x * k, f.y * k, V.COLORS[j], 2.5); });
      if (V.mag(n) * k > 3) LAB.arrow(ctx, P[i].x, P[i].y, n.x * k, n.y * k, LAB.COLORS.oxford, 4.5);
    });
    q.forEach(function (c, i) {
      LAB.chargeBall(ctx, P[i].x, P[i].y, c.q, 20 * Math.max(0.8, s), c.q ? (c.q > 0 ? '+' : '−') + Math.abs(c.q) : '0');
      LAB.label(ctx, NAMES[i], P[i].x, P[i].y - 30 * Math.max(0.8, s), { size: 13, weight: 800, color: V.COLORS[i] });
    });
    LAB.label(ctx, pairs ? 'thin arrows: force from each other charge (coloured by its source) · thick: net force' : 'thick arrow: net force on each charge (all to the same scale)', st.w / 2, st.h - 16, { size: 11.5 });
  }

  function hit(p) { for (var i = 0; i < 3; i++) { var P = view.px(q[i]); if (Math.hypot(p.x - P.x, p.y - P.y) < 26) return i; } return -1; }

  LAB.register('system', {
    init: function () {
      var canvas = LAB.$('c-system');
      st = LAB.canvas(canvas, function (x) { st = x; view = V.view(st, 0.6); });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) >= 0; },
        down: function (p) { drag = hit(p); if (drag < 0) return false; },
        move: function (p) {
          var m = view.m(p), lx = st.w / 2 / view.ppm - 0.02, ly = st.h / 2 / view.ppm - 0.03;
          q[drag].x = LAB.clamp(m.x, -lx, lx); q[drag].y = LAB.clamp(m.y, -ly, ly); update();
        },
        up: function () { drag = -1; },
      });
      for (var i = 0; i < 3; i++) (function (i) { LAB.range('s-q' + i, V.uc, function (v) { q[i].q = v; update(); }); })(i);
      LAB.$('s-pairs').addEventListener('change', function (e) { pairs = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
