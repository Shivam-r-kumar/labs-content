/* Activity 1: a bar magnet and a solenoid side by side. Both are 10 cm long with radius 1.3 cm, and the
   solenoid (300 turns, 2.5 A) has the same moment m = NIA = 0.398 A m² as the magnet, so their fields
   match point for point. A twin compass shows the same reading in both. */
(function () {
  var C = LAB.COLORS, LEN_M = 0.10, RAD_M = 0.013, NT = 300, IT = 2.5;
  var M_MOM = NT * IT * Math.PI * RAD_M * RAD_M;
  var st, s = 1, show = 'lines', loops = false, over = false, key = '';
  var regs = [], mag = null, sol = null, ppm = 1, linesM = [], linesS = [], filM = [], filS = [];
  var q = { x: 0.07, y: -0.04 }, drag = false, phase = 0;

  function layout() {
    var w = st.w, h = st.h, side = w >= 620 && w / h > 1.15;
    regs = side ? [{ x0: 0, y0: 0, x1: w / 2, y1: h }, { x0: w / 2, y0: 0, x1: w, y1: h }]
      : [{ x0: 0, y0: 0, x1: w, y1: h / 2 }, { x0: 0, y0: h / 2, x1: w, y1: h }];
    var rw = regs[0].x1 - regs[0].x0, rh = regs[0].y1 - regs[0].y0;
    var L = Math.min(rw * 0.5, rh * (side ? 0.4 : 0.6), 250);
    ppm = L / LEN_M;
    // keep the top region's source clear of the hint
    var dy = side ? 10 : 14;
    mag = { x: (regs[0].x0 + regs[0].x1) / 2, y: (regs[0].y0 + regs[0].y1) / 2 + dy, ang: 0, len: L, rad: RAD_M * ppm, n: 26 };
    sol = { x: (regs[1].x0 + regs[1].x1) / 2, y: (regs[1].y0 + regs[1].y1) / 2 + (side ? dy : 0), ang: 0, len: L, rad: RAD_M * ppm, n: 14, soft: RAD_M * ppm * 0.16 };
    mag.I = MAG.currentFor(mag, M_MOM, ppm);
    sol.I = MAG.currentFor(sol, M_MOM, ppm);
  }
  function BfM(x, y) { return MAG.B([mag], x, y); }
  function BfS(x, y) { return MAG.B([sol], x, y); }
  function region(i) { return { x0: regs[i].x0, y0: regs[i].y0, w: regs[i].x1, h: regs[i].y1, margin: 0 }; }

  function rebuild() {
    var k = [st.w, st.h, show].join();
    if (k === key) return;
    key = k; layout();
    var o = { seeds: 9, spread: 0.75, step: 3.5, max: 1100 };
    if (show === 'lines' || over) {
      linesM = MAG.lines(BfM, [mag], Object.assign({}, o, region(0)));
      linesS = MAG.lines(BfS, [sol], Object.assign({}, o, region(1)));
    }
    if (show === 'filings') {
      var rw = regs[0].x1 - regs[0].x0, rh = regs[0].y1 - regs[0].y0, n = Math.round(rw * rh / 230);
      var mk = function (src, Bf, r) {
        var f = MAG.filings(function (x, y) { return Bf(x + r.x0, y + r.y0); }, rw, rh, n, { seed: 11, bref: Bf(src.x + src.len * 0.85, src.y).mag, inside: function (x, y) { return MAG.inside(src, x + r.x0, y + r.y0, 3); } });
        f.forEach(function (p) { p.x += r.x0; p.y += r.y0; });
        return f;
      };
      filM = mk(mag, BfM, regs[0]); filS = mk(sol, BfS, regs[1]);
    }
    q = place(q);
    update();
  }

  /** Keeps the twin compass inside its region and outside the source. */
  function place(p) {
    var r = compR(), rw = regs[0].x1 - regs[0].x0, rh = regs[0].y1 - regs[0].y0;
    var x = LAB.clamp(p.x * ppm, -(mag.x - regs[0].x0) + r + 4, rw - (mag.x - regs[0].x0) - r - 4);
    var y = LAB.clamp(p.y * ppm, -(mag.y - regs[0].y0) + r + 4, rh - (mag.y - regs[0].y0) - r - 22);
    var hx = mag.len / 2 + r, hy = mag.rad + r;
    if (Math.abs(x) < hx && Math.abs(y) < hy) { if (hx - Math.abs(x) < hy - Math.abs(y)) x = Math.sign(x || 1) * hx; else y = Math.sign(y || 1) * hy; }
    return { x: x / ppm, y: y / ppm };
  }
  function compR() { return Math.max(12, 16 * s); }

  function update() {
    if (!mag) return;
    var bm = BfM(mag.x + q.x * ppm, mag.y + q.y * ppm), bs = BfS(sol.x + q.x * ppm, sol.y + q.y * ppm);
    var Bm = MAG.tesla(bm.mag, ppm), Bs = MAG.tesla(bs.mag, ppm), diff = Math.abs(Bs - Bm) / Bm * 100;
    var da = Math.abs(Math.atan2(bm.y, bm.x) - Math.atan2(bs.y, bs.x)) * 180 / Math.PI; if (da > 180) da = 360 - da;
    LAB.$('s-pos').textContent = (q.x * 100).toFixed(1) + ' cm, ' + (-q.y * 100).toFixed(1) + ' cm';
    LAB.$('s-Bm').textContent = MAG.fmtT(Bm);
    LAB.$('s-Bs').textContent = MAG.fmtT(Bs);
    LAB.$('s-diff').textContent = diff.toFixed(1) + ' % · ' + da.toFixed(1) + '°';
    LAB.$('s-formula').innerHTML = 'Solenoid: <span class="eq">m = NIA</span> = ' + NT + ' × ' + IT + ' A × π(' + (RAD_M * 100).toFixed(1) + ' × 10<sup>−2</sup> m)²<br>= <b>' + M_MOM.toFixed(3) + ' A m²</b>, the same as the bar magnet.' +
      '<br>Far along the axis, for both: <span class="eq">B = (μ₀/4π)(2m/r³)</span>';
    var r = Math.hypot(q.x, q.y), t;
    t = 'The two pictures are <b>the same</b>: lines leave one end, loop round and go back in at the other end, and inside they run straight along the axis. The twin compasses point the same way and read within <b>' + diff.toFixed(1) + ' %</b>. ';
    if (r > 0.12) t += 'Far away both look like a <b>magnetic dipole</b> of moment m = ' + M_MOM.toFixed(3) + ' A m².';
    else if (Math.abs(q.x) > LEN_M / 2) t += 'Off the end, the solenoid end where the current looks <b>anticlockwise</b> acts as the N pole, just like the magnet\'s N end.';
    else t += 'Beside the middle the field is weak and points back from N to S, for both.';
    if (loops) t += ' <b>Inside a magnet</b>, electrons circulating in atoms act as tiny current loops. Next to each other their currents run in <b>opposite directions and cancel</b>, so only the current round the <b>outside surface</b> is left, which is exactly a solenoid.';
    else if (over) t += ' The crimson dashed lines are the solenoid\'s, laid over the magnet: they fall on top of the magnet\'s lines.';
    else if (show === 'filings') t += ' The iron filings make the same pattern round both.';
    else t += ' Tick <b>Show the tiny current loops</b> to see why.';
    LAB.$('s-explain').innerHTML = t;
  }

  function drawLoopsInset(ctx) {
    var narrow = regs[1].x0 === 0, R = narrow ? 18 : Math.max(26, Math.min(50, (regs[0].y1 - regs[0].y0) * 0.14)), bw = Math.max(2 * R + 20, 96);
    var x = regs[0].x1 - bw / 2 - 8, y = regs[0].y1 - R - 46;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = C.line; LAB.roundRect(ctx, x - bw / 2, y - R - 10, bw, 2 * R + 50, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(31,116,214,.12)'; ctx.fill(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; ctx.stroke();
    // tiny loops on a grid, all anticlockwise (seen from the N end)
    var cell = R / 2.2, lr = cell * 0.36;
    for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
      var cx = x + i * cell, cy = y + j * cell;
      if (Math.hypot(cx - x, cy - y) > R - lr - 2) continue;
      ctx.strokeStyle = 'rgba(0,33,71,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, lr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = C.pos; MAG.head(ctx, cx + lr, cy, -Math.PI / 2, 3.2);
    }
    // net current round the edge
    ctx.strokeStyle = C.pos; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, R + 3, 0, Math.PI * 2); ctx.stroke();
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(function (a) { ctx.fillStyle = C.pos; MAG.head(ctx, x + Math.cos(a) * (R + 3), y + Math.sin(a) * (R + 3), a - Math.PI / 2, 6); });
    ctx.restore();
    LAB.label(ctx, 'end view (N end)', x, y + R + 15, { size: 10.5, color: C.oxford, weight: 700 });
    LAB.label(ctx, 'currents cancel', x, y + R + 29, { size: 10.5, color: C.oxford });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    rebuild();
    phase += dt * 0.6;
    ctx.clearRect(0, 0, w, h);
    // the two regions
    ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.beginPath();
    if (regs[1].x0 > 0) { ctx.moveTo(regs[1].x0, 10); ctx.lineTo(regs[1].x0, h - 10); } else { ctx.moveTo(10, regs[1].y0); ctx.lineTo(w - 10, regs[1].y0); }
    ctx.stroke(); ctx.restore();
    [0, 1].forEach(function (i) {
      var R = regs[i];
      ctx.save(); ctx.beginPath(); ctx.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); ctx.clip();
      if (show === 'lines') MAG.drawLines(ctx, i ? linesS : linesM, { w: R.x1, h: R.y1, every: 150, skip: function (x, y) { return MAG.inside(i ? sol : mag, x, y, 4); } });
      else MAG.drawFilings(ctx, i ? filS : filM, Math.max(5, 8 * s));
      if (i === 0 && over) {
        var dx = mag.x - sol.x, dy = mag.y - sol.y;
        ctx.save(); ctx.translate(dx, dy); ctx.setLineDash([5, 5]);
        MAG.drawLines(ctx, linesS, { color: 'rgba(220,20,60,.75)', width: 1.6, every: 1e9 });
        ctx.restore();
      }
      ctx.restore();
    });
    MAG.drawMagnet(ctx, mag);
    if (loops) { // faint loops drawn on the magnet, like the turns of a solenoid
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2;
      for (var k = 0; k < 9; k++) { var u = mag.x - mag.len / 2 + mag.len * (k + 0.5) / 9; ctx.beginPath(); ctx.ellipse(u, mag.y, mag.len / 30, mag.rad * 0.92, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
      ctx.restore();
    }
    MAG.drawSolenoid(ctx, sol, { turns: 14, I: 1, phase: phase });
    LAB.label(ctx, 'N', sol.x + sol.len / 2 + 12, sol.y - sol.rad - 10, { size: 13, weight: 800, color: C.pos });
    LAB.label(ctx, 'S', sol.x - sol.len / 2 - 12, sol.y - sol.rad - 10, { size: 13, weight: 800, color: C.neg });
    // region captions along the bottom of each region
    LAB.pill(ctx, 'Bar magnet · m = ' + M_MOM.toFixed(3) + ' A m²', loops ? regs[0].x0 + 12 : (regs[0].x0 + regs[0].x1) / 2, regs[0].y1 - 16, { bg: '#fff', color: C.oxford, size: 11, align: loops ? 'left' : undefined });
    LAB.pill(ctx, 'Solenoid · ' + NT + ' turns, ' + IT + ' A', (regs[1].x0 + regs[1].x1) / 2, regs[1].y1 - 16, { bg: '#fff', color: C.oxford, size: 11 });
    if (loops) drawLoopsInset(ctx);
    // twin compasses
    [[mag, BfM], [sol, BfS]].forEach(function (pr, i) {
      var o = pr[0], x = o.x + q.x * ppm, y = o.y + q.y * ppm, b = pr[1](x, y);
      MAG.compass(ctx, x, y, compR(), Math.atan2(b.y, b.x), { ring: drag ? C.pos : C.oxford });
    });
  }

  function hit(p) {
    if (!mag) return false;
    return [mag, sol].some(function (o) { return Math.hypot(p.x - (o.x + q.x * ppm), p.y - (o.y + q.y * ppm)) < compR() + 8; });
  }

  LAB.register('same', {
    init: function () {
      var canvas = LAB.$('c-same');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      if (st.w) rebuild();
      var which = 0;
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; which = p.x >= regs[1].x0 && p.y >= regs[1].y0 ? 1 : 0; drag = true; },
        move: function (p) { var o = which ? sol : mag; q = place({ x: (p.x - o.x) / ppm, y: (p.y - o.y) / ppm }); update(); },
        up: function () { drag = false; },
      });
      LAB.seg('s-show', function (v) { show = v; key = ''; update(); });
      LAB.$('s-loops').addEventListener('change', function (e) { loops = e.target.checked; update(); });
      LAB.$('s-over').addEventListener('change', function (e) { over = e.target.checked; key = ''; update(); });
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
