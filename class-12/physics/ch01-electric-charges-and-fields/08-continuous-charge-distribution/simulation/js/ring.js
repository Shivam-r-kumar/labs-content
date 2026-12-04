/* Activity 3: field on the axis of a uniformly charged ring, E = kQx/(x²+R²)^(3/2).
   Opposite elements dq give dE whose sideways parts cancel; the field is zero at the centre and
   peaks at x = R/√2. */
(function () {
  var Q = 10e-9, st, s = 1, R = 6, x = 8, setX, box;
  function E(xc, Rc) { var xm = xc / 100, Rm = Rc / 100; return LAB.K * Q * xm / Math.pow(xm * xm + Rm * Rm, 1.5); }

  function update() {
    var e = E(x, R), xm = R / Math.SQRT2;
    LAB.$('rg-E').innerHTML = x === 0 ? '0 N/C' : LAB.sci(e, 2) + ' N/C';
    LAB.$('rg-xm').innerHTML = xm.toFixed(1) + ' cm, E = ' + LAB.sci(E(xm, R), 2) + ' N/C';
    var t = 'Split the ring into tiny pieces dq. Each gives a field dE at P. For every piece there is one directly <b>opposite</b>, and the <b>sideways parts of their fields cancel</b>, leaving only the parts along the axis. That is why E points straight along the axis. ';
    if (x === 0) t += 'At the <b>centre</b> (x = 0) the pieces pull equally in every direction, so <b>E = 0</b>.';
    else if (x > 3 * R) t += 'Far away (x ≫ R) the ring looks like a point charge: E ≈ kQ/x².';
    else t += 'Moving out from the centre, E first grows (the pieces no longer cancel) and then falls (they are further away), so it is <b>strongest at x = R/√2</b>.';
    LAB.$('rg-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = h * 0.44, ax = Math.min(140 * s + 30, w * 0.25), ppc = (w - ax - 40) / 32; // pixels per cm along the axis
    var ry = R * ppc, rx = ry * 0.32, cy = top * 0.55 + 10;
    // axis
    ctx.strokeStyle = '#c9d3e1'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax - rx - 20, cy); ctx.lineTo(w - 16, cy); ctx.stroke();
    // ring (back half, then front half over the axis)
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(220,20,60,.45)'; ctx.beginPath(); ctx.ellipse(ax, cy, rx, Math.min(ry, top * 0.5), 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    var Px = ax + x * ppc, ryy = Math.min(ry, top * 0.5);
    // two opposite elements and their fields at P
    var top1 = { x: ax, y: cy - ryy }, bot1 = { x: ax, y: cy + ryy };
    if (x > 0) {
      [top1, bot1].forEach(function (el) {
        var dx = Px - el.x, dy = cy - el.y, L = Math.hypot(dx, dy), k = 70 * s;
        LAB.dashed(ctx, el.x, el.y, Px, cy, 'rgba(220,20,60,.3)', 1);
        LAB.arrow(ctx, Px, cy, dx / L * k, dy / L * k, 'rgba(220,20,60,.8)', 2.5);
        LAB.dashed(ctx, Px + dx / L * k, cy + dy / L * k, Px + dx / L * k, cy, 'rgba(0,33,71,.4)', 1);
      });
      var along = 70 * s * (x * ppc) / Math.hypot(x * ppc, ryy) * 2;
      LAB.arrow(ctx, Px, cy, along, 0, LAB.COLORS.oxford, 5);
      LAB.pill(ctx, 'E', Px + along + 14, cy - 14, { size: 11.5 });
    }
    ctx.strokeStyle = LAB.COLORS.pos; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(ax, cy, rx, ryy, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    [top1, bot1].forEach(function (el) { LAB.charge(ctx, el.x, el.y, 1, 8); });
    LAB.label(ctx, 'dq', ax - 18, cy - ryy, { size: 12, color: '#a00f2d', weight: 700 });
    LAB.label(ctx, 'R', ax + 10, cy - ryy / 2, { size: 13, weight: 800, color: '#002147', align: 'left' });
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = '#002147'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Px, cy, 8, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', Px, cy + 20, { size: 13, weight: 800, color: '#002147' });
    // graph of E(x)
    var em = E(R / Math.SQRT2, R), ymax = Math.max(em, E(3 / Math.SQRT2, 3)) * 1.1;
    box = [ax, top + 34, w - ax - 40, h - top - 84];
    var g = LAB.graph(ctx, box[0], box[1], box[2], box[3], { x0: 0, x1: 30, y0: 0, y1: ymax, xl: 'x (cm)', yl: 'E on the axis', xt: [0, 10, 20, 30], yt: [] });
    LAB.plot(ctx, g, function (c) { return E(c, R); }, 0, 30, LAB.COLORS.oxford, 2.5, box);
    var xm = R / Math.SQRT2; LAB.dashed(ctx, g.x(xm), box[1], g.x(xm), box[1] + box[3], 'rgba(255,194,14,.9)', 2);
    LAB.label(ctx, 'R/√2', g.x(xm), box[1] - 6, { size: 11, color: '#7a5d10' });
    ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(x), g.y(E(x, R)), 6, 0, 7); ctx.fill();
  }

  LAB.register('ring', {
    init: function () {
      var canvas = LAB.$('c-ring');
      st = LAB.canvas(canvas, function (z) { st = z; });
      function fromPointer(p) {
        var ax = Math.min(140 * LAB.scale(st) + 30, st.w * 0.25), ppc = (st.w - ax - 40) / 32;
        setX(LAB.clamp(Math.round((p.x - ax) / ppc * 2) / 2, 0, 30));
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: fromPointer, move: fromPointer });
      LAB.range('rg-R', function (v) { return v + ' cm'; }, function (v) { R = v; update(); });
      setX = LAB.range('rg-x', function (v) { return v + ' cm'; }, function (v) { x = v; update(); });
      LAB.$('rg-max').addEventListener('click', function () { setX(Math.round(R / Math.SQRT2 * 2) / 2); });
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
