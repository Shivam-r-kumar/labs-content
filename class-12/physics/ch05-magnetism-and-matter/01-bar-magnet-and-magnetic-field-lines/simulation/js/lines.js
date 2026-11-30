/* Activity 2: properties of magnetic field lines. The lines of a bar magnet are closed loops (N to S
   outside, S to N inside), the tangent gives the direction of B, they crowd where B is strong and never
   cross. Compared with an electric dipole, whose lines start on + and end on −. */
(function () {
  var C = LAB.COLORS, M_MOM = 1.0, LEN_M = 0.10, QE = 1e-9;
  var st, s = 1, src = 'mag', inside = true, shade = false, mag = null, ppm = 1, key = '';
  var lines = [], heat = null, flow = 0, follow = null, cross = 0, drag = null;
  var P = { x: 0.068, y: -0.022 }, Q = { x: -0.03, y: -0.085 };
  var found = [false, false, false, false];

  function layout() {
    var w = st.w, h = st.h, L = Math.min(w * 0.36, h * 0.38, 280);
    mag = { x: w / 2, y: h / 2 + (w < 600 ? 22 : 14), ang: 0, len: L, rad: L * 0.13, n: 26 };
    ppm = L / LEN_M; mag.I = MAG.currentFor(mag, M_MOM, ppm);
  }
  function charges() { var d = mag.len * 0.4; return [{ x: mag.x + d, y: mag.y, q: 1 }, { x: mag.x - d, y: mag.y, q: -1 }]; }
  function Bf(x, y) { return MAG.B([mag], x, y); }
  /** Field at a point, in SI: tesla for the magnet, N/C for the dipole (charges ±1 nC). */
  function fieldSI(p) {
    var x = mag.x + p.x * ppm, y = mag.y + p.y * ppm;
    if (src === 'mag') { var b = Bf(x, y); return { x: MAG.tesla(b.x, ppm), y: MAG.tesla(b.y, ppm) }; }
    var ex = 0, ey = 0;
    charges().forEach(function (c) {
      var dx = (x - c.x) / ppm, dy = (y - c.y) / ppm, r = Math.max(0.004, Math.hypot(dx, dy)), k = LAB.K * QE * c.q / (r * r * r);
      ex += k * dx; ey += k * dy;
    });
    return { x: ex, y: ey };
  }
  function mag2(f) { return Math.hypot(f.x, f.y); }
  function fmt(v) {
    if (src === 'mag') return MAG.fmtT(v);
    return v >= 1e3 ? (+(v / 1e3).toPrecision(3)) + ' kN/C' : (+v.toPrecision(3)) + ' N/C';
  }
  function px(p) { return { x: mag.x + p.x * ppm, y: mag.y + p.y * ppm }; }
  function tick(i) { if (!found[i]) { found[i] = true; mark(); } }
  function mark() { LAB.$('l-steps').querySelectorAll('li').forEach(function (li, i) { li.className = found[i] ? 'done' : ''; }); }

  function rebuild() {
    var k = [st.w, st.h, src].join();
    if (k === key) return;
    key = k; layout();
    if (src === 'mag') {
      lines = MAG.lines(Bf, [mag], { seeds: 9, spread: 0.78, step: 3.5, w: st.w, h: st.h, max: 1200 });
    } else {
      var col = [], off = document.createElement('canvas').getContext('2d');
      LAB.fieldLines(off, charges(), { w: st.w, h: st.h, perUnit: 14, stopR: 12, collect: col });
      lines = col.map(function (l) { return { pts: l.pts, closed: false }; });
    }
    lines.forEach(MAG.prep);
    heat = null; follow = null;
    update();
  }

  function buildHeat() {
    var w = st.w, h = st.h, cell = 5, cw = Math.ceil(w / cell), ch = Math.ceil(h / cell);
    heat = document.createElement('canvas'); heat.width = cw; heat.height = ch;
    var hc = heat.getContext('2d'), img = hc.createImageData(cw, ch), ref = mag2(fieldSI({ x: LEN_M * 0.75, y: 0 }));
    for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) {
      var p = { x: (i * cell + cell / 2 - mag.x) / ppm, y: (j * cell + cell / 2 - mag.y) / ppm };
      var a = LAB.clamp(1 + Math.log10(mag2(fieldSI(p)) / ref) / 2.2, 0, 1), o = (j * cw + i) * 4;
      img.data[o] = 220; img.data[o + 1] = 20; img.data[o + 2] = 60; img.data[o + 3] = Math.round(a * a * 120);
    }
    hc.putImageData(img, 0, 0);
  }

  function update() {
    if (!mag) return;
    var fP = fieldSI(P), fQ = fieldSI(Q), bP = mag2(fP), bQ = mag2(fQ), ratio = bP / bQ;
    var sym = src === 'mag' ? 'B' : 'E';
    LAB.$('l-BP').textContent = fmt(bP); LAB.$('l-BQ').textContent = fmt(bQ);
    LAB.$('l-rP').textContent = '(' + (Math.hypot(P.x, P.y) * 100).toFixed(1) + ' cm)';
    LAB.$('l-rQ').textContent = '(' + (Math.hypot(Q.x, Q.y) * 100).toFixed(1) + ' cm)';
    LAB.$('l-ratio').textContent = (ratio >= 10 ? ratio.toFixed(0) : ratio.toPrecision(2)) + ' ×';
    var angP = Math.atan2(-fP.y, fP.x) * 180 / Math.PI;
    LAB.$('l-formula').innerHTML = '<span class="eq">' + sym + '<sub>P</sub> / ' + sym + '<sub>Q</sub></span> = ' + fmt(bP) + ' ÷ ' + fmt(bQ) + ' = <b>' + ratio.toPrecision(3) + '</b>' +
      '<br>Direction at P (along the tangent): <b>' + angP.toFixed(0) + '°</b> from the axis' +
      (src === 'mag' ? '<br><small>Magnet 10 cm long, m = 1 A m²</small>' : '<br><small>Charges ±1 nC, 8 cm apart</small>');
    if (src === 'mag' && (ratio > 5 || ratio < 0.2)) tick(2);
    var t;
    if (cross > 0) t = 'If two lines crossed, the field at the crossing point would point in <b>two directions at once</b>, and a compass placed there could not choose. The field at a point has <b>only one direction</b>, so field lines <b>never cross</b>.';
    else if (follow) t = src === 'mag'
      ? 'Watch the bead: it leaves the <b>N pole</b>, curves round outside to the <b>S pole</b>, then runs <b>inside the magnet from S to N</b> and comes back to where it started. Magnetic field lines are <b>closed loops</b>: they have no starting or ending point.'
      : 'Electric field lines are different: the bead <b>starts on the + charge</b> and <b>ends on the − charge</b>. Between the charges E points from + to −, the <b>opposite</b> way to B inside a magnet.';
    else if (src === 'dip') t = 'An <b>electric dipole</b> has a field outside that looks just like a bar magnet\'s. The difference is between the charges: E lines <b>begin on + and end on −</b>, so they are not closed loops, and inside they point from + to −. Inside a magnet B points from <b>S to N</b>.';
    else {
      t = 'Outside the magnet the lines run from <b>N to S</b>; inside, from <b>S to N</b>. Each probe arrow lies along the <b>tangent</b> to the line through it: that is the direction of B there.';
      t += ratio > 5 ? ' The field at P is about <b>' + ratio.toFixed(0) + ' times</b> the field at Q, and the lines are much <b>closer together</b> near P.' : ratio < 0.2 ? ' The field at Q is about <b>' + (1 / ratio).toFixed(0) + ' times</b> the field at P, and the lines are much <b>closer together</b> near Q.' : ' Put one probe near a pole and the other far away: where B is stronger the lines are <b>more crowded</b>.';
      if (!found[0]) t += ' Press <b>Follow one line</b>.';
    }
    LAB.$('l-explain').innerHTML = t;
  }

  function probe(ctx, p, name) {
    var q = px(p), f = fieldSI(p), a = Math.atan2(f.y, f.x), L = 30 * Math.max(0.8, s);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.dashed(ctx, q.x - Math.cos(a) * L, q.y - Math.sin(a) * L, q.x, q.y, 'rgba(220,20,60,.6)', 2);
    LAB.arrow(ctx, q.x, q.y, Math.cos(a) * L, Math.sin(a) * L, C.pos, 3);
    var ty = q.y - 22 < 60 && q.x < 300 ? q.y + 24 : q.y - 22;
    LAB.pill(ctx, name + ': ' + fmt(mag2(f)), LAB.clamp(q.x, 56, st.w - 56), LAB.clamp(ty, 12, st.h - 12), { bg: '#fff', color: C.oxford, size: 11 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    rebuild();
    flow += dt;
    if (cross > 0) { cross -= dt; if (cross <= 0) update(); }
    ctx.clearRect(0, 0, w, h);
    if (shade) { if (!heat) buildHeat(); ctx.imageSmoothingEnabled = true; ctx.drawImage(heat, 0, 0, w, h); }
    var isMag = src === 'mag';
    if (isMag && !inside) { MAG.drawLines(ctx, lines, { w: w, h: h, every: 170, skip: function (x, y) { return MAG.inside(mag, x, y, 4); } }); MAG.drawMagnet(ctx, mag); }
    else if (isMag) { MAG.drawMagnet(ctx, mag, { alpha: 0.32, labels: false }); MAG.drawLines(ctx, lines, { w: w, h: h, every: 170 }); }
    else {
      MAG.drawLines(ctx, lines, { w: w, h: h, every: 170 });
      charges().forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, 14 * Math.max(0.8, s)); });
    }
    // beads flowing along the lines show the direction
    ctx.fillStyle = 'rgba(0,33,71,.75)';
    lines.forEach(function (L) {
      if (L.total < 20) return;
      for (var d = (flow * 38) % 70; d < L.total; d += 70) {
        var pt = MAG.pointAt(L, d);
        if (!isMag || inside || !MAG.inside(mag, pt.x, pt.y, 2)) { ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2); ctx.fill(); }
      }
    });
    // follow one line
    if (follow) {
      var Lf = follow.line;
      follow.t += dt;
      var dist = Math.min(Lf.total, follow.t * Math.max(90, Lf.total / 4.5));
      ctx.save(); ctx.strokeStyle = C.pos; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
      for (var i = 0; i < Lf.pts.length && Lf.cum[i] <= dist; i++) { if (i) ctx.lineTo(Lf.pts[i][0], Lf.pts[i][1]); else ctx.moveTo(Lf.pts[i][0], Lf.pts[i][1]); }
      ctx.stroke(); ctx.restore();
      var b = MAG.pointAt(Lf, dist);
      ctx.save(); ctx.shadowColor = C.pos; ctx.shadowBlur = 12; ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (dist >= Lf.total) {
        if (follow.t > Lf.total / Math.max(90, Lf.total / 4.5) + 1.2) { follow = null; LAB.$('l-follow').disabled = false; if (isMag) tick(0); update(); }
      }
    }
    if (isMag && inside) {
      var ly = mag.y - mag.rad - 14;
      LAB.pill(ctx, 'S', mag.x - mag.len / 2 + 14, ly, { bg: C.neg, size: 12 });
      LAB.pill(ctx, 'N', mag.x + mag.len / 2 - 14, ly, { bg: C.pos, size: 12 });
      LAB.pill(ctx, 'inside: S → N', mag.x, mag.y + mag.rad + 16, { bg: '#fff', color: C.oxford, size: 11 });
    }
    probe(ctx, P, 'P'); probe(ctx, Q, 'Q');
    // "can two lines cross?" sketch
    if (cross > 0) {
      var cx = w * 0.5, cy = Math.max(110, mag.y - mag.rad - 90 * s), R = 60 * s;
      ctx.save(); ctx.globalAlpha = Math.min(1, cross);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; LAB.roundRect(ctx, cx - R * 1.9, cy - R * 0.95, R * 3.8, R * 1.9, 14); ctx.fill();
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - R * 1.6, cy + R * 0.6); ctx.quadraticCurveTo(cx, cy - R * 0.6, cx + R * 1.6, cy + R * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - R * 1.6, cy - R * 0.6); ctx.quadraticCurveTo(cx, cy + R * 0.6, cx + R * 1.6, cy - R * 0.6); ctx.stroke();
      LAB.arrow(ctx, cx, cy, R * 0.9, -R * 0.45, C.pos, 3); LAB.arrow(ctx, cx, cy, R * 0.9, R * 0.45, C.pos, 3);
      LAB.label(ctx, 'two directions of B at one point? impossible', cx, cy + R * 0.78, { size: 11.5, color: C.pos, weight: 700 });
      ctx.strokeStyle = C.pos; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 14, cy - 14); ctx.lineTo(cx + 14, cy + 14); ctx.moveTo(cx + 14, cy - 14); ctx.lineTo(cx - 14, cy + 14); ctx.stroke();
      ctx.restore();
    }
    LAB.label(ctx, isMag ? 'beads show the direction of B' : 'beads show the direction of E', w / 2, h - 14, { size: 11 });
  }

  function hit(p) {
    var a = px(P), b = px(Q);
    if (Math.hypot(p.x - a.x, p.y - a.y) < 20) return P;
    if (Math.hypot(p.x - b.x, p.y - b.y) < 20) return Q;
    return null;
  }

  LAB.register('lines', {
    init: function () {
      var canvas = LAB.$('c-lines');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      if (st.w) rebuild();
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); if (!drag) return false; },
        move: function (p) {
          var x = LAB.clamp(p.x, 10, st.w - 10), y = LAB.clamp(p.y, 10, st.h - 10);
          if (MAG.inside(mag, x, y, 6)) return;
          drag.x = (x - mag.x) / ppm; drag.y = (y - mag.y) / ppm; tick(1); update();
        },
        up: function () { drag = null; },
      });
      LAB.seg('l-src', function (v) { src = v; key = ''; LAB.$('l-inside').disabled = v !== 'mag'; update(); });
      LAB.$('l-inside').addEventListener('change', function (e) { inside = e.target.checked; update(); });
      LAB.$('l-shade').addEventListener('change', function (e) { shade = e.target.checked; heat = null; });
      LAB.$('l-follow').addEventListener('click', function () {
        if (!lines.length) return;
        // pick a line that leaves the pole region and returns (a closed one, of middling length)
        var onCanvas = function (l) { return l.pts.every(function (p) { return p[0] > 8 && p[1] > 8 && p[0] < st.w - 8 && p[1] < st.h - 8; }); };
        var pick = lines.filter(function (l) { return src === 'mag' ? l.closed && onCanvas(l) : true; }).sort(function (a, b) { return a.total - b.total; });
        var line = pick[src === 'mag' ? pick.length - 1 : Math.floor(pick.length * 0.35)] || lines[0];
        follow = { line: line, t: 0 }; cross = 0;
        LAB.$('l-follow').disabled = true; update();
      });
      LAB.$('l-cross').addEventListener('click', function () { cross = 5; tick(3); update(); });
      mark(); update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
