(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRE = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'];
  var ISOMERS = [0, 1, 1, 1, 2, 3, 5, 9, 18]; // structural isomers of alkane CnH2n+2
  var C_COL = '#1d2733', H_COL = '#ffffff', BOND = '#33475f', PAIR = '#dc143c';
  var SHAPE_TXT = { chain: 'Straight chain', branch: 'Branched chain', ring: 'Ring' };
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n) { return String(n).split('').map(function (d) { return SUB[+d]; }).join(''); }
  function formula(c, h) { return 'C' + (c > 1 ? sub(c) : '') + 'H' + (h > 1 ? sub(h) : ''); }

  // ---------- build the molecule (graph of carbons + bond orders) ----------
  function build(n, shape, bond) {
    var notes = [];
    if (bond === 'b') { if (n !== 6 || shape !== 'ring') notes.push('Benzene needs a ring of 6 carbons - set automatically.'); n = 6; shape = 'ring'; }
    if (shape === 'ring' && n < 3) { notes.push('A ring needs at least 3 carbon atoms - shown as a straight chain.'); shape = 'chain'; }
    if (shape === 'branch' && n < 4) { notes.push('A branch needs at least 4 carbon atoms - shown as a straight chain.'); shape = 'chain'; }
    if ((bond === '2' || bond === '3') && n < 2) { notes.push('A C=C or C≡C bond needs at least 2 carbons - single bonds used.'); bond = '1'; }
    if (bond === '3' && shape === 'ring') { notes.push('Small rings cannot hold a linear C≡C bond - a double bond is used.'); bond = '2'; }
    if (bond === '3' && shape === 'branch' && n < 5) { notes.push('2-Methylpropane has no room for C≡C (C-2 would exceed 4 bonds) - double bond used.'); bond = '2'; }
    var edges = [], i, m = n - 1;
    if (shape === 'chain') for (i = 0; i < n - 1; i++) edges.push([i, i + 1, 1]);
    else if (shape === 'branch') { for (i = 0; i < m - 1; i++) edges.push([i, i + 1, 1]); edges.push([1, m, 1]); }
    else for (i = 0; i < n; i++) edges.push([i, (i + 1) % n, 1]);
    if (bond === '2') edges[0][2] = 2;
    if (bond === '3') edges[shape === 'branch' ? m - 2 : 0][2] = 3;
    if (bond === 'b') { edges[0][2] = 2; edges[2][2] = 2; edges[4][2] = 2; }
    var val = []; for (i = 0; i < n; i++) val.push(0);
    edges.forEach(function (e) { val[e[0]] += e[2]; val[e[1]] += e[2]; });
    var hs = val.map(function (v) { return 4 - v; });
    var H = hs.reduce(function (s, x) { return s + x; }, 0);
    var ccPairs = edges.reduce(function (s, e) { return s + e[2]; }, 0);
    return { n: n, shape: shape, bond: bond, edges: edges, hs: hs, H: H, ccLines: edges.length, ccPairs: ccPairs,
      total: ccPairs + H, mass: 12 * n + H, sat: bond === '1', name: nameOf(n, shape, bond), notes: notes,
      general: shape === 'ring' ? (bond === '1' ? 'CₙH₂ₙ' : bond === 'b' ? 'C₆H₆' : 'CₙH₂ₙ₋₂') : (bond === '1' ? 'CₙH₂ₙ₊₂' : bond === '2' ? 'CₙH₂ₙ' : 'CₙH₂ₙ₋₂') };
  }
  function nameOf(n, shape, bond) {
    var p = PRE[n];
    if (bond === 'b') return 'Benzene';
    if (shape === 'ring') return 'Cyclo' + p + (bond === '1' ? 'ane' : 'ene');
    if (shape === 'branch') {
      var q = PRE[n - 1];
      if (bond === '1') return '2-Methyl' + q + 'ane';
      if (bond === '2') return '2-Methyl' + q + '-1-ene';
      return (n - 2) + '-Methyl' + q + '-1-yne';
    }
    var cap = p.charAt(0).toUpperCase() + p.slice(1);
    if (bond === '1') return cap + 'ane';
    var suf = bond === '2' ? 'ene' : 'yne';
    return n <= 3 ? cap + suf : cap + '-1-' + suf;
  }
  function family(M) {
    if (M.bond === 'b') return 'Aromatic (unsaturated)';
    var f = M.bond === '1' ? 'Alkane' : M.bond === '2' ? 'Alkene' : 'Alkyne';
    if (M.shape === 'ring') f = 'Cyclo' + f.toLowerCase();
    return f + (M.sat ? ' (saturated)' : ' (unsaturated)');
  }
  function cur() { return build(+$('x').value, $('shape').value, $('bond').value); }

  // ---------- layout ----------
  function layout(M, w, h) {
    var pos = [], n = M.n, cx = w / 2, cy = h * 0.52, s, i;
    if (M.shape === 'ring') {
      s = Math.min(w * 0.6 / (n / Math.PI + 0.6), h * 0.17, 95);
      var R = s / (2 * Math.sin(Math.PI / n));
      for (i = 0; i < n; i++) { var t0 = -Math.PI / 2 - Math.PI / n + i * 2 * Math.PI / n; pos.push([cx + R * Math.cos(t0), cy + R * Math.sin(t0)]); }
    } else {
      var m = M.shape === 'branch' ? n - 1 : n;
      s = Math.min((w - 70) / (m + 1.2), h * 0.2, 95);
      var y0 = M.shape === 'branch' ? cy - s * 0.45 : cy;
      for (i = 0; i < m; i++) pos.push([cx + (i - (m - 1) / 2) * s, y0]);
      if (M.shape === 'branch') pos.push([pos[1][0], y0 + s]);
    }
    var nb = pos.map(function () { return []; });
    M.edges.forEach(function (e) {
      nb[e[0]].push(Math.atan2(pos[e[1]][1] - pos[e[0]][1], pos[e[1]][0] - pos[e[0]][0]));
      nb[e[1]].push(Math.atan2(pos[e[0]][1] - pos[e[1]][1], pos[e[0]][0] - pos[e[1]][0]));
    });
    var hyd = [];
    pos.forEach(function (p, k) {
      var cnt = M.hs[k], dirs = [];
      if (!cnt) return;
      if (M.shape === 'ring') {
        var out = Math.atan2(p[1] - cy, p[0] - cx);
        dirs = cnt === 1 ? [out] : [out - 0.5, out + 0.5];
      } else {
        [-Math.PI / 2, Math.PI / 2, Math.PI, 0].forEach(function (a) {
          var used = nb[k].some(function (b) { var d = Math.abs(((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return d < 0.3; });
          if (!used) dirs.push(a);
        });
        dirs = dirs.slice(0, cnt);
      }
      dirs.forEach(function (a) { hyd.push({ c: k, x: p[0] + Math.cos(a) * s * 0.62, y: p[1] + Math.sin(a) * s * 0.62 }); });
    });
    return { pos: pos, hyd: hyd, s: s };
  }

  function resize(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width < 1 || r.height < 1) return null;
    var w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function pairDots(g, x1, y1, x2, y2, order, k) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    g.fillStyle = PAIR; g.globalAlpha = reduce ? 1 : 0.75 + 0.25 * Math.sin(t * 4 + k);
    for (var j = 0; j < order; j++) {
      var off = (j - (order - 1) / 2) * 7;
      for (var d = -1; d <= 1; d += 2) {
        g.beginPath(); g.arc(mx + ux * d * 3.2 - uy * off, my + uy * d * 3.2 + ux * off, 2.4, 0, 2 * Math.PI); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  var t = 0, last = 0;
  function drawModel() {
    var C = resize($('model')); if (!C) return;
    var g = C.g, w = C.w, h = C.h, M = cur(), L = layout(M, w, h), s = L.s, dots = $('dots').checked;
    g.clearRect(0, 0, w, h);
    text(g, M.name + '  ·  ' + formula(M.n, M.H), 16, 26, '#002147', Math.max(14, Math.min(20, w / 32)), 'left', true);
    text(g, SHAPE_TXT[M.shape] + ' · ' + family(M), 16, 48, '#63758b', 12, 'left');
    var wob = function (k) { return reduce ? 0 : Math.sin(t * 2.2 + k * 1.7) * 1.4; };
    var P = L.pos.map(function (p, k) { return [p[0] + wob(k), p[1] + wob(k + 9)]; });
    var rC = Math.max(9, s * 0.2), rH = Math.max(6, s * 0.13);
    L.hyd.forEach(function (q, k) {
      var c = P[q.c]; q.dx = q.x + wob(k + 20); q.dy = q.y + wob(k + 31);
      g.strokeStyle = BOND; g.lineWidth = 2; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(q.dx, q.dy); g.stroke();
      if (dots) pairDots(g, c[0], c[1], q.dx, q.dy, 1, k);
    });
    M.edges.forEach(function (e, k) {
      var a = P[e[0]], b = P[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, gap = Math.max(4, s * 0.07);
      g.strokeStyle = e[2] > 1 ? '#c8102e' : BOND; g.lineWidth = e[2] > 1 ? 2.6 : 3;
      for (var j = 0; j < e[2]; j++) {
        var off = (j - (e[2] - 1) / 2) * gap * 1.4;
        g.beginPath(); g.moveTo(a[0] + nx * off, a[1] + ny * off); g.lineTo(b[0] + nx * off, b[1] + ny * off); g.stroke();
      }
      if (dots) pairDots(g, a[0], a[1], b[0], b[1], e[2], k + 3);
    });
    L.hyd.forEach(function (q) {
      g.fillStyle = H_COL; g.strokeStyle = '#7d8da1'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(q.dx, q.dy, rH, 0, 2 * Math.PI); g.fill(); g.stroke();
      text(g, 'H', q.dx, q.dy + 0.5, '#33475f', Math.max(10, rH * 1.2), 'center', true);
    });
    P.forEach(function (p, k) {
      var grd = g.createRadialGradient(p[0] - rC * 0.3, p[1] - rC * 0.3, 1, p[0], p[1], rC);
      grd.addColorStop(0, '#4b5a6b'); grd.addColorStop(1, C_COL);
      g.fillStyle = grd; g.beginPath(); g.arc(p[0], p[1], rC, 0, 2 * Math.PI); g.fill();
      g.fillStyle = '#fff'; g.font = '700 ' + Math.max(11, rC * 0.9) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', p[0], p[1] + 0.5);
      if (s > 45 && M.n > 1) {
        var lbl = (M.shape === 'branch' && k === M.n - 1) ? 'CH₃ branch' : 'C-' + (k + 1);
        var ly = M.shape === 'ring' ? p[1] : p[1] - s * 0.4;
        text(g, lbl, p[0] + rC + 4, ly - rC * 0.9, '#1f74d6', 10, 'left');
      }
    });
    var by = h - 18;
    text(g, '— single bond', 16, by, BOND, 12, 'left', true);
    text(g, '= / ≡ double / triple', 118, by, '#c8102e', 12, 'left', true);
    if (dots && w > 420) text(g, '●● shared electron pair', 262, by, PAIR, 12, 'left', true);
  }

  // ---------- investigation chart ----------
  var trials = [];
  function drawInvestigation() {
    var C = resize($('investigation')); if (!C) return;
    var g = C.g, w = C.w, h = C.h;
    g.clearRect(0, 0, w, h);
    text(g, 'H atoms and total covalent bonds per trial', 16, 24, '#002147', 15, 'left', true);
    g.fillStyle = '#1f74d6'; g.fillRect(16, 42, 12, 12); text(g, 'H atoms', 34, 48, '#182c46', 11, 'left');
    g.fillStyle = '#ffc20e'; g.fillRect(100, 42, 12, 12); text(g, 'Total bonds', 118, 48, '#182c46', 11, 'left');
    var x0 = 46, y0 = h - 58, top = 76, maxV = 30;
    trials.forEach(function (tr) { maxV = Math.max(maxV, tr.total); });
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    for (var v = 0; v <= maxV; v += 5) { var yy = y0 - (y0 - top) * v / maxV; g.beginPath(); g.moveTo(x0, yy); g.lineTo(w - 12, yy); g.stroke(); text(g, String(v), x0 - 8, yy, '#63758b', 10, 'right'); }
    if (!trials.length) { text(g, 'Record trials to compare structures', w / 2, h / 2, '#63758b', 14); return; }
    var slot = (w - x0 - 16) / trials.length, bw = Math.min(26, slot * 0.32);
    trials.forEach(function (tr, i) {
      var cx = x0 + slot * (i + 0.5), hH = (y0 - top) * tr.H / maxV, hT = (y0 - top) * tr.total / maxV;
      g.fillStyle = '#1f74d6'; g.fillRect(cx - bw - 2, y0 - hH, bw, hH);
      g.fillStyle = '#ffc20e'; g.fillRect(cx + 2, y0 - hT, bw, hT);
      text(g, String(tr.H), cx - bw / 2 - 2, y0 - hH - 9, '#1f74d6', 11, 'center', true);
      text(g, String(tr.total), cx + bw / 2 + 2, y0 - hT - 9, '#8a6a00', 11, 'center', true);
      text(g, formula(tr.n, tr.H), cx, y0 + 15, '#002147', 12, 'center', true);
      text(g, tr.shape, cx, y0 + 31, '#63758b', 10);
    });
  }

  // ---------- UI ----------
  function update() {
    var M = cur();
    $('xout').textContent = $('x').value + ' C';
    $('ix').value = $('x').value; $('ixout').textContent = $('x').value + ' C';
    $('ishape').value = $('shape').value; $('ibond').value = $('bond').value;
    $('note').textContent = M.notes.join(' ');
    $('r1').textContent = M.name;
    $('r2').textContent = formula(M.n, M.H);
    $('r3').textContent = M.ccLines + ' C–C (' + M.ccPairs + ' pairs) / ' + M.H + ' C–H';
    $('r4').textContent = String(M.total);
    $('r5').textContent = M.mass + ' g/mol';
    $('state').textContent = family(M);
    $('caption').textContent = SHAPE_TXT[M.shape] + ' of ' + M.n + ' C · ' + formula(M.n, M.H);
    $('equation').innerHTML = 'General formula ' + M.general + ' → ' + formula(M.n, M.H) +
      '<br><span style="font-weight:600">Valence electrons: 4×' + M.n + ' (C) + ' + M.H + '×1 (H) = ' + (4 * M.n + M.H) + ' → ' + M.total + ' shared pairs = ' + M.total + ' covalent bonds</span>';
    var ins;
    if (M.bond === 'b') ins = '<strong>Benzene, C₆H₆</strong>, is a six-membered ring with alternating single and double bonds. Each carbon still makes exactly 4 bonds but carries only one H.';
    else if (M.shape === 'ring') ins = 'Closing the chain into a <strong>ring</strong> adds one extra C–C bond, so the two end carbons each lose one H: a ring has <strong>2 fewer H atoms</strong> than the open chain with the same carbons and bonds (' + formula(M.n, M.H) + ' vs ' + formula(M.n, M.H + 2) + ').';
    else if (M.shape === 'branch') ins = '<strong>' + M.name + '</strong> has the same formula as straight-chain ' + nameOf(M.n, 'chain', M.bond).toLowerCase() + ' but a different structure – they are <strong>structural isomers</strong>.' + (M.bond === '1' ? ' Alkanes with ' + M.n + ' C have ' + ISOMERS[M.n] + ' structural isomers in all.' : '');
    else if (M.n === 1) ins = '<strong>Methane, CH₄</strong>: one carbon shares its 4 valence electrons with 4 hydrogen atoms, forming 4 single covalent bonds. Carbon is <strong>tetravalent</strong>.';
    else if (M.sat) ins = 'Carbon atoms bond to each other (<strong>catenation</strong>) in a straight chain. All single bonds make it a <strong>saturated</strong> compound.' + (M.n >= 4 ? ' Try "Branched chain": ' + formula(M.n, M.H) + ' has ' + ISOMERS[M.n] + ' structural isomers.' : ' Each extra carbon adds one CH₂ unit.');
    else ins = 'A ' + (M.bond === '2' ? 'double' : 'triple') + ' bond shares ' + M.bond + ' electron pairs between two carbons, so ' + (M.bond === '2' ? '2' : '4') + ' fewer H atoms can attach than in the alkane: an <strong>unsaturated</strong> compound.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel();
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel();
    requestAnimationFrame(frame);
  }

  ['x', 'shape', 'bond', 'dots'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('ishape').addEventListener('change', function () { $('shape').value = this.value; update(); });
  $('ibond').addEventListener('change', function () { $('bond').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); if (reduce) drawModel();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 8; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.n, SHAPE_TXT[tr.shape], tr.ccLines + ' (' + tr.ccPairs + ' pairs)', formula(tr.n, tr.H), tr.H, tr.total, tr.sat ? 'Yes' : 'No'].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var M = cur(); trials.push(M); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Recorded ' + M.name + ', ' + formula(M.n, M.H) + '.';
    var find = function (sh) { return trials.filter(function (x) { return x.n === 6 && x.bond === '1' && x.shape === sh; }).pop(); };
    var c = find('chain'), b = find('branch'), r = find('ring');
    if (c && b && r) {
      msg = 'Hexane ' + formula(6, c.H) + ' and 2-methylpentane ' + formula(6, b.H) + ' are isomers (same formula); cyclohexane ' + formula(6, r.H) + ' has 2 fewer H. ' +
        (pick ? (pick.value === 'ring2' ? 'Your prediction was correct!' : 'Compare with your prediction: branching keeps the formula; closing a ring removes 2 H.') : 'Now choose a prediction to compare.');
    } else {
      var miss = [c ? '' : 'straight chain', b ? '' : 'branched chain', r ? '' : 'ring'].filter(Boolean);
      msg += ' For the prediction, still record with 6 C and single bonds: ' + miss.join(', ') + '.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update(); render();
  if (reduce) drawModel(); else requestAnimationFrame(frame);
})();
