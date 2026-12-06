// Resolve before styles paint. A fixed choice survives navigation and language changes.
(()=>{
 const root=document.documentElement, pref=matchMedia('(prefers-color-scheme: dark)');
 const key='hongrui.appearance', valid=v=>['light','dark','system'].includes(v)?v:'system';
 const read=()=>{try{return valid(localStorage.getItem(key))}catch{return 'system'}};
 let choice=read(),refresh=()=>{};
 function apply(){
   const mode=choice==='system'?(pref.matches?'dark':'light'):choice;
   root.dataset.theme=mode;
   document.querySelector('meta[name=theme-color]').content=mode==='dark'?'#101216':'#f6f6f8';
   refresh();
 }
 apply();
 pref.addEventListener('change',apply);
 addEventListener('storage',e=>{if(!e.key||e.key===key){choice=read();apply()}});
 addEventListener('pageshow',e=>{if(e.persisted){choice=read();apply()}});
 document.addEventListener('DOMContentLoaded',()=>{
   const host=document.querySelector('.looks'), trigger=host.querySelector('button'), panel=host.lastElementChild;
   const lang=document.querySelector('.languages'),label=trigger.title;
   const options=[...panel.querySelectorAll('button')];
   function close(focus=false){
     if(panel.hidden)return;
     panel.hidden=true;trigger.setAttribute('aria-expanded','false');
     if(focus)trigger.focus({preventScroll:true});
   }
   refresh=()=>{
     const active=options.find(b=>b.dataset.look===choice);
     options.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
     trigger.replaceChildren(active.querySelector('svg').cloneNode(true));
     trigger.title=label+' ('+active.textContent+')';
     trigger.setAttribute('aria-label',trigger.title);
   };
   trigger.onclick=()=>{
     if(!panel.hidden)return close();
     lang.open=false;panel.hidden=false;trigger.setAttribute('aria-expanded','true');
     options.find(b=>b.dataset.look===choice).focus({preventScroll:true});
     panel.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',behavior:'instant'});
   };
   options.forEach(b=>b.onclick=()=>{
     choice=b.dataset.look;try{localStorage.setItem(key,choice)}catch{}
     apply();close(true);
   });
   host.onkeydown=e=>{
     if(panel.hidden)return;
     if(e.key==='Escape'){e.preventDefault();close(true);return}
     let i=options.indexOf(document.activeElement);
     if(e.key==='Home')i=0;else if(e.key==='End')i=2;
     else if(e.key==='ArrowDown')i=(i+1)%3;
     else if(e.key==='ArrowUp')i=(i+2)%3;else return;
     e.preventDefault();options[i].focus();
   };
   for(const type of ['click','focusin'])document.addEventListener(type,e=>{if(!host.contains(e.target))close()});
   addEventListener('pagehide',()=>close());
   refresh();host.hidden=false;window.dispatchEvent(new Event('resize'));
 });
})();
document.addEventListener('DOMContentLoaded',()=>{
 const diagram=document.querySelector('.repair16');
 if(!diagram)return;
 const button=diagram.querySelector('button'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,paused=reduce.matches,started=!paused;
 function sync(){
   diagram.classList.toggle('moving',started);
   diagram.classList.toggle('frozen',paused||!visible||document.hidden);
   button.classList.toggle('stopped',paused);
   button.title=paused?button.dataset.play:button.dataset.pause;
   button.setAttribute('aria-label',button.title);
 }
 button.onclick=()=>{paused=!paused;started=true;sync()};
 reduce.addEventListener('change',()=>{paused=reduce.matches;started=!paused;sync()});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(diagram);
 sync();button.hidden=false;
});
// Highlight the actual coverage without ever changing a measured length.
document.addEventListener('DOMContentLoaded',()=>{
 const rows=document.querySelectorAll('.stripe');
 if(!rows.length||!('IntersectionObserver' in window))return;
 const highlights=new IntersectionObserver(entries=>{
   entries.forEach(e=>e.target.classList.toggle('lit16',e.isIntersecting));
 },{threshold:.4});
 rows.forEach(row=>highlights.observe(row));
});
