(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var A_COL = '#1f74d6', B_COL = '#dc143c', C_COL = '#7a3db8', NAVY = '#002147';
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

  // ---------- number theory (Fundamental Theorem of Arithmetic) ----------
  function steps(n) { var s = [], p = 2; while (n > 1) { while (n % p) p++; s.push([n, p]); n /= p; } return s; } // [dividend, smallest prime]
  function fact(n) { var m = {}; steps(n).forEach(function (s) { m[s[1]] = (m[s[1]] || 0) + 1; }); return m; }
  function sup(k) { return String(k).split('').map(function (d) { return SUP[+d]; }).join(''); }
  function fmt(m) {
    var k = Object.keys(m).map(Number).sort(function (x, y) { return x - y; });
    return k.length ? k.map(function (p) { return p + (m[p] > 1 ? sup(m[p]) : ''); }).join(' × ') : '1';
  }
  function prod(m) { var r = 1; for (var p in m) r *= Math.pow(+p, m[p]); return r; }
  function model(a, b) {
    var fa = fact(a), fb = fact(b), h = {}, l = {}, ao = {}, bo = {}, ps = {};
    Object.keys(fa).concat(Object.keys(fb)).forEach(function (p) { ps[p] = 1; });
    Object.keys(ps).forEach(function (p) {
      var ea = fa[p] || 0, eb = fb[p] || 0, mn = Math.min(ea, eb);
      if (mn) h[p] = mn; l[p] = Math.max(ea, eb); if (ea - mn) ao[p] = ea - mn; if (eb - mn) bo[p] = eb - mn;
    });
    var H = prod(h), L = prod(l);
    return { a: a, b: b, fa: fa, fb: fb, h: h, l: l, ao: ao, bo: bo, H: H, L: L, coprime: H === 1, divides: a % b === 0 || b % a === 0 };
  }
  function val() { return model(+$('x').value, +$('y').value); }
  function list(m) {
    var r = []; Object.keys(m).map(Number).sort(function (x, y) { return x - y; })
      .forEach(function (p) { for (var i = 0; i < m[p]; i++) r.push(p); });
    return r;
  }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
  }
  function node(g, x, y, r, label, col, prime, alpha) {
    g.globalAlpha = alpha; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = prime ? col : '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = col; g.stroke();
    text(g, String(label), x, y + 0.5, prime ? '#fff' : NAVY, Math.max(10, r * 0.85), 'center', true); g.globalAlpha = 1;
  }

  var prog = 1, last = 0, hl = 'none';
  // factor tree: each level splits composite n into its smallest prime (left leaf) and n/p (right)
  function tree(g, n, x0, w, top, bot, col, t) {
    var s = steps(n), dy = Math.min(46, (bot - top) / Math.max(1, s.length));
    var r = Math.max(9, Math.min(16, dy * 0.36, w * 0.07)), x = x0 + w * 0.42, y = top, dx = Math.min(w * 0.13, 34);
    var shown = t * s.length;
    node(g, x, y, r, n, col, s.length === 1, 1);
    for (var i = 0; i < s.length - 1; i++) {
      var a = Math.max(0, Math.min(1, shown - i)); if (a <= 0) break;
      var p = s[i][1], q = s[i][0] / p, ny = y + dy, lx = x - dx, rx = x + dx;
      g.globalAlpha = a; g.strokeStyle = '#9fb0c4'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, y + r); g.lineTo(lx, ny - r); g.moveTo(x, y + r); g.lineTo(rx, ny - r); g.stroke(); g.globalAlpha = 1;
      node(g, lx, ny, r, p, col, true, a);
      node(g, rx, ny, r, q, col, i + 1 === s.length - 1, a);
      g.globalAlpha = a; text(g, '÷' + p, x + dx * 0.9 + r, y + dy / 2 - 4, '#63758b', 11, 'left'); g.globalAlpha = 1;
      x = rx; y = ny;
    }
  }
  function chips(g, arr, cx, cy, maxW, col, r) {
    if (!arr.length) { text(g, '—', cx, cy, '#9fb0c4', 14); return; }
    var per = Math.max(1, Math.floor(maxW / (r * 2.3))), rows = Math.ceil(arr.length / per);
    arr.forEach(function (p, i) {
      var row = Math.floor(i / per), inRow = Math.min(per, arr.length - row * per), k = i - row * per;
      node(g, cx + (k - (inRow - 1) / 2) * r * 2.3, cy + (row - (rows - 1) / 2) * r * 2.3, r, p, col, true, 1);
    });
  }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    var split = h * 0.56;
    text(g, 'Factor trees (divide by the smallest prime each time)', 14, 22, NAVY, 13, 'left', true);
    text(g, 'a = ' + v.a, w * 0.21, 44, A_COL, 13, 'center', true); text(g, 'b = ' + v.b, w * 0.71, 44, B_COL, 13, 'center', true);
    tree(g, v.a, 0, w / 2, 70, split - 16, A_COL, prog);
    tree(g, v.b, w / 2, w / 2, 70, split - 16, B_COL, prog);
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, split); g.lineTo(w - 10, split); g.stroke();
    // Venn diagram of prime factors (with repetition)
    var vt = Math.max(0, Math.min(1, prog * 2 - 1));
    var cy = split + (h - split) * 0.5, R = Math.max(30, Math.min(w * 0.24, (h - split) * 0.34)), off = R * 0.62, cx = w / 2;
    g.globalAlpha = 0.25 + 0.75 * vt;
    [[cx - off, A_COL], [cx + off, B_COL]].forEach(function (c) {
      g.beginPath(); g.arc(c[0], cy, R, 0, Math.PI * 2); g.fillStyle = c[1] + '14'; g.fill(); g.lineWidth = 2; g.strokeStyle = c[1]; g.stroke();
    });
    if (hl !== 'none') {
      g.save(); g.lineWidth = 5; g.strokeStyle = '#ffc20e';
      if (hl === 'hcf') {
        g.save(); g.beginPath(); g.arc(cx - off, cy, R, 0, Math.PI * 2); g.clip(); g.beginPath(); g.arc(cx + off, cy, R, 0, Math.PI * 2); g.stroke(); g.restore();
        g.save(); g.beginPath(); g.arc(cx + off, cy, R, 0, Math.PI * 2); g.clip(); g.beginPath(); g.arc(cx - off, cy, R, 0, Math.PI * 2); g.stroke(); g.restore();
      } else {
        g.beginPath(); g.arc(cx - off, cy, R + 3, Math.PI * 0.33, Math.PI * 1.67); g.stroke();
        g.beginPath(); g.arc(cx + off, cy, R + 3, -Math.PI * 0.67, Math.PI * 0.67); g.stroke();
      }
      g.restore();
    }
    var cr = Math.max(8, Math.min(13, R * 0.16));
    chips(g, list(v.ao), cx - off - R * 0.42, cy, R * 0.6, A_COL, cr);
    chips(g, list(v.h), cx, cy, R * 0.55, C_COL, cr);
    chips(g, list(v.bo), cx + off + R * 0.42, cy, R * 0.6, B_COL, cr);
    g.globalAlpha = 1;
    text(g, 'only in a', cx - off - R * 0.45, cy - R - 10, A_COL, 12, 'center', true);
    text(g, 'common → HCF', cx, cy - R - 10, C_COL, 12, 'center', true);
    text(g, 'only in b', cx + off + R * 0.45, cy - R - 10, B_COL, 12, 'center', true);
    var fs = Math.max(10, Math.min(13, w / 48));
    text(g, 'HCF = product of the middle = ' + v.H, cx, h - 30, C_COL, fs, 'center', true);
    text(g, 'LCM = product of all three regions = ' + v.L, cx, h - 12, NAVY, fs, 'center', true);
  }

  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    text(g, 'HCF × LCM compared with a × b for each trial', 14, 22, NAVY, 13, 'left', true);
    var L = 30, B = h - 40, T = 70, W = w - L - 20;
    g.strokeStyle = '#9fb0c4'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(L + W, B); g.stroke();
    g.fillStyle = C_COL; g.fillRect(14, 40, 12, 12); text(g, 'HCF × LCM', 30, 46, NAVY, 11, 'left');
    g.fillStyle = '#ffc20e'; g.fillRect(110, 40, 12, 12); text(g, 'a × b', 126, 46, NAVY, 11, 'left');
    if (!trials.length) { text(g, 'Record trials to compare the two products', L + W / 2, (T + B) / 2, '#63758b', 13); return; }
    var mx = Math.max.apply(null, trials.map(function (t) { return t.a * t.b; })), slot = W / trials.length, bw = Math.min(26, slot * 0.32);
    trials.forEach(function (t, i) {
      var x = L + slot * (i + 0.5), h1 = (B - T) * t.H * t.L / mx, h2 = (B - T) * t.a * t.b / mx;
      g.fillStyle = C_COL; g.fillRect(x - bw - 2, B - h1, bw, h1); g.fillStyle = '#ffc20e'; g.fillRect(x + 2, B - h2, bw, h2);
      text(g, t.a + ', ' + t.b, x, B + 14, NAVY, 11); text(g, String(t.a * t.b), x, B - Math.max(h1, h2) - 10, NAVY, 10);
    });
  }

  function update() {
    var v = val();
    $('xout').textContent = v.a; $('yout').textContent = v.b; $('ixout').textContent = v.a; $('iyout').textContent = v.b;
    $('ix').value = v.a; $('iy').value = v.b; hl = $('focus').value;
    $('r1').textContent = v.a + ' = ' + fmt(v.fa); $('r2').textContent = v.b + ' = ' + fmt(v.fb);
    $('r3').textContent = fmt(v.h) + ' = ' + v.H; $('r4').textContent = fmt(v.l) + ' = ' + v.L;
    $('r5').textContent = v.H + ' × ' + v.L + ' = ' + v.H * v.L;
    $('state').textContent = v.coprime ? 'Co-prime (HCF = 1)' : v.divides ? 'One divides the other' : 'Common factor ' + v.H;
    $('equation').textContent = 'HCF × LCM = ' + v.H + ' × ' + v.L + ' = ' + v.H * v.L + ' = ' + v.a + ' × ' + v.b;
    $('caption').textContent = 'HCF: smallest power of each common prime. LCM: greatest power of every prime.';
    var ins = v.coprime ? v.a + ' and ' + v.b + ' have <strong>no common prime factor</strong>, so they are co-prime: HCF = 1 and LCM = a × b = ' + v.L + '.' :
      v.divides ? 'One number divides the other, so the <strong>HCF is the smaller number (' + Math.min(v.a, v.b) + ') and the LCM is the larger (' + Math.max(v.a, v.b) + ')</strong>.' :
      'Common primes taken with their <strong>smallest powers</strong> give HCF = ' + fmt(v.h) + ' = ' + v.H + '. Every prime taken with its <strong>greatest power</strong> gives LCM = ' + fmt(v.l) + ' = ' + v.L + '.';
    $('insight').innerHTML = ins + ' The common primes are counted once in the LCM and once in the HCF, so HCF × LCM = a × b. This holds for two numbers only, not three.';
    if (reduce || prog >= 1) drawModel(v);
    drawInvestigation();
  }
  function restart() { prog = reduce ? 1 : 0; update(); }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (prog < 1) { prog = Math.min(1, prog + dt / 2.2); if (!$('explore').hidden) drawModel(val()); }
    requestAnimationFrame(frame);
  }

  ['x', 'y'].forEach(function (id) { $(id).addEventListener('input', restart); });
  $('focus').addEventListener('change', update);
  $('ix').addEventListener('input', function () { $('x').value = this.value; prog = 1; update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; prog = 1; update(); });
  $('replay').addEventListener('click', restart);
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      prog = 1; update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow();
      [i + 1, t.a, t.b, t.H, t.L, t.H * t.L, t.a * t.b].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), all = trials.every(function (t) { return t.H * t.L === t.a * t.b; });
    var cp = trials.some(function (t) { return t.coprime; });
    var msg = 'Trial ' + trials.length + ': HCF × LCM = ' + v.H * v.L + ' and a × b = ' + v.a * v.b + '.';
    if (trials.length >= 3 && all) {
      msg += ' In all ' + trials.length + ' trials the two products are equal' + (cp ? ', even for co-prime pairs.' : '. Try a co-prime pair too.');
      msg += pick ? (pick.value === 'always' ? ' Your prediction holds.' : ' Compare this with your prediction.') : ' Choose a prediction.';
    } else if (!pick) msg += ' Choose a prediction too.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { prog = 1; update(); });
  restart();
  if (!reduce) requestAnimationFrame(frame);
})();
