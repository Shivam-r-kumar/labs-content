/* Activity 2: two charges 30 cm apart. Where on the line is the net force on a test charge zero? */
(function () {
  var V = LAB.V, D = 0.3, X0 = -0.4, X1 = 0.7;
  var st, s = 1, q1 = 4, q2 = 1, x = 0.1, box, lineY;

  function Fx(xx) {
    var f = 0;
    [[0, q1], [D, q2]].forEach(function (c) {
      var dx = xx - c[0]; if (Math.abs(dx) < 1e-4 || !c[1]) return;
      f += LAB.K * 1e-6 * c[1] * 1e-6 * Math.sign(dx) / (dx * dx);
    });
    return f;
  }
  function nullPoint() {
    if (!q1 || !q2) return null;
    var a = Math.sqrt(Math.abs(q1)), b = Math.sqrt(Math.abs(q2));
    if (q1 * q2 > 0) return { x: D * a / (a + b), where: 'between' };
    if (a === b) return null;
    return a > b ? { x: D * a / (a - b), where: 'right' } : { x: -D * a / (b - a), where: 'left' };
  }
  function layout() {
    s = LAB.scale(st);
    lineY = Math.max(64, st.h * 0.2);
    box = [56, lineY + 70, st.w - 84, st.h - lineY - 120];
  }
  function px(xx) { return box[0] + (xx - X0) / (X1 - X0) * box[2]; }
  function cm(v) { return (v * 100).toFixed(1) + ' cm'; }

  function update() {
    var f = Fx(x), n = nullPoint();
    LAB.$('l-x').textContent = cm(x) + ' from q₁';
    LAB.$('l-F').innerHTML = Math.abs(f) < 1e-3 ? '≈ 0 N (balanced!)' : V.N(Math.abs(f)) + (f > 0 ? ' → right' : ' ← left');
    LAB.$('l-null').textContent = n ? cm(n.x) + ' from q₁' : 'none';
    LAB.$('l-snap').disabled = !n || n.x < X0 || n.x > X1;
    var t, fm;
    if (!q1 || !q2) { t = 'With only one charge there is nowhere the force is zero (except infinitely far away).'; fm = ''; }
    else if (q1 * q2 > 0) {
      t = 'For <b>like charges</b> the forces on q₀ point in opposite directions only <b>between</b> them, so the balance point is between them, <b>closer to the smaller charge</b>. There, k q₁/x² = k q₂/(d − x)².';
      fm = '<span class="eq">√q₁ / x = √q₂ / (d − x)</span><br>x = d √q₁ / (√q₁ + √q₂) = ' + (n ? cm(n.x) : '');
    } else if (!n) { t = 'Equal and opposite charges: outside them the nearer charge always wins and between them both forces point the same way, so the force is <b>never zero</b>.'; fm = ''; }
    else {
      t = 'For <b>unlike charges</b> both forces point the same way between them, so the balance point lies <b>outside</b>, on the side of the <b>smaller</b> charge, where its nearness makes up for its smaller size.';
      fm = 'x = d √|q₁| / (√|q₁| − √|q₂|) = ' + cm(n.x);
    }
    LAB.$('l-formula').innerHTML = fm || 'No balance point.';
    LAB.$('l-formula').hidden = false;
    LAB.$('l-explain').innerHTML = t + ' The test charge here is +1 μC, but its size does not change where the balance point is.';
  }

  function frame() {
    var ctx = st.ctx; ctx.clearRect(0, 0, st.w, st.h);
    // the line with the charges
    ctx.strokeStyle = '#c9d3e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(X0), lineY); ctx.lineTo(px(X1), lineY); ctx.stroke();
    for (var c = -40; c <= 70; c += 10) { var xx = px(c / 100); ctx.beginPath(); ctx.moveTo(xx, lineY - 4); ctx.lineTo(xx, lineY + 4); ctx.stroke(); if (c % 20 === 0) LAB.label(ctx, c + ' cm', xx, lineY + 30, { size: 10.5 }); }
    var n = nullPoint();
    if (n && n.x > X0 && n.x < X1) { ctx.fillStyle = 'rgba(255,194,14,.35)'; ctx.beginPath(); ctx.arc(px(n.x), lineY, 16, 0, 7); ctx.fill(); }
    var cr = 18 * LAB.clamp(s, 0.62, 1);
    LAB.chargeBall(ctx, px(0), lineY, q1, cr, q1 ? (q1 > 0 ? '+' : '−') + Math.abs(q1) : '0');
    LAB.chargeBall(ctx, px(D), lineY, q2, cr, q2 ? (q2 > 0 ? '+' : '−') + Math.abs(q2) : '0');
    var f = Fx(x), T = px(x);
    if (Math.abs(f) > 1e-3) { var L = LAB.clamp(Math.log10(Math.abs(f) * 1000 + 1) * 26 * s, 10, 120 * s); LAB.arrow(ctx, T, lineY - 26, Math.sign(f) * L, 0, LAB.COLORS.oxford, 3.5); }
    ctx.fillStyle = '#fff'; ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(T, lineY, cr * 0.62, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'q₀', T, lineY + 1, { size: 11, weight: 800, color: '#002147' });
    // graph of F(x)
    var g = LAB.graph(ctx, box[0], box[1], box[2], box[3], { x0: X0 * 100, x1: X1 * 100, y0: -5, y1: 5, xl: 'x (cm)', yl: 'net F on q₀ (N), + means →', xt: [-40, -20, 0, 20, 40, 60], yt: [-5, 0, 5] });
    LAB.plot(ctx, g, function (c) { var xx = c / 100; return (Math.abs(xx) < 0.006 || Math.abs(xx - D) < 0.006) ? NaN : LAB.clamp(Fx(xx), -6, 6); }, X0 * 100, X1 * 100, LAB.COLORS.oxford, 2.5, box);
    LAB.dashed(ctx, g.x(0), box[1], g.x(0), box[1] + box[3], 'rgba(220,20,60,.35)');
    LAB.dashed(ctx, g.x(D * 100), box[1], g.x(D * 100), box[1] + box[3], 'rgba(220,20,60,.35)');
    if (n && n.x > X0 && n.x < X1) { ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = '#002147'; ctx.beginPath(); ctx.arc(g.x(n.x * 100), g.y(0), 6, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(x * 100), g.y(LAB.clamp(f, -5, 5)), 5, 0, 7); ctx.fill();
  }

  LAB.register('line', {
    init: function () {
      var canvas = LAB.$('c-line');
      st = LAB.canvas(canvas, function (z) { st = z; layout(); });
      function setX(p) {
        var v = X0 + (p.x - box[0]) / box[2] * (X1 - X0);
        v = Math.round(v * 1000) / 1000;
        if (Math.abs(v) < 0.012) v = v < 0 ? -0.012 : 0.012;
        if (Math.abs(v - D) < 0.012) v = v < D ? D - 0.012 : D + 0.012;
        x = LAB.clamp(v, X0, X1); update();
      }
      LAB.drag(canvas, { hover: function () { return true; }, down: setX, move: setX });
      LAB.range('l-q1', V.uc, function (v) { q1 = v; update(); });
      LAB.range('l-q2', V.uc, function (v) { q2 = v; update(); });
      LAB.$('l-snap').addEventListener('click', function () { var n = nullPoint(); if (n) { x = n.x; update(); } });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
