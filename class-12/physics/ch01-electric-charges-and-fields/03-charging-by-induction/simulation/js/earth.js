/* Activity 2: charging one sphere by induction using an earth connection. The order of the steps
   matters: earth must be disconnected before the rod is taken away. */
(function () {
  var N = 5;
  var st, s = 1, rodSign = -1, rodNear = false, earthed = false, Q = 0, moved = 0;
  var rodX = 0, flowDots = [], progress = 0, wrongOrder = '';

  function target() { return earthed ? (rodNear ? -rodSign * N : 0) : Q; }

  function setEarth(on) {
    earthed = on;
    var newQ = target(), dq = newQ - Q;
    if (dq !== 0) {
      // electrons (−1 each) move through the wire: gaining negative charge means electrons came up from earth
      for (var i = 0; i < Math.abs(dq); i++) flowDots.push({ t: -i * 0.18, up: dq < 0 });
      moved += Math.abs(dq);
    }
    Q = newQ;
    track(); update();
  }
  function setNear(on) {
    rodNear = on;
    if (earthed) setEarth(true); // the earth connection lets charge flow again at once
    if (!on && progress < 3 && earthed) wrongOrder = 'away-before-disconnect';
    track(); update();
  }
  function track() {
    if (progress === 0 && rodNear) progress = 1;
    if (progress === 1 && rodNear && earthed) progress = 2;
    if (progress === 2 && rodNear && !earthed && Q !== 0) progress = 3;
    if (progress === 3 && !rodNear && Q !== 0) progress = 4;
    if (progress >= 1 && !rodNear && progress < 3) progress = 0;
  }

  function update() {
    LAB.steps('e-steps', progress);
    var q = LAB.$('e-q'); q.textContent = LAB.fmtE(Q, ' units'); q.className = LAB.signClass(Q);
    LAB.$('e-moved').textContent = moved ? moved + ' electrons' : '0';
    LAB.$('e-near').textContent = rodNear ? 'Rod is near' : 'Bring rod near';
    LAB.$('e-near').disabled = rodNear; LAB.$('e-away').disabled = !rodNear;
    LAB.$('e-wire').textContent = earthed ? 'Disconnect earth' : 'Connect earth';
    var opp = rodSign > 0 ? 'negative' : 'positive';
    var t;
    if (progress === 4) t = 'Done! The sphere is now <b>' + opp + '</b>, the opposite of the rod, and the charge spreads evenly over it. The rod never touched the sphere and still has all of its own charge, so it can charge sphere after sphere.';
    else if (rodNear && earthed) t = rodSign < 0
      ? 'The negative rod pushes free electrons as far away as possible, and the earth wire gives them a path to escape. <b>Electrons flow to the earth</b>, leaving the sphere positive. The positive charge is held on the side facing the rod.'
      : 'The positive rod pulls electrons towards the sphere, and the earth wire lets <b>electrons flow up from the earth</b>. The sphere becomes negative. The extra electrons are held on the side facing the rod.';
    else if (rodNear && !earthed && Q !== 0) t = 'The earth wire is off, so the extra charge is <b>trapped</b> on the sphere. It stays on the side facing the rod. Now take the rod away.';
    else if (rodNear) t = 'The rod ' + (rodSign < 0 ? 'repels' : 'attracts') + ' the sphere\'s free electrons: the near side becomes ' + opp + ' and the far side the other way. The sphere as a whole is still neutral. Now connect it to earth.';
    else if (wrongOrder && Q === 0) t = 'The rod was taken away while the sphere was still earthed, so the charge flowed straight back through the wire and the sphere is neutral again. Disconnect the earth <b>before</b> removing the rod.';
    else if (Q === 0) t = 'A neutral metal sphere on an insulating stand. Bring a charged rod near it, without touching.';
    else t = 'The sphere carries ' + LAB.fmtE(Q, ' units') + ' of charge.';
    LAB.$('e-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var R = 70 * s, cx = w * 0.55, cy = h * 0.42, ground = h - 34;
    rodX += ((rodNear ? cx - R - 26 * s : Math.max(w * 0.02 + 10, 180 * s * 0.6)) - rodX) * Math.min(1, dt * 5);
    // ground
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, ground + 14, w, h - ground);
    // earth wire: from the bottom-right of the sphere down to an earth symbol
    var wx = cx + R * 0.7, wy = cy + R * 0.7, ex = Math.min(w - 40, cx + R + 90 * s);
    ctx.strokeStyle = earthed ? '#002147' : '#9aa5b5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ex, ground); ctx.lineTo(ex, cy + R + 10);
    if (earthed) ctx.lineTo(wx, wy); else ctx.lineTo(ex - 22, cy + R - 4);
    ctx.stroke();
    ctx.strokeStyle = '#002147'; ctx.lineWidth = 3;
    [24, 16, 8].forEach(function (hw, i) { ctx.beginPath(); ctx.moveTo(ex - hw, ground + i * 6); ctx.lineTo(ex + hw, ground + i * 6); ctx.stroke(); });
    LAB.label(ctx, earthed ? 'earth wire connected' : 'earth wire open', ex + 10, cy + R + 30, { align: 'left', size: 11.5 });
    // sphere on stand
    ctx.fillStyle = '#3b4658'; ctx.fillRect(cx - 5, cy + R, 10, ground + 14 - cy - R);
    var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#c9d1dc'); g.addColorStop(1, '#8792a3');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d6878'; ctx.lineWidth = 1.5; ctx.stroke();
    // charges on the sphere
    var cs = 7 * Math.max(0.8, s);
    function arc(n, sign, side) {
      for (var i = 0; i < n; i++) {
        var a = side === 0 ? (i / n) * Math.PI * 2 - Math.PI / 2 : (side < 0 ? Math.PI : 0) + (i - (n - 1) / 2) * 0.3;
        LAB.charge(ctx, cx + Math.cos(a) * (R - 11), cy + Math.sin(a) * (R - 11), sign, cs);
      }
    }
    if (rodNear) {
      arc(N, -rodSign, -1);                          // near side: opposite to the rod
      var far = Q + rodSign * N;                      // what is left on the far side
      if (far !== 0) arc(Math.abs(far), far > 0 ? 1 : -1, 1);
    } else if (Q !== 0) arc(Math.abs(Q), Q > 0 ? 1 : -1, 0);
    // rod
    var rl = 180 * s, rh = 18 * s;
    ctx.save(); ctx.shadowColor = rodSign > 0 ? LAB.COLORS.pos : LAB.COLORS.neg; ctx.shadowBlur = 12;
    ctx.fillStyle = rodSign > 0 ? '#bfe3f0' : '#2a2a33'; LAB.roundRect(ctx, rodX - rl, cy - rh / 2, rl, rh, rh / 2); ctx.fill(); ctx.restore();
    for (var i = 0; i < 6; i++) LAB.charge(ctx, rodX - 14 - i * 26 * s, cy, rodSign, 6 * Math.max(0.8, s));
    // electrons travelling along the wire
    flowDots = flowDots.filter(function (d) {
      d.t += dt * 0.8;
      if (d.t < 0) return true;
      var f = Math.min(1, d.t), p0 = [wx, wy], p1 = [ex, cy + R + 10], p2 = [ex, ground];
      var path = d.up ? [p2, p1, p0] : [p0, p1, p2];
      var seg = f < 0.5 ? 0 : 1, ff = seg ? (f - 0.5) * 2 : f * 2;
      var x = path[seg][0] + (path[seg + 1][0] - path[seg][0]) * ff, y = path[seg][1] + (path[seg + 1][1] - path[seg][1]) * ff;
      LAB.charge(ctx, x, y, -1, 6);
      return d.t < 1;
    });
    if (flowDots.length) LAB.pill(ctx, flowDots[0].up ? 'electrons flow up from earth' : 'electrons flow down to earth', ex - 10, cy - R - 10, { align: 'right', bg: '#1f74d6', size: 12 });
  }

  function reset() { rodNear = false; earthed = false; Q = 0; moved = 0; progress = 0; flowDots = []; wrongOrder = ''; update(); }

  LAB.register('earth', {
    init: function () {
      st = LAB.canvas(LAB.$('c-earth'), function (x) { st = x; });
      LAB.seg('e-rod', function (v) { rodSign = +v; reset(); });
      LAB.$('e-near').addEventListener('click', function () { setNear(true); });
      LAB.$('e-away').addEventListener('click', function () { setNear(false); });
      LAB.$('e-wire').addEventListener('click', function () { setEarth(!earthed); });
      LAB.$('e-reset').addEventListener('click', reset);
      reset();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
