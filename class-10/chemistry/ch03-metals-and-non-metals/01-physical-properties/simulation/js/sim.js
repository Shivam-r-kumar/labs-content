(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R_BULB = 12, AREA = 1e-6; // torch bulb resistance (ohm); sample cross-section 1 mm^2
  // rho: resistivity (ohm m) at 25 C; alpha: thermal diffusivity (m^2/s); hit: response to hammering
  var M = {
    Cu: { n: 'Copper', f: 'Cu', type: 'metal', st: 'solid', mp: 1085, d: 8.96, rho: 1.7e-8, alpha: 1.11e-4, hit: 'flat', lus: 'shiny reddish-brown', son: true, col: '#b87333' },
    Al: { n: 'Aluminium', f: 'Al', type: 'metal', st: 'solid', mp: 660, d: 2.70, rho: 2.7e-8, alpha: 9.7e-5, hit: 'flat', lus: 'shiny silvery-white', son: true, col: '#c4cad3' },
    Fe: { n: 'Iron', f: 'Fe', type: 'metal', st: 'solid', mp: 1538, d: 7.87, rho: 9.7e-8, alpha: 2.3e-5, hit: 'flat', lus: 'shiny grey', son: true, col: '#868c94' },
    Ag: { n: 'Silver', f: 'Ag', type: 'metal', st: 'solid', mp: 962, d: 10.5, rho: 1.6e-8, alpha: 1.66e-4, hit: 'flat', lus: 'brilliant silvery', son: true, col: '#d9dee5' },
    Au: { n: 'Gold', f: 'Au', type: 'metal', st: 'solid', mp: 1064, d: 19.3, rho: 2.4e-8, alpha: 1.27e-4, hit: 'flat', lus: 'shiny yellow', son: true, col: '#d4af37' },
    Pb: { n: 'Lead', f: 'Pb', type: 'metal', st: 'solid', mp: 327, d: 11.3, rho: 2.1e-7, alpha: 2.4e-5, hit: 'flat', lus: 'dull grey (tarnished), shiny when cut', son: false, col: '#6e7580' },
    Na: { n: 'Sodium', f: 'Na', type: 'metal', st: 'solid', mp: 98, d: 0.97, rho: 4.8e-8, alpha: 1.17e-4, hit: 'soft', lus: 'shiny when freshly cut', son: false, col: '#cfd1c2' },
    Hg: { n: 'Mercury', f: 'Hg', type: 'metal', st: 'liquid', mp: -39, d: 13.5, rho: 9.6e-7, alpha: 4.4e-6, hit: 'liquid', lus: 'shiny silvery liquid', son: false, col: '#aeb6c0' },
    C: { n: 'Graphite (carbon)', f: 'C', type: 'non-metal', st: 'solid', mp: 3650, d: 2.2, rho: 1e-5, alpha: 5e-5, hit: 'shatter', lus: 'grey, slightly shiny', son: false, col: '#3d4148' },
    Dia: { n: 'Diamond (carbon)', f: 'C', type: 'non-metal', st: 'solid', mp: 3550, d: 3.51, rho: 1e12, alpha: 1e-3, hit: 'hard', lus: 'sparkling, transparent', son: false, col: '#cfe9f5' },
    I: { n: 'Iodine', f: 'I₂', type: 'non-metal', st: 'solid', mp: 114, d: 4.93, rho: 1.3e7, alpha: 3e-7, hit: 'shatter', lus: 'lustrous violet-black', son: false, col: '#3b2a55' },
    S: { n: 'Sulphur', f: 'S', type: 'non-metal', st: 'solid', mp: 115, d: 2.07, rho: 1e15, alpha: 1.4e-7, hit: 'shatter', lus: 'dull yellow', son: false, col: '#e6c625' },
    Br: { n: 'Bromine', f: 'Br₂', type: 'non-metal', st: 'liquid', mp: -7, d: 3.10, rho: 1e10, alpha: 9e-8, hit: 'liquid', lus: 'dull red-brown liquid', son: false, col: '#8b2a12' }
  };
  var TESTS = { circuit: 'Electrical conductivity', heat: 'Heat conduction', hammer: 'Malleability (hammer)', ring: 'Lustre & sonority' };

  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function sup(n) { var s = '⁰¹²³⁴⁵⁶⁷⁸⁹', o = n < 0 ? '⁻' : ''; String(Math.abs(n)).split('').forEach(function (c) { o += s[+c]; }); return o; }
  function sci(x) { if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e < 4) return f(x, 3); return f(x / Math.pow(10, e), 2) + '×10' + sup(e); }
  function hitText(m) { return { flat: 'Flattens into a sheet (malleable)', soft: 'Squashes — soft enough to cut with a knife', liquid: 'Liquid at room temperature — splashes', shatter: 'Breaks into powder (brittle)', hard: 'Hardest natural substance — no dent' }[m.hit]; }

  function calc(key, V, Lcm) {
    var m = M[key], L = Lcm / 100;
    var R = m.rho * L / AREA, I = V / (R_BULB + R), tHeat = 0.14 * L * L / m.alpha;
    return { key: key, m: m, V: V, Lcm: Lcm, R: R, I: I, P: I * I * R_BULB, glow: I > 0.02, t: tHeat };
  }
  function val() { return calc($('mat').value, +$('x').value, +$('y').value); }
  function timeText(t) { return t > 3600 ? 'over 1 h (practically none)' : t >= 60 ? f(t / 60, 1) + ' min' : f(t, 1) + ' s'; }
  function iText(I) { return I < 1e-6 ? '≈ 0 mA' : I < 1e-3 ? sci(I * 1000) + ' mA' : f(I * 1000, 0) + ' mA'; }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }

  var T = 0, last = 0, sig = '', trials = [];
  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h, m = v.m, test = $('test').value;
    var fs = Math.max(10, Math.min(13, w * 0.024));
    g.clearRect(0, 0, w, h); var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(TESTS[test] + ': ' + m.n, 16, 28, w - 32);
    g.fillStyle = m.type === 'metal' ? '#1f74d6' : '#b5651d'; g.font = '700 12px system-ui'; g.fillText(m.type.toUpperCase() + ' · ' + m.f + ' · ' + m.st + ' at 25 °C', 16, 46, w - 32);
    var cx = w / 2, cy = h * 0.58, sw = Math.min(w * 0.62, 460) * (0.4 + 0.6 * v.Lcm / 50);
    if (test === 'circuit') {
      var x0 = cx - sw / 2, x1 = cx + sw / 2, top = h * 0.3, bot = h * 0.8;
      g.strokeStyle = '#334'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x0 - 30, cy); g.lineTo(x0 - 30, bot); g.lineTo(x1 + 30, bot); g.lineTo(x1 + 30, cy); g.lineTo(x1, cy);
      g.moveTo(x0 - 30, cy); g.lineTo(x0 - 30, top); g.lineTo(x1 + 30, top); g.lineTo(x1 + 30, cy); g.stroke();
      g.fillStyle = m.col;
      if (m.st === 'liquid') { g.strokeStyle = '#7a8ea6'; g.lineWidth = 1.5; g.strokeRect(x0, cy - 14, sw, 28); g.fillRect(x0 + 2, cy - 6, sw - 4, 18); } else g.fillRect(x0, cy - 9, sw, 18);
      text(g, m.n + ' sample, ' + v.Lcm + ' cm', cx, cy + 34, '#182c46', fs);
      g.fillStyle = '#fff'; g.fillRect(cx - 30, bot - 14, 60, 28); g.strokeStyle = '#334'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 6, bot - 14); g.lineTo(cx - 6, bot + 14); g.moveTo(cx + 6, bot - 7); g.lineTo(cx + 6, bot + 7); g.stroke();
      text(g, 'Cell ' + v.V + ' V', cx, bot + 32, '#182c46', fs);
      var br = Math.min(1, v.P / 1.2), bx = cx, by = top;
      if (br > 0.01) { var rg = g.createRadialGradient(bx, by, 2, bx, by, 60 * br + 10); rg.addColorStop(0, 'rgba(255,214,60,' + (0.85 * br) + ')'); rg.addColorStop(1, 'rgba(255,214,60,0)'); g.fillStyle = rg; g.beginPath(); g.arc(bx, by, 60 * br + 10, 0, 7); g.fill(); }
      g.fillStyle = br > 0.01 ? '#ffe27a' : '#f3f5f8'; g.strokeStyle = '#556'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 16, 0, 7); g.fill(); g.stroke();
      text(g, v.glow ? 'Bulb glows' : 'Bulb does not glow', bx, by - 26, v.glow ? '#b07800' : '#63758b', fs, 'center', true);
      if (v.I > 1e-4) {
        var path = [[x1, cy], [x1 + 30, cy], [x1 + 30, bot], [x0 - 30, bot], [x0 - 30, cy], [x0, cy]], segs = [], tot = 0;
        for (var i = 1; i < path.length; i++) { var Ls = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(Ls); tot += Ls; }
        var full = tot + sw, sp = reduce ? 0 : 40 + 200 * Math.min(1, v.I / 0.6);
        g.fillStyle = '#1f74d6';
        for (var k = 0; k < 18; k++) {
          var d = (T * sp + k * full / 18) % full, px, py;
          if (d > tot) { px = x0 + (d - tot); py = cy; } else { var j = 0; while (j < segs.length - 1 && d > segs[j]) { d -= segs[j]; j++; } var q = d / segs[j]; px = path[j][0] + q * (path[j + 1][0] - path[j][0]); py = path[j][1] + q * (path[j + 1][1] - path[j][1]); }
          g.beginPath(); g.arc(px, py, 3, 0, 7); g.fill();
        }
        text(g, 'electron flow', x1 + 38, bot - 8, '#1f74d6', fs, 'left');
      } else text(g, 'No free electrons to carry the current', cx, cy - 22, '#dc143c', fs);
    } else if (test === 'heat') {
      var hx0 = cx - sw / 2, frac = reduce ? 1 : Math.min(1, T * 8 / Math.max(1, v.t));
      var grd = g.createLinearGradient(hx0, 0, hx0 + sw, 0), fa = Math.max(0.001, Math.min(0.998, frac));
      grd.addColorStop(0, '#e2482f'); grd.addColorStop(fa, '#f29d5a'); grd.addColorStop(fa + 0.001, m.col); grd.addColorStop(1, m.col);
      g.fillStyle = grd; g.fillRect(hx0, cy - 9, sw, 18); g.strokeStyle = '#556'; g.lineWidth = 1; g.strokeRect(hx0, cy - 9, sw, 18);
      var fl = 1 + (reduce ? 0 : 0.15 * Math.sin(T * 14));
      g.fillStyle = '#ff9f1c'; g.beginPath(); g.ellipse(hx0, cy + 40, 10, 26 * fl, 0, 0, 7); g.fill(); g.fillStyle = '#3d7bd9'; g.beginPath(); g.ellipse(hx0, cy + 52, 5, 12, 0, 0, 7); g.fill();
      text(g, 'Burner', hx0, cy + 86, '#182c46', fs);
      for (var p = 1; p <= 4; p++) {
        var pos = p / 4, xx = hx0 + pos * sw, melted = frac >= pos * pos; // heat front spreads ~ sqrt(time)
        var dropY = melted ? Math.min(h * 0.92 - cy - 20, 12 + (frac - pos * pos) * 400) : 0;
        g.fillStyle = '#f4ecd0'; g.strokeStyle = '#9a8f6a'; g.beginPath(); g.arc(xx, cy + 14 + dropY, 6, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#556'; g.fillRect(xx - 1, cy + 9 + dropY, 2, 14);
      }
      text(g, 'Pins stuck with wax drop as heat travels along the rod', cx, cy - 26, '#182c46', fs);
      text(g, 'Last pin (' + v.Lcm + ' cm) falls after ≈ ' + timeText(v.t), cx, h * 0.3, v.t < 120 ? '#b03a1e' : '#63758b', fs, 'center', true);
      text(g, 'Animation time is speeded up 8×', cx, h * 0.3 + 18, '#63758b', 11);
    } else if (test === 'hammer') {
      var cyc = reduce ? 0.9 : (T % 1.6) / 1.6, hits = reduce ? 4 : Math.min(4, Math.floor(T / 1.6) + (cyc > 0.5 ? 1 : 0));
      var swing = cyc < 0.5 ? -0.9 * (1 - cyc / 0.5) : -0.9 * Math.max(0, (cyc - 0.55) / 0.45);
      var base = h * 0.72, wd = 70, ht = 26;
      g.fillStyle = '#7f8792'; g.fillRect(cx - 110, base, 220, 24); text(g, 'Iron block', cx, base + 44, '#182c46', fs);
      g.fillStyle = m.col;
      if (m.hit === 'flat' || m.hit === 'soft') { var k2 = 1 + hits * (m.hit === 'soft' ? 0.5 : 0.3); g.fillRect(cx - wd * k2 / 2, base - ht / k2, wd * k2, ht / k2); }
      else if (m.hit === 'shatter') { if (hits === 0) g.fillRect(cx - wd / 2, base - ht, wd, ht); else for (var s = 0; s < 14; s++) { var an = s * 2.3, r = 10 + (s * 17) % 50; g.fillRect(cx + Math.cos(an) * r - 4, base - 6 - Math.abs(Math.sin(an)) * 8, 7, 6); } }
      else if (m.hit === 'hard') { g.beginPath(); g.moveTo(cx, base - 34); g.lineTo(cx + 24, base - 14); g.lineTo(cx, base); g.lineTo(cx - 24, base - 14); g.closePath(); g.fill(); g.strokeStyle = '#7ab'; g.lineWidth = 1.5; g.stroke(); }
      else { g.beginPath(); g.ellipse(cx, base - 4, 30 + hits * 12, 5, 0, 0, 7); g.fill(); if (hits) for (var dd = 0; dd < 6; dd++) { g.beginPath(); g.arc(cx - 60 + dd * 24, base - 16 - (dd % 2) * 8, 3, 0, 7); g.fill(); } }
      var pvx = Math.min(w - 20, cx + 150), pvy = base - 30;
      g.save(); g.translate(pvx, pvy); g.rotate(Math.PI + swing); g.fillStyle = '#8b5a2b'; g.fillRect(0, -4, pvx - cx + 4, 8); g.fillStyle = '#4b5563'; g.fillRect(pvx - cx - 12, -20, 28, 40); g.restore();
      text(g, hits ? hitText(m) : 'Hammering…', cx, h * 0.3, m.hit === 'flat' ? '#1f74d6' : '#b03a1e', fs, 'center', true);
    } else {
      var rr = Math.min(w, h) * 0.13;
      var sh = g.createLinearGradient(cx - rr, cy - rr, cx + rr, cy + rr); sh.addColorStop(0, m.col); sh.addColorStop(0.45, /shiny|brilliant|lustrous|sparkling/.test(m.lus) ? '#ffffff' : m.col); sh.addColorStop(1, m.col);
      g.fillStyle = sh; g.beginPath(); g.ellipse(cx, cy, rr * 1.4, rr * 0.8, 0, 0, 7); g.fill(); g.strokeStyle = '#556'; g.lineWidth = 1; g.stroke();
      text(g, 'Surface: ' + m.lus, cx, cy + rr + 26, '#182c46', fs);
      if (m.son && m.st === 'solid') {
        for (var wv = 0; wv < 3; wv++) { var off = reduce ? wv * 20 : (T * 60 + wv * 20) % 60, rad = rr * 1.5 + off; g.strokeStyle = 'rgba(31,116,214,' + (1 - off / 60) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, rad, -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(cx, cy, rad, Math.PI - 0.6, Math.PI + 0.6); g.stroke(); }
        text(g, 'Struck: rings with a clear sound (sonorous)', cx, h * 0.3, '#1f74d6', fs, 'center', true);
      } else text(g, 'Struck: dull thud — not sonorous', cx, h * 0.3, '#63758b', fs, 'center', true);
    }
  }

  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.032)) + 'px system-ui'; g.textAlign = 'left'; g.fillText('Bulb current for each trial', 16, 28, w - 32);
    var L = 56, R = w - 16, Tp = 50, B = h - 70, maxI = 0.8;
    g.font = '11px system-ui'; g.textAlign = 'right';
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (y) { var yy = B - y / maxI * (B - Tp); g.strokeStyle = '#eef1f6'; g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); g.stroke(); g.fillStyle = '#63758b'; g.fillText(String(y * 1000), L - 6, yy + 4); });
    g.strokeStyle = '#99a'; g.beginPath(); g.moveTo(L, Tp); g.lineTo(L, B); g.lineTo(R, B); g.stroke();
    g.save(); g.translate(14, (Tp + B) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#63758b'; g.fillText('Current (mA)', 0, 0); g.restore();
    var gl = B - 0.02 / maxI * (B - Tp); g.strokeStyle = '#ffc20e'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L, gl); g.lineTo(R, gl); g.stroke(); g.setLineDash([]);
    if (!trials.length) { text(g, 'Record trials to compare materials', (L + R) / 2, (Tp + B) / 2, '#63758b', 13); return; }
    var bw = (R - L) / trials.length;
    trials.forEach(function (t, i) {
      var bh = Math.min(1, t.I / maxI) * (B - Tp), x = L + i * bw + bw * 0.15;
      g.fillStyle = t.m.type === 'metal' ? '#1f74d6' : '#b5651d'; g.fillRect(x, B - bh, bw * 0.7, bh);
      g.fillStyle = '#182c46'; g.font = '11px system-ui'; g.textAlign = 'center'; g.fillText(t.key === 'Dia' ? 'C(dia)' : t.m.f, x + bw * 0.35, B + 14); g.fillText(t.glow ? 'glows' : 'dark', x + bw * 0.35, B + 28);
    });
    text(g, 'Blue = metal, brown = non-metal; dashed line = bulb starts to glow', w / 2, h - 16, '#63758b', 11);
  }

  function update() {
    var v = val(), test = $('test').value, m = v.m;
    $('xout').textContent = v.V + ' V'; $('yout').textContent = v.Lcm + ' cm';
    $('ixout').textContent = $('ix').value + ' V'; $('iyout').textContent = $('iy').value + ' cm';
    $('r1').textContent = m.type + ', ' + m.st; $('r2').textContent = m.mp + ' °C';
    $('r3').textContent = m.d + ' g/cm³'; $('r4').textContent = iText(v.I) + (v.glow ? ' (glows)' : ' (no glow)');
    $('r5').textContent = timeText(v.t); $('state').textContent = hitText(m);
    var eq = {
      circuit: 'R = ρL/A = ' + sci(m.rho) + ' × ' + f(v.Lcm / 100, 2) + ' ÷ 10⁻⁶ = ' + sci(v.R) + ' Ω  →  I = V/(R_bulb + R) = ' + v.V + '/(' + R_BULB + ' + ' + sci(v.R) + ') = ' + sci(v.I) + ' A',
      heat: 't ≈ 0.14 L²/α = 0.14 × ' + f(v.Lcm / 100, 2) + '² ÷ ' + sci(m.alpha) + ' m²/s ≈ ' + timeText(v.t),
      hammer: m.n + ' + hammer blows → ' + hitText(m),
      ring: m.n + ': ' + m.lus + '; ' + (m.son ? 'sonorous' : 'not sonorous')
    };
    $('equation').textContent = eq[test];
    $('caption').textContent = m.n + ' · ' + TESTS[test];
    var s = m.type === 'metal'
      ? '<strong>' + m.n + '</strong> is a metal. Metals are generally lustrous, malleable, ductile, sonorous and good conductors of heat and electricity.'
      : '<strong>' + m.n + '</strong> is a non-metal. Most non-metals are dull, brittle and poor conductors of heat and electricity.';
    var ex = { Hg: ' Exception: mercury is a metal that is liquid at room temperature; it is also a poor conductor of heat.', Pb: ' Exception: lead is a comparatively poor conductor of heat.', Na: ' Exception: sodium (like potassium) is soft enough to cut with a knife and has a low melting point and density.', C: ' Exception: graphite, a non-metal, conducts electricity.', Dia: ' Exception: diamond, a form of carbon, is the hardest natural substance with a very high melting point.', I: ' Exception: iodine is a non-metal that is lustrous.', Br: ' Exception: bromine is a non-metal that is liquid at room temperature.', Ag: ' Silver and copper are the best conductors of heat.', Cu: ' Silver and copper are the best conductors of heat; copper wires carry electricity at home.', Au: ' Gold and silver are the most malleable and ductile metals.', Al: ' Aluminium is light and a good conductor, so it is used for cooking utensils and power cables.' }[v.key] || '';
    $('insight').innerHTML = s + ex;
    var nsig = v.key + test + v.Lcm; if (nsig !== sig) { sig = nsig; T = 0; }
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; T += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  ['x', 'y', 'mat', 'test'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('ix').addEventListener('input', function () { $('x').value = this.value; update(); });
  $('iy').addEventListener('input', function () { $('y').value = this.value; update(); });
  $('imat').addEventListener('change', function () { $('mat').value = this.value; update(); });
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
      [i + 1, t.m.n, t.m.type, t.V, iText(t.I), t.glow ? 'Glows' : 'No glow', hitText(t.m).split(' (')[0]].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = calc($('imat').value, +$('ix').value, +$('iy').value); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var met = trials.some(function (t) { return t.m.type === 'metal'; }), gr = trials.some(function (t) { return t.key === 'C'; }), nm = trials.some(function (t) { return t.m.type === 'non-metal' && t.key !== 'C'; });
    var msg = v.m.n + ': ' + iText(v.I) + ', bulb ' + (v.glow ? 'glows.' : 'stays dark.');
    if (met && gr && nm) msg += ' Metals and graphite lit the bulb; the other non-metals did not. ' + (pick ? (pick.value === 'graphite' ? 'Your prediction was correct!' : 'Compare with your prediction: graphite is the non-metal exception.') : 'Choose a prediction to compare.');
    else msg += ' Next test ' + [met ? '' : 'a metal', gr ? '' : 'graphite', nm ? '' : 'another non-metal (e.g. sulphur)'].filter(Boolean).join(', ') + '.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
