(() => {
  'use strict';
  const presets = {
    simple: [[2, 1], [1, 3]],
    identity: [[1, 0], [0, 1]],
    singular: [[1, 2], [2, 4]]
  };
  let matrix = presets.simple.map(row => row.slice());
  const history = [];
  const determinant = m => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const fmt = n => Number(n.toFixed(3)).toString();
  function renderMatrix(id, m, editable) {
    const host = document.getElementById(id); host.replaceChildren();
    m.flat().forEach((value, index) => {
      const cell = document.createElement(editable ? 'label' : 'span');
      cell.className = 'matrix-cell';
      if (editable) {
        const input = document.createElement('input'); input.type = 'number'; input.step = '1'; input.value = String(value);
        input.setAttribute('aria-label', `Matrix entry row ${Math.floor(index / 2) + 1}, column ${index % 2 + 1}`);
        input.addEventListener('input', () => { const next = Number(input.value); matrix[Math.floor(index / 2)][index % 2] = Number.isFinite(next) ? next : 0; document.getElementById('preset').value = 'custom'; update(); });
        cell.appendChild(input);
      } else cell.textContent = Number.isFinite(value) ? fmt(value) : '—';
      host.appendChild(cell);
    });
  }
  function update() {
    const d = determinant(matrix), adj = [[matrix[1][1], -matrix[0][1]], [-matrix[1][0], matrix[0][0]]];
    const inv = d === 0 ? [[NaN, NaN], [NaN, NaN]] : adj.map(row => row.map(value => value / d));
    const product = [
      [matrix[0][0] * (inv[0][0] || 0) + matrix[0][1] * (inv[1][0] || 0), matrix[0][0] * (inv[0][1] || 0) + matrix[0][1] * (inv[1][1] || 0)],
      [matrix[1][0] * (inv[0][0] || 0) + matrix[1][1] * (inv[1][0] || 0), matrix[1][0] * (inv[0][1] || 0) + matrix[1][1] * (inv[1][1] || 0)]
    ];
    document.getElementById('det-label').textContent = `det(A) = ${fmt(d)}`;
    document.getElementById('det').textContent = fmt(d);
    document.getElementById('adj-summary').textContent = `[[${adj[0].join(', ')}], [${adj[1].join(', ')}]]`;
    document.getElementById('status').textContent = d === 0 ? 'No inverse (singular)' : 'Inverse exists';
    document.getElementById('status').style.color = d === 0 ? 'var(--no)' : 'var(--ok)';
    document.getElementById('working').textContent = d === 0 ? 'det(A) = 0, so A⁻¹ = Adj(A)/det(A) is undefined. This matrix is singular.' : `A⁻¹ = (1/${fmt(d)}) × [[${adj[0].join(', ')}], [${adj[1].join(', ')}]] = [[${inv[0].map(fmt).join(', ')}], [${inv[1].map(fmt).join(', ')}]].`;
    document.getElementById('verify').textContent = d === 0 ? 'A × A⁻¹ cannot be formed because the inverse does not exist.' : `Check: A × A⁻¹ = [[${product[0].map(fmt).join(', ')}], [${product[1].map(fmt).join(', ')}]] = I.`;
    renderMatrix('matrix-a', matrix, true); renderMatrix('matrix-adj', adj, false); renderMatrix('matrix-inv', inv, false);
  }
  document.getElementById('preset').addEventListener('change', event => {
    if (event.target.value === 'custom') return;
    matrix = presets[event.target.value].map(row => row.slice()); update();
  });
  document.getElementById('reset').addEventListener('click', () => { document.getElementById('preset').value = 'simple'; matrix = presets.simple.map(row => row.slice()); update(); });
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  document.getElementById('record').addEventListener('click', () => { history.push(`det(A) = ${fmt(determinant(matrix))}; ${determinant(matrix) === 0 ? 'singular' : 'inverse exists'}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: a square matrix is invertible exactly when its determinant is non-zero.' : 'Not quite. The inverse formula divides by det(A), so it must not be zero.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  update();
})();
