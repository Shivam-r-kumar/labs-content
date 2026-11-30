/* Activity 2: size of the force, F/L = μ0 I1 I2 / 2πd. Side view of two long wires with the field
   of each wire at the other (⊗ / ⊙), force arrows, a graph of F/L against d and a table of readings. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I1 = 10, I2 = 10, d = 0.05, way = 1, rows = [];

  function F(dd) { return 2e-7 * I1 * I2 / dd; }
  function N(v) { return LAB.sci(v, 2, true) + ' N/m'; }

  function table() {
    var el = LAB.$('s-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record readings at different separations.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>d (cm)</th><th>I₁, I₂ (A)</th><th>F/L (N/m)</th><th>F/L × d (N)</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + (r.d * 100) + '</td><td>' + r.I1 + ', ' + r.I2 + '</td><td>' + LAB.sci(r.F, 2, true) + '</td><td>' + LAB.sci(r.F * r.d, 2, true) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var f = F(d), B1 = 2e-7 * I1 / d, mg = f / 9.8 * 1e6, att = way > 0;
    LAB.$('s-B1').innerHTML = LAB.tesla(B1);
    LAB.$('s-F1').innerHTML = N(f) + ' <small>' + (att ? '→' : '←') + '</small>';
    LAB.$('s-F2').innerHTML = N(f) + ' <small>' + (att ? '←' : '→') + '</small>';
    LAB.$('s-formula').innerHTML = '<span class="eq">B<sub>1</sub> = μ<sub>0</sub>I<sub>1</sub>/2πd</span>, &nbsp;<span class="eq">F = I<sub>2</sub>L B<sub>1</sub></span><br><span class="eq">F/L = μ<sub>0</sub>I<sub>1</sub>I<sub>2</sub>/2πd</span><br>= (4π × 10<sup>−7</sup> × ' + I1 + ' × ' + I2 + ') / (2π × ' + d.toFixed(3) + ')<br>= <b>' + LAB.sci(f, 2, true) + ' N/m</b>';
    var t = 'Wire 2 sits in the field of wire 1, B<sub>1</sub> = μ<sub>0</sub>I<sub>1</sub>/2πd, at right angles to it, so a length L of wire 2 feels F = I<sub>2</sub>LB<sub>1</sub>. That gives <b>F/L = μ<sub>0</sub>I<sub>1</sub>I<sub>2</sub>/2πd</b>: proportional to <b>each current</b> and to <b>1/d</b>. ';
    if (I1 !== I2) t += 'Even though I<sub>1</sub> ≠ I<sub>2</sub>, the two wires feel <b>equal and opposite</b> forces (Newton\'s third law): the formula has the product I<sub>1</sub>I<sub>2</sub>. ';
    t += 'These forces are small: ' + LAB.sci(f, 2, true) + ' N on each metre is about the weight of <b>' + (mg >= 10 ? mg.toFixed(0) : (+mg.toPrecision(2))) + ' mg</b>.';
    if (rows.length >= 2) {
      var a = rows[rows.length - 2], b = rows[rows.length - 1];
      if (a.I1 === b.I1 && a.I2 === b.I2 && a.d !== b.d) t += ' In your last two readings only d changed and <b>F/L × d stayed the same</b> (' + LAB.sci(b.F * b.d, 2, true) + ' N): so F ∝ 1/d. Halve d and the force doubles.';
      else if (a.d === b.d && a.I1 * a.I2 !== b.I1 * b.I2) t += ' In your last two readings d stayed the same and I<sub>1</sub>I<sub>2</sub> changed × ' + (+(b.I1 * b.I2 / (a.I1 * a.I2)).toFixed(2)) + ', and so did F/L.';
    }
    LAB.$('s-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w >= 600, reg, box;
    if (wide) { reg = { x0: 20, x1: w * 0.46, y0: 66, y1: h - 30 }; box = [w * 0.46 + 56, Math.max(80, h * 0.2), w * 0.54 - 82, Math.min(220, h * 0.48)]; }
    else { reg = { x0: 10, x1: w - 10, y0: 70, y1: h * 0.56 }; box = [48, h * 0.56 + 34, w - 66, Math.max(70, h * 0.44 - 76)]; }
    var rcx = (reg.x0 + reg.x1) / 2, ppm = (reg.x1 - reg.x0 - 70) / 0.20, sep = d * ppm, wx1 = rcx - sep / 2, wx2 = rcx + sep / 2;
    var top = reg.y0 + 30, bot = reg.y1 - 10, f = F(d), att = way > 0;
    // wires with current arrows
    [[wx1, 1], [wx2, way]].forEach(function (wv) {
      ctx.strokeStyle = C.pos; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wv[0], top); ctx.lineTo(wv[0], bot); ctx.stroke();
      LAB.arrow(ctx, wv[0], (top + bot) / 2 + wv[1] * 14, 0, -wv[1] * 28, C.pos, 3);
    });
    LAB.label(ctx, 'I₁', wx1 - 8, top + 8, { size: 13, weight: 800, color: C.pos, align: 'right' });
    LAB.label(ctx, 'I₂', wx2 + 8, top + 8, { size: 13, weight: 800, color: C.pos, align: 'left' });
    // field of each wire at the other: wire 1 (current up) gives ⊗ at wire 2; wire 2 gives ⊙ (up) or ⊗ (down) at wire 1
    var ys = [top + (bot - top) * 0.2, bot - (bot - top) * 0.2], r = 6;
    function sym(x, y, out) {
      ctx.strokeStyle = ctx.fillStyle = LAB.BCOL; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      if (out) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x - 3.5, y - 3.5); ctx.lineTo(x + 3.5, y + 3.5); ctx.moveTo(x + 3.5, y - 3.5); ctx.lineTo(x - 3.5, y + 3.5); ctx.stroke(); }
    }
    ys.forEach(function (y) { sym(wx2 + 14, y, false); sym(wx1 - 14, y, way > 0); });
    LAB.label(ctx, 'B₁', wx2 + 24, ys[0], { size: 11.5, weight: 800, color: LAB.BCOL, align: 'left' });
    LAB.label(ctx, 'B₂', wx1 - 24, ys[0], { size: 11.5, weight: 800, color: LAB.BCOL, align: 'right' });
    // forces (length on a square-root scale so small and large forces both show)
    var fl = LAB.clamp(10 + 80 * s * Math.sqrt(f / 8e-3), 10, Math.max(14, reg.x1 - reg.x0) * 0.3), dir2 = att ? -1 : 1;
    if (att) fl = Math.max(6, Math.min(fl, sep / 2 - 12));
    [0.38, 0.62].forEach(function (k) {
      var y = top + (bot - top) * k;
      LAB.arrow(ctx, wx2 + dir2 * 5, y, dir2 * fl, 0, C.oxford, 3);
      LAB.arrow(ctx, wx1 - dir2 * 5, y, -dir2 * fl, 0, C.oxford, 3);
    });
    LAB.dashed(ctx, wx1, bot - 2, wx2, bot - 2, 'rgba(0,33,71,.5)', 1.3);
    LAB.label(ctx, 'd = ' + (d * 100) + ' cm', rcx, bot + 12, { size: 11.5, color: C.oxford });
    LAB.pill(ctx, 'F/L = ' + LAB.sci(f, 2, false) + ' N/m', rcx, reg.y0 + 8 + (wide ? 0 : 6), { size: 12 });
    // graph of F/L against d, in μN/m
    var ymax = LAB.niceMax(F(0.015) * 1e6), gx = box[0], gy = box[1], gw = box[2], gh = box[3];
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 20, y0: 0, y1: ymax, xl: 'd (cm)', yl: 'F/L (μN/m)', xt: [0, 5, 10, 15, 20], yt: [0, ymax / 2, ymax].map(function (v) { return +v.toPrecision(3); }) });
    LAB.plot(ctx, g, function (dc) { return dc < 0.8 ? NaN : F(dc / 100) * 1e6; }, 0.8, 20, LAB.BCOL, 2.6, [gx, gy, gw, gh]);
    rows.forEach(function (rw) {
      if (rw.F * 1e6 > ymax) return;
      ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(g.x(rw.d * 100), g.y(rw.F * 1e6), 4.5, 0, Math.PI * 2); ctx.fill();
    });
    var py = g.y(Math.min(ymax, f * 1e6));
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x(d * 100), py, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (gw > 200) LAB.label(ctx, 'F/L ∝ 1/d', gx + gw - 4, gy + 12, { size: 11.5, align: 'right', color: C.oxford });
  }

  LAB.register('size', {
    init: function () {
      st = LAB.canvas(LAB.$('c-size'), function (x) { st = x; });
      LAB.range('s-I1', function (v) { return v + ' A'; }, function (v) { I1 = v; update(); });
      LAB.range('s-I2', function (v) { return v + ' A'; }, function (v) { I2 = v; update(); });
      LAB.range('s-d', function (v) { return v + ' cm'; }, function (v) { d = v / 100; update(); });
      LAB.seg('s-way', function (v) { way = +v; update(); });
      LAB.$('s-rec').addEventListener('click', function () { rows.push({ d: d, I1: I1, I2: I2, F: F(d) }); if (rows.length > 12) rows.shift(); table(); update(); });
      LAB.$('s-clear').addEventListener('click', function () { rows = []; table(); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
