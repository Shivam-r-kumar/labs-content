/* Activity 3: a charged comb picks up bits of paper. The comb induces opposite charge on the near
   side of each bit; that side is closer, so attraction wins and light bits jump up. */
(function () {
  var st, s = 1, q = 3, show = true, comb = { x: 0, y: 0 }, bits = [];

  function scatter() {
    bits = [];
    for (var i = 0; i < 16; i++) {
      bits.push({ x: st.w * (0.12 + 0.76 * Math.random()), y: 0, vy: 0, ang: (Math.random() - 0.5) * 0.6, stuck: false, dx: 0, dy: 0, w: (10 + Math.random() * 8) * s, h: (6 + Math.random() * 4) * s, pol: 0 });
    }
    update();
  }
  function table() { return st.h - 40 * s; }
  function combTip() { return { x: comb.x, y: comb.y + 34 * s }; }

  function update() {
    var n = bits.filter(function (b) { return b.stuck; }).length;
    LAB.$('pa-n').textContent = n + ' of ' + bits.length;
    var t;
    if (q === 0) t = 'An uncharged comb does nothing: there is no charge to induce anything on the paper. Rub it harder.';
    else t = 'Rubbing the comb in your hair gives it extra electrons, so it is <b class="neg">negative</b>. Paper is an insulator, but the comb still tugs on the charges in each paper molecule: their electrons shift slightly away, leaving the <b>top of each bit slightly positive</b> and the bottom slightly negative. The positive side is nearer the comb, so the attraction beats the repulsion. When the pull is stronger than the bit\'s weight, the bit <b>jumps up</b> and sticks.';
    if (n && q) t += ' A charged body can attract a neutral one. That is induction at work.';
    LAB.$('pa-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h, T = table();
    ctx.clearRect(0, 0, w, h);
    // table
    ctx.fillStyle = '#e9dcc4'; ctx.fillRect(0, T, w, h - T);
    ctx.fillStyle = '#d6c4a2'; ctx.fillRect(0, T, w, 4);
    var tip = combTip(), changed = false;
    bits.forEach(function (b) {
      if (b.stuck) {
        if (q === 0) { b.stuck = false; changed = true; }
        else { b.x = comb.x + b.dx; b.y = tip.y + b.dy; b.pol = 1; return; }
      }
      var d = Math.max(Math.hypot(b.x - tip.x, (b.y || T) - tip.y), 6);
      b.pol = LAB.clamp(q * 900 * s * s / (d * d), 0, 1);
      var pull = q * q * 2.2e6 * Math.pow(s, 3) / (d * d * d);     // induced-dipole attraction ∝ q²/d³
      var y = b.y || T - b.h / 2;
      if (pull > 1 && d < 160 * s) {
        var ux = (tip.x - b.x) / d, uy = (tip.y - y) / d, sp = 520 * dt * Math.min(4, pull);
        b.x += ux * sp; y += uy * sp; b.vy = 0;
        if (Math.hypot(b.x - tip.x, y - tip.y) < 10 * s) {
          b.stuck = true; changed = true;
          b.dx = LAB.clamp(b.x - comb.x, -60 * s, 60 * s); b.dy = 4 + Math.random() * 6 * s;
        }
      } else if (y < T - b.h / 2) { b.vy += 900 * dt; y = Math.min(T - b.h / 2, y + b.vy * dt); }
      else b.vy = 0;
      b.y = y;
    });
    if (changed) update();
    // paper bits
    bits.forEach(function (b) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.stuck ? 0 : b.ang);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b9c3d1'; ctx.lineWidth = 1;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      if (show && b.pol > 0.08 && q) {
        ctx.globalAlpha = Math.min(1, b.pol * 1.5);
        ctx.fillStyle = LAB.COLORS.pos; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, 2.5);
        ctx.fillStyle = LAB.COLORS.neg; ctx.fillRect(-b.w / 2, b.h / 2 - 2.5, b.w, 2.5);
      }
      ctx.restore();
    });
    // comb
    var cw = 150 * s, ch = 22 * s, x0 = comb.x - cw / 2, y0 = comb.y;
    ctx.save(); if (q) { ctx.shadowColor = LAB.COLORS.neg; ctx.shadowBlur = 6 + q * 3; }
    ctx.fillStyle = '#2b3a55'; LAB.roundRect(ctx, x0, y0 - ch, cw, ch, 6); ctx.fill();
    for (var i = 0; i < 22; i++) ctx.fillRect(x0 + 4 + i * (cw - 8) / 22, y0 - 2, 3.5 * s, 30 * s);
    ctx.restore();
    for (i = 0; i < q * 2; i++) LAB.charge(ctx, x0 + 14 + i * (cw - 28) / Math.max(1, q * 2 - 1), y0 - ch / 2, -1, 5.5 * Math.max(0.8, s));
    LAB.label(ctx, q ? 'charged comb' : 'uncharged comb', comb.x, y0 - ch - 12, { size: 12 });
    if (show && q) LAB.label(ctx, 'paper bits: top +, bottom −', 12, T + 20, { align: 'left', size: 11.5, color: '#5c4a2a' });
  }

  function onComb(p) { return Math.abs(p.x - comb.x) < 90 * s && p.y > comb.y - 40 * s && p.y < comb.y + 40 * s; }

  LAB.register('paper', {
    init: function () {
      var canvas = LAB.$('c-paper');
      st = LAB.canvas(canvas, function (x, first) {
        st = x; s = LAB.scale(st);
        if (first) { comb.x = st.w / 2; comb.y = st.h * 0.25; scatter(); }
        comb.x = LAB.clamp(comb.x, 80, st.w - 80); comb.y = LAB.clamp(comb.y, 50, table() - 60 * s);
      });
      var gx = 0, gy = 0;
      LAB.drag(canvas, {
        hover: onComb,
        down: function (p) { if (!onComb(p)) return false; gx = p.x - comb.x; gy = p.y - comb.y; },
        move: function (p) { comb.x = LAB.clamp(p.x - gx, 80, st.w - 80); comb.y = LAB.clamp(p.y - gy, 50, table() - 50 * s); },
      });
      LAB.range('pa-q', function (v) { return ['not rubbed', 'gently', 'a little', 'well', 'hard', 'very hard'][v]; }, function (v) { q = v; update(); });
      LAB.$('pa-show').addEventListener('change', function (e) { show = e.target.checked; });
      LAB.$('pa-reset').addEventListener('click', scatter);
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
