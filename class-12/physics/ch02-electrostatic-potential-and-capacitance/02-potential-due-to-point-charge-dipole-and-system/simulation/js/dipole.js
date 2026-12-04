/* Activity 2: potential of an electric dipole. Exact kq(1/r₊ − 1/r₋) vs the dipole formula kp cosθ/r²,
   zero on the whole equatorial plane. +q on the right, so p points to the right (θ measured from p). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, q = 3, a = 0.03, P = { x: 0.15, y: -0.06 }, cx = 0, cy = 0, ppm = 1, heat = null, heatKey = '', drag = false;

  function Vat(x, y) {
    var rp = Math.max(0.006, Math.hypot(x - a, y)), rn = Math.max(0.006, Math.hypot(x + a, y));
    return LAB.K * q * 1e-6 * (1 / rp - 1 / rn);
  }
  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }
  function kv(v) { if (Math.abs(v) < 0.5) return '0 V'; var b = Math.abs(v); return (v < 0 ? '−' : '+') + (b >= 1e3 ? (+(b / 1e3).toPrecision(3)) + ' kV' : (+b.toPrecision(3)) + ' V'); }

  function update() {
    var r = Math.hypot(P.x, P.y), th = Math.atan2(-P.y, P.x), deg = th * 180 / Math.PI;
    var ex = Vat(P.x, P.y), p = q * 1e-6 * 2 * a, ap = LAB.K * p * Math.cos(th) / (r * r);
    LAB.$('dp-rt').textContent = (r * 100).toFixed(1) + ' cm, ' + Math.abs(deg).toFixed(0) + '°';
    LAB.$('dp-ex').textContent = kv(ex); LAB.$('dp-ex').className = LAB.signClass(Math.round(ex));
    LAB.$('dp-ap').textContent = kv(ap);
    var err = Math.abs(ex) > 1 ? Math.abs(ap - ex) / Math.abs(ex) * 100 : 0;
    LAB.$('dp-formula').innerHTML = '<span class="eq">p = q × 2a</span> = ' + q + ' μC × ' + (2 * a * 100).toFixed(0) + ' cm = <b>' + LAB.sci(p, 2, true) + ' C m</b><br>' +
      '<span class="eq">V = kp cosθ / r²</span> (for r ≫ a)<br>r/a = ' + (r / a).toFixed(1) + (Math.abs(ex) > 1 ? ', formula differs from exact by ' + err.toFixed(1) + '%' : '');
    var t;
    if (Math.abs(Math.abs(deg) - 90) < 3) t = 'P is on the <b>equatorial line</b> (θ = 90°). It is equally far from +q and −q, so their potentials cancel: <b>V = 0</b> everywhere on this line, even though the field there is not zero.';
    else t = 'The potential of a dipole is the sum of the potentials of +q and −q. Far away (r ≫ a) this becomes <b>V = kp cosθ / r²</b>. It falls as <b>1/r²</b>, faster than a single charge, because the two charges nearly cancel. ' +
      (Math.cos(th) > 0 ? 'P is on the <b>+q side</b>, so V is positive.' : 'P is on the <b>−q side</b>, so V is negative.') +
      (r / a < 3 ? ' Close to the dipole the formula is only rough: move P further away and the two readings agree.' : '');
    LAB.$('dp-explain').innerHTML = t;
  }

  function buildHeat(w, h) {
    var key = [q, a, Math.round(w), Math.round(h)].join();
    if (key === heatKey) return; heatKey = key;
    var cell = 4, cw = Math.ceil(w / cell), ch = Math.ceil(h / cell);
    heat = document.createElement('canvas'); heat.width = cw; heat.height = ch;
    var hc = heat.getContext('2d'), img = hc.createImageData(cw, ch), ref = LAB.K * q * 1e-6 / 0.02;
    for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) {
      var x = (i * cell + 2 - cx) / ppm, y = (j * cell + 2 - cy) / ppm, v = Vat(x, y), o = (j * cw + i) * 4;
      var al = Math.min(1, Math.pow(Math.abs(v) / ref, 0.6));
      if (v > 0) { img.data[o] = 220; img.data[o + 1] = 20; img.data[o + 2] = 60; } else { img.data[o] = 31; img.data[o + 1] = 116; img.data[o + 2] = 214; }
      img.data[o + 3] = Math.round(al * 150);
    }
    hc.putImageData(img, 0, 0);
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    cx = w / 2; cy = h / 2 + 10; ppm = Math.min(w, h - 40) / 2 * 0.95 / 0.17;
    buildHeat(w, h);
    ctx.drawImage(heat, 0, 0, w, h);
    // equatorial line
    LAB.dashed(ctx, cx, 40, cx, h - 30, 'rgba(0,33,71,.6)', 2);
    LAB.pill(ctx, 'equatorial line: V = 0', cx, h - 30, { bg: '#fff', color: C.oxford, size: 11 });
    // axis
    LAB.dashed(ctx, 8, cy, w - 8, cy, 'rgba(0,33,71,.25)', 1.2);
    var pp = toPx({ x: a, y: 0 }), pn = toPx({ x: -a, y: 0 });
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pn.x, cy); ctx.lineTo(pp.x, cy); ctx.stroke();
    LAB.chargeBall(ctx, pn.x, cy, -1, 14 * Math.max(0.85, s), '−q');
    LAB.chargeBall(ctx, pp.x, cy, 1, 14 * Math.max(0.85, s), '+q');
    LAB.arrow(ctx, pn.x, cy + 30 * s, pp.x - pn.x, 0, C.oxford, 2.5);
    LAB.label(ctx, 'p', (pn.x + pp.x) / 2, cy + 44 * s, { size: 13, weight: 800, color: C.oxford });
    // probe with r and θ
    var P0 = toPx(P);
    LAB.dashed(ctx, cx, cy, P0.x, P0.y, C.oxford, 1.6);
    var th = Math.atan2(-P.y, P.x);
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, -th, th > 0); ctx.stroke();
    LAB.label(ctx, 'θ', cx + 36 * Math.cos(-th / 2), cy + 36 * Math.sin(-th / 2), { size: 12, color: C.oxford, weight: 700 });
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(P0.x, P0.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'P', P0.x, P0.y + 1, { size: 10, weight: 800, color: C.oxford });
    var tx = LAB.clamp(P0.x, 60, w - 60), ty = P0.y - 26 < 50 ? P0.y + 28 : P0.y - 26;
    LAB.pill(ctx, 'V = ' + kv(Vat(P.x, P.y)), tx, ty, { bg: '#fff', color: C.oxford, size: 11.5 });
  }

  function setTh(deg) { var r = 0.15, t = deg * Math.PI / 180; P = { x: r * Math.cos(t), y: -r * Math.sin(t) }; update(); }

  LAB.register('dipole', {
    init: function () {
      var canvas = LAB.$('c-dipole');
      st = LAB.canvas(canvas, function (x) { st = x; heatKey = ''; });
      LAB.drag(canvas, {
        hover: function (p) { var P0 = toPx(P); return Math.hypot(p.x - P0.x, p.y - P0.y) < 20; },
        down: function (p) { var P0 = toPx(P); if (Math.hypot(p.x - P0.x, p.y - P0.y) > 22) return false; drag = true; },
        move: function (p) {
          var x = (LAB.clamp(p.x, 10, st.w - 10) - cx) / ppm, y = (LAB.clamp(p.y, 10, st.h - 10) - cy) / ppm;
          if (Math.hypot(x - a, y) < 0.012 || Math.hypot(x + a, y) < 0.012) return;
          if (Math.abs(x) < 0.003) x = 0; // snap onto the equatorial line
          P = { x: x, y: y }; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('dp-q', function (v) { return '±' + v + ' μC'; }, function (v) { q = v; update(); });
      LAB.range('dp-a', function (v) { return v + ' cm'; }, function (v) { a = v / 200; update(); });
      document.querySelectorAll('#act-dipole [data-th]').forEach(function (b) { b.addEventListener('click', function () { setTh(+b.dataset.th); }); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
