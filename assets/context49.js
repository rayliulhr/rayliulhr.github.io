(() => {
  const root = document.getElementById('prediction-context');
  if (!root) return;
  const {pairs,bars} = JSON.parse(root.dataset.context);
  const q = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const lang = document.documentElement.lang;
  const format = (x,d) => x.toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d});
  const tabs = all('.cNav button');
  const range = q('input');
  const diagram = q('.cStructure');
  const stats = all('.cStats bdi');
  const selected = q('.cPair strong');
  function display(index) {
    index = (index+pairs.length)%pairs.length;
    const [i,j,a,b,p,min,max,count] = pairs[index];
    range.value = index;
    range.setAttribute('aria-valuetext',a+' · '+b);
    diagram.dataset.picked = index;
    for (const g of all('[data-base]')) g.classList.toggle('selected',[i,j].includes(+g.dataset.base));
    for (const path of all('[data-pair]')) path.classList.toggle('selected', +path.dataset.pair===index);
    selected.textContent = a+' · '+b;
    q('.cStats span').textContent = '6SNJ · '+('CU'.includes(a[0])?'N3 ↔ N1':'N1 ↔ N3');
    stats[0].textContent = format(p*100,1)+'%';
    stats[1].textContent = format(min,2)+'–'+format(max,2)+' Å';
    stats[2].textContent = count+' / 18';
  }
  function compare(t) {
    q('#ctxTDP .cTop strong bdi').textContent = t;
    for (const b of all('button[data-t]')) b.setAttribute('aria-pressed',String(+b.dataset.t===t));
    all('.cBar').forEach((el,i)=>{
      const [,n,counts]=bars[i], pct=counts[t]*100/n;
      el.querySelector('bdi').textContent = counts[t]+' / '+n;
      el.querySelector('strong').textContent = format(pct,2)+'%';
      el.querySelector('i').style.width=pct+'%';
    });
  }
  function choose(tab) {
    for(const b of tabs) {
      b.setAttribute('aria-pressed',String(tab===b));
      document.getElementById(b.getAttribute('aria-controls')).hidden = tab!==b;
    }
  }
  for (const tab of tabs) tab.addEventListener('click',()=>choose(tab));
  for (const b of all('[data-step]')) b.addEventListener('click',()=>display(+range.value + +b.dataset.step));
  for (const b of all('[data-t]')) b.addEventListener('click',()=>compare(+b.dataset.t));
  diagram.addEventListener('click',e=>{
    const el=e.target.closest('[data-base],[data-pair]');
    if (!el) return;
    const index=el.dataset.pair!==undefined?+el.dataset.pair:pairs.findIndex(r=>r[0]===+el.dataset.base||r[1]===+el.dataset.base);
    if(index>=0)display(index);
  });
  range.addEventListener('input',()=>display(+range.value));
  // A lazy viewer directly above may expand after the initial anchor jump.
  // Re-align only while landing here, and yield as soon as the reader moves.
  function settle() {
    const viewer=document.querySelector('#fus-scores .fv28');
    if(location.hash!=='#prediction-context'||!viewer||viewer.classList.contains('fvReady'))return;
    const events=['wheel','touchstart','pointerdown','keydown','hashchange'];
    const stop=()=>{
      observer.disconnect();
      events.forEach(e=>window.removeEventListener(e,stop));
    };
    const observer=new MutationObserver(()=>{
      if(!viewer.classList.contains('fvReady'))return;
      const top=root.getBoundingClientRect().top;
      if(location.hash==='#prediction-context' && top>125 && top<innerHeight){
        root.scrollIntoView({block:'start',behavior:'instant'});
      }
      stop();
    });
    observer.observe(viewer,{attributes:true,attributeFilter:['class']});
    events.forEach(e=>window.addEventListener(e,stop,{passive:true}));
    setTimeout(stop,4000);
  }
  window.addEventListener('hashchange',settle);
  settle();
  display(10);compare(70);choose(tabs[0]);
  for(const el of all('.skButtons,input,button[data-step]'))el.hidden=false;
})();
