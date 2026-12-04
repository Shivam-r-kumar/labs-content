/* Activity 1: molecules between charged plates (field points right).
   Non-polar: the electron cloud shifts against E, giving an induced dipole p ∝ E.
   Polar: permanent dipoles line up with E; thermal motion fights it. Mean alignment = Langevin L(a), a ∝ E/T. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, kind = 'non', E = 0, T = 300, mols = [], shown = 0;

  function langevin(a) { return a < 1e-3 ? a / 3 : 1 / Math.tanh(a) - 1 / a; }
  function align() { return langevin(E / 100 * 6 * 300 / T); }

  function seed() {
    mols = [];
    for (var i = 0; i < 40; i++) mols.push({ phi: (Math.random() * 2 - 1) * Math.PI, w: 1.5 + Math.random() * 2, ph: Math.random() * 6.28, ang: 0 });
  }

  function update() {
    var P = kind === 'non' ? E / 100 * 0.35 : align();
    LAB.$('m-type').textContent = kind === 'non' ? 'induced (only when E ≠ 0)' : 'permanent';
    LAB.$('m-P').textContent = Math.round(P * 100) + '%';
    LAB.$('m-T-wrap').style.display = kind === 'non' ? 'none' : '';
    LAB.$('m-formula').innerHTML = kind === 'non'
      ? 'Induced dipole of each molecule: <span class="eq">p ∝ E</span>. No field, no dipole.'
      : 'Average alignment ⟨cos θ⟩ grows with <span class="eq">pE / k<sub>B</sub>T</span>: a stronger field or a lower temperature lines the dipoles up better.';
    var t;
    if (kind === 'non') t = E === 0
      ? 'In a <b>non-polar</b> molecule the centre of the electron cloud sits exactly on the nuclei, so it has <b>no dipole moment</b>. Turn on the field.'
      : 'The field pushes the nuclei along E and pulls the electron cloud the other way. The centres separate, so each molecule gets an <b>induced dipole</b> pointing along the field, proportional to E. The material is now <b>polarised</b>.';
    else t = E === 0
      ? 'A <b>polar</b> molecule such as water already has a dipole moment, because its charge centres do not coincide. With no field, thermal motion points the dipoles every which way, so they cancel: no net polarisation.'
      : 'The field exerts a <b>torque</b> on each permanent dipole and turns it towards E. Thermal agitation keeps knocking them out of line, so only partial alignment happens. ' + (T > 400 ? 'At this high temperature the alignment is weaker.' : T < 200 ? 'At this low temperature the dipoles line up much better.' : 'Try changing the temperature.');
    LAB.$('m-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var pad = 30 * s + 12, top = w < 480 ? 64 : 50 * s + 10, bot = h - 28 * s - 10;
    // plates: + on the left, − on the right, so E points right
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, pad - 12, top, 10, bot - top, 4); ctx.fill();
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, w - pad + 2, top, 10, bot - top, 4); ctx.fill();
    var nq = Math.round(E / 100 * 7);
    for (var k = 0; k < nq; k++) {
      var yk = top + (k + 0.5) * (bot - top) / nq;
      LAB.charge(ctx, pad + 6, yk, 1, 5); LAB.charge(ctx, w - pad - 6, yk, -1, 5);
    }
    if (E > 0) LAB.pill(ctx, 'E₀ →', w - 14, Math.max(22, top - 18 * s), { bg: '#fff', color: C.oxford, size: 12, align: 'right' });
    // molecule grid
    var cols = w < 480 ? 5 : 8, rows = Math.ceil(mols.length / cols), x0 = pad + 18, x1 = w - pad - 18, y0 = top + 22, y1 = bot - 22;
    var cw = (x1 - x0) / cols, ch = (y1 - y0) / Math.max(1, rows - 1 || 1), r = Math.min(cw, (y1 - y0) / rows) * 0.32;
    var t = performance.now() / 1000, A = align(), sumCos = 0, n = 0;
    for (var i = 0; i < cols * rows && i < mols.length; i++) {
      var m = mols[i], cx = x0 + (i % cols + 0.5) * cw, cy = y0 + Math.floor(i / cols) * (rows > 1 ? (y1 - y0) / (rows - 1) : 0);
      if (rows === 1) cy = (y0 + y1) / 2;
      if (kind === 'non') {
        var d = E / 100 * r * 0.55;
        ctx.fillStyle = 'rgba(31,116,214,.28)'; ctx.beginPath(); ctx.arc(cx - d, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.fill();
        if (d > 1.5) LAB.arrow(ctx, cx - d, cy - r - 6, d * 2.2 + 6, 0, C.oxford, 2);
      } else {
        var jit = Math.sin(t * m.w + m.ph) * 0.9 * T / 300 * (1 - A * 0.7);
        var target = m.phi * (1 - A) + jit;
        m.ang += (target - m.ang) * Math.min(1, dt * 4);
        var c = Math.cos(m.ang), sn = Math.sin(m.ang), L = r * 0.9;
        sumCos += c; n++;
        ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - c * L, cy - sn * L); ctx.lineTo(cx + c * L, cy + sn * L); ctx.stroke();
        LAB.charge(ctx, cx + c * L, cy + sn * L, 1, Math.max(4, r * 0.38));
        LAB.charge(ctx, cx - c * L, cy - sn * L, -1, Math.max(4, r * 0.38));
      }
    }
    var label = kind === 'non' ? 'arrows: induced dipole moments (− to +)' : 'each molecule: permanent dipole, + end and − end';
    LAB.label(ctx, label, w / 2, h - 12, { size: 11 });
  }

  LAB.register('mol', {
    init: function () {
      seed();
      st = LAB.canvas(LAB.$('c-mol'), function (x) { st = x; });
      LAB.seg('m-kind', function (v) { kind = v; update(); });
      LAB.range('m-E', function (v) { return v === 0 ? 'off' : v + '%'; }, function (v) { E = v; update(); });
      LAB.range('m-T', function (v) { return v + ' K'; }, function (v) { T = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
