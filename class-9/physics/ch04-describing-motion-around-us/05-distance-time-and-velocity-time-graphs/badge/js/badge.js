BADGE.create({
  title: "DISTANCE–TIME AND VELOCITY–TIME GRAPHS",
  class: 9,
  chapter: 4,
  topic: 5,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 5'],
  formula: "gradient = speed",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    H.line([[C - 220, C + 100], [C + 220, C + 100]], p.line, 12);
    H.arrow(C - 160, C + 35, C + 150, C + 35, p.pos, 14);
    H.sphere(C + 165, C + 35, 25, 1);
  },
});
