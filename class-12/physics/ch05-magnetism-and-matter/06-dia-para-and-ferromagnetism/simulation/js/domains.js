/* Activity 2: domains, the Curie temperature and Curie's law.
   A crystal model: each cell is a group of atoms whose moment points along one of four easy directions.
   Neighbours want to line up (exchange coupling J), the applied field favours "right", heat jumbles them
   (Monte Carlo at temperature T). Below T_c, lined-up regions — domains — form by themselves; above T_c they
   melt and the material is paramagnetic. With no coupling at all (a paramagnetic salt) M = C B₀/T. */
(function () {
  var C = LAB.COLORS, COLS = 36, ROWS = 24, NC = COLS * ROWS, TC_SIM = 1.1346;   // exact T_c of the 4-state clock model (J = 1)
  var MATS = { fe: { name: 'Iron', Tc: 1043, Tmax: 1500 }, gd: { name: 'Gadolinium', Tc: 317, Tmax: 500 }, para: { name: 'Paramagnetic salt', Tc: 0, Tmax: 300 } };
  var COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1];
  var st, s = 1, mat = 'fe', T = 300, hf = 0, spins = new Int8Array(NC), Mavg = 0, trail = [], tAcc = 0, tick = 0;

  function randomise() { for (var i = 0; i < NC; i++) spins[i] = Math.floor(Math.random() * 4); Mavg = 0; }
  function params() {
    var m = MATS[mat];
    if (mat === 'para') { var Bt = hf * 2, x = 6.49e-23 * Bt / (1.381e-23 * Math.max(T, 0.5)); return { J: 0, h: x, T: 1 }; }   // B up to 2 T, moment 7 μ_B per ion (a Gd³⁺ salt)
    return { J: 1, h: hf * 0.6, T: Math.max(0.02, T / m.Tc * TC_SIM) };
  }
  function sweep(n) {
    var p = params();
    for (var k = 0; k < n * NC; k++) {
      var i = (Math.random() * NC) | 0, r = (i / COLS) | 0, c = i - r * COLS, o = spins[i], nw = (o + 1 + ((Math.random() * 3) | 0)) % 4;
      var nb = [spins[r * COLS + (c + 1) % COLS], spins[r * COLS + (c + COLS - 1) % COLS], spins[((r + 1) % ROWS) * COLS + c], spins[((r + ROWS - 1) % ROWS) * COLS + c]];
      var dE = -p.h * (COS[nw] - COS[o]);
      for (var q = 0; q < 4; q++) dE -= p.J * (COS[(nw - nb[q] + 4) % 4] - COS[(o - nb[q] + 4) % 4]);
      if (dE <= 0 || Math.random() < Math.exp(-dE / p.T)) spins[i] = nw;
    }
  }
  function mNow() { var c = 0; for (var i = 0; i < NC; i++) c += COS[spins[i]]; return c / NC; }
  function curie() { var p = params(); return Math.tanh(p.h / 2); }   // exact M for independent 4-direction moments

  function update() {
    var m = MATS[mat], ferro = mat !== 'para', above = ferro && T > m.Tc;
    LAB.$('d-T').innerHTML = T + ' K <small>(' + (T - 273) + ' °C)</small>';
    LAB.$('d-Tc').innerHTML = ferro ? m.Tc + ' K <small>(' + (m.Tc - 273) + ' °C)</small>' : 'none (no coupling)';
    LAB.$('d-state').innerHTML = '<span class="tag ' + (ferro && !above ? 'pos' : '') + '">' + (ferro ? (above ? 'paramagnetic (above T<sub>c</sub>)' : 'ferromagnetic') : 'paramagnetic') + '</span>';
    LAB.$('d-M').textContent = (Mavg < -0.005 ? '−' : '') + Math.abs(Mavg * 100).toFixed(0) + '% of saturation';
    var f;
    if (!ferro) f = '<span class="eq">Curie\'s law: M = C B<sub>0</sub> / T,  χ = Cμ<sub>0</sub> / T</span><br>B<sub>0</sub> = ' + (hf * 2).toFixed(2) + ' T, T = ' + T + ' K → expected M ≈ <b>' + (curie() * 100).toFixed(1) + '%</b> of saturation<br>Double T and M halves (while M is small). Model salt: 7 μ<sub>B</sub> per ion.';
    else f = '<span class="eq">T &lt; T<sub>c</sub>: domains, M stays after the field is removed</span><br><span class="eq">T &gt; T<sub>c</sub>: paramagnetic, χ = C / (T − T<sub>c</sub>)</span><br>' + m.name + ': T<sub>c</sub> = ' + m.Tc + ' K, now T/T<sub>c</sub> = <b>' + (T / m.Tc).toFixed(2) + '</b>';
    LAB.$('d-formula').innerHTML = f;
    var x;
    if (!ferro) x = 'In a paramagnetic salt the atomic moments do not talk to each other. The field lines them up a little, heat jumbles them, so M depends on B<sub>0</sub>/T: <b>Curie\'s law</b>. At room temperature the alignment is tiny; cool it to a few kelvin and a strong field lines up most moments.' + (hf === 0 ? ' Turn on the field.' : '');
    else if (above) x = 'Above the <b>Curie temperature</b> (' + m.Tc + ' K) heat wins over the coupling between neighbours: the domains melt into a jumble and ' + m.name.toLowerCase() + ' behaves as a <b>paramagnet</b>. A field now gives only a weak M, which falls as T rises, χ = C/(T − T<sub>c</sub>). Cool it below T<sub>c</sub> and watch domains reappear.';
    else if (hf === 0) x = 'Below T<sub>c</sub>, neighbouring moments line up by themselves into <b>domains</b> (patches of one colour), each fully magnetised. The domains point different ways, so a fresh sample has little net M. Now apply a field.' + (Mavg > 0.5 ? ' Notice that after you removed the field the sample <b>stayed magnetised</b>: that is a permanent magnet.' : '');
    else x = 'The applied field favours moments pointing right (crimson). Domains already pointing that way <b>grow</b> as their walls move, and others turn, so M rises towards saturation. ' + (mat === 'gd' ? 'Gadolinium\'s Curie point is only 317 K (44 °C): warm it a little and it stops being ferromagnetic!' : 'Try heating iron above 1043 K.');
    LAB.$('d-explain').innerHTML = x;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    sweep(2);
    var mn = mNow(); Mavg += (mn - Mavg) * Math.min(1, dt * 3);
    tAcc += dt;
    if (tAcc > 0.25) { tAcc = 0; trail.push([T, Mavg]); if (trail.length > 160) trail.shift(); if (++tick % 2 === 0) update(); }
    var wide = w >= 620, gx, gy, gw, gh, cell, ox, oy;
    if (wide) { cell = Math.min((w * 0.6 - 30) / COLS, (h - 110) / ROWS); ox = 20; oy = 64 + (h - 64 - 40 - cell * ROWS) / 2; gx = ox + cell * COLS + 70; gw = w - gx - 24; gh = Math.min(170, h * 0.36); gy = h * 0.3; }
    else { gh = LAB.clamp(h * 0.18, 60, 96); gy = h - gh - 40; cell = Math.min((w - 24) / COLS, (gy - 30 - 64) / ROWS); ox = (w - cell * COLS) / 2; oy = 62; gx = 52; gw = w - 76; }
    var fills = ['#f6c1cc', '#e2e7ef', '#c2daf6', '#d2d9e4'];
    for (var i = 0; i < NC; i++) {
      var r = (i / COLS) | 0, c = i - r * COLS;
      ctx.fillStyle = fills[spins[i]]; ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.5, cell + 0.5);
    }
    // arrows: one per cell if big enough, else one per 2×2 block showing its average direction
    var blk = cell >= 11 ? 1 : 2, L = cell * blk * 0.7;
    for (var br = 0; br < ROWS; br += blk) for (var bc = 0; bc < COLS; bc += blk) {
      var sx = 0, sy = 0;
      for (var dr = 0; dr < blk; dr++) for (var dc = 0; dc < blk; dc++) { var v = spins[(br + dr) * COLS + bc + dc]; sx += COS[v]; sy += SIN[v]; }
      var mag = Math.hypot(sx, sy) / (blk * blk);
      if (mag < 0.3) continue;
      var a = Math.atan2(-sy, sx), x0 = ox + (bc + blk / 2) * cell, y0 = oy + (br + blk / 2) * cell;
      LAB.arrow(ctx, x0 - Math.cos(a) * L / 2, y0 - Math.sin(a) * L / 2, Math.cos(a) * L, Math.sin(a) * L, sx / (blk * blk) > 0.7 ? '#8a0e27' : 'rgba(0,33,71,.55)', 1.4);
    }
    ctx.strokeStyle = 'rgba(0,33,71,.4)'; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, cell * COLS, cell * ROWS);
    if (hf > 0) LAB.pill(ctx, 'applied field  →', ox + cell * COLS, oy + cell * ROWS + 16, { align: 'right', bg: '#fff', color: C.oxford, size: 11 });
    // M–T graph with the recent history
    var m = MATS[mat];
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: 0, x1: m.Tmax, y0: 0, y1: 1, xl: 'T (K)', yl: 'M / Mₛ', xt: [0, m.Tmax / 2, m.Tmax], yt: [0, 1] });
    if (m.Tc) { LAB.dashed(ctx, g.x(m.Tc), gy, g.x(m.Tc), gy + gh, 'rgba(220,20,60,.6)', 1.4); LAB.label(ctx, 'Tc', g.x(m.Tc) + 3, gy + 8, { size: 10.5, align: 'left', color: C.pos }); }
    else LAB.plot(ctx, g, function (t) { var x = 6.49e-23 * hf * 2 / (1.381e-23 * Math.max(t, 0.5)); return Math.tanh(x / 2); }, 1, m.Tmax, 'rgba(220,20,60,.6)', 1.6, [gx, gy, gw, gh]);
    trail.forEach(function (p, i) { ctx.fillStyle = 'rgba(0,33,71,' + (0.15 + 0.6 * i / trail.length).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(g.x(LAB.clamp(p[0], 0, m.Tmax)), g.y(LAB.clamp(Math.abs(p[1]), 0, 1)), 2.5, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(g.x(T), g.y(LAB.clamp(Math.abs(Mavg), 0, 1)), 5, 0, Math.PI * 2); ctx.fill();
  }

  var setT;
  LAB.register('domains', {
    init: function () {
      st = LAB.canvas(LAB.$('c-domains'), function (x) { st = x; });
      randomise();
      setT = LAB.range('d-Tr', function (v) { return v + ' K'; }, function (v) { T = v; update(); });
      LAB.range('d-h', function (v) { return mat === 'para' ? (v / 50).toFixed(2) + ' T' : v + '%'; }, function (v) { hf = v / 100; update(); });
      LAB.seg('d-mat', function (v) {
        mat = v; var m = MATS[v], el = LAB.$('d-Tr');
        el.max = m.Tmax; el.min = v === 'para' ? 2 : 50; el.step = v === 'para' ? 1 : 10;
        setT(v === 'para' ? 20 : v === 'gd' ? 250 : 300);
        var hh = LAB.$('d-h'); hh.dispatchEvent(new Event('input'));
        randomise(); trail = []; update();
      });
      LAB.$('d-new').addEventListener('click', function () { randomise(); trail = []; update(); });
      LAB.$('d-off').addEventListener('click', function () { var hh = LAB.$('d-h'); hh.value = 0; hh.dispatchEvent(new Event('input')); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
