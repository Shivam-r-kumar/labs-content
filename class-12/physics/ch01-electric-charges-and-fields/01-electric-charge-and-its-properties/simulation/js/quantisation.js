/* Activity 4: quantisation (q = ne) and additivity of charge. */
(function () {
  var C = LAB.COLORS;
  var st, np = 4, ne = 4, t = 0, adds = [3, -5, 1], MAXP = 14;
  var pulse = 0;

  function sci(v, digits) {
    if (v === 0) return '0';
    var exp = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, exp);
    if (Math.abs(m) >= 9.995) { m /= 10; exp++; }
    var mm = Math.abs(m).toFixed(digits === undefined ? 2 : digits).replace(/\.?0+$/, '');
    return (v < 0 ? '−' : '') + mm + ' × 10<sup>' + (exp < 0 ? '−' + -exp : exp) + '</sup>';
  }

  function update() {
    var n = np - ne;
    LAB.$('q-np').textContent = np; LAB.$('q-ne').textContent = ne;
    LAB.$('q-formula').innerHTML =
      'q = (n<sub>p</sub> − n<sub>e</sub>) e<br>= (' + np + ' − ' + ne + ') × 1.6 × 10<sup>−19</sup> C<br>= <b class="' + LAB.signClass(n) + '">' +
      (n === 0 ? '0' : LAB.fmtE(n) + ' = ' + LAB.fmtC(n * 1.6e-19, 1)) + '</b>';

    var tv = parseFloat(LAB.$('q-target').value), s = LAB.$('q-status');
    var tLabel = LAB.$('q-target').selectedOptions[0].textContent;
    if (Math.abs(tv - Math.round(tv)) > 1e-9) {
      s.className = 'status bad';
      s.innerHTML = '<b>' + tLabel + ' can never be made.</b> Divide it by e: ' + tLabel.replace(' C', '') + ' ÷ 1.6 × 10⁻¹⁹ = ' + tv +
        ', which is not a whole number. Every charge is a whole-number multiple of e (q = ne). This is the <b>quantisation of charge</b>.';
    } else if (n === tv) {
      s.className = 'status ok';
      s.innerHTML = '<b>Matched!</b> ' + tLabel + ' = ' + LAB.fmtE(tv) + ', so n<sub>p</sub> − n<sub>e</sub> = ' + tv + '. Many different combinations give the same charge; only the difference matters.';
    } else {
      s.className = 'status';
      s.innerHTML = 'You need n<sub>p</sub> − n<sub>e</sub> = <b>' + tv + '</b> (' + tLabel + ' ÷ e). Right now it is <b>' + n + '</b>.';
    }

    adds.forEach(function (v, i) { var el = LAB.$('a' + i); el.textContent = LAB.fmtE(v); el.className = LAB.signClass(v); });
    var sum = adds[0] + adds[1] + adds[2];
    LAB.$('a-formula').innerHTML = 'q = q₁ + q₂ + q₃<br>= ' + adds.map(function (v) { return '(' + LAB.fmtE(v) + ')'; }).join(' + ') +
      '<br>= <b class="' + LAB.signClass(sum) + '">' + LAB.fmtE(sum) + (sum ? ' = ' + LAB.fmtC(sum * 1.6e-19, 1) : '') + '</b>';

    var uc = parseFloat(LAB.$('q-uc').value);
    var out = LAB.$('q-count');
    if (!(uc > 0)) out.innerHTML = 'Enter a positive charge.';
    else {
      var count = (uc * 1e-6) / 1.6e-19;
      out.innerHTML = 'n = q / e = ' + sci(uc * 1e-6, 3) + ' C ÷ 1.6 × 10<sup>−19</sup> C<br>≈ <b>' + sci(count) + '</b> electrons' +
        '<p class="sub">With this many electrons, adding or removing one makes no measurable difference. That is why charge seems continuous in everyday life, even though it is quantised.</p>';
    }
  }

  function frame(dt) {
    t += dt; pulse = Math.max(0, pulse - dt * 2);
    var ctx = st.ctx, w = st.w, h = st.h;
    ctx.clearRect(0, 0, w, h);
    var R = Math.min(Math.min(w, h) * 0.34, 170), cx = w / 2, cy = Math.min(h * 0.46, R + 80);
    var n = np - ne;
    // body
    ctx.save();
    var bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
    bg.addColorStop(0, n > 0 ? 'rgba(220,20,60,.22)' : n < 0 ? 'rgba(31,116,214,.14)' : 'rgba(0,33,71,.04)');
    bg.addColorStop(1, 'rgba(0,33,71,.01)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = n > 0 ? C.pos : n < 0 ? C.neg : 'rgba(0,33,71,.3)'; ctx.lineWidth = 2 + pulse * 4; ctx.stroke();
    ctx.restore();
    // orbits
    var orbits = [R * 0.55, R * 0.82];
    ctx.save(); ctx.strokeStyle = 'rgba(0,33,71,.2)'; ctx.setLineDash([3, 6]);
    orbits.forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
    ctx.restore();
    // protons: sunflower cluster in the middle
    for (var i = 0; i < np; i++) {
      var a = i * 2.39996, r = 9 * Math.sqrt(i + 0.5);
      LAB.charge(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 8);
    }
    // electrons on two shells
    var inner = Math.min(ne, 5), outer = ne - inner;
    for (var j = 0; j < inner; j++) {
      var a1 = t * 0.9 + (j / inner) * Math.PI * 2;
      LAB.charge(ctx, cx + Math.cos(a1) * orbits[0], cy + Math.sin(a1) * orbits[0], -1, 8);
    }
    for (var k = 0; k < outer; k++) {
      var a2 = -t * 0.6 + (k / outer) * Math.PI * 2;
      LAB.charge(ctx, cx + Math.cos(a2) * orbits[1], cy + Math.sin(a2) * orbits[1], -1, 8);
    }
    var txt = n === 0 ? 'Neutral body' : (n > 0 ? 'Positively charged: ' : 'Negatively charged: ') + LAB.fmtE(n);
    LAB.label(ctx, txt, cx, cy + R + 26, { color: n > 0 ? C.pos : n < 0 ? C.neg : C.text, size: 16, weight: 700 });
    if (w < 520) { // narrow screens: two lines so the sentence fits
      LAB.label(ctx, 'Charge can only change in steps of e.', cx, cy + R + 50, { size: 12.5 });
      LAB.label(ctx, 'You can\'t add half an electron.', cx, cy + R + 68, { size: 12.5 });
    } else LAB.label(ctx, 'Charge can only change in steps of e. You can\'t add half an electron.', cx, cy + R + 50, { size: 12.5 });
  }

  LAB.register('quant', {
    init: function () {
      st = LAB.canvas(LAB.$('c-quant'), function (s) { st = s; });
      document.querySelectorAll('#act-quant [data-q]').forEach(function (b) {
        b.addEventListener('click', function () {
          var d = +b.dataset.d;
          if (b.dataset.q === 'p') np = LAB.clamp(np + d, 0, MAXP); else ne = LAB.clamp(ne + d, 0, MAXP);
          pulse = 1; update();
        });
      });
      document.querySelectorAll('#act-quant [data-a]').forEach(function (b) {
        b.addEventListener('click', function () { var i = +b.dataset.a; adds[i] = LAB.clamp(adds[i] + +b.dataset.d, -9, 9); update(); });
      });
      LAB.$('q-target').addEventListener('change', update);
      LAB.$('q-uc').addEventListener('input', update);
      update();
    },
    frame: function (dt) { if (st.w) frame(dt); },
    show: function () { st.resize(); },
  });
})();
