/* Activity 2: field on the axis of a bar magnet or a solenoid (both 10 cm long, radius 1.3 cm,
   m = 0.398 A m²). The full calculation for a finite solenoid,
   B = (μ0 nI/2)[(r + l)/√((r + l)² + a²) − (r − l)/√((r − l)² + a²)], is compared with the dipole
   formula B = (μ0/4π)(2m/r³), which it approaches once r is several times the half-length l. */
(function () {
  var C = LAB.COLORS, LEN_M = 0.10, RAD_M = 0.013, NT = 300, IT = 2.5, HL = LEN_M / 2;
  var M_MOM = NT * IT * Math.PI * RAD_M * RAD_M;
  var st, s = 1, src = 'mag', gmode = 'lin', r = 0.12, rows = [], key = '', lines = [], srcObj = null, ppm = 1, drag = false, setR = null, phase = 0, box = {};

  function Bexact(rr) {
    var nI = M_MOM / (Math.PI * RAD_M * RAD_M * LEN_M);
    return 4 * Math.PI * 1e-7 * nI / 2 * ((rr + HL) / Math.hypot(rr + HL, RAD_M) - (rr - HL) / Math.hypot(rr - HL, RAD_M));
  }
  function Bdip(rr) { return 1e-7 * 2 * M_MOM / (rr * rr * rr); }
  function uT(T) { return (+(T * 1e6).toPrecision(3)) + ' μT'; }

  function layout() {
    var w = st.w, h = st.h, top = w < 600 ? 64 : 54;
    box.stripH = Math.max(150, (h - top) * 0.5);
    box.axisY = top + box.stripH * 0.5;
    ppm = (w - 56) / (HL + 0.40 + 0.03);
    box.x0 = 32 + HL * ppm;                         // centre of the source
    srcObj = { x: box.x0, y: box.axisY, ang: 0, len: LEN_M * ppm, rad: RAD_M * ppm, n: src === 'mag' ? 26 : 12, soft: RAD_M * ppm * 0.16 };
    srcObj.I = MAG.currentFor(srcObj, M_MOM, ppm);
    var gy = top + box.stripH + 30;
    box.g = { x: 58, y: gy, w: w - 58 - 26, h: Math.max(80, h - gy - 46) };
  }
  function rx() { return box.x0 + r * ppm; }

  function rebuild() {
    var k = [st.w, st.h, src].join();
    if (k === key) return;
    key = k; layout();
    var Bf = function (x, y) { return MAG.B([srcObj], x, y); };
    lines = MAG.lines(Bf, [srcObj], { seeds: 7, spread: 0.75, step: 3, w: st.w, h: box.axisY + box.stripH * 0.5, y0: box.axisY - box.stripH * 0.5, margin: 0, max: 900 });
    update();
  }

  function table() {
    var el = LAB.$('x-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record readings at several distances and look at the last column.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>r (cm)</th><th>B (μT)</th><th>B r³ (10<sup>−8</sup> T m³)</th></tr>' + rows.slice().sort(function (a, b) { return a.r - b.r; }).slice(-7).map(function (q) {
      return '<tr><td>' + (q.r * 100).toFixed(1) + '</td><td>' + (+(q.B * 1e6).toPrecision(3)) + '</td><td>' + (q.B * Math.pow(q.r, 3) * 1e8).toFixed(2) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var B = Bexact(r), Bd = Bdip(r), ratio = B / Bd;
    LAB.$('x-B').textContent = uT(B);
    LAB.$('x-Bd').textContent = uT(Bd);
    LAB.$('x-ratio').textContent = ratio.toFixed(3);
    LAB.$('x-formula').innerHTML = '<span class="eq">B = (μ₀/4π)(2m/r³)</span><br>= 10<sup>−7</sup> × 2 × ' + M_MOM.toFixed(3) + ' / (' + r.toFixed(3) + ')³ = <b>' + uT(Bd) + '</b>' +
      '<br><small>m = NIA = ' + NT + ' × ' + IT + ' A × π(0.013 m)² = ' + M_MOM.toFixed(3) + ' A m² for both sources</small>';
    var t, far = r >= 4 * HL;
    t = (src === 'mag' ? 'The bar magnet' : 'The solenoid') + ' gives <b>exactly the same</b> readings as the ' + (src === 'mag' ? 'solenoid' : 'bar magnet') + ': same length, same radius and same m, so the same field. ';
    if (r < 2 * HL) t += 'Close to the end the dipole formula is <b>too small</b> (the measured value is ' + ratio.toFixed(2) + ' times it): the formula only holds when r is much bigger than the magnet.';
    else if (!far) t += 'The dipole formula is now within <b>' + ((ratio - 1) * 100).toFixed(0) + ' %</b>. Move further out.';
    else t += 'At r = ' + (r * 100).toFixed(0) + ' cm the measured field is within <b>' + ((ratio - 1) * 100).toFixed(1) + ' %</b> of <b>B = (μ₀/4π)(2m/r³)</b>, and the gap keeps shrinking as r grows (r ≫ l). Far away, doubling r makes B <b>8 times</b> smaller.';
    var far2 = rows.filter(function (q) { return q.r >= 4 * HL; });
    if (far2.length >= 2) t += ' In the table, <b>B r³ settles down</b> towards (μ₀/4π)2m = ' + (2e-7 * M_MOM * 1e8).toFixed(2) + ' × 10<sup>−8</sup> T m³ for the far readings: far away, <b>B ∝ 1/r³</b>.';
    else if (rows.length < 3) t += ' <b>Record</b> readings at a few distances, especially beyond 20 cm.';
    if (gmode === 'log') t += ' On the log–log graph the far part is a <b>straight line of slope −3</b>.';
    LAB.$('x-explain').innerHTML = t;
  }

  function graph(ctx) {
    var g = box.g, lin = gmode === 'lin';
    if (g.h < 70) return;
    var map;
    if (lin) {
      var ymax = Bdip(0.10) * 1.3 * 1e6;
      map = LAB.graph(ctx, g.x, g.y, g.w, g.h, { x0: 5, x1: 42, y0: 0, y1: ymax, xl: 'r (cm)', yl: 'B (μT)', xt: [10, 20, 30, 40], yt: [0, 50, 100].filter(function (v) { return v <= ymax; }) });
      LAB.plot(ctx, map, function (x) { return Bdip(x / 100) * 1e6; }, 5, 42, 'rgba(0,33,71,.55)', 2, [g.x, g.y, g.w, g.h]);
      LAB.plot(ctx, map, function (x) { return x / 100 <= HL + 0.002 ? NaN : Bexact(x / 100) * 1e6; }, 5, 42, C.pos, 2.5, [g.x, g.y, g.w, g.h]);
      var pt = function (rr, B) { return { x: map.x(rr * 100), y: Math.max(g.y, map.y(B * 1e6)) }; };
    } else {
      // log10 of r in cm and of B in μT
      map = LAB.graph(ctx, g.x, g.y, g.w, g.h, { x0: Math.log10(5), x1: Math.log10(50), y0: -0.5, y1: 3.5, xl: 'r (cm), log scale', yl: 'B (μT), log scale' });
      [5, 10, 20, 50].forEach(function (v) { LAB.label(ctx, String(v), map.x(Math.log10(v)), g.y + g.h + 11, { size: 10.5 }); });
      [1, 10, 100, 1000].forEach(function (v) { var y = map.y(Math.log10(v)); LAB.label(ctx, String(v), g.x - 6, y, { size: 10.5, align: 'right' }); ctx.strokeStyle = '#e8edf4'; ctx.beginPath(); ctx.moveTo(g.x, y); ctx.lineTo(g.x + g.w, y); ctx.stroke(); });
      LAB.plot(ctx, map, function (x) { return Math.log10(Bdip(Math.pow(10, x) / 100) * 1e6); }, Math.log10(5), Math.log10(50), 'rgba(0,33,71,.55)', 2, [g.x, g.y, g.w, g.h]);
      LAB.plot(ctx, map, function (x) { var rr = Math.pow(10, x) / 100; return rr <= HL + 0.002 ? NaN : Math.log10(Bexact(rr) * 1e6); }, Math.log10(5), Math.log10(50), C.pos, 2.5, [g.x, g.y, g.w, g.h]);
      pt = function (rr, B) { return { x: map.x(Math.log10(rr * 100)), y: Math.max(g.y, map.y(Math.log10(B * 1e6))) }; };
      LAB.label(ctx, 'slope −3', map.x(Math.log10(32)), map.y(Math.log10(Bdip(0.32) * 1e6)) - 14, { size: 11, color: C.oxford, weight: 700 });
    }
    rows.forEach(function (q) { var p = pt(q.r, q.B); ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); });
    var p = pt(r, Bexact(r));
    ctx.save(); ctx.strokeStyle = C.pos; ctx.lineWidth = 2.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    // legend
    var lx = g.x + g.w - 6, ly = g.y + 8;
    LAB.label(ctx, 'measured (full calculation)', lx, ly, { size: 10.5, align: 'right', color: C.pos, weight: 700 });
    LAB.label(ctx, 'dipole formula 2m/r³', lx, ly + 15, { size: 10.5, align: 'right', color: C.oxford, weight: 700 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    rebuild();
    phase += dt * 0.6;
    ctx.clearRect(0, 0, w, h);
    var y = box.axisY, top = y - box.stripH * 0.5, bot = y + box.stripH * 0.5;
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, w, bot - top); ctx.clip();
    MAG.drawLines(ctx, lines, { color: 'rgba(0,33,71,.28)', width: 1.2, every: 1e9, skip: function () { return true; } });
    ctx.restore();
    // axis with a centimetre scale from the centre of the source
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke();
    for (var cm = 0; cm <= 40; cm += 5) {
      var x = box.x0 + cm / 100 * ppm, big = cm % 10 === 0;
      ctx.beginPath(); ctx.moveTo(x, y - (big ? 7 : 4)); ctx.lineTo(x, y + (big ? 7 : 4)); ctx.stroke();
      if (big && cm >= 10) LAB.label(ctx, cm + ' cm', x, y + 18, { size: 10.5 });
    }
    if (src === 'mag') MAG.drawMagnet(ctx, srcObj); else MAG.drawSolenoid(ctx, srcObj, { turns: 12, I: 1, phase: phase });
    if (src === 'sol') { LAB.label(ctx, 'N', srcObj.x + srcObj.len / 2 + 9, y - srcObj.rad - 9, { size: 12, weight: 800, color: C.pos }); LAB.label(ctx, 'S', srcObj.x - srcObj.len / 2 - 9, y - srcObj.rad - 9, { size: 12, weight: 800, color: C.neg }); }
    // probe
    var px = rx();
    LAB.dashed(ctx, box.x0, y + 26, px, y + 26, 'rgba(0,33,71,.45)', 1.4);
    LAB.label(ctx, 'r = ' + (r * 100).toFixed(1) + ' cm', (box.x0 + px) / 2, y + 36, { size: 11, color: C.oxford, weight: 700 });
    var bl = LAB.clamp(16 + 30 * Math.log10(1 + Bexact(r) * 1e6 / 10), 14, 60) * Math.max(0.8, s);
    LAB.arrow(ctx, px, y, bl, 0, C.pos, 3.5);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = drag ? C.pos : C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.pill(ctx, 'B = ' + uT(Bexact(r)), LAB.clamp(px, 60, w - 60), y - 28, { size: 12 });
    graph(ctx);
  }

  function hit(p) { return Math.abs(p.x - rx()) < 22 && Math.abs(p.y - box.axisY) < 26; }

  LAB.register('axis', {
    init: function () {
      var canvas = LAB.$('c-axis');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; },
        move: function (p) { var v = LAB.clamp(Math.round((p.x - box.x0) / ppm * 200) / 2, 6, 40); setR(v); },
        up: function () { drag = false; },
      });
      setR = LAB.range('x-r', function (v) { return v.toFixed(1) + ' cm'; }, function (v) { r = v / 100; update(); });
      LAB.seg('x-src', function (v) { src = v; key = ''; update(); });
      LAB.seg('x-graph', function (v) { gmode = v; update(); });
      LAB.$('x-rec').addEventListener('click', function () {
        rows = rows.filter(function (q) { return Math.abs(q.r - r) > 1e-6; });
        rows.push({ r: r, B: Bexact(r) }); table(); update();
      });
      LAB.$('x-clear').addEventListener('click', function () { rows = []; table(); update(); });
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
