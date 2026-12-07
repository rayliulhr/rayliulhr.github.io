// Illustrative flexible chains in 3D. The surface is an optical cue for a
// condensate, never a membrane. Distances, counts and time have no units.
(() => {
 const f=document.querySelector('.pulse29'); if(!f)return;
 const $=q=>f.querySelector(q),cv=$('canvas'),ctx=cv.getContext('2d');if(!ctx)return;
 const slider=$('input'),play=$('.pBar button'),modes=[...f.querySelectorAll('.pChoice button')],steps=[...f.querySelectorAll('[data-phase]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let seed=715,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,PI}=Math,mix=(a,b,u)=>a+(b-a)*u,soft=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),ramp=(v,a,b)=>soft((v-a)/(b-a));
 function point(radius){let a=rand()*2*PI,z=2*rand()-1,r=radius*Math.sqrt(1-z*z);return [r*cos(a),r*sin(a),radius*z]}
 const chains=Array.from({length:46},(_,i)=>{
   let a=rand()*6.28,b=rand()*6.28,c=rand()*6.28;
   const end=point(68*Math.cbrt(rand())),start=point(106+rand()*92);
   return {end,start,lag:rand()*.16,phase:a,free:i>=38,
    path:Array.from({length:52},(_,j)=>{let u=j/51,t=u*6.28;
     let x=(u-.5)*39+7*sin(t*1.8+c),y=9*sin(t+b)+4*sin(2.8*t+a),z=9*cos(t+c)+4*cos(2*t+b);
     return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z,1.48+3.6*Math.exp(-((j-31)**2)/13)+1.9*Math.exp(-((j-41)**2)/8)]})}
 });
 const dust=Array.from({length:470},()=>[...point(255*Math.cbrt(rand())),rand()]);
 const par=Array.from({length:4},(_,i)=>Array.from({length:87},(_,j)=>{let t=j/86,a=t*5.2+i*1.58;
   return [59*cos(a)+10*sin(t*11+i),118*(t-.5)+9*sin(a*2),54*sin(a),j%5===0?3:1.4]}));
 // Prelit impostors give the strands consistent highlights at every depth.
 function sphere(colors){let c=document.createElement('canvas');c.width=c.height=48;let g=c.getContext('2d'),p=g.createRadialGradient(16,13,1,24,24,23);
   [0,.19,.48,.86,1].forEach((v,i)=>p.addColorStop(v,colors[i]));g.fillStyle=p;g.beginPath();g.arc(24,24,23,0,7);g.fill();return c}
 const purple=sphere(['#fffaff','#ebd9ff','#b48bfa','#6438a3','#aa91ff']),jade=sphere(['white','#baffee','#36f3dc','#028990','#6bffe6']);
 let time=reduce.matches?1:0,pulse=true,yaw=.2,pitch=-.12,clock=0,running=!reduce.matches,visible=false,frame=0,last=0;
 function draw(){
   let w=cv.width,h=cv.height,S=Math.min(w/345,h/245),t=time,level=pulse?ramp(t,.15,.365)*(1-ramp(t,.365,.68)):0,cond=pulse?ramp(t,.24,.57):0;
   ctx.setTransform(S,0,0,S,w/2,h/2);ctx.clearRect(-w/S,-h/S,2*w/S,2*h/S);
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
   function project(x,y,z){let X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb;Z=y*sb+Z*cb;let k=620/(620-Z);return [X*k,Y*k,Z,k]}
   for(let [x,y,z,d] of dust){let [X,Y]=project(x,y,z);ctx.fillStyle='rgba(180,199,255,'+(.11+d*.39)+')';ctx.fillRect(X,Y,.3+d*.64,.3+d*.64)}
   function glow(r,stops){let g=ctx.createRadialGradient(0,0,0,0,0,r);for(let [v,c] of stops)g.addColorStop(v,c);ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)}
   ctx.globalAlpha=cond;glow(122,[[0,'#7056ad96'],[.61,'#9567ec56'],[.71,'#af90ff45'],[.8,'#7a41fd16'],[1,'#3923bc00']]);
   ctx.globalAlpha=level;glow(108,[[0,'#22cda555'],[1,'#30eedc00']]);
   let beads=[];
   for(let ch of chains){
    let u=ch.free?0:pulse?ramp(t,.18+ch.lag,.46+ch.lag):0;
    let [x,y,z]=ch.start.map((v,i)=>mix(v,ch.end[i],u)),a=clock*.62+ch.phase;
    for(let j=0;j<ch.path.length;j++){
     let [dx,dy,dz,r]=ch.path[j],v=j*.14+a;
     let [X,Y,Z,k]=project(x+dx+3*sin(v)+3*cos(a),y+dy+3*cos(v*.83)+4*sin(a),z+dz+3*sin(v*.64));
     beads.push([X,Y,Z,k*r,purple,.96])
    }
   }
   if(level>.002)for(let chain of par)for(let [x,y,z,r] of chain){
     let [X,Y,Z,k]=project(x,y,z);beads.push([X,Y,Z,k*r,jade,level])
   }
   beads.sort((a,b)=>a[2]-b[2]);
   for(let [x,y,z,r,im,alpha] of beads){
     if(Math.abs(x)>w/S/2+r||Math.abs(y)>h/S/2+r)continue;
     ctx.globalAlpha=alpha*(.18+.82*ramp(z,-135,40));ctx.drawImage(im,x-r,y-r,2*r,2*r)
   }
   ctx.globalAlpha=cond;
   glow(89,[[0,'#edddff00'],[.8,'#b294ff05'],[.965,'#cdaeff29'],[.994,'#e5d3ff66'],[1,'#c5b8ff00']]);
   ctx.lineCap='round';for(let [a,b,r,th,col] of [[3.62,4.56,87,1.5,'#f4eaffc4'],[3.95,4.28,84,2.6,'#ede4ff80'],[.36,1.15,86,1.4,'#76cfff87']]){
     ctx.strokeStyle=col;ctx.lineWidth=th;ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.stroke()
   }
   ctx.globalAlpha=1;
 }
 function sync(){
   let i=time<.22?0:time<.68?1:2;
   slider.value=Math.round(time*1000);
   let msg=steps[pulse?i:0].dataset.summary;
   if($('#pResult').textContent!==msg)$('#pResult').textContent=msg;
   const val=(pulse?steps[i].textContent:modes[1].textContent)+' · '+msg;
   if(slider.getAttribute('aria-valuetext')!==val)slider.setAttribute('aria-valuetext',val);
   steps.forEach((b,j)=>{let v=String(i===j);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
   draw()
 }
 function tick(now){
   frame=0;if(!running||!visible||document.hidden)return;
   if(last&&now-last<33){frame=requestAnimationFrame(tick);return}
   let dt=last?Math.min(80,now-last)/1000:0;last=now;
   time=Math.min(1,time+dt/12);clock+=dt;yaw+=dt*.15;sync();
   if(time===1)run(false);else frame=requestAnimationFrame(tick)
 }
 function run(v){running=v;cancelAnimationFrame(frame);last=0;
   play.textContent=v?'Ⅱ':time===1?'↻':'▶';play.setAttribute('aria-label',v?play.dataset.stop:play.dataset.start);play.title=play.getAttribute('aria-label');
   if(v&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 const labels=steps.map(b=>b.textContent);
 function mode(v){pulse=v;steps.forEach((b,i)=>b.textContent=v?labels[i]:(i+1)+' / 3');modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(v?0:1))));$('.pWave').style.opacity=v?'1':'0'}
 modes.forEach((b,i)=>b.onclick=()=>{mode(i===0);time=1;run(false);sync()});
 steps.forEach((b,i)=>b.onclick=()=>{time=[0,.46,1][i];run(false);sync()});
 play.onclick=()=>{if(time>=1)time=0;run(!running);sync()};
 slider.oninput=()=>{time=+slider.value/1000;run(false);sync()};
 let drag=null;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];run(false)};
 cv.onlostpointercapture=()=>drag=null;
 cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];draw()};
 cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();run(false);yaw+=e.key==='ArrowRight'?.18:e.key==='ArrowLeft'?-.18:0;pitch+=e.key==='ArrowDown'?.18:e.key==='ArrowUp'?-.18:0;draw()};
 $('.pLive').hidden=$('.pHint').hidden=false;$('.pStill').hidden=true;
 new ResizeObserver(()=>{let d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);draw()}).observe(cv);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run(running)}).observe(cv);
 document.addEventListener('visibilitychange',()=>run(running));reduce.addEventListener('change',()=>run(false));sync();run(running)
})();
