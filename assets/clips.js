(() => {
  const clips = [...document.querySelectorAll('.clipSet video')];
  for (const video of clips) video.addEventListener('play', () => {
    for (const other of clips) if (video !== other) other.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const video of clips) video.pause();
  });
})();
