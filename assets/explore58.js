/* The canvas and the linked readouts share one selection. All input values are fictional. */
(()=>{
 'use strict';
 const root=document.getElementById('interactome');
 if(!root||!root.classList.contains('ready57'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const siblings=[];
 function attach(box,draw){
   if(typeof draw!=='function')return;
   const ms=box.dataset.kind==='ms', fig=box.closest('figure'), row=fig.closest('.pair57');
   const find=s=>row.querySelector(s),list=s=>[...row.querySelectorAll(s)];
   const screen=find('canvas'), ctx=screen.getContext('2d',{alpha:false});
   if(!ctx)return;
   const modes=find('.modes58'), movie=find('.player57'),video=find('video');
   const pick=list('.pick58'), read=find('.selection58'), buttons=list('.modes58 button');
   const go=find('.go58'),goIcon=go.querySelector('path'), word=box.dataset;
   const profiles=ms?draw.ions:null, peakTimes=ms?profiles.map(p=>p[1]/12):null;
   const s={yaw:0,pitch:0,phase:ms?peakTimes[0]:0,index:0,hover:-1,stage:0};
   let points=[],drag=null,visible=false,active=false,playing=false,handle=0,last=0;
   let trace,moveTrace,update;
   if(ms){
     const slider=find('.track58 input'), panel=find('.follow58'), readings=list('.runs57 b');
     const meanText=find('.answer57'),template=meanText.textContent;
     const beam=find('.beam58'),pulse=find('.track58 circle'),clock=find('.ticks58 bdi:nth-child(2)');
     const extra=[[80,null,88],[50,null,52],[69,null,72],[41,null,43]];
     const unit=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:2});
     panel.hidden=false;
     moveTrace=()=>{
       const minute=s.phase*12,x=480*s.phase;
       beam.setAttribute('x1',x);beam.setAttribute('x2',x);
       pulse.setAttribute('cx',x);pulse.setAttribute('cy',trace(minute));
       slider.value=minute;
       const label=unit.format(minute)+' min';
       slider.setAttribute('aria-valuetext',label);clock.textContent=word.time+' · '+label;
     };
     update=()=>{
       const [mass,at,area,sd]=profiles[s.index];
       const run=[area,...extra[s.index]];
       const mean=run.reduce((a,b)=>a+b,0)/3;
       const caption=word.title+' '+'ABCD'[s.index];
       panel.firstElementChild.textContent=caption;
       panel.lastElementChild.textContent=word.area;
       readings.forEach((b,i)=>b.textContent=run[i]??'–');
       meanText.textContent=template.replace('80',String(mean));
       find('#zero57').dispatchEvent(new Event('change'));
       const numbers=list('.numbers58 bdi');
       numbers[0].textContent='m/z '+mass+' · '+unit.format(at)+' min';
       numbers[1].textContent=word.first+' · '+word.area+' '+unit.format(area);
       read.textContent=caption+' · m/z '+mass;
       // Use the same Gaussian profile and scale on every trace. The shaded
       // area, in signal x minutes, equals the first measurement to rounding.
       trace=minute=>70-1.49*area/(Math.sqrt(2*Math.PI)*sd)*Math.exp(-.5*((minute-at)/sd)**2);
       const d=Array.from({length:241},(_,i)=>(i?'L':'M')+i*2+' '+trace(i/20).toFixed(2)).join('');
       find('.curve58').setAttribute('d',d);find('.area58').setAttribute('d',d+' L480 70H0Z');
       moveTrace();
     };
     slider.addEventListener('input',()=>{
       stop();s.phase=Number(slider.value)/12;s.stage=1;invalidate();
     });
   }else{
     const rows=list('.protein57');
     update=()=>{
       read.textContent=word.title+' '+'ABC'[s.index];
       if(rows[s.index].getAttribute('aria-pressed')!=='true')rows[s.index].click();
     };
     rows.forEach((button,i)=>button.addEventListener('click',()=>{
       if(s.index!==i){select(i,false)}
     }));
   }
   function render(){
     ctx.setTransform(screen.width/960,0,0,screen.height/600,0,0);
     points=draw(ctx,s);
     if(ms)moveTrace();
   }
   function fit(){
     if(!active)return;
     const w=screen.getBoundingClientRect().width;
     if(!w)return;
     const n=limit(Math.round(w*Math.max(1.45,window.devicePixelRatio||1)/8),120,210);
     if(screen.width!==n*8){screen.width=n*8;screen.height=n*5;}
     invalidate();
   }
   function invalidate(){
     if(!handle&&active&&!document.hidden)handle=requestAnimationFrame(frame);
   }
   function frame(time){
     handle=0;
     if(!active||document.hidden)return;
     if(playing&&visible){
       if(last&&time-last<30){invalidate();return}
       const elapsed=last?Math.min(time-last,80):0;last=time;
       if(ms){
         s.phase=Math.min(1,s.phase+elapsed/4700);
         if(s.phase>=1){s.stage=2;stop()}
       }else{
         s.phase=(s.phase+elapsed/8600)%1;
         s.yaw+=elapsed*.00031;
       }
     }
     render();
     if(playing&&visible)invalidate();
   }
   function setPlay(value){
     playing=value;last=0;
     const label=value?go.dataset.pause:go.dataset.run;
     go.title=label;go.setAttribute('aria-label',label);
     go.setAttribute('aria-pressed',String(value));
     goIcon.setAttribute('d',value?'M8 5v14M16 5v14':'M7 4l12 8-12 8z');
   }
   function stop(){if(playing)setPlay(false)}
   function play(restart){
     siblings.forEach(other=>other.stop());
     for(const v of root.querySelectorAll('video'))v.pause();
     if(ms){if(restart||s.phase>=.999)s.phase=0;s.stage=1;}
     setPlay(true);invalidate();
   }
   function select(i,fromView){
     stop();s.index=i;
     if(ms){s.phase=peakTimes[i];s.stage=1;}
     pick.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
     update();
     if(ms&&fromView&&!reduced.matches)play(true);
     if(!ms&&fromView&&!reduced.matches&&row.querySelector('.heat57').animate){
       list('.protein57')[i].animate([{opacity:.55},{opacity:1}],{duration:240});
     }
     invalidate();
   }
   // Keep the trace within reach of the scene on narrow screens.
   const wide=matchMedia('(min-width:826px)');
   function placeTrace(){
     if(!ms)return;
     const graph=find('.trace58'),caption=find('.aboutTrace58');
     if(active && wide.matches){
       find('.follow58').before(graph,caption);
     }else{
       find('.object58').append(graph);
       find('.signal58').after(caption);
     }
   }
   if(ms)wide.addEventListener('change',placeTrace);
   function mode(is3d){
     active=is3d;
     buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===Number(!active))));
     if(active)video.pause();else stop();
     box.hidden=!active;movie.hidden=active;
     placeTrace();if(active)fit();
   }
   function turn(dx,dy){
     stop();s.yaw+=dx;s.pitch=limit(s.pitch+dy,-.36,.46);s.hover=-1;invalidate();
   }
   function reset(){
     stop();s.yaw=0;s.pitch=0;s.hover=-1;s.phase=ms?peakTimes[s.index]:0;s.stage=0;invalidate();
   }
   const dirs=[[-.27,0],[0,.13],[0,-.13],[.27,0]];
   const arrows=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'];
   screen.addEventListener('keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return;
     const key=e.key,dir=arrows.indexOf(key),k='abcd'.indexOf(key.toLowerCase());
     if(dir>=0)turn(...dirs[dir]);
     else if(key==='Home')reset();
     else if(k>=0&&k<pick.length)select(k,true);
     else if(key===' ')go.click();else return;
     e.preventDefault();
   });
   buttons.forEach((b,i)=>b.addEventListener('click',()=>mode(i===0)));
   pick.forEach((el,i)=>el.addEventListener('click',()=>select(i,true)));
   find('.reset58').addEventListener('click',reset);
   list('.turn58').forEach((el,i)=>el.addEventListener('click',()=>turn(...dirs[i])));
   go.addEventListener('click',()=>playing?stop():play(ms&&s.stage===0));
   function hit(e){
     const r=screen.getBoundingClientRect();
     const x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*600/r.height;
     let best=Infinity,id=-1;
     const test=(i,a,b,max)=>{
       const d=Math.hypot(a-x,b-y);
       if(d<=max&&d<best){best=d;id=i;}
     };
     // Labels are always separated, even if two proteins overlap in projection.
     points.forEach((p,i)=>test(i,p.x,p.y,Math.max(39,Math.min(55,19*960/r.width))));
     if(id!==-1)return id;
     points.forEach((p,i)=>test(i,p.cx,p.cy,ms?35:p.r*1.15));
     if(id===-1&&ms){
       points.forEach((p,i)=>{
         const [,at,,sigma]=profiles[i];
         p.curve.forEach((q,j)=>{
           if(Math.abs(j*12/(p.curve.length-1)-at)<sigma*1.9)test(i,q.x,q.y,27);
         });
       });
     }
     return id;
   }
   screen.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch,hit:hit(e),moved:false};
     screen.setPointerCapture(e.pointerId);
   });
   screen.addEventListener('pointermove',e=>{
     if(!drag){
       if(e.pointerType==='touch'||!e.isPrimary)return;
       const i=hit(e);if(s.hover===i)return;
       s.hover=i;screen.style.cursor=i<0?'grab':'pointer';invalidate();return;
     }
     if(e.pointerId!==drag.id)return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!drag.moved&&Math.hypot(dx,dy)<5)return;
     drag.moved=true;stop();screen.style.cursor='grabbing';
     const w=screen.clientWidth;
     s.yaw=drag.yaw+dx/w*4.9;
     s.pitch=limit(drag.pitch-dy/w*1.85,-.36,.46);
     s.hover=-1;invalidate();
   });
   function release(e){
     if(!drag||drag.id!==e.pointerId)return;
     const press=drag;drag=null;screen.style.cursor='grab';
     if(e.type==='pointerup'&&!press.moved&&press.hit!==-1)select(press.hit,true);
   }
   for(const evt of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(evt,release);
   screen.addEventListener('pointerleave',()=>{if(!drag&&s.hover!==-1){s.hover=-1;screen.style.cursor='grab';invalidate()}});
   if(window.ResizeObserver)new ResizeObserver(fit).observe(screen);
   if(window.IntersectionObserver){
     new IntersectionObserver(entries=>{
       visible=entries[entries.length-1].isIntersecting;
       if(!visible)stop();else invalidate();
     }).observe(box);
   }else visible=true;
   document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else invalidate()});
   reduced.addEventListener('change',stop);
   video.addEventListener('play',()=>siblings.forEach(obj=>obj.stop()));
   // Do a real render before replacing the movie controls.
   update();render();modes.hidden=false;mode(true);setPlay(false);
   siblings.push({stop});
 }
 for(const box of root.querySelectorAll('.model58')){
   try{attach(box,box.dataset.kind==='ms'?window.spectrum58:window.strand58)}
   catch(e){console.error('3D view',e)}
 }
})();
