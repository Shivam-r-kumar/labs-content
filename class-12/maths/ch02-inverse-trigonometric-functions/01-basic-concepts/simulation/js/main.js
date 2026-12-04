(() => {
  'use strict';
  const config = {
    sin: { name: 'sin⁻¹ x = arcsin x', base: x => Math.sin(x), inverse: x => Math.asin(x), branch: [-Math.PI / 2, Math.PI / 2], inverseDomain: [-1, 1] },
    cos: { name: 'cos⁻¹ x = arccos x', base: x => Math.cos(x), inverse: x => Math.acos(x), branch: [0, Math.PI], inverseDomain: [-1, 1] },
    tan: { name: 'tan⁻¹ x = arctan x', base: x => Math.tan(x), inverse: x => Math.atan(x), branch: [-Math.PI / 2, Math.PI / 2], inverseDomain: [-1, 1] }
  };
  const select = document.getElementById('function');
  const slider = document.getElementById('input');
  const canvas = document.getElementById('graph');
  const ctx = canvas.getContext('2d');
  const history = [];
  const fmt = n => Number(n).toFixed(3).replace(/\.?0+$/, '');
  const pi = n => {
    const fractions = [[-Math.PI, '−π'], [-Math.PI / 2, '−π/2'], [0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']];
    const match = fractions.find(([value]) => Math.abs(n - value) < .02);
    return match ? match[1] : fmt(n);
  };
  function sizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr)), height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }
  function plot() {
    const { width, height } = sizeCanvas();
    ctx.clearRect(0, 0, width, height);
    const pad = 42, xmin = -Math.PI, xmax = Math.PI, ymin = -Math.PI, ymax = Math.PI;
    const px = x => pad + (x - xmin) / (xmax - xmin) * (width - 2 * pad);
    const py = y => height - pad - (y - ymin) / (ymax - ymin) * (height - 2 * pad);
    ctx.strokeStyle = '#e9e7ef'; ctx.lineWidth = 1;
    for (let k = -3; k <= 3; k++) {
      const v = k * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(px(v), pad); ctx.lineTo(px(v), height - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, py(v)); ctx.lineTo(width - pad, py(v)); ctx.stroke();
    }
    ctx.strokeStyle = '#827d91'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(width - pad, py(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), height - pad); ctx.stroke();
    ctx.setLineDash([7, 6]); ctx.strokeStyle = '#e7ae56'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px(xmin), py(xmin)); ctx.lineTo(px(xmax), py(xmax)); ctx.stroke(); ctx.setLineDash([]);
    const c = config[select.value];
    function curve(fn, from, to, color, widthLine) {
      ctx.strokeStyle = color; ctx.lineWidth = widthLine; ctx.beginPath();
      let active = false;
      for (let i = 0; i <= 700; i++) {
        const x = from + (to - from) * i / 700, y = fn(x);
        if (!Number.isFinite(y) || y < ymin || y > ymax) { active = false; continue; }
        if (!active) { ctx.moveTo(px(x), py(y)); active = true; } else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();
    }
    curve(c.base, c.branch[0], c.branch[1], '#167c80', 3);
    curve(c.inverse, c.inverseDomain[0], c.inverseDomain[1], '#d66b72', 3);
    const value = Number(slider.value) / 100;
    const theta = c.inverse(value);
    [[theta, value, '#167c80'], [value, theta, '#d66b72']].forEach(([x, y, color]) => {
      ctx.beginPath(); ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.arc(px(x), py(y), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.font = '12px system-ui'; ctx.fillStyle = '#6d6a80'; ctx.textAlign = 'center';
    ctx.fillText('x', width - pad + 12, py(0) + 4); ctx.fillText('y', px(0) + 12, pad - 8);
    ctx.fillStyle = '#167c80'; ctx.fillText('f', px(-2.75), py(c.base(-2.75)) - 10);
    ctx.fillStyle = '#d66b72'; ctx.fillText('f⁻¹', px(.7), py(c.inverse(.7)) - 12);
  }
  function update() {
    const c = config[select.value], value = Number(slider.value) / 100, theta = c.inverse(value);
    const xText = fmt(value), yText = `${fmt(theta)} rad (${pi(theta)})`;
    document.getElementById('pair-label').textContent = `f(x) = ${select.value} x`;
    document.getElementById('input-value').textContent = xText;
    document.getElementById('function-name').textContent = c.name;
    document.getElementById('x-value').textContent = xText;
    document.getElementById('y-value').textContent = yText;
    document.getElementById('ordered-pair').textContent = `(${xText}, ${fmt(theta)})`;
    document.getElementById('explanation').textContent = `The principal ${select.value} branch is one-to-one. ${select.value}⁻¹(${xText}) = ${fmt(theta)} rad, and the original function maps that angle back to ${fmt(c.base(theta))}.`;
    plot();
  }
  function renderHistory() {
    document.getElementById('history').replaceChildren(...history.map((item, i) => {
      const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line;
    }));
  }
  select.addEventListener('change', update);
  slider.addEventListener('input', update);
  document.getElementById('reset').addEventListener('click', () => { select.value = 'sin'; slider.value = '60'; update(); });
  document.getElementById('record').addEventListener('click', () => {
    history.push(`${select.value}⁻¹(${fmt(Number(slider.value) / 100)}) = ${document.getElementById('y-value').textContent}`);
    if (history.length > 5) history.shift(); renderHistory();
  });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: the coordinates swap, so the graph reflects in y = x.' : 'Not quite. The inverse swaps the input and output coordinates.';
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
