(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CAPTURE = 0.01;        // producers trap about 1% of sunlight falling on leaves (NCERT)
  var PEST0 = 0.04;          // ppm pesticide in water / soil
  var MAG = 10;              // illustrative ~10x concentration per trophic step
  var CHAINS = {
    grass: { name: 'Grassland', org: ['Grass', 'Grasshopper', 'Frog', 'Snake', 'Eagle'] },
    forest: { name: 'Forest', org: ['Grass', 'Deer', 'Lion'] },
    pond: { name: 'Pond', org: ['Phytoplankton', 'Zooplankton', 'Small fish', 'Large fish', 'Fish-eating bird'] }
  };
  var ROLE = ['Producer (T1)', 'Herbivore / primary consumer (T2)', 'Carnivore / secondary consumer (T3)', 'Tertiary consumer (T4)', 'Top carnivore (T5)'];
  var COL = ['#2e9b4f', '#8bb92a', '#d9a400', '#e0782a', '#c8102e'];

  function f(x, d) { return Number(x.toFixed(d)).toLocaleString('en-IN'); }
  function nice(x) { return x >= 100 ? f(x, 0) : x >= 1 ? f(x, 1) : x >= 0.01 ? f(x, 3) : x.toExponential(1); }

  function compute(key, sun, eff, pest) {
    var c = CHAINS[key], n = c.org.length, E = [sun * CAPTURE], P = [PEST0 * MAG];
    for (var i = 1; i < n; i++) { E.push(E[i - 1] * eff / 100); P.push(P[i - 1] * MAG); }
    var top = E[n - 1];
    return { key: key, chain: c, n: n, sun: sun, eff: eff, pest: pest, E: E, P: P, top: top, lost: E[0] - top, ptop: pest ? P[n - 1] : 0 };
  }
  function val() { return compute($('chain').value, +$('x').value, +$('y').value, $('pest').checked); }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.fillStyle = col; g.fillText(s, x, y);
  }

  var t = 0, last = 0;
  function drawModel(v) {
    var C = resize($('model')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var n = v.n, top = 70, bot = h - 40, gap = (bot - top) / n;
    // sun
    var sx = 46, sy = 40, sr = Math.min(26, w * 0.05);
    g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    text(g, 'Sun: ' + f(v.sun, 0) + ' kJ', sx + sr + 8, sy - 4, '#182c46', 12, 'left', true);
    text(g, '99% reflected / not trapped', sx + sr + 8, sy + 12, '#63758b', 11, 'left');
    var cx = w * 0.42;
    for (var i = 0; i < n; i++) {
      var y = bot - (i + 0.5) * gap;                    // producers at bottom
      var frac = Math.log10(v.E[i] / v.E[n - 1] * 10) / Math.log10(v.E[0] / v.E[n - 1] * 10);
      var bw = Math.max(40, (w * 0.5) * Math.max(0.12, frac)), bh = Math.min(gap * 0.62, 46);
      g.fillStyle = COL[i]; g.globalAlpha = 0.9;
      g.beginPath(); g.roundRect ? g.roundRect(cx - bw / 2, y - bh / 2, bw, bh, 8) : g.rect(cx - bw / 2, y - bh / 2, bw, bh); g.fill(); g.globalAlpha = 1;
      text(g, v.chain.org[i], cx, y - 2, '#fff', Math.min(14, bh * 0.36), 'center', true);
      text(g, nice(v.E[i]) + ' kJ', cx, y + Math.min(14, bh * 0.36), '#fff', Math.min(12, bh * 0.3));
      text(g, ROLE[i === n - 1 && n === 3 ? 2 : i].replace(/ \/.*\(/, ' ('), cx + bw / 2 + 10, y - 2, '#182c46', 11, 'left', true);
      if (v.pest) text(g, 'DDT ' + nice(v.P[i]) + ' ppm', cx + bw / 2 + 10, y + 13, '#c8102e', 11, 'left');
      if (i < n - 1) {
        var y2 = y - gap;
        g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, y - bh / 2); g.lineTo(cx, y2 + bh / 2 + 4); g.stroke();
        g.fillStyle = '#002147'; g.beginPath(); g.moveTo(cx - 6, y2 + bh / 2 + 8); g.lineTo(cx + 6, y2 + bh / 2 + 8); g.lineTo(cx, y2 + bh / 2 + 1); g.fill();
        // moving energy packet
        var k = reduce ? 0.5 : ((t * 0.6 + i * 0.3) % 1);
        g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(cx, y - bh / 2 - k * (gap - bh), 4, 0, Math.PI * 2); g.fill();
        // heat loss
        var lx = cx - bw / 2 - 14, hk = reduce ? 0.5 : ((t * 0.5 + i * 0.25) % 1);
        g.strokeStyle = 'rgba(220,20,60,' + (1 - hk * 0.8) + ')'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(lx, y); g.quadraticCurveTo(lx - 10, y - 8 - hk * 12, lx - 24 - hk * 10, y - 4 - hk * 18); g.stroke();
        text(g, 'heat ' + (100 - v.eff) + '%', lx - 22, y + 14, '#dc143c', 10, 'right');
      }
    }
    // sun -> producer arrow
    g.strokeStyle = '#ffc20e'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(sx, sy + sr); g.lineTo(cx - 30, bot - 0.5 * gap - 20); g.stroke(); g.setLineDash([]);
    text(g, '1% trapped by photosynthesis', w - 10, h - 12, '#2e9b4f', 11, 'right', true);
  }

  var trials = [];
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var v = compute($('ichain').value, +$('x').value, +$('iy').value, $('pest').checked);
    var L = 58, R = w - 16, T = 40, B = h - 50;
    var lmax = Math.ceil(Math.log10(v.E[0])), lmin = Math.min(-2, Math.floor(Math.log10(v.top)));
    var Y = function (e) { return B - (Math.log10(Math.max(e, 1e-9)) - lmin) / (lmax - lmin) * (B - T); };
    text(g, v.chain.name + ' chain: energy at each level (log scale)', w / 2, 22, '#002147', 13, 'center', true);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var p = lmin; p <= lmax; p++) { g.beginPath(); g.moveTo(L, Y(Math.pow(10, p))); g.lineTo(R, Y(Math.pow(10, p))); g.stroke(); text(g, p >= 0 ? f(Math.pow(10, p), 0) : '1e' + p, L - 6, Y(Math.pow(10, p)) + 4, '#63758b', 10, 'right'); }
    var bw = (R - L) / v.n;
    v.E.forEach(function (e, i) {
      var x = L + i * bw + bw * 0.15, y = Y(e);
      g.fillStyle = COL[i]; g.fillRect(x, y, bw * 0.7, Math.max(0, B - y));
      text(g, nice(e), x + bw * 0.35, y - 5, '#182c46', 11, 'center', true);
      text(g, 'T' + (i + 1), x + bw * 0.35, B + 16, '#182c46', 11, 'center', true);
      text(g, v.chain.org[i], x + bw * 0.35, B + 30, '#63758b', 10);
    });
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); text(g, 'Energy (kJ)', 0, 0, '#182c46', 12); g.restore();
  }

  function update() {
    var v = val();
    $('xout').textContent = f(v.sun, 0) + ' kJ'; $('yout').textContent = v.eff + ' %';
    $('iy').value = v.eff; $('iyout').textContent = v.eff + ' %'; $('ichain').value = v.key;
    $('r1').textContent = nice(v.E[0]) + ' kJ';
    $('r2').textContent = nice(v.top) + ' kJ';
    $('r3').textContent = nice(v.lost) + ' kJ';
    $('r4').textContent = v.pest ? nice(v.ptop) + ' ppm' : 'None sprayed';
    $('r5').textContent = v.n + ' (' + v.chain.org[0] + ' → ' + v.chain.org[v.n - 1] + ')';
    $('state').textContent = v.top < 1 ? 'Too little energy for another level' : v.eff === 10 ? 'Ten percent law' : v.eff > 10 ? 'Efficient transfer' : 'Inefficient transfer';
    var steps = 'E(T' + v.n + ') = ' + f(v.sun, 0) + ' × 1% × (' + v.eff + '%)' + (v.n - 1 > 1 ? '^' + (v.n - 1) : '') + ' = ' + nice(v.top) + ' kJ';
    $('equation').textContent = steps;
    $('caption').textContent = v.chain.name + ': ' + nice(v.E[0]) + ' kJ in producers → ' + nice(v.top) + ' kJ in ' + v.chain.org[v.n - 1];
    var ins = 'Green plants trap only about <strong>1%</strong> of sunlight. At each step most energy is used in respiration and lost as heat, so only about <strong>' + v.eff + '%</strong> of the food eaten becomes body mass of the next level. The ' + v.chain.org[v.n - 1].toLowerCase() + ' gets just <strong>' + nice(v.top) + ' kJ</strong> — this is why food chains rarely have more than 3–4 trophic levels and why there are fewer animals higher up.';
    if (v.pest) ins += ' Pesticide is <strong>not degradable</strong> and builds up in fat; it becomes more concentrated at each level (<strong>biological magnification</strong>), reaching ' + nice(v.ptop) + ' ppm in the top consumer. Humans at the top of many chains collect the most.';
    else ins += ' Energy flow is <strong>unidirectional</strong>: energy passed to herbivores never returns to the sun or plants.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'chain', 'pest'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  $('ichain').addEventListener('change', function () { $('chain').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (tb) { tb.setAttribute('aria-selected', tb === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.chain.name, tr.n, tr.eff, nice(tr.top), tr.pest ? nice(tr.ptop) : '—'].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + nice(v.top) + ' kJ reach the ' + v.chain.org[v.n - 1].toLowerCase() + '.';
    var a = trials.filter(function (q) { return q.key === 'forest' && q.eff === 10; }).pop(), c = trials.filter(function (q) { return q.key === 'grass' && q.eff === 10 && a && q.sun === a.sun; }).pop();
    if (a && c) {
      msg = 'At 10%: forest lion gets ' + nice(a.top) + ' kJ, grassland eagle gets ' + nice(c.top) + ' kJ (' + f(a.top / c.top, 0) + ' times less). ' +
        (pick ? (pick.value === 'hundred' ? 'Your prediction was correct: two extra levels each keep only 1/10.' : 'Check your prediction: two extra levels mean 1/10 × 1/10 = 1/100.') : 'Now choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += ' Previous trial: ' + nice(p.top) + ' kJ (' + p.chain.name + ', ' + p.eff + '%).';
    }
    if (!pick && !(a && c)) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
