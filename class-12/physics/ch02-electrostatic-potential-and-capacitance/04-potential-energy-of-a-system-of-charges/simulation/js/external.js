/* Activity 2: a charge in an external (uniform) field has potential energy U = qV(x).
   Released, it moves towards lower U and the lost U appears as kinetic energy. */
(function () {
  var C = LAB.COLORS;
  var GAP = 0.2, M = 2e-6; // plate gap (m); mass of the charged bead (kg), chosen so the motion is easy to watch
  var st, s = 1, V0 = 100, q = 2, x = 0.1, v = 0, running = false, E0 = 0, box = {}, drag = false;

  function Vx(xx) { return V0 * (1 - xx / GAP); }        // left plate at V0, right plate at 0 V
  function U() { return q * 1e-6 * Vx(x); }
  function K() { return 0.5 * M * v * v; }
  function uj(e) { return Math.abs(e) < 1e-12 ? '0 J' : LAB.sci(e, 3, true) + ' J'; }

  function update() {
    LAB.$('ex-Vx').textContent = Vx(x).toFixed(1) + ' V';
    var u = LAB.$('ex-U'); u.innerHTML = uj(U()); u.className = LAB.signClass(U() > 1e-12 ? 1 : U() < -1e-12 ? -1 : 0);
    LAB.$('ex-K').innerHTML = uj(K());
    LAB.$('ex-T').innerHTML = uj(U() + K());
    var pos = q > 0;
    var t = 'The plates set up an <b>external field</b>, so every point has a potential V. A charge q placed there has potential energy <b>U = qV</b>: the work needed to bring it from infinity (where V = 0) against the field. ';
    if (running || K() > 0) t += 'Released, the charge moves to where its U is <b>lower</b>: ' + (pos ? 'a positive charge runs towards <b>low</b> potential (the right plate)' : 'a negative charge runs towards <b>high</b> potential (the left plate), because qV is lower there when q is negative') + '. The U it loses becomes kinetic energy, and U + KE stays the same: energy is conserved.';
    else t += pos ? 'For a positive charge U is biggest next to the high-potential (left) plate.' : 'For a negative charge U = qV is <b>negative</b>, and most negative next to the high-potential plate.';
    LAB.$('ex-explain').innerHTML = t;
  }

  function frame(dt) {
    if (running) {
      var a = q * 1e-6 * (V0 / GAP) / M;  // force qE to the right for q > 0
      var sub = 8, h = Math.min(dt, 0.05) / sub;
      for (var i = 0; i < sub; i++) {
        v += a * h * 0.012; x += v * h * 0.012;   // slow motion (time × 0.012) so the motion can be followed
      }
      if (x <= 0.004 || x >= GAP - 0.004) { x = LAB.clamp(x, 0.004, GAP - 0.004); running = false; LAB.$('ex-go').disabled = false; }
      // keep U + KE exactly equal to its value at release (removes step-size and end-clamp error)
      v = (v < 0 ? -1 : 1) * Math.sqrt(Math.max(0, 2 * (E0 - U()) / M));
      update();
    }
    var ctx = st.ctx, w = st.w; var hh = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, hh);
    var barsW = w > 560 ? 150 : 0;
    box.x0 = Math.max(34, w * 0.07); box.x1 = w - barsW - Math.max(34, w * 0.07); box.top = 78; box.bot = barsW ? hh - 60 : hh - 140;
    var g = ctx.createLinearGradient(box.x0, 0, box.x1, 0);
    g.addColorStop(0, 'rgba(220,20,60,.12)'); g.addColorStop(1, 'rgba(31,116,214,.10)');
    ctx.fillStyle = g; ctx.fillRect(box.x0, box.top, box.x1 - box.x0, box.bot - box.top);
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, box.x0 - 12, box.top - 6, 10, box.bot - box.top + 12, 4); ctx.fill();
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, box.x1 + 2, box.top - 6, 10, box.bot - box.top + 12, 4); ctx.fill();
    LAB.label(ctx, V0 + ' V', box.x0 - 7, box.top - 18, { size: 11.5, color: C.pos, weight: 700 });
    LAB.label(ctx, '0 V', box.x1 + 7, box.top - 18, { size: 11.5, color: C.neg, weight: 700 });
    for (var yy = box.top + 22; yy < box.bot - 8; yy += Math.max(40, (box.bot - box.top) / 6)) LAB.arrow(ctx, box.x0 + 6, yy, box.x1 - box.x0 - 14, 0, 'rgba(0,33,71,.18)', 1.4);
    var px = box.x0 + x / GAP * (box.x1 - box.x0), py = (box.top + box.bot) / 2;
    LAB.chargeBall(ctx, px, py, q, 16, q > 0 ? '+2' : '−2');
    LAB.pill(ctx, 'V = ' + Vx(x).toFixed(0) + ' V', px, py - 34, { bg: '#fff', color: C.oxford, size: 11.5 });
    // energy bars (right side on wide stages, below on narrow ones)
    var Umax = 2e-6 * 200, items = [['U', U(), C.pos], ['KE', K(), C.yellow], ['U + KE', U() + K(), C.oxford]];
    if (barsW) {
      var bx = w - barsW + 4, bh = hh - 140, base = 60 + bh / 2;
      LAB.dashed(ctx, bx, base, w - 14, base, 'rgba(0,33,71,.3)');
      items.forEach(function (it, k) {
        var hgt = it[1] / Umax * bh / 2, xx = bx + 8 + k * 46;
        ctx.fillStyle = it[2]; ctx.fillRect(xx, Math.min(base, base - hgt), 30, Math.abs(hgt));
        LAB.label(ctx, it[0], xx + 15, hh - 52 + (k % 2) * 0, { size: 10.5, color: C.oxford, weight: 700 });
      });
      LAB.label(ctx, 'energy', bx + 70, 70, { size: 11, color: C.muted });
    } else {
      var by = hh - 110, bw = (w - 60) / 2;
      items.forEach(function (it, k) {
        var len = it[1] / Umax * bw, yk = by + k * 30;
        LAB.label(ctx, it[0], 28, yk, { size: 11, align: 'left', color: C.oxford, weight: 700 });
        ctx.fillStyle = it[2]; var x0 = 30 + bw; ctx.fillRect(Math.min(x0, x0 + len), yk - 8, Math.abs(len), 16);
      });
      LAB.dashed(ctx, 30 + bw, by - 14, 30 + bw, by + 74, 'rgba(0,33,71,.3)');
    }
  }

  function reset() { running = false; v = 0; x = q > 0 ? 0.04 : GAP - 0.04; LAB.$('ex-go').disabled = false; update(); }

  LAB.register('external', {
    init: function () {
      var canvas = LAB.$('c-external');
      st = LAB.canvas(canvas, function (z) { st = z; });
      LAB.drag(canvas, {
        hover: function (p) { var px = box.x0 + x / GAP * (box.x1 - box.x0); return Math.hypot(p.x - px, p.y - (box.top + box.bot) / 2) < 22; },
        down: function (p) { var px = box.x0 + x / GAP * (box.x1 - box.x0); if (Math.hypot(p.x - px, p.y - (box.top + box.bot) / 2) > 24) return false; running = false; v = 0; drag = true; },
        move: function (p) { x = LAB.clamp((p.x - box.x0) / (box.x1 - box.x0) * GAP, 0.004, GAP - 0.004); update(); },
        up: function () { drag = false; },
      });
      LAB.range('ex-V', function (vv) { return vv + ' V'; }, function (vv) { V0 = vv; update(); });
      LAB.seg('ex-q', function (vv) { q = +vv; reset(); });
      LAB.$('ex-go').addEventListener('click', function () { if (!running) { v = 0; E0 = U(); running = true; LAB.$('ex-go').disabled = true; } });
      LAB.$('ex-reset').addEventListener('click', reset);
      reset();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
