// Model of FUS condensation. Only the two independently positioned domain
// traces come from coordinates. All chain paths and time interpolation are art.
(() => {
 'use strict';
 const f=document.querySelector('.pulse29');if(!f)return;
 const $=q=>f.querySelector(q),all=q=>[...f.querySelectorAll(q)],cv=$('canvas'),ctx=cv.getContext('2d');if(!ctx)return;
 const slider=$('input'),play=$('.pBar button'),modes=all('.pChoice button'),steps=all('[data-phase]'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI}=Math,mix=(a,b,u)=>a+(b-a)*u,blend=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),soft=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),ramp=(v,a,b)=>soft((v-a)/(b-a));
 const center=p=>[0,1,2].map(j=>(Math.min(...p.map(q=>q[j]))+Math.max(...p.map(q=>q[j])))/2);
 const sub=(p,q)=>p.map((v,i)=>v-q[i]),add=(p,q)=>p.map((v,i)=>v+q[i]),mul=(p,k)=>p.map(v=>v*k);
 const folds=JSON.parse(f.dataset.folds).map(d=>{
   const c=center(d.ca),p=d.ca.map(x=>sub(x,c));return {p,zn:d.zn&&sub(d.zn,c),r:Math.max(...p.map(x=>Math.hypot(...x)))}
 });
 let seed=715,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dust=Array.from({length:250},()=>[rand()*490-245,rand()*310-155,rand()*240-120,rand()]);
 const crowd=Array.from({length:42},(_,i)=>{
   let a=i*2.4,b=(i+1)/43,r=15+84*Math.sqrt(b),u=rand()*6;
   return {a,u,exchange:i%5===1,dx:cos(a)*r,dy:sin(a)*r*.8,dz:-15-rand()*50,sx:cos(a)*(112+rand()*124),sy:sin(a)*(95+rand()*75),free:i%6===0}
 });
 const palette=['#53c9ff','#ff6c75','#ae8dff','#46d8b4','#ffb53e','#f4db82','#a2b6d3','#9680ff','#c5baff','#75ffdf'];
 // Orthographic normals on closely spaced spheres approximate the surface
 // of a tube. A depth buffer removes internal seams at bends and crossings.
 const rgb=palette.map(col=>[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)));
 const layer=document.createElement('canvas'),g=layer.getContext('2d');
 let zbuf,rgba;
 function shade(beads,S,w,h){
   if(layer.width!==w||layer.height!==h||!rgba){
     layer.width=w;layer.height=h;rgba=g.createImageData(w,h);zbuf=new Float32Array(w*h)
   }
   const material=lens>=2?new Uint8Array(w*h):null;zbuf.fill(-Infinity);const pix=rgba.data;pix.fill(0);
   for(let [x,y,z,r,c,opacity] of beads){
     x=x*S+w/2;y=y*S+h/2;z*=S;r*=S;
     let x0=Math.max(0,Math.floor(x-r-.5)),x1=Math.min(w-1,Math.ceil(x+r+.5)),y0=Math.max(0,Math.floor(y-r-.5)),y1=Math.min(h-1,Math.ceil(y+r+.5));
     let [red,green,blue]=rgb[c],depth=.53+.47*ramp(z/S,-90,34),r2=r*r,rr=(r+.45)**2;
     for(let j=y0;j<=y1;j++){
       let dy=j+.5-y,sy=dy*dy;
       for(let i=x0;i<=x1;i++){
         let dx=i+.5-x,q=dx*dx+sy;if(q>rr)continue;
         let dz=Math.sqrt(Math.max(0,r2-q)),k=j*w+i,front=z+dz;
         if(q>r2){
           // A partially covered silhouette pixel must not occlude the
           // interior of the next sphere along the same continuous tube.
           if(zbuf[k]>-Infinity || pix[4*k+3]>=255*opacity*(r+.5-Math.sqrt(q)))continue;
         }else{
           if(front<=zbuf[k])continue;
           zbuf[k]=front;if(material)material[k]=c
         }
         let nz=dz/r,L=Math.max(0,(-.36*dx-.55*dy+.75*dz)/r),H=Math.min(1,Math.max(0,(-.19*dx-.30*dy+.935*dz)/r));
         let lit=(.28+.71*L+.16*(1-nz))*depth,spec=(124*H**27+47*(1-nz)**3)*depth;
         k*=4;pix[k]=red*lit+spec;pix[k+1]=green*lit+spec;pix[k+2]=blue*lit+spec+6;
         pix[k+3]=Math.max(pix[k+3],255*opacity*Math.min(1,r+.5-Math.sqrt(q)))
       }
     }
   }
   // Screen-space contact shadows. Sample the depth buffer, never the
   // previously shaded color, to keep the result independent of draw order.
   const d=Math.max(1,Math.round(S*2)),offset=[d,-d,w*d,-w*d,3*d,-3*d,w*d*3,-w*d*3]
   for(let k=0;k<zbuf.length;k++){
     let z=zbuf[k];if(!Number.isFinite(z))continue
     let shade=0
     for(let j=0;j<8;j++){
       let dz=(zbuf[k+offset[j]]-z)/d
       if(dz>.7&&dz<22)shade+=Math.min(1,dz/3)*(1-dz/23)
     }
     let m=1-.071*shade,i=4*k
     // Estimate a continuous surface normal across the swept band instead
     // of lighting the individual samples that tessellate the ribbon.
     if(material){
       const span=Math.max(2,Math.round(S*1.45))
       const delta=j=>Math.abs(zbuf[j]-z)<span*3?zbuf[j]-z:0
       const nx=(delta(k-span)-delta(k+span))/(2*span)
       const ny=(delta(k-w*span)-delta(k+w*span))/(2*span)
       const nz=1/Math.hypot(nx,ny,1)
       const diffuse=Math.max(0,nz*(.72-.42*nx-.54*ny))
       const gloss=Math.max(0,nz*(.925-.23*nx-.30*ny))
       const depth=.58+.42*ramp(z/S,-86,35)
       const light=(.33+.72*diffuse)*depth,shine=105*gloss**26+36*(1-nz)**2
       const color=rgb[material[k]]
       for(let j=0;j<3;j++)pix[i+j]=color[j]*light+shine
     }
     pix[i]*=m;pix[i+1]*=m;pix[i+2]*=.13+.87*m
   }
   g.putImageData(rgba,0,0);ctx.save();ctx.resetTransform();ctx.drawImage(layer,0,0);ctx.restore()
 }
 let time=reduce.matches?1:0,pulse=true,yaw=0,pitch=0,clock=0,running=!reduce.matches,visible=false,frame=0,last=0,lens=0;
 // Catmull-Rom interpolation passes through the supplied points. For the
 // experimental inserts, points are the model-1 C-alpha positions in Å.
 function curve(p,emit,step){
   for(let i=0;i<p.length-1;i++){
     let a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)],n=Math.max(1,Math.ceil(Math.hypot(...sub(c,b))/step));
     for(let j=0;j<n;j++){let t=j/n;emit(b.map((v,k)=>v+.5*t*((c[k]-a[k])+t*((2*a[k]-5*v+4*c[k]-d[k])+t*(3*(v-c[k])+d[k]-a[k])))))}
   }emit(p[p.length-1])
 }
 // Sweep a shaded band through annotated helices and strands. The
 // smoothed centerline is a cartoon of the same model-1 backbone.
 let ribbons
 fetch(new URL('ribbons39.json',document.currentScript.src)).then(r=>r.json()).then(d=>{ribbons=d;draw()}).catch(()=>{})
 function ribbon(points,sc,index,bead){
   const {axes,ranges}=ribbons[index],last=points.length-1
   const center=points.map((p,i)=>!i||i===last?p:blend(p,blend(points[i-1],points[i+1],.5),.46))
   const dirs=axes.map((p,i)=>!i||i===last?p:blend(p,blend(axes[i-1],axes[i+1],.5),.45))
   const unit=v=>mul(v,1/(Math.hypot(...v)||1))
   const dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0)
   for(let i=0;i<last;i++){
     const n=Math.ceil(Math.hypot(...sub(center[i+1],center[i]))/sc/.19)
     for(let j=0;j<=n;j++){
       const u=j/n,t=i+u,p=blend(center[i],center[i+1],u)
       const region=ranges.find(([,a,b])=>t>=a-.45&&t<=b+.45)
       if(!region){bead(p,.54*sc,index+2);continue}
       const [kind,a,b]=region,sheet=kind==='S',end=b+.45-t
       const width=sheet?(end<1.15?2.5*end/1.15:1.44):1.68*Math.min(1,.3+t-a+.45,.3+end)
       const tangent=unit(blend(sub(center[i+1],center[Math.max(0,i-1)]),sub(center[Math.min(last,i+2)],center[i]),u))
       const v=blend(dirs[i],dirs[i+1],u),axis=unit(sub(v,mul(tangent,dot(v,tangent))))
       const count=Math.max(1,Math.ceil(2*width/.29))
       for(let h=0;h<=count;h++){
         const q=2*h/count-1
         bead(add(p,mul(axis,q*width*sc)),sc*(.33+.15*(1-q*q)),index?9:sheet?8:7)
       }
     }
   }
 }
 function draw(){
   if(lens===4||!cv.width||!cv.height)return;
   let w=cv.width,h=cv.height,S=Math.min(w/354,h/234),t=time,level=pulse?ramp(t,.15,.365)*(1-ramp(t,.365,.68)):0,opened=pulse?ramp(t,.2,.49):0,cond=pulse?ramp(t,.30,.64):0;
   ctx.setTransform(S,0,0,S,w/2,h/2);ctx.clearRect(-w/S,-h/S,2*w/S,2*h/S);
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
   function project([x,y,z]){let X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb;Z=y*sb+Z*cb;let k=800/(800-Z);return [X*k,Y*k,Z,k]}
   for(let [x,y,z,d] of dust){let [X,Y]=project([x,y,z]);ctx.fillStyle='rgba(180,199,255,'+(.09+d*.31)+')';ctx.fillRect(X,Y,.3+d*.64,.3+d*.64)}
   function glow(r,stops){let g=ctx.createRadialGradient(0,0,0,0,0,r);for(let [v,c] of stops)g.addColorStop(v,c);ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)}
   let beads=[],labels=[];
   function bead(p,r,c,a=1){let [x,y,z,k]=project(p);beads.push([x,y,z,k*r,c,a])}
   function tube(p,r,c,a=1){curve(p,q=>bead(q,r,c,a),r*(lens>=2?.085:.18))}
   function tag(p,text,color,dx=0,dy=0){labels.push([project(p),text,color,dx,dy])}
   if(lens>=2){
     let d=folds[lens-2],sc=91/d.r,p=d.p.map(v=>mul(v,sc));
     if(ribbons)ribbon(p,sc,lens-2,bead)
     else tube(p,sc*.85,lens)
     if(d.zn)bead(mul(d.zn,sc),sc*1.68,5);
     tag(p[0],'N',6,22,-15);tag(p.at(-1),'C',6,-18,17);
     if(d.zn)tag(mul(d.zn,sc),'Zn²⁺',5,43,19)
   }else{
     if(!lens){
       ctx.globalAlpha=cond;glow(118,[[0,'#5d68a259'],[.66,'#7d7ce145'],[.82,'#6aaaf13d'],[.92,'#9cd2ff12'],[1,'#659aff00']]);ctx.globalAlpha=1;
       // A soft concentration gradient, without a membrane. Individual
       // chains cross the diffuse boundary while the dense phase persists.
       if(cond>0){
         ctx.save();ctx.globalAlpha=cond;ctx.scale(1,.88)
         glow(112,[[0,'#5498d32a'],[.74,'#6486d538'],[.88,'#70e2f126'],[1,'#67d2ff00']])
         for(let i=0;i<dust.length;i++){
           let a=i*2.4+clock*.06,r=99*Math.sqrt(dust[i][3])+3*sin(clock+i)
           ctx.fillStyle=i%3?'#94e7ff69':'#d3c0ff70'
           ctx.beginPath();ctx.arc(r*cos(a),r*sin(a),.36+.41*(1+sin(a*3+clock)),0,2*PI);ctx.fill()
         }
         ctx.restore()
       }
       for(let b of crowd){
         let phase=clock*.65+b.u
         const enter=pulse?ramp(t,.26+.024*b.u,.53+.031*b.u):0
         const u=b.free?0:enter*(b.exchange?1-.54*(.5+.5*sin(phase))**3:1)
         const x=mix(b.sx,b.dx,u)+6*sin(phase),y=mix(b.sy,b.dy,u)+5*cos(phase*.79+b.a),z=b.dz+11*sin(phase*.83)
         const a=b.a+.57*sin(phase*.6),c=cos(a),s=sin(a)
         const pt=(i,j,h)=>[x+i*c-j*s,y+i*s+j*c,z+h]
         let p=Array.from({length:18},(_,i)=>pt((i-8)*1.6+5*sin(i*1.3+b.u+.45*sin(phase)),6*cos(i*.83+b.u+.5*sin(phase+i*.2))+2*sin(i*2+phase),5*sin(i*.7+phase)))
         const alpha=.67+.25*(z+65)/60
         tube(p.slice(0,9),1.02,0,alpha);tube(p.slice(8),.86,1,alpha)
         // Small folded-domain symbols in the crowd, distinct from the
         // coordinate traces in the two foreground molecules.
         for(let j of [11,15]){
           const r=j===11?2.45:1.64,col=j===11?2:3
           for(let n=0;n<5;n++){let v=n*2.4+phase*.35;bead(add(p[j],[r*cos(v),r*sin(v),r*cos(2*v)]),r*.76,col,alpha)}
         }
       }
     }
     // Two linked cartoons. The N-terminal blue portion moves from its own
     // arginine-rich region toward the blue portion of a neighboring chain.
     const scale=lens?1:.75;
     for(let side of [-1,1]){
       function tr([x,y,z]){return [side*x*scale,side*y*scale,z*scale+9]}
       const drift=Math.sin(clock*.73+side)*1.2;
       const closed=[[105,-5,7],[90,-17,3],[73,-7,7],[62,-24,9],[42,-16,8],[49,1,4],[64,8,13],[81,1,10],[90,18,4],[105,16,1],[106,32,5],[90,36,8],[74,28,7],[63,44,5]];
       const open=[[.65,-8,8],[12,-27,2],[31,-21,6],[27,-5,12],[8,1,9],[.65,8,8],[19,27,2],[35,15,3],[44,2,8],[57,12,3],[51,25,4],[43,40,7],[55,47,9],[63,44,5]];
       const pos=closed.map((p,i)=>{let q=blend(p,open[i],opened);q[1]+=drift*sin(i*1.4)+2.3*sin(clock*.87+i*.72+side)*Math.min(1,q[0]/15);if(side<0){q[1]+=5*sin(i*1.2)*Math.min(1,q[0]/20);q[0]+=4*cos(i*1.83)*Math.min(1,q[0]/20);q[2]+=6*sin(i*.87)*Math.min(1,q[0]/20)}return tr(q)});
       tube(pos,2.95*scale,0);
       let rr=folds[0].p.map(p=>tr(add([89,52,0],mul(p,.79)))),zn=folds[1].p.map(p=>tr(add([121,-17,0],mul(p,.78))));
       let link=[pos.at(-1),tr([58,62,-1]),tr([74,76,-7]),rr[0]];
       tube(link,1.88*scale,1);tube(rr,1.53*scale,2);
       tube([rr.at(-1),tr([109,68,4]),tr([127,37,9]),tr([113,13,-1]),tr([127,2,2]),zn[0]],1.88*scale,1);
       tube(zn,1.52*scale,3);bead(tr(add([121,-17,0],mul(folds[1].zn,.78))),2.8*scale,5);
       tube([zn.at(-1),tr([105,-38,3]),tr([90,-27,1]),tr([75,-39,3]),tr([57,-34,-2]),tr([53,-22,-1]),tr([65,-12,3]),tr([81,-20,3]),tr([86,-4,1])],1.88*scale,1);tube([tr([86,-4,1]),tr([93,1,1]),tr([100,1,0])],1.7*scale,6);
       if(lens&&side===1){tag(tr([72,75,0]),'RRM',2);tag(tr([136,-33,0]),'ZnF',3);tag(pos[0],'N',0,-14,-31);tag(tr([100,1,0]),'C',6,13,14)}
       // Paired phosphate beads, two sugars and a larger off-axis adenine
       // glyph per repeat. The PAR tab spells out their linear connectivity.
       if(level>.004){
         const path=u=>tr([38+u*67+10*sin(6*u),-35+16*sin(4*u+1)+1.8*sin(clock*1.35+u*8)-30*(1-level),13+7*cos(u*9+clock*.22)]);
         for(let i=0;i<7;i++){
           let p=path(i/7),n=path((i+1)/7),q=add(p,[0,-side*7*scale,3]);
           tube([p,n],1.14*scale,4,level);
           bead(p,2.32*scale,4,level);bead(blend(p,n,.78),2.15*scale,4,level);
           for(let v of [.32,.51])bead(blend(p,n,v),1.78*scale,5,level);
           tube([p,q],.96*scale,4,level);bead(q,2.9*scale,4,level)
         }
       }
     }
   }
   shade(beads,S,w,h);
   ctx.globalAlpha=1;
   for(let [[x,y],txt,col,dx,dy] of labels){
     let xx=x+(dx||((x>=0?1:-1)*14)),yy=y+(dy||((y>=0?1:-1)*16));
     if(dx){ctx.strokeStyle=palette[col];ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy-3);ctx.stroke()}
     ctx.font='600 11px system-ui';ctx.textAlign='center';ctx.strokeStyle='#0b1024';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeText(txt,xx,yy);ctx.fillStyle=palette[col];ctx.fillText(txt,xx,yy)
   }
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
 let dwell=0;
 function tick(now){
   frame=0;if(!running||!visible||document.hidden)return;
   if(last&&now-last<33){frame=requestAnimationFrame(tick);return}
   let dt=last?Math.min(80,now-last)/1000:0;last=now;
   time=Math.min(1,time+dt/12);clock+=dt;yaw+=dt*.012;sync();
   // Hold the final state long enough to read it, then begin a new demonstration.
   dwell=time===1?dwell+dt:0;
   if(dwell>=2){time=0;dwell=0}
   frame=requestAnimationFrame(tick)
 }
 function run(v){running=v;cancelAnimationFrame(frame);last=0;
   play.textContent=v?'Ⅱ':time===1?'↻':'▶';play.setAttribute('aria-label',v?play.dataset.stop:play.dataset.start);play.title=play.getAttribute('aria-label');
   if(v&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 const labels=steps.map(b=>b.textContent);
 function mode(v){pulse=v;steps.forEach((b,i)=>b.textContent=v?labels[i]:(i+1)+' / 3');modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(v?0:1))));$('.pWave').style.opacity=v?'1':'0'}
 modes.forEach((b,i)=>b.onclick=()=>{mode(i===0);time=1;run(false);sync()});
 steps.forEach((b,i)=>b.onclick=()=>{time=[0,.46,1][i];run(false);sync()});
 play.onclick=()=>{if(!running&&time>=1)time=0;run(!running);sync()};
 slider.oninput=()=>{time=+slider.value/1000;run(false);sync()};
 $('.pReset').onclick=()=>{yaw=pitch=0;run(false);draw()};
 const tabs=all('[data-lens]');
 tabs.forEach((b,i)=>b.onclick=()=>{
   lens=i;run(false);yaw=pitch=0;
   tabs.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)));
   $('.pTimeline').hidden=$('.pChoice').hidden=i>1;
   $('.pLegend').hidden=i>1;$('.pMap').hidden=i!==1;
   cv.hidden=$('.pReset').hidden=$('.pHint').hidden=i===4;
   $('.pChem').toggleAttribute('hidden',i!==4);
   $('.pDetail').hidden=i<2;
   all('[data-info]').forEach(n=>n.hidden=+n.dataset.info!==i);
   cv.setAttribute('aria-label',b.textContent+' · 3D · '+$('.pHint').textContent);
   cv.setAttribute('aria-describedby',i===2||i===3?'pEvidence':'pResult pDescription');
   if(i===2||i===3)$('.pSources').open=true;
   draw()
 });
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
