/* Activity 2: an appliance on 220 V mains. I = P/V, R = V²/P, heat H = I²Rt for heaters, energy in kWh
   (1 kWh = 3.6 × 10⁶ J = 1 unit) and a 30-day electricity bill built from the appliances the student runs. */
(function () {
  var C = LAB.COLORS, VM = 220;
  var APPS = {
    led: { name: 'LED lamp', P: 10, heat: false, icon: 'bulb' },
    fan: { name: 'Ceiling fan', P: 75, heat: false, icon: 'fan' },
    tv: { name: 'Television', P: 100, heat: false, icon: 'tv' },
    iron: { name: 'Electric iron', P: 1000, heat: true, icon: 'coil' },
    kettle: { name: 'Electric kettle', P: 1500, heat: true, icon: 'coil' },
    ac: { name: 'Air conditioner', P: 1500, heat: false, icon: 'ac' },
    geyser: { name: 'Water heater', P: 2000, heat: true, icon: 'coil' },
  };
  var st, s = 1, app = 'iron', hrs = 1, rate = 7, bill = [], run = null, meter = 1234.5, spin = 0, osc = 0, fanA = 0;

  function units(a, h) { return APPS[a].P * h / 1000; }
  function money(v) { return '₹' + (v >= 100 ? v.toFixed(0) : v.toFixed(2)); }
  function kwh(v) { return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0)) + ' kWh'; }

  function update() {
    var A = APPS[app], I = A.P / VM, R = VM * VM / A.P, t = hrs * 3600, E = A.P * t, uDay = units(app, hrs), uMonth = uDay * 30;
    LAB.$('h-I').textContent = I.toFixed(3) + ' A';
    LAB.$('h-R').textContent = A.heat ? R.toFixed(1) + ' Ω' : 'not just a resistor';
    LAB.$('h-day').innerHTML = kwh(uDay) + ' <small>(' + LAB.sci(E, 2, true) + ' J)</small>';
    LAB.$('h-month').innerHTML = kwh(uMonth) + ' = ' + money(uMonth * rate);
    var f;
    if (A.heat) f = '<span class="eq">H = I²Rt</span> = ' + I.toFixed(3) + '² × ' + R.toFixed(1) + ' × ' + t.toFixed(0) + ' s<br>= <b>' + LAB.sci(E, 2, true) + ' J</b> of heat each day';
    else f = '<span class="eq">W = Pt = VIt</span> = ' + A.P + ' W × ' + t.toFixed(0) + ' s = <b>' + LAB.sci(E, 2, true) + ' J</b> each day';
    f += '<br><span class="eq">1 kWh = 1000 W × 3600 s = 3.6 × 10<sup>6</sup> J</span><br>Energy per day = ' + (A.P / 1000) + ' kW × ' + hrs + ' h = <b>' + kwh(uDay) + '</b>' +
      '<br>30 days: ' + kwh(uMonth) + ' × ₹' + rate + ' per unit = <b>' + money(uMonth * rate) + '</b>';
    LAB.$('h-formula').innerHTML = f;
    table(); explain();
  }

  function table() {
    var el = LAB.$('h-table');
    if (!bill.length) { el.className = 'sub'; el.innerHTML = 'Run appliances for a day to add them to the bill.'; return; }
    el.className = 'formula';
    var tot = 0, rows = bill.map(function (b) { var u = units(b.app, b.hrs) * 30; tot += u; return '<tr><td>' + APPS[b.app].name + '</td><td>' + b.hrs + ' h</td><td>' + kwh(u).replace(' kWh', '') + '</td><td>' + money(u * rate) + '</td></tr>'; });
    el.innerHTML = '<table><tr><th>Appliance</th><th>Per day</th><th>Units</th><th>Cost</th></tr>' + rows.join('') +
      '<tr><td><b>Total</b></td><td></td><td><b>' + kwh(tot).replace(' kWh', '') + '</b></td><td><b>' + money(tot * rate) + '</b></td></tr></table>';
  }

  function explain() {
    var A = APPS[app], t;
    if (run) t = A.heat ? 'The current I = ' + (A.P / VM).toFixed(2) + ' A flows through the high-resistance heating coil. Every second it turns <b>I²R = ' + A.P + ' J</b> of electrical energy into heat: this is <b>Joule heating</b>. The meter counts the energy in kilowatt-hours.'
      : 'The ' + A.name.toLowerCase() + ' draws ' + (A.P / VM).toFixed(3) + ' A. Most of its energy becomes ' + (app === 'fan' ? 'motion of the blades' : app === 'ac' ? 'heat pumped out of the room' : 'light and sound') + ', and only a small part heats the wires and circuits. The meter still counts <b>every joule</b>: energy = Pt.';
    else if (bill.length >= 2) {
      var big = bill.slice().sort(function (a, b) { return units(b.app, b.hrs) - units(a.app, a.hrs); })[0];
      t = 'The biggest item on your bill is the <b>' + APPS[big.app].name.toLowerCase() + '</b> (' + kwh(units(big.app, big.hrs) * 30) + ' a month). What you pay for is <b>energy = power × time</b>, not power alone: a 2000 W heater used for 1 h uses 2 units, the same as a 10 W LED lamp left on for 200 h. One unit on the bill is <b>1 kWh = 3.6 × 10<sup>6</sup> J</b>.';
    } else if (A.heat) t = 'A heater is a pure resistance: all the electrical energy becomes heat, <b>H = I²Rt = VIt = Pt</b>. With V fixed at 220 V, a bigger power rating means a <b>smaller resistance</b> (R = V²/P), so more current flows. Press <b>Run for a day</b> to see the meter turn.';
    else t = 'For a fan, TV or air conditioner, the energy used is still <b>W = Pt</b>, but R = V²/P is not a real resistance: the energy goes into motion, light or pumping heat, not just heating. Press <b>Run for a day</b>, then try another appliance.';
    LAB.$('h-explain').innerHTML = t;
  }

  function go() {
    if (run) return;
    run = { t: 0, T: LAB.clamp(hrs * 0.45, 1.4, 4), app: app, hrs: hrs, start: meter };
    LAB.$('h-go').disabled = true;
    explain();
  }

  function icon(ctx, kind, x, y, sz, on, P) {
    ctx.save();
    if (kind === 'coil') {
      var gl = on ? 0.55 + 0.45 * P / 2000 : 0;
      CIRC.resistor(ctx, x, y, 0, sz * 0.9, { glow: gl });
      if (on) {
        ctx.strokeStyle = 'rgba(220,20,60,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (var i = -1; i <= 1; i++) {
          var hx = x + i * sz * 0.45, ph = osc * 3 + i;
          ctx.beginPath();
          for (var k = 0; k <= 10; k++) { var yy = y - sz * 0.32 - k * sz * 0.03, xx = hx + Math.sin(ph + k * 0.7) * 4; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
          ctx.stroke();
        }
      }
    } else if (kind === 'bulb') {
      CIRC.bulb(ctx, x, y, Math.PI / 2, sz * 0.42, on ? 0.75 : 0);
    } else if (kind === 'fan') {
      ctx.translate(x, y); ctx.rotate(fanA);
      ctx.fillStyle = C.oxford;
      for (var b = 0; b < 3; b++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(sz * 0.32, 0, sz * 0.32, sz * 0.09, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, 0, sz * 0.1, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'tv') {
      ctx.fillStyle = on ? '#cfe3ff' : '#dfe5ee'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
      LAB.roundRect(ctx, x - sz * 0.6, y - sz * 0.38, sz * 1.2, sz * 0.72, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - sz * 0.2, y + sz * 0.46); ctx.lineTo(x + sz * 0.2, y + sz * 0.46); ctx.stroke();
      if (on) { ctx.fillStyle = 'rgba(31,116,214,.5)'; ctx.beginPath(); ctx.arc(x + Math.sin(osc) * sz * 0.3, y - sz * 0.02, sz * 0.12, 0, Math.PI * 2); ctx.fill(); }
    } else if (kind === 'ac') {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5;
      LAB.roundRect(ctx, x - sz * 0.65, y - sz * 0.25, sz * 1.3, sz * 0.5, 8); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.5; for (var v = 0; v < 4; v++) { ctx.beginPath(); ctx.moveTo(x - sz * 0.5, y + sz * 0.05 + v * 4 - 6); ctx.lineTo(x + sz * 0.5, y + sz * 0.05 + v * 4 - 6); ctx.stroke(); }
      if (on) { ctx.strokeStyle = 'rgba(31,116,214,.6)'; ctx.lineWidth = 2; for (var q = -1; q <= 1; q++) { ctx.beginPath(); ctx.moveTo(x + q * sz * 0.35, y + sz * 0.32); ctx.lineTo(x + q * sz * 0.35 + Math.sin(osc * 2 + q) * 3, y + sz * 0.5); ctx.stroke(); } }
    }
    ctx.restore();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 560, A = APPS[run ? run.app : app], on = !!run;
    osc += dt * 4;
    if (run) {
      run.t += dt;
      var f = Math.min(1, run.t / run.T);
      meter = run.start + units(run.app, run.hrs) * f;
      spin += dt * (2 + 10 * A.P / 2000);
      if (A.icon === 'fan') fanA += dt * 9;
      if (f >= 1) {
        var found = false;
        bill.forEach(function (b) { if (b.app === run.app) { b.hrs = run.hrs; found = true; } });
        if (!found) bill.push({ app: run.app, hrs: run.hrs });
        run = null; LAB.$('h-go').disabled = false; update();
      }
    }
    var split = narrow ? Math.max(232, h * 0.54) : Math.max(250, h * 0.55), top = 62;
    var mw = narrow ? 96 : LAB.clamp(150 * s, 120, 170), mh = Math.min(mw * 1.2, split - top - 26);
    var mxL = narrow ? 14 : Math.max(24, w * 0.07), cy = top + (split - top) / 2 + 2, my0 = cy - mh / 2;
    var aw = narrow ? 118 : LAB.clamp(200 * s, 160, 230), ah = mh, ax = w - aw - mxL;
    // wires (two, live and neutral) with charges jiggling back and forth (alternating current)
    var wx0 = mxL + mw, wx1 = ax, wy1 = cy - 14, wy2 = cy + 14;
    CIRC.wire(ctx, [[wx0, wy1], [wx1, wy1]]); CIRC.wire(ctx, [[wx0, wy2], [wx1, wy2]]);
    if (on) {
      var amp = LAB.clamp(4 + 6 * Math.log10(1 + A.P / VM * 10), 3, 14), sh = Math.sin(osc * 2.2) * amp;
      ctx.fillStyle = C.pos;
      for (var x = wx0 + 12; x < wx1 - 8; x += 20) {
        ctx.beginPath(); ctx.arc(x + sh, wy1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x - sh, wy2, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    LAB.label(ctx, '220 V mains', (wx0 + wx1) / 2, wy1 - 14, { size: 11, color: C.oxford });
    LAB.label(ctx, on ? 'I = ' + (A.P / VM).toFixed(2) + ' A' : 'off', (wx0 + wx1) / 2, wy2 + 15, { size: 11, color: on ? C.oxford : C.muted, weight: 700 });
    // energy meter
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    LAB.roundRect(ctx, mxL, my0, mw, mh, 12); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'ENERGY METER', mxL + mw / 2, my0 + 13, { size: 9.5, weight: 800, color: C.oxford });
    var dw = mw - 16, dh = 24, dy = my0 + 26;
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, mxL + 8, dy, dw, dh, 6); ctx.fill();
    var txt = meter.toFixed(1); while (txt.length < 7) txt = '0' + txt;
    LAB.label(ctx, txt, mxL + mw / 2, dy + dh / 2 + 1, { size: 15, weight: 800, color: C.yellow });
    LAB.label(ctx, 'kWh', mxL + mw / 2, dy + dh + 10, { size: 10, color: C.muted });
    var dcx = mxL + mw / 2, dcy = Math.min(my0 + mh - 16, dy + dh + 36), drx = mw * 0.32, dry = 7;
    ctx.fillStyle = '#e6ebf2'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(dcx, dcy, drx, dry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    var mk = Math.cos(spin);
    if (Math.sin(spin) > -0.2) { ctx.fillStyle = C.pos; ctx.fillRect(dcx + mk * drx * 0.85 - 2.5, dcy - 2, 5, dry + 1); }
    // appliance
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
    LAB.roundRect(ctx, ax, my0, aw, ah, 12); ctx.fill(); ctx.stroke();
    LAB.label(ctx, A.name, ax + aw / 2, my0 + 14, { size: 11.5, weight: 800, color: C.oxford });
    LAB.label(ctx, A.P + ' W', ax + aw / 2, my0 + 29, { size: 11, color: C.muted });
    icon(ctx, A.icon, ax + aw / 2, my0 + ah * 0.62, Math.min(aw * 0.5, ah * 0.55), on, A.P);
    var prog = run ? 'ON · ' + (run.hrs * Math.min(1, run.t / run.T)).toFixed(1) + ' h of ' + run.hrs + ' h' : 'switch on: Run for a day';
    LAB.pill(ctx, prog, ax + aw / 2, Math.min(split - 4, my0 + ah + 16), on ? { size: 11 } : { size: 11, bg: '#fff', color: C.oxford });
    if (run || bill.length) LAB.label(ctx, '+' + (meter - 1234.5).toFixed(2) + ' kWh so far', mxL + mw / 2, Math.min(split - 4, my0 + mh + 14), { size: 10.5, color: C.oxford });
    // bill bars
    var bx0 = narrow ? 14 : Math.max(24, w * 0.07), bx1 = w - bx0, by = split + 22;
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx0, split + 4); ctx.lineTo(bx1, split + 4); ctx.stroke();
    var tot = bill.reduce(function (a, b) { return a + units(b.app, b.hrs) * 30; }, 0);
    LAB.label(ctx, 'MONTHLY BILL (30 days)', bx0, by, { size: 10.5, align: 'left', weight: 800, color: C.oxford });
    LAB.label(ctx, bill.length ? 'Total ' + kwh(tot) + ' = ' + money(tot * rate) : 'nothing yet', bx1, by, { size: 11.5, align: 'right', weight: 800, color: C.oxford });
    var maxU = bill.reduce(function (a, b) { return Math.max(a, units(b.app, b.hrs) * 30); }, 1);
    var rowH = 30, fit = Math.max(0, Math.floor((h - by - 14) / rowH)), list = bill.slice();
    if (list.length > fit) list = list.sort(function (a, b) { return units(b.app, b.hrs) - units(a.app, a.hrs); }).slice(0, Math.max(0, fit - 1));
    list.forEach(function (b, i) {
      var y = by + 18 + i * rowH, u = units(b.app, b.hrs) * 30;
      LAB.label(ctx, APPS[b.app].name + ' · ' + b.hrs + ' h/day', bx0, y, { size: 11, align: 'left', color: C.oxford });
      LAB.label(ctx, kwh(u) + ' · ' + money(u * rate), bx1, y, { size: 11, align: 'right', weight: 700, color: C.oxford });
      ctx.fillStyle = '#e6ebf2'; LAB.roundRect(ctx, bx0, y + 8, bx1 - bx0, 7, 3.5); ctx.fill();
      ctx.fillStyle = C.yellow; LAB.roundRect(ctx, bx0, y + 8, Math.max(4, (bx1 - bx0) * u / maxU), 7, 3.5); ctx.fill();
    });
    if (bill.length > list.length && list.length) LAB.label(ctx, '+ ' + (bill.length - list.length) + ' more in the bill table', bx0, by + 18 + list.length * rowH, { size: 10.5, align: 'left' });
  }

  LAB.register('bill', {
    init: function () {
      st = LAB.canvas(LAB.$('c-bill'), function (x) { st = x; });
      LAB.$('h-app').addEventListener('change', function (e) { if (!run) { app = e.target.value; update(); } else e.target.value = app; });
      LAB.range('h-hrs', function (v) { return v + ' h'; }, function (v) { hrs = v; update(); });
      LAB.range('h-rate', function (v) { return '₹' + v.toFixed(2); }, function (v) { rate = v; update(); });
      LAB.$('h-go').addEventListener('click', go);
      LAB.$('h-clear').addEventListener('click', function () { bill = []; meter = 1234.5; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
