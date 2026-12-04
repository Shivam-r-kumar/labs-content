/* Activity 1: F = k q1 q2 / (εr r²) for two charges on a 0–50 cm ruler. Equal and opposite forces. */
(function () {
  var st, s = 1, q1 = 4, q2 = -3, er = 1, x1 = 0.12, x2 = 0.32, drag = -1; // positions in metres
  var L = 0.5, x0, x1px, y;

  function px(m) { return x0 + (m / L) * (st.w - 2 * x0); }
  function m(p) { return (p - x0) / (st.w - 2 * x0) * L; }
  function F() { var r = Math.abs(x2 - x1); return LAB.K * q1 * 1e-6 * q2 * 1e-6 / (er * r * r); }
  function uc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; }

  function update() {
    var r = Math.abs(x2 - x1), f = F();
    LAB.$('f-r').textContent = (r * 100).toFixed(1) + ' cm';
    LAB.$('f-F').innerHTML = q1 && q2 ? LAB.sci(Math.abs(f), 2) + ' N' : '0 N';
    var k = LAB.$('f-kind');
    k.textContent = !q1 || !q2 ? 'No force' : f > 0 ? 'Repulsion' : 'Attraction'; k.className = !q1 || !q2 ? '' : f > 0 ? 'pos' : 'neg';
    LAB.$('f-formula').innerHTML = '<span class="eq">F = k q₁q₂ / (ε<sub>r</sub> r²)</span><br>= 9×10<sup>9</sup> × (' + uc(q1).replace(' μC', '') + '×10<sup>−6</sup>)(' + uc(q2).replace(' μC', '') + '×10<sup>−6</sup>) / (' + er + ' × ' + r.toFixed(3) + '²)<br>= <b>' + (q1 && q2 ? LAB.sci(Math.abs(f), 2) : '0') + ' N</b>';
    var t;
    if (!q1 || !q2) t = 'One of the charges is zero, so there is no force. Coulomb\'s law needs <b>both</b> charges.';
    else {
      t = (f > 0 ? '<b>Like charges repel</b>: each is pushed away from the other.' : '<b>Unlike charges attract</b>: each is pulled towards the other.') +
        ' The two forces are always <b>equal in size and opposite in direction</b>, along the line joining the charges, even when one charge is much bigger (Newton\'s third law).' +
        ' Halve the distance and the force becomes <b>four times</b> as big.';
      if (er > 1.5) t += ' In ' + (er > 50 ? 'water' : 'glass') + ' the force is ' + er + ' times weaker than in vacuum, because the medium partly shields the charges.';
    }
    LAB.$('f-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    x0 = 40 * s; y = h * 0.5;
    // ruler
    var ry = y + 48 * s;
    ctx.fillStyle = '#fff4cc'; ctx.strokeStyle = '#d9b44a'; LAB.roundRect(ctx, x0 - 14, ry, w - 2 * x0 + 28, 34 * s, 6); ctx.fill(); ctx.stroke();
    for (var c = 0; c <= 50; c++) {
      var xx = px(c / 100), long = c % 5 === 0;
      ctx.strokeStyle = '#7a5d10'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xx, ry); ctx.lineTo(xx, ry + (long ? 12 : 6) * s); ctx.stroke();
      if (c % 10 === 0) LAB.label(ctx, c + ' cm', xx, ry + 23 * s, { size: 10.5, color: '#7a5d10' });
    }
    // medium tint between the charges
    if (er > 1.5) { ctx.fillStyle = er > 50 ? 'rgba(80,160,255,.12)' : 'rgba(150,200,220,.18)'; ctx.fillRect(0, y - 90 * s, w, 130 * s); }
    var a = px(x1), b = px(x2), f = F(), r = Math.abs(x2 - x1);
    LAB.dashed(ctx, a, y + 30 * s, a, ry); LAB.dashed(ctx, b, y + 30 * s, b, ry);
    // r marker
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a, y - 50 * s); ctx.lineTo(b, y - 50 * s); ctx.stroke();
    LAB.pill(ctx, 'r = ' + (r * 100).toFixed(1) + ' cm', (a + b) / 2, y - 50 * s, { bg: '#fff', color: '#002147', size: 12 });
    // force arrows (log scale so tiny and huge forces both show)
    if (q1 && q2) {
      var len = LAB.clamp(28 * (Math.log10(Math.abs(f)) + 3) * s, 14, 150 * s), dir = Math.sign(x2 - x1) || 1, rep = f > 0 ? 1 : -1;
      LAB.arrow(ctx, b + dir * rep * 26 * s * (rep > 0 ? 1 : 0), y, dir * rep * len, 0, LAB.COLORS.oxford, 4);
      LAB.arrow(ctx, a - dir * rep * 26 * s * (rep > 0 ? 1 : 0), y, -dir * rep * len, 0, LAB.COLORS.oxford, 4);
      LAB.label(ctx, 'F₂₁', b + dir * rep * (len / 2 + 10), y - 16 * s, { size: 12, color: '#002147' });
      LAB.label(ctx, 'F₁₂', a - dir * rep * (len / 2 + 10), y - 16 * s, { size: 12, color: '#002147' });
    }
    LAB.chargeBall(ctx, a, y, q1, 22 * Math.max(0.8, s), q1 === 0 ? '0' : (q1 > 0 ? '+' : '−') + Math.abs(q1));
    LAB.chargeBall(ctx, b, y, q2, 22 * Math.max(0.8, s), q2 === 0 ? '0' : (q2 > 0 ? '+' : '−') + Math.abs(q2));
    LAB.label(ctx, 'q₁', a, y + 32 * s, { size: 12 }); LAB.label(ctx, 'q₂', b, y + 32 * s, { size: 12 });
    LAB.label(ctx, 'charges in μC · arrow length grows with the force (log scale)', w / 2, h - 16, { size: 11.5 });
  }

  function hit(p) {
    if (Math.hypot(p.x - px(x1), p.y - y) < 30) return 0;
    if (Math.hypot(p.x - px(x2), p.y - y) < 30) return 1;
    return -1;
  }

  LAB.register('force', {
    init: function () {
      var canvas = LAB.$('c-force');
      st = LAB.canvas(canvas, function (x) { st = x; s = LAB.scale(st); x0 = 40 * s; y = st.h * 0.5; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) >= 0; },
        down: function (p) { drag = hit(p); if (drag < 0) return false; },
        move: function (p) {
          var v = LAB.clamp(Math.round(m(p.x) * 200) / 200, 0, L), other = drag === 0 ? x2 : x1;
          if (Math.abs(v - other) < 0.02) v = other + (v < other ? -0.02 : 0.02);
          v = LAB.clamp(v, 0, L);
          if (drag === 0) x1 = v; else x2 = v;
          update();
        },
        up: function () { drag = -1; },
      });
      LAB.range('f-q1', function (v) { return uc(v); }, function (v) { q1 = v; update(); });
      LAB.range('f-q2', function (v) { return uc(v); }, function (v) { q2 = v; update(); });
      LAB.$('f-med').addEventListener('change', function (e) { er = +e.target.value; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
