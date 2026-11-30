/* Activity 1: charge a capacitor in small steps ΔQ. Each step costs V·ΔQ (V = Q/C at that moment),
   drawn as a strip under the V–Q line. The strips add up to the triangle: U = ½QV = Q²/2C = ½CV². */
(function () {
  var C = LAB.COLORS;
  var st, Cuf = 10, Vt = 12, N = 10, k = 0, flying = null;   // k = steps done; C in μF

  function Qmax() { return Cuf * Vt; }                         // μC
  function work(steps) { // sum of strips V·ΔQ, using V before each step (μJ)
    var dQ = Qmax() / N, s = 0;
    for (var i = 0; i < steps; i++) s += (i * dQ / Cuf) * dQ;
    return s;
  }

  function update() {
    var dQ = Qmax() / N, Q = k * dQ, V = Q / Cuf, W = work(k), U = 0.5 * Q * V;
    LAB.$('ch-Q').textContent = LAB.uC(Q);
    LAB.$('ch-V').textContent = (+V.toPrecision(3)) + ' V';
    LAB.$('ch-W').textContent = (+W.toPrecision(3)) + ' μJ';
    LAB.$('ch-U').textContent = (+U.toPrecision(3)) + ' μJ';
    LAB.$('ch-formula').innerHTML = '<span class="eq">U = ½QV = Q²/2C = ½CV²</span><br>= ½ × ' + (+Q.toPrecision(3)) + ' μC × ' + (+V.toPrecision(3)) + ' V = <b>' + (+U.toPrecision(3)) + ' μJ</b>' +
      (k ? '<br>Sum of the strips: ' + (+W.toPrecision(3)) + ' μJ (' + (100 * W / U).toFixed(0) + '% of ½QV)' : '');
    LAB.$('ch-go').disabled = k >= N || !!flying;
    var t;
    if (k === 0) t = 'The capacitor starts empty. Press <b>Move ΔQ</b> to carry a small charge from the − plate to the + plate. The first packet is free, because there is no potential difference yet.';
    else if (k < N) t = 'Each packet ΔQ has to be pushed against the potential difference V = Q/C that is already there, so each one costs a little more work, V·ΔQ. On the V–Q graph each step is a strip of height V and width ΔQ. V grows in proportion to Q, so the graph is a straight line.';
    else t = 'Fully charged to ' + Vt + ' V. All the work is the <b>area under the V–Q line</b>, a triangle of base Q and height V: <b>U = ½QV</b>. Using Q = CV gives <b>U = ½CV² = Q²/2C</b>. The strips fall a little short of the triangle because each used the voltage <i>before</i> the step. Choose more, smaller steps and the gap shrinks to zero.';
    LAB.$('ch-explain').innerHTML = t;
  }

  function step() {
    if (k >= N || flying) return;
    flying = { t: 0 };
    update();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 640, dQ = Qmax() / N, Q = k * dQ, V = Q / Cuf;
    // capacitor (left, or top on narrow stages)
    var capW = narrow ? Math.min(220, w * 0.55) : Math.min(220, w * 0.3), gap = 110 * Math.max(0.7, s);
    var ccx = narrow ? w / 2 : w * 0.2, ccy = narrow ? 64 + gap / 2 + 20 : h * 0.45;
    var marks = Math.round(k / N * 10);
    var g = LAB.cap(ctx, { cx: ccx, cy: ccy, w: capW, gap: gap, marks: marks, lines: Math.round(k / N * 9) });
    LAB.pill(ctx, 'V = ' + (+V.toPrecision(3)) + ' V', ccx, g.bot + 40, { size: 12 });
    if (flying) {
      flying.t += dt / 0.6;
      var f = Math.min(1, flying.t), x = ccx + capW * 0.3, y = g.bot + 4 - (g.bot - g.top + 8) * f;
      ctx.save(); ctx.shadowColor = C.pos; ctx.shadowBlur = 12; LAB.charge(ctx, x - 26, y, 1, 7); ctx.restore();
      LAB.arrow(ctx, x - 6, g.bot - 6, 0, -(g.bot - g.top - 12), C.oxford, 2);
      if (f >= 1) { flying = null; k++; update(); }
    }
    // V–Q graph
    var gx, gy, gw, gh;
    if (narrow) { gx = 56; gw = w - 92; gy = g.bot + 72; gh = Math.max(90, h - gy - 56); }
    else { gx = w * 0.46; gw = w * 0.46; gy = 62; gh = h - 140; }
    var gr = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: Qmax(), y0: 0, y1: Vt, xl: 'Q (μC)', yl: 'V (V)', xt: [0, Math.round(Qmax() / 2), Qmax()], yt: [0, Vt / 2, Vt] });
    for (var i = 0; i < k; i++) {
      var vq = i * dQ / Cuf;
      ctx.fillStyle = i % 2 ? 'rgba(255,194,14,.75)' : 'rgba(255,194,14,.55)';
      ctx.fillRect(gr.x(i * dQ), gr.y(vq), gr.x((i + 1) * dQ) - gr.x(i * dQ), gr.y(0) - gr.y(vq));
    }
    // triangle outline up to the current charge
    if (k) {
      ctx.save(); ctx.fillStyle = 'rgba(220,20,60,.08)'; ctx.beginPath(); ctx.moveTo(gr.x(0), gr.y(0)); ctx.lineTo(gr.x(Q), gr.y(V)); ctx.lineTo(gr.x(Q), gr.y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    LAB.plot(ctx, gr, function (q) { return q / Cuf; }, 0, Qmax(), C.pos, 2.5);
    if (k) LAB.pill(ctx, 'area = ' + (+(0.5 * Q * V).toPrecision(3)) + ' μJ', gr.x(Q * 0.62), gr.y(V * 0.22), { size: 11.5, bg: '#fff', color: C.oxford });
  }

  LAB.register('charge', {
    init: function () {
      st = LAB.canvas(LAB.$('c-charge'), function (x) { st = x; });
      LAB.range('ch-C', function (v) { return v + ' μF'; }, function (v) { Cuf = v; k = 0; update(); });
      LAB.range('ch-V2', function (v) { return v + ' V'; }, function (v) { Vt = v; k = 0; update(); });
      LAB.seg('ch-N', function (v) { N = +v; k = 0; update(); });
      LAB.$('ch-go').addEventListener('click', step);
      LAB.$('ch-all').addEventListener('click', function () { flying = null; k = N; update(); });
      LAB.$('ch-reset').addEventListener('click', function () { flying = null; k = 0; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });

  LAB.uC = function (q) { return (+q.toPrecision(3)) + ' μC'; };
})();
