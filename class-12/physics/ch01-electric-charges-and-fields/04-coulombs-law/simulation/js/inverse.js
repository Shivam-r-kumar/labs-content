/* Activity 2: F against r for q1 = +2 μC, q2 = −2 μC in air. Record points; F·r² stays constant. */
(function () {
  var Q = 2e-6, st, s = 1, r = 0.1, dragging = false, rows = [], last = null;
  var box, g;
  var Fof = function (rr) { return LAB.K * Q * Q / (rr * rr); };

  function layout() {
    s = LAB.scale(st);
    var top = Math.max(96, st.h * 0.26);
    box = [62, top + 26, st.w - 90, st.h - top - 78];
  }
  function rx(rr) { return 70 + (rr / 0.5) * (st.w - 150); } // charge strip mapping (0–50 cm)

  function record(rr) {
    var f = Fof(rr);
    rows.push({ r: rr, f: f });
    if (rows.length > 7) rows.shift();
    render();
  }
  function render() {
    if (!rows.length) { LAB.$('i-table').innerHTML = 'Record a few points at different distances.'; }
    else LAB.$('i-table').innerHTML = '<div class="formula" style="margin-top:0"><table><tr><th>r (cm)</th><th>F (N)</th><th>F × r² (N m²)</th></tr>' +
      rows.map(function (o) { return '<tr><td>' + (o.r * 100).toFixed(1) + '</td><td>' + o.f.toFixed(3) + '</td><td>' + (o.f * o.r * o.r).toFixed(4) + '</td></tr>'; }).join('') + '</table></div>';
    var t = 'The force gets weaker quickly as the charges move apart. Look at the last column: <b>F × r² is the same every time</b> (about 0.036 N m²). So F ∝ 1/r²: this is the <b>inverse-square law</b>.';
    if (last) t = 'You doubled the distance from ' + (last[0] * 100).toFixed(1) + ' cm to ' + (last[1] * 100).toFixed(1) + ' cm and the force fell from ' + Fof(last[0]).toFixed(3) + ' N to ' + Fof(last[1]).toFixed(3) + ' N, <b>exactly a quarter</b>. Double r → F ÷ 4; triple r → F ÷ 9. ' + t;
    LAB.$('i-explain').innerHTML = t;
  }

  function frame() {
    var ctx = st.ctx, w = st.w;
    ctx.clearRect(0, 0, w, st.h);
    var cy = Math.max(48, st.h * 0.13);
    ctx.strokeStyle = '#c9d3e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx(0), cy); ctx.lineTo(rx(0.5), cy); ctx.stroke();
    LAB.chargeBall(ctx, rx(0), cy, 1, 17, '+2');
    LAB.chargeBall(ctx, rx(r), cy, -1, 17, '−2');
    LAB.label(ctx, 'r = ' + (r * 100).toFixed(1) + ' cm,  F = ' + Fof(r).toFixed(3) + ' N', (rx(0) + rx(r)) / 2, cy - 30, { size: 12.5, color: '#002147', weight: 700 });
    g = LAB.graph(ctx, box[0], box[1], box[2], box[3], { x0: 0, x1: 50, y0: 0, y1: 40, xl: 'r (cm)', yl: 'F (N)', xt: [0, 10, 20, 30, 40, 50], yt: [0, 10, 20, 30, 40] });
    LAB.plot(ctx, g, function (c) { return c < 1.5 ? NaN : Fof(c / 100); }, 1.5, 50, LAB.COLORS.oxford, 2.5, box);
    rows.forEach(function (o) { ctx.fillStyle = LAB.COLORS.pos; ctx.beginPath(); ctx.arc(g.x(o.r * 100), g.y(Math.min(40, o.f)), 5, 0, 7); ctx.fill(); });
    var fx = g.x(r * 100), fy = g.y(Math.min(40, Fof(r)));
    LAB.dashed(ctx, fx, fy, fx, box[1] + box[3]);
    ctx.fillStyle = LAB.COLORS.yellow; ctx.strokeStyle = LAB.COLORS.oxford; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(fx, fy, 7, 0, 7); ctx.fill(); ctx.stroke();
  }

  LAB.register('inverse', {
    init: function () {
      var canvas = LAB.$('c-inverse');
      st = LAB.canvas(canvas, function (x) { st = x; layout(); });
      function setFrom(p) { r = LAB.clamp(Math.round(((p.x - 70) / (st.w - 150)) * 0.5 * 1000) / 1000, 0.03, 0.5); last = null; render(); }
      LAB.drag(canvas, {
        hover: function (p) { return Math.abs(p.x - rx(r)) < 26 && Math.abs(p.y - Math.max(48, st.h * 0.13)) < 26 || (g && p.y > box[1] && p.y < box[1] + box[3]); },
        down: function (p) {
          var cy = Math.max(48, st.h * 0.13);
          if (Math.abs(p.x - rx(r)) < 30 && Math.abs(p.y - cy) < 30) { dragging = true; return; }
          if (p.y > box[1] && p.y < box[1] + box[3] && p.x > box[0]) { r = LAB.clamp((p.x - box[0]) / box[2] * 0.5, 0.03, 0.5); dragging = 'graph'; last = null; render(); return; }
          return false;
        },
        move: function (p) {
          if (dragging === 'graph') { r = LAB.clamp(Math.round((p.x - box[0]) / box[2] * 500) / 1000, 0.03, 0.5); last = null; render(); }
          else setFrom(p);
        },
        up: function () { dragging = false; },
      });
      LAB.$('i-rec').addEventListener('click', function () { last = null; record(r); });
      LAB.$('i-double').addEventListener('click', function () {
        var r0 = r > 0.25 ? 0.06 : r;
        record(r0); r = Math.min(0.5, r0 * 2); record(r); last = [r0, r]; render();
      });
      LAB.$('i-clear').addEventListener('click', function () { rows = []; last = null; render(); });
      render();
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); },
  });
})();
