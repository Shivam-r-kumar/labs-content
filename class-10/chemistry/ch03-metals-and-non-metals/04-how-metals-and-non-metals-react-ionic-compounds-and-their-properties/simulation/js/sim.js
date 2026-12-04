(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SUB = { 1: '', 2: '₂', 3: '₃' }, SUP = { 1: '⁺', 2: '²⁺' }, SUPN = { 1: '⁻', 2: '²⁻' };
  var METALS = {
    Li: { name: 'Lithium', shells: [2, 1], v: 1, col: '#b8bcc4' },
    Na: { name: 'Sodium', shells: [2, 8, 1], v: 1, col: '#c9ccd4' },
    K: { name: 'Potassium', shells: [2, 8, 8, 1], v: 1, col: '#d3c9e0' },
    Mg: { name: 'Magnesium', shells: [2, 8, 2], v: 2, col: '#cfd6dc' },
    Ca: { name: 'Calcium', shells: [2, 8, 8, 2], v: 2, col: '#e0dccf' }
  };
  var NONMET = {
    Cl: { name: 'Chlorine', ion: 'chloride', shells: [2, 8, 7], v: 1, col: '#bfe3a6' },
    O: { name: 'Oxygen', ion: 'oxide', shells: [2, 6], v: 2, col: '#f3b7b0' }
  };
  // [melting point K, boiling point K (null = decomposes first), behaviour in water, fraction of ions freed in water]
  // NCERT Table 3.3 values for NaCl, LiCl, CaCl2, CaO, MgCl2; others standard data.
  var DATA = {
    NaCl: [1074, 1686, 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)', 1], KCl: [1043, 1693, 'KCl(s) → K⁺(aq) + Cl⁻(aq)', 1],
    LiCl: [887, 1600, 'LiCl(s) → Li⁺(aq) + Cl⁻(aq)', 1], MgCl2: [981, 1685, 'MgCl₂(s) → Mg²⁺(aq) + 2Cl⁻(aq)', 1],
    CaCl2: [1045, 1900, 'CaCl₂(s) → Ca²⁺(aq) + 2Cl⁻(aq)', 1],
    Na2O: [1405, null, 'Na₂O + H₂O → 2NaOH (Na⁺, OH⁻ ions)', 1], K2O: [1013, null, 'K₂O + H₂O → 2KOH (K⁺, OH⁻ ions)', 1],
    Li2O: [1711, 2873, 'Li₂O + H₂O → 2LiOH (Li⁺, OH⁻ ions)', 1],
    MgO: [3125, 3870, 'MgO is only sparingly soluble – very few free ions', 0.1],
    CaO: [2850, 3120, 'CaO + H₂O → Ca(OH)₂ (slightly soluble; Ca²⁺, OH⁻)', 0.5]
  };
  var EQN = {
    Cl1: function (m) { return '2' + m + ' + Cl₂ → 2' + m + 'Cl'; }, Cl2: function (m) { return m + ' + Cl₂ → ' + m + 'Cl₂'; },
    O1: function (m) { return '4' + m + ' + O₂ → 2' + m + '₂O'; }, O2: function (m) { return '2' + m + ' + O₂ → 2' + m + 'O'; }
  };
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function model(mk, nk, T, wet) {
    var M = METALS[mk], N = NONMET[nk], l = M.v * N.v / gcd(M.v, N.v);
    var nm = l / M.v, nn = l / N.v;
    var key = mk + (nm > 1 ? nm : '') + nk + (nn > 1 ? nn : '');
    var formula = mk + SUB[nm] + nk + SUB[nn], d = DATA[key];
    var state, level;
    if (wet) { state = d[3] >= 1 ? 'In solution (aqueous)' : d[3] > 0.3 ? 'Partly dissolved' : 'Mostly undissolved solid'; level = d[3]; }
    else if (T < d[0]) { state = 'Solid (ions fixed in lattice)'; level = 0; }
    else if (d[1] && T >= d[1]) { state = 'Vapour (boiled)'; level = 0; }
    else { state = 'Molten liquid (ions free to move)'; level = 1; }
    var cond = level >= 0.9 ? 'Yes – bulb glows' : level > 0.3 ? 'Weakly' : level > 0 ? 'Very weakly' : 'No – bulb off';
    var mIon = mk + SUP[M.v], nIon = nk + SUPN[N.v];
    return { mk: mk, nk: nk, M: M, N: N, nm: nm, nn: nn, e: l, formula: formula, mp: d[0], bp: d[1], diss: d[2], T: T, wet: wet,
      state: state, cond: cond, level: level, mIon: mIon, nIon: nIon, eqn: EQN[nk + M.v](mk),
      ions: (nm > 1 ? nm : '') + mIon + ' + ' + (nn > 1 ? nn : '') + nIon };
  }
  function val(p) { p = p || ''; return model($(p + 'm').value, $(p + 'n').value, +$(p + 't').value, $(p + 'w').value === 'water'); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  // Bohr diagram; returns a function giving the position of slot k (of tot) on the outer shell
  function atom(g, x, y, R, shells, col, label) {
    var n = shells.length, core = R * 0.28;
    g.fillStyle = col; g.beginPath(); g.arc(x, y, core, 0, 7); g.fill();
    g.strokeStyle = '#002147'; g.lineWidth = 1; g.stroke();
    text(g, label, x, y, '#002147', Math.max(10, core * 0.75), 'center', true);
    for (var i = 0; i < n; i++) {
      var r = core + (R - core) * (i + 1) / n;
      g.strokeStyle = '#9fb0c4'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      for (var k = 0; k < shells[i]; k++) {
        var a = -Math.PI / 2 + k * 2 * Math.PI / Math.max(shells[i], 1);
        g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(x + r * Math.cos(a), y + r * Math.sin(a), 3, 0, 7); g.fill();
      }
    }
    return function (k, tot) { var a = -Math.PI / 2 + k * 2 * Math.PI / Math.max(tot, 1); return [x + R * Math.cos(a), y + R * Math.sin(a)]; };
  }

  var t = 0, last = 0, trials = [];
  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h);
    var top = h * 0.46, p = reduce ? 1 : Math.min(1, (t % 6) / 3.5), done = p >= 1;
    text(g, '1. Electron transfer: ' + v.M.name + ' + ' + v.N.name, 14, 18, '#002147', 14, 'left', true);
    var n = v.nm + v.nn, R = Math.max(14, Math.min(w / (n * 2.8 + 1), top * 0.32, 64)), gap = w / (n + 1), cy = top * 0.5;
    var metalPos = [], nonPos = [];
    if (v.nm === 1 && v.nn === 1) { metalPos = [gap]; nonPos = [gap * 2]; }
    else if (v.nm === 1) { nonPos = [gap, gap * 3]; metalPos = [gap * 2]; }
    else { metalPos = [gap, gap * 3]; nonPos = [gap * 2]; }
    var M = v.M.shells, N = v.N.shells;
    var mInner = M.slice(0, -1), nIonShell = N.slice(0, -1).concat([8]);
    var mShell = done ? mInner : mInner.concat([0]);
    var nShell = done ? nIonShell : N;
    var valM = metalPos.map(function (x) { return atom(g, x, cy, R, mShell, v.M.col, v.mk); });
    var valN = nonPos.map(function (x) { return atom(g, x, cy, R, nShell, v.N.col, v.nk); });
    if (!done) {
      var e = 0;
      for (var i = 0; i < v.nm; i++) for (var k = 0; k < v.M.v; k++) {
        var tgt = Math.floor(e / v.N.v), slot = e % v.N.v, s0 = valM[i](k, v.M.v), s1 = valN[tgt](N[N.length - 1] + slot, 8);
        var x = s0[0] + (s1[0] - s0[0]) * p, y = s0[1] + (s1[1] - s0[1]) * p - Math.sin(p * Math.PI) * R * 0.6;
        g.fillStyle = '#dc143c'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); e++;
      }
      metalPos.forEach(function (x) { text(g, v.mk + ' (' + M.join(',') + ') loses ' + v.M.v + 'e⁻', x, cy + R + 14, '#63758b', 12); });
      nonPos.forEach(function (x) { text(g, v.nk + ' (' + N.join(',') + ') gains ' + v.N.v + 'e⁻', x, cy + R + 14, '#63758b', 12); });
    } else {
      metalPos.forEach(function (x) { text(g, v.mIon + ' (' + mInner.join(',') + ')', x, cy + R + 14, '#dc143c', 13, 'center', true); });
      nonPos.forEach(function (x) { text(g, v.nIon + ' (' + nIonShell.join(',') + ')', x, cy + R + 14, '#1f74d6', 13, 'center', true); });
    }
    // lattice / container
    var by = top + 34, bh = Math.max(40, h - by - 30), bw = w * 0.55 - 24;
    text(g, '2. ' + v.formula + (v.wet ? ' in water' : ' at ' + v.T + ' K'), 14, top + 14, '#002147', 14, 'left', true);
    g.strokeStyle = '#9fb0c4'; g.lineWidth = 2; g.strokeRect(14, by, bw, bh);
    if (v.wet) { g.fillStyle = 'rgba(31,116,214,.12)'; g.fillRect(15, by + bh * 0.2, bw - 2, bh * 0.8 - 1); }
    var cols = 7, rows = 4, cs = Math.min(bw / (cols + 1), bh / (rows + 1)), free = v.level, ti = reduce ? 0 : t;
    var span = Math.max(1, bw - cs), spanY = Math.max(1, bh - cs);
    for (var r2 = 0; r2 < rows; r2++) for (var c2 = 0; c2 < cols; c2++) {
      var j = r2 * cols + c2, pos = (r2 + c2) % 2 === 0;
      var lx = 14 + bw / 2 + (c2 - (cols - 1) / 2) * cs, ly = by + bh - cs * 0.8 - r2 * cs;
      var vib = v.wet ? 0 : Math.min(1, v.T / v.mp) * cs * 0.08;
      var moving = free >= 0.9 || (free > 0 && j % Math.round(1 / free) === 0);
      if (moving) {
        var hx = Math.sin(j * 12.9898) * 43758.5453, hy = Math.sin(j * 78.233) * 12345.678;
        lx = 14 + cs * 0.5 + ((((hx - Math.floor(hx)) * span + ti * 30 * (pos ? 1 : -1)) % span) + span) % span;
        ly = by + cs * 0.5 + ((((hy - Math.floor(hy)) * spanY + ti * 18) % spanY) + spanY) % spanY;
      }
      lx += Math.sin(ti * 20 + j) * vib; ly += Math.cos(ti * 17 + j) * vib;
      g.fillStyle = pos ? '#dc143c' : '#1f74d6'; g.beginPath(); g.arc(lx, ly, cs * (pos ? 0.26 : 0.36), 0, 7); g.fill();
      text(g, pos ? '+' : '−', lx, ly, '#fff', Math.max(9, cs * 0.3), 'center', true);
    }
    text(g, 'red = ' + v.mIon + ', blue = ' + v.nIon, 14 + bw / 2, by + bh + 14, '#63758b', 11);
    // circuit
    var cx0 = w * 0.55 + 10, cw = w - cx0 - 14, ly0 = by + bh * 0.35;
    text(g, '3. Conductivity test', cx0, top + 14, '#002147', 14, 'left', true);
    g.strokeStyle = '#182c46'; g.lineWidth = 2;
    var ex1 = 14 + bw * 0.25, ex2 = 14 + bw * 0.75, bulbX = cx0 + cw * 0.7, bulbY = ly0, bx = cx0 + cw * 0.4, byy = by + bh * 0.85;
    g.beginPath(); g.moveTo(ex1, by + bh * 0.3); g.lineTo(ex1, by - 10); g.lineTo(bulbX, by - 10); g.lineTo(bulbX, bulbY - 14); g.stroke();
    g.beginPath(); g.moveTo(bulbX, bulbY + 14); g.lineTo(bulbX, byy); g.lineTo(bx, byy); g.stroke();
    g.beginPath(); g.moveTo(bx, byy); g.lineTo(cx0, byy); g.lineTo(cx0, by + 4); g.lineTo(ex2, by + 4); g.lineTo(ex2, by + bh * 0.3); g.stroke();
    g.fillStyle = '#63758b'; g.fillRect(ex1 - 3, by + bh * 0.3, 6, bh * 0.6); g.fillRect(ex2 - 3, by + bh * 0.3, 6, bh * 0.6);
    g.fillStyle = '#fff'; g.fillRect(bx - 16, byy - 14, 32, 28);
    g.fillStyle = '#182c46'; g.fillRect(bx - 5, byy - 13, 3, 26); g.fillRect(bx + 3, byy - 7, 3, 14); text(g, 'battery', bx, byy + 22, '#63758b', 11);
    var glow = v.level;
    if (glow > 0) { var gr = g.createRadialGradient(bulbX, bulbY, 2, bulbX, bulbY, 46 * glow + 4); gr.addColorStop(0, 'rgba(255,194,14,' + (0.9 * glow) + ')'); gr.addColorStop(1, 'rgba(255,194,14,0)'); g.fillStyle = gr; g.beginPath(); g.arc(bulbX, bulbY, 46 * glow + 4, 0, 7); g.fill(); }
    g.fillStyle = glow > 0 ? 'rgb(255,' + Math.round(240 - 40 * glow) + ',' + Math.round(200 - 180 * glow) + ')' : '#eef3f9';
    g.strokeStyle = '#182c46'; g.beginPath(); g.arc(bulbX, bulbY, 14, 0, 7); g.fill(); g.stroke();
    text(g, v.cond, cx0 + cw * 0.5, by + bh + 14, glow > 0 ? '#9a6a00' : '#63758b', 12, 'center', true);
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h, v = val('i');
    g.clearRect(0, 0, w, h);
    var L = 52, B = h - 50, T = 48, Rr = w - 16, max = 4000;
    text(g, 'Melting points of recorded compounds (K)', w / 2, 20, '#002147', 14, 'center', true);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var k = 0; k <= max; k += 1000) { var y = B - (B - T) * k / max; g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); text(g, String(k), L - 6, y, '#63758b', 11, 'right'); }
    var list = trials.length ? trials : [v], bw = (Rr - L) / list.length;
    list.forEach(function (tr, i) {
      var hgt = (B - T) * tr.mp / max, x = L + i * bw + bw * 0.2;
      g.fillStyle = tr.level >= 0.9 ? '#ffc20e' : tr.level > 0 ? '#f6dc8a' : '#1f74d6';
      g.fillRect(x, B - hgt, bw * 0.6, hgt);
      text(g, tr.formula, x + bw * 0.3, B + 14, '#002147', 12, 'center', true);
      text(g, tr.wet ? 'water' : tr.T + ' K', x + bw * 0.3, B + 30, '#63758b', 10);
    });
    if (!v.wet) {
      var ty = B - (B - T) * v.T / max;
      g.strokeStyle = '#dc143c'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, ty); g.lineTo(Rr, ty); g.stroke(); g.setLineDash([]);
      text(g, 'test temperature ' + v.T + ' K', Rr - 4, ty - 10, '#dc143c', 12, 'right', true);
    }
    text(g, 'gold bar = conducted, blue = did not' + (trials.length ? '' : ' (preview of current setting)'), L, 38, '#63758b', 11, 'left');
  }

  function update() {
    var v = val(), iv = val('i');
    $('tout').textContent = v.T + ' K (' + (v.T - 273) + ' °C)'; $('itout').textContent = iv.T + ' K (' + (iv.T - 273) + ' °C)';
    $('t').disabled = v.wet; $('it').disabled = iv.wet;
    $('equation').innerHTML = v.eqn + '<br><small>' + v.mk + ' → ' + v.mIon + ' + ' + v.M.v + 'e⁻ &nbsp;|&nbsp; ' + v.nk + ' + ' + v.N.v + 'e⁻ → ' + v.nIon + '</small>' + (v.wet ? '<br><small>' + v.diss + '</small>' : '');
    $('r1').textContent = v.ions; $('r2').textContent = v.formula + ' (' + v.M.name.toLowerCase() + ' ' + v.N.ion + ')';
    $('r3').textContent = v.mp + ' K / ' + (v.bp ? v.bp + ' K' : 'decomposes');
    $('r4').textContent = v.state; $('r5').textContent = v.cond; $('state').textContent = v.e + ' e⁻';
    $('caption').textContent = v.mk + ' (' + v.M.shells.join(',') + ') → ' + v.mIon + ' (' + v.M.shells.slice(0, -1).join(',') + ');  ' + v.nk + ' (' + v.N.shells.join(',') + ') → ' + v.nIon + ' (' + v.N.shells.slice(0, -1).concat([8]).join(',') + ')';
    var ins;
    if (v.wet) ins = v.level >= 0.9 ? '<strong>' + v.formula + '</strong> gives free ions in water, so the solution conducts. Ionic compounds are generally soluble in water but insoluble in kerosene and petrol.' : '<strong>' + v.formula + '</strong> releases only a few ions in water, so it conducts only weakly.';
    else if (v.state.indexOf('Solid') === 0) ins = 'In the solid, ' + v.mIon + ' and ' + v.nIon + ' ions are held in a rigid lattice by <strong>strong electrostatic attraction</strong>, so they cannot move and the solid does not conduct. Heat it above ' + v.mp + ' K to melt it.';
    else if (v.level >= 0.9) ins = 'Above its melting point (' + v.mp + ' K) the ions are free to move, so molten ' + v.formula + ' <strong>conducts electricity</strong>.';
    else ins = 'The compound has boiled. Ionic compounds have high boiling points because a lot of energy is needed to overcome the strong attraction between ions.';
    if (v.M.v === 2 && v.N.v === 2) ins += ' Ions with 2+ and 2− charges attract more strongly, which is why ' + v.formula + ' has a very high melting point.';
    $('insight').innerHTML = ins;
    if (reduce || !$('explore').hidden) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['m', 'n', 't', 'w', 'im', 'in', 'it', 'iw'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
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
      [i + 1, x.formula, x.ions, x.mp, x.wet ? '—' : x.T, x.wet ? 'Water' : 'Dry', x.state, x.cond].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val('i'); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Recorded ' + v.formula + ': ' + v.cond + '.';
    var a = trials.filter(function (x) { return x.formula === 'NaCl' && !x.wet && x.T === 1200; }).pop();
    var c = trials.filter(function (x) { return x.formula === 'MgO' && !x.wet && x.T === 1200; }).pop();
    if (a && c) msg = 'At 1200 K: NaCl is molten (m.p. 1074 K) and conducts; MgO stays solid (m.p. 3125 K) and does not. ' +
      (pick ? (pick.value === 'NaCl' ? 'Your prediction was correct.' : 'Check your prediction: only the molten compound has mobile ions.') : 'Choose a prediction to compare.');
    else if (trials.length > 1) { var p = trials[trials.length - 2]; msg += ' Previous: ' + p.formula + ' – ' + p.cond + '. ' + (v.mp > p.mp ? v.formula + ' melts at a higher temperature.' : v.mp < p.mp ? v.formula + ' melts at a lower temperature.' : ''); }
    else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
