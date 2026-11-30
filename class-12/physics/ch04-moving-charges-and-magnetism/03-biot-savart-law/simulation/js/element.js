/* Activity 1: field of a current element, dB = (μ₀/4π) I dl sin θ / r² (Biot–Savart law).
   The element lies along x at the centre; the probe P is in the plane of the page, so dl × r points
   straight out of (⊙) or into (⊗) the page: out above the element for current to the right. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I = 5, dl = 1, sg = 1, map = true;       // A, cm, direction of the current
  var Pm = { x: 3, y: 4 }, cx = 0, cy = 0, ppc = 1, drag = false, VIEW = 12;   // probe in cm; view half-size in cm

  /** dB in tesla at (x, y) cm, signed: + out of the page. */
  function dB(x, y) {
    var r = Math.max(1, Math.hypot(x, y)) / 100;          // metres (kept ≥ 1 cm)
    return 1e-7 * I * (dl / 100) * (y / 100) / (r * r * r) * sg;   // sin θ = y/r, so I dl sin θ / r² = I dl y / r³
  }
  function fmtT(b) { var a = Math.abs(b); return a < 1e-12 ? '0 T' : a >= 1e-3 ? (+(a * 1e3).toPrecision(3)) + ' mT' : (+(a * 1e6).toPrecision(3)) + ' μT'; }

  /** ⊙ or ⊗ symbol of radius r. */
  function sym(ctx, x, y, r, out, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    if (out) { ctx.beginPath(); ctx.arc(x, y, Math.max(1.2, r * 0.28), 0, Math.PI * 2); ctx.fill(); }
    else { var d = r * 0.62; ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke(); }
    ctx.restore();
  }

  function update() {
    var r = Math.hypot(Pm.x, Pm.y), th = Math.atan2(Math.abs(Pm.y), Pm.x * sg) * 180 / Math.PI, b = dB(Pm.x, Pm.y), sn = Math.sin(th * Math.PI / 180);
    LAB.$('e-r').textContent = r.toFixed(1) + ' cm';
    LAB.$('e-th').textContent = th.toFixed(0) + '°';
    LAB.$('e-dB').textContent = fmtT(b);
    LAB.$('e-dir-out').textContent = Math.abs(b) < 1e-12 ? 'none' : b > 0 ? '⊙ out of the page' : '⊗ into the page';
    LAB.$('e-formula').innerHTML = '<span class="eq">dB = (μ<sub>0</sub>/4π) I dl sin θ / r²</span><br>= 10<sup>−7</sup> × ' + I + ' × ' + (dl / 100).toFixed(3) + ' × sin ' + th.toFixed(0) + '° / (' + (r / 100).toFixed(3) + ')²' +
      '<br>= <b>' + fmtT(b) + '</b>' + '<br>Direction: <span class="eq">dl × r</span>';
    var t;
    if (sn < 0.03) t = 'P is <b>on the line of the element</b> (θ ≈ ' + (th < 90 ? 0 : 180) + '°), so sin θ ≈ 0 and the element gives <b>no field</b> there. A current element produces no field straight ahead of it or behind it.';
    else {
      t = 'The field of the element is <b>at right angles</b> to both dl and r, so for a point in the page it points straight ' + (b > 0 ? '<b>out of the page (⊙)</b>' : '<b>into the page (⊗)</b>') + '. Curl the fingers of your right hand from dl towards r: your thumb gives the direction. ';
      t += th > 75 && th < 105 ? 'Here θ ≈ 90°, so sin θ ≈ 1 and dB is as large as it can be at this distance.' : 'Move P around: dB is biggest side-on (θ = 90°), and it falls as <b>1/r²</b>, so doubling r makes it four times smaller.';
      t += ' Points on the ' + (Pm.y > 0 ? 'other' : 'upper') + ' side of the element get the opposite direction.';
    }
    LAB.$('e-explain').innerHTML = t;
  }

  function toPx(p) { return { x: cx + p.x * ppc, y: cy - p.y * ppc }; }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(60, 50 * s + 14), bottom = 36;
    ppc = Math.min(w / (2 * VIEW), (h - top - bottom) / (2 * VIEW * 0.78));
    cx = w / 2; cy = top + (h - top - bottom) / 2;
    // field map
    if (map) {
      var stp = Math.max(28, 36 * s), ref = 1e-7 * 10 * 0.02 / Math.pow(0.03, 2);
      for (var gx = cx % stp + stp / 2 - stp; gx < w; gx += stp) for (var gy = top + stp / 2; gy < h - bottom + 10; gy += stp) {
        var m = { x: (gx - cx) / ppc, y: (cy - gy) / ppc };
        if (Math.hypot(m.x, m.y) < 1.6) continue;
        var b = dB(m.x, m.y), sz = LAB.clamp(Math.sqrt(Math.abs(b) / ref) * 14, 0, 13);
        if (sz < 1.6) { ctx.fillStyle = 'rgba(0,33,71,.18)'; ctx.fillRect(gx - 1, gy - 1, 2, 2); continue; }
        sym(ctx, gx, gy, sz, b > 0, b > 0 ? 'rgba(220,20,60,.55)' : 'rgba(31,116,214,.55)');
      }
    }
    // the element's line (θ = 0 and 180°)
    LAB.dashed(ctx, 0, cy, w, cy, 'rgba(0,33,71,.25)', 1.2);
    LAB.label(ctx, 'dB = 0 along this line', 10, cy + 12, { size: 10.5, align: 'left' });
    // the element
    var half = (dl / 2) * ppc + 14;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - half, cy); ctx.lineTo(cx + half, cy); ctx.stroke(); ctx.restore();
    LAB.arrow(ctx, cx - sg * half * 0.9, cy - 14, sg * half * 1.8, 0, C.pos, 2.6);
    LAB.label(ctx, 'I dl', cx, cy + 18, { size: 13, weight: 800, color: C.oxford });
    // r and θ
    var P = toPx(Pm);
    LAB.arrow(ctx, cx, cy, P.x - cx, P.y - cy, C.oxford, 2);
    LAB.label(ctx, 'r', (cx + P.x) / 2 + 10, (cy + P.y) / 2 - 8, { size: 14, weight: 800, color: C.oxford });
    var a0 = sg > 0 ? 0 : Math.PI, a1 = Math.atan2(cy - P.y, P.x - cx);   // canvas angles measured upwards
    ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath();
    var d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    for (var i = 0; i <= 30; i++) { var an = a0 + d * i / 30, xx = cx + 30 * Math.cos(an), yy = cy - 30 * Math.sin(an); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'θ', cx + 44 * Math.cos(a0 + d / 2), cy - 44 * Math.sin(a0 + d / 2), { size: 13, weight: 800, color: C.oxford });
    // probe
    var b0 = dB(Pm.x, Pm.y);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = drag ? C.pos : C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(P.x, P.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    if (Math.abs(b0) > 1e-12) sym(ctx, P.x, P.y, 9, b0 > 0, b0 > 0 ? C.pos : C.neg);
    LAB.label(ctx, 'P', P.x + 22, P.y + 14, { size: 13, weight: 800, color: C.oxford });
    LAB.pill(ctx, 'dB = ' + fmtT(b0) + (Math.abs(b0) > 1e-12 ? (b0 > 0 ? ' ⊙' : ' ⊗') : ''), LAB.clamp(P.x, 70, w - 70), P.y - 30 < top ? P.y + 34 : P.y - 30, { size: 12 });
    LAB.label(ctx, 'crimson ⊙ out of the page · blue ⊗ into the page', w / 2, h - 14, { size: 11 });
  }

  LAB.register('element', {
    init: function () {
      var canvas = LAB.$('c-element');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function hit(p) { var P = toPx(Pm); return Math.hypot(p.x - P.x, p.y - P.y) < 26; }
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; },
        move: function (p) {
          var m = { x: (LAB.clamp(p.x, 12, st.w - 12) - cx) / ppc, y: (cy - LAB.clamp(p.y, 12, st.h - 12)) / ppc }, r = Math.hypot(m.x, m.y);
          if (r < 2) { m.x *= 2 / (r || 1); m.y *= 2 / (r || 1); if (!r) m.y = 2; }
          Pm.x = Math.round(m.x * 10) / 10; Pm.y = Math.round(m.y * 10) / 10; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('e-I', function (x) { return x + ' A'; }, function (x) { I = x; update(); });
      LAB.range('e-dl', function (x) { return x.toFixed(1) + ' cm'; }, function (x) { dl = x; update(); });
      LAB.seg('e-dir', function (x) { sg = +x; update(); });
      LAB.$('e-map').addEventListener('change', function (e) { map = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
