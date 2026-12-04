(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const sample = document.getElementById('sample');
  const concentration = document.getElementById('s0');
  const heat = document.getElementById('s1');
  const info = {
    glucose: { name: 'Glucose', group: 'Monosaccharide', reducing: true, starch: false },
    fructose: { name: 'Fructose', group: 'Monosaccharide', reducing: true, starch: false },
    sucrose: { name: 'Sucrose', group: 'Disaccharide', reducing: false, starch: false },
    starch: { name: 'Starch', group: 'Polysaccharide', reducing: false, starch: true }
  };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function observation() {
    const item = info[sample.value];
    const warmed = Number(heat.value) >= 25;
    if (experiment.value === 'benedict') {
      if (!item.reducing) return { result: 'Negative', colour: 'Blue', colourValue: '#287fbc', detail: 'No reducing sugar is detected in this model.' };
      if (!warmed) return { result: 'Heat the mixture', colour: 'Blue', colourValue: '#287fbc', detail: 'Warm the mixture to observe the reducing-sugar test.' };
      const shade = Math.min(3, Math.floor(Number(concentration.value) / 26));
      const colours = [
        ['Green', '#72a84a'],
        ['Yellow', '#e6c344'],
        ['Orange', '#e78a32'],
        ['Brick red', '#b94f3b']
      ];
      return { result: 'Positive', colour: colours[shade][0], colourValue: colours[shade][1], detail: 'A reducing monosaccharide reduces copper(II) ions on heating; colour intensity is only qualitative here.' };
    }
    if (!item.starch) return { result: 'Negative', colour: 'Amber-brown', colourValue: '#bd8a38', detail: 'No starch is detected; iodine remains amber-brown.' };
    return { result: 'Positive', colour: 'Blue-black', colourValue: '#203b63', detail: 'Iodine forms a deep blue-black complex with the helical regions of starch.' };
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const result = observation();
    const item = info[sample.value];
    const cx = w * 0.5;
    const top = h * 0.28;
    const bottom = h * 0.78;
    const tubeW = Math.min(w * 0.36, 180);
    L.pill(ctx, experiment.value === 'benedict' ? "BENEDICT'S TEST" : 'IODINE TEST FOR STARCH', cx, 58, L.ink);
    ctx.beginPath();
    ctx.moveTo(cx - tubeW / 2, top);
    ctx.lineTo(cx - tubeW * 0.4, bottom - 18);
    ctx.quadraticCurveTo(cx, bottom + 12, cx + tubeW * 0.4, bottom - 18);
    ctx.lineTo(cx + tubeW / 2, top);
    ctx.strokeStyle = L.ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - tubeW * 0.41, h * 0.53);
    ctx.lineTo(cx + tubeW * 0.41, h * 0.53);
    ctx.lineTo(cx + tubeW * 0.35, bottom - 18);
    ctx.quadraticCurveTo(cx, bottom + 3, cx - tubeW * 0.35, bottom - 18);
    ctx.closePath();
    ctx.fillStyle = result.colourValue;
    ctx.globalAlpha = 0.82;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(23,50,77,.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    const particleCount = Math.max(2, Math.round(Number(concentration.value) / 10));
    for (let i = 0; i < particleCount; i++) {
      const x = cx + Math.sin(i * 2.4 + motion * 0.08) * tubeW * 0.25;
      const y = bottom - 35 - ((i * 21 + motion * 2) % Math.max(20, bottom * 0.22));
      L.particle(ctx, x, y, 4 + (i % 3), i % 2 ? L.teal : L.red);
    }
    L.text(ctx, item.name + ' · ' + item.group.toLowerCase(), cx, h * 0.88, 14, L.muted);
    L.text(ctx, result.colour, cx, h * 0.47, 13, '#ffffff', 'center', 750);
  }

  function update() {
    const item = info[sample.value];
    const result = observation();
    heat.disabled = experiment.value !== 'benedict';
    document.getElementById('v0').textContent = concentration.value + '%';
    document.getElementById('v1').textContent = heat.value + '%';
    document.getElementById('r1').textContent = item.group;
    document.getElementById('r2').textContent = result.result;
    document.getElementById('r3').textContent = result.colour;
    document.getElementById('formula').textContent = experiment.value === 'benedict'
      ? "Benedict's reagent detects reducing sugars when heated; sucrose and starch are negative in this test."
      : 'Iodine solution is amber-brown; a blue-black colour indicates starch.';
    document.getElementById('explain').textContent = result.detail;
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 200;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, sample].forEach((el) => el.addEventListener('change', update));
  [concentration, heat].forEach((el) => el.addEventListener('input', update));
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause test' : 'Run test';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'benedict';
    sample.value = 'glucose';
    concentration.value = 50;
    heat.value = 70;
    document.getElementById('toggle').textContent = 'Run test';
    update();
  });
  update();
})();
