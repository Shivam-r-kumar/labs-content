/* Activity 3: building the field of a straight wire from its elements. A wire of length L (current
   10 A to the right) is cut into N elements; each adds dB = (μ₀/4π) I dl sin θ / r² = (μ₀/4π) I dl a / r³
   at P (distance a from the wire's line). The sum approaches the exact result
   B = (μ₀I/4πa)(cos θ₁ − cos θ₂), and for a very long wire μ₀I/2πa. */
(function () {
  var C = LAB.COLORS;
  var I = 10, st, s = 1, L = 30, N = 10, k = 0, playing = false, timer = 0;
  var Pm = { x: 0, y: 5 }, ox = 0, oy = 0, ppc = 1, drag = false;   // P in cm, wire on y = 0 centred at x = 0

  function a() { return Math.max(1, Math.abs(Pm.y)) / 100; }
  function contrib(i) {
    var dl = L / N / 100, xi = (-L / 2 + (i + 0.5) * L / N) / 100, dx = Pm.x / 100 - xi, r = Math.hypot(dx, a());
    return 1e-7 * I * dl * a() / (r * r * r);          // sin θ = a/r
  }
  function exact() {
    var A = a(), x1 = -L / 200 - Pm.x / 100, x2 = L / 200 - Pm.x / 100;
    return 1e-7 * I / A * (x2 / Math.hypot(x2, A) - x1 / Math.hypot(x1, A));
  }
  function sumTo(n) { var t = 0; for (var i = 0; i < n; i++) t += contrib(i); return t; }
  function fmtT(b) { return Math.abs(b) < 1e-12 ? '0 μT' : (b * 1e6).toFixed(b * 1e6 < 10 ? 2 : 1) + ' μT'; }

  function update() {
    var S = sumTo(k), Ex = exact(), Inf = 2e-7 * I / a(), dirTxt = Pm.y > 0 ? '⊙' : '⊗';
    LAB.$('s-k').textContent = k + ' of ' + N;
    LAB.$('s-sum').textContent = fmtT(S) + ' ' + (k ? dirTxt : '');
    LAB.$('s-exact').textContent = fmtT(Ex);
    LAB.$('s-inf').textContent = fmtT(Inf);
    var last = k ? contrib(k - 1) : 0;
    LAB.$('s-formula').innerHTML = '<span class="eq">dB = (μ<sub>0</sub>/4π) I dl sin θ / r²</span>, dl = L/N = ' + (L / N).toFixed(L / N < 1 ? 2 : 1) + ' cm' +
      (k ? '<br>Last element added: <b>' + fmtT(last) + '</b>' : '') +
      '<br><span class="eq">B = (μ<sub>0</sub>I/4πa)(cos θ<sub>1</sub> − cos θ<sub>2</sub>)</span> = ' + fmtT(Ex) + '<br>a = ' + (a() * 100).toFixed(1) + ' cm; long wire: μ<sub>0</sub>I/2πa = ' + fmtT(Inf);
    var t;
    if (!k) t = 'Every element of the wire adds its own small field at P. They all point the same way, ' + (Pm.y > 0 ? '<b>out of the page (⊙)</b>, because P is above the wire' : '<b>into the page (⊗)</b>, because P is below the wire') + ', so their sizes simply add. Press <b>Add elements one by one</b>.';
    else if (k < N) t = 'Elements right under P count most: they are <b>closest</b> and at θ ≈ 90°, where sin θ = 1. Elements far along the wire are further away <b>and</b> nearly in line with P, so they add very little: look at the bars.';
    else {
      var err = Math.abs(S - Ex) / Ex * 100;
      t = 'All ' + N + ' elements added: Σ dB = ' + fmtT(S) + ', ' + (err < 0.1 ? 'the same as' : err.toFixed(1) + '% away from') + ' the exact integral ' + fmtT(Ex) + '. ' + (N < 100 ? 'More, smaller elements make the sum closer to the integral. ' : 'With many small elements the sum <b>is</b> the integral. ') +
        (L / 100 > 5 * a() && Math.abs(Pm.x) < L / 4 ? 'The wire is much longer than a, so B is close to the long-wire value μ<sub>0</sub>I/2πa = ' + fmtT(2e-7 * I / a()) + '.' : 'Make the wire longer, or bring P closer, and B approaches the long-wire value μ<sub>0</sub>I/2πa.');
    }
    LAB.$('s-explain').innerHTML = t;
  }

  function toPx(p) { return { x: ox + p.x * ppc, y: oy - p.y * ppc }; }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (playing) {
      timer += dt;
      var each = Math.max(0.03, 2.5 / N);
      while (timer > each && k < N) { timer -= each; k++; update(); }
      if (k >= N) playing = false;
    }
    var top = Math.max(60, 50 * s + 14), bottom = 40;
    ppc = Math.min((w - 40) / 66, (h - top - bottom) / 44);
    ox = w / 2; oy = top + (h - top - bottom) / 2;
    var below = Pm.y > 0, maxC = contrib(0);
    for (var i = 1; i < N; i++) maxC = Math.max(maxC, contrib(i));
    // bars: each element's contribution, on the side away from P
    var bh = Math.min(16 * ppc, (h - top - bottom) * 0.3);
    for (i = 0; i < N; i++) {
      var x0 = toPx({ x: -L / 2 + i * L / N, y: 0 }).x, x1 = toPx({ x: -L / 2 + (i + 1) * L / N, y: 0 }).x, hh = contrib(i) / maxC * bh;
      ctx.fillStyle = i < k ? C.yellow : 'rgba(0,33,71,.1)';
      var gap = Math.min(2, (x1 - x0) * 0.2);
      if (below) ctx.fillRect(x0 + gap / 2, oy + 8, x1 - x0 - gap, hh); else ctx.fillRect(x0 + gap / 2, oy - 8 - hh, x1 - x0 - gap, hh);
    }
    LAB.label(ctx, 'bars: dB from each element', ox, below ? oy + 8 + bh + 14 : oy - 8 - bh - 14, { size: 10.5 });
    // the wire and its elements
    var A = toPx({ x: -L / 2, y: 0 }), Bp = toPx({ x: L / 2, y: 0 });
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(Bp.x, Bp.y); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#fff';
    for (i = 1; i < N; i++) { var xd = toPx({ x: -L / 2 + i * L / N, y: 0 }).x; ctx.fillRect(xd - 0.75, oy - 3, 1.5, 6); }
    LAB.arrow(ctx, A.x - 34, oy, 26, 0, C.pos, 2.4);
    LAB.label(ctx, 'I = 10 A', A.x - 22, oy - 14, { size: 11, color: C.pos, weight: 700 });
    // lines from the elements added so far to P
    var P = toPx(Pm);
    for (i = 0; i < k; i++) {
      var xe = toPx({ x: -L / 2 + (i + 0.5) * L / N, y: 0 }).x;
      ctx.strokeStyle = i === k - 1 ? C.pos : 'rgba(220,20,60,' + (N > 30 ? 0.08 : 0.2) + ')'; ctx.lineWidth = i === k - 1 ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(xe, oy); ctx.lineTo(P.x, P.y); ctx.stroke();
    }
    // distance a
    LAB.dashed(ctx, P.x, P.y, P.x, oy, 'rgba(0,33,71,.4)', 1.2);
    LAB.label(ctx, 'a', P.x + 9, (P.y + oy) / 2, { size: 13, weight: 800, color: C.oxford });
    // P with a symbol that grows with the sum
    var S = sumTo(k), Inf = 2e-7 * I / a(), rs = 6 + 12 * Math.min(1, S / Inf);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = drag ? C.pos : C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(P.x, P.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (k) {
      ctx.strokeStyle = ctx.fillStyle = below ? C.pos : C.neg; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.x, P.y, rs * 0.8, 0, Math.PI * 2); ctx.stroke();
      if (below) { ctx.beginPath(); ctx.arc(P.x, P.y, 3, 0, Math.PI * 2); ctx.fill(); }
      else { var d = rs * 0.5; ctx.beginPath(); ctx.moveTo(P.x - d, P.y - d); ctx.lineTo(P.x + d, P.y + d); ctx.moveTo(P.x + d, P.y - d); ctx.lineTo(P.x - d, P.y + d); ctx.stroke(); }
    }
    ctx.restore();
    LAB.label(ctx, 'P', P.x + 26, P.y - 14, { size: 13, weight: 800, color: C.oxford });
    LAB.pill(ctx, 'Σ dB = ' + fmtT(S), LAB.clamp(P.x, 70, w - 70), below ? P.y - 34 : P.y + 34, { size: 12 });
    LAB.label(ctx, 'exact for this wire: ' + fmtT(exact()) + '   ·   long wire: ' + fmtT(Inf), w / 2, h - 16, { size: 11, color: C.oxford });
  }

  LAB.register('sum', {
    init: function () {
      var canvas = LAB.$('c-sum');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function hit(p) { var P = toPx(Pm); return Math.hypot(p.x - P.x, p.y - P.y) < 28; }
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; },
        move: function (p) {
          var mx = (LAB.clamp(p.x, 24, st.w - 24) - ox) / ppc, my = (oy - LAB.clamp(p.y, 70, st.h - 50)) / ppc;
          if (Math.abs(my) < 2) my = my < 0 ? -2 : 2;
          Pm.x = Math.round(mx * 2) / 2; Pm.y = Math.round(my * 2) / 2; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('s-L', function (x) { return x + ' cm'; }, function (x) { L = x; k = Math.min(k, N); update(); });
      LAB.seg('s-N', function (x) { N = +x; k = 0; playing = false; update(); });
      LAB.$('s-step').addEventListener('click', function () { if (k >= N) k = 0; playing = true; timer = 0; update(); });
      LAB.$('s-all').addEventListener('click', function () { playing = false; k = N; update(); });
      LAB.$('s-reset').addEventListener('click', function () { playing = false; k = 0; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
