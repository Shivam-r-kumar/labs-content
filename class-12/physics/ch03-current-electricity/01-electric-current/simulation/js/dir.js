/* Activity 2: which way is the current? Electrons in a metal, positive and negative ions in a salt
   solution. Crossings of the middle section are counted both ways: q = q₊ − q₋ (net charge carried to
   the right), I = q/t. With the battery off the motion is random and the net charge stays near zero. */
(function () {
  var C = LAB.COLORS, QB = 0.1;
  var st, s = 1, med = 'metal', on = true, pol = 1;   // pol 1: left electrode is +, so E points right
  var parts = [], cnt, t = 0, geo = {}, lastKey = '';

  function reset() { cnt = { pf: 0, pb: 0, nf: 0, nb: 0 }; t = 0; }
  function build() {
    parts = [];
    var add = function (n, sgn) {
      for (var i = 0; i < n; i++) parts.push({ u: Math.random(), v: 0.08 + Math.random() * 0.84, sgn: sgn, a: Math.random() * 6.283, ph: Math.random() * 6.283 });
    };
    if (med === 'metal') add(34, -1);
    else { add(18, 1); add(18, -1); }
    reset();
  }

  function step(dt) {
    var W = geo.xR - geo.xL - 16, H = geo.th - 16, U = 40 * s, vd = 56 * s;
    if (W <= 0) return;
    t += dt;
    parts.forEach(function (p) {
      if (Math.random() < dt / 0.35) p.a = Math.random() * 6.283;
      var vx = U * Math.cos(p.a) * (on ? 0.8 : 1), vy = U * Math.sin(p.a);
      if (on) vx += p.sgn * pol * vd;                  // + charges along E, − charges against E
      var u0 = p.u;
      p.u += vx * dt / W; p.v += vy * dt / H;
      if (p.v < 0.04) { p.v = 0.04; p.a = -p.a; } if (p.v > 0.96) { p.v = 0.96; p.a = -p.a; }
      if (u0 < 0.5 && p.u >= 0.5) { if (p.sgn > 0) cnt.pf++; else cnt.nf++; }
      else if (u0 >= 0.5 && p.u < 0.5) { if (p.sgn > 0) cnt.pb++; else cnt.nb++; }
      if (p.u > 1) p.u -= 1; if (p.u < 0) p.u += 1;     // the circuit is a closed loop
    });
  }

  function fmtQ(q) { return (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q).toFixed(1) + ' C'; }

  function update() {
    var qp = (cnt.pf - cnt.pb) * QB, qn = (cnt.nf - cnt.nb) * QB, q = qp - qn, I = t > 0.5 ? q / t : 0;
    var key = [med, on, pol, cnt.pf, cnt.pb, cnt.nf, cnt.nb, t.toFixed(1)].join();
    if (key === lastKey) return;
    lastKey = key;
    LAB.$('d-p').innerHTML = med === 'metal' ? '<small>fixed ions, 0 / 0</small>' : cnt.pf + ' / ' + cnt.pb;
    LAB.$('d-n').textContent = cnt.nf + ' / ' + cnt.nb;
    LAB.$('d-t').textContent = t.toFixed(1) + ' s';
    LAB.$('d-q').textContent = fmtQ(q);
    var dir = Math.abs(I) < 0.02 ? '' : I > 0 ? ' →' : ' ←';
    LAB.$('d-I').textContent = (t > 0.5 ? Math.abs(I).toFixed(2) : '0.00') + ' A' + dir;
    LAB.$('d-formula').innerHTML = '<span class="eq">q = q₊ − q₋</span><br><small>q₊, q₋: net amounts of positive and negative charge carried to the right (forward − backward)</small><br>' +
      'q₊ = (' + cnt.pf + ' − ' + cnt.pb + ') × 0.1 C = ' + fmtQ(qp) + '<br>' +
      'q₋ = (' + cnt.nf + ' − ' + cnt.nb + ') × 0.1 C = ' + fmtQ(qn) + '<br>' +
      'q = ' + fmtQ(qp) + ' − (' + fmtQ(qn) + ') = <b>' + fmtQ(q) + '</b><br>' +
      '<span class="eq">I = q/t</span> = ' + fmtQ(q) + ' ÷ ' + t.toFixed(1) + ' s = <b>' + (t > 0.5 ? Math.abs(I).toFixed(2) : '0.00') + ' A</b>' + (dir ? (I > 0 ? ' to the right' : ' to the left') : '');
    var side = pol > 0 ? 'right' : 'left', other = pol > 0 ? 'left' : 'right', txt;
    if (!on) txt = 'With the battery disconnected there is <b>no electric field</b>. The charges still move, but at random: they cross the section in both directions about equally often. Forward minus backward stays close to zero, so the <b>net current is zero</b> on average.';
    else if (med === 'metal') txt = 'The field E points from the + electrode to the − electrode, to the <b>' + side + '</b>. In a metal only the free <b class="neg">electrons</b> can move, and being negative they are pushed <b>against</b> E, to the ' + other + '. Negative charge moving ' + other + ' has the same effect as positive charge moving ' + side + ', so the <b>conventional current</b> flows to the ' + side + ', along E, opposite to the electron flow.';
    else txt = 'In a salt solution <b>both</b> kinds of ion move: positive ions along E (to the ' + side + ') and negative ions against E (to the ' + other + '). They move in opposite directions but <b>both add to the current</b>: negative charge moving backwards counts as positive charge moving forwards, so q = q₊ − q₋ is bigger than either part. The current flows to the ' + side + '.';
    if (on && t > 2 && (pol > 0 ? cnt.pb + cnt.nf : cnt.pf + cnt.nb) > 0) txt += ' A few charges even cross the "wrong" way because of their random motion; that is why we count the <b>net</b> charge.';
    LAB.$('d-explain').innerHTML = txt;
  }

  function battery(ctx, x, y) {
    // two cells; the long plate is +. pol 1 → + terminal on the left
    var gap = 9, hl = 30 * Math.max(0.8, s), hs = 16 * Math.max(0.8, s);
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < 2; i++) {
      var cx = x - gap + i * gap * 2;
      var longX = pol > 0 ? cx - gap / 2 : cx + gap / 2, shortX = pol > 0 ? cx + gap / 2 : cx - gap / 2;
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(longX, y - hl / 2); ctx.lineTo(longX, y + hl / 2); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(shortX, y - hs / 2); ctx.lineTo(shortX, y + hs / 2); ctx.stroke();
    }
    ctx.restore();
    LAB.label(ctx, '+', x + (pol > 0 ? -1 : 1) * (gap * 2 + 12), y - hl / 2 - 2, { size: 15, weight: 800, color: C.pos });
    LAB.label(ctx, '−', x + (pol > 0 ? 1 : -1) * (gap * 2 + 12), y - hl / 2 - 2, { size: 15, weight: 800, color: C.neg });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var th = LAB.clamp(118 * s, 84, 150), gbt = Math.max(44, 50 * s), yb = 84 + Math.max(0, (h - 84 - (gbt + th + 112)) / 2), yt = yb + gbt;
    var xL = Math.max(34, 60 * s), xR = w - xL;
    geo = { xL: xL, xR: xR, yt: yt, th: th };
    step(dt);
    ctx.clearRect(0, 0, w, h);
    var xm = (xL + xR) / 2;
    // external circuit
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    var bx0 = xm - 13.5, bx1 = xm + 13.5;
    ctx.beginPath(); ctx.moveTo(bx0, yb); ctx.lineTo(xL - 6, yb); ctx.lineTo(xL - 6, yt - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xR + 6, yt - 8); ctx.lineTo(xR + 6, yb);
    if (on) ctx.lineTo(bx1, yb);
    else { var sx = (xR + bx1) / 2; ctx.lineTo(sx + 16, yb); ctx.moveTo(sx - 16, yb); ctx.lineTo(bx1, yb); }
    ctx.stroke();
    if (!on) {
      var sx2 = (xR + bx1) / 2;
      ctx.beginPath(); ctx.moveTo(sx2 - 16, yb); ctx.lineTo(sx2 + 12, yb - 16); ctx.stroke();
      LAB.label(ctx, 'switch open', sx2, yb + 16, { size: 11 });
    }
    battery(ctx, xm, yb);
    if (on) { // conventional current in the outer wire: out of + terminal, into − terminal
      var ax = pol > 0 ? (bx0 + xL) / 2 : (bx1 + xR) / 2, adir = pol > 0 ? -1 : 1;
      LAB.arrow(ctx, ax - adir * 14, yb, adir * 28, 0, C.pos, 2.5);
    }
    // tube
    if (med === 'metal') {
      var g = ctx.createLinearGradient(0, yt, 0, yt + th);
      g.addColorStop(0, '#f4f7fb'); g.addColorStop(0.5, '#dde5ef'); g.addColorStop(1, '#c9d4e2'); ctx.fillStyle = g;
    } else ctx.fillStyle = 'rgba(31,116,214,.09)';
    LAB.roundRect(ctx, xL, yt, xR - xL, th, 10); ctx.fill();
    ctx.strokeStyle = '#aab8ca'; ctx.lineWidth = 1.5; ctx.stroke();
    // electrodes
    var cL = pol > 0 ? C.pos : C.neg, cR = pol > 0 ? C.neg : C.pos;
    ctx.fillStyle = cL; LAB.roundRect(ctx, xL - 12, yt - 8, 12, th + 16, 4); ctx.fill();
    ctx.fillStyle = cR; LAB.roundRect(ctx, xR, yt - 8, 12, th + 16, 4); ctx.fill();
    if (on) {
      LAB.label(ctx, pol > 0 ? '+' : '−', xL - 6, yt + th + 20, { size: 16, weight: 800, color: cL });
      LAB.label(ctx, pol > 0 ? '−' : '+', xR + 6, yt + th + 20, { size: 16, weight: 800, color: cR });
      // field arrows
      for (var fx = xL + 40; fx < xR - 40; fx += 70) for (var fy = 0.25; fy < 1; fy += 0.5) {
        LAB.arrow(ctx, fx - pol * 16, yt + th * fy, pol * 32, 0, 'rgba(0,33,71,.14)', 2);
      }
    }
    // fixed lattice ions in the metal
    if (med === 'metal') for (var lx = xL + 18; lx < xR - 8; lx += 32) for (var ly = 0; ly < 3; ly++) {
      LAB.charge(ctx, lx + (ly & 1) * 16, yt + th * (0.2 + ly * 0.3), 1, 4.5, 0.25);
    }
    // section
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.pos; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xm, yt - 10); ctx.lineTo(xm, yt + th + 10); ctx.stroke(); ctx.restore();
    // particles
    var W = xR - xL - 16, H = th - 16;
    parts.forEach(function (p) {
      LAB.charge(ctx, xL + 8 + p.u * W, yt + 8 + p.v * H, p.sgn, med === 'metal' ? 6.5 : (p.sgn > 0 ? 7 : 8));
    });
    // direction key under the tube
    var ky = yt + th + 46, aw = Math.min(110, w * 0.26);
    if (on) {
      if (med === 'metal') {
        LAB.arrow(ctx, xm - pol * aw / 2, ky, pol * aw, 0, C.pos, 3.5);
        LAB.label(ctx, 'conventional current I', xm, ky + 16, { size: 12, color: C.pos, weight: 700 });
        LAB.arrow(ctx, xm + pol * aw / 2, ky + 40, -pol * aw, 0, C.neg, 3);
        LAB.label(ctx, 'electron flow', xm, ky + 56, { size: 12, color: C.neg, weight: 700 });
      } else {
        var lx2 = w * 0.27, rx2 = w * 0.73;
        LAB.arrow(ctx, lx2 - pol * aw / 2, ky, pol * aw, 0, C.pos, 3);
        LAB.label(ctx, '+ ions', lx2, ky + 16, { size: 12, color: C.pos, weight: 700 });
        LAB.arrow(ctx, rx2 + pol * aw / 2, ky, -pol * aw, 0, C.neg, 3);
        LAB.label(ctx, '− ions', rx2, ky + 16, { size: 12, color: C.neg, weight: 700 });
        LAB.arrow(ctx, xm - pol * aw / 2, ky + 40, pol * aw, 0, C.pos, 3.5);
        LAB.label(ctx, 'conventional current I', xm, ky + 56, { size: 12, color: C.pos, weight: 700 });
      }
    } else LAB.label(ctx, 'no field: random motion only', xm, ky + 10, { size: 12.5, color: C.oxford });
    var qn = ((cnt.pf - cnt.pb) - (cnt.nf - cnt.nb)) * QB, py = Math.min(h - 18, ky + 86);
    if (py > ky + 64) LAB.pill(ctx, 'net charge to the right: ' + fmtQ(qn) + ' in ' + t.toFixed(1) + ' s', xm, py, { size: 12 });
    update();
  }

  LAB.register('dir', {
    init: function () {
      st = LAB.canvas(LAB.$('c-dir'), function (x) { st = x; });
      build();
      LAB.seg('d-med', function (v) { med = v; build(); update(); });
      LAB.$('d-on').addEventListener('change', function (e) { on = e.target.checked; reset(); update(); });
      LAB.$('d-rev').addEventListener('click', function () { pol = -pol; reset(); update(); });
      LAB.$('d-reset').addEventListener('click', function () { reset(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
