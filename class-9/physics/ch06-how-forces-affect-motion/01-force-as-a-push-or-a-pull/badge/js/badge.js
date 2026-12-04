BADGE.create({
  title: "FORCE AS A PUSH OR A PULL",
  class: 9,
  chapter: 6,
  topic: 1,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 1'],
  formula: "push / pull",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    H.sphere(C, C + 35, 34, 0);
    H.arrow(C - 220, C + 35, C - 60, C + 35, p.pos, 18);
    H.arrow(C + 60, C + 35, C + 220, C + 35, p.neg, 18);
  },
});
