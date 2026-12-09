(() => {
  const card=document.querySelector('.vp29 .vpCard');
  if(!card)return;
  const options=card.querySelector('.vpOptions');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function show(n,animate){
    card.dataset.active=n;
    for(const b of options.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.report===n);
    for(const state of card.querySelectorAll('[data-explain]'))state.hidden=state.dataset.explain!==n;
    if(animate&&!reduced.matches){
      for(const line of card.querySelectorAll('.vpFlow')){
        line.animate([{strokeDashoffset:84,opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.78},{strokeDashoffset:0,opacity:0}],{duration:980,easing:'ease-in-out'});
      }
      card.querySelector('.vpBody i').animate([{transform:'scale(.6)',opacity:0},{opacity:1,offset:.35},{transform:'scale(2.1)',opacity:0}],{duration:850,delay:590});
      card.querySelector('#vpRead').animate([{opacity:.42},{opacity:1}],{duration:240});
    }
  }
  options.hidden=false;
  show('1',false);
  options.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.report,true);});
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.25))show(card.dataset.active,true);
  },{threshold:.25});
  observer.observe(card);
})();
