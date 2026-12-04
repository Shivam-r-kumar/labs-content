/* Activity 2: a dielectric slab between charged plates (+ left, − right; free charge σ fixed).
   Polarisation leaves bound charge −σ_p on the face near the + plate and +σ_p on the far face.
   σ_p = σ(1 − 1/K), so the field inside the slab is E₀/K; the air gaps still have E₀. */
(function () {
  var C = LAB.COLORS, E0 = 1.0e4;
  var st, s = 1, frac = 1, K = 4, shownFrac = 1;

  function update() {
    var inside = frac > 0.5;
    LAB.$('b-E0').innerHTML = LAB.sci(E0, 1, true) + ' N/C';
    LAB.$('b-E').innerHTML = frac > 0 ? LAB.sci(E0 / K, 2, true) + ' N/C' : '—';
    LAB.$('b-sig').textContent = (1 - 1 / K).toFixed(2);
    LAB.$('b-formula').innerHTML = '<span class="eq">E = (σ − σ<sub>p</sub>)/ε₀ = E₀/K</span> = ' + LAB.sci(E0, 1, true) + ' / ' + K + ' = <b>' + LAB.sci(E0 / K, 2, true) + ' N/C</b>' +
      '<br><span class="eq">σ<sub>p</sub> = σ(1 − 1/K)</span> = <b>' + (1 - 1 / K).toFixed(2) + ' σ</b>';
    var t;
    if (frac < 0.05) t = 'With only air (vacuum) between the plates, the free charges ±σ make a uniform field E₀ = σ/ε₀. Slide the slab in.';
    else if (K === 1) t = 'K = 1 behaves like vacuum: nothing in the slab is polarised, so the field is unchanged.';
    else t = 'The field polarises the slab. Inside, the molecular dipoles cancel each other out, but at the two faces they do not: a layer of <b>bound charge</b> appears, negative near the + plate and positive near the − plate. These bound charges make a field <b>opposite</b> to E₀, so the field inside the dielectric drops to <b>E₀/K</b>.' +
      ' Bound charges cannot be removed or conducted away; they belong to the molecules. ' + (inside ? 'The bigger K, the more the field is reduced.' : '');
    LAB.$('b-explain').innerHTML = t;
  }

  function frame(dt) {
    shownFrac += (frac - shownFrac) * Math.min(1, dt * 8);
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var gap = Math.min(w - 80 * s, 460 * s), x0 = (w - gap) / 2, x1 = x0 + gap, top = w < 480 ? 68 : 54 * s + 8, bot = h - 46 * s - 8, ph = bot - top;
    // plates with free charge
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, x0 - 12, top, 12, ph, 4); ctx.fill();
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, x1, top, 12, ph, 4); ctx.fill();
    var nf = 9;
    for (var k = 0; k < nf; k++) { var yk = top + (k + 0.5) * ph / nf; LAB.charge(ctx, x0 + 8, yk, 1, 5.5); LAB.charge(ctx, x1 - 8, yk, -1, 5.5); }
    LAB.label(ctx, '+σ', x0 - 6, top - 12, { size: 12, weight: 800, color: C.pos });
    LAB.label(ctx, '−σ', x1 + 6, top - 12, { size: 12, weight: 800, color: C.neg });
    // slab (slides up from below)
    var sx0 = x0 + gap * 0.22, sx1 = x1 - gap * 0.22, sh = ph * shownFrac, sy = bot - sh;
    if (shownFrac > 0.01) {
      ctx.fillStyle = 'rgba(255,194,14,' + (0.1 + 0.03 * K) + ')'; ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
      LAB.roundRect(ctx, sx0, sy, sx1 - sx0, sh, 6); ctx.fill(); ctx.stroke();
      // aligned molecular dipoles inside
      var pol = 1 - 1 / K, cols = (sx1 - sx0) < 200 ? 2 : 4, rows = Math.max(1, Math.floor(sh / Math.max(30, 34 * s)));
      for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
        var mx = sx0 + (i + 0.5) * (sx1 - sx0) / cols, my = sy + (j + 0.5) * sh / rows, L = 9 * s * (0.3 + pol);
        if (pol > 0.02) { LAB.charge(ctx, mx - L, my, -1, 4); LAB.charge(ctx, mx + L, my, 1, 4); }
      }
      // bound surface charges
      var nb = Math.round(nf * pol * shownFrac);
      for (var b = 0; b < nb; b++) {
        var yb = sy + (b + 0.5) * sh / nb;
        LAB.charge(ctx, sx0 + 7, yb, -1, 5.5); LAB.charge(ctx, sx1 - 7, yb, 1, 5.5);
      }
      if (nb) {
        LAB.label(ctx, '−σp', sx0 + 7, sy - 10, { size: 11, weight: 800, color: C.neg });
        LAB.label(ctx, '+σp', sx1 - 7, sy - 10, { size: 11, weight: 800, color: C.pos });
      }
      LAB.label(ctx, 'K = ' + K, (sx0 + sx1) / 2, bot + 16 * s, { size: 12, weight: 800, color: C.oxford });
    }
    // field arrows along a row through the middle of the slab and a row above it (if exposed)
    var Lfull = Math.min(gap * 0.16, 60 * s);
    function row(y, inSlab) {
      LAB.arrow(ctx, x0 + gap * 0.03, y, Lfull, 0, C.oxford, 2.6);
      LAB.arrow(ctx, x1 - gap * 0.03 - Lfull, y, Lfull, 0, C.oxford, 2.6);
      var Lm = inSlab ? Lfull / K : Lfull;
      LAB.arrow(ctx, (x0 + x1) / 2 - Lm / 2, y, Lm, 0, inSlab ? C.pos : C.oxford, 2.6);
    }
    var midSlab = sy + sh / 2;
    if (shownFrac > 0.15) row(midSlab, true);
    if (sy - top > 50 * s) row(top + (sy - top) / 2, false);
    LAB.label(ctx, 'arrow length ∝ field strength', w / 2, h - 12, { size: 11 });
  }

  LAB.register('slab', {
    init: function () {
      st = LAB.canvas(LAB.$('c-slab'), function (x) { st = x; });
      LAB.range('b-in', function (v) { return v + '%'; }, function (v) { frac = v / 100; update(); });
      LAB.range('b-K', function (v) { return v; }, function (v) { K = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
