(() => {
  'use strict';
  const select = document.getElementById('function'), slider = document.getElementById('input');
  const canvas = document.getElementById('graph'), ctx = canvas.getContext('2d'), history = [];
  const TAU = 2 * Math.PI, fmt = n => Number(n).toFixed(3).replace(/\.?0+$/, '');
  const config = {
    asin: { name: 'sin⁻¹ x', baseName: 'sin x', inv: Math.asin, base: Math.sin, input: [-1, 1], branch: [-Math.PI / 2, Math.PI / 2], label: 'sin x ↔ sin⁻¹ x' },
    acos: { name: 'cos⁻¹ x', baseName: 'cos x', inv: Math.acos, base: Math.cos, input: [-1, 1], branch: [0, Math.PI], label: 'cos x ↔ cos⁻¹ x' },
    atan: { name: 'tan⁻¹ x', baseName: 'tan x', inv: Math.atan, base: Math.tan, input: [-Math.PI, Math.PI], branch: [-Math.PI / 2, Math.PI / 2], label: 'tan x ↔ tan⁻¹ x' }
  };
  function value() {
    const c = config[select.value], t = Number(slider.value) / 100;
    return c.input[0] + (c.input[1] - c.input[0]) * (t + 1) / 2;
  }
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height };
  }
  function draw() {
    const { w, h } = sizeCanvas(), pad = 44, min = -Math.PI, max = Math.PI;
    const px = x => pad + (x - min) / (max - min) * (w - 2 * pad);
    const py = y => h - pad - (y - min) / (max - min) * (h - 2 * pad);
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#e9e7ef'; ctx.lineWidth = 1;
    for (let k = -2; k <= 2; k++) { const t = k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(px(t), pad); ctx.lineTo(px(t), h - pad); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pad, py(t)); ctx.lineTo(w - pad, py(t)); ctx.stroke(); }
    ctx.strokeStyle = '#817d91'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(w - pad, py(0)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), h - pad); ctx.stroke();
    ctx.setLineDash([7, 6]); ctx.strokeStyle = '#e7ae56'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(min), py(min)); ctx.lineTo(px(max), py(max)); ctx.stroke(); ctx.setLineDash([]);
    const c = config[select.value];
    function curve(fn, from, to, color, width) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); let active = false;
      for (let i = 0; i <= 1200; i++) {
        const x = from + (to - from) * i / 1200, y = fn(x);
        if (!Number.isFinite(y) || y < min || y > max) { active = false; continue; }
        if (!active) { ctx.moveTo(px(x), py(y)); active = true; } else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();
    }
    if (select.value === 'tan') {
      curve(c.base, -Math.PI / 2 + .03, Math.PI / 2 - .03, '#167c80', 2.5);
      ctx.setLineDash([4, 5]); ctx.strokeStyle = '#a8a4b4'; ctx.lineWidth = 1.2;
      [-Math.PI / 2, Math.PI / 2].forEach(x => { ctx.beginPath(); ctx.moveTo(px(x), pad); ctx.lineTo(px(x), h - pad); ctx.stroke(); }); ctx.setLineDash([]);
    } else curve(c.base, c.branch[0], c.branch[1], '#167c80', 2.5);
    curve(c.inv, c.input[0], c.input[1], '#d66b72', 3.2);
    const x = value(), y = c.inv(x);
    [[x, y, '#d66b72'], [y, x, '#167c80']].forEach(([a, b, color]) => {
      ctx.beginPath(); ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.arc(px(a), py(b), 6, 0, TAU); ctx.fill(); ctx.stroke();
    });
    ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#167c80'; ctx.fillText(c.baseName, pad + 4, pad + 15); ctx.fillStyle = '#d66b72'; ctx.textAlign = 'right'; ctx.fillText(c.name, w - pad - 4, h - pad - 8);
  }
  function update() {
    const c = config[select.value], x = value(), y = c.inv(x);
    document.getElementById('pair-label').textContent = c.label;
    document.getElementById('input-value').textContent = fmt(x);
    document.getElementById('function-name').textContent = c.name;
    document.getElementById('x-value').textContent = fmt(x);
    document.getElementById('y-value').textContent = `${fmt(y)} rad`;
    document.getElementById('point').textContent = `(${fmt(x)}, ${fmt(y)})`;
    document.getElementById('explanation').textContent = `The inverse maps ${fmt(x)} to ${fmt(y)} rad. Reflection swaps the coordinates, so the matching point on ${c.baseName} is (${fmt(y)}, ${fmt(x)}).`;
    draw();
  }
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  select.addEventListener('change', () => { slider.value = '50'; update(); }); slider.addEventListener('input', update);
  document.getElementById('reset').addEventListener('click', () => { select.value = 'asin'; slider.value = '50'; update(); });
  document.getElementById('record').addEventListener('click', () => { history.push(`${document.getElementById('function-name').textContent}: ${document.getElementById('point').textContent}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: inverse-function graphs reflect across y = x.' : 'Not quite. Swap x and y in each ordered pair to get the inverse graph.';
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
