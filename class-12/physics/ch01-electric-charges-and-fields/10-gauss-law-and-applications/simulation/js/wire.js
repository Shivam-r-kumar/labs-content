/* Activity 2: Gauss's law applied to an infinite line charge (cylindrical Gaussian surface,
   E = λ/2πε₀r) and an infinite plane sheet (pillbox, E = σ/2ε₀, independent of distance). */
(function () {
  var st, s = 1, kind = 'wire', den = 4, r = 6, setR;

  function E(rc) { var d = den * 1e-9; return kind === 'wire' ? d / (2 * Math.PI * LAB.EPS0 * rc / 100) : d / (2 * LAB.EPS0); }

  function update() {
    var lab = LAB.$('w-den-label');
    lab.firstChild.textContent = (kind === 'wire' ? 'Line charge density λ' : 'Surface charge density σ') + ' ';
    LAB.$('w-den-out').textContent = den + (kind === 'wire' ? ' nC/m' : ' nC/m²');
    LAB.$('w-E').innerHTML = LAB.sci(E(r), 3) + ' N/C';
    if (kind === 'wire') {
      LAB.$('w-steps').innerHTML = 'Gaussian surface: a <b>cylinder</b> of radius r and length l around the wire.<br>' +
        'Curved surface: E ⟂ surface, flux = E × 2πrl<br>End caps: E along the caps, flux = 0<br>Charge inside = λl<br>' +
        '<span class="eq">E · 2πrl = λl / ε₀ ⇒ E = λ / (2πε₀ r)</span>';
      LAB.$('w-explain').innerHTML = 'By symmetry the field of an infinite straight wire points <b>radially outward</b> and has the same size all round at a given distance. Choosing a cylinder that matches this symmetry makes ∮E·dS easy. The result: E falls off as <b>1/r</b>, more slowly than the 1/r² of a point charge. Double r and E halves.';
    } else {
      LAB.$('w-steps').innerHTML = 'Gaussian surface: a <b>pillbox</b> (short cylinder) through the sheet, end area A.<br>' +
        'Each end cap: E ⟂ cap, flux = EA (two caps: 2EA)<br>Curved side: E along it, flux = 0<br>Charge inside = σA<br>' +
        '<span class="eq">2EA = σA / ε₀ ⇒ E = σ / (2ε₀)</span>';
      LAB.$('w-explain').innerHTML = 'The field of an infinite charged sheet points <b>straight away from it</b> on both sides. The answer has <b>no r in it</b>: the field is the same at every distance. A nearer patch of sheet pulls harder but a wider area of sheet pulls at a slant, and the two effects exactly balance. Move the pillbox: E does not change.';
    }
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w > 620, sw = wide ? w * 0.55 : w, sh = wide ? h : h * 0.55;
    var cx = sw / 2, cy = sh / 2, ppc = Math.min(sw * 0.42, sh * 0.42) / 20; // px per cm (20 cm max)
    var rp = Math.max(8, r * ppc), len = sh * 0.62;
    if (kind === 'wire') {
      // wire
      ctx.fillStyle = '#DC143C'; ctx.fillRect(cx - 3, 8, 6, sh - 16);
      for (var y = 22; y < sh - 10; y += 26) LAB.label(ctx, '+', cx, y, { color: '#fff', size: 9, weight: 800 });
      // cylinder
      ctx.save(); ctx.setLineDash([7, 5]); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,194,14,.12)';
      ctx.fillRect(cx - rp, cy - len / 2, rp * 2, len); ctx.strokeRect(cx - rp, cy - len / 2, rp * 2, len);
      [cy - len / 2, cy + len / 2].forEach(function (yy) { ctx.beginPath(); ctx.ellipse(cx, yy, rp, rp * 0.28, 0, 0, 7); ctx.stroke(); });
      ctx.restore();
      // radial field arrows at the curved surface
      for (var k = 0; k < 4; k++) {
        var yy = cy - len / 2 + (k + 0.5) * len / 4;
        LAB.arrow(ctx, cx + rp, yy, 34 * s, 0, LAB.COLORS.pos, 2.5); LAB.arrow(ctx, cx - rp, yy, -34 * s, 0, LAB.COLORS.pos, 2.5);
      }
      LAB.label(ctx, 'r', cx + rp / 2, cy - len / 2 - 16, { size: 13, weight: 800, color: '#002147' });
      LAB.dashed(ctx, cx, cy - len / 2 - 6, cx + rp, cy - len / 2 - 6, '#002147', 1.5);
      LAB.label(ctx, 'l', cx + rp + 14, cy, { size: 13, weight: 800, color: '#002147', align: 'left' });
    } else {
      // sheet edge-on, pillbox through it with caps at ±r
      ctx.fillStyle = 'rgba(220,20,60,.85)'; ctx.fillRect(cx - 4, 8, 8, sh - 16);
      for (y = 22; y < sh - 10; y += 26) LAB.label(ctx, '+', cx, y, { color: '#fff', size: 9, weight: 800 });
      var ph = len * 0.45, half = Math.min(rp, sw / 2 - 40);
      ctx.save(); ctx.setLineDash([7, 5]); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,194,14,.12)';
      ctx.fillRect(cx - half, cy - ph / 2, half * 2, ph); ctx.strokeRect(cx - half, cy - ph / 2, half * 2, ph);
      [cx - half, cx + half].forEach(function (xx) { ctx.beginPath(); ctx.ellipse(xx, cy, ph * 0.22, ph / 2, 0, 0, 7); ctx.stroke(); });
      ctx.restore();
      for (k = 0; k < 3; k++) {
        var y2 = cy - ph / 2 + (k + 0.5) * ph / 3;
        LAB.arrow(ctx, cx + half, y2, 34 * s, 0, LAB.COLORS.pos, 2.5); LAB.arrow(ctx, cx - half, y2, -34 * s, 0, LAB.COLORS.pos, 2.5);
      }
      LAB.label(ctx, 'A', cx + half + 4, cy - ph / 2 - 12, { size: 13, weight: 800, color: '#002147' });
      LAB.label(ctx, 'r', cx + half / 2, cy + ph / 2 + 14, { size: 13, weight: 800, color: '#002147' });
    }
    // graph
    var gx = wide ? sw + 50 : 56, gy = wide ? h * 0.18 : sh + 28, gw = wide ? w - sw - 80 : w - 90, gh = wide ? h * 0.55 : h - sh - 76;
    var ymax = kind === 'wire' ? E(1) * 1.05 : E(1) * 2;
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 20, y0: 0, y1: ymax, xl: 'r (cm)', yl: 'E (N/C)', xt: [0, 5, 10, 15, 20], yt: [] });
    LAB.plot(ctx, g, function (c) { return c < 0.5 ? NaN : E(c); }, 0.5, 20, LAB.COLORS.oxford, 2.5, [gx, gy, gw, gh]);
    ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(r), g.y(Math.min(ymax, E(r))), 6, 0, 7); ctx.fill();
    LAB.label(ctx, kind === 'wire' ? 'E ∝ 1/r' : 'E is the same at every distance', gx + gw / 2, gy + 10, { size: 12, color: '#002147', weight: 700 });
  }

  LAB.register('wire', {
    init: function () {
      var canvas = LAB.$('c-wire');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function fromPointer(p) {
        var wide = st.w > 620, sw = wide ? st.w * 0.55 : st.w, sh = wide ? st.h : st.h * 0.55;
        if (p.x > sw || p.y > sh) return false;
        var ppc = Math.min(sw * 0.42, sh * 0.42) / 20;
        setR(LAB.clamp(Math.round(Math.abs(p.x - sw / 2) / ppc * 2) / 2, 1, 20));
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: fromPointer, move: fromPointer });
      LAB.seg('w-kind', function (v) { kind = v; update(); });
      LAB.range('w-den', null, function (v) { den = v; update(); });
      setR = LAB.range('w-r', function (v) { return v + ' cm'; }, function (v) { r = v; update(); });
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
