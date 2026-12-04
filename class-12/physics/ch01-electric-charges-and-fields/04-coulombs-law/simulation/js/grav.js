/* Activity 3: electric vs gravitational force between two particles. Both follow 1/r², so their
   ratio does not depend on distance, and it is enormous. */
(function () {
  var E = 1.602e-19, G = 6.674e-11, ME = 9.109e-31, MP = 1.673e-27, MA = 6.645e-27;
  var PAIRS = {
    ep: { a: ['electron', -E, ME], b: ['proton', E, MP], r: -10.28 },
    pp: { a: ['proton', E, MP], b: ['proton', E, MP], r: -15 },
    ee: { a: ['electron', -E, ME], b: ['electron', -E, ME], r: -10 },
    aa: { a: ['alpha', 2 * E, MA], b: ['alpha', 2 * E, MA], r: -14 },
  };
  var st, s = 1, pair = PAIRS.ep, lr = -10.28;

  function vals() {
    var r = Math.pow(10, lr);
    var fe = LAB.K * pair.a[1] * pair.b[1] / (r * r), fg = G * pair.a[2] * pair.b[2] / (r * r);
    return { r: r, fe: fe, fg: fg, ratio: Math.abs(fe) / fg };
  }
  function rText(r, plain) {
    var sc = function (v) { return plain ? LAB.sci(v, 2, false) : LAB.sci(v, 2); };
    if (r < 1e-12) return sc(r) + ' m';
    if (r < 1e-9) return (r * 1e12).toFixed(0) + ' pm (' + sc(r) + ' m)';
    if (r < 1e-6) return (r * 1e9).toFixed(2) + ' nm';
    if (r < 1e-3) return (r * 1e6).toFixed(2) + ' μm';
    return (r * 1000).toFixed(1) + ' mm';
  }

  function update() {
    var v = vals();
    LAB.$('g-fe').innerHTML = LAB.sci(Math.abs(v.fe), 2) + ' N ' + (v.fe < 0 ? '(attract)' : '(repel)');
    LAB.$('g-fg').innerHTML = LAB.sci(v.fg, 2) + ' N (attract)';
    LAB.$('g-ratio').innerHTML = LAB.sci(v.ratio, 2);
    LAB.$('g-r-out').innerHTML = rText(v.r);
    LAB.$('g-explain').innerHTML = 'Both forces fall off as <b>1/r²</b>, so changing the distance changes both by the same factor and their <b>ratio stays at ' + LAB.sci(v.ratio, 1) + '</b>. ' +
      'Electric forces are so much stronger that gravity between particles is far too weak to matter in atoms. Gravity wins for planets only because big bodies have almost exactly equal numbers of + and − charges, so their electric forces cancel.';
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var v = vals(), cy = Math.max(56, h * 0.16);
    // the two particles (not to scale)
    var ax = w * 0.3, bx = w * 0.7;
    LAB.dashed(ctx, ax, cy, bx, cy);
    LAB.pill(ctx, 'r = ' + rText(v.r, true), w / 2, cy - 28, { bg: '#fff', color: '#002147', size: 12 });
    [[ax, pair.a], [bx, pair.b]].forEach(function (o) {
      LAB.chargeBall(ctx, o[0], cy, o[1][1], o[1][0] === 'electron' ? 13 : 19);
      LAB.label(ctx, o[1][0], o[0], cy + 30, { size: 12 });
    });
    // log bars
    var x0 = Math.min(150, w * 0.3), x1 = w - 30, lo = -60, hi = 0;
    var bx0 = function (lg) { return x0 + (LAB.clamp(lg, lo, hi) - lo) / (hi - lo) * (x1 - x0); };
    var top = cy + 70, bh = Math.max(22, 30 * s), gap = bh + 34;
    // axis
    ctx.strokeStyle = '#c9d3e1'; ctx.lineWidth = 1;
    for (var t = lo; t <= hi; t += 10) {
      var xx = bx0(t); ctx.beginPath(); ctx.moveTo(xx, top - 8); ctx.lineTo(xx, top + gap * 2); ctx.stroke();
      LAB.label(ctx, t === 0 ? '1 N' : '10' + String(t).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; }), xx, top + gap * 2 + 12, { size: 10.5 });
    }
    [['Electric', Math.abs(v.fe), LAB.COLORS.pos], ['Gravity', v.fg, '#2f8f5b']].forEach(function (b, i) {
      var y = top + i * gap, lg = Math.log10(b[1]);
      LAB.label(ctx, b[0], x0 - 10, y + bh / 2, { size: 12.5, align: 'right', color: '#002147', weight: 700 });
      ctx.fillStyle = b[2]; LAB.roundRect(ctx, x0, y, Math.max(4, bx0(lg) - x0), bh, 6); ctx.fill();
      LAB.label(ctx, LAB.sci(b[1], 1, false) + ' N', Math.min(bx0(lg) + 6, x1 - 70), y + bh / 2, { size: 12, align: 'left', color: '#002147', weight: 700 });
    });
    LAB.label(ctx, 'force on a log scale: each grid step is 10¹⁰ times bigger', w / 2, top + gap * 2 + 34, { size: 11.5 });
    var ry = Math.min(h - 26, top + gap * 2 + 70);
    LAB.pill(ctx, 'Electric force is ' + LAB.sci(v.ratio, 1, false) + ' times stronger', w / 2, ry, { bg: LAB.COLORS.oxford, size: 13 });
  }

  LAB.register('grav', {
    init: function () {
      st = LAB.canvas(LAB.$('c-grav'), function (x) { st = x; });
      var setR = LAB.range('g-r', null, function (v) { lr = v; update(); });
      LAB.$('g-pair').addEventListener('change', function (e) { pair = PAIRS[e.target.value]; setR(pair.r); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
