/* Activity 1: two bulbs rated at 220 V (R = V²rated/Prated, taken as constant) on a supply V,
   in series (same I, P = I²R: the larger R glows brighter) or in parallel (same V, P = V²/R). */
(function () {
  var C = LAB.COLORS, VR = 220;
  var st, s = 1, PA = 60, PB = 100, V = 220, mode = 'series';
  var ph = { loop: 0, main: 0, a: 0, b: 0 };

  function ohm(r) { return (r < 1000 ? r.toFixed(1) : Math.round(r)) + ' Ω'; }
  function amp(i) { return i.toFixed(3) + ' A'; }
  function watt(p) { return (p < 10 ? p.toFixed(2) : p.toFixed(1)) + ' W'; }

  function solve() {
    var RA = VR * VR / PA, RB = VR * VR / PB, o = { RA: RA, RB: RB };
    if (mode === 'series') {
      o.I = V / (RA + RB); o.IA = o.IB = o.I;
      o.VA = o.I * RA; o.VB = o.I * RB;
    } else {
      o.VA = o.VB = V; o.IA = V / RA; o.IB = V / RB; o.I = o.IA + o.IB;
    }
    o.pA = o.IA * o.IA * RA; o.pB = o.IB * o.IB * RB; o.P = o.pA + o.pB;
    return o;
  }

  function update() {
    var o = solve();
    LAB.$('b-RA').textContent = ohm(o.RA);
    LAB.$('b-RB').textContent = ohm(o.RB);
    if (mode === 'series') { LAB.$('b-Ilabel').textContent = 'Current I (same in both)'; LAB.$('b-I').textContent = amp(o.I); }
    else { LAB.$('b-Ilabel').innerHTML = 'Currents I<sub>A</sub>, I<sub>B</sub>'; LAB.$('b-I').textContent = o.IA.toFixed(3) + ', ' + amp(o.IB); }
    LAB.$('b-PA').textContent = watt(o.pA) + (Math.abs(o.pA - PA) < 0.05 ? ' (rated)' : '');
    LAB.$('b-PB').textContent = watt(o.pB) + (Math.abs(o.pB - PB) < 0.05 ? ' (rated)' : '');
    LAB.$('b-P').textContent = watt(o.P);
    var f = '<span class="eq">R = V²<sub>rated</sub>/P<sub>rated</sub></span>: R<sub>A</sub> = 220²/' + PA + ' = ' + ohm(o.RA) + ', R<sub>B</sub> = 220²/' + PB + ' = ' + ohm(o.RB) + '<br>';
    if (mode === 'series') {
      f += '<span class="eq">I = V/(R<sub>A</sub> + R<sub>B</sub>)</span> = ' + V + '/(' + o.RA.toFixed(1) + ' + ' + o.RB.toFixed(1) + ') = <b>' + amp(o.I) + '</b><br>' +
        '<span class="eq">P = I²R</span>: P<sub>A</sub> = ' + o.I.toFixed(3) + '² × ' + o.RA.toFixed(1) + ' = <b>' + watt(o.pA) + '</b>, P<sub>B</sub> = ' + o.I.toFixed(3) + '² × ' + o.RB.toFixed(1) + ' = <b>' + watt(o.pB) + '</b>' +
        '<br>Check: <span class="eq">P = VI</span> = ' + V + ' × ' + o.I.toFixed(3) + ' = ' + watt(V * o.I);
    } else {
      f += '<span class="eq">P = V²/R</span>: P<sub>A</sub> = ' + V + '²/' + o.RA.toFixed(1) + ' = <b>' + watt(o.pA) + '</b>, P<sub>B</sub> = ' + V + '²/' + o.RB.toFixed(1) + ' = <b>' + watt(o.pB) + '</b><br>' +
        '<span class="eq">I = V/R</span>: I<sub>A</sub> = ' + amp(o.IA) + ', I<sub>B</sub> = ' + amp(o.IB) + ', total I = ' + amp(o.I) +
        '<br>Check: <span class="eq">P = VI</span> = ' + V + ' × ' + o.I.toFixed(3) + ' = ' + watt(V * o.I);
    }
    LAB.$('b-formula').innerHTML = f;

    var t, lowName = PA < PB ? 'A' : 'B', lowP = Math.min(PA, PB);
    if (mode === 'series') {
      if (PA === PB) t = 'Both bulbs are identical, so they share the supply voltage <b>equally</b>: each gets ' + (V / 2) + ' V. Power goes as V², so half the voltage means only <b>a quarter of the power</b> each bulb would use alone at ' + V + ' V. Both glow equally, but dimly.';
      else t = 'In series the <b>same current</b> flows through both bulbs, so the power in each is <b>P = I²R</b> and the bulb with the <b>larger resistance</b> glows brighter. Bulb ' + lowName + ' has the lower rating (' + lowP + ' W), and a lower rating means a larger resistance (R = V²/P). So in series the <b>' + lowP + ' W bulb is the brighter one</b>! Neither bulb gets the full ' + V + ' V, so both are dimmer than their ratings: together they use only ' + watt(o.P) + '.';
    } else {
      if (PA === PB) t = 'In parallel each identical bulb gets the <b>full supply voltage</b>, so each uses <b>P = V²/R</b> = ' + watt(o.pA) + ' and they glow equally. The supply gives twice the power of one bulb, and twice the current.';
      else t = 'In parallel each bulb gets the <b>full supply voltage</b>, so the power in each is <b>P = V²/R</b> and the bulb with the <b>smaller resistance</b> (the higher rating) glows brighter. Homes are wired in parallel so that every appliance gets the mains voltage and works at its rated power.';
      if (V !== VR) t += ' The supply is ' + V + ' V, not 220 V, so each bulb gives (' + V + '/220)² = <b>' + (V * V / VR / VR).toFixed(2) + '</b> of its rated power: power goes as <b>V²</b>.';
    }
    LAB.$('b-explain').innerHTML = t;
  }

  function glow(p) { return Math.pow(LAB.clamp(p / 100, 0, 1), 0.6); }

  function bar(ctx, x0, x1, y, name, rated, p) {
    var wTrack = x1 - x0, k = wTrack / 100;
    LAB.label(ctx, name + ' (rated ' + rated + ' W)', x0, y - 12, { size: 11.5, align: 'left', color: C.oxford });
    LAB.label(ctx, watt(p), x1, y - 12, { size: 12, align: 'right', weight: 800, color: C.oxford });
    ctx.fillStyle = '#e6ebf2'; LAB.roundRect(ctx, x0, y, wTrack, 10, 5); ctx.fill();
    if (p > 0.05) { ctx.fillStyle = C.yellow; LAB.roundRect(ctx, x0, y, Math.max(4, p * k), 10, 5); ctx.fill(); }
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(x0 + rated * k, y - 3); ctx.lineTo(x0 + rated * k, y + 13); ctx.stroke(); ctx.restore();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var o = solve(), narrow = w < 560;
    var rb = LAB.clamp(24 * s, 15, 28);
    var mx = narrow ? 38 : Math.max(60, w * 0.1);
    var x0 = mx, x1 = w - mx;
    var y0 = Math.max(56 + rb + 26, h * 0.2), y1 = Math.max(y0 + 120, h * 0.6), ym = (y0 + y1) / 2;
    var spd = 150, gap = 28, csz = 1.2 * Math.max(1, s);
    if (mode === 'series') {
      ph.loop += o.I * spd * dt;
      var xa = x0 + (x1 - x0) * 0.38, xb = x0 + (x1 - x0) * 0.72, loop = CIRC.path([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], true);
      CIRC.wire(ctx, loop.pts);
      CIRC.dots(ctx, loop, ph.loop, gap);
      CIRC.cell(ctx, x0, ym, -Math.PI / 2, csz);
      CIRC.bulb(ctx, xa, y0, 0, rb, glow(o.pA));
      CIRC.bulb(ctx, xb, y0, 0, rb, glow(o.pB));
      CIRC.meter(ctx, (x0 + x1) / 2, y1, 0, 12, 'A');
      LAB.pill(ctx, 'A · ' + PA + ' W', xa, y0 - rb - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
      LAB.pill(ctx, 'B · ' + PB + ' W', xb, y0 - rb - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
      LAB.label(ctx, watt(o.pA), xa, y0 + rb + 14, { size: 12, weight: 800, color: C.oxford });
      LAB.label(ctx, watt(o.pB), xb, y0 + rb + 14, { size: 12, weight: 800, color: C.oxford });
      LAB.label(ctx, o.VA.toFixed(0) + ' V across A', xa, y0 + rb + 30, { size: 10.5 });
      LAB.label(ctx, o.VB.toFixed(0) + ' V across B', xb, y0 + rb + 30, { size: 10.5 });
      LAB.pill(ctx, 'I = ' + amp(o.I), (x0 + x1) / 2, y1 + 24, { size: 11.5 });
    } else {
      var xj = x0 + (x1 - x0) * 0.5;
      ph.main += o.I * spd * dt; ph.a += o.IA * spd * dt; ph.b += o.IB * spd * dt;
      var main = CIRC.path([[xj, y1], [x0, y1], [x0, y0], [xj, y0]]), ba = CIRC.path([[xj, y0], [xj, y1]]), bb = CIRC.path([[xj, y0], [x1, y0], [x1, y1], [xj, y1]]);
      CIRC.wire(ctx, main.pts); CIRC.wire(ctx, ba.pts); CIRC.wire(ctx, bb.pts);
      CIRC.dots(ctx, main, ph.main, gap); CIRC.dots(ctx, ba, ph.a, gap); CIRC.dots(ctx, bb, ph.b, gap);
      CIRC.cell(ctx, x0, ym, -Math.PI / 2, csz);
      CIRC.bulb(ctx, xj, ym, Math.PI / 2, rb, glow(o.pA));
      CIRC.bulb(ctx, x1, ym, Math.PI / 2, rb, glow(o.pB));
      CIRC.node(ctx, xj, y0); CIRC.node(ctx, xj, y1);
      CIRC.meter(ctx, (x0 + xj) / 2, y1, 0, 12, 'A');
      LAB.pill(ctx, 'A · ' + PA + ' W', xj, ym - rb - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
      LAB.pill(ctx, 'B · ' + PB + ' W', x1, ym - rb - 16, { bg: '#fff', color: C.oxford, size: 11.5, align: narrow ? 'right' : undefined });
      LAB.pill(ctx, watt(o.pA), xj, ym + rb + 16, { size: 11.5 });
      LAB.pill(ctx, watt(o.pB), x1, ym + rb + 16, { size: 11.5, align: narrow ? 'right' : undefined });
      LAB.label(ctx, o.IA.toFixed(3) + ' A', xj + 6, y1 - 12, { size: 10.5, align: 'left', color: C.oxford });
      LAB.label(ctx, o.IB.toFixed(3) + ' A', x1 - 6, y1 - 12, { size: 10.5, align: 'right', color: C.oxford });
      LAB.pill(ctx, 'I = ' + amp(o.I), (x0 + xj) / 2, y1 + 24, { size: 11.5 });
    }
    LAB.pill(ctx, V + ' V', x0 + 18 + (narrow ? 4 : 10), ym, { bg: '#fff', color: C.oxford, size: 11.5, align: 'left' });
    // power bars (scale: 0–100 W, dashed mark = rating)
    var bx0 = narrow ? 18 : Math.max(40, w * 0.12), bx1 = w - bx0, by = y1 + 66;
    var room = h - by - 14, step = Math.min(46, Math.max(36, room / 2));
    if (room > 60) {
      bar(ctx, bx0, bx1, by, 'Bulb A', PA, o.pA);
      bar(ctx, bx0, bx1, by + step, 'Bulb B', PB, o.pB);
      if (room > step + 40) LAB.label(ctx, 'bar = power used (brightness) · dashed line = rated power · scale 0–100 W', w / 2, Math.min(h - 12, by + step + 30), { size: 10.5 });
    }
  }

  LAB.register('bulbs', {
    init: function () {
      st = LAB.canvas(LAB.$('c-bulbs'), function (x) { st = x; });
      LAB.seg('b-A', function (v) { PA = +v; update(); });
      LAB.seg('b-B', function (v) { PB = +v; update(); });
      LAB.seg('b-mode', function (v) { mode = v; update(); });
      LAB.range('b-V', function (v) { return v + ' V'; }, function (v) { V = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
