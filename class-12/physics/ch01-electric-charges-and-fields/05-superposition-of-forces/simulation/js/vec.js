/* Shared maths for this lab: Coulomb force vectors between charges whose positions are in metres. */
(function () {
  var V = (LAB.V = {});
  /** Force on b due to a, in newtons. Charges in μC, positions in metres (x right, y down). */
  V.force = function (a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, r = Math.max(Math.hypot(dx, dy), 0.005);
    var f = LAB.K * a.q * 1e-6 * b.q * 1e-6 / (r * r);
    return { x: f * dx / r, y: f * dy / r, mag: Math.abs(f), r: r };
  };
  V.add = function (list) { return list.reduce(function (s, v) { return { x: s.x + v.x, y: s.y + v.y }; }, { x: 0, y: 0 }); };
  V.mag = function (v) { return Math.hypot(v.x, v.y); };
  /** Direction as a compass-free angle measured anticlockwise from +x (screen y is down). */
  V.angle = function (v) { var a = Math.atan2(-v.y, v.x) * 180 / Math.PI; return (a + 360) % 360; };
  V.N = function (f) { return f < 1e-4 ? '0 N' : f < 0.01 ? LAB.sci(f, 2) + ' N' : (f < 10 ? f.toFixed(3) : f.toFixed(1)) + ' N'; };
  /** Arrow length in px for a force, compressed so 0.01 N and 50 N both fit. */
  V.len = function (f, s) { return f < 1e-4 ? 0 : LAB.clamp(Math.sqrt(f) * 42 * s, 10, 170 * s); };
  /** Scene helper: metres ↔ pixels with the origin at the canvas centre. */
  V.view = function (st, span) {
    var ppm = Math.min(st.w, st.h * 1.35) / span;
    return {
      ppm: ppm,
      px: function (p) { return { x: st.w / 2 + p.x * ppm, y: st.h / 2 + p.y * ppm }; },
      m: function (p) { return { x: (p.x - st.w / 2) / ppm, y: (p.y - st.h / 2) / ppm }; },
    };
  };
  V.COLORS = ['#DC143C', '#1f74d6', '#e08a00', '#2f8f5b'];
  V.uc = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' μC'; };
})();
