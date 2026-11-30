/* Activity 1: around a point charge V = kQ/r falls as 1/r, E = kQ/r² falls as 1/r². */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, Q = 4, r = 0.10, RMIN = 0.02, RMAX = 0.40, drag = false, lay = {};

  function uc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; }
  function Vof(rr) { return LAB.K * Q * 1e-6 / rr; }
  function Eof(rr) { return LAB.K * Q * 1e-6 / (rr * rr); }
  function xOf(rr) { return lay.x0 + (rr / RMAX) * (lay.x1 - lay.x0); }

  function update() {
    LAB.$('pt-r').textContent = (r * 100).toFixed(1) + ' cm';
    LAB.$('pt-V').innerHTML = (Q ? LAB.sci(Vof(r), 3, true) : '0') + ' V';
    LAB.$('pt-V').className = LAB.signClass(Q);
    LAB.$('pt-E').innerHTML = (Q ? LAB.sci(Math.abs(Eof(r)), 3, true) : '0') + ' N/C';
    var k = r / 0.10;
    LAB.$('pt-cmp').innerHTML = 'Compared with r = 10 cm, r is <b>' + (+k.toPrecision(3)) + '×</b>:<br>V is <b>' + (+(1 / k).toPrecision(3)) + '×</b> (1/r)<br>E is <b>' + (+(1 / (k * k)).toPrecision(3)) + '×</b> (1/r²)';
    var t = Q === 0 ? 'With Q = 0 there is no potential and no field anywhere.' :
      'Both V and E get weaker with distance, but at different rates. <b>V = kQ/r</b> falls as 1/r: double r and V halves. <b>E = kQ/r²</b> falls as 1/r²: double r and E drops to a quarter. ' +
      'V is a <b>scalar</b> that carries the sign of Q (' + (Q > 0 ? 'positive here' : 'negative here') + '), while E is a vector whose size is always positive and whose direction is ' + (Q > 0 ? 'away from' : 'towards') + ' the charge. V is taken as zero at infinity.';
    LAB.$('pt-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    lay.x0 = 46 * s + 10; lay.x1 = w - 28 * s; lay.y = Math.max(70, h * 0.24);
    // line and scale
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lay.x0, lay.y); ctx.lineTo(lay.x1, lay.y); ctx.stroke();
    var stepCm = w < 500 ? 10 : 5;
    for (var c = 0; c <= 40; c += stepCm) { var xx = xOf(c / 100); ctx.beginPath(); ctx.moveTo(xx, lay.y - 4); ctx.lineTo(xx, lay.y + 4); ctx.stroke(); LAB.label(ctx, c + '', xx, lay.y + 15, { size: 10.5 }); }
    LAB.label(ctx, 'r (cm)', lay.x1, lay.y + 30, { size: 11, align: 'right' });
    LAB.chargeBall(ctx, lay.x0, lay.y, Q, 18 * Math.max(0.8, s), Q === 0 ? '0' : (Q > 0 ? '+' : '−') + Math.abs(Q));
    // probe and field arrow
    var px = xOf(r);
    if (Q) {
      var len = LAB.clamp(18 * (Math.log10(Math.abs(Eof(r))) - 4) * s, 10, 90 * s);
      LAB.arrow(ctx, px, lay.y - 26, (Q > 0 ? 1 : -1) * len, 0, C.oxford, 3);
      LAB.label(ctx, 'E', px + (Q > 0 ? 1 : -1) * (len + 10), lay.y - 26, { size: 12, weight: 800, color: C.oxford });
    }
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, lay.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', px, lay.y + 1, { size: 10, weight: 800, color: C.oxford });
    // graph of V/V(10 cm) and E/E(10 cm)
    var gx = 52 * Math.max(0.8, s), gy = lay.y + 64, gw = w - gx - 26, gh = Math.max(110, h - gy - 50);
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 40, y0: 0, y1: 4, xl: 'r (cm)', yl: 'compared with the value at 10 cm', xt: [0, 10, 20, 30, 40], yt: [1, 2, 3, 4] });
    LAB.plot(ctx, g, function (x) { return x < 2 ? NaN : 10 / x; }, 0, 40, C.pos, 2.5, [gx, gy, gw, gh]);
    LAB.plot(ctx, g, function (x) { return x < 2 ? NaN : 100 / (x * x); }, 0, 40, C.neg, 2.5, [gx, gy, gw, gh]);
    var rc = r * 100;
    LAB.dashed(ctx, g.x(rc), gy, g.x(rc), gy + gh);
    [[10 / rc, C.pos], [100 / (rc * rc), C.neg]].forEach(function (p) {
      if (p[0] <= 4) { ctx.fillStyle = p[1]; ctx.beginPath(); ctx.arc(g.x(rc), g.y(p[0]), 5, 0, Math.PI * 2); ctx.fill(); }
    });
    LAB.label(ctx, '— V ∝ 1/r', gx + gw - 6, gy + 12, { size: 12, align: 'right', color: C.pos, weight: 700 });
    LAB.label(ctx, '— E ∝ 1/r²', gx + gw - 6, gy + 30, { size: 12, align: 'right', color: C.neg, weight: 700 });
  }

  LAB.register('point', {
    init: function () {
      var canvas = LAB.$('c-point');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { return Math.abs(p.x - xOf(r)) < 18 && Math.abs(p.y - lay.y) < 22; },
        down: function (p) { if (Math.abs(p.y - lay.y) > 30) return false; drag = true; this.move(p); },
        move: function (p) { r = LAB.clamp((p.x - lay.x0) / (lay.x1 - lay.x0) * RMAX, RMIN, RMAX); r = Math.round(r * 200) / 200 || RMIN; update(); },
        up: function () { drag = false; },
      });
      LAB.range('pt-Q', uc, function (v) { Q = v; update(); });
      LAB.$('pt-double').addEventListener('click', function () { r = Math.min(RMAX, r * 2); update(); });
      LAB.$('pt-reset').addEventListener('click', function () { r = 0.10; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
