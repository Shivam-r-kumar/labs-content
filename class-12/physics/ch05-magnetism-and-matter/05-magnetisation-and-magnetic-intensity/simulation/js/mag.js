/* Activity 1: magnetisation M = net magnetic moment per unit volume, for a tiny cube of iron
   (the NCERT exercise: a domain of side 1 μm, ρ = 7.9 g cm⁻³, molar mass 55 g mol⁻¹, 9.27 × 10⁻²⁴ A m² per atom).
   Each arrow stands for a large group of atomic dipoles. Line them up and M grows; make the cube
   bigger and m_net grows but M (per unit volume) does not. */
(function () {
  var C = LAB.COLORS;
  var RHO = 7900, MOLAR = 0.055, NA = 6.022e23, MATOM = 9.27e-24;
  var st, s = 1, f = 0.3, a = 1, n = 6, base = [], t = 0, shown = 0;

  function avg() {           // ⟨cos θ⟩ over the arrows (the sin parts cancel: the base angles are symmetric)
    var c = 0; for (var i = 0; i < base.length; i++) c += Math.cos(base[i] * (1 - f));
    return Math.abs(c / base.length) < 1e-9 ? 0 : c / base.length;
  }
  function data() {
    var V = Math.pow(a * 1e-6, 3), N = RHO * V * NA / MOLAR, k = avg(), mnet = N * MATOM * k;
    return { V: V, N: N, k: k, mmax: N * MATOM, mnet: mnet, M: mnet / V, Mmax: N * MATOM / V };
  }
  function reshape() {
    var nn = Math.max(3, Math.round(6 * a));
    if (nn !== n || base.length !== nn * nn) { n = nn; base = SOL.angles(n * n); }
  }

  function update() {
    var d = data();
    LAB.$('m-V').innerHTML = SOL.num(d.V) + ' m³';
    LAB.$('m-N').innerHTML = SOL.num(d.N);
    LAB.$('m-k').textContent = (d.k * 100).toFixed(0) + '%';
    LAB.$('m-m').innerHTML = SOL.num(d.mnet) + ' A m²';
    LAB.$('m-M').innerHTML = SOL.num(d.M) + ' A m<sup>−1</sup>';
    LAB.$('m-formula').innerHTML = '<span class="eq">N = ρVN<sub>A</sub> / M<sub>molar</sub></span> = 7900 × ' + SOL.num(d.V) + ' × 6.02 × 10<sup>23</sup> / 0.055 = <b>' + SOL.num(d.N) + '</b> atoms' +
      '<br><span class="eq">m<sub>net</sub> = N m<sub>atom</sub> ⟨cos θ⟩</span> = ' + SOL.num(d.N) + ' × 9.27 × 10<sup>−24</sup> × ' + d.k.toFixed(2) + ' = <b>' + SOL.num(d.mnet) + ' A m²</b>' +
      '<br><span class="eq">M = m<sub>net</sub> / V</span> = ' + SOL.num(d.mnet) + ' / ' + SOL.num(d.V) + ' = <b>' + SOL.num(d.M) + ' A m<sup>−1</sup></b>';
    var x;
    if (d.k < 0.005) x = 'The atomic dipoles point every which way, so their moments <b>cancel</b>: the net moment is zero and the cube is <b>unmagnetised</b>, M = 0, even though every atom is a tiny magnet.';
    else if (d.k > 0.995) x = 'Every dipole points the same way: the net moment is as big as it can be and M reaches its <b>maximum</b>, about 8.0 × 10<sup>5</sup> A m<sup>−1</sup> — the NCERT answer for a fully lined-up iron domain. Inside a real domain of iron the atoms really are lined up like this.';
    else x = 'Lining the dipoles up (on average ' + (d.k * 100).toFixed(0) + '% of the way) gives a net magnetic moment m<sub>net</sub>. <b>Magnetisation</b> M is that net moment <b>per unit volume</b>, M = m<sub>net</sub>/V, measured in A m<sup>−1</sup>. It is a vector, pointing along the net moment.';
    if (shown && Math.abs(a - 1) > 0.01) x += ' You changed the size to ' + a.toFixed(2) + ' μm: there are ' + (a > 1 ? 'more' : 'fewer') + ' atoms, so m<sub>net</sub> changed, but <b>M stayed the same</b> — like density, it describes the material, not the size of the piece.';
    LAB.$('m-explain').innerHTML = x;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    t += dt;
    var d = data();
    // cube: front face side ∝ a, with a light top and side for depth
    var top = 72, bottom = h - 128, Smax = Math.min(w * 0.62, (bottom - top) / 1.3), S = Smax * a / 2;
    var dep = S * 0.26, x0 = w / 2 - (S + dep) / 2, y0 = top + dep + (bottom - top - S - dep) / 2;
    ctx.save();
    ctx.fillStyle = '#e4e9f1'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dep, y0 - dep); ctx.lineTo(x0 + S + dep, y0 - dep); ctx.lineTo(x0 + S, y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d3dbe7'; ctx.beginPath(); ctx.moveTo(x0 + S, y0); ctx.lineTo(x0 + S + dep, y0 - dep); ctx.lineTo(x0 + S + dep, y0 + S - dep); ctx.lineTo(x0 + S, y0 + S); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'rgba(0,33,71,.2)'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#f4f6fa'; ctx.fillRect(x0, y0, S, S);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0, S, S);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dep, y0 - dep); ctx.lineTo(x0 + S + dep, y0 - dep); ctx.lineTo(x0 + S + dep, y0 + S - dep); ctx.lineTo(x0 + S, y0 + S);
    ctx.moveTo(x0 + S, y0); ctx.lineTo(x0 + S + dep, y0 - dep); ctx.stroke();
    ctx.restore();
    // dipole arrows (a little thermal jiggle, smaller as they line up)
    var sp = S / n, len = sp * 0.72, jig = 0.22 * (1 - f);
    for (var i = 0; i < n * n; i++) {
      var ang = base[i] * (1 - f) + jig * Math.sin(t * 2.3 + i * 1.7), cxp = x0 + (i % n + 0.5) * sp, cyp = y0 + (Math.floor(i / n) + 0.5) * sp;
      var al = Math.cos(ang), col = al > 0.95 ? C.pos : 'rgba(0,33,71,' + (0.45 + 0.3 * Math.max(0, al)).toFixed(2) + ')';
      SOL.dipole(ctx, cxp, cyp, -ang, len, col);
    }
    // size label
    LAB.dashed(ctx, x0, y0 + S + 12, x0 + S, y0 + S + 12, 'rgba(0,33,71,.5)', 1.2);
    LAB.pill(ctx, 'a = ' + a.toFixed(2) + ' μm', x0 + S / 2, y0 + S + 12, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.label(ctx, 'each arrow ≈ ' + LAB.sci(d.N / (n * n), 1, false) + ' atoms', w / 2, y0 + S + 34, { size: 11 });
    // net moment arrow beside the cube
    if (d.k > 0.01 && w > 300) {
      var ax = Math.min(w - 26, x0 + S + dep + 18), alen = Math.min(70, w - ax - 10) * d.k;
      if (alen > 10) {
        LAB.arrow(ctx, ax, y0 + S / 2, alen, 0, C.pos, 4);
        LAB.label(ctx, 'net moment', ax + 2, y0 + S / 2 - 14, { size: 11.5, align: 'left', color: C.pos });
      }
    }
    // M meter
    var bx = 40, bw = w - 80, by = h - 40, frac = d.k;
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    LAB.roundRect(ctx, bx, by - 8, bw, 16, 8); ctx.fill(); ctx.stroke();
    if (frac > 0.002) { ctx.fillStyle = C.yellow; LAB.roundRect(ctx, bx, by - 8, Math.max(16, bw * frac), 16, 8); ctx.fill(); }
    ctx.restore();
    LAB.label(ctx, 'M', bx - 12, by, { size: 13, weight: 800, color: C.oxford });
    LAB.label(ctx, '0', bx, by + 18, { size: 10.5 });
    LAB.label(ctx, 'max 8.0×10⁵ A/m', bx + bw, by + 18, { size: 10.5, align: 'right' });
    LAB.pill(ctx, 'M = ' + LAB.sci(d.M, 2, false) + ' A/m', LAB.clamp(bx + bw * frac, bx + 70, bx + bw - 70), by - 22, { size: 11.5 });
  }

  LAB.register('mag', {
    init: function () {
      st = LAB.canvas(LAB.$('c-mag'), function (x) { st = x; });
      reshape();
      LAB.range('m-f', function (v) { return v + '%'; }, function (v) { f = v / 100; update(); });
      LAB.range('m-a', function (v) { return v.toFixed(2) + ' μm'; }, function (v) { if (v !== a) shown = 1; a = v; reshape(); update(); });
      LAB.$('m-shuffle').addEventListener('click', function () { base = SOL.angles(n * n); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
