/* Activity 3: a power station sends power P along a line of resistance R at voltage V.
   I = P/V, the line wastes P_loss = I²R = P²R/V², so raising V by 10 cuts the loss by 100. */
(function () {
  var C = LAB.COLORS, VOLTS = [2200, 11000, 33000, 132000, 400000];
  var st, s = 1, P = 500e3, R = 4, V = 11000, prevV = null, tried = {}, phase = 0;

  function pw(x) {
    var a = Math.abs(x);
    if (a >= 1e6) return (+(x / 1e6).toPrecision(3)) + ' MW';
    if (a >= 1e3) return (+(x / 1e3).toPrecision(3)) + ' kW';
    if (a >= 1) return (+x.toPrecision(3)) + ' W';
    return x === 0 ? '0 W' : (+x.toPrecision(2)) + ' W';
  }
  function kv(v) { return (v >= 1000 ? (+(v / 1000).toPrecision(3)) + ' kV' : v + ' V'); }
  function vv(v) { return v >= 1000 ? (+(v / 1000).toPrecision(3)) + ' kV' : (+v.toPrecision(3)) + ' V'; }
  function pct(x) { return x >= 10 ? x.toFixed(1) + '%' : x >= 0.1 ? x.toFixed(2) + '%' : x >= 0.001 ? x.toFixed(3) + '%' : x.toFixed(4) + '%'; }
  function solve(v) {
    var I = P / v, loss = I * I * R, ok = loss < P;
    return { I: I, loss: loss, drop: I * R, ok: ok, town: ok ? P - loss : 0, frac: Math.min(1, loss / P) };
  }

  function update() {
    var o = solve(V);
    LAB.$('g-I').textContent = (+o.I.toPrecision(3)) + ' A';
    LAB.$('g-drop').textContent = vv(o.drop) + (o.ok ? ' (' + pct(o.drop / V * 100) + ' of V)' : '');
    LAB.$('g-loss').textContent = o.ok ? pw(o.loss) + ' (' + pct(o.frac * 100) + ')' : 'more than P!';
    LAB.$('g-loss').className = o.frac > 0.1 ? 'pos' : '';
    LAB.$('g-town').textContent = o.ok ? pw(o.town) : 'nothing';
    LAB.$('g-formula').innerHTML = '<span class="eq">P<sub>loss</sub> = I²R = P²R/V²</span><br>= (' + LAB.sci(P, 2, true) + ')² × ' + R + ' / (' + LAB.sci(V, 2, true) + ')²<br>= <b>' + (o.ok ? pw(o.loss) : pw(o.loss) + ', more than the ' + pw(P) + ' sent') + '</b>';
    var rows = VOLTS.filter(function (v) { return tried[v]; });
    var el = LAB.$('g-table');
    if (rows.length < 2) { el.className = 'sub'; el.innerHTML = 'Try each voltage to fill in a table.'; }
    else {
      el.className = 'formula';
      el.innerHTML = '<table><tr><th>V</th><th>I (A)</th><th>P<sub>loss</sub></th><th>lost</th></tr>' + rows.map(function (v) {
        var q = solve(v);
        return '<tr><td>' + (v === V ? '<b>' + kv(v) + '</b>' : kv(v)) + '</td><td>' + (+q.I.toPrecision(3)) + '</td><td>' + (q.ok ? pw(q.loss) : '&gt; P') + '</td><td>' + (q.ok ? pct(q.frac * 100) : '100%') + '</td></tr>';
      }).join('') + '</table>';
    }
    var t;
    if (!o.ok) t = 'At only ' + kv(V) + ' the line would need a current of I = P/V = ' + (+o.I.toPrecision(3)) + ' A, and the voltage drop along it, IR = ' + vv(o.drop) + ', would be <b>more than the whole ' + kv(V) + '</b> supplied. The I²R loss would be bigger than the power sent, so <b>nothing reaches the town</b>. Raise the voltage!';
    else {
      t = 'The town needs the same power whatever the voltage, but <b>I = P/V</b>: a higher voltage needs a <b>smaller current</b>. The line heats up as <b>I²R</b>, so the loss falls as <b>1/V²</b>.';
      if (prevV && prevV !== V && solve(prevV).ok) {
        var r = V / prevV, q = solve(prevV), k = +(r > 1 ? r : 1 / r).toPrecision(3), up = r > 1;
        t = 'You ' + (up ? 'raised' : 'lowered') + ' the voltage from ' + kv(prevV) + ' to ' + kv(V) + ' (' + (up ? '× ' : '÷ ') + k + '). The current went ' + (up ? 'down' : 'up') + ' by the same factor, and the loss went from ' + pw(q.loss) + ' to ' + pw(o.loss) + ': <b>' + (up ? '÷ ' : '× ') + (+(k * k).toPrecision(3)) + ' = ' + k + '²</b>. That is <b>P<sub>loss</sub> = P²R/V²</b> at work.';
      }
      if (o.frac > 0.1) t += ' Here ' + pct(o.frac * 100) + ' of the power is wasted heating the wires.';
      else t += ' This is why power is sent over long distances at <b>high voltage</b> (tens to hundreds of kV) and stepped down near homes by transformers.';
    }
    LAB.$('g-explain').innerHTML = t;
  }

  function sag(x1, y1, x2, y2, dip, out) {
    for (var i = 0; i <= 10; i++) { var t = i / 10; out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + dip * 4 * t * (1 - t)]); }
  }

  function house(ctx, x, y, w, lit) {
    var hh = w * 0.7;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(x, y - hh, w, hh); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.moveTo(x - 4, y - hh); ctx.lineTo(x + w / 2, y - hh - w * 0.45); ctx.lineTo(x + w + 4, y - hh); ctx.closePath(); ctx.fill();
    var ww = w * 0.26;
    [x + w * 0.16, x + w * 0.58].forEach(function (wx) {
      ctx.fillStyle = '#dfe5ee'; ctx.fillRect(wx, y - hh * 0.72, ww, ww);
      if (lit > 0.01) { ctx.fillStyle = 'rgba(255,194,14,' + lit.toFixed(2) + ')'; ctx.fillRect(wx, y - hh * 0.72, ww, ww); }
    });
  }

  function tower(ctx, x, yTop, yG, wd) {
    ctx.strokeStyle = 'rgba(0,33,71,.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - wd * 0.6, yG); ctx.lineTo(x - wd * 0.12, yTop); ctx.lineTo(x + wd * 0.12, yTop); ctx.lineTo(x + wd * 0.6, yG);
    ctx.moveTo(x - wd * 0.45, yG - (yG - yTop) * 0.25); ctx.lineTo(x + wd * 0.38, yG - (yG - yTop) * 0.55);
    ctx.moveTo(x + wd * 0.45, yG - (yG - yTop) * 0.25); ctx.lineTo(x - wd * 0.38, yG - (yG - yTop) * 0.55);
    ctx.moveTo(x - wd * 0.7, yTop + 3); ctx.lineTo(x + wd * 0.7, yTop + 3);
    ctx.moveTo(x - wd * 0.55, yTop + 13); ctx.lineTo(x + wd * 0.55, yTop + 13);
    ctx.stroke();
  }

  function transformer(ctx, x, y, r) {
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.arc(x - r * 0.55, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.55, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var o = solve(V), narrow = w < 560;
    var dTop = 76, ground = narrow ? Math.max(190, h * 0.42) : Math.max(230, h * 0.46);
    // station
    var sx = narrow ? 10 : Math.max(16, w * 0.03), sw = narrow ? 46 : LAB.clamp(76 * s, 60, 90), sh = sw * 0.85;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(sx + sw * 0.62, ground - sh - sw * 0.5, sw * 0.18, sw * 0.5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(sx, ground - sh, sw, sh); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(sx + sw / 2, ground - sh / 2, sw * 0.24, 0, Math.PI * 2); ctx.stroke();
    LAB.label(ctx, 'G', sx + sw / 2, ground - sh / 2 + 1, { size: 12, weight: 800, color: C.oxford });
    LAB.label(ctx, 'station', sx + sw / 2, ground + 11, { size: 10.5 });
    // town
    var hw = narrow ? 20 : LAB.clamp(30 * s, 24, 36), townW = hw * 3 + 14, tx = w - (narrow ? 8 : Math.max(16, w * 0.03)) - townW;
    var lit = o.ok ? 0.25 + 0.75 * (o.town / P) : 0;
    house(ctx, tx, ground, hw, lit); house(ctx, tx + hw + 7, ground, hw, lit); house(ctx, tx + 2 * hw + 14, ground, hw, lit);
    LAB.label(ctx, 'town', tx + townW / 2, ground + 11, { size: 10.5 });
    // transformers and line
    var tr = narrow ? 7 : 9 * Math.max(1, s), ux = sx + sw + tr * 2 + 4, dx = tx - tr * 2 - 4, ty = ground - sh * 0.55;
    var topY = Math.max(dTop + 18, ground - (ground - dTop) * 0.82), n = narrow ? 3 : (w > 800 ? 5 : 4);
    var x0 = ux + tr * 2 + 14, x1 = dx - tr * 2 - 14, xs = [];
    for (var i = 0; i < n; i++) xs.push(x0 + (x1 - x0) * i / (n - 1));
    xs.forEach(function (x) { tower(ctx, x, topY, ground, narrow ? 16 : 22); });
    var wireA = [[ux + tr * 1.55, ty - 4]], wireB = [[ux + tr * 1.55, ty + 4]], dip = narrow ? 8 : 14;
    sag(ux + tr * 1.55, ty - 4, xs[0], topY + 3, 2, wireA); sag(ux + tr * 1.55, ty + 4, xs[0], topY + 13, 2, wireB);
    for (var j = 0; j < n - 1; j++) { sag(xs[j], topY + 3, xs[j + 1], topY + 3, dip, wireA); sag(xs[j], topY + 13, xs[j + 1], topY + 13, dip, wireB); }
    sag(xs[n - 1], topY + 3, dx - tr * 1.55, ty - 4, 2, wireA); sag(xs[n - 1], topY + 13, dx - tr * 1.55, ty + 4, 2, wireB);
    if (o.frac > 0.002) {
      CIRC.wire(ctx, wireA, 'rgba(255,90,0,' + (0.15 + 0.6 * o.frac).toFixed(2) + ')', 4 + 8 * o.frac);
      CIRC.wire(ctx, wireB, 'rgba(255,90,0,' + (0.15 + 0.6 * o.frac).toFixed(2) + ')', 4 + 8 * o.frac);
    }
    CIRC.wire(ctx, wireA, C.oxford, 1.8); CIRC.wire(ctx, wireB, C.oxford, 1.8);
    var pa = CIRC.path(wireA), pb = CIRC.path(wireB.slice().reverse());
    phase += LAB.clamp(30 + 40 * (Math.log10(o.I) + 0.6), 12, 170) * dt;
    var dr = LAB.clamp(1.6 + Math.log10(o.I + 1) * 0.9, 1.8, 4);
    CIRC.dots(ctx, pa, phase, 18, C.pos, dr); CIRC.dots(ctx, pb, phase, 18, C.pos, dr);
    CIRC.wire(ctx, [[sx + sw, ty], [ux - tr * 1.55, ty]]); CIRC.wire(ctx, [[dx + tr * 1.55, ty], [tx, ty]]);
    transformer(ctx, ux, ty, tr); transformer(ctx, dx, ty, tr);
    if (!narrow) {
      LAB.label(ctx, 'step up', ux, ty + tr + 11, { size: 10 });
      LAB.label(ctx, 'step down', dx, ty + tr + 11, { size: 10 });
    }
    LAB.pill(ctx, kv(V) + ' · I = ' + (+o.I.toPrecision(3)) + ' A', (x0 + x1) / 2, topY - 16, { size: 11.5 });
    if (o.frac > 0.1) LAB.label(ctx, 'wires heating up!', (x0 + x1) / 2, topY + dip + 34, { size: 11, color: C.pos, weight: 700 });
    // power split bar
    var bx0 = narrow ? 14 : Math.max(24, w * 0.05), bx1 = w - bx0, by = ground + 42, bw = bx1 - bx0;
    LAB.label(ctx, 'POWER SENT ' + pw(P), bx0, by - 12, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
    var fl = o.frac, fd = 1 - fl;
    ctx.fillStyle = '#e6ebf2'; LAB.roundRect(ctx, bx0, by, bw, 16, 8); ctx.fill();
    if (fd > 0.001) { ctx.fillStyle = C.yellow; LAB.roundRect(ctx, bx0, by, Math.max(6, bw * fd), 16, 8); ctx.fill(); }
    if (fl > 0.0005) { ctx.fillStyle = C.pos; LAB.roundRect(ctx, bx0 + bw * fd - (fd > 0.001 ? 0 : 0), by, Math.max(4, bw * fl), 16, 8); ctx.fill(); }
    LAB.label(ctx, 'town ' + (o.ok ? pw(o.town) : '0'), bx0, by + 29, { size: 11, align: 'left', color: C.oxford, weight: 700 });
    LAB.label(ctx, 'lost ' + (o.ok ? pw(o.loss) : 'all'), bx1, by + 29, { size: 11, align: 'right', color: C.pos, weight: 700 });
    // % lost at every voltage
    var cy0 = by + 64, cy1 = h - 28, ch = cy1 - cy0;
    if (ch > 60) {
      LAB.label(ctx, 'POWER LOST AT EACH VOLTAGE (same P and R)', bx0, cy0 - 6, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
      var slot = bw / VOLTS.length, bwid = Math.min(54, slot * 0.55), top = cy0 + 18, hh = cy1 - top;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx0, cy1); ctx.lineTo(bx1, cy1); ctx.stroke();
      VOLTS.forEach(function (v, k) {
        var q = solve(v), f = q.ok ? q.frac : 1, cx = bx0 + slot * (k + 0.5), bh = Math.max(1.5, hh * f), cur = v === V;
        ctx.fillStyle = cur ? C.pos : 'rgba(220,20,60,.35)';
        LAB.roundRect(ctx, cx - bwid / 2, cy1 - bh, bwid, bh, 4); ctx.fill();
        if (cur) { ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; LAB.roundRect(ctx, cx - bwid / 2 - 3, cy1 - bh - 3, bwid + 6, bh + 3, 5); ctx.stroke(); }
        LAB.label(ctx, q.ok ? pct(f * 100) : '100%+', cx, cy1 - bh - 11, { size: narrow ? 9.5 : 11, weight: cur ? 800 : 600, color: C.oxford });
        LAB.label(ctx, kv(v), cx, cy1 + 12, { size: narrow ? 9.5 : 11, weight: cur ? 800 : 600, color: cur ? C.oxford : C.muted });
      });
    }
  }

  LAB.register('grid', {
    init: function () {
      st = LAB.canvas(LAB.$('c-grid'), function (x) { st = x; });
      LAB.range('g-P', function (v) { return v + ' kW'; }, function (v) { P = v * 1000; prevV = null; update(); });
      LAB.range('g-R', function (v) { return v + ' Ω'; }, function (v) { R = v; prevV = null; update(); });
      LAB.seg('g-V', function (v) { prevV = V; V = +v; tried[V] = true; update(); });
      tried[V] = true;
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
