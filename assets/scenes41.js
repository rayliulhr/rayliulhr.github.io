// Conceptual illustrations. The final spread resets the thumbnail for a new
// pulse. It does not depict immediate dissolution after PAR disappears.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),{sin,cos,PI}=Math,T=2*PI
 const mix=(a,b,u)=>a+(b-a)*u,step=(x,a,b)=>{let u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 const ice='#65d5ff',mint='#64efd6',gold='#ffc470',rose='#ff8594',iris='#b09cff'
 function mount(host,neuron){
  const cv=neuron?host.querySelector('canvas'):document.createElement('canvas')
  if(!neuron){cv.width=800;cv.height=610;cv.className='fusLoop';cv.setAttribute('aria-hidden','true')}
  const g=cv.getContext('2d');if(!g)return
  let seed=941,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)),cloud=many(140,()=>[rand(),rand(),rand(),rand()])
  const grad=(p,...cs)=>{cs.forEach((c,i)=>p.addColorStop(i/(cs.length-1),c));return p}
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
  function glow(x,y,r,c){dot(x,y,r,grad(g.createRadialGradient(x,y,0,x,y,r),c,c.slice(0,7)+'00'))}
  function bead(x,y,r,c){dot(x,y,r,grad(g.createRadialGradient(x-r*.36,y-r*.42,0,x,y,r),'#ffffff',c,c,'#183050',c))}
  function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  function chain(x,y,r,a,t){
   g.save();g.translate(x,y);g.rotate(a);g.scale(r,r)
   const p=many(26,i=>[(i-13)*.93+3*sin(i*.73+t*.5),5*sin(i*.52+t)+2*cos(i*.96-t)])
   for(const [v,c] of [[p.slice(0,14),ice],[p.slice(13),rose]]){
    line(v,3.5,'#07182dbb');line(v,2.15,c);line(v.map(([x,y])=>[x,y-.44]),.53,'#ffffffa8')
   }
   bead(...p[16],3.1,iris);bead(...p[22],2.2,mint);g.restore()
  }
  // Small-scale illustration. Trace the two deposited domains independently.
  // Their placements and the changing flexible connections are schematic.
  const domains=neuron?[]:JSON.parse(document.querySelector('.pulse29')?.dataset.folds||'[]').map(({ca})=>{
    const m=[0,1,2].map(j=>ca.reduce((v,p)=>v+p[j],0)/ca.length)
    return ca.map(p=>p.map((v,j)=>v-m[j]))
  })
  function molecule(x,y,r,a,t){
    if(!domains.length)return chain(x,y,r,a,t)
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r)
    const segments=[],A=.7*t+a,C=cos(A),S=sin(A)
    function fold(k,x,y){
      return domains[k].map(([u,v,w])=>[x+.21*(C*u+S*w),y-.21*v,.21*(C*w-S*u)])
    }
    const rr=fold(0,4,-3),zn=fold(1,12,3)
    const tail=many(45,i=>{let u=i/44,b=u*11+.6*sin(t+u*5)
      return [-17+13*u+4*cos(b)+1.4*sin(2*b+t),5*sin(b)+3*cos(1.7*b+t*.3),4*cos(b+t*.4)]})
    function link(p,q,h){return many(18,i=>{let u=i/17,v=sin(Math.PI*u);return [mix(p[0],q[0],u)+2*v*sin(7*u+t),mix(p[1],q[1],u)+h*v, mix(p[2],q[2],u)+3*v*cos(6*u+t)]})}
    function path(p,c,w){for(let i=1;i<p.length;i++)segments.push([p[i-1],p[i],c,w])}
    path(tail,ice,1.65);path(link(tail.at(-1),rr[0],8),rose,1.12);path(rr,iris,.72)
    path(link(rr.at(-1),zn[0],-6),rose,1.12);path(zn,mint,.74);path(link(zn.at(-1),[16,-4+sin(t),0],5),rose,1.12)
    const opacity=g.globalAlpha
    segments.sort(([p],[q])=>p[2]-q[2])
    // Batch short strokes into depth slices to keep mobile frame cost low.
    const groups=new Map()
    for(let [p,q,c,w] of segments){
      const key=Math.round(p[2]/2)+c
      if(!groups.has(key))groups.set(key,{z:p[2],c,w,pts:[]})
      groups.get(key).pts.push([p,q])
    }
    for(let {z,c,w,pts} of groups.values()){
      g.globalAlpha=opacity*Math.min(1,.76+.045*z)
      g.beginPath();for(let [p,q] of pts){g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}
      g.strokeStyle='#071329';g.lineWidth=w+.5;g.stroke()
      g.strokeStyle=c;g.lineWidth=w;g.stroke()
      g.save();g.translate(-.12,-.19);g.beginPath()
      for(let [p,q] of pts){g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}
      g.strokeStyle='#efffffaa';g.lineWidth=w*.26;g.stroke();g.restore()
    }
    g.restore()
  }
  function assembly(t){
   for(let i=0;i<65;i++){
     const [x,y,r,v]=cloud[i]
     glow(x*400+5*sin(t*.27+i),y*305+6*cos(t*.32+i),3+15*r,v>.4?'#55baff29':'#987bef29')
   }
   const u=t%12,par=step(u,.6,2.4)*(1-step(u,4.1,6.4)),dense=step(u,1.4,4.9)*(1-step(u,9,11.85))
   g.globalAlpha=dense;glow(200,151,142,'#6abaff72')
   dot(200,151,102,grad(g.createRadialGradient(182,126,0,200,151,102),'#4396cc32','#193a6c66','#59d5ee36','#80dcff09'))
   g.globalAlpha=1
   const order=many(38,i=>i).sort((a,b)=>cloud[a][3]-cloud[b][3]);for(let i of order){
    const [a,b,z,v]=cloud[i],q=i*2.4,drift=t*.59+v*T
    const f=i%10===0?0:step(u,1+b,4.3+z)*(1-step(u,8.95+z,11.9))
    const rad=15+71*Math.sqrt(a)+(i%8===1?40*sin(drift):0)
    const x=mix(37+b*326,200+rad*cos(q+t*.052),f)+7*sin(drift)
    const y=mix(38+z*227,151+rad*sin(q+t*.052),f)+8*cos(drift*.76)
    g.globalAlpha=.36+.64*v;molecule(x,y,.66+1.24*v*v,q+.45*cos(drift),drift)
   }
   g.globalAlpha=par
   for(let j=0;j<2;j++){
    const p=many(15,i=>[134+i*9,126+j*44+13*sin(.46*i+t*.88+j)])
    line(p,4,"#b8792033");line(p,2,gold);p.forEach(([x,y],i)=>{bead(x,y,3.7,gold);if(i%2)bead(x+1,y-5,2,gold)})
   }
   g.globalAlpha=1
  }
  // A branching neuron with a nucleus and an axon. Local enrichment is
  // illustrated without asserting that every assembly causes cell death.
  const branches=[]
  function branch(x,y,a,len,w,n){
   let p=[[x,y]]
   for(let i=0;i<12;i++){a+=(rand()-.5)*.34;x+=cos(a)*len/12;y+=sin(a)*len/12;p.push([x,y])}
   branches.push([p,w])
   if(n){branch(x,y,a-.25-rand()*.55,len*.73,w*.57,n-1);branch(x,y,a+.16+rand()*.53,len*.78,w*.65,n-1)}
  }
  if(neuron)for(let i=0;i<8;i++)branch(163,131,.68+i*.69,58+rand()*33,8,4)
  const ax=x=>135+14*sin(x*.024)+5*sin(x*.054)
  function cell(t){
   glow(162,125,132,'#27798e99')
   for(const [p,w] of branches){line(p,w*2.3,'#59d9ee15');line(p,w,'#2d869f');line(p,w*.33,'#9af6f5b5')}
   const path=many(390,i=>[155+i,ax(155+i)])
   line(path,23,'#4bcbf420');line(path,13,'#206989');line(path.map(([x,y])=>[x,y-4]),2,'#92e9fbad')
   dot(163,131,45,grad(g.createRadialGradient(149,114,1,163,131,45),'#9ddde6','#318199','#135472','#4cb9c9'))
   bead(150,124,19,iris);glow(141,116,12,'#ffffff77')
   for(let j=0;j<16;j++){let x=201+(j*23+t*13)%338;bead(x,ax(x),2.3,mint)}
   let f=.5-.5*cos(t*T/12)
   glow(357,ax(357),30+26*f,'#ffb45366')
   for(let i=0;i<32;i++){
    let [a,b,z,v]=cloud[i],x=mix(231+246*a,357+19*Math.sqrt(b)*cos(i*2.4),f)+2*sin(t+v*6)
    let y=mix(ax(x)+6*(b-.5),ax(357)+17*Math.sqrt(b)*sin(i*2.4),f)+2*cos(t*.8+i)
    bead(x,y,2.3+2*z,gold)
   }
   for(let i=0;i<10;i++){let a=i*2.4+t*.11;chain(163+31*cos(a),131+31*sin(a),.34,a,t*.5+i)}
  }
  function draw(t){
   g.setTransform(2,0,0,2,0,0);g.lineCap=g.lineJoin='round'
   g.fillStyle=grad(g.createLinearGradient(0,0,460,260),neuron?'#103448':'#0c0b27','#081a32','#172440');g.fillRect(0,0,540,305)
   for(let [x,y,r,v] of cloud)dot(x*535,y*301,.45+r,'#c3faff42')
   if(neuron)cell(t);else assembly(t)
  }
  let visible=false,paused=false,id=0,last=0,time=0
  const button=neuron&&host.querySelector('button')
  function tick(now){
   if(!last||now-last>=32){if(last)time+=Math.min(120,now-last)/1000;last=now;draw(time)}
   id=requestAnimationFrame(tick)
  }
  function sync(){
   cancelAnimationFrame(id);last=0
   if(button){button.hidden=reduced.matches;button.textContent=paused?button.dataset.start:button.dataset.stop}
   if(reduced.matches){draw(5);return}
   if(visible&&!document.hidden&&!paused&&(neuron||host.hasAttribute('data-playing')))id=requestAnimationFrame(tick)
  }
  draw(5)
  if(neuron){host.classList.add('ready');button.onclick=()=>{paused=!paused;sync()}}
  else{host.append(cv);host.classList.add('hasLoop');new MutationObserver(sync).observe(host,{attributes:true,attributeFilter:['data-playing']})}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host)
  document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);reduced.addEventListener('change',sync);sync()
 }
 document.querySelectorAll('.tile.research').forEach(e=>mount(e,false))
 document.querySelectorAll('.neuron41').forEach(e=>mount(e,true))
})()
