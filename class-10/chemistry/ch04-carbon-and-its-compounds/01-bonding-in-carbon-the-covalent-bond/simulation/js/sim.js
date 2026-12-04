(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // element data: valence electrons, electronic configuration, full-shell target, colour
  var EL = {
    H: { v: 1, cfg: '1', full: 2, col: '#1f74d6' },
    C: { v: 4, cfg: '2, 4', full: 8, col: '#182c46' },
    N: { v: 5, cfg: '2, 5', full: 8, col: '#7b3fb5' },
    O: { v: 6, cfg: '2, 6', full: 8, col: '#dc143c' },
    Cl: { v: 7, cfg: '2, 8, 7', full: 8, col: '#13875b' }
  };
  var D = 0.85; // diagonal unit for ethene H atoms
  var MOL = {
    CH4: { name: 'Methane', f: 'CH₄', atoms: [['C', 0, 0], ['H', -1, 0], ['H', 1, 0], ['H', 0, -1], ['H', 0, 1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    C2H6: { name: 'Ethane', f: 'C₂H₆', atoms: [['C', -0.5, 0], ['C', 0.5, 0], ['H', -1.5, 0], ['H', -0.5, -1], ['H', -0.5, 1], ['H', 1.5, 0], ['H', 0.5, -1], ['H', 0.5, 1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]] },
    C2H4: { name: 'Ethene', f: 'C₂H₄', atoms: [['C', -0.5, 0], ['C', 0.5, 0], ['H', -0.5 - D * 0.8, -D], ['H', -0.5 - D * 0.8, D], ['H', 0.5 + D * 0.8, -D], ['H', 0.5 + D * 0.8, D]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
    C2H2: { name: 'Ethyne', f: 'C₂H₂', atoms: [['H', -1.5, 0], ['C', -0.5, 0], ['C', 0.5, 0], ['H', 1.5, 0]], bonds: [[0, 1, 1], [1, 2, 3], [2, 3, 1]] },
    CO2: { name: 'Carbon dioxide', f: 'CO₂', atoms: [['O', -1, 0], ['C', 0, 0], ['O', 1, 0]], bonds: [[0, 1, 2], [1, 2, 2]] },
    H2: { name: 'Hydrogen', f: 'H₂', atoms: [['H', -0.5, 0], ['H', 0.5, 0]], bonds: [[0, 1, 1]] },
    Cl2: { name: 'Chlorine', f: 'Cl₂', atoms: [['Cl', -0.5, 0], ['Cl', 0.5, 0]], bonds: [[0, 1, 1]] },
    O2: { name: 'Oxygen', f: 'O₂', atoms: [['O', -0.5, 0], ['O', 0.5, 0]], bonds: [[0, 1, 2]] },
    N2: { name: 'Nitrogen', f: 'N₂', atoms: [['N', -0.5, 0], ['N', 0.5, 0]], bonds: [[0, 1, 3]] },
    H2O: { name: 'Water', f: 'H₂O', atoms: [['O', 0, 0], ['H', -1, 0], ['H', 0, 1]], bonds: [[0, 1, 1], [0, 2, 1]] },
    NH3: { name: 'Ammonia', f: 'NH₃', atoms: [['N', 0, 0], ['H', -1, 0], ['H', 1, 0], ['H', 0, 1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }
  };
  var BOND_NAME = { 1: 'single', 2: 'double', 3: 'triple' };

  // ---------- chemistry model ----------
  function analyse(key) {
    var m = MOL[key], n = m.atoms.length, used = [], i;
    for (i = 0; i < n; i++) used.push(0);
    var cnt = { 1: 0, 2: 0, 3: 0 }, pairs = 0;
    m.bonds.forEach(function (b) { used[b[0]] += b[2]; used[b[1]] += b[2]; cnt[b[2]]++; pairs += b[2]; });
    var lone = [], totalLone = 0, around = [], cBonds = [], cAround = [];
    m.atoms.forEach(function (a, k) {
      var lp = (EL[a[0]].v - used[k]) / 2; lone.push(lp); totalLone += lp;
      var ar = 2 * used[k] + 2 * lp; around.push(ar);
      if (a[0] === 'C') { cBonds.push(used[k]); cAround.push(ar); }
    });
    var parts = [];
    [1, 2, 3].forEach(function (o) { if (cnt[o]) parts.push(cnt[o] + ' ' + BOND_NAME[o]); });
    var ok = m.atoms.every(function (a, k) { return around[k] === EL[a[0]].full; });
    return { key: key, m: m, used: used, lone: lone, totalLone: totalLone, around: around, cnt: cnt, pairs: pairs, bondText: parts.join(' + '), cBonds: cBonds, cAround: cAround, ok: ok };
  }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function val() { return { key: $('mol').value, p: +$('x').value / 100, view: $('view').value }; }

  // lone-pair directions: pick the free 45-degree directions farthest from bonds
  function loneDirs(m, k, nlp) {
    var A = m.atoms[k], taken = [], out = [];
    m.bonds.forEach(function (b) {
      if (b[0] === k || b[1] === k) { var o = m.atoms[b[0] === k ? b[1] : b[0]]; taken.push(Math.atan2(o[2] - A[2], o[1] - A[1])); }
    });
    function gap(a, b) { var d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); }
    for (var j = 0; j < nlp; j++) {
      var best = 0, bs = -1;
      for (var c = 0; c < 8; c++) {
        var ang = c * Math.PI / 4, sc = Math.PI;
        taken.concat(out).forEach(function (t) { sc = Math.min(sc, gap(ang, t)); });
        if (sc > bs + 1e-6) { bs = sc; best = ang; }
      }
      out.push(best);
    }
    return out;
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
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function dot(g, x, y, r, col, cross) {
    if (cross) {
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
      g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    } else { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  }

  var tAnim = 0, last = 0;

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, A = analyse(v.key), m = A.m;
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(m.name + ' (' + m.f + ') — ' + (v.view === 'dot' ? 'electron-dot structure' : 'structural formula'), 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText(v.view === 'dot' ? 'Each atom’s own valence electrons are drawn in its colour (• or ×)' : 'Each line is one shared pair of electrons', 16, 46, w - 32);

    // extent and scale
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    m.atoms.forEach(function (a) { minX = Math.min(minX, a[1]); maxX = Math.max(maxX, a[1]); minY = Math.min(minY, a[2]); maxY = Math.max(maxY, a[2]); });
    var sep = 1 + (1 - v.p) * 0.9;                // spread factor when atoms are apart
    var spanX = (maxX - minX) * sep + 1.8, spanY = (maxY - minY) * sep + 1.8;
    var U = Math.max(20, Math.min((w - 30) / spanX, (h - 120) / spanY, 150));
    var cx = w / 2 - (minX + maxX) / 2 * U * sep, cy = 62 + (h - 62 - 40) / 2 - (minY + maxY) / 2 * U * sep;
    var pos = m.atoms.map(function (a) { return [cx + a[1] * U * sep, cy + a[2] * U * sep]; });
    var bondedNow = v.p >= 0.98;
    var er = Math.max(2.5, U * 0.045), jig = reduce ? 0 : Math.sin(tAnim * 3) * U * 0.012;

    if (v.view === 'dot') {
      // valence shells
      var shellR = U * 0.6;
      m.atoms.forEach(function (a, k) {
        g.strokeStyle = EL[a[0]].col; g.globalAlpha = 0.35; g.lineWidth = 1.5; g.setLineDash([5, 4]);
        g.beginPath(); g.arc(pos[k][0], pos[k][1], shellR, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      });
      // overlap glow for bonded pairs
      if (bondedNow) m.bonds.forEach(function (b) {
        var mx = (pos[b[0]][0] + pos[b[1]][0]) / 2, my = (pos[b[0]][1] + pos[b[1]][1]) / 2;
        g.fillStyle = 'rgba(255,194,14,' + (0.18 + 0.06 * b[2]) + ')'; g.beginPath(); g.ellipse(mx, my, U * 0.2, U * 0.2 + U * 0.07 * b[2], Math.atan2(pos[b[1]][1] - pos[b[0]][1], pos[b[1]][0] - pos[b[0]][0]), 0, Math.PI * 2); g.fill();
      });
      // bond electrons: each atom contributes one electron per shared pair
      m.bonds.forEach(function (b) {
        var a0 = m.atoms[b[0]], a1 = m.atoms[b[1]];
        var dx = a1[1] - a0[1], dy = a1[2] - a0[2], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
        for (var q = 0; q < b[2]; q++) {
          var off = (q - (b[2] - 1) / 2) * 0.17 * U;
          // offset of each electron from its own atom in the bonded geometry
          var dOwn = (L / 2 - 0.09) * U;
          [[b[0], 1, a0], [b[1], -1, a1]].forEach(function (s) {
            var k = s[0], sg = s[1];
            var x = pos[k][0] + sg * ux * dOwn + px * off + (sg > 0 ? jig : -jig) * px;
            var y = pos[k][1] + sg * uy * dOwn + py * off + (sg > 0 ? jig : -jig) * py;
            dot(g, x, y, er, EL[s[2][0]].col, sg < 0);
          });
        }
      });
      // lone pairs
      m.atoms.forEach(function (a, k) {
        var dirs = loneDirs(m, k, A.lone[k]);
        dirs.forEach(function (ang) {
          var r0 = U * 0.42, cxp = pos[k][0] + Math.cos(ang) * r0, cyp = pos[k][1] + Math.sin(ang) * r0;
          var qx = -Math.sin(ang) * U * 0.07, qy = Math.cos(ang) * U * 0.07;
          dot(g, cxp + qx, cyp + qy, er, EL[a[0]].col, false); dot(g, cxp - qx, cyp - qy, er, EL[a[0]].col, false);
        });
      });
    } else {
      m.bonds.forEach(function (b) {
        var p0 = pos[b[0]], p1 = pos[b[1]], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        var gapA = U * 0.24, alpha = bondedNow ? 1 : 0.25;
        g.globalAlpha = alpha; g.strokeStyle = '#182c46'; g.lineWidth = Math.max(2, U * 0.04);
        for (var q = 0; q < b[2]; q++) {
          var off = (q - (b[2] - 1) / 2) * U * 0.1;
          g.beginPath(); g.moveTo(p0[0] + ux * gapA - uy * off, p0[1] + uy * gapA + ux * off); g.lineTo(p1[0] - ux * gapA - uy * off, p1[1] - uy * gapA + ux * off); g.stroke();
        }
        g.globalAlpha = 1;
      });
    }
    // atom symbols
    m.atoms.forEach(function (a, k) {
      var r = U * 0.2;
      g.fillStyle = '#fff'; g.strokeStyle = EL[a[0]].col; g.lineWidth = 2;
      g.beginPath(); g.arc(pos[k][0], pos[k][1], r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = EL[a[0]].col; g.font = '800 ' + Math.max(11, U * 0.22) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(a[0], pos[k][0], pos[k][1]); g.textBaseline = 'alphabetic';
    });
    // footer legend
    var fs = Math.max(10, Math.min(13, w * 0.022)), seen = {}, x = 16;
    m.atoms.forEach(function (a) {
      if (seen[a[0]]) return; seen[a[0]] = 1;
      var s = a[0] + ' (' + EL[a[0]].cfg + '): ' + EL[a[0]].v + ' valence e⁻';
      text(g, s, x, h - 14, EL[a[0]].col, fs, 'left', true); g.font = '700 ' + fs + 'px system-ui'; x += g.measureText(s).width + 18;
    });
    if (!bondedNow) text(g, 'Atoms apart: no electrons shared yet', w / 2, h - 34, '#63758b', fs, 'center', false);
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.032)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Shared pairs in each molecule and bonds per carbon', 16, 28, w - 32);
    var L = 46, R = w - 16, T = 56, B = h - 52, ymax = 8;
    var Y = function (n) { return B - n / ymax * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var c = 0; c <= ymax; c += 2) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); g.stroke(); g.textAlign = 'right'; g.fillText(c, L - 6, Y(c) + 4); }
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('Number of shared pairs / bonds', 0, 0); g.restore();
    // tetravalency reference line
    g.strokeStyle = '#13875b'; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(L, Y(4)); g.lineTo(R, Y(4)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#13875b'; g.textAlign = 'right'; g.font = '11px system-ui'; g.fillText('valency of carbon = 4', R - 4, Y(4) - 5);
    if (!trials.length) { g.fillStyle = '#63758b'; g.textAlign = 'center'; g.font = '13px system-ui'; g.fillText('Record trials to plot them here', (L + R) / 2, (T + B) / 2); return; }
    var slot = (R - L) / trials.length, bw = Math.min(46, slot * 0.32);
    trials.forEach(function (t, i) {
      var x0 = L + slot * i + slot / 2;
      g.fillStyle = '#1f74d6'; g.fillRect(x0 - bw - 2, Y(t.pairs), bw, B - Y(t.pairs));
      if (t.cb !== null) { g.fillStyle = '#dc143c'; g.fillRect(x0 + 2, Y(t.cb), bw, B - Y(t.cb)); }
      g.fillStyle = '#182c46'; g.textAlign = 'center'; g.font = '700 11px system-ui';
      g.fillText(t.f, x0, B + 16); g.font = '10px system-ui'; g.fillText('#' + (i + 1), x0, B + 30);
    });
    g.font = '11px system-ui'; g.textAlign = 'left';
    g.fillStyle = '#1f74d6'; g.fillRect(L, h - 16, 10, 10); g.fillStyle = '#182c46'; g.fillText('shared pairs (whole molecule)', L + 14, h - 7);
    g.fillStyle = '#dc143c'; g.fillRect(L + 190, h - 16, 10, 10); g.fillStyle = '#182c46'; g.fillText('bonds per C atom', L + 204, h - 7);
  }

  var INSIGHT = {
    CH4: 'Carbon (2, 4) shares one electron with each of four hydrogen atoms. Carbon gets an <strong>octet</strong> and each H gets a duplet (like helium). Four single bonds show carbon is <strong>tetravalent</strong>.',
    C2H6: 'Each carbon shares one pair with the other carbon and three pairs with hydrogens: 1 + 3 = <strong>4 bonds per carbon</strong>. A C–C single bond lets carbon form chains (<strong>catenation</strong>). Ethane is saturated.',
    C2H4: 'The two carbons share <strong>two pairs</strong> (a double bond, C=C). Each C still makes 2 + 1 + 1 = 4 bonds. Compounds with double or triple bonds between carbons are <strong>unsaturated</strong>.',
    C2H2: 'The two carbons share <strong>three pairs</strong> (a triple bond, C≡C) and each bonds to one H: 3 + 1 = 4 bonds per carbon.',
    CO2: 'Carbon shares two pairs with each oxygen (O=C=O). Carbon has 8 electrons around it; each oxygen keeps 2 lone pairs and also completes its octet.',
    H2: 'Each H has 1 electron and needs 2 to be like helium. Sharing one pair gives both a duplet: a <strong>single covalent bond</strong>, H–H.',
    Cl2: 'Each Cl (2, 8, 7) needs one more electron. Sharing one pair completes both octets: Cl–Cl, with 3 lone pairs left on each atom.',
    O2: 'Each O (2, 6) needs two electrons, so the atoms share <strong>two pairs</strong>: a double bond, O=O.',
    N2: 'Each N (2, 5) needs three electrons, so the atoms share <strong>three pairs</strong>: a triple bond, N≡N, with one lone pair on each N.',
    H2O: 'Oxygen shares one pair with each H. It keeps <strong>2 lone pairs</strong> and completes its octet; each H gets a duplet.',
    NH3: 'Nitrogen shares one pair with each of three H atoms and keeps one lone pair: 3 bonds + 1 lone pair = 8 electrons.'
  };

  function update() {
    var v = val(), A = analyse(v.key), m = A.m;
    $('xout').textContent = Math.round(v.p * 100) + '%';
    $('imol').value = v.key;
    var bonded = v.p >= 0.98;
    $('r1').textContent = bonded ? String(A.pairs) : '0';
    $('r2').textContent = bonded ? A.bondText : 'none yet';
    $('r3').textContent = A.cBonds.length ? (bonded ? A.cBonds.join(', ') : '0') : 'no carbon';
    var seen = {}, parts = [];
    m.atoms.forEach(function (a, k) { if (!seen[a[0]]) { seen[a[0]] = 1; parts.push(a[0] + ': ' + (bonded ? A.around[k] : EL[a[0]].v)); } });
    $('r4').textContent = parts.join(', ');
    $('r5').textContent = String(A.totalLone);
    $('state').textContent = bonded ? (A.ok ? 'Bonded: all shells full' : 'Bonded') : 'Atoms apart (shells incomplete)';
    // equation: count atoms per element
    var count = {}, order = [];
    m.atoms.forEach(function (a) { if (!count[a[0]]) { count[a[0]] = 0; order.push(a[0]); } count[a[0]]++; });
    var lhs = order.map(function (e) { return (count[e] > 1 ? count[e] + ' ' : '') + e + ' (' + EL[e].v + ' e⁻ each)'; }).join(' + ');
    var ve = 0; m.atoms.forEach(function (a) { ve += EL[a[0]].v; });
    $('equation').textContent = lhs + ' → ' + m.f + ': ' + ve + ' valence e⁻ = ' + (2 * A.pairs) + ' shared + ' + (2 * A.totalLone) + ' in lone pairs';
    $('caption').textContent = bonded ? m.f + ': ' + A.pairs + ' shared pair' + (A.pairs > 1 ? 's' : '') + ' (' + A.bondText + ')' : 'Move the atoms closer to let them share electrons';
    $('insight').innerHTML = bonded ? INSIGHT[v.key] + (A.cBonds.length ? ' Carbon cannot gain 4 electrons (C⁴⁻: 6 protons holding 10 electrons) or lose 4 (C⁴⁺ needs a lot of energy), so it shares instead.' : ' Covalently bonded molecules have weak forces between them, so they have low melting and boiling points and do not conduct electricity.')
      : 'The atoms are still separate. Each has an incomplete outer shell (fewer than 8 electrons, or fewer than 2 for H). Slide <strong>Atoms brought together</strong> to 100% so their outer shells overlap and electrons are <strong>shared</strong>, not transferred.';
    drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; tAnim += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'mol', 'view'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('imol').addEventListener('change', function () { $('mol').value = this.value; update(); });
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
      [i + 1, t.f, t.bondText, t.pairs, t.cb === null ? '—' : t.cb, t.ca === null ? '—' : t.ca].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var A = analyse($('imol').value);
    var t = { key: A.key, f: A.m.f, bondText: A.bondText, pairs: A.pairs, cb: A.cBonds.length ? A.cBonds[0] : null, ca: A.cAround.length ? A.cAround[0] : null };
    trials.push(t); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var carb = trials.filter(function (x) { return x.cb !== null; });
    var kinds = {}; carb.forEach(function (x) { kinds[x.key] = 1; });
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Recorded ' + t.f + ': ' + t.pairs + ' shared pairs' + (t.cb !== null ? ', each C forms ' + t.cb + ' bonds.' : ' (no carbon — compare with carbon compounds).');
    if (Object.keys(kinds).length >= 3) {
      var allFour = carb.every(function (x) { return x.cb === 4 && x.ca === 8; });
      msg = 'Across ' + Object.keys(kinds).length + ' carbon compounds the total shared pairs changed (' + carb.map(function (x) { return x.f + ' ' + x.pairs; }).join(', ') + '), but every carbon formed ' + (allFour ? 'exactly 4 bonds and had 8 outer electrons. ' : 'varying bonds. ') +
        (pick ? (pick.value === 'four' ? 'Your prediction was correct: carbon is tetravalent.' : 'Check your prediction: single, double or triple, the bonds on each carbon always add up to 4.') : 'Choose a prediction to compare.');
    } else msg += ' Record ' + (3 - Object.keys(kinds).length) + ' more different carbon compound(s).';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
