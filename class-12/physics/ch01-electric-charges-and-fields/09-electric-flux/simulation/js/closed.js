/* Activity 2: count field lines leaving (+) and entering (−) a closed surface. The net count depends
   only on the charge inside; a charge outside sends in exactly as many lines as come out. */
(function () {
  var PER = 8;
  var st, s = 1, R = 100, surf = { fx: 0.5, fy: 0.5 }, charges = [], drag = null, dirty = true, counts = { out: 0, in: 0 }, marks = [];
  var PRESETS = {
    in: [[0.5, 0.5, 1]],
    out: [[0.14, 0.5, 1]],
    dipole: [[0.44, 0.5, 1], [0.56, 0.5, -1]],
    mixed: [[0.5, 0.5, 2], [0.88, 0.3, -1]],
  };

  function apply(name) {
    charges = PRESETS[name].map(function (c) { return { fx: c[0], fy: c[1], q: c[2] }; });
    surf = name === 'out' ? { fx: 0.58, fy: 0.5 } : { fx: 0.5, fy: 0.5 };
    dirty = true;
  }
  function inside(x, y) { return Math.hypot(x - surf.fx * st.w, y - surf.fy * st.h) < R * s; }
  function qIn() { return charges.filter(function (c) { return inside(c.fx * st.w, c.fy * st.h); }).reduce(function (a, c) { return a + c.q; }, 0); }

  function update() {
    var q = qIn(), net = counts.out - counts.in;
    LAB.$('cl-out').textContent = counts.out; LAB.$('cl-in').textContent = counts.in;
    var n = LAB.$('cl-net'); n.textContent = (net > 0 ? '+' : '') + net; n.className = LAB.signClass(net);
    var qq = LAB.$('cl-q'); qq.textContent = q === 0 ? '0' : (q > 0 ? '+' : '−') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'q'; qq.className = LAB.signClass(q);
    var t = 'For a <b>closed</b> surface, count lines going <b>out</b> as positive flux and lines coming <b>in</b> as negative. ';
    if (q === 0 && charges.some(function (c) { return !inside(c.fx * st.w, c.fy * st.h); }) && counts.in > 0)
      t += 'Lines from the charge outside <b>enter on one side and leave on the other</b>: every line in is matched by a line out, so the net flux is <b>zero</b>, however strong that charge is.';
    else if (q === 0) t += 'The total charge inside is zero: every line that leaves the + charge ends on the − charge inside, so the net flux is <b>zero</b>.';
    else t += 'The net number of lines out is ' + PER + ' per unit of charge inside: the net flux is <b>proportional to the charge enclosed</b>. Change the size or shape of the surface: the net count does not change. This is the idea behind <b>Gauss\'s law</b>.';
    LAB.$('cl-explain').innerHTML = t;
  }

  function frame() {
    if (!dirty) return;
    dirty = false;
    var ctx = st.ctx; s = LAB.scale(st);
    ctx.clearRect(0, 0, st.w, st.h);
    var rs = 16 * Math.max(0.8, s);
    var pts = charges.map(function (c) { return { x: c.fx * st.w, y: c.fy * st.h, q: c.q }; });
    var lines = [];
    LAB.fieldLines(ctx, pts, { w: st.w, h: st.h, perUnit: PER, step: 3, stopR: rs, color: 'rgba(0,33,71,.45)', width: 1.4, collect: lines, maxSteps: 1500 });
    // count crossings with the circle
    counts = { out: 0, in: 0 }; marks = [];
    lines.forEach(function (L) {
      for (var i = 1; i < L.pts.length; i++) {
        var a = inside(L.pts[i - 1][0], L.pts[i - 1][1]), b = inside(L.pts[i][0], L.pts[i][1]);
        if (a === b) continue;
        var goingOut = (a && !b) === (L.dir > 0);
        if (goingOut) counts.out++; else counts.in++;
        marks.push({ x: L.pts[i][0], y: L.pts[i][1], out: goingOut });
      }
    });
    // surface
    ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2.5;
    ctx.fillStyle = 'rgba(255,194,14,.10)';
    ctx.beginPath(); ctx.arc(surf.fx * st.w, surf.fy * st.h, R * s, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'closed surface', surf.fx * st.w, surf.fy * st.h - R * s - 12, { size: 12, color: '#002147', weight: 700 });
    marks.forEach(function (m) { ctx.fillStyle = m.out ? LAB.COLORS.pos : LAB.COLORS.neg; ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, 7); ctx.fill(); });
    pts.forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, rs, (c.q > 0 ? '+' : '−') + (Math.abs(c.q) > 1 ? Math.abs(c.q) : '') + 'q'); });
    LAB.label(ctx, 'red dot: line going out · blue dot: line coming in', st.w / 2, st.h - 14, { size: 11.5 });
    update();
  }

  function hit(p) {
    for (var i = 0; i < charges.length; i++) if (Math.hypot(p.x - charges[i].fx * st.w, p.y - charges[i].fy * st.h) < 24) return i;
    if (Math.abs(Math.hypot(p.x - surf.fx * st.w, p.y - surf.fy * st.h) - R * s) < 22 || inside(p.x, p.y)) return 'surf';
    return null;
  }

  LAB.register('closed', {
    init: function () {
      var canvas = LAB.$('c-closed');
      st = LAB.canvas(canvas, function (x) { st = x; dirty = true; });
      var off = { x: 0, y: 0 };
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) !== null; },
        down: function (p) {
          drag = hit(p); if (drag === null) return false;
          var o = drag === 'surf' ? surf : charges[drag]; off.x = p.x - o.fx * st.w; off.y = p.y - o.fy * st.h;
        },
        move: function (p) {
          var o = drag === 'surf' ? surf : charges[drag];
          o.fx = LAB.clamp((p.x - off.x) / st.w, 0.05, 0.95); o.fy = LAB.clamp((p.y - off.y) / st.h, 0.06, 0.94); dirty = true;
        },
        up: function () { drag = null; },
      });
      document.querySelectorAll('#cl-presets [data-p]').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.p); }); });
      LAB.range('cl-r', function (v) { return v + '%'; }, function (v) { R = v; dirty = true; });
      apply('in');
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); dirty = true; },
  });
})();
