BADGE.create({
  title: "BALANCED AND UNBALANCED FORCES",
  class: 9,
  chapter: 6,
  topic: 3,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 3'],
  formula: "net force = 0",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    H.sphere(C, C + 35, 34, 0);
    H.arrow(C - 220, C + 35, C - 60, C + 35, p.pos, 18);
    H.arrow(C + 60, C + 35, C + 220, C + 35, p.neg, 18);
  },
});
