/* Activity 2: temperature dependence of resistivity, T₀ = 20 °C.
   Metals: ρ = ρ₀[1 + α(T − T₀)] (copper α = 3.9 × 10⁻³ K⁻¹, nichrome α = 0.4 × 10⁻³ K⁻¹).
   Silicon (pure): the number of free carriers grows as e^(−E_g/2kT), so ρ ≈ ρ₀ e^{(E_g/2k)(1/T − 1/T₀)}, E_g/2k ≈ 6500 K. */
(function () {
  var C = LAB.COLORS, T0 = 20, EG2K = 6500;
  var MATS = {
    cu: { name: 'Copper', rho0: 1.7e-8, alpha: 3.9e-3, col: '#b8662c' },
    nc: { name: 'Nichrome', rho0: 1.0e-6, alpha: 0.4e-3, col: '#56677f' },
    si: { name: 'Silicon', rho0: 2300, alpha: null, col: '#1f74d6' },
  };
  var st, s = 1, mat = 'cu', T = 20, ions = [], els = [], phase = 0;

  function ratio(id, t) {
    var m = MATS[id];
    if (m.alpha !== null) return 1 + m.alpha * (t - T0);
    return Math.exp(EG2K * (1 / (t + 273.15) - 1 / (T0 + 273.15)));
  }
  function fmtR(r) { return r >= 1e5 ? LAB.sci(r, 2, true) + ' Ω' : r >= 1000 ? (+(r / 1000).toPrecision(3)) + ' kΩ' : (+r.toPrecision(4)) + ' Ω'; }
  function plainR(r) { return r >= 1e5 ? LAB.sci(r, 2, false) + ' Ω' : r >= 1000 ? (+(r / 1000).toPrecision(3)) + ' kΩ' : (+r.toPrecision(4)) + ' Ω'; }

  function update() {
    var m = MATS[mat], q = ratio(mat, T), rho = m.rho0 * q;
    LAB.$('t-alpha').innerHTML = m.alpha !== null ? (m.alpha * 1000).toFixed(1) + ' × 10<sup>−3</sup> K<sup>−1</sup>' : 'negative, not constant';
    LAB.$('t-rho').innerHTML = LAB.sci(rho, 3, true) + ' Ω m';
    LAB.$('t-ratio').innerHTML = q >= 1000 || q < 0.01 ? LAB.sci(q, 2, true) : (+q.toPrecision(3)).toString();
    LAB.$('t-R').innerHTML = fmtR(100 * q);
    var f;
    if (m.alpha !== null) f = '<span class="eq">ρ = ρ₀[1 + α(T − T₀)]</span><br>= ' + LAB.sci(m.rho0, 1, true) + ' × [1 + ' + (m.alpha * 1000).toFixed(1) + ' × 10<sup>−3</sup>' + ' × (' + String(T).replace('-', '−') + ' − 20)]<br>= <b>' + LAB.sci(rho, 3, true) + ' Ω m</b><br>R = 100 Ω × ρ/ρ₀ = <b>' + fmtR(100 * q) + '</b>';
    else f = 'For a semiconductor ρ is <b>not</b> linear in T. Here<br><span class="eq">ρ ≈ ρ₀ e<sup>(E<sub>g</sub>/2k)(1/T − 1/T₀)</sup></span>, T in kelvin<br>= 2300 × e<sup>6500 (1/' + (T + 273) + ' − 1/293)</sup> = <b>' + LAB.sci(rho, 2, true) + ' Ω m</b>';
    LAB.$('t-formula').innerHTML = f;
    var t, hot = T > T0 + 2, cold = T < T0 - 2;
    if (mat === 'cu') t = (hot ? 'Heating makes the copper ions <b>vibrate more</b>, so the free electrons collide with them more often. The time between collisions τ falls, and since ρ = m/(ne²τ), <b>ρ rises</b>.' : cold ? 'Cooling calms the ion vibrations, so electrons collide less often and <b>ρ falls</b>.' : 'At 20 °C copper has ρ₀ = 1.7 × 10<sup>−8</sup> Ω m. Heat it or cool it.') +
      ' Over this range the rise is nearly a <b>straight line</b>: ρ = ρ₀[1 + α(T − T₀)], with α = 3.9 × 10<sup>−3</sup> per kelvin, so R goes up by about 0.4% for every degree. Platinum behaves like this too, which is why it is used in resistance thermometers.';
    else if (mat === 'nc') t = 'Nichrome\'s resistivity is high (about 60 times copper\'s) but changes <b>very little</b> with temperature: α is only 0.4 × 10<sup>−3</sup> K<sup>−1</sup>. Even at ' + T + ' °C its resistance is ' + fmtR(100 * q) + '. That makes nichrome good for heater elements, and alloys like manganin and constantan (even smaller α) for standard resistors.';
    else t = (hot ? 'Heating silicon frees many more electrons from their atoms: the number of free carriers n <b>rises steeply</b>, much faster than the extra collisions slow them down. So ρ = m/(ne²τ) <b>falls</b>, by about ' + (q < 0.01 ? 'a factor of ' + Math.round(1 / q) : Math.round((1 - q) * 100) + '%') + ' here.' : cold ? 'Cooling silicon leaves far fewer free electrons, so its resistivity shoots <b>up</b>.' : 'Pure silicon at 20 °C has ρ ≈ 2300 Ω m, about 10<sup>11</sup> times copper\'s. Heat it.') +
      ' A semiconductor has a <b>negative</b> temperature coefficient: the opposite of a metal.';
    LAB.$('t-explain').innerHTML = t;
  }

  function buildMicro() {
    ions = []; els = [];
    for (var i = 0; i < 5; i++) for (var j = 0; j < 4; j++) ions.push({ u: (i + 0.5) / 5, v: (j + 0.5) / 4, ph: Math.random() * 6.28, ph2: Math.random() * 6.28 });
    for (var k = 0; k < 40; k++) { var a = Math.random() * 6.283; els.push({ u: Math.random(), v: Math.random(), a: a }); }
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    phase += dt;
    var m = MATS[mat], q = ratio(mat, T), wide = w >= 640;
    var ox, oy, ow, oh, mx, my, mw, mh, gx, gy, gw, gh;
    if (wide) {
      ox = 22; oy = 70; ow = w * 0.36 - 30; oh = Math.min(200, h * 0.42);
      mx = 22; my = oy + oh + 40; mw = ow; mh = Math.min(h - my - 22, 200);
      gx = w * 0.36 + 58; gy = 84; gw = w - gx - 28; gh = Math.min(h - 84 - 56, 380);
    } else {
      ox = 14; oy = 64; ow = w / 2 - 20; oh = 150;
      mx = w / 2 + 6; my = oy + 18; mw = w / 2 - 20; mh = oh - 18;
      gx = 54; gy = oy + oh + 36; gw = w - 54 - 26; gh = Math.max(80, h - gy - 42);
    }
    // oven
    var heat = LAB.clamp((T + 50) / 350, 0, 1);
    var bg = ctx.createLinearGradient(0, oy, 0, oy + oh);
    bg.addColorStop(0, 'rgba(' + Math.round(80 + 175 * heat) + ',' + Math.round(150 - 60 * heat) + ',' + Math.round(230 - 190 * heat) + ',.16)');
    bg.addColorStop(1, 'rgba(' + Math.round(80 + 175 * heat) + ',' + Math.round(150 - 60 * heat) + ',' + Math.round(230 - 190 * heat) + ',.32)');
    ctx.fillStyle = bg; LAB.roundRect(ctx, ox, oy, ow, oh, 12); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke();
    // coil sample
    var cx0 = ox + 18, cx1 = ox + ow - 46, cy = oy + oh * 0.55, amp = Math.min(18, oh * 0.12);
    ctx.strokeStyle = m.col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    for (var x = cx0; x <= cx1; x += 2) { var y = cy + Math.sin((x - cx0) / 7) * amp; if (x === cx0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    LAB.label(ctx, m.name, ox + 10, oy + 16, { size: 12, weight: 800, color: C.oxford, align: 'left' });
    // thermometer
    var tx = ox + ow - 22, ty0 = oy + 16, ty1 = oy + oh - 22;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; LAB.roundRect(ctx, tx - 5, ty0, 10, ty1 - ty0, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty1 + 6, 8, 0, 7); ctx.fillStyle = C.pos; ctx.fill(); ctx.stroke();
    var lvl = ty1 - (ty1 - ty0 - 6) * heat;
    ctx.fillStyle = C.pos; ctx.fillRect(tx - 2.5, lvl, 5, ty1 - lvl + 4);
    LAB.pill(ctx, 'R = ' + plainR(100 * q), ox + ow / 2 - 12, oy + oh - 14, { size: 12 });
    LAB.pill(ctx, T + ' °C', tx - 12, oy + 18, { size: 11, bg: '#fff', color: C.oxford, align: 'right' });
    // microscopic view
    ctx.fillStyle = '#f7f9fc'; LAB.roundRect(ctx, mx, my, mw, mh, 12); ctx.fill(); ctx.strokeStyle = C.line; ctx.stroke();
    LAB.label(ctx, 'inside the ' + m.name.toLowerCase(), mx + mw / 2, my - 10, { size: 11, color: C.oxford, weight: 700 });
    var vib = 1.2 + 5 * Math.sqrt(Math.max(0, T + 273) / 573) * (T + 273) / 573;
    ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
    ions.forEach(function (io) {
      var x = mx + io.u * mw + Math.sin(phase * 9 + io.ph) * vib, y = my + io.v * mh + Math.cos(phase * 8 + io.ph2) * vib;
      LAB.charge(ctx, x, y, 1, 5.5, mat === 'si' ? 0.0 : 0.55);
      if (mat === 'si') { ctx.fillStyle = 'rgba(86,103,127,.55)'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); }
    });
    var nFree = mat === 'si' ? Math.round(LAB.clamp(3 / q, 0, 40)) : 26;
    var sp = 70 * s;
    for (var i = 0; i < nFree; i++) {
      var e = els[i];
      if (Math.random() < dt / (mat === 'si' ? 0.4 : 0.5 / Math.max(0.4, q))) e.a = Math.random() * 6.283;
      e.u += Math.cos(e.a) * sp * dt / mw; e.v += Math.sin(e.a) * sp * dt / mh;
      e.u = (e.u + 1) % 1; e.v = (e.v + 1) % 1;
      LAB.charge(ctx, mx + e.u * mw, my + e.v * mh, -1, 4);
    }
    ctx.restore();
    LAB.label(ctx, mat === 'si' ? nFree + ' free electrons shown' : 'ions vibrate more when hot', mx + mw / 2, my + mh + 12, { size: 10.5 });
    // graph of ρ/ρ₀ against T
    var g = LAB.graph(ctx, gx, gy, gw, gh, { x0: -50, x1: 300, y0: 0, y1: 2.4, xl: 'T (°C)', yl: 'ρ / ρ₀', xt: [-50, 50, 150, 250], yt: [0, 1, 2] });
    var box = [gx, gy, gw, gh];
    Object.keys(MATS).forEach(function (id) {
      LAB.plot(ctx, g, function (t) { return ratio(id, t); }, -50, 300, MATS[id].col, id === mat ? 4 : 2, box);
    });
    var lab = function (id, t, dy) { var y = ratio(id, t); LAB.label(ctx, MATS[id].name, g.x(t), g.y(Math.min(2.3, y)) + dy, { size: 10.5, align: 'right', color: MATS[id].col, weight: id === mat ? 800 : 600 }); };
    lab('cu', 290, -11); lab('nc', 290, -11); LAB.label(ctx, 'Silicon', g.x(25) + 6, g.y(2.2), { size: 10.5, align: 'left', color: MATS.si.col, weight: mat === 'si' ? 800 : 600 });
    LAB.dashed(ctx, g.x(T), gy, g.x(T), gy + gh, 'rgba(220,20,60,.5)', 1.5);
    LAB.dashed(ctx, gx, g.y(1), gx + gw, g.y(1), 'rgba(0,33,71,.25)', 1);
    var yp = Math.min(2.4, q);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x(T), g.y(yp), 6, 0, 7); ctx.fill(); ctx.stroke();
    if (q > 2.4) LAB.label(ctx, '↑ off the scale (×' + (+q.toPrecision(2)) + ')', g.x(T) + 8, Math.max(gy + 32, g.y(2.2) + 20), { size: 10.5, align: 'left', color: C.pos, weight: 700 });
  }

  LAB.register('temp', {
    init: function () {
      st = LAB.canvas(LAB.$('c-temp'), function (x) { st = x; });
      buildMicro();
      LAB.seg('t-mat', function (v) { mat = v; update(); });
      LAB.range('t-T', function (v) { return v + ' °C'; }, function (v) { T = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
