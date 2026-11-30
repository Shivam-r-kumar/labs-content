/* Activity 1: charging two touching spheres by induction. Rod near → free electrons shift between
   the spheres; separate them → each keeps its share; take the rod away → charges spread out. */
(function () {
  var st, s = 1, rodSign = 1, rodX = 0, rodTarget = null, sepX = 0, sepTarget = 0;
  var locked = null;   // number of induced units frozen when the spheres were separated
  var R, ax, ay;

  function geom() { s = LAB.scale(st); R = 62 * s; ax = st.w * 0.5; ay = st.h * 0.48; if (!rodX) rodX = farX(); }
  /** Furthest-left rod position that still keeps over half the rod on screen (phones). */
  function farX() { return Math.max(st.w * 0.08, 190 * s * 0.6); }
  function bx() { return ax + 2 * R + sepX; }
  function gap() { return Math.max(0, ax - R - rodX); }           // rod tip to sphere A surface
  function induced() {
    var range = Math.min(170 * s, (ax - R - farX() - 12) * 0.85); // fits the room the screen leaves
    return Math.round(5 * LAB.clamp(1 - (gap() - 12) / range, 0, 1));
  }
  function separated() { return sepX > 4; }

  function state() {
    var n = locked !== null ? locked : (separated() ? 0 : induced());
    var nearRod = induced();
    // A holds the opposite sign to the rod, B the same sign
    return { qa: -rodSign * n, qb: rodSign * n, n: n, near: nearRod > 0 };
  }

  function update() {
    var S = state(), step;
    if (locked === null) step = S.near ? 1 : 0;
    else step = S.near ? 2 : 3;
    LAB.steps('p-steps', step);
    [['p-qa', S.qa], ['p-qb', S.qb], ['p-qt', S.qa + S.qb]].forEach(function (r) {
      var el = LAB.$(r[0]); el.textContent = LAB.fmtE(r[1], ' units'); el.className = LAB.signClass(r[1]);
    });
    var rodName = rodSign > 0 ? 'positive glass rod' : 'negative ebonite rod';
    var t;
    if (locked === null && !S.near) t = 'The two metal spheres touch, so together they act as one conductor. Each is neutral: equal numbers of protons and electrons. Drag the ' + rodName + ' close to sphere A, but do not let it touch.';
    else if (locked === null) t = rodSign > 0
      ? 'The positive rod <b>attracts free electrons</b>, so they gather on the near side of A. The far side of B is left short of electrons, so it is <b>positive</b>. No charge has been added: it has only moved. Take the rod away now and everything goes back to neutral. Instead, separate the spheres while the rod is still near.'
      : 'The negative rod <b>repels free electrons</b>, pushing them to the far side of B, which becomes <b>negative</b>. The near side of A is left short of electrons, so it is <b>positive</b>. No charge has been added: it has only moved. Separate the spheres while the rod is still near.';
    else if (locked === 0) t = 'The spheres were pulled apart while the rod was far away, so there was no charge separation to trap. Both stay neutral. Reset and bring the rod close first.';
    else if (S.near) t = 'The spheres are apart, so electrons can no longer flow between them. A and B now carry <b>equal and opposite</b> charges. The charge on A is still held on the side facing the rod. Now take the rod away.';
    else t = 'With the rod gone, the charge on each sphere <b>spreads evenly</b> over its surface. A is ' + (rodSign > 0 ? '<b class="neg">negative</b>' : '<b>positive</b>') + ' and B is ' + (rodSign > 0 ? '<b>positive</b>' : '<b class="neg">negative</b>') + '. The rod never touched them and lost none of its own charge. This is <b>charging by induction</b>, and the total is still zero.';
    LAB.$('p-explain').innerHTML = t;
  }

  function sphere(ctx, x, y, q, faceLeft) {
    var g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#c9d1dc'); g.addColorStop(1, '#8792a3');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d6878'; ctx.lineWidth = 1.5; ctx.stroke();
    // stand
    ctx.fillStyle = '#3b4658'; ctx.fillRect(x - 5, y + R, 10, st.h * 0.86 - y - R);
    ctx.fillStyle = '#002147'; LAB.roundRect(ctx, x - 40 * s, st.h * 0.86, 80 * s, 10, 5); ctx.fill();
    var n = Math.abs(q); if (!n) return;
    var sign = q > 0 ? 1 : -1;
    for (var i = 0; i < n; i++) {
      // gathered on one side (faceLeft: -1 left, 1 right) or spread evenly (0)
      var a = faceLeft === 0 ? (i / n) * Math.PI * 2 - Math.PI / 2 : (faceLeft < 0 ? Math.PI : 0) + (i - (n - 1) / 2) * 0.32;
      LAB.charge(ctx, x + Math.cos(a) * (R - 11), y + Math.sin(a) * (R - 11), sign, 7 * Math.max(0.8, s));
    }
  }

  function frame(dt) {
    var ctx = st.ctx;
    ctx.clearRect(0, 0, st.w, st.h);
    sepX += (sepTarget - sepX) * Math.min(1, dt * 4);
    if (rodTarget !== null) { rodX += (rodTarget - rodX) * Math.min(1, dt * 4); if (Math.abs(rodTarget - rodX) < 1) rodTarget = null; update(); }
    var S = state(), near = S.near;
    var aSide = locked !== null && !near ? 0 : -1, bSide = locked !== null ? (near && !separated() ? 1 : 0) : 1;
    if (locked !== null && near) bSide = 0;
    sphere(ctx, ax, ay, S.qa, aSide);
    sphere(ctx, bx(), ay, S.qb, bSide);
    LAB.label(ctx, 'A', ax, ay - R - 16, { size: 15, weight: 800, color: '#002147' });
    LAB.label(ctx, 'B', bx(), ay - R - 16, { size: 15, weight: 800, color: '#002147' });
    if (!separated() && locked === null) LAB.label(ctx, 'touching', ax + R, ay + R + 16, { size: 11.5 });
    // rod
    var rl = 190 * s, rh = 18 * s;
    var g = ctx.createLinearGradient(0, ay - rh, 0, ay + rh);
    if (rodSign > 0) { g.addColorStop(0, '#eef9ff'); g.addColorStop(1, '#a8d4e6'); } else { g.addColorStop(0, '#5a5a66'); g.addColorStop(1, '#1d1d26'); }
    ctx.save(); ctx.shadowColor = rodSign > 0 ? LAB.COLORS.pos : LAB.COLORS.neg; ctx.shadowBlur = 14;
    ctx.fillStyle = g; LAB.roundRect(ctx, rodX - rl, ay - rh / 2, rl, rh, rh / 2); ctx.fill(); ctx.restore();
    for (var i = 0; i < 6; i++) LAB.charge(ctx, rodX - 14 - i * 26 * s, ay, rodSign, 6.5 * Math.max(0.8, s));
    LAB.label(ctx, rodSign > 0 ? 'glass rod' : 'ebonite rod', Math.max(rodX - rl / 2, 40), ay - rh - 12, { size: 12 });
    if (locked === null && near) LAB.pill(ctx, rodSign > 0 ? 'electrons pulled towards the rod' : 'electrons pushed away from the rod', st.w / 2, st.h - 18, { bg: '#1f74d6', size: 12 });
  }

  function onRod(p) { return p.x < rodX + 8 && p.x > rodX - 200 * s && Math.abs(p.y - ay) < 30 * s; }

  LAB.register('pair', {
    init: function () {
      var canvas = LAB.$('c-pair');
      st = LAB.canvas(canvas, function (x) { st = x; geom(); });
      var grab = 0;
      LAB.drag(canvas, {
        hover: onRod,
        down: function (p) { if (!onRod(p)) return false; grab = p.x - rodX; rodTarget = null; },
        move: function (p) { rodX = LAB.clamp(p.x - grab, farX(), ax - R - 10); update(); },
      });
      LAB.seg('p-rod', function (v) { rodSign = +v; locked = null; sepTarget = 0; update(); });
      LAB.$('p-sep').addEventListener('click', function () {
        if (separated()) return;
        locked = induced(); sepTarget = 90 * s; update();
      });
      LAB.$('p-away').addEventListener('click', function () { rodTarget = farX(); });
      LAB.$('p-reset').addEventListener('click', function () { locked = null; sepTarget = 0; rodTarget = farX(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
