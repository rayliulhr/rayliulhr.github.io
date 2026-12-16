(() => {
  for (const figure of document.querySelectorAll('.mp30Fig')) {
    const scene = figure.querySelector('.mp30Scene');
    const folds = scene.querySelectorAll('[data-fold]');
    const paths = scene.querySelectorAll('[data-wire]');
    const buttons = figure.querySelectorAll('[data-tag]');
    const answer = figure.querySelector('output');
    const points = figure.querySelectorAll('[data-point]');
    const guide = figure.querySelector('.mp30Guide');
    const bars = figure.querySelectorAll('.mp30Bars b');
    const numbers = figure.querySelectorAll('.mp30Bars strong');
    const reading = figure.querySelector('.mp30Interpret');
    const readings = figure.querySelector('.mp30Readings');
    function choose(button, point) {
      for (const item of [...buttons, ...points]) {
        item.setAttribute('aria-pressed', String(item === button || item === point));
      }
      for (const fold of folds) fold.classList.toggle('isChosen', fold.dataset.fold === button.dataset.i);
      for (const path of paths) {
        const active = path.dataset.wire === button.dataset.tag;
        path.classList.toggle('isChosen', active);
        if (active) scene.insertBefore(path, folds[0]);
      }
      const {capture, control} = point.dataset;
      figure.style.setProperty('--selected', button.style.getPropertyValue('--tint'));
      guide.style.width = control + '%';
      guide.style.height = capture + '%';
      [capture, control].forEach((value, i) => {
        bars[i].style.width = value + '%';
        numbers[i].textContent = value;
      });
      answer.textContent = button.dataset.value;
      reading.textContent = button.dataset.reading;
    }
    for (const button of buttons) {
      // Size the shared grid cell for the longest translation at the current width.
      const measure = document.createElement('span');
      measure.setAttribute('aria-hidden', 'true');
      measure.textContent = button.dataset.reading;
      readings.appendChild(measure);
      const point = figure.querySelector('[data-point="' + button.dataset.tag + '"]');
      const select = () => choose(button, point);
      button.setAttribute('aria-label', point.getAttribute('aria-label'));
      button.addEventListener('click', select);
      point.disabled = false;
      point.addEventListener('click', select);
      if (button.dataset.tag === 'B') select();
    }
    // Replay only the selected trace. Never change the example while it is being read.
    if(window.IntersectionObserver){
      const view=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.35))return;
        const selected=scene.querySelectorAll('.isChosen');
        selected.forEach(el=>el.classList.remove('isChosen'));
        scene.getBoundingClientRect();
        selected.forEach(el=>el.classList.add('isChosen'));
      },{threshold:.35});
      view.observe(scene);
    }
    figure.querySelector('.mp30Key').hidden = true;
    figure.querySelector('.mp30Table').hidden = true;
    for (const el of [guide, readings, ...figure.querySelectorAll('.mp30Tags,.mp30Prompt,.mp30Summary')]) el.hidden = false;
    figure.classList.add('mp30Ready');
  }
})();
