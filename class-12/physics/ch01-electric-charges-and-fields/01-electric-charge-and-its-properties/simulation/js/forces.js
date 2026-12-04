/* Activity 2: like charges repel, unlike attract. Two pith balls hang from threads (real pendulum dynamics). */
(function () {
  var C = LAB.COLORS;
  var G = 1600, K = 3.6e5, K_IND = 6e6, DAMP = 1.4, R = 18, PIVOT_GAP = 64;
  var st, balls, L = 260, piv = [];
  var share = true, arrows = true, contact = false, shareNote = '';
  var dragIdx = -1;
  var lastF = { x: 0, y: 0, mag: 0 };

  function geom() {
    L = LAB.clamp(st.h * 0.62, 160, 300);
    var cx = st.w / 2, py = 66;
    piv = [{ x: cx - PIVOT_GAP / 2, y: py }, { x: cx + PIVOT_GAP / 2, y: py }];
  }
  function pos(i) { var b = balls[i]; return { x: piv[i].x + L * Math.sin(b.th), y: piv[i].y + L * Math.cos(b.th) }; }

  /** Electric force on ball B (index 1); ball A feels the opposite. */
  function force() {
    var a = pos(0), b = pos(1);
    var dx = b.x - a.x, dy = b.y - a.y, r = Math.max(Math.hypot(dx, dy), 2 * R);
    var ux = dx / r, uy = dy / r, qa = balls[0].q, qb = balls[1].q, f = 0;
    if (qa !== 0 && qb !== 0) f = (K * qa * qb) / (r * r);                // Coulomb: + repel, − attract
    else if (qa !== 0 || qb !== 0) f = -(K_IND * Math.pow(qa || qb, 2)) / (r * r * r); // induced attraction
    return { x: f * ux, y: f * uy, mag: f };
  }

  function step(dt) {
    var F = force();
    lastF = F;
    for (var i = 0; i < 2; i++) {
      if (i === dragIdx) continue;
      var b = balls[i], s = i === 1 ? 1 : -1;
      var fx = s * F.x, fy = s * F.y + G;               // per unit mass, y down
      var ft = fx * Math.cos(b.th) - fy * Math.sin(b.th); // component along the swing direction
      b.om += (ft / L - DAMP * b.om) * dt;
      b.th = LAB.clamp(b.th + b.om * dt, -1.35, 1.35);
    }
    collide();
  }

  function collide() {
    var a = pos(0), b = pos(1);
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < 2 * R) {
      var ov = 2 * R - d + 0.5, nx = dx / (d || 1), ny = dy / (d || 1);
      if (dragIdx !== 0) setAngle(0, a.x - nx * ov / 2, a.y - ny * ov / 2);
      if (dragIdx !== 1) setAngle(1, b.x + nx * ov / 2, b.y + ny * ov / 2);
      balls[0].om *= 0.2; balls[1].om *= 0.2;
      if (!contact) { contact = true; onTouch(); }
    } else if (d > 2 * R + 6) contact = false;
  }
  function setAngle(i, x, y) { balls[i].th = Math.atan2(x - piv[i].x, y - piv[i].y); }

  function onTouch() {
    var qa = balls[0].q, qb = balls[1].q;
    if (!share || qa === qb) return;
    var tot = qa + qb;
    var na = tot >= 0 ? Math.ceil(tot / 2) : Math.floor(tot / 2), nb = tot - na;
    balls[0].q = na; balls[1].q = nb;
    shareNote = 'They touched and shared their charge: (' + LAB.fmtE(qa, '') + ') + (' + LAB.fmtE(qb, '') + ') → (' + LAB.fmtE(na, '') + ') + (' + LAB.fmtE(nb, '') + '). The total is unchanged, so <b>charge is conserved</b>.' +
      (tot % 2 !== 0 ? ' The total is odd, so it cannot be split exactly in half. Charge comes in whole units.' : '');
    syncSliders();
    update();
  }

  function syncSliders() {
    LAB.$('f-q1').value = balls[0].q; LAB.$('f-q2').value = balls[1].q;
    LAB.$('f-q1-out').textContent = LAB.fmtE(balls[0].q, '');
    LAB.$('f-q2-out').textContent = LAB.fmtE(balls[1].q, '');
  }

  function update() {
    var qa = balls[0].q, qb = balls[1].q, kind, t;
    if (qa === 0 && qb === 0) { kind = 'No force'; t = 'Neither ball is charged, so there is no electric force between them. They hang straight down.'; }
    else if (qa === 0 || qb === 0) { kind = 'Attract (weakly)'; t = 'A neutral ball is still pulled towards a charged one. The charged ball pulls the neutral ball\'s electrons towards it (or pushes them away), so the near side of the neutral ball gets the opposite charge. This is <b>induction</b>, which you\'ll meet in topic 3. If the balls touch, the neutral one picks up some charge and then they repel.'; }
    else if (qa * qb > 0) { kind = 'Repel'; t = 'Both balls carry the <b>same kind</b> of charge, so they push each other apart. <b>Like charges repel.</b> Each thread settles where the electric push, gravity and the pull of the thread balance. Try bigger charges: the threads spread further.'; }
    else { kind = 'Attract'; t = 'The balls carry <b>opposite</b> charges, so they pull each other together. <b>Unlike charges attract.</b>' + (share ? ' When they touch, charge flows between the conducting balls until each holds half the total.' : ''); }
    if (shareNote) t = shareNote + '<br><br>' + t;
    var k = LAB.$('f-kind'); k.textContent = kind; k.className = kind.indexOf('Repel') === 0 ? 'pos' : kind.indexOf('Attract') === 0 ? 'neg' : '';
    LAB.$('f-charges').textContent = LAB.fmtE(qa, 'q') + ' / ' + LAB.fmtE(qb, 'q');
    LAB.$('f-total').textContent = LAB.fmtE(qa + qb, 'q');
    LAB.$('f-explain').innerHTML = t;
  }

  function setCharges(a, b, resetPos) {
    balls[0].q = a; balls[1].q = b; shareNote = ''; contact = false;
    if (resetPos) { balls[0].th = balls[1].th = 0; balls[0].om = balls[1].om = 0; }
    syncSliders(); update();
  }

  function drawBall(ctx, p, q, name) {
    var base = q > 0 ? '#f5a0b2' : q < 0 ? '#a9d1ff' : '#dfe5ee';
    var g = ctx.createRadialGradient(p.x - 6, p.y - 7, 2, p.x, p.y, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, base);
    ctx.save();
    if (q !== 0) { ctx.shadowColor = q > 0 ? C.pos : C.neg; ctx.shadowBlur = 8 + Math.abs(q) * 4; }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(0,33,71,.3)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    LAB.label(ctx, q === 0 ? '0' : LAB.fmtE(q, ''), p.x, p.y + 1, { color: q > 0 ? '#a00f2d' : q < 0 ? '#0b4c94' : '#3d4a5c', size: 13, weight: 800 });
    LAB.label(ctx, name, p.x, p.y + R + 14, { color: C.muted, size: 12 });
  }

  function frame(dt) {
    var n = 4, h = Math.min(dt, 1 / 30) / n;
    for (var i = 0; i < n; i++) step(h);
    var ctx = st.ctx;
    ctx.clearRect(0, 0, st.w, st.h);
    // support
    ctx.fillStyle = '#002147';
    LAB.roundRect(ctx, st.w / 2 - 110, piv[0].y - 16, 220, 12, 6); ctx.fill();
    ctx.fillStyle = '#002147'; ctx.fillRect(st.w / 2 - 4, 0, 8, piv[0].y - 16);
    var a = pos(0), b = pos(1);
    ctx.strokeStyle = 'rgba(0,33,71,.55)'; ctx.lineWidth = 1.5;
    [[piv[0], a], [piv[1], b]].forEach(function (s) { ctx.beginPath(); ctx.moveTo(s[0].x, s[0].y - 4); ctx.lineTo(s[1].x, s[1].y); ctx.stroke(); });
    // vertical reference
    ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(0,33,71,.18)';
    piv.forEach(function (p) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + L + R); ctx.stroke(); });
    ctx.restore();
    drawBall(ctx, a, balls[0].q, 'Ball A');
    drawBall(ctx, b, balls[1].q, 'Ball B');
    if (arrows && lastF.mag !== 0) {
      var sc = 260 / G, fx = lastF.x * sc, fy = lastF.y * sc, len = Math.hypot(fx, fy);
      if (len > 120) { fx *= 120 / len; fy *= 120 / len; }
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      var off = lastF.mag > 0 ? R + 2 : -(R + 2);
      LAB.arrow(ctx, b.x + (dx / d) * off * (lastF.mag > 0 ? 1 : 0), b.y + (dy / d) * off * (lastF.mag > 0 ? 1 : 0), fx, fy, C.oxford, 3);
      LAB.arrow(ctx, a.x - (dx / d) * off * (lastF.mag > 0 ? 1 : 0), a.y - (dy / d) * off * (lastF.mag > 0 ? 1 : 0), -fx, -fy, C.oxford, 3);
      LAB.label(ctx, '→ electric force', st.w - 16, st.h - 18, { align: 'right', color: C.oxford, size: 12 });
    }
  }

  function hit(p) {
    for (var i = 0; i < 2; i++) { var b = pos(i); if (Math.hypot(p.x - b.x, p.y - b.y) < R + 8) return i; }
    return -1;
  }

  LAB.register('force', {
    init: function () {
      balls = [{ th: 0, om: 0, q: 3 }, { th: 0, om: 0, q: 3 }];
      var canvas = LAB.$('c-force');
      st = LAB.canvas(canvas, function (s) { st = s; geom(); });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) >= 0; },
        down: function (p) { dragIdx = hit(p); if (dragIdx < 0) return false; },
        move: function (p) {
          var i = dragIdx;
          balls[i].th = LAB.clamp(Math.atan2(p.x - piv[i].x, Math.max(10, p.y - piv[i].y)), -1.2, 1.2);
          balls[i].om = 0;
        },
        up: function () { dragIdx = -1; },
      });
      ['f-q1', 'f-q2'].forEach(function (id, i) {
        LAB.$(id).addEventListener('input', function (e) {
          balls[i].q = +e.target.value; shareNote = ''; syncSliders(); update();
        });
      });
      document.querySelectorAll('#act-force [data-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () { var v = btn.dataset.preset.split(',').map(Number); setCharges(v[0], v[1], true); });
      });
      LAB.$('f-share').addEventListener('change', function (e) { share = e.target.checked; });
      LAB.$('f-arrows').addEventListener('change', function (e) { arrows = e.target.checked; });
      syncSliders(); update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
