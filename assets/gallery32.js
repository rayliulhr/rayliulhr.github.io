(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const labels=document.currentScript.dataset
 function toggle(host,initial,change){
   const b=document.createElement('button');b.type='button';b.className='toggle33'
   let stopped=initial
   const paint=()=>{b.textContent=stopped?labels.start:labels.stop}
   b.onclick=()=>{stopped=!stopped;paint();change(stopped)}
   host.append(b);paint()
   return v=>{stopped=v;paint()}
 }
 // Keep the selected report, paper and award fixed while their artwork moves.
 const view=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('seen32',e.isIntersecting)))
 for(const root of document.querySelectorAll('#papers,#projects,.vp29 .vpCard')){
   const host=root.querySelector('.artNote32,.vpOptions')
   if(!host)continue
   const set=toggle(root.matches('.vpCard')?root:host,false,v=>root.classList.toggle('still33',v))
   reduced.addEventListener('change',()=>{set(false);root.classList.remove('still33')})
 }
 document.querySelectorAll('.ill32,.vpCard,.coin31,.paper31').forEach(el=>view.observe(el))
 const court=document.querySelector('.match32')
 if(!court)return
 const get=s=>court.querySelector(s),btn=get('button'),marks=court.querySelectorAll('.marks32 circle')
 const pts=[[34,167],[371,84],[446,66],[113,142],[34,161],[361,169],[446,172],[105,81],[34,62]]
 const mix=(a,b,t)=>a+(b-a)*Math.min(1,Math.max(0,t))
 let frame=0,last=null,elapsed=0,visible=false,paused=reduced.matches,single=false
 function draw(t){
     const i=Math.min(3,Math.floor(t)),u=t-i
     const j=2*i+(u>=.8?1:0),v=u<.8?u/.8:(u-.8)/.2
     const [x,y]=pts[j].map((a,k)=>mix(a,pts[j+1][k],v))
     const h=u<.8?Math.sin(Math.PI*v)*17:Math.sin(Math.PI*v)*4
     get('.ball32').setAttribute('transform','translate('+x+' '+(y-h)+') rotate('+t*360+') scale('+(1+h/62)+')')
     get('.shadow32').setAttribute('transform','translate('+(x-35)+' '+(y-167)+')')
     get('.left32').setAttribute('y',(t<2?mix(167,161,t/2):mix(161,62,(t-2)/2))-19)
     get('.right32').setAttribute('y',mix(66,172,(t-1)/2)-19)
     marks.forEach((m,k)=>{const age=t-k-.8;m.style.opacity=age<0?0:1;m.setAttribute('r',6+12*Math.max(0,1-Math.abs(age-.1)*10))})
 }
 function tick(now){
   if(last!==null)elapsed+=Math.min(100,now-last)
   last=now
   if(single&&elapsed>=4240){draw(4);paused=true;single=false;label(true);sync();return}
   elapsed%=6100
   draw(Math.min(4,elapsed/1060))
   // Return the ball to the server during the break between points.
   if(elapsed>4940){
     const u=Math.min(1,(elapsed-4940)/970),y=mix(62,167,u*u*(3-2*u))
     get('.ball32').setAttribute('transform','translate(34 '+y+')')
     get('.shadow32').setAttribute('transform','translate(-1 '+(y-167)+')')
     get('.left32').setAttribute('y',y-19)
     get('.right32').setAttribute('y',mix(172,66,u)-19)
     marks.forEach(m=>m.style.opacity=1-u)
   }
   frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame);last=null
   if(visible&&!document.hidden&&!paused)frame=requestAnimationFrame(tick)
 }
 const label=toggle(btn.parentElement,paused,v=>{paused=v;single=false;sync()})
 btn.hidden=false
 btn.onclick=()=>{elapsed=0;paused=false;single=reduced.matches;label(false);sync()}
 reduced.addEventListener('change',()=>{paused=reduced.matches;single=false;label(paused);sync()})
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(court)
})()
