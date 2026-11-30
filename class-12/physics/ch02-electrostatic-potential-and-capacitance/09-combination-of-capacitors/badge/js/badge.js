/* Badge: Circuit Combiner. One capacitor in series with two in parallel, drawn as a circuit.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'COMBINING CAPACITORS',
  chapter: 2,
  topic: 9,
  backLines: ['Capacitors in Series', '& Parallel'],
  formula: '1/C = Σ 1/Cᵢ',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60, w = p.line;
    // left lead and the single series capacitor
    H.line([[C - 240, cy], [C - 140, cy]], w, 9);
    H.line([[C - 140, cy - 60], [C - 140, cy + 60]], p.pos, 16);
    H.line([[C - 105, cy - 60], [C - 105, cy + 60]], p.neg, 16);
    H.line([[C - 105, cy], [C - 30, cy]], w, 9);
    // parallel block: rails and two branches
    H.line([[C - 30, cy - 90], [C - 30, cy + 90]], w, 9);
    H.line([[C + 200, cy - 90], [C + 200, cy + 90]], w, 9);
    [cy - 90, cy + 90].forEach(function (y) {
      H.line([[C - 30, y], [C + 68, y]], w, 9);
      H.line([[C + 68, y - 45], [C + 68, y + 45]], p.pos, 14);
      H.line([[C + 100, y - 45], [C + 100, y + 45]], p.neg, 14);
      H.line([[C + 100, y], [C + 200, y]], w, 9);
    });
    H.line([[C + 200, cy], [C + 250, cy]], w, 9);
  },
});
