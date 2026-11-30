/* Activity 2: a battery-and-bulb tester. Good conductors light the bulb fully, poor conductors dimly,
   insulators not at all. Electrons drift round the circuit at a speed that follows the current. */
(function () {
  var MATS = [
    { id: 'cu', name: 'Copper wire', kind: 'good', i: 1, color: '#c8743a', why: 'Copper has about 10<sup>29</sup> free electrons in every cubic metre. They drift easily, so a large current flows and the bulb glows brightly. That is why wires are made of copper.' },
    { id: 'al', name: 'Aluminium foil', kind: 'good', i: 0.95, color: '#c7ced8', why: 'Aluminium is a metal, so it has a huge number of free electrons. It conducts almost as well as copper.' },
    { id: 'fe', name: 'Iron nail', kind: 'good', i: 0.82, color: '#7d8693', why: 'Iron is a metal with free electrons. It conducts well, though not quite as well as copper.' },
    { id: 'gr', name: 'Graphite (pencil lead)', kind: 'good', i: 0.6, color: '#3c3f45', why: 'Graphite is a non-metal that still conducts: each carbon atom has one electron free to move along its layers.' },
    { id: 'salt', name: 'Salt water', kind: 'poor', i: 0.3, color: '#9fd3ff', why: 'Salt splits into Na⁺ and Cl⁻ ions in water. The moving ions carry charge, so a small current flows and the bulb glows dimly.' },
    { id: 'body', name: 'Human body (damp skin)', kind: 'poor', i: 0.12, color: '#e7b597', why: 'Your body is mostly salty water, so it conducts a little. This is why you can get a shock, and why charge leaks from a metal rod you hold.' },
    { id: 'dw', name: 'Distilled water', kind: 'insulator', i: 0.01, color: '#d9efff', why: 'Pure water has almost no ions, so it barely conducts. Tap water conducts because of dissolved salts.' },
    { id: 'wood', name: 'Dry wood', kind: 'insulator', i: 0, color: '#b9874f', why: 'In dry wood the electrons are held tightly by their atoms. There are no free charges to carry a current.' },
    { id: 'glass', name: 'Glass rod', kind: 'insulator', i: 0, color: '#cfe8ef', why: 'Glass is an insulator: no free electrons. You can charge it by rubbing and the charge stays put.' },
    { id: 'rubber', name: 'Rubber band', kind: 'insulator', i: 0, color: '#d24a3a', why: 'Rubber is a very good insulator, which is why electricians wear rubber gloves.' },
    { id: 'plastic', name: 'Plastic ruler', kind: 'insulator', i: 0, color: '#6fb3e8', why: 'Plastics hold their electrons tightly, so no current flows. Wires are wrapped in plastic for safety.' },
  ];
  var KIND = { good: 'Good conductor', poor: 'Poor conductor', insulator: 'Insulator' };
  var st, cur = MATS[0], seen = {}, flow = 0, glow = 0;

  function choose(id) {
    cur = MATS.filter(function (m) { return m.id === id; })[0];
    seen[cur.id] = cur.kind;
    LAB.$('t-mat').value = id;
    var b = LAB.$('t-bulb'); b.textContent = cur.i > 0.5 ? 'Bright' : cur.i > 0.05 ? 'Dim' : 'Off';
    LAB.$('t-i').textContent = cur.i > 0.05 ? (cur.i * 0.3).toFixed(2) + ' A' : cur.i > 0 ? 'tiny (μA)' : '0';
    var k = LAB.$('t-kind'); k.textContent = KIND[cur.kind]; k.className = cur.kind === 'insulator' ? 'neg' : 'pos';
    LAB.$('t-explain').innerHTML = cur.why;
    var groups = { good: [], poor: [], insulator: [] };
    MATS.forEach(function (m) { if (seen[m.id]) groups[m.kind].push(m.name); });
    LAB.$('t-sorted').innerHTML = Object.keys(groups).map(function (g) {
      return '<p style="margin:4px 0"><span class="tag ' + (g === 'insulator' ? 'neg' : g === 'good' ? 'pos' : '') + '">' + KIND[g] + '</span> ' + (groups[g].join(', ') || '<i>none yet</i>') + '</p>';
    }).join('');
  }

  function frame(dt) {
    var ctx = st.ctx, s = LAB.scale(st), w = st.w, h = st.h;
    ctx.clearRect(0, 0, w, h);
    flow += dt * cur.i * 90 * s;
    glow += (cur.i - glow) * Math.min(1, dt * 4);
    // circuit rectangle
    var L = w * 0.16, Rr = w * 0.84, T = h * 0.24, B = h * 0.78;
    var gapL = w * 0.5 - 80 * s, gapR = w * 0.5 + 80 * s;
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(gapL, B); ctx.lineTo(L, B); ctx.lineTo(L, T); ctx.lineTo(Rr, T); ctx.lineTo(Rr, B); ctx.lineTo(gapR, B); ctx.stroke();
    // battery on the left side
    var by = (T + B) / 2;
    ctx.fillStyle = '#fff'; ctx.fillRect(L - 30 * s, by - 34 * s, 60 * s, 68 * s);
    ctx.fillStyle = '#002147';
    ctx.fillRect(L - 26 * s, by - 10 * s, 52 * s, 5); ctx.fillRect(L - 14 * s, by + 6 * s, 28 * s, 5);
    LAB.label(ctx, 'battery', L + 40 * s, by, { align: 'left', size: 12 });
    // bulb at the top
    var bx = w / 2, byb = T;
    if (glow > 0.02) {
      var rg = ctx.createRadialGradient(bx, byb - 8, 4, bx, byb - 8, 90 * s * glow + 20);
      rg.addColorStop(0, 'rgba(255,214,70,' + (0.9 * glow) + ')'); rg.addColorStop(1, 'rgba(255,214,70,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, byb - 8, 90 * s * glow + 20, 0, 7); ctx.fill();
    }
    ctx.fillStyle = glow > 0.02 ? 'rgb(255,' + Math.round(240 - 40 * glow) + ',' + Math.round(180 - 150 * glow) + ')' : '#f2f5f9';
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, byb - 14 * s, 22 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9aa5b5'; ctx.fillRect(bx - 10 * s, byb + 6 * s, 20 * s, 10 * s);
    LAB.label(ctx, 'bulb', bx, byb - 50 * s, { size: 12 });
    // clips and sample
    ctx.fillStyle = '#56677f';
    ctx.fillRect(gapL - 8, B - 10, 16, 20); ctx.fillRect(gapR - 8, B - 10, 16, 20);
    ctx.fillStyle = cur.color; LAB.roundRect(ctx, gapL + 4, B - 9 * s, gapR - gapL - 8, 18 * s, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1; ctx.stroke();
    LAB.pill(ctx, cur.name, w / 2, B + 30 * s, { bg: '#fff', color: '#002147', size: 12.5 });
    // electrons drift around the loop (they move from − to + terminal, opposite to conventional current)
    var pts = [[gapR, B], [Rr, B], [Rr, T], [L, T], [L, B], [gapL, B]];
    var segs = [], total = 0;
    for (var i = 0; i < pts.length - 1; i++) { var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(d); total += d; }
    var n = 26, spacing = total / n;
    for (var j = 0; j < n; j++) {
      var dist = (j * spacing + flow) % total, si = 0;
      while (dist > segs[si] && si < segs.length - 1) { dist -= segs[si]; si++; }
      var f = dist / segs[si], x = pts[si][0] + (pts[si + 1][0] - pts[si][0]) * f, y = pts[si][1] + (pts[si + 1][1] - pts[si][1]) * f;
      if (Math.abs(x - L) < 32 * s && Math.abs(y - by) < 36 * s) continue; // hide inside the battery box
      LAB.charge(ctx, x, y, -1, 5, cur.i > 0.01 ? 1 : 0.45);
    }
    if (cur.kind === 'poor' || cur.id === 'salt') {
      for (var k = 0; k < 5; k++) {
        var xx = gapL + 14 + ((k * 31 + flow * 0.6) % (gapR - gapL - 28));
        LAB.charge(ctx, xx, B - 2, k % 2 ? 1 : -1, 4, 0.9);
      }
    }
    LAB.label(ctx, cur.i > 0.01 ? 'electrons drift round the circuit' : 'no free charges: the current stops at the sample', w / 2, h - 16, { size: 12, color: '#002147' });
  }

  LAB.register('tester', {
    init: function () {
      var sel = LAB.$('t-mat');
      sel.innerHTML = MATS.map(function (m) { return '<option value="' + m.id + '">' + m.name + '</option>'; }).join('');
      sel.addEventListener('change', function () { choose(sel.value); });
      LAB.$('t-next').addEventListener('click', function () {
        var i = MATS.indexOf(cur); choose(MATS[(i + 1) % MATS.length].id);
      });
      st = LAB.canvas(LAB.$('c-tester'), function (s) { st = s; });
      choose('cu');
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
