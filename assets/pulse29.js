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
   const c=center(d.ca),p=d.ca.map(x=>sub(x,c));return {c,p,zn:d.zn&&sub(d.zn,c),r:Math.max(...p.map(x=>Math.hypot(...x)))}
 });
 let seed=715,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dust=Array.from({length:250},()=>[rand()*490-245,rand()*310-155,rand()*240-120,rand()]);
 const crowd=Array.from({length:42},(_,i)=>{
   let a=i*2.4,b=(i+1)/43,r=15+84*Math.sqrt(b),u=rand()*6;
   return {a,u,exchange:i%5===1,dx:cos(a)*r,dy:sin(a)*r*.8,dz:-15-rand()*50,sx:cos(a)*(112+rand()*124),sy:sin(a)*(95+rand()*75),free:i%6===0}
 });
 const palette=['#53c9ff','#ff6c75','#ae8dff','#46d8b4','#ffb53e','#f4db82','#a2b6d3','#9680ff','#c5baff','#75ffdf','#538bff','#ff6657','#efbc52'];
 // Orthographic normals on closely spaced spheres approximate the surface
 // of a tube. A depth buffer removes internal seams at bends and crossings.
 const rgb=palette.map(col=>[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)));
 const layer=document.createElement('canvas'),g=layer.getContext('2d');
 let zbuf,rgba,material;
 function shade(beads,S,w,h,ctx,lens){
   if(layer.width!==w||layer.height!==h||!rgba){
     layer.width=w;layer.height=h;rgba=g.createImageData(w,h);zbuf=new Float32Array(w*h);material=new Uint8Array(w*h)
   }
   zbuf.fill(-Infinity);const pix=rgba.data;pix.fill(0);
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
     // Reconstruct continuous normals at a smaller radius on fine strands.
     // Broad softbox, cool grazing light and a weak warm bounce.
     const mat=material[k],span=Math.max(1,Math.round(S*(lens>=2?1.05:.26)))
     const slope=j=>{
       let a=zbuf[k-j]-z,b=zbuf[k+j]-z
       if(Math.abs(a)>3*span)a=NaN
       if(Math.abs(b)>3*span)b=NaN
       return Number.isFinite(a+b)?(a-b)/(2*span):Number.isFinite(a)?a/span:Number.isFinite(b)?-b/span:0
     }
     let x=slope(span),y=slope(w*span),n=1/Math.hypot(x,y,1);x*=n;y*=n
     const clamp=v=>Math.min(1,Math.max(0,v)),key=clamp(.47*n-.52*x-.71*y)
     const strip=clamp(.85*n-.32*x-.415*y),rim=clamp(.82*x-.24*y+.51*n)
     const depth=ramp(z/S,-75,20),ao=Math.max(.19,1-.12*shade)
     const shine=ao*(88*strip**19+47*strip**66+28*(1-n)**3),edge=ao*rim**12
     const light=(.24+.79*key+.12*Math.max(y,0))*ao,base=rgb[mat],i=k*4
     for(let j=0;j<3;j++){
       const v=base[j]*light+shine+edge*[55,116,155][j]+[2,7,15][j]
       pix[i+j]=mix([19,39,65][j]+v*.32,v,depth)
     }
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
 let atoms,packed=false
 const lang=document.documentElement.lang.split('-')[0]
 const names=({zh:['丝带模型','原子模型'],ja:['構造','原子'],ko:['구조','원자'],fr:['Ruban','Atomes'],es:['Cinta','Átomos'],de:['Band','Atome'],it:['Nastro','Atomi'],pt:['Fita','Átomos'],ru:['Лента','Атомы'],ar:['شريط','ذرات'],hi:['रिबन','परमाणु'],id:['Pita','Atom'],vi:['Dải','Nguyên tử'],tr:['Şerit','Atomlar']})[lang]||['Ribbon','Atoms']
 if(document.documentElement.lang==='zh-Hant')names.splice(0,2,'絲帶模型','原子模型')
 const row=document.createElement('div');row.className='represent43'
 row.setAttribute('role','group')
 const choices=names.map((name,i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=name
   button.onclick=()=>{
     packed=!!i
     updateView();draw()
   }
   row.append(button);return button
 })
 function updateView(){
   if(lens!==2&&lens!==3){row.remove();return}
   row.setAttribute('aria-label',lens===2?'RRM':'ZnF')
   if(!row.isConnected)$('.pFocus')?.after(row)
   choices.forEach((b,i)=>{b.disabled=i===1&&!atoms;b.setAttribute('aria-pressed',String((lens===2||lens===3)&&i===Number(packed)))})
 }
 updateView()
 fetch(new URL('atoms42.json',document.currentScript.src)).then(r=>r.json()).then(d=>{atoms=d;updateView()}).catch(()=>{})
 let ribbons
 fetch(new URL('ribbons39.json',document.currentScript.src)).then(r=>r.json()).then(d=>{ribbons=d;draw()}).catch(()=>{})
 function spline(path,i,t){
   let a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(i+2,path.length-1)]
   return b.map((v,k)=>v+.5*t*((c[k]-a[k])+t*((2*a[k]-5*v+4*c[k]-d[k])+t*(3*(v-c[k])+d[k]-a[k]))))
 }
 function ribbon(points,sc,index,bead){
   const {axes,ranges}=ribbons[index],last=points.length-1
   const center=points.map((p,i)=>!i||i===last?p:blend(p,blend(points[i-1],points[i+1],.5),.46))
   const dirs=axes.map((p,i)=>!i||i===last?p:blend(p,blend(axes[i-1],axes[i+1],.5),.45))
   const unit=v=>mul(v,1/(Math.hypot(...v)||1))
   const dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0)
   for(let i=0;i<last;i++){
     const n=Math.ceil(Math.hypot(...sub(center[i+1],center[i]))/sc/.19)
     for(let j=0;j<=n;j++){
       const u=j/n,t=i+u,p=spline(center,i,u)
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
 // Distant molecules are depth-sorted, prelit impostors. The soft edge of
 // the dense phase is set by occupancy, with no enclosing membrane.
 const sprites=[]
 function sprite(n){
   const c=document.createElement('canvas');c.width=c.height=144
   const g=c.getContext('2d'),pts=[]
   for(let j=0;j<110;j++){
     let u=j/109,a=10*u+n,b=17*u+2*n
     let x=72+(u-.5)*82+13*sin(b)+9*cos(a),y=72+18*sin(a)+9*cos(b),z=16*cos(a)+8*sin(b)
     for(let k=0;k<3;k++)pts.push([x+10*(rand()-.5),y+10*(rand()-.5),z+9*rand(),2+rand()*4,u<.49?0:u>.58&&u<.72?2:u>.83&&u<.93?3:1])
   }
   for(let [x,y,z,r,k] of pts.sort((a,b)=>a[2]-b[2])){
     let l=g.createRadialGradient(x-.34*r,y-.43*r,0,x,y,r)
     l.addColorStop(0,'#e0faff');l.addColorStop(.27,palette[k]);l.addColorStop(.85,'#101830');l.addColorStop(1,'#53759c')
     g.globalAlpha=.82+.16*sin(z*.065);g.fillStyle=l;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
   }
   const soft=document.createElement('canvas');soft.width=soft.height=144
   const h=soft.getContext('2d');h.filter='blur(3px)';h.drawImage(c,0,0)
   return [c,soft]
 }
 for(let i=0;i<12;i++)sprites.push(sprite(i))
 const bath=Array.from({length:340},(_,i)=>{
   let z=rand()*2-1,r=Math.cbrt(rand()),a=rand()*2*PI,d=Math.sqrt(1-z*z)*r
   return {i,x:d*cos(a),y:d*sin(a),z:z*r,a,u:rand(),v:rand(),w:rand()}
 })
 function suspension(ctx,project,t,cond,clock,front,preview){
   const group=[]
   for(let b of bath){
     let {i,x,y,z,a,u,v,w}=b,ph=clock*.47+a
     let enter=ramp(cond,.04+w*.32,.75+w*.25)
     if(i%11===0)enter=0
     if(i%13===1)enter*=1-.67*Math.max(0,sin(ph))**4
     const radius=105+5*sin(ph*1.3)+4*cos(a*4+clock*.4)
     let X=mix((u-.5)*630,x*radius,enter)+5*sin(ph+v*7)
     let Y=mix((v-.5)*440,y*radius*.91,enter)+4*cos(ph*.83+w*6)
     let Z=mix(-160+w*180,z*86,enter)
     let [px,py,pz,k]=project([X,Y,Z])
     // Keep the focal pair visible through the mobile foreground.
     const near=pz>33
     if(near!==front)continue
     const focus=ramp(pz,-106,13)*(1-ramp(pz,42,88))
     const size=(17+32*w)*k*(.88+.16*sin(ph*.6))*(near?1.14:1)
     if(Math.abs(px)>220||Math.abs(py)>160)continue
     group.push({px,py,pz,size,focus,i,angle:a+clock*(.06+.08*w)+.26*sin(ph),alpha:(.21+.69*focus)*(near?.48:1)})
   }
   for(let m of group.sort((a,b)=>a.pz-b.pz)){
     ctx.save();ctx.translate(m.px,m.py);ctx.rotate(m.angle);ctx.globalAlpha=m.alpha
     ctx.drawImage(sprites[m.i%12][m.focus<.52?1:0],-m.size/2,-m.size/2,m.size,m.size);ctx.restore()
   }
 }

 function draw(){render(cv,ctx,lens,time,clock,yaw,pitch,pulse,false,0)}
 // The card shares geometry and lighting but has a separate playback clock.
 f.preview43=(canvas,seconds)=>{
   const u=seconds%12,reset=ramp(u,9.45,11.95)
   render(canvas,canvas.getContext('2d'),0,Math.min(1,u/8.8),seconds,0,0,true,true,reset)
 }
 function render(cv,ctx,lens,time,clock,yaw,pitch,pulse,preview,reset){
   if(lens===4||!cv.width||!cv.height)return;
   let w=cv.width,h=cv.height,S=Math.min(w/354,h/234),t=time,level=pulse?ramp(t,.15,.365)*(1-ramp(t,.365,.68)):0,opened=pulse?ramp(t,.2,.49)*(1-reset):0,cond=pulse?ramp(t,.30,.72)*(1-reset):0;
   ctx.setTransform(S,0,0,S,w/2,h/2);ctx.clearRect(-w/S,-h/S,2*w/S,2*h/S);
   const bg=ctx.createRadialGradient(-52,-52,8,0,0,225)
   bg.addColorStop(0,'#183853');bg.addColorStop(.54,'#0a1c34');bg.addColorStop(1,'#040a19')
   ctx.fillStyle=bg;ctx.fillRect(-w/S,-h/S,2*w/S,2*h/S)
   const az=yaw+.16*sin(clock*.36),el=pitch+.10*sin(clock*.31);const ca=cos(az),sa=sin(az),cb=cos(el),sb=sin(el);
   function project([x,y,z]){let X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb;Z=y*sb+Z*cb;let k=800/(800-Z);return [X*k,Y*k,Z,k]}
   for(let [x,y,z,d] of dust){let [X,Y]=project([x,y,z]);ctx.fillStyle='rgba(180,199,255,'+(.09+d*.31)+')';ctx.fillRect(X,Y,.3+d*.64,.3+d*.64)}
   function glow(r,stops){let g=ctx.createRadialGradient(0,0,0,0,0,r);for(let [v,c] of stops)g.addColorStop(v,c);ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)}
   ctx.save()
   ctx.globalCompositeOperation='screen'
   glow(210,[[0,'#15365166'],[.68,'#14305233'],[1,'#07122200']])
   for(let i=0;i<55;i++){
     let [x,y,z,v]=dust[i],r=2+12*v
     ctx.save();ctx.translate(x+5*sin(clock*.17+i),y+4*cos(clock*.23+i))
     glow(r,[[0,i%3?'#64d8ff25':'#c593ff24'],[.55,'#68afff0e'],[1,'#457aff00']]);ctx.restore()
   }
   ctx.restore()
   let beads=[],labels=[];
   function bead(p,r,c,a=1){let [x,y,z,k]=project(p);beads.push([x,y,z,k*r,c,a])}
   function tube(p,r,c,a=1){curve(p,q=>bead(q,r,c,a),r*(lens>=2?.085:.18))}
   function tag(p,text,color,dx=0,dy=0){labels.push([project(p),text,color,dx,dy])}
   if(lens>=2){
     let d=folds[lens-2],sc=98/d.r,p=d.p.map(v=>mul(v,sc));const screen=([x,y,z])=>[x,-y,z];
     if(packed&&atoms){
       for(let [x,y,z,e] of atoms[lens-2]){
         bead(screen(mul(sub([x,y,z],d.c),sc)),[1.70,1.55,1.52,1.80][e]*sc,e?9+e:lens)
       }
     }else if(ribbons)ribbon(p,sc,lens-2,(q,...args)=>bead(screen(q),...args))
     else tube(p.map(screen),sc*.85,lens)
     if(d.zn)bead(screen(mul(d.zn,sc)),sc*1.68,5);
     const ends=[screen(p[0]),screen(p.at(-1))]
     const firstLeft=project(ends[0])[0]<project(ends[1])[0],dx=firstLeft?-31:31
     const lead=(p,sign)=>sign*(packed?112:92)-project(p)[0]
     tag(ends[0],'N',6,lead(ends[0],Math.sign(dx)),-12);tag(ends[1],'C',6,lead(ends[1],-Math.sign(dx)),15);
     if(d.zn)tag(screen(mul(d.zn,sc)),'Zn²⁺',5,92,-33)
   }else{
     if(!lens){
       // Oblique illumination through a diffuse volume. No hard shell.
       ctx.save();ctx.globalAlpha=cond;ctx.scale(1,.91)
       glow(119,[[0,'#163961'],[.55,'#254674'],[.79,'#275882'],[.86,'#4289aaac'],[.94,'#27508d32'],[1,'#10457000']])
       ctx.translate(-43,-44);glow(69,[[0,'#68e3fe58'],[.7,'#48b5f01a'],[1,'#4287ff00']]);ctx.restore()
       suspension(ctx,project,t,cond,clock,false,preview)
     }
     // Two linked cartoons. The N-terminal blue portion moves from its own
     // arginine-rich region toward the blue portion of a neighboring chain.
     // Follow the contact, then widen the field as more FUS partitions.
     const pull=ramp(cond,.21,1),scale=lens?.94:mix(.91,.43,pull);
     for(let side of [-1,1]){
       function tr([x,y,z]){let a=side<0?.32+.08*sin(clock*.43):-.17+.09*cos(clock*.48),b=.25*sin(clock*.52+side)
         let Y=y*cos(a)+x*sin(a);return [side*scale*(x*cos(a)-y*sin(a)),side*scale*(Y*cos(b)+z*sin(b)),scale*(z*cos(b)-Y*sin(b))+25]}
       const drift=Math.sin(clock*.73+side)*1.2;
       const closed=[[105,-5,7],[90,-17,3],[73,-7,7],[62,-24,9],[42,-16,8],[49,1,4],[64,8,13],[81,1,10],[90,18,4],[105,16,1],[106,32,5],[90,36,8],[74,28,7],[63,44,5]];
       const open=[[.65,-8,8],[12,-27,2],[31,-21,6],[27,-5,12],[8,1,9],[.65,8,8],[19,27,2],[35,15,3],[44,2,8],[57,12,3],[51,25,4],[43,40,7],[55,47,9],[63,44,5]];
       const pos=closed.map((p,i)=>{let q=blend(p,open[i],opened);q[1]+=drift*sin(i*1.4)+2.3*sin(clock*.87+i*.72+side)*Math.min(1,q[0]/15);if(side<0){q[1]+=5*sin(i*1.2)*Math.min(1,q[0]/20);q[0]+=4*cos(i*1.83)*Math.min(1,q[0]/20);q[2]+=6*sin(i*.87)*Math.min(1,q[0]/20)}return tr(q)});
       // Independent flexible paths. No residue positions are implied here.
       function flex(ps,r,col,phase){
         let path=[]
         for(let j=0;j<ps.length-1;j++)for(let h=0;h<9;h++){
           let u=h/9,v=j+u,q=spline(ps,j,u),w=Math.min(1,v,ps.length-1-v)
           let a=phase+v*(side<0?3.7:4.3)+.55*sin(clock*.71+v),b=v*2.2+clock*.47+phase
           path.push(add(q,mul([4.6*sin(a)+1.6*cos(2*a),5.2*cos(a)+3*sin(b),6*sin(b)+2*cos(a)],w*scale)))
         }
         path.push(ps.at(-1))
         // Irregular coarse-grained lobes suggest excluded volume. They do
         // not encode individual atoms, sequence positions or contacts.
         for(let j=0;j<path.length-1;j++){
           const A=path[j],B=path[j+1],n=Math.max(1,Math.ceil(Math.hypot(...sub(A,B))/(scale*2.4)))
           for(let h=0;h<n;h++){
             const u=h/n,v=j+u,Q=blend(A,B,u),a=2.39*v+phase+side,b=1.37*v+phase
             const R=scale*r*(1.64+.23*sin(v*1.61)+.19*cos(4*v))
             bead(Q,R,col)
             for(let k=0;k<5;k++){
               const theta=a+2.4*k,zz=.4*k-.8,rad=Math.sqrt(1-zz*zz)
               const d=R*(.84+.29*sin(b+k*4.9))
               bead(add(Q,[d*rad*cos(theta),d*rad*sin(theta),d*zz]),R*(.49+.18*cos(k*7+v*3)),col)
             }
           }
         }
       }
       flex(pos,2.04,0,side+2)
       // Rotate each native domain before positioning it. Flip the display
       // Y axis once for canvas coordinates, identically for both molecules.
       function place(k,[x,y,z]){
         let a=side*1.1+.32*sin(clock*.38+side+k),b=.5*side+.20*cos(clock*.43+k)
         let X=x*cos(a)+z*sin(a),Z=z*cos(a)-x*sin(a)
         return tr(add(k?[121,-17,0]:[89,52,0],mul([X,-y*cos(b)+Z*sin(b),Z*cos(b)+y*sin(b)],1.23)))
       }
       function domain(k,pts){
         if(atoms){
           for(let [x,y,z,e] of atoms[k]){
             bead(place(k,sub([x,y,z],folds[k].c)),[1.70,1.55,1.52,1.80][e]*scale*1.23,k+2)
           }
           return
         }
         if(!ribbons)return tube(pts,scale,k+2)
         ribbon(folds[k].p,1,k,(q,r,c)=>bead(place(k,q),r*scale*1.23,c))
       }
       let rr=folds[0].p.map(p=>place(0,p)),zn=folds[1].p.map(p=>place(1,p))
       flex([pos.at(-1),tr([57,62,-1]),tr([74,76,-7]),rr[0]],1.48,1,2)
       domain(0,rr)
       flex([rr.at(-1),tr([113,67,4]),tr([132,39,9]),tr([115,13,-1]),zn[0]],1.48,1,5)
       domain(1,zn);bead(place(1,folds[1].zn),2.25*scale,5)
       flex([zn.at(-1),tr([103,-42,3]),tr([84,-31,1]),tr([69,-42,3]),tr([52,-29,-2]),tr([65,-12,3]),tr([81,-20,3]),tr([86,-4,1])],1.48,1,7)
       tube([tr([86,-4,1]),tr([93,1,1]),tr([100,1,0])],1.13*scale,6)
       if(lens&&side===1){tag(tr([72,75,0]),'RRM',2);tag(tr([136,-33,0]),'ZnF',3);tag(pos[0],'N',0,-14,-31);tag(tr([100,1,0]),'C',6,13,14)}
       // Paired phosphate beads, two sugars and a larger off-axis adenine
       // glyph per repeat. The PAR tab spells out their linear connectivity.
       if(level>.004){
         // Follow the RGG side of the chain during the transient pulse.
         const dock=ramp(t,.17,.34)
         const path=u=>tr([56+u*52+3*sin(6*u),-38-6*sin(7*u)+2*sin(clock*1.35+u*8)-39*(1-dock),6+4*cos(u*9+clock*.22)]);
         for(let i=0;i<7;i++){
           let p=path(i/7),n=path((i+1)/7),q=add(p,[0,-side*7*scale,3]);
           tube([p,n],1.14*scale,4,level);
           bead(p,2.76*scale,4,level);bead(blend(p,n,.78),2.15*scale,4,level);
           for(let v of [.32,.51])bead(blend(p,n,v),1.78*scale,5,level);
           tube([p,q],1.35*scale,4,level);bead(q,2.9*scale,4,level)
           for(let k=0;k<6;k++){
             let a=k*PI/3
             bead(add(q,mul([2.3*cos(a),2*sin(a),sin(a)],scale)),1.6*scale,5,level)
             bead(add(p,mul([2*cos(a),sin(a),2*sin(a)],scale)),1.32*scale,4,level)
           }
         }
       }
     }
   }
   shade(beads,S,w,h,ctx,lens);if(!lens)suspension(ctx,project,t,cond,clock,true,preview);
   if(!lens&&cond>.01){
     // Broad off-axis scattering and a broken grazing highlight, no outline.
     ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=cond
     ctx.scale(1,.91)
     for(let [x,y,r,c] of [[-54,-53,57,'#73dbff42'],[68,44,51,'#7067e447'],[-21,-79,25,'#8cffff29']]){
       ctx.save();ctx.translate(x,y);glow(r,[[0,c],[1,'#00000000']]);ctx.restore()
     }
     for(let i=0;i<96;i++){
       let u=i/95,a=3.52+1.04*u+.045*sin(clock*.6),r=95+3*sin(i*7+clock*.4)
       ctx.save();ctx.translate(r*cos(a),r*sin(a))
       ctx.globalAlpha=cond*sin(PI*u)*(.12+.09*sin(i*3))
       glow(5+4*sin(i),[[0,'#b1faff'],[1,'#00000000']]);ctx.restore()
     }
     ctx.restore()
   }
   ctx.globalAlpha=1;
   if(packed&&lens>=2){
     ctx.font='600 11px system-ui';ctx.textAlign='left'
     ;['C','N','O','S'].forEach((e,i)=>{
       let x=-w/S/2+13+26*i,y=-h/S/2+16
       ctx.fillStyle=palette[i?9+i:lens];ctx.beginPath();ctx.arc(x,y,3.5,0,2*PI);ctx.fill()
       ctx.fillStyle='#eef7ff';ctx.fillText(e,x+6,y+4)
     })
   }
   for(let [[x,y],txt,col,dx,dy] of labels){
     let xx=x+(dx||((x>=0?1:-1)*14)),yy=y+(dy||((y>=0?1:-1)*16));
     xx=Math.max(-w/S/2+14,Math.min(w/S/2-14,xx));yy=Math.max(-h/S/2+14,Math.min(h/S/2-14,yy));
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
   clock+=dt;if(lens>=2){yaw+=dt*.20;draw();frame=requestAnimationFrame(tick);return}
   time=Math.min(1,time+dt/12);sync();
   // Hold the final state long enough to read it, then begin a new demonstration.
   dwell=time===1?dwell+dt:0;
   if(dwell>=2){time=0;dwell=0}
   frame=requestAnimationFrame(tick)
 }
 const spin=play.cloneNode(false);spin.className='spin42';spin.style.cssText='position:absolute;right:0;width:38px;height:38px;border-radius:50%;color:white;background:#10243acc;border:1px solid #ffffff40';spin.style.top='52px';spin.hidden=true
 $('.pSpace').append(spin);spin.onclick=()=>run(!running)
 function run(v){running=v;cancelAnimationFrame(frame);last=0;
   play.textContent=v?'Ⅱ':time===1?'↻':'▶';play.setAttribute('aria-label',v?play.dataset.stop:play.dataset.start);play.title=play.getAttribute('aria-label');
   spin.hidden=lens<2||lens===4;spin.textContent=v?'Ⅱ':'▶';spin.title=play.title;spin.setAttribute('aria-label',play.title)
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
   lens=i;updateView();run(false);yaw=pitch=0;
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
   draw();run(i<4&&!reduce.matches)
 });
 let drag=null;
 cv.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 cv.onlostpointercapture=()=>drag=null;
 cv.onpointermove=e=>{if(!drag||!e.isPrimary)return;if(e.pointerType==='touch'&&!drag.horizontal){
      const dx=Math.abs(e.clientX-drag[0]),dy=Math.abs(e.clientY-drag[1]);
      if(Math.max(dx,dy)<8)return;
      if(dy>=dx){drag=null;return}
      drag.horizontal=true;
    }
 if(running)run(false);yaw+=(e.clientX-drag[0])*.012;pitch+=(e.clientY-drag[1])*.012;drag[0]=e.clientX;drag[1]=e.clientY;draw()};
 cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();run(false);yaw+=e.key==='ArrowRight'?.18:e.key==='ArrowLeft'?-.18:0;pitch+=e.key==='ArrowDown'?.18:e.key==='ArrowUp'?-.18:0;draw()};
 $('.pLive').hidden=$('.pHint').hidden=false;$('.pStill').hidden=true;
 new ResizeObserver(()=>{let d=Math.min(2,960/Math.max(1,cv.clientWidth));cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);draw()}).observe(cv);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run(running)}).observe(cv);
 document.addEventListener('visibilitychange',()=>run(running));reduce.addEventListener('change',()=>run(false));sync();run(running)
})();
