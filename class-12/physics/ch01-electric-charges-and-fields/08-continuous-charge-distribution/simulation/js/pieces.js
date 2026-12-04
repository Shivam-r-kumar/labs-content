/* Activity 1: a charged rod modelled as N point charges. The summed field at P approaches the exact
   line-charge result as N grows; the sideways components cancel by symmetry. */
(function () {
  var L = 0.2, Q = 4e-9, st, s = 1, N = 3, d = 0.06, each = true;

  function pieces() { var out = []; for (var i = 0; i < N; i++) out.push({ x: -L / 2 + (i + 0.5) * L / N, q: Q / N }); return out; }
  function sumField() {
    var ex = 0, ey = 0;
    pieces().forEach(function (p) { var dx = 0 - p.x, dy = d, r = Math.hypot(dx, dy), e = LAB.K * p.q / (r * r); ex += e * dx / r; ey += e * dy / r; });
    return { x: ex, y: ey, mag: Math.hypot(ex, ey) };
  }
  function exact() { return LAB.K * Q / (d * Math.sqrt(d * d + L * L / 4)); }

  function update() {
    var sm = sumField().mag, ex = exact(), err = Math.abs(sm - ex) / ex * 100;
    LAB.$('pc-sum').innerHTML = LAB.sci(sm, 3) + ' N/C';
    LAB.$('pc-exact').innerHTML = LAB.sci(ex, 3) + ' N/C';
    var e = LAB.$('pc-err'); e.textContent = err < 0.05 ? '< 0.05%' : err.toFixed(err < 1 ? 2 : 1) + '%'; e.className = err < 1 ? '' : 'pos';
    LAB.$('pc-lam').innerHTML = (Q / L * 1e9).toFixed(0) + ' nC/m';
    var t = 'Real charged objects hold billions of electrons, far too many to treat one by one. Instead we treat the charge as <b>smeared out smoothly</b>, with <b>λ = Q/L</b> coulombs per metre. A tiny piece dl holds dq = λ dl, and the field is the sum (integral) of the fields of all the pieces. ';
    t += N === 1 ? 'With N = 1 the rod is treated as a single point charge at its centre, which is ' + err.toFixed(0) + '% off. Add pieces.' :
      err > 1 ? 'With ' + N + ' pieces the sum is still ' + err.toFixed(1) + '% off. Keep adding pieces.' : 'With ' + N + ' pieces the sum of point charges is already within ' + err.toFixed(2) + '% of the exact smooth-charge answer. The integral is the limit as N → ∞.';
    t += ' Notice that the sideways parts of the arrows from the left and right halves <b>cancel</b>, so the total field at P points straight away from the rod.';
    LAB.$('pc-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var ry = h * 0.2, ppm = Math.min(w * 0.8 / L, (h * 0.8 - 120 * s - 24) / 0.2), cx = w / 2;
    var X = function (m) { return cx + m * ppm; }, Y = function (m) { return ry + m * ppm; };
    // rod
    ctx.fillStyle = '#fde7ec'; LAB.roundRect(ctx, X(-L / 2), ry - 9, L * ppm, 18, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(220,20,60,.4)'; ctx.lineWidth = 1; ctx.stroke();
    // pieces
    var ps = pieces(), r0 = LAB.clamp(10 - N / 8, 3.5, 10) * Math.max(0.8, s);
    ps.forEach(function (p, i) {
      if (N <= 40) { ctx.strokeStyle = 'rgba(220,20,60,.35)'; ctx.beginPath(); ctx.moveTo(X(-L / 2 + i * L / N), ry - 12); ctx.lineTo(X(-L / 2 + i * L / N), ry + 12); ctx.stroke(); }
      LAB.charge(ctx, X(p.x), ry, 1, r0);
    });
    LAB.label(ctx, 'L = 20 cm', cx, ry - 26, { size: 12, color: '#002147' });
    // point P
    var Px = X(0), Py = Y(d);
    LAB.dashed(ctx, Px, ry, Px, Py);
    LAB.label(ctx, 'd = ' + (d * 100).toFixed(0) + ' cm', Px + 8, (ry + Py) / 2, { size: 11.5, align: 'left' });
    var tot = sumField(), scale = 110 * s / tot.mag;
    if (each && N <= 30) {
      ps.forEach(function (p) {
        var dx = -p.x, dy = d, r = Math.hypot(dx, dy), e = LAB.K * p.q / (r * r);
        ctx.save(); ctx.globalAlpha = 0.55;
        LAB.arrow(ctx, Px, Py, e * dx / r * scale, e * dy / r * scale, LAB.COLORS.pos, 2);
        ctx.restore();
        LAB.dashed(ctx, X(p.x), ry, Px, Py, 'rgba(220,20,60,.12)', 1);
      });
    }
    LAB.arrow(ctx, Px, Py, tot.x * scale, tot.y * scale, LAB.COLORS.oxford, 5);
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = '#002147'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Px, Py, 8, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', Px - 16, Py, { size: 14, weight: 800, color: '#002147' });
    LAB.label(ctx, each && N <= 30 ? 'thin: field of each piece (same scale) · thick: total field' : 'thick arrow: total field at P', w / 2, h - 16, { size: 11.5 });
  }

  LAB.register('pieces', {
    init: function () {
      st = LAB.canvas(LAB.$('c-pieces'), function (x) { st = x; });
      LAB.range('pc-n', null, function (v) { N = v; update(); });
      LAB.range('pc-d', function (v) { return v + ' cm'; }, function (v) { d = v / 100; update(); });
      LAB.$('pc-each').addEventListener('change', function (e) { each = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
