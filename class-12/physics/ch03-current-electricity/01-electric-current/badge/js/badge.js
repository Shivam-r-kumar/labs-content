/* Badge: Current Counter. A section of wire with charges flowing through a marked cross-section,
   and the current arrow. Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'ELECTRIC CURRENT',
  chapter: 3,
  topic: 1,
  backLines: ['Electric Current', 'Rate of Flow of Charge'],
  formula: 'I = ΔQ/Δt',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 60;
    // the wire
    H.line([[C - 280, cy - 80], [C + 280, cy - 80]], p.line, 10);
    H.line([[C - 280, cy + 80], [C + 280, cy + 80]], p.line, 10);
    // cross-section
    H.line([[C, cy - 120], [C, cy + 120]], p.pos, 12, [26, 20]);
    // charges flowing through it
    H.sphere(C - 170, cy - 20, 40, -1);
    H.sphere(C - 60, cy + 30, 40, -1);
    H.sphere(C + 90, cy - 25, 40, -1);
    H.sphere(C + 200, cy + 25, 40, -1);
    // conventional current arrow
    H.arrow(C - 200, cy + 170, C + 200, cy + 170, p.pos, 14);
  },
});
