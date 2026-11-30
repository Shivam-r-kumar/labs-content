/* Activity 3: a small current loop (radius 2 cm, N turns, current I) is a magnetic dipole of moment
   m = NIπR². Far away its field matches the dipole formula B = (μ0/4π)(m/r³)√(1 + 3cos²θ), the same as a
   bar magnet with the same m. An electron in orbit is a current loop too: I = ev/2πr, μ = evr/2,
   and μ/L = e/2mₑ. */
(function () {
  var C = LAB.COLORS, R_M = 0.02, ME = 9.109e-31;
  var st, s = 1, src = 'loop', N = 50, I = 2, rA = 0.53, vM = 2.19, key = '', lines = [], srcObj = null, ppm = 1, cx = 0, cy = 0;
  var P = { x: 0.09, y: -0.04 }, drag = false, phase = 0, orb = 0;

  function mLoop() { return N * I * Math.PI * R_M * R_M; }
  function layout() {
    var w = st.w, h = st.h, top = w < 600 ? 64 : 50;
    cx = w * (w > 620 ? 0.4 : 0.42); cy = top + (h - top) / 2;
    ppm = Math.min(w * 0.9, h - top) / 0.36;
    var R = R_M * ppm;
    srcObj = src === 'mag' ? { x: cx, y: cy, ang: 0, len: 4 * R, rad: 0.55 * R, n: 22 } : { x: cx, y: cy, ang: 0, len: 0, rad: R, n: 1, soft: R * 0.12 };
    srcObj.I = MAG.currentFor(srcObj, mLoop(), ppm);
  }
  function Bf(x, y) { return MAG.B([srcObj], x, y); }
  function fields() {
    var b = Bf(cx + P.x * ppm, cy + P.y * ppm), Bx = MAG.tesla(b.mag, ppm);
    var r = Math.hypot(P.x, P.y), ct = P.x / r, Bd = 1e-7 * mLoop() / Math.pow(r, 3) * Math.sqrt(1 + 3 * ct * ct);
    return { B: Bx, Bd: Bd, r: r, th: Math.acos(ct) * 180 / Math.PI, b: b };
  }
  function rebuild() {
    var k = [st.w, st.h, src].join();
    if (k === key) return;
    key = k; layout();
    lines = src === 'atom' ? [] : MAG.lines(Bf, [srcObj], { seeds: src === 'loop' ? 9 : 9, spread: src === 'loop' ? 0.8 : 0.75, step: 3, w: st.w, h: st.h, max: 1400 });
    update();
  }
  function rowsSet(head, rows, f) {
    LAB.$('d-head').textContent = head;
    rows.forEach(function (r, i) { LAB.$('d-l' + (i + 1)).innerHTML = r[0]; LAB.$('d-v' + (i + 1)).innerHTML = r[1]; });
    LAB.$('d-formula').innerHTML = f;
  }

  function update() {
    if (!srcObj) return;
    LAB.$('d-loop-ctl').style.display = src === 'atom' ? 'none' : '';
    LAB.$('d-atom-ctl').style.display = src === 'atom' ? '' : 'none';
    var t;
    if (src === 'atom') {
      var r = rA * 1e-10, v = vM * 1e6, T = 2 * Math.PI * r / v, Ie = LAB.E / T, mu = LAB.E * v * r / 2, L = ME * v * r;
      rowsSet('Electron in orbit', [['Period T = 2πr/v', LAB.sci(T, 2, true) + ' s'], ['Current I = e/T', (+(Ie * 1e3).toPrecision(3)) + ' mA'], ['Angular momentum L = mₑvr', LAB.sci(L, 2, true) + ' J s'], ['Magnetic moment μ = evr/2', LAB.sci(mu, 2, true) + ' A m²']],
        '<span class="eq">μ = IA = (e/T)πr² = evr/2</span><br>= 1.6 × 10<sup>−19</sup> × ' + vM.toFixed(2) + ' × 10<sup>6</sup> × ' + rA.toFixed(2) + ' × 10<sup>−10</sup> / 2 = <b>' + LAB.sci(mu, 2, true) + ' A m²</b>' +
        '<br><span class="eq">μ/L = e/2mₑ</span> = <b>' + LAB.sci(mu / L, 2, true) + ' C/kg</b>, the same for any r and v');
      t = 'The electron goes round ' + LAB.sci(1 / T, 2, true) + ' times a second, so the orbit carries a current of about <b>' + (+(Ie * 1e3).toPrecision(2)) + ' mA</b>: it is a tiny <b>current loop</b>, with a magnetic moment <b>μ = evr/2</b>. ' +
        'The electron is <b>negative</b>, so the current goes the <b>opposite</b> way to its motion, and μ points <b>opposite</b> to its angular momentum L. ';
      t += Math.abs(rA - 0.53) < 0.01 && Math.abs(vM - 2.19) < 0.02 ? 'With the hydrogen atom values μ ≈ 9.27 × 10<sup>−24</sup> A m², the <b>Bohr magneton</b>.' : 'Change r and v: μ and L both change, but <b>μ/L = e/2mₑ stays fixed</b> (the gyromagnetic ratio).';
    } else {
      var f = fields(), mm = mLoop(), ratio = f.B / f.Bd;
      rowsSet('Field at P', [['Moment m = NIπR²', (+mm.toPrecision(3)) + ' A m²'], ['Distance r, angle θ to the axis', (f.r * 100).toFixed(1) + ' cm, ' + f.th.toFixed(0) + '°'], ['B, full calculation', MAG.fmtT(f.B)], ['Dipole formula', MAG.fmtT(f.Bd) + ' <small>(×' + ratio.toFixed(2) + ')</small>']],
        '<span class="eq">B = (μ₀/4π)(m/r³)√(1 + 3cos²θ)</span><br>On the axis (θ = 0): <span class="eq">B = μ₀m/2πr³</span>' +
        '<br>= 10<sup>−7</sup> × ' + (+mm.toPrecision(3)) + ' / (' + f.r.toFixed(3) + ')³ × √(1 + 3cos²' + f.th.toFixed(0) + '°) = <b>' + MAG.fmtT(f.Bd) + '</b>');
      t = src === 'loop' ? 'Near the wire the field lines circle round it, but further out the pattern looks just like a <b>bar magnet\'s</b>: the loop is a <b>magnetic dipole</b>. Its face where the current looks anticlockwise acts as a <b>north pole</b>. '
        : 'This bar magnet has been given the <b>same moment</b> as the loop. Close to it the pattern differs, but away from it the field is the same <b>dipole field</b>. ';
      t += f.r > 5 * R_M ? 'At P (r = ' + (f.r * 100).toFixed(0) + ' cm, much more than R = 2 cm) the full field and the dipole formula agree within <b>' + Math.abs((ratio - 1) * 100).toFixed(0) + ' %</b>.'
        : 'P is close to the source, so the dipole formula is off by <b>' + Math.abs((ratio - 1) * 100).toFixed(0) + ' %</b>. Drag P further away.';
    }
    LAB.$('d-explain').innerHTML = t;
  }

  function atom(ctx, dt) {
    var w = st.w, h = st.h, top = w < 600 ? 64 : 50, Cx = w / 2, Cy = top + (h - top) / 2;
    var Rpx = Math.min(w * 0.42, (h - top) * 0.6) * (0.55 + 0.45 * rA / 2), ry = Rpx * 0.32;
    var v = vM * 1e6, r = rA * 1e-10, wv = LAB.clamp(v / r / 2e16, 0.6, 8);
    orb += wv * dt;
    // back half of the orbit, nucleus, front half
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(Cx, Cy, Rpx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke(); ctx.restore();
    var ax = Math.max(50, ry + 50 * s);
    LAB.arrow(ctx, Cx, Cy - 12, 0, -ax, C.oxford, 4);   // L up (electron anticlockwise seen from above)
    LAB.label(ctx, 'L', Cx + 14, Cy - 12 - ax, { size: 15, weight: 800, color: C.oxford });
    LAB.arrow(ctx, Cx, Cy + 12, 0, ax, C.pos, 4);       // μ down
    LAB.label(ctx, 'μ', Cx + 14, Cy + 12 + ax, { size: 15, weight: 800, color: C.pos });
    LAB.chargeBall(ctx, Cx, Cy, 1, 12, '+');
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(Cx, Cy, Rpx, ry, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
    // electron moves anticlockwise seen from above: on the front half it moves to the right
    var a = -orb, ex = Cx + Rpx * Math.cos(a), ey = Cy + ry * Math.sin(a);
    // current arrows (opposite to the electron) on the front
    [0.3, 0.7].forEach(function (f) { var an = Math.PI * f, x = Cx + Rpx * Math.cos(an), y = Cy + ry * Math.sin(an); ctx.fillStyle = C.pos; MAG.head(ctx, x, y, Math.atan2(ry * Math.cos(an), -Rpx * Math.sin(an)), 7); });
    LAB.label(ctx, 'current I', Cx - Rpx * 0.6, Cy + ry + 16, { size: 11, color: C.pos, weight: 700 });
    ctx.save(); ctx.shadowColor = C.neg; ctx.shadowBlur = 12; LAB.charge(ctx, ex, ey, -1, 8); ctx.restore();
    LAB.label(ctx, 'electron moves this way →', Cx + Rpx * 0.15, Cy + ry + 34, { size: 11, color: C.neg, weight: 700 });
    LAB.pill(ctx, 'r = ' + rA.toFixed(2) + ' Å · v = ' + vM.toFixed(2) + ' × 10⁶ m/s', w / 2, h - 18, { bg: '#fff', color: C.oxford, size: 11 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    rebuild(); phase += dt * 0.5;
    ctx.clearRect(0, 0, w, h);
    if (src === 'atom') { atom(ctx, dt); return; }
    MAG.drawLines(ctx, lines, { w: w, h: h, every: 160, skip: function (x, y) { return src === 'mag' && MAG.inside(srcObj, x, y, 4); } });
    if (src === 'mag') MAG.drawMagnet(ctx, srcObj);
    else {
      MAG.drawSolenoid(ctx, { x: cx, y: cy, ang: 0, len: srcObj.rad * 0.7, rad: srcObj.rad }, { turns: 1, I: 1, phase: phase });
      LAB.label(ctx, 'N face', cx + srcObj.rad * 0.5 + 22, cy - srcObj.rad - 8, { size: 11, color: C.pos, weight: 700 });
    }
    var px = cx + P.x * ppm, py = cy + P.y * ppm, f = fields(), a = Math.atan2(f.b.y, f.b.x), L = 30 * Math.max(0.8, s);
    LAB.dashed(ctx, cx, cy, px, py, 'rgba(0,33,71,.4)', 1.2);
    LAB.arrow(ctx, px, py, Math.cos(a) * L, Math.sin(a) * L, C.pos, 3);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = drag ? C.pos : C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    var ty = py - 24 < 60 && px < 300 ? py + 26 : py - 24;
    LAB.pill(ctx, 'P: ' + MAG.fmtT(f.B), LAB.clamp(px, 56, w - 56), LAB.clamp(ty, 12, h - 12), { bg: '#fff', color: C.oxford, size: 11 });
    LAB.pill(ctx, (src === 'loop' ? 'loop, R = 2 cm' : 'bar magnet') + ' · m = ' + (+mLoop().toPrecision(3)) + ' A m²', w / 2, h - 18, { bg: '#fff', color: C.oxford, size: 11 });
  }

  function hit(p) { return src !== 'atom' && Math.hypot(p.x - (cx + P.x * ppm), p.y - (cy + P.y * ppm)) < 22; }

  LAB.register('dipole', {
    init: function () {
      var canvas = LAB.$('c-dipole');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { if (!hit(p)) return false; drag = true; },
        move: function (p) {
          var x = LAB.clamp(p.x, 12, st.w - 12), y = LAB.clamp(p.y, 12, st.h - 12), m = { x: (x - cx) / ppm, y: (y - cy) / ppm };
          if (Math.hypot(m.x, m.y) < R_M * 1.6) return;
          P = m; update();
        },
        up: function () { drag = false; },
      });
      LAB.seg('d-src', function (v) { src = v; key = ''; update(); });
      LAB.range('d-N', function (v) { return v; }, function (v) { N = v; key = ''; update(); });
      LAB.range('d-I', function (v) { return v.toFixed(1) + ' A'; }, function (v) { I = v; key = ''; update(); });
      var sr = LAB.range('d-r', function (v) { return v.toFixed(2) + ' Å'; }, function (v) { rA = v; update(); });
      var sv = LAB.range('d-v', function (v) { return v.toFixed(2) + ' × 10⁶ m/s'; }, function (v) { vM = v; update(); });
      LAB.$('d-bohr').addEventListener('click', function () { sr(0.53); sv(2.19); });
      LAB.$('d-atom-ctl').style.display = 'none';
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
