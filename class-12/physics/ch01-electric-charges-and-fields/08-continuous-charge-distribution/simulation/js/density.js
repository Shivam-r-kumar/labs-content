/* Activity 2: linear, surface and volume charge density. The dot pattern is a picture of the
   smeared charge: the same Q in a smaller object looks denser. */
(function () {
  var st, s = 1, kind = 'line', Q = 6, size = 10, dots = [], seed = 1;

  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function names() {
    return {
      line: { sym: 'λ', unit: 'C/m', what: 'Length L', el: 'dl', formula: 'λ = Q / L', piece: 'dq = λ dl' },
      surface: { sym: 'σ', unit: 'C/m²', what: 'Radius R', el: 'dS', formula: 'σ = Q / (πR²)', piece: 'dq = σ dS' },
      volume: { sym: 'ρ', unit: 'C/m³', what: 'Radius R', el: 'dV', formula: 'ρ = Q / (4⁄3 πR³)', piece: 'dq = ρ dV' },
    }[kind];
  }
  function density() {
    var q = Q * 1e-9, r = size / 100;
    if (kind === 'line') return { v: q / r, geo: 'L = ' + size + ' cm = ' + r.toFixed(2) + ' m', g: r };
    if (kind === 'surface') { var A = Math.PI * r * r; return { v: q / A, geo: 'A = πR² = ' + LAB.sci(A, 2) + ' m²', g: A }; }
    var V = 4 / 3 * Math.PI * r * r * r; return { v: q / V, geo: 'V = 4⁄3 πR³ = ' + LAB.sci(V, 2) + ' m³', g: V };
  }

  function rebuild() {
    seed = 7; dots = [];
    var n = Q * 12;
    for (var i = 0; i < n; i++) dots.push({ a: rnd(), b: rnd(), c: rnd() });
    update();
  }

  function update() {
    var N = names(), D = density();
    LAB.$('dn-size-label').firstChild.textContent = N.what + ' ';
    LAB.$('dn-size-out').textContent = size + ' cm';
    var small = kind === 'line' ? '1 mm piece: dq = λ × 10⁻³ m' : kind === 'surface' ? '1 mm² patch: dq = σ × 10⁻⁶ m²' : '1 mm³ cube: dq = ρ × 10⁻⁹ m³';
    var dq = D.v * (kind === 'line' ? 1e-3 : kind === 'surface' ? 1e-6 : 1e-9);
    LAB.$('dn-formula').innerHTML = '<span class="eq">' + N.formula + '</span><br>Q = ' + Q + ' nC, ' + D.geo + '<br>' + N.sym + ' = <b class="big" style="font-size:18px">' + LAB.sci(D.v, 2) + ' ' + N.unit + '</b><br>' + small + ' = ' + LAB.sci(dq, 2) + ' C' + (dq < 1.602e-19 * 1000 ? '' : ' (about ' + LAB.sci(dq / 1.602e-19, 1) + ' electrons\' worth)');
    var t = {
      line: 'Charge spread along a thin rod or wire is described by its <b>linear charge density λ</b>, the charge per metre. ',
      surface: 'Charge spread over a surface (a sheet, a disc, the outside of a conductor) is described by its <b>surface charge density σ</b>, the charge per square metre. ',
      volume: 'Charge spread through a solid is described by its <b>volume charge density ρ</b>, the charge per cubic metre. ',
    }[kind];
    t += 'Each tiny piece ' + N.el + ' holds <b>' + N.piece + '</b> and acts like a point charge, so its field is k dq / r². Adding up (integrating) all the pieces gives the field of the whole object. Make the object smaller with the same charge and the density goes up.';
    LAB.$('dn-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var cx = w / 2, cy = h * 0.47, maxR = Math.min(w * 0.42, h * 0.38), pr = maxR * (0.25 + 0.75 * size / 20);
    ctx.save();
    if (kind === 'line') {
      ctx.fillStyle = '#fde7ec'; LAB.roundRect(ctx, cx - pr, cy - 10, pr * 2, 20, 10); ctx.fill();
      dots.forEach(function (d) { LAB.charge(ctx, cx - pr + 8 + d.a * (pr * 2 - 16), cy + (d.b - 0.5) * 10, 1, 4); });
      ctx.strokeStyle = LAB.COLORS.yellow; ctx.lineWidth = 3; ctx.strokeRect(cx + pr * 0.3, cy - 16, pr * 0.14, 32);
      LAB.pill(ctx, 'dl', cx + pr * 0.37, cy - 30, { size: 12 });
      LAB.label(ctx, 'L = ' + size + ' cm', cx, cy + 34, { size: 12.5, color: '#002147' });
    } else if (kind === 'surface') {
      ctx.fillStyle = '#fde7ec'; ctx.beginPath(); ctx.ellipse(cx, cy, pr, pr * 0.42, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(220,20,60,.4)'; ctx.stroke();
      dots.forEach(function (d) { var r = Math.sqrt(d.a), a = d.b * Math.PI * 2; LAB.charge(ctx, cx + Math.cos(a) * r * (pr - 6), cy + Math.sin(a) * r * (pr * 0.42 - 4), 1, 3.5); });
      ctx.strokeStyle = LAB.COLORS.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx + pr * 0.45, cy, pr * 0.1, pr * 0.045, 0, 0, 7); ctx.stroke();
      LAB.pill(ctx, 'dS', cx + pr * 0.45, cy - pr * 0.42 * 0.5 - 10, { size: 12 });
      LAB.label(ctx, 'R = ' + size + ' cm', cx, cy + pr * 0.42 + 20, { size: 12.5, color: '#002147' });
    } else {
      var g = ctx.createRadialGradient(cx - pr * 0.35, cy - pr * 0.4, pr * 0.1, cx, cy, pr);
      g.addColorStop(0, '#fff4f6'); g.addColorStop(1, '#f6b7c4'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 7); ctx.fill();
      dots.forEach(function (d) {
        var r = Math.cbrt(d.a) * (pr - 6), th = Math.acos(2 * d.b - 1), ph = d.c * Math.PI * 2;
        LAB.charge(ctx, cx + r * Math.sin(th) * Math.cos(ph), cy + r * Math.cos(th), 1, 3.5, 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(th) * Math.sin(ph)));
      });
      ctx.strokeStyle = LAB.COLORS.yellow; ctx.lineWidth = 3; ctx.strokeRect(cx + pr * 0.25, cy - pr * 0.25, pr * 0.16, pr * 0.16);
      LAB.pill(ctx, 'dV', cx + pr * 0.33, cy - pr * 0.25 - 14, { size: 12 });
      LAB.label(ctx, 'R = ' + size + ' cm', cx, cy + pr + 20, { size: 12.5, color: '#002147' });
    }
    ctx.restore();
    LAB.label(ctx, 'each dot stands for a share of Q = ' + Q + ' nC (not single electrons)', w / 2, h - 16, { size: 11.5 });
  }

  LAB.register('density', {
    init: function () {
      st = LAB.canvas(LAB.$('c-density'), function (x) { st = x; });
      LAB.seg('dn-kind', function (v) { kind = v; rebuild(); });
      LAB.range('dn-q', function (v) { return v + ' nC'; }, function (v) { Q = v; rebuild(); });
      LAB.range('dn-size', function (v) { return v + ' cm'; }, function (v) { size = v; update(); });
      rebuild();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
