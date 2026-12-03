(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;
  function arc(g, x, y, r) { g.arc(x, y, Math.max(0, r), 0, TAU); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  // Each reaction: amounts are per 1 mol of the key reactant (slider). main = [product, molar mass g/mol]
  var R = {
    cu: { name: 'Cu + O₂', eq: '2Cu + O₂ → 2CuO', key: 'Cu', mode: 'O',
      reac: [[1, 'Cu'], [0.5, 'O₂']], prod: [[1, 'CuO']], main: ['CuO', 79.5],
      ox: 'Cu (gains oxygen → CuO)', red: 'O₂ (combines with Cu as oxide)', oxS: 'Cu', redS: 'O₂',
      ons: 'Cu: 0 → +2,  O: 0 → −2', left: ['Cu', '#b8642c'], right: ['O₂', '#e34a4a'], pl: ['CuO', '#2b2b2b'], keyCol: '#b8642c',
      c0: '#b8642c', c1: '#262626', obs: 'Brown copper surface turns black',
      lt: 'gains O', rt: 'supplies O',
      half: ['Oxidation: Cu gains O (Cu → Cu²⁺ + 2e⁻)', 'Reduction: O₂ + 4e⁻ → 2O²⁻'],
      note: 'When copper powder is heated in a china dish, the brown surface becomes coated with black <strong>copper(II) oxide</strong>. Copper has <strong>gained oxygen</strong>, so it is oxidised.' },
    cuo: { name: 'CuO + H₂', eq: 'CuO + H₂ → Cu + H₂O', key: 'CuO', mode: 'O',
      reac: [[1, 'CuO'], [1, 'H₂']], prod: [[1, 'Cu'], [1, 'H₂O']], main: ['Cu', 63.5],
      ox: 'H₂ (gains oxygen → H₂O)', red: 'CuO (loses oxygen → Cu)', oxS: 'H₂', redS: 'CuO',
      ons: 'Cu: +2 → 0,  H: 0 → +1', left: ['H₂', '#7fb2e5'], right: ['CuO', '#2b2b2b'], pl: ['Cu', '#b8642c'], keyCol: '#2b2b2b',
      c0: '#262626', c1: '#b8642c', obs: 'Black CuO turns brown; water droplets form',
      lt: 'gains O', rt: 'loses O',
      half: ['Oxidation: H₂ gains O → H₂O', 'Reduction: CuO loses O → Cu'],
      note: 'This is the reverse of heating copper in air. Passing hydrogen over hot black CuO gives brown copper: <strong>CuO loses oxygen</strong> (reduced) while <strong>H₂ gains oxygen</strong> (oxidised).' },
    zno: { name: 'ZnO + C', eq: 'ZnO + C → Zn + CO', key: 'ZnO', mode: 'O',
      reac: [[1, 'ZnO'], [1, 'C']], prod: [[1, 'Zn'], [1, 'CO']], main: ['Zn', 65.4],
      ox: 'C (gains oxygen → CO)', red: 'ZnO (loses oxygen → Zn)', oxS: 'C', redS: 'ZnO',
      ons: 'Zn: +2 → 0,  C: 0 → +2', left: ['C', '#444444'], right: ['ZnO', '#eeeeee'], pl: ['Zn', '#9aa6b2'], keyCol: '#eeeeee',
      c0: '#e9e9e9', c1: '#9aa6b2', obs: 'White ZnO gives grey zinc; CO gas released',
      lt: 'gains O', rt: 'loses O',
      half: ['Oxidation: C gains O → CO', 'Reduction: ZnO loses O → Zn'],
      note: 'Carbon (coke) is used as a <strong>reducing agent</strong> to extract zinc: it takes oxygen from zinc oxide. Carbon is oxidised to carbon monoxide.' },
    mn: { name: 'MnO₂ + HCl', eq: 'MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂', key: 'MnO₂', mode: 'H',
      reac: [[1, 'MnO₂'], [4, 'HCl']], prod: [[1, 'MnCl₂'], [2, 'H₂O'], [1, 'Cl₂']], main: ['Cl₂', 71.0],
      ox: 'HCl (loses hydrogen → Cl₂)', red: 'MnO₂ (loses oxygen → MnCl₂)', oxS: 'HCl', redS: 'MnO₂',
      ons: 'Mn: +4 → +2,  Cl: −1 → 0', left: ['HCl', '#9ad27a'], right: ['MnO₂', '#3a2f2a'], pl: ['Cl₂', '#c9d43a'], keyCol: '#3a2f2a',
      c0: '#dfeedd', c1: '#e7ef9c', obs: 'Greenish-yellow Cl₂ gas evolves',
      lt: 'loses H', rt: 'loses O, gains H',
      half: ['Oxidation: HCl loses H → Cl₂', 'Reduction: MnO₂ loses O (O + H → H₂O)'],
      note: 'Here oxidation is seen as <strong>loss of hydrogen</strong>: HCl loses hydrogen and becomes Cl₂. MnO₂ loses oxygen (it ends up in water), so MnO₂ is reduced and acts as the <strong>oxidising agent</strong>.' },
    fe: { name: 'Fe + CuSO₄', eq: 'Fe + CuSO₄ → FeSO₄ + Cu', key: 'Fe', mode: 'e',
      reac: [[1, 'Fe'], [1, 'CuSO₄']], prod: [[1, 'FeSO₄'], [1, 'Cu']], main: ['Cu', 63.5],
      ox: 'Fe (loses 2e⁻ → Fe²⁺)', red: 'Cu²⁺ in CuSO₄ (gains 2e⁻ → Cu)', oxS: 'Fe', redS: 'Cu²⁺',
      ons: 'Fe: 0 → +2,  Cu: +2 → 0', left: ['Fe', '#7d858f'], right: ['Cu²⁺', '#2f7fd6'], pl: ['Cu', '#b8642c'], keyCol: '#7d858f',
      c0: '#4d97e6', c1: '#a8d39a', obs: 'Blue solution → pale green; brown Cu coats nail',
      lt: 'loses e⁻', rt: 'gains e⁻',
      half: ['Oxidation: Fe → Fe²⁺ + 2e⁻', 'Reduction: Cu²⁺ + 2e⁻ → Cu'],
      note: 'In this displacement reaction no oxygen moves at all. Iron <strong>loses electrons</strong> (oxidised) and copper ions <strong>gain electrons</strong> (reduced) — the electron view of redox.' }
  };
  var modeWord = { O: 'oxygen atoms move', H: 'hydrogen atoms move', e: 'electrons move' };

  function val() {
    var k = $('react').value, r = R[k], n = +$('x').value, p = +$('y').value / 100, done = n * p;
    // every reaction here moves 2 mol e⁻ per mol of key reactant (change in oxidation number = 2)
    return { k: k, r: r, n: n, p: p, done: done, e: done * 2, mass: done * r.main[1] };
  }
  function stateOf(v) { return v.p === 0 ? 'Not started' : v.p < 1 ? 'Reacting (' + Math.round(v.p * 100) + '%)' : 'Complete'; }

  function resize(c) {
    var b = c.getBoundingClientRect(); if (!b.width || !b.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = b.width, h = b.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function light(c) { var n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 150; }
  function ball(g, x, y, r, col, label) {
    g.fillStyle = col; g.beginPath(); arc(g, x, y, r); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; g.stroke();
    if (label) { g.fillStyle = light(col) ? '#182c46' : '#fff'; g.font = '700 ' + Math.max(9, Math.round(r * 0.7)) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x, y + 0.5); g.textBaseline = 'alphabetic'; }
  }
  function mix(a, b, t) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), o = [16, 8, 0].map(function (s) { var p = (A >> s) & 255, q = (B >> s) & 255; return Math.round(p + (q - p) * t); });
    return 'rgb(' + o.join(',') + ')';
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  var t = 0, last = 0;
  function drawModel(v) {
    var S = resize($('model')); if (!S) return; var g = S.g, w = S.w, h = S.h, r = v.r;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '800 ' + (w < 420 ? 14 : 18) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(r.eq, 14, 30);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Oxidation numbers · ' + r.ons, 14, 48);

    // zoomed transfer panel
    var top = 62, ph = Math.max(120, Math.min(h * 0.38, 190)), cx = w / 2, rad = Math.max(14, Math.min(30, w * 0.06));
    rr(g, 10, top, w - 20, ph, 12); g.fillStyle = '#f7f9fc'; g.fill(); g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.stroke();
    var lx = w * 0.22, rx = w * 0.78, my = top + ph * 0.55;
    ball(g, lx, my, rad, r.left[1], r.left[0]);
    ball(g, rx, my, rad, r.right[1], r.right[0]);
    g.font = '800 12px system-ui'; g.textAlign = 'center';
    g.fillStyle = '#dc143c'; g.fillText('OXIDISED', lx, top + 18); g.fillStyle = '#1f74d6'; g.fillText('REDUCED', rx, top + 18);
    g.fillStyle = '#182c46'; g.font = '11px system-ui';
    g.fillText(r.lt, lx, my + rad + 15); g.fillText('reducing agent', lx, my + rad + 29);
    g.fillText(r.rt, rx, my + rad + 15); g.fillText('oxidising agent', rx, my + rad + 29);
    // O moves right→left (to the substance oxidised); H and e⁻ move left→right (away from it)
    var dir = r.mode === 'O' ? -1 : 1;
    var s = reduce ? 0.5 : (t * 0.6) % 1, ease = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
    var x0 = dir === 1 ? lx + rad : rx - rad, x1 = dir === 1 ? rx - rad : lx + rad, lift = ph * 0.3;
    g.strokeStyle = '#ffc20e'; g.setLineDash([5, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, my); g.quadraticCurveTo(cx, my - 2 * lift, x1, my); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d9a400'; g.beginPath(); g.moveTo(x1, my); g.lineTo(x1 - 12 * dir, my - 9); g.lineTo(x1 - 6 * dir, my - 14); g.closePath(); g.fill();
    if (v.p > 0) {
      var px = (1 - ease) * (1 - ease) * x0 + 2 * (1 - ease) * ease * cx + ease * ease * x1, py = my - 2 * (1 - ease) * ease * 2 * lift;
      if (r.mode === 'e') { ball(g, px - 8, py, 8, '#ffc20e', 'e⁻'); ball(g, px + 8, py, 8, '#ffc20e', 'e⁻'); }
      else if (r.mode === 'H') ball(g, px, py, 10, '#ffffff', 'H');
      else ball(g, px, py, 10, '#e34a4a', 'O');
      g.fillStyle = '#002147'; g.font = '700 12px system-ui'; g.textAlign = 'center'; g.fillText(modeWord[r.mode], cx, top + ph - 10);
    } else { g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.textAlign = 'center'; g.fillText('Raise progress above 0% to start the reaction', cx, top + ph - 10); }

    // reaction vessel with formula units (each circle = 0.25 mol of the key reactant)
    var vy = top + ph + 12, vh = h - vy - 46; if (vh < 50) return;
    var N = Math.round(v.n * 4), conv = Math.round(N * v.p);
    rr(g, 10, vy, w - 20, vh, 12); g.globalAlpha = 0.3; g.fillStyle = mix(r.c0, r.c1, v.p); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#9fb1c6'; g.stroke();
    var cols = Math.max(1, Math.min(N, Math.floor((w - 40) / 44))), rows = Math.ceil(N / cols), cw = (w - 40) / cols, rh = Math.min(44, vh / Math.max(1, rows));
    var pr = Math.max(3, Math.min(cw, rh) * 0.34);
    for (var i = 0; i < N; i++) {
      var X = 20 + cw * (i % cols + 0.5), Y = vy + (vh - rh * rows) / 2 + rh * (Math.floor(i / cols) + 0.5);
      if (i < conv) ball(g, X, Y, pr, r.pl[1], pr > 11 ? r.pl[0] : '');
      else ball(g, X, Y, pr, r.keyCol, pr > 11 ? r.key : '');
    }
    g.fillStyle = '#182c46'; g.font = '12px system-ui'; g.textAlign = 'left';
    g.fillText('Each circle = 0.25 mol ' + r.key + ' · ' + conv + ' of ' + N + ' turned into ' + r.pl[0], 14, h - 26);
    g.fillStyle = '#63758b'; g.fillText('Observation: ' + (v.p > 0 ? r.obs : 'no change yet'), 14, h - 9);
  }

  var trials = [];
  function drawInvestigation() {
    var S = resize($('investigation')); if (!S) return; var g = S.g, w = S.w, h = S.h;
    g.clearRect(0, 0, w, h);
    var L = 56, Rr = w - 16, T = 40, B = h - 56, ymax = 300;
    g.fillStyle = '#002147'; g.font = '700 14px system-ui'; g.textAlign = 'left'; g.fillText('Product mass and electrons moved per trial', 14, 22);
    g.strokeStyle = '#dce4ee'; g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.lineWidth = 1;
    for (var c = 0; c <= ymax; c += 50) { var yy = B - c / ymax * (B - T); g.beginPath(); g.moveTo(L, yy); g.lineTo(Rr, yy); g.stroke(); g.textAlign = 'right'; g.fillText(c, L - 6, yy + 4); }
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('Product mass (g)', 0, 0); g.restore();
    var cur = val(); cur.live = true;
    var list = trials.concat([cur]), bw = (Rr - L) / list.length;
    list.forEach(function (tr, i) {
      var bh = Math.min(tr.mass, ymax) / ymax * (B - T), x = L + bw * i + bw * 0.18, mid = x + bw * 0.32;
      g.fillStyle = tr.live ? 'rgba(0,33,71,.25)' : '#dc143c'; g.fillRect(x, B - bh, bw * 0.64, bh);
      g.fillStyle = '#182c46'; g.textAlign = 'center'; g.font = '700 11px system-ui';
      g.fillText(f(tr.mass, 1) + ' g', mid, B - bh - 6);
      g.font = '11px system-ui'; g.fillText((tr.live ? 'now: ' : 'T' + (i + 1) + ': ') + tr.r.main[0], mid, B + 15);
      g.fillStyle = '#63758b'; g.fillText(f(tr.e, 2) + ' mol e⁻', mid, B + 30);
    });
  }

  function update(src) {
    if (src === 'i') { $('react').value = $('ireact').value; $('x').value = $('ix').value; $('y').value = $('iy').value; }
    else { $('ireact').value = $('react').value; $('ix').value = $('x').value; $('iy').value = $('y').value; }
    var v = val(), r = v.r;
    $('xlab').textContent = 'Amount of ' + r.key;
    $('xout').textContent = $('ixout').textContent = f(v.n, 1) + ' mol ' + r.key;
    $('yout').textContent = $('iyout').textContent = Math.round(v.p * 100) + '%';
    $('r1').textContent = r.ox; $('r2').textContent = r.red;
    $('r3').textContent = f(v.e, 2) + ' mol e⁻';
    $('r4').textContent = f(v.done, 2) + ' mol ' + r.main[0] + ' = ' + f(v.mass, 1) + ' g';
    $('obs').textContent = v.p === 0 ? 'No change yet' : r.obs;
    $('state').textContent = stateOf(v);
    var sc = function (arr) { return arr.map(function (a) { return f(a[0] * v.done, 2) + ' mol ' + a[1]; }).join(' + '); };
    $('equation').innerHTML = r.eq + '<br><span style="font-weight:600">' + sc(r.reac) + ' → ' + sc(r.prod) + '</span><br><span style="font-weight:600;font-size:.88em">' + r.half[0] + '<br>' + r.half[1] + '</span>';
    $('caption').textContent = r.oxS + ' is oxidised while ' + r.redS + ' is reduced';
    var extra = v.p === 0 ? ' Nothing has reacted yet, so nothing is oxidised or reduced: the two processes always start together.' :
      ' So far ' + f(v.done, 2) + ' mol ' + r.key + ' has reacted, transferring ' + f(v.e, 2) + ' mol of electrons and forming ' + f(v.mass, 1) + ' g ' + r.main[0] + '. One substance cannot be oxidised unless another is reduced — hence “redox”.';
    $('insight').innerHTML = r.note + extra;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['react', 'x', 'y'].forEach(function (id) { ['input', 'change'].forEach(function (e) { $(id).addEventListener(e, function () { update(); }); }); });
  ['ireact', 'ix', 'iy'].forEach(function (id) { ['input', 'change'].forEach(function (e) { $(id).addEventListener(e, function () { update('i'); }); }); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); if (reduce) drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 8; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.r.name, f(tr.n, 1), Math.round(tr.p * 100), tr.r.oxS, tr.r.redS, f(tr.e, 2), f(tr.mass, 1) + ' ' + tr.r.main[0]].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Trial recorded: ' + v.r.oxS + ' oxidised, ' + v.r.redS + ' reduced; ' + f(v.mass, 1) + ' g ' + v.r.main[0] + '.';
    var full = trials.filter(function (x) { return x.k === 'cuo' && x.p === 1; });
    var a = full.filter(function (x) { return x.n === 1; }).pop(), c = full.filter(function (x) { return x.n === 2; }).pop();
    if (a && c) {
      msg = 'CuO 1 → 2 mol: copper ' + f(a.mass, 1) + ' g → ' + f(c.mass, 1) + ' g, electrons gained ' + f(a.e, 0) + ' → ' + f(c.e, 0) + ' mol (×2). ' +
        (pick ? (pick.value === 'double' ? 'Your prediction was correct: product and electron transfer are proportional to the amount reduced.' : 'Check your prediction: both doubled, because each CuO gains 2 e⁻ and gives one Cu atom.') : 'Now choose a prediction to compare.');
    } else if (trials.length > 1) {
      var p = trials[trials.length - 2];
      msg += p.k !== v.k ? ' Different reaction from the previous trial — compare which substance is oxidised and which is reduced.' : ' Compared with the previous trial, product mass changed by ' + f(v.mass - p.mass, 1) + ' g.';
      if (!pick) msg += ' Choose a prediction too.';
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); });
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
