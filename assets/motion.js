(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.querySelector('.pauseTiles');
  if(toggle && window.IntersectionObserver){
    const ai=document.querySelector('.tile.ai'), field=document.querySelector('.tile.code');
    const tiles=ai.closest('.tiles'),fus=tiles.querySelector('.tile.research');
    const cards=[fus,field,ai];
    const toggles=cards.map(card=>{
      const b=toggle.cloneNode(false);
      card.after(b);b.className='tileSwitch';b.type='button';
      b.onclick=()=>toggle.click();
      return b;
    });
    function position(){
      cards.forEach((card,i)=>{
        const b=toggles[i],arrow=card.querySelector('i');
        // Keep both touch targets aligned as card padding changes across breakpoints.
        const rtl=getComputedStyle(card).direction==='rtl';
        b.style.top=(card.offsetTop+arrow.offsetTop+(arrow.offsetHeight-44)/2)+'px';
        b.style.left=(card.offsetLeft+arrow.offsetLeft+(rtl?arrow.offsetWidth+8:-52))+'px';
      });
    }
    if(window.ResizeObserver){const sizes=new ResizeObserver(position);[tiles,...cards].forEach(el=>sizes.observe(el))}
    addEventListener('resize',position);position();
    const visible=new Set();
    let stopped=false,video,failed=false;
    const update=()=>{
      const run=!stopped&&!reduce.matches&&!document.hidden;
      toggle.hidden=true;
      for(const b of toggles){
        b.hidden=reduce.matches;
        b.title=stopped?toggle.dataset.resume:toggle.dataset.pause;
        b.setAttribute('aria-label',b.title);b.dataset.stopped=String(stopped);
      }
      toggle.textContent=stopped?toggle.dataset.resume:toggle.dataset.pause;
      fus.toggleAttribute('data-playing',run&&visible.has(fus));
      field.classList.toggle('scan',!reduce.matches);
      field.classList.toggle('scanning',run&&visible.has(field));
      const play=run&&visible.has(ai)&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType);
      if(play&&!video&&!failed){
        const v=document.createElement('video');
        if(!v.canPlayType('video/mp4'))return;
        video=v;v.className='previewFilm';v.muted=true;v.defaultMuted=true;v.loop=true;
        v.playsInline=true;v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
        v.onplaying=()=>ai.classList.add('showFilm');
        v.onerror=()=>{failed=true;ai.classList.remove('showFilm');v.remove();video=null};
        ai.append(v);v.src='assets/fus-preview.mp4';
      }
      if(video){
        if(play)video.play().catch(()=>{if(video?.paused&&!stopped)ai.classList.remove('showFilm')});
        else video.pause();
        if(reduce.matches)ai.classList.remove('showFilm');
      }
    };
    const watch=new IntersectionObserver(es=>{
      for(const e of es)e.isIntersecting?visible.add(e.target):visible.delete(e.target);
      update();
    });
    cards.forEach(card=>watch.observe(card));
    toggle.onclick=()=>{stopped=!stopped;update()};
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    window.addEventListener('pagehide',()=>video?.pause());
    window.addEventListener('pageshow',update);update();
  }
  const forecast=document.querySelector('.forecast');
  if(forecast){
    const bar=document.createElement('div');
    bar.className='fundBar';bar.setAttribute('aria-hidden','true');bar.append(document.createElement('i'));
    const scale=document.createElement('div');
    scale.className='fundScale';scale.setAttribute('aria-hidden','true');
    const money=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:'USD',maximumFractionDigits:0});
    for(const n of [0,100*Number(forecast.querySelector('#budget').max)]){
      const tick=document.createElement('bdi');tick.textContent=money.format(n);scale.append(tick);
    }
    forecast.append(bar,scale);
    // Match the fraction of the total potential annual volume, with a fixed scale.
    const paint=()=>{const budget=forecast.querySelector('#budget'),share=forecast.querySelector('#share');
      bar.style.setProperty('--fraction',budget.valueAsNumber/Number(budget.max)*share.valueAsNumber/100)};
    forecast.addEventListener('input',paint);window.addEventListener('pageshow',paint);paint();
  }
})();

