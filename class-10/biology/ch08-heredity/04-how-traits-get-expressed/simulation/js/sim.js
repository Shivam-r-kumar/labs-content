(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAVY = '#002147', RED = '#c8102e', GREEN = '#2e8b3a', GOLD = '#d9a400', BLUE = '#1f74d6', GREY = '#8a97a8';
  var K = 0.05;              // hormone saturation constant (per % enzyme activity)
  var MIN_H = 25, MAX_H = 150; // dwarf vs tall pea plant height, cm

  // Model: each gene copy directs the making of the enzyme. A T copy gives 50 % of the
  // activity of a TT plant; a t copy gives 50 % × its efficiency. Hormone output saturates
  // (enzyme is not limiting once enough is present), so one T copy is enough for tallness.
  function model(a, b, eff) {
    var act = [a, b].reduce(function (s, x) { return s + (x === 'T' ? 50 : 50 * eff / 100); }, 0);
    var hormone = 100 * (1 - Math.exp(-K * act)) / (1 - Math.exp(-K * 100));
    var height = MIN_H + (MAX_H - MIN_H) * hormone / 100;
    var geno = (a === 'T' || b === 'T') ? (a === b ? 'TT' : 'Tt') : 'tt';
    return { a: a, b: b, eff: eff, act: act, hormone: hormone, height: height, geno: geno, trait: height >= 100 ? 'Tall' : height >= 60 ? 'Medium' : 'Short (dwarf)' };
  }
  function val() { var v = model($('a').value, $('b').value, +$('e').value); v.focus = $('focus').value; return v; }
  function f(x, d) { return Number(x.toFixed(d)).toString(); }

  function resize(c) {
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    return { g: g, w: w, h: h };
  }
  function text(g, s, x, y, col, size, align, bold) {
    g.font = (bold ? '700 ' : '600 ') + size + 'px system-ui'; g.textAlign = align || 'center';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, x, y);
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    var an = Math.atan2(y2 - y1, x2 - x1), s = 9; g.fillStyle = col; g.beginPath(); g.moveTo(x2, y2);
    g.lineTo(x2 - s * Math.cos(an - 0.5), y2 - s * Math.sin(an - 0.5)); g.lineTo(x2 - s * Math.cos(an + 0.5), y2 - s * Math.sin(an + 0.5)); g.fill();
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  var t = 0, last = 0;
  var STEPS = { gene: 'Gene pair', enzyme: 'Enzyme made', hormone: 'Hormone made', trait: 'Height' };

  function drawPlant(g, x, base, hpx, s, v) {
    g.strokeStyle = GREEN; g.lineWidth = 4; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - hpx); g.stroke();
    var n = Math.max(2, Math.round(hpx / 26));
    for (var i = 1; i <= n; i++) {
      var y = base - hpx * i / (n + 0.4), sd = i % 2 ? 1 : -1, L = 12 * s + 4;
      g.fillStyle = '#4caf50'; g.beginPath(); g.ellipse(x + sd * L, y, L, 5 * s + 2, sd * -0.4, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#e9d8f5'; g.strokeStyle = '#9b59b6'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, base - hpx - 5, 6, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#8d6e4f'; g.fillRect(x - 34, base, 68, 8);
  }

  function drawModel(v) {
    var R = resize($('model')); if (!R) return;
    var g = R.g, w = R.w, h = R.h, top = 100;
    var dim = function (k) { return v.focus === 'all' || v.focus === k ? 1 : 0.25; };
    var colW = w / 4, cy = top + (h - top) * 0.42, s = Math.min(1, w / 700);
    text(g, 'DNA (gene)  →  protein (enzyme)  →  growth hormone  →  trait', w / 2, 26, NAVY, Math.max(11, 14 * s), 'center', true);

    // 1. chromosome pair
    g.globalAlpha = dim('gene');
    var cx = colW * 0.5, ch = Math.min(150, (h - top) * 0.55);
    [[v.a, -1, 'father'], [v.b, 1, 'mother']].forEach(function (c) {
      var x = cx + c[1] * 18 * (0.6 + s * 0.6);
      rr(g, x - 7, cy - ch / 2, 14, ch, 7); g.fillStyle = c[1] < 0 ? '#b9d3f2' : '#f5c3cf'; g.fill();
      g.fillStyle = c[0] === 'T' ? GREEN : RED; g.fillRect(x - 7, cy - 10, 14, 20);
      text(g, c[0], x, cy + 5, '#fff', 13, 'center', true);
      text(g, c[2], x, cy + ch / 2 + 16, GREY, 10);
    });
    text(g, 'Gene pair: ' + v.geno, cx, cy - ch / 2 - 10, NAVY, 12, 'center', true);
    g.globalAlpha = 1;

    // arrows between stages
    var ay = cy;
    [1, 2, 3].forEach(function (i) { arrow(g, colW * i - colW * 0.18, ay, colW * i + colW * 0.12, ay, '#9fb0c4'); });

    // 2. enzyme molecules: T copies -> active (green); t copies -> partly active (red, faded)
    g.globalAlpha = dim('enzyme');
    var ex = colW * 1.5, box = Math.min(colW * 0.8, 130);
    rr(g, ex - box / 2, cy - box / 2, box, box, 12); g.fillStyle = '#f4f8fd'; g.fill(); g.strokeStyle = '#dce4ee'; g.stroke();
    var cols = 4, per = 6, list = [];
    [v.a, v.b].forEach(function (al) { for (var i = 0; i < per; i++) list.push(al); });
    list.forEach(function (al, i) {
      var gx = ex - box / 2 + box * ((i % cols) + 0.5) / cols, gy = cy - box / 2 + box * (Math.floor(i / cols) + 0.5) / 3;
      var wob = reduce ? 0 : Math.sin(t * 2 + i) * 2, r = box / 11;
      var active = al === 'T' ? 1 : v.eff / 100;
      g.fillStyle = al === 'T' ? GREEN : RED; g.globalAlpha = dim('enzyme') * (0.25 + 0.75 * active);
      g.beginPath(); g.arc(gx + wob, gy, r, 0.4, Math.PI * 2 - 0.4); g.lineTo(gx + wob, gy); g.closePath(); g.fill();
    });
    g.globalAlpha = dim('enzyme');
    text(g, 'Enzyme', ex, cy - box / 2 - 10, NAVY, 12, 'center', true);
    text(g, f(v.act, 0) + ' % activity', ex, cy + box / 2 + 16, GREEN, 11, 'center', true);
    g.globalAlpha = 1;

    // 3. hormone particles streaming out (count proportional to hormone made)
    g.globalAlpha = dim('hormone');
    var hx = colW * 2.5, nH = Math.round(v.hormone / 5);
    for (var j = 0; j < nH; j++) {
      var ph = ((reduce ? 0.37 * j : t * 0.25 + j * 0.37) % 1), ang = j * 2.4;
      var px = hx + Math.cos(ang) * box * 0.35 * ph, py = cy + Math.sin(ang) * box * 0.35 * ph;
      g.fillStyle = GOLD; g.beginPath(); g.arc(px, py, 3.5 + s, 0, Math.PI * 2); g.fill();
    }
    text(g, 'Growth hormone', hx, cy - box / 2 - 10, NAVY, 12, 'center', true);
    text(g, f(v.hormone, 0) + ' % of TT level', hx, cy + box / 2 + 16, '#9a7300', 11, 'center', true);
    g.globalAlpha = 1;

    // 4. plant
    g.globalAlpha = dim('trait');
    var px0 = colW * 3.5, base = h - 26, avail = base - top + 20;
    var hp = avail * v.height / MAX_H;
    drawPlant(g, px0, base, hp, s, v);
    g.strokeStyle = '#c4cfdc'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(px0 - colW * 0.45, base - avail); g.lineTo(px0 + colW * 0.45, base - avail); g.stroke(); g.setLineDash([]);
    text(g, 'TT height', px0 + colW * 0.45, base - avail - 5, GREY, 10, 'right');
    text(g, f(v.height, 0) + ' cm · ' + v.trait, px0, base + 20, v.trait === 'Tall' ? GREEN : RED, 12, 'center', true);
    g.globalAlpha = 1;
  }

  var trials = [];
  function drawInvestigation() {
    var R = resize($('investigation')); if (!R) return;
    var g = R.g, w = R.w, h = R.h, L = 50, Rt = w - 16, T = 40, B = h - 44;
    text(g, 'Plant height for each trial', w / 2, 24, NAVY, 14, 'center', true);
    g.strokeStyle = '#9fb0c4'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(Rt, B); g.stroke();
    for (var c = 0; c <= MAX_H; c += 50) { var y = B - c / MAX_H * (B - T); text(g, c + ' cm', L - 6, y + 4, GREY, 10, 'right'); g.strokeStyle = '#eef2f7'; g.beginPath(); g.moveTo(L + 1, y); g.lineTo(Rt, y); g.stroke(); }
    if (!trials.length) { text(g, 'Record trials to compare TT, Tt and tt', (L + Rt) / 2, (T + B) / 2, GREY, 13); return; }
    var bw = (Rt - L) / 8;
    trials.forEach(function (tr, i) {
      var x = L + bw * i + bw * 0.18, bh = tr.height / MAX_H * (B - T);
      g.fillStyle = tr.trait === 'Tall' ? GREEN : tr.trait === 'Medium' ? GOLD : RED;
      g.fillRect(x, B - bh, bw * 0.64, bh);
      text(g, tr.geno, x + bw * 0.32, B + 16, NAVY, 12, 'center', true);
      text(g, tr.eff + '%', x + bw * 0.32, B + 31, GREY, 10);
      text(g, f(tr.height, 0), x + bw * 0.32, B - bh - 5, NAVY, 11);
    });
  }

  function syncOut() {
    ['', 'i'].forEach(function (p) { $(p + 'eout').textContent = $(p + 'e').value + ' %'; });
  }
  function update() {
    var v = val(); syncOut();
    $('r1').textContent = v.geno + (v.geno === 'Tt' ? ' (hybrid)' : ' (pure)');
    $('r2').textContent = f(v.act, 0) + ' %';
    $('r3').textContent = f(v.hormone, 0) + ' %';
    $('r4').textContent = f(v.height, 0) + ' cm';
    $('state').textContent = v.trait;
    $('phase').textContent = v.focus === 'all' ? 'All steps' : STEPS[v.focus];
    $('equation').textContent = 'Enzyme = ' + (v.a === 'T' ? 50 : f(50 * v.eff / 100, 1)) + ' + ' + (v.b === 'T' ? 50 : f(50 * v.eff / 100, 1)) + ' = ' + f(v.act, 0) + ' % → hormone ' + f(v.hormone, 0) + ' % → height ' + f(v.height, 0) + ' cm';
    $('caption').textContent = v.geno + ': ' + v.trait.toLowerCase() + ' plant';
    var ins = {
      all: 'Each body cell has <strong>two copies</strong> of every gene, one from each parent. The gene is the information to make a protein. Here the protein is an <strong>enzyme</strong> that makes a plant <strong>growth hormone</strong>; more hormone means a taller plant.',
      gene: 'The two copies sit at the same place on a pair of chromosomes — one chromosome from the male germ cell, one from the female. Each germ cell carries only <strong>one</strong> copy, so the offspring gets one from each parent.',
      enzyme: 'A change in the DNA of the gene (allele <strong>t</strong>) changes the protein it makes, giving an enzyme that works <strong>less efficiently</strong>. Here each t copy works at ' + v.eff + ' % of normal.',
      hormone: 'The enzyme catalyses the making of growth hormone. Once enough enzyme is present the hormone level levels off, so halving the enzyme does <strong>not</strong> halve the hormone.',
      trait: 'Hormone level controls how much the stem grows. Height is the visible <strong>trait</strong>: tall (≈150 cm) or dwarf (≈25 cm) in Mendel\'s pea plants.'
    }[v.focus];
    var extra = v.geno === 'Tt' && v.trait === 'Tall' ? ' With <strong>one T copy</strong> the plant still makes ' + f(v.hormone, 0) + ' % of the normal hormone, so it is tall: <strong>tallness is dominant</strong>, t is recessive.' :
      v.geno === 'tt' ? (v.eff >= 50 ? ' Even tt is fairly tall when the altered enzyme still works at ' + v.eff + ' %: the trait depends on how well the protein works.' : ' Both copies are altered, so little hormone is made and the plant is short — the recessive trait shows only in tt.') :
      v.geno === 'TT' ? ' Two normal copies give full enzyme activity and a tall plant.' :
      ' With such a weak altered enzyme, one T copy is only just enough for this height.';
    $('insight').innerHTML = ins + extra;
    if (reduce) drawModel(v);
    drawInvestigation();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (!$('explore').hidden) drawModel(val());
    requestAnimationFrame(frame);
  }

  // controls: explore and investigate share state
  [['a', 'ia'], ['b', 'ib'], ['e', 'ie']].forEach(function (p) {
    $(p[0]).addEventListener('input', function () { $(p[1]).value = this.value; update(); });
    $(p[0]).addEventListener('change', function () { $(p[1]).value = this.value; update(); });
    $(p[1]).addEventListener('input', function () { $(p[0]).value = this.value; update(); });
    $(p[1]).addEventListener('change', function () { $(p[0]).value = this.value; update(); });
  });
  $('ib').value = $('b').value;
  $('focus').addEventListener('change', update);
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-page]').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.lab').forEach(function (p) { p.hidden = p.id !== b.dataset.page; });
      update(); if (reduce) drawModel(val());
    });
  });

  function render() {
    var body = $('trials'); body.textContent = '';
    if (!trials.length) { var td = body.insertRow().insertCell(); td.colSpan = 7; td.textContent = 'No readings yet'; return; }
    trials.forEach(function (x, i) {
      var tr = body.insertRow();
      [i + 1, x.geno, x.eff, f(x.act, 0), f(x.hormone, 0), f(x.height, 0), x.trait].forEach(function (c) { tr.insertCell().textContent = String(c); });
    });
  }
  $('record').addEventListener('click', function () {
    var v = val(); trials.push(v); if (trials.length > 8) trials.shift(); render(); drawInvestigation();
    var pick = document.querySelector('input[name=pred]:checked');
    var find = function (gt) { return trials.filter(function (x) { return x.geno === gt; }).pop(); };
    var TT = find('TT'), Tt = find('Tt'), tt = find('tt');
    var msg = 'Recorded ' + v.geno + ': ' + f(v.height, 0) + ' cm (' + v.trait.toLowerCase() + ').';
    if (TT && Tt && tt) {
      msg = 'TT ' + f(TT.height, 0) + ' cm, Tt ' + f(Tt.height, 0) + ' cm, tt ' + f(tt.height, 0) + ' cm. ';
      var ok = Tt.trait === 'Tall';
      msg += pick ? (pick.value === 'tall' && ok ? 'Your prediction was right: one normal copy makes enough enzyme, so Tt is tall (dominant).' :
        'Compare with your prediction: Tt came out ' + Tt.trait.toLowerCase() + ' because hormone output levels off once enough enzyme is made.') : 'Now choose a prediction to compare.';
    } else msg += ' Still to record: ' + ['TT', 'Tt', 'tt'].filter(function (g) { return !find(g); }).join(', ') + '.' + (pick ? '' : ' Choose a prediction too.');
    $('feedback').textContent = msg;
  });
  $('clear').addEventListener('click', function () { trials = []; render(); drawInvestigation(); $('feedback').textContent = 'Readings cleared. Start a new investigation.'; });

  window.addEventListener('resize', function () { update(); if (reduce) drawModel(val()); });
  update();
  if (reduce) drawModel(val()); else requestAnimationFrame(frame);
})();
