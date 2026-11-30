/* Activity 1: work done moving a test charge through a uniform field, for three different paths.
   Positive plate on the right, so E points left. W_ext = −q∫E·dl = qE(x_B − x_A), whatever the path. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E = 500, q = 2, pathKind = 'straight';
  var GAP = 0.20, HGT = 0.13;                    // plate gap and drawn height, metres (x from the − plate)
  var A = { x: 0.045, y: 0.095 }, B = { x: 0.155, y: 0.040 };
  var box = {}, anim = null, trail = [], W = 0, pos = { x: A.x, y: A.y }, rows = [], at = 'A';

  function mx(x) { return box.x0 + x / GAP * (box.x1 - box.x0); }
  function my(y) { return box.y1 - y / HGT * (box.y1 - box.y0); }
  function uc(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; }
  function fmtJ(j) { return j === 0 ? '0 J' : LAB.sci(j, 2) + ' J'; }

  /** Point on the chosen path, t in [0, 1], from P to Q. */
  function pathPoint(kind, P, Q, t) {
    if (kind === 'straight') return { x: P.x + (Q.x - P.x) * t, y: P.y + (Q.y - P.y) * t };
    if (kind === 'stairs') {
      // four legs: across, down, across, down (in equal time)
      var legs = [
        [P, { x: P.x + (Q.x - P.x) / 2, y: P.y }],
        [{ x: P.x + (Q.x - P.x) / 2, y: P.y }, { x: P.x + (Q.x - P.x) / 2, y: (P.y + Q.y) / 2 }],
        [{ x: P.x + (Q.x - P.x) / 2, y: (P.y + Q.y) / 2 }, { x: Q.x, y: (P.y + Q.y) / 2 }],
        [{ x: Q.x, y: (P.y + Q.y) / 2 }, Q],
      ];
      var i = Math.min(3, Math.floor(t * 4)), k = t * 4 - i, L = legs[i];
      return { x: L[0].x + (L[1].x - L[0].x) * k, y: L[0].y + (L[1].y - L[0].y) * k };
    }
    // curved detour: swings back towards the − plate and over the top before reaching Q
    var u = 1 - t, c1 = { x: P.x - 0.03, y: HGT * 0.98 }, c2 = { x: Q.x + 0.035, y: HGT * 1.05 };
    return {
      x: u * u * u * P.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * Q.x,
      y: u * u * u * P.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * Q.y,
    };
  }

  function start(dir) {
    if (anim) return;
    var from = dir > 0 ? A : B, to = dir > 0 ? B : A;
    if ((dir > 0 && at !== 'A') || (dir < 0 && at !== 'B')) { pos = { x: from.x, y: from.y }; }
    anim = { t: 0, from: from, to: to, dir: dir, kind: pathKind };
    trail = [{ x: from.x, y: from.y }]; W = 0;
    LAB.$('p-go').disabled = LAB.$('p-back').disabled = true;
  }

  function step(dt) {
    var t0 = anim.t;
    anim.t = Math.min(1, anim.t + dt / 2.6);
    var n = 6, prev = pathPoint(anim.kind, anim.from, anim.to, t0);
    for (var i = 1; i <= n; i++) {
      var p = pathPoint(anim.kind, anim.from, anim.to, t0 + (anim.t - t0) * i / n);
      W += q * 1e-6 * E * (p.x - prev.x);      // E points −x, so W_ext = −q E·dl = +qE dx
      prev = p;
    }
    pos = prev; trail.push({ x: pos.x, y: pos.y });
    if (anim.t >= 1) {
      rows.push({ kind: anim.kind, dir: anim.dir, W: W });
      at = anim.dir > 0 ? 'B' : 'A';
      anim = null;
      LAB.$('p-go').disabled = LAB.$('p-back').disabled = false;
      table();
    }
    update();
  }

  var NAMES = { straight: 'Straight', stairs: 'Staircase', curve: 'Curved' };
  function table() {
    var el = LAB.$('p-table');
    if (!rows.length) { el.className = 'sub'; el.innerHTML = 'Move the charge along each path and compare the work.'; return; }
    el.className = 'formula';
    el.innerHTML = '<table><tr><th>Path</th><th>Move</th><th>W (J)</th></tr>' + rows.slice(-6).map(function (r) {
      return '<tr><td>' + NAMES[r.kind] + '</td><td>' + (r.dir > 0 ? 'A → B' : 'B → A') + '</td><td>' + LAB.sci(r.W, 2) + '</td></tr>';
    }).join('') + '</table>';
  }

  function update() {
    var d = B.x - A.x, Wab = q * 1e-6 * E * d, dV = E * d;
    LAB.$('p-W').innerHTML = fmtJ(W);
    LAB.$('p-W').className = 'big ' + LAB.signClass(W);
    LAB.$('p-formula').innerHTML =
      '<span class="eq">W<sub>AB</sub> = qE (x<sub>B</sub> − x<sub>A</sub>)</span><br>= (' + uc(q).replace(' μC', '') + ' × 10<sup>−6</sup>) × ' + E + ' × ' + d.toFixed(2) +
      '<br>= <b>' + (q ? LAB.sci(Wab, 2, true) : '0') + ' J</b><br><span class="eq">V<sub>B</sub> − V<sub>A</sub> = W<sub>AB</sub>/q = Ed</span> = <b>' + dV.toFixed(0) + ' V</b>';
    var kinds = {}, same = true, ref = null;
    rows.filter(function (r) { return r.dir > 0; }).forEach(function (r) { kinds[r.kind] = 1; if (ref === null) ref = r.W; else if (Math.abs(r.W - ref) > Math.abs(ref) * 0.02 + 1e-12) same = false; });
    var nk = Object.keys(kinds).length, back = rows.some(function (r) { return r.dir < 0; });
    var t;
    if (q === 0) t = 'With no charge there is no electric force, so moving it takes no work. Potential difference is still there though: V<sub>B</sub> − V<sub>A</sub> = ' + dV.toFixed(0) + ' V belongs to the <b>field</b>, not to the test charge.';
    else if (anim) t = 'You push the charge slowly, with a force equal and opposite to the electric force qE, so it never speeds up. Only movement <b>along</b> the field costs work: moving up or down, at right angles to E, costs nothing.';
    else if (nk >= 2 && same) t = 'Every path from A to B took <b>the same work</b>, ' + LAB.sci(ref, 2, true) + ' J. The electrostatic field is <b>conservative</b>: the work depends only on where you start and finish. That is why each point can be given a single number, its <b>potential</b> V, and V<sub>B</sub> − V<sub>A</sub> = W<sub>AB</sub>/q.' +
      (back ? ' Going back from B to A gives the work back with the opposite sign, so a round trip costs zero.' : '');
    else if (rows.length) t = 'Now try a different path from A to B. The curved path even swings backwards first. Does it change the work?';
    else t = (q > 0 ? 'The positive plate is on the right, so the field E points left. Moving a positive charge from A to B pushes it <b>against</b> the field, so you must do positive work.' : 'A negative charge is pulled towards the positive plate, so the field helps you move it from A to B. The work you do is <b>negative</b>, but V<sub>B</sub> − V<sub>A</sub> stays the same.') + ' Press <b>Move A → B</b>.';
    LAB.$('p-explain').innerHTML = t;
  }

  function frame(dt) {
    if (anim) step(dt);
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var gapPx = Math.min(w - 120 * s, (h - 120 * s) * GAP / HGT);
    box.x0 = (w - gapPx) / 2; box.x1 = box.x0 + gapPx;
    box.y0 = 56 * s + 10; box.y1 = box.y0 + gapPx * HGT / GAP;
    var py0 = box.y0 - 14, py1 = box.y1 + 14;
    // field arrows (pointing left)
    for (var yy = 0.012; yy < HGT; yy += 0.024) {
      for (var xx = 0.02; xx < GAP - 0.01; xx += 0.045) {
        LAB.arrow(ctx, mx(xx + 0.03), my(yy), -(mx(0.03) - mx(0)), 0, 'rgba(0,33,71,.16)', 1.6);
      }
    }
    // plates
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, box.x0 - 14, py0, 12, py1 - py0, 4); ctx.fill();
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, box.x1 + 2, py0, 12, py1 - py0, 4); ctx.fill();
    for (var k = 0; k < 6; k++) {
      var yk = py0 + 14 + k * (py1 - py0 - 28) / 5;
      LAB.charge(ctx, box.x1 + 8, yk, 1, 5);
      LAB.charge(ctx, box.x0 - 8, yk, -1, 5);
    }
    LAB.pill(ctx, 'E = ' + E + ' V/m', (box.x0 + box.x1) / 2, py0 - 2, { bg: '#fff', color: C.oxford, size: 12 });
    // potential scale under the plates (V = 0 at the − plate)
    var sy = py1 + 22;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(box.x0, sy); ctx.lineTo(box.x1, sy); ctx.stroke();
    for (var v = 0; v <= 5; v++) {
      var xv = box.x0 + v / 5 * (box.x1 - box.x0);
      ctx.beginPath(); ctx.moveTo(xv, sy - 4); ctx.lineTo(xv, sy + 4); ctx.stroke();
      LAB.label(ctx, (E * GAP * v / 5).toFixed(0) + ' V', xv, sy + 14, { size: 10.5 });
    }
    LAB.label(ctx, 'potential V, taking the − plate as 0 V', (box.x0 + box.x1) / 2, sy + 30, { size: 11 });
    // path preview
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 2; ctx.beginPath();
    var from = anim ? anim.from : (at === 'A' ? A : B), to = from === A ? B : A, kind = anim ? anim.kind : pathKind;
    for (var i = 0; i <= 60; i++) { var pp = pathPoint(kind, from, to, i / 60); if (i) ctx.lineTo(mx(pp.x), my(pp.y)); else ctx.moveTo(mx(pp.x), my(pp.y)); }
    ctx.stroke(); ctx.restore();
    // trail
    if (trail.length > 1) {
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
      trail.forEach(function (p, j) { if (j) ctx.lineTo(mx(p.x), my(p.y)); else ctx.moveTo(mx(p.x), my(p.y)); });
      ctx.stroke();
    }
    // A and B
    [['A', A], ['B', B]].forEach(function (pt) {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx(pt[1].x), my(pt[1].y), 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      LAB.label(ctx, pt[0], mx(pt[1].x) - 16, my(pt[1].y) - 14, { size: 15, weight: 800, color: C.oxford });
      LAB.pill(ctx, 'V = ' + (E * pt[1].x).toFixed(0) + ' V', mx(pt[1].x), my(pt[1].y) + 26, { bg: '#fff', color: C.oxford, size: 11 });
    });
    // the charge and the force you apply
    var cx = mx(pos.x), cy = my(pos.y);
    if (q !== 0 && anim) {
      var fl = 46 * s * (q > 0 ? 1 : -1);
      LAB.arrow(ctx, cx + Math.sign(fl) * 20, cy, fl, 0, C.oxford, 3);
      LAB.label(ctx, 'your push', cx + fl / 2 + Math.sign(fl) * 20, cy - 13, { size: 11, color: C.oxford });
    }
    LAB.chargeBall(ctx, cx, cy, q, 15, q === 0 ? '0' : (q > 0 ? '+' : '−') + Math.abs(q));
    LAB.pill(ctx, 'W = ' + (W === 0 ? '0' : LAB.sci(W, 2, false)) + ' J', w - 14, w < 600 ? h - 22 : 22, { align: 'right', size: 13 });
  }

  LAB.register('path', {
    init: function () {
      st = LAB.canvas(LAB.$('c-path'), function (x) { st = x; });
      LAB.range('p-E', function (v) { return v + ' V/m'; }, function (v) { E = v; rows = []; table(); update(); });
      LAB.range('p-q', uc, function (v) { q = v; rows = []; table(); update(); });
      LAB.seg('p-path', function (v) { pathKind = v; update(); });
      LAB.$('p-go').addEventListener('click', function () { start(1); });
      LAB.$('p-back').addEventListener('click', function () { start(-1); });
      LAB.$('p-clear').addEventListener('click', function () { rows = []; trail = []; W = 0; table(); update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
