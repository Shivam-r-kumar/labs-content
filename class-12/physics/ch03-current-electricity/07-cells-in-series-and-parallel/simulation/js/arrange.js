/* Activity 3: n identical cells (ε, r) all in series, I = nε/(R + nr), or all in parallel,
   I = ε/(R + r/n), each lighting a bulb of resistance R. Series wins when R > r, parallel when R < r. */
(function () {
  var C = LAB.COLORS, LX0 = -1, LX1 = Math.log10(20);
  var st, s = 1, N = 4, E = 1.5, r = 1, R = 10, phS = 0, phP = 0, phR = 0;

  function Is(Rv) { return N * E / (Rv + N * r); }
  function Ip(Rv) { return E / (Rv + r / N); }
  function amp(i) { return (i < 1 ? i.toFixed(3) : i.toFixed(2)) + ' A'; }
  function n3(v) { return +v.toFixed(3); }

  function update() {
    var is = Is(R), ip = Ip(R), ratio = is > ip ? is / ip : ip / is;
    LAB.$('ar-Is').textContent = amp(is) + ' · P = ' + n3(is * is * R) + ' W';
    LAB.$('ar-Ip').textContent = amp(ip) + ' · P = ' + n3(ip * ip * R) + ' W';
    LAB.$('ar-win').textContent = Math.abs(is - ip) < 1e-6 ? 'equal' : (is > ip ? 'series' : 'parallel') + ', ' + ratio.toFixed(2) + '× the current';
    LAB.$('ar-formula').innerHTML = '<span class="eq">I<sub>series</sub> = nε/(R + nr)</span> = ' + N + ' × ' + E + '/(' + R + ' + ' + N + ' × ' + r + ') = <b>' + amp(is) + '</b><br>' +
      '<span class="eq">I<sub>parallel</sub> = ε/(R + r/n)</span> = ' + E + '/(' + R + ' + ' + r + '/' + N + ') = <b>' + amp(ip) + '</b>';
    var t;
    if (Math.abs(R - r) < 0.05) t = 'Now <b>R = r</b>: both arrangements give exactly the same current, nε/((n + 1)r) = ' + amp(is) + ', and the bulbs glow equally. This is where the two curves cross on the graph.';
    else if (R > r) t = 'The bulb\'s resistance R = ' + R + ' Ω is <b>bigger than r</b> = ' + r + ' Ω, so the outside resistance controls the current. In series the emfs add up to <b>nε = ' + n3(N * E) + ' V</b>, and the extra internal resistance nr = ' + n3(N * r) + ' Ω matters less, so <b>series gives more current</b>. In parallel the emf stays only ε = ' + E + ' V.' + (R > 4 * r ? ' Rule: when <b>R ≫ r</b>, join the cells in series.' : '');
    else t = 'The bulb\'s resistance R = ' + R + ' Ω is <b>smaller than r</b> = ' + r + ' Ω, so the internal resistance controls the current. Series would pile up the internal resistances (nr = ' + n3(N * r) + ' Ω) and cancel the gain in emf. In parallel the emf is only ε, but the internal resistance drops to <b>r/n = ' + n3(r / N) + ' Ω</b>, so <b>parallel gives more current</b>.' + (R < r / 4 ? ' Rule: when <b>R ≪ r</b>, join the cells in parallel.' : '');
    LAB.$('ar-explain').innerHTML = t;
  }

  function glow(I) { var Pmax = N * E * E / (4 * r); return Math.sqrt(LAB.clamp(I * I * R / Pmax, 0, 1)); }

  function panel(ctx, px, py, pw, ph, title, win, I) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.strokeStyle = win ? C.oxford : C.line; ctx.lineWidth = win ? 2 : 1;
    LAB.roundRect(ctx, px, py, pw, ph, 14); ctx.fill(); ctx.stroke();
    ctx.restore();
    LAB.label(ctx, title, px + 10, py + 13, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
    if (win) LAB.pill(ctx, 'brighter', px + pw - 8, py + 13, { size: 10, align: 'right', bg: C.oxford, color: '#fff' });
    LAB.pill(ctx, 'I = ' + amp(I), px + pw / 2, py + ph - 14, { size: 11.5, bg: '#fff', color: C.oxford });
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 560, m = narrow ? 8 : 22, is = Is(R), ip = Ip(R), eq = Math.abs(is - ip) < 1e-6;
    var py = narrow ? 62 : 68, ph = LAB.clamp(h * 0.42, 172, 250), pw = (w - 3 * m) / 2, spd = 50;
    phS += LAB.clamp(is * spd, 0, 260) * dt; phP += LAB.clamp(ip * spd, 0, 260) * dt; phR += LAB.clamp(ip / N * spd, 0, 260) * dt;
    // ── series panel ──
    var px = m;
    panel(ctx, px, py, pw, ph, 'ALL IN SERIES', !eq && is > ip, is);
    var bx = px + pw * 0.18, xb = px + pw * 0.85, yt = py + 34, yb = py + ph - 40, rb = LAB.clamp(pw * 0.085, 11, 20);
    var lp = CIRC.path([[bx, yb], [bx, yt], [xb, yt], [xb, yb]], true);
    CIRC.wire(ctx, lp.pts);
    CIRC.dots(ctx, lp, phS, 22, C.pos, 2.6);
    var sp = (yb - yt) / N, sz = LAB.clamp(sp / 28, 0.5, 0.9);
    for (var i = 0; i < N; i++) CIRC.cell(ctx, bx, yt + sp * (i + 0.5), -Math.PI / 2, sz, { signs: false });
    LAB.label(ctx, '+', bx - 12, yt + 6, { size: 12, weight: 800, color: C.pos });
    LAB.label(ctx, '−', bx - 12, yb - 6, { size: 12, weight: 800, color: C.neg });
    CIRC.bulb(ctx, xb, (yt + yb) / 2, Math.PI / 2, rb, glow(is));
    LAB.label(ctx, 'nε = ' + n3(N * E) + ' V', bx + 20, (yt + yb) / 2 - 9, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'nr = ' + n3(N * r) + ' Ω', bx + 20, (yt + yb) / 2 + 9, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'R', xb + rb + 6, (yt + yb) / 2, { size: 11, align: 'left', color: C.oxford, weight: 800 });
    // ── parallel panel ──
    px = 2 * m + pw;
    panel(ctx, px, py, pw, ph, 'ALL IN PARALLEL', !eq && ip > is, ip);
    var cw = LAB.clamp(pw * 0.2, 28, 56), cx = px + pw * 0.19, xl = cx - cw / 2, xr = cx + cw / 2;
    xb = px + pw * 0.85;
    var y1st = yt + 12, yLast = yb - 12, step = N > 1 ? (yLast - y1st) / (N - 1) : 0;
    var ext = CIRC.path([[xr, y1st], [xr, yt], [xb, yt], [xb, yb], [xl, yb], [xl, yLast]]);
    CIRC.wire(ctx, ext.pts);
    CIRC.wire(ctx, [[xr, y1st], [xr, yLast]]); CIRC.wire(ctx, [[xl, y1st], [xl, yLast]]);
    CIRC.dots(ctx, ext, phP, 22, C.pos, 2.6);
    var csz = LAB.clamp(Math.min(step / 30, cw / 30), 0.45, 0.8);
    for (var k = 0; k < N; k++) {
      var yk = y1st + step * k, rung = CIRC.path([[xl, yk], [xr, yk]]);
      CIRC.wire(ctx, rung.pts);
      CIRC.dots(ctx, rung, phR, 22, C.pos, 2.2);
      CIRC.cell(ctx, cx, yk, 0, csz, { signs: false });
      CIRC.node(ctx, xl, yk, 2.5); CIRC.node(ctx, xr, yk, 2.5);
    }
    CIRC.bulb(ctx, xb, (yt + yb) / 2, Math.PI / 2, rb, glow(ip));
    LAB.label(ctx, 'ε = ' + E + ' V', xr + 8, (yt + yb) / 2 - 9, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'r/n = ' + n3(r / N) + ' Ω', xr + 8, (yt + yb) / 2 + 9, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'R', xb + rb + 6, (yt + yb) / 2, { size: 11, align: 'left', color: C.oxford, weight: 800 });
    // ── I against R (log scale) ──
    var gx = narrow ? 52 : 70, gy = py + ph + 46, gw = w - gx - (narrow ? 26 : 40), gh = h - gy - 48;
    if (gh < 50) return;
    var top = Math.max(Is(0.1), Ip(0.1)), raw = top / 3, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    var ys = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag, ymax = Math.ceil(top / ys) * ys, yt2 = [];
    for (var v = 0; v <= ymax + 1e-9; v += ys) yt2.push(+v.toFixed(3));
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: LX0, x1: LX1, y0: 0, y1: ymax, yl: 'I (A)', yt: yt2 });
    [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].forEach(function (t) {
      if (narrow && (t === 0.2 || t === 2)) return;
      LAB.label(ctx, String(t), g.x(Math.log10(t)), gy + gh + 11, { size: 10.5 });
    });
    LAB.label(ctx, 'R (Ω), log scale', gx + gw, gy + gh + 27, { size: 11.5, align: 'right', color: C.oxford });
    var box = [gx, gy, gw, gh];
    LAB.plot(ctx, g, function (lx) { return Is(Math.pow(10, lx)); }, LX0, LX1, C.oxford, 2.5, box);
    LAB.plot(ctx, g, function (lx) { return Ip(Math.pow(10, lx)); }, LX0, LX1, C.pos, 2.5, box);
    LAB.label(ctx, 'series', gx + gw - 4, g.y(Is(20)) - 10, { size: 11, align: 'right', color: C.oxford, weight: 800 });
    LAB.label(ctx, 'parallel', g.x(LX0) + 6, Math.max(gy + 8, g.y(Ip(0.1)) + 12), { size: 11, align: 'left', color: C.pos, weight: 800 });
    if (r >= 0.1 && r <= 20) {
      var cxr = g.x(Math.log10(r)), cyr = g.y(Is(r));
      ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(cxr, cyr, 3.5, 0, Math.PI * 2); ctx.fill();
      LAB.label(ctx, 'R = r', cxr + 6, cyr - 12, { size: 10.5, align: 'left', color: C.oxford });
    }
    var xR = g.x(Math.log10(R));
    LAB.dashed(ctx, xR, gy, xR, gy + gh, 'rgba(0,33,71,.45)', 1.4);
    [[is, C.oxford], [ip, C.pos]].forEach(function (pp) {
      ctx.fillStyle = C.yellow; ctx.strokeStyle = pp[1]; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(xR, g.y(Math.min(pp[0], ymax)), 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  LAB.register('arrange', {
    init: function () {
      st = LAB.canvas(LAB.$('c-arrange'), function (x) { st = x; });
      LAB.range('ar-n', function (v) { return v; }, function (v) { N = v; update(); });
      LAB.range('ar-E', function (v) { return v + ' V'; }, function (v) { E = v; update(); });
      LAB.range('ar-r', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { r = v; update(); });
      LAB.range('ar-R', function (v) { return v.toFixed(1) + ' Ω'; }, function (v) { R = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
