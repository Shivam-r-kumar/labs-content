(() => {
  'use strict';
  const config = {
    asin: { name: 'sin⁻¹ x', domain: [-1, 1], range: [-Math.PI / 2, Math.PI / 2], domainText: '[−1, 1]', rangeText: '[−π/2, π/2]', fn: Math.asin, initial: 50 },
    acos: { name: 'cos⁻¹ x', domain: [-1, 1], range: [0, Math.PI], domainText: '[−1, 1]', rangeText: '[0, π]', fn: Math.acos, initial: 50 },
    atan: { name: 'tan⁻¹ x', domain: [-5, 5], range: [-Math.PI / 2, Math.PI / 2], domainText: 'ℝ (all real numbers)', rangeText: '(−π/2, π/2)', fn: Math.atan, initial: 50 }
  };
  const select = document.getElementById('function'), slider = document.getElementById('input');
  const canvas = document.getElementById('graph'), ctx = canvas.getContext('2d'), history = [];
  const fmt = n => Number(n).toFixed(3).replace(/\.?0+$/, '');
  const pi = n => {
    const options = [[-Math.PI / 2, '−π/2'], [0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']];
    const item = options.find(([value]) => Math.abs(n - value) < .02);
    return item ? item[1] : `${fmt(n)} rad`;
  };
  function inputValue() {
    const c = config[select.value], t = Number(slider.value) / 100;
    return select.value === 'atan' ? t * 5 : t;
  }
  function sizeCanvas() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr)), h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }
  function plot() {
    const { width, height } = sizeCanvas(), c = config[select.value], pad = 48;
    const [xmin, xmax] = c.domain, [ymin, ymax] = c.range;
    const px = x => pad + (x - xmin) / (xmax - xmin) * (width - 2 * pad);
    const py = y => height - pad - (y - ymin) / (ymax - ymin) * (height - 2 * pad);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(22,124,128,.08)'; ctx.fillRect(px(xmin), pad, px(xmax) - px(xmin), height - 2 * pad);
    ctx.fillStyle = 'rgba(214,107,114,.1)'; ctx.fillRect(pad, py(ymax), width - 2 * pad, py(ymin) - py(ymax));
    ctx.strokeStyle = '#e9e7ef'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const x = xmin + (xmax - xmin) * i / 4, y = ymin + (ymax - ymin) * i / 4;
      ctx.beginPath(); ctx.moveTo(px(x), pad); ctx.lineTo(px(x), height - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, py(y)); ctx.lineTo(width - pad, py(y)); ctx.stroke();
    }
    if (xmin <= 0 && xmax >= 0) { ctx.strokeStyle = '#827d91'; ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), height - pad); ctx.stroke(); }
    if (ymin <= 0 && ymax >= 0) { ctx.strokeStyle = '#827d91'; ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(width - pad, py(0)); ctx.stroke(); }
    ctx.strokeStyle = '#d66b72'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 600; i++) {
      const x = xmin + (xmax - xmin) * i / 600, y = c.fn(x);
      if (!Number.isFinite(y)) continue;
      if (!i) ctx.moveTo(px(x), py(y)); else ctx.lineTo(px(x), py(y));
    }
    ctx.stroke();
    const x = inputValue(), y = c.fn(x);
    ctx.beginPath(); ctx.fillStyle = '#32284c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.arc(px(x), py(y), 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#167c80'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('allowed input', pad + 4, pad + 15);
    ctx.fillStyle = '#d66b72'; ctx.textAlign = 'right'; ctx.fillText('possible output', width - pad - 4, pad + 15);
  }
  function update() {
    const c = config[select.value], x = inputValue(), y = c.fn(x);
    document.getElementById('pair-label').textContent = c.name;
    document.getElementById('input-value').textContent = fmt(x);
    document.getElementById('domain').textContent = c.domainText;
    document.getElementById('range').textContent = c.rangeText;
    document.getElementById('x-value').textContent = fmt(x);
    document.getElementById('y-value').textContent = `${fmt(y)} rad (${pi(y)})`;
    document.getElementById('explanation').textContent = `${c.name}(${fmt(x)}) = ${fmt(y)} rad. The input is inside the domain, and this angle lies in the principal range ${c.rangeText}.`;
    plot();
  }
  function renderHistory() {
    document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; }));
  }
  select.addEventListener('change', () => { slider.value = String(config[select.value].initial); update(); });
  slider.addEventListener('input', update);
  document.getElementById('reset').addEventListener('click', () => { select.value = 'asin'; slider.value = '50'; update(); });
  document.getElementById('record').addEventListener('click', () => { history.push(`${config[select.value].name}(${fmt(inputValue())}) = ${document.getElementById('y-value').textContent}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: sine outputs lie in [−1, 1], so that is arcsin’s domain.' : 'Not quite. Inverse sine accepts only sine values between −1 and 1.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  if ('ResizeObserver' in window) new ResizeObserver(plot).observe(canvas); else window.addEventListener('resize', plot);
  update();
})();
