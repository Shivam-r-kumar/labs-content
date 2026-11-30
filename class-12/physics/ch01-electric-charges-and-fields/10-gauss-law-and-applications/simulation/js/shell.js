/* Activity 3: field of a uniformly charged thin spherical shell. A Gaussian sphere through P
   encloses no charge inside the shell (E = 0) and all of Q outside it (E = kQ/r², as if Q were at the centre). */
(function () {
  var RS = 10, st, s = 1, Q = 5, r = 15, setR;
  function E(rc) { return rc < RS ? 0 : LAB.K * Q * 1e-9 / Math.pow(rc / 100, 2); }

  function update() {
    var inside = r < RS;
    var enc = LAB.$('sh-enc'); enc.textContent = inside ? '0' : LAB.fmtE(Q, ' nC'); enc.className = inside ? '' : LAB.signClass(Q);
    LAB.$('sh-E').innerHTML = inside || Q === 0 ? '0 N/C' : LAB.sci(Math.abs(E(r)), 3) + ' N/C ' + (Q > 0 ? '(outward)' : '(inward)');
    var t;
    if (inside) t = 'P is <b>inside</b> the shell. The Gaussian sphere through P encloses <b>no charge</b>, so the flux through it is zero, and by symmetry E is the same all over it: so <b>E = 0</b> everywhere inside. The charge on the near side pulls harder but there is more charge on the far side, and they balance exactly.';
    else t = 'P is <b>outside</b> the shell. The Gaussian sphere of radius r encloses all of Q, so E × 4πr² = Q/ε₀, giving <b>E = kQ/r²</b>: exactly as if all the charge sat at the centre. Notice the sudden jump in E at r = R, where you cross the charged surface.';
    LAB.$('sh-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w > 620, sw = wide ? w * 0.55 : w, sh = wide ? h : h * 0.55;
    var cx = sw / 2, cy = sh / 2, ppc = Math.min(sw, sh) * 0.46 / 30, Rp = RS * ppc, rp = r * ppc;
    // field lines outside the shell
    if (Q !== 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.3)'; ctx.lineWidth = 1.4;
      for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (Rp + 6), cy + Math.sin(a) * (Rp + 6)); ctx.lineTo(cx + Math.cos(a) * Math.max(sw, sh), cy + Math.sin(a) * Math.max(sw, sh)); ctx.stroke(); }
      ctx.restore();
      if (Rp > 70) LAB.label(ctx, 'no field inside', cx, cy, { size: 12, color: '#56677f' });
    }
    // shell
    ctx.strokeStyle = Q > 0 ? 'rgba(220,20,60,.85)' : Q < 0 ? 'rgba(31,116,214,.85)' : '#9aa5b5'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.stroke();
    var n = Math.min(24, Math.abs(Q) * 2.4);
    for (i = 0; i < n; i++) { var b = i / n * Math.PI * 2; LAB.charge(ctx, cx + Math.cos(b) * Rp, cy + Math.sin(b) * Rp, Q > 0 ? 1 : -1, 6); }
    LAB.label(ctx, 'R', cx + Rp * 0.7 + 8, cy - Rp * 0.7 - 8, { size: 13, weight: 800, color: '#002147' });
    // Gaussian sphere through P
    ctx.save(); ctx.setLineDash([7, 5]); ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,194,14,.10)';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, rp), 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    var px = cx + rp * Math.cos(-0.6), py = cy + rp * Math.sin(-0.6);
    LAB.dashed(ctx, cx, cy, px, py, '#002147', 1.5);
    var e = E(r);
    if (e > 0 && Q !== 0) { var L = LAB.clamp(Math.log10(e) * 14 * s, 14, 70 * s), d = Q > 0 ? 1 : -1; LAB.arrow(ctx, px, py, Math.cos(-0.6) * L * d, Math.sin(-0.6) * L * d, LAB.COLORS.pos, 3.5); }
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = '#002147'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', px + 14, py - 10, { size: 13, weight: 800, color: '#002147' });
    // graph
    var gx = wide ? sw + 50 : 56, gy = wide ? h * 0.18 : sh + 28, gw = wide ? w - sw - 80 : w - 90, gh = wide ? h * 0.55 : h - sh - 76;
    var ymax = LAB.K * 10e-9 / 0.01 * 1.05;
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: 30, y0: 0, y1: ymax, xl: 'r (cm)', yl: 'E (N/C)', xt: [0, 10, 20, 30], yt: [] });
    LAB.plot(ctx, g, function (c) { return Math.abs(E(c)); }, 0, 30, LAB.COLORS.oxford, 2.5, [gx, gy, gw, gh]);
    LAB.dashed(ctx, g.x(RS), gy, g.x(RS), gy + gh, 'rgba(220,20,60,.5)');
    LAB.label(ctx, 'R', g.x(RS), gy - 6, { size: 11, color: '#a00f2d', weight: 700 });
    ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(r), g.y(Math.abs(E(r))), 6, 0, 7); ctx.fill();
  }

  LAB.register('shell', {
    init: function () {
      var canvas = LAB.$('c-shell');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function fromPointer(p) {
        var wide = st.w > 620, sw = wide ? st.w * 0.55 : st.w, sh = wide ? st.h : st.h * 0.55;
        if (p.x > sw || p.y > sh) return false;
        var ppc = Math.min(sw, sh) * 0.46 / 30;
        setR(LAB.clamp(Math.round(Math.hypot(p.x - sw / 2, p.y - sh / 2) / ppc * 2) / 2, 0, 30));
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: fromPointer, move: fromPointer });
      LAB.range('sh-q', function (v) { return LAB.fmtE(v, ' nC'); }, function (v) { Q = v; update(); });
      setR = LAB.range('sh-r', function (v) { return v + ' cm'; }, function (v) { r = v; update(); });
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
