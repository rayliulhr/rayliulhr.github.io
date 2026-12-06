const menu=document.querySelector('.toggle'), nav=document.querySelector('#nav');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',event=>{
  const opening=!nav.classList.contains('open');
  setMenu(opening);
  if(opening)nav.querySelector('a').focus();
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.glass'))setMenu(false)});
function scrollState(){document.body.classList.toggle('scrolled',window.scrollY>24)}
scrollState();window.addEventListener('scroll',scrollState,{passive:true});
const filters=document.querySelector('.filters');
if(filters){
 filters.hidden=false;
 filters.addEventListener('click',e=>{
  const tab=e.target.closest('button');if(!tab)return;
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
  document.querySelectorAll('[data-group]').forEach(el=>el.hidden=tab.dataset.cat!=='0'&&el.dataset.group!==tab.dataset.cat);
 });
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}
 }),{threshold:0.035});
 document.querySelectorAll('.enter,.tile,.essay,.education,.duo,.skills,.ai-editor,.ai-science,.year').forEach(el=>{
   if(el.getBoundingClientRect().top>=innerHeight || el.matches('.tile')){
     el.classList.add('reveal'); observer.observe(el);
   }
 });
}
const languages=document.querySelector('.languages');
function matchSection(){document.querySelectorAll('.choices a').forEach(a=>a.hash=location.hash)}
matchSection();window.addEventListener('hashchange',matchSection);
languages.addEventListener('toggle',()=>{if(languages.open)setMenu(false)});
document.addEventListener('click',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('focusin',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&languages.open){languages.open=false;languages.querySelector('summary').focus()}});
document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelectorAll('.stage').forEach((panel,i)=>panel.hidden=i!==Number(button.dataset.step));
}));
const lab=document.querySelector('.lab');
if(lab){
 const el=id=>document.getElementById(id);
 function measure(){
  const key=[el('filter').value,el('size').value,el('round').value].join('-');
  const [n,d,w,path]=window.measurements[key];
  const fmt=v=>v.toLocaleString(document.documentElement.lang,{minimumFractionDigits:2,maximumFractionDigits:2});
  el('outlines').setAttribute('d',el('show').checked?path:'');
  el('count').textContent=n;el('diam').textContent=fmt(d);el('weighted').textContent=fmt(w)+' µm';
 }
 lab.addEventListener('change',measure);measure();
}

// Only enhance photographs when a native, keyboard-accessible dialog is available.
const courts=document.querySelector('.courts');
if(courts && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
 const dialog=document.createElement('dialog'),photo=new Image(),closePhoto=document.createElement('button');
 photo.src=courts.querySelector('img').src;photo.alt='';dialog.className='lightbox';closePhoto.className='zoomClose';closePhoto.textContent='×';
 closePhoto.setAttribute('aria-label',courts.dataset.close);
 dialog.append(photo,closePhoto);document.body.append(dialog);
 closePhoto.onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 courts.querySelectorAll('img').forEach(im=>{
   const button=document.createElement('button');button.className='photoButton';
   button.setAttribute('aria-haspopup','dialog');im.replaceWith(button);button.append(im);
   button.onclick=()=>{photo.src=im.src;photo.alt=im.alt;dialog.setAttribute('aria-label',im.alt);dialog.showModal()};
 });
}
// Fit the translated labels at the current text size, including after rotation
// and split-view resizing. Measure the real links without duplicating the menu.
const glass=nav.closest('.glass'),root=document.documentElement;
const langButton=languages.querySelector('summary'),contact=glass.querySelector('.contact');
function fitBar(){
 const wasWide=glass.classList.contains('wideNav');
 let wide=false;
 if(matchMedia('(min-width:700px)').matches){
  glass.classList.add('measuring');
  // Both outer paddings, two grid gaps and the language/contact gap.
  const looks=glass.querySelector('.looks').offsetWidth;
  const needed=24+20+8+(looks?looks+8:0)+glass.querySelector('.brand').offsetWidth+nav.scrollWidth+langButton.offsetWidth+contact.offsetWidth;
  wide=needed+4<=glass.clientWidth;
  glass.classList.remove('measuring');
 }
 const focused=document.activeElement;
 if(wide!==wasWide){
  glass.classList.toggle('wideNav',wide);
  if(wide)setMenu(false);
  if(wide && focused===menu)nav.querySelector('[aria-current]').focus({preventScroll:true});
  if(!wide && !nav.classList.contains('open') && nav.contains(focused))menu.focus({preventScroll:true});
 }
 const height=glass.offsetHeight+'px';
 if(root.style.getPropertyValue('--bar-height')!==height)root.style.setProperty('--bar-height',height);
 // Rotation can shorten an open list without moving keyboard focus.
 const list=focused?.closest('.choices,#nav.open');
 if(list && focused.matches('a')){
  const item=focused.getBoundingClientRect(),box=list.getBoundingClientRect();
  if(item.bottom>box.bottom-6)list.scrollTop+=item.bottom-box.bottom+6;
  else if(item.top<box.top+6)list.scrollTop+=item.top-box.top-6;
 }
}
fitBar();
if(window.ResizeObserver){
 const sizeObserver=new ResizeObserver(()=>requestAnimationFrame(fitBar));
 for(const item of [glass,langButton,contact])sizeObserver.observe(item);
}
window.addEventListener('resize',fitBar,{passive:true});
document.fonts.ready.then(fitBar);
nav.addEventListener('keydown',e=>{
 if(e.key==='Tab' && !glass.classList.contains('wideNav') && e.shiftKey && document.activeElement===nav.firstElementChild){
  e.preventDefault();setMenu(false);menu.focus();
 }
});

