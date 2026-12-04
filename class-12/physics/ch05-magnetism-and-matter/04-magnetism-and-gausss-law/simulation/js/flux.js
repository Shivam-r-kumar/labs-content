/* Activity 1: a closed surface (seen in slice as a circle) that you move and resize around a bar magnet.
   Every field line is a closed loop, so each line that leaves the surface also enters it:
   lines out = lines in, and the net magnetic flux Φ_B = Σ B·ΔS = 0 for ANY closed surface. */
(function () {
  var C = LAB.COLORS, NL = 10;
  var st, s = 1, mag = null, lines = [], dA = 1, key = '', xray = true;
  var surf = { x: 0, y: 0, r: 60 }, rcm = 3, placed = false, cmPx = 30, xs = [], fl = { out: 0, in: 0 }, dirty = true;

  function geometry() {
    var w = st.w, h = st.h, L = Math.min(w * 0.46, 340, h * 0.62), W = Math.max(24, L * 0.22);
    var k = [Math.round(w), Math.round(h)].join();
    if (k === key) return;
    key = k;
    var old = mag;
    mag = F2.magnet(w / 2, h / 2 + 18, L, W);
    cmPx = L / 10;                                        // the magnet is 10 cm long
    var aEdge = Math.abs(F2.A([mag], mag.x, mag.y - W / 2 + 0.3));
    dA = aEdge / (NL / 2);
    var M = Math.max(w, h) * 1.2;
    lines = F2.magnetLines([mag], dA, [-M, -M, w + M, h + M]);
    if (!placed || !old) { surf.x = mag.x + L / 2; surf.y = mag.y; placed = true; }
    else { surf.x = mag.x + (surf.x - old.x) / old.L * L; surf.y = mag.y + (surf.y - old.y) / old.L * L; }
    surf.r = rcm * cmPx;
    dirty = true;
  }

  function measure() {
    xs = F2.crossings(lines, surf);
    fl = F2.flux(function (x, y) { return F2.B([mag], x, y); }, surf);
    dirty = false;
  }

  function encloses() {
    var n = Math.hypot(mag.x + mag.L / 2 - surf.x, mag.y - surf.y) < surf.r, sp = Math.hypot(mag.x - mag.L / 2 - surf.x, mag.y - surf.y) < surf.r;
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(function (c) { return Math.hypot(mag.x + c[0] * mag.L / 2 - surf.x, mag.y + c[1] * mag.W / 2 - surf.y) < surf.r; });
    var touches = Math.abs(surf.x - mag.x) < mag.L / 2 + surf.r && Math.abs(surf.y - mag.y) < mag.W / 2 + surf.r;
    if (corners) return 'whole';
    if (n && !sp) return 'N';
    if (sp && !n) return 'S';
    if (n && sp) return 'both';
    return touches ? 'part' : 'none';
  }

  function update() {
    if (!mag) return;
    if (dirty) measure();
    var nOut = xs.filter(function (c) { return c.out; }).length, nIn = xs.length - nOut, e = encloses();
    var names = { whole: 'the whole magnet', N: 'the N end only', S: 'the S end only', both: 'both ends', part: 'part of the magnet, no pole', none: 'empty space' };
    LAB.$('f-out').textContent = nOut;
    LAB.$('f-in').textContent = nIn;
    LAB.$('f-net').textContent = (nOut - nIn === 0 ? '0' : (nOut - nIn > 0 ? '+' : '') + (nOut - nIn));
    LAB.$('f-enc').textContent = names[e];
    var o = fl.out / dA, i = fl.in / dA, net = (fl.out + fl.in) / dA;
    LAB.$('f-formula').innerHTML = '<span class="eq">Φ<sub>B</sub> = Σ B·ΔS</span> over the whole surface<br>= (outward) + (inward) = (+' + o.toFixed(1) + ') + (' + (i < 0 ? '−' : '+') + Math.abs(i).toFixed(1) + ')' +
      '<br>= <b>' + (Math.abs(net) < 0.05 ? '0' : net.toFixed(1)) + '</b> <small>(in units of the flux carried by one line)</small>';
    var x;
    if (e === 'N' || e === 'S') x = 'Your surface holds only the <b>' + e + ' end</b>. ' + nOut + ' line' + (nOut === 1 ? '' : 's') + ' leave' + (nOut === 1 ? 's' : '') + ' it and ' + nIn + ' enter' + (nIn === 1 ? 's' : '') + '. You might expect lines only ' + (e === 'N' ? 'leaving an N pole' : 'entering an S pole') + ', but the lines carry on <b>inside the magnet</b> from S to N and cross your surface where it cuts the magnet' + (xray ? '' : ' (switch on the X-ray view to see them)') + '. Net flux: <b>zero</b>.';
    else if (e === 'whole') x = 'The surface holds the <b>whole magnet</b>. Every line that comes out of the N end curves round and goes back in at the S end, so it crosses the surface once outwards and once inwards. <b>Out = in</b>, net flux zero.';
    else if (e === 'both') x = 'Both ends are inside but the surface still cuts the sides of the magnet. However you place it, each closed loop crosses the surface an <b>even</b> number of times, half out and half in.';
    else if (e === 'part') x = 'This surface holds part of the magnet but no pole. Lines run straight through: in on one side, out on the other. Net flux <b>zero</b>.';
    else x = nOut ? 'Out in empty space, field lines simply pass through your surface: every line that enters also leaves. Net flux <b>zero</b>.' : 'No field lines cross this surface. Drag it onto the magnet or over the field lines.';
    x += ' This is <b>Gauss\'s law for magnetism</b>: the net magnetic flux through any closed surface is zero.';
    LAB.$('f-explain').innerHTML = x;
  }

  function frame() {
    var ctx = st.ctx, w = st.w, h = st.h; s = LAB.scale(st);
    ctx.clearRect(0, 0, w, h);
    geometry();
    if (dirty) update();
    F2.drawSurface(ctx, surf);
    F2.drawLines(ctx, lines, 'rgba(0,33,71,.55)', 110);
    F2.drawMagnet(ctx, mag, xray ? 0.32 : 1);
    if (xray) F2.drawLines(ctx, lines.map(function (ln) { return { pts: ln.pts.filter(function (p) { return Math.abs(p[0] - mag.x) < mag.L / 2 && Math.abs(p[1] - mag.y) < mag.W / 2; }) }; }).filter(function (ln) { return ln.pts.length > 1; }), 'rgba(0,33,71,.75)', 90);
    F2.drawCrossings(ctx, xs);
    var nOut = xs.filter(function (c) { return c.out; }).length, nIn = xs.length - nOut;
    var py = h - 22;
    LAB.pill(ctx, 'out ' + nOut, 14, py, { align: 'left', bg: '#fff', color: C.pos, size: 12 });
    LAB.pill(ctx, 'in ' + nIn, 14 + (w < 420 ? 62 : 70), py, { align: 'left', bg: '#fff', color: C.neg, size: 12 });
    LAB.pill(ctx, 'net flux = 0', w - 14, py, { align: 'right', size: 12 });
  }

  LAB.register('flux', {
    init: function () {
      var cv = LAB.$('c-flux');
      st = LAB.canvas(cv, function (x) { st = x; });
      var setR = LAB.range('f-r', function (v) { return v.toFixed(1) + ' cm'; }, function (v) { rcm = v; surf.r = v * cmPx; dirty = true; update(); });
      F2.surfaceDrag(cv, function () { return surf; }, function (mode) {
        if (mode === 'rim') { rcm = surf.r / cmPx; LAB.$('f-r').value = rcm.toFixed(1); LAB.$('f-r-out').textContent = rcm.toFixed(1) + ' cm'; }
        dirty = true; update();
      }, function () { return [10, 10, st.w - 10, st.h - 10, 1 * cmPx, 7 * cmPx]; });
      LAB.$('f-xray').addEventListener('change', function (e) { xray = e.target.checked; update(); });
      LAB.$('f-pre').querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.dataset.v, L = mag.L;
          if (v === 'N') { surf.x = mag.x + L / 2; surf.y = mag.y; setR(3); }
          else if (v === 'S') { surf.x = mag.x - L / 2; surf.y = mag.y; setR(3); }
          else if (v === 'all') { surf.x = mag.x; surf.y = mag.y; setR(6.5); }
          else { surf.x = mag.x + L * 0.05; surf.y = mag.y - L * 0.42; setR(2); }
          dirty = true; update();
        });
      });
      geometry(); update();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
