BADGE.create({
  title: "FORCE AS THE CAUSE OF ACCELERATION (F = MA)",
  class: 9,
  chapter: 6,
  topic: 4,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 4'],
  formula: "F = ma",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    H.sphere(C, C + 35, 34, 0);
    H.arrow(C - 220, C + 35, C - 60, C + 35, p.pos, 18);
    H.arrow(C + 60, C + 35, C + 220, C + 35, p.neg, 18);
  },
});
