/* Activity 3: magnetic moment of a solenoid, m = NIA, and its polarity (the end where the current looks
   anticlockwise is N; reversing the current swaps the poles). The student matches the solenoid to a
   mystery bar magnet (10 cm long, radius 1.3 cm) by comparing the field 20 cm along each axis. */
(function () {
  var C = LAB.COLORS, LEN_M = 0.10, HL = 0.05, RMAG = 0.013, D = 0.20;
  var MYST = [0.15, 0.2, 0.25, 0.3, 0.36, 0.42, 0.5, 0.6];
  var st, s = 1, N = 200, I = 1.5, a = 0.012, dir = 1, phase = 0;
  var mys = { m: 0.3, pol: 1 }, matched = false, everMatched = false, lay = {};

  function msol() { return N * I * Math.PI * a * a * dir; }
  /** Field on the axis at distance r from the centre of a 10 cm solenoid/magnet of radius rad and moment m. */
  function Bax(m, rad, r) {
    var nI = m / (Math.PI * rad * rad * LEN_M);
    return 2 * Math.PI * 1e-7 * nI * ((r + HL) / Math.hypot(r + HL, rad) - (r - HL) / Math.hypot(r - HL, rad));
  }
  function uT(T) { var v = T * 1e6; return (v < 0 ? '−' : '') + (+Math.abs(v).toPrecision(3)) + ' μT'; }
  function newMystery() {
    var old = mys.m;
    do { mys.m = MYST[Math.floor(Math.random() * MYST.length)]; } while (mys.m === old);
    mys.pol = Math.random() < 0.5 ? 1 : -1; matched = false;
  }

  function layout() {
    var w = st.w, h = st.h, top = w < 600 ? 66 : 54;
    var rowH = (h - top - 10) / 2;
    lay.ppm = Math.min((w - 70) / (0.11 + D + 0.04), (rowH - 64) / 0.05);
    lay.cx = 22 + 0.11 * lay.ppm;
    lay.y1 = top + rowH * 0.58; lay.y2 = top + rowH + rowH * 0.5;
    lay.rowH = rowH; lay.top = top;
  }

  function update() {
    var m = msol(), Bs = Bax(m, a, D), Bm = Bax(mys.m * mys.pol, RMAG, D);
    var close = Math.abs(Bs - Bm) <= Math.abs(Bm) * 0.02;
    matched = close; if (close) everMatched = true;
    LAB.$('o-m').innerHTML = (m < 0 ? '−' : '') + Math.abs(m).toPrecision(3) + ' A m²';
    LAB.$('o-Bs').textContent = uT(Bs);
    LAB.$('o-Bm').textContent = uT(Bm);
    LAB.$('o-formula').innerHTML = '<span class="eq">m = NIA</span> = ' + N + ' × ' + I.toFixed(2) + ' A × π(' + (a * 100).toFixed(2) + ' × 10<sup>−2</sup> m)² = <b>' + Math.abs(m).toPrecision(3) + ' A m²</b>' +
      '<br>At r = 20 cm: <span class="eq">B ≈ (μ₀/4π)(2m/r³)</span> = 10<sup>−7</sup> × 2 × ' + Math.abs(m).toPrecision(3) + ' / 0.2³ = ' + uT(2e-7 * Math.abs(m) / (D * D * D)).replace('−', '') +
      '<br><small>Readings are + when B points right, − when it points left.</small>';
    var st2 = LAB.$('o-status');
    if (close) { st2.className = 'status ok'; st2.innerHTML = '<b>Matched!</b> The mystery magnet has m = ' + mys.m.toFixed(2) + ' A m², the same as your solenoid\'s NIA, with its N pole on the ' + (mys.pol > 0 ? 'right' : 'left') + '.'; }
    else if (Bs * Bm < 0 || (I === 0 && Bm)) { st2.className = 'status bad'; st2.innerHTML = I === 0 ? 'No current, no field: turn up I.' : 'The fields point <b>opposite ways</b>: the poles are the wrong way round. Reverse the current.'; }
    else { st2.className = 'status'; st2.innerHTML = 'Solenoid field is ' + (Math.abs(Bs) < Math.abs(Bm) ? 'too <b>weak</b>' : 'too <b>strong</b>') + ' (' + (Math.abs(Bs / Bm) * 100).toFixed(0) + ' % of the magnet\'s). Change N, I or A.'; }
    var t = 'Seen from the <b>' + (dir > 0 ? 'right' : 'left') + '</b> end the current goes round <b>anticlockwise</b>, so that end is the <b>N pole</b>; from the other end it looks clockwise, an S pole. ';
    if (close) t += 'Same field at the same distance means the same <b>magnetic moment</b>: a bar magnet behaves just like a solenoid with NIA = m. Try a <b>new mystery magnet</b>.';
    else if (Bs * Bm < 0) t += 'The compasses show the solenoid\'s poles are the opposite way round to the magnet\'s. <b>Reversing the current</b> swaps N and S.';
    else t += 'm = NIA grows with the <b>number of turns</b>, the <b>current</b> and the <b>area</b> πa² (doubling the radius gives 4 times the moment). Far away, B is proportional to m, so match the two readings.';
    LAB.$('o-explain').innerHTML = t;
  }

  function endView(ctx, x, y, R, anti, pole) {
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, R + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b06a28'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    // arrows round the ring: anticlockwise for an N end
    for (var k = 0; k < 3; k++) {
      var an = k * Math.PI * 2 / 3 - Math.PI / 2 + phase * (anti ? -1 : 1) * 1.2;
      ctx.fillStyle = C.pos; MAG.head(ctx, x + Math.cos(an) * R, y + Math.sin(an) * R, an + (anti ? -Math.PI / 2 : Math.PI / 2), 5);
    }
    ctx.restore();
    LAB.label(ctx, pole, x, y + 1, { size: 13, weight: 800, color: pole === 'N' ? C.pos : C.neg });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    layout();
    phase += dt * 0.6 * (I > 0 ? 1 : 0);
    ctx.clearRect(0, 0, w, h);
    var ppm = lay.ppm, cx = lay.cx, L = LEN_M * ppm, R = a * ppm, m = msol();
    // row divider
    ctx.save(); ctx.strokeStyle = C.line; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, lay.top + lay.rowH + 4); ctx.lineTo(w - 10, lay.top + lay.rowH + 4); ctx.stroke(); ctx.restore();
    [[lay.y1, 'sol'], [lay.y2, 'mag']].forEach(function (row) {
      var y = row[0], isSol = row[1] === 'sol', mm = isSol ? m : mys.m * mys.pol, rad = isSol ? a : RMAG;
      ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke();
      // compasses just beyond each end: on the axis, outside, B points along m
      var cr = Math.max(11, 14 * s), off = HL * ppm + cr + 8;
      [-1, 1].forEach(function (sd) { MAG.compass(ctx, cx + sd * off, y, cr, mm >= 0 ? 0 : Math.PI); });
      // probe at 20 cm
      var px = cx + D * ppm, B = Bax(mm, rad, D);
      if (B) LAB.arrow(ctx, px, y, Math.sign(B) * LAB.clamp(14 + 14 * Math.log10(1 + Math.abs(B) * 1e6), 14, 46) * Math.max(0.8, s), 0, C.pos, 3);
      ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      LAB.pill(ctx, 'B = ' + uT(B), LAB.clamp(px, 56, w - 56), y - 24, { size: 11.5, bg: matched ? C.oxford : '#fff', color: matched ? '#fff' : C.oxford });
      LAB.label(ctx, '20 cm', (cx + px) / 2 + 20, y + 14, { size: 10.5 });
      if (isSol) {
        MAG.drawSolenoid(ctx, { x: cx, y: y, ang: 0, len: L, rad: R }, { turns: Math.max(6, Math.min(16, Math.round(N / 30))), I: dir, phase: phase });
        var ev = Math.max(11, Math.min(17, 15 * s)), ey = y - R - ev - 14;
        endView(ctx, cx + L / 2 + ev * 0.2, ey, ev, dir > 0, dir > 0 ? 'N' : 'S');
        endView(ctx, cx - L / 2 - ev * 0.2, ey, ev, dir < 0, dir > 0 ? 'S' : 'N');
        LAB.label(ctx, 'seen from this end', cx + L / 2 + ev * 0.2 + ev + 10, ey, { size: 10, align: 'left' });
        LAB.label(ctx, 'Solenoid: m = ' + Math.abs(m).toPrecision(3) + ' A m²', cx, y + R + 18, { size: 11.5, color: C.oxford, weight: 700 });
      } else {
        MAG.drawMagnet(ctx, { x: cx, y: y, ang: mys.pol > 0 ? 0 : Math.PI, len: L, rad: RMAG * ppm });
        LAB.label(ctx, 'Mystery magnet: m = ' + (matched ? mys.m.toFixed(2) + ' A m²' : '?'), cx, y + RMAG * ppm + 18, { size: 11.5, color: C.oxford, weight: 700 });
      }
    });
  }

  LAB.register('moment', {
    init: function () {
      st = LAB.canvas(LAB.$('c-moment'), function (x) { st = x; });
      newMystery();
      LAB.range('o-N', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('o-I', function (v) { return v.toFixed(2) + ' A'; }, function (v) { I = v; update(); });
      LAB.range('o-a', function (v) { return v.toFixed(2) + ' cm'; }, function (v) { a = v / 100; update(); });
      LAB.$('o-rev').addEventListener('click', function () { dir = -dir; update(); });
      LAB.$('o-new').addEventListener('click', function () { newMystery(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
