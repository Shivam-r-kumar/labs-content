/* Activity 3: electrostatic shielding. A hollow conducting cylinder (radius a) in a uniform field E₀.
   Exact 2D result outside: E_r = E₀(1 + a²/r²)cosθ, E_θ = −E₀(1 − a²/r²)sinθ; inside the cavity E = 0.
   Induced surface charge σ = 2ε₀E₀cosθ; at the surface the field is normal to it. */
(function () {
  var C = LAB.COLORS;
  var st, s = 1, E0 = 500, cage = true, probe = { u: 0.02, v: 0.04 }, drag = false;
  var cx, cy, a;

  function field(x, y) {
    var dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
    if (!cage) return { x: 1, y: 0 };
    if (r < a) return { x: 0, y: 0 };
    var c = dx / r, sn = dy / r, k = a * a / (r * r);
    var er = (1 + k) * c, et = -(1 - k) * sn;
    return { x: er * c - et * sn, y: er * sn + et * c };   // relative to E₀
  }
  function probePx() { return { x: cx + probe.u * a * 3, y: cy + probe.v * a * 3 }; }

  function update() {
    var p = probePx(), f = field(p.x, p.y), E = E0 * Math.hypot(f.x, f.y), r = Math.hypot(p.x - cx, p.y - cy);
    var inside = cage && r < a;
    LAB.$('h-where').textContent = !cage ? 'no cage' : inside ? 'inside the cage' : r < a + 12 ? 'at the metal' : 'outside the cage';
    LAB.$('h-Ep').textContent = Math.round(E) + ' N/C';
    LAB.$('h-Ep').className = inside ? 'ok' : '';
    LAB.$('h-formula').innerHTML = cage ? '<span class="eq">E<sub>cavity</sub> = 0</span>, whatever E₀ is.<br>Just outside the surface: <span class="eq">E = σ/ε₀</span>, normal to the metal, up to 2E₀ = <b>' + 2 * E0 + ' N/C</b> at the front and back.' : '<span class="eq">E = E₀</span> = ' + E0 + ' N/C everywhere: nothing disturbs the field.';
    var t;
    if (!cage) t = 'Without the cage the field is the same everywhere, so the probe measures E₀ wherever you put it. Now put the cage back.';
    else if (inside) t = 'Inside the hollow cage the field is <b>exactly zero</b>, even though there is a strong field outside. The free charges on the metal rearrange so that their field cancels E₀ everywhere inside. This is <b>electrostatic shielding</b>: it is why sensitive instruments are kept in metal boxes and why a car is a safe place during a thunderstorm.';
    else t = 'Outside, the field lines bend so that they meet the metal at <b>right angles</b>: a conductor\'s surface is an equipotential, so the field can have no component along it. Charge collects where lines end (−) and start (+). Drag the probe <b>inside</b> the cage.';
    LAB.$('h-explain').innerHTML = t;
  }

  function trace(x, y, w, h) {
    var pts = [[x, y]], step = 4;
    for (var i = 0; i < 700; i++) {
      var f = field(x, y), m = Math.hypot(f.x, f.y);
      if (m < 1e-6) break;
      x += f.x / m * step; y += f.y / m * step; pts.push([x, y]);
      if (x > cx || y < -20 || y > h + 20) break;
      if (cage && Math.hypot(x - cx, y - cy) < a) break;
    }
    return pts;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    cx = w / 2; cy = h / 2 + 8; a = Math.min(w, h) * 0.2;
    // field lines: trace the left half, mirror for the right half (the pattern is symmetric)
    var gap = Math.max(18, 26 * s);
    ctx.strokeStyle = 'rgba(0,33,71,.5)'; ctx.fillStyle = 'rgba(0,33,71,.5)'; ctx.lineWidth = 1.5;
    for (var y0 = cy % gap; y0 < h; y0 += gap) {
      var line = trace(0, y0, w, h);
      [1, -1].forEach(function (side) {
        ctx.beginPath();
        line.forEach(function (pt, i) { var X = side > 0 ? pt[0] : 2 * cx - pt[0]; if (i) ctx.lineTo(X, pt[1]); else ctx.moveTo(X, pt[1]); });
        ctx.stroke();
      });
      // arrowhead on the left part, pointing along E
      var ai = Math.min(line.length - 2, 14);
      if (ai > 1) {
        var p0 = line[ai], p1 = line[ai + 1], ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        ctx.beginPath(); ctx.moveTo(p0[0] + Math.cos(ang) * 6, p0[1] + Math.sin(ang) * 6);
        ctx.lineTo(p0[0] + Math.cos(ang + 2.5) * 6, p0[1] + Math.sin(ang + 2.5) * 6);
        ctx.lineTo(p0[0] + Math.cos(ang - 2.5) * 6, p0[1] + Math.sin(ang - 2.5) * 6); ctx.fill();
      }
    }
    // the cage
    if (cage) {
      ctx.fillStyle = '#fbfcfe'; ctx.beginPath(); ctx.arc(cx, cy, a, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a94a6'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, a - 4, 0, Math.PI * 2); ctx.stroke();
      for (var i = 0; i < 24; i++) {
        var th = i / 24 * Math.PI * 2, c = Math.cos(th);
        if (Math.abs(c) < 0.2) continue;
        LAB.charge(ctx, cx + Math.cos(th) * (a + 9), cy + Math.sin(th) * (a + 9), c > 0 ? 1 : -1, 5 * Math.max(0.8, s), Math.min(1, Math.abs(c) + 0.2));
      }
      LAB.label(ctx, 'E = 0', cx, cy - a * 0.55, { size: 13, weight: 800, color: '#1b8a5a' });
    }
    // probe
    var p = probePx(), f = field(p.x, p.y), E = E0 * Math.hypot(f.x, f.y);
    ctx.save(); ctx.strokeStyle = C.oxford; ctx.lineWidth = 2.5; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - 15, p.y); ctx.lineTo(p.x + 15, p.y); ctx.moveTo(p.x, p.y - 15); ctx.lineTo(p.x, p.y + 15); ctx.stroke(); ctx.restore();
    LAB.pill(ctx, 'E = ' + Math.round(E) + ' N/C', p.x, p.y + 28, { bg: '#fff', color: C.oxford, size: 11.5 });
    LAB.pill(ctx, 'E₀ = ' + E0 + ' N/C →', w - 12, h - 20, { align: 'right', size: 12 });
  }

  function hit(pt) { var p = probePx(); return Math.hypot(pt.x - p.x, pt.y - p.y) < 22; }

  LAB.register('shield', {
    init: function () {
      var canvas = LAB.$('c-shield');
      st = LAB.canvas(canvas, function (x) { st = x; cx = x.w / 2; cy = x.h / 2 + 8; a = Math.min(x.w, x.h) * 0.2; });
      LAB.drag(canvas, {
        hover: hit,
        down: function (pt) { if (!hit(pt)) return false; drag = true; },
        move: function (pt) {
          probe.u = (LAB.clamp(pt.x, 14, st.w - 14) - cx) / (a * 3);
          probe.v = (LAB.clamp(pt.y, 14, st.h - 14) - cy) / (a * 3);
          update();
        },
        up: function () { drag = false; },
      });
      LAB.range('h-E', function (v) { return v + ' N/C'; }, function (v) { E0 = v; update(); });
      LAB.$('h-cage').addEventListener('change', function (e) { cage = e.target.checked; update(); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); update(); },
  });
})();
