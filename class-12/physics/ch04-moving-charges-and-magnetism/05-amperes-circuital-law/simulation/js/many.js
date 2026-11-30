/* Activity 2: three long wires and a circular Amperian loop. ∮B·dl (added up numerically from the
   net field of all three wires) always equals μ0 × the algebraic sum of the enclosed currents.
   Model in metres, y up; + current out of the page (⊙), − into it (⊗); the loop is walked anticlockwise. */
(function () {
  var C = LAB.COLORS, NSEG = 1440;
  var st, s = 1, ppm = 1, ox = 0, oy = 0, drag = null, grab = null, res = null;
  var wires = [{ x: -0.03, y: 0.025, I: 6 }, { x: 0.035, y: -0.02, I: -4 }, { x: 0.125, y: 0.06, I: 3 }];
  var loop = { x: 0, y: 0, r: 0.08 };
  var SUB = ['₁', '₂', '₃'];

  function Bat(x, y) {
    var bx = 0, by = 0;
    wires.forEach(function (w) {
      var dx = x - w.x, dy = y - w.y, r2 = Math.max(dx * dx + dy * dy, 1e-8), k = 2e-7 * w.I / r2;
      bx -= k * dy; by += k * dx;
    });
    return { x: bx, y: by };
  }
  function compute() {
    var sum = 0, enc = 0, on = false;
    for (var i = 0; i < NSEG; i++) {
      var a0 = 2 * Math.PI * i / NSEG, a1 = 2 * Math.PI * (i + 1) / NSEG, am = (a0 + a1) / 2;
      var B = Bat(loop.x + loop.r * Math.cos(am), loop.y + loop.r * Math.sin(am));
      sum += B.x * loop.r * (Math.cos(a1) - Math.cos(a0)) + B.y * loop.r * (Math.sin(a1) - Math.sin(a0));
    }
    var status = wires.map(function (w) {
      var d = Math.hypot(w.x - loop.x, w.y - loop.y);
      if (Math.abs(d - loop.r) * ppm < 8) { on = true; return 'on'; }
      if (d < loop.r) { enc += w.I; return 'in'; }
      return 'out';
    });
    res = { sum: sum, enc: enc, status: status, on: on };
  }
  function A(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' A'; }
  function T(v) { return Math.abs(v) < 1e-12 ? '0' : LAB.sci(v, 2, true); }

  function update() {
    compute();
    wires.forEach(function (w, i) {
      var stt = res.status[i];
      LAB.$('m-w' + (i + 1)).innerHTML = (w.I > 0 ? '⊙ ' : w.I < 0 ? '⊗ ' : '') + A(w.I) + ' <span class="tag ' + (stt === 'in' ? 'ok' : '') + '">' + (stt === 'in' ? 'inside' : stt === 'on' ? 'on the loop' : 'outside') + '</span>';
    });
    var inc = wires.filter(function (w, i) { return res.status[i] === 'in'; });
    var expr = inc.length ? inc.map(function (w, j) { return (j === 0 ? (w.I < 0 ? '−' : '') : (w.I < 0 ? ' − ' : ' + ')) + Math.abs(w.I); }).join('') : '0';
    LAB.$('m-enc').innerHTML = (inc.length > 1 ? expr + ' = ' : '') + A(res.enc);
    LAB.$('m-int').innerHTML = T(res.sum) + ' T m';
    LAB.$('m-formula').innerHTML = '<span class="eq">∮ B·dl = μ<sub>0</sub>I<sub>enc</sub></span><br>= 4π × 10<sup>−7</sup> × ' + (res.enc < 0 ? '(' + res.enc + ')' : res.enc) + ' = <b>' + T(LAB.MU0 * res.enc) + ' T m</b>' +
      '<br><small>The total on the left is added up from the field of <b>all three</b> wires at 1440 points round the loop.</small>';
    var t;
    var outs = wires.filter(function (w, i) { return res.status[i] === 'out' && w.I !== 0; }).map(function (w) { return 'wire ' + (wires.indexOf(w) + 1); });
    var signs = inc.filter(function (w) { return w.I !== 0; }), mixed = signs.some(function (w) { return w.I > 0; }) && signs.some(function (w) { return w.I < 0; });
    if (res.on) t = 'A wire is sitting right on the loop. Drag it clearly inside or outside, or change the loop radius.';
    else {
      t = 'Going round the loop anticlockwise, a current <b>out of the page (⊙) counts as positive</b> and one <b>into the page (⊗) as negative</b> (right-hand rule). ';
      if (inc.length && res.enc === 0) t += 'The enclosed currents add up to <b>zero</b>, so ∮ B·dl = 0. Look at the blue arrows: B is <b>not</b> zero on the loop, but its contributions cancel when you go all the way round.';
      else if (mixed) t += 'Here the enclosed currents point opposite ways, so they <b>subtract</b>: I<sub>enc</sub> = ' + A(res.enc) + '.';
      else if (!inc.length) t += 'No current threads the loop, so the total is <b>zero</b>.';
      else t += 'The total matches μ<sub>0</sub>I<sub>enc</sub> = ' + T(LAB.MU0 * res.enc) + ' T m.';
      if (outs.length) t += ' ' + outs.join(' and ').replace(/^w/, 'W') + (outs.length > 1 ? ' are' : ' is') + ' <b>outside</b>: ' + (outs.length > 1 ? 'they bend' : 'it bends') + ' the field arrows on the loop, yet ' + (outs.length > 1 ? 'they add' : 'it adds') + ' <b>nothing</b> to ∮ B·dl.';
    }
    LAB.$('m-explain').innerHTML = t;
  }

  function toPx(p) { return [ox + p.x * ppm, oy - p.y * ppm]; }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    var nppm = Math.min(w - 30, h - 100) / 0.31, nox = w / 2, noy = h / 2 + 18;
    if (nppm !== ppm || nox !== ox || noy !== oy) { ppm = nppm; ox = nox; oy = noy; update(); }
    ctx.clearRect(0, 0, w, h);
    // net field as a grid of small arrows (direction; opacity grows with strength)
    var gs = Math.max(30, 36 * s), Bref = 2e-7 * 5 / 0.05;
    for (var gy = 60 + gs / 2; gy < h - 10; gy += gs) for (var gx = gs / 2; gx < w; gx += gs) {
      var m = { x: (gx - ox) / ppm, y: (oy - gy) / ppm }, B = Bat(m.x, m.y), Bm = Math.hypot(B.x, B.y);
      var near = wires.some(function (wr) { return Math.hypot(wr.x - m.x, wr.y - m.y) * ppm < 18; });
      if (!Bm || near) continue;
      var a = LAB.clamp(Math.sqrt(Bm / Bref) * 0.5, 0.1, 0.55), L = 13;
      LAB.arrow(ctx, gx - B.x / Bm * L / 2, gy + B.y / Bm * L / 2, B.x / Bm * L, -B.y / Bm * L, 'rgba(31,116,214,' + a.toFixed(2) + ')', 1.4);
    }
    // Amperian loop
    var lc = toPx(loop), lr = loop.r * ppm;
    ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(lc[0], lc[1], lr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    [0.3, 2.4, 4.5].forEach(function (a) {
      var x = lc[0] + lr * Math.cos(a), y = lc[1] - lr * Math.sin(a);
      LAB.arrow(ctx, x + 7 * Math.sin(a), y + 7 * Math.cos(a), -14 * Math.sin(a), -14 * Math.cos(a), C.oxford, 2.4);
    });
    // net B at points on the loop
    for (var k = 0; k < 16; k++) {
      var an = 2 * Math.PI * k / 16, p = { x: loop.x + loop.r * Math.cos(an), y: loop.y + loop.r * Math.sin(an) }, Bp = Bat(p.x, p.y), Bpm = Math.hypot(Bp.x, Bp.y), q = toPx(p);
      var L2 = LAB.clamp(Bpm / Bref, 0, 2) * 22 * s;
      if (L2 > 4) LAB.arrow(ctx, q[0], q[1], Bp.x / Bpm * L2, -Bp.y / Bpm * L2, LAB.BCOL, 2.4);
    }
    LAB.label(ctx, 'Amperian loop', lc[0], lc[1] + lr + 14, { size: 11.5, color: C.oxford });
    // wires
    wires.forEach(function (wr, i) {
      var q = toPx(wr), r = Math.max(10, 13 * s);
      if (res && res.status[i] === 'in') { ctx.strokeStyle = C.yellow; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], r + 5, 0, Math.PI * 2); ctx.stroke(); }
      if (wr.I === 0) {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9aa8bb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else LAB.wire(ctx, q[0], q[1], r, wr.I > 0 ? 1 : -1);
      LAB.pill(ctx, 'I' + SUB[i] + ' = ' + A(wr.I).replace(' A', '') + ' A', q[0], q[1] - r - 16, { bg: '#fff', color: wr.I < 0 ? C.neg : wr.I > 0 ? C.pos : C.oxford, size: 11 });
    });
    if (res) LAB.pill(ctx, '∮B·dl = ' + (Math.abs(res.sum) < 1e-12 ? '0' : LAB.sci(res.sum, 2, false)) + ' T m', w / 2, h - 20, { size: 12.5 });
  }

  function hit(p) {
    for (var i = wires.length - 1; i >= 0; i--) { var q = toPx(wires[i]); if (Math.hypot(p.x - q[0], p.y - q[1]) < 22) return wires[i]; }
    var lc = toPx(loop);
    if (Math.hypot(p.x - lc[0], p.y - lc[1]) < loop.r * ppm) return loop;
    return null;
  }

  LAB.register('many', {
    init: function () {
      var canvas = LAB.$('c-many');
      st = LAB.canvas(canvas, function (x) { st = x; });
      ppm = Math.min(st.w - 30, st.h - 100) / 0.31; ox = st.w / 2; oy = st.h / 2 + 18;
      LAB.drag(canvas, {
        hover: function (p) { return !!hit(p); },
        down: function (p) { drag = hit(p); if (!drag) return false; grab = { x: (p.x - ox) / ppm - drag.x, y: (oy - p.y) / ppm - drag.y }; },
        move: function (p) {
          drag.x = (LAB.clamp(p.x, 14, st.w - 14) - ox) / ppm - grab.x;
          drag.y = (oy - LAB.clamp(p.y, 56, st.h - 14)) / ppm - grab.y;
          update();
        },
        up: function () { drag = null; },
      });
      [1, 2, 3].forEach(function (n) {
        LAB.range('m-I' + n, function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' A ' + (v > 0 ? '⊙' : v < 0 ? '⊗' : ''); }, function (v) { wires[n - 1].I = v; update(); });
      });
      LAB.range('m-r', function (v) { return v + ' cm'; }, function (v) { loop.r = v / 100; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
