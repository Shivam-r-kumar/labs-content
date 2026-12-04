/* Activity 3: compare materials by their susceptibility χ. A sample fills the middle of a solenoid
   (H = nI fixed). A sensitive probe compares B with the sample in to B₀ in vacuum: B/B₀ = μ_r = 1 + χ.
   χ values at 300 K from NCERT Table 5.2; the iron value is typical and depends on H. */
(function () {
  var C = LAB.COLORS, MU0 = SOL.MU0, N = 500, I = 0.5;
  var MATS = {
    vac: { name: 'Vacuum', chi: 0 },
    bi: { name: 'Bismuth', chi: -1.66e-5 },
    cu: { name: 'Copper', chi: -9.8e-6 },
    ag: { name: 'Silver', chi: -2.6e-5 },
    al: { name: 'Aluminium', chi: 2.3e-5 },
    o2: { name: 'Oxygen (STP)', chi: 2.1e-6 },
    pt: { name: 'Platinum', chi: 2.9e-4 },
    fe: { name: 'Iron', chi: 5000 },
  };
  var st, s = 1, cur = 'vac', slide = 1, rows = [], base = SOL.angles(40), phase = 0;

  function cls(chi) { return chi === 0 ? '—' : chi < 0 ? 'diamagnetic' : chi < 0.01 ? 'paramagnetic' : 'ferromagnetic'; }
  function ratio(chi) { return chi > 1 ? (1 + chi).toFixed(0) : (1 + chi).toFixed(7); }
  function chiTxt(chi) { return chi === 0 ? '0' : chi > 1 ? (+chi.toPrecision(3)) + '' : LAB.sci(chi, 2, true); }

  function update() {
    var m = MATS[cur], H = N * I, B0 = MU0 * H, B = B0 * (1 + m.chi);
    LAB.$('x-B0').innerHTML = SOL.tesla(B0);
    LAB.$('x-B').innerHTML = m.chi > 1 ? SOL.tesla(B) : (B * 1e3).toFixed(7) + ' mT';
    LAB.$('x-r').innerHTML = ratio(m.chi);
    LAB.$('x-chi').innerHTML = chiTxt(m.chi) + (m.chi ? ' <small>(' + cls(m.chi) + ')</small>' : '');
    var f = '<span class="eq">B/B<sub>0</sub> = μ<sub>r</sub> = 1 + χ</span>  ⇒  <span class="eq">χ = B/B<sub>0</sub> − 1</span><br>= ' + ratio(m.chi) + ' − 1 = <b>' + chiTxt(m.chi) + '</b>' +
      '<br>H = nI = ' + N + ' × ' + I + ' = ' + (N * I) + ' A m<sup>−1</sup> in every test; M = χH = <b>' + (m.chi ? LAB.sci(m.chi * H, 2, true) : '0') + ' A m<sup>−1</sup></b>';
    if (rows.length) f += '<table><tr><th>Sample</th><th>B/B₀</th><th>χ</th><th>Type</th></tr>' + rows.map(function (r) {
      return '<tr><td>' + r.name + '</td><td>' + ratio(r.chi) + '</td><td>' + chiTxt(r.chi) + '</td><td>' + cls(r.chi) + '</td></tr>';
    }).join('') + '</table>';
    LAB.$('x-formula').innerHTML = f;
    var x, kinds = {};
    rows.forEach(function (r) { if (r.chi) kinds[cls(r.chi)] = 1; });
    if (cur === 'vac') x = 'With nothing in the coil the probe reads B<sub>0</sub> = μ<sub>0</sub>nI. Pick a sample: it slides into the coil and the probe compares the new B with B<sub>0</sub>. Their ratio is the <b>relative permeability μ<sub>r</sub></b>, and χ = μ<sub>r</sub> − 1.';
    else if (m.chi < 0) x = m.name + ' makes B a tiny bit <b>smaller</b> (by ' + (-m.chi * 1e6).toFixed(1) + ' parts per million): χ is small and <b>negative</b>. Its atoms gain small induced moments <b>opposite</b> to the field, so M points against H. This is <b>diamagnetism</b>.';
    else if (m.chi < 0.01) x = m.name + ' makes B a tiny bit <b>bigger</b> (by ' + (m.chi * 1e6).toFixed(1) + ' parts per million): χ is small and <b>positive</b>. Its atoms have permanent moments that line up slightly with the field. This is <b>paramagnetism</b>.';
    else x = 'Iron makes B about <b>' + (1 + m.chi).toFixed(0) + ' times</b> bigger: χ ≫ 1. Whole regions (domains) of lined-up atomic moments swing round to follow H. This is <b>ferromagnetism</b> — used in electromagnet and transformer cores.';
    if (Object.keys(kinds).length === 3) x += ' Your table now shows all three groups: <b>χ &lt; 0</b> diamagnetic, <b>0 &lt; χ ≪ 1</b> paramagnetic, <b>χ ≫ 1</b> ferromagnetic.';
    else if (cur !== 'vac') x += ' Press <b>Record</b> to add it to your table.';
    LAB.$('x-explain').innerHTML = x;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    phase += dt * 0.6;
    if (slide < 1) { slide = Math.min(1, slide + dt / 0.8); if (slide >= 1) update(); }
    var m = MATS[cur], wide = w >= 620;
    var x0 = 30, x1 = wide ? w * 0.6 : w - 30, R = wide ? Math.min(h * 0.2, 86) : LAB.clamp((h - 64 - 160) / 2 * 0.8, 40, 70);
    var cy = wide ? h * 0.5 : 72 + R + 14, ch = R * 1.5, nT = LAB.clamp(Math.round(16 * (x1 - x0) / 520), 6, 20);
    SOL.back(ctx, x0, x1, cy, R, nT);
    // sample block slides in from the left
    var sw = (x1 - x0) * 0.46, sx = (x0 + x1) / 2 - sw / 2, e = slide * slide * (3 - 2 * slide), off = (1 - e) * (sx - x0 + sw + 40);
    var colors = { vac: null, bi: '#d9c6d6', cu: '#d99a6c', ag: '#dfe3e8', al: '#cfd6de', o2: 'rgba(160,200,255,.35)', pt: '#e6e6e0', fe: '#9aa3ad' };
    var nl = m.chi > 1 && slide >= 1 ? 13 : 5;
    SOL.lines(ctx, x0 - 16, x1 + 16, cy, ch * 0.92, nl, m.chi > 1 && slide >= 1 ? 'rgba(220,20,60,.55)' : 'rgba(0,33,71,.4)', phase);
    if (colors[cur]) {
      SOL.core(ctx, sx - off, sx - off + sw, cy, ch, colors[cur]);
      // atomic moments: dia small and opposite, para a slight lean, ferro lined up
      var cols = 8, rws = 4, sp = sw / cols;
      for (var i = 0; i < cols * rws; i++) {
        var px = sx - off + (i % cols + 0.5) * sp, py = cy - ch / 2 + (Math.floor(i / cols) + 0.5) * ch / rws, ang, col, len = Math.min(sp, ch / rws) * 0.6;
        if (m.chi < 0) { ang = Math.PI; col = C.neg; len *= 0.55; }
        else if (m.chi < 0.01) { ang = base[i] * 0.75; col = 'rgba(0,33,71,.6)'; }
        else { ang = base[i] * 0.04; col = '#8a0e27'; }
        SOL.dipole(ctx, px, py, ang, len, col);
      }
      LAB.pill(ctx, m.name, (x0 + x1) / 2 - off, cy - R - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
    } else LAB.pill(ctx, 'empty coil (vacuum)', (x0 + x1) / 2, cy - R - 16, { bg: '#fff', color: C.oxford, size: 11.5 });
    SOL.front(ctx, x0, x1, cy, R, nT, 1, phase);
    // probe in the middle of the sample
    var pX = (x0 + x1) / 2;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pX, cy); ctx.lineTo(pX, cy + R + 26); ctx.stroke();
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(pX, cy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    // digital meter
    var mw = wide ? Math.min(250, w - x1 - 50) : Math.min(260, w - 40), mh = 92, mx = wide ? x1 + 30 : (w - mw) / 2, my = wide ? cy - mh / 2 : cy + R + 30;
    ctx.save(); ctx.fillStyle = C.oxford; LAB.roundRect(ctx, mx, my, mw, mh, 12); ctx.fill(); ctx.restore();
    var shown = slide >= 1 ? m.chi : 0;
    LAB.label(ctx, 'B / B₀  (= μᵣ)', mx + 14, my + 18, { size: 11.5, align: 'left', color: '#c9d6ea' });
    LAB.label(ctx, ratio(shown), mx + mw / 2, my + 48, { size: 24, weight: 800, color: C.yellow });
    LAB.label(ctx, shown ? 'change: ' + (shown > 1 ? '× ' + (1 + shown).toFixed(0) : (shown > 0 ? '+' : '−') + Math.abs(shown * 1e6).toFixed(1) + ' ppm') : 'reference: vacuum', mx + mw / 2, my + 76, { size: 11, color: '#c9d6ea' });
  }

  LAB.register('materials', {
    init: function () {
      st = LAB.canvas(LAB.$('c-materials'), function (x) { st = x; });
      LAB.$('x-pick').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          LAB.$('x-pick').querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
          cur = b.dataset.v; slide = cur === 'vac' ? 1 : 0; update();
        });
      });
      LAB.$('x-rec').addEventListener('click', function () {
        if (cur === 'vac' || rows.some(function (r) { return r.name === MATS[cur].name; })) return;
        rows.push(MATS[cur]); update();
      });
      LAB.$('x-clear').addEventListener('click', function () { rows = []; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
