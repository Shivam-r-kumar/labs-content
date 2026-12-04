(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHOTO = 0.01; // producers trap about 1% of sunlight falling on them
  var CHAINS = {
    '3': ['Grass', 'Deer', 'Lion'],
    '4': ['Grass', 'Grasshopper', 'Frog', 'Snake'],
    '5': ['Grass', 'Grasshopper', 'Frog', 'Snake', 'Eagle'],
    '4a': ['Phytoplankton', 'Zooplankton', 'Small fish', 'Large fish']
  };
  var ROLE = ['Producer', 'Herbivore', 'Secondary consumer', 'Tertiary consumer', 'Quaternary consumer'];
  var COL = ['#2e8b3d', '#7a9e2a', '#c98a10', '#c25a17', '#b22234'];

  function fmt(x) {
    if (x >= 1e6) return (+(x / 1e6).toFixed(2)) + ' MJ';
    if (x >= 1e3) return (+(x / 1e3).toFixed(2)) + ' kJ';
    if (x >= 1) return (+x.toPrecision(3)) + ' J';
    return (+x.toPrecision(2)) + ' J';
  }
  function pct(x) { return (+x.toPrecision(x >= 1 ? 3 : 2)) + '%'; }
  function model(prod, eff, names) {
    var E = [prod];
    for (var i = 1; i < names.length; i++) E.push(E[i - 1] * eff / 100);
    var top = E[E.length - 1], max = 1, en = prod;
    while (en * eff / 100 >= 1 && max < 30) { en = en * eff / 100; max++; }
    return { E: E, names: names, top: top, lost: prod - top, share: top / prod * 100, max: max, eff: eff, prod: prod };
  }
  function val() {
    var sun = +$('x').value, eff = +$('y').value, names = CHAINS[$('chain').value];
    var m = model(sun * PHOTO, eff, names); m.sun = sun; return m;
  }
  function resize(c) {
    var r = c.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }

  function drawModel(v, t) {
    var C = resize($('model')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var n = v.E.length, top = 110, bot = h - 26, bh = (bot - top) / n, cx = w * 0.4, maxW = Math.min(w * 0.6, 520);
    var sx = 30, sy = 32;
    g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(sx, sy, 16, 0, 7); g.fill();
    g.fillStyle = '#002147'; g.font = '700 12px system-ui'; g.textAlign = 'left';
    g.fillText('Sunlight ' + fmt(v.sun), sx + 24, sy - 2);
    g.fillText('~1% trapped by plants = ' + fmt(v.E[0]), sx + 24, sy + 14);
    var lmin = Math.log10(Math.max(v.top, 1e-6)), lmax = Math.log10(v.E[0]);
    for (var i = 0; i < n; i++) {
      var y = bot - (i + 1) * bh, frac = lmax === lmin ? 1 : (Math.log10(Math.max(v.E[i], 1e-6)) - lmin) / (lmax - lmin);
      var bw = Math.max(70, maxW * (0.2 + 0.8 * frac));
      g.fillStyle = COL[i]; g.fillRect(cx - bw / 2, y + 3, bw, bh - 6);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 ' + Math.max(10, Math.min(14, bh * 0.26)) + 'px system-ui';
      g.fillText(v.names[i] + ' · ' + fmt(v.E[i]), cx, y + bh / 2 - 1);
      g.font = '600 ' + Math.max(9, Math.min(12, bh * 0.2)) + 'px system-ui';
      g.fillText('T' + (i + 1) + ' ' + ROLE[i], cx, y + bh / 2 + 13);
      if (i < n - 1) {
        var lx = cx + bw / 2 + 6, ly = y + bh / 2;
        g.strokeStyle = '#dc143c'; g.fillStyle = '#dc143c'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 22, ly); g.stroke();
        g.beginPath(); g.moveTo(lx + 22, ly - 4); g.lineTo(lx + 28, ly); g.lineTo(lx + 22, ly + 4); g.fill();
        g.textAlign = 'left'; g.font = '700 11px system-ui';
        g.fillText('heat/lost', lx + 32, ly - 3);
        g.fillText(fmt(v.E[i] - v.E[i + 1]), lx + 32, ly + 11);
        var k = reduce ? 0.5 : ((t / 1600) + i * 0.3) % 1;
        var py = y + bh / 2 - k * bh, px = cx - bw / 2 - 12;
        g.fillStyle = '#ffc20e'; g.strokeStyle = '#002147'; g.lineWidth = 1;
        g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#002147'; g.textAlign = 'right'; g.font = '700 10px system-ui';
        g.fillText(v.eff + '% ↑', px - 8, y + 4);
      }
    }
    g.fillStyle = '#63758b'; g.textAlign = 'left'; g.font = '600 11px system-ui';
    g.fillText('Energy pyramid (bar widths on log scale)', 12, h - 8);
  }
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    var L = 56, R = w - 16, T = 34, B = h - 50;
    g.fillStyle = '#002147'; g.font = '800 13px system-ui'; g.textAlign = 'left';
    g.fillText('Energy at top consumer (producers = 1000 J), log scale', 12, 18);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '600 11px system-ui'; g.textAlign = 'right';
    for (var p = -3; p <= 3; p++) {
      var y = B - (p + 3) / 6 * (B - T); g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke();
      g.fillText(String(+Math.pow(10, p).toPrecision(1)), L - 6, y + 4);
    }
    if (!trials.length) { g.textAlign = 'center'; g.fillText('Record trials to compare them here', (L + R) / 2, (T + B) / 2); return; }
    var bw = (R - L) / 8;
    trials.forEach(function (tr, i) {
      var v = Math.max(tr.top, 0.001), y = B - (Math.log10(v) + 3) / 6 * (B - T), x = L + i * bw + bw * 0.15;
      g.fillStyle = COL[tr.E.length - 1]; g.fillRect(x, y, bw * 0.7, Math.max(0, B - y));
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui';
      g.fillText(fmt(tr.top), x + bw * 0.35, y - 4);
      g.fillText('#' + (i + 1), x + bw * 0.35, B + 14);
      g.font = '600 10px system-ui'; g.fillText(tr.E.length + ' lv ' + tr.eff + '%', x + bw * 0.35, B + 28);
    });
  }

  function update() {
    var v = val(), n = v.E.length;
    $('xout').textContent = fmt(v.sun); $('yout').textContent = v.eff + ' %';
    $('ixout').textContent = $('ix').value + ' %';
    $('r1').textContent = fmt(v.E[0]); $('r2').textContent = fmt(v.top);
    $('r3').textContent = pct(v.share); $('r4').textContent = fmt(v.lost);
    $('r5').textContent = v.max + ' levels';
    $('state').textContent = v.top < 1 ? 'Too little energy at the top' : n >= 5 ? 'Long chain: very little at top' : 'Chain can be supported';
    $('equation').innerHTML = 'E<sub>T' + n + '</sub> = E<sub>T1</sub> × (' + v.eff + '/100)<sup>' + (n - 1) + '</sup> = ' + fmt(v.E[0]) + ' × ' + (+Math.pow(v.eff / 100, n - 1).toPrecision(3)) + ' = ' + fmt(v.top);
    $('caption').textContent = v.names.join(' → ');
    var ins = 'Only <strong>' + v.eff + '%</strong> of the energy at one level becomes available to the next; the other ' + (100 - v.eff) + '% is used in respiration, lost as heat or left undigested. ';
    if (v.eff === 10) ins += 'This is the <strong>10 per cent law</strong>: ' + fmt(v.E[0]) + ' in producers → ' + fmt(v.E[1]) + ' in herbivores → ' + fmt(v.E[2]) + ' in secondary consumers. ';
    else ins += 'Real transfers vary (about 5–20%), but energy still falls steeply at every step. ';
    ins += n >= 5 ? 'With ' + n + ' levels the top consumer gets only ' + pct(v.share) + ' of producer energy, so food chains usually have only three or four levels and top predators are few.' :
      'Energy flow is <strong>unidirectional</strong>: from sun to producers to consumers, never back, so there are fewer organisms at each higher level.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v, 0);
    drawInvestigation();
  }
  function frame(ts) {
    if (!$('explore').hidden) drawModel(val(), ts);
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'chain'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', update);
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  var trials = [];
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.E.length, t.eff, 1000, +t.top.toPrecision(3), +t.lost.toPrecision(6)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var levels = +$('ichain').value, eff = +$('ix').value;
    var v = model(1000, eff, CHAINS[String(levels)]);
    var prev = trials[trials.length - 1];
    trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Recorded: ' + levels + ' levels at ' + eff + '% → ' + fmt(v.top) + ' reaches the top.';
    if (levels === 4 && eff === 10) msg += pick ? (pick.value === '1' ? ' Your prediction was correct: 1000 → 100 → 10 → 1 J.' : ' Check your prediction: 1000 → 100 → 10 → 1 J, so only 1 J reaches level 4.') : ' Choose a prediction to compare.';
    if (prev && prev.eff === eff && prev.E.length !== levels) msg += ' Each extra level divides the top energy by ' + (+(100 / eff).toPrecision(3)) + '.';
    else if (prev && prev.E.length === levels && prev.eff !== eff) msg += ' Changing efficiency from ' + prev.eff + '% to ' + eff + '% changed top energy ' + (+(v.top / prev.top).toPrecision(3)) + '-fold.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
