/* Activity 2: a solenoid with a core. The windings set the magnetic intensity H = nI (free current only).
   The core's atomic dipoles line up and give magnetisation M = χH, which adds its own field:
   B = μ₀(H + M) = μ₀(1 + χ)H = μ₀μ_r H. NCERT example: n = 1000 m⁻¹, I = 2 A, μ_r = 400 → B ≈ 1.0 T. */
(function () {
  var C = LAB.COLORS, MU0 = SOL.MU0;
  var st, s = 1, n = 1000, I = 2, mur = 400, base = SOL.angles(48), phase = 0;
  var setN, setI, setMu;

  function data() {
    var H = n * I, chi = mur - 1, M = chi * H, B0 = MU0 * H, B = MU0 * (H + M);
    return { H: H, chi: chi, M: M, B0: B0, B: B, mu: MU0 * mur, Im: chi * I };
  }

  function update() {
    var d = data();
    LAB.$('k-H').innerHTML = SOL.num(d.H) + ' A m<sup>−1</sup>';
    LAB.$('k-M').innerHTML = SOL.num(d.M) + ' A m<sup>−1</sup>';
    LAB.$('k-B0').innerHTML = SOL.tesla(d.B0);
    LAB.$('k-B').innerHTML = SOL.tesla(d.B);
    LAB.$('k-mu').innerHTML = SOL.num(d.mu) + ' T m A<sup>−1</sup>';
    LAB.$('k-formula').innerHTML =
      '<span class="eq">H = nI</span> = ' + n + ' × ' + I.toFixed(1) + ' = <b>' + SOL.num(d.H) + ' A m<sup>−1</sup></b>' +
      '<br><span class="eq">M = χH = (μ<sub>r</sub> − 1)H</span> = ' + d.chi + ' × ' + SOL.num(d.H) + ' = <b>' + SOL.num(d.M) + ' A m<sup>−1</sup></b>' +
      '<br><span class="eq">B = μ<sub>0</sub>(H + M)</span> = 4π × 10<sup>−7</sup> × (' + SOL.num(d.H) + ' + ' + SOL.num(d.M) + ') = <b>' + SOL.tesla(d.B) + '</b>' +
      '<br><span class="eq">μ = μ<sub>0</sub>μ<sub>r</sub></span> = 4π × 10<sup>−7</sup> × ' + mur + ' = <b>' + SOL.num(d.mu) + ' T m A<sup>−1</sup></b>' +
      (mur > 1 ? '<br>Magnetising current <span class="eq">I<sub>m</sub> = M/n</span> = <b>' + (+d.Im.toPrecision(3)) + ' A</b>' : '');
    var x;
    if (I === 0) x = 'No current, so <b>H = nI = 0</b>. With nothing to line them up, the dipoles in the core point every which way and M = 0, so B = 0.';
    else if (mur === 1) x = 'With an empty (vacuum) core, B<sub>0</sub> = μ<sub>0</sub>H. The <b>magnetic intensity H = nI</b> depends only on the turns per metre and the current in the windings — the <b>free current</b> — and is measured in A m<sup>−1</sup>. Now put a core inside: raise μ<sub>r</sub>.';
    else {
      x = 'The core\'s atomic dipoles line up along H, giving a <b>magnetisation M = χH</b> with χ = μ<sub>r</sub> − 1 = ' + d.chi + '. They add their own field μ<sub>0</sub>M, so <b>B = μ<sub>0</sub>(H + M) = μ<sub>r</sub>B<sub>0</sub></b>: the core makes the field ' + mur + ' times stronger. ' +
        (mur > 20 ? 'Almost all of B now comes from the core, not from the current. It is as if an extra <b>magnetising current</b> I<sub>m</sub> = ' + (+d.Im.toPrecision(3)) + ' A flowed in the windings.' : 'H did not change at all: it only depends on n and I.');
      if (d.B > 2 && mur >= 50) x += ' (Careful: B = ' + SOL.tesla(d.B) + ' is more than real iron can give. Above about 2 T the dipoles are all lined up, M stops growing and χ is no longer constant — see hysteresis in the next lab.)';
    }
    LAB.$('k-explain').innerHTML = x;
  }

  function bars(ctx, x, y, wdt, d) {
    var rows = [['μ₀H (coil current)', d.B0, C.oxford], ['μ₀M (core)', d.B - d.B0, C.pos], ['B total', d.B, C.yellow]];
    var top = Math.max(d.B, 1e-12), gap = 40;
    LAB.label(ctx, 'Where B comes from', x, y - 18, { size: 12, align: 'left', color: C.oxford, weight: 700 });
    rows.forEach(function (r, i) {
      var yy = y + i * gap, len = wdt * r[1] / top;
      LAB.label(ctx, r[0], x, yy, { size: 11, align: 'left', color: C.muted });
      LAB.label(ctx, SOL.tesla(r[1]), x + wdt, yy, { size: 11, align: 'right', color: C.oxford, weight: 700 });
      ctx.save(); ctx.fillStyle = '#eef2f8'; LAB.roundRect(ctx, x, yy + 9, wdt, 11, 5); ctx.fill();
      if (len > 0.5) { ctx.fillStyle = r[2]; LAB.roundRect(ctx, x, yy + 9, Math.max(3, len), 11, 5); ctx.fill(); }
      ctx.restore();
    });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    phase += dt * (I > 0 ? 0.6 : 0);
    var d = data(), wide = w >= 620, R, x0, x1, cy, bx, by, bw;
    if (wide) { x0 = 34; x1 = w * 0.6; R = Math.min(h * 0.2, 92); cy = h * 0.52; bx = x1 + 50; bw = w - bx - 26; by = cy - 34; }
    else { x0 = 38; x1 = w - 38; R = LAB.clamp((h - 64 - 180) / 2 * 0.85, 40, 76); cy = 72 + R + 14; bx = 30; bw = w - 60; by = cy + R + 66; }
    var nT = LAB.clamp(Math.round(n / 2000 * 30 * (x1 - x0) / 520), 3, 34);
    var ch = R * 1.56;
    SOL.back(ctx, x0, x1, cy, R, nT);
    if (mur > 1) SOL.core(ctx, x0 + 4, x1 - 4, cy, ch, '#c9d1dc');
    else { ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(0,33,71,.3)'; LAB.roundRect(ctx, x0 + 4, cy - ch / 2, x1 - x0 - 8, ch, 6); ctx.stroke(); ctx.restore(); }
    // field lines: more of them as B grows (line count follows log μ_r; not to scale)
    var nl = I > 0 ? LAB.clamp(Math.round(3 + 4 * Math.log10(mur)), 3, 15) : 0;
    SOL.lines(ctx, x0 - 16, x1 + 16, cy, ch * 0.9, nl, mur > 1 ? 'rgba(220,20,60,.55)' : 'rgba(0,33,71,.45)', phase);
    // atomic dipoles in the core
    if (mur > 1) {
      var cols = 12, rows = 4, g = I > 0 ? (mur - 1) / (mur - 1 + 30) : 0, sp = (x1 - x0 - 30) / cols;
      for (var i = 0; i < cols * rows; i++) {
        var ang = base[i] * (1 - g), px = x0 + 15 + (i % cols + 0.5) * sp, py = cy - ch / 2 + (Math.floor(i / cols) + 0.5) * ch / rows;
        SOL.dipole(ctx, px, py, -ang, Math.min(sp, ch / rows) * 0.62, Math.cos(ang) > 0.95 ? '#8a0e27' : 'rgba(0,33,71,.6)');
      }
    }
    SOL.front(ctx, x0, x1, cy, R, nT, I, phase);
    LAB.pill(ctx, mur > 1 ? 'core μᵣ = ' + mur : 'vacuum core', (x0 + x1) / 2, cy - R - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.pill(ctx, 'H = nI = ' + LAB.sci(d.H, 2, false) + ' A/m', (x0 + x1) / 2, cy + R + 18, { size: 11.5 });
    LAB.label(ctx, 'N', x1 + 22, cy, { size: 15, weight: 800, color: C.pos });
    LAB.label(ctx, 'S', x0 - 22, cy, { size: 15, weight: 800, color: C.neg });
    bars(ctx, bx, by, bw, d);
  }

  LAB.register('core', {
    init: function () {
      st = LAB.canvas(LAB.$('c-core'), function (x) { st = x; });
      setN = LAB.range('k-n', function (v) { return v + ' m<sup>−1</sup>'; }, function (v) { n = v; update(); });
      setI = LAB.range('k-I', function (v) { return v.toFixed(1) + ' A'; }, function (v) { I = v; update(); });
      setMu = LAB.range('k-mu-r', function (v) { return '' + v; }, function (v) { mur = v; update(); });
      LAB.$('k-pre').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.dataset.v;
          if (v === 'vac') setMu(1);
          else if (v === 'ex') { setN(1000); setI(2); setMu(400); }
          else setMu(1000);
        });
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
