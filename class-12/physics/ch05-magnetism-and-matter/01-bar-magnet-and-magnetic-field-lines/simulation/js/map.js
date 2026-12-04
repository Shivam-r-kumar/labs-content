/* Activity 1: map the field of a bar magnet with a plotting compass (mark the needle ends and join
   the dots) and with iron filings. The magnet is 10 cm long with magnetic moment m = 1 A m². */
(function () {
  var C = LAB.COLORS, M_MOM = 1.0, LEN_M = 0.10;
  var st, s = 1, mode = 'compass', mag = null, ppm = 1;
  var comp = { x: 0.085, y: -0.045 };            // compass centre, metres from the magnet centre
  var marks = [], tracing = null, lines = null, filings = null, settle = 1, key = '', drag = false, moved = false;

  function layout() {
    var w = st.w, h = st.h, L = Math.min(w * 0.34, h * 0.36, 270);
    mag = { x: w / 2, y: h / 2 + (w < 600 ? 22 : 12), ang: 0, len: L, rad: L * 0.13, n: 26 };
    ppm = L / LEN_M; mag.I = MAG.currentFor(mag, M_MOM, ppm);
  }
  function Bf(x, y) { return MAG.B([mag], x, y); }
  function px(p) { return { x: mag.x + p.x * ppm, y: mag.y + p.y * ppm }; }
  function m(p) { return { x: (p.x - mag.x) / ppm, y: (p.y - mag.y) / ppm }; }
  function compR() { return Math.max(13, 19 * s); }
  function fmtB(T) { return MAG.fmtT(T); }

  /** Keeps the compass on the canvas and out of the magnet. */
  function place(p) {
    var r = compR(), q = px(p);
    q.x = LAB.clamp(q.x, r + 4, st.w - r - 4); q.y = LAB.clamp(q.y, r + 4, st.h - r - 4);
    var dx = q.x - mag.x, dy = q.y - mag.y, hx = mag.len / 2 + r * 0.9, hy = mag.rad + r * 0.9;
    if (Math.abs(dx) < hx && Math.abs(dy) < hy) {
      if (hx - Math.abs(dx) < hy - Math.abs(dy)) q.x = mag.x + Math.sign(dx || 1) * hx; else q.y = mag.y + Math.sign(dy || 1) * hy;
    }
    return m(q);
  }
  function needle() { var q = px(comp), b = Bf(q.x, q.y); return Math.atan2(b.y, b.x); }

  function markNeedle() {
    if (!mag) return;
    var q = px(comp), a = needle(), L = compR() * 0.78;
    marks.push([m({ x: q.x - Math.cos(a) * L, y: q.y - Math.sin(a) * L }), m({ x: q.x + Math.cos(a) * L, y: q.y + Math.sin(a) * L })]);
    update();
  }
  function startTrace() {
    if (!mag) return;
    if (tracing) return;
    var q = px(comp), a = needle(), L = compR() * 0.78;
    tracing = { t: 0, n: 0, line: [m({ x: q.x - Math.cos(a) * L, y: q.y - Math.sin(a) * L }), m({ x: q.x + Math.cos(a) * L, y: q.y + Math.sin(a) * L })] };
    marks.push(tracing.line);
    LAB.$('m-trace').disabled = true;
  }
  function stepTrace(dt) {
    tracing.t += dt;
    if (tracing.t < 0.09) return;
    tracing.t = 0;
    var L = compR() * 0.78, last = px(tracing.line[tracing.line.length - 1]);
    // move the compass so its tail sits on the last mark, then mark the new head
    var a = needle(), c = { x: last.x + Math.cos(a) * L, y: last.y + Math.sin(a) * L };
    for (var k = 0; k < 3; k++) { var b = Bf(c.x, c.y); a = Math.atan2(b.y, b.x); c = { x: last.x + Math.cos(a) * L, y: last.y + Math.sin(a) * L }; }
    var head = { x: c.x + Math.cos(a) * L, y: c.y + Math.sin(a) * L };
    var r = compR(), stop = MAG.inside(mag, head.x, head.y, 2) || head.x < r || head.y < r || head.x > st.w - r || head.y > st.h - r || ++tracing.n > 160;
    if (!stop) { comp = m(c); tracing.line.push(m(head)); }
    if (stop) { tracing = null; LAB.$('m-trace').disabled = false; }
    update();
  }

  function update() {
    if (!mag) return;
    var q = px(comp), b = Bf(q.x, q.y), bx = MAG.tesla(b.x, ppm), by = -MAG.tesla(b.y, ppm), B = Math.hypot(bx, by);
    var r = Math.hypot(comp.x, comp.y), ang = Math.atan2(by, bx) * 180 / Math.PI;
    LAB.$('m-r').textContent = (r * 100).toFixed(1) + ' cm';
    LAB.$('m-xy').innerHTML = (bx * 1e6).toFixed(1) + ', ' + (by * 1e6).toFixed(1) + ' μT';
    LAB.$('m-B').textContent = fmtB(B);
    LAB.$('m-formula').innerHTML = '<span class="eq">|B| = √(B<sub>x</sub>² + B<sub>y</sub>²)</span> = √(' + (bx * 1e6).toFixed(1) + '² + ' + (by * 1e6).toFixed(1) + '²) μT = <b>' + fmtB(B) + '</b>' +
      '<br>Needle direction: <span class="eq">tan⁻¹(B<sub>y</sub>/B<sub>x</sub>)</span> = <b>' + ang.toFixed(0) + '°</b> from the magnet\'s axis<br><small>Magnet: 10 cm long, m = 1 A m². Earth\'s field is about 40 μT, for comparison.</small>';
    var zc = comp.x, rho = Math.abs(comp.y), hl = LEN_M / 2, t;
    if (B < 4e-6) t = 'Far from the magnet the field is only <b>' + fmtB(B) + '</b>, weaker than the Earth\'s own field (about 40 μT), so a real compass here would mostly point north. The magnet\'s field <b>falls off very quickly</b> with distance.';
    else if (zc > hl && rho < zc - hl + 0.02) t = 'The compass is off the <b>N end</b>. Its north end points <b>away</b> from the magnet: field lines <b>leave the N pole</b>.';
    else if (zc < -hl && rho < -zc - hl + 0.02) t = 'The compass is off the <b>S end</b>. Its north end points <b>towards</b> the magnet: field lines <b>go into the S pole</b>.';
    else if (Math.abs(zc) < hl * 0.6) t = 'Beside the middle of the magnet the needle lies <b>parallel</b> to it, pointing from the N end towards the S end. Outside the magnet the field runs <b>from N round to S</b>.';
    else t = 'Near a corner the needle swings round: here the field lines are curving from the N pole round towards the S pole.';
    var dots = marks.reduce(function (a, l) { return a + l.length; }, 0);
    if (tracing) t += ' Each step puts the needle\'s tail on the last mark, so the marks follow the field.';
    else if (dots >= 6) t += ' <b>Join the dots</b> with a smooth curve: that curve is a <b>magnetic field line</b>. At every point the compass needle lies along its <b>tangent</b>.';
    else if (mode === 'compass') t += ' Press <b>Mark needle ends</b>, or <b>Trace a line</b> to plot a whole field line.';
    if (mode === 'filings') t += ' Each iron filing becomes a <b>tiny magnet</b> and lines up with B, like a tiny compass. The filings crowd round the <b>poles</b>, where the field is strongest.';
    if (mode === 'lines') t += ' The drawn lines are <b>closer together near the poles</b>, where B is strongest.';
    LAB.$('m-explain').innerHTML = t;
  }

  function rebuild() {
    var k = [st.w, st.h, mode].join();
    if (k === key) return;
    key = k;
    layout();
    comp = place(comp);
    lines = mode === 'lines' ? MAG.lines(Bf, [mag], { seeds: 9, spread: 0.78, step: 3.5, w: st.w, h: st.h, max: 1200 }) : null;
    if (mode === 'filings') {
      var n = Math.round(st.w * st.h / 250), bref = Bf(mag.x + mag.len * 0.85, mag.y).mag;
      filings = MAG.filings(Bf, st.w, st.h, n, { bref: bref, inside: function (x, y) { return MAG.inside(mag, x, y, 3); } });
    }
    update();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    rebuild();
    if (tracing) stepTrace(dt);
    if (settle < 1) settle = Math.min(1, settle + dt / 1.1);
    ctx.clearRect(0, 0, w, h);
    if (mode === 'filings' && filings) MAG.drawFilings(ctx, filings, Math.max(5, 8 * s), 1 - Math.pow(1 - settle, 3));
    if (mode === 'lines' && lines) MAG.drawLines(ctx, lines, { color: 'rgba(0,33,71,.5)', width: 1.4, every: 170, w: w, h: h, skip: function (x, y) { return MAG.inside(mag, x, y, 4); } });
    // plotted marks
    marks.forEach(function (line) {
      if (line.length > 2) {
        ctx.save(); ctx.strokeStyle = 'rgba(220,20,60,.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath();
        line.forEach(function (p, i) { var q = px(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); });
        ctx.stroke(); ctx.restore();
      }
      line.forEach(function (p) { var q = px(p); ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(q.x, q.y, 2.8, 0, Math.PI * 2); ctx.fill(); });
    });
    MAG.drawMagnet(ctx, mag);
    var q = px(comp), a = needle(), r = compR();
    MAG.compass(ctx, q.x, q.y, r, a, { ring: drag ? C.pos : C.oxford });
    var b = Bf(q.x, q.y), B = MAG.tesla(b.mag, ppm);
    var ly = q.y - r - 16 < 64 && q.x < 300 ? q.y + r + 16 : q.y - r - 16;
    if (ly < 12) ly = q.y + r + 16;
    LAB.pill(ctx, 'B = ' + fmtB(B), LAB.clamp(q.x, 50, w - 50), ly, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.pill(ctx, '10 cm magnet · m = 1 A m²', w / 2, h - 18, { bg: '#fff', color: C.muted, size: 11, weight: 600 });
  }

  function hitCompass(p) { var q = px(comp); return Math.hypot(p.x - q.x, p.y - q.y) < compR() + 8; }

  LAB.register('map', {
    init: function () {
      var canvas = LAB.$('c-map');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      if (st.w) rebuild();
      LAB.drag(canvas, {
        hover: hitCompass,
        down: function (p) { if (tracing || !hitCompass(p)) return false; drag = true; },
        move: function (p) { comp = place(m(p)); moved = true; update(); },
        up: function () { drag = false; update(); },
      });
      LAB.seg('m-mode', function (v) { mode = v; key = ''; if (v === 'filings') settle = 0; update(); });
      LAB.$('m-mark').addEventListener('click', markNeedle);
      LAB.$('m-trace').addEventListener('click', startTrace);
      LAB.$('m-clear').addEventListener('click', function () { if (tracing) return; marks = []; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
