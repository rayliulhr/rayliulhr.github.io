// An illustrative transaction volume. No company numbers or customer data.
(() => {
  const box = document.querySelector('.forecast');
  if (!box) return;
  const get = id => box.querySelector('#' + id);
  const locale = document.documentElement.lang;
  const money = new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });
  const percent = new Intl.NumberFormat(locale, {style: 'percent'});
  const budget = get('budget'), share = get('share');
  function refresh() {
    const spend = money.format(budget.valueAsNumber);
    const portion = percent.format(share.valueAsNumber / 100);
    get('spend').textContent = spend;
    get('portion').textContent = portion;
    budget.setAttribute('aria-valuetext', spend);
    share.setAttribute('aria-valuetext', portion);
    const customers = 100;
    get('volume').value = money.format(customers * budget.valueAsNumber * share.valueAsNumber / 100);
  }
  box.addEventListener('input', refresh);
  window.addEventListener('pageshow', refresh);
  refresh();
  box.hidden = false;
})();
