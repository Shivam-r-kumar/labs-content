(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const amine = document.getElementById('amine');
  const compounds = {
    methylamine: { name: 'Methylamine', groups: 1, type: 'Aliphatic', formula: 'CH₃NH₂', groupsText: ['CH₃'] },
    dimethylamine: { name: 'Dimethylamine', groups: 2, type: 'Aliphatic', formula: '(CH₃)₂NH', groupsText: ['CH₃', 'CH₃'] },
    trimethylamine: { name: 'Trimethylamine', groups: 3, type: 'Aliphatic', formula: '(CH₃)₃N', groupsText: ['CH₃', 'CH₃', 'CH₃'] },
    aniline: { name: 'Aniline', groups: 1, type: 'Aromatic', formula: 'C₆H₅NH₂', groupsText: ['C₆H₅'], aromatic: true }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const item = compounds[amine.value];
    const cx = w / 2;
    const cy = h * 0.52;
    const radius = Math.max(19, Math.min(28, w * 0.055));
    L.pill(ctx, experiment.value === 'classify' ? 'COUNT CARBON GROUPS ATTACHED TO N' : 'INSPECT THE NITROGEN LONE PAIR', cx, 56);

    if (item.aromatic) {
      const ringX = cx - Math.min(w * 0.2, 125);
      const ringR = Math.min(w * 0.12, 72);
      const points = [];
      for (let i = 0; i < 6; i++) points.push([ringX + Math.cos(i * Math.PI / 3) * ringR, cy + Math.sin(i * Math.PI / 3) * ringR]);
      for (let i = 0; i < 6; i++) L.line(ctx, points[i][0], points[i][1], points[(i + 1) % 6][0], points[(i + 1) % 6][1], L.red, 4);
      ctx.beginPath();
      ctx.arc(ringX, cy, ringR * 0.65, 0, Math.PI * 2);
      ctx.strokeStyle = L.red;
      ctx.lineWidth = 2;
      ctx.stroke();
      L.text(ctx, 'phenyl ring', ringX, cy + ringR + 25, 12, L.muted);
      L.line(ctx, ringX + ringR, cy, cx - radius, cy, L.ink, 3);
      L.particle(ctx, cx, cy, radius, L.teal);
      L.text(ctx, 'N', cx, cy, 17, '#ffffff', 'center', 800);
      L.text(ctx, 'H', cx + 30, cy - 30, 13, L.ink);
      L.text(ctx, 'H', cx + 30, cy + 30, 13, L.ink);
      L.particle(ctx, cx + 5, cy - radius - 25, 4, L.gold);
      L.particle(ctx, cx + 17, cy - radius - 25, 4, L.gold);
      if (experiment.value === 'lonepair') {
        L.line(ctx, cx - radius - 10, cy - 18, ringX + ringR + 5, cy - 28, L.gold, 3);
        L.text(ctx, 'lone pair can conjugate with ring', cx, cy + ringR + 55, 12, L.ink);
      }
    } else {
      L.particle(ctx, cx, cy, radius, L.teal);
      L.text(ctx, 'N', cx, cy, 17, '#ffffff', 'center', 800);
      const angles = item.groups === 1 ? [Math.PI] : item.groups === 2 ? [Math.PI, 0] : [-Math.PI / 2, Math.PI * 5 / 6, Math.PI / 6];
      item.groupsText.forEach((group, i) => {
        const angle = angles[i];
        const x = cx + Math.cos(angle) * Math.min(w * 0.22, 145);
        const y = cy + Math.sin(angle) * Math.min(h * 0.2, 120);
        L.line(ctx, cx, cy, x, y, L.ink, 3);
        L.particle(ctx, x, y, radius + 3, L.red);
        L.text(ctx, group, x, y, 11, '#ffffff', 'center', 750);
      });
      for (let i = 0; i < 3 - item.groups; i++) {
        const x = cx + radius + 24;
        const y = cy - 26 + i * 48;
        L.line(ctx, cx + radius - 3, cy, x, y, L.ink, 2);
        L.text(ctx, 'H', x + 12, y, 13, L.ink);
      }
      L.particle(ctx, cx - 5, cy - radius - 25, 4, L.gold);
      L.particle(ctx, cx + 7, cy - radius - 25, 4, L.gold);
      if (experiment.value === 'lonepair') L.text(ctx, 'lone pair on N', cx, cy + radius + 53, 12, L.ink);
    }

    L.text(ctx, item.formula, cx, h * 0.88, 16, L.ink);
    if (running) L.text(ctx, 'structure view · ' + (motion % 2 ? 'A' : 'B'), cx, h * 0.94, 11, L.muted);
  }

  function update() {
    const item = compounds[amine.value];
    const classes = ['Primary', 'Secondary', 'Tertiary'];
    const classification = classes[item.groups - 1];
    document.getElementById('r1').textContent = classification + ' · ' + item.groups + ' C group' + (item.groups === 1 ? '' : 's');
    document.getElementById('r2').textContent = item.type + ' amine';
    document.getElementById('r3').textContent = item.aromatic ? 'Lone pair conjugated' : 'Lone pair on N';
    document.getElementById('formula').textContent = item.name + ' · ' + item.formula + ' · nitrogen has ' + (3 - item.groups) + ' N–H bond' + (item.groups === 2 ? '' : 's') + ' in this simplified structure.';
    document.getElementById('explain').textContent = experiment.value === 'classify'
      ? 'Amine class is set by the number of carbon groups directly attached to nitrogen: one is primary, two secondary, three tertiary. Aniline is a primary aromatic amine.'
      : item.aromatic
        ? 'In aniline, the nitrogen lone pair can overlap with the benzene π system and become delocalised. This is different from the more localised lone pair in an aliphatic amine.'
        : 'The nitrogen lone pair is localised on N in this aliphatic amine model. It is the electron pair involved when the amine acts as a base or nucleophile.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, amine].forEach((el) => el.addEventListener('change', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause animation' : 'Animate structure';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'classify';
    amine.value = 'methylamine';
    document.getElementById('toggle').textContent = 'Animate structure';
    update();
  });
  update();
})();
