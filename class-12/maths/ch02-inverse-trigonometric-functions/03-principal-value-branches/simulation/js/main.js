(() => {
  'use strict';
  const select = document.getElementById('function'), slider = document.getElementById('value');
  const canvas = document.getElementById('graph'), ctx = canvas.getContext('2d'), history = [];
  const TAU = 2 * Math.PI, fmt = n => Number(n).toFixed(3).replace(/\.?0+$/, '');
  const config = {
    sin: { fn: Math.sin, inverse: Math.asin, branch: [-Math.PI / 2, Math.PI / 2], branchText: '[−π/2, π/2]', equation: 'sin θ', value: () => Number(slider.value) / 100 },
    cos: { fn: Math.cos, inverse: Math.acos, branch: [0, Math.PI], branchText: '[0, π]', equation: 'cos θ', value: () => Number(slider.value) / 100 },
    tan: { fn: Math.tan, inverse: Math.atan, branch: [-Math.PI / 2, Math.PI / 2], branchText: '(−π/2, π/2)', equation: 'tan θ', value: () => Number(slider.value) / 100 * 3 }
  };
  function niceAngle(x) {
    const fractions = [[-2 * Math.PI, '−2π'], [-3 * Math.PI / 2, '−3π/2'], [-Math.PI, '−π'], [-Math.PI / 2, '−π/2'], [0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π'], [3 * Math.PI / 2, '3π/2'], [2 * Math.PI, '2π']];
    const item = fractions.find(([v]) => Math.abs(x - v) < .025);
    return item ? item[1] : fmt(x);
  }
  function solutionsFor(type, value) {
    const c = config[type], roots = [];
    if (type !== 'tan') value = Math.max(-1, Math.min(1, value));
    const a = c.inverse(value);
    for (let k = -2; k <= 2; k++) {
      if (type === 'sin') roots.push(a + k * TAU, Math.PI - a + k * TAU);
      else if (type === 'cos') roots.push(a + k * TAU, -a + k * TAU);
      else roots.push(a + k * Math.PI);
    }
    return [...new Set(roots.filter(x => x >= -TAU - 1e-8 && x <= TAU + 1e-8).map(x => Math.round(x * 1e8) / 1e8))]
      .sort((a, b) => a - b).map(niceAngle);
  }
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height };
  }
  function draw() {
    const { w, h } = sizeCanvas(), pad = 44, xmin = -TAU, xmax = TAU, ymin = -3.2, ymax = 3.2;
    const px = x => pad + (x - xmin) / (xmax - xmin) * (w - 2 * pad);
    const py = y => h - pad - (y - ymin) / (ymax - ymin) * (h - 2 * pad);
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#e9e7ef'; ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) { const x = k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(px(x), pad); ctx.lineTo(px(x), h - pad); ctx.stroke(); }
    for (let k = -3; k <= 3; k++) { const y = k; ctx.beginPath(); ctx.moveTo(pad, py(y)); ctx.lineTo(w - pad, py(y)); ctx.stroke(); }
    ctx.strokeStyle = '#817d91'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(w - pad, py(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), h - pad); ctx.stroke();
    const type = select.value, c = config[type], value = c.value();
    function curve(from, to, color, weight) {
      ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.beginPath(); let active = false;
      for (let i = 0; i <= 1600; i++) {
        const x = from + (to - from) * i / 1600, y = c.fn(x);
        if (!Number.isFinite(y) || y < ymin || y > ymax) { active = false; continue; }
        if (!active) { ctx.moveTo(px(x), py(y)); active = true; } else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();
    }
    curve(xmin, xmax, '#c6c3d0', 2);
    curve(c.branch[0] + (type === 'tan' ? .025 : 0), c.branch[1] - (type === 'tan' ? .025 : 0), '#167c80', 4);
    if (Math.abs(value) <= ymax) {
      ctx.setLineDash([5, 5]); ctx.strokeStyle = '#d66b72'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pad, py(value)); ctx.lineTo(w - pad, py(value)); ctx.stroke(); ctx.setLineDash([]);
      const theta = c.inverse(value);
      ctx.beginPath(); ctx.fillStyle = '#d66b72'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.arc(px(theta), py(value), 7, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#167c80'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('highlight = principal branch', pad + 6, pad + 16);
  }
  function update() {
    const type = select.value, c = config[type], value = c.value(), principal = c.inverse(value);
    const valueText = fmt(value);
    slider.min = type === 'tan' ? '-100' : '-100'; slider.max = type === 'tan' ? '100' : '100';
    document.getElementById('input-value').textContent = valueText;
    document.getElementById('pair-label').textContent = `${c.equation} = ${valueText}`;
    document.getElementById('branch').textContent = c.branchText;
    document.getElementById('principal').textContent = `${niceAngle(principal)} rad`;
    document.getElementById('equation').textContent = `${c.equation} θ = ${valueText}`;
    document.getElementById('solutions').textContent = solutionsFor(type, value).join(', ') || 'none';
    document.getElementById('explanation').textContent = `The principal value is the unique solution inside ${c.branchText}. Other solutions come from periodicity and are listed only in [−2π, 2π].`;
    draw();
  }
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  select.addEventListener('change', update); slider.addEventListener('input', update);
  document.getElementById('reset').addEventListener('click', () => { select.value = 'sin'; slider.value = '50'; update(); });
  document.getElementById('record').addEventListener('click', () => { history.push(`${document.getElementById('equation').textContent}; principal value ${document.getElementById('principal').textContent}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: arccos selects its angle from [0, π].' : 'Not quite. The principal branch of arccos covers the upper half-turn [0, π].';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas); else window.addEventListener('resize', draw);
  update();
})();
