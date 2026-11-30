/* Activity 2: electric dipole vs bar magnet. Outside, the two field patterns look alike.
   Electric lines START on +q and END on −q, so a surface round one charge has net flux q/ε₀.
   Magnetic lines never start or end: they close through the magnet, so the net flux is always 0. */
(function () {
  var C = LAB.COLORS, NL = 10, Q = 2e-9;
  var st, s = 1, kind = 'electric', key = '', geo = null, rows = [];
  var surf = { x: 0, y: 0, r: 50 }, rcm = 3, placed = false, xs = [], dirty = true;

  function geometry() {
    var w = st.w, h = st.h, k = [Math.round(w), Math.round(h)].join();
    if (k === key) return;
    key = k;
    var L = Math.min(w * 0.46, 340, h * 0.62), W = Math.max(24, L * 0.22), cx = w / 2, cy = h / 2 + 18, M = Math.max(w, h) * 1.2;
    var old = geo, mag = F2.magnet(cx, cy, L, W), b = [-M, -M, w + M, h + M];
    var dA = Math.abs(F2.A([mag], cx, cy - W / 2 + 0.3)) / (NL / 2);
    var qs = [{ x: cx + L * 0.4, y: cy, q: 1 }, { x: cx - L * 0.4, y: cy, q: -1 }];
    geo = { L: L, W: W, cx: cx, cy: cy, cm: L / 10, mag: mag, qs: qs, mLines: F2.magnetLines([mag], dA, b), eLines: F2.chargeLines(qs, NL, b, 12) };
    if (!placed || !old) { surf.x = qs[0].x; surf.y = cy; placed = true; }
    else { surf.x = cx + (surf.x - old.cx) / old.L * L; surf.y = cy + (surf.y - old.cy) / old.L * L; }
    surf.r = rcm * geo.cm;
    dirty = true;
  }

  function inside(p) { return Math.hypot(p.x - surf.x, p.y - surf.y) < surf.r; }
  function state() {
    var nOut = xs.filter(function (c) { return c.out; }).length, nIn = xs.length - nOut;
    var pIn = inside(geo.qs[0]), mIn = inside(geo.qs[1]);
    var enc = pIn && mIn ? 'both' : pIn ? 'right' : mIn ? 'left' : 'none';
    var qenc = (pIn ? Q : 0) - (mIn ? Q : 0);
    return { nOut: nOut, nIn: nIn, enc: enc, qenc: qenc };
  }
  function encName(e) {
    if (kind === 'electric') return { both: '+q and −q', right: '+q only', left: '−q only', none: 'no charge' }[e];
    return { both: 'both ends', right: 'the N end only', left: 'the S end only', none: 'no pole' }[e];
  }
  function fluxText(t) {
    if (kind === 'magnetic') return '0';
    return t.qenc === 0 ? '0' : (t.qenc > 0 ? '+' : '−') + (Math.abs(t.qenc) / LAB.EPS0).toFixed(0) + ' N m² C<sup>−1</sup>';
  }

  function update() {
    if (!geo) return;
    if (dirty) { xs = F2.crossings(kind === 'electric' ? geo.eLines : geo.mLines, surf); dirty = false; }
    var t = state();
    LAB.$('c-out').textContent = t.nOut;
    LAB.$('c-in').textContent = t.nIn;
    LAB.$('c-enc').textContent = encName(t.enc);
    LAB.$('c-flux-lbl').innerHTML = kind === 'electric' ? 'Net electric flux Φ<sub>E</sub>' : 'Net magnetic flux Φ<sub>B</sub>';
    LAB.$('c-flux').innerHTML = fluxText(t);
    var f;
    if (kind === 'electric') f = '<span class="eq">Φ<sub>E</sub> = q<sub>enclosed</sub> / ε<sub>0</sub></span>' + (t.qenc ? '<br>= (' + (t.qenc > 0 ? '+' : '−') + '2 × 10<sup>−9</sup> C) / (8.854 × 10<sup>−12</sup> C² N<sup>−1</sup> m<sup>−2</sup>)<br>= <b>' + fluxText(t) + '</b>' : ' = <b>0</b> (no net charge inside)');
    else f = '<span class="eq">Φ<sub>B</sub> = Σ B·ΔS = 0</span><br>always: there is no "magnetic charge" to put inside';
    if (rows.length) f += '<table><tr><th>Field</th><th>Inside</th><th>Out</th><th>In</th><th>Net flux</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + r.k + '</td><td>' + r.e + '</td><td>' + r.o + '</td><td>' + r.i + '</td><td>' + r.f + '</td></tr>';
    }).join('') + '</table>';
    LAB.$('c-formula').innerHTML = f;
    var x;
    if (kind === 'electric') {
      if (t.enc === 'right') x = 'All ' + t.nOut + ' lines <b>start</b> on +q inside your surface and leave it; none come back in. There is a real source of field inside, so the net flux is q/ε<sub>0</sub>, not zero (Gauss\'s law of electrostatics). Now switch to the <b>bar magnet</b> with the surface in the same place.';
      else if (t.enc === 'left') x = 'Lines <b>end</b> on −q inside your surface, so ' + t.nIn + ' go in and none come out: the net flux is −q/ε<sub>0</sub>. An electric charge is a place where field lines begin or end.';
      else if (t.enc === 'both') x = 'Both charges are inside: every line that leaves +q ends on −q (or comes back from far away), so out = in and the net flux is zero, because the <b>total charge inside is zero</b>.';
      else x = 'No charge inside: lines that enter also leave, so the net flux is zero.';
    } else {
      if (t.enc === 'right' || t.enc === 'left') x = 'Same place, same outside pattern — but now the lines do not start at the N end. They run on <b>inside the magnet</b> and close on themselves, so ' + t.nOut + ' leave and ' + t.nIn + ' enter: net flux <b>zero</b>. A pole is not a "magnetic charge".';
      else x = 'Magnetic field lines are <b>closed loops</b>. Whatever the surface holds, every line that goes out comes back in: Φ<sub>B</sub> = 0. There is no magnetic equivalent of q/ε<sub>0</sub>, because isolated magnetic poles (monopoles) have never been found.';
    }
    LAB.$('c-explain').innerHTML = x;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    geometry();
    if (dirty) update();
    F2.drawSurface(ctx, surf);
    if (kind === 'electric') {
      F2.drawLines(ctx, geo.eLines, 'rgba(0,33,71,.55)', 110);
      LAB.chargeBall(ctx, geo.qs[0].x, geo.qs[0].y, 1, 15, '+q');
      LAB.chargeBall(ctx, geo.qs[1].x, geo.qs[1].y, -1, 15, '−q');
    } else {
      F2.drawLines(ctx, geo.mLines, 'rgba(0,33,71,.55)', 110);
      F2.drawMagnet(ctx, geo.mag, 0.32);
      var m = geo.mag;
      F2.drawLines(ctx, geo.mLines.map(function (ln) { return { pts: ln.pts.filter(function (p) { return Math.abs(p[0] - m.x) < m.L / 2 && Math.abs(p[1] - m.y) < m.W / 2; }) }; }).filter(function (ln) { return ln.pts.length > 1; }), 'rgba(0,33,71,.75)', 90);
    }
    F2.drawCrossings(ctx, xs);
    var t = state();
    LAB.pill(ctx, 'out ' + t.nOut + ' · in ' + t.nIn, 14, h - 22, { align: 'left', bg: '#fff', color: C.oxford, size: 12 });
    LAB.pill(ctx, kind === 'electric' ? 'electric flux = ' + (t.qenc === 0 ? '0' : (t.qenc > 0 ? '+' : '−') + 'q/ε₀') : 'magnetic flux = 0', w - 14, h - 22, { align: 'right', size: 12 });
  }

  LAB.register('compare', {
    init: function () {
      var cv = LAB.$('c-compare');
      st = LAB.canvas(cv, function (x) { st = x; });
      var setR = LAB.range('c-r', function (v) { return v.toFixed(1) + ' cm'; }, function (v) { rcm = v; if (geo) surf.r = v * geo.cm; dirty = true; update(); });
      F2.surfaceDrag(cv, function () { return surf; }, function (mode) {
        if (mode === 'rim') { rcm = surf.r / geo.cm; LAB.$('c-r').value = rcm.toFixed(1); LAB.$('c-r-out').textContent = rcm.toFixed(1) + ' cm'; }
        dirty = true; update();
      }, function () { return [10, 10, st.w - 10, st.h - 10, 1 * geo.cm, 7 * geo.cm]; });
      LAB.seg('c-kind', function (v) { kind = v; dirty = true; update(); });
      LAB.$('c-rec').addEventListener('click', function () {
        var t = state();
        rows.push({ k: kind === 'electric' ? 'E' : 'B', e: encName(t.enc), o: t.nOut, i: t.nIn, f: kind === 'electric' ? (t.qenc === 0 ? '0' : (t.qenc > 0 ? '+' : '−') + 'q/ε₀') : '0' });
        update();
      });
      LAB.$('c-clear').addEventListener('click', function () { rows = []; update(); });
      LAB.$('c-pre').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.dataset.v;
          if (v === 'right') { surf.x = geo.qs[0].x; surf.y = geo.cy; setR(2.5); }
          else if (v === 'left') { surf.x = geo.qs[1].x; surf.y = geo.cy; setR(2.5); }
          else { surf.x = geo.cx; surf.y = geo.cy; setR(6.5); }
          dirty = true; update();
        });
      });
      geometry(); update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
