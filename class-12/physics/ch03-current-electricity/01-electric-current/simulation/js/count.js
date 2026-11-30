/* Activity 1: count the charge crossing a cross-section of a wire in a time Δt, and get I = ΔQ/Δt.
   Each dot is a bundle of 6.25 × 10^17 electrons (0.1 C). Dot k sits at x = px + (k − P)·d, so a dot
   crosses the section each time P passes a whole number; P grows at r per second. */
(function () {
  var C = LAB.COLORS, QB = 0.1;
  var st, s = 1, r = 5, dt = 2, P = 0.2, mode = 'idle', Ps = 0, tc = 0, N = 0, flash = 0, rows = [], lastKey = '';
  var geo = {};

  function hash(k) { var x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function q1(v) { return (+v.toFixed(2)).toString(); }

  function start() {
    if (mode === 'wait' || mode === 'count') return;
    mode = 'wait'; N = 0; tc = 0;
    LAB.$('n-go').disabled = true;
    update();
  }

  function advance(t) {
    if (mode === 'wait') {
      var target = Math.floor(P - 0.5) + 1.5;          // next moment a dot is half a gap from the section
      var need = (target - P) / r;
      if (need > t) { P += r * t; return; }
      P = target; Ps = P; tc = 0; N = 0; mode = 'count'; t -= need;
    }
    if (mode === 'count') {
      var step = Math.min(t, dt - tc), before = Math.floor(P);
      P += r * step; tc += step; t -= step;
      if (Math.floor(P) !== before) flash = 1;
      N = Math.floor(P) - Math.floor(Ps);
      if (tc >= dt - 1e-9) {
        tc = dt; mode = 'done';
        rows.push({ r: r, dt: dt, N: N, Q: N * QB, I: N * QB / dt });
        LAB.$('n-go').disabled = false;
        table();
      }
    }
    if (t > 0) { var b = Math.floor(P); P += r * t; if (Math.floor(P) !== b) flash = 1; }
  }

  function table() {
    var el = LAB.$('n-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Your counts will appear here.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>Flow</th><th>Δt (s)</th><th>ΔQ (C)</th><th>I (A)</th></tr>' + rows.slice(-6).map(function (o) {
      return '<tr><td>' + o.r + ' /s</td><td>' + o.dt + '</td><td>' + q1(o.Q) + '</td><td>' + q1(o.I) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var t = mode === 'count' || mode === 'done' ? tc : 0, Q = N * QB;
    var key = [mode, N, t.toFixed(2), r, dt, rows.length].join();
    if (key === lastKey) return;
    lastKey = key;
    LAB.$('n-N').textContent = N;
    LAB.$('n-Q').textContent = q1(Q) + ' C';
    LAB.$('n-t').textContent = t.toFixed(2) + ' s';
    var I = mode === 'done' ? Q / dt : null;
    LAB.$('n-I').textContent = I === null ? (mode === 'count' ? 'counting…' : '–') : q1(I) + ' A';
    var f = '<span class="eq">I = ΔQ/Δt</span>';
    if (mode === 'done') {
      f += ' = ' + q1(Q) + ' C ÷ ' + dt + ' s = <b>' + q1(I) + ' A</b><br>Electrons per second = <span class="eq">I/e</span> = ' + q1(I) + ' ÷ (1.6 × 10<sup>−19</sup>) = <b>' + LAB.sci(I / LAB.E, 2, true) + '</b>';
    } else {
      f += '<br>Expected for this flow: ' + r + ' bundles/s × 0.1 C = <b>' + q1(r * QB) + ' A</b>';
    }
    LAB.$('n-formula').innerHTML = f;

    var t2;
    if (mode === 'wait') t2 = 'Get ready: the stopwatch starts as the next bundle comes up to the cross-section…';
    else if (mode === 'count') t2 = 'Counting. Every bundle that passes the red cross-section adds <b>0.1 C</b>. So far ΔQ = ' + q1(Q) + ' C in ' + tc.toFixed(1) + ' s.';
    else if (mode === 'done') {
      t2 = 'In ' + dt + ' s, ' + N + ' bundles crossed, so ΔQ = ' + q1(Q) + ' C and <b>I = ΔQ/Δt = ' + q1(I) + ' A</b>. One <b>ampere</b> is one coulomb per second, about 6.25 × 10<sup>18</sup> electrons every second.';
      var same = rows.filter(function (o) { return o.r === r; }), dts = {};
      same.forEach(function (o) { dts[o.dt] = 1; });
      var rs = {}; rows.forEach(function (o) { rs[o.r] = 1; });
      if (Object.keys(dts).length >= 2) t2 += ' You counted for different times at the same flow and got <b>the same current</b>: for a steady current, ΔQ grows in step with Δt, so ΔQ/Δt stays fixed.';
      else if (Object.keys(rs).length >= 2) t2 += ' Compare your rows: more bundles per second means <b>more current</b>. Current measures how fast charge passes, not how much has passed.';
      else t2 += ' Now count again for a different Δt, or change the flow.';
    } else t2 = 'Current is the <b>rate of flow of charge</b> through a cross-section. The electrons drift to the left, so the current I points to the <b>right</b> (opposite to electron flow). Press <b>Start counting</b> to measure ΔQ in a time Δt.';
    LAB.$('n-explain').innerHTML = t2;
  }

  function box(ctx, x, y, w, h, label, value) {
    ctx.save();
    ctx.fillStyle = C.oxford; ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    LAB.roundRect(ctx, x, y, w, h, 12); ctx.fill();
    ctx.restore();
    LAB.label(ctx, label, x + w / 2, y + 14, { size: 10.5, color: 'rgba(255,255,255,.75)' });
    LAB.label(ctx, value, x + w / 2, y + h / 2 + 8, { size: 19, weight: 800, color: C.yellow });
  }

  function frame(dtime) {
    advance(dtime);
    flash = Math.max(0, flash - dtime * 4);
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var th = LAB.clamp(66 * s, 46, 86), above = th / 2 + 34, below = th / 2 + 160, px = w / 2, d = LAB.clamp(36 * s, 24, 46);
    var yc = 56 + above + Math.max(0, (h - 8 - 56 - above - below) / 2);
    geo = { th: th, yc: yc };
    // wire
    var g = ctx.createLinearGradient(0, yc - th / 2, 0, yc + th / 2);
    g.addColorStop(0, '#f4f7fb'); g.addColorStop(0.5, '#dde5ef'); g.addColorStop(1, '#c9d4e2');
    ctx.fillStyle = g; ctx.fillRect(-4, yc - th / 2, w + 8, th);
    ctx.strokeStyle = '#aab8ca'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, yc - th / 2); ctx.lineTo(w + 4, yc - th / 2); ctx.moveTo(-4, yc + th / 2); ctx.lineTo(w + 4, yc + th / 2); ctx.stroke();
    // fixed positive ions of the metal (they do not move)
    for (var ix = 14; ix < w; ix += 30) for (var iy = -1; iy <= 1; iy++) {
      LAB.charge(ctx, ix + (iy & 1) * 15, yc + iy * (th / 2 - 11), 1, 4, 0.22);
    }
    // cross-section
    var rx = Math.max(8, th * 0.2), ry = th / 2 + 7;
    ctx.save();
    ctx.fillStyle = 'rgba(220,20,60,' + (0.08 + flash * 0.25) + ')';
    ctx.beginPath(); ctx.ellipse(px, yc, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    LAB.label(ctx, 'cross-section', px, yc - ry - 11, { size: 11.5, color: C.pos, weight: 700 });
    // electrons (bundles)
    var kMin = Math.ceil(P + (-10 - px) / d), kMax = Math.floor(P + (w + 10 - px) / d);
    var counted0 = Math.floor(Ps), counted1 = Math.floor(P), showCount = mode === 'count' || mode === 'done';
    for (var k = kMin; k <= kMax; k++) {
      var x = px + (k - P) * d, y = yc + (hash(k) - 0.5) * (th - 20);
      if (showCount && k > counted0 && k <= (mode === 'done' ? counted0 + N : counted1)) {
        ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
      }
      LAB.charge(ctx, x, y, -1, 7);
    }
    // directions
    var ay = yc + th / 2 + 24, aw = Math.min(120, w * 0.3);
    LAB.arrow(ctx, px - 14, ay, -aw, 0, C.neg, 3);
    LAB.label(ctx, 'electron flow', px - 14 - aw / 2, ay + 15, { size: 11.5, color: C.neg });
    LAB.arrow(ctx, px + 14, ay, aw, 0, C.pos, 3);
    LAB.label(ctx, 'current I', px + 14 + aw / 2, ay + 15, { size: 11.5, color: C.pos });
    // counter boxes
    var by = ay + 36, bh = 56, gap = 10, bw = Math.min(150, (w - 28 - gap * 2) / 3), bx = (w - (bw * 3 + gap * 2)) / 2;
    if (by + bh < h - 6) {
      var tShow = mode === 'count' || mode === 'done' ? tc : 0;
      box(ctx, bx, by, bw, bh, 'bundles N', String(N));
      box(ctx, bx + bw + gap, by, bw, bh, 'stopwatch Δt', tShow.toFixed(2) + ' s');
      box(ctx, bx + 2 * (bw + gap), by, bw, bh, 'charge ΔQ', q1(N * QB) + ' C');
      var py = by + bh + 26;
      if (py < h - 8) {
        var txt = mode === 'done' ? 'I = ' + q1(N * QB) + ' C ÷ ' + dt + ' s = ' + q1(N * QB / dt) + ' A'
          : mode === 'count' ? 'counting for ' + dt + ' s…' : mode === 'wait' ? 'get ready…' : 'each dot = 0.1 C';
        LAB.pill(ctx, txt, w / 2, py, { size: 13, bg: mode === 'done' ? C.oxford : '#fff', color: mode === 'done' ? '#fff' : C.oxford });
      }
    }
    update();
  }

  LAB.register('count', {
    init: function () {
      st = LAB.canvas(LAB.$('c-count'), function (x) { st = x; });
      LAB.range('n-r', function (v) { return v + ' bundles/s'; }, function (v) { r = v; update(); });
      LAB.seg('n-dt', function (v) { dt = +v; if (mode === 'done') { mode = 'idle'; N = 0; tc = 0; } update(); });
      LAB.$('n-go').addEventListener('click', start);
      LAB.$('n-clear').addEventListener('click', function () { rows = []; if (mode === 'done') { mode = 'idle'; N = 0; tc = 0; } table(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
