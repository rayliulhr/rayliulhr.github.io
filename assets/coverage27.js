(() => {
  const plot = document.querySelector('[data-coverage]');
  if (!plot) return;
  const rows = JSON.parse(plot.dataset.coverage);
  const slider = plot.querySelector('input');
  const bars = plot.querySelectorAll('.dcRow');
  const ticks = plot.querySelectorAll('.dcDot');
  const format = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1
  });
  function render() {
    const [cut, whole, target, zero] = rows[slider.valueAsNumber / 5];
    plot.querySelector('#dcValue').textContent = cut;
    plot.querySelector('.dcZero bdi').textContent = zero + ' / 440';
    const x = 34 + cut * 3.6;
    plot.querySelector('.dcCursor').setAttribute('transform', 'translate(' + x + ' 0)');
    [whole, target].forEach((v, i) => {
      bars[i].querySelector('bdi').textContent = format.format(v / 100);
      bars[i].querySelector('i').style.width = v + '%';
      ticks[i].setAttribute('cy', 132 - 1.18 * v);
    });
  }
  slider.addEventListener('input', render);
  window.addEventListener('pageshow', render);
  render();
  plot.querySelector('figcaption').hidden = true;
  plot.querySelector('.dcControl').hidden = false;
})();
