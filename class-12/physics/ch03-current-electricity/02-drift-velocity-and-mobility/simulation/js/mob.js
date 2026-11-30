/* Activity 3: mobility μ = v_d/E = eτ/m. Electrons in four metals feel the same field; the time between
   collisions τ = m/(ne²ρ) differs, so their drift speeds differ. A race, and a v_d–E graph (slope = μ).
   On screen: each lane's drift is deterministic (average), the jitter shows random motion and collisions. */
(function () {
  var C = LAB.COLORS, ME = 9.109e-31;
  var MATS = [
    { id: 'ag', name: 'Silver', n: 5.86e28, rho: 1.6e-8, col: '#56677f' },
    { id: 'cu', name: 'Copper', n: 8.5e28, rho: 1.7e-8, col: '#b8662c' },
    { id: 'al', name: 'Aluminium', n: 18.1e28, rho: 2.7e-8, col: '#1f74d6' },
    { id: 'fe', name: 'Iron', n: 17.0e28, rho: 1.0e-7, col: '#002147' },
  ];
  MATS.forEach(function (m) { m.mu = 1 / (m.n * LAB.E * m.rho); m.tau = m.mu * ME / LAB.E; });
  var MU_AG = MATS[0].mu, TAU_CU = MATS[1].tau;
  var st, s = 1, E = 0.5, sel = 'cu', race = null, done = null, lanes = [], sparks = [], graphBox = null;

  function M(id) { return MATS.filter(function (m) { return m.id === id; })[0]; }
  function lanePeople() {
    return MATS.map(function () { var a = Math.random() * 6.283; return { ox: 0, oy: 0.5, vx: Math.cos(a), vy: Math.sin(a), pos: 0 }; });
  }
  var people = lanePeople();

  function update() {
    var m = M(sel), vd = m.mu * E;
    LAB.$('m-n').innerHTML = LAB.sci(m.n, 2, true) + ' m<sup>−3</sup>';
    LAB.$('m-rho').innerHTML = LAB.sci(m.rho, 1, true) + ' Ω m';
    LAB.$('m-tau').innerHTML = LAB.sci(m.tau, 2, true) + ' s';
    LAB.$('m-mu').innerHTML = LAB.sci(m.mu, 2, true) + ' m²/(V s)';
    LAB.$('m-vd').innerHTML = (vd * 1000).toFixed(2) + ' mm/s';
    LAB.$('m-formula').innerHTML = '<span class="eq">τ = m/(ne²ρ)</span> = 9.11 × 10<sup>−31</sup> ÷ (' + LAB.sci(m.n, 2, true) + ' × (1.6 × 10<sup>−19</sup>)² × ' + LAB.sci(m.rho, 1, true) + ') = <b>' + LAB.sci(m.tau, 2, true) + ' s</b>' +
      '<br><span class="eq">μ = eτ/m</span> = <b>' + LAB.sci(m.mu, 2, true) + ' m² V<sup>−1</sup> s<sup>−1</sup></b><br><span class="eq">v<sub>d</sub> = μE</span> = ' + LAB.sci(m.mu, 2, true) + ' × ' + E.toFixed(2) + ' = <b>' + LAB.sci(vd, 2, true) + ' m/s</b>' +
      '<table><tr><th>Material</th><th>τ (s)</th><th>μ (m²/V s)</th></tr>' +
      MATS.map(function (x) { return '<tr><td>' + (x.id === sel ? '<b>' + x.name + '</b>' : x.name) + '</td><td>' + LAB.sci(x.tau, 1) + '</td><td>' + LAB.sci(x.mu, 2) + '</td></tr>'; }).join('') +
      '<tr><td>Silicon (electrons)</td><td>–</td><td>0.14</td></tr><tr><td>GaAs (electrons)</td><td>–</td><td>0.85</td></tr></table>';
    var t;
    if (done) {
      t = 'When silver crossed the line, copper had drifted ' + done.cu + '%, aluminium ' + done.al + '% and iron only ' + done.fe + '% of the way. These are the ratios of their <b>mobilities</b>: v<sub>d</sub> = μE, and all four felt the same E.';
    } else if (race) {
      t = 'Every electron gets the same acceleration a = eE/m between collisions, so the difference is <b>how long it accelerates</b>. Watch the jitter: electrons in <b>iron</b> collide so often (every ' + LAB.sci(M('fe').tau, 1, true) + ' s) that they hardly gain any speed; in <b>silver</b> they run about 18 times longer between collisions.';
    } else {
      t = '<b>Mobility</b> is the drift speed per unit field, <b>μ = v<sub>d</sub>/E</b>, measured in m² V<sup>−1</sup> s<sup>−1</sup>. Since v<sub>d</sub> = eEτ/m, μ = eτ/m: the longer an electron goes between collisions, the more mobile it is. Press <b>Start the race</b>.';
    }
    if (sel === 'fe') t += ' Iron has plenty of free electrons, but they collide very often (small τ), so its mobility is low and its resistivity high.';
    else if (sel === 'al') t += ' Aluminium has twice as many free electrons per m³ as copper but a much shorter τ, so its electrons are less mobile.';
    else if (sel === 'ag') t += ' Silver has the longest τ here, so the highest mobility and the lowest resistivity.';
    else t += ' Electrons in silicon are about 30 times as mobile as in copper, yet silicon conducts far worse: it has only about 10<sup>16</sup> free electrons per m³, against 10<sup>29</sup> in copper.';
    LAB.$('m-explain').innerHTML = t;
  }

  function start() {
    people = lanePeople(); race = { t: 0 }; done = null; sparks = [];
    LAB.$('m-go').disabled = true;
    update();
  }

  function layout(w, h) {
    var wide = w >= 700, out = { wide: wide };
    if (wide) {
      out.lx = 16; out.lw = w * 0.56 - 16; out.ly = 70;
      out.lh = LAB.clamp((h - 110) / 4 - 10, 44, 86);
      out.gx = w * 0.56 + 62; out.gw = w - out.gx - 26; out.gy = 82; out.gh = Math.min(h - 82 - 56, 300);
    } else {
      out.lx = 14; out.lw = w - 28; out.ly = 66; out.lh = LAB.clamp(34 * s + 10, 36, 56);
      out.gx = 54; out.gw = w - 54 - 26; out.gy = out.ly + 4 * (out.lh + 8) + 30; out.gh = Math.max(70, h - out.gy - 42);
    }
    return out;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var Lo = layout(w, h), labW = Math.min(100, Math.max(88, Lo.lw * 0.22)), x0 = Lo.lx + labW, x1 = Lo.lx + Lo.lw - 16, run = x1 - x0;
    // physics of the lanes
    var U = 60 * s;
    MATS.forEach(function (m, i) {
      var p = people[i], tv = 0.3 * m.tau / TAU_CU;
      if (Math.random() < 1 - Math.exp(-dt / tv)) {
        var a = Math.random() * 6.283; p.vx = Math.cos(a); p.vy = Math.sin(a);
        if (race) sparks.push({ i: i, x: p.pos + p.ox, y: p.oy, life: 0.3 });
      }
      p.ox += p.vx * U * dt; p.oy += p.vy * U * dt / Lo.lh;
      if (Math.abs(p.ox) > 14) { p.ox = LAB.clamp(p.ox, -14, 14); p.vx = -p.vx; }
      if (p.oy < 0.2 || p.oy > 0.8) { p.oy = LAB.clamp(p.oy, 0.2, 0.8); p.vy = -p.vy; }
      if (race) p.pos += run / 6 * (m.mu / MU_AG) * (E / 0.5) * dt;
    });
    sparks.forEach(function (sp) { sp.life -= dt; }); sparks = sparks.filter(function (sp) { return sp.life > 0; });
    if (race) {
      race.t += dt;
      if (people[0].pos >= run) {
        people[0].pos = run;
        done = {}; MATS.forEach(function (m, i) { done[m.id] = Math.round(people[i].pos / run * 100); });
        done.t = race.t; race = null; LAB.$('m-go').disabled = false; update();
      }
    }
    // lanes
    MATS.forEach(function (m, i) {
      var y = Lo.ly + i * (Lo.lh + 8), on = m.id === sel;
      ctx.fillStyle = on ? '#fff8e1' : '#f6f8fc'; LAB.roundRect(ctx, Lo.lx, y, Lo.lw, Lo.lh, 10); ctx.fill();
      ctx.strokeStyle = on ? '#f3d27a' : C.line; ctx.lineWidth = 1.2; ctx.stroke();
      LAB.label(ctx, m.name, Lo.lx + 10, y + Lo.lh / 2, { size: 12, align: 'left', color: m.col, weight: 800 });
      LAB.dashed(ctx, x0, y + 4, x0, y + Lo.lh - 4, 'rgba(0,33,71,.3)', 1.5);
      ctx.save(); ctx.strokeStyle = C.pos; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x1, y + 4); ctx.lineTo(x1, y + Lo.lh - 4); ctx.stroke(); ctx.restore();
      var p = people[i], ex = x0 + p.pos + p.ox, ey = y + p.oy * Lo.lh;
      ctx.fillStyle = 'rgba(31,116,214,.15)'; ctx.fillRect(x0, y + Lo.lh - 6, Math.max(0, p.pos), 3);
      LAB.charge(ctx, Math.max(x0 - 12, ex), ey, -1, 6);
      if (done) LAB.label(ctx, done[m.id] + '%', Math.min(x1 - 6, x0 + p.pos + 24), y + 9, { size: 10.5, color: C.oxford, weight: 800 });
    });
    sparks.forEach(function (sp) {
      var y = Lo.ly + sp.i * (Lo.lh + 8);
      ctx.fillStyle = 'rgba(255,194,14,' + (sp.life / 0.3) + ')';
      ctx.beginPath(); ctx.arc(x0 + sp.x, y + sp.y * Lo.lh, 3, 0, 7); ctx.fill();
    });
    var capY = Lo.ly + 4 * (Lo.lh + 8) + 6;
    LAB.label(ctx, race ? 'racing… t = ' + race.t.toFixed(1) + ' s' : done ? 'silver finished first' : 'electron drift →  (same field E in every lane)', Lo.lx + Lo.lw / 2, capY, { size: 11, color: C.oxford });
    // v_d–E graph
    var g = LAB.graph(ctx, Lo.gx, Lo.gy, Lo.gw, Lo.gh, { x0: 0, x1: 1, y0: 0, y1: 7, xl: 'E (V/m)', yl: 'drift speed (mm/s)', xt: [0, 0.5, 1], yt: [0, 2, 4, 6] });
    graphBox = [Lo.gx, Lo.gy, Lo.gw, Lo.gh];
    MATS.forEach(function (m) {
      LAB.plot(ctx, g, function (x) { return m.mu * x * 1000; }, 0, 1, m.col, m.id === sel ? 4 : 2, graphBox);
      var yEnd = m.mu * 1000, lx = yEnd > 7 ? g.x(7 / (m.mu * 1000)) : g.x(1);
      if (Lo.gw > 150) LAB.label(ctx, m.name, lx - 4, Math.max(Lo.gy + 8, g.y(Math.min(7, yEnd)) - 9), { size: 10.5, align: 'right', color: m.col, weight: m.id === sel ? 800 : 600 });
    });
    LAB.dashed(ctx, g.x(E), Lo.gy, g.x(E), Lo.gy + Lo.gh, 'rgba(220,20,60,.5)', 1.5);
    var ms = M(sel), py = g.y(ms.mu * E * 1000);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x(E), py, 6, 0, 7); ctx.fill(); ctx.stroke();
    LAB.label(ctx, 'slope = μ', Lo.gx + Lo.gw * 0.3, Lo.gy + 26, { size: 11.5, color: C.oxford, weight: 700, align: 'left' });
  }

  LAB.register('mob', {
    init: function () {
      st = LAB.canvas(LAB.$('c-mob'), function (x) { st = x; });
      LAB.range('m-E', function (v) { return v.toFixed(2) + ' V/m'; }, function (v) { E = v; update(); });
      LAB.seg('m-mat', function (v) { sel = v; update(); });
      LAB.$('m-go').addEventListener('click', start);
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
