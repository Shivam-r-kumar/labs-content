(() => {
  'use strict';
  const presets = {
    identity: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    simple: [[2, 1, 3], [1, 0, 2], [4, 1, 8]],
    zero: [[1, 2, 3], [2, 4, 6], [0, 1, 1]]
  };
  let order = 3, values = presets.simple.map(row => row.slice());
  const grid = document.getElementById('matrix'), history = [];
  function det(m) {
    if (m.length === 1) return m[0][0];
    if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
      - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
      + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }
  function drawMatrix() {
    grid.style.setProperty('--n', order);
    grid.replaceChildren();
    for (let i = 0; i < order; i++) for (let j = 0; j < order; j++) {
      const input = document.createElement('input');
      input.type = 'number'; input.step = '1'; input.value = String(values[i][j]);
      input.setAttribute('aria-label', `Matrix entry row ${i + 1}, column ${j + 1}`);
      input.addEventListener('input', () => {
        const value = Number(input.value);
        values[i][j] = Number.isFinite(value) ? value : 0;
        document.getElementById('preset').value = 'custom';
        update();
      });
      grid.appendChild(input);
    }
  }
  function update() {
    const determinant = det(values);
    document.getElementById('order-label').textContent = `Order ${order}`;
    document.getElementById('order-value').textContent = `${order} × ${order}`;
    document.getElementById('det-value').textContent = Number.isInteger(determinant) ? String(determinant) : determinant.toFixed(3);
    document.getElementById('matrix-status').textContent = determinant === 0 ? 'Singular · no inverse' : 'Non-singular · invertible';
    let working;
    if (order === 2) {
      working = `det(A) = (${values[0][0]} × ${values[1][1]}) − (${values[0][1]} × ${values[1][0]}) = ${determinant}.`;
    } else {
      const [a, b, c] = values[0], [, d, e] = values[1], [, , f] = values[2];
      const term1 = a * (values[1][1] * values[2][2] - values[1][2] * values[2][1]);
      const term2 = -b * (values[1][0] * values[2][2] - values[1][2] * values[2][0]);
      const term3 = c * (values[1][0] * values[2][1] - values[1][1] * values[2][0]);
      working = `First-row expansion: ${a}(${values[1][1]}·${values[2][2]} − ${values[1][2]}·${values[2][1]}) − ${b}(${values[1][0]}·${values[2][2]} − ${values[1][2]}·${values[2][0]}) + ${c}(${values[1][0]}·${values[2][1]} − ${values[1][1]}·${values[2][0]}) = ${term1} ${term2 < 0 ? '−' : '+'} ${Math.abs(term2)} ${term3 < 0 ? '−' : '+'} ${Math.abs(term3)} = ${determinant}.`;
    }
    document.getElementById('working').textContent = working;
  }
  document.getElementById('order').addEventListener('change', event => {
    order = Number(event.target.value);
    values = order === 2 ? [[2, 1], [1, 3]] : presets.simple.map(row => row.slice());
    document.getElementById('preset').value = order === 2 ? 'custom' : 'simple';
    drawMatrix(); update();
  });
  document.getElementById('preset').addEventListener('change', event => {
    if (event.target.value === 'custom') return;
    values = presets[event.target.value].slice(0, order).map(row => row.slice(0, order));
    drawMatrix(); update();
  });
  document.getElementById('reset').addEventListener('click', () => {
    order = 3; document.getElementById('order').value = '3';
    document.getElementById('preset').value = 'simple'; values = presets.simple.map(row => row.slice());
    drawMatrix(); update();
  });
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  document.getElementById('record').addEventListener('click', () => { history.push(`Order ${order}, det(A) = ${det(values)}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: det(A) = 0 means the rows (and columns) are dependent.' : 'Not quite. A zero determinant signals linear dependence, not that every entry is zero.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  drawMatrix(); update();
})();
