/* Magnetic field helpers for this lab (not part of the kit).
   A bar magnet or a solenoid is modelled as a row of coaxial circular current loops (rings): a bar
   magnet behaves exactly like a solenoid whose turns carry its surface (Amperian) current. The field
   of one ring comes from the exact elliptic-integral formula, so the lines are right both outside
   and inside the magnet. All positions are in canvas pixels; MAG.B returns "ring units" which the
   caller converts to tesla with MAG.tesla(units, pxPerMetre). */
(function () {
  var MAG = (window.MAG = {});

  /** Complete elliptic integrals K(m) and E(m), m = k², by the arithmetic-geometric mean. */
  function ellipKE(m) {
    var a = 1, b = Math.sqrt(1 - m), c, sum = 0.5 * m, p = 1;
    for (var i = 0; i < 14; i++) {
      var an = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = an;
      sum += p * c * c; p *= 2;
      if (Math.abs(c) < 1e-14) break;
    }
    var K = Math.PI / (2 * a);
    return [K, K * (1 - sum)];
  }
  MAG.ellipKE = ellipKE;

  /** Field of one ring of radius a at axial distance z and radial distance r ≥ 0, in units of μ0I/2π.
      Returns [Bz, Br]. eps2 softens the field right on the wire. */
  MAG.ring = function (a, z, r, eps2) {
    // very close to the wire, use the field at distance eps from it (keeps lines finite and the
    // formula exact everywhere else, including near the axis)
    var dr = r - a, dd = dr * dr + z * z;
    if (eps2 && dd < eps2) {
      if (dd === 0) { dr = Math.sqrt(eps2); } else { var k = Math.sqrt(eps2 / dd); dr *= k; z *= k; }
      r = a + dr;
    }
    var s = (a + r) * (a + r) + z * z, d = (a - r) * (a - r) + z * z;
    var m = 4 * a * r / s; if (m > 0.9999999) m = 0.9999999;
    var ke = ellipKE(m), K = ke[0], E = ke[1], sq = Math.sqrt(s);
    var bz = (K + (a * a - r * r - z * z) / d * E) / sq;
    var br = r < 1e-6 * a ? 0 : z / (r * sq) * (-K + (a * a + r * r + z * z) / d * E);
    return [bz, br];
  };

  /** Source: { x, y, ang (direction of m), len, rad, n (rings), I (current per ring, A) }. */
  MAG.B = function (srcs, x, y) {
    var bx = 0, by = 0;
    for (var k = 0; k < srcs.length; k++) {
      var s = srcs[k]; if (!s.I) continue;
      var ux = Math.cos(s.ang), uy = Math.sin(s.ang), dx = x - s.x, dy = y - s.y;
      var zc = dx * ux + dy * uy, rho = -dx * uy + dy * ux, r = Math.abs(rho), sg = rho < 0 ? -1 : 1;
      var eps2 = Math.pow(s.soft || s.rad * 0.12, 2), bz = 0, br = 0;
      for (var i = 0; i < s.n; i++) {
        var zi = s.n === 1 ? 0 : -s.len / 2 + s.len * (i + 0.5) / s.n;
        var f = MAG.ring(s.rad, zc - zi, r, eps2);
        bz += f[0]; br += f[1];
      }
      bz *= s.I; br *= s.I * sg;
      bx += bz * ux - br * uy; by += bz * uy + br * ux;
    }
    return { x: bx, y: by, mag: Math.hypot(bx, by) };
  };
  /** Ring units (computed with lengths in px) → tesla. */
  MAG.tesla = function (units, pxPerM) { return 2e-7 * units * pxPerM; };
  /** Magnetic moment of a source in A m² (pxPerM converts its radius). */
  MAG.moment = function (s, pxPerM) { var R = s.rad / pxPerM; return s.n * s.I * Math.PI * R * R; };
  /** Current per ring that gives a source the moment m (A m²). */
  MAG.currentFor = function (s, m, pxPerM) { var R = s.rad / pxPerM; return m / (s.n * Math.PI * R * R); };

  MAG.inside = function (s, x, y, pad) {
    pad = pad || 0;
    var ux = Math.cos(s.ang), uy = Math.sin(s.ang), dx = x - s.x, dy = y - s.y;
    return Math.abs(dx * ux + dy * uy) <= s.len / 2 + pad && Math.abs(-dx * uy + dy * ux) <= s.rad + pad;
  };

  /** Traces one field line from (x, y) along (dir = 1) or against (dir = −1) the field Bf(x, y). */
  MAG.trace = function (Bf, x, y, dir, o) {
    var step = o.step || 4, max = o.max || 700, m = o.margin === undefined ? 40 : o.margin;
    var pts = [[x, y]], x0 = x, y0 = y, closed = false, far = false, px = 0, py = 0;
    for (var i = 0; i < max; i++) {
      var b1 = Bf(x, y); if (!b1.mag) break;
      var mx = x + dir * b1.x / b1.mag * step / 2, my = y + dir * b1.y / b1.mag * step / 2;
      var b2 = Bf(mx, my); if (!b2.mag) break;
      var ux = dir * b2.x / b2.mag, uy = dir * b2.y / b2.mag;
      // the field turned back on itself: the line has run into a neutral point, so it ends here
      if (i && ux * px + uy * py < 0) break;
      px = ux; py = uy;
      x += ux * step; y += uy * step;
      pts.push([x, y]);
      var d0 = Math.hypot(x - x0, y - y0);
      if (d0 > step * 6) far = true;
      if (far && d0 < step * 1.2) { pts.push([x0, y0]); closed = true; break; }
      if (x < (o.x0 || 0) - m || y < (o.y0 || 0) - m || x > o.w + m || y > o.h + m) break;
      if (o.stop && o.stop(x, y)) break;
    }
    return { pts: pts, closed: closed };
  };

  /** Field lines seeded across the middle of each source (n seeds), traced both ways. */
  MAG.lines = function (Bf, srcs, o) {
    var out = [];
    srcs.forEach(function (s) {
      if (s.noSeed || !s.I) return;
      var n = o.seeds || 7, spread = o.spread || 0.8, gap = n > 1 ? 2 * spread * s.rad / (n - 1) * 0.45 : 0;
      for (var i = 0; i < n; i++) {
        var rho = n === 1 ? 0 : (-spread + 2 * spread * i / (n - 1)) * s.rad;
        var sx = s.x - Math.sin(s.ang) * rho, sy = s.y + Math.cos(s.ang) * rho;
        // skip a seed that a line from another source already passes through
        if (gap && out.some(function (L) { return L.src !== s && L.pts.some(function (q) { return Math.abs(q[0] - sx) < gap && Math.abs(q[1] - sy) < gap; }); })) continue;
        var f = MAG.trace(Bf, sx, sy, 1, o);
        if (f.closed) { out.push({ pts: f.pts, closed: true, src: s }); continue; }
        var b = MAG.trace(Bf, sx, sy, -1, o);
        out.push({ pts: b.pts.slice(1).reverse().concat(f.pts), closed: false, src: s });
      }
    });
    return out;
  };

  function head(ctx, x, y, ang, hs) {
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * hs, y + Math.sin(ang) * hs);
    ctx.lineTo(x + Math.cos(ang + 2.5) * hs, y + Math.sin(ang + 2.5) * hs);
    ctx.lineTo(x + Math.cos(ang - 2.5) * hs, y + Math.sin(ang - 2.5) * hs);
    ctx.closePath(); ctx.fill();
  }
  MAG.head = head;

  /** Draws traced lines with arrowheads every `every` px of length (pointing along B). */
  MAG.drawLines = function (ctx, lines, o) {
    o = o || {};
    var every = o.every || 150, hs = o.head || 5.5;
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = o.color || 'rgba(0,33,71,.55)';
    ctx.lineWidth = o.width || 1.5; ctx.lineJoin = 'round';
    lines.forEach(function (L) {
      var p = L.pts; if (p.length < 2) return;
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
      for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
      ctx.stroke();
      var acc = o.offset || every * 0.5;
      for (var j = 1; j < p.length; j++) {
        var seg = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
        acc -= seg;
        if (acc <= 0) {
          acc += every;
          var x = p[j][0], y = p[j][1];
          if (o.skip && o.skip(x, y)) continue;
          if (x > 4 && y > 4 && x < (o.w || 1e9) - 4 && y < (o.h || 1e9) - 4) head(ctx, x, y, Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]), hs);
        }
      }
    });
    ctx.restore();
  };

  /** Adds cumulative lengths to a line so beads can run along it. */
  MAG.prep = function (L) {
    var c = [0];
    for (var i = 1; i < L.pts.length; i++) c.push(c[i - 1] + Math.hypot(L.pts[i][0] - L.pts[i - 1][0], L.pts[i][1] - L.pts[i - 1][1]));
    L.cum = c; L.total = c[c.length - 1];
    return L;
  };
  MAG.pointAt = function (L, s) {
    var c = L.cum, lo = 0, hi = c.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (c[mid] < s) lo = mid; else hi = mid; }
    var f = (s - c[lo]) / ((c[hi] - c[lo]) || 1), a = L.pts[lo], b = L.pts[hi];
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };

  /** Bar magnet: N half (crimson) towards the direction of m, S half (blue). */
  MAG.drawMagnet = function (ctx, s, o) {
    o = o || {};
    var C = LAB.COLORS, L = s.len, H = s.rad * 2;
    ctx.save();
    ctx.translate(s.x, s.y); ctx.rotate(s.ang);
    ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = o.alpha < 1 ? 0 : 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = C.neg; LAB.roundRect(ctx, -L / 2, -H / 2, L / 2, H, 5); ctx.fill();
    ctx.fillStyle = C.pos; LAB.roundRect(ctx, 0, -H / 2, L / 2, H, 5); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = C.neg; ctx.fillRect(-6, -H / 2, 6, H);
    ctx.fillStyle = C.pos; ctx.fillRect(0, -H / 2, 6, H);
    // soft highlight along the top
    var g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
    ctx.fillStyle = g; LAB.roundRect(ctx, -L / 2, -H / 2, L, H, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1; LAB.roundRect(ctx, -L / 2, -H / 2, L, H, 5); ctx.stroke();
    ctx.restore();
    if (o.labels !== false && H > 12) {
      var fs = Math.max(8, Math.min(16, H * 0.5, L * 0.3)), ux = Math.cos(s.ang), uy = Math.sin(s.ang), d = L / 2 - Math.min(L * 0.17, 16);
      LAB.label(ctx, 'N', s.x + ux * d, s.y + uy * d + 1, { size: fs, weight: 800, color: '#fff' });
      LAB.label(ctx, 'S', s.x - ux * d, s.y - uy * d + 1, { size: fs, weight: 800, color: '#fff' });
    }
  };

  /** Plotting compass: the north end of the needle (crimson) points along B. */
  MAG.compass = function (ctx, x, y, r, ang, o) {
    o = o || {};
    var C = LAB.COLORS;
    ctx.save();
    ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = o.ring || C.oxford; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,33,71,.25)'; ctx.lineWidth = 1;
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.stroke(); }
    ctx.translate(x, y); ctx.rotate(ang);
    var L = r * 0.78, wd = Math.max(3, r * 0.2);
    ctx.fillStyle = C.pos; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -wd); ctx.lineTo(0, wd); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.neg; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, -wd); ctx.lineTo(0, wd); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, Math.max(2, r * 0.1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /** Solenoid seen from the side: s = { x, y, ang (axis), len, rad }, o = { turns, I (sign gives the
      current direction: I > 0 makes the +axis end N), phase (moves the current arrows) }. */
  MAG.drawSolenoid = function (ctx, s, o) {
    o = o || {};
    var C = LAB.COLORS, n = o.turns || 12, L = s.len, R = s.rad, sp = L / n, rx = Math.min(sp * 0.42, R * 0.32), dir = (o.I || 1) > 0 ? 1 : -1;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang);
    if (o.core) { ctx.fillStyle = 'rgba(120,132,150,.25)'; LAB.roundRect(ctx, -L / 2 - 4, -R * 0.82, L + 8, R * 1.64, 4); ctx.fill(); }
    ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) { // back halves
      var u = -L / 2 + sp * (i + 0.5);
      ctx.strokeStyle = 'rgba(176,106,40,.45)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(u, 0, rx, R, 0, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    }
    for (i = 0; i < n; i++) { // front halves, joined to the next turn like a helix
      u = -L / 2 + sp * (i + 0.5);
      ctx.strokeStyle = '#b06a28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(u, 0, rx, R, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    }
    // current arrows on the front of every other turn: down the front when the +axis end is N
    var ph = ((o.phase || 0) % 1 + 1) % 1;
    for (i = 0; i < n; i += 2) {
      u = -L / 2 + sp * (i + 0.5);
      var t = (ph * dir + (dir > 0 ? 0 : 1)) % 1, a = -Math.PI / 2 + Math.PI * (0.2 + 0.6 * ((t + i * 0.13) % 1));
      var x = u + rx * Math.cos(a), y = R * Math.sin(a), tx = -rx * Math.sin(a) * dir, ty = R * Math.cos(a) * dir, tl = Math.hypot(tx, ty) || 1;
      ctx.fillStyle = C.pos; MAG.head(ctx, x, y, Math.atan2(ty / tl, tx / tl), 5.5);
    }
    ctx.restore();
  };

  /** Simple repeatable random numbers (so filings do not jump about on every redraw). */
  MAG.rand = function (seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

  /** Iron filings: short segments along B, more of them (and darker) where B is strong. */
  MAG.filings = function (Bf, w, h, count, o) {
    o = o || {};
    var rnd = MAG.rand(o.seed || 7), out = [], tries = 0, bref = o.bref || 1;
    while (out.length < count && tries < count * 14) {
      tries++;
      var x = rnd() * w, y = rnd() * h;
      if (o.inside && o.inside(x, y)) continue;
      var b = Bf(x, y), rel = b.mag / bref;
      if (rnd() > Math.min(1, 0.04 + 0.9 * Math.pow(rel, 0.7))) continue;
      out.push({ x: x, y: y, a: Math.atan2(b.y, b.x), k: Math.min(1, 0.35 + 0.65 * Math.pow(rel, 0.4)), l: 0.7 + rnd() * 0.6 });
    }
    return out;
  };
  MAG.drawFilings = function (ctx, f, len, t) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 1.6;
    f.forEach(function (p) {
      var a = p.a + (t === undefined ? 0 : (1 - t) * (p.l - 1) * 6), L = len * p.l;
      ctx.strokeStyle = 'rgba(40,48,60,' + (0.3 + 0.55 * p.k).toFixed(2) + ')';
      ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * L / 2, p.y - Math.sin(a) * L / 2); ctx.lineTo(p.x + Math.cos(a) * L / 2, p.y + Math.sin(a) * L / 2); ctx.stroke();
    });
    ctx.restore();
  };

  /** "12.3 μT", "1.25 mT" */
  MAG.fmtT = function (T) {
    var a = Math.abs(T);
    if (a === 0) return '0 T';
    if (a >= 0.1) return (+T.toPrecision(3)) + ' T';
    if (a >= 1e-4) return (+(T * 1e3).toPrecision(3)) + ' mT';
    if (a >= 1e-7) return (+(T * 1e6).toPrecision(3)) + ' μT';
    return (+(T * 1e9).toPrecision(3)) + ' nT';
  };
})();
