(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const compound = document.getElementById('compound');
  const reagent = document.getElementById('reagent');
  const alkyl = document.getElementById('alkyl');
  const progress = document.getElementById('s0');
  const nitro = {
    nitrobenzene: { name: 'Nitrobenzene', product: 'Aniline', formula: 'C₆H₅NO₂ → C₆H₅NH₂' },
    nitroethane: { name: 'Nitroethane', product: 'Ethanamine', formula: 'CH₃CH₂NO₂ → CH₃CH₂NH₂' }
  };
  const alkylHalides = {
    ethyl: { name: 'Bromoethane', product: 'Ethanamine', formula: 'CH₃CH₂Br → CH₃CH₂NH₂' },
    propyl: { name: '1-Bromopropane', product: 'Propan-1-amine', formula: 'CH₃CH₂CH₂Br → CH₃CH₂CH₂NH₂' }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function current() {
    return experiment.value === 'gabriel' ? alkylHalides[alkyl.value] : nitro[compound.value];
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const item = current();
    const gabriel = experiment.value === 'gabriel';
    const ratio = Number(progress.value) / 100;
    const cx = w / 2;
    const cy = h * 0.5;
    const boxW = Math.min(w * 0.32, 205);
    L.pill(ctx, gabriel ? 'GABRIEL SYNTHESIS · PRIMARY ALIPHATIC AMINE' : 'REDUCTION OF A NITRO COMPOUND', cx, 56);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = L.line;
    ctx.lineWidth = 1.5;
    [cx - boxW - 25, cx + 25].forEach((x) => {
      ctx.beginPath();
      ctx.roundRect(x, cy - 43, boxW, 88, 14);
      ctx.fill();
      ctx.stroke();
    });
    L.text(ctx, gabriel ? 'R–Br' : item.name, cx - boxW / 2 - 25, cy - 8, 14, L.red);
    L.text(ctx, gabriel ? 'K-phthalimide' : reagent.value, cx - boxW / 2 - 25, cy + 18, 12, L.muted);
    L.text(ctx, item.product, cx + boxW / 2 + 25, cy - 8, 14, L.teal);
    L.text(ctx, gabriel ? 'primary amine' : 'reduction product', cx + boxW / 2 + 25, cy + 18, 11, L.muted);
    L.line(ctx, cx - 18, cy, cx + 18, cy, L.gold, 4);
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx + 7, cy - 7);
    ctx.lineTo(cx + 7, cy + 7);
    ctx.closePath();
    ctx.fillStyle = L.gold;
    ctx.fill();
    ctx.fillStyle = '#e5ebef';
    ctx.beginPath();
    ctx.roundRect(w * 0.18, h * 0.76, w * 0.64, 15, 8);
    ctx.fill();
    ctx.fillStyle = L.teal;
    ctx.beginPath();
    ctx.roundRect(w * 0.18, h * 0.76, w * 0.64 * ratio, 15, 8);
    ctx.fill();
    for (let i = 0; i < Math.round(ratio * 10); i++) L.particle(ctx, cx - 45 + i * 10, cy + 82 + Math.sin(motion * 0.08 + i) * 4, 4, L.gold);
    L.text(ctx, 'modelled conversion ' + progress.value + '%', cx, h * 0.85, 13, L.muted);
    L.text(ctx, item.formula, cx, h * 0.92, 12, L.ink);
  }

  function update() {
    const gabriel = experiment.value === 'gabriel';
    const item = current();
    compound.disabled = gabriel;
    reagent.disabled = gabriel;
    alkyl.disabled = !gabriel;
    document.getElementById('v0').textContent = progress.value + '%';
    document.getElementById('r1').textContent = item.name;
    document.getElementById('r2').textContent = gabriel ? 'Gabriel synthesis' : 'Nitro-group reduction';
    document.getElementById('r3').textContent = item.product;
    document.getElementById('formula').textContent = gabriel
      ? item.formula + ' · This route gives a primary aliphatic amine.'
      : item.formula + ' · ' + reagent.value + ' is the selected reducing system.';
    document.getElementById('explain').textContent = gabriel
      ? 'Gabriel synthesis uses a phthalimide derivative to prepare a primary aliphatic amine from an alkyl halide. It is not a route to aromatic primary amines and avoids repeated alkylation.'
      : 'Reduction converts the nitro group (–NO₂) to an amino group (–NH₂). Different reducing systems can be used; the slider only animates an illustrative conversion and is not a yield prediction.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, compound, reagent, alkyl].forEach((el) => el.addEventListener('change', update));
  progress.addEventListener('input', update);
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause preparation' : 'Run preparation';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'reduction';
    compound.value = 'nitrobenzene';
    reagent.value = 'Sn/HCl';
    alkyl.value = 'ethyl';
    progress.value = 65;
    document.getElementById('toggle').textContent = 'Run preparation';
    update();
  });
  update();
})();
