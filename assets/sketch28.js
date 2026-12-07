(() => {
  for (const chart of document.querySelectorAll('.skChart')) {
    const values = JSON.parse(chart.dataset.values);
    const cells = [...chart.querySelectorAll('td')];
    const keys = chart.querySelector('.skButtons');
    const digits = Number(chart.dataset.digits);
    const format = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:digits,maximumFractionDigits:digits});
    function display(k) {
      chart.querySelector('.skCount bdi').textContent = k;
      for (const b of keys.children) b.setAttribute('aria-pressed',String(b.dataset.k===k));
      values[k].flat().forEach((value,i) => {
        cells[i].querySelector('bdi').textContent = format.format(value);
        cells[i].querySelector('i').style.width = 100*value/Number(chart.dataset.scale)+'%';
      });
    }
    keys.addEventListener('click', e => { if (e.target.dataset.k) display(e.target.dataset.k); });
    display('3');
    keys.hidden=false;
  }
})();
