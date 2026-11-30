/* Activity 1: V–I experiment. A 6 V battery, a rheostat (0–50 Ω) in series, an ammeter, the resistor
   under test and a voltmeter across it. I = ε/(R + R_h), V = IR. Readings rounded like real meters;
   the slope of the V–I graph (best line through the origin) gives R. */
(function () {
  var C = LAB.COLORS, EMF = 6;
  var RES = { r1: { name: 'R₁', R: 5, col: '#1f74d6' }, r2: { name: 'R₂', R: 10, col: '#DC143C' }, x: { name: 'X', R: 15, col: '#002147' } };
  var st, s = 1, res = 'r1', Rh = 20, rows = [], setRh = null, knob = null, lay = null;

  function reading() {
    var R = RES[res].R, I = EMF / (R + Rh), V = I * R;
    var Ir = Math.round(I * 100) / 100, Vr = Math.round(V * 100) / 100;
    return { I: Ir, V: Vr };
  }
  function fit(id) {
    var rs = rows.filter(function (r) { return r.res === id; }), sxy = 0, sxx = 0;
    rs.forEach(function (r) { sxy += r.V * r.I; sxx += r.I * r.I; });
    return rs.length >= 2 && sxx > 0 ? sxy / sxx : null;
  }

  function update() {
    var m = reading();
    LAB.$('o-I').textContent = m.I.toFixed(2) + ' A';
    LAB.$('o-V').textContent = m.V.toFixed(2) + ' V';
    LAB.$('o-R').textContent = m.I > 0 ? (m.V / m.I).toFixed(1) + ' Ω' : '–';
    var mine = rows.filter(function (r) { return r.res === res; }), Rf = fit(res);
    var html = '<span class="eq">V = RI</span>, so <span class="eq">R = V/I</span> = ' + m.V.toFixed(2) + ' ÷ ' + m.I.toFixed(2) + ' = <b>' + (m.V / m.I).toFixed(1) + ' Ω</b>';
    if (mine.length) {
      html += '<table><tr><th>' + RES[res].name + '</th><th>I (A)</th><th>V (V)</th><th>V/I (Ω)</th></tr>' + mine.slice(-6).map(function (r, i) {
        return '<tr><td>' + (mine.length > 6 ? mine.length - 6 + i + 1 : i + 1) + '</td><td>' + r.I.toFixed(2) + '</td><td>' + r.V.toFixed(2) + '</td><td>' + (r.V / r.I).toFixed(1) + '</td></tr>';
      }).join('') + '</table>';
      if (Rf) html += 'Slope of the best straight line through the origin: <b>R = ' + Rf.toFixed(1) + ' Ω</b>';
    }
    LAB.$('o-table').innerHTML = html;
    var t, ids = Object.keys(RES).filter(function (id) { return fit(id); });
    if (!mine.length) t = 'The rheostat controls the current. Sliding it to the right puts more of its coil in the circuit, so the current falls. The ammeter (in series) measures I, the voltmeter (across ' + RES[res].name.replace('X', 'the resistor') + ') measures V. Press <b>Record reading</b> at a few different settings.';
    else if (mine.length < 3) t = 'Good. Record a few more readings at different rheostat settings, so the points spread out along the graph.';
    else {
      t = 'Look at the last column: <b>V/I stays the same</b> (within the meters\' accuracy) for every reading. So <b>V ∝ I</b>: the graph is a straight line through the origin, and its slope is the resistance, <b>R = ' + Rf.toFixed(1) + ' Ω</b>. This is <b>Ohm\'s law</b>, V = RI, with R constant at a fixed temperature.';
      if (res === 'x') t += ' So the unknown resistor is <b>X ≈ ' + Rf.toFixed(1) + ' Ω</b>.';
      if (ids.length >= 2) t += ' On the graph, the <b>steeper</b> line belongs to the <b>larger</b> resistance: it needs more voltage for the same current.';
      else t += ' Now try another resistor.';
    }
    LAB.$('o-explain').innerHTML = t;
  }

  function meter(ctx, x, y, r, letter, val) {
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, letter, x, y + 1, { size: 14, weight: 800, color: C.oxford });
    return val;
  }

  function layout(w, h) {
    var wide = w >= 640, L = {};
    if (wide) { L.cx = 40; L.cw = w * 0.5 - 60; L.cy = 84; L.ch = h - 84 - 30; L.gx = w * 0.5 + 56; L.gw = w - L.gx - 28; L.gy = 86; L.gh = Math.min(h - 86 - 56, 360); }
    else { L.cx = 40; L.cw = w - 80; L.cy = 88; L.ch = Math.max(150, (h - 76) * 0.5); L.gx = 50; L.gw = w - 50 - 26; L.gy = L.cy + L.ch + 28; L.gh = Math.max(70, h - L.gy - 42); }
    L.ch = Math.min(L.ch, 300);
    return L;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var Ly = lay = layout(w, h), m = reading();
    var Lx = Ly.cx, Rx = Ly.cx + Ly.cw, T = Ly.cy + 14, B = Ly.cy + Ly.ch * 0.6, ym = (T + B) / 2;
    var mr = LAB.clamp(16 * s + 4, 13, 20);
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // rheostat on the top wire: current enters the coil's left end and leaves by the slider
    var c0 = Lx + Ly.cw * 0.18, c1 = Rx - Ly.cw * 0.22, xs = c0 + (c1 - c0) * Rh / 50;
    ctx.beginPath(); ctx.moveTo(Lx, ym - 7); ctx.lineTo(Lx, T); ctx.lineTo(c0, T); ctx.stroke();
    ctx.save(); ctx.fillStyle = '#f3ead9'; ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1.5; LAB.roundRect(ctx, c0, T - 9, c1 - c0, 18, 5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,109,59,.7)'; ctx.lineWidth = 1;
    for (var cx = c0 + 4; cx < c1 - 2; cx += 5) { ctx.beginPath(); ctx.moveTo(cx, T - 9); ctx.lineTo(cx + 3, T + 9); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,194,14,.45)'; ctx.fillRect(c0, T - 9, xs - c0, 18);
    ctx.restore();
    var sy = T - 30;
    ctx.beginPath(); ctx.moveTo(xs, T - 11); ctx.lineTo(xs, sy); ctx.lineTo(Rx, sy); ctx.lineTo(Rx, ym - mr); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.moveTo(xs, T - 9); ctx.lineTo(xs - 7, T - 19); ctx.lineTo(xs + 7, T - 19); ctx.closePath(); ctx.fill();
    knob = { x: xs, y: sy, c0: c0, c1: c1 };
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xs, sy, 8, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'rheostat ' + Rh + ' Ω', (c0 + c1) / 2, T + 22, { size: 11, color: '#8a6d3b', weight: 700 });
    // ammeter on the right side
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(Rx, ym + mr); ctx.lineTo(Rx, B); ctx.lineTo(Lx, B); ctx.lineTo(Lx, ym + 7); ctx.stroke();
    meter(ctx, Rx, ym, mr, 'A');
    LAB.pill(ctx, m.I.toFixed(2) + ' A', Rx - mr - 6, ym, { align: 'right', size: 12 });
    // battery on the left side (long plate + on top)
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Lx - 16, ym - 7); ctx.lineTo(Lx + 16, ym - 7); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Lx - 8, ym + 7); ctx.lineTo(Lx + 8, ym + 7); ctx.stroke();
    LAB.label(ctx, '6 V', Lx + 22, ym, { size: 11.5, align: 'left', color: C.oxford, weight: 700 });
    // resistor on the bottom wire
    var rx0 = (Lx + Rx) / 2 - 30, rx1 = rx0 + 60;
    ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(rx0 - 2, B - 12, 64, 24); ctx.restore();
    ctx.strokeStyle = RES[res].col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(rx0, B);
    for (var i = 0; i < 6; i++) ctx.lineTo(rx0 + (i + 0.5) * 10, B + (i % 2 ? 9 : -9));
    ctx.lineTo(rx1, B); ctx.stroke();
    LAB.label(ctx, res === 'x' ? 'X = ?' : RES[res].name + ' = ' + RES[res].R + ' Ω', (rx0 + rx1) / 2, B - 20, { size: 12, color: RES[res].col, weight: 800 });
    // voltmeter across the resistor
    var vy = B + Math.min(70, Math.max(44, (Ly.cy + Ly.ch - B) * 0.6)), vx = (rx0 + rx1) / 2;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx0 - 8, B); ctx.lineTo(rx0 - 8, vy); ctx.lineTo(vx - mr, vy); ctx.moveTo(vx + mr, vy); ctx.lineTo(rx1 + 8, vy); ctx.lineTo(rx1 + 8, B); ctx.stroke();
    ctx.fillStyle = C.oxford; [rx0 - 8, rx1 + 8].forEach(function (x) { ctx.beginPath(); ctx.arc(x, B, 3.5, 0, 7); ctx.fill(); });
    meter(ctx, vx, vy, mr, 'V');
    LAB.pill(ctx, m.V.toFixed(2) + ' V', rx1 + 18, vy, { align: 'left', size: 12 });
    // current arrow
    LAB.arrow(ctx, Rx + 12, T + 8, 0, Math.max(12, ym - mr - T - 16), C.pos, 2.5);
    LAB.label(ctx, 'I', Rx + 22, T + 18, { size: 12, color: C.pos, weight: 800 });
    // V–I graph
    var box = [Ly.gx, Ly.gy, Ly.gw, Ly.gh];
    var g = LAB.graph(ctx, Ly.gx, Ly.gy, Ly.gw, Ly.gh, { x0: 0, x1: 1.2, y0: 0, y1: 6, xl: 'current I (A)', yl: 'voltage V (V)', xt: [0, 0.4, 0.8, 1.2], yt: [0, 2, 4, 6] });
    var nLeg = 0;
    Object.keys(RES).forEach(function (id) {
      var Rf = fit(id); if (!Rf) return;
      ctx.save(); ctx.setLineDash([6, 5]); LAB.plot(ctx, g, function (x) { return Rf * x; }, 0, 1.2, RES[id].col, 2, box); ctx.restore();
      LAB.label(ctx, 'slope: ' + (id === 'x' ? 'X' : RES[id].name) + ' ≈ ' + Rf.toFixed(1) + ' Ω', Ly.gx + Ly.gw - 6, Ly.gy + Ly.gh - 12 - 17 * nLeg, { size: 11, align: 'right', color: RES[id].col, weight: 800 });
      nLeg++;
    });
    rows.forEach(function (r) {
      ctx.fillStyle = RES[r.res].col; ctx.beginPath(); ctx.arc(g.x(r.I), g.y(r.V), 4.5, 0, 7); ctx.fill();
    });
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.fillStyle = C.yellow;
    ctx.beginPath(); ctx.arc(g.x(m.I), g.y(m.V), 6, 0, 7); ctx.fill(); ctx.stroke();
  }

  LAB.register('vi', {
    init: function () {
      var canvas = LAB.$('c-vi');
      st = LAB.canvas(canvas, function (x) { st = x; });
      var hit = function (p) { return knob && (Math.hypot(p.x - knob.x, p.y - knob.y) < 22 || (p.x > knob.c0 - 6 && p.x < knob.c1 + 6 && Math.abs(p.y - knob.y - 20) < 22)); };
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; },
        move: function (p) { setRh(Math.round(LAB.clamp((p.x - knob.c0) / (knob.c1 - knob.c0), 0, 1) * 50)); },
      });
      LAB.seg('o-res', function (v) { res = v; update(); });
      setRh = LAB.range('o-rh', function (v) { return v + ' Ω'; }, function (v) { Rh = v; update(); });
      LAB.$('o-rec').addEventListener('click', function () { var m = reading(); rows.push({ res: res, I: m.I, V: m.V }); update(); });
      LAB.$('o-clear').addEventListener('click', function () { rows = rows.filter(function (r) { return r.res !== res; }); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
