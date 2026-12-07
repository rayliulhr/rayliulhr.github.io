(() => {
  // Keep bookmarks to clips and transcripts that once lived on the events page.
  function follow() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('a.hsMoved')) {
      const dest = new URL(target.href);
      dest.search = location.search;
      location.replace(dest.href);
    } else if (target?.matches('details.hsMaking')) target.open = true;
  }
  follow();
  addEventListener('hashchange', follow);

  const sky = document.querySelector('.hsSky');
  if (!sky) return;
  const canvas = sky.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = sky.querySelector('.hsMotion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = true, angle = .54, frame = 0, last = 0;
  let target = 0, tilt = 0, width = 0, height = 0;
  // A decorative double helix. Depth, focus and projection come from the same
  // coordinates as it turns. Bake the fine speckled texture into small sprites.
  let seed = 381;
  function random() { seed = (Math.imul(1664525,seed)+1013904223) >>> 0; return seed / 4294967296; }
  const sprite = (color,blur) => {
    const c = document.createElement('canvas'); c.width=c.height=64;
    const g=c.getContext('2d'), grad=g.createRadialGradient(30,27,0,32,32,32);
    for (const [r,a] of (blur?[[0,.62],[.32,.32],[1,0]]:[[0,.97],[.38,.74],[.5,.3],[.57,.08],[1,0]]))
      grad.addColorStop(r,'rgba('+color+','+a+')');
    g.fillStyle=grad;g.fillRect(0,0,64,64);return c;
  };
  const mist = sprite('38,199,201',true), lights = ['34,134,150','39,212,214','128,249,240','224,255,254'].map(c=>sprite(c,false));
  const dust=Array.from({length:190},()=>[random(),random(),random(),random()]);
  const tau = Math.PI*2, points=[];
  // Two staggered backbones, connected by regularly spaced rungs.
  for(let i=-21;i<=21;i++){
    for(let j=0;j<10;j++) for(let strand=0;strand<2;strand++){
      const t=(i+j/10)/10.5, phase=strand*2.66;
      points.push([t,phase,1,0,0,0,0,.020,1]);
      for(let k=0;k<8;k++){
        const r=.035*Math.sqrt(random()), a=tau*random();
        points.push([t+(random()-.5)*.023,phase,1,0,r*Math.sin(a),r*Math.cos(a),(random()-.5)*.03,.0017+random()**4*.010,random()]);
      }
    }
    for(let k=1;k<45;k++){
      const mix=k/45;
      points.push([i/10.5,0,1-mix,mix,0,0,0,.0065+random()*.003,random()*.45]);
    }
  }
  function draw(){
    const m=Math.min(width,height), x0=width*.53, y0=height*.5;
    ctx.clearRect(0,0,width,height);
    for(const [x,y,r,a] of dust){
      const d=(.003+r**5*.03)*m;
      ctx.globalAlpha=.08+a*.38;
      ctx.drawImage(r>.85?mist:lights[1],x*width+Math.sin(angle+y*5)*8,y*height+Math.cos(angle+x*5)*6,d,d);
    }
    const slices=Array.from({length:64},()=>[]);
    for(const [t,p,a,b,dx,dy,dz,r,h] of points){
      const phase=t*tau+angle;
      const u=t*.95+dx, radius=.235;
      const y=radius*(a*Math.cos(phase+p)+b*Math.cos(phase+2.66))+dy;
      const z=radius*(a*Math.sin(phase+p)+b*Math.sin(phase+2.66))+dz+u*.11;
      const perspective=1/(1-z*.46);
      const sx=x0+m*(.57*u+.822*y+.09*u*u)*perspective;
      const sy=y0+m*(-.822*u+.57*y)*perspective;
      if(sx<-.13*m||sx>width+.13*m||sy<-.13*m||sy>height+.13*m)continue;
      const depth=Math.max(0,Math.min(1,(z+.38)/.76));
      slices[Math.floor(depth*63)].push([sx,sy,r*m*perspective,depth,h]);
    }
    for(const layer of slices)for(const [x,y,r,d,h] of layer){
      const size=r*(d<.3?3:1.8);
      if(r>.014*m){
        ctx.globalAlpha=.045+.085*d;
        ctx.drawImage(mist,x-r*3.2,y-r*3.2,r*6.4,r*6.4);
      }
      ctx.globalAlpha=.18+.80*d;
      ctx.drawImage(d<.3?mist:lights[Math.min(3,Math.floor(d*2.7+h*1.55))],x-size/2,y-size/2,size,size);
    }
    ctx.globalAlpha=1;
  }
  function resize(){
    const box=canvas.getBoundingClientRect();
    if (!box.width||!box.height)return;
    const scale=Math.min(devicePixelRatio||1,1.6,1400/Math.max(box.width,box.height));
    width=box.width;height=box.height;
    canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);draw();
  }
  function tick(now){
    if(now-last>=40){
      const dt=Math.min(now-last,100)/1000;
      const delta=(target-tilt)*dt*3;
      tilt+=delta;angle+=dt*.105+delta;last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
    button.title=paused?button.dataset.play:button.dataset.pause;
    button.setAttribute('aria-label',button.title);
    button.querySelector('path').setAttribute('d',paused?'M6 4v16l14-8Z':'M6 5h4v14H6zm8 0h4v14h-4z');
  }
  button.hidden=false;
  button.addEventListener('click',()=>{paused=!paused;sync()});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
  sky.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')target=.7*(e.clientX/innerWidth-.5)});
  sky.addEventListener('pointerleave',()=>{target=0});
  document.addEventListener('visibilitychange',sync);
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(sky);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
  else addEventListener('resize',resize);
  resize();sync();
})();
