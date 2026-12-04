/* Activity 3: potential of a system of charges at P is the scalar sum V = Σ kqᵢ/rᵢ. */
(function () {
  var C = LAB.COLORS;
  var CYCLE = [1, 2, 3, -1, -2, -3];
  var START = function () { return [{ x: -0.10, y: -0.06, q: 2 }, { x: 0.09, y: -0.08, q: -3 }, { x: 0.02, y: 0.10, q: 1 }]; };
  var st, s = 1, charges = START(), P = { x: -0.02, y: 0.0 }, cx = 0, cy = 0, ppm = 1, drag = null, moved = false;

  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }
  function kv(v) { if (v === 0) return '0 V'; var b = Math.abs(v); return (v < 0 ? '−' : '+') + (b >= 1e3 ? (+(b / 1e3).toPrecision(3)) + ' kV' : (+b.toPrecision(3)) + ' V'); }
  function parts() { return charges.map(function (c) { var r = Math.max(0.01, Math.hypot(P.x - c.x, P.y - c.y)); return { q: c.q, r: r, V: LAB.K * c.q * 1e-6 / r }; }); }

  function update() {
    var ps = parts(), sum = ps.reduce(function (t, p) { return t + p.V; }, 0);
    LAB.$('sy-table').innerHTML = ps.length ? '<table><tr><th>Charge</th><th>rᵢ</th><th>kqᵢ/rᵢ</th></tr>' + ps.map(function (p, i) {
      return '<tr><td>q' + (i + 1) + ' = ' + (p.q > 0 ? '+' : '−') + Math.abs(p.q) + ' μC</td><td>' + (p.r * 100).toFixed(1) + ' cm</td><td class="' + LAB.signClass(p.V) + '">' + kv(p.V) + '</td></tr>';
    }).join('') + '</table>' : 'No charges: V = 0.';
    LAB.$('sy-V').textContent = kv(sum); LAB.$('sy-V').className = LAB.signClass(sum);
    var hasBoth = charges.some(function (c) { return c.q > 0; }) && charges.some(function (c) { return c.q < 0; });
    LAB.$('sy-explain').innerHTML = 'Each charge makes its own potential at P, <b>kqᵢ/rᵢ</b>, as if the others were not there (the <b>superposition principle</b>). Potential is a <b>scalar</b>, so you just add the numbers with their signs; there are no directions or components to worry about, unlike the electric field.' +
      (hasBoth ? ' Positive charges raise V at P and negative charges lower it, so they can cancel: try to find a spot where V<sub>P</sub> = 0.' : '');
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    cx = w / 2; cy = h / 2 + 8; ppm = Math.min(w, h - 50) / 2 * 0.92 / 0.145;
    var P0 = toPx(P), ps = parts();
    charges.forEach(function (c, i) {
      var c0 = toPx(c);
      LAB.dashed(ctx, P0.x, P0.y, c0.x, c0.y, 'rgba(0,33,71,.45)', 1.5);
      if (w > 420) LAB.label(ctx, 'r' + (i + 1) + ' = ' + (ps[i].r * 100).toFixed(0) + ' cm', (P0.x + c0.x) / 2, (P0.y + c0.y) / 2 - 8, { size: 10.5, color: C.oxford });
    });
    charges.forEach(function (c, i) {
      var c0 = toPx(c), rad = 13 + Math.abs(c.q) * 2.5;
      LAB.chargeBall(ctx, c0.x, c0.y, c.q, rad * Math.max(0.8, s), (c.q > 0 ? '+' : '−') + Math.abs(c.q));
      LAB.label(ctx, 'q' + (i + 1), c0.x, c0.y + rad + 12, { size: 11, color: C.muted });
    });
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(P0.x, P0.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', P0.x, P0.y + 1, { size: 10, weight: 800, color: C.oxford });
    var sum = ps.reduce(function (t, p) { return t + p.V; }, 0);
    LAB.pill(ctx, 'V = ' + kv(sum), LAB.clamp(P0.x, 60, w - 60), P0.y - 26 < 50 ? P0.y + 28 : P0.y - 26, { size: 12 });
    LAB.label(ctx, 'charges in μC · drag to move · click a charge to change it', w / 2, h - 14, { size: 11 });
  }

  function hit(p) {
    var P0 = toPx(P);
    if (Math.hypot(p.x - P0.x, p.y - P0.y) < 16) return P;
    for (var i = charges.length - 1; i >= 0; i--) { var c0 = toPx(charges[i]); if (Math.hypot(p.x - c0.x, p.y - c0.y) < 24) return charges[i]; }
    return null;
  }

  function add(q) {
    if (charges.length >= 6) return;
    var ang = charges.length * 1.9;
    charges.push({ x: 0.13 * Math.cos(ang), y: 0.11 * Math.sin(ang), q: q }); update();
  }

  LAB.register('system', {
    init: function () {
      var canvas = LAB.$('c-system');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); moved = false; if (!drag) return false; },
        move: function (p) {
          moved = true;
          drag.x = LAB.clamp((p.x - cx) / ppm, (14 - cx) / ppm, (st.w - 14 - cx) / ppm);
          drag.y = LAB.clamp((p.y - cy) / ppm, (40 - cy) / ppm, (st.h - 30 - cy) / ppm);
          update();
        },
        up: function () {
          if (drag && drag !== P && !moved) { var i = CYCLE.indexOf(drag.q); drag.q = CYCLE[(i + 1) % CYCLE.length]; update(); }
          drag = null;
        },
      });
      LAB.$('sy-addp').addEventListener('click', function () { add(2); });
      LAB.$('sy-addn').addEventListener('click', function () { add(-2); });
      LAB.$('sy-clear').addEventListener('click', function () { charges = START(); P = { x: -0.02, y: 0 }; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
