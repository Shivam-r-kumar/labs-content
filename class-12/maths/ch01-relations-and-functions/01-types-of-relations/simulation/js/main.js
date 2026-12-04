(() => {
  'use strict';
  const n = 4;
  const names = ['1', '2', '3', '4'];
  const matrixEl = document.getElementById('matrix');
  const preset = document.getElementById('preset');
  const canvas = document.getElementById('relation-graph');
  const ctx = canvas.getContext('2d');
  const history = [];
  let relation = [];

  function makeRelation(kind) {
    const r = Array.from({ length: n }, () => Array(n).fill(false));
    const pair = (a, b) => { r[a][b] = true; };
    if (kind === 'universal') {
      r.forEach(row => row.fill(true));
    } else if (kind === 'identity' || kind === 'reflexive') {
      for (let i = 0; i < n; i++) pair(i, i);
      if (kind === 'reflexive') pair(0, 1);
    } else if (kind === 'symmetric') {
      for (let i = 0; i < n; i++) pair(i, i);
      [[0, 1], [1, 0], [1, 2], [2, 1]].forEach(([a, b]) => pair(a, b));
    } else if (kind === 'transitive') {
      for (let i = 0; i < n; i++) pair(i, i);
      [[0, 1], [0, 2], [1, 2]].forEach(([a, b]) => pair(a, b));
    } else if (kind === 'blocks') {
      for (let a = 0; a < n; a++) {
        for (let b = 0; b < n; b++) {
          if (Math.floor(a / 2) === Math.floor(b / 2)) pair(a, b);
        }
      }
    }
    return r;
  }

  function properties() {
    const pairs = [];
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) if (relation[a][b]) pairs.push([a, b]);
    }
    const reflexive = relation.every((row, i) => row[i]);
    let symmetric = true;
    let transitive = true;
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        if (relation[a][b] !== relation[b][a]) symmetric = false;
        for (let c = 0; c < n; c++) {
          if (relation[a][b] && relation[b][c] && !relation[a][c]) transitive = false;
        }
      }
    }
    return { pairs, reflexive, symmetric, transitive, empty: pairs.length === 0, universal: pairs.length === n * n };
  }

  function renderMatrix() {
    matrixEl.replaceChildren();
    const corner = document.createElement('span');
    corner.className = 'axis';
    corner.textContent = 'a / b';
    matrixEl.appendChild(corner);
    names.forEach(name => {
      const axis = document.createElement('span');
      axis.className = 'axis';
      axis.textContent = name;
      matrixEl.appendChild(axis);
    });
    for (let a = 0; a < n; a++) {
      const row = document.createElement('span');
      row.className = 'axis';
      row.textContent = names[a];
      matrixEl.appendChild(row);
      for (let b = 0; b < n; b++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.setAttribute('aria-label', `Toggle ordered pair (${names[a]}, ${names[b]})`);
        cell.setAttribute('aria-pressed', String(relation[a][b]));
        cell.textContent = relation[a][b] ? '1' : '0';
        cell.addEventListener('click', () => {
          relation[a][b] = !relation[a][b];
          preset.value = 'custom';
          update();
        });
        matrixEl.appendChild(cell);
      }
    }
  }

  function sizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }

  function arrow(x1, y1, x2, y2, color, curve = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const bend = curve * 22;
    const cx = (x1 + x2) / 2 + px * bend;
    const cy = (y1 + y2) / 2 + py * bend;
    const sx = x1 + ux * 24;
    const sy = y1 + uy * 24;
    const ex = x2 - ux * 29;
    const ey = y2 - uy * 29;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (curve) ctx.moveTo(sx, sy), ctx.quadraticCurveTo(cx, cy, ex, ey);
    else ctx.moveTo(sx, sy), ctx.lineTo(ex, ey);
    ctx.stroke();
    const tx = ex - cx;
    const ty = ey - cy;
    const angle = Math.atan2(ty, tx);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 10 * Math.cos(angle - .45), ey - 10 * Math.sin(angle - .45));
    ctx.lineTo(ex - 10 * Math.cos(angle + .45), ey - 10 * Math.sin(angle + .45));
    ctx.closePath();
    ctx.fill();
  }

  function drawGraph() {
    const { width, height } = sizeCanvas();
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2 + 8;
    const radius = Math.max(70, Math.min(width * .32, height * .32));
    const points = names.map((_, i) => {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / n;
      return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
    });
    const p = properties();
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        if (!relation[a][b] || a === b) continue;
        const reverse = relation[b][a];
        arrow(points[a].x, points[a].y, points[b].x, points[b].y, '#167c80', reverse ? (a < b ? 1 : -1) : 0);
      }
    }
    for (let i = 0; i < n; i++) {
      if (!relation[i][i]) continue;
      const point = points[i];
      ctx.strokeStyle = '#d66b72';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(point.x, point.y - 20, 15, Math.PI * .1, Math.PI * 1.8);
      ctx.stroke();
      const angle = Math.PI * 1.8;
      const ex = point.x + 15 * Math.cos(angle);
      const ey = point.y - 20 + 15 * Math.sin(angle);
      ctx.fillStyle = '#d66b72';
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 8, ey - 2);
      ctx.lineTo(ex - 2, ey - 8);
      ctx.closePath();
      ctx.fill();
    }
    points.forEach((point, i) => {
      ctx.beginPath();
      ctx.fillStyle = '#32284c';
      ctx.arc(point.x, point.y, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e7ae56';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(names[i], point.x, point.y);
    });
    ctx.fillStyle = '#6d6a80';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.pairs.length} ordered pair${p.pairs.length === 1 ? '' : 's'} in R`, cx, 22);
  }

  function update() {
    renderMatrix();
    const p = properties();
    document.getElementById('pair-count').textContent = `${p.pairs.length} / ${n * n}`;
    document.getElementById('reflexive').textContent = p.reflexive ? 'Yes' : 'No';
    document.getElementById('symmetric').textContent = p.symmetric ? 'Yes' : 'No';
    document.getElementById('transitive').textContent = p.transitive ? 'Yes' : 'No';
    const equivalent = p.reflexive && p.symmetric && p.transitive;
    const good = [];
    if (p.reflexive) good.push('reflexive');
    if (p.symmetric) good.push('symmetric');
    if (p.transitive) good.push('transitive');
    let classification = p.empty ? 'Empty relation' : p.universal ? 'Universal relation' : equivalent ? 'Equivalence relation' : good.length ? good.join(' · ') : 'None of these properties';
    if (p.universal) classification += ' · equivalence';
    document.getElementById('classification').textContent = classification;
    const pairText = p.pairs.length ? p.pairs.map(([a, b]) => `(${names[a]}, ${names[b]})`).join(', ') : 'no ordered pairs';
    document.getElementById('explanation').textContent = `R contains ${pairText}. ${equivalent ? 'All three defining properties hold, so R is an equivalence relation.' : 'Toggle a matrix cell to see how adding or removing a pair changes the properties.'}`;
    drawGraph();
  }

  function renderHistory() {
    const box = document.getElementById('history');
    box.replaceChildren(...history.map((item, index) => {
      const line = document.createElement('div');
      line.textContent = `Trial ${index + 1}: ${item}`;
      return line;
    }));
  }

  preset.addEventListener('change', () => {
    if (preset.value !== 'custom') relation = makeRelation(preset.value);
    update();
  });
  document.getElementById('reset').addEventListener('click', () => {
    preset.value = 'identity';
    relation = makeRelation('identity');
    update();
  });
  document.getElementById('record').addEventListener('click', () => {
    const p = properties();
    const type = p.reflexive && p.symmetric && p.transitive ? 'equivalence' : 'not an equivalence';
    history.push(`${p.pairs.length} pairs; ${type}`);
    if (history.length > 5) history.shift();
    renderHistory();
  });
  document.getElementById('clear').addEventListener('click', () => {
    history.length = 0;
    renderHistory();
  });
  document.querySelectorAll('.quiz-options button').forEach(button => {
    button.addEventListener('click', () => {
      const right = button.dataset.answer === 'right';
      document.getElementById('quiz-result').textContent = right ? 'Correct: all three properties are required.' : 'Not quite. Check the three property tests above.';
      document.getElementById('quiz-result').style.color = right ? 'var(--ok)' : 'var(--no)';
    });
  });
  const guide = document.getElementById('guide-panel');
  const toggle = document.getElementById('guide-toggle');
  function setGuide(open) {
    guide.classList.toggle('open', open);
    guide.setAttribute('aria-hidden', String(!open));
    guide.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '‹' : '›';
  }
  toggle.addEventListener('click', () => setGuide(guide.getAttribute('aria-hidden') === 'true'));
  document.getElementById('guide-close').addEventListener('click', () => { setGuide(false); toggle.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { setGuide(false); toggle.focus(); } });
  if ('ResizeObserver' in window) new ResizeObserver(drawGraph).observe(canvas);
  else window.addEventListener('resize', drawGraph);
  relation = makeRelation('identity');
  update();
})();
