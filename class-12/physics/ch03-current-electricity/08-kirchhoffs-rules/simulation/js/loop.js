/* Activity 2: the loop rule. A walker goes round a loop (ε1 left, R1 top, ε2 right, R2 bottom) from A,
   adding the rise or drop of potential across each element. The potential graph returns to zero: ΣΔV = 0.
   Signs: resistor walked along I: −IR (against I: +IR); cell walked − to +: +ε (+ to −: −ε). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E1 = 9, E2 = 3, s2 = -1, R1 = 4, R2 = 2, dir = 1, u = 0, anim = false, phase = 0, geo = null, drag = false;

  function cur() { return (E1 + s2 * E2) / (R1 + R2); }
  function v2(x) { return (x < 0 ? '−' : x > 0 ? '+' : '') + Math.abs(x).toFixed(2) + ' V'; }

  /** Loop geometry and the elements in clockwise order, with the clockwise potential change of each. */
  function build(x0, x1, y0, y1, rh) {
    var Lv = y1 - y0, Lh = x1 - x0, L = 2 * (Lv + Lh), I = cur();
    var els = [
      { name: 'ε₁', kind: 'cell', c: Lv / 2, h: 8, dv: E1 },
      { name: 'R₁', kind: 'res', c: Lv + Lh / 2, h: rh, dv: -I * R1, R: R1 },
      { name: 'ε₂', kind: 'cell', c: Lv + Lh + Lv / 2, h: 8, dv: s2 * E2 },
      { name: 'R₂', kind: 'res', c: 2 * Lv + Lh + Lh / 2, h: rh, dv: -I * R2, R: R2 },
    ];
    var corners = dir > 0 ? [['A', 0], ['B', Lv], ['C', Lv + Lh], ['D', 2 * Lv + Lh], ['A', L]] : [['A', 0], ['D', Lh], ['C', Lh + Lv], ['B', 2 * Lh + Lv], ['A', L]];
    return { x0: x0, x1: x1, y0: y0, y1: y1, L: L, Lv: Lv, Lh: Lh, I: I, els: els, corners: corners, path: CIRC.path([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], true) };
  }
  /** Fraction of an element passed after walking a distance uu, and the change it adds. */
  function passed(g, e, uu) {
    var a = e.c - e.h, b = e.c + e.h;
    if (dir > 0) return LAB.clamp((uu - a) / (b - a), 0, 1);
    var d = g.L - uu;
    return LAB.clamp((b - d) / (b - a), 0, 1);
  }
  function Vwalk(g, uu) { return g.els.reduce(function (acc, e) { return acc + passed(g, e, uu) * e.dv * dir; }, 0); }
  function order(g) { return dir > 0 ? g.els : g.els.slice().reverse(); }

  function describe(e) {
    var dv = e.dv * dir, I = cur(), Iw = I * dir;
    if (e.kind === 'cell') return 'across ' + e.name + ' from ' + (dv > 0 ? '− to +' : '+ to −') + ': <b>' + v2(dv) + '</b>';
    return 'across ' + e.name + ' ' + (Iw >= 0 ? 'along I: −IR' : 'against I: +IR') + ' = <b>' + v2(dv) + '</b>';
  }

  function update() {
    var g = geo || build(0, 300, 0, 200, 26), I = cur();
    LAB.$('l-I').textContent = (I < 0 ? '−' : '') + Math.abs(I).toFixed(2) + ' A' + (I < 0 ? ' (really anticlockwise)' : '');
    var done = true, rows = order(g).map(function (e) {
      var f = passed(g, e, u);
      if (f < 1) done = false;
      return '<tr><td>' + (f >= 1 ? '✓ ' : f > 0 ? '… ' : '') + describe(e) + '</td></tr>';
    });
    LAB.$('l-terms').innerHTML = '<table>' + rows.join('') + '</table>Rules: cell − to + is <b>+ε</b>; resistor along the current is <b>−IR</b>.';
    var V = Vwalk(g, u);
    LAB.$('l-sum').textContent = v2(Math.abs(V) < 0.005 ? 0 : V);
    var eq = 'ε₁ − IR₁ ' + (s2 > 0 ? '+' : '−') + ' ε₂ − IR₂ = 0';
    var t;
    if (u <= 0.5) t = 'Start at A and walk all the way round the loop, adding up every <b>rise</b> and <b>drop</b> of potential on the way. Crossing a cell from − to + is a rise of ε; crossing a resistor in the direction of the current is a drop of IR. Press <b>Walk the loop</b> or drag the walker.';
    else if (!done || u < g.L - 0.5) t = 'So far the potential has changed by <b>' + v2(V) + '</b> since A. Keep going: the graph is your potential "rollercoaster", climbing at cells and sliding down across resistors.';
    else t = 'Back at A, the rises and drops add up to <b>zero</b>: you are back at the same potential you started from. That is Kirchhoff\'s loop rule, <b>ΣΔV = 0</b> round any closed loop, which comes from <b>conservation of energy</b>. For this loop: <b>' + eq + '</b>, so I = (ε₁ ' + (s2 > 0 ? '+' : '−') + ' ε₂)/(R₁ + R₂) = ' + I.toFixed(2) + ' A.' +
      (I < 0 ? ' I came out <b>negative</b>, so the current really flows anticlockwise: ε₂ wins. The rule still works whichever direction you assume.' : '') +
      (dir < 0 ? ' Walking anticlockwise flips every sign, but the total is still zero.' : ' Try walking anticlockwise: every sign flips, the total is still zero.');
    LAB.$('l-explain').innerHTML = t;
  }

  function niceTicks(a, b, n) {
    var raw = (b - a) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag, out = [];
    for (var v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(3));
    return out;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 600;
    var x0 = narrow ? 44 : Math.max(60, w * 0.06), x1 = narrow ? w - 44 : w * 0.46, y0 = narrow ? 96 : 110, y1 = narrow ? Math.max(y0 + 110, h * 0.52) : h - 110;
    var rh = LAB.clamp(26 * s, 18, 30);
    var g = geo = build(x0, x1, y0, y1, rh);
    if (anim) { u = Math.min(g.L, u + g.L / 7 * dt); if (u >= g.L) anim = false; update(); }
    else if (u > g.L) u = g.L;
    CIRC.wire(ctx, g.path.pts);
    phase += LAB.clamp(g.I * 30, -200, 200) * dt;
    CIRC.dots(ctx, g.path, phase, 26);
    var ym = (y0 + y1) / 2, xm = (x0 + x1) / 2;
    CIRC.cell(ctx, x0, ym, -Math.PI / 2, 1.1, { side: 1 });
    CIRC.cell(ctx, x1, ym, s2 > 0 ? Math.PI / 2 : -Math.PI / 2, 1.1, { side: s2 > 0 ? 1 : -1 });
    CIRC.resistor(ctx, xm, y0, 0, rh); CIRC.resistor(ctx, xm, y1, 0, rh);
    LAB.label(ctx, 'ε₁ = ' + E1 + ' V', x0 + 30, ym - 26, { size: 12, align: 'left', color: C.oxford, weight: 800 });
    LAB.label(ctx, 'ε₂ = ' + E2 + ' V', x1 - 30, ym - 26, { size: 12, align: 'right', color: C.oxford, weight: 800 });
    LAB.label(ctx, 'R₁ = ' + R1 + ' Ω', xm, y0 - 20, { size: 12, color: C.oxford, weight: 800 });
    LAB.label(ctx, 'R₂ = ' + R2 + ' Ω', xm, y1 + 22, { size: 12, color: C.oxford, weight: 800 });
    LAB.pill(ctx, 'I = ' + Math.abs(g.I).toFixed(2) + ' A ' + (g.I >= 0 ? '↻' : '↺'), xm, ym + 14, { size: 11.5 });
    [['A', x0, y1, -1, 1], ['B', x0, y0, -1, -1], ['C', x1, y0, 1, -1], ['D', x1, y1, 1, 1]].forEach(function (c) {
      CIRC.node(ctx, c[1], c[2], 3.5);
      LAB.label(ctx, c[0], c[1] + c[3] * 13, c[2] + c[4] * 12, { size: 13, weight: 800, color: C.oxford });
    });
    // walker
    var wd = dir > 0 ? u : (g.L - u) % g.L, wp = g.path.at(wd);
    ctx.save(); ctx.shadowColor = 'rgba(0,33,71,.4)'; ctx.shadowBlur = 8;
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(wp.x, wp.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    // potential graph
    var gx, gy, gw, gh;
    if (narrow) { gx = 54; gw = w - gx - 24; gy = y1 + 66; gh = h - gy - 42; }
    else { gx = w * 0.53 + 44; gw = w - gx - 32; gy = 92; gh = h - gy - 70; }
    if (gh < 50) return;
    var n = 240, vals = [], lo = 0, hi = 0;
    for (var i = 0; i <= n; i++) { var vv = Vwalk(g, g.L * i / n); vals.push(vv); lo = Math.min(lo, vv); hi = Math.max(hi, vv); }
    var pad = Math.max(1, (hi - lo) * 0.12); lo -= lo < 0 ? pad : 0; hi += pad;
    var G = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: g.L, y0: lo, y1: hi, yl: 'V − V(A)  (V)', yt: niceTicks(lo, hi, 4) });
    g.corners.forEach(function (c) {
      LAB.dashed(ctx, G.x(c[1]), gy, G.x(c[1]), gy + gh, 'rgba(0,33,71,.15)', 1);
      LAB.label(ctx, c[0], G.x(c[1]), gy + gh + 12, { size: 11.5, weight: 800, color: C.oxford });
    });
    LAB.label(ctx, 'distance walked round the loop', gx + gw, gy + gh + 28, { size: 11, align: 'right', color: C.oxford });
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.22)'; ctx.lineWidth = 2; ctx.beginPath();
    vals.forEach(function (vv, k) { var X = G.x(g.L * k / n), Y = G.y(vv); if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
    ctx.strokeStyle = C.pos; ctx.lineWidth = 3; ctx.beginPath();
    var m = Math.round(u / g.L * n);
    for (var k = 0; k <= m; k++) { var X = G.x(g.L * k / n), Y = G.y(vals[k]); if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.lineTo(G.x(u), G.y(Vwalk(g, u))); ctx.stroke(); ctx.restore();
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(G.x(u), G.y(Vwalk(g, u)), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (u >= g.L - 0.5) LAB.pill(ctx, 'back to 0: ΣΔV = 0', gx + gw - 4, G.y(0) - 18, { size: 11, align: 'right' });
  }

  function hit(p) {
    if (!geo) return null;
    var nn = geo.path.nearest(p.x, p.y);
    return nn.dist < 26 ? nn.d : null;
  }
  function setFrom(d) {
    var nu = dir > 0 ? d : (geo.L - d) % geo.L;
    if (Math.abs(nu - u) > geo.L / 2) return; // no jumping across A
    u = nu; update();
  }

  LAB.register('loop', {
    init: function () {
      var canvas = LAB.$('c-loop');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) !== null; },
        down: function (p) { var d = hit(p); if (d === null) return false; anim = false; drag = true; setFrom(d); },
        move: function (p) { var d = hit(p); if (d !== null) setFrom(d); },
        up: function () { drag = false; },
      });
      var fv = function (v) { return v + ' V'; }, fo = function (v) { return v + ' Ω'; };
      LAB.range('l-E1', fv, function (v) { E1 = v; update(); });
      LAB.range('l-E2', fv, function (v) { E2 = v; update(); });
      LAB.range('l-R1', fo, function (v) { R1 = v; update(); });
      LAB.range('l-R2', fo, function (v) { R2 = v; update(); });
      LAB.seg('l-pol', function (v) { s2 = +v; update(); });
      LAB.seg('l-dir', function (v) { dir = +v; u = 0; anim = false; update(); });
      LAB.$('l-go').addEventListener('click', function () { if (u >= (geo ? geo.L - 0.5 : 0)) u = 0; anim = true; });
      LAB.$('l-reset').addEventListener('click', function () { u = 0; anim = false; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
