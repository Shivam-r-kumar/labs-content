(function () {
  var readout = document.querySelector('.card.readout');
  var stage = document.querySelector('.stage');

  function updateRange(input) {
    var min = Number(input.min) || 0;
    var max = Number(input.max) || 100;
    var value = Number(input.value);
    var percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
    input.style.setProperty('--pct', percent + '%');
  }

  function syncRanges() {
    document.querySelectorAll('input[type="range"]').forEach(updateRange);
  }

  syncRanges();
  document.addEventListener('input', function (event) {
    if (event.target.matches('input[type="range"]')) updateRange(event.target);
  });
  document.addEventListener('change', function (event) {
    if (event.target.matches('select')) requestAnimationFrame(syncRanges);
  });
  var resetButton = document.getElementById('reset');
  if (resetButton) resetButton.addEventListener('click', function () {
    requestAnimationFrame(syncRanges);
  });

  if (stage) {
    stage.addEventListener('pointerdown', function () {
      stage.classList.add('used');
    });
  }

  if (!readout) return;

  var rows = Array.prototype.slice.call(readout.querySelectorAll('.row'));
  var history = [];
  var historyBox = document.createElement('div');
  historyBox.className = 'formula trial-history';
  historyBox.hidden = true;
  var historyStatus = document.createElement('p');
  historyStatus.className = 'sub history-status';
  historyStatus.setAttribute('aria-live', 'polite');

  function renderHistory() {
    historyBox.replaceChildren();
    if (!history.length) {
      historyBox.hidden = true;
      return;
    }
    historyBox.hidden = false;

    var table = document.createElement('table');
    var head = document.createElement('tr');
    var trialHeading = document.createElement('th');
    trialHeading.textContent = 'Trial';
    head.appendChild(trialHeading);

    var experimentHeading = document.createElement('th');
    experimentHeading.textContent = 'Experiment';
    head.appendChild(experimentHeading);

    rows.forEach(function (_row, index) {
      var heading = document.createElement('th');
      heading.textContent = 'Reading ' + (index + 1);
      head.appendChild(heading);
    });

    var thead = document.createElement('thead');
    thead.appendChild(head);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    history.forEach(function (trial, index) {
      var tr = document.createElement('tr');
      var number = document.createElement('td');
      number.textContent = String(index + 1);
      tr.appendChild(number);

      var experimentCell = document.createElement('td');
      experimentCell.textContent = trial.experiment;
      tr.appendChild(experimentCell);

      trial.values.forEach(function (reading) {
        var cell = document.createElement('td');
        cell.textContent = reading.label + ': ' + reading.value;
        tr.appendChild(cell);
      });

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    historyBox.appendChild(table);
  }

  var actions = document.createElement('div');
  actions.className = 'btns';

  var recordButton = document.createElement('button');
  recordButton.type = 'button';
  recordButton.className = 'primary';
  recordButton.textContent = 'Record reading';
  recordButton.addEventListener('click', function () {
    history.push({
      experiment: document.getElementById('experiment').selectedOptions[0].textContent,
      values: rows.map(function (row) {
        return { label: row.querySelector('span').textContent, value: row.querySelector('b').textContent };
      })
    });
    if (history.length > 5) history.shift();
    historyStatus.textContent = 'Saved trial ' + history.length + '.';
    renderHistory();
  });

  var clearButton = document.createElement('button');
  clearButton.type = 'button';
  clearButton.className = 'ghost';
  clearButton.textContent = 'Clear readings';
  clearButton.addEventListener('click', function () {
    history = [];
    historyStatus.textContent = 'Readings cleared.';
    renderHistory();
  });

  actions.appendChild(recordButton);
  actions.appendChild(clearButton);
  readout.appendChild(actions);
  readout.appendChild(historyStatus);
  readout.appendChild(historyBox);
})();

