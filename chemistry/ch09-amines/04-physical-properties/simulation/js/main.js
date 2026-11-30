(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const amine = document.getElementById('amine');
  const temperature = document.getElementById('s0');
  const water = document.getElementById('s1');
  const compounds = {
    methylamine: { name: 'Methylamine', bp: -6.3, groups: 1, solubility: 98, donor: true },
    dimethylamine: { name: 'Dimethylamine', bp: 7.4, groups: 2, solubility: 96, donor: true },
    trimethylamine: { name: 'Trimethylamine', bp: 3, groups: 3, solubility: 95, donor: false },
    ethylamine: { name: 'Ethylamine', bp: 16.6, groups: 1, solubility: 92, donor: true },
    propylamine: { name: 'Propan-1-amine', bp: 48.6, groups: 1, solubility: 72, donor: true },
    aniline: { name: 'Aniline', bp: 184.1, groups: 1, solubility: 28, donor: true, aromatic: true }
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
    const top = h * 0.28;
    const bottom = h * 0.74;
    const vesselW = Math.min(w * 0.48, 260);
    L.pill(ctx, experiment.value === 'boiling' ? 'BOILING POINT · INTERMOLECULAR FORCES' : 'QUALITATIVE WATER-SOLUBILITY MODEL', cx, 56);

    ctx.strokeStyle = L.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - vesselW / 2, top);
    ctx.lineTo(cx - vesselW * 0.4, bottom);
    ctx.quadraticCurveTo(cx, bottom + 12, cx + vesselW * 0.4, bottom);
    ctx.lineTo(cx + vesselW / 2, top);
    ctx.stroke();

    if (experiment.value === 'boiling') {
      const currentTemp = Number(temperature.value);
      const gaseous = currentTemp >= item.bp;
      const liquidTop = bottom - (bottom - top) * 0.56;
      ctx.fillStyle = gaseous ? 'rgba(40,127,140,.08)' : 'rgba(40,127,140,.23)';
      ctx.fillRect(cx - vesselW * 0.38, liquidTop, vesselW * 0.76, bottom - liquidTop - 3);
      for (let i = 0; i < 16; i++) {
        const x = cx - vesselW * 0.3 + ((i * 43) % (vesselW * 0.6));
        const y = gaseous
          ? top + 18 + ((i * 31 + motion * 2) % Math.max(1, bottom - top - 28))
          : liquidTop + 12 + ((i * 19) % Math.max(1, bottom - liquidTop - 24));
        L.particle(ctx, x, y, 5, i % 2 ? L.red : L.teal);
      }
      L.text(ctx, gaseous ? 'gas in this model' : 'liquid in this model', cx, bottom + 24, 13, L.muted);
    } else {
      const waterFraction = Number(water.value) / 100;
      const waterSurface = bottom - (bottom - top) * waterFraction;
      ctx.fillStyle = 'rgba(40,127,140,.18)';
      ctx.fillRect(cx - vesselW * 0.39, waterSurface, vesselW * 0.78, (bottom - waterSurface) - 2);
      if (waterFraction < 1) {
        ctx.fillStyle = 'rgba(230,180,76,.25)';
        ctx.fillRect(cx - vesselW * 0.39, top + 2, vesselW * 0.78, Math.max(0, waterSurface - top));
      }
      for (let i = 0; i < 20; i++) {
        const inWater = (i / 20) * 100 < item.solubility;
        const x = cx - vesselW * 0.32 + ((i * 37 + motion * 2) % (vesselW * 0.64));
        const span = inWater ? bottom - waterSurface : waterSurface - top;
        const start = inWater ? waterSurface : top;
        const y = span < 20 ? waterSurface : start + 8 + ((i * 29) % Math.max(1, span - 16));
        L.particle(ctx, x, y, 5, inWater ? L.red : '#aeb8c2');
      }
      L.text(ctx, 'oil-rich region', cx, top - 16, 11, '#9a7227');
      L.text(ctx, 'water-rich region', cx, bottom + 22, 11, L.teal);
    }

    L.text(ctx, item.name, cx, h * 0.86, 15, L.ink);
    L.text(ctx, item.donor ? 'N–H donor present' : 'no N–H donor', cx, h * 0.92, 12, L.muted);
  }

  function update() {
    const item = compounds[amine.value];
    const boiling = experiment.value === 'boiling';
    const temp = Number(temperature.value);
    const miscibility = item.solubility >= 90 ? 'Very high' : item.solubility >= 65 ? 'Moderate' : 'Low';
    temperature.disabled = !boiling;
    water.disabled = boiling;
    document.getElementById('v0').textContent = temp + ' °C';
    document.getElementById('v1').textContent = water.value + '%';
    document.getElementById('r1').textContent = item.groups === 1 ? 'Primary amine' : item.groups === 2 ? 'Secondary amine' : 'Tertiary amine';
    document.getElementById('r2').textContent = item.bp.toFixed(1) + ' °C (approx.)';
    document.getElementById('r3').textContent = boiling
      ? (temp >= item.bp ? 'Above b.p. · gas model' : 'Below b.p. · liquid model')
      : miscibility + ' water affinity';
    document.getElementById('formula').textContent = boiling
      ? (item.donor ? 'N–H hydrogen bonding contributes; compare compounds of similar size and remember that molar mass also affects boiling point.' : 'Tertiary amines have no N–H bond, so they cannot hydrogen-bond to one another as donors.')
      : 'Small amines hydrogen-bond with water; increasing hydrocarbon size generally reduces water solubility. The phase drawing is qualitative.';
    document.getElementById('explain').textContent = boiling
      ? item.name + ' has an approximate normal boiling point of ' + item.bp.toFixed(1) + ' °C. Move temperature above that value to change the model from liquid to gas. This comparison is illustrative and does not model pressure.'
      : item.name + ' is assigned a qualitative water affinity of ' + miscibility.toLowerCase() + ' in this model. Increasing the water fraction changes the drawn phase volumes; molecular affinity itself is not a slider.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, amine].forEach((el) => el.addEventListener('change', update));
  [temperature, water].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause model' : 'Animate model';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'boiling';
    amine.value = 'methylamine';
    temperature.value = 25;
    water.value = 50;
    document.getElementById('toggle').textContent = 'Animate model';
    update();
  });
  update();
})();
