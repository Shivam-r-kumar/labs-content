/* Activity 1: the Wheatstone bridge. Four arms P, Q, R, S, a galvanometer G between B and D and a
   cell across A and C. The circuit is solved exactly with Kirchhoff's rules (circuit.js), so the
   galvanometer reads zero only when P/Q = R/S, i.e. when B and D are at the same potential. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, P = 10, Q = 20, R = 15, S = 40, flow = true;
  var G = 50, E = 6, r = 1, I0 = 2e-3;  // galvanometer resistance (Ω), cell emf (V) and internal resistance (Ω), needle scale (A)
  var sol = null, phase = {};

  function ohm(v) { return v + ' Ω'; }
  function balanced() { return Math.abs(P * S - Q * R) < 1e-9; }
  function r3(v) { return v.toFixed(3); }

  function update() {
    sol = CIR.solve(P, Q, R, S, G, E, r);
    var bal = balanced(), Ig = sol.Ig, dV = sol.VB - sol.VD;
    LAB.$('b-Ig').textContent = bal ? '0' : CIR.fmtI(Ig);
    LAB.$('b-Ig').className = 'big ' + (bal ? '' : 'pos');
    LAB.$('b-dir').textContent = bal ? '(balanced)' : Ig > 0 ? '(from B to D)' : '(from D to B)';
    LAB.$('b-VB').textContent = sol.VB.toFixed(3) + ' V';
    LAB.$('b-VD').textContent = sol.VD.toFixed(3) + ' V';
    LAB.$('b-dV').textContent = bal ? '0 V' : (dV < 0 ? '−' : '+') + (Math.abs(dV) >= 0.01 ? Math.abs(dV).toFixed(3) + ' V' : (+(Math.abs(dV) * 1e3).toPrecision(3)) + ' mV');
    var Sneed = R * Q / P;
    LAB.$('b-formula').innerHTML = '<span class="eq">Balance: P/Q = R/S</span><br>P/Q = ' + P + '/' + Q + ' = <b>' + r3(P / Q) + '</b><br>R/S = ' + R + '/' + S + ' = <b>' + r3(R / S) + '</b>' +
      '<br>To balance these P, Q, R: <span class="eq">S = RQ/P</span> = ' + R + ' × ' + Q + '/' + P + ' = <b>' + (+Sneed.toPrecision(4)) + ' Ω</b>' +
      '<br>Cell current I = ' + CIR.fmtI(sol.I) + ' (E = ' + E + ' V, r = ' + r + ' Ω, G = ' + G + ' Ω)';
    var t;
    if (bal) {
      t = '<b>Balanced!</b> P/Q = R/S = ' + r3(P / Q) + ', so B and D are at the <b>same potential</b> (' + sol.VB.toFixed(2) + ' V). With no potential difference across it, <b>no current flows through the galvanometer</b>. ' +
        'The current in P carries straight on through Q (I<sub>1</sub> = I<sub>2</sub> = ' + CIR.fmtI(sol.I1) + ') and the current in R carries on through S. The balance does not depend on the cell or on G: only the four resistances matter.';
    } else {
      var hi = Ig > 0 ? 'B' : 'D', lo = Ig > 0 ? 'D' : 'B';
      t = 'Along A → B → C the potential falls from ' + sol.VA.toFixed(2) + ' V to 0, and B sits at V<sub>A</sub> × Q/(P + Q). Along A → D → C, D sits at V<sub>A</sub> × S/(R + S). Here <b>' + hi + ' is higher than ' + lo + '</b>, so a current of ' + CIR.fmtI(Ig) + ' flows through G from ' + hi + ' to ' + lo + '. ';
      if (Math.abs(Ig) < 3e-4) t += 'The needle is <b>almost at zero</b>: you are very close to balance.';
      else if (Sneed >= 1 && Sneed <= 100 && Math.abs(Sneed - Math.round(Sneed)) < 1e-9) t += 'Try <b>S = ' + Sneed + ' Ω</b>: then P/Q = R/S.';
      else t += 'Change one arm until <b>P/Q = R/S</b>, for example make P and Q equal and R equal to S.';
    }
    LAB.$('b-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (flow) {
      CIR.advance(phase, 'P', sol.I1, dt); CIR.advance(phase, 'Q', sol.I2, dt);
      CIR.advance(phase, 'R', sol.I3, dt); CIR.advance(phase, 'S', sol.I4, dt);
      CIR.advance(phase, 'G', sol.Ig, dt); CIR.advance(phase, 'L', sol.I, dt);
    }
    var g = CIR.bridge(ctx, w, h, s, {
      sol: sol, E: E, phase: flow ? phase : null, currents: flow, frac: balanced() ? 0 : CIR.needle(sol.Ig, I0),
      arms: { P: { text: 'P = ' + ohm(P) }, Q: { text: 'Q = ' + ohm(Q) }, R: { text: 'R = ' + ohm(R) }, S: { text: 'S = ' + ohm(S) } },
    });
    // the two ratios side by side
    var bal = balanced();
    LAB.pill(ctx, 'P/Q = ' + r3(P / Q), g.cx - 16, g.yFoot, { align: 'right', size: 12, bg: '#fff', color: C.oxford });
    LAB.pill(ctx, 'R/S = ' + r3(R / S), g.cx + 16, g.yFoot, { align: 'left', size: 12, bg: '#fff', color: C.oxford });
    LAB.label(ctx, bal ? '=' : '≠', g.cx, g.yFoot, { size: 17, weight: 800, color: bal ? '#117a4f' : C.pos });
  }

  LAB.register('bridge', {
    init: function () {
      st = LAB.canvas(LAB.$('c-bridge'), function (x) { st = x; });
      LAB.range('b-P', ohm, function (v) { P = v; update(); });
      LAB.range('b-Q', ohm, function (v) { Q = v; update(); });
      LAB.range('b-R', ohm, function (v) { R = v; update(); });
      LAB.range('b-S', ohm, function (v) { S = v; update(); });
      LAB.$('b-flow').addEventListener('change', function (e) { flow = e.target.checked; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
