(function(){var P=CanvasRenderingContext2D.prototype,a=P.arc,e=P.ellipse;if(P.__safeArc)return;P.__safeArc=1;P.arc=function(x,y,r,s,t,cc){return a.call(this,x,y,Math.max(0,r),s,t,cc)};P.ellipse=function(x,y,rx,ry,ro,s,t,cc){return e.call(this,x,y,Math.max(0,rx),Math.max(0,ry),ro,s,t,cc)};})();
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = 7;

  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Every 3rd new variation happens to give heat tolerance
  function heatOK(id) { return id % 3 === 0; }

  // Each division copies DNA; with probability p the copy carries one new variation.
  function build(mode, n, p, sd) {
    var r = rng(sd), next = 1, gens = [];
    if (mode === 'asexual') gens.push([{ v: [], parents: [], fresh: null }]);
    else gens.push([{ v: [next++], parents: [], fresh: null }, { v: [next++], parents: [], fresh: null }]);
    for (var g = 1; g <= n; g++) {
      var prev = gens[g - 1], cur = [];
      for (var i = 0; i < prev.length; i++) {
        for (var k = 0; k < 2; k++) {
          var v = [], par = [i];
          if (mode === 'asexual') v = prev[i].v.slice();
          else {
            var m = (i + 1 + Math.floor(r() * (prev.length - 1))) % prev.length; // a different individual as mate
            par.push(m);
            prev[i].v.forEach(function (x) { if (r() < 0.5) v.push(x); });
            prev[m].v.forEach(function (x) { if (r() < 0.5 && v.indexOf(x) < 0) v.push(x); });
          }
          var fresh = null;
          if (r() < p) { fresh = next++; v.push(fresh); }
          v.sort(function (a, b) { return a - b; });
          cur.push({ v: v, parents: par, fresh: fresh });
        }
      }
      gens.push(cur);
    }
    return gens;
  }

  function stats(mode, n, p, sd) {
    var gens = build(mode, n, p, sd), last = gens[n], sig = {}, distinct = 0, tot = 0, surv = 0;
    last.forEach(function (c) { var s = c.v.join(','); if (!sig[s]) { sig[s] = 1; distinct++; } tot += c.v.length; if (c.v.some(heatOK)) surv++; });
    return { gens: gens, count: last.length, distinct: distinct, avg: tot / last.length, surv: surv };
  }

  function read(inv) {
    return { mode: $(inv ? 'imode' : 'mode').value, n: +$(inv ? 'ix' : 'x').value, p: +$(inv ? 'iy' : 'y').value / 100, heat: !inv && $('heat').checked };
  }

  function colorOf(v) {
    if (!v.length) return '#9fb3c8';
    var h = 0; v.forEach(function (x) { h = (h * 31 + x * 97) % 360; });
    return 'hsl(' + h + ',62%,58%)';
  }

  function resize(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width < 2 || r.height < 2) return null;
    var w = r.width, h = r.height;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }

  function drawTree(c, st, S, prog, heat) {
    var o = resize(c); if (!o) return;
    var g = o.g, w = o.w, h = o.h, gens = st.gens, n = gens.length - 1;
    g.clearRect(0, 0, w, h);
    var top = 76, bot = h - 46, left = 60, right = w - 16;
    var rowH = n ? (bot - top) / n : 0;
    g.font = '700 13px system-ui'; g.fillStyle = '#002147'; g.textAlign = 'left';
    g.fillText(S.mode === 'asexual' ? 'Asexual: one bacterium divides by binary fission' : 'Sexual: offspring combine DNA of two parents', 14, 24);
    g.font = '12px system-ui'; g.fillStyle = '#63758b';
    g.fillText('Same colour = same variations · number = variations carried', 14, 42);
    g.fillText('Red ring = new DNA-copying error in this division', 14, 58);
    function pos(gi, i) { var row = gens[gi]; return { x: left + (right - left) * (i + 0.5) / row.length, y: top + gi * rowH }; }
    var shown = Math.floor(prog), frac = prog - shown;
    for (var gi = 0; gi <= n; gi++) {
      var y = top + gi * rowH;
      g.globalAlpha = 1; g.fillStyle = '#63758b'; g.font = '700 12px system-ui'; g.textAlign = 'left';
      g.fillText('Gen ' + gi, 10, y + 4);
      if (gi > shown + (frac > 0 ? 1 : 0)) continue;
      var alpha = gi <= shown ? 1 : frac;
      var row = gens[gi], rr = Math.max(3, Math.min(16, (right - left) / row.length * 0.36, rowH ? rowH * 0.3 : 16));
      g.globalAlpha = alpha;
      row.forEach(function (c2, i) {
        var p = pos(gi, i);
        c2.parents.forEach(function (pi, k) {
          var q = pos(gi - 1, pi);
          g.strokeStyle = k ? '#e7a0ad' : '#b8c6d6'; g.lineWidth = k ? 1 : 1.5; g.setLineDash(k ? [3, 3] : []);
          g.beginPath(); g.moveTo(q.x, q.y + rr * 0.6); g.lineTo(p.x, p.y - rr * 0.6); g.stroke();
        });
        g.setLineDash([]);
      });
      row.forEach(function (c2, i) {
        var p = pos(gi, i), dead = heat && gi === n && !c2.v.some(heatOK);
        g.globalAlpha = alpha * (dead ? 0.25 : 1);
        g.fillStyle = colorOf(c2.v); g.strokeStyle = '#002147'; g.lineWidth = 1;
        g.beginPath(); g.ellipse(p.x, p.y, rr * 1.25, rr * 0.7, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        if (c2.fresh !== null) { g.strokeStyle = '#dc143c'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(p.x, p.y, rr * 1.25 + 3, rr * 0.7 + 3, 0, 0, Math.PI * 2); g.stroke(); }
        if (rr >= 8) { g.fillStyle = '#002147'; g.font = '700 10px system-ui'; g.textAlign = 'center'; g.fillText(String(c2.v.length), p.x, p.y + 3.5); }
        if (dead) { g.strokeStyle = '#dc143c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p.x - rr, p.y - rr * 0.6); g.lineTo(p.x + rr, p.y + rr * 0.6); g.stroke(); }
      });
      g.globalAlpha = 1;
    }
    g.textAlign = 'left'; g.font = '12px system-ui'; g.fillStyle = '#182c46';
    var txt = 'Final generation: ' + st.count + ' individuals, ' + st.distinct + ' distinct variant' + (st.distinct === 1 ? '' : 's');
    if (heat) txt += ' · ' + st.surv + ' survive the heat';
    g.fillText(txt, 14, h - 16);
  }

  // ----- Explore -----
  var exploreCanvas = $('model'), prog = 0, target = 0, st, S;
  function redraw() { drawTree(exploreCanvas, st, S, prog, S.heat && prog >= target); }
  function update(restart) {
    S = read(false); st = stats(S.mode, S.n, S.p, seed);
    $('xout').textContent = S.n; $('yout').textContent = Math.round(S.p * 100) + ' % per division';
    $('r1').textContent = st.count + (S.mode === 'asexual' ? ' (= 2^' + S.n + ')' : ' (= 2 × 2^' + S.n + ')');
    $('r2').textContent = st.distinct + ' of ' + st.count;
    $('r3').textContent = st.avg.toFixed(2);
    $('state').textContent = S.heat ? st.surv + ' of ' + st.count + (st.surv ? '' : ' (wiped out)') : 'Heat off';
    $('equation').textContent = S.mode === 'asexual'
      ? 'Individuals = 2^n = 2^' + S.n + ' = ' + st.count + ' · expected variations per lineage = n × p = ' + S.n + ' × ' + S.p.toFixed(2) + ' = ' + (S.n * S.p).toFixed(2)
      : 'Offspring DNA ≈ ½ parent 1 + ½ parent 2 + new errors (p = ' + S.p.toFixed(2) + ') → ' + st.distinct + ' distinct combinations';
    $('caption').textContent = S.mode === 'asexual' ? 'Binary fission: daughter cells are nearly identical' : 'Dashed pink line = second parent';
    var ins;
    if (S.p === 0 && S.mode === 'asexual') ins = 'With <strong>no DNA-copying errors</strong>, every offspring is an exact copy. No variation means no raw material for change.';
    else if (S.mode === 'asexual') ins = 'Each division copies DNA <strong>with small inaccuracies</strong>. Offspring keep all their parent\'s variations and may add one more, so variations <strong>accumulate down each lineage</strong>: Gen ' + S.n + ' carries about ' + st.avg.toFixed(1) + ' each, yet relatives stay very similar.';
    else ins = 'In sexual reproduction each offspring gets a <strong>mix of DNA from two parents</strong> plus new copying errors, so variations are reshuffled into many combinations: <strong>' + st.distinct + ' distinct variants</strong> among ' + st.count + '. This gives greater diversity.';
    if (S.heat) ins += st.surv ? ' In the heat, only individuals with a heat-tolerant variation survive: <strong>variation helps the species survive</strong>.' : ' None had a heat-tolerant variation, so the whole population dies. Without variation a species is at risk.';
    $('insight').innerHTML = ins;
    target = S.n;
    if (restart || reduce) prog = reduce ? target : 0;
    redraw();
  }
  function loop() {
    if (prog < target) { prog = Math.min(target, prog + 0.025); redraw(); }
    requestAnimationFrame(loop);
  }
  ['x', 'y', 'mode'].forEach(function (id) { $(id).addEventListener('input', function () { update(true); }); });
  $('mode').addEventListener('change', function () { update(true); });
  $('heat').addEventListener('change', function () { update(false); });
  $('reseed').addEventListener('click', function () { seed = (seed * 48271 + 11) % 2147483647; update(true); updateInv(); });

  // ----- Investigate -----
  var invCanvas = $('investigation'), trials = [];
  function updateInv() {
    var I = read(true), s2 = stats(I.mode, I.n, I.p, seed);
    $('ixout').textContent = I.n; $('iyout').textContent = Math.round(I.p * 100) + ' %';
    drawTree(invCanvas, s2, I, I.n, false);
    return { I: I, s: s2 };
  }
  ['ix', 'iy', 'imode'].forEach(function (id) { $(id).addEventListener('input', updateInv); });
  $('imode').addEventListener('change', updateInv);
  $('record').addEventListener('click', function () {
    var cur = updateInv(); trials.push(cur);
    $('trials').innerHTML = trials.map(function (t, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + (t.I.mode === 'asexual' ? 'Asexual' : 'Sexual') + '</td><td>' + t.I.n + '</td><td>' + Math.round(t.I.p * 100) + ' %</td><td>' + t.s.count + '</td><td>' + t.s.distinct + '</td></tr>';
    }).join('');
    var fb, prev = trials[trials.length - 2];
    var ratio = (cur.s.distinct / cur.s.count * 100).toFixed(0) + '% of individuals are distinct';
    if (!prev) fb = 'Trial 1: ' + cur.s.distinct + ' distinct variants (' + ratio + '). Now change one variable.';
    else if (prev.I.mode !== cur.I.mode && prev.I.n === cur.I.n && prev.I.p === cur.I.p) {
      var sx = cur.I.mode === 'sexual' ? cur : prev, ax = cur.I.mode === 'sexual' ? prev : cur;
      fb = 'Same generations and error rate: sexual gave ' + sx.s.distinct + '/' + sx.s.count + ' distinct, asexual ' + ax.s.distinct + '/' + ax.s.count + '. ' + (sx.s.distinct / sx.s.count >= ax.s.distinct / ax.s.count ? 'Mixing DNA from two parents creates greater diversity.' : 'Chance played a part this run; on average sexual reproduction gives more diversity.');
    } else if (prev.I.mode === cur.I.mode && prev.I.p === cur.I.p && prev.I.n !== cur.I.n)
      fb = (cur.I.n > prev.I.n ? 'More' : 'Fewer') + ' generations means ' + (cur.I.n > prev.I.n ? 'more' : 'fewer') + ' divisions, so variations had ' + (cur.I.n > prev.I.n ? 'more' : 'less') + ' time to accumulate (' + prev.s.distinct + ' → ' + cur.s.distinct + ' variants).';
    else if (prev.I.mode === cur.I.mode && prev.I.n === cur.I.n && prev.I.p !== cur.I.p)
      fb = 'Error rate ' + Math.round(prev.I.p * 100) + '% → ' + Math.round(cur.I.p * 100) + '%: distinct variants ' + prev.s.distinct + ' → ' + cur.s.distinct + '. Less accurate DNA copying produces more variation.';
    else fb = 'Trial ' + trials.length + ': ' + cur.s.distinct + ' distinct variants (' + ratio + '). Change only one variable at a time for a fair comparison.';
    $('feedback').textContent = fb;
  });
  $('clear').addEventListener('click', function () { trials = []; $('trials').innerHTML = '<tr><td colspan="6">No readings yet</td></tr>'; $('feedback').textContent = 'Run a trial to begin.'; });

  // ----- Tabs -----
  var tabs = document.querySelectorAll('.tabs button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (t) { var on = t === b; t.setAttribute('aria-selected', String(on)); $(t.dataset.page).hidden = !on; });
      requestAnimationFrame(function () { redraw(); updateInv(); });
    });
  });
  window.addEventListener('resize', function () { redraw(); updateInv(); });
  update(true); updateInv(); requestAnimationFrame(loop);
})();
