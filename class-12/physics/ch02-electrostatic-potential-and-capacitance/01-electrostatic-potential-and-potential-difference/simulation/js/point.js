/* Activity 2: potential of a point charge, V = kQ/r (work per unit charge to bring a test charge
   from infinity), and the potential difference V_B − V_A between two draggable probes. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, Q = 5, rings = true, graph = true;
  var A = { x: 0.12, y: -0.05 }, B = { x: -0.12, y: 0.16 };   // metres from the source charge
  var RMIN = 0.03, view = 0.5, cx = 0, cy = 0, ppm = 1, heat = null, heatKey = '', drag = null;

  function V(p) { var r = Math.max(RMIN, Math.hypot(p.x, p.y)); return LAB.K * Q * 1e-6 / r; }
  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }
  function toM(p) { return { x: (p.x - cx) / ppm, y: (p.y - cy) / ppm }; }
  function kv(v) { if (v === 0) return '0 V'; var a = Math.abs(v); return (v < 0 ? '−' : '+') + (a >= 1e3 ? (+(a / 1e3).toPrecision(3)) + ' kV' : (+a.toPrecision(3)) + ' V'); }
  function uc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; }

  function update() {
    var va = V(A), vb = V(B), d = vb - va, rA = Math.hypot(A.x, A.y), rB = Math.hypot(B.x, B.y);
    LAB.$('v-VA').textContent = kv(va); LAB.$('v-VA').className = LAB.signClass(va);
    LAB.$('v-VB').textContent = kv(vb); LAB.$('v-VB').className = LAB.signClass(vb);
    LAB.$('v-dV').textContent = kv(d);
    LAB.$('v-rA').textContent = '(r = ' + (rA * 100).toFixed(0) + ' cm)';
    LAB.$('v-rB').textContent = '(r = ' + (rB * 100).toFixed(0) + ' cm)';
    var Wt = 1e-6 * d;
    LAB.$('v-formula').innerHTML = '<span class="eq">V = W/q = kQ/r</span><br>Work to move a +1 μC test charge from A to B:<br><span class="eq">W = q (V<sub>B</sub> − V<sub>A</sub>)</span> = <b>' + (Wt === 0 ? '0' : LAB.sci(Wt, 2, true)) + ' J</b>';
    var t;
    if (Q === 0) t = 'With no source charge there is no field, so every point is at the same potential (zero) and moving a test charge anywhere costs no work.';
    else {
      t = 'The potential at a point is the <b>work done per unit charge</b> to bring a small positive test charge slowly from <b>infinity</b> to that point. Around a ' + (Q > 0 ? 'positive' : 'negative') + ' charge V = kQ/r is ' +
        (Q > 0 ? '<b>positive</b> and grows as you come closer' : '<b>negative</b>, because the charge pulls the test charge in: the field does the work, not you') + '. It falls off as 1/r, so doubling the distance halves V.';
      if (Math.abs(rA - rB) < 0.01) t += ' A and B are now the same distance from Q, so <b>V<sub>B</sub> − V<sub>A</sub> = 0</b>: moving a charge between them costs no net work.';
      else t += ' Moving from A to B ' + (d > 0 ? 'goes <b>up</b> in potential, so you must do positive work on a positive charge.' : 'goes <b>down</b> in potential, so the field does the work for a positive charge.') + ' Only the start and end points matter, not the route.';
    }
    LAB.$('v-explain').innerHTML = t;
  }

  /** Low-resolution colour map of V, cached until Q or the view changes. */
  function buildHeat(w, h) {
    var key = [Q, Math.round(w), Math.round(h)].join();
    if (key === heatKey) return;
    heatKey = key;
    var cell = 4, cw = Math.ceil(w / cell), ch = Math.ceil(h / cell);
    heat = document.createElement('canvas'); heat.width = cw; heat.height = ch;
    var hc = heat.getContext('2d'), img = hc.createImageData(cw, ch), Vmax = LAB.K * 10e-6 / RMIN;
    for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) {
      var p = toM({ x: i * cell + cell / 2, y: j * cell + cell / 2 }), v = V(p);
      // fades with distance roughly like V itself, so the colour is strong only near the charge
      var a = v === 0 ? 0 : Math.min(1, Math.pow(Math.abs(v) / (Vmax * 0.3), 0.85));
      var o = (j * cw + i) * 4;
      if (v > 0) { img.data[o] = 220; img.data[o + 1] = 20; img.data[o + 2] = 60; }
      else { img.data[o] = 31; img.data[o + 1] = 116; img.data[o + 2] = 214; }
      img.data[o + 3] = Math.round(a * 150);
    }
    hc.putImageData(img, 0, 0);
  }

  function probe(ctx, p, name, color) {
    var q = toPx(p);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(q.x, q.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(q.x - 15, q.y); ctx.lineTo(q.x - 5, q.y); ctx.moveTo(q.x + 5, q.y); ctx.lineTo(q.x + 15, q.y);
    ctx.moveTo(q.x, q.y - 15); ctx.lineTo(q.x, q.y - 5); ctx.moveTo(q.x, q.y + 5); ctx.lineTo(q.x, q.y + 15); ctx.stroke();
    ctx.restore();
    LAB.label(ctx, name, q.x, q.y + 1, { size: 11, weight: 800, color: color });
    LAB.pill(ctx, name + ': ' + kv(V(p)), q.x, q.y - 26, { bg: '#fff', color: C.oxford, size: 11.5 });
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var showGraph = graph && w > 560;
    cx = showGraph ? w * 0.4 : w / 2; cy = h / 2 + 8;
    ppm = Math.min(cx, h / 2) * 0.95 / 0.3;
    buildHeat(w, h);
    if (Q !== 0) { ctx.imageSmoothingEnabled = true; ctx.drawImage(heat, 0, 0, w, h); }
    // equal-potential rings
    if (rings && Q !== 0) {
      [0.05, 0.10, 0.15, 0.20, 0.30, 0.40].forEach(function (r) {
        ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, r * ppm, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        var lx = cx + r * ppm * Math.cos(-0.5), ly = cy + r * ppm * Math.sin(-0.5);
        var underGraph = showGraph && lx > w - Math.min(230, w * 0.3) - 70 && ly < 48 + 190;
        if (lx < w - 30 && ly > 20 && !underGraph) LAB.label(ctx, kv(LAB.K * Q * 1e-6 / r), lx + 4, ly - 6, { size: 10, align: 'left', color: C.oxford });
      });
    }
    // A → B line
    var pa = toPx(A), pb = toPx(B);
    LAB.dashed(ctx, pa.x, pa.y, pb.x, pb.y, 'rgba(0,33,71,.55)', 1.8);
    LAB.chargeBall(ctx, cx, cy, Q, 20, Q === 0 ? '0' : (Q > 0 ? '+' : '−') + Math.abs(Q));
    LAB.label(ctx, 'Q', cx, cy + 32, { size: 12, color: C.oxford });
    probe(ctx, A, 'A', C.oxford);
    probe(ctx, B, 'B', '#7a5d10');
    // V–r graph
    if (showGraph) {
      var gw = Math.min(230, w * 0.3), gh = 150, gx = w - gw - 24, gy = 48;
      var vmax = Math.abs(LAB.K * 10e-6 / 0.05) || 1, top = Q >= 0 ? LAB.K * Math.max(1, Math.abs(Q)) * 1e-6 / 0.05 : 0, bot = Q < 0 ? -LAB.K * Math.abs(Q) * 1e-6 / 0.05 : 0;
      if (top === 0 && bot === 0) top = vmax;
      var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 50, y0: bot, y1: top, xl: 'r (cm)', yl: 'V', xt: [0, 25, 50] });
      LAB.plot(ctx, g, function (r) { return r < 3 ? NaN : LAB.K * Q * 1e-6 / (r / 100); }, 0, 50, Q >= 0 ? C.pos : C.neg, 2.5, [gx, gy, gw, gh]);
      [[A, C.oxford], [B, '#7a5d10']].forEach(function (pp) {
        var r = Math.hypot(pp[0].x, pp[0].y) * 100;
        if (r <= 50) { ctx.fillStyle = pp[1]; ctx.beginPath(); ctx.arc(g.x(r), g.y(V(pp[0])), 5, 0, Math.PI * 2); ctx.fill(); }
      });
      LAB.label(ctx, 'V = kQ/r', gx + gw - 4, Q < 0 ? gy + gh - 14 : gy + 12,{ size: 12, align: 'right', color: C.oxford });
    }
    LAB.label(ctx, 'colour shows V: crimson positive, blue negative · rings 5, 10, 15, 20, 30, 40 cm', w / 2, h - 14, { size: 11 });
  }

  function hit(p) {
    var a = toPx(A), b = toPx(B);
    if (Math.hypot(p.x - a.x, p.y - a.y) < 20) return A;
    if (Math.hypot(p.x - b.x, p.y - b.y) < 20) return B;
    return null;
  }

  LAB.register('point', {
    init: function () {
      var canvas = LAB.$('c-point');
      st = LAB.canvas(canvas, function (x) { st = x; heatKey = ''; });
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); if (!drag) return false; },
        move: function (p) {
          var m = toM({ x: LAB.clamp(p.x, 10, st.w - 10), y: LAB.clamp(p.y, 10, st.h - 10) }), r = Math.hypot(m.x, m.y);
          if (r < RMIN + 0.01) { var k = (RMIN + 0.01) / (r || 1); m.x *= k; m.y *= k; }
          drag.x = m.x; drag.y = m.y; update();
        },
        up: function () { drag = null; },
      });
      LAB.range('v-Q', uc, function (v) { Q = v; update(); });
      LAB.$('v-rings').addEventListener('change', function (e) { rings = e.target.checked; });
      LAB.$('v-graph').addEventListener('change', function (e) { graph = e.target.checked; heatKey = ''; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
