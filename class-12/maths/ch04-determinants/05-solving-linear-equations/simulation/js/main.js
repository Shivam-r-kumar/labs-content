(() => {
  'use strict';
  const examples = {
    unique: [2, 1, 5, 1, -1, 1],
    parallel: [2, 1, 3, 4, 2, 8],
    coincident: [2, 1, 3, 4, 2, 6]
  };
  let coefficients = examples.unique.slice();
  const names = ['a', 'b', 'e', 'c', 'd', 'f'];
  const equations = document.getElementById('equations'), canvas = document.getElementById('graph'), ctx = canvas.getContext('2d'), history = [];
  const fmt = n => Number(n.toFixed(3)).toString();
  function values() {
    const [a, b, e, c, d, f] = coefficients;
    return { a, b, e, c, d, f, D: a * d - b * c, Dx: e * d - b * f, Dy: a * f - e * c };
  }
  function renderControls() {
    equations.replaceChildren();
    [['a', 'b', 'e', 'Equation 1'], ['c', 'd', 'f', 'Equation 2']].forEach((row, rowIndex) => {
      const line = document.createElement('div'); line.className = 'equation-row';
      const label = document.createElement('span'); label.textContent = row[3]; line.appendChild(label);
      row.slice(0, 3).forEach(name => {
        const index = names.indexOf(name), input = document.createElement('input');
        input.type = 'number'; input.step = '1'; input.value = String(coefficients[index]);
        input.setAttribute('aria-label', `${row[3]} coefficient ${name}`);
        input.addEventListener('input', () => { const next = Number(input.value); coefficients[index] = Number.isFinite(next) ? next : 0; document.getElementById('preset').value = 'custom'; update(); });
        line.appendChild(input);
      });
      equations.appendChild(line);
    });
  }
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height };
  }
  function draw() {
    const { w, h } = sizeCanvas(), pad = 32, min = -5, max = 5;
    const px = x => pad + (x - min) / (max - min) * (w - 2 * pad), py = y => h - pad - (y - min) / (max - min) * (h - 2 * pad);
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#eeedf3'; ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(px(i), pad); ctx.lineTo(px(i), h - pad); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pad, py(i)); ctx.lineTo(w - pad, py(i)); ctx.stroke(); }
    ctx.strokeStyle = '#817d91'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad, py(0)); ctx.lineTo(w - pad, py(0)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(0), pad); ctx.lineTo(px(0), h - pad); ctx.stroke();
    const v = values();
    function line(a, b, e, color) {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath();
      if (Math.abs(b) > 1e-10) {
        const y1 = (e - a * min) / b, y2 = (e - a * max) / b;
        ctx.moveTo(px(min), py(y1)); ctx.lineTo(px(max), py(y2));
      } else if (Math.abs(a) > 1e-10) {
        const x = e / a; ctx.moveTo(px(x), py(min)); ctx.lineTo(px(x), py(max));
      }
      ctx.stroke();
    }
    line(v.a, v.b, v.e, '#167c80'); line(v.c, v.d, v.f, '#d66b72');
    if (v.D !== 0) {
      const x = v.Dx / v.D, y = v.Dy / v.D;
      if (x >= min && x <= max && y >= min && y <= max) {
        ctx.beginPath(); ctx.fillStyle = '#32284c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.arc(px(x), py(y), 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#167c80'; ctx.fillText('equation 1', pad + 4, pad + 15); ctx.fillStyle = '#d66b72'; ctx.fillText('equation 2', pad + 4, pad + 31);
  }
  function update() {
    const v = values();
    document.getElementById('system-label').textContent = `${v.a}x + ${v.b}y = ${v.e}`;
    document.getElementById('d').textContent = fmt(v.D);
    document.getElementById('dx').textContent = fmt(v.Dx);
    document.getElementById('dy').textContent = fmt(v.Dy);
    if (v.D !== 0) {
      const x = v.Dx / v.D, y = v.Dy / v.D;
      document.getElementById('solution').textContent = `(x, y) = (${fmt(x)}, ${fmt(y)})`;
      document.getElementById('working').textContent = `D ≠ 0, so x = Dₓ/D = ${fmt(v.Dx)}/${fmt(v.D)} = ${fmt(x)} and y = Dᵧ/D = ${fmt(v.Dy)}/${fmt(v.D)} = ${fmt(y)}.`;
    } else if (v.Dx === 0 && v.Dy === 0) {
      document.getElementById('solution').textContent = 'Infinitely many solutions';
      document.getElementById('working').textContent = 'D = Dₓ = Dᵧ = 0. The equations represent the same line, so every point on it is a solution.';
    } else {
      document.getElementById('solution').textContent = 'No solution';
      document.getElementById('working').textContent = `D = 0, but Dₓ = ${fmt(v.Dx)} and Dᵧ = ${fmt(v.Dy)} are not both zero. The lines are parallel and distinct.`;
    }
    draw();
  }
  document.getElementById('preset').addEventListener('change', event => { if (event.target.value === 'custom') return; coefficients = examples[event.target.value].slice(); renderControls(); update(); });
  document.getElementById('reset').addEventListener('click', () => { document.getElementById('preset').value = 'unique'; coefficients = examples.unique.slice(); renderControls(); update(); });
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  document.getElementById('record').addEventListener('click', () => { const v = values(); history.push(`D=${fmt(v.D)}, Dₓ=${fmt(v.Dx)}, Dᵧ=${fmt(v.Dy)}; ${document.getElementById('solution').textContent}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: a non-zero coefficient determinant gives a unique solution.' : 'Not quite. When D = 0, the system is singular and needs a consistency check.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas); else window.addEventListener('resize', draw);
  renderControls(); update();
})();
