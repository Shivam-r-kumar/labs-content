BADGE.create({
  title: "EVERYDAY APPLICATIONS",
  class: 9,
  chapter: 7,
  topic: 6,
  backLines: ['CLASS 9 PHYSICS', 'TOPIC 6'],
  formula: "MA = length / height",
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C;
    H.line([[C - 210, C + 85], [C + 210, C - 15]], p.line, 18);
    H.arrow(C - 150, C + 25, C - 150, C - 105, p.pos, 16);
    H.arrow(C + 140, C - 5, C + 140, C - 115, p.neg, 16);
  },
});