nav.addEventListener('focusout',e=>{if(e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget!==menu)setMenu(false)});

const sheet=document.querySelector('.printSheet');
if(sheet && typeof window.print==='function'){
 sheet.hidden=false;
 sheet.addEventListener('click',()=>window.print());
}
// Move the selection under the active label without moving its hit area.
const stages=document.querySelector('.stageControls');
if(stages && window.ResizeObserver){
 function place(){
  const active=stages.querySelector('[aria-pressed="true"]');
  if(!active || !active.offsetWidth)return;
  for(const [key,value] of Object.entries({x:active.offsetLeft,y:active.offsetTop,w:active.offsetWidth,h:active.offsetHeight}))
   stages.style.setProperty('--'+key,value+'px');
  stages.classList.add('sliding');
 }
 stages.addEventListener('click',place);
 new ResizeObserver(place).observe(stages);
 document.fonts.ready.then(place);
}

const atlas=document.querySelector('#structures');
if(atlas){
 const picker=atlas.querySelector('.proteinPicker');
 const panels=Array.from(atlas.querySelectorAll('[data-complex]'));
 const buttons=Array.from(picker.querySelectorAll('[data-protein]'));
 function show(id){
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.protein===id)));
   panels.forEach(p=>p.hidden=p.dataset.complex!==id);
 }
 buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.protein)));
 panels.forEach(p=>{
   const button=p.querySelector('[data-turn]'),image=p.querySelector('img');
   let target=0,shown=0,serial=0,origin=null;
   const frame=image.parentElement,rtl=document.documentElement.dir==='rtl';
   async function turn(delta){
     target=(target+delta+4)%4;
     const id=++serial,next=target,preload=new Image();
     preload.src='assets/'+p.dataset.complex+'-'+next+'.webp';
     try{await preload.decode()}catch{if(id===serial)target=shown;return}
     if(id!==serial||shown===next)return;
     frame.querySelector('.lastAngle')?.remove();
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches && image.animate){
       const old=image.cloneNode(false);
       old.className='lastAngle';old.alt='';old.setAttribute('aria-hidden','true');
       frame.append(old);
       old.animate([{opacity:1},{opacity:0}],{duration:195,easing:'ease-out'}).onfinish=()=>old.remove();
     }
     image.src=preload.src;shown=next;
     button.querySelector('bdi').textContent=(next*90)+'°';
   }
   button.hidden=false;
   button.addEventListener('click',()=>turn(1));
   button.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();turn((e.key==='ArrowRight')!==rtl?1:-1);
   });
   frame.addEventListener('dragstart',e=>e.preventDefault());
   frame.onpointerdown=e=>{if(e.isPrimary&&e.button===0){origin=[e.clientX,e.clientY];frame.setPointerCapture(e.pointerId)}};
   frame.onlostpointercapture=()=>{origin=null};
   frame.onpointerup=e=>{
     if(!origin||!e.isPrimary)return;
     const dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null;
     if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))turn((dx<0)!==rtl?1:-1);
   };
 });
 show(buttons[0].dataset.protein);
 picker.hidden=false;
}

