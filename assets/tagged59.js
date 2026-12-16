/* Original schematic geometry, in arbitrary units. No structure or sequence data. */
(() => {
  'use strict';
  const {sin,cos,sqrt,PI,abs,min,max}=Math, tau=2*PI;
  const plus=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]];
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=([x,y,z])=>{const d=sqrt(x*x+y*y+z*z)||1;return [x/d,y/d,z/d]};
  const centers=[174,480,786];
  const colors=['#6ce4cb','#bca7ff','#ffc58d'];
  const shades=colors.map(color=>{
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    return Array.from({length:128},(_,i)=>'rgb('+rgb.map((v,k)=>{
      const f=i/94, floor=[4,19,35][k];
      return Math.round(f<=1?floor+(v-floor)*f:v+(255-v)*(f-1)*2.85)
    }).join(',')+')')
  });
  const points=[],pieces=[],bottom=[],tracks=[[],[],[]];
  let site=0;
  function vertex(p){points.push([...p,site]);return points.length-1}
  function tube(k,a,b,w){pieces.push({k,a,b,w})}
  // Local alpha ribbons and twisted sheet arrows, linked by curved loops.
  function protein(k,tilt,spin,strips){
    site=k;
    const world=([x,y,z])=>{
      const u=x*cos(spin)+z*sin(spin),v=z*cos(spin)-x*sin(spin);
      return [(u*cos(tilt)-y*sin(tilt))*1.20,(u*sin(tilt)+y*cos(tilt))*1.20,v*1.20];
    };
    let prev=null,low=[0,-Infinity,0];
    for(const [x,z,h,slope,turns,f] of strips){
      const n=turns?Math.round(turns*28):26,side=h>0?1:-1;
      let ca,cb;
      for(let j=0;j<=n;j++){
        const t=j/n,r=turns?20:0,th=f+tau*turns*t;
        const off=turns?0:7*sin(PI*t);
        const p=[x+slope*(t-.5)+r*cos(th)+off,h*(t-.5),z+r*sin(th)+8*sin(PI*t+f)];
        const p3=world(p);if(p3[1]>low[1])low=p3;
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
    bottom[k]=low;
  }
  protein(0,-.47,.16,[[-48,9,105,14,2.7,1.8],[-12,-37,-105,-34,2.8,4.1],[38,1,119,15,2.8,2],[6,38,-91,32,0,2.8]]);
  protein(1,.39,-.62,[[-56,-6,89,-17,2.1,4],[-23,9,-107,2,0,1.15],[7,21,118,5,0,1.25],[41,9,-98,-14,0,1.1],[19,-42,83,28,2.3,2.7]]);
  protein(2,-.97,.20,[[-46,-14,91,22,0,2.1],[-15,-24,-88,-13,0,2.5],[21,-37,106,-12,2.7,2.8],[43,24,-104,16,2.6,4],[-18,32,117,-17,2.8,2.4]]);

  // The three decorative stripe motifs correspond to the swatches in the key.
  const patterns=['312112131122','211223111312','121311212221'];
  patterns.forEach((pattern,k)=>{
    site=k;
    const turn=[.3,1.25,-.53][k],bow=[-15,13,-9][k];
    const center=t=>[bow*sin(t*PI),139+t*155,7*sin(t*PI*2+turn)];
    const edge=(t,d)=>plus(center(t),[27*cos(turn+tau*t),0,27*sin(turn+tau*t)],d);
    const anchor=bottom[k],end=edge(0,1);
    let v=vertex(anchor);
    for(let i=1;i<=20;i++){
      const t=i/20,q=plus(plus(anchor,plus(end,anchor,-1),t),[15,3,-11],sin(t*PI));
      const u=vertex(q);tube(k,v,u,6.5);v=u;
    }
    for(let i=0;i<12;i++){
      const t=(i+.5)/12;
      const a=vertex(edge(t,-1)),b=vertex(edge(t,1)),w=Number(pattern[i])*2.8+.5;
      pieces.push({k,a,b,w,rung:true});
      tracks[k].push([a,b]);
    }
    for(const sign of [-1,1]){
      let a=vertex(edge(0,sign));
      for(let i=1;i<=64;i++){
        const b=vertex(edge(i/64,sign));
        pieces.push({k,a,b,w:9.5,rail:sign});a=b
      }
    }
  });
  // Synchronized local rotation keeps all three tagged proteins in view.
  window.tagged59=(g,s)=>{
    const phase=s.phase*tau,yaw=s.yaw+.042*sin(phase),pitch=s.pitch+.026*sin(phase);
    const C=cos(yaw),S=sin(yaw),T=sin(pitch),U=cos(pitch);
    const cy=218,tips=[null,null,null];
    const p=points.map(([x,y,z,k])=>{
      const h=z*C-x*S,j=h*U+y*T,scale=1700/(1700-j);
      const dx=scale*(x*C+z*S),v=cy+scale*(y*U-h*T);
      const cost=v+dx*dx/30;
      if(!tips[k]||cost<tips[k].cost)tips[k]={x:centers[k]+dx,y:v,cost};
      return [centers[k]+dx,v,j,scale]
    });
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()};
    const line=(x,y,a,b,w,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
    const glow=(x,y,r,c)=>{const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,b)};
    g.save();g.globalAlpha=1;g.lineJoin=g.lineCap='round';
    g.fillStyle='#061625';g.fillRect(0,0,960,560);
    glow(160,80,660,'#1b62748c');glow(877,512,560,'#11576b75');
    for(let i=0;i<125;i++)dot(480+479*sin(i*177.15),280+279*sin(i*54.39),.5+i%5*.18,'#b5edff3c');

    centers.forEach((x,k)=>{
      const active=s.index===k;
      glow(x,cy,181,colors[k]+(active?'69':s.hover===k?'49':'22'));
      if(active||s.hover===k){
        glow(x,424,123,colors[k]+(active?'34':'18'));
        g.beginPath();g.arc(x,cy,118,0,tau);g.strokeStyle=colors[k]+(active?'ce':'8c');g.lineWidth=active?2.25:1.7;g.setLineDash([3,7]);g.stroke();g.setLineDash([])
      }
    });
    for(const f of pieces)f.z=f.w?(p[f.a][2]+p[f.b][2])*.5:(p[f.a][2]+p[f.b][2]+p[f.c][2]+p[f.d][2])*.25;
    pieces.sort((a,b)=>a.z-b.z);
    const shade=(c,l)=>c[max(0,min(127,Math.round(l)))];
    for(const f of pieces){
      const {k,z}=f,a=p[f.a],b=p[f.b],c=shades[k],q=a[3];

      const l=max(-17,min(17,(z-T*((f.rail||f.rung)?220:0))*.19))+(s.index===k?6:0);
      if(f.rung){
        line(a[0],a[1],b[0],b[1],f.w*q,shade(c,l+91));
      }else if(f.w){
        const w=f.w*q,h=w*.15,ref=f.rail===1?7:0;
        line(a[0],a[1],b[0],b[1],w,shade(c,l+63+ref));
        line(a[0],a[1]-h,b[0],b[1]-h,w*.72,shade(c,l+90+ref));
        line(a[0],a[1]-2*h,b[0],b[1]-2*h,w*.23,shade(c,l+116));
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
    g.textAlign='center';g.textBaseline='middle';g.font='bold 36px Arial, sans-serif';
    const marks=centers.map((cx,k)=>{
      const col=colors[k],sel=k===s.index,x=cx,y=54;
      if(sel){
        tracks[k].forEach(([a,b],i)=>{
          const d=abs((i+.5)/12-s.phase);
          if(d>.15)return;
          const h=(1-d/.15)*sin(phase*.5);
          const A=p[a],B=p[b];
          g.globalAlpha=h;
          glow((A[0]+B[0])/2,(A[1]+B[1])/2,47,col+'9f');
          line(A[0],A[1],B[0],B[1],4,'#f7ffff');
          g.globalAlpha=1;
        });
      }
      const tip=tips[k];
      line(tip.x,tip.y,x,y,5,'#0716299c');line(tip.x,tip.y,x,y,2.3,col);dot(tip.x,tip.y,4,col);
      if(sel||s.hover===k)dot(x,y,43,col+'44');
      dot(x,y,37,col);dot(x,y,34,sel?col:s.hover===k?'#25435a':'#0a2034');
      g.fillStyle=sel?'#071727':col;g.fillText(['I','II','III'][k],x,y+1.7);
      return {x,y,cx,cy,r:104}
    });
    g.restore();return marks;
  };
})();
