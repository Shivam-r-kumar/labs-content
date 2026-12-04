/* Activity 3: a three-capacitor challenge. Choose how C1 = 2 μF, C2 = 3 μF and C3 = 6 μF are wired
   to reach a target equivalent capacitance; the reduction is shown step by step. */
(function () {
  var C = LAB.COLORS;
  var st, caps = [2, 3, 6], shape = 'ser', single = 0, target = 4, V = 12, solved = {};
  var sub = '₁₂₃';
  var nm = function (i) { return 'C' + sub[i]; };

  function tree() {
    var o = [0, 1, 2].filter(function (i) { return i !== single; });
    if (shape === 'ser') return { ser: [{ cap: 0 }, { cap: 1 }, { cap: 2 }] };
    if (shape === 'par') return { par: [{ cap: 0 }, { cap: 1 }, { cap: 2 }] };
    if (shape === 'sp') return { ser: [{ cap: single }, { par: [{ cap: o[0] }, { cap: o[1] }] }] };
    return { par: [{ cap: single }, { ser: [{ cap: o[0] }, { cap: o[1] }] }] };
  }

  function steps() {
    var o = [0, 1, 2].filter(function (i) { return i !== single; }), a = caps[o[0]], b = caps[o[1]], s = caps[single];
    if (shape === 'ser') return '<span class="eq">1/C = 1/2 + 1/3 + 1/6</span> = 1 μF<sup>−1</sup> → C = <b>1 μF</b>';
    if (shape === 'par') return '<span class="eq">C = 2 + 3 + 6</span> = <b>11 μF</b>';
    if (shape === 'sp') {
      var p = a + b, eq = 1 / (1 / s + 1 / p);
      return '1. ' + nm(o[0]) + ' ∥ ' + nm(o[1]) + ': ' + a + ' + ' + b + ' = ' + p + ' μF<br>2. in series with ' + nm(single) + ': 1/C = 1/' + s + ' + 1/' + p + ' → C = <b>' + LAB.uF(eq) + '</b>';
    }
    var sr = 1 / (1 / a + 1 / b), eq2 = s + sr;
    return '1. ' + nm(o[0]) + ' + ' + nm(o[1]) + ' in series: 1/C = 1/' + a + ' + 1/' + b + ' → ' + LAB.uF(sr) + '<br>2. in parallel with ' + nm(single) + ': ' + s + ' + ' + (+sr.toPrecision(3)) + ' = <b>' + LAB.uF(eq2) + '</b>';
  }

  function update() {
    var Ceq = LAB.ceq(tree(), caps), ok = Math.abs(Ceq - target) / target < 0.005;
    if (ok) solved[target] = true;
    LAB.$('nw-single-row').hidden = shape === 'ser' || shape === 'par';
    LAB.$('nw-Ceq').textContent = LAB.uF(Ceq);
    LAB.$('nw-Q').textContent = LAB.uC(Ceq * V);
    LAB.$('nw-steps').innerHTML = steps();
    var s = LAB.$('nw-status');
    s.className = 'status' + (ok ? ' ok' : '');
    s.innerHTML = ok ? '<b>Target reached!</b> ' + LAB.uF(target) + ' from this arrangement. Pick another target.' :
      'Target <b>' + LAB.uF(target) + '</b>. Your circuit gives ' + LAB.uF(Ceq) + ': ' + (Ceq > target ? 'too big. Try more capacitors in series.' : 'too small. Try more capacitors in parallel.');
    LAB.$('nw-score').textContent = Object.keys(solved).length + ' of 8 targets found';
    LAB.$('nw-explain').innerHTML = 'Break any network into pieces that are plainly in series or in parallel, replace each piece by its equivalent, and repeat.' +
      ' <b>Parallel</b> always <b>adds</b> capacitance (the result is bigger than the biggest), and <b>series</b> always <b>reduces</b> it (smaller than the smallest).' +
      ' With just three capacitors you can make eight different values from 1 μF (all in series) to 11 μF (all in parallel).';
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h, s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var t = tree(), sz = LAB.netSize(t), Ceq = LAB.ceq(t, caps);
    var u = Math.min((w - 90) / (sz.w + 0.4), (h - 170) / (sz.h + 0.6), 160 * Math.max(0.8, s));
    var netW = sz.w * u, x0 = (w - netW) / 2, y = h * 0.42;
    LAB.netDraw(ctx, t, x0, y, u, caps, { marks: function () { return 2; } });
    var by = y + sz.h * u / 2 + 60 * Math.max(0.8, s), bx = w / 2;
    LAB.wire(ctx, [[x0, y], [x0 - 20, y], [x0 - 20, by], [bx - 18, by]]);
    LAB.wire(ctx, [[x0 + netW, y], [x0 + netW + 20, y], [x0 + netW + 20, by], [bx + 18, by]]);
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineCap = 'round';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 6, by - 16); ctx.lineTo(bx - 6, by + 16); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + 6, by - 8); ctx.lineTo(bx + 6, by + 8); ctx.stroke();
    ctx.restore();
    var ok = Math.abs(Ceq - target) / target < 0.005;
    LAB.pill(ctx, 'C = ' + LAB.uF(Ceq), bx, Math.min(h - 46, by + 34), { size: 13, bg: ok ? '#1f8a5b' : C.oxford });
    LAB.pill(ctx, 'target ' + LAB.uF(target), bx, Math.min(h - 18, by + 62), { size: 11.5, bg: '#fff', color: C.oxford });
  }

  LAB.register('network', {
    init: function () {
      st = LAB.canvas(LAB.$('c-network'), function (x) { st = x; });
      LAB.seg('nw-shape', function (v) { shape = v; update(); });
      LAB.seg('nw-single', function (v) { single = +v; update(); });
      LAB.$('nw-target').addEventListener('change', function (e) { target = +e.target.value; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
