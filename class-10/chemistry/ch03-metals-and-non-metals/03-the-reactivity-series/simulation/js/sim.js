(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SERIES = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Au'];
  var M = {
    K: { name: 'Potassium', mass: 39, v: 1, col: '#c9ccd2' }, Na: { name: 'Sodium', mass: 23, v: 1, col: '#d3d6db' },
    Ca: { name: 'Calcium', mass: 40, v: 2, col: '#dcdcd4' }, Mg: { name: 'Magnesium', mass: 24, v: 2, col: '#c3c8cf' },
    Al: { name: 'Aluminium', mass: 27, v: 3, col: '#cfd5dc' }, Zn: { name: 'Zinc', mass: 65, v: 2, col: '#a9b2bb' },
    Fe: { name: 'Iron', mass: 56, v: 2, col: '#7d848c' }, Pb: { name: 'Lead', mass: 207, v: 2, col: '#6f7783' },
    Cu: { name: 'Copper', mass: 63.5, v: 2, col: '#c46a3a' }, Ag: { name: 'Silver', mass: 108, v: 1, col: '#e3e6ea' },
    Au: { name: 'Gold', mass: 197, v: 3, col: '#e0b32a' }
  };
  var rank = function (s) { return SERIES.indexOf(s); };
  var SALT = {
    CuSO4: { metal: 'Cu', an: 'SO4', f: 'CuSO₄', col: '#4f9be0', depName: 'reddish-brown copper', dep: '#b5562a' },
    FeSO4: { metal: 'Fe', an: 'SO4', f: 'FeSO₄', col: '#bfe3b0', depName: 'grey-black iron', dep: '#3c3f44' },
    ZnSO4: { metal: 'Zn', an: 'SO4', f: 'ZnSO₄', col: '#eef4fa', depName: 'grey zinc', dep: '#8c959e' },
    AgNO3: { metal: 'Ag', an: 'NO3', f: 'AgNO₃', col: '#eef4fa', depName: 'shiny silver crystals', dep: '#f4f6f8' }
  };
  var CLEAR = '#eef4fa', BLUE = '#4f9be0', GREEN = '#bfe3b0';
  var PROD = {
    SO4: { Mg: ['MgSO₄', CLEAR], Al: ['Al₂(SO₄)₃', CLEAR], Zn: ['ZnSO₄', CLEAR], Fe: ['FeSO₄', GREEN], Pb: ['PbSO₄', CLEAR], Cu: ['CuSO₄', BLUE] },
    NO3: { Mg: ['Mg(NO₃)₂', CLEAR], Al: ['Al(NO₃)₃', CLEAR], Zn: ['Zn(NO₃)₂', CLEAR], Fe: ['Fe(NO₃)₂', GREEN], Pb: ['Pb(NO₃)₂', CLEAR], Cu: ['Cu(NO₃)₂', BLUE] }
  };
  // [rate 0-1, balanced equation, mol H2 per mol metal, product, observation]
  var WATER = {
    K: [1, '2K + 2H₂O → 2KOH + H₂', 0.5, 'KOH', 'Reacts violently with cold water; the hydrogen catches fire'],
    Na: [0.85, '2Na + 2H₂O → 2NaOH + H₂', 0.5, 'NaOH', 'Darts about on the water and fizzes; the hydrogen may catch fire'],
    Ca: [0.55, 'Ca + 2H₂O → Ca(OH)₂ + H₂', 1, 'Ca(OH)₂', 'Reacts less violently; calcium floats as H₂ bubbles stick to it']
  };
  var HOT_MG = [0.3, 'Mg + 2H₂O → Mg(OH)₂ + H₂', 1, 'Mg(OH)₂', 'Reacts with hot water; magnesium floats on H₂ bubbles'];
  var STEAM = {
    Mg: [0.6, 'Mg + H₂O → MgO + H₂', 1, 'MgO', 'Burns in steam to form white magnesium oxide and hydrogen'],
    Al: [0.35, '2Al + 3H₂O → Al₂O₃ + 3H₂', 1.5, 'Al₂O₃', 'Reacts with steam to form aluminium oxide and hydrogen'],
    Zn: [0.3, 'Zn + H₂O → ZnO + H₂', 1, 'ZnO', 'Reacts with steam to form zinc oxide and hydrogen'],
    Fe: [0.2, '3Fe + 4H₂O → Fe₃O₄ + 4H₂', 4 / 3, 'Fe₃O₄', 'Red-hot iron reacts slowly with steam to form Fe₃O₄ and hydrogen']
  };
  var ACID = {
    K: [1, '2K + 2HCl → 2KCl + H₂', 0.5, 'KCl', 'Explosive: never done in the school lab'],
    Na: [1, '2Na + 2HCl → 2NaCl + H₂', 0.5, 'NaCl', 'Explosive: never done in the school lab'],
    Ca: [0.75, 'Ca + 2HCl → CaCl₂ + H₂', 1, 'CaCl₂', 'Very fast fizzing; the tube gets hot'],
    Mg: [0.65, 'Mg + 2HCl → MgCl₂ + H₂', 1, 'MgCl₂', 'Vigorous bubbling; the ribbon dissolves quickly and the tube warms'],
    Al: [0.45, '2Al + 6HCl → 2AlCl₃ + 3H₂', 1.5, 'AlCl₃', 'Slow at first (oxide layer), then steady bubbling'],
    Zn: [0.4, 'Zn + 2HCl → ZnCl₂ + H₂', 1, 'ZnCl₂', 'Steady bubbling of hydrogen'],
    Fe: [0.2, 'Fe + 2HCl → FeCl₂ + H₂', 1, 'FeCl₂', 'Slow bubbling; the solution turns pale green'],
    Pb: [0.05, 'Pb + 2HCl → PbCl₂ + H₂', 1, 'PbCl₂', 'Very slow; only a few bubbles']
  };
  var TESTNAME = { cold: 'cold water', hot: 'hot water', steam: 'steam', hcl: 'dilute HCl' };

  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function co(c) { return c === 1 ? '' : String(c); }
  function colName(c) { return c === BLUE ? 'blue' : c === GREEN ? 'pale green' : 'colourless'; }
  function speedWord(r) { return r > 0.8 ? 'Very vigorous' : r > 0.55 ? 'Vigorous' : r > 0.3 ? 'Moderate' : r > 0.1 ? 'Slow' : r > 0 ? 'Very slow' : 'No reaction'; }
  function mix(a, b, t) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), out = '#';
    [16, 8, 0].forEach(function (s) { var x = Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); out += (x < 16 ? '0' : '') + x.toString(16); });
    return out;
  }

  // ---------- the chemistry model ----------
  function react(ms, test, mass) {
    var m = M[ms], n = mass / m.mass;
    var o = { ms: ms, test: test, mass: mass, n: n, rate: 0, eq: '', obs: '', kind: 'gas', h2: 0, start: '#e8f2fb', end: '#e8f2fb', dep: null, salt: null };
    if (SALT[test]) {
      var s = SALT[test], N = M[s.metal];
      o.kind = 'salt'; o.start = o.end = s.col; o.salt = s;
      if (ms === s.metal) { o.obs = 'Same metal as in the salt: nothing to displace'; o.why = 'same'; return o; }
      if (rank(ms) <= 2) { // K, Na, Ca react with the water of the solution
        var w = WATER[ms]; o.rate = w[0]; o.eq = w[1]; o.kind = 'gas'; o.h2 = n * w[2]; o.prod = w[3];
        o.obs = 'Reacts with the water in the solution (H₂ given off) instead of a clean displacement'; o.why = 'water'; return o;
      }
      if (rank(ms) > rank(s.metal)) { o.obs = 'No change: ' + m.name.toLowerCase() + ' is less reactive than ' + N.name.toLowerCase(); o.why = 'below'; return o; }
      var a = N.v, b = m.v, g = gcd(a, b), cM = a / g, cN = b / g, pr = PROD[s.an][ms];
      var cP = (s.an === 'SO4' && b === 3) ? cM / 2 : cM;
      o.eq = co(cM) + ms + ' + ' + co(cN) + s.f + ' → ' + co(cP) + pr[0] + ' + ' + co(cN) + s.metal;
      o.rate = (ms === 'Pb' && s.an === 'SO4') ? 0.08 : Math.min(0.85, 0.12 + 0.1 * (rank(s.metal) - rank(ms)));
      o.end = pr[1]; o.dep = s.dep; o.depMass = n * (b / a) * N.mass; o.prod = pr[0];
      o.obs = m.name + ' gets coated with ' + s.depName + (o.end !== o.start ? '; solution turns ' + colName(o.end) : '; solution stays ' + colName(o.start)) +
        (ms === 'Pb' && s.an === 'SO4' ? ' (slow: insoluble PbSO₄ coats the lead)' : '');
      o.why = 'disp'; return o;
    }
    var r = null;
    if (test === 'cold') r = WATER[ms];
    else if (test === 'hot') r = WATER[ms] || (ms === 'Mg' ? HOT_MG : null);
    else if (test === 'steam') r = STEAM[ms] || WATER[ms];
    else if (test === 'hcl') r = ACID[ms];
    if (!r) {
      o.obs = ms === 'Mg' && test === 'cold' ? 'No visible reaction with cold water (heat it, or use steam)' :
        rank(ms) < rank('H') ? 'No reaction with ' + TESTNAME[test] + ' (try steam or acid)' : 'No reaction: ' + m.name.toLowerCase() + ' is below hydrogen in the series';
      o.why = 'none'; return o;
    }
    if (test === 'hcl' && ms === 'Fe') o.end = GREEN;
    o.rate = r[0]; o.eq = r[1]; o.h2 = n * r[2]; o.prod = r[3]; o.obs = r[4];
    if (test === 'steam' && WATER[ms]) o.obs = 'Reacts even with cold water; steam is never used (too dangerous)';
    o.why = 'gas'; return o;
  }
  function val() { return react($('metal').value, $('test').value, +$('x').value); }

  function resize(c) {
    var r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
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
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  // ---------- animation state ----------
  var prog = 0, bubbles = [], last = 0, key = '', geo = null;
  function resetAnim() { prog = reduce ? 1 : 0; bubbles = []; }

  function drawLadder(g, x, y, w, h, v) {
    var step = h / SERIES.length, fs = Math.max(10, Math.min(13, step * 0.5));
    text(g, 'Most reactive ↑', x + w / 2, y - 8, '#dc143c', fs - 1, 'center', true);
    SERIES.forEach(function (s, i) {
      var yy = y + i * step, isH = s === 'H', cur = s === v.ms, salt = v.salt && v.salt.metal === s;
      g.fillStyle = cur ? '#002147' : salt ? '#ffc20e' : isH ? '#fff7d6' : '#eef3f9';
      rr(g, x, yy + 2, w, step - 4, 6); g.fill();
      g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.stroke();
      g.fillStyle = cur ? '#fff' : '#182c46'; g.font = '700 ' + fs + 'px system-ui'; g.textAlign = 'center';
      g.fillText(isH ? '[H]' : s, x + w / 2, yy + step / 2 + fs * 0.35);
    });
    text(g, 'Least reactive ↓', x + w / 2, y + h + fs + 4, '#1f74d6', fs - 1, 'center', true);
    if (v.salt && v.ms !== v.salt.metal && rank(v.ms) > 2) {
      var y1 = y + (rank(v.ms) + 0.5) * step, y2 = y + (rank(v.salt.metal) + 0.5) * step, ax = x + w + 6, col = v.why === 'disp' ? '#1a8a4a' : '#dc143c';
      g.strokeStyle = col; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(ax, y1); g.quadraticCurveTo(ax + 22, (y1 + y2) / 2, ax, y2); g.stroke();
      text(g, v.why === 'disp' ? '✓' : '✗', ax + 18, (y1 + y2) / 2 + 5, col, fs + 2, 'center', true);
    }
  }

  function drawModel(v) {
    var o = resize($('model')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h);
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(M[v.ms].name + ' + ' + (v.salt ? v.salt.f + ' solution' : TESTNAME[v.test]), 16, 28, w - 32);
    var top = Math.max(110, h * 0.2), ladW = Math.min(90, w * 0.2), ladH = h - top - 40;
    drawLadder(g, 16, top, ladW, ladH, v);

    // test tube
    var left = 16 + ladW + 40, cx = left + (w - left - 16) / 2, tw = Math.max(50, Math.min(120, (w - left) * 0.45)), tt = top, tb = h - 48;
    var liqTop = tt + (tb - tt) * 0.3, steam = v.test === 'steam' && !v.salt;
    g.save(); rr(g, cx - tw / 2, tt, tw, tb - tt, tw / 2); g.clip();
    g.fillStyle = steam ? '#f5f8fb' : mix(v.start, v.end, prog); g.fillRect(cx - tw / 2, liqTop, tw, tb - liqTop);
    if (steam) for (var k = 0; k < 5; k++) {
      g.strokeStyle = 'rgba(150,170,190,.5)'; g.lineWidth = 3; g.beginPath(); var sx = cx - tw / 3 + k * tw / 6;
      for (var yy = tb; yy > liqTop; yy -= 6) g.lineTo(sx + Math.sin(yy / 12 + prog * 20 + k) * 5, yy); g.stroke();
    }
    g.restore();
    g.strokeStyle = '#8aa0b8'; g.lineWidth = 2.5; rr(g, cx - tw / 2, tt, tw, tb - tt, tw / 2); g.stroke();
    if (!v.salt && v.test !== 'cold') text(g, v.test === 'hot' ? 'hot water' : v.test === 'steam' ? 'steam' : 'dil. HCl', cx, liqTop - 8, '#63758b', 11);

    // metal piece
    var m = M[v.ms], gas = v.kind === 'gas' && v.rate > 0, shrink = gas ? 1 - 0.75 * prog : 1;
    var floats = gas && (v.ms === 'Na' || v.ms === 'K' || v.ms === 'Ca' || (v.ms === 'Mg' && v.test === 'hot'));
    var pw = tw * 0.22 * (0.6 + v.mass / 4), ph = Math.max(4, (tb - liqTop) * 0.55 * shrink), px = cx - pw / 2, py = tb - 14 - ph;
    if (floats) { ph = Math.max(5, (tb - liqTop) * 0.1 * shrink); py = liqTop - ph * 0.4; px += Math.sin(prog * 40) * tw * 0.18 * v.rate; }
    if (shrink > 0.27 || !gas) {
      g.fillStyle = m.col; rr(g, px, py, pw, ph, 3); g.fill(); g.strokeStyle = '#555c66'; g.lineWidth = 1; g.stroke();
      if (v.dep) {
        g.globalAlpha = Math.min(1, prog * 1.2); g.fillStyle = v.dep; g.strokeStyle = '#7a8088';
        for (var d = 0; d < 16; d++) { g.beginPath(); g.arc(px + ((d * 53) % 100) / 100 * pw, py + ph * ((d * 37) % 100) / 100, 2 + (d % 3), 0, Math.PI * 2); g.fill(); if (v.salt.metal === 'Ag') g.stroke(); }
        g.globalAlpha = 1;
      }
    }
    text(g, v.ms, cx + tw / 2 + 8, py + Math.min(ph, 20) / 2 + 4, '#182c46', 13, 'left', true);

    bubbles.forEach(function (b) { g.strokeStyle = 'rgba(40,80,130,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.stroke(); });
    if (gas && v.rate >= 0.85 && prog > 0 && prog < 1) { // burning hydrogen
      var fl = 10 + 6 * Math.abs(Math.sin(prog * 90));
      g.fillStyle = v.ms === 'K' ? 'rgba(170,90,220,.8)' : 'rgba(255,150,30,.85)';
      g.beginPath(); g.ellipse(cx, liqTop - fl, 8, fl, 0, 0, Math.PI * 2); g.fill();
    }
    if (gas) text(g, 'H₂ gas ↑', cx, tt - 8, '#1f74d6', 12, 'center', true);
    text(g, v.why === 'disp' ? v.salt.metal + ' deposited on ' + v.ms : v.rate === 0 ? 'No reaction' : v.prod ? 'Forms ' + v.prod + ' + H₂' : '', cx, tb + 18, '#182c46', 12, 'center', true);
    g.fillStyle = '#e4ebf3'; g.fillRect(cx - tw / 2, tb + 28, tw, 5); g.fillStyle = '#dc143c'; g.fillRect(cx - tw / 2, tb + 28, tw * (v.rate ? prog : 0), 5);
    geo = { liqTop: liqTop, px: px, py: py, pw: pw, ph: ph };
  }

  // ---------- readings ----------
  function update() {
    var v = val(), k = v.ms + v.test + v.mass;
    if (k !== key) { key = k; resetAnim(); }
    $('xout').textContent = f(v.mass, 1) + ' g';
    $('r1').textContent = v.rate > 0 ? 'Yes' : 'No';
    $('r2').textContent = speedWord(v.rate);
    $('r3').textContent = f(v.n * 1000, 1) + ' mmol';
    if (v.why === 'disp') { $('r4l').textContent = 'Metal deposited'; $('r4').textContent = f(v.depMass, 2) + ' g ' + v.salt.metal; }
    else if (v.h2) { $('r4l').textContent = 'Hydrogen (at STP)'; $('r4').textContent = f(v.h2 * 22400, 0) + ' mL H₂'; }
    else { $('r4l').textContent = 'Product formed'; $('r4').textContent = 'None'; }
    $('state').textContent = v.obs;
    var eq = $('equation');
    if (v.why === 'disp') eq.innerHTML = v.eq + '<small>' + f(v.mass, 1) + ' g ÷ ' + M[v.ms].mass + ' g/mol = ' + f(v.n * 1000, 1) + ' mmol ' + v.ms + ' → ' + f(v.depMass / M[v.salt.metal].mass * 1000, 1) + ' mmol × ' + M[v.salt.metal].mass + ' g/mol = ' + f(v.depMass, 2) + ' g ' + v.salt.metal + '</small>';
    else if (v.h2) eq.innerHTML = v.eq + '<small>' + f(v.mass, 1) + ' g ÷ ' + M[v.ms].mass + ' g/mol = ' + f(v.n * 1000, 1) + ' mmol ' + v.ms + ' → ' + f(v.h2 * 1000, 1) + ' mmol H₂ × 22.4 L/mol = ' + f(v.h2 * 22400, 0) + ' mL</small>';
    else eq.innerHTML = v.ms + ' + ' + (v.salt ? v.salt.f : TESTNAME[v.test]) + ' → no reaction<small>' + (v.why === 'same' ? 'A metal cannot displace itself' : v.ms + ' is not reactive enough for this test') + '</small>';
    $('caption').textContent = v.salt ? (v.why === 'disp' ? v.ms + ' is above ' + v.salt.metal + ', so it displaces it' : v.why === 'water' ? v.ms + ' reacts with the water first' : v.ms + ' cannot displace ' + v.salt.metal) : (v.rate ? 'Hydrogen gas is given off' : 'No hydrogen given off');
    var ins;
    if (v.why === 'disp') ins = '<strong>' + M[v.ms].name + '</strong> is more reactive than <strong>' + M[v.salt.metal].name.toLowerCase() + '</strong>, so it goes into solution as ions while ' + v.salt.metal + ' comes out as a solid. This is a <strong>displacement reaction</strong>: a more reactive metal displaces a less reactive metal from its salt solution.';
    else if (v.why === 'below') ins = v.ms + ' is <strong>below</strong> ' + v.salt.metal + ' in the series, so no displacement happens. Swap them round and it works: ' + v.salt.metal + ' would displace ' + v.ms + ' from its salt.';
    else if (v.why === 'water') ins = 'Potassium, sodium and calcium are so reactive that they react with the <strong>water</strong> in any solution, forming the hydroxide and H₂. Potassium and sodium are stored under kerosene for this reason.';
    else if (v.why === 'same') ins = 'Pick a different metal: displacement needs a metal <strong>more reactive</strong> than the one in the salt.';
    else if (v.rate > 0) ins = 'Metals above <strong>hydrogen</strong> displace hydrogen from water or dilute acids. The higher the metal, the more vigorous the reaction: K and Na react with cold water, Mg needs hot water, Al, Zn and Fe need steam. Here ' + f(v.mass, 1) + ' g of ' + v.ms + ' gives <strong>' + f(v.h2 * 22400, 0) + ' mL</strong> of H₂, which burns with a pop sound.';
    else ins = rank(v.ms) > rank('H') ? '<strong>' + M[v.ms].name + '</strong> is below hydrogen, so it cannot displace hydrogen from water or dilute acids. That is why copper, silver and gold are used for utensils, coins and jewellery.' : 'Going from cold water to hot water, steam and acid lets less reactive metals react. Try another condition for ' + v.ms + '.';
    $('insight').innerHTML = ins;
    if (reduce) drawModel(v);
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    var v = val();
    if (v.rate > 0 && prog < 1) prog = Math.min(1, prog + dt * (0.04 + 0.25 * v.rate));
    if (geo && v.kind === 'gas' && v.rate > 0 && prog < 1 && Math.random() < v.rate * 1.6)
      bubbles.push({ x: geo.px + Math.random() * geo.pw, y: geo.py + Math.random() * geo.ph, r: 1.5 + Math.random() * 3, s: 30 + 90 * v.rate });
    bubbles.forEach(function (b) { b.y -= b.s * dt; });
    if (geo) bubbles = bubbles.filter(function (b) { return b.y > geo.liqTop; });
    if (!$('explore').hidden) drawModel(v);
    requestAnimationFrame(frame);
  }

  ['metal', 'test', 'x'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('replay').addEventListener('click', function () { resetAnim(); update(); });

  // ---------- investigation ----------
  var IM = ['Mg', 'Zn', 'Fe', 'Pb', 'Cu', 'Ag'], IS = ['CuSO4', 'FeSO4', 'ZnSO4', 'AgNO3'], trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return; var g = o.g, w = o.w, h = o.h;
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.032)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Which metal displaces which?', 16, 28, w - 32);
    var x0 = Math.min(96, w * 0.24), y0 = 72, cw = (w - x0 - 16) / IS.length, ch = Math.max(24, Math.min(56, (h - y0 - 60) / IM.length));
    IS.forEach(function (s, j) { text(g, SALT[s].f, x0 + (j + 0.5) * cw, y0 - 10, '#182c46', 13, 'center', true); });
    var sm = $('im').value, ss = $('is').value;
    IM.forEach(function (m, i) {
      text(g, M[m].name, x0 - 8, y0 + (i + 0.5) * ch + 4, '#182c46', 12, 'right', true);
      IS.forEach(function (s, j) {
        var t = trials.filter(function (q) { return q.ms === m && q.test === s; }).pop(), x = x0 + j * cw + 3, y = y0 + i * ch + 3, on = sm === m && ss === s;
        g.fillStyle = !t ? '#f4f7fb' : t.why === 'disp' ? '#d9f2e2' : '#f2e1e4'; rr(g, x, y, cw - 6, ch - 6, 7); g.fill();
        g.strokeStyle = on ? '#ffc20e' : '#dce4ee'; g.lineWidth = on ? 3 : 1; g.stroke();
        if (t) text(g, t.why === 'disp' ? '✓ ' + SALT[s].metal : '✗', x + (cw - 6) / 2, y + (ch - 6) / 2 + 5, t.why === 'disp' ? '#1a8a4a' : '#dc143c', 13, 'center', true);
      });
    });
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.textAlign = 'left';
    g.fillText('✓ metal displaced   ✗ no reaction   gold box = current test', 16, Math.min(h - 14, y0 + IM.length * ch + 24), w - 32);
  }
  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (t, i) {
      var tr = body.insertRow(), disp = t.why === 'disp';
      var cc = !disp || t.start === t.end ? 'stays ' + colName(t.start) : colName(t.start) + ' → ' + colName(t.end);
      [i + 1, M[t.ms].name, SALT[t.test].f, disp ? 'Yes' : 'No', cc, disp ? t.salt.depName : '—'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = react($('im').value, $('is').value, 1);
    trials = trials.filter(function (q) { return !(q.ms === v.ms && q.test === v.test); }); trials.push(v);
    render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var msg = M[v.ms].name + ' in ' + SALT[v.test].f + ': ' + (v.why === 'disp' ? 'displacement happened.' : 'no reaction.');
    var a = trials.some(function (q) { return q.ms === 'Fe' && q.test === 'CuSO4'; }), b = trials.some(function (q) { return q.ms === 'Cu' && q.test === 'FeSO4'; });
    if (a && b) msg = 'Fe displaces Cu from CuSO₄, but Cu cannot displace Fe from FeSO₄, so iron is more reactive than copper. ' + (pick ? (pick.value === 'no' ? 'Your prediction was correct.' : 'Your prediction was not supported: copper is lower in the series.') : 'Now choose a prediction to compare.');
    else if (!pick) msg += ' Choose a prediction too.';
    else msg += a ? ' Now test Cu in FeSO₄.' : ' Now test Fe in CuSO₄.';
    if (trials.length >= 4) {
      var wins = {}; trials.forEach(function (q) { if (q.why === 'disp') wins[q.ms] = (wins[q.ms] || 0) + 1; });
      var order = Object.keys(wins).sort(function (p, q) { return wins[q] - wins[p]; });
      if (order.length) msg += ' Most displacements so far: ' + order.map(function (s) { return s + ' (' + wins[s] + ')'; }).join(', ') + '.';
    }
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  ['im', 'is'].forEach(function (id) { $(id).addEventListener('change', drawInvestigation); });

  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); drawInvestigation();
    });
  });
  window.addEventListener('resize', function () { update(); drawInvestigation(); });
  update(); drawInvestigation();
  if (!reduce) requestAnimationFrame(frame);
})();
