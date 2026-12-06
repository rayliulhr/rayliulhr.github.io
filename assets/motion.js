(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const once=(node,run)=>{
    if(!node || !('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(([e])=>{
      if(e.intersectionRatio<.38)return;
      observer.disconnect();
      if(!reduce.matches)run(node);
    },{threshold:.38});
    observer.observe(node);
  };
  once(document.querySelector('.tile.code'),async card=>{
    try{await card.querySelector('img').decode()}catch{return}
    card.classList.add('scan');
    card.addEventListener('animationend',e=>{if(e.animationName==='scanField')card.classList.remove('scan')});
  });
  // A short, silent change of viewpoint. No looping or background playback.
  once(document.querySelector('.tile.ai'),card=>{
    if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType)||document.hidden)return;
    const v=document.createElement('video');
    if(!v.canPlayType('video/mp4'))return;
    v.className='previewFilm';v.muted=true;v.defaultMuted=true;v.playsInline=true;
    v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
    let finished=false;
    const offscreen=new IntersectionObserver(([e])=>{if(!e.isIntersecting)finish()});
    function finish(){
      if(finished)return;
      finished=true;offscreen.disconnect();
      document.removeEventListener('visibilitychange',finish);
      reduce.removeEventListener('change',finish);
      window.removeEventListener('pagehide',finish);
      card.classList.remove('showFilm');v.pause();v.removeAttribute('src');v.load();v.remove();
    }
    v.onplaying=()=>{if(!finished)card.classList.add('showFilm')};
    v.onended=v.onerror=finish;
    document.addEventListener('visibilitychange',finish);
    reduce.addEventListener('change',finish);
    window.addEventListener('pagehide',finish);
    offscreen.observe(card);card.append(v);v.src='assets/fus-preview.mp4';v.play().catch(finish);
  });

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

