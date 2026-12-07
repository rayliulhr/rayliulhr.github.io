(() => {
  const stamp = document.querySelector('.signature .stamp')
  if (!stamp) return
  const stone = stamp.querySelector('.stone')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let timer
  let observer

  async function press() {
    observer?.disconnect()
    try {
      await stone.decode()
    } catch {
      return
    }
    clearTimeout(timer)
    stamp.classList.remove('pressing')
    void stamp.offsetWidth
    stamp.classList.add('pressing')
    timer = setTimeout(() => stamp.classList.remove('pressing'), reduced.matches ? 900 : 2300)
  }

  stamp.addEventListener('click', press)
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.8)) press()
    }, { threshold: 0.8 })
    observer.observe(stamp)
  }
})()
