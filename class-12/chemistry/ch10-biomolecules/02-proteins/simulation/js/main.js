(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const residues = document.getElementById('s0');
  const temperature = document.getElementById('s1');
  const ph = document.getElementById('s2');
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function denaturation() {
    const heatStress = Math.max(0, (Number(temperature.value) - 42) * 1.35);
    const acidStress = Math.max(0, (4 - Number(ph.value)) * 7);
    const alkaliStress = Math.max(0, (Number(ph.value) - 9) * 7);
    return Math.min(100, Math.round(heatStress + acidStress + alkaliStress));
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const n = Number(residues.value);
    const severity = experiment.value === 'denature' ? denaturation() : 0;
    const cx = w / 2;
    const cy = h * 0.51;
    const span = Math.min(w * 0.72, 560);
    L.pill(ctx, experiment.value === 'peptide' ? 'POLYPEPTIDE · PRIMARY STRUCTURE' : 'FOLDING RESPONSE · SIMPLIFIED MODEL', cx, 54);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      let x;
      let y;
      if (severity < 30) {
        const a = t * Math.PI * 4 + motion * 0.018;
        x = cx + Math.cos(a) * span * 0.22;
        y = cy + Math.sin(a) * h * 0.18;
      } else {
        x = cx - span / 2 + t * span;
        const disorder = severity / 100;
        y = cy + Math.sin(t * Math.PI * 8 + motion * 0.025) * h * (0.04 + disorder * 0.13);
      }
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = L.teal;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      let x;
      let y;
      if (severity < 30) {
        const a = t * Math.PI * 4 + motion * 0.018;
        x = cx + Math.cos(a) * span * 0.22;
        y = cy + Math.sin(a) * h * 0.18;
      } else {
        x = cx - span / 2 + t * span;
        y = cy + Math.sin(t * Math.PI * 8 + motion * 0.025) * h * (0.04 + (severity / 100) * 0.13);
      }
      L.particle(ctx, x, y, Math.max(8, Math.min(16, span / (n * 1.8))), i % 2 ? L.red : L.gold);
      L.text(ctx, i === 0 ? 'NH₂' : i === n - 1 ? 'COOH' : 'R', x, y + 25, 10, L.ink);
    }
    const label = experiment.value === 'peptide'
      ? 'Each link is a peptide bond'
      : severity < 20 ? 'Folded shape retained in this model' : severity < 70 ? 'Some folding disrupted' : 'Extensive unfolding';
    L.text(ctx, label, cx, h * 0.83, 14, severity >= 70 ? L.red : L.muted);
    L.text(ctx, 'Residue chain', cx, h * 0.91, 12, L.muted);
  }

  function update() {
    const n = Number(residues.value);
    const bonds = n - 1;
    const severity = denaturation();
    temperature.disabled = experiment.value !== 'denature';
    ph.disabled = experiment.value !== 'denature';
    const state = experiment.value === 'peptide'
      ? 'Peptide chain'
      : severity < 20 ? 'Folded' : severity < 70 ? 'Partly unfolded' : 'Denatured model';
    document.getElementById('v0').textContent = n;
    document.getElementById('v1').textContent = temperature.value + ' °C';
    document.getElementById('v2').textContent = Number(ph.value).toFixed(1);
    document.getElementById('r1').textContent = n;
    document.getElementById('r2').textContent = bonds;
    document.getElementById('r3').textContent = state;
    document.getElementById('formula').textContent = experiment.value === 'peptide'
      ? n + ' amino-acid residues form a linear model with ' + bonds + ' peptide bonds.'
      : 'Estimated disruption in this teaching model: ' + severity + '%. Denaturation changes higher-order folding, not the amino-acid sequence.';
    document.getElementById('explain').textContent = experiment.value === 'peptide'
      ? 'Amino acids join by condensation to form peptide bonds. The sequence of residues is the primary structure; each additional residue adds one bond to a linear chain.'
      : 'Heat and strongly acidic or basic conditions can disrupt interactions that maintain protein shape. The percentage is illustrative, not a measured value; primary structure is not shown as broken.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 300;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  experiment.addEventListener('change', update);
  [residues, temperature, ph].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause animation' : 'Animate chain';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'peptide';
    residues.value = 6;
    temperature.value = 60;
    ph.value = 7;
    document.getElementById('toggle').textContent = 'Animate chain';
    update();
  });
  update();
})();
