(() => {
  'use strict';
  const data = window.CarbonylExperimentGuide;
  const toggle = document.getElementById('info-toggle');
  const closeButton = document.getElementById('info-close');
  const overlay = document.getElementById('info-overlay');
  const panel = document.getElementById('info-panel');
  const content = document.getElementById('info-content');
  const experiment = document.getElementById('experiment');
  let closeTimer = 0;
  let bodyOverflow = '';
  let documentOverflow = '';

  if (!data || !toggle || !closeButton || !overlay || !panel || !content || !experiment) {
    throw new Error('Experiment guide is missing required content or controls.');
  }

  function section(title, className) {
    const element = document.createElement('section');
    element.className = 'guide-section ' + (className || '');
    const heading = document.createElement('h3');
    heading.textContent = title;
    element.appendChild(heading);
    return element;
  }

  function list(items) {
    const ul = document.createElement('ul');
    items.forEach((item) => {
      const li = document.createElement('li');
      const label = document.createElement('b');
      label.textContent = item.label + ' ';
      li.append(label, document.createTextNode(item.text));
      ul.appendChild(li);
    });
    return ul;
  }

  function render() {
    const current = data.experiments[experiment.value];
    if (!current) throw new Error('No experiment guide found for: ' + experiment.value);
    const fragment = document.createDocumentFragment();
    const description = section('What this experiment shows');
    const descriptionText = document.createElement('p');
    descriptionText.textContent = current.description;
    description.appendChild(descriptionText);
    fragment.appendChild(description);

    const controls = section('Controls: what changes?', 'controls');
    controls.appendChild(list(current.controls));
    fragment.appendChild(controls);

    const visuals = section('What the visual represents', 'visuals');
    visuals.appendChild(list(current.visuals));
    fragment.appendChild(visuals);

    const note = document.createElement('p');
    note.className = 'guide-note';
    note.textContent = current.note || data.note;
    fragment.appendChild(note);
    content.replaceChildren(fragment);
    document.getElementById('info-title').textContent = current.title;
  }

  function open() {
    window.clearTimeout(closeTimer);
    bodyOverflow = document.body.style.overflow;
    documentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    panel.hidden = false;
    overlay.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close experiment guide');
    toggle.querySelector('span').textContent = '‹';
    window.requestAnimationFrame(() => {
      panel.classList.add('open');
      overlay.classList.add('open');
    });
    closeButton.focus();
  }

  function close() {
    panel.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = bodyOverflow;
    document.documentElement.style.overflow = documentOverflow;
    panel.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open experiment guide');
    toggle.querySelector('span').textContent = '›';
    closeTimer = window.setTimeout(() => {
      panel.hidden = true;
      overlay.hidden = true;
      toggle.focus();
    }, 250);
  }

  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') close();
    else open();
  });
  closeButton.addEventListener('click', close);
  overlay.addEventListener('click', close);
  experiment.addEventListener('change', render);
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) {
      event.preventDefault();
      panel.focus();
    } else if (event.shiftKey && document.activeElement === focusable[0]) {
      event.preventDefault();
      focusable[focusable.length - 1].focus();
    } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
      event.preventDefault();
      focusable[0].focus();
    }
  });
  render();
})();
