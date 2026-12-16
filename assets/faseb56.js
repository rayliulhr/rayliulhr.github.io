// Wait for the shared gallery to install its selection and motion controls.
document.addEventListener('DOMContentLoaded', () => {
  const sheet = document.getElementById('faseb-award')
  if (!sheet) return
  const gallery = sheet.closest('#award-gallery')
  const panel = sheet.closest('.prize31')
  const tabs = [...gallery.querySelectorAll('.awtabs31 button')]
  const tab = tabs[[...gallery.querySelectorAll('.prize31')].indexOf(panel)]
  const motion = gallery.querySelector('.motion36')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let inView = false
  let playing = []

  function stop() {
    for (const animation of playing) animation.cancel()
    playing = []
  }

  function play() {
    stop()
    if (!sheet.animate || !inView || panel.hidden || document.hidden ||
        reduced.matches || motion?.textContent === motion?.dataset.start) return

    function animate(selector, frames, duration, delay, stagger = 0) {
      sheet.querySelectorAll(selector).forEach((el, i) => {
        playing.push(el.animate(frames, {
          duration, delay: delay + i * stagger, fill: 'backwards',
          easing: 'cubic-bezier(.2,.7,.2,1)'
        }))
      })
    }

    // Each pair of lines starts at the centre. A glint travels over the blue corners.
    animate('.ribbon56', {transform: ['scale(.52)', 'scale(1)']}, 660, 0, 65)
    animate('.rule56', {
      strokeDasharray: ['0 210', '210 210']
    }, 670, 160, 155)
    animate('.name56,.poster56,.event56,.date56', {
      opacity: [.28, 1], transform: ['translateY(9px)', 'translateY(0)']
    }, 570, 135, 110)
    animate('.flash56', [
      {opacity: 0, transform: 'translateX(-50px)'},
      {opacity: .72, transform: 'translateX(69px)', offset: .44},
      {opacity: 0, transform: 'translateX(212px)'}
    ], 940, 470, 95)
  }

  // Selecting the current FASEB tab again replays the reveal on tap, click or Enter.
  for (const button of tabs) button.addEventListener('click', () => {
    if (button === tab) play()
    else stop()
  })
  motion?.addEventListener('click', play)
  reduced.addEventListener('change', play)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .25
      if (inView) play()
      else stop()
    }, {threshold: .25}).observe(sheet)
  } else {
    inView = true
    play()
  }

  function followLink() {
    if (location.hash !== '#' + sheet.id) return
    tab?.click()
    gallery.scrollIntoView({behavior: 'instant', block: 'start'})
  }
  window.addEventListener('hashchange', followLink)
  followLink()
}, {once: true})
