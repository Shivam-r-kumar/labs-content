/* Activity 1: two long parallel wires seen end-on (from above). Each wire sits in the circular field of
   the other; F = I L × B gives attraction for currents in the same direction and repulsion for
   opposite currents. A side-view inset shows the wires bowing. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, d1 = 1, d2 = 1, show = '1', t = 0, lines = [], key = '';
  var cx = 0, cy = 0, D = 100;

  function field(x, y) { // model units: wires at x = ±1, y up
    var bx = 0, by = 0;
    [[-1, d1], [1, d2]].forEach(function (w) {
      var dx = x - w[0], dy = y, r2 = Math.max(dx * dx + dy * dy, 1e-6);
      bx += -w[1] * dy / r2; by += w[1] * dx / r2;
    });
    return { x: bx, y: by };
  }
  function build() {
    var k = [st.w, st.h, d1, d2, D].join();
    if (k === key) return;
    key = k; lines = [];
    var sc = D / 2, X = st.w / 2 / sc + 1, Y = st.h / 2 / sc + 1;
    var seeds = d1 === d2 ? [0.45, 0.8, -0.45, -0.8, 1.7, 2.3, 3.2] : [0.18, 0.4, 0.65, 0.85, -0.18, -0.4, -0.65, -0.85];
    seeds.forEach(function (x0) {
      var tr = LAB.traceLine(field, x0, 0, {
        box: [-X, -Y, X, Y], maxSteps: 4000,
        step: function (x, y) { return LAB.clamp(0.12 * Math.min(Math.hypot(x - 1, y), Math.hypot(x + 1, y)), 0.008, 0.08); },
        stop: function (x, y) { return Math.min(Math.hypot(x - 1, y), Math.hypot(x + 1, y)) < 0.05; },
      });
      lines.push({ pts: tr.pts.map(function (p) { return [cx + p[0] * sc, cy - p[1] * sc]; }), closed: tr.closed });
    });
  }

  function update() {
    var att = d1 === d2;
    LAB.$('d-B1').innerHTML = d1 > 0 ? '↑ up the page' : '↓ down the page';
    LAB.$('d-F2').innerHTML = att ? '← towards wire 1' : '→ away from wire 1';
    LAB.$('d-B2').innerHTML = d2 > 0 ? '↓ down the page' : '↑ up the page';
    LAB.$('d-F1').innerHTML = att ? '→ towards wire 2' : '← away from wire 2';
    LAB.$('d-res').innerHTML = att ? '<span class="pos">attract</span>' : '<span class="neg">repel</span>';
    var x = 'Wire 2 sits in the circular field of wire 1. There B<sub>1</sub> points ' + (d1 > 0 ? 'up' : 'down') + ' the page, at right angles to wire 2, so wire 2 feels a force <b>F = I<sub>2</sub>L × B<sub>1</sub></b>, which points ' +
      (att ? '<b>towards</b>' : '<b>away from</b>') + ' wire 1. The same reasoning for wire 1 in the field of wire 2 gives an <b>equal and opposite</b> force (Newton\'s third law). ';
    x += att ? 'So currents in the <b>same direction attract</b>.' : 'So currents in <b>opposite directions repel</b>.';
    x += ' Notice this is the opposite of electric charges, where like charges repel.';
    if (show === 'both') x += att ? ' In the combined field, the fields <b>cancel between the wires</b> (there is a point of zero field in the middle) and lines wrap round both wires, as if pulling them together.' : ' In the combined field, the lines are <b>crowded between the wires</b>, where the two fields add, as if pushing the wires apart.';
    LAB.$('d-explain').innerHTML = x;
  }

  function circles(ctx, wx, wy, dir, strong) {
    [0.35, 0.65, 1, 1.45].forEach(function (k, i) {
      var r = k * D;
      ctx.strokeStyle = k === 1 && strong ? 'rgba(31,116,214,.65)' : 'rgba(31,116,214,.3)'; ctx.lineWidth = k === 1 && strong ? 2 : 1.4;
      ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.stroke();
      [-2.2, 2.2 - i * 0.3].forEach(function (a) {
        var x = wx + r * Math.cos(a), y = wy + r * Math.sin(a), tx = dir * Math.sin(a), ty = -dir * Math.cos(a);
        LAB.arrow(ctx, x - tx * 6, y - ty * 6, tx * 12, ty * 12, 'rgba(31,116,214,.6)', 1.4);
      });
    });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st); t += dt;
    var wide = w >= 600, ib = wide ? { w: 150, h: 140 } : { w: 170, h: 96 };
    ib.x = wide ? w - ib.w - 14 : (w - ib.w) / 2; ib.y = h - ib.h - 12;
    var nD = wide ? Math.min(w * 0.3, 260) : Math.min(w * 0.42, 170), ncx = wide ? (w - ib.w) / 2 : w / 2, ncy = wide ? h / 2 + 14 : 66 + (ib.y - 66) / 2 + 4;
    if (nD !== D || ncx !== cx || ncy !== cy) { D = nD; cx = ncx; cy = ncy; key = ''; }
    ctx.clearRect(0, 0, w, h);
    var x1 = cx - D / 2, x2 = cx + D / 2, wr = Math.max(11, 14 * s), att = d1 === d2;
    if (show === '1') circles(ctx, x1, cy, d1, true);
    else if (show === '2') circles(ctx, x2, cy, d2, true);
    else { build(); lines.forEach(function (l) { LAB.strokeLine(ctx, l.pts, 'rgba(31,116,214,.6)', 1.6, l.closed ? [0.25, 0.75] : [0.5], 5.5); }); }
    // fields at the other wire
    var bl = 46 * s;
    if (show !== '2') { LAB.arrow(ctx, x2, cy - d1 * wr, 0, -d1 * bl, LAB.BCOL, 3.5); LAB.label(ctx, 'B₁', x2 + 12, cy - d1 * (wr + bl * 0.7), { size: 13, weight: 800, color: LAB.BCOL, align: 'left' }); }
    if (show !== '1') { LAB.arrow(ctx, x1, cy + d2 * wr, 0, d2 * bl, LAB.BCOL, 3.5); LAB.label(ctx, 'B₂', x1 - 12, cy + d2 * (wr + bl * 0.7), { size: 13, weight: 800, color: LAB.BCOL, align: 'right' }); }
    // forces
    var fl = 52 * s, f2 = att ? -1 : 1;
    LAB.arrow(ctx, x2 + f2 * (wr + 4), cy, f2 * fl, 0, C.oxford, 4.5);
    LAB.arrow(ctx, x1 - f2 * (wr + 4), cy, -f2 * fl, 0, C.oxford, 4.5);
    LAB.label(ctx, 'F', x2 + f2 * (wr + 4 + fl * 0.5), cy + 15, { size: 13, weight: 800, color: C.oxford });
    LAB.label(ctx, 'F', x1 - f2 * (wr + 4 + fl * 0.5), cy + 15, { size: 13, weight: 800, color: C.oxford });
    LAB.wire(ctx, x1, cy, wr, d1);
    LAB.wire(ctx, x2, cy, wr, d2);
    LAB.label(ctx, 'wire 1', x1, cy + wr + 32, { size: 11.5, color: C.oxford });
    LAB.label(ctx, 'wire 2', x2, cy + wr + 32, { size: 11.5, color: C.oxford });
    LAB.pill(ctx, att ? 'attract' : 'repel', cx, Math.max(cy - D * 0.75, wide ? 70 : 82), { size: 13, bg: att ? C.pos : C.neg });
    // side view inset: the wires bow towards or away from each other
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    LAB.roundRect(ctx, ib.x, ib.y, ib.w, ib.h, 12); ctx.fill(); ctx.stroke(); ctx.restore();
    var top = ib.y + 12, bot = ib.y + ib.h - 22, bow = (att ? 1 : -1) * 7 * (0.55 + 0.45 * Math.sin(t * 3));
    [[ib.x + ib.w * 0.32, d1, 1], [ib.x + ib.w * 0.68, d2, -1]].forEach(function (wv) {
      ctx.strokeStyle = C.pos; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = 0; i <= 20; i++) { var yy = top + (bot - top) * i / 20, xx = wv[0] + wv[2] * bow * Math.sin(Math.PI * i / 20); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
      ctx.stroke();
      var my = (top + bot) / 2;
      LAB.arrow(ctx, wv[0] + wv[2] * bow - 12, my + wv[1] * 8, 0, -wv[1] * 18, C.pos, 2.4);
    });
    LAB.label(ctx, 'side view', ib.x + ib.w / 2, ib.y + ib.h - 10, { size: 10.5, color: C.oxford });
  }

  LAB.register('dir', {
    init: function () {
      st = LAB.canvas(LAB.$('c-dir'), function (x) { st = x; key = ''; });
      LAB.seg('d-1', function (v) { d1 = +v; update(); });
      LAB.seg('d-2', function (v) { d2 = +v; update(); });
      LAB.seg('d-show', function (v) { show = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
