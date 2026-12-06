(() => {
  const leaves = document.querySelectorAll('.notebook .leaf');
  if (!leaves.length || !('IntersectionObserver' in window)) return;
  // Redraw the little pen sketch when a reader returns to a story.
  // The text and index are native HTML and remain usable without script.
  const observer = new IntersectionObserver(entries => {
    for (const item of entries) {
      if (item.intersectionRatio >= .14) item.target.classList.add('inked');
      else if (!item.isIntersecting) item.target.classList.remove('inked');
    }
  }, {threshold:[0,.14]});
  for (const leaf of leaves) {
    for (const stroke of leaf.querySelectorAll('.leafTitle svg > :not(.wash)')) {
      stroke.setAttribute('pathLength','1');
    }
    observer.observe(leaf);
  }
})();
