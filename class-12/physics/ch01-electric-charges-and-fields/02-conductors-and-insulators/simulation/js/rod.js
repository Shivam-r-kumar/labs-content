/* Activity 3: a metal rod rubbed with wool only keeps its charge if it is held by an insulating
   handle. Held in a bare hand, the charge flows through the body to the earth. */
(function () {
  var st, hold = 'bare', q = 0, lost = 0, rubT = 0, rubs = 0;
  var dots = [];     // charges on the rod
  var drain = [];    // charges flowing through the hand to the earth

  function geom() { /* everything is laid out from st each frame */ }

  function rub() {
    rubT = 1.2; rubs++;
    for (var i = 0; i < 4; i++) dots.push({ u: Math.random(), v: Math.random() });
    q += 4; update();
  }

  function update() {
    var qq = LAB.$('r-q'); qq.textContent = q ? '−' + q + ' units' : '0'; qq.className = q ? 'neg' : '';
    LAB.$('r-lost').textContent = lost ? lost + ' units' : '0';
    var t;
    if (!rubs) t = 'Rubbing a metal rod with wool moves electrons from the wool onto the metal, just as rubbing an ebonite rod does. Press <b>Rub with wool</b>.';
    else if (hold === 'bare') t = 'The electrons from the wool spread through the metal at once and keep going: <b>through your hand and body into the earth</b>. You and the earth are both conductors, so the rod ends up with no charge. This is why people used to think metals could not be charged.';
    else t = 'The plastic handle is an <b>insulator</b>, so the charge has nowhere to go. It spreads over the metal rod and <b>stays there</b>. Metals can be charged by rubbing as long as they are insulated from the earth.';
    LAB.$('r-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, s = LAB.scale(st), w = st.w, h = st.h;
    ctx.clearRect(0, 0, w, h);
    var rx0 = w * 0.18, rx1 = w * 0.78, ry = h * 0.36, rr = 13 * s;
    // ground
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, h - 26, w, 26);
    ctx.fillStyle = '#5c4129';
    for (var g = 0; g < w; g += 18) ctx.fillRect(g, h - 26, 9, 4);
    LAB.label(ctx, 'earth', w - 14, h - 13, { align: 'right', color: '#fff', size: 12 });
    // person's arm and hand on the right end
    var hx = rx1 + 26 * s;
    ctx.strokeStyle = '#e0a98a'; ctx.lineCap = 'round';
    ctx.lineWidth = 26 * s; ctx.beginPath(); ctx.moveTo(hx + 10, ry); ctx.lineTo(w * 0.93, h * 0.6); ctx.lineTo(w * 0.93, h - 26); ctx.stroke();
    ctx.fillStyle = '#e0a98a'; ctx.beginPath(); ctx.ellipse(hx, ry, 26 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
    // handle (plastic) between rod and hand
    if (hold === 'handle') {
      ctx.fillStyle = '#d24a3a'; LAB.roundRect(ctx, rx1 - 4, ry - rr * 1.3, 52 * s, rr * 2.6, 8); ctx.fill();
      LAB.label(ctx, 'plastic handle', rx1 + 22 * s, ry - rr * 2.4, { size: 12, color: '#a2271b' });
    }
    // metal rod
    var g2 = ctx.createLinearGradient(0, ry - rr, 0, ry + rr);
    g2.addColorStop(0, '#f4f6f9'); g2.addColorStop(0.5, '#b7c0cc'); g2.addColorStop(1, '#7e8898');
    ctx.fillStyle = g2; LAB.roundRect(ctx, rx0, ry - rr, rx1 - rx0 + (hold === 'bare' ? 20 * s : 0), rr * 2, rr); ctx.fill();
    LAB.label(ctx, 'metal rod', (rx0 + rx1) / 2, ry - rr - 16, { size: 12.5, color: '#002147' });
    // wool rubbing back and forth under the rod
    var wx = rx0 + 40 * s + (rubT > 0 ? (Math.sin(rubT * 14) * 0.5 + 0.5) * (rx1 - rx0 - 120 * s) : 0);
    if (rubT > 0) rubT = Math.max(0, rubT - dt);
    ctx.fillStyle = '#f1e3c6'; LAB.roundRect(ctx, wx, ry + rr - 4, 80 * s, 34 * s, 12); ctx.fill();
    ctx.strokeStyle = '#d3bf93'; ctx.lineWidth = 1.5; ctx.stroke();
    LAB.label(ctx, 'wool', wx + 40 * s, ry + rr + 30 * s + 6, { size: 12 });
    // charges on the rod; in a bare hand they flow away
    if (hold === 'bare' && dots.length) {
      dots.forEach(function (d) { drain.push({ x: rx0 + d.u * (rx1 - rx0), y: ry + (d.v - 0.5) * rr, t: 0 }); });
      lost += dots.length; q -= dots.length; dots = []; update();
    }
    dots.forEach(function (d) { LAB.charge(ctx, rx0 + 10 + d.u * (rx1 - rx0 - 20), ry + (d.v - 0.5) * rr * 1.2, -1, 5.5 * Math.max(0.8, s)); });
    var path = [[hx, ry], [w * 0.93, h * 0.6], [w * 0.93, h - 20]];
    drain = drain.filter(function (c) {
      c.t += dt * 0.7;
      var x, y, t = c.t;
      if (t < 0.25) { var f = t / 0.25; x = c.x + (path[0][0] - c.x) * f; y = c.y + (path[0][1] - c.y) * f; }
      else if (t < 0.6) { f = (t - 0.25) / 0.35; x = path[0][0] + (path[1][0] - path[0][0]) * f; y = path[0][1] + (path[1][1] - path[0][1]) * f; }
      else { f = Math.min(1, (t - 0.6) / 0.4); x = path[1][0] + (path[2][0] - path[1][0]) * f; y = path[1][1] + (path[2][1] - path[1][1]) * f; }
      LAB.charge(ctx, x, y, -1, 5, t > 0.9 ? Math.max(0, (1.1 - t) * 5) : 1);
      return c.t < 1.1;
    });
    if (hold === 'bare' && drain.length) LAB.pill(ctx, 'charge flows to the earth', w * 0.93, h * 0.47, { align: 'right', bg: '#1f74d6', size: 12 });
  }

  LAB.register('rod', {
    init: function () {
      st = LAB.canvas(LAB.$('c-rod'), function (s) { st = s; geom(); });
      LAB.seg('r-hold', function (v) { hold = v; update(); });
      LAB.$('r-rub').addEventListener('click', rub);
      LAB.$('r-reset').addEventListener('click', function () { q = 0; lost = 0; rubs = 0; dots = []; drain = []; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
