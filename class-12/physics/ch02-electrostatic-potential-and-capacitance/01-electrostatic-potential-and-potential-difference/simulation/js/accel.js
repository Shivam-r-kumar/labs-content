/* Activity 3: a charge accelerated through a potential difference gains KE = |q|V.
   Shows the volt (J/C) and the electron-volt; compares electron, proton and alpha particle. */
(function () {
  var C = LAB.COLORS;
  var PARTS = {
    e: { name: 'electron', q: -1, m: 9.109e-31 },
    p: { name: 'proton', q: 1, m: 1.673e-27 },
    a: { name: 'alpha particle', q: 2, m: 6.645e-27 },
  };
  var st, s = 1, kind = 'e', V = 100, run = null, runs = [];

  function data() {
    var P = PARTS[kind], qC = P.q * LAB.E, KE = Math.abs(qC) * V, v = Math.sqrt(2 * KE / P.m);
    return { P: P, qC: qC, KE: KE, eV: Math.abs(P.q) * V, v: v };
  }
  function fmtV(v) { return v >= 1e3 ? (+(v / 1e3).toPrecision(3)) + ' kV' : v + ' V'; }

  function update() {
    var d = data();
    LAB.$('a-q').innerHTML = (d.P.q < 0 ? '−' : '+') + (Math.abs(d.P.q) === 1 ? '' : Math.abs(d.P.q)) + 'e = ' + LAB.fmtC(d.qC);
    LAB.$('a-J').innerHTML = LAB.sci(d.KE, 2, true) + ' J';
    LAB.$('a-eV').innerHTML = (+d.eV.toPrecision(4)) + ' eV';
    LAB.$('a-v').innerHTML = LAB.sci(d.v, 2, true) + ' m/s <small>(' + (d.v / 3e8 * 100).toPrecision(2) + '% of c)</small>';
    LAB.$('a-formula').innerHTML = '<span class="eq">W = qV = ½mv²</span><br>= ' + Math.abs(d.P.q) + ' × 1.6 × 10<sup>−19</sup> C × ' + V + ' V = <b>' + LAB.sci(d.KE, 2, true) + ' J</b>' +
      '<br><span class="eq">v = √(2qV/m)</span> = <b>' + LAB.sci(d.v, 2, true) + ' m/s</b>' +
      (runs.length ? '<table><tr><th>Particle</th><th>V</th><th>KE (eV)</th><th>v (m/s)</th></tr>' + runs.slice(-4).map(function (r) {
        return '<tr><td>' + r.name + '</td><td>' + fmtV(r.V) + '</td><td>' + (+r.eV.toPrecision(4)) + '</td><td>' + LAB.sci(r.v, 2) + '</td></tr>';
      }).join('') + '</table>' : '');
    var names = {}; runs.forEach(function (r) { names[r.name] = 1; });
    var t = 'One <b>volt</b> means one joule of work per coulomb of charge: 1 V = 1 J C<sup>−1</sup>. When a charge q moves through a potential difference V, the field does work <b>W = qV</b> on it, and that becomes kinetic energy.' +
      ' An electron moving through 1 V gains 1.6 × 10<sup>−19</sup> J. This tiny unit is the <b>electron-volt</b> (eV).';
    if (Object.keys(names).length >= 2) t += ' Notice that a proton and an electron gain <b>the same energy</b> through the same voltage (same size of charge), but the proton is about 1836 times heavier, so it ends up much slower. The alpha particle has charge 2e, so it gains <b>twice</b> the energy.';
    else if (kind === 'e') t += ' The electron is negative, so it starts at the <b>negative</b> plate and is pulled towards the positive one: it moves to <b>higher</b> potential.';
    else t += ' A positive charge starts at the <b>positive</b> plate and is pushed towards the negative one: it moves to <b>lower</b> potential, losing potential energy and gaining kinetic energy.';
    LAB.$('a-explain').innerHTML = t;
  }

  function release() {
    if (run) return;
    var d = data();
    // animation time in the gap: slower particles take visibly longer
    var tGap = LAB.clamp(5.9e6 / d.v, 0.35, 5);
    run = { t: 0, tGap: tGap, d: d, kind: kind };
    LAB.$('a-go').disabled = true;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var P = PARTS[run ? run.kind : kind], neg = P.q < 0;
    var lx = w * 0.18, rx = w * 0.62, top = Math.max(h * 0.2, w < 600 ? 96 : 70), bot = h * 0.78, my = (top + bot) / 2, hole = 22 * s;
    // gap shading (potential gradient)
    var g = ctx.createLinearGradient(lx, 0, rx, 0);
    g.addColorStop(0, neg ? 'rgba(31,116,214,.12)' : 'rgba(220,20,60,.12)');
    g.addColorStop(1, neg ? 'rgba(220,20,60,.12)' : 'rgba(31,116,214,.12)');
    ctx.fillStyle = g; ctx.fillRect(lx, top, rx - lx, bot - top);
    // plates: start plate (left) has the same sign as the particle
    var leftCol = neg ? C.neg : C.pos, rightCol = neg ? C.pos : C.neg;
    ctx.fillStyle = leftCol; LAB.roundRect(ctx, lx - 12, top - 10, 12, bot - top + 20, 4); ctx.fill();
    ctx.fillStyle = rightCol;
    LAB.roundRect(ctx, rx, top - 10, 12, my - hole - top + 10, 4); ctx.fill();
    LAB.roundRect(ctx, rx, my + hole, 12, bot + 10 - my - hole, 4); ctx.fill();
    for (var k = 0; k < 5; k++) {
      var yk = top + 6 + k * (bot - top - 12) / 4;
      if (Math.abs(yk - my) > hole + 6) LAB.charge(ctx, rx + 6, yk, neg ? 1 : -1, 5);
      LAB.charge(ctx, lx - 6, yk, neg ? -1 : 1, 5);
    }
    // voltage labels
    var vLeft = neg ? '0 V' : fmtV(V), vRight = neg ? fmtV(V) : '0 V';
    LAB.pill(ctx, vLeft, lx - 6, top - 26, { bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, vRight, rx + 6, top - 26, { bg: '#fff', color: C.oxford, size: 12 });
    // battery bracket
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx - 6, bot + 10); ctx.lineTo(lx - 6, bot + 34); ctx.lineTo(rx + 6, bot + 34); ctx.lineTo(rx + 6, bot + 10); ctx.stroke();
    LAB.pill(ctx, 'potential difference V = ' + fmtV(V), (lx + rx) / 2, bot + 34, { size: 12 });
    // particle
    var x = lx + 14, label = '';
    if (run) {
      run.t += dt;
      var f = Math.min(1, run.t / run.tGap);
      if (f < 1) { x = lx + 14 + (rx - lx - 14) * f * f; label = 'accelerating'; }
      else {
        var extra = (run.t - run.tGap) * 2 * (rx - lx - 14) / run.tGap; // continues at final speed
        x = rx + extra; label = 'v = ' + LAB.sci(run.d.v, 2, false) + ' m/s';
        if (x > w + 30) {
          runs.push({ name: P.name, V: V, eV: run.d.eV, v: run.d.v });
          run = null; LAB.$('a-go').disabled = false; update();
        }
      }
    }
    var r = kind === 'e' && !run ? 8 : (P.q === 2 ? 13 : P.q === 1 ? 11 : 8);
    ctx.save(); ctx.shadowColor = neg ? C.neg : C.pos; ctx.shadowBlur = 14;
    LAB.charge(ctx, x, my, neg ? -1 : 1, r);
    ctx.restore();
    if (P.q === 2) LAB.label(ctx, '2+', x, my - r - 10, { size: 11, color: C.pos });
    if (label) LAB.pill(ctx, label, Math.min(x, w - 90), my + 34, { size: 11.5 });
    // energy bar
    var bx = w * 0.72, bw = w * 0.2, by = top, bh = bot - top;
    if (bw > 60) {
      var frac = run ? Math.min(1, run.t / run.tGap) * Math.min(1, run.t / run.tGap) : 0;
      if (run && run.t >= run.tGap) frac = 1;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; LAB.roundRect(ctx, bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
      var fill = (bh - 40) * frac;
      ctx.fillStyle = C.yellow; LAB.roundRect(ctx, bx + bw / 2 - 16, by + bh - 14 - fill, 32, Math.max(0.1, fill), 6); ctx.fill();
      LAB.label(ctx, 'kinetic energy', bx + bw / 2, by + 14, { size: 11.5, color: C.oxford });
      var d = run ? run.d : data();
      LAB.label(ctx, (run ? (+(d.eV * frac).toPrecision(3)) : 0) + ' eV', bx + bw / 2, by + bh - 24 - fill, { size: 12, weight: 800, color: C.oxford });
    }
  }

  LAB.register('accel', {
    init: function () {
      st = LAB.canvas(LAB.$('c-accel'), function (x) { st = x; });
      LAB.seg('a-part', function (v) { if (!run) { kind = v; update(); } });
      LAB.range('a-V', function (v) { return fmtV(v); }, function (v) { V = v; update(); });
      LAB.$('a-go').addEventListener('click', release);
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
