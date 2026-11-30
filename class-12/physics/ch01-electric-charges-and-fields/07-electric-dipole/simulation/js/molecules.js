/* Activity 3: water molecules are permanent dipoles. Thermal jiggling keeps them random; a field
   applies a torque on each, and the stronger the field (or the colder) the better they line up. */
(function () {
  var st, s = 1, E = 0, T = 5, mols = [], avg = 0;

  function gauss() { return Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random()); }
  function build() {
    mols = [];
    var cols = Math.max(5, Math.floor(st.w / (64 * s))), rows = Math.max(4, Math.floor(st.h / (64 * s)));
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++)
      mols.push({ x: (c + 0.5) / cols, y: (r + 0.5) / rows, a: Math.random() * Math.PI * 2 });
  }

  function update() {
    LAB.$('m-al').textContent = Math.round(Math.max(0, avg) * 100) + '%';
    LAB.$('m-net').textContent = Math.abs(avg) < 0.05 ? '≈ 0' : Math.round(avg * mols.length) + ' p (along E)';
    var t;
    if (E === 0) t = 'Each water molecule is a <b>permanent dipole</b>: the oxygen end is slightly negative and the hydrogen end slightly positive. With no field, heat keeps them pointing every which way, so their dipole moments <b>cancel</b> and the water has no overall dipole moment.';
    else t = 'The field puts a <b>torque pE sin θ</b> on every molecule, turning it to point along E. Heat keeps knocking them out of line, so the alignment is a tug-of-war: a <b>stronger field</b> or a <b>lower temperature</b> lines up more of them. The lined-up dipoles give the water an overall dipole moment, which is why water weakens the field inside it (its εᵣ is about 80).';
    LAB.$('m-explain').innerHTML = t;
  }

  function water(ctx, x, y, a, r) {
    // O at the centre-back, two H atoms forming a 104.5° angle; p points from O towards the H side
    var hx = Math.cos(a), hy = -Math.sin(a), spread = 0.91;
    ctx.fillStyle = '#f6f8fb';
    [[a + spread], [a - spread]].forEach(function (b) {
      var bx = x + Math.cos(b[0]) * r * 0.95, by = y - Math.sin(b[0]) * r * 0.95;
      ctx.beginPath(); ctx.arc(bx, by, r * 0.45, 0, 7); ctx.fillStyle = '#ffd9df'; ctx.fill(); ctx.strokeStyle = 'rgba(220,20,60,.6)'; ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, 7); ctx.fillStyle = '#cfe3ff'; ctx.fill(); ctx.strokeStyle = 'rgba(31,116,214,.7)'; ctx.stroke();
    LAB.arrow(ctx, x - hx * r * 0.2, y - hy * r * 0.2, hx * r * 1.3, hy * r * 1.3, '#002147', 1.8);
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    if (E > 0) { ctx.save(); ctx.globalAlpha = 0.12 + E * 0.03; for (var y = 18; y < h; y += 38 * s) LAB.arrow(ctx, 6, y, w - 12, 0, '#56677f', 1.4); ctx.restore(); }
    var sum = 0, sub = Math.min(dt, 0.05);
    mols.forEach(function (mo) {
      mo.a += (-E * 1.1 * Math.sin(mo.a)) * sub + gauss() * Math.sqrt(sub) * (0.25 + T * 0.32);
      sum += Math.cos(mo.a);
      water(ctx, mo.x * w, mo.y * h, mo.a, 14 * Math.max(0.75, s));
    });
    avg += (sum / mols.length - avg) * Math.min(1, dt * 3);
    if (E > 0) LAB.pill(ctx, 'E →', w - 12, 18, { align: 'right', size: 12 });
  }

  var last = 0;
  LAB.register('molecules', {
    init: function () {
      st = LAB.canvas(LAB.$('c-molecules'), function (x, first) { st = x; s = LAB.scale(st); build(); });
      LAB.range('m-E', function (v) { return v === 0 ? 'off' : 'level ' + v + ' of 10'; }, function (v) { E = v; update(); });
      LAB.range('m-T', function (v) { return v === 0 ? 'very cold' : v < 4 ? 'cold' : v < 7 ? 'room temperature' : 'hot'; }, function (v) { T = v; update(); });
    },
    frame: function (dt) {
      if (!st.w) return;
      frame(dt);
      last += dt; if (last > 0.25) { last = 0; update(); }
    },
    show: function () { st.resize(); },
  });
})();
