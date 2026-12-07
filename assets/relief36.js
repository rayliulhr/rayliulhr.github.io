// Model the die as a height field. Surface normals, brushed grain and local
// occlusion stay fixed while the reflected studio lights follow the viewer.
(()=>{
 const tau=2*Math.PI
 function die(n){
  const c=document.createElement('canvas');c.width=c.height=n
  const g=c.getContext('2d',{willReadFrequently:true});g.translate(n/2,n/2);g.scale(n/600,n/600)
  const gray=v=>'rgb('+[v,v,v].join(',')+')'
  function disk(x,y,r,v){g.fillStyle=gray(v);g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function ring(r,w,v){g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=gray(v);g.lineWidth=w;g.stroke()}
  function radial(k,fn){for(let i=0;i<k;i++){g.save();g.rotate(i*tau/k);fn(i);g.restore()}}
  function letters(s,r,angle,size,bottom=false){
   const sign=bottom?-1:1;g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=gray(190)
   Array.from(s).forEach((ch,i)=>{g.save();g.rotate((bottom?Math.PI:0)+sign*angle*(i/(s.length-1)-.5));g.translate(0,-r);if(bottom)g.rotate(Math.PI);g.fillText(ch,0,0);g.restore()})
  }
  g.fillStyle=gray(70);g.fillRect(-300,-300,600,600)
  for(const a of [[294,9,194],[285,2,23],[269,2,172],[264,2,35],[219,2,32],[215,3,155],[207,1,180]])ring(...a)
  radial(172,()=>disk(0,-278,2.65,203))
  letters('G I A N T   J A M B O R E E',242,2.48,25)
  letters('B O S T O N   ·   2 0 1 9',242,2.12,24,true)
  for(const x of [-241,241]){disk(x,0,7,170);disk(x,0,3,230)}
  // Engine-turned lines intersect behind the central relief.
  for(let j=0;j<14;j++){
   g.beginPath()
   for(let i=0;i<=1200;i++){
    const t=tau*i/1200,r=184+12*Math.cos(32*t+j*.24)+j*.64
    g.lineTo(r*Math.cos(t),r*Math.sin(t))
   }
   g.strokeStyle=gray(110);g.lineWidth=.85;g.stroke()
  }
  ring(169,2,142)
  function gear(x,y,r,k,v){
   g.save();g.translate(x,y);g.fillStyle=gray(v)
   radial(k,()=>g.fillRect(-r*.115,-r*1.18,r*.23,r*.28));disk(0,0,r,v);disk(0,0,.66*r,63);g.restore()
  }
  gear(28,-25,78,14,152)
  g.save();g.translate(-34,-34);g.rotate(.19);g.fillStyle=gray(140);g.beginPath();g.roundRect(-43,-92,86,184,43);g.fill();gear(3,-59,17,12,215);gear(-14,-35,9,9,212);g.restore()
  g.textAlign='center';g.textBaseline='middle';g.font='900 91px Arial';g.lineWidth=5;g.strokeStyle=gray(36);g.strokeText('iGEM',0,-20);g.fillStyle=gray(238);g.fillText('iGEM',0,-20)
  g.font='bold 32px Georgia';g.fillStyle=gray(205);g.fillText('G O L D',0,95)
  for(const k of [-1,1]){
   g.save();g.scale(k,1);g.strokeStyle=gray(172);g.lineWidth=2;g.beginPath();g.arc(0,0,147,.25,1.61);g.stroke()
   for(let i=0;i<10;i++){
    g.save();g.rotate(-.15-i*.125);g.translate(0,147)
    for(const d of [-1,1]){g.save();g.scale(1,d);g.fillStyle=gray(160);g.fill(new Path2D('M0 0Q7 -14 27 -14Q16 -1 0 0'));g.strokeStyle=gray(78);g.lineWidth=1;g.stroke(new Path2D('M1 0L22 -12'));g.restore()}
    g.restore()
   }g.restore()
  }
  const raw=g.getImageData(0,0,n,n).data
  function blur(radius){
   const b=document.createElement('canvas');b.width=b.height=n;const h=b.getContext('2d')
   h.filter='blur('+radius*n/600+'px)';h.drawImage(c,0,0);return h.getImageData(0,0,n,n).data
  }
  const soft=blur(1.45),wide=blur(5),z=new Float32Array(n*n),nx=new Float32Array(n*n),ny=nx.slice(),ao=nx.slice()
  let seed=156;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<z.length;i++)z[i]=(.22*raw[i*4]+.58*soft[i*4]+.2*wide[i*4])/108
  for(let i=n;i<z.length-n;i++){
   const x=i%n*2/n-1,y=Math.floor(i/n)*2/n-1,r=Math.hypot(x,y),u=rand()-.5,grain=.026*Math.sin(r*1020+u)+u*.07
   const dx=(z[i-1]-z[i+1])*n/620+x*grain,dy=(z[i-n]-z[i+n])*n/620+y*grain+(rand()-.5)*.036
   nx[i]=x*.27+dx;ny[i]=y*.27+dy
   ao[i]=Math.min(1.16,Math.max(.32,.92+(raw[4*i]-wide[4*i])*.0038+u*.095+grain))
  }
  return {nx,ny,ao}
 }
 function mount(box){
  const cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),n=box.closest('.gold31')?288:720
  cv.width=cv.height=n
  const {nx,ny,ao}=die(n),out=ctx.createImageData(n,n),p=out.data
  const ramp=[[57,26,8],[120,61,16],[182,112,33],[218,159,65],[243,198,101],[255,222,146],[255,242,199],[255,252,231]]
  function render(t){
   const shift=t*.21,light=new Float32Array(4096)
   for(let j=0;j<4096;j++){
    const v=j/1024-2-shift
    light[j]=.24+.45*Math.exp(-((v+.19)**2)/.016)+.29*Math.exp(-((v-.18)**2)/.004)+.44*Math.exp(-((v-.56)**2)/.038)+.14*Math.cos(13*v)
   }
   for(let i=0;i<n*n;i++){
    const x=nx[i],y=ny[i],k=i*4,u=Math.max(0,Math.min(4095,2048+1024*(x+.64*y)|0))
    const a=Math.max(0,Math.min(6.999,7*ao[i]*(light[u]+.15-.48*y-.19*x))),j=a|0,f=a-j
    for(let h=0;h<3;h++)p[k+h]=ramp[j][h]*(1-f)+ramp[j+1][h]*f
    p[k+3]=255
   }
   ctx.putImageData(out,0,0);cv.hidden=false
  }
  return render
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 document.querySelectorAll('.vault31,.gold31').forEach(host=>{
  const coin=host.querySelector('.coin36'),btn=host.querySelector('.motion36')
  let visible=false,paused=false,frame=0,last=0,phase=0,aim=0,tilt=0,paint=null
  function draw(now){
   frame=0
   if(!visible||document.hidden)return
   const moving=!paused&&!reduce.matches
   if(!last||now-last>=55||!moving){
    if(moving&&last)phase+=Math.min(120,now-last)*.00055
    last=now;tilt+=(aim-tilt)*.17
    const t=reduce.matches?0:.61*Math.sin(phase)+.57*tilt
    host.style.setProperty('--turn36',(t*15)+'deg')
    host.style.setProperty('--light36',(49+t*44)+'%')
    if(coin.getBoundingClientRect().width){paint??=mount(coin);paint(t)}
   }
   if(moving)frame=requestAnimationFrame(draw)
  }
  function sync(){cancelAnimationFrame(frame);last=0;frame=requestAnimationFrame(draw)}
  if(btn){
   btn.hidden=reduce.matches
   btn.onclick=()=>{paused=!paused;btn.textContent=paused?btn.dataset.start:btn.dataset.stop;sync()}
  }
  host.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();aim=2*(e.clientX-b.left)/b.width-1})
  host.addEventListener('pointerleave',()=>aim=0)
  host.querySelectorAll('.awtabs31 button').forEach(b=>b.addEventListener('click',sync))
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host)
  document.addEventListener('visibilitychange',sync)
  reduce.addEventListener('change',()=>{if(btn)btn.hidden=reduce.matches;sync()})
 })
})()
