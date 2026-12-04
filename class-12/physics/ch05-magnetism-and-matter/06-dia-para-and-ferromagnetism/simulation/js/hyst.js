/* Activity 3: the hysteresis loop (B against H) of a ferromagnet, soft iron vs steel.
   Model (Preisach): the sample is many small regions, each flipping up at its own field α and down at β < α,
   so B depends on the history of H. Typical values: soft iron H_c ≈ 0.3 kA/m, hardened steel H_c ≈ 4 kA/m. */
(function () {
  var C = LAB.COLORS, MU0 = 4 * Math.PI * 1e-7, HMAX = 10;   // kA/m
  var MATS = {
    soft: { name: 'Soft iron', hc: 0.3, sc: 0.12, su: 0.9, Bs: 1.55, use: 'electromagnets and transformer cores' },
    steel: { name: 'Steel', hc: 4.0, sc: 1.1, su: 1.6, Bs: 1.35, use: 'permanent magnets' },
  };
  var st, s = 1, mat = 'soft', H = 0, hyst = null, path = [], Br = null, Hc = null, auto = null, cmp = false, other = null, gbox = null;

  function make(k) {
    var m = MATS[k], list = [], tot = 0;
    for (var i = 0; i < 30; i++) for (var j = 0; j < 31; j++) {
      var hc = Math.max(0.02, m.hc + m.sc * (i - 14.5) / 6), hu = m.su * (j - 15) / 6;
      var wgt = Math.exp(-0.5 * Math.pow((hc - m.hc) / m.sc, 2)) * Math.exp(-0.5 * Math.pow(hu / m.su, 2));
      list.push({ a: hu + hc, b: hu - hc, w: wgt, s: hu < 0 ? 1 : hu > 0 ? -1 : (i % 2 ? 1 : -1) });
      tot += wgt;
    }
    return { m: m, list: list, tot: tot };
  }
  function apply(p, h) { var sum = 0; p.list.forEach(function (q) { if (h >= q.a) q.s = 1; else if (h <= q.b) q.s = -1; sum += q.w * q.s; }); return sum / p.tot; }
  function Bof(p, h, mfrac) { return p.m.Bs * mfrac + MU0 * h * 1e3; }

  function setH(h) {
    var prevH = H, prevB = path.length ? path[path.length - 1][1] : 0;
    var steps = Math.max(1, Math.ceil(Math.abs(h - H) / 0.05));
    for (var i = 1; i <= steps; i++) {
      var hh = prevH + (h - prevH) * i / steps, mf = apply(hyst, hh), B = Bof(hyst, hh, mf);
      var last = path.length ? path[path.length - 1] : [0, 0];
      if (path.length && (last[0] < 0) !== (hh < 0) && last[0] !== 0) Br = Math.abs(last[1] + (B - last[1]) * (-last[0]) / (hh - last[0]));
      if (path.length && (last[1] < 0) !== (B < 0) && Math.abs(last[0]) > 0.01) Hc = Math.abs(last[0] + (hh - last[0]) * (-last[1]) / (B - last[1]));
      path.push([hh, B]);
    }
    if (path.length > 3000) path.splice(0, path.length - 3000);
    H = h;
  }
  function reset() {
    hyst = make(mat); H = 0; path = [[0, 0]]; Br = null; Hc = null; auto = null; LAB.$('h-auto').textContent = 'Run a full cycle';
    var o = make(mat === 'soft' ? 'steel' : 'soft'), pts = [];
    [[0, HMAX], [HMAX, -HMAX], [-HMAX, HMAX]].forEach(function (seg, k) { for (var i = 0; i <= 200; i++) { var h = seg[0] + (seg[1] - seg[0]) * i / 200, mf = apply(o, h); if (k) pts.push([h, Bof(o, h, mf)]); } });
    other = pts;
    var el = LAB.$('h-H'); el.value = 0; LAB.$('h-H-out').textContent = '0.00 kA/m';
  }

  function update() {
    var p = hyst, B = path[path.length - 1][1], mf = (B - MU0 * H * 1e3) / p.m.Bs;
    LAB.$('h-Hv').innerHTML = H.toFixed(2) + ' kA m<sup>−1</sup>';
    LAB.$('h-B').innerHTML = B.toFixed(2) + ' T';
    LAB.$('h-M').innerHTML = LAB.sci(mf * p.m.Bs / MU0, 2, true) + ' A m<sup>−1</sup>';
    LAB.$('h-Br').innerHTML = Br === null ? '<small>not yet measured</small>' : Br.toFixed(2) + ' T';
    LAB.$('h-Hc').innerHTML = Hc === null ? '<small>not yet measured</small>' : Hc.toFixed(2) + ' kA m<sup>−1</sup>';
    LAB.$('h-formula').innerHTML = '<span class="eq">B = μ<sub>0</sub>(H + M)</span><br>= 4π × 10<sup>−7</sup> × (' + (H * 1e3).toFixed(0) + ' + ' + LAB.sci(mf * p.m.Bs / MU0, 2, true) + ') = <b>' + B.toFixed(2) + ' T</b>' +
      '<br>Retentivity B<sub>r</sub>: B left when H is back to 0. Coercivity H<sub>c</sub>: reverse H needed to make B = 0.';
    var x, n = path.length;
    if (n < 3) x = 'The sample starts <b>unmagnetised</b> (B = 0 at H = 0). Slide H up, or press <b>Run a full cycle</b>.';
    else if (Br === null) x = 'Raising H lines up more and more domains, so B climbs steeply (this is the <b>initial magnetisation curve</b>) and then levels off at <b>saturation</b>, when nearly all domains point along H. Now bring H back to zero.';
    else if (Hc === null) x = 'H is back at zero but B is not: the sample keeps <b>B<sub>r</sub> = ' + Br.toFixed(2) + ' T</b>, its <b>retentivity</b> (remanence). The domains do not all flip back on their own. Keep going to negative H.';
    else x = 'It took a reverse field of <b>H<sub>c</sub> = ' + Hc.toFixed(2) + ' kA m<sup>−1</sup></b> (the <b>coercivity</b>) to bring B to zero. B lags behind H and the curve forms a closed <b>hysteresis loop</b>; its area is energy lost as heat each cycle. ' +
      (mat === 'soft' ? 'Soft iron has a <b>narrow</b> loop: small coercivity, little energy loss, easily magnetised and demagnetised — ideal for <b>' + p.m.use + '</b>.' : 'Steel has a <b>wide</b> loop: high retentivity and high coercivity, so it is hard to demagnetise — ideal for <b>' + p.m.use + '</b>.');
    LAB.$('h-explain').innerHTML = x;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (auto) {
      auto.t += dt;
      var u = auto.t / 9, ph = u % 1, hv;   // 0 → +max → −max → +max, 9 s per loop after the first rise
      if (u < 0.25) hv = HMAX * u / 0.25; else { var q = ((u - 0.25) % 1); hv = q < 0.5 ? HMAX - 4 * HMAX * q : -HMAX + 4 * HMAX * (q - 0.5); }
      setH(hv); var el = LAB.$('h-H'); el.value = hv; LAB.$('h-H-out').textContent = hv.toFixed(2) + ' kA/m';
      if (u > 2.25) { auto = null; LAB.$('h-auto').textContent = 'Run a full cycle'; }
      update();
    }
    var top = 70, bx = w < 560 ? 54 : 70, bw = w - bx - 34, bh = h - top - 70;
    gbox = [bx, top, bw, bh];
    var g = LAB.graph(ctx, bx, top, bw, bh, { x0: -HMAX, x1: HMAX, y0: -2, y1: 2, xl: 'H (kA/m)', yl: 'B (T)', xt: [-10, -5, 0, 5, 10], yt: [-2, -1, 0, 1, 2] });
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.25)'; ctx.beginPath(); ctx.moveTo(g.x(0), top); ctx.lineTo(g.x(0), top + bh); ctx.stroke(); ctx.restore();
    if (cmp && other) {
      ctx.save(); ctx.strokeStyle = 'rgba(31,116,214,.45)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath();
      other.forEach(function (p, i) { if (i) ctx.lineTo(g.x(p[0]), g.y(p[1])); else ctx.moveTo(g.x(p[0]), g.y(p[1])); }); ctx.stroke(); ctx.restore();
      LAB.label(ctx, (mat === 'soft' ? 'steel' : 'soft iron') + ' (dashed)', bx + bw - 4, top + bh - 10, { size: 10.5, align: 'right', color: C.neg });
    }
    ctx.save(); ctx.strokeStyle = C.pos; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
    path.forEach(function (p, i) { if (i) ctx.lineTo(g.x(p[0]), g.y(p[1])); else ctx.moveTo(g.x(p[0]), g.y(p[1])); }); ctx.stroke(); ctx.restore();
    if (Br !== null) { [1, -1].forEach(function (sg) { ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(0), g.y(sg * Br), 4, 0, Math.PI * 2); ctx.fill(); }); LAB.label(ctx, 'Bᵣ', g.x(0) + 8, g.y(Br) - 9, { size: 12, align: 'left', color: C.oxford, weight: 800 }); }
    if (Hc !== null) { [1, -1].forEach(function (sg) { ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(sg * Hc), g.y(0), 4, 0, Math.PI * 2); ctx.fill(); }); LAB.label(ctx, 'Hc', g.x(-Hc) - 6, g.y(0) + 12, { size: 12, align: 'right', color: C.oxford, weight: 800 }); }
    var last = path[path.length - 1];
    ctx.fillStyle = C.oxford; ctx.beginPath(); ctx.arc(g.x(last[0]), g.y(last[1]), 6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    // domain row: fraction of regions pointing right
    var mf = (last[1] - MU0 * H * 1e3) / hyst.m.Bs, n = 10, up = Math.round((1 + mf) / 2 * n), dw = Math.min(150, bw * 0.4), x0 = bx + bw - dw, y0 = top + 18;
    for (var i = 0; i < n; i++) LAB.arrow(ctx, x0 + i * dw / n + (i < up ? 0 : dw / n * 0.8), y0, (i < up ? 1 : -1) * dw / n * 0.8, 0, i < up ? C.pos : C.neg, 2.2);
    LAB.label(ctx, 'domains', x0 - 6, y0, { size: 10.5, align: 'right' });
  }

  LAB.register('hyst', {
    init: function () {
      var cv = LAB.$('c-hyst');
      st = LAB.canvas(cv, function (x) { st = x; });
      reset();
      LAB.range('h-H', function (v) { return v.toFixed(2) + ' kA/m'; }, function (v) { auto = null; LAB.$('h-auto').textContent = 'Run a full cycle'; setH(v); update(); });
      LAB.seg('h-mat', function (v) { mat = v; reset(); update(); });
      LAB.$('h-auto').addEventListener('click', function () {
        if (auto) { auto = null; this.textContent = 'Run a full cycle'; return; }
        reset(); auto = { t: 0 }; this.textContent = 'Stop';
      });
      LAB.$('h-reset').addEventListener('click', function () { reset(); update(); });
      LAB.$('h-cmp').addEventListener('change', function (e) { cmp = e.target.checked; });
      LAB.drag(cv, {
        hover: function (p) { return gbox && p.x > gbox[0] && p.x < gbox[0] + gbox[2] && p.y > gbox[1] && p.y < gbox[1] + gbox[3]; },
        down: function (p) { if (!(gbox && p.x > gbox[0] - 10 && p.x < gbox[0] + gbox[2] + 10 && p.y > gbox[1] && p.y < gbox[1] + gbox[3])) return false; this.move(p); },
        move: function (p) {
          var v = Math.round(LAB.clamp((p.x - gbox[0]) / gbox[2] * 2 * HMAX - HMAX, -HMAX, HMAX) * 20) / 20;
          auto = null; LAB.$('h-auto').textContent = 'Run a full cycle';
          var el = LAB.$('h-H'); el.value = v; LAB.$('h-H-out').textContent = v.toFixed(2) + ' kA/m'; setH(v); update();
        },
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
