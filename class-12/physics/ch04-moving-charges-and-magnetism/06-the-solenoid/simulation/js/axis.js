/* Activity 2: field along the axis of a solenoid of length L and radius R with n = 1000 turns per metre:
   B(x) = ½μ0nI [ (x + L/2)/√((x + L/2)² + R²) − (x − L/2)/√((x − L/2)² + R²) ].
   Nearly μ0nI inside, about half at the ends. The B–x graph shares the horizontal scale of the drawing. */
(function () {
  var C = LAB.COLORS, n = 1000;
  var st, s = 1, L = 0.20, R = 0.02, I = 2, x = 0.04;
  var cx = 0, cy = 0, ppm = 1, half = 1, xmax = 0.3, graphTop = 0, rMax = 60;

  function Bat(xx) {
    var a = xx + L / 2, b = xx - L / 2;
    return 0.5 * LAB.MU0 * n * I * (a / Math.sqrt(a * a + R * R) - b / Math.sqrt(b * b + R * R));
  }
  function cm(m) { return (+(m * 100).toFixed(1)) + ' cm'; }

  function update() {
    var B = Bat(x), Bi = LAB.MU0 * n * I, Bm = Bat(0), Be = Bat(L / 2), ax = Math.abs(x), pct = B / Bi * 100;
    LAB.$('a-x').innerHTML = (x < 0 ? '−' : '') + cm(ax);
    LAB.$('a-Bm').innerHTML = LAB.tesla(Bm) + ' <small>(' + (Bm / Bi * 100).toFixed(1) + '%)</small>';
    LAB.$('a-Be').innerHTML = LAB.tesla(Be) + ' <small>(' + (Be / Bi * 100).toFixed(1) + '%)</small>';
    LAB.$('a-B').innerHTML = LAB.tesla(B) + ' <small>(' + pct.toFixed(1) + '% of μ<sub>0</sub>nI)</small>';
    LAB.$('a-formula').innerHTML = 'Long solenoid: <span class="eq">B = μ<sub>0</sub>nI</span> = 4π × 10<sup>−7</sup> × 1000 × ' + I + ' = <b>' + LAB.sci(Bi, 2, true) + ' T</b>' +
      '<br>At an end of a long solenoid: <span class="eq">B ≈ ½μ<sub>0</sub>nI</span> = <b>' + LAB.sci(Bi / 2, 2, true) + ' T</b>' +
      '<br><small>The graph adds up the fields of all the turns exactly, for a solenoid of this length and radius.</small>';
    var t, ratio = L / R, dEnd = Math.abs(ax - L / 2);
    if (dEnd < Math.min(0.8 * R, L / 5)) t = 'P is <b>at an end</b>. All the turns are on one side, so you get only the field of "half" a solenoid: B is about <b>half</b> of μ<sub>0</sub>nI (here ' + pct.toFixed(0) + '%).';
    else if (ax < L / 2 - 2 * R) t = 'P is <b>well inside</b>. Turns on both sides add up to B ≈ <b>μ<sub>0</sub>nI</b> (here ' + pct.toFixed(1) + '%), and the graph is <b>flat</b>: the field inside a long solenoid is <b>uniform</b>.';
    else if (ax < L / 2) t = ax < 0.1 * L ? 'P is in the <b>middle</b> of the solenoid, where B is largest (' + pct.toFixed(0) + '% of μ<sub>0</sub>nI).' : 'P is inside but getting close to an end, where the field starts to drop.';
    else t = 'P is <b>outside</b>, beyond the end. B falls off quickly, and far away the solenoid\'s field is like that of a bar magnet.';
    if (ratio < 5) t += ' This solenoid is <b>short and fat</b> (L/R = ' + ratio.toFixed(1) + '), so even its middle has only ' + (Bm / Bi * 100).toFixed(0) + '% of μ<sub>0</sub>nI and the graph has no flat part. B = μ<sub>0</sub>nI is for a <b>long</b> solenoid.';
    else if (ratio >= 10) t += ' With L/R = ' + ratio.toFixed(0) + ' this is a long solenoid: compare the middle and the ends in the readout.';
    LAB.$('a-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h;
    s = LAB.scale(st);
    var topY = w < 600 ? 70 : 58, splitY = h * 0.52;
    cy = (topY + splitY) / 2;
    rMax = Math.max(26, (splitY - topY) / 2 - 10);
    half = (w - 62) / 2; cx = 44 + half;
    ppm = Math.min(half / (0.8 * L), rMax / R);
    xmax = half / ppm;
    graphTop = splitY + 30;
    if (Math.abs(x) > xmax) x = Math.sign(x) * Math.floor(xmax * 1000) / 1000;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h;
    layout();
    ctx.clearRect(0, 0, w, h);
    var Lp = L * ppm, Rp = R * ppm, ex = Math.max(3, Rp * 0.28), nd = LAB.clamp(Math.round(Lp / 7), 4, 80), B = Bat(x), Bi = LAB.MU0 * n * I, px = cx + x * ppm;
    // axis
    ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - half, cy); ctx.lineTo(cx + half - 6, cy); ctx.stroke();
    LAB.arrow(ctx, cx + half - 16, cy, 14, 0, 'rgba(0,33,71,.6)', 1.4);
    // back halves of the turns
    var xi = function (i) { return cx - Lp / 2 + (i + 0.5) * Lp / nd; };
    ctx.strokeStyle = 'rgba(220,20,60,.25)'; ctx.lineWidth = 1.2;
    for (var i = 0; i < nd; i++) { ctx.beginPath(); ctx.ellipse(xi(i), cy, ex, Rp, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke(); }
    // B arrow and probe
    var bl = 70 * s * B / Bi;
    if (bl > 5) LAB.arrow(ctx, px, cy, bl, 0, LAB.BCOL, 4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, cy, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(px, cy, 2.4, 0, Math.PI * 2); ctx.fill();
    // front halves
    ctx.strokeStyle = C.pos; ctx.lineWidth = 1.8;
    for (i = 0; i < nd; i++) { ctx.beginPath(); ctx.ellipse(xi(i), cy, ex, Rp, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
    LAB.pill(ctx, 'P:  B = ' + LAB.tesla(B), LAB.clamp(px, 70, w - 70), Math.max(cy - Rp - 24, w < 600 ? 84 : 72), { bg: '#fff', color: C.oxford, size: 12 });
    LAB.label(ctx, 'L = ' + cm(L) + ', R = ' + cm(R), cx, cy + Rp + 13, { size: 11.5, color: C.oxford });
    // B–x graph
    var unitBig = Bi >= 0.9995e-3, fac = unitBig ? 1e3 : 1e6, ymax = LAB.niceMax(Bi * fac * 1.15), xmc = xmax * 100;
    var stepC = [2, 5, 10, 20, 25, 50].filter(function (v) { return xmc / v <= 3.2; })[0] || 50, xt = [];
    for (var v = -Math.floor(xmc / stepC) * stepC; v <= xmc + 1e-9; v += stepC) xt.push(Math.round(v));
    var gy = graphTop, gh = Math.max(60, h - gy - 42), gx = cx - half, gw = 2 * half;
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: -xmc, x1: xmc, y0: 0, y1: ymax, xl: 'x (cm)', yl: 'B (' + (unitBig ? 'mT' : 'μT') + ')', xt: xt, yt: [0, ymax / 2, ymax].map(function (t) { return +t.toPrecision(3); }) });
    [[1, 'μ₀nI'], [0.5, '½μ₀nI']].forEach(function (q) {
      var yy = g.y(Bi * q[0] * fac);
      LAB.dashed(ctx, gx, yy, gx + gw, yy, 'rgba(220,20,60,.45)', 1.2);
      LAB.label(ctx, q[1], gx + gw - 4, yy - 8, { size: 10.5, align: 'right', color: C.pos });
    });
    [-1, 1].forEach(function (sg) { LAB.dashed(ctx, g.x(sg * L * 50), gy, g.x(sg * L * 50), gy + gh, 'rgba(0,33,71,.22)', 1); });
    LAB.plot(ctx, g, function (xc) { return Bat(xc / 100) * fac; }, -xmc, xmc, LAB.BCOL, 2.6, [gx, gy, gw, gh]);
    var gpy = g.y(B * fac);
    LAB.dashed(ctx, px, cy + Rp + 22, px, gpy, 'rgba(0,33,71,.3)', 1.2);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, gpy, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  function setX(p) { x = LAB.clamp(Math.round((p.x - cx) / ppm * 1000) / 1000, -xmax, xmax); update(); }

  LAB.register('axis', {
    init: function () {
      var canvas = LAB.$('c-axis');
      st = LAB.canvas(canvas, function (z) { st = z; layout(); });
      LAB.drag(canvas, {
        hover: function (p) { return p.y > 50; },
        down: function (p) { if (p.y < 44 && p.x < 330) return false; setX(p); },
        move: setX,
      });
      LAB.range('a-L', function (v) { return v + ' cm'; }, function (v) { L = v / 100; update(); });
      LAB.range('a-R', function (v) { return v + ' cm'; }, function (v) { R = v / 100; update(); });
      LAB.range('a-I', function (v) { return v + ' A'; }, function (v) { I = v; update(); });
      LAB.$('a-mid').addEventListener('click', function () { x = 0; update(); });
      LAB.$('a-end').addEventListener('click', function () { x = L / 2; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
