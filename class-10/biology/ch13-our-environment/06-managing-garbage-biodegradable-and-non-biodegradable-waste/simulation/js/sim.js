(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // t90 = approximate days for 90% breakdown in moist soil with decomposers (typical textbook figures)
  var ITEMS = {
    banana: { n: 'Banana peel', bio: true, t90: 35, col: '#e0b81e', made: 'sugars, starch and cellulose' },
    veg: { n: 'Vegetable peels', bio: true, t90: 20, col: '#5aa33a', made: 'cellulose, sugars and proteins' },
    paper: { n: 'Newspaper', bio: true, t90: 45, col: '#cfcfc4', made: 'cellulose (from wood)' },
    cotton: { n: 'Cotton cloth', bio: true, t90: 150, col: '#f4f0e6', made: 'cellulose fibres' },
    wood: { n: 'Wooden stick', bio: true, t90: 900, col: '#9a6a3a', made: 'cellulose and lignin' },
    leather: { n: 'Leather', bio: true, t90: 1500, col: '#7a4a2a', made: 'tanned protein (collagen)' },
    plastic: { n: 'Polythene bag', bio: false, t90: 500 * 365, col: '#4fa3e0', made: 'a synthetic polymer', yrs: '400-1000 years' },
    can: { n: 'Aluminium can', bio: false, t90: 200 * 365, col: '#a9b4c0', made: 'metal', yrs: '~200 years (slow corrosion)' },
    glass: { n: 'Glass bottle', bio: false, t90: 1e6 * 365, col: '#3fa37a', made: 'silica glass', yrs: '~1 million years' }
  };
  function moistF(m) { // decomposers need water; waterlogged soil lacks oxygen, so decay slows slightly
    var k = 0.05 + 1.15 * Math.min(m, 70) / 70;
    if (m > 85) k *= 1 - (m - 85) / 60;
    return k;
  }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function val(p) {
    p = p || '';
    var key = $(p ? 'iitem' : 'item').value, it = ITEMS[key], t = +$(p + 'x').value, m = +$(p + 'y').value;
    var mic = p ? true : $('mic').checked;
    var k = Math.LN10 / it.t90, rate = it.bio ? (mic ? k * moistF(m) : 0) : k;
    var rem = 100 * Math.exp(-rate * t);
    return { key: key, it: it, t: t, m: m, mic: mic, rate: rate, rem: rem, t90eff: rate > 0 ? Math.LN10 / rate : Infinity };
  }
  function dur(d) {
    if (!isFinite(d)) return 'never';
    if (d < 60) return f(d, 0) + ' days';
    if (d < 730) return f(d / 30.4, 1) + ' months';
    if (d < 3650) return f(d / 365, 1) + ' years';
    return Math.round(d / 365).toLocaleString() + ' years';
  }
  function stateOf(v) {
    if (!v.it.bio) return 'Persists (no decay)';
    if (!v.mic) return 'No change (no decomposers)';
    if (v.rem > 80) return 'Starting to rot';
    if (v.rem > 30) return 'Decomposing';
    if (v.rem > 5) return 'Mostly broken down';
    return 'Turned to humus / compost';
  }
  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.35)'; if (col === '#fff' || col.indexOf('#c') === 0 || col.indexOf('#f') === 0) g.strokeText(s, x, y);
    else { g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); }
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var anim = 0, last = 0;
  function drawItem(g, key, x, y, s, frac, col) {
    g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = '#00214755'; g.lineWidth = 1.5;
    if (key === 'glass') { g.globalAlpha = .8; g.beginPath(); g.rect(-s * .2, -s * .4, s * .4, s * .8); g.rect(-s * .08, -s * .6, s * .16, s * .2); g.fill(); g.stroke(); }
    else if (key === 'can') { g.beginPath(); g.rect(-s * .2, -s * .38, s * .4, s * .76); g.fill(); g.stroke(); g.fillStyle = '#c8102e'; g.fillRect(-s * .2, -s * .1, s * .4, s * .2); }
    else if (key === 'plastic') { g.globalAlpha = .75; g.beginPath(); g.moveTo(-s * .42, -s * .3); g.lineTo(-s * .2, -s * .48); g.lineTo(0, -s * .3); g.lineTo(s * .2, -s * .48); g.lineTo(s * .42, -s * .3); g.lineTo(s * .38, s * .42); g.lineTo(-s * .38, s * .42); g.closePath(); g.fill(); g.stroke(); }
    else {
      // biodegradable item drawn as fragments; decomposed fragments become dark humus specks
      var n = 16, shown = Math.round(n * frac), sc = 0.4 + 0.6 * frac;
      for (var i = 0; i < n; i++) {
        var px = (rnd(i) - .5) * s * (1.1 - .3 * frac), py = (rnd(i + 40) - .5) * s * .5;
        if (i < shown) { g.globalAlpha = .95; g.fillStyle = col; g.beginPath(); g.ellipse(px, py, s * .13 * sc, s * .075 * sc, rnd(i + 9) * 3, 0, Math.PI * 2); g.fill(); g.stroke(); }
        else { g.globalAlpha = .7; g.fillStyle = '#2b1d10'; g.beginPath(); g.arc(px, py, 2.5, 0, Math.PI * 2); g.fill(); }
      }
    }
    g.restore();
  }
  function drawModel(v) {
    var c = resize($('model')); if (!c) return; var g = c.g, w = c.w, h = c.h;
    var wide = w > 560, pw = wide ? w * 0.56 : w, gy = h * 0.2, soilBot = wide ? h : h * 0.6, soilH = soilBot - gy;
    g.fillStyle = '#e8f3fb'; g.fillRect(0, 0, pw, gy);
    var sg = g.createLinearGradient(0, gy, 0, soilBot); sg.addColorStop(0, '#8a5d3b'); sg.addColorStop(1, '#5b3a22');
    g.fillStyle = sg; g.fillRect(0, gy, pw, soilH);
    var i, drops = Math.round(v.m / 3);
    g.fillStyle = 'rgba(140,195,245,.6)';
    for (i = 0; i < drops; i++) { g.beginPath(); g.arc(rnd(i + 200) * pw, gy + 8 + rnd(i + 300) * (soilH - 12), 2.3, 0, Math.PI * 2); g.fill(); }
    text(g, 'Soil pit (moisture ' + v.m + '%)', 10, gy - 8, '#002147', 12, 'left', true);
    var ix = pw / 2, iy = gy + soilH * 0.5, s = Math.max(20, Math.min(pw * 0.4, soilH * 0.55));
    if (v.mic) {
      var act = v.it.bio ? Math.min(1, v.rate * 40) : 0.08, nm = Math.round(10 + 30 * act);
      for (i = 0; i < nm; i++) {
        var ang = rnd(i + 500) * 6.283 + anim * (0.4 + rnd(i) * .6) * (v.it.bio ? 1 : .2), rr = s * (.5 + .25 * rnd(i + 600));
        var mx = ix + Math.cos(ang) * rr, my = iy + Math.sin(ang) * rr * .6;
        g.fillStyle = i % 3 ? '#f2c94c' : '#f4f4f4';
        g.beginPath(); if (i % 3) g.ellipse(mx, my, 4, 2.2, ang, 0, 6.283); else g.arc(mx, my, 3, 0, 6.283); g.fill();
      }
      text(g, 'Decomposers: bacteria (rods) and fungi (spores)', ix, gy + 18, '#ffe9a8', 11, 'center', true);
    } else text(g, 'Sterilised soil: no decomposers', ix, gy + 18, '#ffd0d0', 11, 'center', true);
    drawItem(g, v.key, ix, iy, s, v.rem / 100, v.it.col);
    text(g, v.it.n + ': ' + f(v.rem, v.rem < 10 ? 1 : 0) + ' g of 100 g left', ix, Math.min(soilBot - 26, iy + s * .45 + 18), '#fff', 13, 'center', true);
    if (v.it.bio && v.mic && v.rem < 99.5) {
      var rise = (anim * 0.5) % 1;
      for (i = 0; i < 4; i++) { var bx = ix - 60 + i * 40, by = gy - 6 - ((rise + i * .25) % 1) * gy * .55; text(g, i % 2 ? 'CO₂' : 'H₂O', bx, by, '#2f5fb3', 11, 'center', true); }
      text(g, 'Simple nutrients return to the soil', ix, soilBot - 8, '#c7f0b5', 12, 'center', true);
    } else if (!v.it.bio) text(g, 'Stays in the soil, blocks air and water', ix, soilBot - 8, '#ffd0d0', 12, 'center', true);
    // decay graph
    var gx, gt, gw, gh;
    if (wide) { gx = pw + 44; gt = 44; gw = w - pw - 64; gh = h - 104; }
    else { gx = 40; gt = h * 0.67; gw = w - 60; gh = h * 0.25; }
    if (gw < 10 || gh < 10) return;
    g.strokeStyle = '#63758b'; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gt); g.lineTo(gx, gt + gh); g.lineTo(gx + gw, gt + gh); g.stroke();
    text(g, 'Mass left (g)', gx - 4, gt - 12, '#002147', 11, 'left', true);
    text(g, '100', gx - 4, gt + 4, '#63758b', 10, 'right'); text(g, '0', gx - 4, gt + gh + 4, '#63758b', 10, 'right');
    text(g, '0', gx, gt + gh + 14, '#63758b', 10); text(g, '730 days', gx + gw, gt + gh + 14, '#63758b', 10, 'right');
    g.strokeStyle = '#dc143c'; g.lineWidth = 2.4; g.beginPath();
    for (i = 0; i <= 60; i++) { var y = 100 * Math.exp(-v.rate * 730 * i / 60); if (i) g.lineTo(gx + gw * i / 60, gt + gh * (1 - y / 100)); else g.moveTo(gx, gt + gh * (1 - y / 100)); }
    g.stroke();
    var px = gx + gw * v.t / 730, py = gt + gh * (1 - v.rem / 100);
    g.setLineDash([4, 4]); g.strokeStyle = '#1f74d6'; g.beginPath(); g.moveTo(px, gt + gh); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#1f74d6'; g.beginPath(); g.arc(px, py, 5, 0, 6.283); g.fill();
    text(g, 'day ' + v.t, px, Math.max(gt + 26, py - 10), '#1f74d6', 11, px > gx + gw - 30 ? 'right' : 'center', true);
    text(g, v.it.bio ? 'Biodegradable' : 'Non-biodegradable', gx + gw, gt + 10, v.it.bio ? '#2f8a3a' : '#dc143c', 12, 'right', true);
  }
  var trials = [];
  function drawInvestigation() {
    var c = resize($('investigation')); if (!c) return; var g = c.g, w = c.w, h = c.h;
    var x0 = 46, y0 = 44, bw = w - 70, bh = h - 114;
    if (bw < 20 || bh < 20) return;
    text(g, 'Mass left after burial (g of 100 g)', x0, 24, '#002147', 13, 'left', true);
    g.strokeStyle = '#63758b'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + bh); g.lineTo(x0 + bw, y0 + bh); g.stroke();
    [0, 50, 100].forEach(function (q) { text(g, String(q), x0 - 6, y0 + bh * (1 - q / 100) + 4, '#63758b', 10, 'right'); });
    var list = trials.length ? trials : [val('i')], slot = bw / Math.max(list.length, 3);
    list.forEach(function (t, i) {
      var bx = x0 + slot * i + slot * .18, ww = slot * .64, hh = bh * t.rem / 100;
      g.fillStyle = t.it.bio ? '#4f9d45' : '#dc143c'; g.globalAlpha = trials.length ? 1 : .45;
      g.fillRect(bx, y0 + bh - hh, ww, hh); g.globalAlpha = 1;
      text(g, f(t.rem, 0), bx + ww / 2, y0 + bh - hh - 6, '#002147', 11, 'center', true);
      text(g, (trials.length ? (i + 1) + '. ' : 'Now: ') + t.it.n.split(' ')[0], bx + ww / 2, y0 + bh + 16, '#182c46', 10);
      text(g, t.t + ' d, ' + t.m + '%', bx + ww / 2, y0 + bh + 30, '#63758b', 10);
    });
    text(g, 'green = biodegradable, red = non-biodegradable', x0, h - 14, '#63758b', 11, 'left');
  }
  function update() {
    var v = val();
    $('xout').textContent = v.t + ' days'; $('yout').textContent = v.m + ' %';
    $('ixout').textContent = $('ix').value + ' days'; $('iyout').textContent = $('iy').value + ' %';
    $('r1').textContent = v.it.bio ? 'Biodegradable' : 'Non-biodegradable';
    $('r2').textContent = f(v.rem, v.rem < 10 ? 1 : 0) + ' g';
    $('r3').textContent = v.it.bio ? dur(v.t90eff) : v.it.yrs;
    $('state').textContent = stateOf(v);
    $('equation').textContent = v.it.bio
      ? 'Mass left = 100 g × e^(−' + f(v.rate, 4) + '/day × ' + v.t + ' days) = ' + f(v.rem, 1) + ' g'
      : 'Mass left ≈ 100 g: no decomposer can break down ' + v.it.made;
    $('caption').textContent = v.it.n + ': made of ' + v.it.made;
    var ins, nm = v.it.n.toLowerCase();
    if (!v.it.bio) ins = 'A ' + nm + ' is <strong>non-biodegradable</strong>: bacteria and fungi have no enzymes to break down ' + v.it.made + ', so it lasts about <strong>' + v.it.yrs + '</strong>. Such waste piles up in landfills, harms soil and animals that swallow it, and should be <strong>reduced, reused or recycled</strong> and put in the dry-waste bin.';
    else if (!v.mic) ins = 'With no decomposers the ' + nm + ' stays unchanged. Even biodegradable matter needs <strong>bacteria and fungi</strong> (saprophytes) to break it down.';
    else if (v.m < 20) ins = 'Dry soil slows decomposers a lot, because microbes need water. In this dry pit, 90% breakdown would take <strong>' + dur(v.t90eff) + '</strong>.';
    else ins = 'Decomposers break the ' + v.it.made + ' of the ' + nm + ' into <strong>simple substances</strong> (CO₂, water, mineral nutrients) that return to the soil. After ' + v.t + ' days, <strong>' + f(100 - v.rem, 0) + ' g</strong> has been decomposed. This is how a compost pit turns kitchen (wet) waste into manure.' + (v.m > 85 ? ' Waterlogged soil has little oxygen, so decay slows slightly.' : '');
    $('insight').innerHTML = ins;
    drawModel(v);
    drawInvestigation();
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; anim += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }
  ['item', 'x', 'y', 'mic'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  [['iitem', 'item'], ['ix', 'x'], ['iy', 'y']].forEach(function (p) {
    function sync() { $(p[1]).value = $(p[0]).value; update(); }
    $(p[0]).addEventListener('input', sync); $(p[0]).addEventListener('change', sync);
  });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.it.n, t.it.bio ? 'Bio' : 'Non-bio', t.t, t.m + ' %', f(t.rem, 1) + ' g'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val('i'); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Trial recorded: ' + v.it.n + ' has ' + f(v.rem, 1) + ' g left.';
    var bio = trials.filter(function (t) { return t.it.bio; }), non = trials.filter(function (t) { return !t.it.bio; });
    if (bio.length && non.length) {
      var b = bio[bio.length - 1], nb = non[non.length - 1];
      msg = b.it.n + ' fell to ' + f(b.rem, 0) + ' g in ' + b.t + ' days, but the ' + nb.it.n.toLowerCase() + ' still has ' + f(nb.rem, 0) + ' g after ' + nb.t + ' days. ';
      msg += pick ? (pick.value === 'plastic' ? 'Your prediction was correct: polythene is non-biodegradable.' : 'Check your prediction: only the polythene bag stays unchanged.') : 'Now choose a prediction to compare.';
    } else if (trials.length > 1) msg += ' Now try a ' + (bio.length ? 'non-biodegradable' : 'biodegradable') + ' item under the same conditions.';
    else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
