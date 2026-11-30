/* Activity 3: gold-leaf electroscope. Detects charge; shows induction (near), conduction (touch) and earthing. */
(function () {
  var C = LAB.COLORS;
  var st, g = {};
  var rodQ = 6, rodSign = 6, Qe = 0;          // in whole units of charge
  var tip = { x: 0, y: 0 }, dragging = false, dragOff = null, touching = false;
  var angle = 0, earthFlash = 0, lastEvent = '';
  var ROD_LEN = 170,ROD_DIR = { x: 0.62, y: -0.78 };

  function geom() {
    var w = st.w, h = st.h;
    g.cx = Math.min(w * 0.4, w / 2 - 40);
    g.capY = Math.max(h * 0.34, 150);
    g.jarTop = g.capY + h * 0.17; g.jarBot = Math.min(h - 30, g.jarTop + 240);
    g.hingeY = g.jarTop + (g.jarBot - g.jarTop) * 0.32;
    g.leaf = Math.min(80, (g.jarBot - g.hingeY) * 0.7);
    g.jarW = 200;
  }
  function homeTip() { tip.x = Math.min(st.w - 150, g.cx + 220); tip.y = g.capY + 120; }

  /** How strongly the rod's charge separates charge in the electroscope (0 far … 1 touching). */
  function nearness() {
    var d = Math.hypot(tip.x - g.cx, tip.y - (g.capY - 6));
    return Math.pow(LAB.clamp(1 - d / 260, 0, 1), 2);
  }
  function distribution() {
    var s = rodQ * nearness() * 0.8;   // induced separation
    return { cap: -s + Qe * 0.3, leaves: s + Qe * 0.7, s: s };
  }

  function checkTouch() {
    var d = Math.hypot(tip.x - g.cx, tip.y - (g.capY - 6));
    var now = d < 16;
    if (now && !touching) {
      var delta = Math.trunc((rodQ - Qe) / 2);
      if (delta !== 0) {
        rodQ -= delta; Qe += delta;
        lastEvent = 'touch';
      } else lastEvent = 'touch-none';
    }
    if (!now && touching && Qe !== 0) lastEvent = 'charged';
    touching = now;
  }

  function earth() {
    var dist = distribution();
    var before = Qe;
    if (nearness() > 0.05 && !touching) {
      // Earthing while the rod is near: the repelled charge escapes to earth, the attracted charge stays.
      Qe = LAB.clamp(Math.round(-dist.s / 0.7), -8, 8);
      lastEvent = Qe !== 0 ? 'induction-charge' : 'earthed';
    } else {
      Qe = 0;
      lastEvent = before !== 0 || touching ? 'earthed' : 'earthed-empty';
      if (touching) rodQ = 0;
    }
    earthFlash = 1;
    update();
  }

  function update() {
    var d = distribution();
    var target = Math.min(42, Math.abs(d.leaves) * 7);
    LAB.$('s-qrod').textContent = LAB.fmtE(rodQ, 'q'); LAB.$('s-qrod').className = LAB.signClass(rodQ);
    LAB.$('s-qe').textContent = LAB.fmtE(Qe, 'q'); LAB.$('s-qe').className = LAB.signClass(Qe);
    LAB.$('s-angle').textContent = Math.round(target * 2) + '°';
    var near = nearness() > 0.05, t;
    var sgn = rodQ > 0 ? 'positive' : 'negative';
    if (touching) {
      t = 'The rod is <b>touching</b> the metal cap. Charge flowed from the rod into the electroscope (charging by <b>conduction</b>), so the electroscope now carries the same kind of charge as the rod. Both leaves get that charge and repel each other.';
    } else if (lastEvent === 'induction-charge' && Qe !== 0) {
      t = 'You earthed the cap while the rod was near. The charge pushed away by the rod escaped to the earth. The opposite charge, held by the rod\'s pull, stayed behind. Take the rod away and the electroscope keeps a <b>' + (Qe > 0 ? 'positive' : 'negative') + '</b> charge, opposite to the rod. This is charging by <b>induction</b>.';
    } else if (near && rodQ !== 0) {
      t = 'The ' + sgn + ' rod is <b>near</b> the cap but not touching. It attracts opposite charge to the cap and repels like charge down to the leaves, which spread apart.' +
        (Qe === 0 ? ' Nothing has been transferred: move the rod away and the leaves fall back.' : '');
    } else if (Qe !== 0) {
      t = 'The electroscope now holds a net <b>' + (Qe > 0 ? 'positive' : 'negative') + '</b> charge of ' + LAB.fmtE(Qe, 'q') + '. The leaves stay apart even with the rod gone, because like charges on the two leaves repel. Earth the cap to discharge it.' +
        ' Total charge (rod + electroscope) = ' + LAB.fmtE(rodQ + Qe, 'q') + '. Charge was shared, not created.';
    } else if (lastEvent === 'earthed') {
      t = 'Earthing let the extra charge flow away to the ground, so the leaves collapse. The earth is so large that it can take or give any amount of charge without changing.';
    } else {
      t = 'An electroscope detects charge. Its two thin gold leaves hang together when it is uncharged. Bring the charged rod close to the cap and watch the leaves, then try touching the cap with the rod.';
    }
    if (rodQ === 0 && !touching) t += ' The rod has given away all its charge: press <b>Recharge rod</b>.';
    if (t !== lastText) { LAB.$('s-explain').innerHTML = t; lastText = t; }
  }
  var lastText = '';

  // ── drawing ──
  function drawCharges(ctx, n, x, y, spreadX, spreadY, r) {
    var count = Math.min(10, Math.round(Math.abs(n)));
    for (var i = 0; i < count; i++) {
      var k = count === 1 ? 0.5 : i / (count - 1);
      LAB.charge(ctx, x + (k - 0.5) * spreadX, y + (k - 0.5) * spreadY, n > 0 ? 1 : -1, r || 6);
    }
  }

  function frame(dt) {
    checkTouch();
    var d = distribution();
    var target = Math.min(42, Math.abs(d.leaves) * 7) * Math.PI / 180;
    angle += (target - angle) * Math.min(1, dt * 6);
    earthFlash = Math.max(0, earthFlash - dt * 1.5);
    update();

    var ctx = st.ctx;
    ctx.clearRect(0, 0, st.w, st.h);
    var cx = g.cx;
    // jar
    ctx.save();
    ctx.fillStyle = 'rgba(0,33,71,.03)'; ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 2;
    LAB.roundRect(ctx, cx - g.jarW / 2, g.jarTop, g.jarW, g.jarBot - g.jarTop, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5b4632'; LAB.roundRect(ctx, cx - 26, g.jarTop - 12, 52, 20, 5); ctx.fill(); // cork
    ctx.fillStyle = '#002147'; LAB.roundRect(ctx, cx - g.jarW / 2 - 14, g.jarBot - 4, g.jarW + 28, 12, 5); ctx.fill(); // base
    ctx.restore();
    // stem and cap
    ctx.strokeStyle = '#8a94a6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, g.capY); ctx.lineTo(cx, g.hingeY); ctx.stroke();
    var capG = ctx.createLinearGradient(cx - 40, 0, cx + 40, 0);
    capG.addColorStop(0, '#78839a'); capG.addColorStop(0.5, '#e9edf3'); capG.addColorStop(1, '#78839a');
    ctx.fillStyle = capG; LAB.roundRect(ctx, cx - 42, g.capY - 8, 84, 14, 7); ctx.fill();
    LAB.label(ctx, 'metal cap', cx - 52, g.capY - 1, { align: 'right', size: 12 });
    // leaves
    ctx.save();
    ctx.translate(cx, g.hingeY);
    [-1, 1].forEach(function (s) {
      ctx.save();
      ctx.rotate(-s * angle);
      var lg = ctx.createLinearGradient(-6, 0, 6, 0);
      lg.addColorStop(0, '#d9a514'); lg.addColorStop(0.5, '#ffe27a'); lg.addColorStop(1, '#c79310');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(s * 2, 0); ctx.lineTo(s * 9, 8); ctx.lineTo(s * 8, g.leaf); ctx.lineTo(s * 1, g.leaf - 4); ctx.closePath(); ctx.fill();
      var per = d.leaves / 2;
      drawCharges(ctx, per, s * 6, g.leaf * 0.62, 0, g.leaf * 0.55, 5.5);
      ctx.restore();
    });
    ctx.restore();
    LAB.label(ctx, 'gold leaves', cx + g.jarW / 2 + 10, g.hingeY + g.leaf * 0.5, { align: 'left', size: 12 });
    drawCharges(ctx, d.cap, cx, g.capY - 20, 70, 0, 6);
    // earth wire flash
    if (earthFlash > 0) {
      ctx.save(); ctx.globalAlpha = earthFlash; ctx.strokeStyle = C.oxford; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 42, g.capY); ctx.lineTo(cx - 90, g.capY); ctx.lineTo(cx - 90, g.jarBot + 20); ctx.stroke();
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - 90 - 14 + i * 4, g.jarBot + 20 + i * 6); ctx.lineTo(cx - 90 + 14 - i * 4, g.jarBot + 20 + i * 6); ctx.stroke(); }
      ctx.restore();
    }
    // rod
    var ex = tip.x + ROD_DIR.x * ROD_LEN, ey = tip.y + ROD_DIR.y * ROD_LEN;
    ctx.save();
    var rg = ctx.createLinearGradient(tip.x, tip.y, ex, ey);
    var glass = rodSign > 0;
    rg.addColorStop(0, glass ? 'rgba(170,215,238,.95)' : '#4a4a57'); rg.addColorStop(1, glass ? 'rgba(95,160,200,.95)' : '#1d1d24');
    ctx.strokeStyle = rg; ctx.lineWidth = 22; ctx.lineCap = 'round';
    if (rodQ !== 0) { ctx.shadowColor = rodQ > 0 ? C.pos : C.neg; ctx.shadowBlur = 10 + Math.abs(rodQ) * 2; }
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.restore();
    var cnt = Math.abs(rodQ);
    for (var j = 0; j < cnt; j++) {
      var k = 0.12 + (j / Math.max(1, cnt - 1)) * 0.6;
      LAB.charge(ctx, tip.x + ROD_DIR.x * ROD_LEN * k, tip.y + ROD_DIR.y * ROD_LEN * k, rodQ > 0 ? 1 : -1, 6);
    }
    LAB.label(ctx, glass ? 'glass rod' : 'ebonite rod', ex + 6, ey - 16, { align: 'center', size: 12, color: C.text });
  }

  function onRod(p) {
    // distance from point to rod segment
    var ex = tip.x + ROD_DIR.x * ROD_LEN, ey = tip.y + ROD_DIR.y * ROD_LEN;
    var vx = ex - tip.x, vy = ey - tip.y, t = LAB.clamp(((p.x - tip.x) * vx + (p.y - tip.y) * vy) / (vx * vx + vy * vy), 0, 1);
    return Math.hypot(p.x - (tip.x + vx * t), p.y - (tip.y + vy * t)) < 20;
  }

  LAB.register('scope', {
    init: function () {
      var canvas = LAB.$('c-scope');
      st = LAB.canvas(canvas, function (s, first) {
        st = s; geom();
        if (first) homeTip();
        tip.x = LAB.clamp(tip.x, 10, s.w - 30); tip.y = LAB.clamp(tip.y, 10, s.h - 10);
      });
      LAB.drag(canvas, {
        hover: onRod,
        down: function (p) { if (!onRod(p)) return false; dragging = true; dragOff = { x: tip.x - p.x, y: tip.y - p.y }; },
        move: function (p) {
          var x = LAB.clamp(p.x + dragOff.x, 10, st.w - 30), y = LAB.clamp(p.y + dragOff.y, 10, st.h - 10);
          // the cap is solid: the tip cannot pass through it
          if (Math.abs(x - g.cx) < 42 && y > g.capY - 8 && y < g.capY + 40) y = g.capY - 8;
          tip.x = x; tip.y = y;
        },
        up: function () { dragging = false; },
      });
      LAB.$('s-rod').addEventListener('change', function (e) { rodSign = +e.target.value; rodQ = rodSign; update(); });
      LAB.$('s-recharge').addEventListener('click', function () { rodQ = rodSign; update(); });
      LAB.$('s-earth').addEventListener('click', earth);
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
