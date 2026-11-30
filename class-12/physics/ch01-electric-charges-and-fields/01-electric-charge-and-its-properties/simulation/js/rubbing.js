/* Activity 1: charging by rubbing. Electrons move from one body to the other; total charge stays zero. */
(function () {
  var C = LAB.COLORS;
  var PAIRS = {
    glass:   { rod: 'Glass rod',     cloth: 'Silk cloth', rodLoses: true,  rodColor: ['#cfeaf6', '#7fb5d0'], rodAlpha: 0.9, clothColor: '#f2b8cb', why: 'Silk holds on to electrons more tightly than glass does.' },
    plastic: { rod: 'Polythene rod', cloth: 'Wool',       rodLoses: false, rodColor: ['#f4f1df', '#c9c3a3'], rodAlpha: 0.9,  clothColor: '#c79a6b', why: 'Polythene holds on to electrons more tightly than wool does.' },
    ebonite: { rod: 'Ebonite rod',   cloth: 'Fur',        rodLoses: false, rodColor: ['#4a4a57', '#1d1d24'], rodAlpha: 1,    clothColor: '#8c6a4c', why: 'Ebonite holds on to electrons more tightly than fur does.' },
    amber:   { rod: 'Amber rod',     cloth: 'Wool',       rodLoses: false, rodColor: ['#ffc861', '#c97a12'], rodAlpha: 0.9,  clothColor: '#c79a6b', why: 'Amber holds on to electrons more tightly than wool. The word "electron" comes from the Greek name for amber, ēlektron.' },
  };
  var ROD_P = 10, CLOTH_P = 8, MAX_MOVE = 8;
  var CW = 140, CH = 90, ROD_T = 36;

  var st, pairKey = 'glass', pair = PAIRS.glass;
  var rod = {}, cloth = { x: 0, y: 0 };
  var moved = 0;          // electrons transferred so far (logical count, used by the readouts)
  var flying = [];
  var rubAcc = 0, dragging = false, dragOff = null, lastX = 0;
  var auto = null;

  function geom() {
    var w = st.w, h = st.h;
    var len = Math.min(w * 0.8, 680);
    rod.x0 = (w - len) / 2; rod.x1 = rod.x0 + len; rod.y = h * 0.36;
    rod.threshold = len / 4.2;
  }
  function rodAbs(p) { return { x: rod.x0 + p.u * (rod.x1 - rod.x0), y: rod.y + p.dy }; }
  function clothAbs(p) { return { x: cloth.x + p.x, y: cloth.y + p.y }; }

  function reset() {
    moved = 0; flying = []; rubAcc = 0; auto = null;
    rod.protons = []; rod.electrons = []; rod.extra = [];
    for (var i = 0; i < ROD_P; i++) {
      var u = (i + 0.5) / ROD_P;
      rod.protons.push({ u: u, dy: -8 });
      rod.electrons.push({ u: u, dy: 8 });
    }
    for (var j = 1; j < ROD_P; j++) rod.extra.push({ u: j / ROD_P, dy: 0 });
    cloth.protons = []; cloth.electrons = []; cloth.extra = [];
    var cols = [-45, -15, 15, 45];
    cols.forEach(function (x) {
      cloth.protons.push({ x: x, y: -24 }); cloth.electrons.push({ x: x, y: -10 });
      cloth.protons.push({ x: x, y: 8 });   cloth.electrons.push({ x: x, y: 22 });
    });
    [-30, 0, 30].forEach(function (x) { cloth.extra.push({ x: x, y: -37 }); cloth.extra.push({ x: x, y: 36 }); });
    [-58, 58].forEach(function (x) { cloth.extra.push({ x: x, y: -37 }); cloth.extra.push({ x: x, y: 36 }); });
    if (st) { cloth.x = st.w / 2; cloth.y = Math.min(st.h * 0.72, rod.y + 170); }
    LAB.$('rub-auto').disabled = false;
    update();
  }

  function take(list) { return list.splice(Math.floor(Math.random() * list.length), 1)[0]; }

  function transfer() {
    if (moved >= MAX_MOVE) return;
    moved++;
    var from, to;
    if (pair.rodLoses) {
      from = rodAbs(take(rod.electrons));
      to = { body: 'cloth', slot: cloth.extra.shift() };
    } else {
      from = clothAbs(take(cloth.electrons));
      to = { body: 'rod', slot: rod.extra.splice(Math.floor(rod.extra.length / 2), 1)[0] };
    }
    flying.push({ from: from, to: to, t: 0 });
    update();
  }

  function overRod() {
    return Math.abs(cloth.y - rod.y) < CH / 2 + ROD_T / 2 - 10 && cloth.x > rod.x0 - 20 && cloth.x < rod.x1 + 20;
  }

  function moveCloth(x) {
    if (overRod()) {
      rubAcc += Math.abs(x - lastX);
      while (rubAcc >= rod.threshold) { rubAcc -= rod.threshold; transfer(); }
    } else rubAcc = 0;
    lastX = x;
  }

  function update() {
    var rodQ = pair.rodLoses ? moved : -moved;
    var clothQ = -rodQ;
    LAB.$('rub-name-rod').textContent = pair.rod;
    LAB.$('rub-name-cloth').textContent = pair.cloth;
    setQ('rub-q-rod', rodQ);
    setQ('rub-q-cloth', clothQ);
    LAB.$('rub-q-total').innerHTML = '0 <small>(always)</small>';
    var loser = pair.rodLoses ? pair.rod : pair.cloth, gainer = pair.rodLoses ? pair.cloth : pair.rod;
    var t;
    if (moved === 0) {
      t = 'Both bodies start neutral. Each has as many protons (+) as electrons (−), so the charges cancel. Rub them together and watch which way the electrons move.';
    } else {
      t = 'Rubbing has moved ' + moved + ' electron' + (moved > 1 ? 's' : '') + ' from the ' + lc(loser) + ' to the ' + lc(gainer) + '. ' + pair.why +
        ' The ' + lc(loser) + ' now has fewer electrons than protons, so it is <b class="pos">positive</b>. The ' + lc(gainer) +
        ' is <b class="neg">negative</b> by exactly the same amount. Charge was transferred, not created, so the total is still zero. This is the <b>conservation of charge</b>.';
      if (moved >= MAX_MOVE) t += ' Notice that only electrons moved. The protons stay locked inside the nuclei of the atoms.';
    }
    LAB.$('rub-explain').innerHTML = t;
  }
  function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function setQ(id, n) {
    var el = LAB.$(id);
    el.className = LAB.signClass(n);
    el.innerHTML = LAB.fmtE(n) + (n ? ' <small>= ' + LAB.fmtC(n * LAB.E) + '</small>' : '');
  }

  function startAuto() {
    if (auto || moved >= MAX_MOVE) return;
    var a = rod.x0 + CW / 2 - 10, b = rod.x1 - CW / 2 + 10;
    var pts = [{ x: a, y: rod.y }, { x: b, y: rod.y }, { x: a, y: rod.y }, { x: b, y: rod.y }, { x: st.w / 2, y: Math.min(st.h * 0.72, rod.y + 170) }];
    auto = { pts: pts, i: 0, t: 0, sx: cloth.x, sy: cloth.y };
    lastX = cloth.x;
    LAB.$('rub-auto').disabled = true;
  }

  function stepAuto(dt) {
    var seg = auto.pts[auto.i];
    var dur = auto.i === 0 || auto.i === auto.pts.length - 1 ? 0.45 : 0.75;
    auto.t = Math.min(1, auto.t + dt / dur);
    var k = auto.t < 0.5 ? 2 * auto.t * auto.t : 1 - Math.pow(-2 * auto.t + 2, 2) / 2;
    cloth.x = auto.sx + (seg.x - auto.sx) * k;
    cloth.y = auto.sy + (seg.y - auto.sy) * k;
    moveCloth(cloth.x);
    if (auto.t >= 1) {
      auto.i++; auto.t = 0; auto.sx = cloth.x; auto.sy = cloth.y;
      if (auto.i >= auto.pts.length) { auto = null; LAB.$('rub-auto').disabled = moved >= MAX_MOVE; }
    }
  }

  // ── drawing ──
  function drawRod(ctx) {
    var len = rod.x1 - rod.x0;
    var g = ctx.createLinearGradient(0, rod.y - ROD_T / 2, 0, rod.y + ROD_T / 2);
    g.addColorStop(0, pair.rodColor[0]); g.addColorStop(1, pair.rodColor[1]);
    ctx.save();
    ctx.globalAlpha = pair.rodAlpha;
    ctx.fillStyle = g;
    LAB.roundRect(ctx, rod.x0, rod.y - ROD_T / 2, len, ROD_T, ROD_T / 2); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff';
    LAB.roundRect(ctx, rod.x0 + 14, rod.y - ROD_T / 2 + 5, len - 28, 6, 3); ctx.fill();
    ctx.restore();
    LAB.label(ctx, pair.rod, (rod.x0 + rod.x1) / 2, rod.y - ROD_T / 2 - 16, { color: C.text });
    rod.protons.forEach(function (p) { var a = rodAbs(p); LAB.charge(ctx, a.x, a.y, 1, 6.5); });
    rod.electrons.forEach(function (p) { var a = rodAbs(p); LAB.charge(ctx, a.x, a.y, -1, 6.5); });
  }

  function drawCloth(ctx) {
    var x = cloth.x - CW / 2, y = cloth.y - CH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = pair.clothColor;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 4);
    ctx.quadraticCurveTo(x + CW / 2, y - 6, x + CW - 10, y + 6);
    ctx.quadraticCurveTo(x + CW + 6, y + CH / 2, x + CW - 8, y + CH - 4);
    ctx.quadraticCurveTo(x + CW / 2, y + CH + 8, x + 10, y + CH - 6);
    ctx.quadraticCurveTo(x - 6, y + CH / 2, x + 12, y + 4);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
    for (var i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 10, y + i * CH / 6); ctx.quadraticCurveTo(x + CW / 2, y + i * CH / 6 + 4, x + CW - 10, y + i * CH / 6); ctx.stroke(); }
    ctx.restore();
    cloth.protons.forEach(function (p) { var a = clothAbs(p); LAB.charge(ctx, a.x, a.y, 1, 6); });
    cloth.electrons.forEach(function (p) { var a = clothAbs(p); LAB.charge(ctx, a.x, a.y, -1, 6); });
    LAB.label(ctx, pair.cloth, cloth.x, cloth.y + CH / 2 + 16, { color: C.text });
  }

  function frame(dt) {
    if (auto) stepAuto(dt);
    var ctx = st.ctx;
    ctx.clearRect(0, 0, st.w, st.h);
    var clothOnTop = overRod();
    drawRod(ctx);
    drawCloth(ctx);
    // flying electrons
    for (var i = flying.length - 1; i >= 0; i--) {
      var f = flying[i];
      f.t += dt / 0.45;
      var target = f.to.body === 'rod' ? rodAbs(f.to.slot) : clothAbs(f.to.slot);
      if (f.t >= 1) {
        (f.to.body === 'rod' ? rod.electrons : cloth.electrons).push(f.to.slot);
        flying.splice(i, 1);
        continue;
      }
      var k = f.t, x = f.from.x + (target.x - f.from.x) * k, y = f.from.y + (target.y - f.from.y) * k - Math.sin(Math.PI * k) * 30;
      ctx.save(); ctx.shadowColor = C.neg; ctx.shadowBlur = 16; LAB.charge(ctx, x, y, -1, 7); ctx.restore();
    }
    if (clothOnTop && (dragging || auto)) {
      LAB.label(ctx, 'rubbing…', cloth.x, cloth.y - CH / 2 - 12, { color: C.pos, size: 12 });
    }
  }

  function inCloth(p) { return Math.abs(p.x - cloth.x) < CW / 2 + 6 && Math.abs(p.y - cloth.y) < CH / 2 + 6; }

  LAB.register('rub', {
    init: function () {
      var canvas = LAB.$('c-rub');
      st = LAB.canvas(canvas, function (s, first) {
        st = s;
        geom();
        if (first) reset();
        cloth.x = LAB.clamp(cloth.x, CW / 2, s.w - CW / 2);
        cloth.y = LAB.clamp(cloth.y, CH / 2, s.h - CH / 2 - 30);
      });
      LAB.drag(canvas, {
        hover: inCloth,
        down: function (p) {
          if (auto || !inCloth(p)) return false;
          dragging = true; dragOff = { x: cloth.x - p.x, y: cloth.y - p.y }; lastX = cloth.x;
        },
        move: function (p) {
          cloth.x = LAB.clamp(p.x + dragOff.x, CW / 2, st.w - CW / 2);
          cloth.y = LAB.clamp(p.y + dragOff.y, CH / 2, st.h - CH / 2 - 30);
          moveCloth(cloth.x);
        },
        up: function () { dragging = false; },
      });
      LAB.$('rub-pair').addEventListener('change', function (e) { pairKey = e.target.value; pair = PAIRS[pairKey]; reset(); });
      LAB.$('rub-reset').addEventListener('click', reset);
      LAB.$('rub-auto').addEventListener('click', startAuto);
    },
    frame: frame,
    show: function () { st.resize(); },
  });
})();
