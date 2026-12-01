(() => {
  'use strict';
  const pattern = document.getElementById('pattern');
  const domainSize = document.getElementById('domain-size');
  const codomainSize = document.getElementById('codomain-size');
  const domainOutput = document.getElementById('domain-value');
  const codomainOutput = document.getElementById('codomain-value');
  const mappingControls = document.getElementById('mapping-controls');
  const canvas = document.getElementById('function-graph');
  const ctx = canvas.getContext('2d');
  const history = [];
  let mapping = [];

  const domainNames = n => Array.from({ length: n }, (_, i) => `x${i + 1}`);
  const codomainNames = n => Array.from({ length: n }, (_, i) => `y${i + 1}`);
  const nDomain = () => Number(domainSize.value);
  const nCodomain = () => Number(codomainSize.value);

  function presetPossible(kind, n, m) {
    if (kind === 'bijective') return n === m;
    if (kind === 'injection') return n <= m;
    if (kind === 'surjection') return n > m;
    if (kind === 'into') return n > 1 && m > 1;
    return true;
  }

  function makeMapping(kind, n, m, previous) {
    if (kind === 'custom') {
      return Array.from({ length: n }, (_, i) => Number.isInteger(previous[i]) ? previous[i] % m : i % m);
    }
    if (kind === 'bijective' && n === m) return Array.from({ length: n }, (_, i) => i);
    if (kind === 'injection' && n <= m) return Array.from({ length: n }, (_, i) => i);
    if (kind === 'surjection' && n >= m) return Array.from({ length: n }, (_, i) => Math.min(i, m - 1));
    if (kind === 'into') return Array(n).fill(0);
    return Array.from({ length: n }, (_, i) => i % m);
  }

  function properties() {
    const n = nDomain();
    const m = nCodomain();
    const image = new Set(mapping);
    const oneOne = image.size === n;
    const onto = image.size === m;
    let type = 'Many-to-one into';
    if (oneOne && onto) type = 'Bijective';
    else if (oneOne) type = 'One-to-one into';
    else if (onto) type = 'Many-to-one onto';
    return { n, m, image, oneOne, onto, type };
  }

  function renderMappings() {
    const xs = domainNames(nDomain());
    const ys = codomainNames(nCodomain());
    mappingControls.replaceChildren(...xs.map((x, i) => {
      const row = document.createElement('div');
      row.className = 'mapping-row';
      const label = document.createElement('label');
      label.htmlFor = `image-${i}`;
      label.textContent = `${x} maps to`;
      const select = document.createElement('select');
      select.id = `image-${i}`;
      select.setAttribute('aria-label', `Image of ${x}`);
      ys.forEach((y, j) => {
        const option = document.createElement('option');
        option.value = String(j);
        option.textContent = y;
        select.appendChild(option);
      });
      select.value = String(mapping[i]);
      select.addEventListener('change', () => {
        mapping[i] = Number(select.value);
        pattern.value = 'custom';
        update();
      });
      row.append(label, select);
      return row;
    }));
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

  function drawArrow(x1, y1, x2, y2, curve, color) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const sx = x1 + ux * 24;
    const sy = y1 + uy * 24;
    const ex = x2 - ux * 26;
    const ey = y2 - uy * 26;
    const cx = (sx + ex) / 2 + px * curve;
    const cy = (sy + ey) / 2 + py * curve;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    if (curve) ctx.quadraticCurveTo(cx, cy, ex, ey);
    else ctx.lineTo(ex, ey);
    ctx.stroke();
    const angle = Math.atan2(ey - cy, ex - cx);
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
    const n = nDomain();
    const m = nCodomain();
    const xs = domainNames(n);
    const ys = codomainNames(m);
    const xLeft = width * .27;
    const xRight = width * .73;
    const yAt = (i, count) => height * (.15 + (i + 1) * .7 / (count + 1));
    const incoming = Array(m).fill(0);
    mapping.forEach(j => { incoming[j]++; });
    mapping.forEach((j, i) => {
      const lane = (i - (mapping.length - 1) / 2) * 9;
      drawArrow(xLeft, yAt(i, n), xRight, yAt(j, m), lane, '#279a98');
    });
    xs.forEach((label, i) => {
      const x = xLeft, y = yAt(i, n);
      ctx.fillStyle = '#32284c';
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e7ae56'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y);
    });
    ys.forEach((label, i) => {
      const x = xRight, y = yAt(i, m);
      ctx.fillStyle = incoming[i] ? '#167c80' : '#9a97a9';
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = incoming[i] ? '#e7ae56' : '#d6d3df'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y);
    });
    ctx.fillStyle = '#6d6a80'; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DOMAIN A', xLeft, 18);
    ctx.fillText('CODOMAIN B', xRight, 18);
  }

  function update() {
    const p = properties();
    const viable = presetPossible(pattern.value, p.n, p.m);
    domainOutput.textContent = String(p.n);
    codomainOutput.textContent = String(p.m);
    document.getElementById('set-sizes').textContent = `|A| = ${p.n} · |B| = ${p.m}`;
    document.getElementById('one-to-one').textContent = p.oneOne ? 'Yes' : 'No';
    document.getElementById('onto').textContent = p.onto ? 'Yes' : 'No';
    document.getElementById('image-set').textContent = `{${[...p.image].sort((a, b) => a - b).map(i => `y${i + 1}`).join(', ')}}`;
    document.getElementById('classification').textContent = p.type;
    let message = `${p.type}: `;
    message += p.oneOne ? 'distinct inputs have distinct images. ' : 'at least two inputs share an image. ';
    message += p.onto ? 'Every codomain element is reached.' : 'Some codomain elements are not reached.';
    if (!viable) message = `The selected preset cannot be formed with |A| = ${p.n} and |B| = ${p.m}. The diagram remains a valid function; its actual type is ${p.type}. ` + message;
    document.getElementById('explanation').textContent = message;
    renderMappings();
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

  pattern.addEventListener('change', () => {
    mapping = makeMapping(pattern.value, nDomain(), nCodomain(), mapping);
    update();
  });
  [domainSize, codomainSize].forEach(input => input.addEventListener('input', () => {
    mapping = makeMapping(pattern.value, nDomain(), nCodomain(), mapping);
    update();
  }));
  document.getElementById('reset').addEventListener('click', () => {
    domainSize.value = '3';
    codomainSize.value = '4';
    pattern.value = 'injection';
    mapping = makeMapping('injection', 3, 4, []);
    update();
  });
  document.getElementById('record').addEventListener('click', () => {
    const p = properties();
    history.push(`${p.type}; |A|=${p.n}; |B|=${p.m}`);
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
      document.getElementById('quiz-result').textContent = right ? 'Correct: one-to-one means different inputs have different images.' : 'Not quite. Onto is about whether every output is reached.';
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
  mapping = makeMapping(pattern.value, nDomain(), nCodomain(), []);
  update();
})();
