(()=>{
  for(const box of document.querySelectorAll('.atlasTabs')){
    const panels=[...box.querySelectorAll('figure')];
    const group=document.createElement('div');
    group.className='chapterChoices';
    function show(n){
      panels.forEach((el,i)=>{
        el.hidden=i!==n;
        group.children[i].setAttribute('aria-pressed',String(i===n));
      });
    }
    [box.dataset.n,box.dataset.c].forEach((title,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=title;b.onclick=()=>show(i);
      group.append(b);
    });
    box.prepend(group);show(0);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const b of document.querySelectorAll('.motion15')){
    const plate=b.parentElement;
    let visible=false,stopped=false;
    function update(){
      b.hidden=reduced.matches;
      b.classList.toggle('stopped',stopped);
      b.setAttribute('aria-label',stopped?b.dataset.resume:b.dataset.pause);
      b.title=b.getAttribute('aria-label');
      plate.classList.toggle('animated15',!reduced.matches);
      plate.classList.toggle('playing15',visible&&!document.hidden&&!stopped&&!reduced.matches);
    }
    b.onclick=()=>{stopped=!stopped;update()};
    new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;update()}).observe(plate);
    reduced.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);update();
  }
})();
