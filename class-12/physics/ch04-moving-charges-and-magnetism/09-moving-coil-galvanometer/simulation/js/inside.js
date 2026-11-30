/* Activity 1: inside a moving coil galvanometer (top view). Curved pole pieces and a soft iron core make
   the field radial, so the plane of the coil is always along B and the torque is NIAB at every angle.
   The spring gives a restoring torque kφ, so at rest φ = (NAB/k) I. With flat poles (uniform B) the
   torque is NIAB cos φ and the scale is no longer linear. */
(function () {
  var C = LAB.COLORS, N = 100, A = 2e-4, B = 0.2, K = 8e-7, MAXD = 50;
  var st, s = 1, Iua = 60, field = 'radial', coil = { v: 0, w: 0 }, lay = {};

  /** Equilibrium angle (rad) for current I (A). */
  function phiEq(I) {
    var G = N * A * B * I;
    if (field === 'radial') return G / K;
    // kφ = NIAB cos φ: solve by bisection on [−π/2, π/2]
    var lo = -Math.PI / 2, hi = Math.PI / 2;
    for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (K * m - G * Math.cos(m) > 0) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }
  function tauMag(I, ph) { return N * I * A * B * (field === 'radial' ? 1 : Math.cos(ph)); }
  function fmtT(t) { return Math.abs(t) < 1e-12 ? '0 N m' : LAB.sci(t, 2, true) + ' N m'; }

  function update() {
    var I = Iua * 1e-6, ph = phiEq(I), d = ph * 180 / Math.PI, tm = tauMag(I, ph);
    LAB.$('i-tm').innerHTML = fmtT(Math.abs(tm));
    LAB.$('i-ts').innerHTML = fmtT(Math.abs(K * ph));
    LAB.$('i-phi').innerHTML = (d >= 0 ? '' : '−') + Math.abs(d).toFixed(1) + '°' + (Math.abs(d) > MAXD ? ' <small>(off scale)</small>' : '');
    if (field === 'radial') {
      LAB.$('i-formula').innerHTML = '<span class="eq">NIAB = kφ  ⇒  φ = (NAB/k) I</span><br>= (100 × 2.0 × 10<sup>−4</sup> × 0.20 / 8.0 × 10<sup>−7</sup>) × ' + Iua + ' × 10<sup>−6</sup><br>= ' + (ph).toFixed(3) + ' rad = <b>' + d.toFixed(1) + '°</b>' +
        '<br><small>Every 10 μA turns the pointer ' + (N * A * B / K * 1e-5 * 180 / Math.PI).toFixed(2) + '°: a linear scale.</small>';
    } else {
      LAB.$('i-formula').innerHTML = '<span class="eq">NIAB cos φ = kφ</span> (solved for φ) = <b>' + d.toFixed(1) + '°</b><br>A radial field would give ' + (N * A * B * I / K * 180 / Math.PI).toFixed(1) + '°.<br><small>Equal steps of current no longer give equal steps of deflection.</small>';
    }
    var t;
    if (Iua === 0) t = 'No current, no magnetic torque: the <b>spring</b> holds the coil and the pointer at zero.';
    else {
      t = 'Current in the coil: the two sides crossing the gap carry current ' + (Iua > 0 ? 'out of (⊙) and into (⊗)' : 'into (⊗) and out of (⊙)') + ' the screen, so they feel <b>equal and opposite forces</b> and the coil turns. As it turns, the <b>spring twists</b> and pushes back with torque <b>kφ</b>. The coil stops where the two torques balance. ';
      t += field === 'radial' ? 'The curved poles and the iron <b>core</b> make the field <b>radial</b>: the coil\'s sides always move across the field lines, so the torque is <b>NIAB at every angle</b> and <b>φ ∝ I</b>. That is why the scale has equal divisions.'
        : 'With <b>flat poles</b> the field is uniform: as the coil turns, its plane is no longer along B, the torque drops to NIAB cos φ, and the deflection grows <b>less than in proportion</b> to the current. The scale would be crowded at the ends.';
    }
    if (Math.abs(d) > MAXD) t += ' The current is too large for this meter: the pointer hits the stop.';
    LAB.$('i-explain').innerHTML = t;
  }

  function layout() {
    var w = st.w, h = st.h, top = w < 600 ? 70 : 54;
    lay.Rs = Math.min(w * 0.44, (h - top - 40) * 0.62);
    lay.cx = w / 2; lay.cy = top + 34 + lay.Rs;
    lay.rp = Math.min(lay.Rs * 0.48, h - lay.cy - 22);
    lay.rc = lay.rp * 0.5;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    layout();
    var target = phiEq(Iua * 1e-6), lim = (MAXD + 4) * Math.PI / 180;
    GV.follow(coil, LAB.clamp(target, -lim, lim), dt, 6);
    var ph = LAB.clamp(coil.v, -lim, lim), cx = lay.cx, cy = lay.cy, rp = lay.rp, rc = lay.rc, Rs = lay.Rs;
    ctx.clearRect(0, 0, w, h);
    // scale and pointer (pointer is fixed to the coil, at right angles to its plane)
    var a0 = -Math.PI / 2;
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Rs, a0 - MAXD * Math.PI / 180, a0 + MAXD * Math.PI / 180); ctx.stroke();
    for (var d = -MAXD; d <= MAXD; d += 5) {
      var a = a0 + d * Math.PI / 180, big = d % 10 === 0;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * Rs, cy + Math.sin(a) * Rs); ctx.lineTo(cx + Math.cos(a) * (Rs + (big ? 10 : 6)), cy + Math.sin(a) * (Rs + (big ? 10 : 6))); ctx.stroke();
      if (big) LAB.label(ctx, String(d), cx + Math.cos(a) * (Rs + 20), cy + Math.sin(a) * (Rs + 20), { size: 10, color: C.oxford });
    }
    // pole pieces
    var pw = rp * 0.55;
    [[-1, C.pos, 'N'], [1, C.neg, 'S']].forEach(function (pp) {
      var sd = pp[0];
      ctx.fillStyle = pp[1]; ctx.beginPath();
      if (field === 'radial') {
        var span = 0.95;   // radians either side of the horizontal
        ctx.arc(cx, cy, rp, sd < 0 ? Math.PI - span : -span, sd < 0 ? Math.PI + span : span);
        ctx.lineTo(cx + sd * (rp + pw), cy + sd * Math.sin(span) * rp); ctx.lineTo(cx + sd * (rp + pw), cy - sd * Math.sin(span) * rp); ctx.closePath();
      } else {
        ctx.rect(sd < 0 ? cx - rp - pw : cx + rp, cy - rp * 0.82, pw, rp * 1.64);
      }
      ctx.fill();
      LAB.label(ctx, pp[2], cx + sd * (rp + pw * 0.5), cy, { size: 16, weight: 800, color: '#fff' });
    });
    // field lines
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.28)'; ctx.fillStyle = 'rgba(0,33,71,.4)'; ctx.lineWidth = 1.3;
    if (field === 'radial') {
      for (var k = -3; k <= 3; k++) {
        var an = k * 0.26;
        [Math.PI + an, an].forEach(function (b, j) {
          var x1 = cx + Math.cos(b) * rp, y1 = cy + Math.sin(b) * rp, x2 = cx + Math.cos(b) * rc, y2 = cy + Math.sin(b) * rc;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ang = j === 0 ? b + Math.PI : b; // into the core on the N side, out of it on the S side
          LAB.arrow(ctx, mx - Math.cos(ang) * 4, my - Math.sin(ang) * 4, Math.cos(ang) * 8, Math.sin(ang) * 8, 'rgba(0,33,71,.45)', 1.3);
        });
      }
      ctx.fillStyle = '#c3cbd6'; ctx.beginPath(); ctx.arc(cx, cy, rc, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,33,71,.3)'; ctx.stroke();
      LAB.label(ctx, 'soft iron core', cx, cy + rc * 0.55, { size: 9.5, color: C.oxford });
    } else {
      for (var j2 = -3; j2 <= 3; j2++) { var yy = cy + j2 * rp * 0.24; LAB.arrow(ctx, cx - rp + 2, yy, 2 * rp - 4, 0, 'rgba(0,33,71,.3)', 1.3); }
    }
    ctx.restore();
    // coil: a line through the axle at angle φ (its plane), sides at radius rcoil
    var rcl = field === 'radial' ? (rc + rp) / 2 : rp * 0.75, ca = Math.cos(ph), sa = Math.sin(ph);
    var p1 = { x: cx - ca * rcl, y: cy - sa * rcl }, p2 = { x: cx + ca * rcl, y: cy + sa * rcl };
    ctx.save(); ctx.strokeStyle = GV.WIRE; ctx.lineWidth = 4; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); ctx.restore();
    // pointer
    var pa = a0 + ph;
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(pa) * (Rs - 4), cy + Math.sin(pa) * (Rs - 4)); ctx.stroke(); ctx.restore();
    // hairspring at the axle
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.7)'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (var q = 0; q <= 80; q++) { var tt = q / 80, rr = 3 + tt * rc * 0.42, aa = tt * Math.PI * 6 + ph * (1 - tt) * 3; if (q) ctx.lineTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr); else ctx.moveTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr); }
    ctx.stroke(); ctx.restore();
    // current in the sides and the forces on them
    var I = Iua * 1e-6;
    GV.dotCross(ctx, p1.x, p1.y, 8, I >= 0); GV.dotCross(ctx, p2.x, p2.y, 8, I < 0);
    if (I !== 0) {
      var tm = tauMag(I, ph), fl = LAB.clamp(Math.abs(tm) / (N * A * B * 150e-6) * 40, 6, 42) * Math.max(0.8, s);
      // forces perpendicular to the coil plane (radial field) or perpendicular to B (uniform), turning it the way of +φ for I > 0
      var fx, fy;
      if (field === 'radial') { fx = -sa; fy = ca; } else { fx = 0; fy = 1; }
      var sg = I > 0 ? 1 : -1;
      LAB.arrow(ctx, p2.x, p2.y, fx * fl * sg, fy * fl * sg, C.pos, 3);
      LAB.arrow(ctx, p1.x, p1.y, -fx * fl * sg, -fy * fl * sg, C.pos, 3);
    }
    LAB.pill(ctx, (Iua > 0 ? '+' : '') + Iua + ' μA · φ = ' + (coil.v * 180 / Math.PI).toFixed(1) + '°', w - 12, h - 18, { align: 'right', size: 11.5 });
  }

  LAB.register('inside', {
    init: function () {
      st = LAB.canvas(LAB.$('c-inside'), function (x) { st = x; });
      LAB.range('i-I', function (v) { return (v > 0 ? '+' : '') + v + ' μA'; }, function (v) { Iua = v; update(); });
      LAB.seg('i-field', function (v) { field = v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
