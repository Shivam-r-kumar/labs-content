(() => {
  'use strict';
  let points = [[-3, -1], [2, -2], [1, 3]];
  const controls = document.getElementById('points'), canvas = document.getElementById('graph'), ctx = canvas.getContext('2d'), history = [];
  const fmt = n => Number(n).toFixed(2).replace(/\.?0+$/, '');
  function signed() {
    const [a, b, c] = points;
    return .5 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  }
  function controlsUI() {
    controls.replaceChildren(...points.map((point, i) => {
      const row = document.createElement('div'); row.className = 'point-row';
      const name = document.createElement('b'); name.textContent = `P${i + 1}`;
      row.appendChild(name);
      ['x', 'y'].forEach((axis, j) => {
        const label = document.createElement('label'); label.textContent = axis;
        const input = document.createElement('input'); input.type = 'number'; input.min = '-5'; input.max = '5'; input.step = '.5'; input.value = point[j];
        input.setAttribute('aria-label', `${axis} coordinate of point P${i + 1}`);
        input.addEventListener('input', () => { point[j] = Math.max(-5, Math.min(5, Number(input.value) || 0)); document.getElementById('preset').value = 'custom'; update(); });
        label.appendChild(input); row.appendChild(label);
      });
      return row;
    }));
  }
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height };
  }
  function draw() {
    const { w, h } = sizeCanvas(), pad = 32, unit = Math.min((w - pad * 2) / 10, (h - pad * 2) / 10);
    const px = x => w / 2 + x * unit, py = y => h / 2 - y * unit;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#eeedf3'; ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(px(i), pad); ctx.lineTo(px(i), h - pad); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pad, py(i)); ctx.lineTo(w - pad, py(i)); ctx.stroke(); }
    ctx.strokeStyle = '#817d91'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(w - pad, py(0)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), h - pad); ctx.stroke();
    ctx.beginPath(); points.forEach(([x, y], i) => { if (!i) ctx.moveTo(px(x), py(y)); else ctx.lineTo(px(x), py(y)); }); ctx.closePath();
    ctx.fillStyle = 'rgba(22,124,128,.18)'; ctx.fill(); ctx.strokeStyle = '#167c80'; ctx.lineWidth = 3; ctx.stroke();
    points.forEach(([x, y], i) => { ctx.beginPath(); ctx.fillStyle = '#32284c'; ctx.arc(px(x), py(y), 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#32284c'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'left'; ctx.fillText(`P${i + 1} (${fmt(x)}, ${fmt(y)})`, px(x) + 10, py(y) - 8); });
  }
  function update() {
    const value = signed(), area = Math.abs(value);
    document.getElementById('area-label').textContent = `Area = ${fmt(area)} square units`;
    document.getElementById('signed-area').textContent = fmt(value);
    document.getElementById('orientation').textContent = value > 0 ? 'Counter-clockwise' : value < 0 ? 'Clockwise' : 'Collinear';
    document.getElementById('area').textContent = `${fmt(area)} square units`;
    document.getElementById('working').textContent = `½ |x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂)| = ½ |${fmt(2 * value)}| = ${fmt(area)}. ${area === 0 ? 'The points lie on one straight line.' : 'The shaded triangle has this non-negative area.'}`;
    draw();
  }
  document.getElementById('preset').addEventListener('click', () => { points = [[-3, -1], [2, -2], [1, 3]]; controlsUI(); update(); });
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  document.getElementById('record').addEventListener('click', () => { history.push(`vertices ${points.map(p => `(${fmt(p[0])}, ${fmt(p[1])})`).join(', ')}; area ${fmt(Math.abs(signed()))}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: orientation affects the sign, but geometric area is never negative.' : 'Not quite. Reversing the vertex order reverses the signed determinant.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas); else window.addEventListener('resize', draw);
  controlsUI(); update();
})();
