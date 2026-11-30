/* Activity 2: charge on a conductor sits on its surface and crowds where the surface curves most
   sharply. σ (and E = σ/ε₀ just outside) is largest at points: corona discharge, lightning conductors.
   Model: σ ∝ κ^0.5 (κ = curvature), normalised so that the sphere matches E = kQ/R² for R = 10 cm. */
(function () {
  var C = LAB.COLORS, BREAK = 3e6;
  var st, s = 1, kind = 'sphere', Q = 1.0, showField = true, pts = [], stats = {};

  function shape(t) {
    if (kind === 'sphere') return { x: Math.cos(t), y: Math.sin(t) };
    if (kind === 'egg') return { x: Math.cos(t), y: 0.66 * Math.sin(t) * (1 - 0.32 * Math.cos(t)) };
    return { x: Math.cos(t), y: 0.72 * Math.sin(t) * Math.pow(Math.abs(Math.sin(t / 2)), 1.6) };
  }

  /** Samples the outline, its normals, curvature and relative charge density (mean over length = 1). */
  function build() {
    var N = 360, raw = [];
    for (var i = 0; i < N; i++) raw.push(shape(i / N * Math.PI * 2));
    pts = raw.map(function (p, i) {
      var a = raw[(i - 1 + N) % N], b = raw[(i + 1) % N];
      var ab = Math.hypot(b.x - a.x, b.y - a.y), pa = Math.hypot(p.x - a.x, p.y - a.y), pb = Math.hypot(b.x - p.x, b.y - p.y);
      var cross = Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x));
      var k = cross === 0 ? 0 : 2 * cross / (ab * pa * pb);                 // 1/circumradius
      var tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
      return { x: p.x, y: p.y, nx: ty / tl, ny: -tx / tl, k: Math.min(k, 40), ds: ab / 2 };
    });
    // outward normal check (polygon is counter-clockwise in maths axes)
    var len = 0, sum = 0;
    pts.forEach(function (p) { p.w = Math.pow(Math.max(p.k, 0.6), 0.5); len += p.ds; sum += p.w * p.ds; });
    pts.forEach(function (p) { p.sig = p.w * len / sum; });
    var max = pts.reduce(function (m, p) { return p.sig > m.sig ? p : m; }, pts[0]);
    var min = pts.reduce(function (m, p) { return p.sig < m.sig ? p : m; }, pts[0]);
    stats = { max: max, min: min, len: len };
  }

  function Esurf(rel) {
    // sphere of R = 0.1 m: E = kQ/R². Other shapes keep the same total charge and surface length.
    var sphereLen = Math.PI * 2;
    return LAB.K * Q * 1e-6 / 0.01 * rel * sphereLen / stats.len;
  }

  function update() {
    var et = Esurf(stats.max.sig), ef = Esurf(stats.min.sig), ratio = stats.max.sig / stats.min.sig;
    LAB.$('s-tip').innerHTML = Q ? LAB.sci(et, 2, true) + ' N/C' : '0';
    LAB.$('s-tip').className = et > BREAK ? 'pos' : '';
    LAB.$('s-flat').innerHTML = Q ? LAB.sci(ef, 2, true) + ' N/C' : '0';
    LAB.$('s-ratio').textContent = '× ' + ratio.toFixed(1);
    LAB.$('s-formula').innerHTML = '<span class="eq">E = σ/ε₀</span> just outside the surface, pointing straight out.<br>Air breaks down above about <b>3 × 10<sup>6</sup> N/C</b>.';
    var t;
    if (Q === 0) t = 'An uncharged conductor has no excess charge anywhere. Add some charge.';
    else if (kind === 'sphere') t = 'All the extra charge goes to the <b>surface</b> (inside, E must be zero). On a sphere every part of the surface curves equally, so the charge spreads out <b>evenly</b> and the field is the same all round.';
    else t = 'The charge still sits only on the surface, but no longer evenly: it crowds where the surface is most <b>sharply curved</b>. There σ is largest, and so is the field E = σ/ε₀. Here the sharpest point has ' + ratio.toFixed(1) + ' times the field of the flattest part.';
    if (et > BREAK && Q) t += ' At the tip the field is above 3 × 10<sup>6</sup> N/C, so the air nearby is ionised and charge leaks away: <b>corona discharge</b>. A pointed <b>lightning conductor</b> uses this to discharge clouds safely through the earth.';
    else if (kind === 'tear' && Q) t += ' Add more charge and see what happens at the point.';
    LAB.$('s-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var R = Math.min(w * 0.3, h * 0.32), cx = w / 2, cy = h / 2 + 6;
    var P = function (p) { return { x: cx + p.x * R, y: cy - p.y * R }; };
    // corona glow at the tip
    var et = Esurf(stats.max.sig);
    if (Q && et > BREAK) {
      var tp = P(stats.max), gl = ctx.createRadialGradient(tp.x, tp.y, 2, tp.x, tp.y, 46 * s);
      var a = Math.min(0.75, (et / BREAK - 1) * 0.6 + 0.25);
      gl.addColorStop(0, 'rgba(170,120,255,' + a + ')'); gl.addColorStop(1, 'rgba(170,120,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(tp.x, tp.y, 46 * s, 0, Math.PI * 2); ctx.fill();
    }
    // body
    ctx.beginPath();
    pts.forEach(function (p, i) { var q = P(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); });
    ctx.closePath();
    var g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    g.addColorStop(0, '#f3f6fa'); g.addColorStop(1, '#b9c4d4');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#7d879a'; ctx.lineWidth = 2; ctx.stroke();
    LAB.label(ctx, 'E = 0 inside', cx - R * 0.15, cy, { size: 12, color: C.muted });
    // field arrows normal to the surface, length ∝ σ
    if (showField && Q) {
      var maxL = 70 * s, step = Math.round(pts.length / 40);
      for (var i = 0; i < pts.length; i += step) {
        var p = pts[i], q = P(p), L = Math.min(maxL, 16 * s * p.sig * (0.5 + Q / 3));
        // normal in screen coords (y flipped); make sure it points away from the centre
        var nx = p.nx, ny = -p.ny;
        if ((q.x - cx) * nx + (q.y - cy) * ny < 0) { nx = -nx; ny = -ny; }
        LAB.arrow(ctx, q.x + nx * 4, q.y + ny * 4, nx * L, ny * L, 'rgba(0,33,71,.6)', 1.8);
      }
    }
    // charges placed by cumulative σ·ds
    var n = Math.round(Q * 14);
    if (n) {
      var total = pts.reduce(function (a2, p2) { return a2 + p2.sig * p2.ds; }, 0), acc = 0, j = 0;
      for (var m = 0; m < n; m++) {
        var target = (m + 0.5) / n * total;
        while (j < pts.length - 1 && acc + pts[j].sig * pts[j].ds < target) { acc += pts[j].sig * pts[j].ds; j++; }
        var pp = pts[j], qq = P(pp), inx = pp.nx, iny = -pp.ny;
        if ((qq.x - cx) * inx + (qq.y - cy) * iny < 0) { inx = -inx; iny = -iny; }
        LAB.charge(ctx, qq.x - inx * 7, qq.y - iny * 7, 1, 5 * Math.max(0.8, s));
      }
    }
    if (Q && et > BREAK) LAB.pill(ctx, 'corona discharge!', P(stats.max).x - 20 * s, P(stats.max).y - 40 * s, { bg: '#fff', color: '#6b3fc4', size: 12 });
    LAB.label(ctx, 'arrow length ∝ field at the surface', w / 2, h - 14, { size: 11 });
  }

  LAB.register('points', {
    init: function () {
      build();
      st = LAB.canvas(LAB.$('c-points'), function (x) { st = x; });
      LAB.seg('s-shape', function (v) { kind = v; build(); update(); });
      LAB.range('s-Q', function (v) { return v.toFixed(1) + ' μC'; }, function (v) { Q = v; update(); });
      LAB.$('s-field').addEventListener('change', function (e) { showField = e.target.checked; });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
