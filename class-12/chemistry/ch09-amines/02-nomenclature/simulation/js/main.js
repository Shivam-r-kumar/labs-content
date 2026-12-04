(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const compound = document.getElementById('compound');
  const compounds = {
    methylamine: { iupac: 'Methanamine', common: 'Methylamine', formula: 'CH₃NH₂', carbons: 1, groups: 1, primary: true },
    ethylamine: { iupac: 'Ethanamine', common: 'Ethylamine', formula: 'CH₃CH₂NH₂', carbons: 2, groups: 1, primary: true },
    propan1: { iupac: 'Propan-1-amine', common: 'n-Propylamine', formula: 'CH₃CH₂CH₂NH₂', carbons: 3, groups: 1, primary: true, position: 0 },
    propan2: { iupac: 'Propan-2-amine', common: 'Isopropylamine', formula: '(CH₃)₂CHNH₂', carbons: 3, groups: 1, primary: true, position: 1 },
    dimethylethyl: { iupac: 'N,N-Dimethylethanamine', common: 'Ethyl dimethylamine', formula: 'CH₃CH₂N(CH₃)₂', carbons: 4, groups: 3, primary: false },
    aniline: { iupac: 'Benzenamine', common: 'Aniline', formula: 'C₆H₅NH₂', carbons: 6, groups: 1, primary: true, aromatic: true }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const item = compounds[compound.value];
    const cx = w / 2;
    const cy = h * 0.52;
    const radius = Math.max(18, Math.min(25, w * 0.05));
    L.pill(ctx, experiment.value === 'structureName' ? 'READ THE STRUCTURE → IDENTIFY THE NAME' : 'READ THE NAME → BUILD THE SKELETON', cx, 56);

    if (item.aromatic) {
      const ringX = cx - 95;
      const ringR = 62;
      const points = [];
      for (let i = 0; i < 6; i++) points.push([ringX + Math.cos(i * Math.PI / 3) * ringR, cy + Math.sin(i * Math.PI / 3) * ringR]);
      for (let i = 0; i < 6; i++) L.line(ctx, points[i][0], points[i][1], points[(i + 1) % 6][0], points[(i + 1) % 6][1], L.red, 4);
      ctx.beginPath();
      ctx.arc(ringX, cy, 38, 0, Math.PI * 2);
      ctx.strokeStyle = L.red;
      ctx.lineWidth = 2;
      ctx.stroke();
      L.line(ctx, ringX + ringR, cy, cx - 25, cy, L.ink, 3);
      L.particle(ctx, cx, cy, radius, L.teal);
      L.text(ctx, 'NH₂', cx, cy, 12, '#ffffff', 'center', 800);
    } else if (item.groups === 3) {
      const points = [[cx - 100, cy], [cx + 100, cy], [cx, cy - 80]];
      points.forEach((point, index) => {
        L.line(ctx, cx, cy, point[0], point[1], L.ink, 3);
        L.particle(ctx, point[0], point[1], radius + 4, L.red);
        L.text(ctx, index === 0 ? 'CH₃' : index === 1 ? 'CH₃' : 'CH₂CH₃', point[0], point[1], 9, '#ffffff', 'center', 750);
      });
      L.particle(ctx, cx, cy, radius, L.teal);
      L.text(ctx, 'N', cx, cy, 16, '#ffffff', 'center', 800);
    } else {
      const count = item.carbons;
      const step = Math.min(82, w * 0.17);
      const startX = cx - step * (count - 1) / 2;
      const carbonPoints = [];
      for (let i = 0; i < count; i++) carbonPoints.push([startX + i * step, cy + ((i % 2) ? -16 : 16)]);
      for (let i = 0; i < count - 1; i++) L.line(ctx, carbonPoints[i][0], carbonPoints[i][1], carbonPoints[i + 1][0], carbonPoints[i + 1][1], L.ink, 3);
      carbonPoints.forEach((point, i) => {
        L.particle(ctx, point[0], point[1], radius, L.red);
        L.text(ctx, count === 1 ? 'CH₃' : 'C' + (i + 1), point[0], point[1], 10, '#ffffff', 'center', 750);
      });
      const anchor = carbonPoints[item.position === undefined ? 0 : item.position];
      const nx = anchor[0];
      const ny = anchor[1] - 78;
      L.line(ctx, anchor[0], anchor[1], nx, ny + radius, L.ink, 3);
      L.particle(ctx, nx, ny, radius, L.teal);
      L.text(ctx, 'NH₂', nx, ny, 10, '#ffffff', 'center', 800);
      L.text(ctx, item.position === 1 ? 'amine at C-2' : 'amine at C-1', cx, cy + 110, 12, L.muted);
    }
    L.text(ctx, item.formula, cx, h * 0.86, 15, L.ink);
    L.text(ctx, experiment.value === 'structureName' ? item.iupac : item.common, cx, h * 0.92, 13, L.muted);
    if (running) L.text(ctx, 'structure highlighted ' + (motion % 2 ? '·' : ''), cx, h * 0.96, 10, L.muted);
  }

  function update() {
    const item = compounds[compound.value];
    const className = item.groups === 1 ? 'Primary amine' : item.groups === 2 ? 'Secondary amine' : 'Tertiary amine';
    document.getElementById('r1').textContent = item.iupac;
    document.getElementById('r2').textContent = item.common;
    document.getElementById('r3').textContent = className + (item.aromatic ? ' · aromatic' : '');
    document.getElementById('formula').textContent = item.formula + ' · ' + item.carbons + ' carbon atom' + (item.carbons === 1 ? '' : 's') + ' in the structure shown.';
    document.getElementById('explain').textContent = experiment.value === 'structureName'
      ? 'Use the longest carbon chain attached to nitrogen as the parent amine. Number the chain to give the amino group the lowest possible locant; groups attached directly to N use the N- prefix.'
      : 'The selected name maps to the structure shown. For secondary and tertiary amines, name substituents attached to nitrogen with N- locants; aromatic C₆H₅NH₂ is commonly called aniline.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, compound].forEach((el) => el.addEventListener('change', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause display' : 'Show structure';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'structureName';
    compound.value = 'methylamine';
    document.getElementById('toggle').textContent = 'Show structure';
    update();
  });
  update();
})();
