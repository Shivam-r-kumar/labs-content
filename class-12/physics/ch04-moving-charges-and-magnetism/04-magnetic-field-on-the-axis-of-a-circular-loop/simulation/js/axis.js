/* Activity 1: field on the axis of a circular loop, B = μ0NIR² / 2(R² + x²)^3/2.
   A probe P slides along the axis; the B–x graph underneath uses the same horizontal scale.
   The current runs so that B on the axis points to the right (+x). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I = 5, R = 0.10, N = 1, x = 0.15, showDB = false;
  var cx = 0, cy = 0, ppm = 1, half = 1, xmax = 0.5, graphTop = 0;

  function Bat(xx) { return LAB.MU0 * N * I * R * R / (2 * Math.pow(R * R + xx * xx, 1.5)); }
  function B0() { return LAB.MU0 * N * I / (2 * R); }
  function cm(m) { return (+(m * 100).toFixed(1)) + ' cm'; }

  function update() {
    var B = Bat(x), b0 = B0(), ratio = B / b0, ax = Math.abs(x) / R;
    LAB.$('x-x').innerHTML = cm(x) + ' <small>(x/R = ' + (x / R).toFixed(2) + ')</small>';
    LAB.$('x-B0').innerHTML = LAB.tesla(b0);
    LAB.$('x-dir').innerHTML = '→ along the axis';
    LAB.$('x-B').innerHTML = LAB.tesla(B) + ' <small>(' + (ratio * 100).toFixed(1) + '% of B<sub>0</sub>)</small>';
    LAB.$('x-formula').innerHTML =
      '<span class="eq">B = μ<sub>0</sub>NIR<sup>2</sup> / 2(R<sup>2</sup> + x<sup>2</sup>)<sup>3/2</sup></span><br>= (4π × 10<sup>−7</sup> × ' + N + ' × ' + I + ' × ' + R.toFixed(2) + '<sup>2</sup>) / (2 × (' +
      R.toFixed(2) + '<sup>2</sup> + ' + Math.abs(x).toFixed(3) + '<sup>2</sup>)<sup>3/2</sup>)<br>= <b>' + LAB.sci(B, 2, true) + ' T</b>' +
      '<br>At the centre (x = 0): <span class="eq">B<sub>0</sub> = μ<sub>0</sub>NI/2R</span> = <b>' + LAB.sci(b0, 2, true) + ' T</b>';
    var t;
    if (ax < 0.06) t = 'P is at the <b>centre</b> of the loop. Every element dl is the same distance R away and at right angles to the line joining it to P, so all the contributions dB point the same way, along the axis. This gives the <b>largest</b> field on the axis: <b>B<sub>0</sub> = μ<sub>0</sub>NI/2R</b>.';
    else if (ax < 1.6) t = 'Away from the centre each element dl is further from P, and its dB is tilted away from the axis. The sideways parts from <b>opposite elements cancel</b>; only the parts <b>along the axis add up</b>. That is why B is always along the axis.' +
      (Math.abs(ax - 1) < 0.04 ? ' Right now x = R, and B has fallen to 1/(2√2) ≈ <b>35%</b> of B<sub>0</sub>.' : ' At x = R the field is 1/(2√2) ≈ 35% of B<sub>0</sub>; try it.');
    else if (ax < 3) t = 'B falls quickly as P moves away. At x = 2R the field is only 1/(5√5) ≈ <b>9%</b> of B<sub>0</sub>; here it is <b>' + (ratio * 100).toFixed(1) + '%</b>.';
    else t = 'Far from the loop (x ≫ R), (R<sup>2</sup> + x<sup>2</sup>)<sup>3/2</sup> ≈ x<sup>3</sup>, so <b>B ≈ μ<sub>0</sub>NIR<sup>2</sup>/2x<sup>3</sup></b>: it falls as 1/x<sup>3</sup>, like the field on the axis of a small bar magnet. Seen from far away, a current loop is a <b>magnetic dipole</b>.';
    if (x < -0.004) t += ' Notice that on this side B <b>still points to the right</b>: the graph is symmetric, B(−x) = B(x).';
    if (showDB && ax >= 0.06) t += ' The two dB arrows at P come from the elements at the top and bottom of the loop: their up-and-down parts cancel, their axial parts add.';
    LAB.$('x-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h;
    s = LAB.scale(st);
    var topY = w < 600 ? 70 : 58, splitY = h * 0.56;
    cy = (topY + splitY) / 2;
    var rMax = Math.max(30, (splitY - topY) / 2 - 8);
    ppm = rMax / 0.20;
    half = (w - 62) / 2; cx = 44 + half;
    xmax = half / ppm;
    graphTop = splitY + 30;
    if (Math.abs(x) > xmax) x = Math.sign(x) * Math.floor(xmax * 200) / 200;
  }

  function loopArcs(ctx, Rpx, ex, front) {
    var k = Math.min(N, 6), gap = 3;
    for (var i = 0; i < k; i++) {
      var ox = (i - (k - 1) / 2) * gap;
      ctx.save();
      ctx.strokeStyle = front ? C.pos : (k > 1 ? 'rgba(220,20,60,.22)' : 'rgba(220,20,60,.38)'); ctx.lineWidth = front ? 3.2 : (k > 1 ? 1.6 : 2.4);
      if (!front && k === 1) ctx.setLineDash([7, 6]);
      ctx.beginPath();
      if (front) ctx.ellipse(cx + ox, cy, ex, Rpx, 0, -Math.PI / 2, Math.PI / 2);
      else ctx.ellipse(cx + ox, cy, ex, Rpx, 0, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke(); ctx.restore();
    }
    if (front) {
      // current arrows along the front arc (current runs downwards there)
      [-0.75, 0.75].forEach(function (th) {
        var px = cx + ex * Math.cos(th), py = cy + Rpx * Math.sin(th);
        var tx = -ex * Math.sin(th), ty = Rpx * Math.cos(th), m = Math.hypot(tx, ty);
        LAB.arrow(ctx, px - tx / m * 10, py - ty / m * 10, tx / m * 20, ty / m * 20, C.pos, 3);
      });
      LAB.label(ctx, 'I', cx + ex * Math.cos(-0.75) + 14, cy + Rpx * Math.sin(-0.75) - 4, { size: 14, weight: 800, color: C.pos, align: 'left' });
    }
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h;
    layout();
    ctx.clearRect(0, 0, w, h);
    var Rpx = R * ppm, ex = Rpx * 0.36, B = Bat(x), b0 = B0(), px = cx + x * ppm;
    // axis
    ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - half, cy); ctx.lineTo(cx + half - 6, cy); ctx.stroke();
    LAB.arrow(ctx, cx + half - 16, cy, 14, 0, 'rgba(0,33,71,.6)', 1.4);
    LAB.label(ctx, 'axis (x)', cx + half - 4, cy - 12, { size: 11, align: 'right' });
    loopArcs(ctx, Rpx, ex, false);
    // radius
    LAB.dashed(ctx, cx, cy, cx, cy - Rpx, 'rgba(0,33,71,.45)', 1.3);
    LAB.label(ctx, 'R = ' + cm(R), cx - ex - 10, cy - Rpx * 0.55, { size: 11.5, align: 'right', color: C.oxford });
    // dB from two opposite elements
    if (showDB) {
      var r2 = R * R + x * x, rl = Math.sqrt(r2), f = R * R / r2, L0 = 92 * s;
      LAB.dashed(ctx, cx, cy - Rpx, px, cy, 'rgba(0,33,71,.4)', 1.2);
      LAB.dashed(ctx, cx, cy + Rpx, px, cy, 'rgba(0,33,71,.4)', 1.2);
      LAB.arrow(ctx, cx - 12, cy - Rpx - 9, 24, 0, C.oxford, 2.2);
      LAB.label(ctx, 'dl', cx + 18, cy - Rpx - 12, { size: 11.5, weight: 700, color: C.oxford, align: 'left' });
      LAB.arrow(ctx, cx + 12, cy + Rpx + 9, -24, 0, C.oxford, 2.2);
      LAB.label(ctx, 'dl', cx - 18, cy + Rpx + 12, { size: 11.5, weight: 700, color: C.oxford, align: 'right' });
      var ux = R / rl * L0 * f, uy = x / rl * L0 * f;
      LAB.dashed(ctx, px + ux, cy - uy, px + ux, cy + uy, 'rgba(31,116,214,.6)', 1.3);
      LAB.arrow(ctx, px, cy, ux, -uy, 'rgba(31,116,214,.75)', 2.4);
      LAB.arrow(ctx, px, cy, ux, uy, 'rgba(31,116,214,.75)', 2.4);
      if (Math.abs(uy) > 12) {
        LAB.label(ctx, 'dB', px + ux + 6, cy - uy - 6, { size: 11.5, weight: 700, color: LAB.BCOL, align: 'left' });
        LAB.label(ctx, 'dB', px + ux + 6, cy + uy + 6, { size: 11.5, weight: 700, color: LAB.BCOL, align: 'left' });
      }
    }
    // B arrow at P and the probe
    var bl = Math.max(0, 74 * s * B / b0);
    if (bl > 5) LAB.arrow(ctx, px, cy, bl, 0, LAB.BCOL, 4);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(px, cy, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    loopArcs(ctx, Rpx, ex, true);
    var pillY = Math.max(cy - Rpx - 26, w < 600 ? 84 : 72);
    if (Math.abs(px - cx) < ex + 60) pillY = cy + Rpx * 0.55 + 6;
    LAB.pill(ctx, 'P:  B = ' + LAB.tesla(B), LAB.clamp(px, 70, w - 70), pillY, { bg: '#fff', color: C.oxford, size: 12 });
    if (N > 1) LAB.label(ctx, 'N = ' + N + ' turns', cx + ex + 12, cy + Rpx - 6, { size: 11.5, color: C.oxford, align: 'left' });
    // B–x graph, same x scale as the axis above
    var unitBig = b0 >= 0.9995e-3, fac = unitBig ? 1e3 : 1e6, uname = unitBig ? 'mT' : 'μT';
    var ymax = LAB.niceMax(b0 * fac * 1.12), xmc = xmax * 100;
    var stepC = [5, 10, 20, 25, 50, 100].filter(function (v) { return xmc / v <= 3.2; })[0] || 100, xt = [];
    for (var v = -Math.floor(xmc / stepC) * stepC; v <= xmc + 1e-9; v += stepC) xt.push(Math.round(v));
    var gy = graphTop, gh = Math.max(60, h - gy - 42), gx = cx - half, gw = 2 * half;
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: -xmc, x1: xmc, y0: 0, y1: ymax, xl: 'x (cm)', yl: 'B (' + uname + ')', xt: xt, yt: [0, ymax / 2, ymax].map(function (t) { return +t.toPrecision(3); }) });
    LAB.dashed(ctx, g.x(0), gy, g.x(0), gy + gh, 'rgba(220,20,60,.35)', 1.2);
    LAB.plot(ctx, g, function (xc) { return Bat(xc / 100) * fac; }, -xmc, xmc, LAB.BCOL, 2.6, [gx, gy, gw, gh]);
    var gpy = g.y(B * fac);
    LAB.dashed(ctx, px, cy + 12, px, gpy, 'rgba(0,33,71,.3)', 1.2);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, gpy, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (w > 420) LAB.label(ctx, 'B₀ = ' + LAB.tesla(b0), g.x(0) + 10, g.y(b0 * fac) - 2, { size: 11, align: 'left', color: C.oxford });
  }

  function setX(p) {
    x = LAB.clamp(Math.round((p.x - cx) / ppm * 200) / 200, -xmax, xmax);
    update();
  }

  LAB.register('axis', {
    init: function () {
      var canvas = LAB.$('c-axis');
      st = LAB.canvas(canvas, function (z) { st = z; layout(); });
      LAB.drag(canvas, {
        hover: function (p) { return p.y > 50; },
        down: function (p) { if (p.y < 44 && p.x < 330) return false; setX(p); },
        move: setX,
      });
      LAB.range('x-I', function (v) { return v + ' A'; }, function (v) { I = v; update(); });
      LAB.range('x-R', function (v) { return v + ' cm'; }, function (v) { R = v / 100; update(); });
      LAB.range('x-N', function (v) { return v === 1 ? '1 turn' : v + ' turns'; }, function (v) { N = v; update(); });
      LAB.$('x-dB').addEventListener('change', function (e) { showDB = e.target.checked; update(); });
      LAB.$('x-c').addEventListener('click', function () { x = 0; update(); });
      LAB.$('x-r').addEventListener('click', function () { x = Math.min(R, xmax); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
