/* Activity 3: the metre bridge. A uniform 100 cm wire AC (resistance σ per cm) forms two arms of a
   Wheatstone bridge, split by the jockey J into l and 100 − l. A resistance box R and the unknown
   coil S fill the two gaps. At balance R/S = l/(100 − l), so S = R(100 − l)/l. */
(function () {
  var C = LAB.COLORS;
  var COILS = [7.5, 3.6, 12.4, 5.2, 15.0, 8.8];
  var st, s = 1, Rb = 5, l = 25, ci = 0, S = COILS[0], revealed = false, rows = [];
  var SIG = 0.04, G = 30, E = 2, r = 1, I0 = 3e-4;   // wire Ω per cm (4 Ω in all), galvanometer Ω, cell emf V and internal + rheostat Ω
  var sol = null, geo = {}, setL = null, drag = false;

  function lBal() { return 100 * Rb / (Rb + S); }
  function isBal() { return Math.abs(l - lBal()) <= 0.05 + 1e-9; }
  function fs(v) { return (+v.toPrecision(3)) + ' Ω'; }
  function cm(v) { return v.toFixed(1) + ' cm'; }

  function table() {
    var el = LAB.$('m-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Find the balance point, record it, then try other values of R.'; return; }
    var mean = rows.reduce(function (a, w) { return a + w.S; }, 0) / rows.length;
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>R (Ω)</th><th>l (cm)</th><th>100 − l</th><th>S (Ω)</th></tr>' + rows.slice(-5).map(function (w) {
      return '<tr><td>' + w.R + '</td><td>' + w.l.toFixed(1) + '</td><td>' + (100 - w.l).toFixed(1) + '</td><td>' + w.S.toFixed(2) + '</td></tr>';
    }).join('') + '</table>Mean S = <b>' + mean.toFixed(2) + ' Ω</b> from ' + rows.length + ' reading' + (rows.length > 1 ? 's' : '');
  }

  function update() {
    sol = CIR.solve(Rb, S, SIG * l, SIG * (100 - l), G, E, r);
    var bal = isBal(), Sm = Rb * (100 - l) / l, Ig = sol.Ig;
    LAB.$('m-l').textContent = cm(l);
    LAB.$('m-l2').textContent = cm(100 - l);
    LAB.$('m-Ig').textContent = bal ? '≈ 0 (balanced)' : CIR.fmtI(Ig) + (Ig > 0 ? ', B → J' : ', J → B');
    LAB.$('m-Ig').className = bal ? '' : 'pos';
    LAB.$('m-S').textContent = Sm.toFixed(2) + ' Ω';
    LAB.$('m-formula').innerHTML = '<span class="eq">R/S = l/(100 − l)  ⇒  S = R(100 − l)/l</span><br>S = ' + Rb + ' × ' + (100 - l).toFixed(1) + '/' + l.toFixed(1) + ' = <b>' + Sm.toFixed(2) + ' Ω</b>' +
      (bal ? '' : '<br><small>Only true at the balance point.</small>') + (revealed ? '<br>The coil is really <b>S = ' + fs(S) + '</b>' : '');
    var t;
    if (bal) {
      t = '<b>Balanced at l = ' + cm(l) + '.</b> No current flows through G, so <b>R/S = l/(100 − l)</b>: the uniform wire\'s two parts have resistances in the ratio of their lengths. S = R(100 − l)/l = <b>' + Sm.toFixed(2) + ' Ω</b>. ';
      if (l < 20 || l > 80) t += 'The balance point is near one end of the wire, where a small error in l makes a big error in S. Choose R closer to S to bring it nearer the <b>middle</b>.';
      else if (rows.length && rows.every(function (w) { return w.R === Rb; })) t += 'Record it, then change R and balance again: the balance point moves, but S should come out the same.';
      else t += 'Press <b>Record reading</b>.';
    } else {
      t = 'The wire AC is uniform, so the resistance of a length l is proportional to l. The jockey J splits it into AJ and JC, the other two arms of a <b>Wheatstone bridge</b> with R and S. ' +
        (Ig > 0 ? 'Current flows from B to J, so J is at a lower potential than B: slide the jockey <b>towards A</b> (smaller l).' : 'Current flows from J to B, so J is at a higher potential than B: slide the jockey <b>towards C</b> (larger l).');
    }
    if (revealed) t += ' The coil was S = ' + fs(S) + '. Press <b>New coil</b> for another.';
    LAB.$('m-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(72, 56 * s + 16), mx = Math.max(24, 36 * s);
    var xA = mx + 14, xC = w - mx - 14, L = xC - xA, ytop = top + 24;
    var yw = ytop + LAB.clamp((h - top) * 0.48, 120, 280), yb = Math.min(h - 70, yw + 52 + 12 * s);
    var xB = (xA + xC) / 2, gw = Math.min(110, L * 0.22), g1 = xA + L * 0.25, g2 = xA + L * 0.75;
    var xJ = xA + l / 100 * L, gr = LAB.clamp(26 * s, 18, 30), yG = (ytop + yw) / 2 - 6;
    geo = { xA: xA, xC: xC, L: L, yw: yw, xJ: xJ };
    // wooden board
    ctx.fillStyle = 'rgba(0,33,71,.035)'; LAB.roundRect(ctx, xA - 30, ytop - 12, L + 60, yw - ytop + 54, 14); ctx.fill();
    // metre scale under the wire
    var pc = L / 100, minor = pc >= 4 ? 1 : 5, lab = pc >= 4.5 ? 10 : 20;
    ctx.strokeStyle = 'rgba(0,33,71,.55)';
    for (var c = 0; c <= 100; c += minor) {
      var x = xA + c * pc, big = c % 10 === 0;
      ctx.lineWidth = big ? 1.4 : 0.8; ctx.beginPath(); ctx.moveTo(x, yw + 5); ctx.lineTo(x, yw + (big ? 14 : 9)); ctx.stroke();
      if (c % lab === 0) LAB.label(ctx, String(c), x, yw + 24, { size: 10 });
    }
    // the length l, as a filled bar under the wire
    ctx.fillStyle = C.yellow; ctx.fillRect(xA, yw + 2, xJ - xA, 3);
    // copper strips with two gaps
    CIR.wire(ctx, [[xA, yw], [xA, ytop], [g1 - gw / 2, ytop]], C.oxford, 5);
    CIR.wire(ctx, [[g1 + gw / 2, ytop], [g2 - gw / 2, ytop]], C.oxford, 5);
    CIR.wire(ctx, [[g2 + gw / 2, ytop], [xC, ytop], [xC, yw]], C.oxford, 5);
    CIR.resistor(ctx, g1 - gw / 2, ytop, g1 + gw / 2, ytop, { kind: 'variable', len: gw * 0.62, amp: 6 });
    CIR.resistor(ctx, g2 - gw / 2, ytop, g2 + gw / 2, ytop, { kind: 'unknown', len: gw * 0.62, amp: 6 });
    LAB.pill(ctx, 'R = ' + Rb + ' Ω', g1, ytop - 26, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.pill(ctx, revealed ? 'S = ' + fs(S) : 'S = ?', g2, ytop - 26, { bg: '#fff', color: C.pos, size: 11.5 });
    // the resistance wire
    CIR.wire(ctx, [[xA, yw], [xC, yw]], '#8a6d1f', 2.2);
    // cell between A and C, underneath
    CIR.wire(ctx, [[xA, yw], [xA - 12, yw], [xA - 12, yb]]);
    CIR.wire(ctx, [[xC, yw], [xC + 12, yw], [xC + 12, yb]]);
    CIR.cellOnWire(ctx, xA - 12, xC + 12, yb, xB, s);
    LAB.label(ctx, 'cell ' + E + ' V with rheostat', xB, yb + 22, { size: 11, color: C.oxford });
    // galvanometer from B to the jockey
    CIR.wire(ctx, [[xB, ytop], [xB, yG - gr]]);
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(xB, yG + gr); ctx.bezierCurveTo(xB, yG + gr + 30, xJ, yw - 60, xJ, yw - 24); ctx.stroke(); ctx.restore();
    var bal = isBal();
    CIR.galvo(ctx, xB, yG, gr, bal ? 0 : CIR.needle(sol.Ig, I0));
    LAB.label(ctx, bal ? '≈ 0' : CIR.fmtI(sol.Ig), xB + gr + 8, yG, { size: 11.5, weight: 800, align: 'left', color: bal ? '#117a4f' : C.pos });
    // jockey
    ctx.save(); ctx.fillStyle = drag ? C.pos : C.oxford;
    ctx.beginPath(); ctx.moveTo(xJ - 8, yw - 24); ctx.lineTo(xJ + 8, yw - 24); ctx.lineTo(xJ, yw - 1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(xJ, yw - 28, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // terminals and letters
    [[xA, yw], [xC, yw], [xB, ytop]].forEach(function (p) { ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2); ctx.fill(); });
    LAB.label(ctx, 'A', xA - 25, yw - 12, { size: 14, weight: 800, color: C.oxford });
    LAB.label(ctx, 'C', xC + 25, yw - 12, { size: 14, weight: 800, color: C.oxford });
    LAB.label(ctx, 'B', xB - 12, ytop - 13, { size: 14, weight: 800, color: C.oxford });
    LAB.label(ctx, 'J', xJ + (xJ > xB ? -18 : 18), yw - 30, { size: 14, weight: 800, color: C.oxford });
    // lengths
    var yl = Math.min(h - 18, yb + 48);
    LAB.pill(ctx, 'l = ' + cm(l), xB - 10, yl, { align: 'right', size: 12, bg: bal ? C.oxford : '#fff', color: bal ? '#fff' : C.oxford });
    LAB.pill(ctx, '100 − l = ' + cm(100 - l), xB + 10, yl, { align: 'left', size: 12, bg: '#fff', color: C.oxford });
  }

  function setJockey(v) {
    l = Math.round(LAB.clamp(v, 1, 99) * 10) / 10;
    if (setL) setL(l); else update();
  }

  LAB.register('metre', {
    init: function () {
      var canvas = LAB.$('c-metre');
      st = LAB.canvas(canvas, function (x) { st = x; });
      function near(p) { return geo.L && Math.abs(p.y - geo.yw) < 46 && p.x > geo.xA - 20 && p.x < geo.xC + 20; }
      LAB.drag(canvas, {
        hover: near,
        down: function (p) { if (!near(p)) return false; drag = true; setJockey((p.x - geo.xA) / geo.L * 100); },
        move: function (p) { setJockey((p.x - geo.xA) / geo.L * 100); },
        up: function () { drag = false; },
      });
      LAB.range('m-R', function (v) { return v + ' Ω'; }, function (v) { Rb = v; update(); });
      setL = LAB.range('m-l', cm, function (v) { l = Math.round(v * 10) / 10; update(); });
      LAB.$('m-left').addEventListener('click', function () { setJockey(l - 0.1); });
      LAB.$('m-right').addEventListener('click', function () { setJockey(l + 0.1); });
      LAB.$('m-rec').addEventListener('click', function () { rows.push({ R: Rb, l: l, S: Rb * (100 - l) / l }); table(); update(); });
      LAB.$('m-reveal').addEventListener('click', function () { revealed = true; update(); });
      LAB.$('m-new').addEventListener('click', function () {
        var n = ci;
        while (n === ci) n = Math.floor(Math.random() * COILS.length);
        ci = n; S = COILS[ci]; revealed = false; rows = []; table(); update();
      });
      LAB.$('m-clear').addEventListener('click', function () { rows = []; table(); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
