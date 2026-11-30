/* Activity 2: I = neAv_d. In a time Δt the electrons in a slab of length v_dΔt cross the section, so
   I = neAv_d and v_d = I/(neA), about a millimetre per second. Second view: a bulb lights at once
   because the field is set up round the circuit at nearly the speed of light, not because electrons race. */
(function () {
  var C = LAB.COLORS, CL = 3e8;
  var MATS = { cu: { name: 'copper', n: 8.5e28 }, al: { name: 'aluminium', n: 18.1e28 }, ag: { name: 'silver', n: 5.86e28 } };
  var st, s = 1, view = 'wire', mat = 'cu', I = 1.5, Amm = 0.1, L = 2;
  var dots = [], loop = [], closed = false, te = 0, tag = null, path = null;

  function vd() { return I / (MATS[mat].n * LAB.E * Amm * 1e-6); }
  function screenSpeed(k, lo, hi) { return LAB.clamp(k * Math.sqrt(vd() / 1e-3), lo, hi) * s; }
  function fmtT(t) {
    if (t < 60) return (+t.toPrecision(3)) + ' s';
    if (t < 3600) return (+(t / 60).toPrecision(3)) + ' min';
    if (t < 86400 * 2) return (+(t / 3600).toPrecision(3)) + ' h';
    return (+(t / 86400).toPrecision(3)) + ' days';
  }
  function mmps(v) { var m = v * 1000; return (m >= 1 ? m.toFixed(2) : m >= 0.01 ? m.toFixed(3) : LAB.sci(m, 2, true)) + ' mm/s'; }

  function update() {
    var v = vd(), n = MATS[mat].n;
    LAB.$('w-vd').innerHTML = mmps(v);
    LAB.$('w-rate').innerHTML = LAB.sci(I / LAB.E, 2, true) + ' s<sup>−1</sup>';
    LAB.$('w-tdrift').textContent = fmtT(L / v);
    LAB.$('w-tfield').textContent = '≈ ' + (L / CL * 1e9).toFixed(1) + ' ns';
    LAB.$('w-formula').innerHTML = '<span class="eq">I = neAv<sub>d</sub></span> so <span class="eq">v<sub>d</sub> = I/(neA)</span><br>= ' + I + ' ÷ (' + LAB.sci(n, 2, true) + ' × 1.6 × 10<sup>−19</sup> × ' + LAB.sci(Amm * 1e-6, 1, true) + ')<br>= <b>' + LAB.sci(v, 2, true) + ' m/s</b>' +
      '<br>Time to drift L = <span class="eq">L/v<sub>d</sub></span> = ' + L + ' ÷ ' + LAB.sci(v, 2, true) + ' = <b>' + fmtT(L / v) + '</b>';
    var t;
    if (view === 'wire') {
      t = 'In a time Δt, every electron within a distance <b>v<sub>d</sub>Δt</b> of the section crosses it (the yellow slab). The slab holds nAv<sub>d</sub>Δt electrons, carrying charge neAv<sub>d</sub>Δt, so <b>I = neAv<sub>d</sub></b>. For ' + I + ' A in this ' + MATS[mat].name + ' wire, v<sub>d</sub> is only ' + mmps(v) + ': a snail is faster!';
      if (Amm >= 1) t += ' A thicker wire has more electrons in each slice, so they need to drift <b>more slowly</b> to carry the same current.';
      else if (mat === 'al') t += ' Aluminium has about twice as many free electrons per m³ as copper, so they drift about <b>half as fast</b> for the same current.';
      else t += ' Try a bigger current (v<sub>d</sub> ∝ I) or a thicker wire (v<sub>d</sub> ∝ 1/A).';
    } else if (!closed) t = 'The wire is already full of free electrons, all the way round, including inside the bulb. Press <b>Close the switch</b> and watch how soon the bulb lights.';
    else t = 'The bulb lit <b>almost at once</b>. Closing the switch sets up the <b>electric field</b> all round the circuit at nearly the speed of light, in about L/c ≈ ' + (L / CL * 1e9).toFixed(1) + ' ns. Every free electron, including those already in the filament, starts drifting at the same moment, so current flows everywhere immediately. The tagged electron leaving the battery would need about <b>' + fmtT(L / v) + '</b> to reach the bulb.';
    LAB.$('w-explain').innerHTML = t;
  }

  // ---------- inside the wire ----------
  function drawWire(ctx, w, h, dt) {
    var xa = 18, xb = w - 18, len = xb - xa;
    var f = (Math.sqrt(Amm) - Math.sqrt(0.1)) / (Math.sqrt(5) - Math.sqrt(0.1)), k = LAB.clamp(s * 1.1, 0.8, 1.2);
    var D = (30 + 84 * f) * k, yc = Math.max(64 + 46 + D / 2, (h - 40) / 2), rx = Math.max(6, D * 0.18);
    var want = Math.round(LAB.clamp(MATS[mat].n / 8.5e28 * len * D / 300, 8, 240));
    if (Math.abs(dots.length - want) > want * 0.1) {
      dots = []; for (var i = 0; i < want; i++) dots.push({ u: Math.random(), r: Math.random() * 2 - 1 });
    }
    var vs = screenSpeed(60, 3, 240);
    dots.forEach(function (d) { d.u -= vs * dt / len; if (d.u < 0) d.u += 1; });
    // tube
    var g = ctx.createLinearGradient(0, yc - D / 2, 0, yc + D / 2);
    g.addColorStop(0, '#f7f0e6'); g.addColorStop(0.5, '#ead9c2'); g.addColorStop(1, '#d6bd9c');
    if (mat !== 'cu') { g = ctx.createLinearGradient(0, yc - D / 2, 0, yc + D / 2); g.addColorStop(0, '#f6f8fb'); g.addColorStop(0.5, '#e3e9f1'); g.addColorStop(1, '#ccd6e3'); }
    ctx.fillStyle = g; ctx.fillRect(xa, yc - D / 2, len, D);
    ctx.strokeStyle = '#b6a48c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(xa, yc - D / 2); ctx.lineTo(xb, yc - D / 2); ctx.moveTo(xa, yc + D / 2); ctx.lineTo(xb, yc + D / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(xb, yc, rx, D / 2, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(xa, yc, rx, D / 2, 0, 0, Math.PI * 2); ctx.fillStyle = '#efe3d2'; ctx.fill(); ctx.stroke();
    // section and slab
    var xs = xa + len * 0.4, slab = Math.min(xb - 6 - xs, vs * 1);
    ctx.fillStyle = 'rgba(255,194,14,.32)'; ctx.fillRect(xs, yc - D / 2, slab, D);
    ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(xs + slab, yc, rx, D / 2, 0, 0, 7); ctx.stroke(); ctx.restore();
    // electrons
    dots.forEach(function (d) {
      var x = xa + d.u * len, y = yc + d.r * (D / 2 - 5);
      if (x >= xs && x <= xs + slab) { ctx.strokeStyle = C.yellow; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, 7); ctx.stroke(); }
      LAB.charge(ctx, x, y, -1, 4.8);
    });
    ctx.save(); ctx.fillStyle = 'rgba(220,20,60,.10)'; ctx.beginPath(); ctx.ellipse(xs, yc, rx, D / 2 + 5, 0, 0, 7); ctx.fill();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    // labels
    var ty = yc - D / 2 - 14;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xs, ty + 6); ctx.lineTo(xs, ty); ctx.lineTo(xs + slab, ty); ctx.lineTo(xs + slab, ty + 6); ctx.stroke();
    LAB.label(ctx, 'drift in Δt = 1 s', xs + 2, ty - 11, { size: 11.5, color: C.oxford, weight: 700, align: 'left' });
    LAB.label(ctx, 'section, area A', xs - 8, ty - 11, { size: 11, color: C.pos, align: 'right' });
    var by = yc + D / 2 + 24, aw = Math.min(110, w * 0.28);
    LAB.arrow(ctx, w / 2 + aw / 2, by, -aw, 0, C.neg, 3);
    LAB.label(ctx, 'electron drift', w / 2, by + 15, { size: 11.5, color: C.neg, weight: 700 });
    LAB.arrow(ctx, w / 2 - aw / 2, by + 38, aw, 0, C.pos, 3);
    LAB.label(ctx, 'current I = ' + I + ' A', w / 2, by + 53, { size: 11.5, color: C.pos, weight: 700 });
    var py = Math.min(h - 34, by + 84);
    LAB.pill(ctx, 'real drift speed = ' + mmps(vd()).replace(/<[^>]+>/g, ''), w / 2, py, { size: 12.5 });
    LAB.label(ctx, 'speeds on screen are exaggerated', w / 2, py + 22, { size: 10.5 });
  }

  // ---------- circuit with a bulb ----------
  function buildPath(w, h) {
    var l = Math.max(46, w * 0.1), r = w - l, t = 88, b = h - 56, ym = (t + b) / 2, bt = ym - 14, bb = ym + 14;
    var segs = [[l, bt, l, t], [l, t, r, t], [r, t, r, b], [r, b, l, b], [l, b, l, bb]], P = 0;
    segs.forEach(function (sg) { sg.len = Math.hypot(sg[2] - sg[0], sg[3] - sg[1]); sg.p0 = P; P += sg.len; });
    var pBulb = segs[2].p0 + segs[2].len / 2;
    return { l: l, r: r, t: t, b: b, ym: ym, bt: bt, bb: bb, segs: segs, P: P, pBulb: pBulb };
  }
  function at(p) {
    var sg = path.segs; p = ((p % path.P) + path.P) % path.P;
    for (var i = 0; i < sg.length; i++) if (p <= sg[i].p0 + sg[i].len) { var f = (p - sg[i].p0) / sg[i].len; return { x: sg[i][0] + (sg[i][2] - sg[i][0]) * f, y: sg[i][1] + (sg[i][3] - sg[i][1]) * f }; }
    return { x: sg[0][0], y: sg[0][1] };
  }
  function reached(p, df) { return p <= df || path.P - p <= df; }

  function drawBulb(ctx, w, h, dt) {
    var np = buildPath(w, h);
    if (!path || Math.abs(np.P - path.P) > 1) { path = np; loop = []; for (var p = 8; p < path.P - 4; p += 19) loop.push(p); tag = path.P - 6; }
    path = np;
    if (closed) te += dt;
    var df = closed ? te * path.P * 0.9 : 0, full = df >= path.P / 2, vs = screenSpeed(14, 2, 40);
    if (closed) {
      loop = loop.map(function (p) { return reached(p, df) ? p - vs * dt : p; }).map(function (p) { return p < 0 ? p + path.P : p; });
      if (reached(tag, df)) tag -= vs * dt;
    }
    var lit = closed && reached(path.pBulb, df);
    // field glow
    if (closed) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,194,14,.55)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); var a = at(0); ctx.moveTo(a.x, a.y);
      for (var q = 0; q <= Math.min(df, path.P / 2); q += 6) { var pt = at(q); ctx.lineTo(pt.x, pt.y); }
      ctx.stroke();
      ctx.beginPath(); a = at(path.P); ctx.moveTo(a.x, a.y);
      for (q = path.P; q >= Math.max(path.P - df, path.P / 2); q -= 6) { pt = at(q); ctx.lineTo(pt.x, pt.y); }
      ctx.stroke(); ctx.restore();
    }
    // wires
    var sx = (path.l + path.r) / 2;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(path.l, path.bt); ctx.lineTo(path.l, path.t); ctx.lineTo(sx - 18, path.t);
    ctx.moveTo(sx + 18, path.t); ctx.lineTo(path.r, path.t); ctx.lineTo(path.r, path.b); ctx.lineTo(path.l, path.b); ctx.lineTo(path.l, path.bb); ctx.stroke();
    // switch
    ctx.fillStyle = C.oxford; [sx - 18, sx + 18].forEach(function (x) { ctx.beginPath(); ctx.arc(x, path.t, 4, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(sx - 18, path.t);
    if (closed) ctx.lineTo(sx + 18, path.t); else ctx.lineTo(sx + 12, path.t - 20);
    ctx.stroke();
    LAB.label(ctx, closed ? 'switch closed' : 'switch open', sx, path.t - 26, { size: 11.5, color: C.oxford });
    // battery (long plate + on top)
    ctx.lineCap = 'round';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(path.l - 18, path.bt); ctx.lineTo(path.l + 18, path.bt); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(path.l - 9, path.bb); ctx.lineTo(path.l + 9, path.bb); ctx.stroke();
    LAB.label(ctx, '+', path.l + 28, path.bt - 4, { size: 15, weight: 800, color: C.pos });
    LAB.label(ctx, '−', path.l + 28, path.bb + 4, { size: 15, weight: 800, color: C.neg });
    // bulb
    var bx = path.r, by = path.ym, br = 17;
    if (lit) {
      var gl = ctx.createRadialGradient(bx, by, 2, bx, by, br * 3.2);
      gl.addColorStop(0, 'rgba(255,214,90,.95)'); gl.addColorStop(1, 'rgba(255,194,14,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(bx, by, br * 3.2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = lit ? '#fff4c2' : '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - br * 0.7, by - br * 0.7); ctx.lineTo(bx + br * 0.7, by + br * 0.7); ctx.moveTo(bx + br * 0.7, by - br * 0.7); ctx.lineTo(bx - br * 0.7, by + br * 0.7); ctx.stroke();
    LAB.label(ctx, lit ? 'bulb ON' : 'bulb off', bx - 10, by + br + 16, { size: 12, align: 'right', color: lit ? C.pos : C.muted, weight: 700 });
    // electrons
    loop.forEach(function (p) { var pt = at(p); LAB.charge(ctx, pt.x, pt.y, -1, 5); });
    var tp = at(tag);
    ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tp.x, tp.y, 9, 0, 7); ctx.stroke();
    LAB.charge(ctx, tp.x, tp.y, -1, 5.5);
    // readings
    var cx = sx, cy = path.ym;
    if (closed) {
      LAB.pill(ctx, 't = ' + te.toFixed(1) + ' s', cx, cy - 26, { size: 12.5 });
      var mm = vd() * te * 1000;
      LAB.label(ctx, 'ringed electron: ' + (mm >= 1 ? mm.toFixed(1) : mm.toFixed(2)) + ' mm of ' + L + ' m', cx - 8, cy + 4, { size: 11.5, color: C.oxford, weight: 700 });
      LAB.label(ctx, full ? 'all electrons drifting' : 'field spreading…', cx - 8, cy + 24, { size: 11, color: C.muted });
    } else LAB.label(ctx, 'close the switch', cx, cy, { size: 12.5, color: C.oxford, weight: 700 });
    LAB.label(ctx, 'ringed electron starts at the battery', w / 2, h - 24, { size: 11 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (view === 'wire') drawWire(ctx, w, h, dt); else drawBulb(ctx, w, h, dt);
  }

  function setClosed(c) {
    closed = c; te = 0; if (path) { tag = path.P - 6; loop = []; for (var p = 8; p < path.P - 4; p += 19) loop.push(p); }
    LAB.$('w-switch').textContent = closed ? 'Open the switch' : 'Close the switch';
    update();
  }

  LAB.register('neav', {
    init: function () {
      st = LAB.canvas(LAB.$('c-neav'), function (x) { st = x; });
      LAB.seg('w-view', function (v) { view = v; LAB.$('w-bulb-btns').style.display = v === 'bulb' ? '' : 'none'; update(); });
      LAB.$('w-mat').addEventListener('change', function (e) { mat = e.target.value; update(); });
      LAB.range('w-I', function (v) { return v + ' A'; }, function (v) { I = v; update(); });
      LAB.range('w-A', function (v) { return v.toFixed(1) + ' mm²'; }, function (v) { Amm = v; update(); });
      LAB.range('w-L', function (v) { return v + ' m'; }, function (v) { L = v; update(); });
      LAB.$('w-switch').addEventListener('click', function () { setClosed(!closed); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
