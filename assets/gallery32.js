(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const once=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return
   once.unobserve(target)
   if(reduced.matches)return
   if(target.matches('.match32'))play()
   else{target.classList.add('seen32');setTimeout(()=>target.classList.remove('seen32'),2100)}
 }),{threshold:.18})
 document.querySelectorAll('.ill32').forEach(el=>once.observe(el))
 const court=document.querySelector('.match32')
 if(!court)return
 const get=s=>court.querySelector(s),btn=get('button'),marks=court.querySelectorAll('.marks32 circle')
 const pts=[[34,167],[371,84],[446,66],[113,142],[34,161],[361,169],[446,172],[105,81],[34,62]]
 const mix=(a,b,t)=>a+(b-a)*Math.min(1,Math.max(0,t))
 let frame
 function play(){
   once.unobserve(court);cancelAnimationFrame(frame)
   const start=performance.now()
   function tick(now){
     const t=Math.max(0,Math.min(4,(now-start)/1060)),i=Math.min(3,Math.floor(t)),u=t-i
     const j=2*i+(u>=.8?1:0),v=u<.8?u/.8:(u-.8)/.2
     const [x,y]=pts[j].map((a,k)=>mix(a,pts[j+1][k],v))
     const h=u<.8?Math.sin(Math.PI*v)*17:Math.sin(Math.PI*v)*4
     get('.ball32').setAttribute('transform','translate('+x+' '+(y-h)+') rotate('+t*360+') scale('+(1+h/62)+')')
     get('.shadow32').setAttribute('transform','translate('+(x-35)+' '+(y-167)+')')
     get('.left32').setAttribute('y',(t<2?mix(167,161,t/2):mix(161,62,(t-2)/2))-19)
     get('.right32').setAttribute('y',mix(66,172,(t-1)/2)-19)
     marks.forEach((m,k)=>{const age=t-k-.8;m.style.opacity=age<0?0:1;m.setAttribute('r',6+12*Math.max(0,1-Math.abs(age-.1)*10))})
     if(t<4)frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
 }
 btn.hidden=false;btn.addEventListener('click',play);once.observe(court)
})()
