(() => {
 const fine = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
 for (const lens of document.querySelectorAll('.plate32')) {
   lens.addEventListener('pointermove', e => {
     if (!fine.matches || lens.closest('.still33')) return
     const r = lens.getBoundingClientRect()
     lens.style.setProperty('--x38', 100*(e.clientX-r.left)/r.width+'%')
     lens.style.setProperty('--y38', 100*(e.clientY-r.top)/r.height+'%')
   })
   lens.addEventListener('pointerleave', () => {
     lens.style.removeProperty('--x38')
     lens.style.removeProperty('--y38')
   })
 }
})()
