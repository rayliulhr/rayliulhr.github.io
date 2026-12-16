/* Original, synthetic LC–MS landscape. Coordinates are orthographic in 3D;
   all drawing, including marker placement, uses a logical 960 x 600 view. */
(() => {
  'use strict';
  const {PI,exp,cos,sin,abs,max,min,hypot,sqrt}=Math, tau=2*PI;
  // m/z, retention time (min), area of run 1, temporal standard deviation (min).
  const ions=[[655,5.4,72,.72],[485,8.4,54,.66],[765,9.6,63,.90],[825,3.0,48,.60]];
  const peaks=ions.map(([m,t,area,sd])=>[(m-400)/500,t/12,area/(sqrt(tau)*sd),sd/12]);
  const gauss=u=>exp(-.5*u*u);
  const signal=([,t,h,sd],z)=>h*gauss((z-t)/sd);
  // Quiet background features, each with an independent Gaussian envelope.
  const cloud=peaks.concat([
    [.06,.31,8,.053],[.098,.86,10,.055],[.211,.18,13,.077],
    [.284,.50,10,.067],[.325,.32,6,.038],[.387,.83,15,.059],
    [.43,.62,6,.035],[.585,.23,9,.044],[.624,.705,13,.068],
    [.686,.13,6,.044],[.787,.52,9,.05],[.915,.6,13,.058],[.952,.39,6,.04]
  ]);
  // Sparse samples resolve the apex and both flanks of each narrow mass peak.
  const mass=[0,...cloud.flatMap(([x],i)=>[-3.4,-2,-1.35,-.85,-.45,0,.45,.85,1.35,2,3.4]
    .map(v=>x+v*(i<4 ? .008:.005))).sort((x,y)=>x-y),1];
  const steps=40;
  const strips=Array.from({length:steps+1},(_,j)=>{
    const z=j/steps;
    const amps=cloud.map(p=>signal(p,z));
    return mass.map(x=>cloud.reduce((sum,p,i)=>sum+amps[i]*gauss((x-p[0])/(i<4 ? .008:.005)),0));
  });
  const count=144;
  const histories=cloud.map(p=>Array.from({length:count+1},(_,k)=>signal(p,k/count)));
  const clamp=(x,l,h)=>min(max(x,l),h);
  const green='#71f5dc', amber='#ffca77';
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  // Place labels independently of the selected peak to avoid jumps on selection.
  function markers(tips,avoid){
    const labels=[];
    for(let i=0;i<4;i++){
      const p=tips[i],sign=p.x<480?-1:1;
      let best,score=Infinity;
      for(let r=59;r<278;r+=22){
        if(r>score) break;
        for(let k=0;k<24;k++){
          const a=(k%2?1:-1)*sign*Math.ceil(k/2)*tau/24;
          const q={x:p.x+r*sin(a),y:p.y-r*cos(a)};
          if(q.x<40||q.x>920||q.y<39||q.y>561) continue;
          if(labels.some(l=>dist(q,l)<92)||avoid.some(l=>dist(q,l)<72)) continue;
          let cost=r+15*(1-cos(a))+.18*k;
          for(let j=0;j<4;j++){
            if(j===i)continue;
            cost+=max(0,67-dist(q,tips[j]))*4;
            const u=clamp(((tips[j].x-p.x)*sin(a)-(tips[j].y-p.y)*cos(a))/r,0,1);
            const d=hypot(q.x*u+p.x*(1-u)-tips[j].x,q.y*u+p.y*(1-u)-tips[j].y);
            cost+=max(0,20-d)*2;
          }
          if(cost<score){best=q;score=cost}
        }
      }
      labels.push(best||{x:105+i*240,y:44});
    }
    return labels;
  }
  window.spectrum58=(g,s)=>{
    const yaw=.425+s.yaw,pitch=.56+clamp(s.pitch,-.36,.46);
    const a=cos(yaw),b=sin(yaw),u=sin(pitch),v=cos(pitch);
    const depth=(abs(b)*318+abs(a)*209)*u;
    const scale=min(1,219/depth),baseY=354-max(0,depth*scale-184)*.98;
    // Orthogonal world axes, m/z, retention time, intensity.
    const mx=636*a*scale,my=636*b*u*scale,tx=418*b*scale,ty=-418*a*u*scale,hy=5.45*v*scale;
    const X=480-(mx+tx)/2,Y=baseY-(my+ty)/2;
    const P=(x,z,h=0)=>({x:X+mx*x+tx*z,y:Y+my*x+ty*z-hy*h});
    const stroke=(color,width=1)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke()};
    const fill=c=>{g.fillStyle=c;g.fill()};
    const line=(p,q,c,w=1)=>{g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);stroke(c,w)};
    const dot=(p,r,c)=>{g.beginPath();g.arc(p.x,p.y,r,0,tau);fill(c)};
    const glow=(p,r,c)=>{
      const grad=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');dot(p,r,grad);
    };
    const label=(p,t,c,font)=>{
      g.font=font;g.fillStyle=c;g.fillText(t,p.x,p.y+1);
    };
    const alpha=(c,f)=>c+Math.round(f*255).toString(16).padStart(2,'0');
    const idx=s.index,focus=peaks[idx],follow=s.stage>0,z=clamp(s.phase,0,1);
    const tips=peaks.map(([x,t,h])=>P(x,t,h));
    g.save();
    g.globalAlpha=1;g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
    g.direction='ltr';g.setLineDash([]);
    const bg=g.createLinearGradient(0,0,900,600);
    bg.addColorStop(0,'#0c293e');bg.addColorStop(.56,'#071727');bg.addColorStop(1,'#0a2333');
    g.fillStyle=bg;g.fillRect(0,0,960,600);
    glow({x:438,y:258},440,'#13607c52');
    for(let i=1;i<=92;i++)dot({x:480*(1+sin(i*177.15)),y:300*(1+sin(i*54.39))},.45+i%4*.22,'#b9e7ff38');

    const corners=[P(0,0),P(1,0),P(1,1),P(0,1)];
    g.beginPath();corners.forEach(p=>g.lineTo(p.x,p.y));g.closePath();fill('#12415b72');stroke('#74a8bb80',1.7);
    g.beginPath();
    for(let i=1;i<=11;i++){
      if(i<10){const p=P(i/10,0);g.moveTo(p.x,p.y);g.lineTo(p.x+tx,p.y+ty)}
      const q=P(0,i/12);g.moveTo(q.x,q.y);g.lineTo(q.x+mx,q.y+my);
    }
    stroke('#a8d7e42f',1.15);
    const axes=[];
    function arrow(p,dx,dy){
      const q={x:p.x+dx,y:p.y+dy},l=hypot(dx,dy),cx=dx/l,cy=dy/l;
      line(p,q,'#bddce9',2.1);
      for(const j of [-1,1])line(q,{x:q.x-9*cx+j*4.5*cy,y:q.y-9*cy-j*4.5*cx},'#bddce9',2.1);
    }
    function axis(p,dx,dy,t){
      const len=hypot(dx,dy),cx=dx/len,cy=dy/len;
      const dir=(p.y-baseY)*cx-(p.x-480)*cy>=0?1:-1;
      const q={x:p.x-dir*cy*34,y:p.y+dir*cx*34};axes.push(q);
      g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(cy,cx)+(cx<0?PI:0));
      const w=t==='t'?17:32,sg=cx<0?-1:1;
      label({x:-24*sg,y:0},t,'#dbf2fb','italic 600 29px Georgia, serif');
      arrow({x:sg*(w-15),y:0},sg*41,0);g.restore();
    }
    axis(P(.5,a>=0?0:1),mx,my,'m/z');axis(P(b>=0?1:0,.5),tx,ty,'t');
    const left=corners.reduce((p,q)=>q.x<p.x?q:p);
    const il={x:left.x-24,y:max(32,left.y-108)};
    axes.push(il);arrow({x:il.x,y:il.y+105},0,-79);label(il,'I','#dbf2fb','italic 600 30px Georgia, serif');

    // Draw the spectra back to front. Near edge-on views also reveal the
    // chromatographic envelopes so the surface remains legible at a quarter turn.
    const side=clamp((.46-abs(a))/.34,0,1);
    const gradient=g.createLinearGradient(0,100,0,507);
    gradient.addColorStop(0,'#1c898f');gradient.addColorStop(.45,'#125064');gradient.addColorStop(1,'#0d293f');
    for(let j=0;j<=steps;j++){
      const k=a>=0?steps-j:j,heights=strips[k],f=j/steps;
      const p=P(0,k/steps);
      g.beginPath();g.moveTo(p.x,p.y);
      for(let i=1;i<mass.length;i++)g.lineTo(p.x+mx*mass[i],p.y+my*mass[i]-hy*heights[i]);
      g.globalAlpha=(.87-side*.78)*(follow ? .79:1);fill(gradient);
      g.globalAlpha=(.45+.55*f)*(follow ? .4:.86)*(1-.76*side);
      stroke('#74f5da',1.15+f*.7);
    }
    g.globalAlpha=1;
    function envelope(i){
      const series=histories[i],p=P(cloud[i][0],0);
      g.beginPath();g.moveTo(p.x,p.y);
      for(let j=1;j<=count;j++)g.lineTo(p.x+tx*j/count,p.y+ty*j/count-series[j]*hy);
    }
    if(side>0){
      const order=cloud.map((_,i)=>i).sort((i,j)=>b*(cloud[i][0]-cloud[j][0]));
      for(const i of order){
        if(i===idx)continue;
        envelope(i);g.globalAlpha=side*(follow ? .26:.64);fill('#0f555d');stroke(green,2.2);
      }
      g.globalAlpha=1;
    }
    for(let i=0;i<4;i++){
      if(i===idx)continue;
      const hot=i===s.hover;
      envelope(i);fill(hot?'#47ead593':'#4ae9d325');stroke(hot?'#c2fff2':alpha(green,follow ? .43:.82),hot?4:2.25);
    }
    // Amber is the extracted trace. It uses the same analytic signal as the
    // time slices and the linked chart, never an interpolated pixel path.
    const x=focus[0],tip=tips[idx],dotPos=P(x,z,signal(focus,z)),foot=P(x,z);
    glow(tip,96,'#ffc46b36');
    const warmth=g.createLinearGradient(0,tip.y,0,tip.y+focus[2]*hy);
    warmth.addColorStop(0,follow?'#ffe198ea':'#ffc262d9');warmth.addColorStop(1,follow?'#ff981953':'#ffb23a22');
    envelope(idx);fill(warmth);stroke('#ffae3f3b',follow?15:10);stroke('#623d29',follow?7:5.7);stroke(amber,follow?4.9:3.7);
    if(follow){
      for(let j=0;j<=steps;j++){
        const t=j/steps,p=P(x,t,signal(focus,t));
        if(signal(focus,t)>.1)line(P(x,t),p,'#ffcf8177',1.7);
        dot(p,2.4,'#ffebba');
      }
    }
    line(foot,dotPos,'#ffedbf',2.2);
    glow(dotPos,38,'#ffbe537f');dot(dotPos,9,'#76491e');dot(dotPos,6.9,'#fff4c7');

    const pins=markers(tips,axes);
    for(let i=0;i<4;i++){
      const c=i===idx?amber:green;
      line(tips[i],pins[i],'#06172fcc',5.3);
      line(tips[i],pins[i],c,2.2);
      dot(tips[i],6.6,'#072034');dot(tips[i],4.25,c);
    }
    pins.forEach((p,i)=>{
      const selected=i===idx,hot=i===s.hover,c=selected?amber:green;
      if(selected||hot)glow(p,49,selected?'#ffbd57bb':'#78f8dcc2');
      dot(p,28,'#071a2b');dot(p,24,selected?amber:hot?'#9dffef':'#0c3545');stroke(c,3);
      if(selected||hot){g.beginPath();g.arc(p.x,p.y,31,0,tau);stroke(c,2)}
      label(p,'ABCD'[i],selected||hot?'#092435':'#b2fff0','bold 30px Arial, sans-serif');
    });
    g.restore();
    // Keep a time-ordered screen polyline alongside each callout so the host
    // can hit-test the signal itself and scrub by scan time without reprojecting.
    return pins.map(({x,y},i)=>({
      x,y,cx:tips[i].x,cy:tips[i].y,
      curve:histories[i].map((h,j)=>P(peaks[i][0],j/count,h))
    }));
  };
  window.spectrum58.ions=ions;
})();
