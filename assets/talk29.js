(() => {
  const story = document.querySelector('.rtStory');
  if (!story) return;
  const choices = story.querySelector('.rtChoices');
  const buttons = Array.from(choices.querySelectorAll('button'));
  const lines = Array.from(story.querySelectorAll('.rtCaptions p'));
  function select(n) {
    story.dataset.rtStep = n;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(n === i));
      lines[i].setAttribute('aria-hidden', String(n !== i));
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  select(0);
  story.classList.add('rtReady');
  choices.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        story.classList.add('rtSeen');
        observer.disconnect();
      }
    });
    observer.observe(story.querySelector('.rtArt'));
  }
})();
