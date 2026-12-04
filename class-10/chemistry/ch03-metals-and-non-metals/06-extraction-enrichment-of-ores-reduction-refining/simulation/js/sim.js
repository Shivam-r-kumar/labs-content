(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // frac = mass fraction of metal in the mineral (from molar masses)
  var M = {
    Na: { name: 'Sodium', ore: 'rock salt', min: 'NaCl', frac: 22.99 / 58.44, col: '#b9c3cc', react: 'high', ion: 'Na⁺',
      enrich: 'Purify salt: remove insoluble earthy impurities', conv: 'Not needed: the chloride is melted',
      convEq: 'NaCl (s) → NaCl (l) on melting', red: 'Electrolysis of molten NaCl',
      redEq: '2NaCl (l) → 2Na (cathode) + Cl₂ (anode)', why: 'Na is above carbon, so carbon cannot reduce it; electrons at the cathode do: Na⁺ + e⁻ → Na.' },
    Al: { name: 'Aluminium', ore: 'bauxite', min: 'Al₂O₃', frac: 53.96 / 101.96, col: '#c9ced4', react: 'high', ion: 'Al³⁺',
      enrich: 'Chemical separation of pure Al₂O₃ from bauxite', conv: 'Already an oxide',
      convEq: 'Al₂O₃ melted (with cryolite)', red: 'Electrolysis of molten Al₂O₃',
      redEq: '2Al₂O₃ (l) → 4Al (cathode) + 3O₂ (anode)', why: 'Al binds oxygen more strongly than carbon does, so it is reduced electrolytically: Al³⁺ + 3e⁻ → Al.' },
    Zn: { name: 'Zinc', ore: 'zinc blende', min: 'ZnS', frac: 65.38 / 97.45, col: '#9aa7b3', react: 'medium', ion: 'Zn²⁺', sulph: 1,
      enrich: 'Froth flotation: ZnS clings to froth, gangue sinks', conv: 'Roasting: heat strongly in excess air',
      convEq: '2ZnS + 3O₂ → 2ZnO + 2SO₂', red: 'Reduction with carbon (coke)',
      redEq: 'ZnO + C → Zn + CO', why: 'Middle-series metals are obtained more easily from oxides, so the sulphide is roasted and then carbon removes the oxygen.' },
    Fe: { name: 'Iron', ore: 'haematite', min: 'Fe₂O₃', frac: 111.69 / 159.69, col: '#7d8790', react: 'medium', ion: 'Fe²⁺',
      enrich: 'Magnetic separation and washing remove sand and clay', conv: 'Already an oxide',
      convEq: 'Fe₂O₃ (no conversion needed)', red: 'Reduction with coke / carbon monoxide',
      redEq: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', why: 'Carbon is more reactive than iron, so it takes oxygen from Fe₂O₃. (Thermit: Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + heat.)' },
    Cu: { name: 'Copper', ore: 'copper glance', min: 'Cu₂S', frac: 127.09 / 159.16, col: '#c46a2f', react: 'low', ion: 'Cu²⁺', sulph: 1,
      enrich: 'Froth flotation removes rocky gangue', conv: 'Heating in air (partial roasting)',
      convEq: '2Cu₂S + 3O₂ → 2Cu₂O + 2SO₂', red: 'Heating alone (self-reduction, no carbon)',
      redEq: '2Cu₂O + Cu₂S → 6Cu + SO₂', why: 'Copper is low in the series: its oxide is reduced by the remaining sulphide on heating alone.' },
    Hg: { name: 'Mercury', ore: 'cinnabar', min: 'HgS', frac: 200.59 / 232.66, col: '#cfd6dc', react: 'low', ion: 'Hg²⁺', sulph: 1,
      enrich: 'Froth flotation removes rocky gangue', conv: 'Heating in air',
      convEq: '2HgS + 3O₂ → 2HgO + 2SO₂', red: 'Heating alone (thermal decomposition)',
      redEq: '2HgO → 2Hg + O₂', why: 'Mercury is very low in the series: its oxide breaks down by heat alone.' }
  };
  var STAGES = ['Enrichment', 'Conversion to oxide', 'Reduction to metal', 'Electrolytic refining'];
  var GANGUE_LEFT = 0.05; // fraction of gangue still in the concentrate

  function calc(m, ore, g, r) {
    var D = M[m], mineral = ore * g / 100, kept = mineral * r / 100, conc = kept + (ore - mineral) * GANGUE_LEFT;
    var metal = kept * D.frac;
    return { m: m, D: D, ore: ore, g: g, r: r, gangue: (ore - mineral) * (1 - GANGUE_LEFT), conc: conc, metal: metal, perT: metal / ore * 1000, purity: kept / conc * 100 };
  }
  function val() { return calc($('metal').value, +$('x').value, +$('y').value, +$('z').value); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function rand(i) { var x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }
  function dot(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }

  var t = 0, last = 0, trials = [];
  function drawModel(v) {
    var R = resize($('model')); if (!R) return; var g = R.g, w = R.w, h = R.h, D = v.D, st = +$('stage').value, i;
    g.clearRect(0, 0, w, h);
    var bw = (w - 24) / 4;
    for (i = 0; i < 4; i++) {
      rr(g, 12 + i * bw + 3, 12, bw - 6, 34, 9); g.fillStyle = i === st ? '#002147' : '#e8eef6'; g.fill();
      text(g, (i + 1) + '. ' + STAGES[i], 12 + i * bw + bw / 2, 34, i === st ? '#fff' : '#002147', Math.max(9, Math.min(12, bw / 11)), 'center', true);
    }
    var cx = w / 2, top = 100, H = h - top - 60, cy = top + H * 0.45, S = Math.max(120, Math.min(w * 0.5, H * 0.95));
    var ph = (t % 4) / 4;
    if (st === 0) {
      var tx = cx - S * 0.6, tw = S * 1.2, ty = cy - S * 0.3, th = S * 0.7, flot = !!D.sulph;
      g.fillStyle = '#dbeaf7'; g.fillRect(tx, ty, tw, th); g.strokeStyle = '#002147'; g.lineWidth = 2; g.strokeRect(tx, ty, tw, th);
      if (flot) { g.fillStyle = '#fbfbf2'; g.fillRect(tx, ty, tw, th * 0.22); }
      var nm = Math.round(4 + v.g * 0.5), ng = Math.round(4 + (100 - v.g) * 0.3);
      for (i = 0; i < nm; i++) {
        var caught = rand(i) * 100 < v.r, px = tx + 12 + rand(i + 9) * (tw - 24);
        var py = caught ? ty + th * (0.06 + 0.12 * rand(i + 2)) + (reduce ? 0 : Math.sin(t * 2 + i) * 2) : ty + th * (0.6 + 0.3 * rand(i + 4));
        dot(g, px, py, 5, D.col); g.strokeStyle = '#333'; g.lineWidth = 1; g.stroke();
      }
      for (i = 0; i < ng; i++) dot(g, tx + 8 + rand(i + 50) * (tw - 16), ty + th - 6 - rand(i + 70) * th * 0.18, 4, '#a0805a');
      if (flot) for (i = 0; i < 12; i++) { g.strokeStyle = '#7aa7d6'; g.beginPath(); g.arc(tx + rand(i + 30) * tw, ty + th - ((ph + rand(i + 40)) % 1) * th * 0.75, 3, 0, Math.PI * 2); g.stroke(); }
      text(g, flot ? 'Froth carries ' + D.min + ' (grey dots)' : 'Enriched ' + D.min + ' (grey dots)', cx, ty - 10, '#002147', 13, 'center', true);
      text(g, 'Gangue (sand, rock: brown) settles', cx, ty + th + 18, '#7a5a30', 12, 'center', true);
      text(g, D.enrich, cx, h - 24, '#dc143c', 13, 'center', true);
    } else if (st === 1) {
      var fx = cx - S * 0.5, fw = S, fy = cy - S * 0.25, fh = S * 0.5;
      rr(g, fx, fy, fw, fh, 12); g.fillStyle = '#5a5f66'; g.fill();
      g.fillStyle = '#ffdcae'; g.fillRect(fx + 12, fy + 12, fw - 24, fh - 24);
      for (i = 0; i < 14; i++) dot(g, fx + 22 + rand(i + 3) * (fw - 44), fy + fh - 22 - rand(i + 8) * 18, 6, (D.sulph && rand(i) < 0.3 + ph * 0.7) ? '#f4f1ea' : D.col);
      for (i = 0; i < 6; i++) { var fl = fx + 20 + i * (fw - 40) / 5; g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(fl - 8, fy + fh + 18); g.quadraticCurveTo(fl, fy + fh - 4 - 6 * Math.sin(t * 6 + i), fl + 8, fy + fh + 18); g.fill(); }
      if (D.sulph) {
        for (i = 0; i < 4; i++) dot(g, cx + Math.sin(i + t) * 8, fy - 10 - ((ph + i / 4) % 1) * 40, 8, 'rgba(150,150,120,.5)');
        text(g, 'SO₂ gas ↑', cx + 24, fy - 30, '#6a6a40', 12, 'left', true); text(g, 'Air (O₂) →', fx - 6, cy, '#1f74d6', 12, 'right', true);
        text(g, 'White dots: oxide forming', cx, fy + fh + 38, '#63758b', 12);
      } else text(g, D.react === 'high' ? 'Compound is melted for electrolysis' : 'Oxide ore goes straight to reduction', cx, fy + fh + 38, '#63758b', 12);
      text(g, D.conv, cx, h - 44, '#002147', 13, 'center', true);
      text(g, D.convEq, cx, h - 24, '#dc143c', 13, 'center', true);
    } else if (st === 2) {
      if (D.react === 'high') {
        var ex = cx - S * 0.55, ew = S * 1.1, ey = cy - S * 0.2, eh = S * 0.55;
        g.fillStyle = '#ffd9a8'; g.fillRect(ex, ey + eh * 0.15, ew, eh * 0.85); g.strokeStyle = '#002147'; g.lineWidth = 3; g.strokeRect(ex, ey, ew, eh);
        g.fillStyle = '#333'; g.fillRect(ex + ew * 0.22, ey - 30, 12, eh * 0.7 + 30); g.fillRect(ex + ew * 0.72, ey - 30, 12, eh * 0.7 + 30);
        text(g, 'Cathode (−)', ex + ew * 0.22 + 6, ey - 36, '#1f74d6', 12, 'center', true); text(g, 'Anode (+)', ex + ew * 0.72 + 6, ey - 36, '#dc143c', 12, 'center', true);
        for (i = 0; i < 6; i++) { var k = (ph + i / 6) % 1; dot(g, ex + ew * 0.47 - k * ew * 0.2, ey + eh * 0.5 + (i % 3) * 12, 4, '#1f74d6'); dot(g, ex + ew * 0.5 + k * ew * 0.2, ey + eh * 0.45 + (i % 3) * 12, 4, '#dc143c'); }
        g.fillStyle = D.col; g.fillRect(ex + 4, ey + eh - 10, ew * 0.45, 6);
        text(g, D.ion + ' → cathode, gains e⁻', ex + ew * 0.27, ey + eh + 20, '#1f74d6', 12, 'center', true);
        text(g, (v.m === 'Na' ? 'Cl⁻ → Cl₂' : 'O²⁻ → O₂') + ' at anode', ex + ew * 0.77, ey + eh + 20, '#dc143c', 12, 'center', true);
        text(g, 'Molten ' + D.min, cx, ey + eh * 0.32, '#7a4a10', 12, 'center', true);
      } else {
        var bx = cx - S * 0.3, bW = S * 0.6, by = cy - S * 0.3, bH = S * 0.7;
        g.fillStyle = '#6b6f75'; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bW, by); g.lineTo(bx + bW * 0.85, by + bH); g.lineTo(bx + bW * 0.15, by + bH); g.closePath(); g.fill();
        g.fillStyle = '#ff9d3c'; g.fillRect(bx + bW * 0.22, by + 10, bW * 0.56, bH * 0.8);
        for (i = 0; i < 10; i++) dot(g, bx + bW * 0.28 + rand(i) * bW * 0.44, by + 20 + rand(i + 5) * bH * 0.4, 5, D.react === 'medium' && i % 2 ? '#222' : '#e8e2d6');
        var lh = bH * 0.18 * (0.3 + 0.7 * ph);
        g.fillStyle = D.col; g.fillRect(bx + bW * 0.22, by + 10 + bH * 0.8 - lh, bW * 0.56, lh);
        text(g, 'Molten ' + D.name.toLowerCase() + ' collects', cx, by + bH + 18, '#002147', 12, 'center', true);
        text(g, D.react === 'medium' ? 'Oxide (white) + coke (black)' : 'Oxide heated, no carbon', cx, by - 8, '#333', 12, 'center', true);
        text(g, { Hg: 'Hg vapour + O₂ ↑', Cu: 'SO₂ ↑', Fe: 'CO₂ ↑', Zn: 'CO ↑' }[v.m], cx, by - 26, '#6a6a40', 12, 'center', true);
      }
      text(g, D.red, cx, h - 44, '#002147', 13, 'center', true); text(g, D.redEq, cx, h - 24, '#dc143c', 13, 'center', true);
    } else {
      var qx = cx - S * 0.55, qw = S * 1.1, qy = cy - S * 0.15, qh = S * 0.55;
      g.fillStyle = '#bfe0f5'; g.fillRect(qx, qy + 10, qw, qh - 10); g.strokeStyle = '#002147'; g.lineWidth = 3; g.strokeRect(qx, qy, qw, qh);
      var aw = 26 * (1 - 0.4 * ph), cw = 8 + 14 * ph;
      g.fillStyle = D.col; g.fillRect(qx + qw * 0.25 - aw / 2, qy - 25, aw, qh * 0.75 + 25);
      g.fillStyle = '#6b5a40'; for (i = 0; i < 6; i++) dot(g, qx + qw * 0.25 + (rand(i) - 0.5) * aw, qy + rand(i + 3) * qh * 0.6, 2, '#6b5a40');
      g.fillStyle = D.col; g.fillRect(qx + qw * 0.75 - cw / 2, qy - 25, cw, qh * 0.75 + 25);
      text(g, 'Anode (+): impure ' + D.name.toLowerCase(), qx + qw * 0.25, qy - 32, '#dc143c', 12, 'center', true);
      text(g, 'Cathode (−): pure strip', qx + qw * 0.75, qy - 32, '#1f74d6', 12, 'center', true);
      for (i = 0; i < 7; i++) dot(g, qx + qw * (0.3 + 0.4 * ((ph + i / 7) % 1)), qy + qh * (0.35 + 0.08 * (i % 4)), 4, '#1f74d6');
      g.fillStyle = '#6b5a40'; g.fillRect(qx + qw * 0.1, qy + qh - 12, qw * 0.3, 8);
      text(g, 'Anode mud (insoluble impurities)', qx + qw * 0.25, qy + qh + 18, '#6b5a40', 12, 'center', true);
      text(g, D.ion + ' ions →', qx + qw * 0.5, qy + qh * 0.25, '#1f74d6', 12, 'center', true);
      text(g, 'Electrolyte: soluble salt of ' + D.name.toLowerCase() + (v.m === 'Cu' ? ' (acidified CuSO₄)' : ''), cx, h - 44, '#002147', 12, 'center', true);
      text(g, 'Anode: M → Mⁿ⁺ + ne⁻   Cathode: Mⁿ⁺ + ne⁻ → M', cx, h - 24, '#dc143c', 13, 'center', true);
    }
  }

  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var L = 56, B = h - 50, T = 44, Rr = w - 20;
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(Rr, B); g.stroke();
    text(g, 'Metal obtained (kg) in each trial', w / 2, 26, '#002147', 14, 'center', true);
    if (!trials.length) { text(g, 'Record trials to build the chart', w / 2, h / 2, '#63758b', 14); return; }
    var mx = Math.max.apply(null, trials.map(function (q) { return q.metal; })) * 1.15 || 1;
    for (var j = 0; j <= 4; j++) { var yy = B - (B - T) * j / 4; g.strokeStyle = '#e4ebf3'; g.lineWidth = 1; g.beginPath(); g.moveTo(L + 1, yy); g.lineTo(Rr, yy); g.stroke(); text(g, f(mx * j / 4, 1), L - 6, yy + 4, '#63758b', 11, 'right'); }
    var bw = (Rr - L) / trials.length;
    trials.forEach(function (q, i) {
      var bh = (B - T) * q.metal / mx, x = L + i * bw + bw * 0.15;
      g.fillStyle = q.D.col; g.fillRect(x, B - bh, bw * 0.7, bh); g.strokeStyle = '#002147'; g.strokeRect(x, B - bh, bw * 0.7, bh);
      text(g, f(q.metal, 1), x + bw * 0.35, B - bh - 6, '#002147', 12, 'center', true);
      text(g, '#' + (i + 1) + ' ' + q.m, x + bw * 0.35, B + 16, '#182c46', 11);
      text(g, q.g + '%', x + bw * 0.35, B + 32, '#63758b', 11);
    });
  }

  function update() {
    var v = val(), D = v.D, st = +$('stage').value;
    $('xout').textContent = v.ore + ' kg'; $('yout').textContent = v.g + ' %'; $('zout').textContent = v.r + ' %';
    $('ixout').textContent = $('ix').value + ' kg'; $('iyout').textContent = $('iy').value + ' %'; $('izout').textContent = $('iz').value + ' %';
    $('r1').textContent = f(v.gangue, 1) + ' kg';
    $('r2').textContent = f(v.conc, 1) + ' kg (' + f(v.purity, 0) + '% ' + D.min + ')';
    $('r3').textContent = f(v.metal, 2) + ' kg ' + v.m; $('r4').textContent = f(v.perT, 0) + ' kg/t';
    $('r5').textContent = D.react === 'high' ? 'Electrolysis' : D.react === 'medium' ? 'Carbon reduction' : 'Heating alone';
    $('state').textContent = STAGES[st];
    var eqEl = $('equation'); eqEl.textContent = [D.enrich, D.convEq, D.redEq, 'Impure ' + v.m + ' (anode) → pure ' + v.m + ' (cathode)'][st];
    var sm = document.createElement('small');
    sm.textContent = 'Metal = ' + v.ore + ' kg × ' + v.g + '% × ' + v.r + '% × ' + f(D.frac, 3) + ' (mass fraction of ' + v.m + ' in ' + D.min + ') = ' + f(v.metal, 2) + ' kg';
    eqEl.appendChild(sm);
    $('caption').textContent = D.name + ' from ' + D.ore + ' (' + D.min + ') · reactivity: ' + D.react;
    $('insight').innerHTML = [
      'Mined ore is mostly <strong>gangue</strong> (soil, sand, rock). Enrichment removes ' + f(v.gangue, 1) + ' kg of it, so the concentrate is ' + f(v.purity, 0) + '% ' + D.min + '. A lower-grade ore leaves more gangue to remove for the same metal.',
      D.sulph ? 'A metal is obtained more easily from its <strong>oxide</strong>, so sulphide ores are <strong>roasted</strong> (heated strongly in excess air); carbonate ores are <strong>calcined</strong> (heated in limited air), e.g. ZnCO₃ → ZnO + CO₂.' : (D.react === 'high' ? 'Highly reactive metals are not reduced by carbon; their molten compound goes straight to electrolysis.' : 'This ore is already an oxide, so it can be reduced directly. Carbonate ores would first be <strong>calcined</strong>: ZnCO₃ → ZnO + CO₂.'),
      D.why + ' <strong>Reduction</strong> means removal of oxygen (or gain of electrons by metal ions).',
      'In <strong>electrolytic refining</strong> the impure anode dissolves, an equal amount of pure metal deposits on the thin cathode, soluble impurities stay in solution and insoluble ones settle as <strong>anode mud</strong>.'
    ][st];
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'z'].forEach(function (id) { $(id).addEventListener('input', function () { $('i' + id).value = this.value; update(); }); });
  ['ix', 'iy', 'iz'].forEach(function (id) { $(id).addEventListener('input', function () { $(id.slice(1)).value = this.value; update(); }); });
  $('metal').addEventListener('change', function () { $('imetal').value = this.value; update(); });
  $('imetal').addEventListener('change', function () { $('metal').value = this.value; update(); });
  $('stage').addEventListener('change', update);
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (q) { q.setAttribute('aria-selected', q === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (q, i) {
      var tr = body.insertRow();
      [i + 1, q.D.name, q.ore, q.g, q.r, f(q.conc, 1), f(q.metal, 2)].forEach(function (x) { tr.insertCell().textContent = String(x); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = calc($('imetal').value, +$('ix').value, +$('iy').value, +$('iz').value);
    trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.metal, 2) + ' kg of ' + v.D.name.toLowerCase() + '.';
    var a = trials.filter(function (q) { return q.g === 10; }).pop();
    var b = a && trials.filter(function (q) { return q.g === 20 && q.m === a.m && q.ore === a.ore && q.r === a.r; }).pop();
    if (a && b) {
      msg = 'Grade 10% → 20%: metal went from ' + f(a.metal, 2) + ' to ' + f(b.metal, 2) + ' kg (×' + f(b.metal / a.metal, 1) + '). ' +
        (pick ? (pick.value === 'double' ? 'Your prediction was correct: metal obtained is directly proportional to ore grade.' : 'Check your prediction: doubling the grade doubles the mineral present, so the metal doubles.') : 'Now choose a prediction to compare.');
    } else {
      if (trials.length > 1) { var p = trials[trials.length - 2]; msg += ' Previous trial gave ' + f(p.metal, 2) + ' kg (this one is ×' + f(v.metal / p.metal, 2) + ').'; }
      if (!pick) msg += ' Choose a prediction too.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (reduce) { t = 2; drawModel(val()); } else requestAnimationFrame(frame);
})();
