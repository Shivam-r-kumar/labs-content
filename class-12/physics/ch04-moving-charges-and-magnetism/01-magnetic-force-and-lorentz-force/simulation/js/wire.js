/* Activity 3: force on a current-carrying conductor, F = I(L × B), |F| = ILB sin θ.
   A 0.20 m rod of mass 50 g hangs on two springs in a uniform field. With B into the page and the
   current to the right, L × B points up; reversing I or B reverses F; B along the rod gives F = 0.
   The rod floats (springs at their natural length) when ILB = mg. */
(function () {
  var C = LAB.COLORS;
  var M = 0.05, G = 9.8, L = 0.2, W = M * G;      // kg, m/s², m, N
  var st, s = 1, I = 3, B = 0.5, dir = 'in', y = null, vy = 0, phase = 0, setI = null;

  /** Vertical force on the rod, newtons, + = up. */
  function Fy() { return dir === 'along' ? 0 : (dir === 'in' ? 1 : -1) * I * L * B; }
  function n2(x) { return Math.abs(x) < 5e-4 ? '0 N' : Math.abs(x).toFixed(2) + ' N'; }

  function update() {
    var F = Fy(), T = W - F, sinT = dir === 'along' ? 0 : 1;
    LAB.$('w-F').innerHTML = n2(F) + (Math.abs(F) < 5e-4 ? '' : F > 0 ? ' up' : ' down');
    LAB.$('w-T').innerHTML = Math.abs(T) < 5e-3 ? '0 (floating)' : n2(T) + (T > 0 ? ' up (stretched)' : ' down (squashed)');
    var Ifl = B > 0 && dir !== 'along' ? W / (L * B) : Infinity;
    LAB.$('w-formula').innerHTML = '<span class="eq">F = I (L × B),  |F| = ILB sin θ</span><br>= ' + Math.abs(I).toFixed(1) + ' × ' + L.toFixed(2) + ' × ' + B.toFixed(2) + ' × sin ' + (sinT ? 90 : 0) + '° = <b>' + n2(Math.abs(F)) + '</b>' +
      '<br>Floats when <span class="eq">ILB = mg</span>' + (isFinite(Ifl) ? ': I = mg/(LB) = ' + W.toFixed(2) + '/(' + L.toFixed(2) + ' × ' + B.toFixed(2) + ') = <b>' + Ifl.toFixed(1) + ' A</b>' + (Ifl > 6 ? ' (more than this supply gives)' : '') : ', which is impossible while F = 0');
    var t;
    if (dir === 'along') t = 'The field now points <b>along the rod</b>, so θ = 0 and sin θ = 0: <b>no force</b>, whatever the current. A wire only feels a force when it cuts across the field lines. The springs hold up the full weight.';
    else if (B === 0) t = 'With no magnetic field there is no magnetic force, so the springs carry the whole weight of the rod (0.49 N).';
    else if (I === 0) t = 'No current, no force: the moving charges inside the wire are what the field pushes on. Turn the current on.';
    else {
      t = 'The current flows to the ' + (I > 0 ? 'right' : 'left') + ' and B points ' + (dir === 'in' ? 'into' : 'out of') + ' the page. Point your fingers along L (the current), curl them towards B: your thumb points <b>' + (F > 0 ? 'up' : 'down') + '</b>, and so does F = I(L × B). ';
      if (Math.abs(W - F) < 5e-3) t += 'Now <b>ILB = mg</b>: the magnetic force holds up the whole weight and the springs are slack. The rod <b>floats</b>.';
      else if (F > W) t += 'The magnetic force is <b>more than the weight</b>, so the springs are squashed and push down.';
      else if (F > 0) t += 'The magnetic force takes some of the weight off the springs. Reverse the current or the field and the force <b>reverses</b>.';
      else t += 'The magnetic force adds to the weight, so the springs stretch further. Reverse the current or the field and the rod rises instead.';
    }
    LAB.$('w-explain').innerHTML = t;
  }

  function spring(ctx, x, y0, y1, amp) {
    var n = 12, len = y1 - y0, lead = Math.min(10, len * 0.1);
    ctx.save(); ctx.strokeStyle = '#6b7a90'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + lead);
    for (var k = 1; k <= n * 2; k++) ctx.lineTo(x + (k % 2 ? amp : -amp), y0 + lead + (len - 2 * lead) * (k - 0.5) / (2 * n));
    ctx.lineTo(x, y1 - lead); ctx.lineTo(x, y1); ctx.stroke(); ctx.restore();
  }

  function symbol(ctx, x, yy, kind, r) {
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.32)'; ctx.fillStyle = 'rgba(0,33,71,.32)'; ctx.lineWidth = 1.3;
    if (kind === 'along') { ctx.restore(); LAB.arrow(ctx, x - r * 1.6, yy, r * 3.2, 0, 'rgba(0,33,71,.3)', 1.4); return; }
    ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.stroke();
    if (kind === 'in') { var d = r * 0.62; ctx.beginPath(); ctx.moveTo(x - d, yy - d); ctx.lineTo(x + d, yy + d); ctx.moveTo(x + d, yy - d); ctx.lineTo(x - d, yy + d); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, yy, r * 0.28, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var top = Math.max(64, 54 * s + 14), avail = h - top - 46, y0 = top + 18;
    var nat = 0.34 * avail, E0 = 0.12 * avail, half = Math.min(w * 0.3, 200 * Math.max(s, 0.8)), cx = w / 2, xL = cx - half, xR = cx + half;
    var target = (W - Fy()) / W * E0;
    if (y === null) y = target;
    var a = -70 * (y - target) - 7 * vy; vy += a * dt; y += vy * dt;    // springy, slightly damped
    var yRod = y0 + nat + y, yNat = y0 + nat;
    // field region
    var fy0 = y0 + 0.16 * avail, fy1 = y0 + 0.86 * avail, fx0 = xL - Math.min(46, half * 0.3), fx1 = xR + Math.min(46, half * 0.3);
    ctx.fillStyle = 'rgba(0,33,71,.04)'; LAB.roundRect(ctx, fx0, fy0, fx1 - fx0, fy1 - fy0, 12); ctx.fill();
    if (B > 0) {
      var sp = Math.max(34, 46 * s), nc = Math.max(3, Math.round((fx1 - fx0) / sp)), nr = Math.max(3, Math.round((fy1 - fy0) / sp));
      for (var i = 0; i < nc; i++) for (var j = 0; j < nr; j++) symbol(ctx, fx0 + (i + 0.5) * (fx1 - fx0) / nc, fy0 + (j + 0.5) * (fy1 - fy0) / nr, dir, dir === 'along' ? 5 : 6 + 2 * B);
    }
    LAB.label(ctx, B > 0 ? 'B = ' + B.toFixed(2) + ' T ' + (dir === 'in' ? '⊗ into the page' : dir === 'out' ? '⊙ out of the page' : '→ along the rod') : 'B = 0', fx1 - 4, fy1 + 14, { size: 11.5, align: 'right', color: C.oxford, weight: 700 });
    // natural-length marker
    LAB.dashed(ctx, xL - 26, yNat, xR + 26, yNat, 'rgba(0,33,71,.3)', 1);
    LAB.label(ctx, 'springs unstretched', xR + 24, yNat - 9, { size: 10, align: 'right' });
    // support and supply
    ctx.fillStyle = C.oxford; LAB.roundRect(ctx, xL - 30, y0 - 8, xR - xL + 60, 9, 3); ctx.fill();
    LAB.pill(ctx, 'supply  I = ' + Math.abs(I).toFixed(1) + ' A', cx, y0 - 4, { size: 11.5, bg: '#fff', color: C.oxford });
    if (I !== 0) {
      LAB.label(ctx, '+', I > 0 ? xL - 18 : xR + 18, y0 - 18, { size: 14, weight: 800, color: C.pos });
      LAB.label(ctx, '−', I > 0 ? xR + 18 : xL - 18, y0 - 18, { size: 14, weight: 800, color: C.neg });
    }
    spring(ctx, xL, y0, yRod, 9); spring(ctx, xR, y0, yRod, 9);
    // the rod with moving current dots
    ctx.save(); ctx.strokeStyle = '#a9b6c8'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xL - 6, yRod); ctx.lineTo(xR + 6, yRod); ctx.stroke(); ctx.restore();
    phase += LAB.clamp(I, -6, 6) * 22 * dt;
    if (I !== 0) {
      ctx.fillStyle = C.pos;
      for (var d = ((phase % 24) + 24) % 24; d < xR - xL; d += 24) { ctx.beginPath(); ctx.arc(xL + d, yRod, 2.8, 0, Math.PI * 2); ctx.fill(); }
      LAB.arrow(ctx, I > 0 ? xL + 8 : xR - 8, yRod + 18, (I > 0 ? 1 : -1) * 46, 0, C.pos, 2.2);
      LAB.label(ctx, 'I', I > 0 ? xL + 31 : xR - 31, yRod + 31, { size: 13, weight: 800, color: C.pos });
    }
    // forces at the middle of the rod
    var unit = Math.min(64 * Math.max(0.75, s), avail * 0.13) / W, F = Fy();
    LAB.arrow(ctx, cx - 10, yRod + 6, 0, W * unit, C.oxford, 3);
    LAB.label(ctx, 'mg', cx - 26, yRod + 6 + W * unit * 0.6, { size: 12, weight: 800, color: C.oxford });
    if (Math.abs(F) > 1e-6) {
      var fl = F > 0 ? Math.min(F * unit, yRod - y0 - 26) : Math.max(F * unit, -(h - 34 - yRod));   // keep the arrow on the stage
      LAB.arrow(ctx, cx + 10, yRod + (F > 0 ? -6 : 6), 0, -fl, C.pos, 4);
      LAB.label(ctx, 'F', cx + 26, yRod - fl * 0.6, { size: 14, weight: 800, color: C.pos });
    }
    LAB.pill(ctx, 'F = ' + n2(F) + (Math.abs(F) < 5e-4 ? '' : F > 0 ? ' up' : ' down'), w - 14, h - 20, { align: 'right', size: 12.5 });
  }

  LAB.register('wire', {
    init: function () {
      st = LAB.canvas(LAB.$('c-wire'), function (x) { st = x; });
      setI = LAB.range('w-I', function (x) { return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1) + ' A'; }, function (x) { I = Math.round(x * 10) / 10; update(); });
      LAB.range('w-B', function (x) { return x.toFixed(2) + ' T'; }, function (x) { B = x; update(); });
      LAB.seg('w-dir', function (x) { dir = x; update(); });
      LAB.$('w-float').addEventListener('click', function () {
        if (dir === 'along' || B === 0) { LAB.$('w-explain').innerHTML = 'No current can make the rod float while ' + (B === 0 ? 'B = 0' : 'the field runs along the rod') + ': the magnetic force is zero. Choose ⊗ or ⊙ and a field.'; return; }
        var need = W / (L * B) * (dir === 'in' ? 1 : -1);
        if (Math.abs(need) > 6) { LAB.$('w-explain').innerHTML = 'You would need ' + Math.abs(need).toFixed(1) + ' A, more than this supply gives. Make the field stronger: I = mg/(LB) gets smaller as B grows.'; return; }
        setI(Math.round(need * 10) / 10);
      });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
