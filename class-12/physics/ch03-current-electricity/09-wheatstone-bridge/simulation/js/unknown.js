/* Activity 2: finding an unknown resistance X with a Wheatstone bridge. Ratio arms P and Q are
   fixed coils (10 or 100 Ω), R is a resistance box in whole ohms, X sits in place of S.
   At balance P/Q = R/X, so X = R × Q/P. The ratio arms set how finely R can match X. */
(function () {
  var C = LAB.COLORS;
  var UNKNOWNS = [37.4, 268, 7.3, 82.5, 150, 2350, 56.2, 12.6, 470, 915];
  var st, s = 1, P = 10, Q = 10, dig = [1, 0, 0], xi = 0, X = UNKNOWNS[0], revealed = false, rows = [];
  var G = 50, E = 6, r = 1, I0 = 5e-4;
  var sol = null, phase = {};

  function Rbox() { return dig[0] * 100 + dig[1] * 10 + dig[2]; }
  function fx(v) { return (+v.toPrecision(4)) + ' Ω'; }
  function exact() { return Math.abs(Rbox() * Q - X * P) < 1e-9; }

  function step(d, sgn) {
    dig[d] = (dig[d] + sgn + 10) % 10;
    LAB.$('u-d' + d).textContent = dig[d];
    update();
  }

  function table() {
    var el = LAB.$('u-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record a reading when the galvanometer shows zero.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>P : Q</th><th>R (Ω)</th><th>I<sub>g</sub></th><th>X = RQ/P</th></tr>' + rows.slice(-5).map(function (w) {
      return '<tr><td>' + w.P + ' : ' + w.Q + '</td><td>' + w.R + '</td><td>' + w.ig + '</td><td>' + fx(w.X) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var R = Rbox();
    sol = CIR.solve(P, Q, Math.max(R, 1e-3), X, G, E, r);   // all plugs in: R = 0 (kept just above 0 for the solver)
    var bal = exact(), Xm = R * Q / P, Rbal = X * P / Q, Ig = sol.Ig;
    LAB.$('u-R').textContent = R + ' Ω';
    LAB.$('u-Ig').textContent = bal ? '0 (balanced)' : CIR.fmtI(Ig) + (Ig > 0 ? ', B → D' : ', D → B');
    LAB.$('u-Ig').className = bal ? '' : 'pos';
    LAB.$('u-X').textContent = fx(Xm);
    LAB.$('u-formula').innerHTML = '<span class="eq">P/Q = R/X  ⇒  X = R × Q/P</span><br>X = ' + R + ' × ' + Q + '/' + P + ' = <b>' + fx(Xm) + '</b>' +
      '<br>The box steps in 1 Ω, so X can be found to the nearest <b>' + fx(Q / P) + '</b>.' +
      (revealed ? '<br>True value: <b>X = ' + fx(X) + '</b>' : '');
    var t, best = Math.abs(R - Rbal) <= 0.5 + 1e-9;
    if (revealed) {
      var good = rows.filter(function (w) { return w.bal; });
      t = 'The unknown was <b>X = ' + fx(X) + '</b>. ' + (good.length ? 'Your best balanced reading gave ' + fx(good[good.length - 1].X) + ', an error of ' + (Math.abs(good[good.length - 1].X - X) / X * 100).toFixed(1) + '%. ' : '') +
        'A Wheatstone bridge is accurate because it is a <b>null method</b>: you only need to see the needle sit at zero, not read a meter. Press <b>New unknown</b> for another one.';
    } else if (Rbal > 999.5) {
      t = 'Even 999 Ω in the box is not enough: here X = R × ' + (Q / P) + ', and X is bigger than that. Choose ratio arms <b>10 : 100</b> so that <b>X = 10R</b>.';
    } else if (bal) {
      t = '<b>Balanced:</b> the needle sits at zero, so no current flows through G and <b>P/Q = R/X</b>. That gives X = R × Q/P = <b>' + fx(Xm) + '</b>. Press <b>Record reading</b>, then <b>Reveal X</b> to check.';
    } else if (best) {
      t = 'This is <b>as close as the box can get</b>: the needle does not quite reach zero, because X is not a whole multiple of ' + fx(Q / P) + '. ' +
        (P === 10 && Rbal * 10 <= 999.5 ? 'Switch the ratio arms to <b>100 : 10</b>: then X = R/10, and the box can match X to 0.1 Ω.' : 'Record it: X lies between the two box settings either side of the balance point.');
    } else {
      t = 'X sits in arm DC. Set the resistance box until the galvanometer reads zero. The needle shows which way to go: current from ' + (Ig > 0 ? 'B to D means D is too low in potential, so <b>R is too big</b>: turn it down.' : 'D to B means D is too high in potential, so <b>R is too small</b>: turn it up.');
    }
    LAB.$('u-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    CIR.advance(phase, 'P', sol.I1, dt); CIR.advance(phase, 'Q', sol.I2, dt);
    CIR.advance(phase, 'R', sol.I3, dt); CIR.advance(phase, 'S', sol.I4, dt);
    CIR.advance(phase, 'G', sol.Ig, dt); CIR.advance(phase, 'L', sol.I, dt);
    var bal = exact();
    var g = CIR.bridge(ctx, w, h, s, {
      sol: sol, E: E, phase: phase, currents: false, frac: bal ? 0 : CIR.needle(sol.Ig, I0),
      arms: { P: { text: 'P = ' + P + ' Ω' }, Q: { text: 'Q = ' + Q + ' Ω' }, R: { text: 'R = ' + Rbox() + ' Ω', kind: 'variable' }, S: { text: revealed ? 'X = ' + fx(X) : 'X = ?', kind: 'unknown' } },
    });
    LAB.pill(ctx, bal ? 'balanced: X = R × Q/P = ' + fx(Rbox() * Q / P) : 'R × Q/P = ' + fx(Rbox() * Q / P), g.cx, g.yFoot, { size: 12, bg: bal ? C.oxford : '#fff', color: bal ? '#fff' : C.oxford });
  }

  LAB.register('unknown', {
    init: function () {
      st = LAB.canvas(LAB.$('c-unknown'), function (x) { st = x; });
      LAB.seg('u-ratio', function (v) { var p = v.split(':'); P = +p[0]; Q = +p[1]; update(); });
      document.querySelectorAll('#act-unknown .stepper button').forEach(function (b) {
        b.addEventListener('click', function () { step(+b.dataset.d, +b.dataset.s); });
      });
      LAB.$('u-rec').addEventListener('click', function () {
        var Ig = sol.Ig, bal = exact();
        rows.push({ P: P, Q: Q, R: Rbox(), ig: bal ? '0' : CIR.fmtI(Ig, true), X: Rbox() * Q / P, bal: bal || Math.abs(Rbox() - X * P / Q) <= 0.5 });
        table(); update();
      });
      LAB.$('u-reveal').addEventListener('click', function () { revealed = true; update(); });
      LAB.$('u-new').addEventListener('click', function () {
        var n = xi;
        while (n === xi) n = Math.floor(Math.random() * UNKNOWNS.length);
        xi = n; X = UNKNOWNS[xi]; revealed = false; rows = []; table(); update();
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
