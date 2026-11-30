/* Activity 1: the force on a test charge is the vector sum of the forces from each source charge. */
(function () {
  var V = LAB.V, SUB = ['₁', '₂', '₃'];
  var st, s = 1, view, tip = false, drag = null;
  var src = [{ x: -0.14, y: 0.04, q: 3 }, { x: 0.14, y: 0.04, q: -2 }, { x: 0, y: 0.17, q: 0 }];
  var test = { x: 0.0, y: -0.1, q: 1 };
  var setters = [];
  var PRESETS = {
    two: { q: [3, -2, 0], p: [[-0.14, 0.04], [0.14, 0.04], [0, 0.17]], t: [0, -0.1] },
    tri: { q: [2, 2, 2], p: [[0, -0.15], [-0.13, 0.075], [0.13, 0.075]], t: [0, 0] },
    line: { q: [2, 2, 0], p: [[-0.18, 0], [0.18, 0], [0, 0.17]], t: [0, 0] },
    sq: { q: [2, 2, 2], p: [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12]], t: [0.12, 0.12] },
  };
  var preset = 'two';

  function forces() { return src.map(function (c) { return c.q ? V.force(c, test) : { x: 0, y: 0, mag: 0, r: 0 }; }); }

  function update() {
    var fs = forces(), net = V.add(fs), nm = V.mag(net);
    LAB.$('n-list').innerHTML = fs.map(function (f, i) {
      return '<div class="row"><span><i class="legend-dot" style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + V.COLORS[i] + ';margin-right:6px"></i>F' + SUB[i] + ' from q' + SUB[i] + '</span><b>' + (src[i].q ? V.N(f.mag) : 'off') + '</b></div>';
    }).join('');
    LAB.$('n-net').innerHTML = nm < 1e-4 ? '0 N (balanced)' : V.N(nm) + ' at ' + V.angle(net).toFixed(0) + '°';
    var active = src.filter(function (c) { return c.q; }).length, t;
    if (!active) t = 'All source charges are zero, so q₀ feels no force.';
    else if (nm < 1e-3 * Math.max.apply(null, fs.map(function (f) { return f.mag; }).concat([1e-9])))
      t = 'The forces <b>cancel exactly</b>: by symmetry each push is balanced by the others, so the net force is zero even though every single force is large. Drag q₀ a little and the balance is lost.';
    else t = 'Each source charge pushes or pulls q₀ <b>as if the others were not there</b> (Coulomb\'s law for each pair). The net force is the <b>vector sum</b> F = F₁ + F₂' + (active > 2 ? ' + F₃' : '') + '. Add the arrows tip to tail and the last tip ends at the net force.';
    if (preset === 'sq' && nm > 1e-3) t += ' At the corner of a square, the two near charges push along the sides and the far one along the diagonal, so the net force points along the diagonal.';
    LAB.$('n-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx; s = LAB.scale(st); view = V.view(st, 0.6);
    ctx.clearRect(0, 0, st.w, st.h);
    // 10 cm scale bar
    var sx = 18, sy = st.h - 20;
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + view.ppm * 0.1, sy); ctx.stroke();
    LAB.label(ctx, '10 cm', sx + view.ppm * 0.05, sy - 10, { size: 11 });
    var T = view.px(test), fs = forces();
    src.forEach(function (c, i) {
      if (!c.q) return;
      var P = view.px(c);
      LAB.dashed(ctx, P.x, P.y, T.x, T.y, 'rgba(0,33,71,.15)', 1);
      LAB.chargeBall(ctx, P.x, P.y, c.q, 20 * Math.max(0.8, s), (c.q > 0 ? '+' : '−') + Math.abs(c.q));
      LAB.label(ctx, 'q' + SUB[i], P.x, P.y - 30 * Math.max(0.8, s), { size: 12, color: V.COLORS[i], weight: 800 });
    });
    // one linear scale for every arrow, so adding them tip to tail lands exactly on the net force
    var net = V.add(fs), nm = V.mag(net);
    var biggest = Math.max(nm, Math.max.apply(null, fs.map(function (f) { return f.mag; })));
    var k = biggest > 0 ? 130 * s / biggest : 0;
    var ox = T.x, oy = T.y;
    fs.forEach(function (f, i) {
      if (!f.mag) return;
      var dx = f.x * k, dy = f.y * k;
      if (tip) { LAB.arrow(ctx, ox, oy, dx, dy, V.COLORS[i], 3); ox += dx; oy += dy; }
      else { LAB.arrow(ctx, T.x, T.y, dx, dy, V.COLORS[i], 3); LAB.label(ctx, 'F' + SUB[i], T.x + dx * 1.12 + 6, T.y + dy * 1.12 - 6, { size: 12, color: V.COLORS[i], weight: 800 }); }
    });
    if (nm > 1e-4 && nm * k > 3) {
      LAB.arrow(ctx, T.x, T.y, net.x * k, net.y * k, LAB.COLORS.oxford, 5);
      LAB.pill(ctx, 'F net', T.x + net.x * k, T.y + net.y * k - 16, { size: 11.5 });
    }
    // test charge
    ctx.save(); ctx.shadowColor = 'rgba(0,33,71,.4)'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(T.x, T.y, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'q₀', T.x, T.y + 1, { size: 12, weight: 800, color: '#002147' });
    LAB.label(ctx, tip ? 'forces drawn tip to tail, to scale' : 'all arrows drawn to the same scale', st.w - 12, st.h - 20, { size: 11, align: 'right' });
  }

  function hit(p) {
    var T = view.px(test);
    if (Math.hypot(p.x - T.x, p.y - T.y) < 24) return 'test';
    for (var i = 0; i < 3; i++) { if (!src[i].q) continue; var P = view.px(src[i]); if (Math.hypot(p.x - P.x, p.y - P.y) < 26) return i; }
    return null;
  }
  function apply(name) {
    var P = PRESETS[name]; preset = name;
    P.q.forEach(function (q, i) { src[i].x = P.p[i][0]; src[i].y = P.p[i][1]; setters[i](q); });
    test.x = P.t[0]; test.y = P.t[1]; update();
  }

  LAB.register('net', {
    init: function () {
      var canvas = LAB.$('c-net');
      st = LAB.canvas(canvas, function (x) { st = x; view = V.view(st, 0.6); });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) !== null; },
        down: function (p) { drag = hit(p); if (drag === null) return false; },
        move: function (p) {
          var m = view.m(p), lim = { x: st.w / 2 / view.ppm - 0.02, y: st.h / 2 / view.ppm - 0.02 };
          var o = drag === 'test' ? test : src[drag];
          o.x = LAB.clamp(m.x, -lim.x, lim.x); o.y = LAB.clamp(m.y, -lim.y, lim.y); preset = null; update();
        },
        up: function () { drag = null; },
      });
      for (var i = 0; i < 3; i++) (function (i) { setters[i] = LAB.range('n-q' + i, V.uc, function (v) { src[i].q = v; update(); }); })(i);
      document.querySelectorAll('#n-presets [data-p]').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.p); }); });
      LAB.$('n-tip').addEventListener('change', function (e) { tip = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
