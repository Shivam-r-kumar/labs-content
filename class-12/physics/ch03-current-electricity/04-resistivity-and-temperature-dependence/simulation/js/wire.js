/* Activity 1: R = ρL/A. A wire of chosen material, length and cross-section on an ohmmeter, plus a
   logarithmic resistivity scale from conductors (10⁻⁸ Ω m) to insulators (10¹⁶ Ω m).
   Resistivities at about 20 °C (glass and hard rubber vary a lot; typical values used). */
(function () {
  var C = LAB.COLORS;
  var MATS = {
    ag: { name: 'Silver', rho: 1.6e-8, cls: 'Conductor (metal)', col: ['#f4f6f9', '#c3cad4'] },
    cu: { name: 'Copper', rho: 1.7e-8, cls: 'Conductor (metal)', col: ['#f3c9a6', '#b8662c'] },
    al: { name: 'Aluminium', rho: 2.7e-8, cls: 'Conductor (metal)', col: ['#eef1f5', '#a9b4c2'] },
    nc: { name: 'Nichrome', rho: 1.0e-6, cls: 'Conductor (alloy)', col: ['#c9ced6', '#6d7480'] },
    c: { name: 'Carbon', rho: 3.5e-5, cls: 'Semiconductor', col: ['#7d838c', '#2f3338'] },
    ge: { name: 'Germanium', rho: 0.46, cls: 'Semiconductor', col: ['#d5dae3', '#7b8597'] },
    si: { name: 'Silicon', rho: 2300, cls: 'Semiconductor', col: ['#c8d2e2', '#5b6d89'] },
    gl: { name: 'Glass', rho: 1e12, cls: 'Insulator', col: ['#eef8fb', '#a9d3df'] },
    hr: { name: 'Hard rubber', rho: 1e15, cls: 'Insulator', col: ['#6b6b6b', '#1f1f1f'] },
  };
  var st, s = 1, mat = 'cu', L = 1, A = 1, setL = null, setA = null, last = null;

  function R() { return MATS[mat].rho * L / (A * 1e-6); }
  function fmtR(r) {
    if (r >= 1e9 || r < 0.01) return LAB.sci(r, 2, true) + ' Ω';
    if (r >= 1e6) return (+(r / 1e6).toPrecision(3)) + ' MΩ';
    if (r >= 1e3) return (+(r / 1e3).toPrecision(3)) + ' kΩ';
    return (+r.toPrecision(3)) + ' Ω';
  }
  function plain(html) { return html.replace(/<sup>(.*?)<\/sup>/g, function (m, e) { return e.split('').map(function (c) { return { '−': '⁻', '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[c] || c; }).join(''); }).replace(/ × /g, '×'); }

  function update() {
    var m = MATS[mat], r = R();
    LAB.$('w-rho').innerHTML = LAB.sci(m.rho, 2, true) + ' Ω m';
    LAB.$('w-class').textContent = m.cls;
    LAB.$('w-2L').disabled = L * 2 > 10; LAB.$('w-2A').disabled = A * 2 > 10;
    LAB.$('w-R').innerHTML = fmtR(r);
    LAB.$('w-formula').innerHTML = '<span class="eq">R = ρL/A</span><br>= ' + LAB.sci(m.rho, 2, true) + ' Ω m × ' + L.toFixed(1) + ' m ÷ ' + LAB.sci(A * 1e-6, 1, true) + ' m²<br>= <b>' + fmtR(r) + '</b>' +
      '<br>Each metre of this wire adds ρ/A = ' + fmtR(m.rho / (A * 1e-6));
    var t;
    if (last && last.what === 'L') t = 'You changed the length from ' + last.from.toFixed(1) + ' m to ' + L.toFixed(1) + ' m and R went from ' + fmtR(last.R) + ' to ' + fmtR(r) + ' (×' + (+(r / last.R).toPrecision(3)) + '). A longer wire is like more pieces joined <b>end to end</b>: <b>R ∝ L</b>.';
    else if (last && last.what === 'A') t = 'You changed the area from ' + last.from.toFixed(1) + ' mm² to ' + A.toFixed(1) + ' mm² and R went from ' + fmtR(last.R) + ' to ' + fmtR(r) + ' (×' + (+(r / last.R).toPrecision(3)) + '). A thicker wire is like more pieces <b>side by side</b>, giving the current more room: <b>R ∝ 1/A</b>.';
    else t = 'The resistance depends on the shape (L and A) and on the <b>material</b>, through its <b>resistivity</b> ρ. ρ is the resistance of a 1 m long piece with a 1 m² cross-section, so it belongs to the material, not to the wire.';
    if (m.cls.indexOf('Conductor') === 0) t += ' ' + m.name + ' is a <b>conductor</b>: ρ around 10<sup>−8</sup> to 10<sup>−6</sup> Ω m.' + (mat === 'nc' ? ' Nichrome\'s ρ is about 60 times copper\'s, which is why heater coils are made of it.' : '');
    else if (m.cls === 'Semiconductor') t += ' ' + m.name + ' is a <b>semiconductor</b>: its resistivity lies between metals and insulators.';
    else t += ' ' + m.name + ' is an <b>insulator</b>: ρ is about 10<sup>18</sup> times or more that of a metal, so even a short, thick piece has an enormous resistance.';
    LAB.$('w-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    var m = MATS[mat], k = LAB.clamp(s * 1.15, 0.75, 1.3);
    // layout: ohmmeter, wire, scale
    var my = 92, wy = Math.max(my + 92, h * 0.42), sy = Math.max(wy + 96, h * 0.74);
    if (sy + 70 > h) sy = h - 70;
    var maxLen = w - 64, len = Math.max(26, maxLen * L / 10), x0 = (w - len) / 2, x1 = x0 + len;
    var D = (8 + 40 * Math.sqrt(A / 10)) * k, rx = Math.max(3, D * 0.2);
    // ohmmeter
    var mw = Math.min(200, w * 0.5), mh = 42;
    ctx.save(); ctx.fillStyle = C.oxford; ctx.shadowColor = 'rgba(0,33,71,.3)'; ctx.shadowBlur = 8; LAB.roundRect(ctx, w / 2 - mw / 2, my - mh / 2, mw, mh, 10); ctx.fill(); ctx.restore();
    LAB.label(ctx, 'R = ' + plain(fmtR(R())), w / 2, my + 1, { size: 16, weight: 800, color: C.yellow });
    LAB.label(ctx, 'ohmmeter', w / 2, my - mh / 2 - 10, { size: 10.5 });
    // leads
    ctx.strokeStyle = C.pos; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w / 2 - mw / 2 + 10, my + mh / 2); ctx.quadraticCurveTo(Math.min(x0, w / 2 - mw / 2), wy - D, x0 + 2, wy); ctx.stroke();
    ctx.strokeStyle = C.oxford;
    ctx.beginPath(); ctx.moveTo(w / 2 + mw / 2 - 10, my + mh / 2); ctx.quadraticCurveTo(Math.max(x1, w / 2 + mw / 2), wy - D, x1 - 2, wy); ctx.stroke();
    // wire
    var g = ctx.createLinearGradient(0, wy - D / 2, 0, wy + D / 2);
    g.addColorStop(0, m.col[0]); g.addColorStop(1, m.col[1]);
    ctx.fillStyle = g; ctx.fillRect(x0, wy - D / 2, len, D);
    ctx.strokeStyle = 'rgba(0,33,71,.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(x0, wy - D / 2, len, D);
    ctx.beginPath(); ctx.ellipse(x1, wy, rx, D / 2, 0, 0, 7); ctx.fillStyle = m.col[0]; ctx.fill(); ctx.stroke();
    // metre marks
    var per = len / L;
    if (L >= 2 && per >= 12) {
      ctx.strokeStyle = 'rgba(0,33,71,.45)'; ctx.setLineDash([3, 3]);
      for (var i = 1; i < L - 0.05; i++) { var xm = x0 + per * i; ctx.beginPath(); ctx.moveTo(xm, wy - D / 2 - 4); ctx.lineTo(xm, wy + D / 2 + 4); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    ctx.fillStyle = C.oxford; [x0 + 2, x1 - 2].forEach(function (x) { ctx.beginPath(); ctx.arc(x, wy, 4, 0, 7); ctx.fill(); });
    LAB.label(ctx, m.name + ' · L = ' + L.toFixed(1) + ' m · A = ' + A.toFixed(1) + ' mm²', w / 2, wy + D / 2 + 18, { size: 12, color: C.oxford, weight: 700 });
    if (L >= 2 && per >= 12) LAB.label(ctx, 'each dashed piece (1 m) adds the same ρ/A', w / 2, wy + D / 2 + 36, { size: 10.5 });
    // resistivity scale (log)
    var lx0 = 34, lx1 = w - 34, LO = -8, HI = 16, X = function (e) { return lx0 + (e - LO) / (HI - LO) * (lx1 - lx0); };
    var bands = [[-8, -5.5, 'rgba(220,20,60,.16)', 'conductors'], [-5.5, 7, 'rgba(255,194,14,.28)', 'semiconductors'], [9, 16, 'rgba(31,116,214,.16)', 'insulators']];
    bands.forEach(function (b) {
      ctx.fillStyle = b[2]; LAB.roundRect(ctx, X(b[0]), sy - 12, X(b[1]) - X(b[0]), 24, 6); ctx.fill();
      LAB.label(ctx, b[3], (X(b[0]) + X(b[1])) / 2, sy + 24, { size: 10.5, color: C.oxford });
    });
    ctx.strokeStyle = C.oxford; ctx.lineWidth = 1.2;
    for (var e = LO; e <= HI; e += 4) {
      ctx.beginPath(); ctx.moveTo(X(e), sy + 12); ctx.lineTo(X(e), sy + 16); ctx.stroke();
      LAB.label(ctx, plain('10<sup>' + (e < 0 ? '−' + -e : e) + '</sup>'), X(e), sy + 40, { size: 10 });
    }
    Object.keys(MATS).forEach(function (id) {
      var xe = X(Math.log10(MATS[id].rho));
      ctx.fillStyle = id === mat ? C.oxford : 'rgba(0,33,71,.35)';
      ctx.fillRect(xe - (id === mat ? 2 : 1), sy - 12, id === mat ? 4 : 2, 24);
    });
    var xs = X(Math.log10(m.rho));
    var ptxt = m.name + ': ' + plain(LAB.sci(m.rho, 1, true)) + ' Ω m';
    ctx.save(); ctx.font = '700 ' + (11.5 * (ctx.__ts || 1)).toFixed(1) + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    var pw = ctx.measureText(ptxt).width + 16; ctx.restore();
    LAB.pill(ctx, ptxt, LAB.clamp(xs, pw / 2 + 6, w - pw / 2 - 6), sy - 30, { size: 11.5 });
    LAB.label(ctx, 'resistivity ρ (Ω m), log scale', w / 2, sy + 58, { size: 10.5 });
  }

  /** Remembers where a run of changes to L or A started, so the note compares with that. */
  function track(what, from) {
    var now = Date.now();
    if (last && last.what === what && now - last.time < 1200) { last.time = now; return; }
    last = { what: what, from: from, R: R(), time: now };
  }

  LAB.register('wire', {
    init: function () {
      st = LAB.canvas(LAB.$('c-wire'), function (x) { st = x; });
      LAB.$('w-mat').addEventListener('change', function (e) { mat = e.target.value; last = null; update(); });
      var lInit = true, aInit = true;
      setL = LAB.range('w-L', function (v) { return v.toFixed(1) + ' m'; }, function (v) { if (!lInit) track('L', L); lInit = false; L = v; update(); });
      setA = LAB.range('w-A', function (v) { return v.toFixed(1) + ' mm²'; }, function (v) { if (!aInit) track('A', A); aInit = false; A = v; update(); });
      LAB.$('w-2L').addEventListener('click', function () { last = null; if (L * 2 <= 10) setL(+(L * 2).toFixed(1)); });
      LAB.$('w-2A').addEventListener('click', function () { last = null; if (A * 2 <= 10) setA(+(A * 2).toFixed(1)); });
      update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
