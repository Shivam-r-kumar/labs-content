/* Activity 1: build a solenoid turn by turn. The field is the exact sum of the fields of N circular
   turns (radius 2 cm, spread over a length of 8 cm, current 2 A), traced in the plane through the axis.
   Inside the field becomes strong and uniform, outside it becomes weak. Model units: R = 1. */
(function () {
  var C = LAB.COLORS, RM = 0.02, LEN = 4, CUR = 2;          // radius (m), length in units of R, current (A)
  var st, s = 1, N = 5, heat = true, showLines = true;
  var cx = 0, cy = 0, Rpx = 1, xs = [], lines = [], heatCv = null, key = '', probe = { x: 2.9, y: 0.6 }, drag = false, Bc = 0;

  function place() { xs = []; for (var i = 0; i < N; i++) xs.push(-LEN / 2 + (i + 0.5) * LEN / N); }
  function field(x, y) {
    var bx = 0, by = 0;
    for (var i = 0; i < xs.length; i++) { var b = LAB.loopB(1, y, x - xs[i]); bx += b.z; by += b.r; }
    return { x: bx, y: by };
  }
  function tesla(b) { return Math.hypot(b.x, b.y) * CUR / RM; }   // model field → T for R = 2 cm
  function nearWire(x, y) { var d = 9; for (var i = 0; i < xs.length; i++) d = Math.min(d, Math.hypot(x - xs[i], Math.abs(y) - 1)); return d; }
  function toPx(x, y) { return [cx + x * Rpx, cy - y * Rpx]; }

  function build() {
    var k = [st.w, st.h, N].join();
    if (k === key) return;
    key = k; place();
    Bc = tesla(field(0, 0));
    // shading of |B|
    var cell = 6, cw = Math.ceil(st.w / cell), ch = Math.ceil(st.h / cell);
    heatCv = document.createElement('canvas'); heatCv.width = cw; heatCv.height = ch;
    var hc = heatCv.getContext('2d'), img = hc.createImageData(cw, ch), Bref = tesla(field(0, 0));
    for (var j = 0; j < ch; j++) {
      var y = (cy - (j + 0.5) * cell) / Rpx;
      if (y < 0) break; // mirror the lower half
      for (var i = 0; i < cw; i++) {
        var x = ((i + 0.5) * cell - cx) / Rpx, a = Math.min(1, Math.pow(tesla(field(x, y)) / Bref, 0.75)) * 0.32;
        var j2 = Math.round(2 * cy / cell - 1 - j);
        [j, j2].forEach(function (jj) { if (jj >= 0 && jj < ch) { var o = (jj * cw + i) * 4; img.data[o] = 31; img.data[o + 1] = 116; img.data[o + 2] = 214; img.data[o + 3] = Math.round(a * 255); } });
      }
    }
    hc.putImageData(img, 0, 0);
    // field lines from seeds across the middle of the coil
    lines = [];
    var X = st.w / 2 / Rpx + 0.6, Y = st.h / 2 / Rpx + 0.6, seeds = [0, 0.18, -0.18, 0.4, -0.4, 0.62, -0.62, 0.84, -0.84];
    var x0 = N % 2 && N > 1 ? (xs[(N - 1) / 2] + xs[(N + 1) / 2]) / 2 : 0;   // seeds in a gap between turns
    seeds.forEach(function (y0) {
      var tr = LAB.traceLine(field, x0, y0, {
        box: [-X, -Y, X, Y], maxSteps: 5000,
        step: function (x, y) { return LAB.clamp(0.15 * nearWire(x, y), 0.006, 0.08); },
        stop: function (x, y) { return nearWire(x, y) < 0.025; },
      });
      lines.push({ pts: tr.pts.map(function (p) { return toPx(p[0], p[1]); }), closed: tr.closed });
    });
  }

  function update() {
    if (!st || !st.w) return;
    layout(); build();
    var bp = field(probe.x, probe.y), Bp = tesla(bp), n = N / (LEN * RM), ideal = LAB.MU0 * n * CUR;
    var ins = Math.abs(probe.x) < LEN / 2 && Math.abs(probe.y) < 1, ratio = Bp / Bc;
    LAB.$('b-n').innerHTML = (+n.toFixed(0)) + ' m<sup>−1</sup>';
    LAB.$('b-Bc').innerHTML = LAB.tesla(Bc);
    LAB.$('b-where').innerHTML = '(' + (ins ? 'inside' : 'outside') + ')';
    LAB.$('b-Bp').innerHTML = LAB.tesla(Bp);
    LAB.$('b-ratio').innerHTML = (ratio * 100 < 10 ? (ratio * 100).toFixed(1) : (ratio * 100).toFixed(0)) + '%';
    LAB.$('b-formula').innerHTML = 'Current I = 2 A, radius 2 cm, length L = 8 cm<br><span class="eq">n = N/L</span> = ' + N + ' / 0.08 m = ' + (+n.toFixed(0)) + ' m<sup>−1</sup>' +
      '<br>Long-solenoid value <span class="eq">B = μ<sub>0</sub>nI</span> = 4π × 10<sup>−7</sup> × ' + (+n.toFixed(0)) + ' × 2 = <b>' + LAB.tesla(ideal) + '</b>' +
      '<br><small>The centre value is a little less because this coil is short (L = 4R).</small>';
    var t;
    if (N === 1) t = 'With <b>one turn</b> you have the field of a single loop: the lines circle the wire, and only near the centre do they run along the axis.';
    else if (N <= 6) t = 'Each turn adds its own field. Between the rows of wires, <b>inside</b>, the fields of all the turns point the same way and add up. Close to the wires the lines still curl round each turn, because the turns are far apart.';
    else if (N <= 14) t = 'The turns are getting closer. Between neighbouring turns the field almost <b>cancels</b>, so the lines stop curling round each wire. Inside, the lines become <b>parallel and evenly spaced</b>; outside, they spread out and the field is weaker.';
    else t = 'Now the coil is <b>tightly wound</b>. The field inside is strong and <b>nearly uniform</b> (straight, evenly spaced lines along the axis), while outside it is <b>weak</b>. One end acts as a <b>north pole</b> and the other as a south pole: the solenoid behaves just like a bar magnet.';
    t += ins ? ' Your probe is <b>inside</b>: B there is ' + (ratio * 100).toFixed(0) + '% of the centre value.' : ' Your probe is <b>outside</b>: B there is only ' + (ratio * 100 < 10 ? (ratio * 100).toFixed(1) : (ratio * 100).toFixed(0)) + '% of the centre value.';
    LAB.$('b-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h;
    s = LAB.scale(st);
    var nR = Math.max(28, Math.min((w - 30) / 7.6, (h - 120) / 4.6)), ncx = w / 2, ncy = h / 2 + 16;
    if (nR !== Rpx || ncx !== cx || ncy !== cy) { Rpx = nR; cx = ncx; cy = ncy; key = ''; }
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h;
    layout(); build();
    ctx.clearRect(0, 0, w, h);
    if (heat) { ctx.imageSmoothingEnabled = true; ctx.drawImage(heatCv, 0, 0, w, h); }
    // turns seen at a slight angle (faint), axis
    ctx.strokeStyle = 'rgba(0,33,71,.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy); ctx.stroke();
    xs.forEach(function (x) {
      var p = toPx(x, 0);
      ctx.strokeStyle = 'rgba(220,20,60,.25)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(p[0], p[1], Math.max(3, Rpx * 0.12), Rpx, 0, 0, Math.PI * 2); ctx.stroke();
    });
    if (showLines) lines.forEach(function (l) { LAB.strokeLine(ctx, l.pts, 'rgba(0,33,71,.62)', 1.6, l.closed ? [0.04, 0.5] : [0.3, 0.5, 0.7], 5.5); });
    var gap = LEN / N * Rpx, wr = Math.max(4, Math.min(11 * s, gap * 0.42));
    xs.forEach(function (x) {
      var a = toPx(x, 1), b = toPx(x, -1);
      LAB.wire(ctx, a[0], a[1], wr, 1);
      LAB.wire(ctx, b[0], b[1], wr, -1);
    });
    if (N > 1) {
      var e1 = toPx(-LEN / 2 - 0.45, 0), e2 = toPx(LEN / 2 + 0.45, 0);
      LAB.pill(ctx, 'S', e1[0], e1[1], { bg: '#fff', color: C.neg, size: 12.5 });
      LAB.pill(ctx, 'N', e2[0], e2[1], { bg: '#fff', color: C.pos, size: 12.5 });
    }
    // probe
    var pp = toPx(probe.x, probe.y), bp = field(probe.x, probe.y), Bp = tesla(bp), bm = Math.hypot(bp.x, bp.y) || 1;
    var len = 10 + 34 * s * Math.min(1, Math.sqrt(Bp / Bc));
    LAB.arrow(ctx, pp[0], pp[1], bp.x / bm * len, -bp.y / bm * len, LAB.BCOL, 3);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(pp[0], pp[1], 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(pp[0], pp[1], 2.5, 0, Math.PI * 2); ctx.fill();
    LAB.pill(ctx, LAB.tesla(Bp), LAB.clamp(pp[0], 50, w - 50), pp[1] - 24 < 58 ? pp[1] + 26 : pp[1] - 24, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.label(ctx, N + (N === 1 ? ' turn' : ' turns') + ' over 8 cm, I = 2 A', w / 2, h - 16, { size: 11.5, color: C.oxford });
  }

  function hit(p) { var q = toPx(probe.x, probe.y); return Math.hypot(p.x - q[0], p.y - q[1]) < 24; }

  LAB.register('build', {
    init: function () {
      var canvas = LAB.$('c-build');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { drag = hit(p); if (!drag) return false; },
        move: function (p) {
          var x = (LAB.clamp(p.x, 14, st.w - 14) - cx) / Rpx, y = (cy - LAB.clamp(p.y, 50, st.h - 30)) / Rpx;
          if (nearWire(x, y) < 0.2) return;
          probe.x = x; probe.y = y; update();
        },
        up: function () { drag = false; },
      });
      LAB.range('b-N', function (v) { return v; }, function (v) { N = v; key = ''; update(); });
      LAB.$('b-heat').addEventListener('change', function (e) { heat = e.target.checked; });
      LAB.$('b-lines').addEventListener('change', function (e) { showLines = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); update(); },
  });
})();
