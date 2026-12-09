// Conceptual motion for publication illustrations. Only the FMN reference
// uses deposited geometry. Neither timing nor particle counts are measurements.
(()=>{
const base=document.currentScript.src,reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {sin:S,cos:C,PI}=Math,T=2*PI,A='#63ead8',B='#ffbd65',V='#ac99ff',I='#69c8ff',F='#efffff'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
const mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
let fold
async function install(img,k){
 const host=img.parentElement,root=host.closest('#papers,#projects')||host
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 if(!g)return
 if(k==='fold-to-fluorescence'){
  fold=await fetch(new URL('fold28.json',base)).then(r=>r.json())
  fold.radius=Math.max(...fold.rings.map(p=>Math.hypot(...p.slice(0,3))))
 }
 cv.className='molecular39';cv.setAttribute('aria-hidden','true')
 let t=0,id=0,last=0,visible=false,seed=57
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const cloud=seq(215,()=>[rnd()*T,Math.sqrt(rnd()),rnd()*T,rnd(),rnd()])
 function grad(p,...cs){cs.forEach((c,i)=>p.addColorStop(i/(cs.length-1),c));return p}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()}
 function halo(x,y,r,c){dot(x,y,r,grad(g.createRadialGradient(x,y,0,x,y,r),c,c.slice(0,7)+'00'))}
 function line(ps,c,w){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 const sprites=new Map()
 function ball(x,y,r,c){
  if(!sprites.has(c)){
   let a=document.createElement('canvas');a.width=a.height=80
   let h=a.getContext('2d');h.fillStyle=grad(h.createRadialGradient(28,22,1,40,40,39),F,c,c,'#193252','#071930',c)
   h.beginPath();h.arc(40,40,39,0,T);h.fill();h.fillStyle=F;h.beginPath();h.ellipse(27,20,6,3,-.5,0,T);h.fill();sprites.set(c,a)
  }
  g.drawImage(sprites.get(c),x-r,y-r,2*r,2*r)
 }
 function strand(x,y,r,c,p){
  let pts=seq(48,u=>{let a=T*u;return [x+r*(.66*C(a+p)+.34*S(3*a+.6*S(t+p))),y+r*(.68*S(2*a+p)+.29*C(5*a+t*.35)),C(a+t*.34+p)]})
  pts.slice(1).map((b,i)=>[pts[i],b]).sort((a,b)=>a[0][2]-b[0][2]).forEach(([a,b])=>{
   let w=r*(.19+.07*a[2]);line([a,b],c,w);line([a,b],'rgba(4,19,41,'+(.31-.31*a[2])+')',w);line([a,b].map(([x,y])=>[x,y-w*.22]),F+'87',w*.22)
  })
 }
 function drop(x,y,r,c,p=0){
  halo(x,y,r*1.6,c+'45')
  dot(x,y,r,grad(g.createRadialGradient(x-r*.22,y-r*.34,0,x,y,r),c+'5a','#0c234988','#071831b8',c+'58'))
  for(let [a,d,b,z,v] of cloud){
   let q=a+t*(.07+.09*v)+p,rad=d*.96+.025*S(b+t),X=x+r*rad*C(q),Y=y+r*rad*S(q)
   if(z>.94)ball(X,Y,r*(.022+.025*v),v>.8?B:c)
   else dot(X,Y,.25+.45*v,z>.4?F+'81':c+'69')
  }
  for(let [a,l,d,w,col] of [[0,T,1,.5,c+'99'],[3.48,1.27,.975,.94,F+'cd'],[3.88,.47,.89,1.3,F+'69'],[.27,1,.95,.81,c]])line(seq(90,u=>[x+r*d*C(a+l*u),y+r*d*S(a+l*u)]),col,w)
  halo(x-r*.55,y-r*.82,r*.35,F+'70')
 }
 function polymer(x,y,w){
  let p=seq(17,u=>[x+w*u,y+10*S(7*u+t*.65)+3*S(12*u-t*.4)])
  line(p,B,1.5);p.forEach(([x,y],i)=>{ball(x,y,2.6,B);ball(x+1,y-4,1.2,B)})
  return p
 }
 function reference(){
  // Project the original ribbon cross sections and FMN bonds together.
  let a=t*.32+.6,b=.28*S(t*.25),s=57/fold.radius
  function proj([x,y,z]){let u=x*C(a)+z*S(a),v=z*C(a)-x*S(a);return [100+s*u,61+s*(y*C(b)-v*S(b)),v*C(b)+y*S(b)]}
  let parts=[],prev
  for(let r of fold.rings){
   let p=proj(r),q=proj(r.slice(0,3).map((v,j)=>v+r[j+3])),w=Math.max(1.1,2.55*Math.hypot(q[0]-p[0],q[1]-p[1]))
   if(prev)parts.push([p[2],prev,p,w,({H:A,S:I,L:'#abc6d8'})[r[9]]])
   prev=p
  }
  const f=fold.fmn.map(proj)
  for(let [i,j] of fold.bonds)parts.push([f[i][2],f[i],f[j],1.18,B])
  halo(100,61,64,'#46b6ac44')
  for(let [z,a,b,w,c] of parts.sort((a,b)=>a[0]-b[0])){
   line([a,b],c,w+.45);line([a,b],'rgba(3,21,40,'+Math.max(0,.28-z*.018)+')',w)
   line([a,b].map(([x,y])=>[x,y-w*.26]),F+'80',w*.16)
   if(c===B)ball(a[0],a[1],1.45,B)
  }
 }
 function draw(){
  let w=cv.width,h=cv.height,s=Math.min(w/200,h/122)
  g.setTransform(s,0,0,s,w/2-100*s,h/2-61*s);g.lineCap=g.lineJoin='round'
  g.fillStyle=grad(g.createLinearGradient(0,0,198,122),'#174259','#071a30','#172440');g.fillRect(-250,-200,700,550)
  for(let [a,d,b,z,v] of cloud)dot(d*245-25,a*23-11,.15+.52*v,I+'50')
  let u=(1-C(t*T/10))/2
  if(k==='fold-to-fluorescence')reference()
  if(k==='paper0'||k==='paper3'){
   let c=k==='paper3'?V:A;drop(100,61,44,c)
   for(let i=0;i<12;i++){
    let a=i*2.4+.1*t,d=i%3?21+9*S(i+t*.5):34+30*S(i+t*.55),x=100+d*C(a),y=61+.84*d*S(a)
    strand(x,y,6+3*S(i)**2,i%2?I:A,i+.25*t)
   }
   if(k==='paper0'){drop(168,27,12,I);polymer(18,63,163)}
   else polymer(72,61,56)
  }
  if(k==='paper2'){
   let p=polymer(14,61,172)
   for(let [j,v,c] of [[4,-1,A],[12,1,V]]){
    let [x,y]=p[j],d=16+12*(1-smooth((u-.12)/.65))
    strand(x,y+v*d,18,c,j+t*.17)
    if(d<23)halo(x,y,14,B+'66')
   }
  }
  if(k==='paper4'){
   const on=smooth((u-.14)*4),gather=smooth((u-.27)*1.6)
   drop(142,62,31,A);g.globalAlpha=on;g.fillStyle=grad(g.createLinearGradient(76,0,141,81),I+'00',I+'a8');g.fill(new Path2D('M64 0H101L169 73L119 92Z'));halo(137,47,34,I+'bf');g.globalAlpha=1
   cloud.slice(0,36).forEach(([a,d,b,z],i)=>ball(mix(12+83*d,142+22*d*C(a),gather)+2*S(t+b),mix(16+89*z,62+22*d*S(a),gather)+2*C(t+a),2.3+z,I))
  }
  if(k==='paper5'){
   // Co-recruitment into the same compartment is the visual readout.
   drop(113,61,43,A)
   strand(111,59,17,A,t*.14)
   for(let i=0;i<12;i++){
    let a=i*2.4+t*.14,r=mix(84+8*S(i),21+9*S(i),smooth((u-.025*i)*1.5))
    let x=113+r*C(a),y=61+.76*r*S(a)
    strand(x,y,7,V,i+.18*t)
   }
  }
  if(k==='ensemble-sketch'){
   for(let i=0;i<42;i++)line(seq(91,x=>[10+x*180,61+S(PI*x)*(28*S(8*x+i*.13+.6*S(t*.55+i)) +15*C(18*x-i*.11+t*.36)+6*S(31*x+t*.7+i))]),(i<21?I:A)+(i%10?'55':'ef'),i%10?.45:1.5)
  }
 }
 function tick(now){if(now-last>=32){t+=last?Math.min(.09,(now-last)/1000):0;last=now;draw()}id=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(id);last=0;if(visible&&!document.hidden&&!reduce.matches&&!root.classList.contains('still33'))id=requestAnimationFrame(tick)}
 cv.width=640;cv.height=390;draw();host.append(cv);host.classList.add('live39')
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host)
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync)
}
for(let img of document.querySelectorAll('.lens38 img')){
 let k=img.src.match(/atlas38-(paper[02345]|ensemble-sketch|fold-to-fluorescence)\.webp/)?.[1]
 if(k)install(img,k).catch(()=>{}) // Keep the static illustration on unsupported devices.
}
})()
