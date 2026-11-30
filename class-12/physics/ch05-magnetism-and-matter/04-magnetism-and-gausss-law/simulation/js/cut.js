/* Activity 3: no magnetic monopoles. Cut the magnet in half again and again: every piece is a complete
   magnet with its own N and S ends, so a closed surface can never hold a lone pole and Φ_B stays 0.
   Down at the atomic scale the "magnet" is a crowd of tiny current loops — dipoles, not poles. */
(function () {
  var C = LAB.COLORS, NL = 10;
  var st, s = 1, level = 0, anim = null, key = '', geo = null, lines = [], dA = 1;
  var surf = { x: 0, y: 0, r: 50 }, rcm = 2.5, placed = false, xs = [], dirty = true, best = 0;

  function base() {
    var w = st.w, h = st.h, L = Math.min(w * 0.44, 320, h * 0.6), W = Math.max(24, L * 0.22);
    return { w: w, h: h, L: L, W: W, cx: w / 2, cy: h / 2 + 18, cm: L / 10, gap: Math.max(10, L * 0.05) };
  }
  /** Piece centres and lengths for cut level k, spread out by fraction f of the gap. */
  function pieces(g, k, f) {
    var n = Math.pow(2, Math.min(k, 3)), len = g.L / n, total = g.L + (n - 1) * g.gap * f, out = [];
    for (var i = 0; i < n; i++) out.push(F2.magnet(g.cx - total / 2 + len / 2 + i * (len + g.gap * f), g.cy, len, g.W));
    return out;
  }

  function rebuild() {
    var g = base(), M = Math.max(g.w, g.h) * 1.2;
    var mags = pieces(g, level, 1);
    // same flux per line as the uncut magnet, so line density means the same in every picture
    dA = Math.abs(F2.A([F2.magnet(g.cx, g.cy, g.L, g.W)], g.cx, g.cy - g.W / 2 + 0.3)) / (NL / 2);
    lines = F2.magnetLines(mags, dA, [-M, -M, g.w + M, g.h + M]);
    geo = { g: g, mags: mags };
    dirty = true;
  }

  function geometry() {
    var k = [Math.round(st.w), Math.round(st.h)].join();
    if (k === key) return;
    var old = geo && geo.g;
    key = k;
    rebuild();
    var g = geo.g;
    if (!placed || !old) { surf.x = g.cx + g.L / 2; surf.y = g.cy; placed = true; }
    else { surf.x = g.cx + (surf.x - old.cx) / old.L * g.L; surf.y = g.cy + (surf.y - old.cy) / old.L * g.L; }
    surf.r = rcm * g.cm;
  }

  function update() {
    if (!geo) return;
    if (dirty && !anim) { xs = F2.crossings(lines, surf); dirty = false; }
    var n = geo.mags.length, nOut = xs.filter(function (c) { return c.out; }).length, nIn = xs.length - nOut;
    best = Math.max(best, Math.abs(nOut - nIn));
    LAB.$('k-n').textContent = n;
    LAB.$('k-poles').textContent = n + ' N and ' + n + ' S';
    LAB.$('k-out').textContent = anim ? '…' : nOut + ' out, ' + nIn + ' in';
    LAB.$('k-net').textContent = anim ? '…' : '0';
    LAB.$('k-go').textContent = level >= 4 ? 'Join the pieces again' : level === 3 ? 'Look inside a piece' : 'Cut every piece in half';
    var held = geo.mags.filter(function (m) {
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(function (c) { return Math.hypot(m.x + c[0] * m.L / 2 - surf.x, m.y + c[1] * m.W / 2 - surf.y) < surf.r; });
    }).length;
    LAB.$('k-formula').innerHTML = '<span class="eq">Φ<sub>B</sub> = Σ B·ΔS = 0</span><br>Pieces wholly inside your surface: ' + held +
      '<br>Each piece brings one N <b>and</b> one S, so the "pole count" inside is always balanced.<br>Monopoles found so far: <b>0</b>';
    var x;
    if (level === 0) x = 'One magnet, one N end and one S end. Try to trap just the N end inside your surface — the lines inside the magnet still cross back in. Then press <b>Cut every piece in half</b> to try to separate the poles.';
    else if (level < 3) x = 'You now have <b>' + n + ' complete magnets</b>. Each cut makes a new N end and a new S end on the two cut faces: the poles never separate. Put your surface round any one piece or any one end: lines out = lines in, <b>net flux zero</b>.';
    else if (level === 3) x = 'Eight small magnets, still each with N and S. However small you cut, you get <b>dipoles</b>, never a lone pole. Press <b>Look inside a piece</b> to see why.';
    else x = 'Inside the iron, each atom behaves like a <b>tiny current loop</b> (electrons orbiting and spinning). A current loop is a magnetic <b>dipole</b>: field lines go through it and close on themselves. So there is nothing that could act as a "magnetic charge", and <b>Gauss\'s law for magnetism, Φ<sub>B</sub> = 0</b>, holds for every closed surface.';
    LAB.$('k-explain').innerHTML = x;
  }

  function cut() {
    if (anim) return;
    if (level >= 4) { level = 0; rebuild(); update(); return; }
    if (level === 3) { level = 4; update(); return; }
    anim = { t: 0, from: level };
    level++;
    update();
  }

  function atoms(ctx, x, y, R) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R - 2, 0, Math.PI * 2); ctx.clip();
    var sp = R * 0.42;
    for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
      var ax = x + i * sp * 0.9, ay = y + j * sp * 0.8 + (i % 2 ? sp * 0.4 : 0), rx = sp * 0.13, ry = sp * 0.3;
      ctx.strokeStyle = C.neg; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(ax, ay, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      // current direction (arrowhead at the top of the loop) and the loop's moment m
      ctx.fillStyle = C.neg; ctx.beginPath(); ctx.moveTo(ax - 3, ay - ry - 3); ctx.lineTo(ax + 3, ay - ry); ctx.lineTo(ax - 3, ay - ry + 3); ctx.closePath(); ctx.fill();
      LAB.arrow(ctx, ax - sp * 0.12, ay, sp * 0.38, 0, C.pos, 1.8);
    }
    ctx.restore();
    LAB.pill(ctx, 'atoms: tiny current loops', x, y + R + 4, { size: 11 });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    geometry();
    var g = geo.g, mags = geo.mags;
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 0.7);
      var e = anim.t * anim.t * (3 - 2 * anim.t);
      // old pieces split at their middles; the new gaps open up
      var oldN = Math.pow(2, anim.from), newN = oldN * 2, len = g.L / newN, gOld = g.gap, totalOld = g.L + (oldN - 1) * gOld;
      mags = [];
      for (var i = 0; i < newN; i++) {
        var p = Math.floor(i / 2), half = i % 2, xOld = g.cx - totalOld / 2 + p * (2 * len + gOld) + len / 2 + half * len;
        var totalNew = g.L + (newN - 1) * g.gap, xNew = g.cx - totalNew / 2 + len / 2 + i * (len + g.gap);
        mags.push(F2.magnet(xOld + (xNew - xOld) * e, g.cy, len, g.W));
      }
      if (anim.t >= 1) { anim = null; rebuild(); mags = geo.mags; update(); }
    }
    F2.drawSurface(ctx, surf);
    if (!anim) F2.drawLines(ctx, lines, 'rgba(0,33,71,.55)', 100);
    mags.forEach(function (m) { F2.drawMagnet(ctx, m, 1); });
    if (anim && anim.t < 0.5) {   // the saw cut
      ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 2;
      mags.forEach(function (m, i) { if (i % 2) { ctx.beginPath(); ctx.moveTo(m.x - m.L / 2 - 2, m.y - m.W / 2 - 10); ctx.lineTo(m.x - m.L / 2 - 2, m.y + m.W / 2 + 10); ctx.stroke(); } });
      ctx.restore();
    }
    if (!anim) F2.drawCrossings(ctx, xs);
    if (level >= 4) {
      // magnifier above the magnet if there is room, else below it
      var above = g.cy - g.W / 2 - 64 - 30, below = h - 44 - (g.cy + g.W / 2) - 30, room = Math.max(above, below);
      var R = LAB.clamp(Math.min(w * 0.2, 95, room / 2), 34, 95), ix = w >= 560 ? w - R - 24 : w / 2;
      var iy = above >= below ? 64 + Math.max(R, above / 2) : g.cy + g.W / 2 + 12 + Math.max(R, below / 2);
      var m0 = mags[Math.floor(mags.length / 2)];
      LAB.dashed(ctx, m0.x, m0.y, ix, iy + R, 'rgba(0,33,71,.5)', 1.5);
      ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m0.x, m0.y, 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      atoms(ctx, ix, iy, R);
    }
    LAB.pill(ctx, mags.length + (mags.length === 1 ? ' magnet' : ' magnets') + ' · ' + mags.length + ' N + ' + mags.length + ' S', 14, h - 22, { align: 'left', bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, 'net flux = 0', w - 14, h - 22, { align: 'right', size: 12 });
  }

  LAB.register('cut', {
    init: function () {
      var cv = LAB.$('c-cut');
      st = LAB.canvas(cv, function (x) { st = x; });
      var setR = LAB.range('k-r', function (v) { return v.toFixed(1) + ' cm'; }, function (v) { rcm = v; if (geo) surf.r = v * geo.g.cm; dirty = true; update(); });
      F2.surfaceDrag(cv, function () { return surf; }, function (mode) {
        if (mode === 'rim') { rcm = surf.r / geo.g.cm; LAB.$('k-r').value = rcm.toFixed(1); LAB.$('k-r-out').textContent = rcm.toFixed(1) + ' cm'; }
        dirty = true; update();
      }, function () { return [10, 10, st.w - 10, st.h - 10, 0.5 * geo.g.cm, 7 * geo.g.cm]; });
      LAB.$('k-go').addEventListener('click', cut);
      LAB.$('k-one').addEventListener('click', function () {
        var m = geo.mags[Math.floor(geo.mags.length / 2)];
        surf.x = m.x; surf.y = m.y; setR(LAB.clamp(Math.hypot(m.L, m.W) / 2 / geo.g.cm + 0.4, 0.5, 7)); dirty = true; update();
      });
      LAB.$('k-end').addEventListener('click', function () {
        var m = geo.mags[Math.floor(geo.mags.length / 2)];
        surf.x = m.x + m.L / 2; surf.y = m.y; setR(LAB.clamp(m.W / 2 / geo.g.cm + 0.3, 0.5, 7)); dirty = true; update();
      });
      geometry(); update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
