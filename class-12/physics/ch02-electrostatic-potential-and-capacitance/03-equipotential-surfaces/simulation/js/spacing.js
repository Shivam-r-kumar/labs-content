/* Activity 3: equipotentials drawn at equal steps ΔV. Their spacing Δr gives the field: E ≈ ΔV/Δr. */
(function () {
  var C = LAB.COLORS;
  var KQ = LAB.K * 2e-6, EU = 5e5, GAP = 0.2;  // point charge Q = 2 μC; uniform field 500 kV/m across 20 cm
  var st, s = 1, kind = 'point', dV = 30e3, probe = { x: 0.07, y: -0.03 }, cx = 0, cy = 0, ppm = 1, box = {}, drag = false;

  function kvm(v) { return LAB.sci(v, 3, true) + ' N/C'; }
  function toPx(p) { return { x: cx + p.x * ppm, y: cy + p.y * ppm }; }

  /** Neighbouring equipotentials around the probe: radii (point) or x positions (uniform). */
  function bracket() {
    if (kind === 'point') {
      var r = Math.max(0.025, Math.hypot(probe.x, probe.y)), v = KQ / r;
      var lo = Math.floor(v / dV) * dV, hi = lo + dV;
      if (lo <= 0) lo = dV * 0.5; // far out: use half a step so the outer ring exists
      var r1 = KQ / hi, r2 = KQ / lo;
      return { a: r1, b: r2, d: r2 - r1, est: (hi - lo) / (r2 - r1), exact: KQ / (r * r), r: r };
    }
    var step = dV / EU, x = LAB.clamp(probe.x, 0, GAP), i = Math.floor(x / step);
    return { a: i * step, b: (i + 1) * step, d: step, est: dV / step, exact: EU };
  }

  function update() {
    var b = bracket();
    LAB.$('sp-dr').textContent = (b.d * 100).toFixed(1) + ' cm';
    LAB.$('sp-est').innerHTML = kvm(b.est);
    LAB.$('sp-E').innerHTML = kvm(b.exact);
    LAB.$('sp-explain').innerHTML = kind === 'point'
      ? 'Each yellow circle is ' + dV / 1e3 + ' kV lower than the one inside it. Near the charge the circles are <b>crowded</b>, so V changes quickly with distance and the field is <b>strong</b>. Far out they spread apart and the field is weak. The field is the rate of change of potential: <b>E = −dV/dr</b>, so E ≈ ΔV/Δr. The minus sign means E points towards <b>lower</b> potential, here outwards.' +
        (b.r && b.d > 0.03 ? ' Between widely spaced circles the estimate is rougher, because E changes across the gap. Smaller steps ΔV give a better estimate.' : '')
      : 'In a uniform field the equipotentials are <b>equally spaced</b> planes, so ΔV/Δd is the same everywhere: the field strength is constant. The field points from the + plate (high V) to the − plate (low V), at right angles to the equipotentials.';
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var b = bracket();
    if (kind === 'point') {
      cx = w / 2; cy = h / 2 + 10; ppm = Math.min(w - 20, h - 60) / 2 / 0.2;
      for (var n = 1; n < 2000; n++) {
        var r = KQ / (n * dV); if (r < 0.022) break; if (r * ppm > Math.hypot(w, h)) continue;
        var on = Math.abs(r - b.a) < 1e-6 || Math.abs(r - b.b) < 1e-6;
        if (!on && (r - KQ / ((n + 1) * dV)) * ppm < 4) continue; // too close to the next ring: skip so they do not merge into a blob
        ctx.strokeStyle = on ? C.pos : C.yellow; ctx.lineWidth = on ? 3 : 2;
        ctx.beginPath(); ctx.arc(cx, cy, r * ppm, 0, Math.PI * 2); ctx.stroke();
      }
      LAB.chargeBall(ctx, cx, cy, 1, 15, '+');
      var p = toPx(probe), ang = Math.atan2(probe.y, probe.x);
      var a1 = { x: cx + Math.cos(ang) * b.a * ppm, y: cy + Math.sin(ang) * b.a * ppm }, a2 = { x: cx + Math.cos(ang) * b.b * ppm, y: cy + Math.sin(ang) * b.b * ppm };
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke();
      LAB.arrow(ctx, p.x + Math.cos(ang) * 14, p.y + Math.sin(ang) * 14, Math.cos(ang) * LAB.clamp(b.exact / 4e5 * 30, 12, 80) * s, Math.sin(ang) * LAB.clamp(b.exact / 4e5 * 30, 12, 80) * s, C.oxford, 3);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      LAB.pill(ctx, 'Δr = ' + (b.d * 100).toFixed(1) + ' cm', LAB.clamp(p.x, 60, w - 60), p.y - 24 < 50 ? p.y + 26 : p.y - 24, { size: 11.5 });
    } else {
      box.x0 = Math.max(30, w * 0.1); box.x1 = w - Math.max(30, w * 0.1); box.top = 78; box.bot = h - 40;
      ppm = (box.x1 - box.x0) / GAP; cx = box.x0; cy = (box.top + box.bot) / 2;
      ctx.fillStyle = C.pos; LAB.roundRect(ctx, box.x0 - 12, box.top, 10, box.bot - box.top, 4); ctx.fill();
      ctx.fillStyle = C.neg; LAB.roundRect(ctx, box.x1 + 2, box.top, 10, box.bot - box.top, 4); ctx.fill();
      for (var y = box.top + 24; y < box.bot - 10; y += Math.max(40, (box.bot - box.top) / 7)) LAB.arrow(ctx, box.x0 + 4, y, box.x1 - box.x0 - 10, 0, 'rgba(0,33,71,.25)', 1.4);
      var step = dV / EU;
      for (var x = step; x < GAP - 1e-9; x += step) {
        var on2 = Math.abs(x - b.a) < 1e-9 || Math.abs(x - b.b) < 1e-9, X = box.x0 + x * ppm;
        ctx.strokeStyle = on2 ? C.pos : C.yellow; ctx.lineWidth = on2 ? 3 : 2.4; ctx.beginPath(); ctx.moveTo(X, box.top + 4); ctx.lineTo(X, box.bot - 4); ctx.stroke();
      }
      LAB.label(ctx, (EU * GAP / 1e3) + ' kV', box.x0 - 7, box.top - 10, { size: 11, color: C.pos, weight: 700 });
      LAB.label(ctx, '0 V', box.x1 + 7, box.top - 10, { size: 11, color: C.neg, weight: 700 });
      var pp = { x: box.x0 + LAB.clamp(probe.x, 0, GAP) * ppm, y: LAB.clamp(cy + probe.y * ppm, box.top + 12, box.bot - 12) };
      ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(box.x0 + b.a * ppm, pp.y); ctx.lineTo(box.x0 + b.b * ppm, pp.y); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(pp.x, pp.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      LAB.pill(ctx, 'Δd = ' + (b.d * 100).toFixed(1) + ' cm', LAB.clamp(pp.x, 60, w - 60), pp.y - 24, { size: 11.5 });
      LAB.label(ctx, 'E = 500 kV/m · lines every ' + dV / 1e3 + ' kV', w / 2, h - 16, { size: 11 });
    }
  }

  function probePx() { return kind === 'point' ? toPx(probe) : { x: box.x0 + LAB.clamp(probe.x, 0, GAP) * ppm, y: LAB.clamp(cy + probe.y * ppm, box.top + 12, box.bot - 12) }; }

  LAB.register('spacing', {
    init: function () {
      var canvas = LAB.$('c-spacing');
      st = LAB.canvas(canvas, function (x) { st = x; });
      LAB.drag(canvas, {
        hover: function (p) { var t = probePx(); return Math.hypot(p.x - t.x, p.y - t.y) < 20; },
        down: function (p) { var t = probePx(); if (Math.hypot(p.x - t.x, p.y - t.y) > 22) return false; drag = true; },
        move: function (p) {
          var m = { x: (LAB.clamp(p.x, 10, st.w - 10) - cx) / ppm, y: (LAB.clamp(p.y, 40, st.h - 10) - cy) / ppm };
          if (kind === 'point') { var r = Math.hypot(m.x, m.y); if (r < 0.03) { m.x *= 0.03 / (r || 1); m.y *= 0.03 / (r || 1); } }
          else m.x = LAB.clamp(m.x, 0.002, GAP - 0.002);
          probe = m; update();
        },
        up: function () { drag = false; },
      });
      LAB.seg('sp-kind', function (v) { kind = v; probe = v === 'point' ? { x: 0.07, y: -0.03 } : { x: 0.07, y: 0 }; update(); });
      LAB.range('sp-dV', function (v) { return v + ' kV'; }, function (v) { dV = v * 1e3; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
