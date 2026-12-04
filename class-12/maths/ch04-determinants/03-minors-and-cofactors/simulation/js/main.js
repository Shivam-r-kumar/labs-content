(() => {
  'use strict';
  const matrices = {
    simple: [[2, 1, 3], [1, 0, 2], [4, 1, 8]],
    zero: [[1, 2, 3], [2, 4, 6], [0, 1, 1]]
  };
  let matrix = matrices.simple.map(row => row.slice()), selected = [0, 0];
  const grid = document.getElementById('matrix'), editGrid = document.getElementById('matrix-edit'), minorGrid = document.getElementById('minor-matrix'), history = [];
  function det2(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
  function minorMatrix() {
    return matrix.filter((_, i) => i !== selected[0]).map(row => row.filter((_, j) => j !== selected[1]));
  }
  function drawMatrix() {
    grid.replaceChildren();
    editGrid.replaceChildren();
    matrix.forEach((row, i) => row.forEach((value, j) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = String(value);
      button.classList.toggle('selected', selected[0] === i && selected[1] === j);
      button.setAttribute('aria-pressed', String(selected[0] === i && selected[1] === j));
      button.setAttribute('aria-label', `Select entry row ${i + 1}, column ${j + 1}, value ${value}`);
      button.addEventListener('click', () => { selected = [i, j]; drawMatrix(); update(); });
      grid.appendChild(button);
      const input = document.createElement('input'); input.type = 'number'; input.step = '1'; input.value = String(value);
      input.setAttribute('aria-label', `Edit matrix entry row ${i + 1}, column ${j + 1}`);
      input.addEventListener('input', () => {
        const next = Number(input.value);
        matrix[i][j] = Number.isFinite(next) ? next : 0;
        grid.children[i * 3 + j].textContent = String(matrix[i][j]);
        document.getElementById('preset').value = 'custom';
        update();
      });
      editGrid.appendChild(input);
    }));
  }
  function drawMinor() {
    minorGrid.replaceChildren(...minorMatrix().flat().map(value => {
      const cell = document.createElement('span'); cell.className = 'minor-cell'; cell.textContent = String(value); return cell;
    }));
  }
  function update() {
    const [i, j] = selected, m = det2(minorMatrix()), sign = (i + j) % 2 ? -1 : 1, cofactor = sign * m;
    document.getElementById('cell-label').textContent = `Selected: a${i + 1}${j + 1}`;
    document.getElementById('entry').textContent = String(matrix[i][j]);
    document.getElementById('minor').textContent = String(m);
    document.getElementById('sign').textContent = sign > 0 ? '+1' : '−1';
    document.getElementById('cofactor').textContent = String(cofactor);
    document.getElementById('working').textContent = `Delete row ${i + 1} and column ${j + 1}: M${i + 1}${j + 1} = (${minorMatrix()[0][0]} × ${minorMatrix()[1][1]}) − (${minorMatrix()[0][1]} × ${minorMatrix()[1][0]}) = ${m}. Then C${i + 1}${j + 1} = (−1)^${i + j + 2} × ${m} = ${cofactor}.`;
    drawMinor();
  }
  document.getElementById('preset').addEventListener('change', event => {
    if (event.target.value === 'custom') return;
    matrix = matrices[event.target.value].map(row => row.slice()); selected = [0, 0]; drawMatrix(); update();
  });
  document.getElementById('reset').addEventListener('click', () => {
    document.getElementById('preset').value = 'simple'; matrix = matrices.simple.map(row => row.slice()); selected = [0, 0]; drawMatrix(); update();
  });
  function renderHistory() { document.getElementById('history').replaceChildren(...history.map((item, i) => { const line = document.createElement('div'); line.textContent = `Trial ${i + 1}: ${item}`; return line; })); }
  document.getElementById('record').addEventListener('click', () => { history.push(`M${selected[0] + 1}${selected[1] + 1} = ${det2(minorMatrix())}; C${selected[0] + 1}${selected[1] + 1} = ${document.getElementById('cofactor').textContent}`); if (history.length > 5) history.shift(); renderHistory(); });
  document.getElementById('clear').addEventListener('click', () => { history.length = 0; renderHistory(); });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'right';
    document.getElementById('quiz-result').textContent = correct ? 'Correct: the checkerboard factor supplies the cofactor sign.' : 'Not quite. A cofactor is the minor multiplied by (−1) to the row-plus-column power.';
    document.getElementById('quiz-result').style.color = correct ? 'var(--ok)' : 'var(--no)';
  }));
  const guide = document.getElementById('guide-panel'), toggle = document.getElementById('guide-toggle');
  function setGuide(open) { guide.classList.toggle('open', open); guide.setAttribute('aria-hidden', String(!open)); guide.inert = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '‹' : '›'; }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  drawMatrix(); update();
})();
