/* Activity 3: two bar magnets (like poles repel, unlike poles attract, neutral points where the two
   fields cancel), and cutting a magnet: every piece is a complete magnet with its own N and S.
   Each magnet is 10 cm long with m = 1 A m². The force uses the pole model (poles 8.4 cm apart). */
(function () {
  var C = LAB.COLORS, M_MOM = 1.0, LEN_M = 0.10;
  var st, s = 1, mode = 'two', ppm = 1, L = 100;
  var A = { mx: -0.095, my: 0, ang: 0 }, B = { mx: 0.095, my: 0, ang: 0 };
  var srcs = [], lines = [], nulls = [], dirty = true, nullT = 0, drag = null, dragOff = null;
  var pieces = 1, sep = 1, key = '';

  function build() {
    var w = st.w, h = st.h, cx = w / 2, cy = h / 2 + (w < 600 ? 22 : 12);
    if (mode === 'two') {
      L = Math.min(w * 0.26, h * 0.3, 200); ppm = L / LEN_M;
      srcs = [A, B].map(function (g) {
        var x = LAB.clamp(cx + g.mx * ppm, L * 0.55, w - L * 0.55), y = LAB.clamp(cy + g.my * ppm, 70, h - 40);
        g.mx = (x - cx) / ppm; g.my = (y - cy) / ppm;
        var o = { x: x, y: y, ang: g.ang, len: L, rad: L * 0.13, n: 18, ref: g };
        o.I = MAG.currentFor(o, M_MOM, ppm); return o;
      });
    } else {
      L = Math.min(w * 0.62, h * 0.62, 400); ppm = L / LEN_M;
      var n = pieces, pl = L / n, g = n > 1 ? Math.min(L * 0.16, (w * 0.9 - L) / (n - 1)) * sep : 0, nr = Math.max(3, Math.round(24 / n));
      srcs = [];
      for (var i = 0; i < n; i++) {
        var o = { x: cx + (i - (n - 1) / 2) * (pl + g), y: cy, ang: 0, len: pl, rad: L * 0.11, n: nr, soft: L * 0.02 };
        o.I = MAG.currentFor(o, M_MOM / n, ppm); srcs.push(o);
      }
    }
  }
  function Bf(x, y) { return MAG.B(srcs, x, y); }
  function seeds() { return mode === 'two' ? 7 : [9, 6, 4, 3][Math.round(Math.log2(pieces))]; }

  function trace() {
    lines = MAG.lines(Bf, srcs, { seeds: drag ? 5 : seeds(), spread: 0.8, step: drag ? 6 : 4, w: st.w, h: st.h, max: drag ? 600 : 900 });
  }
  /** Neutral points: local minima of |B| on a grid where B is tiny compared with B near a pole. */
  function findNulls() {
    nulls = [];
    if (mode !== 'two') return;
    var w = st.w, h = st.h, g = Math.max(6, Math.round(Math.min(w, h) / 70)), cols = Math.floor(w / g), rows = Math.floor(h / g), grid = [];
    var ref = MAG.B([srcs[0]], srcs[0].x + srcs[0].len * 0.75, srcs[0].y).mag;
    for (var j = 0; j < rows; j++) { grid.push([]); for (var i = 0; i < cols; i++) grid[j].push(Bf(i * g + g / 2, j * g + g / 2).mag); }
    for (j = 1; j < rows - 1; j++) for (i = 1; i < cols - 1; i++) {
      var v = grid[j][i]; if (v > ref * 0.06) continue;
      var min = true;
      for (var dj = -1; dj <= 1 && min; dj++) for (var di = -1; di <= 1; di++) if ((di || dj) && grid[j + dj][i + di] < v) { min = false; break; }
      if (!min) continue;
      // refine by a small local search
      var x = i * g + g / 2, y = j * g + g / 2, stp = g / 2;
      for (var k = 0; k < 14; k++) {
        var best = Bf(x, y).mag, bx = x, by = y;
        [[stp, 0], [-stp, 0], [0, stp], [0, -stp]].forEach(function (d) { var m2 = Bf(x + d[0], y + d[1]).mag; if (m2 < best) { best = m2; bx = x + d[0]; by = y + d[1]; } });
        if (bx === x && by === y) stp /= 2; x = bx; y = by;
      }
      if (Bf(x, y).mag > ref * 0.02 || srcs.some(function (o) { return MAG.inside(o, x, y, 10); })) continue;
      if (x < 20 || y < 20 || x > w - 20 || y > h - 20) continue;
      if (!nulls.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 30; })) nulls.push({ x: x, y: y });
    }
  }

  /** Pole model: force on magnet B from magnet A (N), in the canvas frame. */
  function force() {
    var d = 0.42 * LEN_M, q = M_MOM / (2 * d), poles = function (o) {
      var ux = Math.cos(o.ang), uy = Math.sin(o.ang), x = (o.x - st.w / 2) / ppm, y = (o.y - st.h / 2) / ppm;
      return [{ x: x + ux * d, y: y + uy * d, q: q }, { x: x - ux * d, y: y - uy * d, q: -q }];
    };
    var pa = poles(srcs[0]), pb = poles(srcs[1]), fx = 0, fy = 0;
    pb.forEach(function (b) { pa.forEach(function (a) { var dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy), k = 1e-7 * a.q * b.q / (r * r * r); fx += k * dx; fy += k * dy; }); });
    return { x: fx, y: fy, mag: Math.hypot(fx, fy) };
  }
  function facing() {
    var ends = function (o) { var ux = Math.cos(o.ang) * o.len / 2, uy = Math.sin(o.ang) * o.len / 2; return [{ p: 'N', x: o.x + ux, y: o.y + uy }, { p: 'S', x: o.x - ux, y: o.y - uy }]; };
    var best = null, ea = ends(srcs[0]), eb = ends(srcs[1]);
    ea.forEach(function (a) { eb.forEach(function (b) { var d = Math.hypot(a.x - b.x, a.y - b.y); if (!best || d < best.d) best = { a: a.p, b: b.p, d: d }; }); });
    // side-on: both ends of one magnet are about the same distance from the nearest end of the other
    var dist = function (p, q) { return Math.hypot(p.x - q.x, p.y - q.y); };
    var na = ea[best.a === 'N' ? 0 : 1], nb = eb[best.b === 'N' ? 0 : 1];
    if (Math.abs(dist(na, eb[0]) - dist(na, eb[1])) < srcs[1].len * 0.3) best.side = 'B';
    else if (Math.abs(dist(nb, ea[0]) - dist(nb, ea[1])) < srcs[0].len * 0.3) best.side = 'A';
    return best;
  }

  function update() {
    if (!srcs.length) return;
    var t, f;
    if (mode === 'two') {
      var F = force(), fc = facing(), sx = srcs[1].x - srcs[0].x, sy = srcs[1].y - srcs[0].y, rep = F.x * sx + F.y * sy > 0;
      LAB.$('t-head').textContent = 'Between the magnets';
      LAB.$('t-l1').textContent = 'Poles facing each other'; LAB.$('t-v1').textContent = fc.side ? 'side-on (' + fc.side + ' sideways)' : fc.a + ' (A) and ' + fc.b + ' (B)';
      LAB.$('t-l2').textContent = 'Force on magnet B'; LAB.$('t-v2').textContent = (F.mag * 1e3 >= 0.01 ? (+(F.mag * 1e3).toPrecision(2)) : '<0.01') + ' mN';
      LAB.$('t-l3').textContent = 'The magnets'; LAB.$('t-v3').textContent = rep ? 'repel' : 'attract';
      LAB.$('t-v3').className = rep ? 'pos' : '';
      f = '<span class="eq">F = (μ₀/4π) q<sub>1</sub>q<sub>2</sub>/r²</span> for each pair of poles, added up (q<sub>m</sub> = m/2l = ' + (M_MOM / (0.84 * LEN_M)).toFixed(1) + ' A m)';
      if (nulls.length) {
        var n0 = nulls[0], ba = MAG.B([srcs[0]], n0.x, n0.y), bb = MAG.B([srcs[1]], n0.x, n0.y);
        f += '<br>At the neutral point: <span class="eq">B<sub>A</sub> + B<sub>B</sub> = 0</span><br>|B<sub>A</sub>| = ' + MAG.fmtT(MAG.tesla(ba.mag, ppm)) + ', |B<sub>B</sub>| = ' + MAG.fmtT(MAG.tesla(bb.mag, ppm)) + ', opposite directions';
      }
      LAB.$('t-formula').innerHTML = f;
      var like = fc.a === fc.b;
      t = fc.side ? 'Magnet ' + fc.side + ' is <b>side-on</b>: its N and S are about the same distance from the other magnet\'s nearest pole, so one end is pulled and the other pushed. It feels mainly a <b>turning effect</b>, and would swing round until <b>unlike poles</b> face each other.'
        : like ? '<b>Like poles</b> (' + fc.a + ' and ' + fc.b + ') face each other, so the magnets <b>repel</b>. Their field lines push away from each other and do not join up.'
        : '<b>Unlike poles</b> (' + fc.a + ' and ' + fc.b + ') face each other, so the magnets <b>attract</b>. Field lines run straight across the gap from one magnet into the other.';
      t += nulls.length ? ' The white circle' + (nulls.length > 1 ? 's mark <b>neutral points</b>' : ' marks a <b>neutral point</b>') + ': there the fields of the two magnets are <b>equal and opposite</b>, so B = 0 and a compass would not point anywhere.'
        : ' There is no neutral point near the gap here, because the two fields add rather than cancel. Flip magnet B to make like poles face.';
    } else {
      var n = pieces;
      LAB.$('t-head').textContent = 'The pieces';
      LAB.$('t-l1').textContent = 'Number of pieces'; LAB.$('t-v1').textContent = n + ' (' + n + ' N, ' + n + ' S)';
      LAB.$('t-l2').textContent = 'Length of each piece'; LAB.$('t-v2').textContent = (10 / n) + ' cm';
      LAB.$('t-l3').textContent = 'Moment of each piece'; LAB.$('t-v3').textContent = (+(M_MOM / n).toPrecision(3)) + ' A m²';
      LAB.$('t-v3').className = '';
      LAB.$('t-formula').innerHTML = '<span class="eq">m = q<sub>m</sub> × 2l</span>: each cut halves the length 2l, the pole strength stays the same, so <span class="eq">m<sub>piece</sub> = m/' + n + '</span> = <b>' + (+(M_MOM / n).toPrecision(3)) + ' A m²</b>';
      t = n === 1 ? 'One magnet with an N pole and an S pole. What happens if you <b>cut it in half</b> to separate the N from the S? Press <b>Cut</b>.'
        : 'You now have <b>' + n + ' complete magnets</b>, each with its own <b>N and S</b>. Cutting never isolates a pole: new poles appear at every cut. There are <b>no magnetic monopoles</b>, which is why magnetic field lines have no beginning or end.' + (n < 8 ? ' Cut again!' : '') + ' Facing ends are unlike poles, so neighbouring pieces <b>attract</b>.';
    }
    LAB.$('t-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var k = [w, h, mode].join();
    if (k !== key) { key = k; dirty = true; }
    if (sep < 1) { sep = Math.min(1, sep + dt / 0.6); dirty = true; }
    if (dirty) {
      build();
      if (mode === 'two' || sep >= 1) { trace(); }
      else lines = [];
      nullT -= dt;
      if (!drag || nullT <= 0) { findNulls(); nullT = 0.25; }
      dirty = false; update();
    }
    ctx.clearRect(0, 0, w, h);
    MAG.drawLines(ctx, lines, { w: w, h: h, every: 150, skip: function (x, y) { return srcs.some(function (o) { return MAG.inside(o, x, y, 4); }); } });
    srcs.forEach(function (o, i) {
      MAG.drawMagnet(ctx, o);
      if (mode === 'two') LAB.label(ctx, i ? 'B' : 'A', o.x, o.y - Math.abs(Math.sin(o.ang)) * o.len / 2 - Math.abs(Math.cos(o.ang)) * o.rad - 13, { size: 13, weight: 800, color: C.oxford });
    });
    if (mode === 'two') {
      nulls.forEach(function (q) {
        ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        LAB.pill(ctx, 'B = 0', q.x, q.y + 22, { bg: '#fff', color: C.oxford, size: 11 });
      });
      var F = force(), sx = srcs[1].x - srcs[0].x, sy = srcs[1].y - srcs[0].y, rep = F.x * sx + F.y * sy > 0;
      if (F.mag > 0) {
        var len = LAB.clamp(18 + 18 * Math.log10(1 + F.mag * 1e4), 20, 70) * Math.max(0.8, s), ux = F.x / F.mag, uy = F.y / F.mag;
        [[srcs[1], 1], [srcs[0], -1]].forEach(function (pr) {
          // the arrow starts just outside the magnet, on the side it is pushed towards
          var o = pr[0], dx = ux * pr[1], dy = uy * pr[1], e = edge(o, dx, dy) + 8;
          LAB.arrow(ctx, o.x + dx * e, o.y + dy * e, dx * len, dy * len, C.oxford, 3.5);
        });
      }
      var pillY = h - 22;
      LAB.pill(ctx, rep ? 'repel' : 'attract', w - 14, pillY, { align: 'right', size: 12, bg: rep ? C.pos : C.oxford });
    } else {
      LAB.label(ctx, pieces === 1 ? 'one magnet, 10 cm' : pieces + ' pieces, each a complete magnet', w / 2, h - 16, { size: 12, color: C.oxford });
      if (pieces > 1 && sep >= 1) srcs.slice(0, -1).forEach(function (o, i) {
        var x = (o.x + o.len / 2 + srcs[i + 1].x - srcs[i + 1].len / 2) / 2;
        ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, o.y - o.rad - 16); ctx.lineTo(x, o.y + o.rad + 16); ctx.stroke(); ctx.restore();
      });
    }
  }

  /** True if any corner, edge midpoint or the centre of magnet a lies inside magnet b. */
  function overlaps(a, b) {
    var ux = Math.cos(a.ang), uy = Math.sin(a.ang);
    for (var i = -2; i <= 2; i++) for (var j = -1; j <= 1; j++) {
      var qx = a.x + i / 2 * ux * a.len / 2 - j * uy * a.rad, qy = a.y + i / 2 * uy * a.len / 2 + j * ux * a.rad;
      if (MAG.inside(b, qx, qy, 6)) return true;
    }
    return false;
  }
  /** Distance from a magnet's centre to its edge along the unit direction (dx, dy). */
  function edge(o, dx, dy) {
    var du = Math.abs(dx * Math.cos(o.ang) + dy * Math.sin(o.ang)), dv = Math.abs(-dx * Math.sin(o.ang) + dy * Math.cos(o.ang));
    return Math.min(du > 1e-6 ? o.len / 2 / du : 1e9, dv > 1e-6 ? o.rad / dv : 1e9);
  }

  function hit(p) {
    if (mode !== 'two') return null;
    for (var i = srcs.length - 1; i >= 0; i--) if (MAG.inside(srcs[i], p.x, p.y, 8)) return srcs[i];
    return null;
  }

  LAB.register('two', {
    init: function () {
      var canvas = LAB.$('c-two');
      st = LAB.canvas(canvas, function (x) { st = x; dirty = true; });
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); if (!drag) return false; dragOff = { x: p.x - drag.x, y: p.y - drag.y }; },
        move: function (p) {
          var g = drag.ref, cx = st.w / 2, cy = st.h / 2 + (st.w < 600 ? 22 : 12);
          var x = LAB.clamp(p.x - dragOff.x, L * 0.3, st.w - L * 0.3), y = LAB.clamp(p.y - dragOff.y, 70, st.h - 40);
          var other = drag === srcs[0] ? srcs[1] : srcs[0];
          // magnets cannot overlap
          var test = { x: x, y: y, ang: drag.ang, len: drag.len, rad: drag.rad };
          if (overlaps(test, other) || overlaps(other, test)) return;
          g.mx = (x - cx) / ppm; g.my = (y - cy) / ppm; dirty = true;
        },
        up: function () { drag = null; dirty = true; },
      });
      LAB.seg('t-mode', function (v) {
        mode = v; dirty = true;
        LAB.$('t-two-btns').style.display = v === 'two' ? '' : 'none';
        LAB.$('t-cut-btns').style.display = v === 'cut' ? '' : 'none';
      });
      LAB.$('t-cut-btns').style.display = 'none';
      LAB.$('t-flip').addEventListener('click', function () { B.ang += Math.PI; dirty = true; });
      LAB.$('t-turn').addEventListener('click', function () { B.ang += Math.PI / 2; dirty = true; });
      LAB.$('t-reset').addEventListener('click', function () { A.mx = -0.095; A.my = 0; A.ang = 0; B.mx = 0.095; B.my = 0; B.ang = 0; dirty = true; });
      LAB.$('t-cut').addEventListener('click', function () { if (pieces < 8 && sep >= 1) { pieces *= 2; sep = 0; dirty = true; } LAB.$('t-cut').disabled = pieces >= 8; });
      LAB.$('t-join').addEventListener('click', function () { pieces = 1; sep = 1; dirty = true; LAB.$('t-cut').disabled = false; });
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); dirty = true; },
  });
})();
