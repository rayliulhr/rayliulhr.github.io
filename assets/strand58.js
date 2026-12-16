/* Original schematic geometry, in arbitrary units. No structure or sequence data. */
(() => {
  'use strict';
  const {sin,cos,sqrt,PI,abs,min,max}=Math, tau=2*PI;
  const plus=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]];
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=([x,y,z])=>{const d=sqrt(x*x+y*y+z*z)||1;return [x/d,y/d,z/d]};
  const centers=[[-247,-100,65],[0,103,-116],[244,17,72]];
  const colors=['#71f6db','#8bcaff','#d3b7ff','#ffbf69'];
  const shades=colors.map(color=>{
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    return Array.from({length:128},(_,i)=>'rgb('+rgb.map((v,k)=>{
      const f=i/94, floor=[4,19,35][k];
      return Math.round(f<=1?floor+(v-floor)*f:v+(255-v)*(f-1)*2.85)
    }).join(',')+')')
  });
  const points=[], pieces=[], track=[];
  function vertex(p){points.push(p);return points.length-1}
  function tube(k,a,b,w){pieces.push({k,a,b,w})}
  // Model the backbone as a smooth curve through the three contact regions.
  const knots=[[-421,119,-102],[-367,42,-2],[-318,-67,63],[-240,-56,112],[-167,-55,20],[-93,57,-134],[8,60,-151],[83,36,-58],[158,-63,18],[222,-35,109],[296,-18,74],[354,103,-4],[417,155,-107]];
  function sample(t){
    const i=min(knots.length-2,Math.floor(t)),f=t-i;
    return knots[i].map((b,j)=>{
      const a=knots[max(0,i-1)][j],c=knots[i+1][j],d=knots[min(knots.length-1,i+2)][j];
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-3*c+d-a)))
    });
  }
  let last;
  for(let i=0;i<=216;i++){
    const p=sample(i/18),v=vertex(p);
    if(i)tube(3,last,v,13);
    if(i%4===2){
      const dir=unit(plus(sample((i+1)/18),p,-1)),u=unit(cross(dir,[0,0,1])),v2=cross(dir,u);
      const angle=i*.186,tip=plus(plus(p,u,cos(angle)*28),v2,sin(angle)*28);
      const stem=vertex(plus(tip,p.map((x,k)=>x-tip[k]),.53));
      tube(3,v,stem,4);tube(3,stem,vertex(tip),8.5);
      track.push(v)
    }
    last=v;
  }
  // Local alpha ribbons and twisted sheet arrows, linked by curved loops.
  function protein(k,tilt,spin,strips){
    const world=([x,y,z])=>{
      const u=x*cos(spin)+z*sin(spin),v=z*cos(spin)-x*sin(spin);
      return plus(centers[k],[u*cos(tilt)-y*sin(tilt),u*sin(tilt)+y*cos(tilt),v]);
    };
    let prev=null;
    for(const [x,z,h,slope,turns,f] of strips){
      const n=turns?Math.round(turns*28):26,side=h>0?1:-1;
      let ca,cb;
      for(let j=0;j<=n;j++){
        const t=j/n,r=turns?20:0,th=f+tau*turns*t;
        const off=turns?0:7*sin(PI*t);
        const p=[x+slope*(t-.5)+r*cos(th)+off,h*(t-.5),z+r*sin(th)+8*sin(PI*t+f)];
        const width=turns?10.7:j===n?.12:(t<.78?12:t<.81?23:23*(1-t)/.19);
        const twist=f*.32+2.1*(t-.5);
        const axis=turns?unit([.29*sin(th)+slope/abs(h),side,-.29*cos(th)]):[cos(twist),0,sin(twist)];
        const a=vertex(world(plus(p,axis,width))),b=vertex(world(plus(p,axis,-width)));
        if(j){
          pieces.push({k,a:ca,b:cb,c:b,d:a,w:0});
        }else if(prev){
          let v=vertex(world(prev));
          for(let m=1;m<=18;m++){
            const q=m/18,pt=plus(plus(prev,plus(p,prev,-1),q),[12*cos(f),side*-25,12*sin(f)],4*q*(1-q));
            const next=vertex(world(pt));tube(k,v,next,7.7);v=next
          }
        }
        ca=a;cb=b;if(j===n)prev=p
      }
    }
  }
  protein(0,-.39,.36,[[-48,4,109,17,2.75,1.2],[7,-34,-119,-26,2.9,4.1],[47,5,104,9,2.5,2.3],[3,40,-92,21,0,2.4]]);
  protein(1,.55,-.25,[[-50,-11,106,-4,2.5,3.7],[-20,28,-103,7,0,1.3],[14,31,103,2,0,1.3],[46,-3,-111,-16,2.6,1.7],[5,-48,89,20,0,2.7]]);
  protein(2,-.93,.24,[[-52,-9,98,10,0,3.2],[-20,-22,-98,-11,0,3.1],[22,-37,92,-6,2.3,1.9],[39,20,-121,-38,2.9,4],[-21,36,96,-16,2.3,2.4]]);
  window.strand58=(g,s)=>{
    const phase=s.phase*tau, yaw=s.yaw+.025*sin(phase), pitch=s.pitch+.022*cos(phase);
    const C=cos(yaw),S=sin(yaw),T=sin(pitch),U=cos(pitch),zoom=1-.45*abs(pitch);
    const view=([x,y,z])=>{
      const h=z*C-x*S,j=h*U+y*T,scale=zoom*1830/(1830-j);
      return [480+scale*(x*C+z*S),300+scale*(y*U-h*T),j,scale]
    };
    const bodies=centers.map(view),p=points.map(view);
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()};
    const line=(x,y,a,b,w,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
    const glow=(x,y,r,c)=>{const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,b)};
    g.save();g.globalAlpha=1;g.lineJoin=g.lineCap='round';
    g.fillStyle='#061625';g.fillRect(0,0,960,600);
    glow(160,80,660,'#1b62748c');glow(877,512,560,'#11576b75');
    for(let i=0;i<125;i++)dot(480+479*sin(i*177.15),300+299*sin(i*54.39),.5+i%5*.18,'#b5edff3c');
    bodies.forEach(([x,y,z,q],k)=>{
      const active=s.index===k;
      glow(x,y,q*168,colors[k]+(active?'65':s.hover===k?'42':'1c'));
      if(active||s.hover===k){
        g.beginPath();g.arc(x,y,q*102,0,tau);g.strokeStyle=colors[k]+(active?'b3':'80');g.lineWidth=active?2:1.6;g.setLineDash([3,7]);g.stroke();g.setLineDash([])
      }
    });
    for(const f of pieces)f.z=f.w?(p[f.a][2]+p[f.b][2])*.5:(p[f.a][2]+p[f.b][2]+p[f.c][2]+p[f.d][2])*.25;
    pieces.sort((a,b)=>a.z-b.z);
    const shade=(c,l)=>c[max(0,min(127,Math.round(l)))];
    for(const f of pieces){
      const {k,z}=f,a=p[f.a],b=p[f.b],c=shades[k],q=a[3];
      const l= (z-(k===3?0:bodies[k][2]))*(k===3?.047:.18)+(s.index===k?7:0);
      if(f.w){
        const w=f.w*q,h=w*.15;
        line(a[0],a[1],b[0],b[1],w,shade(c,l+(k===3?72:60)));
        line(a[0],a[1]-h,b[0],b[1]-h,w*.72,shade(c,l+93));
        line(a[0],a[1]-2*h,b[0],b[1]-2*h,w*.23,shade(c,l+119));
      }else{
        const d=p[f.d],e=p[f.c],n=unit(cross(plus(b,a,-1),plus(d,a,-1)));
        const light=(n[2]<0?-1:1)*(.71*n[2]-.55*n[1]-.42*n[0]);
        const bright=l+57+37*light+9*abs(n[2]);
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(e[0],e[1]);g.lineTo(d[0],d[1]);g.closePath();
        g.fillStyle=g.strokeStyle=shade(c,bright);g.lineWidth=1.2;g.fill();g.stroke();
        line(a[0],a[1],d[0],d[1],2.15*q,shade(c,bright+19));
        line(b[0],b[1],e[0],e[1],2.65*q,shade(c,bright-25))
      }
    }
    const marks=[];
    g.textAlign='center';g.textBaseline='middle';g.font='bold 33px Arial, sans-serif';
    for(let k=0;k<3;k++){
      const [cx,cy,z,q]=bodies[k],r=q*82,sel=k===s.index,col=colors[k];
      let best=-Infinity,x,y;
      // Score candidate callouts against the entire projected scene, including the strand.
      for(let i=0;i<36;i++){
        const t=i*tau/36,dx=cos(t),dy=sin(t),u=cx+(r+52)*dx,v=cy+(r+52)*dy;
        if(u<42||u>918||v<42||v>558)continue;
        let score=dx*(cx-480)*.05+dy*(cy-300)*.07+6*dx*dy;
        for(const m of marks)score-=max(0,95-Math.hypot(u-m.x,v-m.y))*100;
        for(const b of bodies)score-=max(0,b[3]*90+48-Math.hypot(u-b[0],v-b[1]))*2;
        for(const j of track){const a=p[j];score-=max(0,64-Math.hypot(u-a[0],v-a[1]))*.55}
        if(score>best){best=score;x=u;y=v}
      }
      marks.push({x,y,cx,cy,r});
      const a=cx+(x-cx)*.52,b=cy+(y-cy)*.52;
      line(a,b,x,y,5,'#0716299c');line(a,b,x,y,2.1,col);dot(a,b,4,col);
      if(sel||s.hover===k)dot(x,y,37,col+'42');
      dot(x,y,31,col);dot(x,y,28,sel?col:s.hover===k?'#25435a':'#0a2034');
      g.fillStyle=sel?'#071727':col;g.fillText('ABC'[k],x,y+1.4);
    }
    g.restore();return marks;
  };
})();
