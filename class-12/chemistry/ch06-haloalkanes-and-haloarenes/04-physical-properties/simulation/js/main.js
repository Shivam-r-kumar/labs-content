(() => {
  'use strict';
  const config = window.HalideLabConfig;
  const L = window.SolutionLab;
  if (!config || !L) throw new Error('Carbonyl lab configuration or drawing helpers are missing.');

  const experiment = document.getElementById('experiment');
  const itemSelect = document.getElementById('item');
  const conditionSelect = document.getElementById('condition');
  const slider = document.getElementById('s0');
  const view = L.mount('lab', draw);
  const moleculeView = L.mount('molecule-view', drawMolecule);
  let selectedMolecule = null;
  let moleculeRotationX = -0.22;
  let moleculeRotationY = 0.35;
  let dragPoint = null;
  let running = false;
  let frame = 0;
  let motion = 0;

  function setOptions(select, options, selected) {
    select.replaceChildren();
    (options || []).forEach((option) => {
      const element = document.createElement('option');
      element.value = option.value;
      element.textContent = option.label;
      select.appendChild(element);
    });
    if (selected && (options || []).some((option) => option.value === selected)) select.value = selected;
  }

  function mode() {
    const result = config.experiments[experiment.value];
    if (!result) throw new Error('No experiment configuration found for: ' + experiment.value);
    return result;
  }

  function selectedItem(current) {
    const item = current.items.find((option) => option.value === itemSelect.value);
    if (!item) throw new Error('No compound configured for: ' + itemSelect.value);
    return item;
  }

  function calculate() {
    const current = mode();
    const item = selectedItem(current);
    const selectedCondition = (current.conditions || []).find((option) => option.value === conditionSelect.value);
    return current.calculate(item, selectedCondition || null, Number(slider.value));
  }

  function drawMolecule(ctx, w, h) {
    if (selectedMolecule) window.HalideMolecule3D.draw(ctx, w, h, selectedMolecule, moleculeRotationX, moleculeRotationY);
  }

  function wrappedText(ctx, text, x, y, maxChars, lineHeight) {
    const words = String(text).split(/\s+/);
    let line = '';
    let row = 0;
    words.forEach((word) => {
      const next = line ? line + ' ' + word : word;
      if (next.length > maxChars && line) {
        L.text(ctx, line, x, y + row * lineHeight, 11, L.ink);
        line = word;
        row += 1;
      } else {
        line = next;
      }
    });
    if (line) L.text(ctx, line, x, y + row * lineHeight, 11, L.ink);
  }

  function draw(ctx, w, h) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const current = mode();
    const result = calculate();
    const cx = w / 2;
    const cy = h * 0.48;
    const left = Math.max(100, cx - Math.min(w * 0.26, 176));
    const right = Math.min(w - 100, cx + Math.min(w * 0.26, 176));
    L.pill(ctx, current.title.toUpperCase(), cx, 48, L.ink);

    if (result.visualType === 'beakers') {
      const beakerWidth = Math.min(132, Math.max(76, w * 0.29));
      const beakerHeight = Math.min(154, h * 0.4);
      const top = cy - beakerHeight * 0.42;
      const bottom = top + beakerHeight;
      const samples = [result.sampleA, result.sampleB];
      const centers = [w * 0.3, w * 0.7];
      samples.forEach((sample, index) => {
        const x = centers[index] - beakerWidth / 2;
        const boiling = result.temperature >= sample.bp;
        const excess = Math.max(0, result.temperature - sample.bp);
        const liquidHeight = beakerHeight * (boiling ? Math.max(0.38, 0.59 - excess / 700) : 0.62);
        const liquidTop = bottom - liquidHeight;
        L.text(ctx, 'BEAKER ' + (index === 0 ? 'A' : 'B'), centers[index], top - 48, 11, L.ink);
        L.text(ctx, sample.name, centers[index], top - 29, 10, L.muted);
        L.text(ctx, 'b.p. ' + sample.bp + ' °C', centers[index], top - 14, 10, L.teal);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + 5, top + 2);
        ctx.lineTo(x + 8, bottom - 4);
        ctx.quadraticCurveTo(x + 8, bottom + 3, x + 17, bottom + 3);
        ctx.lineTo(x + beakerWidth - 17, bottom + 3);
        ctx.quadraticCurveTo(x + beakerWidth - 8, bottom + 3, x + beakerWidth - 8, bottom - 4);
        ctx.lineTo(x + beakerWidth - 5, top + 2);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = boiling ? 'rgba(230, 93, 73, .68)' : 'rgba(51, 166, 157, .52)';
        ctx.fillRect(x + 7, liquidTop, beakerWidth - 14, bottom - liquidTop + 4);
        ctx.strokeStyle = boiling ? '#b84438' : '#258b86';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 8, liquidTop);
        ctx.quadraticCurveTo(centers[index] - 8, liquidTop - 3, centers[index], liquidTop);
        ctx.quadraticCurveTo(centers[index] + 8, liquidTop + 3, x + beakerWidth - 8, liquidTop);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = '#60798c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 5, top);
        ctx.lineTo(x + 8, bottom - 4);
        ctx.quadraticCurveTo(x + 8, bottom + 3, x + 17, bottom + 3);
        ctx.lineTo(x + beakerWidth - 17, bottom + 3);
        ctx.quadraticCurveTo(x + beakerWidth - 8, bottom + 3, x + beakerWidth - 8, bottom - 4);
        ctx.lineTo(x + beakerWidth - 5, top);
        ctx.stroke();
        L.line(ctx, x + 2, top, x + 18, top, '#60798c', 3);
        L.line(ctx, x + beakerWidth - 18, top, x + beakerWidth - 2, top, '#60798c', 3);

        if (boiling) {
          for (let bubble = 0; bubble < 5; bubble += 1) {
            const phase = running ? (motion * 0.11 + bubble * 1.7 + index * 0.8) % 18 : bubble * 3.2;
            const bubbleX = x + 22 + ((bubble * 29 + index * 13) % Math.max(1, beakerWidth - 44));
            const bubbleY = bottom - 12 - (phase / 18) * Math.max(20, liquidHeight - 22);
            ctx.beginPath();
            ctx.arc(bubbleX, bubbleY, 2.5 + (bubble % 2), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,.92)';
            ctx.fill();
            ctx.strokeStyle = '#c26752';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          for (let drop = 0; drop < 3; drop += 1) {
            const side = drop % 2 === 0 ? -1 : 1;
            const dropPhase = running ? (motion * 0.08 + drop * 3 + index * 2) % 16 : drop * 4;
            const dropX = centers[index] + side * (beakerWidth * 0.38 + dropPhase * 0.25);
            const dropY = top + 8 + dropPhase * 2;
            ctx.beginPath();
            ctx.arc(dropX, dropY, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#e65d49';
            ctx.fill();
          }
          L.text(ctx, 'BOILING · OVERFLOW', centers[index], bottom + 27, 9, L.red);
        } else {
          L.text(ctx, 'BELOW BOILING POINT', centers[index], bottom + 27, 9, L.teal);
        }
      });
      L.text(ctx, 'Temperature · ' + result.temperature + ' °C', cx, h * 0.9, 13, L.ink);
    } else if (result.visualType === 'scale') {
      const bars = result.bars || [];
      const startY = cy - Math.min(65, bars.length * 22);
      bars.forEach((bar, index) => {
        const y = startY + index * 44;
        const x = Math.max(75, cx - 115);
        const maxWidth = Math.max(130, Math.min(260, w - 180));
        L.text(ctx, bar.label, x, y, 12, L.ink, 'left');
        ctx.fillStyle = '#e5ebef';
        ctx.beginPath();
        ctx.roundRect(x, y + 10, maxWidth, 16, 8);
        ctx.fill();
        ctx.fillStyle = index === 0 ? L.red : L.teal;
        ctx.beginPath();
        ctx.roundRect(x, y + 10, maxWidth * Math.max(0, Math.min(100, bar.value)) / 100, 16, 8);
        ctx.fill();
        L.text(ctx, bar.note || '', x + maxWidth, y + 18, 10, L.muted, 'right', 500);
      });
      L.text(ctx, result.metric || 'Qualitative comparison', cx, h * 0.86, 12, L.muted);
    } else if (result.visualType === 'structure') {
      if (Array.isArray(result.atoms) && result.atoms.length > 1) {
        const count = result.atoms.length;
        const spacing = Math.min(92, (w - 64) / Math.max(1, count - 1));
        const start = cx - spacing * (count - 1) / 2;
        const atomY = cy - 14;
        for (let index = 0; index < count - 1; index += 1) {
          const x1 = start + spacing * index;
          const x2 = start + spacing * (index + 1);
          L.line(ctx, x1 + 22, atomY, x2 - 22, atomY, L.ink, result.bonds && result.bonds[index] === 2 ? 3 : 2);
          if (result.bonds && result.bonds[index] === 2) L.line(ctx, x1 + 22, atomY + 6, x2 - 22, atomY + 6, L.ink, 1.4);
        }
        result.atoms.forEach((atom, index) => {
          const x = start + spacing * index;
          const color = atom.color === 'red' ? L.red : atom.color === 'gold' ? L.gold : atom.color === 'teal' ? L.teal : L.ink;
          L.particle(ctx, x, atomY, 24, color);
          L.text(ctx, atom.label, x, atomY, atom.label.length > 2 ? 10 : 13, '#fff');
        });
        L.text(ctx, result.starting, cx, cy + 56, 13, L.ink);
        L.text(ctx, result.product, cx, cy + 88, 12, L.teal);
        L.text(ctx, result.metric || '', cx, h * 0.86, 11, L.muted);
      } else {
      const bondX = cx;
      const bondY = cy - 10;
      const emphasis = Math.max(0, Math.min(1, (result.emphasis || 70) / 100));
      L.line(ctx, bondX - 68, bondY, bondX - 20, bondY, L.ink, 2 + emphasis * 2);
      L.line(ctx, bondX - 68, bondY + 7, bondX - 20, bondY + 7, L.ink, 1 + emphasis);
      L.line(ctx, bondX + 20, bondY, bondX + 68, bondY, L.ink, 3);
      L.particle(ctx, bondX - 82, bondY + 3, 21 + emphasis * 8, L.red);
      L.particle(ctx, bondX + 82, bondY + 3, 21 + emphasis * 8, L.teal);
      L.text(ctx, result.leftAtom || 'C', bondX - 82, bondY + 3, 17, '#fff');
      L.text(ctx, result.rightAtom || 'O', bondX + 82, bondY + 3, 17, '#fff');
      L.text(ctx, result.starting, cx, cy + 74, 14, L.ink);
      L.text(ctx, result.product, cx, cy + 105, 12, L.muted);
      L.text(ctx, result.metric || 'Polar carbonyl bond', cx, h * 0.86, 12, L.muted);
      }
    } else if (result.visualType === 'use') {
      const panelWidth = Math.min(w - 32, 420);
      const panelX = cx - panelWidth / 2;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = L.grid;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(panelX, cy - 70, panelWidth, 164, 16);
      ctx.fill();
      ctx.stroke();
      L.particle(ctx, cx, cy - 30, 21, L.red);
      L.text(ctx, 'C', cx, cy - 30, 15, '#fff');
      L.text(ctx, result.starting, cx, cy + 3, 12, L.ink);
      L.text(ctx, 'REPRESENTATIVE APPLICATION', cx, cy + 28, 10, L.teal, 'center', 700);
      wrappedText(ctx, result.readout[2], cx, cy + 48, Math.max(18, Math.floor(panelWidth / 8)), 15);
    } else {
      const boxWidth = Math.min(w * 0.31, 220);
      const boxHeight = 88;
      [left - boxWidth / 2, right - boxWidth / 2].forEach((x) => {
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = L.grid;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, cy - boxHeight / 2, boxWidth, boxHeight, 14);
        ctx.fill();
        ctx.stroke();
      });
      L.text(ctx, result.starting, left, cy - 12, 12, L.red);
      L.text(ctx, result.reaction, left, cy + 16, 10, L.muted);
      L.text(ctx, result.product, right, cy - 11, 12, result.suitable === false ? L.red : L.teal);
      L.text(ctx, result.status || '', right, cy + 17, 10, L.muted);
      L.line(ctx, left + boxWidth / 2 + 8, cy, right - boxWidth / 2 - 8, cy, L.gold, 4);
      ctx.beginPath();
      ctx.moveTo(right - boxWidth / 2 - 8, cy);
      ctx.lineTo(right - boxWidth / 2 - 21, cy - 8);
      ctx.lineTo(right - boxWidth / 2 - 21, cy + 8);
      ctx.closePath();
      ctx.fillStyle = L.gold;
      ctx.fill();
      if (running) L.particle(ctx, left + boxWidth / 2 + 8 + ((motion * 4) % Math.max(1, right - left - boxWidth - 16)), cy, 7, L.gold);
      if (current.slider) {
        const percentage = (Number(slider.value) - Number(slider.min)) / Math.max(1, Number(slider.max) - Number(slider.min));
        ctx.fillStyle = '#e5ebef';
        ctx.beginPath();
        ctx.roundRect(w * 0.18, h * 0.76, w * 0.64, 13, 7);
        ctx.fill();
        ctx.fillStyle = result.suitable === false ? L.red : L.teal;
        ctx.beginPath();
        ctx.roundRect(w * 0.18, h * 0.76, w * 0.64 * percentage, 13, 7);
        ctx.fill();
        L.text(ctx, (result.metric || current.slider.label) + ' · ' + slider.value + current.slider.unit, cx, h * 0.85, 11, L.muted);
      }
    }
    L.text(ctx, result.metric || result.status || '', cx, h * 0.94, 10, L.muted);
  }

  function update() {
    const current = mode();
    const result = calculate();
    selectedMolecule = window.HalideMolecule3D.forItem(selectedItem(current), result, config.topicNo);
    document.getElementById('molecule-name').textContent = selectedMolecule.name;
    document.getElementById('molecule-formula').textContent = selectedMolecule.formula;
    const hasConditions = Array.isArray(current.conditions) && current.conditions.length > 0;
    document.getElementById('topic-title').textContent = config.title;
    document.title = config.title + ' | Class 12 Chemistry';
    document.getElementById('course').textContent = 'Class 12 · Chemistry · Chapter ' + config.chapterNo + ' · Topic ' + config.topicNo;
    document.getElementById('hint').textContent = config.description;
    document.getElementById('brand-glyph').textContent = config.glyph || 'C';
    document.getElementById('lab-title').textContent = config.labTitle;
    document.getElementById('readout-title').textContent = current.readoutTitle || 'Experiment readout';
    document.getElementById('interpret-title').textContent = current.interpretTitle || 'Interpret the model';
    document.getElementById('guide-topic').textContent = 'LAB GUIDE · CHAPTER ' + config.chapterNo + ' · TOPIC ' + config.topicNo;
    document.getElementById('key1').textContent = config.keys[0];
    document.getElementById('key2').textContent = config.keys[1];
    document.getElementById('key3').textContent = config.keys[2];
    document.getElementById('item-label').textContent = current.itemLabel;
    document.getElementById('condition-label').textContent = current.conditionLabel || 'Condition';
    document.getElementById('condition-field').hidden = !hasConditions;
    document.getElementById('slider-field').hidden = !current.slider;
    document.getElementById('r1-label').textContent = current.readoutLabels[0];
    document.getElementById('r2-label').textContent = current.readoutLabels[1];
    document.getElementById('r3-label').textContent = current.readoutLabels[2];
    document.getElementById('toggle').textContent = running ? 'Pause model' : (current.runLabel || 'Run model');
    if (current.slider) {
      slider.min = current.slider.min;
      slider.max = current.slider.max;
      slider.step = current.slider.step;
      document.getElementById('slider-label').textContent = current.slider.label;
      document.getElementById('v0').textContent = slider.value + current.slider.unit;
    }
    document.getElementById('r1').textContent = result.readout[0];
    document.getElementById('r2').textContent = result.readout[1];
    document.getElementById('r3').textContent = result.readout[2];
    document.getElementById('formula').textContent = result.equation;
    document.getElementById('explain').textContent = result.detail;
    document.getElementById('question').textContent = current.challenge.question;
    const answers = document.getElementById('answers');
    answers.replaceChildren();
    current.challenge.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'checkpoint-answer';
      button.textContent = option;
      button.addEventListener('click', () => {
        const correct = index === current.challenge.correct;
        document.getElementById('feedback').textContent = (correct ? 'Correct. ' : 'Not quite. ') + current.challenge.explanation;
        answers.querySelectorAll('button').forEach((answer, answerIndex) => {
          answer.disabled = true;
          if (answerIndex === current.challenge.correct) answer.classList.add('correct');
          else if (answerIndex === index) answer.classList.add('incorrect');
        });
      });
      answers.appendChild(button);
    });
    document.getElementById('feedback').textContent = '';
    view.render();
    moleculeView.render();
  }

  function changeExperiment() {
    const current = mode();
    setOptions(itemSelect, current.items);
    setOptions(conditionSelect, current.conditions || []);
    if (current.slider) slider.value = current.slider.value;
    update();
  }

  function animate() {
    if (!running) { frame = 0; return; }
    motion = (motion + 1) % 100;
    view.render();
    frame = requestAnimationFrame(animate);
  }

  setOptions(experiment, Object.keys(config.experiments).map((value) => ({ value, label: config.experiments[value].title })), config.initialExperiment);
  experiment.addEventListener('change', changeExperiment);
  itemSelect.addEventListener('change', update);
  conditionSelect.addEventListener('change', update);
  slider.addEventListener('input', update);
  moleculeView.canvas.addEventListener('pointerdown', (event) => {
    dragPoint = { x: event.clientX, y: event.clientY };
    moleculeView.canvas.setPointerCapture(event.pointerId);
  });
  moleculeView.canvas.addEventListener('pointermove', (event) => {
    if (!dragPoint) return;
    moleculeRotationY += (event.clientX - dragPoint.x) * 0.012;
    moleculeRotationX += (event.clientY - dragPoint.y) * 0.012;
    dragPoint = { x: event.clientX, y: event.clientY };
    moleculeView.render();
  });
  moleculeView.canvas.addEventListener('pointerup', (event) => {
    dragPoint = null;
    if (moleculeView.canvas.hasPointerCapture(event.pointerId)) moleculeView.canvas.releasePointerCapture(event.pointerId);
  });
  moleculeView.canvas.addEventListener('pointercancel', () => { dragPoint = null; });
  document.getElementById('toggle').addEventListener('click', () => {
    running = !running;
    if (running && !frame) frame = requestAnimationFrame(animate);
    update();
  });
  document.getElementById('reset').addEventListener('click', () => {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    motion = 0;
    experiment.value = config.initialExperiment;
    changeExperiment();
  });

  changeExperiment();
})();
