/* Activity 3: identifying particles by the radius of their paths. Every particle leaves a velocity
   selector at the same speed v = 1.0 × 10⁶ m/s and enters a field B (out of the page) through a slit
   in a detector plate. It goes round half a circle and lands 2r from the slit, where r = mv/qB,
   so the landing point measures m/q = rB/v. */
(function () {
  var C = LAB.COLORS;
  var U = 1.6605e-27, V = 1e6;
  var PARTS = {
    e: { name: 'electron', sym: 'e⁻', q: -1, m: 9.109e-31 },
    p: { name: 'proton', sym: 'p', q: 1, m: 1.6726e-27 },
    d: { name: 'deuteron', sym: 'd', q: 1, m: 3.3436e-27 },
    a: { name: 'alpha particle', sym: 'α', q: 2, m: 6.6447e-27 },
    h: { name: 'He⁺ ion', sym: 'He⁺', q: 1, m: 6.6456e-27 },
  };
  var st, s = 1, B = 0.4, shots = [], known = {}, mystery = null, guessed = null, lastShot = null, geo = {};

  function rad(P) { return P.m * V / (Math.abs(P.q) * LAB.E * B); }
  function reading(P) { var d = 2 * rad(P); return P.q < 0 ? d : Math.round(d * 1000) / 1000; }   // 2r as the plate reads it (to 0.1 cm)
  function fmt2r(d) { return d < 0.001 ? (d * 1000).toFixed(3) + ' mm' : (d * 100).toFixed(1) + ' cm'; }
  function mqOf(d) { return d / 2 * B / V; }

  function table() {
    var el = LAB.$('i-table'), ks = Object.keys(known);
    if (!ks.length) { el.className = 'sub'; el.innerHTML = 'Fire some known particles to build a table of m/q.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>Particle</th><th>m/q (u/e)</th><th>2r</th></tr>' + ['e', 'p', 'd', 'a', 'h'].filter(function (k) { return known[k]; }).map(function (k) {
      var P = PARTS[k], mq = P.m / U / Math.abs(P.q);
      return '<tr><td>' + P.sym + ' <small>(' + (P.q < 0 ? '−' : '+') + (Math.abs(P.q) > 1 ? Math.abs(P.q) : '') + 'e)</small></td><td>' + (mq < 0.01 ? mq.toFixed(5) : mq.toFixed(2)) + '</td><td>' + fmt2r(reading(P)) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var sh = lastShot;
    if (sh && sh.done) {
      var d = reading(sh.P), mq = mqOf(d);
      LAB.$('i-2r').textContent = (sh.P.q < 0 ? 'left, ' : '') + fmt2r(d);
      LAB.$('i-r').textContent = fmt2r(d / 2);
      LAB.$('i-mq').innerHTML = LAB.sci(mq, 2, true) + ' kg/C';
      LAB.$('i-formula').innerHTML = '<span class="eq">r = mv/qB  ⇒  m/q = rB/v</span><br>= ' + (sh.P.q < 0 ? LAB.sci(d / 2, 2, true) : (d / 2).toFixed(4)) + ' × ' + B.toFixed(2) + ' / ' + LAB.sci(V, 1, true) + ' = <b>' + LAB.sci(mq, 2, true) + ' kg/C</b>' +
        '<br>In atomic units: m/q = <b>' + (mq * LAB.E / U).toFixed(mq * LAB.E / U < 0.01 ? 5 : 2) + ' u/e</b> (1 u/e = 1.04 × 10<sup>−8</sup> kg/C)';
    } else {
      LAB.$('i-2r').textContent = '–'; LAB.$('i-r').textContent = '–'; LAB.$('i-mq').textContent = '–';
      LAB.$('i-formula').innerHTML = '<span class="eq">r = mv/qB  ⇒  m/q = rB/v</span><br>Same v and B for every particle, so r ∝ m/q.';
    }
    var t;
    if (mystery && guessed) {
      var right = guessed === mystery.answer;
      t = (right ? '<b>Correct!</b> ' : '<b>Not quite.</b> ') + 'It was ' + (mystery.k === 'a' ? 'an <b>alpha particle</b>' : mystery.k === 'h' ? 'a <b>He⁺ ion</b>' : 'a <b>' + mystery.P.name + '</b>') + '. ' +
        (mystery.answer === 'da' ? 'A deuteron (2u, charge e) and an alpha particle (4u, charge 2e) have almost exactly the same m/q, so their paths match: the radius alone cannot tell them apart. ' : '') +
        'Press <b>Fire a mystery particle</b> for another.';
    } else if (mystery && mystery.done) {
      t = 'The mystery particle landed ' + (mystery.P.q < 0 ? 'on the <b>other side</b> of the slit, very close to it' : fmt2r(reading(mystery.P)) + ' from the slit') + '. Work out <b>m/q = rB/v</b> (the readout does it for you) and compare it with your table, then choose your answer.';
    } else if (lastShot && lastShot.done) {
      var k = lastShot.k;
      if (k === 'e') t = 'The electron is <b>negative</b>, so the force on it is reversed and it curls the <b>other way</b>. Its m/q is about 1836 times smaller than a proton\'s, so its circle is tiny: 2r = ' + fmt2r(reading(PARTS.e)) + '.';
      else if (k === 'p') t = 'The proton lands ' + fmt2r(reading(PARTS.p)) + ' from the slit. Everything here has the same v and B, so <b>r ∝ m/q</b>: double m/q and the landing distance doubles.';
      else if ((k === 'd' && known.a) || (k === 'a' && known.d)) t = 'The deuteron (2u, charge +e) and the alpha particle (4u, charge +2e) land in <b>the same place</b>: their m/q is almost exactly the same, about 2 u/e, so the same field bends them equally.';
      else if (k === 'd') t = 'The deuteron has twice the proton\'s mass and the same charge, so it lands <b>twice as far</b> out. Now try the alpha particle.';
      else if (k === 'a') t = 'The alpha particle has four times the proton\'s mass but twice its charge: m/q is <b>2 u/e</b>, so it lands twice as far out as a proton. Compare it with the deuteron.';
      else t = 'The He⁺ ion has the same mass as an alpha particle but only charge +e, so its m/q is <b>4 u/e</b> and it lands <b>four times</b> as far out as a proton.';
    } else t = 'Every particle leaves the velocity selector with the <b>same speed</b> v = 1.0 × 10<sup>6</sup> m/s and enters the same field B. Since <b>r = mv/qB</b>, only <b>m/q</b> decides the size of the circle. Fire the known particles and see where they land.';
    LAB.$('i-explain').innerHTML = t;
  }

  function fire(k, isMystery) {
    var sh = { k: k, P: PARTS[k], t: 0, done: false, mystery: !!isMystery };
    shots = shots.filter(function (o) { return o.mystery === false || !isMystery; });
    shots.push(sh); if (shots.length > 8) shots.shift();
    lastShot = sh;
    if (isMystery) { mystery = sh; mystery.answer = k === 'd' || k === 'a' ? 'da' : k; guessed = null; LAB.$('i-guess').hidden = false; }
    update();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(66, 54 * s + 16), yP = h - 78, xS = Math.max(64, 70 * s);
    var ppm = Math.min((w - xS - 26) / 0.46, (yP - top - 24) / 0.215);
    geo = { yP: yP, xS: xS, ppm: ppm };
    // field region (out of the page)
    ctx.fillStyle = 'rgba(0,33,71,.035)'; ctx.fillRect(10, top - 6, w - 20, yP - top + 6);
    var sp = Math.max(30, 38 * s);
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.2)'; ctx.fillStyle = 'rgba(0,33,71,.28)'; ctx.lineWidth = 1.1;
    for (var gx = 10 + sp / 2; gx < w - 10; gx += sp) for (var gy = top + sp / 2 - 6; gy < yP - 8; gy += sp) {
      ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    LAB.label(ctx, 'B = ' + B.toFixed(2) + ' T ⊙ out of the page', w - 16, top + 4, { size: 11.5, align: 'right', color: C.oxford, weight: 700 });
    // detector plate with a scale (distance from the slit)
    ctx.fillStyle = '#7d8aa0'; ctx.fillRect(10, yP, xS - 13, 6); ctx.fillRect(xS + 3, yP, w - xS - 13, 6);
    var step = ppm * 0.01 >= 7 ? 1 : 5, lab = ppm * 0.05 >= 34 ? 5 : 10;
    ctx.strokeStyle = 'rgba(0,33,71,.6)';
    for (var c = 0; c <= 45; c += step) {
      var x = xS + c * 0.01 * ppm, big = c % 5 === 0;
      ctx.lineWidth = big ? 1.3 : 0.8; ctx.beginPath(); ctx.moveTo(x, yP + 6); ctx.lineTo(x, yP + (big ? 15 : 10)); ctx.stroke();
      if (c % lab === 0) LAB.label(ctx, String(c), x, yP + 24, { size: 10 });
    }
    LAB.label(ctx, 'cm from the slit', w - 16, yP + 40, { size: 10.5, align: 'right' });
    // velocity selector under the slit
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, xS - 12, yP + 32, 24, 18, 5); ctx.fill();
    LAB.label(ctx, 'v = 1.0 × 10⁶ m/s', xS + 18, yP + 60, { size: 10.5, align: 'left', color: C.oxford });
    // tracks
    var seen = {};
    shots.forEach(function (sh) {
      var r = rad(sh.P) * ppm, neg = sh.P.q < 0, rd = Math.max(r, 4), cxp = neg ? xS - rd : xS + rd;
      var len = Math.PI * rd + 32, sp2 = 260 * Math.max(0.8, s), T = Math.max(0.6, len / sp2);
      sh.t += dt; var f = Math.min(1, sh.t / T);
      if (f >= 1 && !sh.done) { sh.done = true; if (!sh.mystery) known[sh.k] = true; table(); update(); }
      var col = sh.mystery && !guessed ? C.pos : sh.mystery ? '#7a5d10' : neg ? C.neg : C.oxford;
      var dist = f * len, px, py;
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; if (sh.mystery && !guessed) ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(xS, yP + 32);
      var up = Math.min(dist, 32); ctx.lineTo(xS, yP + 32 - up); px = xS; py = yP + 32 - up;
      if (dist > 32) {
        var phi = Math.min(Math.PI, (dist - 32) / rd);
        for (var j = 1; j <= 40; j++) {
          var ph = phi * j / 40;
          px = neg ? cxp + rd * Math.cos(ph) : cxp - rd * Math.cos(ph); py = yP - rd * Math.sin(ph);
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke(); ctx.restore();
      if (!sh.done) LAB.charge(ctx, px, py, sh.P.q, sh.k === 'e' ? 4 : 6);
      else {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, yP, 4, 0, Math.PI * 2); ctx.fill();
        var name = sh.mystery && !guessed ? '?' : sh.P.sym;
        var key = Math.round(rd / 6), stack = seen[key] || 0; seen[key] = stack + 1;   // stack labels of paths that land together
        if (neg) LAB.label(ctx, name + ' ←', xS - 10, yP - 14 - stack * 14, { size: 11, align: 'right', color: col, weight: 800 });
        else LAB.label(ctx, name, px, yP - rd - 10 - stack * 15, { size: 12, color: col, weight: 800 });
      }
    });
  }

  LAB.register('identify', {
    init: function () {
      st = LAB.canvas(LAB.$('c-identify'), function (x) { st = x; });
      LAB.range('i-B', function (x) { return x.toFixed(2) + ' T'; }, function (x) { B = x; shots = []; known = {}; lastShot = null; mystery = null; guessed = null; LAB.$('i-guess').hidden = true; table(); update(); });
      document.querySelectorAll('#i-known [data-k]').forEach(function (b) { b.addEventListener('click', function () { fire(b.dataset.k, false); }); });
      LAB.$('i-mys').addEventListener('click', function () {
        var pool = ['p', 'd', 'a', 'h', 'e', 'p', 'h'], k = pool[Math.floor(Math.random() * pool.length)];
        fire(k, true);
      });
      document.querySelectorAll('#i-guess [data-g]').forEach(function (b) {
        b.addEventListener('click', function () { if (mystery && mystery.done) { guessed = b.dataset.g; update(); } });
      });
      LAB.$('i-clear').addEventListener('click', function () { shots = []; lastShot = null; mystery = null; guessed = null; LAB.$('i-guess').hidden = true; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
