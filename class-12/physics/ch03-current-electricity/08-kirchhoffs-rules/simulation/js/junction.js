/* Activity 1: the junction rule. Four wires meet at a node; currents into the node are positive.
   Normally I4 = −(I1 + I2 + I3) so ΣI = 0. "Break the rule" lets I4 be set freely and charge piles up. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I = [3, 2, -1.5, -3.5], free = false, q = 0, ph = [0, 0, 0, 0], set4;

  function a(v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' A'; }
  function sum() { return I[0] + I[1] + I[2] + I[3]; }

  function update() {
    if (!free) { I[3] = -(I[0] + I[1] + I[2]); q = 0; }
    var inn = 0, out = 0;
    I.forEach(function (v) { if (v > 0) inn += v; else out -= v; });
    var S = sum();
    LAB.$('j-in').textContent = inn.toFixed(1) + ' A';
    LAB.$('j-out').textContent = out.toFixed(1) + ' A';
    LAB.$('j-sum').textContent = a(Math.abs(S) < 1e-9 ? 0 : S);
    LAB.$('j-sum').className = Math.abs(S) > 1e-9 ? 'pos' : '';
    LAB.$('j-q').textContent = (q >= 0 ? '+' : '−') + Math.abs(q).toFixed(1) + ' C';
    LAB.$('j-formula').innerHTML = '<span class="eq">I₁ + I₂ + I₃ + I₄ = 0</span><br>(' + a(I[0]) + ') + (' + a(I[1]) + ') + (' + a(I[2]) + ') + (' + a(I[3]) + ') = <b>' + a(Math.abs(S) < 1e-9 ? 0 : S) + '</b>' +
      (free ? '' : '<br>so <span class="eq">I₄ = −(I₁ + I₂ + I₃)</span> = <b>' + a(I[3]) + '</b>');
    var t;
    if (free && Math.abs(S) > 1e-9) t = 'You have broken the junction rule: ' + (S > 0 ? 'more current flows in than out' : 'more current flows out than in') + ', so <b>' + Math.abs(S).toFixed(1) + ' C of charge ' + (S > 0 ? 'piles up at' : 'drains from') + ' the junction every second</b>. That charge would quickly build up a huge potential and push the currents back into balance. In a steady circuit charge cannot collect at a junction, so <b>ΣI = 0</b>.';
    else if (free) t = 'Your I₄ balances the other three exactly, so no charge collects: the junction rule <b>ΣI = 0</b> holds. Now move I₄ away from this value and watch the charge pile up.';
    else t = 'Charge cannot pile up at a junction, so <b>whatever flows in must flow out</b>: here ' + inn.toFixed(1) + ' A in and ' + out.toFixed(1) + ' A out. Taking currents into the junction as positive, <b>I₁ + I₂ + I₃ + I₄ = 0</b>. This is Kirchhoff\'s first rule, and it is just <b>conservation of charge</b>. I₄ = ' + a(I[3]) + (I[3] < 0 ? ' (flowing out).' : I[3] > 0 ? ' (flowing in).' : ': no current in the bottom wire.');
    LAB.$('j-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var S = sum();
    if (free) { q += S * dt; if (Math.abs(S) > 1e-9) update(); }
    var cx = w / 2, cy = 64 + (h - 64) / 2, L = Math.min(w / 2 - 22, (h - 64) / 2 - 22);
    var dirs = [[-1, 0], [0, -1], [1, 0], [0, 1]], names = ['I₁', 'I₂', 'I₃', 'I₄'];
    dirs.forEach(function (d, k) {
      var ex = cx + d[0] * L, ey = cy + d[1] * L, p = CIRC.path([[ex, ey], [cx, cy]]);
      CIRC.wire(ctx, p.pts);
      ph[k] += I[k] * 30 * dt;
      if (I[k] !== 0) CIRC.dots(ctx, p, ph[k], 22, C.pos, 3.2);
      var rx = cx + d[0] * L * 0.72, ry = cy + d[1] * L * 0.72;
      CIRC.resistor(ctx, rx, ry, Math.atan2(d[1], d[0]), LAB.clamp(L * 0.13, 12, 22));
      // arrow showing the actual direction (beside the wire), and a label
      var horiz = d[1] === 0, len = 28, sgn = I[k] > 0 ? -1 : 1;
      var ax = horiz ? cx + d[0] * L * 0.45 : cx - 18, ay = horiz ? cy - 18 : cy + d[1] * L * 0.45;
      if (I[k] !== 0) LAB.arrow(ctx, ax - d[0] * sgn * len / 2, ay - d[1] * sgn * len / 2, d[0] * sgn * len, d[1] * sgn * len, k === 3 && free ? C.pos : C.oxford, 2.5);
      var txt = names[k] + ' = ' + Math.abs(I[k]).toFixed(1) + ' A ' + (I[k] > 0 ? 'in' : I[k] < 0 ? 'out' : '');
      if (horiz) LAB.pill(ctx, txt, cx + d[0] * L * 0.5, cy - 46, { size: 11.5, bg: '#fff', color: C.oxford });
      else LAB.pill(ctx, txt, cx + 16, cy + d[1] * L * 0.6, { size: 11.5, bg: '#fff', color: C.oxford, align: 'left' });
    });
    // the junction, glowing if charge collects
    var g = LAB.clamp(Math.abs(q) / 10, 0, 1);
    if (g > 0.01) {
      var col = q > 0 ? '220,20,60' : '31,116,214', rr = 12 + 30 * g;
      var gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, rr);
      gr.addColorStop(0, 'rgba(' + col + ',.8)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
      LAB.pill(ctx, 'charge piling up: ' + (q > 0 ? '+' : '−') + Math.abs(q).toFixed(1) + ' C', cx + 14, cy + 26, { size: 11, align: 'left', bg: q > 0 ? C.pos : C.neg });
    }
    CIRC.node(ctx, cx, cy, 7);
    LAB.label(ctx, 'junction', cx - 12, cy + 18, { size: 11, align: 'right', color: C.oxford, weight: 700 });
  }

  LAB.register('junction', {
    init: function () {
      st = LAB.canvas(LAB.$('c-junction'), function (x) { st = x; });
      var fmt = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' A'; };
      set4 = LAB.range('j-I4', fmt, function (v) { if (free) { I[3] = v; update(); } });
      [0, 1, 2].forEach(function (k) { LAB.range('j-I' + (k + 1), fmt, function (v) { I[k] = v; update(); if (!free) set4(I[3]); }); });
      LAB.$('j-break').addEventListener('change', function (e) {
        free = e.target.checked; LAB.$('j-I4').disabled = !free; q = 0;
        if (!free) { update(); set4(I[3]); } else update();
      });
      update(); set4(I[3]);
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
