(() => {
  const links = [...document.querySelectorAll('.annual main figure > a')];
  if (!links.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const dialog = document.createElement('dialog');
  dialog.className = 'annualViewer';
  dialog.setAttribute('aria-label', zh ? '年记相册' : 'Photo gallery');
  dialog.innerHTML = `<div><span></span><button autofocus aria-label="${zh?'关闭':'Close'}">×</button></div>
    <a target="_blank" rel="noopener" aria-label="${zh?'查看原图':'Open full image'}"><img alt=""></a>
    <div><button aria-label="${zh?'上一张':'Previous'}">‹</button><p aria-live="polite"></p><button aria-label="${zh?'下一张':'Next'}">›</button></div>`;
  document.body.append(dialog);
  const [close, prev, next] = dialog.querySelectorAll('button');
  const image = dialog.querySelector('img');
  let index, start;
  function show(n) {
    index = (n + links.length) % links.length;
    const link = links[index];
    dialog.querySelector('span').textContent = (index+1)+' / '+links.length;
    dialog.querySelector('p').textContent = link.nextElementSibling.textContent;
    image.parentNode.href = image.src = link.href;
    image.alt = link.querySelector('img').alt;
  }
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
      dialog.showModal();
    });
  });
  close.onclick = () => dialog.close();
  prev.onclick = () => show(index-1);
  next.onclick = () => show(index+1);
  dialog.onkeydown = e => {
    if (e.key==='ArrowLeft') prev.click();
    if (e.key==='ArrowRight') next.click();
  };
  dialog.ontouchstart = e => { start = e.touches.length===1 ? e.touches[0] : null; };
  dialog.ontouchend = e => {
    if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
    const end = e.changedTouches[0], dx = end.clientX-start.clientX;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5) show(index+(dx<0?1:-1));
    start = null;
  };
})();
