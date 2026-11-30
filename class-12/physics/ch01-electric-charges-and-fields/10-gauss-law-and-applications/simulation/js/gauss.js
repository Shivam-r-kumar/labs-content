/* Activity 1: Gauss's law. The total flux through any closed surface is q_enclosed / ε₀, whatever its
   shape or size; charges outside add nothing. Field lines are counted as they cross the surface. */
(function () {
  var PER = 5; // field lines per nC
  var st, s = 1, shape = 'circle', R = 110, surf = { fx: 0.5, fy: 0.5 }, charges = [], drag = null, dirty = true, poly = [], counts = { out: 0, in: 0 };
  var PRESETS = {
    one: [[0.5, 0.5, 2]],
    two: [[0.45, 0.5, 3], [0.62, 0.42, -1]],
    mix: [[0.46, 0.55, 2], [0.56, 0.42, -1], [0.86, 0.25, 3]],
  };

  function apply(name) { charges = PRESETS[name].map(function (c) { return { fx: c[0], fy: c[1], q: c[2] }; }); surf = { fx: 0.5, fy: 0.5 }; dirty = true; }
  function buildPoly() {
    var cx = surf.fx * st.w, cy = surf.fy * st.h, r = R * s;
    poly = [];
    if (shape === 'square') { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { poly.push([cx + c[0] * r * 0.9, cy + c[1] * r * 0.9]); }); return; }
    for (var i = 0; i < 90; i++) {
      var a = i / 90 * Math.PI * 2, rr = shape === 'blob' ? r * (1 + 0.24 * Math.sin(3 * a) + 0.14 * Math.cos(5 * a + 1)) : r;
      poly.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  }
  function inside(x, y) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function qEnc() { return charges.filter(function (c) { return inside(c.fx * st.w, c.fy * st.h); }).reduce(function (a, c) { return a + c.q; }, 0); }

  function update() {
    var q = qEnc(), phi = q * 1e-9 / LAB.EPS0, net = counts.out - counts.in, outsideQ = charges.some(function (c) { return !inside(c.fx * st.w, c.fy * st.h); });
    var qq = LAB.$('g-q'); qq.textContent = LAB.fmtE(q, ' nC'); qq.className = LAB.signClass(q);
    LAB.$('g-phi').innerHTML = q === 0 ? '0' : (phi < 0 ? '−' : '') + LAB.sci(Math.abs(phi), 2) + ' N m²/C';
    LAB.$('g-lines').textContent = (net > 0 ? '+' : '') + net + ' (' + counts.out + ' out, ' + counts.in + ' in)';
    var t = '<b>Gauss\'s law</b>: the total flux out of <b>any closed surface</b> equals the charge inside divided by ε₀. ';
    t += 'Try changing the shape and the size: as long as the same charges are inside, the flux stays at ' + (q === 0 ? 'zero' : LAB.sci(Math.abs(phi), 2) + ' N m²/C') + '. ';
    if (outsideQ) t += 'Charges <b>outside</b> change the field on the surface, but every line they send in also comes out, so they add <b>nothing</b> to the total flux. ';
    t += 'The surface you imagine is called a <b>Gaussian surface</b>. It does not have to be a real object.';
    LAB.$('g-explain').innerHTML = t;
  }

  function frame() {
    if (!dirty) return;
    dirty = false;
    var ctx = st.ctx; s = LAB.scale(st);
    ctx.clearRect(0, 0, st.w, st.h);
    buildPoly();
    var rs = 15 * Math.max(0.8, s), pts = charges.map(function (c) { return { x: c.fx * st.w, y: c.fy * st.h, q: c.q }; }), lines = [];
    LAB.fieldLines(ctx, pts, { w: st.w, h: st.h, perUnit: PER, step: 3, stopR: rs, color: 'rgba(0,33,71,.4)', width: 1.3, collect: lines, maxSteps: 1500 });
    counts = { out: 0, in: 0 };
    var marks = [];
    lines.forEach(function (L) {
      for (var i = 1; i < L.pts.length; i++) {
        var a = inside(L.pts[i - 1][0], L.pts[i - 1][1]), b = inside(L.pts[i][0], L.pts[i][1]);
        if (a === b) continue;
        var out = (a && !b) === (L.dir > 0);
        if (out) counts.out++; else counts.in++;
        marks.push([L.pts[i][0], L.pts[i][1], out]);
      }
    });
    ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2.5; ctx.fillStyle = 'rgba(255,194,14,.12)';
    ctx.beginPath(); poly.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    marks.forEach(function (m) { ctx.fillStyle = m[2] ? LAB.COLORS.pos : LAB.COLORS.neg; ctx.beginPath(); ctx.arc(m[0], m[1], 3.5, 0, 7); ctx.fill(); });
    pts.forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, rs, (c.q > 0 ? '+' : '−') + Math.abs(c.q)); });
    LAB.label(ctx, 'Gaussian surface', surf.fx * st.w, Math.min.apply(null, poly.map(function (p) { return p[1]; })) - 12, { size: 12, weight: 700, color: '#002147' });
    LAB.label(ctx, 'charges in nC · ' + PER + ' field lines per nC', st.w / 2, st.h - 14, { size: 11.5 });
    update();
  }

  function hit(p) {
    for (var i = 0; i < charges.length; i++) if (Math.hypot(p.x - charges[i].fx * st.w, p.y - charges[i].fy * st.h) < 24) return i;
    return inside(p.x, p.y) ? 'surf' : null;
  }

  LAB.register('gauss', {
    init: function () {
      var canvas = LAB.$('c-gauss'), off = { x: 0, y: 0 };
      st = LAB.canvas(canvas, function (x) { st = x; dirty = true; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) !== null; },
        down: function (p) { drag = hit(p); if (drag === null) return false; var o = drag === 'surf' ? surf : charges[drag]; off.x = p.x - o.fx * st.w; off.y = p.y - o.fy * st.h; },
        move: function (p) { var o = drag === 'surf' ? surf : charges[drag]; o.fx = LAB.clamp((p.x - off.x) / st.w, 0.05, 0.95); o.fy = LAB.clamp((p.y - off.y) / st.h, 0.06, 0.94); dirty = true; },
        up: function () { drag = null; },
      });
      LAB.seg('g-shape', function (v) { shape = v; dirty = true; });
      LAB.range('g-r', function (v) { return v + '%'; }, function (v) { R = v; dirty = true; });
      document.querySelectorAll('#g-presets [data-p]').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.p); }); });
      apply('one');
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); dirty = true; },
  });
})();
