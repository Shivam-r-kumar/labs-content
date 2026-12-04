/* Activity 3: the charge that has flowed is the area under the I–t graph, Q = ∫ I dt, and the
   instantaneous current is the slope of the Q–t graph, I = dQ/dt. Four current shapes. */
(function () {
  var C = LAB.COLORS, T = 10, TAU = 3;
  var st, s = 1, shape = 'steady', I0 = 2, t = 4, play = null, setT = null, boxes = [];

  function I(x) {
    if (shape === 'steady') return I0;
    if (shape === 'ramp') return I0 * x / T;
    if (shape === 'decay') return I0 * Math.exp(-x / TAU);
    return x >= 2 && x <= 6 ? I0 : 0;
  }
  function Q(x) {
    if (shape === 'steady') return I0 * x;
    if (shape === 'ramp') return I0 * x * x / (2 * T);
    if (shape === 'decay') return I0 * TAU * (1 - Math.exp(-x / TAU));
    return I0 * LAB.clamp(x - 2, 0, 4);
  }
  function nice(v) {
    var e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
  }
  function f2(v) { return (+v.toFixed(2)).toString(); }

  function update() {
    var it = I(t), q = Q(t);
    LAB.$('g-It').textContent = f2(it) + ' A';
    LAB.$('g-avg').textContent = t > 0 ? f2(q / t) + ' A' : '–';
    LAB.$('g-N').innerHTML = q > 0 ? LAB.sci(q / LAB.E, 2, true) : '0';
    LAB.$('g-Q').textContent = f2(q) + ' C';
    var f, tt = f2(t);
    if (shape === 'steady') f = '<span class="eq">Q = I₀ t</span> (a rectangle)<br>= ' + I0 + ' A × ' + tt + ' s = <b>' + f2(q) + ' C</b>';
    else if (shape === 'ramp') f = '<span class="eq">I = I₀ t / T</span>, T = 10 s<br><span class="eq">Q = ½ × t × I(t)</span> (a triangle)<br>= ½ × ' + tt + ' s × ' + f2(it) + ' A = <b>' + f2(q) + ' C</b>';
    else if (shape === 'decay') f = '<span class="eq">I = I₀ e<sup>−t/τ</sup></span>, τ = 3 s<br><span class="eq">Q = I₀τ (1 − e<sup>−t/τ</sup>)</span><br>= ' + I0 + ' × 3 × (1 − e<sup>−' + tt + '/3</sup>) = <b>' + f2(q) + ' C</b>';
    else f = 'Current I₀ from t = 2 s to 6 s<br><span class="eq">Q = I₀ × (time switched on)</span><br>= ' + I0 + ' A × ' + f2(LAB.clamp(t - 2, 0, 4)) + ' s = <b>' + f2(q) + ' C</b>';
    f += '<br><span class="eq">I = dQ/dt</span>: slope of the Q–t graph = <b>' + f2(it) + ' A</b>';
    LAB.$('g-formula').innerHTML = f;
    var x;
    if (shape === 'steady') x = 'The current is <b>steady</b>, so the I–t graph is a flat line and the area under it is a rectangle: <b>Q = It</b>. Charge piles up at a constant rate, so the Q–t graph is a straight line whose slope is the current, ' + I0 + ' A.';
    else if (shape === 'ramp') x = 'The current rises steadily, so the area is a <b>triangle</b>, Q = ½ × t × I. Much more charge passes in the last few seconds than in the first few, because the current is bigger then. The Q–t graph curves upwards: its <b>slope is the current</b> at each instant, and that keeps growing.';
    else if (shape === 'decay') x = 'The current starts at ' + I0 + ' A and <b>dies away</b>, as when a capacitor discharges. Most of the charge flows early on. The Q–t graph levels off towards I₀τ = ' + f2(I0 * TAU) + ' C, and its slope (the current) falls towards zero.';
    else if (t < 2) x = 'The switch is still off: <b>no current, no charge flows</b>, so the Q–t graph is flat (slope zero). Move the time past 2 s.';
    else if (t <= 6) x = 'The switch is on: a steady ' + I0 + ' A flows, so charge piles up at ' + I0 + ' coulombs every second. The shaded area grows as a rectangle.';
    else x = 'The current stopped at 6 s, so <b>no more charge flows</b>: Q stays at ' + f2(Q(10)) + ' C, the area of the whole pulse. The Q–t graph is flat again because its slope, the current, is zero.';
    x += t > 0 ? ' The average current Q/t is ' + f2(q / t) + ' A, while the current at this instant, <b>I = ΔQ/Δt</b> as Δt → 0, is ' + f2(it) + ' A.' : '';
    LAB.$('g-explain').innerHTML = x;
  }

  function frame(dt) {
    if (play) {
      var nt = Math.min(T, t + dt * 2);
      setT(+nt.toFixed(2));
      if (nt >= T) { play = null; LAB.$('g-play').disabled = false; }
    }
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var bx = 54, bw = Math.max(80, w - bx - 24), by1 = 66, gap = 54, bh = Math.max(70, (h - by1 - 40 - gap) / 2), by2 = by1 + bh + gap;
    boxes = [[bx, by1, bw, bh], [bx, by2, bw, bh]];
    var Qmax = nice(Math.max(1, Q(T)) * 1.05);
    var xt = [0, 2, 4, 6, 8, 10];
    // I–t
    var g1 = LAB.graph(ctx, bx, by1, bw, bh, { x0: 0, x1: T, y0: 0, y1: 5, xl: 't (s)', yl: 'current I (A)', xt: xt, yt: [0, 1, 2, 3, 4, 5] });
    // shaded area
    ctx.save(); ctx.beginPath(); ctx.moveTo(g1.x(0), g1.y(0));
    var n = 120;
    for (var i = 0; i <= n; i++) { var xv = t * i / n; ctx.lineTo(g1.x(xv), g1.y(I(xv))); }
    if (shape === 'pulse') { ctx.lineTo(g1.x(t), g1.y(I(t))); }
    ctx.lineTo(g1.x(t), g1.y(0)); ctx.closePath();
    ctx.fillStyle = 'rgba(255,194,14,.5)'; ctx.fill(); ctx.restore();
    // curve (pulse drawn with vertical edges)
    if (shape === 'pulse') {
      ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(g1.x(0), g1.y(0)); ctx.lineTo(g1.x(2), g1.y(0)); ctx.lineTo(g1.x(2), g1.y(I0)); ctx.lineTo(g1.x(6), g1.y(I0)); ctx.lineTo(g1.x(6), g1.y(0)); ctx.lineTo(g1.x(T), g1.y(0));
      ctx.stroke(); ctx.restore();
    } else LAB.plot(ctx, g1, I, 0, T, C.oxford, 2.5, boxes[0]);
    var q = Q(t);
    if (t > 0.6 && q > 0.05) {
      var mx = g1.x(t / 2), my = g1.y(Math.max(0.25, I(shape === 'pulse' ? (t > 2 ? Math.min(4, (2 + Math.min(t, 6)) / 2) : 0) : t / 2) / 2));
      if (shape === 'pulse') mx = g1.x((2 + Math.min(t, 6)) / 2);
      if (shape !== 'pulse' || t > 2.6) LAB.pill(ctx, 'area = ' + f2(q) + ' C', mx, my, { size: 11.5, bg: '#fff', color: C.oxford });
    }
    // cursor
    var cx = g1.x(t);
    LAB.dashed(ctx, cx, by1, cx, by2 + bh, 'rgba(220,20,60,.55)', 1.6);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, g1.y(I(t)), 6, 0, 7); ctx.fill(); ctx.stroke();
    // Q–t
    var yt2 = [0, Qmax / 2, Qmax].map(function (v) { return +v.toPrecision(3); });
    var g2 = LAB.graph(ctx, bx, by2, bw, bh, { x0: 0, x1: T, y0: 0, y1: Qmax, xl: 't (s)', yl: 'charge Q (C)', xt: xt, yt: yt2 });
    ctx.save(); ctx.setLineDash([4, 5]); LAB.plot(ctx, g2, Q, 0, T, 'rgba(0,33,71,.35)', 2, boxes[1]); ctx.restore();
    if (t > 0) LAB.plot(ctx, g2, Q, 0, t, C.oxford, 3, boxes[1]);
    // tangent: slope = I(t)
    var d = 1.6, it = I(t);
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by2, bw, bh); ctx.clip();
    ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.moveTo(g2.x(t - d), g2.y(q - it * d)); ctx.lineTo(g2.x(t + d), g2.y(q + it * d)); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, g2.y(q), 6, 0, 7); ctx.fill(); ctx.stroke();
    var lx = cx < bx + bw * 0.62 ? cx + 12 : cx - 12;
    LAB.label(ctx, 'slope = I = ' + f2(it) + ' A', lx, Math.max(by2 + 12, g2.y(q) - 18), { size: 11.5, align: cx < bx + bw * 0.62 ? 'left' : 'right', color: C.pos, weight: 700 });
  }

  LAB.register('area', {
    init: function () {
      var canvas = LAB.$('c-area');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function fromX(p) {
        var b = boxes[0]; if (!b) return;
        setT(+LAB.clamp((p.x - b[0]) / b[2] * T, 0, T).toFixed(1));
      }
      function inside(p) { return boxes.some(function (b) { return p.x > b[0] - 10 && p.x < b[0] + b[2] + 10 && p.y > b[1] - 10 && p.y < b[1] + b[3] + 10; }); }
      LAB.drag(canvas, {
        hover: inside,
        down: function (p) { if (!inside(p)) return false; play = null; LAB.$('g-play').disabled = false; fromX(p); },
        move: fromX,
      });
      LAB.seg('g-shape', function (v) { shape = v; update(); });
      LAB.range('g-I', function (v) { return v + ' A'; }, function (v) { I0 = v; update(); });
      setT = LAB.range('g-t', function (v) { return v.toFixed(1) + ' s'; }, function (v) { t = v; update(); });
      LAB.$('g-play').addEventListener('click', function () { setT(0); play = true; LAB.$('g-play').disabled = true; });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
