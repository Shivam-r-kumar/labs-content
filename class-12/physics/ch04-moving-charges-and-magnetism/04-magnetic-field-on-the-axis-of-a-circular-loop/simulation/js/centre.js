/* Activity 2: field at the centre of a tightly wound coil, B = μ0NI/2R. A field meter with
   automatic range reads B; recorded readings show B ∝ N, B ∝ I and B ∝ 1/R. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, N = 100, I = 1, R = 0.10, rows = [];

  function Bc() { return LAB.MU0 * N * I / (2 * R); }
  function range125(v) {
    var e = Math.pow(10, Math.floor(Math.log10(v)));
    var m = [1, 2, 5, 10].filter(function (k) { return k * e >= v * 0.99999; })[0];
    return m * e;
  }
  function unitOf(fs) { return fs >= 0.9995 ? ['T', 1] : fs >= 0.9995e-3 ? ['mT', 1e3] : ['μT', 1e6]; }

  function table() {
    var el = LAB.$('c-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record a reading, change one quantity, and record again.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>N</th><th>I (A)</th><th>R (cm)</th><th>B</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + r.N + '</td><td>' + r.I + '</td><td>' + Math.round(r.R * 100) + '</td><td>' + LAB.tesla(r.B) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var B = Bc(), ratio = B / 5e-5;
    LAB.$('c-B').innerHTML = LAB.tesla(B);
    LAB.$('c-earth').innerHTML = '≈ ' + (ratio >= 10 ? ratio.toFixed(0) : (+ratio.toPrecision(2))) + ' ×';
    LAB.$('c-formula').innerHTML = '<span class="eq">B = μ<sub>0</sub>NI / 2R</span><br>= (4π × 10<sup>−7</sup> × ' + N + ' × ' + I + ') / (2 × ' + R.toFixed(2) + ')<br>= <b>' + LAB.sci(B, 2, true) + ' T</b>';
    var t;
    if (rows.length >= 2) {
      var a = rows[rows.length - 2], b = rows[rows.length - 1];
      var ch = ['N', 'I', 'R'].filter(function (k) { return a[k] !== b[k]; });
      var bf = b.B / a.B;
      if (!ch.length) t = 'Your last two readings are the same. Change <b>N</b>, <b>I</b> or <b>R</b> before recording again.';
      else if (ch.length > 1) t = 'Between your last two readings both <b>' + ch.join('</b> and <b>') + '</b> changed, so you cannot tell which one caused the change in B. Change <b>one quantity at a time</b>.';
      else {
        var k = ch[0], f = b[k] / a[k], show = function (r) { return k === 'R' ? Math.round(r.R * 100) + ' cm' : k === 'I' ? r.I + ' A' : r.N + ' turns'; };
        t = 'You changed only <b>' + k + '</b>, from ' + show(a) + ' to ' + show(b) + ' (× ' + (+f.toFixed(2)) + '), and B went from ' + LAB.tesla(a.B) + ' to ' + LAB.tesla(b.B) + ' (× ' + (+bf.toFixed(2)) + '). ';
        if (k === 'N') t += 'So <b>B ∝ N</b>: each turn adds the same field at the centre, because in a tightly wound coil every turn has almost the same radius.';
        else if (k === 'I') t += 'So <b>B ∝ I</b>: double the current and every element dl gives twice the field.';
        else t += 'So <b>B ∝ 1/R</b>: a bigger loop gives a <b>weaker</b> field at its centre. The wire is further away (dB ∝ 1/R²), but the loop is longer (∝ R), so overall B ∝ 1/R.';
      }
    } else {
      t = 'At the centre of one circular turn every element dl is a distance R away and at right angles to the line to the centre, so B = μ<sub>0</sub>I/2R. A tightly wound coil of N turns adds N equal fields: <b>B = μ<sub>0</sub>NI/2R</b>. With these values B is about <b>' +
        (ratio >= 10 ? ratio.toFixed(0) : (+ratio.toPrecision(2))) + ' times</b> the Earth\'s field. ' + (rows.length ? 'Now change <b>one</b> quantity and record again.' : 'Press <b>Record reading</b> to start a table.');
    }
    LAB.$('c-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w >= 600, cx, cy, rMax, mx, my, rm;
    if (wide) {
      cx = w * 0.34; cy = h * 0.54; rMax = Math.min(cy - 66, h * 0.36, w * 0.24);
      mx = w * 0.76; my = h * 0.62; rm = Math.min(w * 0.17, h * 0.28, 120);
    } else {
      rMax = Math.min(h * 0.21, w * 0.38); cx = w / 2; cy = 72 + rMax;
      my = h - 44; rm = Math.max(50, Math.min(w * 0.36, my - (cy + rMax) - 36)); mx = w / 2;
    }
    var B = Bc(), fs = range125(B), frac = LAB.clamp(B / fs, 0, 1), un = unitOf(fs);
    var Rpx = rMax * R / 0.20, ex = Rpx * 0.36, k = Math.min(N, 12), gap = LAB.clamp(Rpx * 0.035, 1.6, 3.4);
    // back halves of the turns
    for (var i = 0; i < k; i++) {
      var ox = (i - (k - 1) / 2) * gap;
      ctx.strokeStyle = 'rgba(220,20,60,.28)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(cx + ox, cy, ex, Rpx, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    }
    // B at the centre (points right: current runs anticlockwise as seen from the right)
    var bmax = wide ? Math.min(rMax * 1.1, mx - rm - cx - 30) : Math.min(rMax * 1.1, w / 2 - 30);
    var bl = frac * Math.max(40, bmax);
    if (bl > 5) LAB.arrow(ctx, cx, cy, bl, 0, LAB.BCOL, 5);
    ctx.fillStyle = LAB.BCOL; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    if (bl > 30) LAB.label(ctx, 'B', cx + bl - 4, cy - 15, { size: 14, weight: 800, color: LAB.BCOL });
    // front halves and current arrows
    for (i = 0; i < k; i++) {
      ox = (i - (k - 1) / 2) * gap;
      ctx.strokeStyle = C.pos; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(cx + ox, cy, ex, Rpx, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    }
    var fx = cx + ((k - 1) / 2) * gap;
    [-0.8, 0.8].forEach(function (th) {
      var px = fx + ex * Math.cos(th), py = cy + Rpx * Math.sin(th), tx = -ex * Math.sin(th), ty = Rpx * Math.cos(th), m = Math.hypot(tx, ty);
      LAB.arrow(ctx, px - tx / m * 9, py - ty / m * 9, tx / m * 18, ty / m * 18, C.pos, 3);
    });
    LAB.dashed(ctx, cx, cy, cx, cy - Rpx, 'rgba(0,33,71,.45)', 1.3);
    LAB.label(ctx, 'R = ' + Math.round(R * 100) + ' cm', cx - ex - k * gap / 2 - 8, cy - Rpx * 0.6, { size: 11.5, align: 'right', color: C.oxford });
    LAB.label(ctx, N + (N === 1 ? ' turn' : ' turns') + ', I = ' + I + ' A', cx, cy + Rpx + 16, { size: 12, color: C.oxford, weight: 700 });
    // field meter (automatic range)
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    ctx.shadowColor = 'rgba(0,33,71,.18)'; ctx.shadowBlur = 10;
    LAB.roundRect(ctx, mx - rm - 18, my - rm - 34, 2 * rm + 36, rm + 70, 16); ctx.fill();
    ctx.shadowBlur = 0; ctx.stroke();
    ctx.strokeStyle = '#e3e9f2'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(mx, my, rm - 8, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(mx, my, rm - 8, Math.PI, Math.PI * (1 + frac)); ctx.stroke();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5;
    for (var j = 0; j <= 10; j++) {
      var a = Math.PI * (1 + j / 10), r0 = rm - (j % 5 ? 20 : 26), r1 = rm - 15;
      ctx.beginPath(); ctx.moveTo(mx + r0 * Math.cos(a), my + r0 * Math.sin(a)); ctx.lineTo(mx + r1 * Math.cos(a), my + r1 * Math.sin(a)); ctx.stroke();
    }
    ctx.restore();
    [0, 0.5, 1].forEach(function (f) {
      var a = Math.PI * (1 + f);
      LAB.label(ctx, LAB.tick(fs * f * un[1]), mx + (rm - 40) * Math.cos(a), my + (rm - 40) * Math.sin(a) + (f === 0.5 ? 4 : -2), { size: 11, color: C.oxford });
    });
    var na = Math.PI * (1 + frac);
    LAB.arrow(ctx, mx, my, (rm - 30) * Math.cos(na), (rm - 30) * Math.sin(na), C.pos, 3);
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
    LAB.label(ctx, 'field meter · range ' + LAB.tick(fs * un[1]) + ' ' + un[0], mx, my - rm - 18, { size: 11, color: C.muted });
    LAB.pill(ctx, 'B = ' + LAB.tesla(B), mx, my + 20, { size: 13 });
  }

  LAB.register('centre', {
    init: function () {
      st = LAB.canvas(LAB.$('c-centre'), function (x) { st = x; });
      LAB.range('c-N', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('c-I', function (v) { return v + ' A'; }, function (v) { I = v; update(); });
      LAB.range('c-R', function (v) { return v + ' cm'; }, function (v) { R = v / 100; update(); });
      LAB.$('c-rec').addEventListener('click', function () { rows.push({ N: N, I: I, R: R, B: Bc() }); if (rows.length > 12) rows.shift(); table(); update(); });
      LAB.$('c-clear').addEventListener('click', function () { rows = []; table(); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
