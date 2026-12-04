(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
/* Digestive system simulation — Class 10 Science, Ch 5 Life Processes.
   Meal: 60 g starch, 20 g protein, 20 g fat. Plausible teaching model (not clinical data). */
(function () {
  'use strict';
  var MEAL = { s: 60, p: 20, f: 20 };
  var COL = { s: '#1f74d6', p: '#dc143c', f: '#e6a514' };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var paused = false;

  function model(chew, bile, enz, villi) {
    var e = enz / 100, b = bile / 100, v = villi / 100;
    var mouth = 0.30 * (1 - Math.exp(-chew / 12));            // salivary amylase: starch -> sugar
    var intest = 0.12 + 0.85 * e;                              // pancreatic + intestinal juice
    var sD = Math.min(0.98, mouth + (1 - mouth) * intest);
    var pepsin = 0.30;                                         // stomach: pepsin + HCl
    var pD = Math.min(0.98, pepsin + (1 - pepsin) * intest);
    var emul = 0.15 + 0.85 * b;                                // bile salts emulsify fat
    var fD = Math.min(0.97, emul * (0.08 + 0.89 * e));         // lipase works on emulsified fat
    var A = 0.98 * (1 - Math.exp(-3.5 * v)) / (1 - Math.exp(-3.5)); // villi surface -> absorption
    var r = {
      mouth: mouth, sD: sD, pD: pD, fD: fD, emul: emul, A: A,
      gs: MEAL.s * sD * A, gp: MEAL.p * pD * A, gf: MEAL.f * fD * A
    };
    r.total = (r.gs + r.gp + r.gf) / (MEAL.s + MEAL.p + MEAL.f) * 100;
    r.waste = MEAL.s * (1 - sD) + MEAL.p * (1 - pD) + MEAL.f * (1 - fD);
    return r;
  }

  function val(id) { return +$(id).value; }
  function f1(x) { return x.toFixed(1); }
  function pct(x) { return Math.round(x * 100) + '%'; }

  function resize(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(280, r.width), h = Math.max(300, r.height);
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }
  function bg(g, w, h, title, sub) {
    var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#eef3f9');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#002147'; g.font = '700 ' + Math.max(14, Math.min(19, w * 0.033)) + 'px system-ui'; g.fillText(title, 16, 28, w - 32);
    g.fillStyle = '#63758b'; g.font = '12px system-ui'; g.fillText(sub, 16, 47, w - 32);
  }
  function label(g, t, x, y, align, col) {
    g.font = '700 11px system-ui'; g.textAlign = align || 'left';
    g.lineWidth = 3; g.strokeStyle = '#ffffffe0'; g.strokeText(t, x, y);
    g.fillStyle = col || '#182c46'; g.fillText(t, x, y); g.textAlign = 'left';
  }
  function dot(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }

  /* ---------- alimentary canal path (normalised to a box) ---------- */
  var RAW = [[.30, .00], [.30, .10], [.30, .26], [.36, .31], [.46, .33], [.50, .40], [.44, .47], [.34, .48], // mouth..stomach..duodenum
    [.22, .52], [.20, .57], [.48, .57], [.50, .62], [.20, .62], [.18, .67], [.48, .67], [.50, .72], [.22, .72], [.20, .77], [.46, .77], // small intestine
    [.60, .80], [.66, .74], [.66, .55], [.62, .50], [.70, .50], [.74, .56], [.74, .88], [.66, .94], [.62, 1.0]]; // large intestine, rectum, anus
  var IDX = { mouthEnd: 1, stomachStart: 3, stomachEnd: 6, siStart: 7, siEnd: 18 };
  var particles = [];
  function seed(n) {
    particles = [];
    for (var i = 0; i < n; i++) particles.push({ t: i / n, k: ['s', 's', 's', 'p', 'f'][i % 5], u: Math.random(), w: Math.random(), j: Math.random() * 2 - 1 });
  }
  seed(60);

  function geom(w, h) {
    var bx = 14, by = 60, bw = w * (w < 560 ? 1 : 0.62), bh = h - by - 22;
    var pts = RAW.map(function (p) { return [bx + p[0] * bw, by + p[1] * bh]; });
    var cum = [0];
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var L = cum[cum.length - 1];
    var fr = {}; for (var k in IDX) fr[k] = cum[IDX[k]] / L;
    return { pts: pts, cum: cum, L: L, fr: fr, bx: bx, by: by, bw: bw, bh: bh };
  }
  function at(G, t) {
    var d = t * G.L, i = 1;
    while (i < G.cum.length - 1 && G.cum[i] < d) i++;
    var a = G.pts[i - 1], b = G.pts[i], s = (d - G.cum[i - 1]) / ((G.cum[i] - G.cum[i - 1]) || 1);
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  function tube(G, from, to, width, col) {
    var g = ctxM;
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = width;
    g.beginPath(); g.moveTo(G.pts[from][0], G.pts[from][1]);
    for (var i = from + 1; i <= to; i++) g.lineTo(G.pts[i][0], G.pts[i][1]);
    g.stroke();
  }

  var cM = $('model'), cI = $('investigation'), ctxM;
  var current;

  function drawModel(dt) {
    var R = resize(cM), g = R.g, w = R.w, h = R.h; ctxM = g;
    bg(g, w, h, 'Human alimentary canal', 'Blue = starch · Red = protein · Yellow = fat · big = undigested, small = digested');
    var G = geom(w, h), u = Math.min(G.bw, G.bh) / 100, m = current;

    // accessory glands
    var liver = [G.bx + .17 * G.bw, G.by + .33 * G.bh];
    g.fillStyle = '#9b4a3c'; g.beginPath(); g.ellipse(liver[0], liver[1], 13 * u, 6.5 * u, -0.2, 0, 6.2832); g.fill();
    var gb = [G.bx + .23 * G.bw, G.by + .41 * G.bh];
    dot(g, gb[0], gb[1], 2.6 * u, '#3e8f4f');
    g.strokeStyle = '#3e8f4f'; g.lineWidth = Math.max(1.5, 0.9 * u * (0.3 + m.emul)); g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(gb[0], gb[1]); g.lineTo(G.pts[7][0], G.pts[7][1]); g.stroke(); g.setLineDash([]);
    var pan = [G.bx + .44 * G.bw, G.by + .51 * G.bh];
    g.fillStyle = '#e7b08a'; g.beginPath(); g.ellipse(pan[0], pan[1], 8 * u, 2.4 * u, 0.15, 0, 6.2832); g.fill();
    g.strokeStyle = '#c97e4b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(pan[0] - 6 * u, pan[1]); g.lineTo(G.pts[7][0], G.pts[7][1]); g.stroke();
    // salivary gland
    var sg = [G.bx + .38 * G.bw, G.by + .05 * G.bh];
    g.fillStyle = '#d9a3c4'; g.beginPath(); g.ellipse(sg[0], sg[1], 4 * u, 2.6 * u, 0, 0, 6.2832); g.fill();

    // tract
    tube(G, 0, 2, 5 * u, '#f3c6bd'); tube(G, 2, 7, 11 * u, '#f0b5a8');
    tube(G, 7, 18, 4.6 * u, '#f6cfc4'); tube(G, 18, RAW.length - 1, 7.5 * u, '#e9bfa8');
    tube(G, 0, 2, 1, '#c98778'); tube(G, 7, 18, 1, '#c98778'); tube(G, 18, RAW.length - 1, 1, '#b98a70');
    // mouth
    g.fillStyle = '#c0504d'; g.beginPath(); g.ellipse(G.pts[0][0], G.pts[0][1] + 6, 9 * u, 3.6 * u, 0, 0, 6.2832); g.fill();

    // particles
    var speed = 0.035;
    particles.forEach(function (p) {
      if (dt) p.t += dt * speed * (p.t > G.fr.stomachStart && p.t < G.fr.stomachEnd ? 0.45 : 1);
      if (p.t >= 1) { p.t -= 1; p.u = Math.random(); p.w = Math.random(); }
      var digestAt, digested;
      if (p.k === 's') {
        digestAt = p.u < m.mouth ? G.fr.mouthEnd : G.fr.siStart + 0.25 * (G.fr.siEnd - G.fr.siStart);
        digested = p.u < m.sD;
      } else if (p.k === 'p') {
        digestAt = p.u < 0.30 ? G.fr.stomachEnd - 0.01 : G.fr.siStart + 0.25 * (G.fr.siEnd - G.fr.siStart);
        digested = p.u < m.pD;
      } else {
        digestAt = G.fr.siStart + 0.3 * (G.fr.siEnd - G.fr.siStart); digested = p.u < m.fD;
      }
      var isDig = digested && p.t > digestAt;
      var absorbAt = G.fr.siStart + (0.4 + 0.55 * p.w) * (G.fr.siEnd - G.fr.siStart);
      var absorbed = isDig && p.w < m.A / 0.98 && p.t > absorbAt;
      if (absorbed) return;
      var q = at(G, p.t), off = p.j * 2.2 * u;
      var x = q[0] - Math.sin(q[2]) * off, y = q[1] + Math.cos(q[2]) * off;
      var r = isDig ? 1.6 : (p.k === 'f' && p.t > G.fr.siStart ? (2.2 + 1.6 * (1 - m.emul)) : 3.1);
      dot(g, x, y, Math.max(1.4, r * u * 0.45), COL[p.k]);
    });

    // labels
    var P = G.pts, R2 = G.bx + .52 * G.bw;
    label(g, 'Mouth (teeth, saliva: amylase)', P[0][0] + 12 * u, P[0][1] + 10);
    label(g, 'Salivary gland', sg[0] + 5 * u, sg[1] - 2);
    label(g, 'Oesophagus (peristalsis)', P[2][0] + 6, P[2][1] - 8 * u, 'left');
    label(g, 'Stomach: HCl, pepsin, mucus', P[4][0] + 6 * u, P[4][1] - 3 * u);
    label(g, 'Liver', liver[0], liver[1] - 8 * u, 'center');
    label(g, 'Gall bladder (bile)', gb[0] - 3 * u, gb[1] + 4 * u, 'right', '#2d6e3b');
    label(g, 'Pancreas', pan[0] + 9 * u, pan[1] + 4, 'left', '#8a4d22');
    label(g, 'Small intestine (villi absorb)', R2 - 1 * u, P[12][1] + 2.5 * u, 'right');
    label(g, 'Large intestine (water absorbed)', P[22][0], P[22][1] - 4 * u, 'center');
    label(g, 'Anus (anal sphincter)', P[RAW.length - 1][0] - 4, P[RAW.length - 1][1] - 2, 'right');

    if (w >= 560) drawVillus(g, w * 0.66, 66, w * 0.32, h - 90, m);
  }

  function drawVillus(g, x, y, w, h, m) {
    g.fillStyle = '#ffffffd8'; g.strokeStyle = '#dce4ee'; g.lineWidth = 1;
    g.beginPath(); g.rect(x, y, w, h); g.fill(); g.stroke();
    label(g, 'Zoom: wall of small intestine', x + 8, y + 16);
    var base = y + h - 26, n = 7, healthy = Math.round(n * (val('villi') / 100));
    g.fillStyle = '#f0b5a8'; g.fillRect(x + 6, base, w - 12, 14);
    var vw = (w - 20) / n, now = performance.now() / 1000;
    for (var i = 0; i < n; i++) {
      var cx = x + 10 + vw * (i + 0.5), ok = i < healthy, vh = ok ? h * 0.55 : h * 0.12;
      g.fillStyle = ok ? '#f6cfc4' : '#e3c2b8';
      g.beginPath(); g.moveTo(cx - vw * 0.32, base); g.lineTo(cx - vw * 0.32, base - vh + vw * 0.3);
      g.arc(cx, base - vh + vw * 0.3, vw * 0.32, Math.PI, 0); g.lineTo(cx + vw * 0.32, base); g.fill();
      g.strokeStyle = '#d0453f'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - vw * 0.15, base); g.lineTo(cx - vw * 0.15, base - vh * 0.8); g.stroke();
      g.strokeStyle = '#3f6fd0'; g.beginPath(); g.moveTo(cx + vw * 0.15, base); g.lineTo(cx + vw * 0.15, base - vh * 0.8); g.stroke();
      if (ok && !reduce) {
        for (var k = 0; k < 2; k++) {
          var ph = (now * 0.4 + i * 0.37 + k * 0.5) % 1, c = ['s', 'p', 'f'][(i + k) % 3];
          dot(g, cx - vw * 0.15, base - vh * 0.8 + ph * vh * 0.8, 2, COL[c]);
        }
      }
    }
    label(g, 'Villi: ' + healthy + '/' + n + ' intact', x + 8, y + 34, 'left', '#002147');
    label(g, 'Blood capillaries carry nutrients', x + 8, y + 50, 'left', '#a3302b');
    label(g, 'to every cell', x + 8, y + 64, 'left', '#a3302b');
  }

  function drawInvestigation() {
    var R = resize(cI), g = R.g, w = R.w, h = R.h, m = invModel();
    bg(g, w, h, 'Nutrients absorbed per meal', 'Bars: grams absorbed out of the grams eaten');
    var items = [['Starch → glucose', m.gs, MEAL.s, COL.s], ['Protein → amino acids', m.gp, MEAL.p, COL.p], ['Fat → fatty acids + glycerol', m.gf, MEAL.f, COL.f]];
    var top = 70, bh = Math.min(34, (h - 200) / 4), maxW = w - 40;
    items.forEach(function (it, i) {
      var y = top + i * (bh + 34);
      label(g, it[0] + ': ' + f1(it[1]) + ' / ' + it[2] + ' g (' + Math.round(it[1] / it[2] * 100) + '%)', 20, y);
      g.fillStyle = '#e8eef6'; g.fillRect(20, y + 6, maxW, bh);
      g.fillStyle = it[3]; g.fillRect(20, y + 6, maxW * it[1] / it[2], bh);
    });
    // emulsification picture
    var ey = top + 3 * (bh + 34) + 10, eh = h - ey - 16;
    if (eh > 60) {
      label(g, 'Fat in small intestine: bile breaks large globules into tiny droplets (' + pct(m.emul) + ' emulsified)', 20, ey);
      var big = Math.round(6 * (1 - m.emul)), small = Math.round(60 * m.emul);
      var rnd = 7;
      function r() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
      for (var i = 0; i < big; i++) dot(g, 30 + r() * (w - 60), ey + 20 + r() * (eh - 30), 11, '#e6a514');
      for (var j = 0; j < small; j++) dot(g, 26 + r() * (w - 52), ey + 14 + r() * (eh - 20), 3, '#f0c34a');
    }
  }

  function invModel() { return model(val('ichew'), val('ibile'), val('ienz'), val('ivilli')); }

  function update() {
    var c = val('chew'), b = val('bile'), e = val('enz'), v = val('villi'), m = model(c, b, e, v);
    current = m;
    $('chewout').textContent = c + ' s'; $('bileout').textContent = b + '%'; $('enzout').textContent = e + '%'; $('villiout').textContent = v + '%';
    $('r1').textContent = f1(m.gs) + ' g'; $('r2').textContent = f1(m.gp) + ' g'; $('r3').textContent = f1(m.gf) + ' g';
    $('r4').textContent = pct(m.emul); $('r5').textContent = pct(m.mouth); $('r6').textContent = f1(m.waste) + ' g';
    $('r7').textContent = Math.round(m.total) + '%';
    var st = m.total > 85 ? 'Healthy digestion' : m.total > 60 ? 'Partly impaired' : 'Poor absorption';
    $('state').textContent = st;
    $('equation').innerHTML = 'Starch → (amylase) → sugar → glucose<br>Protein → (pepsin, trypsin) → amino acids<br>Fat → (bile emulsifies, lipase) → fatty acids + glycerol';
    $('caption').textContent = 'Absorbed: ' + Math.round(m.total) + '% of 100 g meal · ' + st;
    var msg;
    if (b < 40) msg = '<strong>Low bile:</strong> bile from the liver (stored in the gall bladder) is alkaline and its salts break fat globules into small droplets (emulsification). Without it lipase has little surface to act on, so fat absorption drops to ' + f1(m.gf) + ' g, while starch and protein are barely affected.';
    else if (e < 40) msg = '<strong>Little pancreatic juice:</strong> trypsin (proteins), lipase (emulsified fats) and pancreatic amylase do most digestion in the small intestine. Only pepsin in the stomach and saliva in the mouth still work, so all three nutrients are poorly digested.';
    else if (v < 50) msg = '<strong>Damaged villi:</strong> food is digested but the finger-like villi give the small intestine its huge surface area for absorption into blood. With less surface, every nutrient is absorbed less (only ' + Math.round(m.total) + '% of the meal reaches the blood).';
    else if (c < 8) msg = '<strong>Short chewing:</strong> teeth break food into small pieces and salivary amylase starts converting starch to sugar in the mouth. Less chewing means only ' + pct(m.mouth) + ' starch is digested there, but pancreatic amylase in the small intestine makes up most of the difference.';
    else msg = 'All parts working: saliva begins starch digestion, <strong>pepsin in acidic stomach</strong> begins protein digestion, bile emulsifies fat, pancreatic and intestinal juices complete digestion, and <strong>villi</strong> absorb glucose, amino acids, fatty acids and glycerol into blood. The large intestine absorbs water and egests the rest through the anus.';
    $('insight').innerHTML = msg;
    if (reduce || paused) drawModel(0);
  }

  function updateInv() {
    $('ichewout').textContent = val('ichew') + ' s'; $('ibileout').textContent = val('ibile') + '%';
    $('ienzout').textContent = val('ienz') + '%'; $('ivilliout').textContent = val('ivilli') + '%';
    drawInvestigation();
  }

  ['chew', 'bile', 'enz', 'villi'].forEach(function (id) { $(id).addEventListener('input', update); });
  ['ichew', 'ibile', 'ienz', 'ivilli'].forEach(function (id) { $(id).addEventListener('input', updateInv); });
  $('reset').addEventListener('click', function () { $('chew').value = 15; $('bile').value = 100; $('enz').value = 100; $('villi').value = 100; update(); });
  $('pause').addEventListener('click', function () { paused = !paused; this.textContent = paused ? 'Resume flow' : 'Pause flow'; this.setAttribute('aria-pressed', paused); });
  if (reduce) { $('pause').disabled = true; $('pause').textContent = 'Motion reduced'; }

  var trials = [];
  $('record').addEventListener('click', function () {
    var m = invModel();
    trials.push([trials.length + 1, val('ichew'), val('ibile'), val('ienz'), val('ivilli'), f1(m.gs), f1(m.gp), f1(m.gf), Math.round(m.total)]);
    $('trials').innerHTML = trials.map(function (t) { return '<tr>' + t.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('');
    var fb = 'Trial ' + trials.length + ' recorded: ' + Math.round(m.total) + '% absorbed.';
    if (trials.length > 1) {
      var a = trials[trials.length - 2], b = trials[trials.length - 1];
      var names = ['', 'chewing', 'bile', 'pancreatic juice', 'villi'], diff = [1, 2, 3, 4].filter(function (k) { return a[k] !== b[k]; });
      if (diff.length === 1) fb += ' Only ' + names[diff[0]] + ' changed (fair test): glucose ' + f1(b[5] - a[5]) + ' g, amino acids ' + f1(b[6] - a[6]) + ' g, fat products ' + f1(b[7] - a[7]) + ' g.';
      else if (diff.length > 1) fb += ' Tip: change only one condition between trials to make it a fair test.';
    }
    $('feedback').textContent = fb;
  });
  $('clear').addEventListener('click', function () { trials = []; $('trials').innerHTML = '<tr><td colspan="9">No readings yet</td></tr>'; $('feedback').textContent = 'Readings cleared.'; });

  var tabs = document.querySelectorAll('.tabs button');
  function show(btn) {
    tabs.forEach(function (b) { var on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.dataset.page).hidden = !on; });
    if (btn.dataset.page === 'investigate') updateInv(); else update(), drawModel(0);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { var n = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); show(n); }
    });
  });

  window.addEventListener('resize', function () { if (!$('explore').hidden) drawModel(0); else drawInvestigation(); });
  update(); drawModel(0);
  var last = performance.now();
  function loop(t) {
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!paused && !$('explore').hidden) drawModel(dt);
    requestAnimationFrame(loop);
  }
  if (!reduce) requestAnimationFrame(loop);
})();
