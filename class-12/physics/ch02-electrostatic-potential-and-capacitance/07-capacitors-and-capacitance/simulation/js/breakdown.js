/* Activity 3: dielectric breakdown. Parallel plates, area 100 cm², gap d, dielectric K with strength
   E_max. C = Kε₀A/d, field E = V/d; when E > E_max the dielectric breaks down and the capacitor discharges.
   Dielectric strengths (approx.): air 3 × 10⁶ V/m, paper 1.6 × 10⁷ V/m, mica 1 × 10⁸ V/m. */
(function () {
  var C = LAB.COLORS, A = 0.01;
  var MATS = {
    air: { n: 'air', K: 1, Emax: 3e6, fill: 'rgba(160,200,255,.10)' },
    paper: { n: 'paper', K: 3.5, Emax: 1.6e7, fill: 'rgba(240,225,190,.75)' },
    mica: { n: 'mica', K: 6, Emax: 1e8, fill: 'rgba(200,170,120,.55)' },
  };
  var st, s = 1, mat = 'air', dmm = 0.5, V = 316, broken = false, spark = 0, last = '';

  function vals() {
    var m = MATS[mat], d = dmm * 1e-3, Cf = m.K * LAB.EPS0 * A / d;
    return { m: m, d: d, Cf: Cf, E: V / d, Vmax: m.Emax * d, Q: broken ? 0 : Cf * V };
  }
  function fmtV(v) { return v >= 1000 ? (+(v / 1000).toPrecision(3)) + ' kV' : Math.round(v) + ' V'; }
  function fmtF(f) { return f >= 1e-9 ? (+(f * 1e9).toPrecision(3)) + ' nF' : (+(f * 1e12).toPrecision(3)) + ' pF'; }
  function fmtQ(q) { return q === 0 ? '0' : q >= 1e-6 ? (+(q * 1e6).toPrecision(3)) + ' μC' : (+(q * 1e9).toPrecision(3)) + ' nC'; }

  function update() {
    var v = vals();
    if (!broken && v.E > v.m.Emax) { broken = true; spark = 1.2; v = vals(); }
    LAB.$('k-C').textContent = fmtF(v.Cf);
    LAB.$('k-E').innerHTML = LAB.sci(v.E, 2, true) + ' V/m';
    LAB.$('k-E').className = v.E > v.m.Emax ? 'pos' : '';
    LAB.$('k-Vmax').textContent = fmtV(v.Vmax);
    LAB.$('k-Q').textContent = fmtQ(v.Q);
    var t, key = [mat, broken, v.E > v.m.Emax * 0.8].join();
    if (broken) t = '<b>Breakdown!</b> The field V/d went above the dielectric strength of ' + v.m.n + ' (' + LAB.sci(v.m.Emax, 1, true) + ' V/m). The field tore electrons out of the molecules, the ' + v.m.n + ' conducted, and a spark discharged the plates. ' + (mat === 'air' ? 'Air recovers, but' : 'A solid dielectric is damaged for good, so') + ' a real capacitor is marked with a <b>maximum working voltage</b>. Press <b>Replace the capacitor</b>.';
    else t = 'The capacitor stores Q = CV, so a higher voltage stores more charge, but only up to a point: the field in the gap E = V/d must stay below the <b>dielectric strength</b> of the insulator. ' +
      (v.E > v.m.Emax * 0.8 ? 'The field is now close to the limit!' : 'Safe voltage here: V<sub>max</sub> = E<sub>max</sub> × d = ' + fmtV(v.Vmax) + '.') +
      ' To store more charge safely, increase C instead of V: use a dielectric with a larger K and a high strength (mica is much better than air).';
    if (key !== last) { LAB.$('k-explain').innerHTML = t; last = key; }
  }

  function frame(dt) {
    spark = Math.max(0, spark - dt);
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var v = vals();
    var showGauge = w > 420, gx = showGauge ? w - 90 * s - 20 : w;
    var pw = Math.min((gx - 40) * 0.8, 380 * s), px = (gx - pw) / 2, cy = h / 2 + 10;
    var gap = (24 + 120 * dmm) * s, top = cy - gap / 2, bot = cy + gap / 2;
    // dielectric
    ctx.fillStyle = v.m.fill; ctx.fillRect(px, top, pw, gap);
    LAB.label(ctx, v.m.n + ' (K = ' + v.m.K + ')', px + pw / 2, cy, { size: 12, color: C.muted });
    // plates
    ctx.fillStyle = '#8a94a6'; LAB.roundRect(ctx, px - 6, top - 10, pw + 12, 10, 4); ctx.fill(); LAB.roundRect(ctx, px - 6, bot, pw + 12, 10, 4); ctx.fill();
    LAB.pill(ctx, '+' + fmtV(V), px - 6, top - 40, { bg: '#fff', color: C.pos, size: 11, align: 'left' });
    LAB.pill(ctx, '0 V', px - 6, bot + 42, { bg: '#fff', color: C.oxford, size: 11, align: 'left' });
    if (gx - (px + pw) > 90) LAB.label(ctx, 'd = ' + dmm.toFixed(2) + ' mm', px + pw + 14, cy, { size: 11.5, align: 'left', color: C.oxford });
    else LAB.label(ctx, 'd = ' + dmm.toFixed(2) + ' mm', px + pw - 4, bot + 42, { size: 11.5, align: 'right', color: C.oxford });
    // charges on the plates, number grows with Q (log-ish so every case shows something)
    var n = v.Q > 0 ? LAB.clamp(Math.round(2 + Math.log10(v.Q / 1e-9 + 1) * 3), 1, 14) : 0;
    for (var i = 0; i < n; i++) { var x = px + (i + 0.5) * pw / n; LAB.charge(ctx, x, top - 18, 1, 5); LAB.charge(ctx, x, bot + 18, -1, 5); }
    // spark
    if (spark > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(140,90,255,' + Math.min(1, spark) + ')'; ctx.lineWidth = 3; ctx.shadowColor = '#b48cff'; ctx.shadowBlur = 16;
      var sx = px + pw * (0.3 + 0.4 * Math.random());
      ctx.beginPath(); ctx.moveTo(sx, top);
      for (var k = 1; k <= 6; k++) ctx.lineTo(sx + (Math.random() - 0.5) * 26, top + gap * k / 6);
      ctx.stroke(); ctx.restore();
    }
    if (broken) LAB.pill(ctx, 'BREAKDOWN', px + pw / 2, top - 66, { bg: C.pos, color: '#fff', size: 13 });
    // field gauge
    if (showGauge) {
      var gh = Math.min(h - 120, 300 * s), gy = (h - gh) / 2 + 10, gw = 26, frac = Math.min(1.25, v.E / v.m.Emax);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; LAB.roundRect(ctx, gx + 20, gy, gw, gh, 8); ctx.fill(); ctx.stroke();
      var fh = gh * frac / 1.25;
      ctx.fillStyle = frac >= 1 ? C.pos : frac > 0.8 ? '#f0a020' : C.yellow; LAB.roundRect(ctx, gx + 22, gy + gh - fh, gw - 4, Math.max(0.1, fh), 6); ctx.fill();
      var ly = gy + gh - gh / 1.25;
      ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx + 12, ly); ctx.lineTo(gx + gw + 28, ly); ctx.stroke();
      LAB.label(ctx, 'E', gx + 20 + gw / 2, gy - 12, { size: 12, weight: 800, color: C.oxford });
      LAB.label(ctx, 'limit', gx + gw + 30, ly - 9, { size: 10.5, align: 'left', color: C.pos });
    }
  }

  LAB.register('brk', {
    init: function () {
      st = LAB.canvas(LAB.$('c-brk'), function (x) { st = x; });
      LAB.seg('k-mat', function (v) { mat = v; broken = false; last = ''; update(); });   // a new dielectric = a new capacitor
      LAB.range('k-d', function (v) { return v.toFixed(2) + ' mm'; }, function (v) { if (v !== dmm) broken = false; dmm = v; update(); });
      LAB.range('k-V', function (v) { V = Math.round(Math.pow(10, v)); return fmtV(V); }, function () { update(); });
      LAB.$('k-reset').addEventListener('click', function () { broken = false; last = ''; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
