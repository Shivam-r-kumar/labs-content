(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Simplified phototropism model (illustrative numbers)
  var K = 0.06;        // mm of elongation per hour per auxin unit (equal split)
  var STEM = 6;        // effective width of growing zone (mm) for bending geometry
  var L0 = 30;         // starting shoot height (mm)
  var HF = { none: 1, ga: 1.8, ck: 1, aba: 0.25 };
  var HNAME = { none: 'None', ga: 'Gibberellin', ck: 'Cytokinin', aba: 'Abscisic acid' };
  var LNAME = { left: 'Left side', right: 'Right side', top: 'Overhead', dark: 'Dark' };
  var ROLE = { none: 'Auxin: cell elongation', ga: 'Gibberellin: stem growth', ck: 'Cytokinin: cell division', aba: 'ABA: inhibits growth' };

  function model(light, I, t, tip, horm) {
    var A = tip ? 10 : 0.5;                                   // auxin units (tip = main source)
    var side = light === 'left' || light === 'right';
    var f = side ? 0.5 + 0.15 * I / 100 : 0.5;                // fraction of auxin on shaded side
    var hf = HF[horm];
    var rS = K * A * 2 * f * hf, rL = K * A * 2 * (1 - f) * hf; // mm/h on shaded and lit side
    var Ls = rS * t, Ll = rL * t, grow = (Ls + Ll) / 2;
    var bend = Math.min(80, (Ls - Ll) / STEM * 180 / Math.PI);
    return { light: light, I: I, t: t, tip: tip, horm: horm, A: A, f: f, rS: rS, rL: rL, Ls: Ls, Ll: Ll, grow: grow, bend: bend,
      dir: light === 'left' ? -1 : light === 'right' ? 1 : 0 };
  }
  function val() { return model($('light').value, +$('x').value, +$('y').value, $('tip').checked, $('horm').value); }
  function invVal() { return model($('ilight').value, +$('ix').value, +$('y').value, $('itip').checked, $('horm').value); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function stateOf(v) {
    if (!v.tip) return 'Little growth, no bending';
    if (v.horm === 'aba') return 'Growth inhibited';
    if (v.dir === 0) return v.light === 'dark' ? 'Grows straight (no light cue)' : 'Grows straight up';
    if (v.bend < 3) return 'Almost straight';
    return 'Bends towards light';
  }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function bg(g, w, h, dark) {
    var b = g.createLinearGradient(0, 0, w, h);
    b.addColorStop(0, dark ? '#3a4658' : '#fff'); b.addColorStop(1, dark ? '#202a38' : '#eef3f9');
    g.fillStyle = b; g.fillRect(0, 0, w, h);
  }

  // centreline: straight lower part, uniformly curved upper (growing) part
  function shootPath(x0, y0, Lpx, theta, sgn) {
    var pts = [], n = 40, straight = Lpx * 0.45, curved = Lpx - straight;
    for (var i = 0; i <= n; i++) {
      var s = i / n * Lpx, x, y, ang = 0;
      if (s <= straight || theta < 1e-4) { x = x0; y = y0 - s; }
      else {
        var u = s - straight, k = theta / Math.max(1e-6, curved), R = 1 / k; ang = k * u;
        x = x0 + sgn * R * (1 - Math.cos(ang)); y = y0 - straight - R * Math.sin(ang);
      }
      pts.push([x, y, ang * sgn]);
    }
    return pts;
  }

  var flow = 0, last = 0;
  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    var dark = v.light === 'dark';
    bg(g, w, h, dark);
    g.fillStyle = dark ? '#fff' : '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Phototropism: auxin and the bending shoot', 16, 28, w - 32);
    g.fillStyle = dark ? '#c9d3df' : '#63758b'; g.font = '12px system-ui';
    g.fillText('t = ' + v.t + ' h · light: ' + LNAME[v.light].toLowerCase() + (dark ? '' : ' at ' + v.I + '%'), 16, 46, w - 32);
    var fs = Math.max(10, Math.min(13, w * 0.022));
    var cx = w / 2, groundY = h * 0.84, scale = Math.max(0.5, (groundY - 100) / 95), L = (L0 + v.grow) * scale;
    // light source and rays
    var I = v.I / 100;
    if (!dark && I > 0) {
      var lx = v.dir < 0 ? 40 : v.dir > 0 ? w - 40 : cx, ly = v.dir === 0 ? 80 : groundY - L * 0.75;
      g.fillStyle = 'rgba(255,194,14,' + (0.35 + 0.6 * I) + ')'; g.beginPath(); g.arc(lx, ly, 16, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,170,0,' + (0.2 + 0.5 * I) + ')'; g.lineWidth = 2;
      for (var r = -3; r <= 3; r++) {
        g.beginPath();
        if (v.dir === 0) { g.moveTo(lx + r * 18, ly + 22); g.lineTo(lx + r * 30, groundY - 10); }
        else { g.moveTo(lx - v.dir * 22, ly + r * 16); g.lineTo(cx - v.dir * 30, ly + r * 26); }
        g.stroke();
      }
      text(g, 'Light', lx, ly - 22, '#8a6a00', fs, 'center', true);
    }
    // pot and soil
    g.fillStyle = '#b5652d'; g.beginPath(); g.moveTo(cx - 70, groundY); g.lineTo(cx + 70, groundY); g.lineTo(cx + 52, h - 10); g.lineTo(cx - 52, h - 10); g.fill();
    g.fillStyle = '#5b3a1e'; g.fillRect(cx - 72, groundY - 6, 144, 8);
    // shoot
    var th = v.bend * Math.PI / 180, sgn = v.dir || 1, pts = shootPath(cx, groundY - 4, L, v.dir ? th : 0, sgn);
    var sw = Math.max(8, Math.min(16, w * 0.025));
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = v.horm === 'aba' ? '#8fae5a' : '#4c9a2a'; g.lineWidth = sw; g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    // cells in growing zone: longer on shaded side
    var shadedSide = v.dir ? -v.dir : 0;
    for (var i = 20; i < pts.length - 2; i += 3) {
      var p = pts[i], a = p[2], nx = Math.cos(a), ny = Math.sin(a);
      [-1, 1].forEach(function (s) {
        var shaded = shadedSide !== 0 && s === shadedSide && v.tip;
        var len = shaded ? 8 : 5;
        g.save(); g.translate(p[0] + s * nx * sw * 0.25, p[1] + s * ny * sw * 0.25); g.rotate(a);
        g.strokeStyle = '#1d5e10'; g.lineWidth = 1; g.strokeRect(-1.8, -len / 2, 3.6, len); g.restore();
      });
    }
    // tip
    var tipP = pts[pts.length - 1], ta = tipP[2];
    if (v.tip) {
      g.fillStyle = '#5fb83a';
      [-1, 1].forEach(function (s) {
        g.save(); g.translate(tipP[0], tipP[1]); g.rotate(ta + s * 0.9);
        g.beginPath(); g.ellipse(0, -14, 6, 15, 0, 0, Math.PI * 2); g.fill(); g.restore();
      });
      text(g, 'Tip: makes auxin', tipP[0] + (v.dir > 0 ? -18 : 18), tipP[1] - 24, dark ? '#d9f5c8' : '#1b4d0d', fs, v.dir > 0 ? 'right' : 'left', true);
    } else {
      g.fillStyle = '#c9a26b'; g.beginPath(); g.arc(tipP[0], tipP[1], sw * 0.5, 0, Math.PI * 2); g.fill();
      text(g, 'Tip cut off: no auxin source', tipP[0] + 14, tipP[1] - 12, '#8a1022', fs, 'left', true);
    }
    if (v.horm === 'ck') {
      g.fillStyle = '#7fd14f';
      [12, 20, 28].forEach(function (k, j) { var q = pts[k], s = j % 2 ? 1 : -1; g.beginPath(); g.ellipse(q[0] + s * sw * 0.9, q[1], 6, 4, 0, 0, Math.PI * 2); g.fill(); });
      text(g, 'Cytokinin: new buds (cell division)', cx, groundY + 22, '#1b4d0d', fs, 'center', true);
    }
    if (v.horm === 'aba') text(g, 'ABA: growth inhibited', cx, groundY + 22, '#7a4b10', fs, 'center', true);
    if (v.horm === 'ga') text(g, 'Gibberellin: extra stem elongation', cx, groundY + 22, '#1f4fa0', fs, 'center', true);
    // auxin particles diffusing down from tip
    var nA = v.tip ? 26 : 2;
    for (var m = 0; m < nA; m++) {
      var q = (flow + m / nA) % 1, idx = Math.round(pts.length - 1 - q * (pts.length - 1) * 0.6);
      var pp = pts[Math.max(0, Math.min(pts.length - 1, idx))], aa = pp[2];
      var toShade = ((m * 0.618) % 1) < v.f;
      var s2 = shadedSide === 0 ? (m % 2 ? 1 : -1) : (toShade ? shadedSide : -shadedSide);
      g.fillStyle = '#dc143c'; g.beginPath(); g.arc(pp[0] + s2 * Math.cos(aa) * sw * 0.32, pp[1] + s2 * Math.sin(aa) * sw * 0.32, 2.6, 0, Math.PI * 2); g.fill();
    }
    if (shadedSide !== 0 && v.tip) {
      var mid = pts[26], al = shadedSide > 0 ? 'left' : 'right', xx = mid[0] + shadedSide * (sw + 10);
      text(g, 'Shaded side: more auxin,', xx, mid[1], '#dc143c', fs, al, true);
      text(g, 'cells grow longer', xx, mid[1] + fs + 3, '#dc143c', fs, al, true);
    }
    // legend
    g.fillStyle = '#dc143c'; g.beginPath(); g.arc(22, 64, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = dark ? '#fff' : '#182c46'; g.font = '12px system-ui'; g.textAlign = 'left'; g.fillText('auxin', 32, 68);
    // bend angle guide
    if (v.dir && v.bend > 1) {
      var base = pts[18];
      g.strokeStyle = '#1f74d6'; g.setLineDash([4, 4]); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(base[0], base[1] - L * 0.7); g.stroke(); g.setLineDash([]);
      text(g, f(v.bend, 0) + '° bend', base[0] + sgn * 12, base[1] - L * 0.62, '#1f74d6', fs + 1, sgn > 0 ? 'left' : 'right', true);
    }
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    bg(g, w, h, false);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Bending angle for each trial', 16, 28, w - 32);
    var Lx = 52, R = w - 18, T = 56, B = h - 60, ymax = 80, Y = function (d) { return B - d / ymax * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var c = 0; c <= ymax; c += 20) { g.beginPath(); g.moveTo(Lx, Y(c)); g.lineTo(R, Y(c)); g.stroke(); g.textAlign = 'right'; g.fillText(c + '°', Lx - 6, Y(c) + 4); }
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'center'; g.fillText('Bend towards light (°)', 0, 0); g.restore();
    var list = trials.concat([invVal()]), n = list.length, bw = Math.min(56, (R - Lx) / n * 0.6);
    list.forEach(function (t, i) {
      var x = Lx + (i + 0.5) * (R - Lx) / n, isCur = i === n - 1, b = t.dir ? t.bend : 0;
      g.fillStyle = isCur ? 'rgba(31,116,214,.35)' : t.tip ? '#4c9a2a' : '#c9a26b';
      g.fillRect(x - bw / 2, Y(b), bw, B - Y(b));
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText(f(b, 0) + '°', x, Y(b) - 6);
      g.fillStyle = '#63758b'; g.font = '11px system-ui';
      g.fillText(isCur ? 'now' : 'T' + (i + 1), x, B + 15);
      if (w > 380) g.fillText((t.tip ? 'tip' : 'no tip') + ', ' + t.I + '%', x, B + 29);
    });
    g.fillStyle = '#63758b'; g.textAlign = 'left'; g.fillText('green = tip present · brown = tip removed · blue = current setting', Lx, h - 12, w - Lx - 10);
  }

  function update() {
    var v = val();
    $('xout').textContent = v.I + ' %'; $('yout').textContent = v.t + ' h'; $('ixout').textContent = $('ix').value + ' %';
    $('r1').textContent = f(v.f * 100, 0) + ' %';
    $('r2').textContent = f(v.rS, 2) + ' / ' + f(v.rL, 2) + ' mm/h';
    $('r3').textContent = '+' + f(v.grow, 1) + ' mm';
    $('r4').textContent = v.dir ? f(v.bend, 0) + '° towards light' : '0° (straight)';
    $('state').textContent = stateOf(v);
    $('role').textContent = ROLE[v.horm];
    $('equation').textContent = 'Bend ≈ (shaded − lit growth) ÷ width = (' + f(v.Ls, 1) + ' − ' + f(v.Ll, 1) + ') mm ÷ ' + STEM + ' mm → ' + (v.dir ? f(v.bend, 0) : 0) + '°';
    $('caption').textContent = v.tip ? 'Auxin split: ' + f(v.f * 100, 0) + '% shaded / ' + f((1 - v.f) * 100, 0) + '% lit side' : 'No tip: almost no auxin';
    var ins;
    if (!v.tip) ins = 'With the tip removed there is almost no <strong>auxin</strong>, so cells hardly elongate and the shoot cannot bend, even in one-sided light. The signal is made at the tip and acts lower down in the growing region.';
    else if (v.dir === 0) ins = v.light === 'dark' ? 'In darkness there is no light direction, so auxin stays <strong>equally</strong> spread. Both sides grow at the same rate and the shoot grows straight up.' : 'Light from directly above reaches both sides equally, so auxin stays <strong>evenly</strong> spread and the shoot grows straight.';
    else if (v.I === 0) ins = 'At 0% intensity the lamp is off, so auxin is not redistributed and the shoot stays straight.';
    else ins = 'Light from the ' + v.light + ' makes auxin diffuse to the <strong>shaded side</strong> (' + f(v.f * 100, 0) + '%). Auxin helps cells grow longer, so the shaded side grows ' + f(v.rS / Math.max(1e-6, v.rL), 2) + '× faster than the lit side and the shoot bends <strong>towards light</strong>. This is phototropism: a growth movement, not a nerve-driven one.';
    var extra = { none: '', ga: ' <strong>Gibberellins</strong> also promote stem growth, so the shoot grows taller and bends sooner.', ck: ' <strong>Cytokinins</strong> promote cell division; they are present in areas of rapid division such as fruits and seeds.', aba: ' <strong>Abscisic acid</strong> inhibits growth (and causes wilting of leaves), so elongation and bending almost stop.' }[v.horm];
    $('insight').innerHTML = ins + extra;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    flow = (flow + dt * 0.25) % 1;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['light', 'x', 'y', 'tip', 'horm', 'ilight', 'ix', 'itip'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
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
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 9; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, LNAME[t.light], t.I, t.tip ? 'Yes' : 'Removed', HNAME[t.horm], t.t, f(t.f * 100, 0), f(t.grow, 1), t.dir ? f(t.bend, 0) : 0].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = invVal(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = 'Trial recorded: bend ' + (v.dir ? f(v.bend, 0) : 0) + '°, growth ' + f(v.grow, 1) + ' mm.';
    var a = trials.filter(function (t) { return t.tip && t.dir && t.I > 0; }).pop(), c = trials.filter(function (t) { return !t.tip && t.dir && t.I > 0; }).pop();
    if (a && c) {
      msg = 'With tip: ' + f(a.bend, 0) + '° bend; without tip: ' + f(c.bend, 0) + '°. ' +
        (pick ? (pick.value === 'none' ? 'Your prediction was correct: no tip means no auxin, so no unequal growth.' : 'Check your prediction: removing the auxin source stops growth and bending.') : 'Now choose a prediction to compare.');
    } else if (a) msg += ' Now untick "Shoot tip present" and record again.';
    else if (c) msg += ' Now record a trial with the tip present.';
    else msg += ' Use one-sided light (left or right, above 0%) to test bending.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame); else { flow = 0.3; drawModel(val()); }
})();
