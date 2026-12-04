(function () {
  function syncRanges() {
    document.querySelectorAll('input[type=range]').forEach(function (range) {
      var min = range.min === '' ? 0 : +range.min;
      var max = range.max === '' ? 100 : +range.max;
      var value = +range.value;
      range.style.setProperty('--pct', (max > min ? (value - min) / (max - min) * 100 : 0).toFixed(1) + '%');
    });
  }
  document.addEventListener('input', function (event) {
    if (event.target.type === 'range') syncRanges();
  }, true);
  syncRanges();
})();
