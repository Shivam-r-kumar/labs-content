(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const amine = document.getElementById('amine');
  const coupler = document.getElementById('coupler');
  const replacement = document.getElementById('replacement');
  const temperature = document.getElementById('s0');
  const progress = document.getElementById('s1');
  const ph = document.getElementById('s2');
  const substrates = {
    aniline: { name: 'Aniline', formula: 'C₆H₅NH₂', aromatic: true },
    toluidine: { name: 'p-Toluidine', formula: 'CH₃C₆H₄NH₂', aromatic: true },
    methylamine: { name: 'Methylamine', formula: 'CH₃NH₂', aromatic: false }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function result() {
    const substrate = substrates[amine.value];
    const mode = experiment.value;
    const temp = Number(temperature.value);
    const currentPh = Number(ph.value);
    if (mode === 'diazotisation') {
      const suitable = substrate.aromatic && temp <= 5;
      return {
        starting: substrate.name,
        reaction: 'Diazotisation',
        status: suitable ? 'Arenediazonium salt' : substrate.aromatic ? 'Keep cold (0–5 °C)' : 'No stable aryl diazonium',
        product: suitable ? 'Ar–N₂⁺Cl⁻' : 'Not formed in this model',
        suitable,
        detail: substrate.aromatic
          ? suitable ? 'A primary aromatic amine forms an arenediazonium salt with nitrous acid under cold conditions. The 0–5 °C range helps the salt remain stable.'
            : 'Arenediazonium salts are prepared cold because they are more stable at low temperature and can decompose on warming.'
          : 'This is a primary aliphatic amine. Its diazonium intermediate is unstable and does not give a stable arenediazonium salt in this model.'
      };
    }
    if (mode === 'coupling') {
      const suitablePh = coupler.value === 'phenol' ? currentPh >= 8 : currentPh >= 4 && currentPh <= 6;
      const suitable = substrate.aromatic && suitablePh;
      return {
        starting: substrate.name + ' diazonium salt',
        reaction: 'Azo coupling · ' + (coupler.value === 'phenol' ? 'phenol' : 'aniline'),
        status: suitable ? 'Azo dye forms' : substrate.aromatic ? 'Adjust pH for coupling partner' : 'No stable diazonium partner',
        product: suitable ? 'Ar–N=N–Ar′' : 'Little / no coupling',
        suitable,
        detail: !substrate.aromatic
          ? 'A stable arenediazonium ion is the required electrophile for this coupling model.'
          : coupler.value === 'phenol'
            ? 'Phenol couples most effectively in a weakly alkaline medium in this simplified model; the pH control changes the predicted coupling response.'
            : 'Aniline couples most effectively under mildly acidic conditions in this simplified model; the pH control changes the predicted response.'
      };
    }
    const group = replacement.value;
    const name = { Cl: 'chlorobenzene', Br: 'bromobenzene', CN: 'benzonitrile', I: 'iodobenzene', OH: 'phenol', H: 'benzene' }[group];
    const suitable = substrate.aromatic;
    return {
      starting: substrate.name + ' diazonium salt',
      reaction: 'Diazonium-group substitution',
      status: suitable ? 'Synthetic replacement' : 'Requires aryl diazonium',
      product: suitable ? 'Ar–' + group + ' · ' + name : 'Not available in this model',
      suitable,
      detail: suitable
        ? 'The diazonium group can be replaced by different groups, making arenediazonium salts useful intermediates for aromatic synthesis. The selected group illustrates the product class.'
        : 'This conversion requires an arenediazonium intermediate; a stable aryl diazonium salt is not formed from the selected aliphatic amine.'
    };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const q = result();
    const cx = w / 2;
    const cy = h * 0.51;
    const left = cx - Math.min(w * 0.23, 150);
    const right = cx + Math.min(w * 0.23, 150);
    L.pill(ctx, experiment.value === 'diazotisation' ? 'COLD DIAZOTISATION' : experiment.value === 'coupling' ? 'AZO COUPLING' : 'SYNTHETIC SUBSTITUTION', cx, 56);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = L.line;
    ctx.lineWidth = 1.5;
    [left - 82, right - 82].forEach((x) => {
      ctx.beginPath();
      ctx.roundRect(x, cy - 48, 164, 96, 14);
      ctx.fill();
      ctx.stroke();
    });
    L.text(ctx, q.starting, left, cy - 10, 12, L.red);
    L.text(ctx, experiment.value === 'diazotisation' ? 'NaNO₂ / HCl · cold' : experiment.value === 'coupling' ? coupler.value : 'replace N₂⁺', left, cy + 17, 11, L.muted);
    L.text(ctx, q.product, right, cy - 7, 12, q.suitable ? L.teal : L.muted);
    L.text(ctx, q.status, right, cy + 19, 10, q.suitable ? L.ink : L.red);
    L.line(ctx, left + 92, cy, right - 92, cy, L.gold, 4);
    ctx.beginPath();
    ctx.moveTo(right - 92, cy);
    ctx.lineTo(right - 105, cy - 8);
    ctx.lineTo(right - 105, cy + 8);
    ctx.closePath();
    ctx.fillStyle = L.gold;
    ctx.fill();
    if (experiment.value === 'coupling' && q.suitable) {
      const strength = Number(progress.value) / 100;
      ctx.fillStyle = 'rgba(214,91,71,' + (0.18 + strength * 0.72) + ')';
      ctx.beginPath();
      ctx.roundRect(cx - 45, cy + 76, 90, 28, 12);
      ctx.fill();
      L.text(ctx, 'azo dye colour', cx, cy + 90, 11, '#ffffff');
    }
    ctx.fillStyle = '#e5ebef';
    ctx.beginPath();
    ctx.roundRect(w * 0.18, h * 0.78, w * 0.64, 14, 7);
    ctx.fill();
    ctx.fillStyle = q.suitable ? L.teal : L.red;
    ctx.beginPath();
    ctx.roundRect(w * 0.18, h * 0.78, w * 0.64 * (Number(progress.value) / 100), 14, 7);
    ctx.fill();
    L.text(ctx, 'modelled reaction progress ' + progress.value + '%', cx, h * 0.87, 12, L.muted);
    if (experiment.value === 'diazotisation') L.text(ctx, 'temperature ' + temperature.value + ' °C', cx, h * 0.93, 12, L.ink);
    if (experiment.value === 'coupling') L.text(ctx, 'pH ' + Number(ph.value).toFixed(1), cx, h * 0.93, 12, L.ink);
    if (running) L.text(ctx, 'reaction animation ' + (motion % 2 ? '·' : ''), cx, h * 0.97, 10, L.muted);
  }

  function update() {
    const mode = experiment.value;
    const q = result();
    const diazotisation = mode === 'diazotisation';
    const coupling = mode === 'coupling';
    coupler.disabled = !coupling;
    replacement.disabled = mode !== 'substitution';
    temperature.disabled = !diazotisation;
    ph.disabled = !coupling;
    document.getElementById('v0').textContent = temperature.value + ' °C';
    document.getElementById('v1').textContent = progress.value + '%';
    document.getElementById('v2').textContent = Number(ph.value).toFixed(1);
    document.getElementById('r1').textContent = q.starting;
    document.getElementById('r2').textContent = q.reaction + ' · ' + q.product;
    document.getElementById('r3').textContent = q.status;
    document.getElementById('formula').textContent = mode === 'diazotisation'
      ? 'ArNH₂ + NaNO₂ + 2HCl → ArN₂⁺Cl⁻ + NaCl + 2H₂O (cold, aqueous conditions).'
      : mode === 'coupling'
        ? 'ArN₂⁺ + activated aromatic ring → Ar–N=N–Ar′ (azo compound).'
        : 'ArN₂⁺ → Ar–X · diazonium salts allow replacement of the amino-derived group.';
    document.getElementById('explain').textContent = q.detail;
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, amine, coupler, replacement].forEach((el) => el.addEventListener('change', update));
  [temperature, progress, ph].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause reaction' : 'Run reaction';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'diazotisation';
    amine.value = 'aniline';
    coupler.value = 'phenol';
    replacement.value = 'Cl';
    temperature.value = 5;
    progress.value = 70;
    ph.value = 8;
    document.getElementById('toggle').textContent = 'Run reaction';
    update();
  });
  update();
})();
