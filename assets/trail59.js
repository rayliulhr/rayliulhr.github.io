/* Linked teaching example. Only the prepared table is the starting point for the R summary. */
(()=>{
 'use strict';
 const fig=document.querySelector('#screen .trail59');
 if(!fig)return;
 const $=q=>fig.querySelector(q),all=q=>[...fig.querySelectorAll(q)];
 const buttons=all('[data-tag]'),points=all('[data-point]'),steps=all('.steps59 button');
 const nav=$('.nav59'), start=$('.play59'),spin=$('.spin59'),canvas=$('canvas');
 const panes=all('.panes59 > div'),cuts=all('.cutoff59 button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const locale=new Intl.NumberFormat(document.documentElement.lang,{minimumFractionDigits:2,maximumFractionDigits:2});
 const s={index:0,yaw:0,pitch:0,phase:0,hover:-1};
 const ctx=window.tagged59 && canvas.getContext('2d',{alpha:false});
 let marks=[],drag=null,model=Boolean(ctx),rotating=false,playing=false,visible=true;
 let stage=-1,elapsed=0,handle=0,last=0,tag,values,table,minimum=2;
 const sequenceEnd=3950,countEnd=8550,finish=10500;
 const dots=all('.lane59 svg').map(svg=>{
   const cells=[];
   for(let i=0;i<100;i++){
     const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
     dot.setAttribute('cx',8+i%20*9.48);dot.setAttribute('cy',8+Math.floor(i/20)*15);
     dot.setAttribute('r',3.3);svg.appendChild(dot);cells.push(dot);
   }
   return {cells,label:svg.previousElementSibling,n:-1};
 });
 function countReads(fraction){
   const x=Math.min(1,Math.max(0,fraction));
   $('.scanner59').style.setProperty('--sweep',x*100+'%');
   dots.forEach((row,i)=>{
     const n=Math.round(values[i]*x);
     if(row.n===n)return;
     row.cells.forEach((dot,k)=>dot.classList.toggle('seen59',k<n));
     row.n=n;row.label.textContent=n;
   });
 }
 function paintButton(button,running,action){
   button.title=running?start.dataset.pause:action;
   button.setAttribute('aria-label',button.title);
   button.setAttribute('aria-pressed',String(running));
   button.querySelector('path').setAttribute('d',running?'M8 5v14M16 5v14':
     button===spin?'M9 16.8C-2 15.5.5 7 12 7s14 8.5 2 9.8M17 13l-3.5 3.8 4 3.2':'M7 4l12 8-12 8z');
 }
 function controls(){
   paintButton(start,playing,elapsed===finish?start.dataset.repeat:start.dataset.start);
   paintButton(spin,rotating,spin.dataset.start);
 }
 function show(i){
   if(stage===i)return;
   stage=i;
   steps.forEach((b,k)=>{
     b.setAttribute('aria-pressed',String(k===i));
     panes[k].inert=k!==i;panes[k].setAttribute('aria-hidden',String(k!==i));
   });
 }
 function seek(ms){
   elapsed=ms;
   show(ms<sequenceEnd?0:ms<countEnd?1:2);
   s.phase=Math.min(1,ms/2600);
   countReads(Math.min(1,ms/3100));
   steps.forEach((b,i)=>{
     const left=[0,sequenceEnd,countEnd][i],right=[sequenceEnd,countEnd,finish][i];
     const progress=Math.max(0,Math.min(1,(ms-left)/(right-left)));
     b.style.setProperty('--progress',progress*100+'%');
   });
 }
 function stop(){
   playing=rotating=false;last=0;controls();
 }
 function jump(i){
   stop();seek([sequenceEnd-1,countEnd-1,finish][i]);request();
 }
 function play(){
   if(playing){stop();return}
   if(elapsed>=finish||elapsed===sequenceEnd-1||elapsed===countEnd-1)seek(0);
   playing=true;last=0;controls();request();
 }
 function request(){
   if(!handle&&!document.hidden)handle=requestAnimationFrame(frame);
 }
 function frame(time){
   handle=0;
   if(document.hidden)return;
   const dt=last?Math.min(time-last,100):0;
   if(visible && (playing||rotating)){
     if(last&&dt<32){request();return}
     last=time;
     if(rotating)s.yaw+=dt*.00058;
     if(playing){
       seek(Math.min(finish,elapsed+dt));
       if(elapsed===finish){playing=false;controls()}
     }
   }
   if(model){
     ctx.setTransform(canvas.width/960,0,0,canvas.height/560,0,0);
     marks=window.tagged59(ctx,s);
   }
   if(visible&&(playing||rotating))request();
 }
 // Each download is a self-contained base R example for the selected tag and cutoff.
 function sampleCode(){
   const rows=table.map((row,i)=>{
     const content=i?row.join(', '):['capture / control',...row.slice(1)].join(', ');
     return '  '+(i?tag+(i+1):tag)+' = c('+content+')';
   }).join(',\n');
   return [
     '# MIPSA | Hongrui Liu | Simulated data',
     '# One gene. Each row is a different barcode.',
     '# Run 1 uses equal sequencing depth in this example.',
     'capture <- '+values[0], 'control <- '+values[1],
     'fc <- rbind(',rows,')','',
     '# Four technical replicates per barcode',
     'minimum <- '+minimum,
     'n <- apply(fc, 1, function(x) sum(x > 1))',
     'keep <- n >= minimum',
     'best <- if (any(keep)) max(n[keep]) else NA_integer_',
     'print(data.frame(fc, above_one = n, keep))',
     'print(c(supporting = sum(keep), total = nrow(fc),',
     '        most_replicates = best))',''
   ].join('\n');
 }
 function analysis(){
   const supports=table.map(row=>row.filter(n=>n>1).length);
   const retained=supports.filter(n=>n>=minimum);
   $('.ratio59').textContent=values[0]+' ÷ '+values[1]+' = '+locale.format(table[0][0])+'×';
   $('.rep59').replaceChildren(...supports.map((n,i)=>{
     const item=document.createElement('span'),label=document.createElement('b');
     label.textContent=i?tag+(i+1):tag;
     item.append(label,String(n));item.classList.toggle('kept59',n>=minimum);
     return item;
   }));
   const best=$('.summary59 > div:last-child bdi');
   $('.summary59 bdi').textContent=retained.length+' / '+table.length;
   best.textContent=retained.length?Math.max(...retained)+' / 4':'—';
   if(!retained.length)best.setAttribute('aria-label',best.dataset.empty);
   else best.removeAttribute('aria-label');
   $('.foldHead59 bdi').textContent=tag+' · '+supports[0]+' / 4';
   all('.folds59 span').forEach((e,i)=>{
     e.textContent=locale.format(table[0][i])+'×';
     e.classList.toggle('up59',table[0][i]>1);
   });
   cuts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===minimum)));
   const code=sampleCode();
   $('.snippet59 code').textContent=code;
   const file=$('.snippet59 a');
   file.href='data:text/plain;charset=utf-8,'+encodeURIComponent(code);
   file.download='MIPSA-'+tag+'-'+minimum+'.R';
 }
 function choose(button,source){
   stop();
   s.index=Number(button.dataset.i);tag=button.dataset.tag;
   const point=points.find(p=>p.dataset.point===tag);
   values=[Number(point.dataset.capture),Number(point.dataset.control)];
   const [other,...companions]=JSON.parse(button.dataset.extra);
   table=[[values[0]/values[1],...other],...companions];
   for(const b of [...buttons,...points])b.setAttribute('aria-pressed',String(b===button||b===point));
   fig.style.setProperty('--selected',button.style.getPropertyValue('--tint'));
   const receipt=$('.receipt59');
   receipt.querySelector('output').textContent=button.dataset.value;
   const bars=()=>button.querySelector('svg').cloneNode(true);
   receipt.firstElementChild.replaceChildren(bars());
   const scan=bars();
   scan.setAttribute('preserveAspectRatio','none');
   $('.scanner59 div').replaceChildren(scan);
   $('.mp30Guide').style.cssText='width:'+values[1]+'%;height:'+values[0]+'%';
   $('.mp30Interpret').textContent=button.dataset.reading;

   all('.mp30Bars b').forEach((bar,i)=>{
     bar.style.width=values[i]+'%';
     all('.mp30Bars strong')[i].textContent=values[i];
   });
   for(const f of all('[data-fold]'))f.classList.toggle('isChosen',Number(f.dataset.fold)===s.index);
   for(const wire of all('[data-wire]'))wire.classList.toggle('isChosen',wire.dataset.wire===tag);
   analysis();
   if(source==='point')jump(1);
   else if(source==='init'||reduced.matches)jump(source==='init'?0:stage);
   else{seek(0);play()}
   // On short screens the selected protein and the readout may be a screen apart.
   if(source==='tag'){
     const panel=$('.right59'),rect=panel.getBoundingClientRect();
     if(rect.bottom>innerHeight-10&&rect.top>155){
       // The last frame is taller than the first on phones. Leave room for it.
       const y=innerWidth<=850 ? rect.top-128 : Math.min(rect.top-106,rect.bottom-innerHeight+16);
       window.scrollBy({top:y,behavior:reduced.matches?'instant':'smooth'});
     }
   }
 }
 cuts.forEach((el,i)=>el.addEventListener('click',()=>{stop();minimum=i+1;analysis()}));
 steps.forEach((el,i)=>el.addEventListener('click',()=>jump(i)));
 buttons.forEach(el=>el.addEventListener('click',()=>choose(el,'tag')));
 points.forEach(el=>{
   el.disabled=false;el.addEventListener('click',()=>choose(buttons.find(b=>b.dataset.tag===el.dataset.point),'point'));
 });
 start.addEventListener('click',play);
 spin.addEventListener('click',()=>{rotating=!rotating;last=0;controls();request()});
 $('.snippet59').addEventListener('toggle',e=>{if(e.currentTarget.open)stop()});
 const dirs=[[-.3,0],[0,.16],[0,-.16],[.3,0]];
 const clamp=pitch=>Math.max(-.36,Math.min(.46,pitch));
 function turn(dir){
   rotating=false;s.hover=-1;
   if(dir<0){s.yaw=0;s.pitch=0}
   else{s.yaw+=dirs[dir][0];s.pitch=clamp(s.pitch+dirs[dir][1])}
   controls();request();
 }
 $('.reset59').addEventListener('click',()=>turn(-1));
 all('.turn59').forEach((b,i)=>b.addEventListener('click',()=>turn(i)));
 canvas.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   const k=e.key.toLowerCase(),dir=['arrowleft','arrowup','arrowdown','arrowright'].indexOf(k);
   if(dir!==-1)turn(dir);
   else if(k==='home')turn(-1);
   else if(/^[123]$/.test(k))buttons[Number(k)-1].click();
   else if(/^[abc]$/.test(k))buttons.find(b=>b.dataset.tag===k.toUpperCase()).click();
   else if(k===' ')spin.click();else return;
   e.preventDefault();
 });
 function hit(e){
   const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)*960/box.width,y=(e.clientY-box.top)*560/box.height;
   return marks.findIndex(p=>Math.hypot(x-p.x,y-p.y)<59||Math.hypot(x-p.cx,y-p.cy)<p.r*1.14||
      (Math.abs(x-p.cx)<84&&y>=325&&y<539));
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,hit:hit(e),moved:false,yaw:s.yaw,pitch:s.pitch};
   canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
   if(!drag){
     if(e.pointerType==='touch')return;
     const index=hit(e);if(index===s.hover)return;
     s.hover=index;canvas.style.cursor=index===-1?'grab':'pointer';request();return;
   }
   if(drag.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(x,y)<5)return;
   s.hover=-1;drag.moved=true;canvas.style.cursor='grabbing';
   if(rotating){rotating=false;controls()}
   s.yaw=drag.yaw+5*x/canvas.clientWidth;s.pitch=clamp(drag.pitch-y*2/canvas.clientWidth);request();
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const old=drag;drag=null;canvas.style.cursor='grab';
   if(evt==='pointerup'&&!old.moved&&old.hit!==-1)buttons[old.hit].click();
 });
 canvas.addEventListener('pointerleave',()=>{if(!drag){s.hover=-1;request()}});
 function fit(){
   if(!model)return;
   const n=Math.min(140,Math.max(80,Math.ceil(canvas.clientWidth*(devicePixelRatio||1)/12)));
   if(canvas.width!==n*12){canvas.width=n*12;canvas.height=n*7}
   request();
 }
 if(model){
   try{marks=window.tagged59(ctx,s)}catch{model=false}
 }
 if(model){
   canvas.hidden=false;$('.mp30Scene').setAttribute('hidden','');$('.toolbar59').hidden=false;
   if(window.ResizeObserver)new ResizeObserver(fit).observe(canvas);
 }else{
   $('.mp30Prompt').textContent=$('.mp30Prompt').dataset.simple;
   all('[data-fold]').forEach((el,i)=>el.addEventListener('click',()=>buttons[i].click()));
   buttons.forEach(el=>el.style.order='');
 }
 if(window.IntersectionObserver)new IntersectionObserver(entries=>{
   visible=entries[entries.length-1].isIntersecting;
   if(!visible)stop();else request();
 }).observe(fig);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else request()});
 reduced.addEventListener('change',stop);
 $('.mp30Key').hidden=$('.mp30Table').hidden=true;
 for(const el of [nav,...panes,...all('.mp30Tags,.mp30Prompt,.mp30Guide,.mp30Summary,.mp30Readings,.ratio59,.equal59,.snippet59,.receipt59')])el.hidden=false;
 fig.classList.add('mp30Ready');
 choose(buttons[0],'init');fit();
})();
