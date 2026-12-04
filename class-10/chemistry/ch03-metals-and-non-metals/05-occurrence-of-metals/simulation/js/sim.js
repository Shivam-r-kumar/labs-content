(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Reactivity series (most -> least reactive), NCERT Class 10 Ch 3.
  // frac = mass fraction of metal in the mineral (from molar masses).
  var M = [
    { k: 'K', n: 'Potassium', band: 0, form: 'Combined only (chloride)', ore: 'Sylvite', f: 'KCl', frac: 39.10 / 74.55, col: '#e9d7c4', eq: '2KCl(l) → 2K(l) + Cl₂(g)  [electrolysis of molten chloride]' },
    { k: 'Na', n: 'Sodium', band: 0, form: 'Combined only (chloride)', ore: 'Rock salt', f: 'NaCl', frac: 22.99 / 58.44, col: '#f2f2f2', eq: '2NaCl(l) → 2Na(l) + Cl₂(g)  [electrolysis of molten NaCl]' },
    { k: 'Ca', n: 'Calcium', band: 0, form: 'Combined only (carbonate)', ore: 'Limestone', f: 'CaCO₃', frac: 40.08 / 100.09, col: '#ece6d2', eq: 'CaCl₂(l) → Ca(l) + Cl₂(g)  [electrolysis of molten chloride]' },
    { k: 'Mg', n: 'Magnesium', band: 0, form: 'Combined only (carbonate)', ore: 'Magnesite', f: 'MgCO₃', frac: 24.31 / 84.31, col: '#dfe5e8', eq: 'MgCl₂(l) → Mg(l) + Cl₂(g)  [electrolysis of molten chloride]' },
    { k: 'Al', n: 'Aluminium', band: 0, form: 'Combined only (oxide)', ore: 'Bauxite', f: 'Al₂O₃·2H₂O', frac: 53.96 / 137.99, col: '#c9774a', eq: '2Al₂O₃(l) → 4Al(l) + 3O₂(g)  [electrolysis of molten alumina]' },
    { k: 'Zn', n: 'Zinc', band: 1, form: 'Combined (sulphide, carbonate)', ore: 'Zinc blende', f: 'ZnS', frac: 65.38 / 97.44, col: '#8a6b3d', eq: '2ZnS + 3O₂ → 2ZnO + 2SO₂ (roasting);  ZnO + C → Zn + CO' },
    { k: 'Fe', n: 'Iron', band: 1, form: 'Combined (oxide)', ore: 'Haematite', f: 'Fe₂O₃', frac: 111.69 / 159.69, col: '#9c2f22', eq: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂  [reduction with carbon]' },
    { k: 'Pb', n: 'Lead', band: 1, form: 'Combined (sulphide)', ore: 'Galena', f: 'PbS', frac: 207.2 / 239.27, col: '#6e7785', eq: '2PbS + 3O₂ → 2PbO + 2SO₂ (roasting);  PbO + C → Pb + CO' },
    { k: 'Cu', n: 'Copper', band: 2, form: 'Free and combined (sulphide)', ore: 'Copper glance', f: 'Cu₂S', frac: 127.09 / 159.16, col: '#3f4a55', eq: '2Cu₂S + 3O₂ → 2Cu₂O + 2SO₂;  2Cu₂O + Cu₂S → 6Cu + SO₂  [heat alone]' },
    { k: 'Hg', n: 'Mercury', band: 2, form: 'Combined (sulphide)', ore: 'Cinnabar', f: 'HgS', frac: 200.59 / 232.66, col: '#c0262d', eq: '2HgS + 3O₂ → 2HgO + 2SO₂;  2HgO → 2Hg + O₂  [heat alone]' },
    { k: 'Ag', n: 'Silver', band: 3, form: 'Free (native) and as sulphide', ore: 'Native silver', f: 'Ag', frac: 1, col: '#c9ced6', eq: 'Found free: separate native Ag from gangue (no reduction needed)' },
    { k: 'Au', n: 'Gold', band: 3, form: 'Free (native)', ore: 'Native gold', f: 'Au', frac: 1, col: '#e6b422', eq: 'Found free: separate native Au from gangue (no reduction needed)' }
  ];
  var BANDS = [
    { name: 'Electrolysis', c: '#fde2e2', t: '#a3122c' },
    { name: 'Roast/calcine, reduce with C', c: '#fff1cc', t: '#8a5a00' },
    { name: 'Heat sulphide alone', c: '#e1eefc', t: '#174f94' },
    { name: 'Found free', c: '#e2f5e6', t: '#1d6b33' }
  ];
  function byKey(k) { for (var i = 0; i < M.length; i++) if (M[i].k === k) return i; return 6; }
  function f(x, d) { return Number(x.toFixed(d)).toLocaleString('en-IN'); }

  function val() {
    var i = byKey($('metal').value), m = M[i], ore = +$('x').value, p = +$('y').value;
    var mineral = ore * p / 100;
    return { i: i, m: m, ore: ore, p: p, mineral: mineral, gangue: ore - mineral, metal: mineral * m.frac };
  }

  function resize(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width < 1 || r.height < 1) return null;
    var w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function rand(s) { var x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); }

  var t = 0;
  function drawModel(v) {
    var C = resize($('model')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    var narrow = w < 560, top = 70, colW = narrow ? Math.min(150, w * 0.4) : Math.min(210, w * 0.32), x0 = 14;
    var rowH = Math.max(10, (h - top - 20) / M.length);
    text(g, 'Reactivity series', x0 + colW / 2, 24, '#002147', 14, 'center', true);
    text(g, '↑ more reactive', x0 + colW / 2, 44, '#63758b', 11);
    M.forEach(function (m, i) {
      var y = top + i * rowH, B = BANDS[m.band], sel = i === v.i;
      g.fillStyle = B.c; g.fillRect(x0, y, colW, rowH);
      if (sel) { g.lineWidth = 3; g.strokeStyle = '#dc143c'; g.strokeRect(x0 + 1.5, y + 1.5, colW - 3, rowH - 3); }
      text(g, m.k + (narrow ? '' : '  ' + m.n), x0 + 10, y + rowH / 2, sel ? '#dc143c' : '#182c46', Math.min(14, rowH * 0.55), 'left', sel);
      text(g, m.f, x0 + colW - 8, y + rowH / 2, B.t, Math.min(11, rowH * 0.45), 'right');
    });
    [0, 1, 2, 3].forEach(function (b) {
      var idx = M.map(function (m, i) { return m.band === b ? i : -1; }).filter(function (i) { return i >= 0; });
      var y1 = top + idx[0] * rowH, y2 = top + (idx[idx.length - 1] + 1) * rowH;
      g.strokeStyle = BANDS[b].t; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + colW + 6, y1 + 3); g.lineTo(x0 + colW + 10, y1 + 3); g.lineTo(x0 + colW + 10, y2 - 3); g.lineTo(x0 + colW + 6, y2 - 3); g.stroke();
    });
    // ore rock
    var rx = x0 + colW + 24, rw = Math.max(60, w - rx - 14), cx = rx + rw / 2, cy = h * 0.42, R = Math.max(30, Math.min(rw * 0.38, h * 0.24));
    var band = BANDS[v.m.band];
    text(g, v.m.band === 3 ? 'Native ' + v.m.n.toLowerCase() : 'Ore: ' + v.m.ore + ' (' + v.m.f + ')', cx, 24, '#002147', narrow ? 12 : 14, 'center', true);
    text(g, band.name, cx, 44, band.t, 12, 'center', true);
    g.save(); g.beginPath();
    for (var k = 0; k < 14; k++) { var a = k / 14 * Math.PI * 2, rad = R * (0.85 + 0.15 * rand(k + 3)); g.lineTo(cx + Math.cos(a) * rad * 1.2, cy + Math.sin(a) * rad); }
    g.closePath(); g.fillStyle = '#a49a8c'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#6d6458'; g.stroke(); g.clip();
    for (var j = 0; j < 120; j++) {
      var gx = cx + (rand(j * 2 + 1) - 0.5) * R * 2.4, gy = cy + (rand(j * 2 + 2) - 0.5) * R * 2, isMin = rand(j + 99) < v.p / 100;
      var s = R * 0.07 + rand(j + 7) * R * 0.05;
      g.fillStyle = isMin ? v.m.col : (j % 2 ? '#bdb3a5' : '#8e8476');
      g.beginPath(); g.arc(gx, gy, s, 0, Math.PI * 2); g.fill();
      if (isMin && v.m.band === 3) { var tw = reduce ? 0.6 : 0.5 + 0.5 * Math.sin(t * 3 + j); g.fillStyle = 'rgba(255,255,255,' + (0.7 * tw).toFixed(2) + ')'; g.beginPath(); g.arc(gx - s * 0.3, gy - s * 0.3, s * 0.35, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
    var ly = cy + R + 18;
    g.fillStyle = v.m.col; g.beginPath(); g.arc(rx + 10, ly, 6, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 1; g.stroke();
    text(g, (v.m.band === 3 ? 'metal ' : 'mineral ') + v.p + '%', rx + 20, ly, '#182c46', 12, 'left');
    g.fillStyle = '#8e8476'; g.beginPath(); g.arc(rx + rw / 2 + 10, ly, 6, 0, 7); g.fill();
    text(g, 'gangue ' + (100 - v.p) + '%', rx + rw / 2 + 20, ly, '#182c46', 12, 'left');
    var ay = ly + 18, by = Math.min(h - 40, ay + 34);
    var ph = reduce ? 0.5 : (t * 0.6) % 1;
    g.strokeStyle = band.t; g.lineWidth = 3; g.setLineDash([6, 5]); g.lineDashOffset = -ph * 22; g.beginPath(); g.moveTo(cx, ay); g.lineTo(cx, by - 8); g.stroke(); g.setLineDash([]);
    g.fillStyle = band.t; g.beginPath(); g.moveTo(cx, by); g.lineTo(cx - 7, by - 10); g.lineTo(cx + 7, by - 10); g.fill();
    var bw = rw * 0.9, bx = rx + (rw - bw) / 2, fill = v.metal / 1000;
    rr(g, bx, by + 4, bw, 18, 6); g.fillStyle = '#eef3f9'; g.fill();
    if (fill > 0) { rr(g, bx, by + 4, Math.max(8, bw * fill), 18, 6); g.fillStyle = v.m.k === 'Au' ? '#d9a400' : '#7b8aa0'; g.fill(); }
    text(g, v.m.k + ' obtained: ' + f(v.metal, 1) + ' kg of ' + v.ore + ' kg ore', cx, by + 34, '#002147', 12, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return; var g = C.g, w = C.w, h = C.h;
    var L = 46, Rm = 14, T = 50, B = h - 56;
    text(g, 'Metal obtained per trial (kg)', w / 2, 22, '#002147', 14, 'center', true);
    var max = Math.max(100, Math.max.apply(null, trials.map(function (x) { return x.metal; }).concat([0])));
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var k = 0; k <= 4; k++) { var y = B - (B - T) * k / 4; g.beginPath(); g.moveTo(L, y); g.lineTo(w - Rm, y); g.stroke(); text(g, f(max * k / 4, 0), L - 6, y, '#63758b', 10, 'right'); }
    if (!trials.length) text(g, 'Record trials to compare metals', w / 2, (T + B) / 2, '#63758b', 13);
    var bw = (w - L - Rm) / Math.max(4, trials.length);
    trials.forEach(function (tr, i) {
      var x = L + i * bw + bw * 0.15, hh = (B - T) * tr.metal / max, col = BANDS[tr.m.band];
      g.fillStyle = col.c; g.fillRect(x, B - hh, bw * 0.7, hh); g.strokeStyle = col.t; g.lineWidth = 2; g.strokeRect(x, B - hh, bw * 0.7, hh);
      text(g, f(tr.metal, 0), x + bw * 0.35, B - hh - 10, col.t, 11, 'center', true);
      text(g, tr.m.k, x + bw * 0.35, B + 14, '#182c46', 13, 'center', true);
      text(g, tr.m.band === 3 ? 'free' : 'combined', x + bw * 0.35, B + 30, col.t, 10);
    });
    BANDS.forEach(function (b, i) { var x = 8 + i * (w - 8) / 4; g.fillStyle = b.c; g.fillRect(x, h - 14, 10, 10); g.strokeStyle = b.t; g.strokeRect(x, h - 14, 10, 10); text(g, b.name.split(',')[0], x + 14, h - 9, b.t, 9, 'left'); });
  }

  function update() {
    var v = val(), m = v.m;
    $('xout').textContent = v.ore + ' kg'; $('yout').textContent = v.p + ' %';
    $('ixout').textContent = v.ore + ' kg'; $('iyout').textContent = v.p + ' %';
    $('r1').textContent = m.form;
    $('r2').textContent = m.band === 3 ? 'Native metal (' + m.f + ')' : m.ore + ' (' + m.f + ')';
    $('r3').textContent = f(m.frac * 100, 1) + ' %';
    $('r4').textContent = f(v.metal, 1) + ' kg';
    $('r5').textContent = f(v.gangue, 1) + ' kg';
    $('state').textContent = BANDS[m.band].name;
    $('equation').innerHTML = m.eq + '<br>Metal = ' + v.ore + ' kg × ' + v.p + '% × ' + f(m.frac * 100, 1) + '% = <span style="color:#dc143c">' + f(v.metal, 1) + ' kg</span>';
    $('caption').textContent = m.n + ': ' + (m.band === 3 ? 'found free in nature' : m.band === 0 ? 'never found free' : m.k === 'Cu' ? 'found free and as a compound' : 'found as a compound');
    var ins = [
      '<strong>' + m.n + '</strong> is so reactive that it is <strong>never found free</strong>. It is always combined (as ' + m.f + '), and carbon cannot reduce its compounds, so the metal is obtained by <strong>electrolytic reduction</strong> of its molten chloride or oxide.',
      '<strong>' + m.n + '</strong> is in the middle of the series, so it occurs as an <strong>oxide, sulphide or carbonate</strong>. Sulphide ores are <strong>roasted</strong> and carbonate ores <strong>calcined</strong> to the oxide, which is then <strong>reduced with carbon</strong>.',
      '<strong>' + m.n + '</strong> is low in the series. Its sulphide ore needs only <strong>heating in air</strong>: part is oxidised, and the oxide is reduced to the metal by heat alone.' + (m.k === 'Cu' ? ' Copper is also sometimes found free.' : ''),
      '<strong>' + m.n + '</strong> is among the least reactive metals, so it is not attacked by air, water or other elements and occurs <strong>free (native)</strong>. Only the gangue (sand, rock) has to be removed.'
    ][m.band];
    $('insight').innerHTML = ins + ' Here ' + f(v.gangue, 0) + ' kg of the ' + v.ore + ' kg ore is gangue, which must be removed before extraction.';
    $('ix').value = v.ore; $('iy').value = v.p; $('imetal').value = m.k;
    drawModel(v);
    drawInvestigation();
  }

  var last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'metal'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  $('imetal').addEventListener('change', function () { $('metal').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 8; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (x, i) {
      var tr = body.insertRow();
      [i + 1, x.m.k, x.ore, x.p, x.m.band === 3 ? 'Free' : (x.m.k === 'Cu' ? 'Free & combined' : 'Combined'), x.m.f, f(x.metal, 1), BANDS[x.m.band].name].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var bands = {}; trials.forEach(function (x) { bands[x.m.band] = 1; });
    var msg = 'Trial recorded: ' + v.m.n + ' is ' + (v.m.band === 3 ? 'found free' : 'found combined as ' + v.m.f) + '.';
    if (bands[0] && bands[3]) {
      msg = 'Compare: ' + trials.filter(function (x) { return x.m.band === 3; }).map(function (x) { return x.m.k; }).join(', ') + ' occur free, while ' +
        trials.filter(function (x) { return x.m.band === 0; }).map(function (x) { return x.m.k; }).join(', ') + ' are never free. ';
      msg += pick ? (pick.value === 'bottom' ? 'Your prediction was correct: the least reactive metals occur in the free state.' : 'Check your prediction: only the least reactive metals (bottom of the series) occur free.') : 'Now choose a prediction to compare.';
    } else msg += ' Now try a metal from the ' + (bands[0] ? 'bottom (Ag or Au)' : 'top (K, Na, Ca, Mg or Al)') + ' of the series.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
