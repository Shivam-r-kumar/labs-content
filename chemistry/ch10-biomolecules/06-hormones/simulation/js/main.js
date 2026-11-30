(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const hormone = document.getElementById('hormone');
  const glucose = document.getElementById('s0');
  const strength = document.getElementById('s1');
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function values() {
    const level = Number(glucose.value);
    const amount = Number(strength.value);
    const receptor = hormone.value === 'cortisol' ? 'Intracellular' : 'Cell membrane';
    let response = 'Target-cell response';
    let signal = amount;
    if (experiment.value === 'feedback') {
      if (hormone.value === 'insulin') {
        signal = Math.round(amount * Math.max(0, Math.min(1, (level - 5.5) / 10)));
        response = signal ? 'Uptake / storage signal' : 'Low insulin signal';
      } else if (hormone.value === 'glucagon') {
        signal = Math.round(amount * Math.max(0, Math.min(1, (5.5 - level) / 3.5)));
        response = signal ? 'Glucose-release signal' : 'Low glucagon signal';
      } else {
        signal = 0;
        response = 'Outside this feedback pair';
      }
    }
    return { level, amount, receptor, response, signal };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const q = values();
    const cx = w / 2;
    const cy = h * 0.52;
    L.pill(ctx, experiment.value === 'feedback' ? 'NEGATIVE-FEEDBACK TEACHING MODEL' : 'TARGET-CELL SIGNALING', cx, 55);
    if (experiment.value === 'feedback') {
      const x = w * 0.18;
      const y = h * 0.34;
      const meterW = w * 0.64;
      ctx.fillStyle = '#e5ebef';
      ctx.beginPath();
      ctx.roundRect(x, y, meterW, 30, 15);
      ctx.fill();
      ctx.fillStyle = q.level > 5.5 ? L.red : L.teal;
      ctx.beginPath();
      ctx.roundRect(x, y, meterW * Math.max(0, Math.min(1, q.level / 20)), 30, 15);
      ctx.fill();
      L.text(ctx, 'glucose ' + q.level.toFixed(1) + ' mmol/L (model scale)', cx, y - 25, 13, L.ink);
      L.text(ctx, 'lower', x, y + 55, 11, L.muted, 'left');
      L.text(ctx, 'higher', x + meterW, y + 55, 11, L.muted, 'right');
      const pancreasX = cx;
      const pancreasY = h * 0.62;
      L.pill(ctx, 'PANCREAS', pancreasX, pancreasY - 38, L.ink);
      L.particle(ctx, pancreasX, pancreasY + 25, 25, L.gold);
      L.line(ctx, pancreasX, pancreasY + 55, pancreasX, h * 0.79, L.ink, 3);
      for (let i = 0; i < Math.round(q.signal / 12); i++) {
        L.particle(ctx, pancreasX - 56 + i * 16, h * 0.81 + Math.sin(motion * 0.06 + i) * 3, 6, L.red);
      }
      L.text(ctx, q.response, cx, h * 0.91, 14, L.muted);
    } else {
      const membraneY = h * 0.67;
      ctx.fillStyle = '#dbe8ed';
      ctx.fillRect(w * 0.12, membraneY, w * 0.76, 20);
      ctx.fillStyle = '#9fb7c3';
      ctx.fillRect(w * 0.12, membraneY + 8, w * 0.76, 5);
      const isSteroid = hormone.value === 'cortisol';
      const hx = cx - w * 0.2;
      const hy = membraneY - h * 0.22;
      L.particle(ctx, hx + Math.sin(motion * 0.04) * 4, hy, 22, L.red);
      L.text(ctx, hormone.options[hormone.selectedIndex].text.split(' ·')[0], hx, hy - 36, 12, L.ink);
      const rx = cx + w * 0.2;
      if (isSteroid) {
        ctx.strokeStyle = L.teal;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(rx, membraneY + h * 0.13, 30, 0, Math.PI * 2);
        ctx.stroke();
        L.text(ctx, 'inside-cell receptor', rx, membraneY + h * 0.24, 11, L.ink);
        L.line(ctx, hx + 30, hy + 14, rx - 36, membraneY + h * 0.1, L.gold, 3);
      } else {
        ctx.strokeStyle = L.teal;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(rx, membraneY - 35);
        ctx.lineTo(rx, membraneY + 35);
        ctx.moveTo(rx - 20, membraneY - 35);
        ctx.lineTo(rx, membraneY - 8);
        ctx.lineTo(rx + 20, membraneY - 35);
        ctx.stroke();
        L.text(ctx, 'membrane receptor', rx, membraneY + 56, 11, L.ink);
        L.line(ctx, hx + 30, hy + 14, rx - 28, membraneY - 25, L.gold, 3);
      }
      L.text(ctx, isSteroid ? 'lipid-soluble signal crosses membrane' : 'peptide signal binds at cell surface', cx, h * 0.9, 13, L.muted);
    }
  }

  function update() {
    const q = values();
    glucose.disabled = experiment.value !== 'feedback';
    document.getElementById('v0').textContent = Number(glucose.value).toFixed(1) + ' mmol/L';
    document.getElementById('v1').textContent = strength.value + '%';
    document.getElementById('r1').textContent = hormone.value === 'cortisol' ? 'Steroid' : 'Peptide';
    document.getElementById('r2').textContent = experiment.value === 'receptor' ? q.receptor : 'Target-cell receptor';
    document.getElementById('r3').textContent = experiment.value === 'feedback' ? q.response : q.signal + '% response';
    document.getElementById('formula').textContent = experiment.value === 'feedback'
      ? 'Simplified model: insulin response rises above a reference level; glucagon response rises below it.'
      : 'Peptide hormones generally bind cell-surface receptors; steroid hormones can cross membranes and bind intracellular receptors.';
    document.getElementById('explain').textContent = experiment.value === 'feedback'
      ? (hormone.value === 'cortisol'
        ? 'Cortisol is not part of this simplified insulin–glucagon glucose-feedback pair. Select insulin or glucagon to explore the model response.'
        : 'At the model reference of 5.5 mmol/L, insulin signalling increases on the higher side and glucagon signalling on the lower side. This diagram is conceptual, not a diagnostic or treatment tool.')
      : (hormone.value === 'cortisol'
        ? 'Cortisol is a steroid hormone; its lipid-soluble character allows it to bind intracellular receptors in this schematic.'
        : 'Insulin and glucagon are peptide hormones. They bind specific receptors at the target-cell surface; intracellular signaling then produces a response.');
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 300;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, hormone].forEach((el) => el.addEventListener('change', update));
  [glucose, strength].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause signal' : 'Run signal';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'feedback';
    hormone.value = 'insulin';
    glucose.value = 8;
    strength.value = 60;
    document.getElementById('toggle').textContent = 'Run signal';
    update();
  });
  update();
})();
