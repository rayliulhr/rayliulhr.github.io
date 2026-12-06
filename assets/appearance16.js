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
