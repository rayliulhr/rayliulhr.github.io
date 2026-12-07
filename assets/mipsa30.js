(() => {
  for (const figure of document.querySelectorAll('.mp30Fig')) {
    const scene = figure.querySelector('.mp30Scene');
    const folds = scene.querySelectorAll('[data-fold]');
    const paths = scene.querySelectorAll('[data-wire]');
    const buttons = figure.querySelectorAll('[data-tag]');
    const answer = figure.querySelector('output');
    // Relative drawing lengths only. These examples have no source measurements.
    const examples = {A: [34, 32], B: [83, 25], C: [85, 82]};
    const bars = figure.querySelectorAll('.mp30Bars b');
    const reading = figure.querySelector('.mp30Interpret');
    function choose(button) {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const fold of folds) fold.classList.toggle('isChosen', fold.dataset.fold === button.dataset.i);
      for (const path of paths) {
        const active = path.dataset.wire === button.dataset.tag;
        path.classList.toggle('isChosen', active);
        if (active) scene.insertBefore(path, folds[0]);
      }
      const values = examples[button.dataset.tag];
      figure.style.setProperty('--selected', button.style.getPropertyValue('--tint'));
      bars.forEach((bar, i) => { bar.style.width = values[i] + '%'; });
      answer.textContent = button.dataset.value;
      reading.textContent = button.dataset.reading;
    }
    for (const button of buttons) button.addEventListener('click', () => choose(button));
    choose(buttons[1]);
    figure.querySelector('.mp30Key').hidden = true;
    for (const el of figure.querySelectorAll('.mp30Tags,.mp30Prompt,output,.mp30Compare')) el.hidden = false;
    figure.classList.add('mp30Ready');
  }
})();
