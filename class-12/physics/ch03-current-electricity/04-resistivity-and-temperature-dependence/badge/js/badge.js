/* Badge: Resistivity Ranger. A carbon resistor with colour bands above a length of wire.
   Drawn with the shared engine (badge-engine.js). */
BADGE.create({
  title: 'RESISTIVITY',
  chapter: 3,
  topic: 4,
  backLines: ['Resistivity and Its', 'Temperature Dependence'],
  formula: 'R = ρL/A',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 90;
    // leads and resistor body
    H.line([[C - 290, cy], [C - 170, cy]], p.white, 12);
    H.line([[C + 170, cy], [C + 290, cy]], p.white, 12);
    H.line([[C - 150, cy], [C + 150, cy]], p.line, 90);
    // colour bands
    H.line([[C - 90, cy - 44], [C - 90, cy + 44]], p.pos, 22);
    H.line([[C - 30, cy - 44], [C - 30, cy + 44]], p.neg, 22);
    H.line([[C + 30, cy - 44], [C + 30, cy + 44]], p.pos, 22);
    H.line([[C + 100, cy - 44], [C + 100, cy + 44]], p.white, 16);
    // wire of length L with arrow
    H.arrow(C - 200, cy + 130, C + 200, cy + 130, p.white, 9);
    H.text('L', C, cy + 180, 52, p.white, true);
  },
});
