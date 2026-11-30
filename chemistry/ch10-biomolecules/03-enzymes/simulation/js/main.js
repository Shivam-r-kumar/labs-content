(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const enzyme = document.getElementById('enzyme');
  const substrate = document.getElementById('substrate');
  const temperature = document.getElementById('s0');
  const ph = document.getElementById('s1');
  const data = {
    amylase: { substrate: 'starch', name: 'Amylase', temp: 37, ph: 7 },
    lactase: { substrate: 'lactose', name: 'Lactase', temp: 37, ph: 6 },
    catalase: { substrate: 'peroxide', name: 'Catalase', temp: 37, ph: 7 }
  };
  const substrateNames = { starch: 'Starch', lactose: 'Lactose', peroxide: 'Hydrogen peroxide' };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function values() {
    const e = data[enzyme.value];
    const fits = e.substrate === substrate.value;
    const tempEffect = Math.exp(-Math.pow((Number(temperature.value) - e.temp) / 19, 2));
    const phEffect = Math.exp(-Math.pow((Number(ph.value) - e.ph) / 3.2, 2));
    const activity = fits ? Math.round((experiment.value === 'specificity' ? 1 : tempEffect * phEffect) * 100) : 0;
    return { e, fits, activity };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const q = values();
    const cx = w * 0.5;
    const cy = h * 0.53;
    const r = Math.min(w * 0.19, h * 0.2, 112);
    L.pill(ctx, experiment.value === 'specificity' ? 'LOCK-AND-KEY MODEL' : 'CONDITIONS CHANGE REACTION RATE', cx, 55);
    ctx.fillStyle = '#dce9ef';
    ctx.strokeStyle = L.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.15 * Math.PI, 1.85 * Math.PI);
    ctx.lineTo(cx + r * 0.42, cy + r * 0.15);
    ctx.lineTo(cx + r * 0.42, cy - r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const fits = q.fits;
    const px = cx + r * 0.58;
    const py = cy + Math.sin(motion * 0.04) * 5;
    if (fits) {
      ctx.fillStyle = L.red;
      ctx.beginPath();
      ctx.roundRect(px - 25, py - 22, 50, 44, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = L.red;
      ctx.beginPath();
      ctx.moveTo(px, py - 30);
      ctx.lineTo(px + 28, py + 22);
      ctx.lineTo(px - 28, py + 22);
      ctx.closePath();
      ctx.fill();
    }
    L.text(ctx, q.e.name + ' active site', cx - r * 0.25, cy + r + 35, 12, L.ink);
    L.text(ctx, substrateNames[substrate.value], px, cy + r + 35, 12, L.red);
    const barX = w * 0.16;
    const barY = h * 0.82;
    const barW = w * 0.68;
    ctx.fillStyle = '#e5ebef';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = L.teal;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * q.activity / 100, 16, 8);
    ctx.fill();
    L.text(ctx, 'relative activity ' + q.activity + '%', cx, barY + 36, 13, L.muted);
    for (let i = 0; i < Math.min(8, Math.floor(q.activity / 13)); i++) {
      L.particle(ctx, cx - 56 + i * 16, cy + r * 0.58 + Math.sin(i + motion * 0.06) * 7, 5, L.gold);
    }
  }

  function update() {
    const q = values();
    temperature.disabled = experiment.value !== 'conditions';
    ph.disabled = experiment.value !== 'conditions';
    document.getElementById('v0').textContent = temperature.value + ' °C';
    document.getElementById('v1').textContent = Number(ph.value).toFixed(1);
    document.getElementById('r1').textContent = q.fits ? 'Matching' : 'Not matching';
    document.getElementById('r2').textContent = experiment.value === 'specificity' ? (q.fits ? 'Specific fit' : 'No fit') : q.activity + '%';
    document.getElementById('r3').textContent = q.fits && q.activity > 0 ? 'Products form' : 'Very little / none';
    document.getElementById('formula').textContent = experiment.value === 'specificity'
      ? q.e.name + ' acts on its matching substrate, ' + substrateNames[q.e.substrate] + '.'
      : 'Illustrative activity = substrate match × temperature response × pH response (' + q.activity + '%).';
    document.getElementById('explain').textContent = experiment.value === 'specificity'
      ? (q.fits
        ? 'The substrate shape and chemical groups are compatible with this enzyme active site. Enzymes are specific; this lock-and-key picture is a simplified model.'
        : 'A different substrate does not fit this active site in the model, so an enzyme-substrate complex and product are not shown.')
      : 'The model uses an optimum near ' + q.e.temp + ' °C and pH ' + q.e.ph + ' for ' + q.e.name + '. Real enzymes differ; extremes can alter active-site shape and reduce activity.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 300;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, enzyme, substrate].forEach((el) => el.addEventListener('change', update));
  [temperature, ph].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause reaction' : 'Start reaction';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'specificity';
    enzyme.value = 'amylase';
    substrate.value = 'starch';
    temperature.value = 37;
    ph.value = 7;
    document.getElementById('toggle').textContent = 'Start reaction';
    update();
  });
  update();
})();
