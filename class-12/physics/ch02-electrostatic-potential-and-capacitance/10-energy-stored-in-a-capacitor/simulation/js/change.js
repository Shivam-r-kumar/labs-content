/* Activity 3: where does the energy go?
   (a) Pull the plates apart with the battery connected (V fixed) or removed (Q fixed).
   (b) Connect a charged capacitor to an empty one: charge is shared, energy is lost. */
(function () {
  var C = LAB.COLORS;
  var st, exp = 'pull', mode = 'off', d = 2, D0 = 2, A = 200, V0 = 12;
  var C1 = 6, C2 = 3, V1 = 12, shared = 0, anim = 0;   // shared: 0 = switch open, 1 = closed

  if (!LAB.wire) LAB.wire = function (ctx, pts) {
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.stroke(); ctx.restore();
  };

  function pull() {
    var C0 = LAB.EPS0 * A * 1e-4 / (D0 * 1e-3), Cn = C0 * D0 / d, Q0 = C0 * V0, U0 = 0.5 * C0 * V0 * V0;
    if (mode === 'on') {
      var Q = Cn * V0, U = 0.5 * Cn * V0 * V0, toBatt = (Q0 - Q) * V0;
      return { C0: C0, C: Cn, Q: Q, V: V0, U0: U0, U: U, W: U - U0 + toBatt, batt: toBatt };
    }
    var Vn = Q0 / Cn, U2 = Q0 * Q0 / (2 * Cn);
    return { C0: C0, C: Cn, Q: Q0, V: Vn, U0: U0, U: U2, W: U2 - U0, batt: 0 };
  }
  function share() {
    var Q = C1 * V1, Ui = 0.5 * C1 * V1 * V1, Vf = Q / (C1 + C2), Uf = 0.5 * (C1 + C2) * Vf * Vf;
    return { Q: Q, Ui: Ui, Vf: Vf, Uf: Uf, lost: Ui - Uf, Q1: C1 * Vf, Q2: C2 * Vf };
  }

  function update() {
    LAB.$('cg-pull').hidden = exp !== 'pull';
    LAB.$('cg-share').hidden = exp !== 'share';
    var t, f;
    if (exp === 'pull') {
      var p = pull();
      f = '<table><tr><th></th><th>Start (d = ' + D0 + ' mm)</th><th>Now (d = ' + d + ' mm)</th></tr>' +
        '<tr><th>C</th><td>' + LAB.fmtF(p.C0) + '</td><td>' + LAB.fmtF(p.C) + '</td></tr>' +
        '<tr><th>Q</th><td>' + LAB.fmtQ(p.C0 * V0) + '</td><td>' + LAB.fmtQ(p.Q) + '</td></tr>' +
        '<tr><th>V</th><td>' + V0 + ' V</td><td>' + (+p.V.toPrecision(3)) + ' V</td></tr>' +
        '<tr><th>U</th><td>' + LAB.fmtJ(p.U0) + '</td><td>' + LAB.fmtJ(p.U) + '</td></tr></table>' +
        'Work done by you pulling the plates: <b>' + LAB.fmtJ(p.W) + '</b>' + (mode === 'on' ? '<br>Energy pushed back into the battery: <b>' + LAB.fmtJ(p.batt) + '</b>' : '');
      if (d === D0) t = 'The plates attract each other (+Q and −Q), so pulling them apart takes work. Choose whether the battery stays connected, then drag the slider to widen the gap.';
      else if (mode === 'off') t = 'With the battery removed, <b>Q stays fixed</b>. C = ε₀A/d falls, so U = <b>Q²/2C</b> rises in proportion to d. The extra energy is exactly the <b>work you did</b> against the attraction between the plates. V = Q/C rises too.';
      else t = 'With the battery connected, <b>V stays fixed</b>. C falls, so Q = CV falls: charge flows back into the battery. U = <b>½CV²</b> goes <b>down</b>, even though you did positive work. Where did the energy go? The battery took back Q·V worth of energy: twice the drop in U. Your work plus the drop in U is what charged the battery.';
    } else {
      var r = share();
      f = '<span class="eq">V = C₁V₁ / (C₁ + C₂)</span> = ' + C1 + ' × ' + V1 + ' / ' + (C1 + C2) + ' = <b>' + (+r.Vf.toPrecision(3)) + ' V</b>' +
        '<br>Before: U = ½C₁V₁² = <b>' + (+r.Ui.toPrecision(4)) + ' μJ</b>' +
        (shared ? '<br>After: U = ½(C₁ + C₂)V² = <b>' + (+r.Uf.toPrecision(4)) + ' μJ</b><br>Lost: <b>' + (+r.lost.toPrecision(4)) + ' μJ</b> (' + (100 * C2 / (C1 + C2)).toFixed(0) + '% of the start)' : '');
      t = shared
        ? 'Charge flowed from C₁ to C₂ until both sat at the <b>same potential</b>. The total charge is conserved, Q = ' + (C1 * V1) + ' μC, but the stored energy is <b>less</b> than before. The missing ' + (+r.lost.toPrecision(3)) + ' μJ became heat in the connecting wires (and a little electromagnetic radiation) while the charge was moving. Some loss is unavoidable, however thin the wires.'
        : 'C₁ has been charged to ' + V1 + ' V and C₂ is empty. Close the switch to connect them. Predict first: will the total stored energy stay the same?';
    }
    LAB.$('cg-formula').innerHTML = f;
    LAB.$('cg-explain').innerHTML = t;
    LAB.$('cg-go').textContent = shared ? 'Open and recharge' : 'Close the switch';
  }

  function drawPull(ctx, w, h, s) {
    var p = pull(), narrow = w < 520, plateW = w * (narrow ? 0.58 : 0.45), cx = narrow ? w * 0.42 : w * 0.42, cy = h * 0.47;
    var gap = (36 + d * 22) * Math.max(0.7, s);
    var g = LAB.cap(ctx, { cx: cx, cy: cy, w: plateW, gap: gap, marks: LAB.clamp(Math.round(p.Q / (p.C0 * V0) * 10), 2, 14), lines: LAB.clamp(Math.round(plateW / 26 * p.V / d / (V0 / D0)), 2, 22) });
    LAB.battery(ctx, { top: { x: g.x1 + 6, y: g.top - 4 }, bot: { x: g.x1 + 6, y: g.bot + 4 }, bx: Math.min(w - 36, g.x1 + 44 * s + 16), connected: mode === 'on', label: mode === 'on' ? V0 + ' V' : 'removed' });
    // the hand pulling the top plate up
    if (d > D0) { LAB.arrow(ctx, cx, g.top - 26, 0, -30, C.oxford, 3); LAB.label(ctx, 'your pull', cx + 10, g.top - 50, { size: 11, align: 'left', color: C.oxford }); }
    // energy bars
    var bx = narrow ? w - 46 : w - 110, bh = h * 0.55, by = h * 0.2, mx = Math.max(p.U0, p.U) * 1.15;
    if (!narrow) {
      [['start', p.U0, 'rgba(0,33,71,.25)'], ['now', p.U, C.yellow]].forEach(function (b, i) {
        var x = bx + i * 46, hh = bh * b[1] / mx;
        ctx.fillStyle = b[2]; LAB.roundRect(ctx, x, by + bh - hh, 32, Math.max(hh, 1), 5); ctx.fill();
        LAB.label(ctx, b[0], x + 16, by + bh + 14, { size: 11 });
      });
      LAB.label(ctx, 'stored energy U', bx + 39, by - 12, { size: 11.5, color: C.oxford });
    }
    LAB.pill(ctx, 'U = ' + LAB.fmtJ(p.U), cx, g.bot + 42, { size: 12.5 });
  }

  function drawShare(ctx, w, h, s, dt) {
    var r = share(), narrow = w < 560;
    anim += ((shared ? 1 : 0) - anim) * Math.min(1, dt * 3);
    var q1 = (C1 * V1) * (1 - anim) + r.Q1 * anim, q2 = r.Q2 * anim;
    var pw = Math.min(150, w * (narrow ? 0.3 : 0.22)), gap = 70 * Math.max(0.75, s), cy = h * 0.42;
    var x1 = w * 0.27, x2 = w * 0.73, scale = 9 / (C1 * V1);
    var g1 = LAB.cap(ctx, { cx: x1, cy: cy, w: pw, gap: gap, marks: Math.max(0, Math.round(q1 * scale)), lines: Math.round(q1 * scale * 0.8) });
    var g2 = LAB.cap(ctx, { cx: x2, cy: cy, w: pw, gap: gap, marks: Math.max(0, Math.round(q2 * scale)), lines: Math.round(q2 * scale * 0.8) });
    // wires and switch on the top wire
    var yt = g1.top - 30, yb = g1.bot + 30, sx = (x1 + x2) / 2;
    LAB.wire(ctx, [[x1, g1.top - g1.pt], [x1, yt], [sx - 24, yt]]);
    LAB.wire(ctx, [[sx + 22, yt], [x2, yt], [x2, g2.top - g2.pt]]);
    LAB.wire(ctx, [[x1, g1.bot + g1.pt], [x1, yb], [x2, yb], [x2, g2.bot + g2.pt]]);
    var ang = shared ? 0 : -0.6;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx - 24, yt); ctx.lineTo(sx - 24 + Math.cos(ang) * 46, yt + Math.sin(ang) * 46); ctx.stroke(); ctx.restore();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(sx - 24, yt, 4, 0, 7); ctx.arc(sx + 22, yt, 4, 0, 7); ctx.fill();
    LAB.label(ctx, 'switch', sx, yt - 26, { size: 11 });
    var v1 = q1 / C1, v2 = C2 ? q2 / C2 : 0;
    LAB.pill(ctx, 'C₁ = ' + C1 + ' μF · ' + (+v1.toPrecision(3)) + ' V', x1, yb + 30, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.pill(ctx, 'C₂ = ' + C2 + ' μF · ' + (+v2.toPrecision(3)) + ' V', x2, yb + 30, { bg: '#fff', color: C.oxford, size: 11.5 });
    var U = 0.5 * q1 * q1 / C1 + 0.5 * q2 * q2 / C2;
    LAB.pill(ctx, 'total U = ' + (+U.toPrecision(3)) + ' μJ · total Q = ' + (+(q1 + q2).toPrecision(3)) + ' μC', w / 2, Math.min(h - 20, yb + 70), { size: narrow ? 11 : 12.5 });
    if (shared && anim < 0.97) LAB.label(ctx, 'charge flows… wires warm up', w / 2, yt - 50, { size: 12, color: C.pos, weight: 700 });
  }

  var last = 0;
  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (exp === 'pull') drawPull(ctx, w, h, s); else drawShare(ctx, w, h, s, dt || 0.016);
  }

  LAB.register('change', {
    init: function () {
      st = LAB.canvas(LAB.$('c-change'), function (x) { st = x; });
      LAB.seg('cg-exp', function (v) { exp = v; update(); });
      LAB.seg('cg-mode', function (v) { mode = v; update(); });
      LAB.range('cg-d', function (v) { return v + ' mm'; }, function (v) { d = v; update(); });
      LAB.range('cg-c1', function (v) { return v + ' μF'; }, function (v) { C1 = v; shared = 0; anim = 0; update(); });
      LAB.range('cg-c2', function (v) { return v + ' μF'; }, function (v) { C2 = v; shared = 0; anim = 0; update(); });
      LAB.$('cg-go').addEventListener('click', function () { shared = shared ? 0 : 1; if (!shared) anim = 0; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
