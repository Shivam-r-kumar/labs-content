(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const amine = document.getElementById('amine');
  const comparison = document.getElementById('comparison');
  const alkylHalide = document.getElementById('alkylHalide');
  const acylAgent = document.getElementById('acylAgent');
  const equivalents = document.getElementById('s0');
  const data = {
    methylamine: { name: 'Methylamine', cls: 'Primary', groups: 1, gasRank: 3, waterRank: 2 },
    dimethylamine: { name: 'Dimethylamine', cls: 'Secondary', groups: 2, gasRank: 2, waterRank: 1 },
    trimethylamine: { name: 'Trimethylamine', cls: 'Tertiary', groups: 3, gasRank: 1, waterRank: 3 },
    aniline: { name: 'Aniline', cls: 'Primary aromatic', groups: 1, aromatic: true }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function result() {
    const item = data[amine.value];
    const mode = experiment.value;
    if (mode === 'basicity') {
      if (item.aromatic) return { order: 'Resonance-weakened base', outcome: 'Lone pair delocalised', detail: 'Aniline is much less basic than comparable aliphatic amines because its nitrogen lone pair is delocalised into the aromatic ring.' };
      const order = comparison.value === 'water'
        ? '2° > 1° > 3° > NH₃'
        : '3° > 2° > 1° > NH₃';
      return { order, outcome: item.cls + ' amine', detail: comparison.value === 'water'
        ? 'In aqueous solution, solvation of the conjugate acid affects the order; for methylamines, the secondary amine is commonly more basic than primary, then tertiary.'
        : 'In the gas phase, the electron-releasing inductive effect makes the tertiary amine the strongest of this simple methylamine series. Solvent changes the observed order.' };
    }
    if (mode === 'alkylation') {
      const totalGroups = item.groups + Number(equivalents.value);
      const product = totalGroups >= 4 ? 'Quaternary ammonium salt' : totalGroups === 3 ? 'Tertiary amine' : totalGroups === 2 ? 'Secondary amine' : 'Primary amine';
      return { order: Number(equivalents.value) + ' equivalent' + (Number(equivalents.value) === 1 ? '' : 's'), outcome: product, detail: 'Alkylation can continue stepwise: primary → secondary → tertiary → quaternary ammonium salt. Further alkylation can produce mixtures, so the slider is a conceptual sequence rather than a yield prediction.' };
    }
    if (mode === 'acylation') {
      const reacts = item.groups < 3;
      return { order: acylAgent.value === 'anhydride' ? 'Acetic anhydride' : 'Acetyl chloride', outcome: reacts ? 'Amide formed' : 'No N–H · no acylation', detail: reacts
        ? 'Primary and secondary amines contain an N–H bond and can undergo acylation to form an amide.'
        : 'A tertiary amine has no N–H bond, so it does not form an amide by this N-acylation route.' };
    }
    const positive = item.groups === 1;
    return { order: 'CHCl₃ + alcoholic KOH · heat', outcome: positive ? 'Isocyanide product' : 'Negative test', detail: positive
      ? 'Primary amines (including aniline) give the carbylamine reaction in the classical test; secondary and tertiary amines do not.'
      : 'Only primary amines give the carbylamine test. This is a virtual model; never smell or attempt this reaction outside a properly equipped, supervised laboratory.' };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const item = data[amine.value];
    const q = result();
    const cx = w / 2;
    const cy = h * 0.52;
    const mode = experiment.value;
    L.pill(ctx, mode === 'basicity' ? 'COMPARE CONJUGATE-ACID FORMATION' : mode === 'carbylamine' ? 'CARBYLAMINE TEST · VIRTUAL MODEL' : mode.toUpperCase() + ' · AMINE TRANSFORMATION', cx, 56);

    if (mode === 'basicity') {
      const order = comparison.value === 'water' ? ['dimethylamine', 'methylamine', 'trimethylamine'] : ['trimethylamine', 'dimethylamine', 'methylamine'];
      order.forEach((key, index) => {
        const y = cy - 80 + index * 64;
        const score = data[key].groups === 3 ? (comparison.value === 'water' ? 56 : 92) : data[key].groups === 2 ? (comparison.value === 'water' ? 92 : 76) : (comparison.value === 'water' ? 76 : 58);
        L.text(ctx, data[key].cls + ' amine', cx - 125, y, 12, L.ink, 'left');
        ctx.fillStyle = '#e5ebef';
        ctx.beginPath();
        ctx.roundRect(cx - 10, y - 8, 205, 16, 8);
        ctx.fill();
        ctx.fillStyle = key === amine.value ? L.red : L.teal;
        ctx.beginPath();
        ctx.roundRect(cx - 10, y - 8, 205 * score / 100, 16, 8);
        ctx.fill();
      });
      if (item.aromatic) {
        L.particle(ctx, cx, cy + 120, 25, L.red);
        L.text(ctx, 'aniline · resonance', cx + 12, cy + 120, 12, L.ink, 'left');
      }
      L.text(ctx, 'qualitative relative order · not a pKₐ scale', cx, h * 0.88, 12, L.muted);
    } else {
      const boxW = Math.min(w * 0.34, 220);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = L.line;
      ctx.lineWidth = 1.5;
      [cx - boxW - 24, cx + 24].forEach((x) => {
        ctx.beginPath();
        ctx.roundRect(x, cy - 44, boxW, 88, 14);
        ctx.fill();
        ctx.stroke();
      });
      L.text(ctx, item.name, cx - boxW / 2 - 24, cy - 10, 13, L.red);
      const reagentLabel = mode === 'alkylation' ? alkylHalide.value + 'Br'
        : mode === 'acylation' ? (acylAgent.value === 'anhydride' ? '(CH₃CO)₂O' : 'CH₃COCl')
          : mode === 'carbylamine' ? 'CHCl₃ + KOH' : 'reaction';
      L.text(ctx, reagentLabel, cx - boxW / 2 - 24, cy + 18, 12, L.muted);
      L.text(ctx, q.outcome, cx + boxW / 2 + 24, cy - 6, 12, L.teal);
      L.text(ctx, 'model product', cx + boxW / 2 + 24, cy + 19, 11, L.muted);
      L.line(ctx, cx - 20, cy, cx + 20, cy, L.gold, 4);
      ctx.beginPath();
      ctx.moveTo(cx + 20, cy);
      ctx.lineTo(cx + 8, cy - 7);
      ctx.lineTo(cx + 8, cy + 7);
      ctx.closePath();
      ctx.fillStyle = L.gold;
      ctx.fill();
      if (mode === 'carbylamine' && item.groups === 1) L.text(ctx, 'R–NC', cx, cy + 88, 18, L.red);
      L.text(ctx, 'reaction scheme · no quantities or lab procedure', cx, h * 0.88, 12, L.muted);
    }
    if (running) L.text(ctx, 'reaction view ' + (motion % 2 ? '·' : ''), cx, h * 0.94, 11, L.muted);
  }

  function update() {
    const item = data[amine.value];
    const q = result();
    comparison.disabled = experiment.value !== 'basicity';
    alkylHalide.disabled = experiment.value !== 'alkylation';
    acylAgent.disabled = experiment.value !== 'acylation';
    equivalents.disabled = experiment.value !== 'alkylation';
    document.getElementById('v0').textContent = equivalents.value;
    document.getElementById('r1').textContent = item.cls + ' amine';
    document.getElementById('r2').textContent = q.order;
    document.getElementById('r3').textContent = q.outcome;
    document.getElementById('formula').textContent = experiment.value === 'basicity'
      ? 'Relative basicity depends on electron donation, resonance and solvation of the conjugate acid.'
      : experiment.value === 'carbylamine'
        ? 'Primary amine + CHCl₃ + alcoholic KOH → isocyanide (R–NC) in the classical test.'
        : experiment.value === 'acylation'
          ? 'RNH₂ / R₂NH + acylating agent → amide; a tertiary amine lacks N–H.'
          : 'Amine + alkyl halide → further N-alkylation; exhaustive alkylation can give a quaternary ammonium salt.';
    document.getElementById('explain').textContent = q.detail;
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, amine, comparison, alkylHalide, acylAgent].forEach((el) => el.addEventListener('change', update));
  equivalents.addEventListener('input', update);
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause reaction' : 'Run reaction model';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'basicity';
    amine.value = 'methylamine';
    comparison.value = 'water';
    alkylHalide.value = 'methyl';
    acylAgent.value = 'acetylChloride';
    equivalents.value = 1;
    document.getElementById('toggle').textContent = 'Run reaction model';
    update();
  });
  update();
})();
