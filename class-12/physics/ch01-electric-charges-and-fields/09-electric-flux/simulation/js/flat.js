/* Activity 1: flux through a flat surface in a uniform field, Δφ = E ΔS cos θ. The surface is seen
   edge-on; the field lines that cross it are highlighted. */
(function () {
  var st, s = 1, E = 5, A = 6, th = 30, setTh;

  function update() {
    var c = Math.cos(th * Math.PI / 180), phi = E * 100 * A * 0.01 * c;
    LAB.$('fl-cos').textContent = Math.abs(c) < 0.005 ? '0' : c.toFixed(3);
    var el = LAB.$('fl-phi'); el.innerHTML = (Math.abs(phi) < 0.005 ? '0' : phi.toFixed(2)) + ' N m²/C'; el.className = phi > 0.005 ? 'pos' : phi < -0.005 ? 'neg' : '';
    var t = 'Flux measures <b>how much field passes through</b> a surface: picture it as the number of field lines crossing it. Only the part of the field along the <b>normal</b> n̂ gets through, so Δφ = E ΔS cos θ. ';
    if (th < 3) t += 'Face-on (θ = 0°) every line crosses: the flux is the <b>largest</b> it can be, E ΔS.';
    else if (Math.abs(th - 90) < 3) t += 'Edge-on (θ = 90°) the lines slide past without crossing: the flux is <b>zero</b>.';
    else if (th > 90) t += 'With θ over 90° the field goes through the surface <b>against</b> n̂, so the flux is <b>negative</b>. Flux is a scalar with a sign.';
    else t += 'Tilting the surface shrinks the area the field "sees" to ΔS cos θ, the shaded bracket, so fewer lines cross.';
    LAB.$('fl-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var cx = w * 0.5, cy = h * 0.5, half = (0.12 + 0.05 * A) * h * 0.9 / 2 + 10;
    var rad = th * Math.PI / 180, nx = Math.cos(rad), ny = -Math.sin(rad), tx = -ny, ty = nx; // n̂ and the surface direction
    var span = Math.abs(half * ty), gap = Math.max(14, 30 * s - E * 1.2 * s);
    // field lines: crossing ones highlighted
    for (var y = gap / 2; y < h; y += gap) {
      var crosses = E > 0 && Math.abs(y - cy) <= span;
      ctx.save(); ctx.globalAlpha = E === 0 ? 0.1 : crosses ? 1 : 0.35;
      LAB.arrow(ctx, 10, y, w - 20, 0, crosses ? LAB.COLORS.pos : '#56677f', crosses ? 2.2 : 1.4);
      ctx.restore();
    }
    // projected area bracket
    if (span > 4) {
      ctx.fillStyle = 'rgba(255,194,14,.18)'; ctx.fillRect(cx - 4, cy - span, 8, span * 2);
      ctx.strokeStyle = '#d9a400'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 60 * s, cy - span); ctx.lineTo(cx - 48 * s, cy - span); ctx.lineTo(cx - 48 * s, cy + span); ctx.lineTo(cx - 60 * s, cy + span); ctx.stroke();
      LAB.label(ctx, 'ΔS cos θ', cx - 64 * s, cy, { align: 'right', size: 12, color: '#7a5d10', weight: 700 });
    }
    // the surface (edge-on) as a thick bar with a soft face
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(ty, tx));
    ctx.fillStyle = 'rgba(0,33,71,.12)'; ctx.fillRect(-half, -10, half * 2, 20);
    ctx.fillStyle = '#002147'; LAB.roundRect(ctx, -half, -4, half * 2, 8, 4); ctx.fill();
    ctx.restore();
    // normal vector
    LAB.arrow(ctx, cx, cy, nx * 80 * s, ny * 80 * s, LAB.COLORS.yellow, 4);
    LAB.label(ctx, 'n̂', cx + nx * 96 * s, cy + ny * 96 * s, { size: 15, weight: 800, color: '#7a5d10' });
    // angle arc between E (→) and n̂
    ctx.strokeStyle = '#7a5d10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, -rad, true); ctx.stroke();
    LAB.label(ctx, 'θ = ' + th + '°', cx + 44, cy + (th > 90 ? 22 : -16), { size: 12.5, weight: 700, color: '#002147', align: 'left' });
    LAB.pill(ctx, 'E →', w - 14, 18, { align: 'right', size: 12 });
  }

  LAB.register('flat', {
    init: function () {
      var canvas = LAB.$('c-flat');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function turn(p) {
        var a = Math.atan2(-(p.y - st.h / 2), p.x - st.w / 2) * 180 / Math.PI;
        setTh(Math.round(LAB.clamp(Math.abs(a), 0, 180)));
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: turn, move: turn });
      LAB.range('fl-E', function (v) { return v * 100 + ' N/C'; }, function (v) { E = v; update(); });
      LAB.range('fl-A', function (v) { return (v / 100).toFixed(2) + ' m²'; }, function (v) { A = v; update(); });
      setTh = LAB.range('fl-th', function (v) { return v + '°'; }, function (v) { th = v; update(); });
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
