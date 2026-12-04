/* Activity 3: carbon resistor colour code. Bands: 1st digit a, 2nd digit b, multiplier 10^c, tolerance.
   R = (10a + b) × 10^c Ω. Gold/silver as multiplier: × 0.1 / × 0.01. Tolerance: gold 5%, silver 10%, none 20%.
   Tap a band on the canvas, then a colour swatch (or use the selects). Challenge mode asks for a target value. */
(function () {
  var C = LAB.COLORS;
  var COL = [
    { n: 'Black', hex: '#1b1b1b' }, { n: 'Brown', hex: '#7b3f13' }, { n: 'Red', hex: '#d7261e' }, { n: 'Orange', hex: '#f07c00' },
    { n: 'Yellow', hex: '#f5c400' }, { n: 'Green', hex: '#1f8a3b' }, { n: 'Blue', hex: '#1f5fd6' }, { n: 'Violet', hex: '#7c3aed' },
    { n: 'Grey', hex: '#8a8f98' }, { n: 'White', hex: '#f7f7f7' },
  ];
  var GOLD = { n: 'Gold', hex: '#c9a227' }, SILVER = { n: 'Silver', hex: '#b9bec6' }, NONE = { n: 'No band', hex: null };
  // options for each band: [value, swatch]
  var OPTS = [
    COL.slice(1).map(function (c, i) { return { v: i + 1, c: c, t: String(i + 1) }; }),
    COL.map(function (c, i) { return { v: i, c: c, t: String(i) }; }),
    COL.map(function (c, i) { return { v: i, c: c, t: '×10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'][i] }; }).concat([{ v: -1, c: GOLD, t: '×0.1' }, { v: -2, c: SILVER, t: '×0.01' }]),
    [{ v: 5, c: GOLD, t: '±5%' }, { v: 10, c: SILVER, t: '±10%' }, { v: 20, c: NONE, t: '±20%' }],
  ];
  var NAMES = ['1st digit', '2nd digit', 'multiplier', 'tolerance'];
  var TARGETS = [[10, 5], [47, 5], [100, 10], [220, 5], [330, 5], [470, 20], [680, 10], [1000, 5], [2200, 5], [4700, 10], [10000, 5], [33000, 5], [56000, 20], [100000, 5], [1e6, 10], [2.2, 5], [4.7, 10], [8.2, 5]];
  var st, s = 1, band = [4, 7, 2, 5], selBand = 0, mode = 'read', target = null, solvedN = 0, hits = [], swatches = [];

  function opt(i) { return OPTS[i].filter(function (o) { return o.v === band[i]; })[0]; }
  function value() { return (10 * band[0] + band[1]) * Math.pow(10, band[2]); }
  function fmt(r) {
    var v;
    if (r >= 1e6) v = (+(r / 1e6).toPrecision(3)) + ' MΩ';
    else if (r >= 1e3) v = (+(r / 1e3).toPrecision(3)) + ' kΩ';
    else v = (+r.toPrecision(3)) + ' Ω';
    return v;
  }
  function mulText(c) { return c === -1 ? '× 0.1' : c === -2 ? '× 0.01' : '× 10' + (c ? '<sup>' + c + '</sup>' : '<sup>0</sup>'); }

  function newTarget() {
    var t; do { t = TARGETS[Math.floor(Math.random() * TARGETS.length)]; } while (target && t[0] === target[0] && t[1] === target[1]);
    target = t; status();
  }
  function matches() { return target && Math.abs(value() - target[0]) < target[0] * 1e-9 && band[3] === target[1]; }
  function status() {
    var el = LAB.$('k-status');
    el.style.display = mode === 'make' ? '' : 'none';
    if (mode !== 'make' || !target) return;
    if (matches()) { el.className = 'status ok'; el.innerHTML = '<b>Correct!</b> ' + fmt(target[0]) + ' ± ' + target[1] + '%. Press New target for another.'; }
    else el.className = 'status', el.innerHTML = 'Set the bands to make <b>' + fmt(target[0]) + ' ± ' + target[1] + '%</b>.';
  }

  function syncSelects() {
    for (var i = 0; i < 4; i++) LAB.$('k-b' + i).value = String(band[i]);
  }

  function update() {
    var r = value(), tol = band[3], o = [opt(0), opt(1), opt(2), opt(3)];
    LAB.$('k-dig').textContent = band[0] + ' and ' + band[1] + '  (' + o[0].c.n + ', ' + o[1].c.n + ')';
    LAB.$('k-mul').innerHTML = mulText(band[2]) + ' (' + o[2].c.n + ')';
    LAB.$('k-tol').textContent = '± ' + tol + '% (' + o[3].c.n + ')';
    LAB.$('k-R').textContent = fmt(r) + ' ± ' + tol + '%';
    LAB.$('k-formula').innerHTML = '<span class="eq">R = (10a + b) × 10<sup>c</sup></span><br>= (10 × ' + band[0] + ' + ' + band[1] + ') ' + mulText(band[2]) + ' Ω = <b>' + fmt(r) + '</b>' +
      '<br>± ' + tol + '% means anything from <b>' + fmt(r * (1 - tol / 100)) + '</b> to <b>' + fmt(r * (1 + tol / 100)) + '</b>';
    var t = 'Carbon resistors are small and cheap, so their value is printed as <b>coloured bands</b>. The first two bands are <b>digits</b>, the third is the <b>power of ten</b> to multiply by, and the fourth is the <b>tolerance</b>. Remember the order with "<b>B B ROY</b> of <b>G</b>reat <b>B</b>ritain had a <b>V</b>ery <b>G</b>ood <b>W</b>ife": Black 0, Brown 1, Red 2 … White 9.';
    if (band[2] < 0) t += ' A <b>gold or silver third band</b> divides by 10 or 100, for values below 10 Ω.';
    else if (band[3] === 20) t += ' <b>No fourth band</b> means the cheapest tolerance, ±20%.';
    else t += ' This resistor is ' + o[0].c.n.toLowerCase() + ', ' + o[1].c.n.toLowerCase() + ', ' + o[2].c.n.toLowerCase() + ': digits ' + band[0] + band[1] + ' followed by ' + (band[2] > 0 ? band[2] + ' zero' + (band[2] > 1 ? 's' : '') : 'no zeros') + '.';
    if (mode === 'make') t = 'Challenge: work backwards from the value. Write it as two digits followed by some zeros (or a decimal), then pick the colours. ' + (solvedN ? 'Solved so far: <b>' + solvedN + '</b>.' : '');
    LAB.$('k-explain').innerHTML = t;
    syncSelects();
    status();
  }

  function setBand(i, v) {
    var was = matches();
    band[i] = v; selBand = i;
    if (!was && matches()) solvedN++;
    update();
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var k = LAB.clamp(s * 1.2, 0.75, 1.35);
    var bw = Math.min(w - 90, 440 * k), bh = 74 * k, bx = (w - bw) / 2, by = Math.max(124, h * 0.3);
    // value pill
    var r = value();
    if (mode === 'make' && target) LAB.pill(ctx, 'Make: ' + fmt(target[0]) + ' ± ' + target[1] + '%', w / 2, 70, { size: 13, bg: matches() ? '#117a4f' : C.oxford });
    LAB.pill(ctx, fmt(r) + ' ± ' + band[3] + '%', w / 2, by - 30 - (mode === 'make' ? 0 : 0), { size: 16, bg: '#fff', color: C.oxford });
    // leads
    ctx.strokeStyle = '#9aa3ae'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(16, by + bh / 2); ctx.lineTo(bx + 6, by + bh / 2); ctx.moveTo(bx + bw - 6, by + bh / 2); ctx.lineTo(w - 16, by + bh / 2); ctx.stroke();
    // body
    var g = ctx.createLinearGradient(0, by, 0, by + bh);
    g.addColorStop(0, '#f5e3c4'); g.addColorStop(0.5, '#e6c89a'); g.addColorStop(1, '#c9a676');
    ctx.fillStyle = g; LAB.roundRect(ctx, bx, by, bw, bh, bh * 0.45); ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,.25)'; ctx.lineWidth = 1.2; ctx.stroke();
    // bands
    var pos = [0.22, 0.35, 0.48, 0.77], wB = Math.max(12, bw * 0.065);
    hits = [];
    pos.forEach(function (p, i) {
      var x = bx + bw * p - wB / 2, o = opt(i), sel = i === selBand;
      if (o.c.hex) { ctx.fillStyle = o.c.hex; ctx.fillRect(x, by + 1, wB, bh - 2); }
      else { ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.strokeRect(x, by + 4, wB, bh - 8); ctx.restore(); }
      if (sel) { ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 3; LAB.roundRect(ctx, x - 4, by - 6, wB + 8, bh + 12, 5); ctx.stroke(); ctx.restore(); }
      hits.push([x - 8, by - 10, wB + 16, bh + 20]);
      var ly = by + bh + 18;
      LAB.label(ctx, o.t, x + wB / 2, ly, { size: 12, weight: 800, color: sel ? C.pos : C.oxford });
      if (w > 480) LAB.label(ctx, NAMES[i], x + wB / 2, ly + 17, { size: 10, color: C.muted });
    });
    // palette for the selected band
    var opts = OPTS[selBand], n = opts.length, perRow = w < 560 ? Math.min(6, n) : Math.min(12, n);
    var gap = 6, sw = Math.min(54, (w - 28 - gap * (perRow - 1)) / perRow), shh = 44;
    var rows = Math.ceil(n / perRow), py = by + bh + 50 + (w > 480 ? 10 : 0);
    if (py + rows * (shh + gap) + 14 > h) py = h - rows * (shh + gap) - 14;
    LAB.label(ctx, 'colours for the ' + NAMES[selBand] + ' band', w / 2, py - 12, { size: 11, color: C.oxford, weight: 700 });
    swatches = [];
    opts.forEach(function (o, j) {
      var row = Math.floor(j / perRow), col = j % perRow, inRow = Math.min(perRow, n - row * perRow);
      var x = (w - (inRow * sw + (inRow - 1) * gap)) / 2 + col * (sw + gap), y = py + row * (shh + gap);
      var on = o.v === band[selBand];
      ctx.save();
      if (o.c.hex) { ctx.fillStyle = o.c.hex; LAB.roundRect(ctx, x, y, sw, shh, 9); ctx.fill(); }
      else { ctx.fillStyle = '#fff'; LAB.roundRect(ctx, x, y, sw, shh, 9); ctx.fill(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(0,33,71,.4)'; ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = on ? C.oxford : 'rgba(0,33,71,.18)'; ctx.lineWidth = on ? 3 : 1; LAB.roundRect(ctx, x, y, sw, shh, 9); ctx.stroke();
      var dark = ['Black', 'Brown', 'Red', 'Green', 'Blue', 'Violet', 'Grey'].indexOf(o.c.n) >= 0;
      LAB.label(ctx, o.t, x + sw / 2, y + shh / 2 - 6, { size: 11.5, weight: 800, color: dark ? '#fff' : C.oxford });
      LAB.label(ctx, o.c.n === 'No band' ? 'none' : o.c.n, x + sw / 2, y + shh / 2 + 10, { size: 9, color: dark ? 'rgba(255,255,255,.85)' : C.muted });
      swatches.push([x, y, sw, shh, o.v]);
    });
  }

  function inBox(p, b) { return p.x >= b[0] && p.x <= b[0] + b[2] && p.y >= b[1] && p.y <= b[1] + b[3]; }

  LAB.register('code', {
    init: function () {
      var canvas = LAB.$('c-code');
      st = LAB.canvas(canvas, function (x) { st = x; });
      for (var i = 0; i < 4; i++) (function (i) {
        var el = LAB.$('k-b' + i);
        el.innerHTML = OPTS[i].map(function (o) { return '<option value="' + o.v + '">' + o.c.n + ' (' + o.t + ')</option>'; }).join('');
        el.addEventListener('change', function () { setBand(i, +el.value); });
      })(i);
      LAB.drag(canvas, {
        hover: function (p) { return hits.some(function (b) { return inBox(p, b); }) || swatches.some(function (b) { return inBox(p, b); }); },
        down: function (p) {
          for (var i = 0; i < hits.length; i++) if (inBox(p, hits[i])) { selBand = i; update(); return; }
          for (var j = 0; j < swatches.length; j++) if (inBox(p, swatches[j])) { setBand(selBand, swatches[j][4]); return; }
          return false;
        },
      });
      LAB.seg('k-mode', function (v) {
        mode = v; LAB.$('k-chal').style.display = v === 'make' ? '' : 'none';
        if (v === 'make') { newTarget(); band = [1, 0, 0, 20]; selBand = 0; }
        update();
      });
      LAB.$('k-new').addEventListener('click', function () { newTarget(); update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
