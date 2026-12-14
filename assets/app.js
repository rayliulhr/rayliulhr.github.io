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
document.querySelectorAll('.stageControls [data-step]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('.stageControls [data-step]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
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

  const needed=24+20+8+glass.querySelector('.brand').offsetWidth+nav.scrollWidth+langButton.offsetWidth+contact.offsetWidth;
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


// Small illustrations accompany the essay they describe. The text works independently.
;(() => {
 const svgNS='http://www.w3.org/2000/svg'
 const line=d=>'<path class="line48" pathLength="1" d="'+d+'"/>'
 const fine=d=>'<path class="thin48" d="'+d+'"/>'
 const dot=(x,y,r=3)=>'<circle class="hot48 blink48" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 const paper=d=>'<path class="paper48" d="'+d+'"/>'
 const wash=d=>'<path class="wash48" d="'+d+'"/>'
 const drift=s=>'<g class="drift48">'+s+'</g>'
 const water=Array.from({length:5},(_,i)=>'<path class="wave48" d="M'+(6+i*7)+' '+(80+i*3)+' Q63 '+(59+i*4)+' 125 '+(79+i*3)+' T'+(293-i*6)+' '+(71+i*4)+'"/>').join('')
 const bars=Array.from({length:15},(_,i)=>{
   const h=[3,7,11,4,16,25,13,6,10,18,28,12,8,5,2][i]
   return '<path class="beat48" style="--lag:'+i*.055+'s" d="M'+(157+i*6)+' '+(49-h)+'v'+2*h+'"/>'
 }).join('')
 const mic=paper('M103 37a14 14 0 0 1 28 0v18a14 14 0 0 1-28 0Z')+line('M96 49v6a21 21 0 0 0 42 0v-6M117 76v12m-14 0h28')+fine('M104 36h9m-9 6h9m-9 6h9m18-12h-8m8 6h-8m8 6h-8')+bars+dot(117,59,2)
 const book=paper('M84 29q33-12 66 5 32-17 66-5v51q-37-11-66 4-29-15-66-4Z')+line('M150 34v50M79 35v51q33-10 71 2 36-12 71-2V35')+fine('M96 40q20-5 41 2M96 49q19-5 39 2M96 58q13-3 23-1M96 67h17M162 43q14-6 28-5M162 52q12-5 20-4')+drift(paper('M177 67l4-11 45-43 7 7-45 43Z')+fine('M181 56l7 7m30-42 7 7')+dot(177,67,1.6))
 const plot=paper('M83 26h79v59H83zM91 18h79v59H91z')+line('M103 31v35h54M108 59q14-1 21-14t26-15M171 46h22m-6-6 6 6-6 6')+fine('M108 49h43m-43-10h43M211 39h25m-25 9h31m-31 9h16')+paper('M201 25h17l6 6h29v42h-52Z')+fine('M211 43h31m-31 8h24m-24 8h13')+dot(129,45)
 const clock=paper('M146 52a32 32 0 1 1-64 0 32 32 0 0 1 64 0')+fine('M114 25v5m27 22h-5m-22 27v-5M87 52h5')+line('M114 33v19l16 8M157 54h97M176 46v16m50-16v16M176 37q25-28 50 0m-7-1 7 1-1-7')+dot(114,52,2)+dot(176,54)+dot(226,54)+fine('M199 16v6m0 5v6m0 5v6m0 5v6m0 5v6m0 5v6')
 const bubbles=paper('M77 19h82v44h-46L95 78V63H77Z')+paper('M147 39h82v38h-14v13l-20-13h-48Z')+line('M91 33h51m-51 10h35m-35 10h18')+[167,186,205].map((x,i)=>'<g style="--lag:'+i*.25+'s">'+dot(x,58)+'</g>').join('')
 const binding=line('M69 74h39l8-15h38l8 15h35M85 74v8m98-8v8')+paper('M105 28h55v10l-14 8v11h-27V46l-14-8Z')+fine('M111 33h43m-30 17h17m-17 4h17M205 26v45h63')+line('M211 65q11 0 16-17t18-17h8q4 14 13 21')+dot(133,61,2)+dot(253,31,2)
 const whale=drift(paper('M57 62Q62 36 97 33c45-5 90 33 120 1-13-4-17-13-18-22 14 0 22 5 26 13 6-9 19-13 29-11-3 12-11 19-24 22-14 41-63 54-122 45Q64 77 57 62Z')+line('M58 62q22-14 48-8m23 9q19 28 44 23l-20-19')+fine('M63 65q21 10 49 9m-43-6q19 12 48 11M87 27q-3-16-15-14m16 14q4-19 20-18')+dot(104,49,1.7))
 const code=paper('M80 16h143v70H80Z')+fine('M80 30h143M161 43h43m-43 9h25m-25 9h36m-36 9h15')+line('M111 44 97 56l14 11m22-23 14 12-14 11m-7-27-9 32')+dot(90,23,1.5)+dot(98,23,1.5)+dot(106,23,1.5)
 const road=line('M61 74h63q22 15 44 0h94M125 66h43l-9-35h-25Z')+paper('M134 31h25V21a12.5 12.5 0 0 0-25 0Z')+fine('M134 44h26m-30 11h34M91 48h17m89 0h16')+dot(146,22,6)+'<path class="blink48" d="M119 12l6 4m-10 10h9m49-14-6 4m10 10h-9"/>'
 const calendar=paper('M77 23h80v61H77Z')+line('M77 40h80M94 16v14m45-14v14M177 38h68m-68 14h45m-45 14h57')+fine('M88 50h58m-58 13h58m-58 12h58M103 44v33m14-33v33m14-33v33')+dot(124,57)+drift(paper('M205 61a15 15 0 1 1 30 0 15 15 0 1 1-30 0Z')+line('M230 72l15 15m-33-26 5 5 10-11'))
 const compass=paper('M150 9a42 42 0 1 1 0 84 42 42 0 0 1 0-84Z')+fine('M150 14v9m0 56v9m-37-37h9m56 0h9M124 25l5 5m42 42 5 5m-52 0 5-5m42-42 5-5')+line('M164 24l-6 34-23 20 6-34Z M141 44l17 14')+dot(150,51)+fine('M62 53h29m115 0h31M76 49v8m145-8v8')
 const scenes=[
  ['#wizard','jade',whale],['#surprise','jade',road],['#speaking-up','jade',mic],['#profiles','iris',mic],['#bench','blue',binding],['#day10','blue',clock],
  ['#clinical','iris',calendar],['#projects','blue',code],['#students','blue',compass],
  ['#career-chats .intro','iris',bubbles],['#mentoring','jade',book],['#research-team','blue',plot]
 ]
 const drawings=[]
 function paint(svg,art){
  svg.innerHTML=wash('M67 71Q42 36 104 23T205 25Q275 56 208 80T67 71Z')+water+art
 }
 for(const [selector,ink,art] of scenes){
  const el=document.querySelector(selector)
  if(!el||el.querySelector('.ink48'))continue
  const svg=document.createElementNS(svgNS,'svg')
  svg.setAttribute('viewBox','0 0 300 104')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('focusable','false')
  svg.classList.add('ink48')
  paint(svg,art)
  if(!el.classList.contains('aw47'))el.classList.add('sk48');
  el.dataset.ink=ink;el.prepend(svg);drawings.push(svg)
 }
 for(const a of document.querySelectorAll('#along-the-way .letters a')){
  const svg=a.querySelector('svg'),art={'#mentoring':book,'#wizard':whale,'#surprise':road,'#speaking-up':mic}[a.hash]
  if(!svg||!art)continue
  svg.setAttribute('viewBox','42 0 222 104');svg.classList.add('ink48');paint(svg,art);drawings.push(svg)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const labels=document.querySelector('script[src*="gallery32.js"]')?.dataset||{}
 const inView=new Set()
 function sync(svg){
  if(svg.closest('.hold49'))return
  svg.classList.toggle('play48',!document.hidden&&inView.has(svg))
 }
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.intersectionRatio>=0.35)inView.add(e.target);else inView.delete(e.target)
   sync(e.target)
  }
 },{threshold:0.35}):null
 document.addEventListener('visibilitychange',()=>drawings.forEach(sync))
 // Let the browser own scrolling, links, galleries and controls. A swipe
 // cancels the pointer or moves it too far to count as a replay.
 function onTap(el,play){
  let start
  el.addEventListener('pointerdown',e=>{
   start=e.isPrimary&&e.pointerType==='touch'&&!e.target.closest('button,a,summary,input,label,select,video,[role="button"]')?e:null
  },{passive:true})
  el.addEventListener('pointercancel',()=>{start=null})
  el.addEventListener('pointerup',e=>{
   const down=start;start=null
   if(down&&down.pointerId===e.pointerId&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<12)play()
  },{passive:true})
 }
 const touch=matchMedia('(hover:none), (pointer:coarse)')
 const restarts=new WeakMap()
 const arrivals='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  if(!touch.matches||reduced.matches)return
  for(const e of entries){
   if(!e.isIntersecting){e.target.classList.remove('arrive51');continue}
   restarts.get(e.target)?.()
   if(e.target.matches('.glint49'))e.target.classList.add('arrive51')
  }
 },{rootMargin:'-72px 0px -80px'}):null
 for(const svg of drawings){
  const surface=svg.parentElement
  const loop=surface.matches('#profiles,#wizard,#surprise,#speaking-up,#mentoring,#day10,#career-chats .intro')
  let strip
  if(!surface.matches('a')){
   strip=document.createElement('div');strip.className='ink49'
   svg.before(strip);strip.append(svg)
  }
  if(loop){
   strip.classList.add('loop49')
   const button=document.createElement('button')
   button.type='button'
   function paintButton(){
    const held=strip.classList.contains('hold49')
    const label=held?(labels.start||'Resume motion'):(labels.stop||'Pause motion')
    button.title=label;button.setAttribute('aria-label',label)
    button.innerHTML='<span><svg aria-hidden="true" viewBox="0 0 16 16"><path d="'+(held?'M4 2L14 8 4 14Z':'M4 2h3v12H4zM9 2h3v12H9z')+'"/></svg></span>'
   }
   button.onclick=()=>{strip.classList.toggle('hold49');sync(svg);paintButton()}
   paintButton();strip.append(button)
  }
  const replay=()=>{
   if(reduced.matches||strip?.classList.contains('hold49'))return
   for(const a of svg.getAnimations({subtree:true}))if(a instanceof CSSAnimation)a.currentTime=0
  }
  if(observer)observer.observe(svg);else{inView.add(svg);sync(svg)}
  surface.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')replay()})
  surface.addEventListener('focusin',e=>{if(!e.target.closest('.ink49'))replay()})
  if(strip)onTap(strip,replay)
 }
 // Only restart visible, already-running artwork. Leave every user's pause and selection intact.
 for(const host of document.querySelectorAll('main .ill32,main .tile,main .vpCard,main .coin31,main .paper31,main .rtStage,main .lens38,main .repair16')){
  const replay=()=>{
   if(reduced.matches)return
   for(const a of host.getAnimations({subtree:true})){
    if(a instanceof CSSAnimation&&a.playState==='running'&&a.effect?.getTiming().iterations===Infinity)a.currentTime=0
   }
  }
  host.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')replay()})
  onTap(host,replay)
  restarts.set(host,replay);arrivals?.observe(host)
  host.addEventListener('focusin',replay)
 }
 for(const el of document.querySelectorAll('main #profiles a.row,main #papers a.row,main #projects a.row,main .letters a')){
  el.classList.add('glint49');arrivals?.observe(el)
  el.addEventListener('pointerenter',e=>el.classList.toggle('mouse51',e.pointerType==='mouse'))
  let frame=0,x=0,y=0
  el.addEventListener('pointermove',e=>{
   if(reduced.matches||e.pointerType==='touch')return
   x=e.clientX;y=e.clientY
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0
    const r=el.getBoundingClientRect()
    el.style.setProperty('--gx',(x-r.left)+'px')
    el.style.setProperty('--gy',(y-r.top)+'px')
   })
  },{passive:true})
 }
})()
