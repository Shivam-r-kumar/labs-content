(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return SUB[d]; }); }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  var STEM = ['meth', 'eth', 'prop', 'but'];
  var DHF = [74.8, 84.7, 103.8, 125.6]; // -ΔHf of CH4..C4H10 (kJ/mol)
  var KMNO4_CAP = 6; // drops of alkaline KMnO4 used up by the alcohol sample

  // ---------- reaction set-up ----------
  var CFG = {
    combustion: { nMin: 1, nMax: 4, y: ['Oxygen supply (% of amount needed)', 40, 150, 5, 100, '%'], cond: 'Ignite with a spark' },
    oxidation: { nMin: 1, nMax: 4, y: ['Drops of 5% alkaline KMnO₄ added', 0, 12, 1, 4, ' drops'], cond: 'Warm in a hot-water bath' },
    addition: { nMin: 2, nMax: 4, y: ['Hydrogen supplied (% of amount needed)', 0, 150, 10, 100, '%'], cond: 'Nickel catalyst present' },
    substitution: { nMin: 1, nMax: 4, y: ['Cl₂ molecules per hydrocarbon molecule', 1, 4, 1, 1, ' Cl₂'], cond: 'Sunlight present' }
  };
  function alkane(n) { return 'C' + sub(n) + 'H' + sub(2 * n + 2); }
  function alkene(n) { return 'C' + sub(n) + 'H' + sub(2 * n); }
  function alcohol(n) { return n === 1 ? 'CH₃OH' : n === 2 ? 'CH₃CH₂OH' : n === 3 ? 'CH₃CH₂CH₂OH' : 'CH₃(CH₂)₃OH'; }
  function acid(n) { return n === 1 ? 'HCOOH' : n === 2 ? 'CH₃COOH' : n === 3 ? 'CH₃CH₂COOH' : 'CH₃(CH₂)₂COOH'; }
  function chloro(n, k) { var hh = 2 * n + 2 - k; return 'C' + sub(n) + (hh ? 'H' + sub(hh) : '') + 'Cl' + sub(k); }
  var CLNAME = ['chloromethane', 'dichloromethane', 'trichloromethane (chloroform)', 'tetrachloromethane'];

  function val() {
    var type = $('rx').value, c = CFG[type];
    var n = Math.min(c.nMax, Math.max(c.nMin, +$('x').value)), y = +$('y').value, on = $('cond').checked;
    var v = { type: type, n: n, y: y, on: on };
    if (type === 'combustion') {
      var need = (3 * n + 1) / 2, avail = on ? need * y / 100 : 0;
      var w = Math.min(n + 1, 2 * avail), r = Math.max(0, avail - (n + 1) / 2), co2 = 0, co = 0, soot = 0;
      if (!on) { w = 0; }
      else if (y >= 100) co2 = n;
      else if (r >= n / 2) { co2 = Math.min(n, 2 * r - n); co = n - co2; }
      else { co = 2 * r; soot = n - co; }
      v.need = need; v.co2 = co2; v.co = co; v.soot = soot; v.h2o = w;
      v.heat = on ? 393.5 * co2 + 110.5 * co + 285.8 * w - DHF[n - 1] * (w / (n + 1)) : 0;
      v.full = 393.5 * n + 285.8 * (n + 1) - DHF[n - 1];
      v.conv = on ? 1 : 0;
      v.flame = !on ? 'No flame' : y >= 100 ? 'Blue, clean flame' : soot > 0.05 ? 'Yellow, very sooty flame' : 'Yellow, smoky flame';
    } else if (type === 'oxidation') {
      v.conv = on ? Math.min(y, KMNO4_CAP) / KMNO4_CAP : 0;
      v.excess = on ? Math.max(0, y - KMNO4_CAP) : y;
      v.colour = y === 0 ? 'Colourless' : v.excess > 0 ? 'Purple colour stays' : 'Purple disappears';
    } else if (type === 'addition') {
      v.conv = on ? Math.min(1, y / 100) : 0;
    } else {
      v.k = Math.min(y, 2 * n + 2); v.conv = on ? 1 : 0;
    }
    return v;
  }

  // ---------- molecule structures ----------
  // returns atoms [{x,y,el}] and bonds [[i,j,order]] in bond-length units
  function struct(kind, n, k) {
    var at = [], bd = [];
    function add(x, y, el) { at.push({ x: x, y: y, el: el }); return at.length - 1; }
    var C = [];
    for (var i = 0; i < n; i++) { C.push(add(i, 0, 'C')); if (i) bd.push([C[i - 1], C[i], (kind === 'alkene' && i === 1) ? 2 : 1]); }
    var sites = [];
    for (i = 0; i < n; i++) {
      var s = [];
      if (i === 0) s.push([-1, 0]);
      s.push([0, -1]); s.push([0, 1]);
      if (i === n - 1) s.push([1, 0]);
      sites.push(s);
    }
    if (kind === 'alkene') { sites[0] = sites[0].filter(function (p) { return p[1] !== 1; }); sites[1] = sites[1].filter(function (p) { return p[1] !== 1; }); }
    var last = n - 1;
    if (kind === 'alcohol') {
      sites[last] = sites[last].filter(function (p) { return p[0] !== 1; });
      var o = add(last + 1, 0, 'O'); bd.push([C[last], o, 1]); bd.push([o, add(last + 1.8, 0, 'H'), 1]);
    }
    if (kind === 'acid') {
      sites[last] = sites[last].filter(function (p) { return p[0] === -1; });
      var o1 = add(last + 1, 0, 'O'); bd.push([C[last], o1, 1]); bd.push([o1, add(last + 1.8, 0, 'H'), 1]);
      var o2 = add(last, 1, 'O'); bd.push([C[last], o2, 2]);
    }
    var cl = kind === 'chloro' ? k : 0;
    for (i = 0; i < n; i++) sites[i].forEach(function (p) {
      var el = 'H';
      if (cl > 0) { el = 'Cl'; cl--; }
      var h = add(i + p[0] * (el === 'Cl' ? 0.9 : 0.8), p[1] * (el === 'Cl' ? 0.9 : 0.8), el); bd.push([C[i], h, 1]);
    });
    return { at: at, bd: bd };
  }
  var COL = { C: '#3a3f47', H: '#f4f6f9', O: '#dc143c', Cl: '#2fa84f' };
  var RAD = { C: 0.3, H: 0.2, O: 0.28, Cl: 0.32 };
  function drawMol(g, S, cx, cy, maxW, maxH, alpha) {
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    S.at.forEach(function (p) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
    var u = Math.min(maxW / (maxX - minX + 0.8), maxH / (maxY - minY + 0.8), 46);
    if (!(u > 0)) return;
    var ox = cx - (minX + maxX) / 2 * u, oy = cy - (minY + maxY) / 2 * u;
    g.globalAlpha = alpha;
    g.strokeStyle = '#7b8796'; g.lineWidth = Math.max(1.5, u * 0.07);
    S.bd.forEach(function (b) {
      var A = S.at[b[0]], B = S.at[b[1]], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * u * 0.09, ny = dx / L * u * 0.09;
      var offs = b[2] === 2 ? [-1, 1] : [0];
      offs.forEach(function (s) { g.beginPath(); g.moveTo(ox + A.x * u + s * nx, oy + A.y * u + s * ny); g.lineTo(ox + B.x * u + s * nx, oy + B.y * u + s * ny); g.stroke(); });
    });
    S.at.forEach(function (p) {
      var r = RAD[p.el] * u, x = ox + p.x * u, y = oy + p.y * u;
      g.fillStyle = COL[p.el]; g.strokeStyle = '#5d6a7a'; g.lineWidth = 1;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = p.el === 'H' ? '#182c46' : '#fff'; g.font = '700 ' + Math.max(8, r * 0.95) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(p.el, x, y + 0.5); g.textBaseline = 'alphabetic';
    });
    g.globalAlpha = 1;
  }
  function small(g, el, x, y, r) {
    g.fillStyle = COL[el]; g.strokeStyle = '#5d6a7a'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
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
  function bgFill(g, w, h) { var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h); }

  var t = 0, shown = 0, last = 0, parts = [];
  function rand(s) { var x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); }

  function flame(g, x, y, s, v, tt) {
    if (!v.on) { text(g, 'Not lit', x, y - s * 0.4, '#63758b', 12, 'center', true); return; }
    var yellow = v.y >= 100 ? 0 : Math.min(1, (100 - v.y) / 45 + 0.35);
    var hgt = s * (1 + 0.6 * yellow) * (1 + 0.06 * Math.sin(tt * 14)), wid = s * 0.34;
    var grd = g.createLinearGradient(0, y - hgt, 0, y);
    if (yellow > 0) { grd.addColorStop(0, 'rgba(255,170,30,0)'); grd.addColorStop(0.3, 'rgba(255,190,40,.95)'); grd.addColorStop(1, 'rgba(255,120,20,.95)'); }
    else { grd.addColorStop(0, 'rgba(80,140,255,0)'); grd.addColorStop(0.4, 'rgba(60,120,255,.85)'); grd.addColorStop(1, 'rgba(30,80,220,.95)'); }
    g.fillStyle = grd; g.beginPath(); g.moveTo(x - wid, y); g.quadraticCurveTo(x - wid * 1.1, y - hgt * 0.5, x + Math.sin(tt * 9) * wid * 0.2, y - hgt); g.quadraticCurveTo(x + wid * 1.1, y - hgt * 0.5, x + wid, y); g.fill();
    g.fillStyle = yellow > 0 ? 'rgba(255,240,150,.9)' : 'rgba(170,210,255,.9)'; g.beginPath(); g.ellipse(x, y - hgt * 0.15, wid * 0.4, hgt * 0.18, 0, 0, Math.PI * 2); g.fill();
    var nS = Math.round((v.soot + v.co * 0.4) * 10);
    for (var i = 0; i < nS; i++) {
      var q = (tt * 0.35 + rand(i + 1)) % 1;
      g.fillStyle = 'rgba(40,40,40,' + (0.7 * (1 - q)) + ')'; g.beginPath(); g.arc(x + (rand(i + 7) - 0.5) * wid * 2 + Math.sin(q * 6 + i) * 6, y - hgt - q * s * 1.3, 2 + 3 * q, 0, Math.PI * 2); g.fill();
    }
  }

  function scene(g, v, x0, y0, w, h, tt) {
    var cx = x0 + w / 2, base = y0 + h - 14, s = Math.min(h * 0.45, w * 0.18, 90);
    g.fillStyle = '#c9d3df';
    if (v.type === 'combustion') {
      g.fillRect(cx - 10, base - s * 0.5, 20, s * 0.5); g.fillRect(cx - 34, base - 6, 68, 8);
      flame(g, cx, base - s * 0.5, s, v, tt);
      text(g, 'Burner: ' + STEM[v.n - 1] + 'ane + air', cx + s * 0.9, base - 6, '#182c46', 12, 'left', true);
    } else if (v.type === 'oxidation') {
      var tw = Math.max(14, s * 0.32), th = s * 1.3, tx = cx - tw / 2, ty = base - th;
      if (v.on) { g.fillStyle = 'rgba(31,116,214,.12)'; g.fillRect(cx - s, base - th * 0.55, 2 * s, th * 0.55); text(g, 'Hot-water bath', cx - s + 4, base - th * 0.55 - 4, '#1f74d6', 11, 'left', true); }
      var purple = v.y === 0 ? 0 : v.excess > 0 ? Math.min(0.85, 0.35 + v.excess * 0.1) : (v.on ? 0.04 : Math.min(0.85, 0.2 + v.y * 0.1));
      g.fillStyle = 'rgba(128,30,140,' + purple + ')'; g.fillRect(tx, ty + th * 0.4, tw, th * 0.6);
      g.strokeStyle = '#7b8796'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, base); g.lineTo(tx + tw, base); g.lineTo(tx + tw, ty); g.stroke();
      if (!reduce && v.y > 0) { var q = (tt * 0.8) % 1; g.fillStyle = 'rgba(128,30,140,.85)'; g.beginPath(); g.arc(cx, ty - 22 + q * (th * 0.4 + 22), 3.5, 0, Math.PI * 2); g.fill(); }
      text(g, STEM[v.n - 1] + 'anol + KMnO₄: ' + v.colour, cx + tw, ty + 12, '#182c46', 12, 'left', true);
    } else if (v.type === 'addition') {
      var vw = s * 1.6, vh = s * 1.1, vx = cx - vw / 2, vy = base - vh;
      g.strokeStyle = '#7b8796'; g.lineWidth = 2; g.strokeRect(vx, vy, vw, vh);
      if (v.on) { for (var i = 0; i < 6; i++) small(g, 'C', vx + vw * (0.15 + i * 0.14), base - 7, 5); text(g, 'Ni catalyst', vx + vw / 2, base + 12, '#3a3f47', 11, 'center', true); }
      var nb = Math.round(v.y / 15);
      for (i = 0; i < nb; i++) { var qq = (tt * 0.5 + rand(i + 3)) % 1; small(g, 'H', vx + vw * rand(i + 11), base - 4 - qq * (vh - 10), 4); }
      text(g, 'H₂ gas + ' + STEM[v.n - 1] + 'ene (unsaturated)', vx + vw + 8, vy + 14, '#182c46', 12, 'left', true);
      text(g, Math.round(v.conv * 100) + '% saturated', vx + vw + 8, vy + 32, '#dc143c', 12, 'left', true);
    } else {
      var fr = s * 0.65;
      var grn = v.on ? Math.max(0, 0.05) : 0.45;
      g.fillStyle = 'rgba(170,200,40,' + grn + ')'; g.beginPath(); g.arc(cx, base - fr, fr, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#7b8796'; g.lineWidth = 2; g.beginPath(); g.arc(cx, base - fr, fr, 0, Math.PI * 2); g.stroke();
      if (v.on) {
        var sx = cx - fr * 2.4, sy = base - fr * 1.9; g.fillStyle = '#ffc20e'; g.beginPath(); g.arc(sx, sy, 12, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#ffc20e'; g.lineWidth = 2;
        for (i = 0; i < 8; i++) { var an = i * Math.PI / 4 + tt * 0.5; g.beginPath(); g.moveTo(sx + Math.cos(an) * 16, sy + Math.sin(an) * 16); g.lineTo(sx + Math.cos(an) * 22, sy + Math.sin(an) * 22); g.stroke(); }
      }
      text(g, v.on ? 'Sunlight: Cl₂ colour fades, HCl forms' : 'Dark: greenish-yellow Cl₂, no reaction', cx + fr + 8, base - fr, '#182c46', 12, 'left', true);
    }
  }

  function reactantProduct(v) {
    var n = v.n;
    if (v.type === 'combustion') return [struct('alkane', n), null, STEM[n - 1] + 'ane ' + alkane(n), 'CO₂ + H₂O'];
    if (v.type === 'oxidation') return [struct('alcohol', n), struct('acid', n), STEM[n - 1] + 'anol', STEM[n - 1] + 'anoic acid'];
    if (v.type === 'addition') return [struct('alkene', n), struct('alkane', n), STEM[n - 1] + 'ene ' + alkene(n), STEM[n - 1] + 'ane ' + alkane(n)];
    return [struct('alkane', n), struct('chloro', n, v.k), STEM[n - 1] + 'ane ' + alkane(n), n === 1 ? CLNAME[v.k - 1] : chloro(n, v.k)];
  }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); bgFill(g, w, h);
    var title = { combustion: 'Combustion', oxidation: 'Oxidation of an alcohol', addition: 'Addition (hydrogenation)', substitution: 'Substitution (chlorination)' }[v.type];
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(title, 16, 28, w - 32);
    var RP = reactantProduct(v), top = 110, mh = Math.max(60, h * 0.5 - top + 30), half = w / 2;
    var p = shown;
    drawMol(g, RP[0], half / 2, top + mh / 2, half - 50, mh, 1 - 0.6 * p);
    text(g, 'Reactant: ' + RP[2], half / 2, top + mh + 18, '#182c46', 12, 'center', true);
    // arrow with condition
    g.strokeStyle = v.on ? '#dc143c' : '#c9d3df'; g.lineWidth = 3; g.beginPath(); g.moveTo(half - 22, top + mh / 2); g.lineTo(half + 22, top + mh / 2); g.stroke();
    g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(half + 28, top + mh / 2); g.lineTo(half + 18, top + mh / 2 - 7); g.lineTo(half + 18, top + mh / 2 + 7); g.fill();
    if (!v.on) text(g, 'no reaction', half, top + mh / 2 - 12, '#63758b', 11, 'center', true);
    if (v.type === 'combustion') {
      var cx = half + half / 2, cy = top + mh / 2, rr = Math.min(12, half / 18);
      g.globalAlpha = 0.25 + 0.75 * p;
      var kinds = [['CO₂', v.co2], ['CO', v.co], ['C (soot)', v.soot], ['H₂O', v.h2o]].filter(function (q) { return q[1] > 0.005; });
      kinds.forEach(function (q, i) {
        var yy = cy - (kinds.length - 1) * 16 + i * 32, xx = cx - half * 0.22;
        if (q[0] === 'CO₂') { small(g, 'O', xx - rr * 1.6, yy, rr * 0.9); small(g, 'C', xx, yy, rr); small(g, 'O', xx + rr * 1.6, yy, rr * 0.9); }
        else if (q[0] === 'CO') { small(g, 'C', xx - rr * 0.8, yy, rr); small(g, 'O', xx + rr * 0.8, yy, rr * 0.9); }
        else if (q[0] === 'H₂O') { small(g, 'O', xx, yy, rr); small(g, 'H', xx - rr * 1.2, yy + rr * 0.8, rr * 0.6); small(g, 'H', xx + rr * 1.2, yy + rr * 0.8, rr * 0.6); }
        else { g.fillStyle = '#222'; g.beginPath(); g.arc(xx, yy, rr * 0.8, 0, Math.PI * 2); g.fill(); }
        text(g, f(q[1], 2) + ' mol ' + q[0], xx + rr * 3, yy + 4, '#182c46', 12, 'left', true);
      });
      g.globalAlpha = 1;
      if (!kinds.length) text(g, '—', cx, cy, '#63758b', 14, 'center', true);
    } else {
      drawMol(g, RP[1], half + half / 2, top + mh / 2, half - 50, mh, 0.15 + 0.85 * p);
    }
    text(g, 'Product: ' + RP[3], half + half / 2, top + mh + 18, '#182c46', 12, 'center', true);
    // progress bar
    var by = top + mh + 32;
    g.fillStyle = '#e4ebf3'; g.fillRect(16, by, w - 32, 8); g.fillStyle = '#dc143c'; g.fillRect(16, by, (w - 32) * p, 8);
    // legend
    var lx = 16; ['C', 'H', 'O', 'Cl'].forEach(function (el) { small(g, el, lx + 6, 48, 6); text(g, el, lx + 16, 52, '#182c46', 11, 'left', true); lx += 40; });
    scene(g, v, 0, by + 14, w, h - by - 14, t);
  }

  // ---------- investigation: combustion only ----------
  function inv() {
    var n = +$('ix').value, y = +$('iy').value;
    var need = (3 * n + 1) / 2, avail = need * y / 100, w2 = Math.min(n + 1, 2 * avail), r = Math.max(0, avail - (n + 1) / 2), co2 = 0, co = 0, soot = 0;
    if (y >= 100) co2 = n; else if (r >= n / 2) { co2 = Math.min(n, 2 * r - n); co = n - co2; } else { co = 2 * r; soot = n - co; }
    return { n: n, y: y, co2: co2, co: co, soot: soot, h2o: w2, heat: 393.5 * co2 + 110.5 * co + 285.8 * w2 - DHF[n - 1] * (w2 / (n + 1)),
      flame: y >= 100 ? 'Blue, clean' : soot > 0.05 ? 'Yellow, very sooty' : 'Yellow, smoky', on: true };
  }
  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h, v = inv();
    g.clearRect(0, 0, w, h); bgFill(g, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Heat released per mole of fuel vs oxygen supply', 16, 28, w - 32);
    var L = 62, R = w - 22, T = 60, B = h * 0.62, ymax = 3000;
    var X = function (pc) { return L + (pc - 40) / 110 * (R - L); }, Y = function (q) { return B - q / ymax * (B - T); };
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    for (var c = 0; c <= ymax; c += 500) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); g.stroke(); g.textAlign = 'right'; g.fillText(c, L - 6, Y(c) + 4); }
    for (var pc = 40; pc <= 150; pc += 20) { g.textAlign = 'center'; g.fillText(pc + '%', X(pc), B + 16); }
    g.strokeStyle = '#13875b'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(100), T); g.lineTo(X(100), B); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#13875b'; g.textAlign = 'left'; g.fillText('enough O₂', X(100) + 4, T + 10);
    g.fillStyle = '#182c46'; g.font = '600 12px system-ui'; g.textAlign = 'center'; g.fillText('Oxygen supply (% of amount needed)', (L + R) / 2, B + 34);
    g.save(); g.translate(16, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillText('Heat (kJ/mol fuel)', 0, 0); g.restore();
    var cols = ['#1f74d6', '#dc143c', '#8454bb', '#e6a514'];
    trials.forEach(function (tr, i) {
      g.fillStyle = cols[tr.n - 1]; g.beginPath(); g.arc(X(tr.y), Y(tr.heat), 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#002147'; g.textAlign = 'center'; g.font = '700 11px system-ui'; g.fillText(String(i + 1), X(tr.y), Y(tr.heat) - 10);
    });
    g.strokeStyle = '#002147'; g.lineWidth = 2; g.beginPath(); g.arc(X(v.y), Y(v.heat), 8, 0, Math.PI * 2); g.stroke();
    var lx = L; for (var k = 0; k < 4; k++) { g.fillStyle = cols[k]; g.beginPath(); g.arc(lx, 46, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#182c46'; g.textAlign = 'left'; g.font = '11px system-ui'; g.fillText(STEM[k] + 'ane', lx + 8, 50); lx += 70; }
    flame(g, w / 2, h - 16, Math.min(70, (h - B - 50) * 0.55), v, t);
  }

  // ---------- UI ----------
  var lastType = '';
  function syncControls() {
    var type = $('rx').value, c = CFG[type];
    if (type !== lastType) {
      lastType = type;
      var x = $('x'); x.min = c.nMin; x.max = c.nMax; if (+x.value < c.nMin) x.value = c.nMin; if (+x.value > c.nMax) x.value = c.nMax;
      var y = $('y'); y.min = c.y[1]; y.max = c.y[2]; y.step = c.y[3]; y.value = c.y[4];
      $('ylabel').textContent = c.y[0]; $('condlabel').textContent = c.cond;
      shown = 0;
    }
  }
  function update() {
    syncControls();
    var v = val(), n = v.n, c = CFG[v.type];
    $('xout').textContent = n + ' C (' + STEM[n - 1] + '-)';
    $('yout').textContent = v.y + c.y[5];
    $('ixout').textContent = $('ix').value + ' C (' + STEM[+$('ix').value - 1] + 'ane)'; $('iyout').textContent = $('iy').value + '%';
    var eq, r = [], ins, state, cap;
    if (v.type === 'combustion') {
      var nO = v.need % 1 ? v.need * 2 : v.need, mult = v.need % 1 ? 2 : 1;
      eq = v.y >= 100 ? (mult === 2 ? '2' : '') + alkane(n) + ' + ' + nO + ' O₂ → ' + (n * mult) + ' CO₂ + ' + ((n + 1) * mult) + ' H₂O + heat and light'
        : alkane(n) + ' + ' + f(v.need * v.y / 100, 2) + ' O₂ → ' + [v.co2 > 0.005 ? f(v.co2, 2) + ' CO₂' : '', v.co > 0.005 ? f(v.co, 2) + ' CO' : '', v.soot > 0.005 ? f(v.soot, 2) + ' C' : '', f(v.h2o, 2) + ' H₂O'].filter(Boolean).join(' + ');
      if (!v.on) eq = alkane(n) + ' + O₂ → no reaction until ignited';
      r = [['O₂ needed per mol fuel', f(v.need, 1) + ' mol'], ['CO₂ formed', f(v.co2, 2) + ' mol'], ['CO + soot formed', f(v.co + v.soot, 2) + ' mol'], ['Heat released', Math.round(v.heat) + ' kJ/mol']];
      state = v.flame;
      cap = v.on ? Math.round(v.heat / v.full * 100) + '% of the maximum heat (' + Math.round(v.full) + ' kJ/mol)' : 'Fuel needs a spark to start burning';
      ins = !v.on ? 'Hydrocarbons do not burn until ignited, even with plenty of oxygen.' : v.y >= 100
        ? 'With enough oxygen, <strong>saturated hydrocarbons burn with a clean blue flame</strong>, giving only CO₂, H₂O, heat and light. This is why they are used as fuels (LPG, CNG). Longer chains need more O₂: ' + alkane(n) + ' needs ' + f(v.need, 1) + ' mol O₂ per mol.'
        : 'Oxygen is short, so combustion is <strong>incomplete</strong>: a <strong>yellow sooty flame</strong> forms, with poisonous CO' + (v.soot > 0.005 ? ' and unburnt carbon (soot)' : '') + ', and less heat is released. Unsaturated hydrocarbons (high C:H) usually burn like this — the air holes of a gas stove are opened to stop it.';
    } else if (v.type === 'oxidation') {
      eq = alcohol(n) + (v.on && v.y > 0 ? ' —(alkaline KMnO₄ + heat)→ ' + acid(n) : ' + KMnO₄ → no change (warm it)');
      r = [['Alcohol oxidised', Math.round(v.conv * 100) + '%'], ['KMnO₄ used up', (v.on ? Math.min(v.y, KMNO4_CAP) : 0) + ' drops'], ['Excess KMnO₄', v.excess + ' drops'], ['Product', STEM[n - 1] + 'anoic acid']];
      state = v.colour;
      cap = 'Oxidising agents add oxygen: –CH₂OH becomes –COOH';
      ins = !v.on ? 'Without warming, the reaction is too slow to see. Turn on the hot-water bath.' : v.excess > 0
        ? 'All the alcohol is used up, so the <strong>extra KMnO₄ stays purple</strong>. This is the NCERT activity: purple colour disappears at first, then persists once the alcohol is fully oxidised to <strong>' + STEM[n - 1] + 'anoic acid</strong>.'
        : v.y === 0 ? 'Add drops of alkaline potassium permanganate (an <strong>oxidising agent</strong>) to the warm alcohol.' : 'Each drop is <strong>decolourised</strong> because KMnO₄ gives oxygen to the alcohol and is used up. Acidified potassium dichromate works the same way.';
    } else if (v.type === 'addition') {
      eq = alkene(n) + ' + ' + (v.on ? f(Math.min(1, v.y / 100), 2) + ' H₂ —(Ni catalyst)→ ' + f(v.conv, 2) + ' ' + alkane(n) : 'H₂ → no reaction without a catalyst');
      r = [['C=C double bonds left', Math.round((1 - v.conv) * 100) + '%'], ['Product formed', f(v.conv, 2) + ' mol ' + alkane(n)], ['Bromine water test', v.conv < 1 ? 'Decolourised (unsaturated)' : 'Stays orange (saturated)'], ['Hydrogen added', f(v.on ? Math.min(1, v.y / 100) * 2 : 0, 2) + ' H atoms/molecule']];
      state = v.conv >= 1 ? 'Fully saturated' : v.conv > 0 ? 'Partly saturated' : 'Unsaturated';
      cap = 'Two H atoms add across the C=C double bond';
      ins = !v.on ? 'Hydrogen alone does not react with the alkene. A <strong>catalyst such as nickel</strong> is needed — it speeds up the reaction without being used up.'
        : 'Unsaturated hydrocarbons <strong>add hydrogen</strong> in the presence of nickel/palladium to give saturated hydrocarbons. This is how <strong>vegetable oils (unsaturated) are hydrogenated</strong> into vanaspati ghee. Animal fats are saturated and are less healthy than unsaturated oils.' + (v.y > 100 ? ' Extra H₂ stays unused: one H₂ per double bond.' : '');
    } else {
      var hcl = v.on ? v.k : 0;
      eq = v.on ? alkane(n) + ' + ' + (v.k > 1 ? v.k + ' ' : '') + 'Cl₂ —(sunlight)→ ' + chloro(n, v.k) + ' + ' + (v.k > 1 ? v.k + ' ' : '') + 'HCl' : alkane(n) + ' + Cl₂ → no reaction in the dark';
      r = [['H atoms replaced by Cl', String(hcl)], ['HCl formed', hcl + ' mol'], ['Product', v.on ? chloro(n, v.k) : '—'], ['H atoms left', String(2 * n + 2 - hcl)]];
      state = v.on ? 'Cl₂ colour fades' : 'No reaction (dark)';
      cap = 'One H atom is replaced per Cl₂ molecule';
      ins = !v.on ? 'Saturated hydrocarbons are fairly unreactive and do not react with chlorine in the dark.'
        : 'In <strong>sunlight</strong>, chlorine <strong>replaces hydrogen atoms one at a time</strong> (substitution) — each Cl₂ takes out one H as HCl. Saturated hydrocarbons cannot add atoms because they have no double bond, so they substitute instead.' + (n === 1 ? ' With ' + v.k + ' Cl₂ the main product is ' + CLNAME[v.k - 1] + '.' : '');
    }
    $('equation').textContent = eq;
    for (var i = 0; i < 4; i++) { $('l' + (i + 1)).textContent = r[i][0]; $('r' + (i + 1)).textContent = r[i][1]; }
    $('state').textContent = state; $('caption').textContent = cap; $('insight').innerHTML = ins;
    if (reduce) { shown = v.conv; drawModel(v); }
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    var v = val();
    shown += Math.sign(v.conv - shown) * Math.min(Math.abs(v.conv - shown), dt * 0.6);
    if (!$('explore').hidden) drawModel(v); else drawInvestigation();
    requestAnimationFrame(frame);
  }

  ['rx', 'x', 'y', 'cond'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['ix', 'iy'].forEach(function (id) { $(id).addEventListener('input', update); });
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (q) { q.setAttribute('aria-selected', q === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update();
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (q, i) {
      var tr = body.insertRow();
      [i + 1, STEM[q.n - 1] + 'ane', q.y + '%', q.flame, f(q.co2, 2), f(q.co + q.soot, 2), Math.round(q.heat)].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = inv(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var good = trials.filter(function (q) { return q.y >= 100; }).pop(), bad = trials.filter(function (q) { return q.y < 100; }).pop();
    var msg = 'Trial recorded: ' + v.flame + ' flame, ' + Math.round(v.heat) + ' kJ/mol.';
    if (good && bad) {
      msg = 'With ' + good.y + '% O₂: ' + good.flame.toLowerCase() + ', ' + Math.round(good.heat) + ' kJ/mol. With ' + bad.y + '% O₂: ' + bad.flame.toLowerCase() + ', CO + soot ' + f(bad.co + bad.soot, 2) + ' mol, ' + Math.round(bad.heat) + ' kJ/mol. ' +
        (pick ? (pick.value === 'sooty' ? 'Your prediction was correct: too little O₂ gives incomplete, sooty combustion and less heat.' : 'Check your prediction: shortage of O₂ makes a yellow sooty flame and less heat.') : 'Now choose a prediction to compare.');
    } else if (!pick) msg += ' Choose a prediction too.';
    else msg += ' Record one trial at ≥100% and one below 100% oxygen.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
