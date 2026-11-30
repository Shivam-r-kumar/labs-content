/* Activity 3: field lines of a circular loop (exact loop field, traced in the plane through its
   axis), the right-hand rule, and the clock rule: a face where the current looks anticlockwise
   acts as a north pole. The page cuts the loop at the top (⊙ or ⊗) and the bottom. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, dir = 1, faces = true, comp = true;
  var cx = 0, cy = 0, Rpx = 1, lines = [], key = '', cpos = { x: 2.1, y: 0.95 }, drag = false;

  function field(x, y) { var b = LAB.loopB(1, y, x); return { x: dir * b.z, y: dir * b.r }; } // model units: R = 1, y up
  function toPx(x, y) { return [cx + x * Rpx, cy - y * Rpx]; }

  function build() {
    var k = [st.w, st.h, dir].join();
    if (k === key) return;
    key = k; lines = [];
    var X = st.w / 2 / Rpx + 0.6, Y = st.h / 2 / Rpx + 0.6;
    for (var i = -4; i <= 4; i++) {
      var y0 = i * 0.2;
      var tr = LAB.traceLine(field, 0, y0, {
        box: [-X, -Y, X, Y], maxSteps: 4000,
        step: function (x, y) { var dw = Math.min(Math.hypot(x, y - 1), Math.hypot(x, y + 1)); return LAB.clamp(0.15 * dw, 0.006, 0.07); },
        stop: function (x, y) { return Math.hypot(x, y - 1) < 0.03 || Math.hypot(x, y + 1) < 0.03; },
      });
      lines.push({ pts: tr.pts.map(function (p) { return toPx(p[0], p[1]); }), closed: tr.closed });
    }
  }

  function zone() {
    var ax = Math.abs(cpos.x), ay = Math.abs(cpos.y);
    if (ax < 0.4 && ay < 0.85) return 'inside';
    if (ay < 0.45) return 'axis';
    if (ax < 0.7 && ay > 1.15) return 'beside';
    return 'out';
  }

  function update() {
    var acw = dir > 0;
    LAB.$('l-top').innerHTML = acw ? '⊙ out of the page' : '⊗ into the page';
    LAB.$('l-B').innerHTML = acw ? '→ to the right' : '← to the left';
    LAB.$('l-left').innerHTML = (acw ? 'clockwise' : 'anticlockwise') + ' → <span class="' + (acw ? 'neg' : 'pos') + '">' + (acw ? 'S pole' : 'N pole') + '</span>';
    LAB.$('l-right').innerHTML = (acw ? 'anticlockwise' : 'clockwise') + ' → <span class="' + (acw ? 'pos' : 'neg') + '">' + (acw ? 'N pole' : 'S pole') + '</span>';
    LAB.$('l-formula').innerHTML = '<b>Right-hand rule:</b> curl the fingers of your right hand in the direction of the current; your stretched thumb points along B through the loop.<br><b>Clock rule:</b> look at a face. Current anticlockwise → <b>N</b>; clockwise → <b>S</b>.';
    var nside = acw ? 'right' : 'left', z = zone();
    var t = 'The current at the top of the loop flows ' + (acw ? '<b>out of</b>' : '<b>into</b>') + ' the page and at the bottom ' + (acw ? 'into' : 'out of') + ' it. Close to each wire the field lines are small circles, as for a straight wire, but in the middle they all point the same way, ' +
      '<b>to the ' + nside + '</b>. Lines come out of the <b>' + nside + ' face</b>, so it behaves as a <b>north pole</b>, and they go back in through the other face (south pole): the loop acts like a <b>short bar magnet</b>.';
    if (comp) {
      if (z === 'inside') t += ' Your compass is <b>inside the loop</b>: its north end points along the axis, from the S face to the N face.';
      else if (z === 'axis') t += ' On the axis outside the loop the compass still points along the axis, ' + (cpos.x * dir > 0 ? 'away from the N face.' : 'towards the S face.');
      else if (z === 'beside') t += ' Just outside the rim the lines are curving back, so the compass points the <b>opposite way</b> to the field at the centre.';
      else t += ' Out here the lines curve round from the N face back to the S face; the compass lines up along them.';
    }
    LAB.$('l-explain').innerHTML = t;
  }

  function face(ctx, x, y, r, acw, label, name) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    LAB.roundRect(ctx, x - r - 12, y - r - 12, 2 * r + 24, 2 * r + 40, 12); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.pos; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    [-Math.PI / 2, Math.PI / 2].forEach(function (th) {
      var px = x + r * Math.cos(th), py = y + r * Math.sin(th), tx = acw ? Math.sin(th) : -Math.sin(th), ty = acw ? -Math.cos(th) : Math.cos(th);
      LAB.arrow(ctx, px - tx * 7, py - ty * 7, tx * 14, ty * 14, C.pos, 3);
    });
    LAB.label(ctx, label, x, y + 1, { size: Math.max(16, r * 0.8), weight: 800, color: label === 'N' ? C.pos : C.neg });
    LAB.label(ctx, name, x, y + r + 17, { size: 10.5, color: C.oxford });
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var nR = Math.max(40, Math.min((h - 130) / 2 * 0.62, w * 0.2));
    var ncx = w / 2, ncy = h / 2 + 14;
    if (nR !== Rpx || ncx !== cx || ncy !== cy) { Rpx = nR; cx = ncx; cy = ncy; key = ''; }
    build();
    // loop in perspective (faint), axis
    ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(220,20,60,.3)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, Rpx * 0.2, Rpx, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    lines.forEach(function (l) { LAB.strokeLine(ctx, l.pts, 'rgba(31,116,214,.72)', 1.7, l.closed ? [0.03, 0.5] : [0.3, 0.5, 0.7], 6); });
    var wr = Math.max(9, 12 * s);
    LAB.wire(ctx, cx, cy - Rpx, wr, dir);
    LAB.wire(ctx, cx, cy + Rpx, wr, -dir);
    // pole labels above the loop
    var py = cy - Rpx * 0.5, sx = dir > 0 ? -1 : 1, off = Rpx * 0.2 + 28;
    LAB.pill(ctx, 'S face', cx + sx * off, py, { bg: '#fff', color: C.neg, size: 12, align: sx < 0 ? 'right' : 'left' });
    LAB.pill(ctx, 'N face', cx - sx * off, py, { bg: '#fff', color: C.pos, size: 12, align: sx < 0 ? 'left' : 'right' });
    LAB.label(ctx, 'I', cx + wr + 8, cy - Rpx - wr - 4, { size: 13, weight: 800, color: C.pos, align: 'left' });
    // compass
    if (comp) {
      var p = toPx(cpos.x, cpos.y), b = field(cpos.x, cpos.y);
      LAB.compass(ctx, p[0], p[1], Math.max(14, 17 * s), Math.atan2(-b.y, b.x));
    }
    // the loop seen face-on from each side
    if (faces) {
      var dr = LAB.clamp(30 * s, 20, 36), fy = h - dr - 34;
      face(ctx, dr + 22, fy, dr, dir < 0, dir > 0 ? 'S' : 'N', 'from the left');
      face(ctx, w - dr - 22, fy, dr, dir > 0, dir > 0 ? 'N' : 'S', 'from the right');
    }
  }

  function hit(p) { if (!comp) return false; var q = toPx(cpos.x, cpos.y); return Math.hypot(p.x - q[0], p.y - q[1]) < 26; }

  LAB.register('lines', {
    init: function () {
      var canvas = LAB.$('c-lines');
      st = LAB.canvas(canvas, function (x) { st = x; key = ''; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (p) { drag = hit(p); if (!drag) return false; },
        move: function (p) {
          var x = (LAB.clamp(p.x, 16, st.w - 16) - cx) / Rpx, y = (cy - LAB.clamp(p.y, 16, st.h - 16)) / Rpx;
          if (Math.hypot(x, y - 1) < 0.25) { var k = 0.25 / (Math.hypot(x, y - 1) || 1); x *= k; y = 1 + (y - 1) * k; }
          if (Math.hypot(x, y + 1) < 0.25) { var k2 = 0.25 / (Math.hypot(x, y + 1) || 1); x *= k2; y = -1 + (y + 1) * k2; }
          cpos.x = x; cpos.y = y; update();
        },
        up: function () { drag = false; },
      });
      LAB.seg('l-dir', function (v) { dir = +v; update(); });
      LAB.$('l-faces').addEventListener('change', function (e) { faces = e.target.checked; });
      LAB.$('l-comp').addEventListener('change', function (e) { comp = e.target.checked; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
