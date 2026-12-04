/* Activity 1: equipotentials (yellow) and field lines (Oxford blue) for four arrangements.
   Stage units: V = Σ q/r, matching LAB.field (E = Σ q r̂/r²). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, kind = 'single', showLines = true, showEq = true, charges = [], drag = null, dirty = true;

  function layout() {
    var cx = st.w / 2, cy = st.h / 2 + 8, d = Math.min(st.w * 0.17, 110 * s);
    if (kind === 'single') charges = [{ x: cx, y: cy, q: 1 }];
    if (kind === 'dipole') charges = [{ x: cx - d, y: cy, q: 1 }, { x: cx + d, y: cy, q: -1 }];
    if (kind === 'like') charges = [{ x: cx - d, y: cy, q: 1 }, { x: cx + d, y: cy, q: 1 }];
    if (kind === 'uniform') charges = [];
  }

  function V(x, y) {
    var v = 0;
    for (var i = 0; i < charges.length; i++) { var c = charges[i]; v += c.q / Math.sqrt((x - c.x) * (x - c.x) + (y - c.y) * (y - c.y) + 30); }
    return v;
  }

  var TEXT = {
    single: 'Around a single point charge the equipotential surfaces are <b>spheres</b> centred on the charge (circles in this flat picture). The field lines are radial, so they cross every sphere at <b>right angles</b>. The spheres get further apart as you move out, because V = kQ/r changes more slowly far away.',
    dipole: 'For a dipole the equipotentials bunch around each charge: positive values near +q, negative near −q. The flat surface halfway between them (the vertical line through the middle) is the <b>V = 0</b> equipotential. The curved field lines still cross every equipotential at <b>right angles</b>.',
    like: 'With two equal positive charges the equipotentials near each charge are almost spheres, and further out they merge into one surface around both. Midway between the charges the field is zero, and the equipotentials there make a saddle shape. Field lines still cross equipotentials at <b>right angles</b>.',
    uniform: 'In a uniform field the equipotential surfaces are <b>flat planes</b> at right angles to the field, and equal steps of V are <b>equally spaced</b>. The field points from the + plate (high potential) to the − plate (low potential).',
  };

  function frame() {
    if (!dirty) return; dirty = false;
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (kind === 'uniform') {
      var x0 = Math.max(30, w * 0.12), x1 = w - Math.max(30, w * 0.12), top = 78, bot = h - 34, n = 8;
      ctx.fillStyle = C.pos; LAB.roundRect(ctx, x0 - 12, top, 10, bot - top, 4); ctx.fill();
      ctx.fillStyle = C.neg; LAB.roundRect(ctx, x1 + 2, top, 10, bot - top, 4); ctx.fill();
      if (showEq) for (var i = 1; i < n; i++) {
        var xe = x0 + (x1 - x0) * i / n;
        ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xe, top + 4); ctx.lineTo(xe, bot - 4); ctx.stroke();
        if (w > 420 || i % 2 === 0) LAB.label(ctx, (100 - 100 * i / n).toFixed(0) + ' V', xe, bot + 14, { size: 10.5, color: C.oxford });
      }
      if (showLines) for (var y = top + 26; y < bot - 10; y += Math.max(36, (bot - top) / 8)) LAB.arrow(ctx, x0 + 4, y, x1 - x0 - 10, 0, 'rgba(0,33,71,.55)', 1.6);
      LAB.label(ctx, '100 V', x0 - 7, top - 10, { size: 11, color: C.pos, weight: 700 });
      LAB.label(ctx, '0 V', x1 + 7, top - 10, { size: 11, color: C.neg, weight: 700 });
    } else {
      if (showLines) LAB.fieldLines(ctx, charges, { w: w, h: h, perUnit: w < 500 ? 10 : 14, color: 'rgba(0,33,71,.5)', stopR: 14 });
      if (showEq) {
        var radii = [34, 52, 78, 115, 170, 250].map(function (r) { return r * Math.max(0.75, s); });
        var lv = [];
        radii.forEach(function (r) { lv.push(1 / r); if (kind === 'dipole') lv.push(-1 / r); if (kind === 'like') lv.push(2 / r); });
        if (kind === 'dipole') lv.push(0);
        LAB.isolines(ctx, V, w, h, lv, { cell: 5, color: C.yellow, width: 2.6, maxJump: 0.03 });
      }
      charges.forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, 16, c.q > 0 ? '+' : '−'); });
      if (kind === 'dipole') LAB.pill(ctx, 'V = 0', (charges[0].x + charges[1].x) / 2, 64, { bg: '#fff', color: C.oxford, size: 11 });
    }
  }

  function hit(p) { for (var i = 0; i < charges.length; i++) if (Math.hypot(p.x - charges[i].x, p.y - charges[i].y) < 22) return charges[i]; return null; }

  function setKind(k) { kind = k; layout(); dirty = true; LAB.$('sh-explain').innerHTML = TEXT[k]; }

  LAB.register('shapes', {
    init: function () {
      var canvas = LAB.$('c-shapes');
      st = LAB.canvas(canvas, function (x) { st = x; s = LAB.scale(st); layout(); dirty = true; });
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); if (!drag) return false; },
        move: function (p) { drag.x = LAB.clamp(p.x, 20, st.w - 20); drag.y = LAB.clamp(p.y, 50, st.h - 20); dirty = true; },
        up: function () { drag = null; },
      });
      LAB.seg('sh-kind', setKind);
      LAB.$('sh-lines').addEventListener('change', function (e) { showLines = e.target.checked; dirty = true; });
      LAB.$('sh-eq').addEventListener('change', function (e) { showEq = e.target.checked; dirty = true; });
      setKind('single');
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); dirty = true; },
  });
})();
