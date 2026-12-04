/* Activity 2: field lines traced from the charges (LAB.fieldLines). Drag charges; lines redraw. */
(function () {
  var st, s = 1, per = 8, dirty = true, drag = -1, preset = 'dipole';
  var charges = []; // { fx, fy (fractions of the stage), q }
  var PRESETS = {
    pos: { c: [[0.5, 0.5, 1]], rule: 0, t: 'Field lines of a positive charge point <b>radially outward</b>, like the spokes of a wheel, and go on forever. They are close together near the charge, where the field is strong, and spread out further away.' },
    neg: { c: [[0.5, 0.5, -1]], rule: 0, t: 'For a negative charge the lines point <b>radially inward</b>: they come in from infinity and end on the charge. A positive test charge would be pulled straight towards it.' },
    likes: { c: [[0.36, 0.5, 1], [0.64, 0.5, 1]], rule: 3, t: 'Two equal positive charges: the lines bend away from each other and <b>never cross</b>. Exactly halfway between the charges is a <b>neutral point</b> where the fields cancel and no line passes.' },
    dipole: { c: [[0.36, 0.5, 1], [0.64, 0.5, -1]], rule: 1, t: 'A positive and an equal negative charge (an <b>electric dipole</b>): every line that leaves the + charge curves round and ends on the − charge. At any point the field is along the <b>tangent</b> to the line through it.' },
    unequal: { c: [[0.38, 0.5, 2], [0.64, 0.5, -1]], rule: 4, t: 'The +2q charge has <b>twice as many lines</b> as the −q charge. Only half of its lines can end on −q; the rest go off to infinity. The number of lines is proportional to the charge.' },
    three: { c: [[0.3, 0.62, 1], [0.7, 0.62, 1], [0.5, 0.3, -1]], rule: 2, t: 'Three charges: the field pattern is the superposition of all three. Lines crowd together where the field is strong and thin out where it is weak.' },
  };

  function apply(name) {
    preset = name;
    charges = PRESETS[name].c.map(function (c) { return { fx: c[0], fy: c[1], q: c[2] }; });
    document.querySelectorAll('#l-rules li').forEach(function (li, i) { li.className = i === PRESETS[name].rule ? 'now' : ''; });
    LAB.$('l-explain').innerHTML = PRESETS[name].t + ' Drag the charges to see the lines rearrange.';
    dirty = true;
  }

  function frame() {
    if (!dirty) return;
    dirty = false;
    var ctx = st.ctx; s = LAB.scale(st);
    ctx.clearRect(0, 0, st.w, st.h);
    var R = 18 * Math.max(0.8, s);
    var pts = charges.map(function (c) { return { x: c.fx * st.w, y: c.fy * st.h, q: c.q }; });
    LAB.fieldLines(ctx, pts, { w: st.w, h: st.h, perUnit: per, step: 3.5, stopR: R, color: 'rgba(0,33,71,.6)', width: 1.6, maxSteps: 1400 });
    pts.forEach(function (c) { LAB.chargeBall(ctx, c.x, c.y, c.q, R, (c.q > 0 ? '+' : '−') + (Math.abs(c.q) > 1 ? Math.abs(c.q) : '') + 'q'); });
  }

  function hit(p) { for (var i = 0; i < charges.length; i++) if (Math.hypot(p.x - charges[i].fx * st.w, p.y - charges[i].fy * st.h) < 26) return i; return -1; }

  LAB.register('lines', {
    init: function () {
      var canvas = LAB.$('c-lines');
      st = LAB.canvas(canvas, function (x) { st = x; dirty = true; });
      LAB.drag(canvas, {
        hover: function (p) { return hit(p) >= 0; },
        down: function (p) { drag = hit(p); if (drag < 0) return false; },
        move: function (p) {
          charges[drag].fx = LAB.clamp(p.x / st.w, 0.05, 0.95); charges[drag].fy = LAB.clamp(p.y / st.h, 0.07, 0.95); dirty = true;
        },
        up: function () { drag = -1; },
      });
      document.querySelectorAll('#l-presets [data-p]').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.p); }); });
      LAB.range('l-n', null, function (v) { per = v; dirty = true; });
      apply('dipole');
    },
    frame: function () { if (st.w) frame(); },
    show: function () { st.resize(); dirty = true; },
  });
})();
