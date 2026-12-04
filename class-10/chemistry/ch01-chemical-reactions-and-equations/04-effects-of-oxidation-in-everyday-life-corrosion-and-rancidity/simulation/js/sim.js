(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [id, label, rate factor, air reaches surface, water reaches surface]
  var PROT = {
    rust: [
      ['none', 'None: bare iron', 1, true, true],
      ['salt', 'Bare iron splashed with salt water', 3, true, true],
      ['paint', 'Painted surface', 0.05, false, false],
      ['grease', 'Oiled / greased', 0.08, false, false],
      ['galv', 'Galvanised (zinc coating)', 0.01, false, false],
      ['noair', 'Under boiled water + oil (no air)', 0, false, true],
      ['dry', 'Dry air with anhydrous CaCl₂ (no water)', 0, true, false]
    ],
    ranc: [
      ['none', 'None: open to air', 1, true, true],
      ['airtight', 'Airtight container', 0.3, true, true],
      ['n2', 'Packet flushed with nitrogen', 0.05, false, true],
      ['anti', 'Antioxidant added', 0.15, true, true]
    ]
  };
  var K0 = { rust: 0.05, ranc: 0.04 }; // per day at 25 °C, fully humid, unprotected (illustrative)
  function f(x, d) { return Number(x.toFixed(d)).toString(); }
  function protOf(mode, id) { var l = PROT[mode]; for (var i = 0; i < l.length; i++) if (l[i][0] === id) return l[i]; return l[0]; }
  function model(mode, pid, days, H, T) {
    var p = protOf(mode, pid), tf = Math.pow(2, (T - 25) / 10), hf;
    if (mode === 'rust') { if (pid === 'dry') H = 0; if (pid === 'noair') H = 100; hf = Math.max(0, (H - 40) / 60); }
    else hf = 0.7 + 0.3 * H / 100;
    var k = K0[mode] * tf * hf * p[2];
    return { mode: mode, pid: pid, p: p, days: days, H: H, T: T, k: k, rel: k / K0[mode], ext: 100 * (1 - Math.exp(-k * days)) };
  }
  function val() { return model($('mode').value, $('prot').value, +$('x').value, +$('y').value, +$('t').value); }
  function obs(v) {
    var e = v.ext;
    if (v.mode === 'rust') return e < 2 ? 'Shiny grey iron' : e < 15 ? 'Brown spots' : e < 50 ? 'Flaky reddish-brown patches' : 'Coated in rust, weakened';
    return e < 2 ? 'Fresh smell and taste' : e < 15 ? 'Slight stale smell' : e < 50 ? 'Rancid smell, off taste' : 'Badly rancid, inedible';
  }
  function fillProt() {
    var m = $('mode').value, s = $('prot'), cur = s.value; s.textContent = '';
    PROT[m].forEach(function (p) { var o = document.createElement('option'); o.value = p[0]; o.textContent = p[1]; s.appendChild(o); });
    if (protOf(m, cur)[0] === cur) s.value = cur;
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
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function bg(g, w, h) { g.clearRect(0, 0, w, h); var b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#fff'); b.addColorStop(1, '#eef3f9'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
  function mol(g, x, y, r, c1, c2, kind) {
    if (kind === 'h2o') {
      g.fillStyle = '#d23'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = '#eee'; g.strokeStyle = '#999'; g.lineWidth = 1;
      [[-0.9, 0.7], [0.9, 0.7]].forEach(function (q) { g.beginPath(); g.arc(x + q[0] * r, y + q[1] * r, r * 0.6, 0, 7); g.fill(); g.stroke(); });
      return;
    }
    g.fillStyle = c1; g.beginPath(); g.arc(x - r * 0.55, y, r, 0, 7); g.fill();
    g.fillStyle = c2; g.beginPath(); g.arc(x + r * 0.55, y, r, 0, 7); g.fill();
  }
  var tAnim = 0, last = 0;

  function drawModel(v) {
    var o = resize($('model')); if (!o) return;
    var g = o.g, w = o.w, h = o.h; bg(g, w, h);
    var fs = Math.max(10, Math.min(13, w * 0.022)), e = v.ext / 100;
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.034)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText(v.mode === 'rust' ? 'Corrosion: rusting of an iron nail' : 'Rancidity: oxidation of fats and oils', 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui';
    g.fillText('Day ' + v.days + ' · ' + v.T + ' °C · ' + v.H + '% humidity · ' + v.p[1], 16, 46, w - 32);
    var cx = w / 2, cy = h * 0.58, air = v.p[3], wet = v.p[4];
    if (v.mode === 'rust') {
      var L = Math.min(w * 0.7, 520), th = Math.max(14, L * 0.05), x0 = cx - L / 2;
      if (wet && v.H > 40) { g.fillStyle = 'rgba(80,150,230,' + (0.12 + 0.25 * (v.H - 40) / 60) + ')'; g.fillRect(x0 - 10, cy - th, L + 20, th * 2.2); }
      var gr = g.createLinearGradient(0, cy - th / 2, 0, cy + th / 2); gr.addColorStop(0, '#c9ced6'); gr.addColorStop(0.5, '#8e96a3'); gr.addColorStop(1, '#5c6370');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, cy - th * 1.2); g.lineTo(x0 + th * 0.6, cy - th * 1.2); g.lineTo(x0 + th * 0.6, cy - th / 2);
      g.lineTo(x0 + L - th * 2, cy - th / 2); g.lineTo(x0 + L, cy); g.lineTo(x0 + L - th * 2, cy + th / 2); g.lineTo(x0 + th * 0.6, cy + th / 2);
      g.lineTo(x0 + th * 0.6, cy + th * 1.2); g.lineTo(x0, cy + th * 1.2); g.closePath(); g.fill();
      for (var i = 0; i < 40; i++) if (rnd(i) < e * 1.05) {
        g.fillStyle = 'rgba(' + Math.round(140 + 40 * rnd(i + 9)) + ',' + Math.round(55 + 20 * rnd(i + 3)) + ',20,.9)';
        g.beginPath(); g.ellipse(x0 + th + rnd(i + 50) * (L - th * 3), cy + (rnd(i + 80) - 0.5) * th * 0.8, th * (0.3 + 0.5 * rnd(i + 20)) * (0.6 + e), th * 0.35, 0, 0, 7); g.fill();
      }
      var coat = { paint: '#1f74d6', grease: '#d9a400', galv: '#b8c4cc' }[v.pid];
      if (coat) {
        g.strokeStyle = coat; g.lineWidth = 4; g.strokeRect(x0 - 3, cy - th * 1.2 - 3, L + 6, th * 2.4 + 6);
        text(g, v.pid === 'galv' ? 'Zinc layer (oxidised first, protects iron)' : v.pid === 'paint' ? 'Paint layer blocks air and water' : 'Grease layer blocks air and water', cx, cy + th * 2.6, '#002147', fs, 'center', true);
      }
      if (v.pid === 'noair') { g.fillStyle = 'rgba(217,164,0,.35)'; g.fillRect(x0 - 10, cy - th * 3, L + 20, th * 1.2); text(g, 'Oil layer stops air dissolving in the water', cx, cy - th * 2.2, '#7a5b00', fs, 'center', true); }
      if (v.pid === 'dry') text(g, 'Anhydrous CaCl₂ absorbs moisture', cx, cy + th * 2.6, '#002147', fs, 'center', true);
      text(g, 'Iron (Fe)', x0 + L * 0.15, cy - th * 1.6, '#182c46', fs, 'center', true);
      if (e > 0.05) text(g, 'Rust: Fe₂O₃·xH₂O', x0 + L * 0.6, cy + th * 1.9, '#8a3a10', fs, 'center', true);
    } else {
      var R = Math.min(w * 0.3, h * 0.3, 200), col = [Math.round(232 - 60 * e), Math.round(180 - 70 * e), Math.round(60 - 20 * e)];
      g.fillStyle = 'rgb(' + col.join(',') + ')'; g.beginPath(); g.ellipse(cx, cy, R, R * 0.35, 0, 0, 7); g.fill();
      for (var j = 0; j < 18; j++) { g.fillStyle = 'rgba(255,240,180,' + (0.5 - 0.4 * e) + ')'; g.beginPath(); g.ellipse(cx + (rnd(j) - 0.5) * R * 1.5, cy + (rnd(j + 7) - 0.5) * R * 0.4, R * 0.15, R * 0.06, rnd(j + 3) * 3, 0, 7); g.fill(); }
      g.strokeStyle = '#7a8796'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy + R * 0.1, R * 1.1, R * 0.5, 0, 0, Math.PI); g.stroke();
      if (v.pid === 'airtight' || v.pid === 'n2') {
        g.strokeStyle = '#1f74d6'; g.lineWidth = 3; g.setLineDash([8, 5]); g.strokeRect(cx - R * 1.3, cy - R * 1.2, R * 2.6, R * 1.9); g.setLineDash([]);
        text(g, v.pid === 'n2' ? 'Sealed packet filled with N₂' : 'Airtight lid: little fresh O₂ enters', cx, cy - R * 1.3, '#1f74d6', fs, 'center', true);
      }
      if (v.pid === 'anti') text(g, 'Antioxidant is oxidised first', cx, cy - R * 1.3, '#13875b', fs, 'center', true);
      text(g, 'Fats / oils (e.g. chips)', cx, cy + R * 0.8, '#182c46', fs, 'center', true);
      if (e > 0.15) {
        g.strokeStyle = 'rgba(110,120,40,' + Math.min(0.8, e) + ')'; g.lineWidth = 2;
        for (var s = -1; s <= 1; s++) { g.beginPath(); for (var yy = 0; yy < R * 0.8; yy += 4) g.lineTo(cx + s * R * 0.5 + Math.sin(yy / 8 + tAnim * 3) * 5, cy - R * 0.3 - yy); g.stroke(); }
        text(g, 'Bad smell and taste', cx, cy - R * 0.6, '#6b6b10', fs, 'center', true);
      }
    }
    for (var m = 0; m < 14; m++) {
      var mx = (rnd(m) * w + tAnim * 30 * (0.5 + rnd(m + 30))) % w, my = 70 + rnd(m + 60) * (h * 0.3) + Math.sin(tAnim * 2 + m) * 6;
      if (m % 2 === 0) { if (air) mol(g, mx, my, 5, '#dc143c', '#dc143c'); else if (v.mode === 'ranc' && v.pid === 'n2') mol(g, mx, my, 5, '#2f5fb3', '#2f5fb3'); }
      else if (v.mode === 'rust' && wet && rnd(m + 5) < v.H / 100) mol(g, mx, my, 4, 0, 0, 'h2o');
    }
    mol(g, w - 120, h - 22, 5, '#dc143c', '#dc143c'); text(g, 'O₂', w - 110, h - 18, '#182c46', 11, 'left', true);
    if (v.mode === 'rust') { mol(g, w - 60, h - 22, 4, 0, 0, 'h2o'); text(g, 'H₂O', w - 50, h - 18, '#182c46', 11, 'left', true); }
    else { mol(g, w - 60, h - 22, 5, '#2f5fb3', '#2f5fb3'); text(g, 'N₂', w - 50, h - 18, '#182c46', 11, 'left', true); }
    var bw = Math.max(0, Math.min(w * 0.45, w - 170));
    g.fillStyle = '#e4ebf3'; g.fillRect(16, h - 30, bw, 10);
    g.fillStyle = v.mode === 'rust' ? '#a0461a' : '#8c8c20'; g.fillRect(16, h - 30, bw * e, 10);
    text(g, (v.mode === 'rust' ? 'Rusted ' : 'Oxidised ') + f(v.ext, 0) + '%', 16, h - 36, '#182c46', 11, 'left', true);
  }

  // [label, description, air, water, rate factor]
  var TUBES = { A: ['A', 'Tap water, open to air', true, true, 1], B: ['B', 'Boiled water + oil', false, true, 0], C: ['C', 'Dry air + CaCl₂', true, false, 0], D: ['D', 'Salt water, open to air', true, true, 3] };
  function tubeVal() { var t = TUBES[$('tube').value], d = +$('ix').value, k = 0.05 * t[4]; return { t: t, days: d, ext: 100 * (1 - Math.exp(-k * d)) }; }
  var trials = [];
  function drawInvestigation() {
    var o = resize($('investigation')); if (!o) return;
    var g = o.g, w = o.w, h = o.h; bg(g, w, h);
    var d = +$('ix').value, sel = $('tube').value;
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(18, w * 0.033)) + 'px system-ui'; g.textAlign = 'left';
    g.fillText('Which nail rusts? (after ' + d + ' days)', 16, 28, w - 32);
    var tw = Math.min(60, w / 10), top = 58, tb = h * 0.5;
    ['A', 'B', 'C', 'D'].forEach(function (k, i) {
      var t = TUBES[k], x = w * (0.14 + i * 0.24), ex = 1 - Math.exp(-0.05 * t[4] * d);
      g.strokeStyle = k === sel ? '#dc143c' : '#7a8796'; g.lineWidth = k === sel ? 3 : 2;
      g.beginPath(); g.moveTo(x - tw / 2, top); g.lineTo(x - tw / 2, tb - tw / 2); g.arc(x, tb - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(x + tw / 2, top); g.stroke();
      if (t[3]) {
        g.fillStyle = k === 'D' ? 'rgba(120,170,220,.5)' : 'rgba(80,150,230,.35)';
        g.fillRect(x - tw / 2 + 2, top + (tb - top) * 0.45, tw - 4, Math.max(0, (tb - top) * 0.55 - tw / 2));
        g.beginPath(); g.arc(x, tb - tw / 2, tw / 2 - 2, 0, Math.PI); g.fill();
      }
      if (k === 'B') { g.fillStyle = 'rgba(217,164,0,.75)'; g.fillRect(x - tw / 2 + 2, top + (tb - top) * 0.4, tw - 4, (tb - top) * 0.07); }
      if (k === 'C') { g.fillStyle = '#f2f2f2'; g.strokeStyle = '#aaa'; g.lineWidth = 1; for (var c = 0; c < 6; c++) { g.beginPath(); g.arc(x - tw * 0.3 + c * tw * 0.12, tb - tw * 0.25, tw * 0.1, 0, 7); g.fill(); g.stroke(); } }
      if (k === 'B' || k === 'C') { g.fillStyle = '#9a7a55'; g.fillRect(x - tw / 2 - 3, top - 10, tw + 6, 12); }
      g.fillStyle = ex > 0.05 ? 'rgb(' + Math.round(140 + 30 * (1 - ex)) + ',' + Math.round(70 + 60 * (1 - ex)) + ',' + Math.round(40 + 100 * (1 - ex)) + ')' : '#8e96a3';
      g.fillRect(x - 3, top + 10, 6, Math.max(0, tb - top - tw * 0.6));
      text(g, 'Tube ' + k, x, tb + 18, '#002147', 12, 'center', true);
      text(g, (t[2] ? 'air ✓' : 'air ✗') + ' ' + (t[3] ? 'water ✓' : 'water ✗'), x, tb + 33, '#63758b', 11, 'center', false);
    });
    var L = 50, R = w - 16, T = tb + 52, B = h - 26;
    if (B - T < 40) return;
    g.strokeStyle = '#dce4ee'; g.lineWidth = 1; g.fillStyle = '#63758b'; g.font = '11px system-ui';
    [0, 50, 100].forEach(function (p) { var y = B - p / 100 * (B - T); g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); g.textAlign = 'right'; g.fillStyle = '#63758b'; g.fillText(p + '%', L - 6, y + 4); });
    if (!trials.length) { text(g, 'Recorded trials appear here as bars (% rusted)', (L + R) / 2, (T + B) / 2, '#63758b', 12, 'center', false); return; }
    var bwid = (R - L) / 8;
    trials.forEach(function (t, i) {
      var bh = t.ext / 100 * (B - T); g.fillStyle = '#a0461a'; g.fillRect(L + i * bwid + 6, B - bh, Math.max(0, bwid - 12), bh);
      text(g, t.t[0] + ' ' + t.days + 'd', L + i * bwid + bwid / 2, B + 14, '#182c46', 11, 'center', true);
    });
  }

  function update() {
    var v = val(), rust = v.mode === 'rust';
    $('xout').textContent = v.days + (v.days === 1 ? ' day' : ' days'); $('yout').textContent = +$('y').value + ' %'; $('tout').textContent = v.T + ' °C';
    $('r1l').textContent = rust ? 'Surface rusted' : 'Fat oxidised';
    $('r1').textContent = f(v.ext, 1) + ' %';
    $('r2').textContent = '× ' + f(v.rel, 2) + ' (vs bare, 25 °C, humid)';
    $('r3').textContent = obs(v);
    $('state').textContent = v.k === 0 ? 'Oxidation stopped' : v.ext < 15 ? 'Slow oxidation' : v.ext < 50 ? 'Noticeable damage' : 'Severe damage';
    var work = '<br><small>% = 100(1 − e<sup>−kt</sup>) = 100(1 − e<sup>−' + f(v.k, 4) + '×' + v.days + '</sup>) = ' + f(v.ext, 1) + '%</small>';
    $('equation').innerHTML = (rust ? '4Fe + 3O₂ + 2xH₂O → 2Fe₂O₃·xH₂O (rust)' : 'Fats/oils + O₂ → oxidised products (rancid smell and taste)') + work;
    $('caption').textContent = (rust ? 'Iron + oxygen + water → rust' : 'Fats + oxygen → rancid food') + ': ' + f(v.ext, 0) + '% after ' + v.days + ' d';
    var ins;
    if (rust) {
      if (v.pid === 'noair') ins = 'With <strong>no dissolved oxygen</strong> (water boiled, oil layer on top) iron cannot rust, even though it is wet.';
      else if (v.pid === 'dry' || v.H <= 40) ins = 'Without <strong>moisture</strong> iron does not rust: rusting needs both oxygen and water. ' + (v.pid === 'dry' ? 'Anhydrous calcium chloride keeps the air dry.' : 'Raise the humidity above about 40% to see rust form.');
      else if (v.pid === 'salt') ins = 'Salt water <strong>speeds up</strong> corrosion, which is why cars, ships and bridges near the sea rust faster.';
      else if (v.pid === 'galv') ins = '<strong>Galvanising</strong> coats iron with zinc. Zinc is more reactive, so it is oxidised instead of iron, even if the coating is scratched.';
      else if (v.pid !== 'none') ins = 'A coat of <strong>paint or grease</strong> keeps air and water away from the iron surface, so rusting almost stops.';
      else ins = 'Bare iron in moist air slowly forms reddish-brown, flaky <strong>rust</strong> (hydrated iron(III) oxide). Rust flakes off and exposes fresh iron, so corrosion continues and weakens car bodies, bridges and railings. Warmer, wetter air makes it faster.';
    } else {
      if (v.pid === 'n2') ins = 'Chips makers flush packets with <strong>nitrogen</strong>, an unreactive gas, so there is almost no oxygen to oxidise the oil.';
      else if (v.pid === 'anti') ins = '<strong>Antioxidants</strong> are added to foods containing fats and oils to slow their oxidation.';
      else if (v.pid === 'airtight') ins = 'Keeping food in <strong>airtight containers</strong> limits fresh oxygen, so rancidity is slowed.';
      else ins = 'When fats and oils are <strong>oxidised</strong> they become rancid: their smell and taste change. ' + (v.T <= 10 ? 'Refrigeration (low temperature) slows the reaction.' : 'Lower the temperature, as in a refrigerator, to slow it.');
    }
    $('insight').innerHTML = ins;
    $('ixout').textContent = $('ix').value + ' days';
    if (reduce) drawModel(v);
    drawInvestigation();
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; tAnim += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }
  $('mode').addEventListener('change', function () { fillProt(); update(); });
  ['prot', 'x', 'y', 't', 'tube', 'ix'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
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
      [i + 1, t.t[0], t.t[2] ? 'Yes' : 'No', t.t[3] ? 'Yes' : 'No', t.days, f(t.ext, 1), t.ext < 2 ? 'No rust' : t.ext < 30 ? 'Some rust' : 'Heavy rust'].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = tubeVal(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked'), msg = 'Tube ' + v.t[0] + ' after ' + v.days + ' days: ' + f(v.ext, 1) + '% rusted.';
    var by = {}; trials.forEach(function (t) { if (t.days === v.days) by[t.t[0]] = t; });
    if (by.A && by.B && by.C) {
      msg = 'At ' + v.days + ' days: A ' + f(by.A.ext, 0) + '%, B ' + f(by.B.ext, 0) + '%, C ' + f(by.C.ext, 0) + '%. Only A rusted, so iron needs both air and water. ' +
        (pick ? (pick.value === 'A' ? 'Your prediction was correct.' : 'Compare with your prediction: B lacks air and C lacks water.') : 'Choose a prediction to compare.');
      if (by.D) msg += ' Salt water (D) rusted even faster: ' + f(by.D.ext, 0) + '%.';
    } else msg += ' Record tubes A, B and C for ' + v.days + ' days to compare.' + (pick ? '' : ' Choose a prediction too.');
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });
  window.addEventListener('resize', function () { update(); if (reduce) drawModel(val()); });
  fillProt(); update();
  if (!reduce) requestAnimationFrame(frame); else drawModel(val());
})();
