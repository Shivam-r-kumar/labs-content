/* Activity 1: charge given to a conductor spreads over its outer surface (crowding at sharp ends);
   charge given to an insulator stays where it was put. */
(function () {
  var st, mat = 'metal', shape = 'sphere', tool = 'charge';
  var charges = [];      // { x, y, tx, ty, a (boundary angle), gone }
  var leaving = [];      // charges flowing away through a finger
  var sea = [];          // free electrons drifting inside the metal
  var finger = null, fingerT = 0;
  var cx, cy, R, ring = []; // boundary samples { a, x, y, s (arc length), k (curvature) }

  function radius(a) {
    if (shape === 'sphere') return R;
    // smooth body with a pointed end on the right
    return R * (0.82 + 0.62 * Math.exp(-(a * a) / 0.16));
  }
  function geom() {
    var s = LAB.scale(st);
    R = 92 * s; cx = st.w / 2; cy = st.h * 0.42;
    if (shape === 'pear') cx -= R * 0.3;
    ring = [];
    var N = 360, len = 0;
    for (var i = 0; i < N; i++) {
      var a = -Math.PI + (i / N) * Math.PI * 2, r = radius(a);
      ring.push({ a: a, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    for (i = 0; i < N; i++) {
      var p = ring[i], q = ring[(i + 1) % N], o = ring[(i + N - 1) % N];
      var d1 = Math.atan2(p.y - o.y, p.x - o.x), d2 = Math.atan2(q.y - p.y, q.x - p.x), dd = d2 - d1;
      while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI;
      var seg = Math.hypot(q.x - p.x, q.y - p.y);
      p.k = Math.abs(dd) / Math.max(seg, 0.01); p.s = len; len += seg;
    }
    sea = [];
    for (i = 0; i < 26; i++) { var aa = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 0.8; sea.push({ a: aa, r: rr, v: (Math.random() - 0.5) * 2 }); }
  }
  function boundaryAt(a) { var r = radius(a) - 9; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; }

  /** Conductor: targets spread over the surface with density growing with curvature. */
  function relayout() {
    if (mat !== 'metal' || charges.length === 0) return;
    var w = ring.map(function (p) { return Math.pow(p.k * R + 0.15, 1.6); });
    var total = w.reduce(function (a, b) { return a + b; }, 0), n = charges.length, targets = [], acc = 0, j = 0;
    var off = (charges[0] ? 0.5 : 0);
    for (var i = 0; i < ring.length && j < n; i++) {
      acc += w[i];
      while (j < n && acc >= ((j + off) / n) * total) { targets.push(ring[i].a); j++; }
    }
    while (targets.length < n) targets.push(ring[ring.length - 1].a);
    charges.sort(function (p, q) { return p.a - q.a; });
    // rotate assignment so charges move as little as possible
    var best = 0, bestCost = Infinity;
    for (var r = 0; r < n; r++) {
      var cost = 0;
      for (i = 0; i < n; i++) { var d = Math.abs(charges[i].a - targets[(i + r) % n]); cost += Math.min(d, 2 * Math.PI - d); }
      if (cost < bestCost) { bestCost = cost; best = r; }
    }
    charges.forEach(function (c, i) { var a = targets[(i + best) % n], p = boundaryAt(a); c.ta = a; c.tx = p.x; c.ty = p.y; });
  }

  function addCharge(a) {
    for (var i = 0; i < 4; i++) {
      var aa = a + (i - 1.5) * 0.09, p = boundaryAt(aa);
      charges.push({ x: p.x, y: p.y, tx: p.x, ty: p.y, a: aa, ta: aa });
    }
    relayout(); update();
  }
  function touchFinger(a) {
    var p = boundaryAt(a);
    finger = { a: a, x: cx + Math.cos(a) * (radius(a) + 46), y: cy + Math.sin(a) * (radius(a) + 46) }; fingerT = 1.6;
    if (mat === 'metal') {
      leaving = leaving.concat(charges.map(function (c) { return { x: c.x, y: c.y, t: 0 }; }));
      charges = [];
    } else {
      var keep = [];
      charges.forEach(function (c) {
        if (Math.hypot(c.x - p.x, c.y - p.y) < 34 * LAB.scale(st)) leaving.push({ x: c.x, y: c.y, t: 0 }); else keep.push(c);
      });
      charges = keep;
    }
    update();
  }

  function update() {
    var n = charges.length / 4;
    var q = LAB.$('sp-q'); q.textContent = n ? '+' + n + ' units' : '0'; q.className = n ? 'pos' : '';
    var where = !charges.length ? 'No charge' : mat === 'metal' ? (shape === 'pear' ? 'Outer surface, most at the tip' : 'Spread evenly over the outer surface') : 'Only where it was touched';
    LAB.$('sp-where').textContent = where;
    var t;
    if (mat === 'metal') {
      t = 'A metal is a <b>conductor</b>: some of its electrons are free to move through it. Charge put on any spot pushes on these free charges and they rearrange in a moment, so the extra charge <b>spreads over the whole outer surface</b> and none stays inside.';
      if (shape === 'pear') t += ' On the pointed body it crowds at the <b>sharp end</b>, where the surface curves most. That is why lightning conductors are pointed.';
      if (tool === 'finger') t += ' Touching it with your finger connects it to the earth through your body, so <b>all</b> of the charge leaves at once.';
    } else {
      t = 'Plastic is an <b>insulator</b>: its electrons are held tightly by their atoms and cannot move through it. Charge put on it <b>stays where it was put</b>.';
      if (tool === 'finger') t += ' Touching it with your finger only removes the charge right under your finger. The rest cannot flow to you.';
      else t += ' Tap different spots: each patch of charge stays put.';
    }
    LAB.$('sp-explain').innerHTML = t;
    LAB.$('sp-hint').textContent = tool === 'charge' ? 'Tap the body to touch it with a charged rod' : 'Tap the body to touch it with your finger';
  }

  function frame(dt) {
    var ctx = st.ctx, s = LAB.scale(st);
    ctx.clearRect(0, 0, st.w, st.h);
    // insulating stand
    var base = cy + radius(Math.PI / 2);
    ctx.fillStyle = '#3b4658'; LAB.roundRect(ctx, cx - 7, base - 4, 14, st.h * 0.82 - base, 4); ctx.fill();
    ctx.fillStyle = '#002147'; LAB.roundRect(ctx, cx - 70 * s, st.h * 0.82, 140 * s, 12, 6); ctx.fill();
    LAB.label(ctx, 'insulating stand', cx + 16, (base + st.h * 0.82) / 2, { align: 'left', size: 12 });
    // body
    ctx.beginPath();
    ring.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.closePath();
    var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.3);
    if (mat === 'metal') { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c9d1dc'); g.addColorStop(1, '#8792a3'); }
    else { g.addColorStop(0, '#fff8df'); g.addColorStop(0.6, '#f6dc8c'); g.addColorStop(1, '#d9b24c'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = mat === 'metal' ? '#5d6878' : '#b48a1f'; ctx.lineWidth = 2; ctx.stroke();
    // inside: free electrons (metal) or bound molecules (plastic)
    ctx.save(); ctx.clip();
    sea.forEach(function (e) {
      var a = e.a + (mat === 'metal' ? e.v * performance.now() / 1600 : 0);
      var r = radius(a) * e.r, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (mat === 'metal') { ctx.fillStyle = 'rgba(31,116,214,.35)'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(140,100,20,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(31,116,214,.4)'; ctx.beginPath(); ctx.arc(x + 5, y, 2, 0, 7); ctx.fill(); }
    });
    ctx.restore();
    LAB.label(ctx, mat === 'metal' ? 'metal: free electrons roam inside' : 'plastic: electrons bound to atoms', cx, cy - radius(-Math.PI / 2) - 22, { size: 12.5, color: '#002147' });
    // charges glide to their targets
    var k = Math.min(1, dt * 5);
    charges.forEach(function (c) { c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.a += (c.ta - c.a) * k; LAB.charge(ctx, c.x, c.y, 1, 6.5 * Math.max(0.8, s)); });
    // finger and charge leaving through it
    if (finger && fingerT > 0) {
      fingerT -= dt;
      ctx.save(); ctx.globalAlpha = Math.min(1, fingerT * 2);
      ctx.strokeStyle = '#e0a98a'; ctx.lineWidth = 18 * s; ctx.lineCap = 'round';
      var fa = finger.a, fx = finger.x + Math.cos(fa) * 60, fy = finger.y + Math.sin(fa) * 60;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(cx + Math.cos(fa) * (radius(fa) + 6), cy + Math.sin(fa) * (radius(fa) + 6)); ctx.stroke();
      ctx.restore();
    }
    leaving = leaving.filter(function (c) {
      c.t += dt * 1.4;
      var tx = finger ? finger.x + Math.cos(finger.a) * 80 : c.x, ty = finger ? finger.y + Math.sin(finger.a) * 80 : c.y;
      var x = c.x + (tx - c.x) * Math.min(1, c.t), y = c.y + (ty - c.y) * Math.min(1, c.t);
      LAB.charge(ctx, x, y, 1, 6 * s, Math.max(0, 1 - c.t * 0.8));
      return c.t < 1.25;
    });
  }

  function angleAt(p) { return Math.atan2(p.y - cy, p.x - cx); }
  function onBody(p) { var a = angleAt(p); return Math.hypot(p.x - cx, p.y - cy) < radius(a) + 22; }

  LAB.register('spread', {
    init: function () {
      var canvas = LAB.$('c-spread');
      st = LAB.canvas(canvas, function (s) { st = s; geom(); charges.forEach(function (c) { var p = boundaryAt(c.a); c.x = c.tx = p.x; c.y = c.ty = p.y; c.ta = c.a; }); relayout(); });
      LAB.drag(canvas, {
        hover: onBody,
        down: function (p) {
          if (!onBody(p)) return false;
          if (tool === 'charge') addCharge(angleAt(p)); else touchFinger(angleAt(p));
          return false;
        },
      });
      LAB.seg('sp-mat', function (v) { mat = v; relayout(); update(); });
      LAB.seg('sp-shape', function (v) { shape = v; geom(); charges.forEach(function (c) { var p = boundaryAt(c.a); c.tx = p.x; c.ty = p.y; c.ta = c.a; }); relayout(); update(); });
      LAB.seg('sp-tool', function (v) { tool = v; update(); });
      LAB.$('sp-reset').addEventListener('click', function () { charges = []; leaving = []; update(); });
      addCharge(-Math.PI / 2);
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
