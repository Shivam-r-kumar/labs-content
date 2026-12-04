(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEM = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'];
  var BNAME = { 1: 'single', 2: 'double', 3: 'triple' };
  var SHNAME = { straight: 'Straight', branched: 'Branched', ring: 'Ring' };
  function sub(n) { return String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function formula(n, h) { return 'C' + (n > 1 ? sub(n) : '') + (h > 0 ? 'H' + (h > 1 ? sub(h) : '') : ''); }

  // ---------- build the molecule from the chosen skeleton ----------
  function build(n, b, shape) {
    var m = { n: n, b: b, shape: shape, C: [], bonds: [], ok: true, err: '' };
    if (b > 1 && n < 2) { m.ok = false; m.err = 'A C=C or C≡C bond needs at least 2 carbon atoms.'; b = 1; }
    if (shape === 'ring' && n < 3) { m.ok = false; m.err = 'A ring needs at least 3 carbon atoms.'; shape = 'straight'; }
    if (shape === 'branched' && n < 4) { m.ok = false; m.err = 'A branch is only possible with 4 or more carbon atoms.'; shape = 'straight'; }
    if (shape === 'ring' && b === 3) { m.ok = false; m.err = 'A triple bond is straight (180°), so it cannot fit in a small ring like this.'; b = 1; }
    var i, main = shape === 'branched' ? n - 1 : n;
    if (shape === 'ring') {
      for (i = 0; i < n; i++) { var ang = -Math.PI / 2 + i * 2 * Math.PI / n; m.C.push({ x: Math.cos(ang), y: Math.sin(ang), ang: ang, ring: true }); }
      for (i = 0; i < n; i++) m.bonds.push([i, (i + 1) % n, i === 0 ? b : 1]);
    } else {
      for (i = 0; i < main; i++) m.C.push({ x: i, y: 0 });
      for (i = 0; i < main - 1; i++) m.bonds.push([i, i + 1, 1]);
      if (shape === 'branched') { m.C.push({ x: 1, y: 1 }); m.bonds.push([1, main, 1]); }
      if (b > 1) m.bonds[shape === 'branched' ? main - 2 : 0][2] = b;
    }
    m.C.forEach(function (c) { c.used = 0; c.nb = []; });
    m.bonds.forEach(function (bd) { m.C[bd[0]].used += bd[2]; m.C[bd[1]].used += bd[2]; m.C[bd[0]].nb.push(bd[1]); m.C[bd[1]].nb.push(bd[0]); });
    var H = 0, over = false;
    m.C.forEach(function (c) { c.h = 4 - c.used; if (c.h < 0) over = true; else H += c.h; });
    if (over) { m.ok = false; m.err = 'Carbon C2 would need 5 bonds — impossible, because carbon is tetravalent (valency 4). Add more carbon atoms.'; }
    m.H = H;
    m.pairs = (4 * n + H) / 2;               // each covalent bond uses one valency of each partner atom
    m.ring = shape === 'ring';
    m.series = m.ring ? (b === 2 ? 'Cycloalkene' : 'Cycloalkane') : ({ 1: 'Alkane', 2: 'Alkene', 3: 'Alkyne' })[b];
    m.general = m.ring ? (b === 2 ? 'CₙH₂ₙ₋₂' : 'CₙH₂ₙ') : ({ 1: 'CₙH₂ₙ₊₂', 2: 'CₙH₂ₙ', 3: 'CₙH₂ₙ₋₂' })[b];
    m.gen = function (k) { return 2 * k + 2 - 2 * (b - 1) - (m.ring ? 2 : 0); };
    var base = STEM[n - 1] + ({ 1: 'ane', 2: 'ene', 3: 'yne' })[b];
    if (m.ring) m.name = 'Cyclo' + base;
    else if (shape === 'branched') m.name = n === 4 && b === 1 ? 'Isobutane (2-methylpropane)' : 'Branched isomer of ' + base;
    else m.name = base.charAt(0).toUpperCase() + base.slice(1);
    m.sat = b === 1 ? 'Saturated' : 'Unsaturated';
    m.formula = formula(n, H);
    // place hydrogen atoms on the free valencies
    m.Hs = [];
    m.C.forEach(function (c) {
      if (c.h <= 0) return;
      if (c.ring) {
        var dirs = c.h === 1 ? [c.ang] : [c.ang - 0.5, c.ang + 0.5];
        dirs.forEach(function (d) { m.Hs.push({ c: c, x: c.x + 0.62 * Math.cos(d), y: c.y + 0.62 * Math.sin(d) }); });
        return;
      }
      var order = c.h === 1 ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [[0, -1], [0, 1], [-1, 0], [1, 0]];
      var free = order.filter(function (d) { return !c.nb.some(function (j) { return m.C[j].x === c.x + d[0] && m.C[j].y === c.y + d[1]; }); });
      free.slice(0, c.h).forEach(function (d) { m.Hs.push({ c: c, x: c.x + 0.62 * d[0], y: c.y + 0.62 * d[1] }); });
    });
    return m;
  }

  function val() { return build(+$('x').value, +$('bond').value, $('shape').value); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }

  var tAnim = 0, last = 0, grow = 1, lastKey = '';

  function drawModel(m) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h, showDots = $('dots').checked;
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Structural formula: ' + m.formula + (m.ok ? '' : ' (not possible)'), 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText('Green number = bonds on that carbon. Tetravalency: it is always 4.', 16, 46, w - 32);
    var xs = [], ys = [];
    m.C.concat(m.Hs).forEach(function (p) { xs.push(p.x); ys.push(p.y); });
    var x0 = Math.min.apply(null, xs) - 0.4, x1 = Math.max.apply(null, xs) + 0.4, y0 = Math.min.apply(null, ys) - 0.4, y1 = Math.max.apply(null, ys) + 0.4;
    var top = 70, bot = 58, s = Math.max(10, Math.min((w - 32) / (x1 - x0), (h - top - bot) / (y1 - y0), 110));
    var ox = w / 2 - s * (x0 + x1) / 2, oy = top + (h - top - bot) / 2 - s * (y0 + y1) / 2;
    var X = function (p) { return ox + s * p.x; }, Y = function (p) { return oy + s * p.y; };
    var rC = Math.max(9, s * 0.2) * grow, rH = Math.max(6, s * 0.13) * grow, lw = Math.max(1.6, s * 0.035);
    function bondLine(p, q, order, col, isH) {
      var dx = X(q) - X(p), dy = Y(q) - Y(p), L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, gap = Math.max(4, s * 0.07);
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      for (var k = 0; k < order; k++) {
        var off = (k - (order - 1) / 2) * gap;
        g.beginPath(); g.moveTo(X(p) + nx * off, Y(p) + ny * off); g.lineTo(X(q) + nx * off, Y(q) + ny * off); g.stroke();
        if (showDots) {
          var wob = reduce ? 0 : Math.sin(tAnim * 3 + k + p.x * 2) * 0.06;
          [-0.07, 0.07].forEach(function (f) {
            var t = 0.5 + f + wob;
            g.fillStyle = isH ? '#1f74d6' : '#dc143c';
            g.beginPath(); g.arc(X(p) + dx * t + nx * off, Y(p) + dy * t + ny * off, Math.max(2, s * 0.03), 0, Math.PI * 2); g.fill();
          });
        }
      }
    }
    m.Hs.forEach(function (hh) { bondLine(hh.c, hh, 1, '#7d8ea3', true); });
    m.bonds.forEach(function (bd) { bondLine(m.C[bd[0]], m.C[bd[1]], bd[2], bd[2] > 1 ? '#dc143c' : '#002147', false); });
    g.textBaseline = 'middle'; g.textAlign = 'center';
    m.Hs.forEach(function (hh) {
      g.fillStyle = '#fff'; g.strokeStyle = '#7d8ea3'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(X(hh), Y(hh), rH, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#182c46'; g.font = '700 ' + Math.max(10, rH * 1.15) + 'px system-ui'; g.fillText('H', X(hh), Y(hh) + 1);
    });
    var fs = Math.max(10, Math.min(13, rC * 0.75));
    m.C.forEach(function (c, i) {
      var total = c.used + Math.max(0, c.h);
      g.fillStyle = total > 4 ? '#dc143c' : '#2b3442'; g.beginPath(); g.arc(X(c), Y(c), rC, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = '700 ' + Math.max(11, rC * 0.95) + 'px system-ui'; g.fillText('C', X(c), Y(c) + 1);
      var bx = X(c) + rC * 0.85, by = Y(c) - rC * 0.85;
      g.fillStyle = total === 4 ? '#1d8a4a' : '#dc143c'; g.beginPath(); g.arc(bx, by, fs * 0.75, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = '700 ' + fs + 'px system-ui'; g.fillText(String(total), bx, by + 1);
      if (m.C.length > 1 && s > 40) { g.fillStyle = '#63758b'; g.font = '600 ' + Math.max(9, fs * 0.8) + 'px system-ui'; g.fillText('C' + (i + 1), X(c) - rC * 1.05, Y(c) + rC * 1.2); }
    });
    g.textBaseline = 'alphabetic';
    var legend = m.ok ? m.name + ' · ' + m.series + ' (' + m.sat.toLowerCase() + ') · general formula ' + m.general : m.err;
    g.fillStyle = m.ok ? '#002147' : '#dc143c'; g.font = '700 13px system-ui'; g.textAlign = 'center';
    g.fillText(legend, w / 2, h - 34, w - 24);
    if (m.ok) { g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText(m.pairs + ' covalent bonds = ' + (2 * m.pairs) + ' shared electrons' + (showDots ? ' (dots)' : ''), w / 2, h - 14, w - 24); }
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 16px system-ui'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText('Hydrogen atoms vs carbon atoms', 16, 28, w - 32);
    var L = 48, R = w - 18, T = 50, B = h - 44, xm = 8, ym = 18;
    var X = function (n) { return L + (R - L) * n / xm; }, Y = function (v) { return B - (B - T) * v / ym; };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var n = 0; n <= xm; n++) { g.beginPath(); g.moveTo(X(n), T); g.lineTo(X(n), B); g.stroke(); g.textAlign = 'center'; g.fillText(n, X(n), B + 15); }
    for (var v = 0; v <= ym; v += 3) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(v, L - 6, Y(v) + 4); }
    g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '600 12px system-ui'; g.fillText('Number of carbon atoms, n', (L + R) / 2, h - 12);
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('H atoms', 0, 0); g.restore();
    var lines = [['CₙH₂ₙ₊₂ (alkanes)', 2, '#1f74d6', 1], ['CₙH₂ₙ (alkenes, cycloalkanes)', 0, '#1d8a4a', 2], ['CₙH₂ₙ₋₂ (alkynes, cycloalkenes)', -2, '#dc143c', 2]];
    lines.forEach(function (l, i) {
      g.strokeStyle = l[2]; g.globalAlpha = 0.35; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath();
      g.moveTo(X(l[3]), Y(2 * l[3] + l[1])); g.lineTo(X(8), Y(16 + l[1])); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      g.fillStyle = l[2]; g.textAlign = 'left'; g.font = '600 11px system-ui'; g.fillText(l[0], L + 8, T + 14 + i * 15);
    });
    trials.forEach(function (t, i) {
      if (!t.ok) return;
      var col = t.H === 2 * t.n + 2 ? '#1f74d6' : t.H === 2 * t.n ? '#1d8a4a' : '#dc143c';
      g.fillStyle = col; g.beginPath(); g.arc(X(t.n), Y(t.H), 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#182c46'; g.font = '600 10px system-ui'; g.textAlign = 'center'; g.fillText('T' + (i + 1), X(t.n), Y(t.H) - 9);
    });
  }

  function update() {
    var m = val();
    $('xout').textContent = $('ixout').textContent = m.n + ' C';
    $('ix').value = m.n; $('ibond').value = $('bond').value; $('ishape').value = $('shape').value;
    var key = m.n + m.shape + m.b; if (key !== lastKey) { lastKey = key; grow = reduce ? 1 : 0.6; }
    if (m.ok) {
      $('r1').textContent = m.formula; $('r2').textContent = m.name; $('r3').textContent = m.H;
      $('r4').textContent = m.pairs + ' (' + 2 * m.pairs + ' e⁻ shared)';
      $('r5').textContent = '4 on every C ✓';
      $('state').textContent = m.series + ', ' + m.sat.toLowerCase();
      $('equation').innerHTML = m.general + ' with n = ' + m.n + ': H = ' + m.gen(m.n) + ' → <span style="color:#dc143c">' + m.formula + '</span><br>' +
        'Bonds = (' + m.n + ' C × 4 + ' + m.H + ' H × 1) ÷ 2 = ' + m.pairs;
      $('caption').textContent = m.n + ' carbon atom' + (m.n > 1 ? 's' : '') + ' · ' + SHNAME[m.shape].toLowerCase() + (m.shape === 'ring' ? '' : ' chain') + ' · ' + BNAME[m.b] + ' C–C bond' + (m.b > 1 ? '' : 's');
    } else {
      ['r1', 'r2', 'r3', 'r4'].forEach(function (id) { $(id).textContent = '—'; });
      $('r5').textContent = 'Rule broken ✗'; $('state').textContent = 'Not possible';
      $('equation').textContent = m.err; $('caption').textContent = 'This combination is not possible — see below';
    }
    var ins;
    if (!m.ok) ins = '<strong>Not possible:</strong> ' + m.err + ' Carbon (2, 4) has 4 valence electrons; it can neither gain nor lose 4 electrons easily, so it shares them and forms exactly <strong>four covalent bonds</strong>.';
    else if (m.n === 1) ins = 'Methane CH₄: one carbon shares its 4 valence electrons with 4 hydrogen atoms — <strong>tetravalency</strong>. Increase the carbon atoms to see <strong>catenation</strong>: carbon bonding to carbon.';
    else if (m.shape === 'ring') ins = 'Closing the chain into a <strong>ring</strong> uses one more valency on each end carbon, so the ring has 2 H fewer than the open chain (' + formula(m.n, m.H + 2) + ' → ' + m.formula + ').' + (m.n === 6 ? ' Benzene, C₆H₆, is a six-carbon ring with alternating single and double bonds.' : '');
    else if (m.shape === 'branched') ins = '<strong>Branching:</strong> ' + m.formula + ' has the same formula as the straight chain but a different structure — these are <strong>structural isomers</strong>. Chains, branches and rings are why carbon forms millions of compounds.';
    else if (m.b > 1) ins = 'The C' + (m.b === 2 ? '=' : '≡') + 'C bond uses ' + m.b + ' valencies of each of those carbons, so there are ' + (2 * (m.b - 1)) + ' fewer H atoms than in ' + STEM[m.n - 1] + 'ane. Compounds with double or triple bonds are <strong>unsaturated</strong> and more reactive than saturated ones.';
    else ins = 'Each carbon is joined to the next by a <strong>single covalent bond</strong> — catenation. Every –CH₂– added raises H by 2, giving ' + m.general + '. Only single bonds: a <strong>saturated</strong> hydrocarbon. Silicon also shows catenation, but only up to 7–8 atoms, and those compounds are very reactive.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel(m);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    tAnim += dt; grow = Math.min(1, grow + dt * 1.5);
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'bond', 'shape', 'dots'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('ibond').addEventListener('change', function () { $('bond').value = this.value; update(); });
  $('ishape').addEventListener('change', function () { $('shape').value = this.value; update(); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.n, BNAME[t.b], SHNAME[t.shape], t.ok ? t.formula : 'not possible', t.ok ? t.H : '—', t.ok ? t.pairs : '—'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var m = val(); trials.push(m); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    if (!m.ok) { $('feedback').textContent = 'Recorded an impossible structure: ' + m.err; return; }
    var alk = trials.filter(function (t) { return t.ok && t.b === 1 && t.shape === 'straight'; });
    var a = alk[alk.length - 2], c = alk[alk.length - 1], msg = 'Recorded ' + m.formula + ' (' + m.name + ').';
    if (m.b === 1 && m.shape === 'straight' && a && c && a.n !== c.n) {
      var per = (c.H - a.H) / (c.n - a.n);
      msg = 'From ' + a.formula + ' to ' + c.formula + ': H changed by ' + (c.H - a.H) + ' for ' + (c.n - a.n) + ' carbon(s) = ' + per + ' H per carbon. ' +
        (pick ? (pick.value === '2' ? 'Your prediction was correct: each –CH₂– unit adds 2 H (CₙH₂ₙ₊₂).' : 'Check your prediction: each added carbon brings a –CH₂– unit, i.e. 2 H.') : 'Now choose a prediction to compare.');
    } else {
      var prev = trials[trials.length - 2];
      if (prev && prev.ok && prev.n === m.n && (prev.b !== m.b || prev.shape !== m.shape) && prev.H !== m.H)
        msg += ' Same ' + m.n + ' carbons as the last trial, but H went ' + prev.H + ' → ' + m.H + ': every extra C–C bond (from a double/triple bond or closing a ring) removes 2 H.';
      else if (!pick) msg += ' Choose a prediction too.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); if (!reduce) drawModel(val()); });
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
