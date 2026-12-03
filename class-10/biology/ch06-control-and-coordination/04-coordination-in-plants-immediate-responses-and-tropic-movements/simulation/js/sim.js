(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = 8;            // h: time constant of tropic bending (growth is slow)
  var SPEED = 1.5;        // cm/s: electrical-chemical signal travelling cell to cell in Mimosa
  var PAIRS = 10;         // leaflet pairs on one Mimosa leaf
  var GAP = 1;            // cm between leaflet pairs
  var FOLD_S = 1;         // s for a reached leaflet pair to fold (turgor loss)
  var REOPEN0 = 480, REOPEN1 = 900; // s: leaflets regain water and reopen
  var NAMES = { touch: 'Touch', photo: 'Light', geo: 'Gravity', hydro: 'Water' };
  var store = { touch: [3, 0], photo: [60, 12], geo: [90, 12], hydro: [60, 12] };
  var mode = 'touch', playing = false, tNow = 0, last = 0, anim = 0;

  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function frac(h) { return 1 - Math.exp(-h / TAU); }
  // Tropic model. Angles in degrees, + = towards the right. Shoot measured from vertical-up, root from vertical-down.
  function tropic(stim, ang, h) {
    var k = frac(h), r = { stim: stim, ang: ang, h: h, k: k };
    if (stim === 'photo') { r.shoot = ang * k; r.root = -0.4 * ang * k; r.base = 0; }
    else if (stim === 'geo') { r.base = ang; r.shoot = ang * (1 - k); r.root = ang * (1 - k); }
    else { r.shoot = 0; r.root = 0.8 * ang * k; r.base = 0; }
    r.shootBend = Math.abs(r.shoot - r.base); r.rootBend = Math.abs(r.root - r.base);
    return r;
  }
  function touchModel(strength, t) {
    var reach = Math.min(PAIRS, strength * 2), folded = 0, fold = [];
    for (var i = 0; i < PAIRS; i++) {
      var arrive = (i + 1) * GAP / SPEED, p = 0;
      if (i < reach && t >= arrive) {
        p = Math.min(1, (t - arrive) / FOLD_S);
        if (t > REOPEN0) p *= Math.max(0, 1 - (t - REOPEN0) / (REOPEN1 - REOPEN0));
      }
      fold.push(p); if (p > 0.5) folded++;
    }
    return { strength: strength, t: t, reach: reach, fold: fold, folded: folded, dist: Math.min(reach * GAP, SPEED * t) };
  }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function bg(g, w, h) {
    g.clearRect(0, 0, w, h); var b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#fff'); b.addColorStop(1, '#eef3f9'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  }
  function rad(d) { return d * Math.PI / 180; }

  // organ = quadratic curve: starts in direction a0, ends in direction a1 (degrees). up: +1 shoot, -1 root
  function organ(g, x, y, L, a0, a1, up, col, wid) {
    var dx0 = Math.sin(rad(a0)), dy0 = -up * Math.cos(rad(a0)), dx1 = Math.sin(rad(a1)), dy1 = -up * Math.cos(rad(a1));
    var cx = x + dx0 * L * 0.55, cy = y + dy0 * L * 0.55, ex = cx + dx1 * L * 0.45, ey = cy + dy1 * L * 0.45;
    g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    return { cx: cx, cy: cy, ex: ex, ey: ey, dx: dx1, dy: dy1 };
  }
  function seedling(g, x, y, s, r, opts) {
    var Ls = s * 1.0, Lr = s * 0.8;
    // soil (or clear water-agar for hydro to see root)
    var tip = organ(g, x, y, Ls, r.base, r.shoot, 1, '#2f8a3a', Math.max(3, s * 0.06));
    // leaves at tip
    g.fillStyle = '#3fa34d';
    [-1, 1].forEach(function (sd) {
      g.save(); g.translate(tip.ex, tip.ey); g.rotate(Math.atan2(tip.dy, tip.dx) + Math.PI / 2 + sd * 0.9);
      g.beginPath(); g.ellipse(0, -s * 0.12, s * 0.05, s * 0.12, 0, 0, Math.PI * 2); g.fill(); g.restore();
    });
    var rt = organ(g, x, y, Lr, r.base, r.root, -1, '#a5743a', Math.max(2, s * 0.04));
    // root hairs
    g.strokeStyle = '#c49a64'; g.lineWidth = 1;
    for (var i = 0; i < 6; i++) { var q = 0.3 + i * 0.1, px = x + (rt.cx - x) * q * 1.6, py = y + (rt.cy - y) * q * 1.6; g.beginPath(); g.moveTo(px - 5, py); g.lineTo(px + 5, py); g.stroke(); }
    // auxin dots on the faster-growing side of the shoot (shaded side / lower side)
    if (opts && opts.auxin && r.stim !== 'hydro') {
      var side = r.stim === 'photo' ? (r.ang >= 0 ? -1 : 1) : (r.base >= 0 ? -1 : 1); // geo: lower side of tilted shoot
      if (r.stim === 'photo' && r.ang === 0) side = 0;
      if (r.stim === 'geo' && Math.abs(r.base) < 5) side = 0;
      var nx = -tip.dy, ny = tip.dx; // perpendicular (right-hand normal)
      for (var j = 0; j < 7; j++) {
        var qq = j / 7, bx = tip.cx + (tip.ex - tip.cx) * qq, by = tip.cy + (tip.ey - tip.cy) * qq;
        var off = side === 0 ? (j % 2 ? 1 : -1) : side;
        var tw = reduce ? 1 : 0.7 + 0.3 * Math.sin(anim * 3 + j);
        g.globalAlpha = tw; g.fillStyle = '#e0a100'; g.beginPath(); g.arc(bx + off * nx * s * 0.07, by + off * ny * s * 0.07, Math.max(2, s * 0.025), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      if (opts.labels) text(g, 'auxin', tip.cx + (side || 1) * nx * s * 0.25, tip.cy + (side || 1) * ny * s * 0.25, '#9a6a00', 11, 'center', true);
    }
    return { tip: tip, rt: rt };
  }
  function stimulusArt(g, x, y, s, r, w, h, labels) {
    var a = rad(r.ang);
    if (r.stim === 'photo') {
      var lx = x + Math.sin(a) * s * 1.5, ly = y - s * 0.6 - Math.cos(a) * s * 1.0;
      lx = Math.max(24, Math.min(w - 24, lx)); ly = Math.max(70, ly);
      for (var i = 0; i < 5; i++) {
        var ph = reduce ? 0.5 : (anim * 0.8 + i / 5) % 1;
        var px = lx + (x - lx) * ph, py = ly + (y - s * 0.7 - ly) * ph;
        g.fillStyle = 'rgba(255,194,14,' + (0.9 - ph * 0.6) + ')'; g.beginPath(); g.arc(px, py, 4, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(lx, ly, Math.max(8, s * 0.12), 0, Math.PI * 2); g.fill();
      if (labels) text(g, 'Light', lx, ly - s * 0.16, '#8a6a00', 12, 'center', true);
    } else if (r.stim === 'geo') {
      g.strokeStyle = '#63758b'; g.lineWidth = 2; g.beginPath(); g.moveTo(w - 30, 70); g.lineTo(w - 30, 120); g.stroke();
      g.fillStyle = '#63758b'; g.beginPath(); g.moveTo(w - 30, 128); g.lineTo(w - 36, 116); g.lineTo(w - 24, 116); g.fill();
      if (labels) text(g, 'gravity', w - 30, 142, '#63758b', 11, 'center', true);
    } else if (r.stim === 'hydro') {
      var wx = x + Math.sin(a) * s * 0.9, wy = y + s * 0.55 + Math.cos(a) * s * 0.2;
      var rr = s * 0.14 * (reduce ? 1 : 1 + 0.08 * Math.sin(anim * 2));
      g.fillStyle = 'rgba(31,116,214,.25)'; g.beginPath(); g.ellipse(wx, wy, rr * 1.6, rr, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1f74d6'; g.beginPath(); g.ellipse(wx, wy, rr * 0.7, rr * 0.45, 0, 0, Math.PI * 2); g.fill();
      if (labels) text(g, 'Water', wx, wy + rr + 14, '#1f74d6', 12, 'center', true);
    }
  }
  function soilScene(g, x, y, w, h, s, r) {
    g.save(); g.translate(x, y); g.rotate(rad(r.base));
    g.fillStyle = r.stim === 'hydro' ? 'rgba(181,140,90,.35)' : 'rgba(150,110,70,.35)';
    g.fillRect(-s * 1.3, 0, s * 2.6, s * 1.0);
    g.strokeStyle = '#7a5530'; g.lineWidth = 2; g.strokeRect(-s * 1.3, 0, s * 2.6, s * 1.0);
    g.restore();
  }

  function drawTouch(g, w, h, m) {
    var fs = Math.max(10, Math.min(13, w * 0.022));
    var x0 = w * 0.1, x1 = w * 0.9, y = h * 0.55, len = x1 - x0, step = len / (PAIRS + 0.5);
    // stem and petiole
    g.strokeStyle = '#2f8a3a'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, h * 0.92); g.lineTo(x0, y); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    var L = Math.min(step * 1.4, h * 0.14);
    for (var i = 0; i < PAIRS; i++) {
      var px = x0 + step * (i + 1), p = m.fold[i];
      [-1, 1].forEach(function (sd) {
        // open: leaflet points perpendicular (up/down); folded: rotated up along rachis and shrunk
        var ang = sd * (Math.PI / 2) * (1 - p) - Math.PI / 2 * p;
        var ln = L * (1 - 0.35 * p);
        g.save(); g.translate(px, y); g.rotate(ang);
        g.fillStyle = p > 0.5 ? '#7cae5a' : '#3fa34d';
        g.beginPath(); g.ellipse(ln / 2, 0, ln / 2, Math.max(2, step * 0.28 * (1 - 0.5 * p)), 0, 0, Math.PI * 2); g.fill(); g.restore();
      });
    }
    // touch point and signal
    var showFinger = m.t < 3;
    if (showFinger) { g.fillStyle = '#f3c9a8'; g.beginPath(); g.arc(x0 + step * 0.3, y - 14, 9, 0, Math.PI * 2); g.fill(); }
    if (m.t > 0 && m.dist < m.reach * GAP + 0.01 && m.t < (m.reach * GAP) / SPEED + 1) {
      var sx = x0 + step * 0.3 + (m.dist / GAP) * step;
      g.fillStyle = '#dc143c'; g.beginPath(); g.arc(sx, y, 7, 0, Math.PI * 2); g.fill();
      text(g, 'signal', sx, y + 24, '#dc143c', fs, 'center', true);
    }
    // reach marker
    var rx = x0 + step * (m.reach + 0.5);
    g.strokeStyle = 'rgba(220,20,60,.35)'; g.setLineDash([5, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(rx, y - L - 10); g.lineTo(rx, y + L + 10); g.stroke(); g.setLineDash([]);
    text(g, 'signal reaches ' + m.reach + ' pair' + (m.reach > 1 ? 's' : ''), Math.min(rx, w - 80), y + L + 26, '#9b1030', fs, 'center', false);
    text(g, 'Touch here', x0 + step * 0.3, y - L - 14, '#002147', fs, 'left', true);
    // inset: motor cell turgor
    var ix = w - 110, iy = 70, cellOK = m.folded === 0;
    if (w > 420) {
      g.fillStyle = '#fff'; g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillRect(ix, iy, 96, 64); g.strokeRect(ix, iy, 96, 64);
      var sw = cellOK ? 1 : 0.65;
      g.fillStyle = '#bfe3b4'; g.strokeStyle = '#2f8a3a'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(ix + 48, iy + 30, 34 * sw, 18 * sw, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#63758b'; g.font = '10px system-ui'; g.textAlign = 'center';
      g.fillText(cellOK ? 'cells turgid' : 'water lost: cells limp', ix + 48, iy + 60);
    }
  }

  function drawModel() {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h; bg(g, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    var title = { touch: 'Immediate response: Mimosa (touch-me-not)', photo: 'Phototropism: response to light', geo: 'Geotropism: response to gravity', hydro: 'Hydrotropism: response to water' }[mode];
    g.fillText(title, 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText(mode === 'touch' ? 'Not growth: leaflets fold by changing water content of cells' : 'Directional growth: auxin makes one side grow faster', 16, 46, w - 32);
    var v = state();
    if (mode === 'touch') { drawTouch(g, w, h, v.m); return; }
    var s = Math.min(w * 0.3, h * 0.3), x = w / 2, y = h * 0.55, r = v.r;
    soilScene(g, x, y, w, h, s, r);
    stimulusArt(g, x, y, s, r, w, h, true);
    var parts = seedling(g, x, y, s, r, { auxin: true, labels: w > 380 });
    var fs = Math.max(10, Math.min(13, w * 0.022));
    text(g, 'Shoot', parts.tip.ex + 14, parts.tip.ey - 10, '#2f8a3a', fs, 'left', true);
    text(g, 'Root', parts.rt.ex + 12, parts.rt.ey + 4, '#7a5530', fs, 'left', true);
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h; bg(g, w, h);
    var r = tropic($('istim').value, +$('ix').value, +$('iy').value);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Seedling after ' + r.h + ' h, and shoot bend vs time', 16, 28, w - 32);
    var half = w * 0.42, s = Math.min(half * 0.32, h * 0.25), x = half / 2 + 8, y = h * 0.5;
    soilScene(g, x, y, half, h, s, r); stimulusArt(g, x, y, s, r, half, h, false); seedling(g, x, y, s, r, { auxin: true });
    // graph
    var L = half + 46, R = w - 16, T = 60, B = h - 48;
    if (R - L < 60) return;
    var X = function (t) { return L + t / 48 * (R - L); }, Y = function (d) { return B - d / 90 * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var d = 0; d <= 90; d += 30) { g.beginPath(); g.moveTo(L, Y(d)); g.lineTo(R, Y(d)); g.stroke(); g.textAlign = 'right'; g.fillText(d + '°', L - 5, Y(d) + 4); }
    for (var t = 0; t <= 48; t += 12) { g.textAlign = 'center'; g.fillText(t, X(t), B + 15); }
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.fillText('Time (h)', (L + R) / 2, B + 34);
    // model curve for current settings
    g.strokeStyle = '#1f74d6'; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath();
    for (var k = 0; k <= 48; k++) { var q = tropic(r.stim, r.ang, k), yy = Y(Math.max(q.shootBend, q.rootBend)); if (k) g.lineTo(X(k), yy); else g.moveTo(X(k), yy); }
    g.stroke(); g.setLineDash([]);
    g.fillStyle = '#1f74d6'; g.textAlign = 'left'; g.font = '11px system-ui'; g.fillText('largest bend, current setting', L + 4, T - 6);
    trials.forEach(function (tr, i) {
      var b = Math.max(tr.shootBend, tr.rootBend);
      g.fillStyle = '#dc143c'; g.beginPath(); g.arc(X(tr.h), Y(b), 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText(String(i + 1), X(tr.h), Y(b) - 10);
    });
  }

  function state() {
    var a = +$('x').value, b = +$('y').value;
    if (mode === 'touch') return { m: touchModel(a, b) };
    return { r: tropic(mode, a, b) };
  }
  function dirTxt(a) { return a === 0 ? 'straight above' : Math.abs(a) + '° to the ' + (a > 0 ? 'right' : 'left'); }

  function configure() {
    var x = $('x'), y = $('y'), st = store[mode];
    if (mode === 'touch') {
      $('xlab').textContent = 'Touch strength'; x.min = 1; x.max = 5; x.step = 1;
      $('ylab').textContent = 'Time after touch'; y.min = 0; y.max = 900; y.step = 1;
      $('play').textContent = 'Touch the leaf'; $('r2l').textContent = 'Leaflet pairs folded'; $('r3l').textContent = 'Signal travelled';
    } else {
      $('xlab').textContent = mode === 'photo' ? 'Light direction (from vertical)' : mode === 'geo' ? 'Pot tilt' : 'Water source direction';
      x.min = -90; x.max = 90; x.step = 5;
      $('ylab').textContent = 'Time exposed'; y.min = 0; y.max = 48; y.step = 1;
      $('play').textContent = 'Grow over time'; $('r2l').textContent = 'Shoot bend'; $('r3l').textContent = 'Root bend';
    }
    x.value = st[0]; y.value = st[1];
  }

  function update() {
    store[mode] = [+$('x').value, +$('y').value];
    var v = state(), fs;
    if (mode === 'touch') {
      var m = v.m;
      $('xout').textContent = ['', 'very gentle', 'gentle', 'moderate', 'firm', 'very firm'][m.strength];
      $('yout').textContent = m.t < 60 ? m.t + ' s' : f(m.t / 60, 1) + ' min';
      $('r1').textContent = m.folded ? 'Leaflets folding (thigmonasty)' : (m.t === 0 ? 'Leaf open, not yet touched' : 'Leaflets open');
      $('r2').textContent = m.folded + ' of ' + PAIRS;
      $('r3').textContent = f(m.dist, 1) + ' cm';
      $('state').textContent = 'Turgor change (no growth)';
      $('equation').textContent = 'Signal distance = speed × time = ' + SPEED + ' cm/s × ' + f(Math.min(m.t, m.reach * GAP / SPEED), 1) + ' s = ' + f(m.dist, 1) + ' cm';
      $('caption').textContent = m.folded ? m.folded + ' leaflet pairs folded' : 'Leaflets open';
      $('insight').innerHTML = m.t === 0 ? 'Press <strong>Touch the leaf</strong>. The sensitive plant has no nerves, but its cells pass an <strong>electrical-chemical signal</strong> from cell to cell.' :
        m.t > REOPEN0 ? 'The leaflets are slowly <strong>reopening</strong> as cells take water back in (about 8–15 minutes). The movement was reversible and involved <strong>no growth</strong>.' :
        'A ' + $('xout').textContent + ' touch sent a signal ' + f(m.dist, 1) + ' cm along the leaf. Cells at the base of each reached leaflet <strong>lose water</strong> and change shape, so the leaflet folds within about a second. A stronger touch spreads the signal further, folding more pairs. This is fast, does not depend on the direction of the stimulus, and is <strong>not growth</strong>.';
      return;
    }
    var r = v.r, a = r.ang;
    $('xout').textContent = mode === 'geo' ? (a === 0 ? 'upright' : Math.abs(a) + '° ' + (a > 0 ? 'right' : 'left')) : (a === 0 ? 'above' : Math.abs(a) + '° ' + (a > 0 ? 'right' : 'left'));
    $('yout').textContent = r.h + ' h';
    $('r1').textContent = { photo: 'Shoot +ve, root −ve phototropic', geo: 'Shoot −ve, root +ve geotropic', hydro: 'Root +ve hydrotropic' }[mode];
    $('r2').textContent = f(r.shootBend, 0) + '°';
    $('r3').textContent = f(r.rootBend, 0) + '°';
    $('state').textContent = 'Growth (auxin), slow';
    var theta = mode === 'hydro' ? 0.8 * Math.abs(a) : Math.abs(a);
    $('equation').textContent = 'Bend = θ × (1 − e^(−t/τ)) = ' + f(theta, 0) + '° × (1 − e^(−' + r.h + '/' + TAU + ')) = ' + f(theta * r.k, 0) + '°';
    $('caption').textContent = 'After ' + r.h + ' h: ' + f(r.k * 100, 0) + '% of the full turn';
    var ins;
    if (mode === 'photo') ins = a === 0 ? 'Light from directly above: auxin spreads evenly, both sides grow equally and the shoot grows straight up.' :
      'Light comes from ' + dirTxt(a) + '. <strong>Auxin</strong>, made at the shoot tip, diffuses to the <strong>shaded side</strong>, so cells there elongate more and the shoot bends <strong>towards the light</strong> (positive phototropism). The root bends away from light (negative phototropism).';
    else if (mode === 'geo') ins = a === 0 ? 'The pot is upright: shoot grows up, root grows down. Tilt the pot to see them correct their direction.' :
      'The pot is tilted ' + Math.abs(a) + '°. Over time the <strong>root bends downward</strong> towards gravity (positive geotropism) and the <strong>shoot bends upward</strong> away from it (negative geotropism). Auxin collects on the lower side: it speeds growth in the shoot but slows it in the root.';
    else ins = 'Water is ' + dirTxt(a).replace('straight above', 'directly below') + ' of the root. The <strong>root grows towards water</strong> (positive hydrotropism) while the shoot is unaffected. Another example: the <strong>pollen tube grows towards the ovule</strong> (chemotropism).';
    $('insight').innerHTML = ins + ' These movements are <strong>slow and growth-dependent</strong>, so you see them over hours, not seconds.';
  }

  function updateInv() {
    var a = +$('ix').value; $('ixout').textContent = a === 0 ? '0°' : Math.abs(a) + '° ' + (a > 0 ? 'right' : 'left');
    $('iyout').textContent = $('iy').value + ' h'; drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; anim += dt;
    if (playing) {
      var y = $('y');
      if (mode === 'touch') tNow += tNow < 6 ? dt : dt * 60; else tNow += dt * 4;
      if (tNow >= +y.max) { tNow = +y.max; playing = false; }
      y.value = Math.round(tNow); update();
    }
    if (!$('explore').hidden) drawModel(); else drawInvestigation();
    requestAnimationFrame(frame);
  }

  $('mode').addEventListener('change', function () { playing = false; mode = this.value; configure(); update(); drawModel(); });
  ['x', 'y'].forEach(function (id) { $(id).addEventListener('input', function () { playing = false; update(); if (reduce) drawModel(); }); });
  $('play').addEventListener('click', function () {
    if (reduce) { $('y').value = mode === 'touch' ? 10 : 48; update(); drawModel(); return; }
    tNow = 0; $('y').value = 0; playing = true; update();
  });
  ['istim', 'ix', 'iy'].forEach(function (id) { $(id).addEventListener('input', updateInv); $(id).addEventListener('change', updateInv); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      drawModel(); drawInvestigation();
    });
  });

  var trials = [];
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, NAMES[t.stim], t.ang, t.h, f(t.shootBend, 0), f(t.rootBend, 0)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var r = tropic($('istim').value, +$('ix').value, +$('iy').value);
    trials.push(r); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var msg = 'Trial recorded: shoot ' + f(r.shootBend, 0) + '°, root ' + f(r.rootBend, 0) + '°.';
    var prev = trials.length > 1 ? trials[trials.length - 2] : null;
    if (prev && prev.stim === r.stim) {
      if (prev.ang === r.ang && prev.h !== r.h) msg += ' Longer time → ' + (Math.max(r.shootBend, r.rootBend) > Math.max(prev.shootBend, prev.rootBend) ? 'more' : 'less') + ' bending: tropisms are slow growth movements.';
      else if (prev.ang === -r.ang && r.ang !== 0) msg += ' Flipping the stimulus side flipped the bending direction: the response is directional.';
    }
    var pick = document.querySelector('input[name=pred]:checked');
    if (r.stim === 'photo' && r.ang > 0 && r.h >= 12) {
      msg += pick ? (pick.value === 'opp' ? ' Your prediction was correct: shoot bends towards the light, root away.' : ' Check your prediction: the shoot bent towards the light and the root away from it.') : ' Choose a prediction to compare.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { drawModel(); drawInvestigation(); });
  configure(); update(); updateInv(); drawModel();
  if (!reduce) requestAnimationFrame(frame);
})();
