/* Activity 3: the definition of the ampere. Two long parallel wires with equal currents I, a distance d
   apart: F/L = μ0I²/2πd = 2 × 10⁻⁷ I²/d. With d = 1 m, the current giving 2 × 10⁻⁷ N per metre is 1 A. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, I = 0.5, d = 1, phase = 0;

  function F() { return 2e-7 * I * I / d; }
  function hit() { return d === 1 && Math.abs(I - 1) < 0.026; }

  function update() {
    var f = F(), q = I, ne = I / 1.602176634e-19;
    LAB.$('p-F').innerHTML = f ? LAB.sci(f, 2, true) + ' N' : '0 N';
    LAB.$('p-Q').innerHTML = (+q.toFixed(2)) + ' C';
    LAB.$('p-n').innerHTML = ne ? LAB.sci(ne, 2, true) : '0';
    LAB.$('p-formula').innerHTML = '<span class="eq">F/L = μ<sub>0</sub>I<sup>2</sup>/2πd</span> and μ<sub>0</sub>/2π = 2 × 10<sup>−7</sup> T m A<sup>−1</sup><br>= 2 × 10<sup>−7</sup> × ' + I.toFixed(2) + '<sup>2</sup> / ' + d + '<br>= <b>' + (f ? LAB.sci(f, 2, true) : '0') + ' N per metre</b><br>1 A = 1 C s<sup>−1</sup> = 1/e ≈ 6.24 × 10<sup>18</sup> electrons per second';
    var stt = LAB.$('p-status');
    if (hit()) { stt.className = 'status ok'; stt.innerHTML = '✓ That current is exactly <b>1 ampere</b>: wires 1 m apart, 1 A in each, 2 × 10<sup>−7</sup> N on every metre.'; }
    else if (d !== 1) { stt.className = 'status'; stt.innerHTML = 'The definition uses wires <b>1 m apart</b>. Choose d = 1 m.'; }
    else { stt.className = 'status'; stt.innerHTML = 'Goal: 2 × 10<sup>−7</sup> N per metre. Now it is ' + (f ? LAB.sci(f, 2, true) : '0') + ' N, so ' + (I < 1 ? '<b>increase</b>' : '<b>decrease</b>') + ' the current.'; }
    var t;
    if (hit()) t = 'This is how the <b>ampere</b> was defined: <b>the steady current which, flowing in each of two very long, straight, parallel conductors of negligible cross-section placed 1 m apart in vacuum, produces a force of 2 × 10<sup>−7</sup> N on each metre of length</b>. The number 2 × 10<sup>−7</sup> is just μ<sub>0</sub>/2π. One coulomb is then the charge carried by 1 A in 1 s. (Since 2019 the SI fixes the electron charge e instead, but it is the same ampere.)';
    else if (I === 0) t = 'With no current there is no magnetic field and no force between the wires.';
    else {
      t = 'Both wires carry the same current in the same direction, so they <b>attract</b>. The force per metre grows as <b>I²</b>: double the current and the force is four times bigger. ';
      t += d === 1 ? 'Find the current that makes the force exactly 2 × 10<sup>−7</sup> N per metre.' : 'At d = ' + d + ' m the force is ' + (d < 1 ? 'larger' : 'smaller') + ' than at 1 m (F ∝ 1/d): 1 A here would give ' + LAB.sci(2e-7 / d, 1, true) + ' N per metre.';
    }
    LAB.$('p-explain').innerHTML = t;
  }

  function frame(dt) {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    phase += dt * 70 * I;
    ctx.clearRect(0, 0, w, h);
    var top0 = w < 600 ? 84 : 72, ppm = Math.min((h - top0 - 70) / 2.2, w - 110), sep = d * ppm;
    var mid = top0 + (h - top0 - 40) / 2, y1 = mid - sep / 2, y2 = mid + sep / 2, x0 = 16, x1 = w - 16;
    var sx0 = w / 2 - ppm / 2 - 20, sx1 = sx0 + ppm, f = F();
    // 1 m sections highlighted
    ctx.strokeStyle = 'rgba(255,194,14,.55)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    [y1, y2].forEach(function (y) { ctx.beginPath(); ctx.moveTo(sx0, y); ctx.lineTo(sx1, y); ctx.stroke(); });
    // wires and moving charges (conventional current to the right)
    [y1, y2].forEach(function (y) {
      ctx.strokeStyle = C.pos; ctx.lineWidth = 3.5; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      if (I > 0) { ctx.fillStyle = '#fff'; for (var x = x0 + (phase % 28); x < x1; x += 28) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill(); } }
      LAB.arrow(ctx, x1 - 40, y - 12, 26, 0, C.pos, 2.4);
    });
    LAB.label(ctx, 'I = ' + I.toFixed(2) + ' A', x1 - 46, y1 - 13, { size: 12, weight: 700, color: C.pos, align: 'right' });
    LAB.label(ctx, 'I = ' + I.toFixed(2) + ' A', x1 - 46, y2 - 13, { size: 12, weight: 700, color: C.pos, align: 'right' });
    // 1 m bracket above the top wire
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.5; var by = y1 - 22;
    ctx.beginPath(); ctx.moveTo(sx0, by + 6); ctx.lineTo(sx0, by); ctx.lineTo(sx1, by); ctx.lineTo(sx1, by + 6); ctx.stroke();
    LAB.label(ctx, '1 m of wire', (sx0 + sx1) / 2, by - 10, { size: 12, weight: 700, color: C.oxford });
    // separation
    var dx = w - 30;
    ctx.beginPath(); ctx.moveTo(dx, y1 + 8); ctx.lineTo(dx, y2 - 8); ctx.stroke();
    LAB.arrow(ctx, dx, y1 + 20, 0, -12, C.oxford, 1.5); LAB.arrow(ctx, dx, y2 - 20, 0, 12, C.oxford, 1.5);
    LAB.pill(ctx, 'd = ' + d + ' m', dx, mid, { bg: '#fff', color: C.oxford, size: 12, align: 'right' });
    // attraction on each metre
    if (f > 0) {
      var fl = Math.min(0.4 * sep, 30 * s * Math.min(4, f / 2e-7)) + 4;
      [0.2, 0.5, 0.8].forEach(function (k) {
        var x = sx0 + (sx1 - sx0) * k;
        LAB.arrow(ctx, x, y1 + 8, 0, fl, C.oxford, 3);
        LAB.arrow(ctx, x, y2 - 8, 0, -fl, C.oxford, 3);
      });
    }
    LAB.pill(ctx, 'F = ' + (f ? LAB.sci(f, 2, false) : '0') + ' N per metre', (sx0 + sx1) / 2, mid, { size: 12.5, bg: hit() ? '#117a4f' : C.oxford });
    LAB.label(ctx, 'white dots: charge flowing (conventional current)', w / 2, h - 16, { size: 10.5 });
  }

  LAB.register('ampere', {
    init: function () {
      st = LAB.canvas(LAB.$('c-ampere'), function (x) { st = x; });
      LAB.range('p-I', function (v) { return v.toFixed(2) + ' A'; }, function (v) { I = v; update(); });
      LAB.seg('p-d', function (v) { d = +v; update(); });
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
