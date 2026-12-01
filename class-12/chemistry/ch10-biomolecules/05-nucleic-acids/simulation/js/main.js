(() => {
  'use strict';
  const L = window.SolutionLab;
  const experiment = document.getElementById('experiment');
  const sequence = document.getElementById('sequence');
  const molecule = document.getElementById('molecule');
  const units = document.getElementById('s0');
  const complement = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const view = L.mount('lab', draw);
  let running = false;
  let frame = 0;
  let motion = 0;

  function currentSequence() {
    return sequence.value.slice(0, Number(units.value));
  }

  function complementary(seq) {
    return seq.split('').map((base) => complement[base]).join('');
  }

  function composition(seq) {
    if (!seq.length) return '—';
    const gc = seq.split('').filter((base) => base === 'G' || base === 'C').length;
    return 'GC ' + Math.round(gc / seq.length * 100) + '%';
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const seq = currentSequence();
    const pair = complementary(seq);
    const compareMode = experiment.value === 'compare';
    const dna = compareMode ? molecule.value === 'DNA' : true;
    const cx = w / 2;
    const top = h * 0.23;
    const step = Math.min((h * 0.54) / Math.max(1, seq.length), 38);
    const start = h * 0.48 - ((seq.length - 1) * step) / 2;
    L.pill(ctx, compareMode ? molecule.value + ' · SUGAR-PHOSPHATE MODEL' : 'DNA COMPLEMENTARY BASE PAIRING', cx, 55);
    for (let i = 0; i < seq.length; i++) {
      const y = start + i * step + Math.sin(motion * 0.025 + i * 0.5) * 3;
      const x1 = cx - (dna ? 70 : 42);
      const x2 = cx + (dna ? 70 : 42);
      if (dna) {
        L.line(ctx, x1, y, x2, y, i % 2 ? '#a9bac7' : '#d1dce4', 3);
        L.particle(ctx, x1, y, 13, seq[i] === 'A' || seq[i] === 'G' ? L.red : L.teal);
        L.particle(ctx, x2, y, 13, pair[i] === 'A' || pair[i] === 'G' ? L.red : L.teal);
        L.text(ctx, seq[i], x1, y, 12, '#ffffff', 'center', 800);
        L.text(ctx, pair[i], x2, y, 12, '#ffffff', 'center', 800);
      } else {
        L.particle(ctx, cx + Math.sin(i * 0.8 + motion * 0.03) * 26, y, 14, i % 2 ? L.teal : L.red);
        L.text(ctx, (seq[i] === 'T' ? 'U' : seq[i]), cx + Math.sin(i * 0.8 + motion * 0.03) * 26, y, 12, '#ffffff', 'center', 800);
      }
    }
    L.text(ctx, dna ? 'strand 1' : 'single strand shown', cx - (dna ? 70 : 42), top, 12, L.muted);
    if (dna) L.text(ctx, compareMode ? 'complementary strand' : pair, cx + 70, top, 12, L.muted);
    L.text(ctx, compareMode ? (dna ? 'Deoxyribose · usually double-stranded' : 'Ribose · usually single-stranded') : seq, cx, h * 0.87, 14, L.ink);
  }

  function update() {
    const seq = currentSequence();
    const pair = complementary(seq);
    const compareMode = experiment.value === 'compare';
    const dna = compareMode ? molecule.value === 'DNA' : true;
    molecule.disabled = !compareMode;
    const displayedPair = compareMode && !dna ? seq.replace(/T/g, 'U') : pair;
    document.getElementById('v0').textContent = units.value;
    document.getElementById('r1').textContent = compareMode ? (dna ? 'Deoxyribose' : 'Ribose') : displayedPair;
    document.getElementById('r2').textContent = composition(seq);
    document.getElementById('r3').textContent = compareMode
      ? (dna ? 'Usually double-stranded' : 'Usually single-stranded')
      : seq.length + ' base pairs';
    document.getElementById('formula').textContent = compareMode
      ? (dna ? 'DNA contains deoxyribose and thymine; RNA contains ribose and uracil.' : 'RNA contains ribose and uracil (U) in place of thymine (T).')
      : 'A pairs with T, and G pairs with C in DNA. The paired strands are complementary.';
    document.getElementById('explain').textContent = compareMode
      ? (dna
        ? 'DNA is represented here as two complementary strands with deoxyribose in its sugar-phosphate backbone.'
        : 'RNA is represented as one strand with ribose; RNA molecules can also fold into more complex shapes.')
      : 'For the selected DNA strand, its complementary sequence is ' + pair + '. A–T and G–C pairing preserves complementarity; this diagram is schematic.';
    view.render();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 300;
    view.render();
    frame = requestAnimationFrame(animate);
  }
  [experiment, sequence, molecule].forEach((el) => el.addEventListener('change', update));
  units.addEventListener('input', update);
  document.getElementById('toggle').addEventListener('click', (event) => {
    running = !running;
    event.currentTarget.textContent = running ? 'Pause strands' : 'Animate strands';
    if (running && !frame) frame = requestAnimationFrame(animate);
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = 'pairing';
    sequence.value = 'ATGCCGTA';
    molecule.value = 'DNA';
    units.value = 8;
    document.getElementById('toggle').textContent = 'Animate strands';
    update();
  });
  update();
})();
