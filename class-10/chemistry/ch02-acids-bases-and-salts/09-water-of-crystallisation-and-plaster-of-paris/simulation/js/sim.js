(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MW = 18.02;
  // simplified piecewise-linear dehydration curves: [T (deg C), water molecules per formula unit]
  var SALTS = {
    cu: { name: 'Copper sulphate', short: 'CuSO₄', M: 159.6, full: 5, ion: '#7fb0ef',
      curve: [[25, 5], [60, 5], [100, 3], [150, 1], [250, 0], [300, 0]] },
    gyp: { name: 'Gypsum', short: 'CaSO₄', M: 136.1, full: 2, ion: '#d8cfbb',
      curve: [[25, 2], [90, 2], [120, 0.5], [160, 0.5], [250, 0], [300, 0]] },
    na: { name: 'Washing soda', short: 'Na₂CO₃', M: 106.0, full: 10, ion: '#c9c1ea',
      curve: [[25, 10], [32, 10], [60, 1], [100, 1], [150, 0], [300, 0]] }
  };
  function nAt(s, T) {
    var c = s.curve;
    for (var i = 1; i < c.length; i++) if (T <= c[i][0]) return c[i - 1][1] + (T - c[i - 1][0]) / (c[i][0] - c[i - 1][0]) * (c[i][1] - c[i - 1][1]);
    return c[c.length - 1][1];
  }
  function fmtN(n) {
    if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
    if (Math.abs(n - 0.5) < 0.05) return '½';
    if (Math.abs(n - 1.5) < 0.05) return '1½';
    return n.toFixed(1);
  }
  function formula(s, n) { var k = fmtN(n); return k === '0' ? s.short : s.short + '·' + (k === '1' ? '' : k) + 'H₂O'; }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function model(key, T, m0, wet) {
    var s = SALTS[key], heated = nAt(s, T), n = heated, set = '';
    if (wet) {
      if (key === 'gyp' && heated < 0.3) set = 'dead';            // dead-burnt plaster does not set
      else { n = s.full; if (key === 'gyp' && heated < 1.9) set = 'set'; }
    }
    var Mh = s.M + s.full * MW, mass = m0 * (s.M + n * MW) / Mh, appearance;
    if (key === 'cu') appearance = n > 4.5 ? 'Blue crystals' : n > 2.5 ? 'Pale blue' : n > 0.5 ? 'Bluish-white' : 'White powder';
    else if (key === 'gyp') appearance = set === 'set' ? 'Hard solid mass (set)' : n > 1.9 ? 'White crystals' : n > 0.3 ? 'White powder (plaster of Paris)' : 'Dead-burnt powder';
    else appearance = n > 9.5 ? 'Transparent crystals' : n > 0.5 ? 'White powder (monohydrate)' : 'White anhydrous powder';
    return { key: key, s: s, T: T, m0: m0, wet: wet, n: n, heated: heated, set: set, mass: mass, lost: m0 - mass,
      pct: (m0 - mass) / m0 * 100, appearance: appearance, f: formula(s, n), maxPct: s.full * MW / Mh * 100 };
  }
  function val() { return model($('salt').value, +$('x').value, +$('y').value, $('wet').checked); }
  function stateOf(v) {
    if (v.wet) return v.set === 'dead' ? 'Water added – no setting' : v.set === 'set' ? 'Rehydrated → gypsum (set)' : 'Rehydrated';
    if (v.n >= v.s.full - 0.01) return 'Fully hydrated';
    if (v.n <= 0.01) return 'Anhydrous';
    return 'Partly dehydrated';
  }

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
  function solidColour(v) {
    if (v.key === 'cu') { var k = v.n / 5; return 'rgb(' + Math.round(240 - 200 * k) + ',' + Math.round(244 - 120 * k) + ',' + Math.round(250 - 40 * k) + ')'; }
    if (v.key === 'gyp') return v.set === 'set' ? '#e2dccd' : '#f6f4ee';
    return v.n > 9.5 ? '#e3eef5' : '#f7f7f7';
  }

  var t = 0, last = 0, vap = [];
  function drawModel(v) {
    var R = resize($('model')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var narrow = w < 560, tx = narrow ? w * 0.25 : w * 0.24, tw = Math.max(26, Math.min(46, w * 0.09));
    var top = h * 0.2, bot = h * 0.66, heat = v.wet ? 0 : Math.max(0, (v.T - 25) / 275), i;
    // stand + burner
    g.fillStyle = '#5b6b7d'; g.fillRect(tx - 60, h * 0.9, 120, 6);
    g.fillStyle = '#7d8ea2'; g.fillRect(tx - 10, bot + 40, 20, Math.max(0, h * 0.9 - bot - 40));
    text(g, v.wet ? 'Burner off (cooled)' : 'Burner', tx, h * 0.9 + 22, '#33475f', 12);
    if (heat > 0) {
      var fl = 10 + heat * 30 * (1 + (reduce ? 0 : 0.08 * Math.sin(t * 18)));
      g.fillStyle = 'rgba(31,116,214,.55)'; g.beginPath(); g.ellipse(tx, bot + 40 - fl / 2, 9, fl / 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,170,40,.75)'; g.beginPath(); g.ellipse(tx, bot + 40 - fl * 0.35, 5, fl * 0.3, 0, 0, Math.PI * 2); g.fill();
    }
    // test tube
    g.fillStyle = 'rgba(220,235,250,.35)'; g.strokeStyle = '#7f93aa'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(tx - tw / 2, top); g.lineTo(tx - tw / 2, bot); g.arc(tx, bot, tw / 2, Math.PI, 0, true); g.lineTo(tx + tw / 2, top); g.fill(); g.stroke();
    g.fillStyle = '#8a6a43'; g.fillRect(tx - tw / 2 - 28, top + 14, 28, 7);
    // solid at the bottom (height shrinks as water lost)
    var sh = 8 + v.mass * 3.2;
    g.fillStyle = solidColour(v); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(tx - tw / 2 + 2, bot - sh); g.lineTo(tx + tw / 2 - 2, bot - sh); g.lineTo(tx + tw / 2 - 2, bot); g.arc(tx, bot, tw / 2 - 2, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
    text(g, v.f, tx + tw / 2 + 8, bot, '#002147', narrow ? 11 : 13, 'left', true);
    // droplets condensed on the cool upper wall
    var lostFrac = Math.max(0, (v.s.full - v.heated) / v.s.full), drops = v.wet ? 0 : Math.round(lostFrac * 12);
    for (i = 0; i < drops; i++) {
      g.fillStyle = 'rgba(31,116,214,.8)'; g.beginPath(); g.arc(tx + (i % 2 ? 1 : -1) * (tw / 2 - 4), top + 30 + (i >> 1) * 12, 3, 0, Math.PI * 2); g.fill();
    }
    if (drops) text(g, 'water droplets', tx + tw / 2 + 8, top + 34, '#1f74d6', 11, 'left', true);
    // rising vapour while dehydration is in progress
    var active = !v.wet && v.heated < v.s.full - 0.01 && heat > 0 && !reduce;
    if (active && Math.random() < 0.3 + heat) vap.push({ x: tx + (Math.random() - 0.5) * tw * 0.6, y: bot - sh, a: 1 });
    vap = vap.filter(function (p) { p.y -= 1.2; p.a -= 0.012; return p.a > 0 && p.y > top; });
    vap.forEach(function (p) { g.fillStyle = 'rgba(31,116,214,' + (p.a * 0.6) + ')'; g.beginPath(); g.arc(p.x, p.y, 2.5, 0, Math.PI * 2); g.fill(); });
    if (v.wet) {
      g.fillStyle = '#c9d6e6'; g.fillRect(tx - 4, top - 38, 8, 26); g.fillStyle = '#dc143c'; g.beginPath(); g.ellipse(tx, top - 42, 8, 6, 0, 0, Math.PI * 2); g.fill();
      var span = Math.max(20, bot - sh - top), dpy = reduce ? top + 6 : top - 8 + (t * 110) % span;
      g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(tx, dpy, 4, 0, Math.PI * 2); g.fill();
      text(g, '+ water', tx + 14, top - 26, '#1f74d6', 12, 'left', true);
    } else text(g, v.T + ' °C', tx, top - 14, '#dc143c', 14, 'center', true);

    // particle model on the right
    var bx = narrow ? w * 0.5 : w * 0.5, bw = w - bx - 14, by = h * 0.24, cols = 3, rows = 2;
    var cw = bw / cols, ch = Math.min(h * 0.56 / rows, cw * 1.1);
    text(g, '6 formula units of ' + v.s.short, bx + bw / 2, by - 22, '#002147', narrow ? 11 : 13, 'center', true);
    var totalW = Math.round(v.n * 6), per = v.s.full;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var u = r * cols + c, ux = bx + c * cw + cw / 2, uy = by + r * ch + ch / 2, ur = Math.max(6, Math.min(cw, ch) * 0.17);
      g.fillStyle = v.s.ion; g.beginPath(); g.arc(ux, uy, ur, 0, Math.PI * 2); g.fill();
      text(g, v.s.short, ux, uy + 4, '#002147', Math.max(8, Math.min(12, ur * 0.55)), 'center', true);
      var wr = Math.max(2.5, ur * (per > 5 ? 0.22 : 0.32)), orb = ur + wr + 4;
      for (var j = 0; j < per; j++) {
        var ang = j / per * Math.PI * 2 - Math.PI / 2 + (reduce ? 0 : 0.12 * Math.sin(t * 2 + u + j));
        var wx = ux + orb * Math.cos(ang), wy = uy + orb * Math.sin(ang);
        if (j * 6 + u < totalW) { g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(wx, wy, wr, 0, Math.PI * 2); g.fill(); }
        else { g.strokeStyle = 'rgba(31,116,214,.4)'; g.setLineDash([2, 2]); g.lineWidth = 1; g.beginPath(); g.arc(wx, wy, wr, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      }
    }
    var ly = by + rows * ch + 14;
    g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(bx + 8, ly, 5, 0, Math.PI * 2); g.fill();
    text(g, 'H₂O in crystal', bx + 18, ly + 4, '#33475f', 11, 'left');
    g.strokeStyle = 'rgba(31,116,214,.6)'; g.setLineDash([2, 2]); g.beginPath(); g.arc(bx + 8, ly + 18, 5, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    text(g, 'H₂O driven off', bx + 18, ly + 22, '#33475f', 11, 'left');
    text(g, fmtN(v.n) + ' H₂O per formula unit', bx + bw / 2, Math.min(h - 10, ly + 46), '#dc143c', narrow ? 11 : 13, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return; var g = R.g, w = R.w, h = R.h;
    g.clearRect(0, 0, w, h);
    var L = 46, Rr = w - 14, T = 44, B = h - 48;
    text(g, 'Mass before (grey) and after heating (red)', w / 2, 24, '#002147', 13, 'center', true);
    var Y = function (m) { return B - m / 10 * (B - T); };
    g.font = '11px system-ui'; g.fillStyle = '#63758b'; g.textAlign = 'right';
    for (var m = 0; m <= 10; m += 2) { g.fillStyle = '#63758b'; g.fillText(m + ' g', L - 6, Y(m) + 4); g.strokeStyle = '#eef2f7'; g.beginPath(); g.moveTo(L + 1, Y(m)); g.lineTo(Rr, Y(m)); g.stroke(); }
    g.strokeStyle = '#9aabbf'; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(Rr, B); g.stroke();
    if (!trials.length) { text(g, 'Record trials to compare masses', (L + Rr) / 2, (T + B) / 2, '#63758b', 13); return; }
    var slot = (Rr - L) / Math.max(4, trials.length), bw = Math.max(4, Math.min(26, slot * 0.32));
    trials.forEach(function (tr, i) {
      var cx = L + slot * (i + 0.5);
      g.fillStyle = '#b8c4d3'; g.fillRect(cx - bw - 2, Y(tr.m0), bw, B - Y(tr.m0));
      g.fillStyle = '#dc143c'; g.fillRect(cx + 2, Y(tr.mass), bw, B - Y(tr.mass));
      text(g, '#' + (i + 1), cx, B + 16, '#002147', 11, 'center', true);
      text(g, tr.s.short + ' ' + tr.T + '°', cx, B + 31, '#63758b', 10);
      text(g, '−' + f(tr.pct, 0) + '%', cx + 2 + bw / 2, Y(tr.mass) - 5, '#dc143c', 10, 'center', true);
    });
  }

  function update() {
    var v = val();
    $('xout').textContent = v.T + ' °C (' + (v.T + 273) + ' K)'; $('yout').textContent = f(v.m0, 1) + ' g';
    $('r1').textContent = v.f; $('r2').textContent = fmtN(v.n) + ' of ' + v.s.full;
    $('r3').textContent = f(v.mass, 2) + ' g'; $('r4').textContent = f(v.lost, 2) + ' g (' + f(v.pct, 1) + '%)';
    $('r5').textContent = v.appearance; $('state').textContent = stateOf(v);
    var full = formula(v.s, v.s.full), lostN = v.s.full - v.heated, eq;
    if (v.wet && v.set === 'dead') eq = 'Dead-burnt CaSO₄ + H₂O → does not set into gypsum';
    else if (v.wet && lostN > 0.01) eq = formula(v.s, v.heated) + ' + ' + fmtN(lostN) + 'H₂O → ' + full;
    else if (lostN < 0.01) eq = full + ' (no water lost yet)';
    else eq = full + ' —heat→ ' + formula(v.s, v.heated) + ' + ' + fmtN(lostN) + 'H₂O';
    $('equation').textContent = eq + '  |  ' + f(v.m0, 1) + ' g → ' + f(v.mass, 2) + ' g';
    $('caption').textContent = v.s.name + ': ' + v.appearance.toLowerCase();
    var ins;
    if (v.key === 'cu') ins = v.wet ? 'Adding water to the white anhydrous solid <strong>restores the blue colour</strong>: the water of crystallisation is taken back into the crystals.' :
      v.n > 4.99 ? 'Blue copper sulphate crystals contain <strong>5 molecules of water of crystallisation</strong> per formula unit (CuSO₄·5H₂O). They look dry, but this water is part of the crystal. Raise the temperature.' :
      'Heating drives off the water of crystallisation, which condenses as <strong>droplets</strong> on the cooler part of the tube, and the crystals lose their blue colour. ' + f(v.m0, 1) + ' g can lose at most ' + f(v.m0 * v.maxPct / 100, 2) + ' g (' + f(v.maxPct, 0) + '%).';
    else if (v.key === 'gyp') ins = v.set === 'set' ? 'Plaster of Paris + water → gypsum: <strong>CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O</strong>, a hard solid mass. Used by doctors to support fractured bones, and for toys, decoration and smooth surfaces.' :
      v.set === 'dead' ? 'Gypsum heated far above 373 K loses <strong>all</strong> its water. This dead-burnt plaster does not set properly with water, so the temperature must be controlled.' :
      Math.abs(v.n - 0.5) < 0.05 ? 'At about <strong>373 K</strong> gypsum loses 1½ molecules of water and becomes <strong>plaster of Paris, CaSO₄·½H₂O</strong>: two formula units share one water molecule. It must be stored moisture-proof. Now tick “add water”.' :
      v.n > 1.99 ? 'Gypsum, CaSO₄·2H₂O, has 2 molecules of water of crystallisation. Heat it to about 373 K (100 °C) to make plaster of Paris.' :
      v.n > 0.5 ? 'Gypsum is losing water on its way to plaster of Paris (CaSO₄·½H₂O).' :
      'Above about 160 °C plaster of Paris loses its remaining water and becomes <strong>dead-burnt</strong>.';
    else ins = v.wet ? 'Anhydrous sodium carbonate in water <strong>recrystallises</strong> as washing soda, Na₂CO₃·10H₂O, taking 10 water molecules back.' :
      v.n > 9.99 ? 'Washing soda, Na₂CO₃·10H₂O, has <strong>10 water molecules</strong> per formula unit — about ' + f(v.maxPct, 0) + '% of its mass is water of crystallisation.' :
      'Washing soda loses water easily to give the monohydrate Na₂CO₃·H₂O, and then anhydrous sodium carbonate (soda ash) on stronger heating.';
    $('insight').innerHTML = ins;
    $('isalt').value = v.key; $('ix').value = v.T; $('iy').value = v.m0;
    $('ixout').textContent = v.T + ' °C'; $('iyout').textContent = f(v.m0, 1) + ' g';
    drawModel(v); drawInvestigation();
  }

  function frame(ts) {
    t += Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['salt', 'x', 'y', 'wet'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  function sync(src, dst) {
    var h = function () { $(dst).value = this.value; $('wet').checked = false; update(); };
    $(src).addEventListener('input', h); $(src).addEventListener('change', h);
  }
  sync('isalt', 'salt'); sync('ix', 'x'); sync('iy', 'y');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-page]'));
  function select(b) {
    tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); x.tabIndex = x === b ? 0 : -1; });
    document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
    update();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { select(b); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); select(n);
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 8; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (tr, i) {
      var row = body.insertRow();
      [i + 1, tr.s.short, tr.T, f(tr.m0, 1), fmtN(tr.n), f(tr.mass, 2), f(tr.pct, 1), tr.appearance].forEach(function (c) { row.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = model($('isalt').value, +$('ix').value, +$('iy').value, false);
    trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + f(v.m0, 1) + ' g → ' + f(v.mass, 2) + ' g (' + v.f + ').';
    var cuHot = trials.filter(function (x) { return x.key === 'cu' && x.n < 0.01; }).pop();
    if (cuHot) {
      msg = 'Fully heated copper sulphate kept ' + f(100 - cuHot.pct, 0) + '% of its mass (' + f(cuHot.m0, 1) + ' g → ' + f(cuHot.mass, 2) + ' g); for 5 g that is about 3.2 g. ';
      msg += pick ? (pick.value === 'less' ? 'Your prediction was correct: only the water of crystallisation (36%) escapes.' : 'Check your prediction: anhydrous CuSO₄ stays behind; only the water escapes.') : 'Choose a prediction to compare.';
    } else if (!pick) msg += ' Choose a prediction too.';
    var an = {}; trials.forEach(function (x) { if (x.n < 0.01) an[x.key] = x; });
    var keys = Object.keys(an);
    if (keys.length > 1) {
      var best = keys.sort(function (p, q) { return an[q].pct - an[p].pct; })[0];
      msg += ' Of the fully heated salts, ' + SALTS[best].name.toLowerCase() + ' lost the largest share (' + f(an[best].pct, 0) + '%).';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
