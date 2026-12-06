// A local timing comparison using the second cue in the public fictional SRT pair.
document.querySelectorAll('[data-ai-timing]').forEach(panel => {
  const slider = panel.querySelector('input');
  const match = panel.querySelector('button');
  const status = panel.querySelector('[role="status"]');
  const end = panel.querySelector('[data-end]');
  const offset = panel.querySelector('[data-offset]');
  const clip = panel.querySelector('.ai-translation');
  function show() {
    const ms = Number(slider.value);
    const delta = (ms > 0 ? '+' : '') + ms + ' ms';
    const message = status.dataset[ms < 0 ? 'early' : ms > 0 ? 'late' : 'match'];
    offset.textContent = delta;
    end.textContent = '3.500 → ' + (6 + ms / 1000).toFixed(3) + ' s';
    clip.style.width = (2500 + ms) / 30 + '%';
    panel.classList.toggle('ai-synced', ms === 0);
    if (status.textContent !== message) status.textContent = message;
    slider.setAttribute('aria-valuetext', delta + '. ' + message);
  }
  slider.addEventListener('input', show);
  match.addEventListener('click', () => {
    slider.value = '0';
    show();
  });
  show();
  panel.querySelector('.ai-slider').hidden = false;
  match.hidden = false;
});
