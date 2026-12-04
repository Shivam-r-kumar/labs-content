(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VM = 22.4; // L/mol of gas at STP

  // Reactivity series (most reactive first). M = molar mass g/mol, v = valency in salts/acid.
  var METALS = [
    { s: 'K', n: 'Potassium', M: 39, v: 1, col: '#c9ced6' },
    { s: 'Na', n: 'Sodium', M: 23, v: 1, col: '#d3d7de' },
    { s: 'Ca', n: 'Calcium', M: 40, v: 2, col: '#e2e2da' },
    { s: 'Mg', n: 'Magnesium', M: 24, v: 2, col: '#d8dde4' },
    { s: 'Al', n: 'Aluminium', M: 27, v: 3, col: '#cfd6df' },
    { s: 'Zn', n: 'Zinc', M: 65, v: 2, col: '#b8c3cf' },
    { s: 'Fe', n: 'Iron', M: 56, v: 2, col: '#8f949b' },
    { s: 'Pb', n: 'Lead', M: 207, v: 2, col: '#7d8794' },
    { s: 'Cu', n: 'Copper', M: 63.5, v: 2, col: '#c46a3a' },
    { s: 'Ag', n: 'Silver', M: 108, v: 1, col: '#e6e8ec' },
    { s: 'Au', n: 'Gold', M: 197, v: 3, col: '#e5b53a' }
  ];
  var BY = {}; METALS.forEach(function (m, i) { m.rank = i; BY[m.s] = m; });
  // H sits between Pb and Cu in the series
  var H_RANK = 7.5;

  // Reaction with oxygen: eq, O atoms per metal atom (for oxide mass), vigour 0-5, observation, product
  var OX = {
    K: ['4K + O₂ → 2K₂O', 0.5, 5, 'Catches fire at once in air (kept under kerosene)', 'K₂O (basic oxide)'],
    Na: ['4Na + O₂ → 2Na₂O', 0.5, 5, 'Catches fire in air (kept under kerosene)', 'Na₂O (basic oxide)'],
    Ca: ['2Ca + O₂ → 2CaO', 1, 4, 'Burns with a brick-red flame', 'CaO (basic oxide)'],
    Mg: ['2Mg + O₂ → 2MgO', 1, 4, 'Burns with a dazzling white flame; white ash', 'MgO (basic oxide)'],
    Al: ['4Al + 3O₂ → 2Al₂O₃', 1.5, 2, 'Surface quickly covered by a protective oxide layer', 'Al₂O₃ (amphoteric oxide)'],
    Zn: ['2Zn + O₂ → 2ZnO', 1, 2, 'Burns on strong heating; ZnO yellow when hot, white when cold', 'ZnO (amphoteric oxide)'],
    Fe: ['3Fe + 2O₂ → Fe₃O₄', 4 / 3, 2, 'Iron filings sprinkled in a flame burn with sparks', 'Fe₃O₄ (black oxide)'],
    Pb: ['2Pb + O₂ → 2PbO', 1, 1, 'Does not burn; forms an oxide layer on heating', 'PbO'],
    Cu: ['2Cu + O₂ → 2CuO', 1, 1, 'Does not burn; surface turns black on heating', 'CuO (black copper(II) oxide)'],
    Ag: null, Au: null
  };
  // Water: least severe condition needed, eq, H2 per metal atom, vigour, observation
  var WCOND = { cold: 0, hot: 1, steam: 2 };
  var WA = {
    K: [0, '2K + 2H₂O → 2KOH + H₂', 0.5, 5, 'Reacts violently with cold water; H₂ catches fire (lilac flame)', 'KOH + H₂'],
    Na: [0, '2Na + 2H₂O → 2NaOH + H₂', 0.5, 5, 'Darts about on cold water; heat may ignite H₂', 'NaOH + H₂'],
    Ca: [0, 'Ca + 2H₂O → Ca(OH)₂ + H₂', 1, 3, 'Less violent; bubbles of H₂ stick to it, so calcium floats', 'Ca(OH)₂ + H₂'],
    Mg: [1, 'Mg + 2H₂O → Mg(OH)₂ + H₂', 1, 2, 'No reaction in cold water; in hot water it floats as H₂ bubbles stick to it', 'Mg(OH)₂ + H₂'],
    Al: [2, '2Al + 3H₂O → Al₂O₃ + 3H₂', 1.5, 2, 'Reacts only with steam, forming an oxide and H₂', 'Al₂O₃ + H₂'],
    Zn: [2, 'Zn + H₂O → ZnO + H₂', 1, 2, 'Reacts only with steam, forming an oxide and H₂', 'ZnO + H₂'],
    Fe: [2, '3Fe + 4H₂O → Fe₃O₄ + 4H₂', 4 / 3, 1, 'Reacts only with steam, forming black Fe₃O₄ and H₂', 'Fe₃O₄ + H₂']
  };
  var ACID = {
    K: ['2K + 2HCl → 2KCl + H₂', 5, 'Explosive — never done in a school lab', 'KCl + H₂'],
    Na: ['2Na + 2HCl → 2NaCl + H₂', 5, 'Explosive — never done in a school lab', 'NaCl + H₂'],
    Ca: ['Ca + 2HCl → CaCl₂ + H₂', 4, 'Very vigorous fizzing; tube gets hot', 'CaCl₂ + H₂'],
    Mg: ['Mg + 2HCl → MgCl₂ + H₂', 4, 'Vigorous fizzing; tube warms up', 'MgCl₂ + H₂'],
    Al: ['2Al + 6HCl → 2AlCl₃ + 3H₂', 3, 'Slow at first (oxide layer), then brisk bubbling', 'AlCl₃ + H₂'],
    Zn: ['Zn + 2HCl → ZnCl₂ + H₂', 3, 'Steady bubbling; gas burns with a pop', 'ZnCl₂ + H₂'],
    Fe: ['Fe + 2HCl → FeCl₂ + H₂', 2, 'Slow bubbling; solution turns pale green', 'FeCl₂ + H₂'],
    Pb: ['Pb + 2HCl → PbCl₂ + H₂', 1, 'Very slow; few bubbles', 'PbCl₂ + H₂']
  };
  var SALT = {
    CuSO4: { m: 'Cu', f: 'CuSO₄', an: 'SO4', col: [70, 130, 220], name: 'copper sulphate' },
    FeSO4: { m: 'Fe', f: 'FeSO₄', an: 'SO4', col: [170, 215, 160], name: 'iron(II) sulphate' },
    ZnSO4: { m: 'Zn', f: 'ZnSO₄', an: 'SO4', col: [232, 240, 248], name: 'zinc sulphate' },
    AgNO3: { m: 'Ag', f: 'AgNO₃', an: 'NO3', col: [232, 240, 248], name: 'silver nitrate' }
  };
  var SUB = { 2: '₂', 3: '₃', 4: '₄' };
  function saltOf(s, v, an) { // formula of metal s (valency v) with anion
    if (an === 'SO4') return v === 1 ? s + '₂SO₄' : v === 2 ? s + 'SO₄' : s + '₂(SO₄)₃';
    return v === 1 ? s + 'NO₃' : s + '(NO₃)' + SUB[v];
  }
  function coef(n) { return n === 1 ? '' : String(n); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  // --- displacement model ---
  function displace(ms, key) {
    var m = BY[ms], S = SALT[key], N = BY[S.m];
    if (ms === S.m) return { ok: false, eq: 'No change: ' + ms + ' in its own salt solution', obs: 'Nothing happens', why: 'same' };
    if (m.rank <= 2) return { ok: false, eq: (m.v === 1 ? '2' + ms + ' + 2H₂O → 2' + ms + 'OH + H₂' : ms + ' + 2H₂O → ' + ms + '(OH)₂ + H₂') + ' (reacts with the water first)', obs: 'Reacts with the water, giving H₂ and a hydroxide precipitate — not a simple displacement', why: 'water', ratio: 0 };
    if (m.rank > N.rank) return { ok: false, eq: ms + ' + ' + S.f + ' → no reaction', obs: 'No change: ' + ms + ' is less reactive than ' + S.m, why: 'less' };
    // electrons: a·v_M = b·v_N
    var l = m.v * N.v / gcd(m.v, N.v), a = l / m.v, b = l / N.v; // a M atoms, b N atoms
    var aSalt = (S.an === 'SO4' && N.v === 1) ? b / 2 : b; // AgNO3 per formula has 1 Ag
    var prodSalt = saltOf(ms, m.v, S.an), prodCount = (S.an === 'SO4' && m.v === 3) ? a / 2 : a;
    var eq = coef(a) + ms + ' + ' + coef(aSalt) + S.f + ' → ' + coef(prodCount) + prodSalt + ' + ' + coef(b) + S.m;
    var obs = { Cu: 'Blue colour fades; reddish-brown copper coats the metal', Fe: 'Pale green colour fades; grey iron deposits', Zn: 'Grey zinc deposits on the metal', Ag: 'Shiny grey-white silver crystals grow on the metal' }[S.m];
    if (ms === 'Cu' && S.m === 'Ag') obs = 'Solution turns blue; silver crystals grow on the copper';
    if (ms === 'Fe' && S.m === 'Cu') obs = 'Blue solution turns pale green; reddish-brown copper coats the iron';
    return { ok: true, eq: eq, obs: obs, ratio: b / a, N: N, prod: prodSalt + ' + ' + S.m };
  }

  function fill(sel) { METALS.forEach(function (m) { var o = document.createElement('option'); o.value = m.s; o.textContent = m.n + ' (' + m.s + ')'; sel.appendChild(o); }); }
  fill($('metal')); fill($('ix')); $('metal').value = 'Mg'; $('ix').value = 'Zn';

  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  var VIG = ['None', 'Very slow', 'Slow', 'Moderate', 'Vigorous', 'Violent'];

  function val() {
    var ms = $('metal').value, r = $('reagent').value, wc = $('wc').value, mass = +$('x').value, m = BY[ms];
    var n = mass / m.M, o = { m: m, ms: ms, r: r, wc: wc, mass: mass, n: n, ok: false, vig: 0, gas: 0, gasName: '', eq: '', obs: '', prod: '—', extra: '' };
    if (r === 'o2') {
      var d = OX[ms];
      if (d) { o.ok = true; o.eq = d[0]; o.vig = d[2]; o.obs = d[3]; o.prod = d[4]; o.prodMass = mass + n * d[1] * 16; o.gas = n * d[1] / 2 * VM * 1000; o.gasName = 'O₂ used'; }
      else { o.eq = ms + ' + O₂ → no reaction'; o.obs = ms === 'Au' ? 'Stays shiny even on strong heating' : 'Does not react with oxygen even at high temperature'; }
    } else if (r === 'water') {
      var w = WA[ms];
      if (w && WCOND[wc] >= w[0]) { o.ok = true; o.eq = w[1]; o.gas = n * w[2] * VM * 1000; o.gasName = 'H₂ released'; o.vig = Math.min(5, w[3] + (WCOND[wc] - w[0] > 0 && w[3] < 4 ? 1 : 0)); o.obs = w[4]; o.prod = w[5]; }
      else if (w) { o.eq = ms + ' + H₂O (' + wc + ') → no reaction'; o.obs = 'No reaction with ' + wc + ' water — needs ' + ['cold water', 'hot water', 'steam'][w[0]]; }
      else { o.eq = ms + ' + H₂O → no reaction'; o.obs = 'Does not react with water at all, even steam'; }
    } else if (r === 'acid') {
      var c = ACID[ms];
      if (c) { o.ok = true; o.eq = c[0]; o.vig = c[1]; o.obs = c[2]; o.prod = c[3]; o.gas = n * m.v / 2 * VM * 1000; o.gasName = 'H₂ released'; }
      else { o.eq = ms + ' + HCl → no reaction'; o.obs = 'No bubbles: ' + ms + ' is below hydrogen in the series'; }
    } else {
      var D = displace(ms, r); o.eq = D.eq; o.obs = D.obs;
      if (D.ok) { o.ok = true; o.vig = Math.max(1, Math.min(4, Math.round((D.N.rank - m.rank) / 1.5))); o.prod = D.prod; o.dep = n * D.ratio * D.N.M; o.gasName = S2(r) + ' deposited'; }
      else if (D.why === 'water') { o.ok = true; o.vig = 5; o.prod = 'Hydroxide + H₂'; o.gas = n * m.v / 2 * VM * 1000; o.gasName = 'H₂ released'; }
    }
    return o;
  }
  function S2(r) { return SALT[r].m; }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold, maxW) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y, maxW); g.fillStyle = col; g.fillText(s, x, y, maxW);
  }
  function bg(g, w, h) { var b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#fff'); b.addColorStop(1, '#eef3f9'); g.fillStyle = b; g.fillRect(0, 0, w, h); }

  // reactivity series column
  function series(g, x, y0, y1, wcol, hl, marks) {
    var n = METALS.length + 1, step = (y1 - y0) / n, fs = Math.max(10, Math.min(13, step * 0.5)), i = 0;
    text(g, 'Reactivity series', x + wcol / 2, y0 - 8, '#002147', fs, 'center', true);
    var list = METALS.slice(0, 8).concat([{ s: 'H', n: 'Hydrogen', h: 1 }]).concat(METALS.slice(8));
    list.forEach(function (m) {
      var y = y0 + i * step, on = hl.indexOf(m.s) >= 0;
      g.fillStyle = m.h ? '#fff7d6' : on ? '#dc143c' : '#f7f9fc'; g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
      g.beginPath(); if (g.roundRect) g.roundRect(x, y + 1, wcol, step - 2, 6); else g.rect(x, y + 1, wcol, step - 2); g.fill(); g.stroke();
      g.fillStyle = on ? '#fff' : m.h ? '#8a6a00' : '#182c46'; g.font = '700 ' + fs + 'px system-ui'; g.textAlign = 'center';
      g.fillText(m.h ? '(H)' : m.s, x + wcol / 2, y + step / 2 + fs / 3);
      if (marks && marks[m.s]) { g.fillStyle = marks[m.s]; g.beginPath(); g.arc(x + wcol + 9, y + step / 2, 4.5, 0, 7); g.fill(); }
      i++;
    });
    g.fillStyle = '#63758b'; g.font = '11px system-ui'; g.textAlign = 'center';
    g.fillText('↑ more reactive', x + wcol / 2, y1 + 14);
  }

  var prog = 0, last = 0, bubbles = [], key = '';
  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); bg(g, w, h);
    var fs = Math.max(11, Math.min(14, w * 0.024));
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    var title = { o2: 'Heating in air (oxygen)', water: 'Reaction with water', acid: 'Reaction with dilute HCl' }[v.r] || 'Displacement from ' + SALT[v.r].f + ' solution';
    g.fillText(v.m.n + ': ' + title, 16, 28, w - 32);
    var colW = Math.max(40, Math.min(60, w * 0.09)), sx = w - colW - 26;
    var hl = [v.ms]; if (SALT[v.r]) hl.push(SALT[v.r].m);
    series(g, sx, 72, h - 40, colW, hl);

    var cx = Math.min((sx - 20) / 2 + 8, w * 0.42), tw = Math.min(150, (sx - 40) * 0.45), top = 70, bot = h - 70;
    var p = reduce ? 1 : prog;
    if (v.r === 'o2') {
      // burner and flame, metal on tongs
      var by = bot, my = h * 0.42;
      g.fillStyle = '#5b6573'; g.fillRect(cx - 18, by - 60, 36, 60); g.fillRect(cx - 40, by, 80, 10);
      var fl = 1 + (reduce ? 0 : 0.08 * Math.sin(Date.now() / 90));
      g.fillStyle = 'rgba(60,120,255,.55)'; g.beginPath(); g.ellipse(cx, by - 95, 14 * fl, 36 * fl, 0, 0, 7); g.fill();
      g.strokeStyle = '#444'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - tw * 1.3, my - 40); g.lineTo(cx - 8, my); g.stroke();
      var mc = v.ok ? mix(v.m.col, v.ms === 'Cu' ? '#222' : v.ms === 'Fe' ? '#2a2a2a' : '#f4f4f4', p) : v.m.col;
      g.fillStyle = mc; g.fillRect(cx - 10, my - 6, 34, 12);
      if (v.ok && v.vig >= 2 && p < 0.98) {
        var flc = { K: '#c58cff', Na: '#ffb020', Ca: '#ff6a3d', Mg: '#ffffff', Fe: '#ffcc33' }[v.ms] || '#ffd35a';
        var rad = 12 + v.vig * 8;
        var gr = g.createRadialGradient(cx + 7, my, 2, cx + 7, my, rad * 1.8); gr.addColorStop(0, flc); gr.addColorStop(0.5, 'rgba(255,220,120,.5)'); gr.addColorStop(1, 'rgba(255,220,120,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(cx + 7, my, rad * 1.8, 0, 7); g.fill();
        if (v.ms === 'Fe') for (var k = 0; k < 12; k++) { var an = k * 0.52 + Date.now() / 300, rr = 20 + ((k * 13 + Date.now() / 20) % 40); g.fillStyle = '#ffb000'; g.fillRect(cx + 7 + rr * Math.cos(an), my + rr * Math.sin(an), 2, 2); }
      }
      text(g, v.ok ? v.prod.split(' ')[0] + ' forms' : 'No change', cx + 7, my - 30, v.ok ? '#dc143c' : '#63758b', fs, 'center', true);
      text(g, 'Metal held in flame', cx - tw * 0.6, my + 34, '#182c46', fs - 1, 'center', false);
    } else {
      // test tube / beaker
      var x0 = cx - tw / 2, liqTop = top + (bot - top) * 0.25, rr2 = tw / 2;
      var base = v.r === 'acid' ? [235, 245, 250] : v.r === 'water' ? [215, 235, 250] : SALT[v.r].col, fin = base.slice();
      if (SALT[v.r] && v.ok && v.vig > 0 && v.r !== 'ZnSO4' && v.r !== 'AgNO3') fin = v.ms === 'Fe' && v.r === 'CuSO4' ? [170, 215, 160] : [232, 240, 248];
      if (v.ms === 'Cu' && v.r === 'AgNO3') fin = [90, 150, 230];
      if (v.r === 'acid' && v.ms === 'Fe') fin = [190, 225, 180];
      var lc = base.map(function (c, i) { return Math.round(c + (fin[i] - c) * (v.ok ? p : 0)); });
      if (v.r === 'water' && v.wc === 'steam') {
        // steam over heated metal in a horizontal tube
        var ty = (top + bot) / 2; g.strokeStyle = '#8aa0b8'; g.lineWidth = 2; g.strokeRect(x0 - tw * 0.4, ty - 22, tw * 1.8, 44);
        g.fillStyle = v.ok ? mix(v.m.col, '#333', p * 0.8) : v.m.col; g.fillRect(cx - 20, ty + 6, 40, 12);
        for (var s = 0; s < 6; s++) { var sxp = x0 - tw * 0.35 + ((s * 23 + (reduce ? 0 : Date.now() / 15)) % (tw * 0.6)); g.fillStyle = 'rgba(160,180,200,.5)'; g.beginPath(); g.arc(sxp, ty - 4, 6, 0, 7); g.fill(); }
        text(g, 'Steam →', x0 - tw * 0.1, ty - 30, '#63758b', fs, 'center', true);
        g.fillStyle = '#5b6573'; g.fillRect(cx - 12, ty + 30, 24, 40);
        g.fillStyle = 'rgba(60,120,255,.55)'; g.beginPath(); g.ellipse(cx, ty + 30, 9, 14, 0, 0, 7); g.fill();
        if (v.ok) text(g, 'H₂ →', x0 + tw * 1.55, ty - 30, '#13875b', fs, 'center', true);
        liqTop = null;
      } else {
        g.fillStyle = 'rgb(' + lc.join(',') + ')';
        g.beginPath(); g.moveTo(x0, liqTop); g.lineTo(x0 + tw, liqTop); g.lineTo(x0 + tw, bot - rr2); g.arc(cx, bot - rr2, rr2, 0, Math.PI); g.closePath(); g.fill();
        g.strokeStyle = '#8aa0b8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot - rr2); g.arc(cx, bot - rr2, rr2, Math.PI, 0, true); g.lineTo(x0 + tw, top); g.stroke();
        if (v.r === 'water' && v.wc === 'hot') { g.fillStyle = '#5b6573'; g.fillRect(cx - 12, bot + 14, 24, 30); g.fillStyle = 'rgba(60,120,255,.55)'; g.beginPath(); g.ellipse(cx, bot + 8, 8, 12, 0, 0, 7); g.fill(); }
        // metal piece: floats (Na, K, Ca, Mg in hot water) or rests at bottom
        var floats = v.r === 'water' && v.ok && /K|Na|Ca|Mg/.test(v.ms);
        var pw = Math.max(4, tw * 0.32 * (v.ok && (v.r === 'acid' || v.r === 'water') ? 1 - 0.6 * p : 1));
        var py = floats ? liqTop - 4 + (reduce ? 0 : 2 * Math.sin(Date.now() / 160)) : bot - rr2 * 1.2;
        var pxm = floats && v.vig >= 5 && !reduce ? cx + Math.sin(Date.now() / 230) * tw * 0.25 : cx;
        if (SALT[v.r] && v.r !== 'o2') { // metal strip dipped in
          py = top - 10; g.fillStyle = v.m.col; g.fillRect(cx - 7, py, 14, bot - rr2 - py);
          if (v.ok && v.dep) { g.fillStyle = BY[SALT[v.r].m].col; var dh = (bot - rr2 - liqTop) * Math.min(1, p); g.fillRect(cx - 10, bot - rr2 - dh, 20, dh); if (SALT[v.r].m === 'Ag') for (var q = 0; q < 8; q++) { g.fillRect(cx + 9, bot - rr2 - q * dh / 8 - 4, 6 + (q % 3) * 3, 2); } }
        } else { g.fillStyle = v.m.col; g.strokeStyle = '#59616b'; g.lineWidth = 1; g.fillRect(pxm - pw / 2, py - 6, pw, 12); g.strokeRect(pxm - pw / 2, py - 6, pw, 12); }
        if (floats && v.vig >= 5 && p < 0.95) { g.fillStyle = v.ms === 'K' ? 'rgba(190,120,255,.7)' : 'rgba(255,170,40,.7)'; g.beginPath(); g.ellipse(pxm, py - 16, 8, 14, 0, 0, 7); g.fill(); }
        // bubbles
        var rate = v.gas > 0 && p < 0.99 ? v.vig : 0;
        if (!reduce) {
          for (var b = 0; b < rate; b++) if (Math.random() < 0.35) bubbles.push({ x: pxm + (Math.random() - 0.5) * pw, y: py, r: 1.5 + Math.random() * 2.5 });
          bubbles.forEach(function (B) { B.y -= 1.2 + B.r * 0.4; B.x += (Math.random() - 0.5) * 0.6; });
          bubbles = bubbles.filter(function (B) { return B.y > liqTop; }).slice(-160);
        } else if (rate) { bubbles = []; for (var z = 0; z < rate * 6; z++) bubbles.push({ x: cx + ((z * 37) % 40) - 20, y: liqTop + ((z * 53) % (bot - liqTop - rr2)), r: 2.5 }); }
        else bubbles = [];
        g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2;
        bubbles.forEach(function (B) { g.beginPath(); g.arc(B.x, B.y, B.r, 0, 7); g.stroke(); });
        var lab = v.r === 'acid' ? 'Dilute HCl' : v.r === 'water' ? (v.wc === 'hot' ? 'Hot water' : 'Cold water') : SALT[v.r].f + ' solution';
        text(g, lab, cx, bot + (v.r === 'water' && v.wc === 'hot' ? 62 : 26), '#182c46', fs, 'center', true);
        if (v.gas > 0) text(g, 'H₂ gas ↑', cx, top - 14, '#13875b', fs, 'center', true);
        if (v.r === 'water' && v.ok) text(g, 'Turns red litmus blue (alkali)', cx, liqTop + 18, '#1f74d6', fs - 2, 'center', false, tw * 1.6);
      }
    }
    text(g, v.ok ? 'REACTS' : 'NO REACTION', 16, h - 18, v.ok ? '#dc143c' : '#63758b', fs + 1, 'left', true);
  }
  function mix(a, b, t) {
    function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    var A = hex(a), B = hex(b); return 'rgb(' + A.map(function (x, i) { return Math.round(x + (B[i] - x) * Math.max(0, Math.min(1, t))); }).join(',') + ')';
  }

  // ---------- Investigation ----------
  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); bg(g, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Which metal wins? Displacement results', 16, 28, w - 32);
    var colW = Math.max(44, Math.min(64, w * 0.1)), sx = 24;
    var ms = $('ix').value, sk = $('iy').value, D = displace(ms, sk);
    series(g, sx, 72, h - 40, colW, [ms, SALT[sk].m]);
    var step = (h - 40 - 72) / 12, yOf = function (s) { var r = BY[s].rank; return 72 + (r >= 8 ? r + 1 : r) * step + step / 2; };
    // arrow for current pair
    var y1 = yOf(ms), y2 = yOf(SALT[sk].m), ax = sx + colW + 30;
    g.strokeStyle = D.ok ? '#13875b' : '#dc143c'; g.lineWidth = 3; g.setLineDash(D.ok ? [] : [6, 5]);
    g.beginPath(); g.moveTo(ax, y1); g.bezierCurveTo(ax + 60, y1, ax + 60, y2, ax, y2); g.stroke(); g.setLineDash([]);
    var fs = Math.max(11, Math.min(14, w * 0.026)), tx = ax + 70;
    text(g, ms + ' in ' + SALT[sk].f + ':', tx, (y1 + y2) / 2 - 10, '#002147', fs, 'left', true, w - tx - 12);
    text(g, D.ok ? 'displaces ' + SALT[sk].m + ' ✓' : 'no displacement ✗', tx, (y1 + y2) / 2 + 10, D.ok ? '#13875b' : '#dc143c', fs, 'left', true, w - tx - 12);
    // trial list
    var ty = Math.max((y1 + y2) / 2 + 50, h * 0.55);
    if (trials.length) text(g, 'Recorded:', tx, ty, '#63758b', fs - 1, 'left', true);
    trials.slice(-6).forEach(function (t, i) {
      text(g, (i + 1) + '. ' + t.ms + ' + ' + SALT[t.sk].f + ' → ' + (t.ok ? 'yes' : 'no'), tx, ty + (i + 1) * (fs + 6), t.ok ? '#13875b' : '#dc143c', fs - 1, 'left', false, w - tx - 12);
    });
  }

  function update() {
    var v = val();
    $('wcBox').hidden = v.r !== 'water';
    $('xout').textContent = f(v.mass, 1) + ' g';
    var k = v.ms + v.r + v.wc; if (k !== key) { key = k; prog = 0; bubbles = []; }
    $('r1').textContent = v.ok ? 'Yes' : 'No';
    $('r2').textContent = v.ok ? v.prod : '—';
    $('r3').textContent = f(v.n * 1000, 1) + ' mmol (M = ' + v.m.M + ' g/mol)';
    if (v.dep) { $('r4l').textContent = v.gasName; $('r4').textContent = f(v.dep, 2) + ' g'; }
    else if (v.gas) { $('r4l').textContent = v.gasName + ' at STP'; $('r4').textContent = f(v.gas, 0) + ' mL' + (v.prodMass ? ' → ' + f(v.prodMass, 2) + ' g oxide' : ''); }
    else { $('r4l').textContent = 'Gas / product formed'; $('r4').textContent = 'None'; }
    $('r5').textContent = v.obs;
    $('state').textContent = VIG[v.vig];
    var num = v.dep ? ' — ' + f(v.mass, 1) + ' g ' + v.ms + ' deposits ' + f(v.dep, 2) + ' g ' + SALT[v.r].m
      : v.gas && v.r !== 'o2' ? ' — ' + f(v.mass, 1) + ' g ' + v.ms + ' gives ' + f(v.gas, 0) + ' mL H₂'
      : v.gas ? ' — ' + f(v.mass, 1) + ' g ' + v.ms + ' uses ' + f(v.gas, 0) + ' mL O₂' : '';
    $('equation').textContent = v.eq + num;
    $('caption').textContent = v.ok ? v.obs : 'No reaction: ' + v.ms + (v.r === 'o2' ? ' is very unreactive' : ' is too low in the reactivity series');
    var ins;
    if (v.r === 'o2') ins = v.ok ? 'Metal + oxygen → <strong>metal oxide</strong>. Most metal oxides are <strong>basic</strong> (dissolve in water to form alkalis, e.g. Na₂O + H₂O → 2NaOH), but Al₂O₃ and ZnO are <strong>amphoteric</strong>: they react with both acids and bases. Reactive metals such as K and Na burn so easily that they are stored under kerosene; Al and Zn form a protective oxide layer.' : 'Silver and gold do not react with oxygen even at high temperatures, which is why they are used for jewellery.';
    else if (v.r === 'water') ins = 'Metal + water → metal oxide + hydrogen; a soluble oxide then gives a <strong>metal hydroxide</strong>. Order of reaction: K, Na (cold, violent) → Ca (cold, gentle) → Mg (hot water) → Al, Zn, Fe (steam only) → Pb, Cu, Ag, Au (no reaction). ' + (v.ok ? 'You are using <strong>' + v.wc + ' water</strong>, which is enough for ' + v.ms + '.' : 'Try a hotter condition — or a more reactive metal.');
    else if (v.r === 'acid') ins = 'Metal + dilute acid → <strong>salt + hydrogen</strong>. Only metals <strong>above hydrogen</strong> in the series release H₂; the test is the pop when a burning splint is brought near. ' + (v.ok ? 'Moles of H₂ = moles of metal × valency ÷ 2, so ' + f(v.mass, 1) + ' g ' + v.ms + ' gives ' + f(v.gas, 0) + ' mL at STP.' : 'Copper, silver and gold lie below hydrogen, so no gas forms. (Nitric acid is different: it is an oxidising agent.)');
    else ins = 'A <strong>more reactive metal displaces a less reactive metal</strong> from its salt solution. ' + (v.ok && v.dep ? v.ms + ' is above ' + SALT[v.r].m + ', so ' + v.ms + ' goes into solution as ions and ' + SALT[v.r].m + ' is deposited.' : v.prod === 'Hydroxide + H₂' ? 'K, Na and Ca react with the water in the solution first, so they are not used for displacement.' : v.ms + ' is not above ' + SALT[v.r].m + ', so nothing happens.');
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    var v = val();
    prog = Math.min(1, prog + dt * (0.03 + v.vig * 0.03));
    if (!$('explore').hidden) drawModel(v);
    requestAnimationFrame(frame);
  }

  ['metal', 'reagent', 'wc', 'x'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['ix', 'iy'].forEach(function (id) { $(id).addEventListener('change', drawInvestigation); $(id).addEventListener('input', drawInvestigation); });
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
      [i + 1, t.ms, SALT[t.sk].f, t.pred || '—', t.ok ? 'Yes' : 'No', t.obs].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var ms = $('ix').value, sk = $('iy').value, D = displace(ms, sk), pick = document.querySelector('input[name=pred]:checked');
    var t = { ms: ms, sk: sk, ok: D.ok, obs: D.obs, pred: pick ? (pick.value === 'yes' ? 'Yes' : 'No') : '' };
    trials.push(t); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var msg = D.ok ? ms + ' is above ' + SALT[sk].m + ' in the series, so it displaces ' + SALT[sk].m + '. ' : (D.why === 'water' ? ms + ' reacts with the water itself. ' : ms + ' is not above ' + SALT[sk].m + ', so no displacement. ');
    if (pick) msg += (pick.value === 'yes') === D.ok ? 'Your prediction was correct.' : 'Your prediction did not match — check the series.';
    else msg += 'Choose a prediction next time.';
    var right = trials.filter(function (x) { return x.pred && (x.pred === 'Yes') === x.ok; }).length, made = trials.filter(function (x) { return x.pred; }).length;
    if (made > 1) msg += ' Score: ' + right + '/' + made + ' predictions correct.';
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', update);
  update();
  if (!reduce) requestAnimationFrame(frame);
})();
