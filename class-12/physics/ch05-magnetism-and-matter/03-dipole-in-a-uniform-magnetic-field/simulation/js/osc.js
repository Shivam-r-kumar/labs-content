/* Activity 3: small oscillations of a compass needle in a uniform field.
   I d²θ/dt² = −mB sinθ ≈ −mBθ, so ω² = mB/I and T = 2π√(I/mB). Timing swings gives B = 4π²I/(mT²).
   Needle data from NCERT: m = 6.7 × 10⁻² J T⁻¹, I = 7.5 × 10⁻⁶ kg m². */
(function () {
  var C = LAB.COLORS, R2D = MAG.R2D;
  var MM = 6.7e-2, II = 7.5e-6, GAM = 0.1;
  var st, s = 1, mode = 'set', Bset = 0.010, Bmys = 0.017, revealed = false;
  var th = 0, om = 0, simT = 0, swinging = false, dragging = false, pulled = 0;
  var timing = null, runs = [], hist = [], tick = 0;
  var cx = 0, cy = 0, Rc = 80, gbox = null;

  function Bnow() { return mode === 'set' ? Bset : Bmys; }
  function Tth(B) { return 2 * Math.PI * Math.sqrt(II / (MM * B)); }
  function Bfrom(T) { return 4 * Math.PI * Math.PI * II / (MM * T * T); }
  function fB(B) { return B.toPrecision(3) + ' T'; }
  function hidden() { return mode === 'mystery' && !revealed; }

  function acc(a, w) { return -(MM * Bnow() / II) * Math.sin(a) - GAM * w; }
  function simulate(dt) {
    var n = 16, h = dt / n;
    for (var i = 0; i < n; i++) {
      var a0 = th, k1a = om, k1w = acc(th, om);
      var k2a = om + k1w * h / 2, k2w = acc(th + k1a * h / 2, om + k1w * h / 2);
      var k3a = om + k2w * h / 2, k3w = acc(th + k2a * h / 2, om + k2w * h / 2);
      var k4a = om + k3w * h, k4w = acc(th + k3a * h, om + k3w * h);
      th += (k1a + 2 * k2a + 2 * k3a + k4a) * h / 6;
      om += (k1w + 2 * k2w + 2 * k3w + k4w) * h / 6;
      simT += h;
      if (a0 < 0 && th >= 0 && timing) {           // needle passes the middle, moving anticlockwise
        var tc = simT - h + h * (-a0) / (th - a0);
        if (timing.state === 'armed') { timing.state = 'run'; timing.t0 = tc; timing.n = 0; }
        else if (++timing.n >= 10) {
          var t10 = tc - timing.t0, T = t10 / 10;
          runs.push({ B: Bnow(), mys: mode === 'mystery', t10: t10, T: T, Bc: Bfrom(T) });
          timing = null; LAB.$('o-time').disabled = false; update();
        }
      }
      if (i % 4 === 3) hist.push([simT, th]);
    }
    while (hist.length && hist[0][0] < simT - 4.2) hist.shift();
  }

  function release(deg) {
    th = deg / R2D; om = 0; swinging = true; pulled = Math.abs(deg); update();
  }

  function stopwatch() {
    var el = LAB.$('o-watch');
    if (!timing) el.innerHTML = runs.length ? MAG.num(runs[runs.length - 1].t10, 2) + ' s <small>for 10 swings</small>' : '—';
    else if (timing.state === 'armed') el.innerHTML = '<small>waiting for the needle to pass 0°…</small>';
    else el.innerHTML = (simT - timing.t0).toFixed(2) + ' s <small>· ' + timing.n + ' of 10 swings</small>';
  }

  function update() {
    var B = Bnow(), last = runs[runs.length - 1];
    LAB.$('o-B').innerHTML = hidden() ? '? <small>(mystery)</small>' : fB(B);
    LAB.$('o-T').innerHTML = last ? last.T.toFixed(3) + ' s' : '—';
    LAB.$('o-Bc').innerHTML = last ? fB(last.Bc) : '—';
    stopwatch();
    var f = '<span class="eq">T = 2π√(I / mB)</span>  ⇒  <span class="eq">B = 4π²I / (mT²)</span>';
    if (!hidden()) f += '<br>Prediction: T = 2π√(7.5 × 10<sup>−6</sup> / (6.7 × 10<sup>−2</sup> × ' + (+B.toPrecision(3)) + ')) = <b>' + Tth(B).toFixed(3) + ' s</b>';
    if (last) f += '<br>From your timing: B = 4π² × 7.5 × 10<sup>−6</sup> / (6.7 × 10<sup>−2</sup> × ' + last.T.toFixed(3) + '²) = <b>' + fB(last.Bc) + '</b>';
    if (runs.length) f += '<table><tr><th>Field</th><th>10 T (s)</th><th>T (s)</th><th>B found</th></tr>' + runs.slice(-5).map(function (r) {
      return '<tr><td>' + (r.mys && !r.rev ? '?' : fB(r.B)) + '</td><td>' + r.t10.toFixed(2) + '</td><td>' + r.T.toFixed(3) + '</td><td>' + fB(r.Bc) + '</td></tr>';
    }).join('') + '</table>';
    LAB.$('o-formula').innerHTML = f;
    var x;
    if (timing) x = 'Timing <b>10 complete swings</b>, starting and stopping as the needle passes the middle. Timing many swings and dividing by 10 makes the small error in starting and stopping the watch ten times less important.';
    else if (last && last.mys && !last.rev) x = 'Your 10 swings took ' + last.t10.toFixed(2) + ' s, so T = ' + last.T.toFixed(3) + ' s and <b>B = 4π²I/(mT²) ≈ ' + fB(last.Bc) + '</b>. Happy with it? Press <b>Reveal</b> to see the real field.';
    else if (last && last.mys) x = 'The mystery field was <b>' + fB(last.B) + '</b>; your timing gave ' + fB(last.Bc) + ' (' + Math.abs((last.Bc - last.B) / last.B * 100).toFixed(1) + '% off). A compass needle and a stopwatch are enough to <b>measure a magnetic field</b>. Choose Mystery field again for a new one.';
    else if (last) x = 'Your timing gives <b>B = ' + fB(last.Bc) + '</b> for a set field of ' + fB(last.B) + ' (' + Math.abs((last.Bc - last.B) / last.B * 100).toFixed(1) + '% off). The small difference is because the swing is not infinitely small: sin θ is a little less than θ, so real swings take slightly longer. Change B and time again: a <b>stronger field makes the needle swing faster</b>, T ∝ 1/√B.';
    else if (swinging) x = 'Pulled aside by θ, the needle feels a torque mB sin θ ≈ mBθ back towards B. The restoring torque is proportional to θ, so the needle does <b>simple harmonic motion</b>: I d²θ/dt² = −mBθ, with <b>ω² = mB/I</b> and <b>T = 2π√(I/mB)</b>.' + (pulled > 30 ? ' (You pulled it a long way: for big swings sin θ < θ and the period grows a little.)' : '') + ' Press <b>Time 10 swings</b>.';
    else x = 'The needle rests pointing <b>along B</b>, where its energy is lowest. Drag it aside and let go, or press <b>Pull and let go</b>, then time its swings.';
    LAB.$('o-explain').innerHTML = x;
    LAB.$('o-reveal').hidden = mode !== 'mystery';
    LAB.$('o-reveal').disabled = revealed || !runs.some(function (r) { return r.mys && !r.rev; });
  }

  function layout(w, h) {
    if (w >= 620) {
      Rc = Math.min(w * 0.2, (h - 150) / 2, 170);
      cx = Math.max(Rc + 70, w * 0.27); cy = h * 0.54;
      var gx = cx + Rc + 90; gbox = [gx, h * 0.32, w - gx - 24, Math.min(170, h * 0.36)];
    } else {
      var gh = LAB.clamp(h * 0.2, 70, 100);
      gbox = [52, h - gh - 40, w - 76, gh];
      Rc = Math.min(w * 0.3, (gbox[1] - 46 - 70) / 2);
      cx = w / 2; cy = 70 + Rc + 2;
    }
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (swinging && !dragging) simulate(dt);
    if (timing && ++tick % 3 === 0) stopwatch();
    layout(w, h);
    var B = Bnow();
    MAG.uniform(ctx, w, h, LAB.clamp(30 * s * Math.sqrt(0.012 / B), 16, 60), 0, h, simT * 20);
    // compass housing
    ctx.save();
    ctx.shadowColor = 'rgba(0,33,71,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.beginPath(); ctx.arc(cx, cy, Rc, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, Rc, 0, Math.PI * 2); ctx.stroke();
    for (var d = 0; d < 360; d += 10) {
      var a = d / R2D, big = d % 30 === 0, r1 = Rc - (big ? 13 : 7);
      ctx.strokeStyle = big ? C.oxford : 'rgba(0,33,71,.45)'; ctx.lineWidth = big ? 2 : 1.2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (Rc - 3), cy - Math.sin(a) * (Rc - 3)); ctx.lineTo(cx + Math.cos(a) * r1, cy - Math.sin(a) * r1); ctx.stroke();
    }
    [[0, '0°'], [30, '30°'], [-30, '30°']].forEach(function (q) {
      var a = q[0] / R2D; LAB.label(ctx, q[1], cx + Math.cos(a) * (Rc - 26), cy - Math.sin(a) * (Rc - 26), { size: 10, color: C.muted });
    });
    LAB.dashed(ctx, cx - Rc + 16, cy, cx + Rc - 16, cy, 'rgba(0,33,71,.25)', 1.2);
    MAG.needle(ctx, cx, cy, th, Rc * 1.55);
    if (Math.abs(th) > 0.02) {
      MAG.angle(ctx, cx, cy, Rc * 0.42, 0, th, C.oxford);
    }
    if (w >= 620) LAB.pill(ctx, (hidden() ? 'B = ? ' : 'B = ' + fB(B)) + '  →', cx, cy + Rc + 22, { bg: '#fff', color: C.oxford, size: 12 });
    else LAB.pill(ctx, (hidden() ? 'B = ? ' : 'B = ' + fB(B)) + '  →', 14, gbox[1] - 26, { align: 'left', bg: '#fff', color: C.oxford, size: 12 });
    // stopwatch pill
    if (timing) {
      var txt = timing.state === 'armed' ? 'get ready…' : (simT - timing.t0).toFixed(2) + ' s · ' + timing.n + '/10';
      LAB.pill(ctx, '⏱ ' + txt, w >= 620 ? gbox[0] + gbox[2] / 2 : w - 14, w >= 620 ? gbox[1] - 40 : gbox[1] - 26, { size: 12.5, align: w >= 620 ? 'center' : 'right' });
    }
    // θ(t) trace
    var amp = 12;
    hist.forEach(function (p) { amp = Math.max(amp, Math.abs(p[1]) * R2D * 1.1); });
    amp = Math.min(70, Math.ceil(amp / 5) * 5);
    var g = LAB.graph(ctx, gbox[0], gbox[1], gbox[2], gbox[3], { x0: 0, x1: 4, y0: -amp, y1: amp, xl: 't (last 4 s)', yl: 'θ (°)', yt: [-amp, 0, amp] });
    if (hist.length > 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(gbox[0], gbox[1] - 2, gbox[2], gbox[3] + 4); ctx.clip();
      ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.beginPath();
      hist.forEach(function (p, i) { var X = g.x(p[0] - (simT - 4)), Y = g.y(p[1] * R2D); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      ctx.stroke(); ctx.restore();
    }
  }

  LAB.register('osc', {
    init: function () {
      var cv = LAB.$('c-osc');
      st = LAB.canvas(cv, function (x) { st = x; });
      function setFrom(p) {
        var deg = Math.atan2(-(p.y - cy), p.x - cx) * R2D;
        if (Math.abs(deg) > 90) deg = MAG.norm((deg - 180) / R2D) * R2D;   // grabbed by the S end
        th = LAB.clamp(deg, -60, 60) / R2D; om = 0; hist.length = 0;
      }
      LAB.drag(cv, {
        hover: function (p) { return Math.hypot(p.x - cx, p.y - cy) < Rc; },
        down: function (p) { if (Math.hypot(p.x - cx, p.y - cy) > Rc + 10) return false; dragging = true; timing = null; LAB.$('o-time').disabled = false; setFrom(p); update(); },
        move: setFrom,
        up: function () { dragging = false; release(th * R2D); },
      });
      LAB.range('o-Bs', function (v) { return v.toFixed(3) + ' T'; }, function (v) { Bset = v; if (mode === 'set') { timing = null; LAB.$('o-time').disabled = false; } update(); });
      LAB.seg('o-mode', function (v) {
        mode = v; revealed = false; timing = null; LAB.$('o-time').disabled = false;
        if (v === 'mystery') Bmys = (4 + Math.floor(Math.random() * 27)) / 1000;
        LAB.$('o-Bs').disabled = v === 'mystery';
        LAB.$('o-Bs-out').innerHTML = v === 'mystery' ? '?' : Bset.toFixed(3) + ' T';
        update();
      });
      LAB.$('o-go').addEventListener('click', function () { release(10); });
      LAB.$('o-time').addEventListener('click', function () {
        if (!swinging || Math.max.apply(null, hist.map(function (p) { return Math.abs(p[1]); }).concat([Math.abs(th)])) < 2 / R2D) release(10);
        timing = { state: 'armed', t0: 0, n: 0 }; this.disabled = true; update();
      });
      LAB.$('o-reveal').addEventListener('click', function () { revealed = true; runs.forEach(function (r) { if (r.mys) r.rev = true; }); update(); });
      LAB.$('o-clear').addEventListener('click', function () { runs = []; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
