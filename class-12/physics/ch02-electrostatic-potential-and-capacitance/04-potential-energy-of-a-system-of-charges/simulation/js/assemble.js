/* Activity 1: assemble three charges from infinity one at a time.
   W₁ = 0, W₂ = kq₁q₂/r₁₂, W₃ = kq₃(q₁/r₁₃ + q₂/r₂₃); U = sum of the pair terms. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, q = [3, -2, 2], spots = [{ x: -0.08, y: 0.05 }, { x: 0.08, y: 0.05 }, { x: 0, y: -0.07 }];
  var placed = 0, anim = null, cx = 0, cy = 0, ppm = 1, drag = null;
  var SUB = ['₁', '₂', '₃'];

  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }
  function r(i, j) { return Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y); }
  function pair(i, j) { return LAB.K * q[i] * 1e-6 * q[j] * 1e-6 / r(i, j); }
  function fj(v) { return Math.abs(v) < 1e-9 ? '0 J' : (v > 0 ? '+' : '−') + (+Math.abs(v).toPrecision(3)) + ' J'; }
  function uc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; }

  function stepWork(n) { // work to bring charge n in, with charges 0..n−1 already in place
    var w = 0; for (var i = 0; i < n; i++) w += pair(i, n); return w;
  }

  function update() {
    var rows = [], U = 0;
    for (var n = 0; n < 3; n++) {
      var done = n < placed, w = stepWork(n);
      var f = n === 0 ? 'no other charges yet' : n === 1 ? 'kq₁q₂/r₁₂' : 'kq₃(q₁/r₁₃ + q₂/r₂₃)';
      rows.push('<tr' + (done ? '' : ' style="opacity:.45"') + '><td>Bring q' + SUB[n] + '</td><td>' + f + '</td><td><b>' + (done ? fj(w) : '…') + '</b></td></tr>');
      if (done) U += w;
    }
    LAB.$('as-steps').innerHTML = '<table>' + rows.join('') + '</table>' + (placed >= 2 ? 'r₁₂ = ' + (r(0, 1) * 100).toFixed(1) + ' cm' + (placed === 3 ? ', r₁₃ = ' + (r(0, 2) * 100).toFixed(1) + ' cm, r₂₃ = ' + (r(1, 2) * 100).toFixed(1) + ' cm' : '') : '');
    var el = LAB.$('as-U'); el.textContent = fj(U); el.className = LAB.signClass(Math.abs(U) < 1e-9 ? 0 : U);
    var btn = LAB.$('as-next'); btn.textContent = placed < 3 ? 'Bring in q' + SUB[placed] : 'All three are in place'; btn.disabled = placed >= 3 || !!anim;
    var t;
    if (placed === 0) t = 'Start with all three charges very far apart (at infinity), where they do not affect each other: U = 0. Bring them in <b>slowly</b>, one at a time, and add up the work you do.';
    else if (placed === 1) t = 'Bringing in the <b>first</b> charge takes no work: there is nothing else there yet to push or pull on it.';
    else if (placed === 2) t = 'The second charge feels the first one, so the work is <b>kq₁q₂/r₁₂</b>. ' + (q[0] * q[1] > 0 ? 'They are like charges, so you had to push against repulsion: positive work.' : q[0] * q[1] < 0 ? 'They are unlike charges, so they pulled each other in: negative work.' : 'One of them is zero, so no work.');
    else t = 'The third charge feels both of the others. The total is <b>U = k(q₁q₂/r₁₂ + q₁q₃/r₁₃ + q₂q₃/r₂₃)</b>: one term for <b>every pair</b>. The order you bring them in does not matter, only where they end up. ' +
      (U > 0 ? 'U is positive: the system would fly apart if released, giving this energy back.' : U < 0 ? 'U is negative: the system is <b>bound</b>; you would have to supply ' + fj(-U).replace('+', '') + ' to pull it apart.' : '');
    LAB.$('as-explain').innerHTML = t;
  }

  function next() {
    if (placed >= 3 || anim) return;
    anim = { n: placed, t: 0 };
    LAB.$('as-next').disabled = true;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    cx = w / 2; cy = h / 2 + 14; ppm = Math.min(w - 40, h - 90) / 2 / 0.12;
    // pair lines with their energies
    for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) {
      var a = toPx(spots[i]), b = toPx(spots[j]), on = i < placed && j < placed;
      LAB.dashed(ctx, a.x, a.y, b.x, b.y, on ? C.oxford : 'rgba(0,33,71,.2)', on ? 2 : 1.2);
      if (on) LAB.pill(ctx, 'kq' + SUB[i] + 'q' + SUB[j] + '/r = ' + fj(pair(i, j)), (a.x + b.x) / 2, (a.y + b.y) / 2, { bg: '#fff', color: C.oxford, size: w < 500 ? 10 : 11 });
    }
    for (var k = 0; k < 3; k++) {
      var p = toPx(spots[k]);
      if (k < placed) LAB.chargeBall(ctx, p.x, p.y, q[k], 17 * Math.max(0.85, s), (q[k] > 0 ? '+' : q[k] < 0 ? '−' : '') + Math.abs(q[k]));
      else { ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      LAB.label(ctx, 'q' + SUB[k], p.x, p.y + 30, { size: 12, color: C.oxford, weight: 700 });
    }
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 1.2);
      var tgt = toPx(spots[anim.n]), from = { x: w + 30, y: tgt.y - 40 }, e = 1 - Math.pow(1 - anim.t, 3);
      LAB.chargeBall(ctx, from.x + (tgt.x - from.x) * e, from.y + (tgt.y - from.y) * e, q[anim.n], 17, (q[anim.n] > 0 ? '+' : q[anim.n] < 0 ? '−' : '') + Math.abs(q[anim.n]));
      if (anim.t >= 1) { placed++; anim = null; update(); }
    }
    var U = 0; for (var n = 0; n < placed; n++) U += stepWork(n);
    LAB.pill(ctx, 'U = ' + fj(U), w - 12, w < 600 ? h - 18 : 22, { align: 'right', size: 12.5 });
  }

  function hit(p) { for (var i = 0; i < 3; i++) { var t = toPx(spots[i]); if (Math.hypot(p.x - t.x, p.y - t.y) < 22) return i; } return -1; }

  LAB.register('assemble', {
    init: function () {
      var canvas = LAB.$('c-assemble');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) >= 0; },
        down: function (p) { drag = hit(p); if (drag < 0 || anim) return false; },
        move: function (p) {
          var m = { x: (LAB.clamp(p.x, 24, st.w - 24) - cx) / ppm, y: (LAB.clamp(p.y, 50, st.h - 40) - cy) / ppm };
          for (var j = 0; j < 3; j++) if (j !== drag && Math.hypot(m.x - spots[j].x, m.y - spots[j].y) < 0.025) return;
          spots[drag] = m; update();
        },
        up: function () { drag = null; },
      });
      [0, 1, 2].forEach(function (i) { LAB.range('as-q' + (i + 1), uc, function (v) { q[i] = v; update(); }); });
      LAB.$('as-next').addEventListener('click', next);
      LAB.$('as-reset').addEventListener('click', function () { placed = 0; anim = null; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
