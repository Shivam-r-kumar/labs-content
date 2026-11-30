/* Activity 3: flux of a point charge through each face of a cube, found by numerically integrating
   E · dS over every face (60 × 60 grid). Total = q/ε₀ inside, a fraction on the surface, 0 outside. */
(function () {
  var st, s = 1, pos = { x: 0, y: 0, z: 0 }, flux = [], setX;
  var FACES = [
    { n: '+x', axis: 'x', sign: 1 }, { n: '−x', axis: 'x', sign: -1 },
    { n: '+y', axis: 'y', sign: 1 }, { n: '−y', axis: 'y', sign: -1 },
    { n: '+z', axis: 'z', sign: 1 }, { n: '−z', axis: 'z', sign: -1 },
  ];
  var PRESETS = { centre: [0, 0, 0], off: [0.5, 0.3, 0.1], face: [1, 0, 0], corner: [1, 1, 1], outside: [1.6, 0, 0] };

  /** Flux through each face in units of q/ε₀: (1/4π) ∫ (r · n) / r³ dS over the face (side 2, centred on the origin). */
  function compute() {
    var N = 60, h = 2 / N;
    flux = FACES.map(function (f) {
      var sum = 0, others = ['x', 'y', 'z'].filter(function (a) { return a !== f.axis; });
      for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
        var p = {}; p[f.axis] = f.sign; p[others[0]] = -1 + (i + 0.5) * h; p[others[1]] = -1 + (j + 0.5) * h;
        var rx = p.x - pos.x, ry = p.y - pos.y, rz = p.z - pos.z, r2 = rx * rx + ry * ry + rz * rz;
        if (r2 < 1e-10) continue;
        var rn = (f.axis === 'x' ? rx : f.axis === 'y' ? ry : rz) * f.sign;
        sum += rn / (r2 * Math.sqrt(r2)) * h * h;
      }
      return sum / (4 * Math.PI);
    });
  }

  function where() {
    var m = Math.max(Math.abs(pos.x), Math.abs(pos.y), Math.abs(pos.z));
    if (m < 0.999) return 'inside';
    if (m > 1.001) return 'outside';
    var on = ['x', 'y', 'z'].filter(function (a) { return Math.abs(Math.abs(pos[a]) - 1) < 0.001; }).length;
    return on === 1 ? 'face' : on === 2 ? 'edge' : 'corner';
  }
  function frac(v) {
    var fr = [[1, '1'], [0.5, '1/2'], [0.25, '1/4'], [0.125, '1/8'], [1 / 6, '1/6'], [1 / 24, '1/24'], [0, '0']];
    for (var i = 0; i < fr.length; i++) if (Math.abs(Math.abs(v) - fr[i][0]) < 0.004) return (v < 0 ? '−' : '') + fr[i][1];
    return v.toFixed(3);
  }

  function update() {
    compute();
    var total = flux.reduce(function (a, b) { return a + b; }, 0), w = where();
    LAB.$('cu-table').innerHTML = '<table><tr><th>Face</th><th>Flux</th></tr>' +
      FACES.map(function (f, i) { return '<tr><td>' + f.n + '</td><td>' + frac(flux[i]) + '</td></tr>'; }).join('') +
      '<tr><td><b>Total</b></td><td><b>' + frac(total) + ' q/ε₀</b></td></tr></table>';
    var t = {
      inside: 'The charge is <b>inside</b> the cube, so the total flux is <b>q/ε₀</b>, wherever it is inside. Moving it changes how the flux is shared between the faces (nearer faces get more), but never the total.' + (Math.hypot(pos.x, pos.y, pos.z) < 0.01 ? ' At the centre, symmetry splits it equally: <b>q/6ε₀</b> through each face.' : ''),
      face: 'The charge sits <b>on a face</b>. Half of its field lines go into the cube and half go outwards, so the cube gets <b>q/2ε₀</b>. The face it sits on gets no flux: there the field runs along the face.',
      edge: 'On an <b>edge</b>, a quarter of the space around the charge is inside the cube, so the cube gets <b>q/4ε₀</b>.',
      corner: 'At a <b>corner</b>, eight such cubes would fit round the charge, so this one gets <b>q/8ε₀</b>. The three faces touching the corner get zero; the other three share it, q/24ε₀ each.',
      outside: 'The charge is <b>outside</b>: field lines that enter the cube also leave it. Some faces have negative flux (in) and some positive (out), and the <b>total is zero</b>.',
    }[w];
    LAB.$('cu-explain').innerHTML = t;
    LAB.$('cu-x-out').textContent = 'x = ' + pos.x.toFixed(2);
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var S = Math.min(w, h) * 0.24, cx = w * 0.46, cy = h * 0.55, k = 0.42;
    var P = function (x, y, z) { return { x: cx + (x + k * z) * S, y: cy - (y + k * z) * S }; };
    var V = {}; [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { V[x + ',' + y + ',' + z] = P(x, y, z); }); }); });
    var corners = {
      '+x': ['1,-1,-1', '1,1,-1', '1,1,1', '1,-1,1'], '−x': ['-1,-1,-1', '-1,1,-1', '-1,1,1', '-1,-1,1'],
      '+y': ['-1,1,-1', '1,1,-1', '1,1,1', '-1,1,1'], '−y': ['-1,-1,-1', '1,-1,-1', '1,-1,1', '-1,-1,1'],
      '+z': ['-1,-1,1', '1,-1,1', '1,1,1', '-1,1,1'], '−z': ['-1,-1,-1', '1,-1,-1', '1,1,-1', '-1,1,-1'],
    };
    // back faces first, then front ones
    ['+z', '−x', '−y', '+x', '+y', '−z'].forEach(function (n) {
      var i = FACES.findIndex(function (f) { return f.n === n; }), f = flux[i] || 0;
      ctx.beginPath(); corners[n].forEach(function (c, j) { var p = V[c]; if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath();
      ctx.fillStyle = f > 0.002 ? 'rgba(220,20,60,' + Math.min(0.32, 0.05 + f * 1.1) + ')' : f < -0.002 ? 'rgba(31,116,214,' + Math.min(0.32, 0.05 - f * 1.1) + ')' : 'rgba(0,33,71,.04)';
      ctx.fill(); ctx.strokeStyle = 'rgba(0,33,71,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      var c0 = corners[n].reduce(function (a, c) { return { x: a.x + V[c].x / 4, y: a.y + V[c].y / 4 }; }, { x: 0, y: 0 });
      if (n === '+x' || n === '+y' || n === '−z') LAB.pill(ctx, n + ': ' + frac(f), c0.x, c0.y, { bg: '#fff', color: '#002147', size: 11 });
    });
    // the charge with short radial lines
    var Cq = P(pos.x, pos.y, pos.z);
    for (var a = 0; a < 12; a++) { var an = a / 12 * Math.PI * 2; ctx.strokeStyle = 'rgba(220,20,60,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(Cq.x + Math.cos(an) * 14, Cq.y + Math.sin(an) * 14); ctx.lineTo(Cq.x + Math.cos(an) * 34 * s, Cq.y + Math.sin(an) * 34 * s); ctx.stroke(); }
    LAB.chargeBall(ctx, Cq.x, Cq.y, 1, 11, 'q');
    var total = flux.reduce(function (x, y) { return x + y; }, 0);
    LAB.pill(ctx, 'total flux = ' + frac(total) + ' q/ε₀', w / 2, 22 + (w < 500 ? 22 : 0), { size: 12.5 });
    LAB.label(ctx, 'red faces: flux out · blue faces: flux in', w / 2, h - 14, { size: 11.5 });
  }

  LAB.register('cube', {
    init: function () {
      st = LAB.canvas(LAB.$('c-cube'), function (x) { st = x; });
      setX = LAB.range('cu-x', null, function (v) { pos.x = v; update(); });
      document.querySelectorAll('#cu-presets [data-p]').forEach(function (b) {
        b.addEventListener('click', function () { var p = PRESETS[b.dataset.p]; pos = { x: p[0], y: p[1], z: p[2] }; setX(p[0]); });
      });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
