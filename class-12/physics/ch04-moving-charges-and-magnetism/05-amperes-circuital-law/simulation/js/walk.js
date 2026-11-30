/* Activity 1: walk round a closed loop (circle, square or irregular) near a long straight wire,
   adding up B·dl step by step, and compare the total with μ0 I_enclosed. Model in metres, y up;
   the current flows out of the page, so B circulates anticlockwise. */
(function () {
  var C = LAB.COLORS, NSEG = 900, TWALK = 6;
  var st, s = 1, I = 5, shape = 'circle', dir = 1;
  var wire = { x: 0.015, y: 0.01 }, ctr = { x: 0, y: 0 };
  var ppm = 1, ox = 0, oy = 0, path = null, walk = null, finished = false, rows = [], drag = null, grab = null;

  function shapePt(t) {
    var a = 2 * Math.PI * t;
    if (shape === 'circle') return { x: 0.08 * Math.cos(a), y: 0.08 * Math.sin(a) };
    if (shape === 'square') {
      var h = 0.07, cs = [[h, -h], [h, h], [-h, h], [-h, -h], [h, -h]], u = t * 4, k = Math.min(3, Math.floor(u)), f = u - k;
      return { x: cs[k][0] + (cs[k + 1][0] - cs[k][0]) * f, y: cs[k][1] + (cs[k + 1][1] - cs[k][1]) * f };
    }
    var r = 0.075 * (1 + 0.22 * Math.sin(3 * a) + 0.12 * Math.cos(5 * a) + 0.08 * Math.sin(2 * a + 1));
    return { x: r * Math.cos(a), y: r * Math.sin(a) };
  }
  function Bat(x, y) {
    var dx = x - wire.x, dy = y - wire.y, r2 = dx * dx + dy * dy, k = 2e-7 * I / r2; // μ0I/2πr² × (−dy, dx)
    return { x: -k * dy, y: k * dx };
  }
  function build() {
    var pts = [], c = [], cum = [0], minD = 1;
    for (var i = 0; i <= NSEG; i++) {
      var t = dir > 0 ? i / NSEG : 1 - i / NSEG, p = shapePt(t % 1);
      pts.push({ x: ctr.x + p.x, y: ctr.y + p.y });
    }
    for (i = 0; i < NSEG; i++) {
      var a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, B = Bat(mx, my);
      var v = B.x * (b.x - a.x) + B.y * (b.y - a.y);
      c.push(v); cum.push(cum[i] + v);
      minD = Math.min(minD, Math.hypot(a.x - wire.x, a.y - wire.y));
    }
    var total = cum[NSEG], wind = Math.round(total / (LAB.MU0 * I));
    path = { pts: pts, c: c, cum: cum, total: total, enc: wind * I, onPath: minD * ppm < 9 };
  }
  function reset() { walk = null; finished = false; path = null; }
  function T(v) { return v === 0 ? '0' : LAB.sci(v, 2, true); }

  function table() {
    var el = LAB.$('w-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Each finished walk is added to a table here.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>Loop</th><th>Wire</th><th>∮B·dl (T m)</th><th>μ<sub>0</sub>I<sub>enc</sub></th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + r.shape + (r.dir < 0 ? ' ↻' : ' ↺') + '</td><td>' + (r.enc ? 'inside' : 'outside') + '</td><td>' + LAB.sci(r.total, 2, true) + '</td><td>' + T(LAB.MU0 * r.enc) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    if (!path) build();
    var enc = path.enc, mu = LAB.MU0 * enc, sofar = walk ? path.cum[Math.floor(walk.t * NSEG)] : finished ? path.total : 0;
    LAB.$('w-enc').innerHTML = path.onPath ? 'wire on the loop!' : (enc === 0 ? '0 A <small>(wire outside)</small>' : (enc > 0 ? '+' : '−') + Math.abs(enc) + ' A');
    LAB.$('w-sum').innerHTML = (walk || finished ? T(sofar) + ' T m' : '—') + (walk ? ' <small>(' + Math.round(walk.t * 100) + '% of the way)</small>' : '');
    LAB.$('w-mu').innerHTML = T(mu) + ' T m';
    LAB.$('w-formula').innerHTML = '<span class="eq">∮ B·dl = μ<sub>0</sub>I<sub>enc</sub></span><br>μ<sub>0</sub>I<sub>enc</sub> = 4π × 10<sup>−7</sup> × ' + (enc < 0 ? '(' + enc + ')' : enc) + ' = <b>' + T(mu) + ' T m</b>' +
      (finished ? '<br>Your walk gave ∮ B·dl = <b>' + T(path.total) + ' T m</b> ' + (Math.abs(path.total - mu) <= 1e-3 * LAB.MU0 * I + 1e-15 ? '✓ the same' : '') : '');
    var t, names = { circle: 'circle', square: 'square', blob: 'irregular loop' };
    if (path.onPath) t = 'The wire is sitting right on the loop, so it is neither inside nor outside. Drag it clearly <b>inside</b> or <b>outside</b> the loop.';
    else if (walk) {
      t = 'At each small step dl, the walker multiplies the part of <b>B along the step</b> by the step length and adds it on. ';
      t += enc ? (shape === 'circle' && Math.hypot(ctr.x - wire.x, ctr.y - wire.y) < 0.002 ? 'On a circle centred on the wire, B is always along the path and the same size, so the total grows steadily.' : 'Where the path runs along the field lines it adds a lot; where it cuts across them it adds very little; further from the wire B is weaker but the path round it is longer.')
        : 'Some steps go <b>with</b> the field (crimson) and some go <b>against</b> it (blue). Watch the total.';
    } else if (finished) {
      if (enc) {
        var kinds = {}; rows.forEach(function (r) { if (r.enc) kinds[r.shape] = 1; });
        t = 'The total came to <b>μ<sub>0</sub>I<sub>enc</sub> = ' + T(mu) + ' T m</b>, exactly as Ampère\'s law says, for a ' + (shape === 'circle' && Math.hypot(ctr.x - wire.x, ctr.y - wire.y) < 0.002 ? 'circle centred on the wire.' : names[shape] + ' that does not follow the field lines.') +
          (Object.keys(kinds).length >= 2 ? ' Every shape you walked gave <b>the same answer</b>: only the current threading the loop matters, not its shape or size.' : ' Try a different shape, or drag the loop off-centre, and walk again.');
        if (dir < 0) t += ' Walking <b>clockwise</b> reverses every dl, so the total is <b>negative</b>. The sign rule: curl the fingers of your right hand along the walk; current along your thumb counts as positive.';
      } else t = 'The wire is <b>outside</b> the loop. The crimson steps (with the field) and the blue steps (against it) <b>cancel exactly</b>, so ∮ B·dl = 0, even though B is not zero anywhere on the loop. A current outside the loop adds nothing.';
    } else t = 'The field lines of a long straight wire are circles round it. <b>Ampère\'s circuital law</b> says: go once round <b>any closed loop</b>, adding up B·dl at every step, and the total is <b>μ<sub>0</sub> times the current threading the loop</b>. Press <b>Walk round the loop</b> to test it.';
    LAB.$('w-explain').innerHTML = t;
  }

  function toPx(p) { return [ox + p.x * ppm, oy - p.y * ppm]; }
  function layout() {
    var nppm = Math.min(st.w - 40, st.h - 110) / 0.32, nox = st.w / 2, noy = st.h / 2 + 18;
    if (nppm !== ppm || nox !== ox || noy !== oy) { ppm = nppm; ox = nox; oy = noy; path = null; }
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    layout();
    if (!path) { build(); update(); }
    if (walk) {
      walk.t = Math.min(1, walk.t + dt / TWALK);
      if (walk.t >= 1) {
        walk = null; finished = true;
        rows.push({ shape: { circle: 'Circle', square: 'Square', blob: 'Irregular' }[shape], dir: dir, enc: path.enc, total: path.total });
        LAB.$('w-go').disabled = false; table();
      }
      update();
    }
    ctx.clearRect(0, 0, w, h);
    var wp = toPx(wire);
    // field circles round the wire
    [0.02, 0.04, 0.06, 0.09, 0.12, 0.16, 0.21].forEach(function (r, i) {
      var rp = r * ppm;
      ctx.strokeStyle = 'rgba(31,116,214,.22)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(wp[0], wp[1], rp, 0, Math.PI * 2); ctx.stroke();
      var a = -0.6 - i * 0.7, x = wp[0] + rp * Math.cos(a), y = wp[1] + rp * Math.sin(a);
      LAB.arrow(ctx, x + 6 * Math.sin(a), y - 6 * Math.cos(a), 10 * Math.sin(a), -10 * Math.cos(a), 'rgba(31,116,214,.5)', 1.3);
    });
    // the loop, and the part already walked coloured by the sign of B·dl
    var P = path.pts, n = walk ? Math.floor(walk.t * NSEG) : finished ? NSEG : 0;
    ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(0,33,71,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); P.forEach(function (p, i) { var q = toPx(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.restore();
    if (n > 0) {
      ctx.save(); ctx.lineWidth = 6; ctx.lineCap = 'round';
      var i0 = 0;
      while (i0 < n) {
        var sg = path.c[i0] >= 0, i1 = i0;
        while (i1 < n && (path.c[i1] >= 0) === sg) i1++;
        ctx.strokeStyle = sg ? 'rgba(220,20,60,.85)' : 'rgba(31,116,214,.85)';
        ctx.beginPath(); for (var j = i0; j <= i1; j++) { var q = toPx(P[j]); if (j === i0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); } ctx.stroke();
        i0 = i1;
      }
      ctx.restore();
    }
    [0.125, 0.375, 0.625, 0.875].forEach(function (f) {
      var k = Math.floor(f * NSEG), a = toPx(P[k]), b = toPx(P[k + 4]), m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      LAB.arrow(ctx, a[0] - (b[0] - a[0]) / m * 7, a[1] - (b[1] - a[1]) / m * 7, (b[0] - a[0]) / m * 14, (b[1] - a[1]) / m * 14, C.oxford, 2.2);
    });
    // the wire
    LAB.wire(ctx, wp[0], wp[1], Math.max(10, 13 * s), 1);
    LAB.label(ctx, 'I = ' + I + ' A', wp[0], wp[1] + Math.max(10, 13 * s) + 13, { size: 12, weight: 700, color: C.pos });
    // the walker: B, dl and B·dl at this step
    if (walk) {
      var k = Math.floor(walk.t * NSEG), p0 = P[k], p1 = P[Math.min(NSEG, k + 1)], q0 = toPx(p0);
      var B = Bat(p0.x, p0.y), Bm = Math.hypot(B.x, B.y) || 1e-12, Bref = 2e-7 * I / 0.08, bl = 14 + LAB.clamp(Bm / Bref, 0, 2) * 30 * s;
      var tx = p1.x - p0.x, ty = p1.y - p0.y, tm = Math.hypot(tx, ty) || 1, dl = 36 * s;
      ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q0[0], q0[1], 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      LAB.arrow(ctx, q0[0], q0[1], tx / tm * dl, -ty / tm * dl, C.oxford, 3);
      LAB.arrow(ctx, q0[0], q0[1], B.x / Bm * bl, -B.y / Bm * bl, LAB.BCOL, 3);
      LAB.label(ctx, 'B', q0[0] + B.x / Bm * (bl + 10), q0[1] - B.y / Bm * (bl + 10), { size: 12, weight: 800, color: LAB.BCOL });
      LAB.label(ctx, 'dl', q0[0] + tx / tm * (dl + 11), q0[1] - ty / tm * (dl + 11), { size: 12, weight: 800, color: C.oxford });
      var c = path.c[Math.min(NSEG - 1, k)], cosv = c / (Bm * tm * 1 || 1);
      LAB.pill(ctx, Math.abs(cosv) < 0.08 ? 'B ⟂ dl: adds ≈ 0' : cosv > 0 ? 'B·dl > 0' : 'B·dl < 0', LAB.clamp(q0[0], 60, w - 60), q0[1] + (q0[1] > oy ? 30 : -30), { bg: '#fff', color: cosv > 0.08 ? C.pos : cosv < -0.08 ? C.neg : C.oxford, size: 11.5 });
    }
    var sum = walk ? path.cum[Math.floor(walk.t * NSEG)] : finished ? path.total : null;
    var wide = w >= 600;
    if (sum !== null) LAB.pill(ctx, 'Σ B·dl = ' + (sum === 0 ? '0' : LAB.sci(sum, 2, false)) + ' T m', wide ? w - 14 : w / 2, h - 22, { align: wide ? 'right' : undefined, size: 12.5 });
    if (wide) LAB.label(ctx, 'arrows: B (blue), dl (dark) · path: crimson adds, blue subtracts', 16, h - 22, { size: 10.5, align: 'left' });
  }

  function inside(p) {
    // winding test on the screen polygon of the loop
    var P = path.pts, wn = 0;
    for (var i = 0; i < NSEG; i += 3) {
      var a = toPx(P[i]), b = toPx(P[Math.min(NSEG, i + 3)]);
      if (a[1] <= p.y) { if (b[1] > p.y && (b[0] - a[0]) * (p.y - a[1]) - (p.x - a[0]) * (b[1] - a[1]) > 0) wn++; }
      else if (b[1] <= p.y && (b[0] - a[0]) * (p.y - a[1]) - (p.x - a[0]) * (b[1] - a[1]) < 0) wn--;
    }
    return wn !== 0;
  }
  function hit(p) {
    if (!path) return null;
    var q = toPx(wire);
    if (Math.hypot(p.x - q[0], p.y - q[1]) < 22) return 'wire';
    if (inside(p)) return 'loop';
    return null;
  }

  LAB.register('walk', {
    init: function () {
      var canvas = LAB.$('c-walk');
      st = LAB.canvas(canvas, function (x) { st = x; path = null; });
      layout();
      LAB.drag(canvas, {
        hover: function (p) { return !walk && !!hit(p); },
        down: function (p) {
          if (walk) return false;
          drag = hit(p); if (!drag) return false;
          var o = drag === 'wire' ? wire : ctr; grab = { x: (p.x - ox) / ppm - o.x, y: (oy - p.y) / ppm - o.y };
        },
        move: function (p) {
          var o = drag === 'wire' ? wire : ctr, lim = 0.16;
          var x = LAB.clamp((LAB.clamp(p.x, 14, st.w - 14) - ox) / ppm - grab.x, -(st.w / 2 - 16) / ppm, (st.w / 2 - 16) / ppm);
          var y = LAB.clamp((oy - LAB.clamp(p.y, 50, st.h - 14)) / ppm - grab.y, -lim, lim);
          o.x = x; o.y = y; reset(); update();
        },
        up: function () { drag = null; },
      });
      LAB.range('w-I', function (v) { return v + ' A'; }, function (v) { I = v; reset(); update(); });
      LAB.seg('w-shape', function (v) { shape = v; reset(); update(); });
      LAB.seg('w-dir', function (v) { dir = +v; reset(); update(); });
      LAB.$('w-go').addEventListener('click', function () { layout(); if (!path) build(); if (path.onPath) { update(); return; } walk = { t: 0 }; finished = false; LAB.$('w-go').disabled = true; update(); });
      LAB.$('w-clear').addEventListener('click', function () { rows = []; table(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
