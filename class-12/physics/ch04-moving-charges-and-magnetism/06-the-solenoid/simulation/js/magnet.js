/* Activity 3: B = μ0nI inside a long solenoid, with n = N/L. A vertical solenoid hangs over a tray of
   paper clips; in this model each clip needs about 1.5 mT to be held. Reversing the current swaps
   the poles but the clips are still attracted. */
(function () {
  var C = LAB.COLORS, PER = 1.5e-3, NCLIP = 14, MAXHELD = 12;
  var st, s = 1, N = 500, L = 0.5, I = 5, dir = 1, rows = [], last = null, clips = [];
  var geo = {};

  function Bof() { return LAB.MU0 * (N / L) * I; }
  function held() { return Math.min(MAXHELD, Math.floor(Bof() / PER + 1e-9)); }

  function table() {
    var el = LAB.$('g-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Record readings to compare different windings and currents.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>N</th><th>L (cm)</th><th>n (m⁻¹)</th><th>I (A)</th><th>B</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + r.N + '</td><td>' + Math.round(r.L * 100) + '</td><td>' + Math.round(r.N / r.L) + '</td><td>' + r.I + '</td><td>' + LAB.tesla(r.B) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var n = N / L, B = Bof(), k = held();
    LAB.$('g-n').innerHTML = Math.round(n) + ' m<sup>−1</sup>';
    LAB.$('g-clips').innerHTML = k + (k >= MAXHELD ? ' (full)' : '');
    LAB.$('g-B').innerHTML = LAB.tesla(B);
    LAB.$('g-formula').innerHTML = '<span class="eq">n = N/L</span> = ' + N + ' / ' + L.toFixed(2) + ' m = ' + Math.round(n) + ' m<sup>−1</sup><br><span class="eq">B = μ<sub>0</sub>nI</span> = 4π × 10<sup>−7</sup> × ' + Math.round(n) + ' × ' + I + '<br>= <b>' + (B ? LAB.sci(B, 2, true) : '0') + ' T</b>';
    var t;
    if (I === 0) t = 'With <b>no current</b> there is no field (B = 0), so the clips drop back into the tray. An electromagnet can be switched off.';
    else {
      t = 'Inside a long solenoid <b>B = μ<sub>0</sub>nI</b>: it depends only on the <b>turns per metre</b> n and the <b>current</b> I, not on the radius of the coil. ';
      if (last) {
        var f = last.B1 / last.B0, fs = '× ' + (+f.toFixed(2));
        if (last.k === 'I') t += 'You changed the current from ' + last.from + ' A to ' + last.to + ' A and B changed ' + fs + ': <b>B ∝ I</b>.';
        else if (last.k === 'N') t += 'You changed N from ' + last.from + ' to ' + last.to + ' turns on the same length, so n and B both changed ' + fs + ': more turns per metre, <b>stronger field</b>.';
        else t += 'You changed the length from ' + last.from + ' cm to ' + last.to + ' cm with the same ' + N + ' turns. ' + (last.to > last.from ? 'The turns are spread out, so n = N/L is smaller and B is weaker' : 'The turns are packed closer, so n = N/L is bigger and B is stronger') + ' (' + fs + ').';
      } else t += 'Change N, L or I and watch the field and the clips.';
      if (rows.length >= 2) {
        var a = rows[rows.length - 2], b = rows[rows.length - 1];
        if (Math.abs(a.N / a.L - b.N / b.L) < 0.5 && (a.N !== b.N) && a.I === b.I) t += ' Your last two readings had different N and L but the <b>same n</b>, and B came out the same.';
      }
      t += ' Seen from below the current runs ' + (dir > 0 ? 'anticlockwise, so the bottom end is a <b>north pole</b>' : 'clockwise, so the bottom end is a <b>south pole</b>') + '; the clips are attracted by either pole. Real electromagnets also have a soft-iron core, which makes the field far stronger (Chapter 5).';
    }
    LAB.$('g-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h;
    s = LAB.scale(st);
    var wide = w >= 600, barY = wide ? 64 : 76, Hmax = Math.min(h * 0.45, 230);
    geo = { wide: wide, cx: wide ? w * 0.42 : w / 2 - 20, barY: barY, top: barY + 16, Hmax: Hmax, cw: LAB.clamp(Hmax * 0.21, 26, 46), trayY: h - 26 };
    geo.H = Math.max(36, Hmax * L / 0.5); geo.bot = geo.top + geo.H;
  }
  function clipTarget(i, k) {
    if (i < k) { var c = i % 3, r = Math.floor(i / 3); return { x: geo.cx + (c - 1) * 13, y: geo.bot + 16 + r * 21, a: (c - 1) * 0.14 }; }
    var j = i - k, cols = 6, row = Math.floor(j / cols), col = j % cols;
    return { x: geo.cx - 62 + col * 24 + (row % 2) * 10, y: geo.trayY - 9 - row * 7, a: Math.PI / 2 + ((i * 37) % 7 - 3) * 0.12 };
  }
  function drawClip(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = '#6f7d90'; ctx.lineWidth = 1.7;
    LAB.roundRect(ctx, -4.5, -10, 9, 20, 4.5); ctx.stroke();
    LAB.roundRect(ctx, -2.2, -6.5, 4.4, 13, 2.2); ctx.stroke();
    ctx.restore();
  }
  function bez(p0, p1, p2, p3, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return out;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h;
    layout();
    ctx.clearRect(0, 0, w, h);
    var g = geo, cx = g.cx, cw = g.cw, B = Bof(), k = held(), ey = 4.5;
    var nd = LAB.clamp(Math.round(N / 20), 4, Math.floor(g.H / 3.2));
    // stand and tube
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, cx - cw - 46, g.barY - 5, 2 * cw + 92, 9, 4); ctx.fill();
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - cw * 0.6, g.barY); ctx.lineTo(cx - cw * 0.6, g.top); ctx.moveTo(cx + cw * 0.6, g.barY); ctx.lineTo(cx + cw * 0.6, g.top); ctx.stroke();
    ctx.fillStyle = '#eef2f8'; ctx.fillRect(cx - cw, g.top, 2 * cw, g.H);
    // outside return lines (weak), drawn first
    var nl = B > 0 ? LAB.clamp(Math.ceil(B / 2.5e-3), 1, 7) : 0, down = dir > 0;
    if (nl >= 3) {
      [-1, 1].forEach(function (sg) {
        var pts = bez([cx + sg * cw * 0.6, g.bot + 16], [cx + sg * cw * 3.2, g.bot + 70], [cx + sg * cw * 3.2, g.top - 50], [cx + sg * cw * 0.6, g.top - 16], 40);
        if (!down) pts.reverse();
        LAB.strokeLine(ctx, pts, 'rgba(31,116,214,.35)', 1.5, [0.5], 6);
      });
    }
    // back halves of the turns
    var yi = function (i) { return g.top + (i + 0.5) * g.H / nd; };
    ctx.strokeStyle = 'rgba(220,20,60,.28)'; ctx.lineWidth = 1.3;
    for (var i = 0; i < nd; i++) { ctx.beginPath(); ctx.ellipse(cx, yi(i), cw, ey, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
    // uniform field inside
    for (var j = 0; j < nl; j++) {
      var lx = cx + (nl === 1 ? 0 : (j / (nl - 1) - 0.5) * 1.4 * cw), y0 = g.top - 16, y1 = g.bot + 16;
      var pts = [[lx, down ? y0 : y1], [lx, down ? y1 : y0]];
      LAB.strokeLine(ctx, pts, LAB.BCOL, 2, [0.3, 0.75], 6);
    }
    // front halves and current arrows
    ctx.strokeStyle = C.pos; ctx.lineWidth = 1.9;
    for (i = 0; i < nd; i++) { ctx.beginPath(); ctx.ellipse(cx, yi(i), cw, ey, 0, 0, Math.PI); ctx.stroke(); }
    if (I > 0) [1, nd - 2].forEach(function (ii) {
      if (ii < 0 || ii >= nd) return;
      LAB.arrow(ctx, cx + (down ? 9 : -9), yi(ii) + ey, down ? -18 : 18, 0, C.pos, 2.6);
    });
    if (I > 0) LAB.label(ctx, 'I', cx - cw - 10, yi(1) + 2, { size: 13, weight: 800, color: C.pos, align: 'right' });
    // poles
    if (I > 0) {
      LAB.pill(ctx, down ? 'S' : 'N', cx + cw + 20, g.top + 4, { bg: '#fff', color: down ? C.neg : C.pos, size: 12 });
      LAB.pill(ctx, down ? 'N' : 'S', cx + cw + 20, g.bot - 4, { bg: '#fff', color: down ? C.pos : C.neg, size: 12 });
    }
    LAB.pill(ctx, 'B = ' + LAB.tesla(B), cx + cw + (g.wide ? 44 : 34), g.top + g.H / 2, { align: 'left', size: 12.5 });
    if (g.wide) LAB.label(ctx, N + ' turns over ' + Math.round(L * 100) + ' cm', cx + cw + 44, g.top + g.H / 2 + 26, { size: 11.5, align: 'left', color: C.oxford });
    // tray and clips
    ctx.fillStyle = '#f3f6fa'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 84, g.trayY - 18); ctx.lineTo(cx - 78, g.trayY + 4); ctx.lineTo(cx + 78, g.trayY + 4); ctx.lineTo(cx + 84, g.trayY - 18); ctx.fill(); ctx.stroke();
    if (!clips.length) for (i = 0; i < NCLIP; i++) { var t0 = clipTarget(i, k); clips.push({ x: t0.x, y: t0.y, a: t0.a }); }
    var f = Math.min(1, (dt || 0.016) * 7);
    clips.forEach(function (c, ii) {
      var tg = clipTarget(ii, k);
      c.x += (tg.x - c.x) * f; c.y += (tg.y - c.y) * f; c.a += (tg.a - c.a) * f;
      drawClip(ctx, c.x, c.y, c.a);
    });
    LAB.label(ctx, 'paper clips', cx + 96, g.trayY - 6, { size: 11, align: 'left' });
  }

  function change(k, from, to, B0) {
    // a slider drag counts as one change: keep the starting value while the same slider keeps moving
    if (last && last.k === k && Date.now() - last.time < 2500) { from = last.from; B0 = last.B0; }
    last = { k: k, from: from, to: to, B0: B0, B1: Bof(), time: Date.now() };
    if (!B0 || !last.B1 || from === to) last = null;
    update();
  }

  LAB.register('magnet', {
    init: function () {
      st = LAB.canvas(LAB.$('c-magnet'), function (x) { st = x; });
      var ready = false;
      LAB.range('g-N', function (v) { return v; }, function (v) { var o = N, b = Bof(); N = v; if (ready) change('N', o, v, b); });
      LAB.range('g-L', function (v) { return v + ' cm'; }, function (v) { var o = Math.round(L * 100), b = Bof(); L = v / 100; if (ready) change('L', o, v, b); });
      LAB.range('g-I', function (v) { return v + ' A'; }, function (v) { var o = I, b = Bof(); I = v; if (ready) change('I', o, v, b); });
      LAB.seg('g-dir', function (v) { dir = +v; update(); });
      LAB.$('g-rec').addEventListener('click', function () { rows.push({ N: N, L: L, I: I, B: Bof() }); if (rows.length > 12) rows.shift(); table(); update(); });
      LAB.$('g-clear').addEventListener('click', function () { rows = []; table(); update(); });
      ready = true;
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
