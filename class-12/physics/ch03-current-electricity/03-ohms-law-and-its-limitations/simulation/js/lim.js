/* Activity 3: mystery devices. Sweep V up and then the other way, read the I–V graph and decide which
   of the conditions for Ohm's law hold: (1) V/I constant, (2) same for both signs of V, (3) one V per I. */
(function () {
  var C = LAB.COLORS, M = OHM.models;
  var DEV = {
    A: { kind: 'coil', label: 'a copper coil (4 Ω)', truth: [true, true, true], about: 'a copper coil (4 Ω). It obeys Ohm\'s law: a straight line through the origin, the same both ways.' },
    B: { kind: 'lamp', label: 'a filament lamp', truth: [false, true, true], about: 'a filament lamp. It heats up as the current grows, so its resistance rises and the graph bends over (limitation 1). It behaves the same for both signs of V.' },
    C: { kind: 'led', label: 'a light-emitting diode (LED)', truth: [false, false, true], about: 'a light-emitting diode (LED). It conducts only one way, and only above about 1.8 V (limitations 1 and 2).' },
    D: { kind: 'gaas', label: 'a GaAs device', truth: [false, true, false], about: 'a GaAs device. Its current rises, falls and rises again, so one current can come from three voltages (limitations 1 and 3).' },
    E: { kind: 'ntc', label: 'an NTC thermistor', truth: [false, true, true], about: 'a thermistor. It warms up as current flows and, unlike a metal, its resistance falls, so the graph bends upwards (limitation 1).' },
  };
  var st, s = 1, cur = 'A', V = 0, sweep = null, data = { A: [], B: [], C: [], D: [], E: [] }, swept = {}, solved = {}, found = [false, false, false];

  function model() { return M[DEV[cur].kind]; }
  function scaleI() {
    var m = model(), mx = 0;
    for (var i = 0; i <= 40; i++) { var v = m.vmin + (m.vmax - m.vmin) * i / 40; mx = Math.max(mx, Math.abs(m.I(v))); }
    return OHM.nice(mx * 1.05);
  }

  function table() {
    var el = LAB.$('l-table'), m = model();
    if (!swept[cur]) { el.className = 'sub'; el.innerHTML = 'Sweep the voltage up and then the other way to see the device\'s I–V graph.'; return; }
    var vs = [m.vmax / 4, m.vmax / 2, m.vmax], unitA = Math.abs(m.I(m.vmax)) < 0.1;
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>V (V)</th><th>I</th><th>V/I</th><th>I at −V</th></tr>' + vs.map(function (v) {
      var i1 = m.I(v), i2 = m.I(-v);
      var fi = function (i) { return Math.abs(i) < 1e-9 ? '≈ 0' : OHM.fmtI(i, unitA); };
      return '<tr><td>' + v.toFixed(2) + '</td><td>' + fi(i1) + '</td><td>' + (Math.abs(i1) < 1e-9 ? 'huge' : OHM.fmtR(v / i1)) + '</td><td>' + fi(i2) + '</td></tr>';
    }).join('') + '</table>';
  }

  function score() {
    var n = Object.keys(solved).length;
    LAB.$('l-score').textContent = n + ' / 5';
    found.forEach(function (f, i) { var el = LAB.$('l-f' + (i + 1)); el.textContent = f ? 'found' : 'not seen yet'; el.className = f ? 'tag ok' : 'tag'; });
  }

  function explain(extra) {
    var t;
    if (sweep) t = 'Sweeping: the voltage goes from 0 up to the maximum, then from 0 the other way. Watch the shape the points make.';
    else if (!swept[cur]) t = 'Each sealed box hides a different device. Ohm\'s law needs <b>three things</b> to be true: V/I constant, the same behaviour for both signs of V, and only one V for each I. Run the sweep to find out which hold for device ' + cur + '.';
    else if (solved[cur]) t = 'Device ' + cur + ' is ' + DEV[cur].about;
    else t = 'Read the graph. Is it a straight line through the origin? Is the left half the same shape as the right half, turned upside down? Does any horizontal line cross the curve more than once? Then tick the true statements.';
    if (extra) t = extra;
    var n = Object.keys(solved).length;
    if (n === 5) t += ' <b>All five identified!</b> Only one obeyed Ohm\'s law: Ohm\'s law is a useful rule for metals at steady temperature, <b>not a law of nature</b> for every device.';
    LAB.$('l-explain').innerHTML = t;
  }

  function choose(d) {
    cur = d; sweep = null; V = 0; LAB.$('l-sweep').disabled = false;
    ['l-c1', 'l-c2', 'l-c3'].forEach(function (id) { LAB.$(id).checked = false; });
    var stEl = LAB.$('l-status');
    if (solved[d]) { stEl.className = 'status ok'; stEl.textContent = 'Already identified: ' + DEV[d].label + '.'; DEV[d].truth.forEach(function (v, i) { LAB.$('l-c' + (i + 1)).checked = v; }); }
    else { stEl.className = 'status'; stEl.textContent = swept[d] ? 'Tick the true statements, then check.' : 'Run the sweep first.'; }
    table(); explain();
  }

  function check() {
    var stEl = LAB.$('l-status');
    if (!swept[cur]) { stEl.className = 'status bad'; stEl.textContent = 'Run the sweep first, so you have a graph to judge.'; return; }
    var ans = [1, 2, 3].map(function (i) { return LAB.$('l-c' + i).checked; }), tr = DEV[cur].truth;
    var wrong = [0, 1, 2].filter(function (i) { return ans[i] !== tr[i]; });
    if (!wrong.length) {
      solved[cur] = true;
      tr.forEach(function (v, i) { if (!v) found[i] = true; });
      stEl.className = 'status ok';
      stEl.textContent = 'Correct! Device ' + cur + ' is ' + DEV[cur].label + '.' + (tr.every(Boolean) ? ' It obeys Ohm\'s law.' : '');
      score(); explain();
    } else {
      var hints = [
        'Look again at statement 1: check the V/I column, or whether the points lie on a straight line through the origin.',
        'Look again at statement 2: compare the current at +V and at −V in the table.',
        'Look again at statement 3: draw an imaginary horizontal line across the graph. Does it cut the curve more than once on one side?',
      ];
      stEl.className = 'status bad'; stEl.textContent = 'Not quite. ' + hints[wrong[0]];
    }
  }

  function frame(dt) {
    var m = model();
    if (sweep) {
      sweep.t += dt;
      var f = Math.min(1, sweep.t / 4), half = f < 0.5, u = half ? f * 2 : (f - 0.5) * 2;
      V = (half ? m.vmax : m.vmin) * u;
      var idx = Math.floor(f * 44);
      while (sweep.n <= idx && sweep.n <= 44) {
        var hh = sweep.n <= 22, uu = hh ? sweep.n / 22 : (sweep.n - 22) / 22;
        data[cur].push((hh ? m.vmax : m.vmin) * uu); sweep.n++;
      }
      if (f >= 1) { sweep = null; swept[cur] = true; LAB.$('l-sweep').disabled = false; if (!solved[cur]) { LAB.$('l-status').className = 'status'; LAB.$('l-status').textContent = 'Tick the true statements, then check.'; } table(); explain(); }
    }
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var wide = w >= 640, dx, dy, gx, gy, gw, gh;
    if (wide) { dx = Math.max(90, w * 0.15); dy = h * 0.42; gx = w * 0.3 + 56; gy = 84; gw = w - gx - 28; gh = Math.min(h - 84 - 56, 380); }
    else { dx = w * 0.3; dy = 106; gx = 50; gy = 196; gw = w - 50 - 26; gh = Math.max(80, h - gy - 42); }
    var k = LAB.clamp(s, 0.75, 1.1), Imax = scaleI(), mA = Imax <= 0.1, sc = mA ? 1000 : 1;
    OHM.draw(ctx, solved[cur] ? DEV[cur].kind : 'box', dx, dy, k, { V: V, I: m.I(V), P: Math.abs(V * m.I(V)) });
    LAB.label(ctx, 'Device ' + cur, dx, dy - 40 * k, { size: 13, weight: 800, color: C.oxford });
    var px = wide ? dx : w * 0.72, py = wide ? dy + 56 * k : dy - 14;
    LAB.pill(ctx, 'V = ' + V.toFixed(2) + ' V', px, py, { size: 12, bg: '#fff', color: C.oxford });
    LAB.pill(ctx, 'I = ' + (Math.abs(m.I(V)) < 1e-9 ? '≈ 0' : OHM.plain(OHM.fmtI(m.I(V), mA))), px, py + 30, { size: 12 });
    var box = [gx, gy, gw, gh];
    var g = OHM.axes(ctx, box, m.vmin, m.vmax, -Imax * sc, Imax * sc, 'V (volt)', mA ? 'I (mA)' : 'I (A)');
    ctx.fillStyle = C.pos;
    data[cur].forEach(function (v) { ctx.beginPath(); ctx.arc(g.x(v), g.y(m.I(v) * sc), 4, 0, 7); ctx.fill(); });
    if (solved[cur]) { ctx.save(); ctx.setLineDash([4, 4]); LAB.plot(ctx, g, function (v) { return m.I(v) * sc; }, m.vmin, m.vmax, 'rgba(0,33,71,.45)', 2, box); ctx.restore(); }
    if (sweep || swept[cur]) {
      ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(g.x(V), g.y(m.I(V) * sc), 6, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (!data[cur].length && !sweep) LAB.label(ctx, 'run the sweep to trace the graph', gx + gw / 2, gy + gh * 0.3, { size: 12, color: C.muted });
  }

  LAB.register('lim', {
    init: function () {
      st = LAB.canvas(LAB.$('c-lim'), function (x) { st = x; });
      LAB.seg('l-dev', choose);
      LAB.$('l-sweep').addEventListener('click', function () { data[cur] = []; sweep = { t: 0, n: 0 }; LAB.$('l-sweep').disabled = true; explain(); });
      LAB.$('l-check').addEventListener('click', check);
      choose('A'); score();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
