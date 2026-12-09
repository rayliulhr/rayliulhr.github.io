(() => {
  const stamp = document.querySelector('.signature .stamp')
  if (!stamp) return
  const stone = stamp.querySelector('.stone')
  const impression = stamp.querySelector('.impression')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let timer
  let observer

  async function press() {
    clearTimeout(timer)
    stamp.classList.remove('pressing')
    try {
      await Promise.all([stone.decode(), impression.decode()])
    } catch {
      stamp.classList.remove('waiting')
      return
    }
    stamp.classList.remove('waiting')
    void stamp.offsetWidth
    stamp.classList.add('pressing')
    if (reduced.matches) {
      timer = setTimeout(() => stamp.classList.remove('pressing'), 1100)
    }
  }

  stamp.addEventListener('click', press)
  stamp.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !reduced.matches && !stamp.classList.contains('pressing')) press()
  })
  stone.addEventListener('animationend', () => stamp.classList.remove('pressing'))
  reduced.addEventListener('change', () => stamp.classList.remove('waiting', 'pressing'))
  if (!reduced.matches && 'IntersectionObserver' in window) {
    stamp.classList.add('waiting')
    let armed=true
    observer = new IntersectionObserver(entries => {
      if (reduced.matches) return
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.65 && armed) { armed=false; press() }
        if (!entry.isIntersecting) armed=true
      }
    }, { threshold: [0, 0.65] })
    observer.observe(stamp)
  }
})()
