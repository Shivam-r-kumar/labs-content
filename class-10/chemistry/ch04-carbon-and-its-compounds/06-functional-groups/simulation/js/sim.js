(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEM = ['meth', 'eth', 'prop', 'but', 'pent', 'hex'];
  var M = { C: 12, H: 1, O: 16, Cl: 35.5, Br: 80 };
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  var COL = { none: '#63758b', cl: '#1b8a3a', br: '#9a3412', oh: '#1f74d6', cho: '#7c3aed', co: '#c2410c', cooh: '#dc143c' };
  var G = {
    none: { label: 'Alkane', cls: 'Alkane (saturated hydrocarbon)', gen: 'CₙH₂ₙ₊₂', min: 1, grp: 'C–H only' },
    cl: { label: 'Chloro', cls: 'Haloalkane', gen: 'CₙH₂ₙ₊₁Cl', min: 1, grp: '–Cl' },
    br: { label: 'Bromo', cls: 'Haloalkane', gen: 'CₙH₂ₙ₊₁Br', min: 1, grp: '–Br' },
    oh: { label: 'Alcohol', cls: 'Alcohol', gen: 'CₙH₂ₙ₊₁OH', min: 1, grp: '–OH' },
    cho: { label: 'Aldehyde', cls: 'Aldehyde', gen: 'CₙH₂ₙO (–CHO)', min: 1, grp: '–CHO' },
    co: { label: 'Ketone', cls: 'Ketone', gen: 'CₙH₂ₙO (>C=O)', min: 3, grp: '>C=O' },
    cooh: { label: 'Carboxylic acid', cls: 'Carboxylic acid', gen: 'CₙH₂ₙO₂ (–COOH)', min: 1, grp: '–COOH' }
  };
  function sub(n) { return n === 1 ? '' : String(n).split('').map(function (d) { return SUB[+d]; }).join(''); }
  function f(x) { return Number(x.toFixed(1)).toString(); }

  function compound(n, g) {
    var info = G[g], adj = false;
    if (n < info.min) { n = info.min; adj = true; }
    var st = STEM[n - 1], name, h, o = 0, x = '', formula;
    switch (g) {
      case 'none': name = st + 'ane'; h = 2 * n + 2; break;
      case 'cl': name = (n > 2 ? '1-' : '') + 'chloro' + st + 'ane'; h = 2 * n + 1; x = 'Cl'; break;
      case 'br': name = (n > 2 ? '1-' : '') + 'bromo' + st + 'ane'; h = 2 * n + 1; x = 'Br'; break;
      case 'oh': name = st + 'an' + (n > 2 ? '-1-' : '') + 'ol'; h = 2 * n + 2; o = 1; break;
      case 'cho': name = st + 'anal'; h = 2 * n; o = 1; break;
      case 'co': name = st + 'an' + (n > 4 ? '-2-' : '') + 'one'; h = 2 * n; o = 1; break;
      default: name = st + 'anoic acid'; h = 2 * n; o = 2; break;
    }
    name = name.charAt(0).toUpperCase() + name.slice(1);
    var r = n - 1, alk = r === 0 ? 'H' : 'C' + sub(r) + 'H' + sub(2 * r + 1);
    if (g === 'none') formula = 'C' + sub(n) + 'H' + sub(h);
    else if (g === 'cl' || g === 'br') formula = 'C' + sub(n) + 'H' + sub(h) + x;
    else if (g === 'oh') formula = 'C' + sub(n) + 'H' + sub(2 * n + 1) + 'OH';
    else if (g === 'cho') formula = alk + 'CHO';
    else if (g === 'cooh') formula = alk + 'COOH';
    else formula = 'CH₃CO' + (n === 3 ? 'CH₃' : 'C' + sub(n - 2) + 'H' + sub(2 * (n - 2) + 1));
    var mol = 'C' + sub(n) + 'H' + sub(h) + (o ? 'O' + sub(o) : '') + x;
    var mass = n * M.C + h * M.H + o * M.O + (x ? M[x] : 0);
    return { n: n, g: g, adj: adj, name: name, formula: formula, mol: mol, mass: mass, info: info };
  }

  function test(c, t) {
    if (t === 'litmus') return c.g === 'cooh' ? 'Blue litmus turns red (acidic)' : 'No change: blue litmus stays blue';
    if (t === 'nahco3') return c.g === 'cooh' ? 'Brisk effervescence: CO₂ (turns lime water milky)' : 'No effervescence';
    return 'No test chosen';
  }
  function eqn(c, t) {
    if (t === 'nahco3' && c.g === 'cooh') return c.formula + ' + NaHCO₃ → ' + c.formula.replace(/COOH$/, 'COONa') + ' + H₂O + CO₂↑';
    if (t === 'litmus' && c.g === 'cooh') return c.formula + ' ⇌ ' + c.formula.replace(/COOH$/, 'COO⁻') + ' + H⁺ (weak acid)';
    if (t !== 'series') return c.formula + ' + ' + (t === 'nahco3' ? 'NaHCO₃' : 'litmus') + ' → no reaction';
    var nx = c.n < 6 ? compound(c.n + 1, c.g) : null;
    return c.formula + ' (' + f(c.mass) + ' u)' + (nx ? '  + CH₂ →  ' + nx.formula + ' (' + f(nx.mass) + ' u)' : '');
  }

  function val() { return { c: compound(+$('x').value, $('grp').value), test: $('test').value }; }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2); }
  function atom(g, s, x, y, col, r) {
    g.fillStyle = '#fff'; circle(g, x, y, r); g.fill();
    text(g, s, x, y, col, Math.max(12, r * 1.25), 'center', true);
  }
  function bond(g, x1, y1, x2, y2, r, dbl) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    var ax = x1 + ux * r, ay = y1 + uy * r, bx = x2 - ux * r, by = y2 - uy * r;
    g.strokeStyle = '#182c46'; g.lineWidth = 2; g.lineCap = 'round';
    (dbl ? [-3, 3] : [0]).forEach(function (o) { g.beginPath(); g.moveTo(ax - uy * o, ay + ux * o); g.lineTo(bx - uy * o, by + ux * o); g.stroke(); });
  }

  // Carbons in a row; H / heteroatoms placed up, down, left, right
  function structure(c) {
    var n = c.n, at = [], bonds = [], hi = [], i;
    for (i = 0; i < n; i++) at.push({ s: 'C', x: i, y: 0 });
    for (i = 1; i < n; i++) bonds.push([i - 1, i, false]);
    var fc = c.g === 'co' ? 1 : n - 1;
    var pos = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    for (i = 0; i < n; i++) {
      var slots = { up: 'H', down: 'H', left: i === 0 ? 'H' : null, right: i === n - 1 ? 'H' : null };
      var isF = i === fc && c.g !== 'none';
      if (isF) {
        if (c.g === 'cl') slots.right = 'Cl';
        if (c.g === 'br') slots.right = 'Br';
        if (c.g === 'oh') slots.right = 'OH';
        if (c.g === 'cho' || c.g === 'co' || c.g === 'cooh') { slots.up = '=O'; slots.down = null; hi.push(i); }
        if (c.g === 'cooh') slots.right = 'OH';
      }
      Object.keys(slots).forEach(function (k) {
        var s = slots[k]; if (!s) return;
        var p = pos[k], ax = i + p[0] * 0.8, ay = p[1] * 0.8;
        if (s === '=O') { at.push({ s: 'O', x: ax, y: ay }); bonds.push([i, at.length - 1, true]); hi.push(at.length - 1); }
        else if (s === 'OH') {
          at.push({ s: 'O', x: ax, y: ay }); bonds.push([i, at.length - 1, false]); hi.push(at.length - 1);
          at.push({ s: 'H', x: ax + 0.7, y: ay }); bonds.push([at.length - 2, at.length - 1, false]); hi.push(at.length - 1);
        } else {
          at.push({ s: s, x: ax, y: ay }); bonds.push([i, at.length - 1, false]);
          if (s === 'Cl' || s === 'Br' || (isF && c.g === 'cho' && k === 'right')) hi.push(at.length - 1);
        }
      });
    }
    return { at: at, bonds: bonds, hi: hi };
  }

  var t = 0, last = 0, bubbles = [], running = false, trials = [];

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, c = v.c, S = structure(c), col = COL[c.g];
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(c.name + '  ·  ' + c.formula, 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText('Structural formula, functional group highlighted (' + c.info.grp + ')', 16, 46, w - 32);

    var minX = Infinity, maxX = -Infinity;
    S.at.forEach(function (a) { minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x); });
    var span = maxX - minX, topH = h * 0.6;
    var s = Math.max(26, Math.min(88, (w - 60) / (span + 0.8), (topH - 70) / 2.4));
    var ox = w / 2 - (minX + span / 2) * s, oy = 56 + (topH - 56) / 2 + 6;
    var P = function (a) { return [ox + a.x * s, oy + a.y * s]; }, r = Math.max(9, s * 0.2);
    if (S.hi.length) {
      var pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3);
      g.fillStyle = col; g.globalAlpha = 0.12 + 0.12 * pulse;
      S.hi.forEach(function (k) { var p = P(S.at[k]); circle(g, p[0], p[1], r * 1.9); g.fill(); });
      g.globalAlpha = 1;
    }
    S.bonds.forEach(function (b) { var p = P(S.at[b[0]]), q = P(S.at[b[1]]); bond(g, p[0], p[1], q[0], q[1], r, b[2]); });
    S.at.forEach(function (a, k) {
      var p = P(a), isHi = S.hi.indexOf(k) >= 0;
      atom(g, a.s, p[0], p[1], isHi ? col : (a.s === 'C' ? '#182c46' : '#63758b'), r);
    });
    if (S.hi.length) {
      var hp = P(S.at[S.hi[S.hi.length - 1]]), right = hp[0] > w * 0.6;
      text(g, c.info.label + ' group ' + c.info.grp, right ? w - 16 : hp[0], Math.max(64, oy - s * 1.3), col, 13, right ? 'right' : 'center', true);
    }

    var py = topH + 8, ph = h - py - 12;
    g.fillStyle = '#f7f9fc'; g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    g.beginPath(); g.rect(12, py, w - 24, ph); g.fill(); g.stroke();
    if (v.test === 'series') {
      text(g, 'Homologous series: ' + c.info.cls + '  ' + c.info.gen, w / 2, py + 14, '#002147', 13, 'center', true);
      var hi2 = Math.min(6, Math.max(c.info.min, c.n - 1) + 2), lo = Math.max(c.info.min, hi2 - 2);
      var bw = (w - 48) / (hi2 - lo + 1), boxH = Math.max(10, ph - 40);
      for (var k = lo; k <= hi2; k++) {
        var m = compound(k, c.g), bx = 24 + (k - lo) * bw + bw / 2, me = k === c.n;
        g.fillStyle = me ? '#fff4cc' : '#fff'; g.strokeStyle = me ? '#ffc20e' : '#dce4ee'; g.lineWidth = me ? 2 : 1;
        g.beginPath(); g.rect(bx - bw / 2 + 4, py + 32, bw - 8, boxH); g.fill(); g.stroke();
        var fs = Math.max(10, Math.min(13, bw * 0.085));
        text(g, m.name, bx, py + 32 + boxH * 0.25, '#182c46', fs, 'center', true);
        text(g, m.formula, bx, py + 32 + boxH * 0.5, col, fs, 'center', true);
        text(g, f(m.mass) + ' u', bx, py + 32 + boxH * 0.75, '#63758b', fs, 'center');
        if (k > lo) text(g, '+CH₂ (+14 u)', bx - bw / 2, py + 32 + boxH * 0.5, '#dc143c', 10, 'center', true);
      }
    } else {
      var cx = w * 0.22, top = py + 18, th = ph - 28, tw = Math.min(50, w * 0.1), rb = tw / 2;
      var liq = top + th * 0.35, bot = top + th - rb;
      g.fillStyle = 'rgba(120,170,230,.35)'; g.beginPath(); g.moveTo(cx - rb + 2, liq); g.lineTo(cx - rb + 2, bot);
      g.arc(cx, bot, Math.max(0, rb - 2), Math.PI, 0, true); g.lineTo(cx + rb - 2, liq); g.closePath(); g.fill();
      g.strokeStyle = '#63758b'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx - rb, top); g.lineTo(cx - rb, bot); g.arc(cx, bot, rb, Math.PI, 0, true); g.lineTo(cx + rb, top); g.stroke();
      if (v.test === 'litmus') {
        var prog = reduce ? 1 : Math.min(1, (t % 5) / 1.5), stripH = th * 0.65;
        g.fillStyle = '#3b6fd6'; g.fillRect(cx - 6, top - 12, 12, stripH);
        if (c.g === 'cooh') { var wet = (top - 12 + stripH - liq) * prog; g.fillStyle = '#d32f2f'; g.fillRect(cx - 6, top - 12 + stripH - wet, 12, wet); }
      } else if (c.g === 'cooh') {
        g.strokeStyle = '#fff'; g.lineWidth = 1.5;
        if (reduce) { for (var b = 0; b < 8; b++) { circle(g, cx - rb * 0.6 + (b % 4) * rb * 0.4, liq + 10 + (b * 13) % Math.max(1, th * 0.4), 3); g.stroke(); } }
        else bubbles.forEach(function (q) { circle(g, cx + q.x * rb * 0.7, bot - q.y * (bot - liq), q.r); g.stroke(); });
        text(g, 'CO₂ ↑', cx, top - 6, '#dc143c', 12, 'center', true);
      }
      var tx = w * 0.36, fz = Math.max(11, Math.min(13, w * 0.022));
      text(g, v.test === 'litmus' ? 'Blue litmus test' : 'Sodium hydrogencarbonate test', tx, top + 6, '#002147', 14, 'left', true);
      text(g, test(c, v.test), tx, top + 30, c.g === 'cooh' ? '#dc143c' : '#182c46', fz, 'left', true);
      text(g, c.g === 'cooh' ? 'Only –COOH gives H⁺ ions in water.' : 'This compound does not give H⁺ ions in water.', tx, top + 52, '#63758b', 12, 'left');
    }
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.textBaseline = 'alphabetic'; g.fillStyle = '#002147'; g.font = '700 16px system-ui'; g.textAlign = 'left';
    g.fillText('Molecular mass vs number of carbon atoms', 16, 28, w - 32);
    var L = 56, R = w - 20, T = 50, B = h - 46, ymax = 200;
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.font = '11px system-ui'; g.fillStyle = '#63758b';
    for (var y = 0; y <= ymax; y += 25) { var yy = B - y / ymax * (B - T); g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); g.stroke(); g.textAlign = 'right'; g.fillText(y, L - 6, yy + 4); }
    var X = function (n) { return L + (n - 0.5) / 6 * (R - L); }, Y = function (m) { return B - Math.min(m, ymax) / ymax * (B - T); };
    g.textAlign = 'center';
    for (var n = 1; n <= 6; n++) g.fillText(n, X(n), B + 16);
    g.fillText('Number of carbon atoms', (L + R) / 2, B + 34);
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('Mass (u)', 0, 0); g.restore();
    var groups = {};
    trials.forEach(function (tr) { (groups[tr.g] = groups[tr.g] || []).push(tr); });
    Object.keys(groups).forEach(function (k) {
      var arr = groups[k].slice().sort(function (a, b) { return a.n - b.n; });
      g.strokeStyle = COL[k]; g.lineWidth = 2; g.beginPath();
      arr.forEach(function (tr, i) { if (i) g.lineTo(X(tr.n), Y(tr.mass)); else g.moveTo(X(tr.n), Y(tr.mass)); }); g.stroke();
      arr.forEach(function (tr) { g.fillStyle = COL[k]; circle(g, X(tr.n), Y(tr.mass), 5); g.fill(); });
      var lt = arr[arr.length - 1]; text(g, G[k].label, Math.min(X(lt.n) + 8, R - 60), Y(lt.mass) - 12, COL[k], 11, 'left', true);
    });
    if (!trials.length) text(g, 'Record trials to plot them here', (L + R) / 2, (T + B) / 2, '#63758b', 13);
  }

  var INS = {
    none: 'An alkane has only C–H and C–C single bonds. Replacing one H with a <strong>heteroatom or group</strong> (Cl, Br, O) gives a new compound with new properties.',
    cl: 'A Cl atom replaces one H. Halogens are heteroatoms; the <strong>–Cl group</strong> gives haloalkanes (prefix “chloro”) their properties.',
    br: 'Br replaces one H, just like Cl. Bromine is heavier (80 u), so the mass jumps, but the series still grows by 14 u.',
    oh: 'The <strong>–OH group</strong> makes this an alcohol (suffix “-ol”). Alcohols are neutral to litmus and do not react with NaHCO₃.',
    cho: 'The –CHO group sits at the <strong>end</strong> of the chain (C=O plus H); its carbon counts in the name. Suffix “-al”.',
    co: 'In a ketone the C=O is <strong>inside</strong> the chain, bonded to two carbons, so the smallest ketone (propanone) needs 3 C. Suffix “-one”.',
    cooh: 'The –COOH group makes a <strong>weak acid</strong> (suffix “-oic acid”): it turns blue litmus red and releases CO₂ with sodium hydrogencarbonate.'
  };

  function update() {
    var v = val(), c = v.c;
    if (c.adj) $('x').value = c.n;
    $('ix').value = $('x').value; $('igrp').value = $('grp').value;
    $('xout').textContent = $('ixout').textContent = c.n + ' C';
    $('r1').textContent = c.name; $('r2').textContent = c.mol;
    $('r3').textContent = f(c.mass) + ' u'; $('r4').textContent = c.info.gen;
    $('r5').textContent = test(c, v.test); $('state').textContent = c.info.cls;
    $('equation').textContent = eqn(c, v.test);
    $('caption').textContent = c.info.label + ' · ' + c.formula + (c.adj ? ' (a ketone needs at least 3 C)' : '');
    $('insight').innerHTML = INS[c.g] + ' The functional group, not chain length, decides the chemical properties.';
    if (!running) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    var v = val();
    if (v.test === 'nahco3' && v.c.g === 'cooh') {
      if (bubbles.length < 18 && Math.random() < 0.4) bubbles.push({ x: Math.random() * 2 - 1, y: 0, r: 1.5 + Math.random() * 2.5, s: 0.4 + Math.random() * 0.5 });
      bubbles.forEach(function (q) { q.y += q.s * dt; }); bubbles = bubbles.filter(function (q) { return q.y < 1; });
    } else bubbles = [];
    if (!$('explore').hidden) drawModel(v);
    requestAnimationFrame(frame);
  }

  ['x', 'grp', 'test'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('igrp').addEventListener('change', function () { $('grp').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (tb) { tb.setAttribute('aria-selected', tb === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, G[tr.g].label, tr.n, tr.name, tr.formula, f(tr.mass)].forEach(function (cv) { row.insertCell().textContent = String(cv); });
    });
  }
  $('record').addEventListener('click', function () {
    var c = val().c; trials.push(c); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Recorded ' + c.name + ': ' + f(c.mass) + ' u.', pair = null;
    for (var i = 0; i < trials.length && !pair; i++) for (var j = 0; j < trials.length; j++)
      if (trials[i].g === trials[j].g && trials[j].n === trials[i].n + 1) { pair = [trials[i], trials[j]]; break; }
    if (pair) {
      msg = pair[0].name + ' → ' + pair[1].name + ': mass rose by ' + f(pair[1].mass - pair[0].mass) + ' u (one C + two H = –CH₂–). ' +
        (pick ? (pick.value === '14' ? 'Your prediction was correct.' : 'Check your prediction: the extra unit is CH₂ = 12 + 2 = 14 u in every series.') : 'Now choose a prediction to compare.');
      var seen = {}; trials.forEach(function (tr) { seen[tr.g] = 1; });
      if (Object.keys(seen).length > 1) msg += ' Different groups give different masses, but the step is always 14 u.';
    } else msg += pick ? ' Now record the next member of the same series (one more carbon).' : ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); drawModel(val()); });
  update();
  if (!reduce) { running = true; requestAnimationFrame(frame); }
})();
