/* Activities 1 and 2: capacitors in series (same Q, voltages add, 1/C = Σ1/Cᵢ) and in parallel
   (same V, charges add, C = ΣCᵢ). One module, registered twice with different settings. */
(function () {
  var C = LAB.COLORS;

  function make(kind, p) {
    var st, n = 2, caps = [2, 3, 6], V = 12;
    function tree() { var kids = []; for (var i = 0; i < n; i++) kids.push({ cap: i }); return kind === 'ser' ? { ser: kids } : { par: kids }; }
    function solve() {
      var cs = caps.slice(0, n), Ceq = LAB.ceq(tree(), cs), Q = Ceq * V;
      var each = cs.map(function (c) { return kind === 'ser' ? { q: Q, v: Q / c } : { q: c * V, v: V }; });
      return { cs: cs, Ceq: Ceq, Q: Q, each: each };
    }

    function update() {
      var r = solve(), sub = '₁₂₃';
      LAB.$(p + '-Ceq').textContent = LAB.uF(r.Ceq);
      LAB.$(p + '-Q').textContent = LAB.uC(r.Q);
      LAB.$(p + '-list').innerHTML = '<table><tr><th></th><th>C</th><th>Q</th><th>V</th></tr>' + r.each.map(function (e, i) {
        return '<tr><th>C' + sub[i] + '</th><td>' + LAB.uF(r.cs[i]) + '</td><td>' + LAB.uC(e.q) + '</td><td>' + LAB.volts(e.v) + '</td></tr>';
      }).join('') + '<tr><th>Total</th><td>' + LAB.uF(r.Ceq) + '</td><td>' + LAB.uC(kind === 'ser' ? r.Q : r.each.reduce(function (s, e) { return s + e.q; }, 0)) + '</td><td>' + LAB.volts(kind === 'ser' ? r.each.reduce(function (s, e) { return s + e.v; }, 0) : V) + '</td></tr></table>';
      var f;
      if (kind === 'ser') {
        f = '<span class="eq">1/C = ' + r.cs.map(function (c, i) { return '1/C' + sub[i]; }).join(' + ') + '</span><br>= ' + r.cs.map(function (c) { return '1/' + (+c.toPrecision(3)); }).join(' + ') +
          ' = ' + (+(1 / r.Ceq).toPrecision(3)) + ' μF<sup>−1</sup><br>C = <b>' + LAB.uF(r.Ceq) + '</b>, smaller than the smallest one';
      } else {
        f = '<span class="eq">C = ' + r.cs.map(function (c, i) { return 'C' + sub[i]; }).join(' + ') + '</span><br>= ' + r.cs.map(function (c) { return +c.toPrecision(3); }).join(' + ') + ' = <b>' + LAB.uF(r.Ceq) + '</b>';
      }
      LAB.$(p + '-formula').innerHTML = f;
      LAB.$(p + '-explain').innerHTML = kind === 'ser'
        ? 'In series the capacitors sit one after another, so charge has only one path. The battery moves +Q onto the first plate; this <b>induces</b> −Q on the next plate, +Q on the one after, and so on. So every capacitor carries <b>the same charge Q</b>.' +
          ' The battery voltage is shared: V = V₁ + V₂' + (n > 2 ? ' + V₃' : '') + ', with V = Q/C on each, so the <b>smallest</b> capacitor takes the <b>largest</b> share. Adding Q/C terms gives <b>1/C = Σ 1/Cᵢ</b>: a series combination is always smaller than any single capacitor in it.'
        : 'In parallel each capacitor is connected straight across the battery, so every one has <b>the same potential difference V</b>. Each stores its own charge Qᵢ = CᵢV, and the battery supplies the total Q = Q₁ + Q₂' + (n > 2 ? ' + Q₃' : '') + '.' +
          ' Dividing by V gives <b>C = ΣCᵢ</b>: putting capacitors in parallel is like making one capacitor with a bigger plate area. The biggest capacitor stores the most charge.';
    }

    /** Parallel ladder: rails near the stage edges, label left of each capacitor, reading right. */
    function drawPar(ctx, w, h, s, r, topM) {
      var xL = Math.max(24, w * 0.12), xR = Math.min(w - 24, w * 0.88), cx = w / 2, L = 30;
      var bh = LAB.clamp((h - topM - 150) / n, 50, 110), y0 = topM + 10 + bh / 2;
      var maxQ = Math.max.apply(null, r.each.map(function (e) { return e.q; })), ys = [];
      for (var i = 0; i < n; i++) {
        var y = y0 + i * bh; ys.push(y);
        LAB.wire(ctx, [[xL, y], [cx - 7, y]]); LAB.wire(ctx, [[cx + 7, y], [xR, y]]);
        LAB.capSym(ctx, cx, y, true, L, Math.max(1, Math.round(r.each[i].q / maxQ * 5)));
        LAB.label(ctx, 'C' + '₁₂₃'[i] + ' = ' + LAB.uF(r.cs[i]), cx - 24, y - L / 2 - 8, { size: 11, align: 'right', color: C.oxford, weight: 700 });
        LAB.pill(ctx, LAB.uC(r.each[i].q) + ' · ' + LAB.volts(r.each[i].v), cx + 24, y - L / 2 - 8, { size: 10.5, align: 'left' });
      }
      var yl = ys[ys.length - 1], by = yl + 56 * Math.max(0.8, s);
      LAB.wire(ctx, [[xL, ys[0]], [xL, by], [cx - 18, by]]);
      LAB.wire(ctx, [[xR, ys[0]], [xR, by], [cx + 18, by]]);
      ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineCap = 'round';
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 6, by - 16); ctx.lineTo(cx - 6, by + 16); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + 6, by - 8); ctx.lineTo(cx + 6, by + 8); ctx.stroke();
      ctx.restore();
      LAB.pill(ctx, 'battery ' + V + ' V', cx, by + 30, { bg: '#fff', color: C.oxford, size: 11.5 });
      LAB.pill(ctx, 'C (parallel) = ' + LAB.uF(r.Ceq), cx, Math.min(h - 18, by + 60), { size: 12.5 });
    }

    function frame() {
      var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st), r = solve();
      ctx.clearRect(0, 0, w, h);
      var t = tree(), sz = LAB.netSize(t);
      // fit: 50 px for the hint on top, the network, then ~120 px for the battery and result pills
      var topM = w < 520 ? 100 : 60;   // room for the hint, which wraps to two lines on phones
      if (kind === 'par') return drawPar(ctx, w, h, s, r, topM);
      var u = Math.min((w - 70) / (sz.w + 0.4), (h - 130 - topM) / (sz.h + (kind === 'ser' ? 0.8 : 0)), 170 * Math.max(0.8, s));
      var netW = sz.w * u, x0 = (w - netW) / 2;
      var y = kind === 'ser' ? Math.max(topM + 20 + u * 0.4, h * 0.36) : topM + sz.h * u / 2;
      var maxQ = Math.max.apply(null, r.each.map(function (e) { return e.q; })), short = u < 125;
      LAB.netDraw(ctx, t, x0, y, u, r.cs, {
        marks: function (i) { return Math.max(1, Math.round(r.each[i].q / Math.max(maxQ, 1e-9) * 5)); },
        onCap: function (i, x, yy, L) {
          if (kind === 'ser') {
            LAB.pill(ctx, (short ? '' : 'Q = ') + LAB.uC(r.each[i].q), x, yy + L / 2 + 16, { bg: '#fff', color: C.oxford, size: 10.5 });
            LAB.pill(ctx, (short ? '' : 'V = ') + LAB.volts(r.each[i].v), x, yy + L / 2 + 38, { size: 10.5 });
          } else {
            // one pill per branch so the stacked branches never overlap
            LAB.pill(ctx, LAB.uC(r.each[i].q) + ' · ' + LAB.volts(r.each[i].v), x, yy + L / 2 + 15, { size: 10.5 });
          }
        },
      });
      // battery loop underneath
      var by = y + sz.h * u / 2 + (kind === 'ser' ? 74 : 34) * Math.max(0.8, s), bx = w / 2;
      LAB.wire(ctx, [[x0, y], [x0 - 20, y], [x0 - 20, by], [bx - 18, by]]);
      LAB.wire(ctx, [[x0 + netW, y], [x0 + netW + 20, y], [x0 + netW + 20, by], [bx + 18, by]]);
      ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineCap = 'round';
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 6, by - 16); ctx.lineTo(bx - 6, by + 16); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + 6, by - 8); ctx.lineTo(bx + 6, by + 8); ctx.stroke();
      ctx.restore();
      LAB.pill(ctx, 'battery ' + V + ' V', bx, by + 30, { bg: '#fff', color: C.oxford, size: 11.5 });
      LAB.pill(ctx, 'C' + (kind === 'ser' ? ' (series)' : ' (parallel)') + ' = ' + LAB.uF(r.Ceq), bx, Math.min(h - 18, by + 60), { size: 12.5 });
    }

    LAB.register(kind === 'ser' ? 'series' : 'parallel', {
      init: function () {
        st = LAB.canvas(LAB.$('c-' + (kind === 'ser' ? 'series' : 'parallel')), function (x) { st = x; });
        LAB.seg(p + '-n', function (v) { n = +v; LAB.$(p + '-c3-row').style.display = n < 3 ? 'none' : ''; update(); });
        [0, 1, 2].forEach(function (i) { LAB.range(p + '-c' + (i + 1), function (v) { return v + ' μF'; }, function (v) { caps[i] = v; update(); }); });
        LAB.range(p + '-V', function (v) { return v + ' V'; }, function (v) { V = v; update(); });
        LAB.$(p + '-c3-row').style.display = 'none';
        update();
      },
      frame: function () { if (st.w) frame(); },
      show: function () { st.resize(); },
    });
  }

  make('ser', 'se');
  make('par', 'pa');
})();
