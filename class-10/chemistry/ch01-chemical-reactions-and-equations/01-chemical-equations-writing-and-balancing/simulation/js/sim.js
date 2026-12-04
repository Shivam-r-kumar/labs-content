(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MASS = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, S: 32, Ca: 40, Fe: 56, Cu: 63.5, Pb: 207 };
  var COL = { H: '#e9eef5', C: '#3a3f47', N: '#3b6fd6', O: '#dc143c', Na: '#8e5bd1', Mg: '#9aa8b5', S: '#e0b400', Ca: '#5fae6e', Fe: '#b5642c', Cu: '#d98b3a', Pb: '#5d6b7a' };
  var ORDER = ['Fe', 'Cu', 'Pb', 'Ca', 'Na', 'Mg', 'C', 'S', 'N', 'O', 'H'];
  function sp(f, atoms, state) { return { f: f, atoms: atoms, st: state }; }
  var RX = {
    h2o: { word: 'Hydrogen + Oxygen → Water', r: [sp('H₂', { H: 2 }, 'g'), sp('O₂', { O: 2 }, 'g')], p: [sp('H₂O', { H: 2, O: 1 }, 'l')], ans: [2, 1, 2], obs: 'Hydrogen burns in oxygen with a pop; water forms.' },
    mgo: { word: 'Magnesium + Oxygen → Magnesium oxide', r: [sp('Mg', { Mg: 1 }, 's'), sp('O₂', { O: 2 }, 'g')], p: [sp('MgO', { Mg: 1, O: 1 }, 's')], ans: [2, 1, 2], obs: 'Magnesium ribbon burns with a dazzling white flame, leaving a white powder (MgO).' },
    ch4: { word: 'Methane + Oxygen → Carbon dioxide + Water', r: [sp('CH₄', { C: 1, H: 4 }, 'g'), sp('O₂', { O: 2 }, 'g')], p: [sp('CO₂', { C: 1, O: 2 }, 'g'), sp('H₂O', { H: 2, O: 1 }, 'g')], ans: [1, 2, 1, 2], obs: 'Combustion: methane burns with a blue flame, releasing heat.' },
    fe3o4: { word: 'Iron + Water (steam) → Iron(II,III) oxide + Hydrogen', r: [sp('Fe', { Fe: 1 }, 's'), sp('H₂O', { H: 2, O: 1 }, 'g')], p: [sp('Fe₃O₄', { Fe: 3, O: 4 }, 's'), sp('H₂', { H: 2 }, 'g')], ans: [3, 4, 1, 4], obs: 'Hot iron reacts with steam forming black Fe₃O₄ and hydrogen gas.' },
    na: { word: 'Sodium + Water → Sodium hydroxide + Hydrogen', r: [sp('Na', { Na: 1 }, 's'), sp('H₂O', { H: 2, O: 1 }, 'l')], p: [sp('NaOH', { Na: 1, O: 1, H: 1 }, 'aq'), sp('H₂', { H: 2 }, 'g')], ans: [2, 2, 2, 1], obs: 'Sodium reacts vigorously with water, releasing hydrogen gas and heat.' },
    caco3: { word: 'Calcium carbonate → Calcium oxide + Carbon dioxide', r: [sp('CaCO₃', { Ca: 1, C: 1, O: 3 }, 's')], p: [sp('CaO', { Ca: 1, O: 1 }, 's'), sp('CO₂', { C: 1, O: 2 }, 'g')], ans: [1, 1, 1], obs: 'Thermal decomposition: limestone gives quicklime and CO₂ on heating. It is already balanced.' },
    pb: { word: 'Lead nitrate → Lead oxide + Nitrogen dioxide + Oxygen', r: [sp('Pb(NO₃)₂', { Pb: 1, N: 2, O: 6 }, 's')], p: [sp('PbO', { Pb: 1, O: 1 }, 's'), sp('NO₂', { N: 1, O: 2 }, 'g'), sp('O₂', { O: 2 }, 'g')], ans: [2, 2, 4, 1], obs: 'Heating lead nitrate gives brown fumes of NO₂ and a yellow residue (PbO).' },
    cuso4: { word: 'Iron + Copper sulphate → Iron sulphate + Copper', r: [sp('Fe', { Fe: 1 }, 's'), sp('CuSO₄', { Cu: 1, S: 1, O: 4 }, 'aq')], p: [sp('FeSO₄', { Fe: 1, S: 1, O: 4 }, 'aq'), sp('Cu', { Cu: 1 }, 's')], ans: [1, 1, 1, 1], obs: 'Displacement: the nail turns brownish (Cu) and the blue solution fades to light green. Already balanced.' }
  };
  var IDS = ['a', 'b', 'c', 'd'];
  function species(rx) { return rx.r.concat(rx.p); }
  function f(x) { return Number(x.toFixed(1)).toString(); }

  function analyse(rx, k) {
    var nr = rx.r.length, L = {}, R = {}, mL = 0, mR = 0;
    species(rx).forEach(function (s, i) {
      var side = i < nr ? L : R;
      Object.keys(s.atoms).forEach(function (e) {
        side[e] = (side[e] || 0) + k[i] * s.atoms[e];
        var m = k[i] * s.atoms[e] * MASS[e]; if (i < nr) mL += m; else mR += m;
      });
    });
    var els = ORDER.filter(function (e) { return L[e] || R[e]; });
    var bad = els.filter(function (e) { return (L[e] || 0) !== (R[e] || 0); });
    return { L: L, R: R, els: els, bad: bad, ok: !bad.length, mL: mL, mR: mR };
  }
  function eqText(rx, k, states) {
    function part(list, off) { return list.map(function (s, i) { var c = k[off + i]; return (c > 1 ? c : '') + s.f + (states ? '(' + s.st + ')' : ''); }).join(' + '); }
    return part(rx.r, 0) + ' → ' + part(rx.p, rx.r.length);
  }
  function reduced(k) {
    function g(a, b) { return b ? g(b, a % b) : a; }
    return k.reduce(g) === 1;
  }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function atom(g, e, x, y, r) {
    r = Math.max(1, r);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = COL[e]; g.fill();
    g.lineWidth = 1; g.strokeStyle = '#33445a'; g.stroke();
    if (r >= 6) { g.font = '700 ' + Math.max(7, r * 0.85) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = (e === 'H' || e === 'S' || e === 'Mg') ? '#182c46' : '#fff'; g.fillText(e, x, y + 0.5); }
  }
  function molecule(g, s, cx, cy, r) {
    var list = []; ORDER.forEach(function (e) { for (var i = 0; i < (s.atoms[e] || 0); i++) list.push(e); });
    var n = list.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), step = r * 1.55;
    list.forEach(function (e, i) {
      var row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
      atom(g, e, cx + (col - (inRow - 1) / 2) * step, cy + (row - (rows - 1) / 2) * step, r);
    });
  }

  function drawScene(c, rx, k, t) {
    var S = resize(c); if (!S) return;
    var g = S.g, w = S.w, h = S.h, A = analyse(rx, k), list = species(rx), n = list.length, nr = rx.r.length;
    var top = 70, tallyH = Math.min(150, h * 0.3), areaH = Math.max(60, h - top - tallyH - 30);
    var colW = (w - 40) / n, maxAtoms = 1;
    list.forEach(function (s) { var m = 0; for (var e in s.atoms) m += s.atoms[e]; maxAtoms = Math.max(maxAtoms, m); });
    var side = Math.ceil(Math.sqrt(maxAtoms));
    var r = Math.max(3, Math.min(colW / (side * 1.55 * 2.4), areaH / (6 * side * 1.7), 13));
    g.fillStyle = '#eef3fa'; g.fillRect(14, top - 26, colW * nr + 6, areaH + 34);
    g.fillStyle = '#fdf4f0'; g.fillRect(20 + colW * nr + 6, top - 26, Math.max(0, colW * (n - nr) - 6), areaH + 34);
    text(g, 'Reactants', 14 + colW * nr / 2, top - 14, '#002147', 12, 'center', true);
    text(g, 'Products', 20 + colW * nr + colW * (n - nr) / 2, top - 14, '#002147', 12, 'center', true);
    list.forEach(function (s, i) {
      var cx = 20 + colW * (i + 0.5), slot = areaH / 6;
      text(g, (k[i] > 1 ? k[i] : '') + s.f, cx, top + 6, '#182c46', 14, 'center', true);
      for (var j = 0; j < k[i]; j++) {
        var bob = reduce ? 0 : Math.sin(t * 2 + i + j) * 1.5;
        molecule(g, s, cx, top + 22 + slot * (j + 0.5) + bob, r);
      }
      if (i < n - 1) text(g, i === nr - 1 ? '→' : '+', 20 + colW * (i + 1), top + 6, i === nr - 1 ? '#dc143c' : '#63758b', 18, 'center', true);
    });
    var ty = h - tallyH - 6, els = A.els, bw = (w - 60) / els.length, maxN = 1;
    els.forEach(function (e) { maxN = Math.max(maxN, A.L[e] || 0, A.R[e] || 0); });
    text(g, 'Atoms per element: blue = reactants, second bar = products', w / 2, ty, '#63758b', 11);
    els.forEach(function (e, i) {
      var x = 30 + bw * i + bw / 2, base = h - 26, H = Math.max(10, tallyH - 44), l = A.L[e] || 0, rr = A.R[e] || 0, ok = l === rr, wd = Math.min(26, bw * 0.28);
      g.fillStyle = '#1f74d6'; g.fillRect(x - wd - 2, base - H * l / maxN, wd, H * l / maxN);
      g.fillStyle = ok ? '#137a3a' : '#dc143c'; g.fillRect(x + 2, base - H * rr / maxN, wd, H * rr / maxN);
      text(g, String(l), x - wd / 2 - 2, base - H * l / maxN - 8, '#1f74d6', 11, 'center', true);
      text(g, String(rr), x + wd / 2 + 2, base - H * rr / maxN - 8, ok ? '#137a3a' : '#dc143c', 11, 'center', true);
      atom(g, e, x - 12, base + 12, 7); text(g, ok ? '✓' : '✗', x + 8, base + 12, ok ? '#137a3a' : '#dc143c', 13, 'center', true);
    });
    text(g, A.ok ? 'Balanced — mass is conserved' : 'Not balanced yet: ' + A.bad.join(', '), w / 2, 22, A.ok ? '#137a3a' : '#dc143c', 14, 'center', true);
  }

  var cur = 'h2o', t = 0, last = 0;
  function coeffs(prefix, n) { var k = []; for (var i = 0; i < n; i++) k.push(+$(prefix + IDS[i]).value); return k; }
  function setupControls() {
    var rx = RX[cur], list = species(rx);
    IDS.forEach(function (id, i) {
      var box = $('c' + id);
      if (i < list.length) { box.hidden = false; $('l' + id).textContent = 'Coefficient of ' + list[i].f + (i < rx.r.length ? ' (reactant)' : ' (product)'); $(id).value = 1; }
      else box.hidden = true;
    });
  }
  function update() {
    var rx = RX[cur], k = coeffs('', species(rx).length), A = analyse(rx, k);
    IDS.forEach(function (id, i) { if (i < k.length) $(id + 'out').textContent = '× ' + k[i]; });
    $('equation').textContent = eqText(rx, k, true);
    $('r1').textContent = A.els.map(function (e) { return e + ' ' + (A.L[e] || 0) + '|' + (A.R[e] || 0); }).join(', ');
    $('r2').textContent = A.ok ? 'None' : A.bad.join(', ');
    $('r3').textContent = f(A.mL) + ' u'; $('r4').textContent = f(A.mR) + ' u';
    $('r5').textContent = rx.word;
    var st = $('state'); st.textContent = A.ok ? (reduced(k) ? 'Balanced ✓' : 'Balanced, not simplest') : 'Skeletal / unbalanced';
    st.className = A.ok ? 'ok' : 'bad';
    var ins;
    if (A.ok && reduced(k)) ins = '<strong>Balanced!</strong> Each element has equal atoms on both sides, so reactant mass (' + f(A.mL) + ' u) equals product mass. ' + rx.obs;
    else if (A.ok) ins = '<strong>Balanced, but not in the simplest ratio.</strong> Divide all coefficients by their common factor.';
    else {
      var e = A.bad[0], l = A.L[e] || 0, r = A.R[e] || 0;
      ins = '<strong>' + e + '</strong> has ' + l + ' atom' + (l === 1 ? '' : 's') + ' on the left but ' + r + ' on the right. Mass would appear ' + (A.mR > A.mL ? 'created' : 'destroyed') + ' (' + f(A.mL) + ' u → ' + f(A.mR) + ' u), which breaks the <strong>law of conservation of mass</strong>. Change a coefficient — never a subscript — of a species containing ' + e + '.';
    }
    $('insight').innerHTML = ins;
    $('caption').textContent = rx.word;
    var ik = coeffs('i', 4), IA = analyse(RX.fe3o4, ik);
    IDS.forEach(function (id, i) { $('i' + id + 'out').textContent = '× ' + ik[i]; });
    $('iequation').textContent = eqText(RX.fe3o4, ik, true) + (IA.ok ? '  ✓' : '');
    draw();
  }
  function draw() {
    if (!$('explore').hidden) drawScene($('model'), RX[cur], coeffs('', species(RX[cur]).length), t);
    if (!$('investigate').hidden) drawScene($('investigation'), RX.fe3o4, coeffs('i', 4), t);
  }
  function frame(ts) {
    t += Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; draw(); requestAnimationFrame(frame);
  }

  $('rxn').addEventListener('change', function () { cur = this.value; setupControls(); update(); });
  IDS.forEach(function (id) { $(id).addEventListener('input', update); $('i' + id).addEventListener('input', update); });
  $('reset').addEventListener('click', function () { IDS.forEach(function (id) { $(id).value = 1; }); update(); });
  $('hint').addEventListener('click', function () { RX[cur].ans.forEach(function (v, i) { $(IDS[i]).value = v; }); update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  var trials = [];
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow(), A = tr.A;
      [i + 1, tr.k.join(', '), A.L.Fe + '|' + A.R.Fe, A.L.O + '|' + A.R.O, A.L.H + '|' + A.R.H, f(A.mL) + '|' + f(A.mR), A.ok ? 'Yes' : 'No'].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var k = coeffs('i', 4), A = analyse(RX.fe3o4, k);
    trials.push({ k: k, A: A }); if (trials.length > 8) trials.shift(); render();
    var pick = document.querySelector('input[name=pred]:checked'), msg;
    if (A.ok) {
      msg = 'Balanced: ' + eqText(RX.fe3o4, k, false) + '. Mass ' + f(A.mL) + ' u on both sides; ' + (k[1] / k[2]) + ' H₂O per Fe₃O₄. ' +
        (pick ? (pick.value === '4' ? 'Your prediction was correct — all 4 O atoms in Fe₃O₄ come from water.' : 'Check your prediction: oxygen comes only from H₂O and Fe₃O₄ has 4 O atoms, so 4 H₂O are needed.') : 'Choose a prediction to compare.');
    } else {
      msg = 'Unbalanced: ' + A.bad.join(', ') + ' differ. Mass ' + f(A.mL) + ' u → ' + f(A.mR) + ' u.';
      if (trials.length > 1) { var p = trials[trials.length - 2].A; msg += ' Unbalanced elements: ' + p.bad.length + ' → ' + A.bad.length + ' since the last trial.'; }
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', draw);

  setupControls(); update();
  if (!reduce) requestAnimationFrame(frame);
})();
