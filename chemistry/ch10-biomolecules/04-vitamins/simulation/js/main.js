(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const vitamin = document.getElementById('vitamin');
  const water = document.getElementById('s0');
  const stress = document.getElementById('s1');
  const waterSoluble = new Set(['B1', 'C']);
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function values() {
    const isWater = waterSoluble.has(vitamin.value);
    const lossFactor = vitamin.value === 'C' || vitamin.value === 'B1' ? 0.42 : 0.24;
    const retention = Math.round(100 - Number(stress.value) * lossFactor);
    const share = isWater ? Number(water.value) : 100 - Number(water.value);
    return { isWater, share, retention };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const q = values();
    const cx = w / 2;
    const top = h * 0.28;
    const bottom = h * 0.75;
    const phaseW = Math.min(w * 0.34, 210);
    L.pill(ctx, experiment.value === 'solubility' ? 'TWO LIQUID PHASES' : 'SIMPLIFIED STORAGE MODEL', cx, 55);
    if (experiment.value === 'solubility') {
      const split = cx + Math.sin(motion * 0.03) * 3;
      ctx.fillStyle = 'rgba(40,127,140,.20)';
      ctx.fillRect(cx - phaseW, top, phaseW * 2, (bottom - top) * Number(water.value) / 100);
      ctx.fillStyle = 'rgba(230,180,76,.32)';
      ctx.fillRect(cx - phaseW, top + (bottom - top) * Number(water.value) / 100, phaseW * 2, (bottom - top) * (100 - Number(water.value)) / 100);
      ctx.strokeStyle = L.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - phaseW, top, phaseW * 2, bottom - top);
      ctx.beginPath();
      ctx.moveTo(cx - phaseW, split);
      ctx.lineTo(cx + phaseW, split);
      ctx.strokeStyle = 'rgba(23,50,77,.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const favored = q.isWater ? 0 : 1;
      for (let i = 0; i < 16; i++) {
        const inFavored = i < Math.round(16 * q.share / 100);
        const yTop = favored === 0 ? top : top + (bottom - top) * Number(water.value) / 100;
        const yBottom = favored === 0 ? top + (bottom - top) * Number(water.value) / 100 : bottom;
        const y = yTop + ((i * 37 + motion * 2) % Math.max(1, yBottom - yTop - 8)) + 4;
        const x = cx - phaseW + 12 + ((i * 53) % Math.max(1, phaseW * 2 - 24));
        L.particle(ctx, x, y, 6, inFavored ? L.red : '#aeb8c2');
      }
      L.text(ctx, 'Water-rich phase', cx, top - 18, 12, L.teal);
      L.text(ctx, 'Oil-rich phase', cx, bottom + 18, 12, '#9a7227');
      L.text(ctx, vitamin.value + ' partitions mainly into ' + (q.isWater ? 'water' : 'oil'), cx, h * 0.9, 14, L.muted);
    } else {
      const bottleW = Math.min(w * 0.38, 190);
      ctx.fillStyle = 'rgba(40,127,140,.12)';
      ctx.beginPath();
      ctx.roundRect(cx - bottleW / 2, top, bottleW, bottom - top, 18);
      ctx.fill();
      ctx.strokeStyle = L.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#dbe5ed';
      ctx.fillRect(cx - bottleW * 0.24, top - 18, bottleW * 0.48, 20);
      for (let i = 0; i < 12; i++) {
        const visible = i < Math.round(12 * q.retention / 100);
        L.particle(ctx, cx - bottleW * 0.32 + (i % 4) * bottleW * 0.21, top + 55 + Math.floor(i / 4) * 58 + Math.sin(motion * 0.04 + i) * 3, 7, visible ? L.red : '#d7dce1');
      }
      L.text(ctx, q.retention + '% modelled vitamin retained', cx, h * 0.86, 14, L.muted);
    }
  }

  function update() {
    const q = values();
    water.disabled = experiment.value !== 'solubility';
    stress.disabled = experiment.value !== 'stability';
    document.getElementById('v0').textContent = water.value + '%';
    document.getElementById('v1').textContent = stress.value + '%';
    document.getElementById('r1').textContent = q.isWater ? 'Water-soluble' : 'Fat-soluble';
    document.getElementById('r2').textContent = experiment.value === 'solubility' ? q.share + '% in preferred phase' : q.retention + '% modelled';
    document.getElementById('r3').textContent = experiment.value === 'solubility'
      ? (q.isWater ? 'B group / C' : 'A / D / E / K')
      : 'Storage condition matters';
    document.getElementById('formula').textContent = experiment.value === 'solubility'
      ? 'Water-soluble vitamins: B group and C. Fat-soluble vitamins: A, D, E and K.'
      : 'Illustrative retention = 100 − storage stress × a simplified vitamin-specific factor.';
    document.getElementById('explain').textContent = experiment.value === 'solubility'
      ? vitamin.value + ' is ' + (q.isWater ? 'water-soluble' : 'fat-soluble') + ' and is modelled as preferring the ' + (q.isWater ? 'water-rich' : 'oil-rich') + ' phase. The slider changes the relative phase amounts, not a measured solubility constant.'
      : 'This qualitative model compares relative retention under a user-set storage stress. It is not a measured degradation rate or advice about vitamin intake.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 300;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, vitamin].forEach((el) => el.addEventListener('change', update));
  [water, stress].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause mixing' : 'Mix phases';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'solubility';
    vitamin.value = 'C';
    water.value = 50;
    stress.value = 30;
    document.getElementById('toggle').textContent = 'Mix phases';
    update();
  });
  update();
})();
