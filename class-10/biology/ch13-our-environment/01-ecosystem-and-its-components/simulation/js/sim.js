(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Food chains follow NCERT examples; aquatic ecosystems are never water-limited.
  var ECO = {
    pond: { name: 'Pond', aquatic: true, made: false, p: 'Phytoplankton, hydrilla', h: 'Zooplankton', c: 'Fish', ground: '#9fc6e0' },
    grass: { name: 'Grassland', aquatic: false, made: false, p: 'Grass', h: 'Grasshopper', c: 'Frog, snake', ground: '#c9b07a' },
    forest: { name: 'Forest', aquatic: false, made: false, p: 'Trees, shrubs', h: 'Deer', c: 'Lion', ground: '#a88a5c' },
    crop: { name: 'Crop field', aquatic: false, made: true, p: 'Wheat plants', h: 'Rat', c: 'Snake', ground: '#c2a46c' },
    aquarium: { name: 'Aquarium', aquatic: true, made: true, p: 'Aquatic plants', h: 'Fish', c: '-', ground: '#a7d3e6' }
  };
  function f(x, d) { return Number(x.toFixed(d)).toLocaleString('en-IN'); }

  function model(sun, water, dec, eco) {
    var E = ECO[eco];
    var wf = E.aquatic ? 1 : Math.min(1, water / 60);          // land plants are water-limited below ~60 %
    var nut = 15 + 0.85 * dec;                                 // % of nutrient need met (15 % from weathering / rain)
    var prod = 0.01 * sun * wf * nut / 100;                    // producers trap ~1 % of sunlight
    var herb = prod * 0.1, carn = eco === 'aquarium' ? 0 : herb * 0.1;   // ~10 % passes to next level
    var deadIn = prod * 0.6;                                   // dead leaves, dead organisms and wastes per day
    var dead = deadIn * (1 - dec / 100);                       // left un-decomposed
    return { sun: sun, water: water, dec: dec, eco: eco, E: E, wf: wf, nut: nut, prod: prod, herb: herb, carn: carn, deadIn: deadIn, dead: dead };
  }
  function val() { return model(+$('x').value, +$('w').value, +$('y').value, $('eco').value); }
  function stateOf(v) {
    if (v.sun === 0) return 'Collapsing: no light';
    if (v.wf < 0.4) return 'Drought stress';
    if (v.dec < 20) return 'Nutrients locked in dead matter';
    if (v.prod < 15) return 'Low productivity';
    return 'Balanced, self-sustaining';
  }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function arrow(g, x1, y1, x2, y2, col, lw) {
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 9;
    g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - s * 0.6 * Math.cos(ang), y2 - s * 0.6 * Math.sin(ang)); g.stroke();
    g.fillStyle = col; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - s * Math.cos(ang - 0.5), y2 - s * Math.sin(ang - 0.5)); g.lineTo(x2 - s * Math.cos(ang + 0.5), y2 - s * Math.sin(ang + 0.5)); g.fill();
  }
  function lerp(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }

  var t = 0, last = 0;
  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    var fs = Math.max(10, Math.min(13, w * 0.022)), E = v.E, gy = h * 0.6;
    g.clearRect(0, 0, w, h);
    var lk = v.sun / 10000;
    var sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, 'rgb(' + Math.round(150 + 80 * lk) + ',' + Math.round(170 + 70 * lk) + ',' + Math.round(200 + 50 * lk) + ')'); sky.addColorStop(1, '#f4f8fc');
    g.fillStyle = sky; g.fillRect(0, 0, w, gy);
    g.fillStyle = E.ground; g.fillRect(0, gy, w, h - gy);
    if (E.aquatic) { g.fillStyle = 'rgba(31,116,214,.18)'; g.fillRect(0, gy - h * 0.16, w, h * 0.16); text(g, 'Water (abiotic)', w - 16, gy - h * 0.16 + 16, '#1f4f8a', fs, 'right', true); }
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(E.name + ' ecosystem' + (E.made ? ' (human-made)' : ' (natural)'), 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Biotic = living (green/brown/purple) · Abiotic = non-living (blue/gold)', 16, 46, w - 32);

    // Sun
    var sx = 36, sy = 92, sr = 10 + 16 * lk;
    if (v.sun > 0) {
      g.strokeStyle = 'rgba(255,170,0,.7)'; g.lineWidth = 2;
      for (var k = 0; k < 10; k++) { var an = k / 10 * Math.PI * 2 + (reduce ? 0 : t * 0.3); g.beginPath(); g.moveTo(sx + Math.cos(an) * (sr + 4), sy + Math.sin(an) * (sr + 4)); g.lineTo(sx + Math.cos(an) * (sr + 11), sy + Math.sin(an) * (sr + 11)); g.stroke(); }
    }
    g.fillStyle = v.sun > 0 ? '#ffc20e' : '#b8c2cf'; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    text(g, 'Sunlight', sx + sr + 14, sy + 4, '#9a6a00', fs, 'left', true);

    var Pp = [w * 0.27, gy], Hp = [w * 0.54, gy], Cp = [w * 0.8, gy], Dp = [w * 0.66, gy + (h - gy) * 0.5], Np = [w * 0.24, gy + (h - gy) * 0.58];
    // producers
    var nP = Math.max(0, Math.min(9, Math.round(v.prod / 8)));
    for (var i = 0; i < nP; i++) {
      var px = Pp[0] - 48 + i * 12, ph = 22 + (i % 3) * 7;
      g.strokeStyle = '#3d7a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, gy); g.lineTo(px, gy - ph); g.stroke();
      g.fillStyle = '#4fa53a'; g.beginPath(); g.ellipse(px, gy - ph, 6, 9, 0, 0, Math.PI * 2); g.fill();
    }
    if (!nP) text(g, '(producers dying)', Pp[0], gy - 12, '#8a1022', fs - 1, 'center', false);
    text(g, 'Producers', Pp[0], gy - 72, '#2e6b1f', fs, 'center', true);
    text(g, E.p, Pp[0], gy - 58, '#2e6b1f', fs - 1, 'center', false);
    // consumers
    var nH = Math.min(5, Math.round(v.herb / 1.5)), nC = Math.min(3, Math.round(v.carn / 0.3));
    for (i = 0; i < nH; i++) { var hx = Hp[0] - 24 + i * 12 + (reduce ? 0 : Math.sin(t * 2 + i) * 3); g.fillStyle = '#b07a2a'; g.beginPath(); g.ellipse(hx, gy - 8, 6, 4, 0, 0, Math.PI * 2); g.fill(); }
    text(g, 'Herbivores', Hp[0], gy - 72, '#7a4b10', fs, 'center', true);
    text(g, E.h, Hp[0], gy - 58, '#7a4b10', fs - 1, 'center', false);
    if (E.c !== '-') {
      for (i = 0; i < nC; i++) { var cx2 = Cp[0] - 14 + i * 14 + (reduce ? 0 : Math.cos(t * 1.4 + i) * 4); g.fillStyle = '#8a3b1a'; g.beginPath(); g.ellipse(cx2, gy - 10, 9, 5, 0, 0, Math.PI * 2); g.fill(); }
      text(g, 'Carnivores', Cp[0], gy - 72, '#7a2a10', fs, 'center', true);
      text(g, E.c, Cp[0], gy - 58, '#7a2a10', fs - 1, 'center', false);
    }
    // energy flow (one way)
    var ew = function (x) { return Math.max(1, Math.min(8, Math.log10(1 + x) * 3)); };
    if (v.sun > 0) arrow(g, sx + sr * 0.7, sy + sr * 0.7, Pp[0] - 20, gy - 72 - fs, '#ffaa00', ew(v.sun / 100));
    arrow(g, Pp[0] + 38, gy - 76, Hp[0] - 38, gy - 76, '#dc143c', ew(v.prod));
    if (E.c !== '-') arrow(g, Hp[0] + 38, gy - 76, Cp[0] - 38, gy - 76, '#dc143c', ew(v.herb * 10));
    text(g, 'Energy flows one way (about 10 % passed on per level)', w * 0.58, gy - 104, '#dc143c', fs, 'center', true);

    // dead matter & decomposers
    var pile = Math.min(60, 6 + v.dead * 0.6), mx = w * 0.43;
    g.fillStyle = '#6b4a2b'; g.beginPath(); g.ellipse(mx, gy, pile, Math.max(3, pile * 0.25), 0, Math.PI, 0); g.fill();
    text(g, 'Dead matter & wastes', mx, gy + 18, '#4a2a0a', fs, 'center', true);
    var nD = Math.round(v.dec / 8);
    for (i = 0; i < nD; i++) { var dx = Dp[0] - 40 + (i * 37) % 80, dy = Dp[1] - 10 + (i * 13) % 22 + (reduce ? 0 : Math.sin(t * 3 + i) * 2); g.fillStyle = i % 2 ? '#7d4f9e' : '#c38b3a'; g.beginPath(); g.arc(dx, dy, 3, 0, Math.PI * 2); g.fill(); }
    text(g, 'Decomposers (bacteria, fungi) ' + v.dec + ' %', Dp[0], Dp[1] + 26, '#4a1a6a', fs, 'center', true);
    g.fillStyle = 'rgba(31,116,214,' + (0.15 + 0.5 * v.nut / 100) + ')'; g.beginPath(); g.ellipse(Np[0], Np[1], 50, 16, 0, 0, Math.PI * 2); g.fill();
    text(g, 'Nutrients ' + f(v.nut, 0) + ' %', Np[0], Np[1] + 5, '#1f4f8a', fs, 'center', true);
    if (!E.aquatic) text(g, 'Water ' + v.water + ' %', w - 16, gy + 18, '#1f4f8a', fs, 'right', true);
    // nutrient cycle: dead -> decomposers -> nutrients -> producers
    var loop = [[mx + 24, gy + 24], [Dp[0] - 46, Dp[1] - 8], [Dp[0] - 46, Dp[1] + 6], [Np[0] + 52, Np[1]], [Np[0] - 10, Np[1] - 18], [Pp[0] - 30, gy + 4]];
    g.setLineDash([5, 4]); arrow(g, loop[0][0], loop[0][1], loop[1][0], loop[1][1], '#7d4f9e', 2); arrow(g, loop[2][0], loop[2][1], loop[3][0], loop[3][1], '#7d4f9e', 2); arrow(g, loop[4][0], loop[4][1], loop[5][0], loop[5][1], '#1f74d6', 2); g.setLineDash([]);
    if (v.dec > 0 && !reduce) for (i = 0; i < 4; i++) {
      var q = ((t * 0.15 * v.dec / 100) + i / 4) % 1, seg = Math.min(2, Math.floor(q * 3)), pt = lerp(loop[seg * 2], loop[seg * 2 + 1], q * 3 - seg);
      g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(pt[0], pt[1], 3.5, 0, Math.PI * 2); g.fill();
    }
    text(g, 'Matter (nutrients) cycles', w / 2, h - 10, '#4a1a6a', fs, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    var L = 52, R = w - 16, T = 46, B = h - 52;
    g.fillStyle = '#002147'; g.font = '700 15px system-ui'; g.textAlign = 'left'; g.fillText('Producer energy vs dead matter left unrecycled', 16, 26, w - 32);
    var max = 20; trials.forEach(function (x) { max = Math.max(max, x.prod, x.dead); }); max = Math.ceil(max / 10) * 10;
    var Y = function (x) { return B - x / max * (B - T); };
    g.strokeStyle = '#dce4ee'; g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.lineWidth = 1;
    for (var c = 0; c <= 5; c++) { var vv = max * c / 5; g.beginPath(); g.moveTo(L, Y(vv)); g.lineTo(R, Y(vv)); g.stroke(); g.textAlign = 'right'; g.fillText(f(vv, 0), L - 6, Y(vv) + 4); }
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('kJ/m²/day', 0, 0); g.restore();
    if (!trials.length) { g.fillStyle = '#63758b'; g.textAlign = 'center'; g.font = '13px system-ui'; g.fillText('Record trials to compare them here', (L + R) / 2, (T + B) / 2); return; }
    var bw = (R - L) / 8;
    trials.forEach(function (x, i) {
      var bx = L + i * bw + bw * 0.15, b = bw * 0.33;
      g.fillStyle = '#4fa53a'; g.fillRect(bx, Y(x.prod), b, B - Y(x.prod));
      g.fillStyle = '#6b4a2b'; g.fillRect(bx + b + 2, Y(x.dead), b, B - Y(x.dead));
      g.fillStyle = '#182c46'; g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText('T' + (i + 1), bx + b, B + 15); g.font = '10px system-ui'; g.fillText(x.dec + '%', bx + b, B + 28);
    });
    g.font = '12px system-ui'; g.textAlign = 'left'; g.fillStyle = '#4fa53a'; g.fillRect(L, h - 16, 10, 10); g.fillStyle = '#182c46'; g.fillText('Producers', L + 14, h - 7);
    g.fillStyle = '#6b4a2b'; g.fillRect(L + 96, h - 16, 10, 10); g.fillStyle = '#182c46'; g.fillText('Dead matter (decomposer % below)', L + 110, h - 7);
  }

  function update() {
    var v = val();
    $('xout').textContent = f(v.sun, 0) + ' kJ/m²/day'; $('wout').textContent = v.E.aquatic ? 'aquatic: always plenty' : v.water + ' %'; $('yout').textContent = v.dec + ' %';
    $('w').disabled = v.E.aquatic;
    $('ix').value = v.sun; $('iy').value = v.dec; $('ixout').textContent = $('xout').textContent; $('iyout').textContent = v.dec + ' %';
    $('r1').textContent = f(v.prod, 1) + ' kJ/m²/day';
    $('r2').textContent = f(v.herb, 2) + ' kJ/m²/day';
    $('r3').textContent = v.eco === 'aquarium' ? 'none present' : f(v.carn, 3) + ' kJ/m²/day';
    $('r4').textContent = f(v.nut, 0) + ' % of need';
    $('r5').textContent = f(v.dead, 1) + ' kJ/m²/day';
    $('state').textContent = stateOf(v);
    $('equation').textContent = 'Producers = 1 % × ' + f(v.sun, 0) + ' × water ' + v.wf.toFixed(2) + ' × nutrients ' + (v.nut / 100).toFixed(2) + ' = ' + f(v.prod, 1) + ' kJ/m²/day; herbivores = 10 % = ' + f(v.herb, 2);
    $('caption').textContent = 'Energy: sun → producers → consumers (one way). Nutrients: dead matter → decomposers → soil/water → producers (cycle).';
    var ins;
    if (v.sun === 0) ins = 'With no sunlight, <strong>producers cannot photosynthesise</strong>, so no energy enters the ecosystem. Herbivores and carnivores depend on producers, so the whole ecosystem collapses.';
    else if (v.dec < 20) ins = 'With few <strong>decomposers</strong> (bacteria and fungi), dead plants and animals are not broken down. ' + f(v.dead, 1) + ' kJ/m²/day of dead matter piles up and nutrients stay locked in it, so nutrients fall to ' + f(v.nut, 0) + ' % of need and producers fix less energy.';
    else if (v.wf < 0.4) ins = 'Water is an <strong>abiotic component</strong>. Too little water limits plant growth, so less energy is fixed and fewer consumers can be supported.';
    else ins = 'Producers trap about <strong>1 %</strong> of the sunlight; only about <strong>10 %</strong> passes to each next level, so there are fewer herbivores than plants and even fewer carnivores. Decomposers return nutrients to the soil or water, so <strong>matter cycles while energy flows one way</strong>.';
    if (v.E.made) ins += ' A ' + v.E.name.toLowerCase() + ' is a <strong>human-made (artificial) ecosystem</strong>: humans decide which organisms live there' + (v.eco === 'aquarium' ? ', feed the fish and clean the tank regularly.' : ', add fertilisers and remove weeds and pests.');
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'w', 'y', 'eco'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (x, i) {
      var tr = body.insertRow();
      [i + 1, x.E.name, f(x.sun, 0), x.dec, f(x.nut, 0), f(x.prod, 1), f(x.dead, 1)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: producers ' + f(v.prod, 1) + ' kJ/m²/day, dead matter ' + f(v.dead, 1) + '.';
    var hi = trials.filter(function (x) { return x.dec >= 80; }).pop();
    var lo = hi && trials.filter(function (x) { return x.dec === 0 && x.sun === hi.sun && x.eco === hi.eco && (x.E.aquatic || x.water === hi.water); }).pop();
    if (hi && lo) {
      msg = 'Decomposers ' + hi.dec + ' % → 0 %: dead matter rose from ' + f(hi.dead, 1) + ' to ' + f(lo.dead, 1) + ' and producer energy fell from ' + f(hi.prod, 1) + ' to ' + f(lo.prod, 1) + ' kJ/m²/day. ' +
        (pick ? (pick.value === 'pile' ? 'Your prediction was correct: without decomposers, nutrients are not recycled.' : 'Check your prediction: dead matter piles up and plants get fewer nutrients.') : 'Now choose a prediction to compare.');
    } else if (!pick) msg += ' Choose a prediction too.';
    else msg += ' Record a matching trial at 80 % and at 0 % decomposers to test your prediction.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
