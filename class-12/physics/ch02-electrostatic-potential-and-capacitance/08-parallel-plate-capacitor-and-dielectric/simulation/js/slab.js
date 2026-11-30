/* Activity 2: a dielectric slab slid into the gap (fraction f of the area, thickness t).
   Filled part: C₁ = ε0 A f / (d − t + t/K); empty part: C₂ = ε0 A (1 − f)/d; they add in parallel. */
(function () {
  var C = LAB.COLORS;
  var st, A = 200, d = 5, f = 0.5, t = 5, K = 5, drag = false, lastG = null;
  var NAMES = { '2.3': 'paper', '5': 'glass', '6': 'mica', '80': 'water' };

  function vals() {
    var Am = A * 1e-4, dm = d * 1e-3, tm = Math.min(t, d) * 1e-3;
    var C0 = LAB.EPS0 * Am / dm;
    var Cf = LAB.EPS0 * Am * f / (dm - tm + tm / K), Ce = LAB.EPS0 * Am * (1 - f) / dm;
    return { C0: C0, C: Cf + Ce, Cf: Cf, Ce: Ce, tm: tm };
  }

  function update() {
    var v = vals(), tt = Math.min(t, d);
    LAB.$('sl-C0').textContent = LAB.fmtF(v.C0);
    LAB.$('sl-C').textContent = LAB.fmtF(v.C);
    LAB.$('sl-r').textContent = '× ' + (v.C / v.C0).toFixed(2);
    LAB.$('sl-formula').innerHTML = '<span class="eq">C = ε₀A·f / (d − t + t/K) + ε₀A(1 − f)/d</span><br>f = ' + (f * 100).toFixed(0) + '%, t = ' + tt + ' mm, K = ' + K +
      '<br>= ' + LAB.fmtF(v.Cf) + ' + ' + LAB.fmtF(v.Ce) + ' = <b>' + LAB.fmtF(v.C) + '</b>';
    var t2;
    if (f < 0.02) t2 = 'The gap is empty, so C = C₀ = ε₀A/d. Drag the yellow slab into the gap (or use the slider) and watch C.';
    else {
      t2 = 'The field of the plates <b>polarises</b> the ' + (NAMES[String(K)] || 'dielectric') + ': its molecules line up, leaving a thin layer of <b>bound charge</b> on each face, negative next to the + plate and positive next to the − plate.' +
        ' These bound charges cancel part of the field, so inside the slab E is only <b>1/K</b> of its value in air. A weaker field means a smaller potential difference for the same charge, so <b>C goes up</b>.';
      if (tt < d) t2 += ' The slab is thinner than the gap: it acts like an air gap of only d − t + t/K, which is why C = ε₀A/(d − t + t/K) for the filled part.';
      else if (f > 0.98) t2 += ' The gap is completely filled, so C = K C₀ = ' + K + ' × ' + LAB.fmtF(v.C0) + '. This is how the <b>dielectric constant</b> K is defined.';
      else t2 += ' Only part of the area is filled, so the filled and empty parts behave like two capacitors <b>in parallel</b>, and their capacitances add.';
    }
    LAB.$('sl-explain').innerHTML = t2;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st), v = vals();
    ctx.clearRect(0, 0, w, h);
    var narrow = w < 520, plateW = w * (narrow ? 0.66 : 0.56), gap = 150 * Math.max(0.7, s);
    var cx = narrow ? w * 0.44 : w * 0.46, cy = h * 0.5, tpx = gap * Math.min(t, d) / d;
    var marks = LAB.clamp(Math.round(v.C / v.C0 * 7), 3, narrow ? 12 : 18);
    var g = LAB.cap(ctx, { cx: cx, cy: cy, w: plateW, gap: gap, marks: marks, lines: Math.round(plateW / 26), slab: { f: f, t: tpx - 4, K: K, bound: Math.round(12 * (1 - 1 / K)) } });
    lastG = g;
    // the part of the slab still outside, to the left of the plates
    var outW = Math.min((1 - f) * plateW, g.x0 - 10);
    if (outW > 2) {
      ctx.save(); ctx.fillStyle = 'rgba(255,194,14,.28)'; ctx.strokeStyle = '#c99a0c'; ctx.lineWidth = 1.5;
      LAB.roundRect(ctx, g.x0 - 2 - outW, cy - tpx / 2 + 2, outW, tpx - 4, 3); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // grip on the slab
    var gx = g.x0 + f * plateW - 10;
    ctx.save(); ctx.fillStyle = C.oxford; LAB.roundRect(ctx, gx - 4, cy - 14, 8, 28, 4); ctx.fill(); ctx.restore();
    LAB.label(ctx, 'K = ' + K, g.x0 + Math.max(30, f * plateW / 2), cy, { size: 12, weight: 800, color: '#7a5d10' });
    LAB.battery(ctx, { top: { x: g.x1 + 6, y: g.top - 4 }, bot: { x: g.x1 + 6, y: g.bot + 4 }, bx: Math.min(w - 36, g.x1 + 46 * s + 16), connected: true, label: '10 V' });
    LAB.pill(ctx, 'C = ' + LAB.fmtF(v.C) + '  (' + (v.C / v.C0).toFixed(2) + ' × C₀)', cx, g.bot + 46, { size: 12.5 });
    LAB.label(ctx, narrow ? 'drag the slab · dashed lines = weaker field inside' : 'drag the slab sideways · faint dashed lines = weaker field inside the dielectric', w / 2, h - 14, { size: narrow ? 10.5 : 11.5 });
  }

  function onGrip(p) {
    if (!lastG) return false;
    var gx = lastG.x0 + f * (lastG.x1 - lastG.x0);
    return Math.abs(p.y - st.h * 0.5) < 80 && p.x > lastG.x0 - 60 && p.x < gx + 20;
  }

  LAB.register('slab', {
    init: function () {
      var canvas = LAB.$('c-slab');
      st = LAB.canvas(canvas, function (x) { st = x; });
      var setF = LAB.range('sl-f', function (v) { return v + '%'; }, function (v) { f = v / 100; update(); });
      LAB.drag(canvas, {
        hover: onGrip,
        down: function (p) { if (!onGrip(p)) return false; drag = true; },
        move: function (p) {
          var nf = LAB.clamp((p.x - lastG.x0) / (lastG.x1 - lastG.x0), 0, 1);
          setF(Math.round(nf * 100));
        },
        up: function () { drag = false; },
      });
      LAB.range('sl-t', function (v) { return v + ' mm'; }, function (v) { t = v; update(); });
      LAB.seg('sl-K', function (v) { K = +v; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
