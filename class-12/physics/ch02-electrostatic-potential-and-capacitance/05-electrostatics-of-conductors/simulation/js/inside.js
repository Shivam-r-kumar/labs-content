/* Activity 1: a metal slab in a uniform field. Free electrons drift against E to the left face,
   leaving the right face positive, until the induced field cancels E inside (E_in = 0, σ = ε₀E₀). */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E0 = 600, on = false, p = 0, showInd = false, elec = [], ions = [];
  var slab = {};

  function seed() {
    elec = []; ions = [];
    for (var i = 0; i < 6; i++) for (var j = 0; j < 5; j++) {
      ions.push({ u: (i + 0.5) / 6, v: (j + 0.5) / 5 });
      elec.push({ u: (i + 0.5) / 6 + (Math.random() - 0.5) * 0.08, v: (j + 0.5) / 5 + (Math.random() - 0.5) * 0.1, k: (i * 5 + j) % 3, lv: (j + 0.5) / 5, ph: Math.random() * 6.28 });
    }
  }

  function update() {
    var Ein = E0 * (1 - p), sig = LAB.EPS0 * E0 * p;
    LAB.$('i-out').textContent = (on ? E0 : 0) + ' N/C';
    LAB.$('i-in').textContent = (on ? Math.round(Ein) : 0) + ' N/C';
    LAB.$('i-sig').innerHTML = on || p > 0.01 ? LAB.sci(sig, 2, true) + ' C/m²' : '0';
    LAB.$('i-formula').innerHTML = '<span class="eq">E<sub>inside</sub> = E₀ − E<sub>induced</sub></span> = ' + E0 + ' − ' + Math.round(E0 * p) + ' = <b>' + Math.round(Ein) + ' N/C</b>' +
      '<br><span class="eq">σ = ε₀E₀</span> = 8.85 × 10<sup>−12</sup> × ' + E0 + ' = <b>' + LAB.sci(LAB.EPS0 * E0, 2, true) + ' C/m²</b> (when settled)';
    var t;
    if (!on && p < 0.02) t = 'A metal has <b>free electrons</b> that can move through it. With no field they wander randomly, and every part of the slab is neutral. Switch the field on.';
    else if (on && p < 0.95) t = 'The field pushes the free electrons <b>against</b> E, towards the left face. The right face is left with a shortage of electrons, so it becomes positive. These surface charges make their own field inside the slab, pointing the <b>other</b> way.';
    else if (on) t = 'The electrons stop moving when the induced field exactly cancels E₀. Now <b>E = 0 everywhere inside the conductor</b>. This happens in about 10<sup>−16</sup> s in a real metal. All the induced charge sits on the <b>surface</b>, and just outside, the field is normal to the surface with E = σ/ε₀.';
    else t = 'With the field switched off, the induced field pushes the electrons back until the slab is uniform and neutral again.';
    LAB.$('i-explain').innerHTML = t;
    LAB.$('i-go').textContent = on ? 'Switch field off' : 'Switch field on';
  }

  function frame(dt) {
    var target = on ? 1 : 0, before = p;
    p += (target - p) * Math.min(1, dt * 1.4);
    if (Math.abs(p - target) < 0.002) p = target;
    if ((before < 0.95) !== (p < 0.95) || (before > 0.02) !== (p > 0.02) || Math.abs(before - p) > 0.004) update();
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    slab.w = Math.min(w * 0.42, 300 * s); slab.h = Math.min(h * 0.5, 240 * s);
    slab.x0 = (w - slab.w) / 2; slab.y0 = (h - slab.h) / 2 + 10;
    // external field arrows (left and right of the slab, and faintly over it)
    var rows = Math.max(3, Math.round(slab.h / (46 * s))), len = 26 * s + 26 * s * E0 / 1000;
    for (var r = 0; r < rows; r++) {
      var y = slab.y0 + (r + 0.5) * slab.h / rows;
      if (on) {
        for (var x = 16 * s; x + len < slab.x0 - 8; x += len + 14 * s) LAB.arrow(ctx, x, y, len, 0, C.oxford, 2.2);
        for (var x2 = slab.x0 + slab.w + 10; x2 + len < w - 10; x2 += len + 14 * s) LAB.arrow(ctx, x2, y, len, 0, C.oxford, 2.2);
      }
    }
    // the slab
    var g = ctx.createLinearGradient(0, slab.y0, 0, slab.y0 + slab.h);
    g.addColorStop(0, '#eef2f7'); g.addColorStop(1, '#c9d3e1');
    ctx.fillStyle = g; LAB.roundRect(ctx, slab.x0, slab.y0, slab.w, slab.h, 10); ctx.fill();
    ctx.strokeStyle = '#8a94a6'; ctx.lineWidth = 2; ctx.stroke();
    // lattice ions (fixed)
    ions.forEach(function (o) { LAB.charge(ctx, slab.x0 + o.u * slab.w, slab.y0 + o.v * slab.h, 1, 4.5 * Math.max(0.8, s), 0.45); });
    // free electrons drift to the left face
    var t = performance.now() / 1000;
    elec.forEach(function (e) {
      var bx = slab.x0 + e.u * slab.w + Math.sin(t * 2 + e.ph) * 4 * (1 - p), by = slab.y0 + e.v * slab.h + Math.cos(t * 1.7 + e.ph) * 4 * (1 - p);
      var tx = slab.x0 + (7 + e.k * 9) * Math.max(0.8, s), ty = slab.y0 + e.lv * slab.h;
      LAB.charge(ctx, bx + (tx - bx) * p, by + (ty - by) * p, -1, 5.5 * Math.max(0.8, s));
    });
    // right face now positive (uncovered ions shown brighter)
    if (p > 0.05) for (var k = 0; k < 6; k++) LAB.charge(ctx, slab.x0 + slab.w - 9 * Math.max(0.8, s), slab.y0 + (k + 0.5) * slab.h / 6, 1, 5.5 * Math.max(0.8, s), p);
    // field inside: E0 − induced
    var ein = on ? 1 - p : 0, iy = slab.y0 + slab.h / 2;
    if (ein > 0.03) LAB.arrow(ctx, w / 2 - len * ein / 2, iy, len * ein, 0, C.pos, 3);
    if (showInd && p > 0.03) LAB.arrow(ctx, w / 2 + len * p / 2, iy + 26 * s, -len * p, 0, C.neg, 3);
    LAB.pill(ctx, 'E inside = ' + Math.round(on ? E0 * (1 - p) : 0) + ' N/C', w / 2, slab.y0 + slab.h + 24 * s, { size: 12 });
    if (showInd && p > 0.03) LAB.label(ctx, 'induced field', w / 2, iy + 46 * s + 8, { size: 11, color: C.neg });
    if (on) LAB.label(ctx, 'E₀ = ' + E0 + ' N/C', Math.max(54 * s, slab.x0 / 2), slab.y0 - 16, { size: 12, color: C.oxford });
  }

  LAB.register('inside', {
    init: function () {
      seed();
      st = LAB.canvas(LAB.$('c-inside'), function (x) { st = x; });
      LAB.range('i-E', function (v) { return v + ' N/C'; }, function (v) { E0 = v; update(); });
      LAB.$('i-ind').addEventListener('change', function (e) { showInd = e.target.checked; });
      LAB.$('i-go').addEventListener('click', function () { on = !on; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
