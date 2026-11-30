/* Activity 3: converting a galvanometer (resistance G, full-scale current Ig) into
   an ammeter of range I with a small shunt S = Ig G/(I − Ig) in parallel, or
   a voltmeter of range V with a large resistance R = V/Ig − G in series.
   Defaults G = 12 Ω, Ig = 3 mA (as in the NCERT example: 0–6 A needs S ≈ 6 mΩ, 0–18 V needs R = 5988 Ω). */
(function () {
  var C = LAB.COLORS, MAXD = 50;
  var st, s = 1, mode = 'amm', G = 12, Ig = 3e-3, rng = 50, frac = 0.6, dial = { v: -MAXD, w: 0 }, flow = 0;

  function range() { return mode === 'amm' ? +Math.pow(10, rng / 50 - 1).toPrecision(2) : +Math.pow(10, rng / 50).toPrecision(2); }
  function fmtR(r) { return r >= 1e3 ? (+(r / 1e3).toPrecision(4)) + ' kΩ' : r >= 1 ? (+r.toPrecision(4)) + ' Ω' : (+(r * 1e3).toPrecision(3)) + ' mΩ'; }
  function fmtI(i) { return i >= 1 ? (+i.toPrecision(3)) + ' A' : (+(i * 1e3).toPrecision(3)) + ' mA'; }
  function calc() {
    var X = range(), x = X * frac;
    if (mode === 'amm') { var S = Ig * G / (X - Ig); return { X: X, x: x, S: S, ig: x * S / (S + G), Req: S * G / (S + G) }; }
    var R = X / Ig - G; return { X: X, x: x, R: R, ig: x / (R + G), Req: R + G };
  }
  function rows(head, r, f) {
    LAB.$('c-head').textContent = head;
    r.forEach(function (q, i) { LAB.$('c-l' + (i + 1)).innerHTML = q[0]; LAB.$('c-v' + (i + 1)).innerHTML = q[1]; });
    LAB.$('c-formula').innerHTML = f;
  }

  function update() {
    var c = calc(), u = mode === 'amm' ? 'A' : 'V', t;
    LAB.$('c-rng-out').textContent = '0–' + c.X + ' ' + u;
    LAB.$('c-x-out').textContent = (+c.x.toPrecision(3)) + ' ' + u;
    if (mode === 'amm') {
      rows('Ammeter', [['Shunt S (in parallel)', fmtR(c.S)], ['Current through the coil, I<sub>g</sub>′', fmtI(c.ig)], ['Current through the shunt', fmtI(c.x - c.ig)], ['Ammeter resistance (G ∥ S)', fmtR(c.Req)]],
        '<span class="eq">S = I<sub>g</sub>G / (I − I<sub>g</sub>)</span><br>= ' + (Ig * 1e3) + ' × 10<sup>−3</sup> × ' + G + ' / (' + c.X + ' − ' + (Ig * 1e3) + ' × 10<sup>−3</sup>) = <b>' + fmtR(c.S) + '</b>');
      t = 'A galvanometer alone reads only up to I<sub>g</sub> = ' + (Ig * 1e3) + ' mA. A <b>tiny shunt S</b> in <b>parallel</b> takes almost all the current, and only the fraction S/(S + G) goes through the coil, so <b>' + c.X + ' A</b> now gives full-scale deflection. ' +
        'The whole ammeter has a <b>very low resistance</b> (' + fmtR(c.Req) + '), so putting it <b>in series</b> hardly changes the current it measures.';
    } else {
      rows('Voltmeter', [['Series resistance R', fmtR(c.R)], ['Current through the coil', fmtI(c.ig)], ['Voltage across the coil', (+(c.ig * G * 1e3).toPrecision(3)) + ' mV'], ['Voltmeter resistance (G + R)', fmtR(c.Req)]],
        '<span class="eq">R = V/I<sub>g</sub> − G</span><br>= ' + c.X + ' / ' + (Ig * 1e3) + ' × 10<sup>−3</sup> − ' + G + ' = <b>' + fmtR(c.R) + '</b>');
      t = 'A <b>large resistance R</b> in <b>series</b> limits the current: ' + c.X + ' V across the meter drives just I<sub>g</sub> = ' + (Ig * 1e3) + ' mA, full-scale deflection. The deflection is proportional to the voltage, so the scale can be marked in volts. ' +
        'The voltmeter has a <b>very high resistance</b> (' + fmtR(c.Req) + '), so connected <b>in parallel</b> it draws very little current.';
    }
    if (frac > 1) t += ' The value is <b>beyond the range</b>: the pointer hits the stop. Choose a bigger range.';
    LAB.$('c-explain').innerHTML = t;
  }

  function wire(ctx, pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }
  function dots(ctx, pts, speed, n) {
    var L = 0, seg = []; for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    if (!speed) return;
    ctx.fillStyle = C.pos;
    for (var d = (flow * speed) % 26; d < L; d += 26) {
      var acc = d, j = 0; while (j < seg.length && acc > seg[j]) { acc -= seg[j]; j++; } if (j >= seg.length) break;
      var f = acc / seg[j], x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var c = calc(), top = w < 600 ? 72 : 56, side = w >= 640;
    flow += dt;
    GV.follow(dial, -MAXD + 2 * MAXD * Math.min(1.08, c.ig / Ig), dt);
    ctx.clearRect(0, 0, w, h);
    // circuit area and dial area
    var cA = side ? { x0: 16, y0: top, w: w * 0.56 - 16, h: h - top - 16 } : { x0: 10, y0: top, w: w - 20, h: (h - top) * 0.5 };
    var R = side ? Math.min(w * 0.18, (h - top) * 0.36) : Math.min(w * 0.34, (h - top) * 0.22);
    var dP = side ? { x: w * 0.78, y: top + (h - top) / 2 + R * 0.35 } : { x: w / 2, y: top + cA.h + R * 1.22 + 6 };
    var x0 = cA.x0 + 28, x1 = cA.x0 + cA.w - 28, ym = cA.y0 + cA.h * 0.42, gR = Math.max(16, Math.min(26, cA.h * 0.12)), gx = (x0 + x1) / 2;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    var spG = LAB.clamp(c.ig / Ig * 30, 0, 40), spX = LAB.clamp(frac * 30, 0, 40);
    if (mode === 'amm') {
      var yt = ym - cA.h * 0.2, yb = ym + cA.h * 0.2, xa = x0 + (x1 - x0) * 0.22, xb = x1 - (x1 - x0) * 0.22;
      wire(ctx, [[x0, ym], [xa, ym]]); wire(ctx, [[xb, ym], [x1, ym]]);
      var top1 = [[xa, ym], [xa, yt], [gx - gR, yt]], top2 = [[gx + gR, yt], [xb, yt], [xb, ym]];
      wire(ctx, top1); wire(ctx, top2); wire(ctx, [[xa, ym], [xa, yb], [gx - 40, yb]]); wire(ctx, [[gx + 40, yb], [xb, yb], [xb, ym]]);
      ctx.restore();
      GV.resistor(ctx, gx - 40, yb, gx + 40, yb, 'S = ' + fmtR(c.S), C.pos);
      dots(ctx, [[x0, ym], [xa, ym]], spX, 0); dots(ctx, [[xb, ym], [x1, ym]], spX, 0);
      dots(ctx, top1.concat([[gx + gR, yt]]).concat(top2), spG, 0);
      dots(ctx, [[xa, ym], [xa, yb], [xb, yb], [xb, ym]], LAB.clamp((c.x - c.ig) / Math.max(c.x, 1e-9) * spX, 0, 40), 0);
      var gy = yt;
      LAB.label(ctx, 'I = ' + fmtI(c.x), x0 + 4, ym - 14, { size: 11, color: C.oxford, weight: 700, align: 'left' });
      LAB.label(ctx, 'I − I′g = ' + fmtI(c.x - c.ig), gx, yb + 40, { size: 11, color: C.pos, weight: 700 });
      LAB.label(ctx, 'I′g = ' + fmtI(c.ig), gx, yt - gR - 12, { size: 11, color: C.oxford, weight: 700 });
    } else {
      gx = x0 + (x1 - x0) * 0.3;
      wire(ctx, [[x0, ym], [gx - gR, ym]]); wire(ctx, [[gx + gR, ym], [gx + gR + 20, ym]]); wire(ctx, [[x1 - 20, ym], [x1, ym]]);
      ctx.restore();
      GV.resistor(ctx, gx + gR + 20, ym, x1 - 20, ym, 'R = ' + fmtR(c.R), C.pos);
      dots(ctx, [[x0, ym], [x1, ym]], spG, 0);
      gy = ym;
      // the voltage being measured, across both ends
      LAB.dashed(ctx, x0, ym + 50, x1, ym + 50, 'rgba(0,33,71,.5)', 1.4);
      LAB.label(ctx, 'V = ' + (+c.x.toPrecision(3)) + ' V across the voltmeter', (x0 + x1) / 2, ym + 64, { size: 11, color: C.oxford, weight: 700 });
      LAB.label(ctx, 'I = ' + fmtI(c.ig), gx, ym - gR - 12, { size: 11, color: C.oxford, weight: 700 });
    }
    // galvanometer symbol
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(gx, gy, gR, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    LAB.label(ctx, 'G', gx, gy + 1, { size: 15, weight: 800, color: C.oxford });
    [x0, x1].forEach(function (x) { ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, ym, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); });
    LAB.label(ctx, 'G = ' + G + ' Ω, Ig = ' + (Ig * 1e3) + ' mA', gx, gy + gR + 13, { size: 10.5 });
    // dial with the new scale (zero at the left)
    var u = mode === 'amm' ? ' A' : ' V', tk = [];
    for (var i = 0; i <= 10; i++) tk.push({ deg: -MAXD + i * 10, text: i % 5 === 0 ? String(+(c.X * i / 10).toPrecision(3)) : '' });
    GV.dial(ctx, dP.x, dP.y, R, { deg: dial.v, max: MAXD, ticks: tk, title: mode === 'amm' ? 'ammeter, 0–' + c.X + ' A' : 'voltmeter, 0–' + c.X + ' V', reading: (frac > 1.04 ? '> ' + c.X : +c.x.toPrecision(3)) + u });
  }

  LAB.register('convert', {
    init: function () {
      st = LAB.canvas(LAB.$('c-convert'), function (x) { st = x; });
      LAB.seg('c-mode', function (v) { mode = v; update(); });
      LAB.range('c-G', function (v) { return v + ' Ω'; }, function (v) { G = v; update(); });
      LAB.range('c-Ig', function (v) { return v + ' mA'; }, function (v) { Ig = v * 1e-3; update(); });
      LAB.range('c-rng', null, function (v) { rng = v; update(); });
      LAB.range('c-x', null, function (v) { frac = v / 100; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
