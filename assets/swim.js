// Project a segmented spine and fluke plane onto the original illustration.
// Coordinates use a 560-unit anatomical frame. The head leads a slow glide,
// while the tail stock flexes vertically and the flukes pitch with a lag.
(()=>{
 const photo=document.querySelector('#repair img[src*="bowhead"]');
 if(!photo)return;
 const diagram=document.querySelector('#repair .repair16'),button=diagram.querySelector('button');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)return;
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',photo.alt);
 const sin=Math.sin,cos=Math.cos;
 function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function draw(t){
   const width=Math.min(1344,Math.ceil(canvas.clientWidth*devicePixelRatio));
   if(!width)return;
   if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*2/3)}
   const k=width/560;
   ctx.setTransform(k,0,0,k,0,0);ctx.fillStyle='#eeede9';ctx.fillRect(0,0,561,375);
   // Integrate joint rotations along the backbone to preserve segment length.
   // The two lobes lie at different depths. Rolling the fluke plane changes
   // their projected span, independently of the upstroke and downstroke.
   const roll=.10*sin(t-.6),span=sin(.64+roll)/sin(.64);
   let X=22+5*cos(t/2),Y=193+6*sin(t-.8);
   const scale=.915,step=2;
   for(let x=0;x<560;x+=step){
     const stock=smooth((x-265)/211),blade=smooth((x-465)/40);
     const angle=.023*sin(t-.35)+stock*.39*sin(t-.48*stock)-blade*.48*sin(t-1.14);
     const dx=scale*cos(angle),dy=scale*sin(angle);
     const height=scale*(1+blade*(span-1));
     // Keep the paper continuous across joints by projecting each vertical
     // section at its own depth and overlapping by one device pixel.
     ctx.setTransform(dx*k,dy*k,0,height*k,X*k,(Y-195*height)*k);
     ctx.drawImage(photo,x*photo.naturalWidth/560,0,step*photo.naturalWidth/560,photo.naturalHeight,0,0,step+1.2/k,560*2/3);
     X+=step*dx;Y+=step*dy;
   }
 }
 let visible=false,ready=false,frame=0,last=0,time=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function tick(now){
   if(!last||now-last>=32){if(last)time+=Math.min(80,now-last);draw(time*.00118);last=now}
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);last=0;
   button.title=paused?button.dataset.play:button.dataset.pause;
   button.setAttribute('aria-label',button.title);
   const local=document.querySelector('.swimToggle');if(local)local.textContent=button.title;
   button.classList.toggle('stopped',paused);
   diagram.classList.toggle('moving',!paused||time>0);
   diagram.classList.toggle('frozen',paused||!visible||document.hidden);
   if(ready&&visible&&!document.hidden&&!paused)frame=requestAnimationFrame(tick);
 }
 // The same localized control pauses the illustration and the repair diagram.
 window.addEventListener('DOMContentLoaded',()=>{
   const nearby=document.createElement('button');nearby.type='button';nearby.className='swimToggle';photo.nextElementSibling.append(nearby);
   button.onclick=nearby.onclick=()=>{paused=!paused;sync()};
   reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
   document.addEventListener('visibilitychange',sync);
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(photo.closest('figure'));
   function start(){
     if(ready||!photo.naturalWidth)return;
     ready=true;photo.replaceWith(canvas);draw(0);
     new ResizeObserver(()=>draw(time*.00118)).observe(canvas);sync();
   }
   photo.addEventListener('load',start,{once:true});if(photo.complete)start();
   sync();
 });
})();
