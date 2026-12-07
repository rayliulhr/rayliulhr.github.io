(() => {
  const card = document.querySelector('.hcase');
  if (!card) return;
  const steps = [...card.querySelectorAll('[data-hstep]')];
  const notes = [...card.querySelectorAll('#hread p')];
  function show(i) {
    card.dataset.step = i;
    card.querySelector('.hvalue').setAttribute('font-size', i === 2 ? '32' : '54');
    card.querySelector('.hvalue').textContent = ['50%', '30%', '30% < 50%'][i];
    steps.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    notes.forEach((p, j) => { p.style.visibility = i === j ? 'visible' : 'hidden'; });
  }
  steps.forEach((b, i) => b.addEventListener('click', () => show(i)));
  show(0);
  card.querySelector('.hbuttons').hidden = false;
})();
