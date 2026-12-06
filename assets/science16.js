(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  for (const plate of document.querySelectorAll('.s16plate')) {
    const scenes = [...plate.querySelectorAll('.s16scene')];
    const tabs = [...plate.querySelectorAll('.s16select button')];
    const channels = [...plate.querySelectorAll('.s16channels button')];
    const play = plate.querySelector('.s16play');
    let index = 0, playing = !reduce.matches, visible = true, timer, start, remaining = 7000;
    function draw() {
      scenes.forEach((el,i) => {
        el.classList.toggle('s16current',i===index);
        el.setAttribute('aria-hidden',i!==index);
        tabs[i].setAttribute('aria-pressed',i===index);
      });
      play.textContent = playing ? 'Ⅱ' : '▶';
      play.title = playing ? play.dataset.pause : play.dataset.resume;
      play.setAttribute('aria-label',play.title);
      const run = playing && visible && !document.hidden;
      plate.classList.toggle('s16idle',!run);
      if (timer) {
        clearTimeout(timer);
        remaining = Math.max(10,remaining - (performance.now()-start));
        timer = null;
      }
      if (run) {
        start = performance.now();
        timer = setTimeout(() => {timer=null;index=(index+1)%3;remaining=7000;draw()},remaining);
      }
    }
    tabs.forEach((tab,i) => tab.onclick = () => {
      clearTimeout(timer);timer=null;remaining=7000;index=i;playing=false;
      plate.classList.add('s16still');draw();
    });
    channels.forEach((button,i) => button.onclick = () => {
      plate.dataset.layer=['a','b','both'][i];
      channels.forEach(el=>el.setAttribute('aria-pressed',el===button));
    });
    play.onclick = () => {playing=!playing;plate.classList.remove('s16still');draw()};
    document.addEventListener('visibilitychange',draw);
    reduce.addEventListener?.('change',() => {
      playing=!reduce.matches;plate.classList.toggle('s16still',!playing);draw();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      visible=entry.isIntersecting;draw();
    }).observe(plate);
    plate.classList.toggle('s16still',!playing);
    plate.classList.add('s16ready');draw();
  }
})();
