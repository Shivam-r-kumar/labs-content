/* Activity 3: dielectric constants of common materials (log-scale bar chart, tap to choose).
   For E₀ = 1000 N/C: χ = K − 1, E = E₀/K, P = ε₀χE. */
(function () {
  var C = LAB.COLORS, E0 = 1000;
  var MATS = [
    { n: 'Vacuum', K: 1, note: 'Vacuum has nothing to polarise, so K = 1 exactly and χ = 0. It is the reference for every other material.' },
    { n: 'Air', K: 1.00059, note: 'Air is so thin that it barely polarises: K is only 0.06% above 1. For most purposes air behaves like vacuum.' },
    { n: 'Polystyrene', K: 2.6, note: 'Polystyrene is made of non-polar molecules, so it is polarised only by induced dipoles. Its K is modest.' },
    { n: 'Paper', K: 3.5, note: 'Paper (and oiled paper) is a cheap dielectric used between the foils of many capacitors.' },
    { n: 'Mica', K: 6, note: 'Mica splits into very thin sheets and withstands high fields, which makes it a classic capacitor dielectric.' },
    { n: 'Glass', K: 7, note: 'Glass has K between about 5 and 10 depending on its type; 7 is typical.' },
    { n: 'Porcelain', K: 7, note: 'Porcelain (K ≈ 6–8) is used for insulators on power lines because it is strong and does not break down easily.' },
    { n: 'Water', K: 80, note: 'Water molecules are strongly <b>polar</b>, so their permanent dipoles line up with the field and cut it by a factor of about 80. That is why water is such a good solvent for salts: it weakens the attraction between the ions by 80 times.' },
  ];
  var st, s = 1, sel = 7, bars = [];

  function update() {
    var m = MATS[sel], chi = m.K - 1, E = E0 / m.K, P = LAB.EPS0 * chi * E;
    LAB.$('t-mat').value = String(sel);
    LAB.$('t-K').textContent = m.K;
    LAB.$('t-chi').textContent = +(chi).toPrecision(3);
    LAB.$('t-E').textContent = +(E.toPrecision(4)) + ' N/C';
    LAB.$('t-P').innerHTML = P === 0 ? '0' : LAB.sci(P, 2, true) + ' C/m²';
    LAB.$('t-formula').innerHTML = '<span class="eq">K = 1 + χ</span>, <span class="eq">P = ε₀χE</span><br>The force between two charges placed in ' + m.n.toLowerCase() + ' is <b>' + (m.K === 1 ? 'the same as' : m.K + ' times weaker than') + '</b> in vacuum.';
    LAB.$('t-explain').innerHTML = m.note + ' The dielectric constant K = ε/ε₀ tells you how many times the material weakens a field (and the force between charges) compared with vacuum. The susceptibility χ = K − 1 measures how easily it is polarised: P = ε₀χE.';
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var labW = Math.min(110, w * 0.28), x0 = 16 + labW, x1 = w - 60 * s - 10, top = w < 480 ? 58 : 56 * s + 6, bot = h - 40;
    var bh = (bot - top) / MATS.length, lmax = Math.log10(100);
    bars = [];
    // log axis ticks 1, 10, 100
    [1, 10, 100].forEach(function (v) {
      var x = x0 + Math.log10(v) / lmax * (x1 - x0);
      LAB.dashed(ctx, x, top - 6, x, bot, 'rgba(0,33,71,.18)', 1);
      LAB.label(ctx, 'K = ' + v, x, bot + 14, { size: 10.5 });
    });
    MATS.forEach(function (m, i) {
      var y = top + i * bh, len = Math.max(3, Math.log10(m.K) / lmax * (x1 - x0)), on = i === sel;
      ctx.fillStyle = on ? C.pos : '#c9d3e1';
      LAB.roundRect(ctx, x0, y + bh * 0.2, len, bh * 0.6, 5); ctx.fill();
      LAB.label(ctx, m.n, x0 - 8, y + bh / 2, { size: 12, align: 'right', color: on ? C.oxford : C.muted, weight: on ? 800 : 600 });
      LAB.label(ctx, String(m.K), x0 + len + 6, y + bh / 2, { size: 11.5, align: 'left', color: C.oxford, weight: on ? 800 : 600 });
      bars.push({ y0: y, y1: y + bh });
    });
    LAB.label(ctx, 'dielectric constant K (log scale)', (x0 + x1) / 2, bot + 30, { size: 11 });
  }

  LAB.register('mat', {
    init: function () {
      var canvas = LAB.$('c-mat'), selEl = LAB.$('t-mat');
      selEl.innerHTML = MATS.map(function (m, i) { return '<option value="' + i + '">' + m.n + ' (K = ' + m.K + ')</option>'; }).join('');
      selEl.addEventListener('change', function () { sel = +selEl.value; update(); });
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { return bars.some(function (b) { return p.y >= b.y0 && p.y < b.y1; }); },
        down: function (p) {
          var i = bars.findIndex(function (b) { return p.y >= b.y0 && p.y < b.y1; });
          if (i < 0) return false;
          sel = i; update();
        },
      });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
