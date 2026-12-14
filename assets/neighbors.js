/* PafA: one C-alpha per observed residue. No bonds across missing coordinates. */
(() => {
  const root = document.querySelector('[data-pafa]');
  if (!root) return;
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = root.querySelector('.paPause');
  const buttons = [...root.querySelectorAll('.paModes button')];
  const side = 520, tau = 2*Math.PI;
  let angle = -.25, tilt = -.31, mode = 1, play = !reduce.matches;
  let visible = false, drag = null, raf = 0, last = 0, scene, loading;
  let points, sites, beads;
  const colors = [
    ['#e3fbff','#7edff3','#2677af','#103d66','#67b7dd'],
    ['#effffd','#9af4ec','#29acb9','#0c506f','#77dbe1'],
    ['#fffde5','#ffdd87','#f49237','#a34421','#ffc065'],
    ['#ffffff','#fff','#defbff','#7fbddc','#e0ffff']
  ];
  // Bake glass shading once. Sprite depth is computed afresh as the model turns.
  function orb(c) {
    const img = document.createElement('canvas');
    img.width = img.height = 80;
    const g = img.getContext('2d'), [white, light, mid, dark, edge] = c;
    const gradient = g.createRadialGradient(31,27,0,40,40,32);
    [white, light, mid, dark, edge].forEach((color,i)=>gradient.addColorStop([0,.22,.60,.88,1][i],color));
    g.fillStyle=gradient;
    g.beginPath(); g.arc(40,40,32,0,tau); g.fill();
    g.fillStyle='#ffffffac';
    g.beginPath(); g.ellipse(29,22,10,4,-.6,0,tau); g.fill();
    g.strokeStyle=white; g.lineWidth=1.6;
    g.beginPath(); g.arc(40,40,29,.62,1.6); g.stroke();
    return img;
  }
  const art = colors.map(orb);
  function prepare(data) {
    scene = data;
    points = data.trace.map(([id,x,y,z])=>({id,x:x+3,y:y+29,z:z-26,group:id<240?0:1}));
    sites = new Map(points.map(p=>[p.id,p]));
    // Smooth the tubes between measured points, only for display.
    beads = [];
    for (const p of points) {
      beads.push({...p, joint:true});
      const q=sites.get(p.id+1);
      if (!q) continue;
      const a=sites.get(p.id-1)||p, b=sites.get(p.id+2)||q;
      for(let k=1;k<4;k++){
        const t=k/4, bead={group:p.group};
        for(const axis of ['x','y','z']){
          const A=a[axis],B=p[axis],C=q[axis],D=b[axis];
          bead[axis]=B+.5*t*(C-A+t*(2*A-5*B+4*C-D+t*(3*(B-C)+D-A)));
        }
        beads.push(bead);
      }
    }
    root.classList.add('paReady');
    canvas.tabIndex=0;
    root.querySelectorAll('[data-pa-control]').forEach(el=>el.hidden=false);
    choose(mode);
    resize();
    sync();
  }
  function choose(m){
    mode=m;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===m)));
    root.dataset.mode=String(m);
    if(!scene)return;
    const output=root.querySelector('.paIds');
    if(output)output.textContent=scene.near[m].join(' · ');
    paint();
  }
  function paint(){
    if (!scene) return;
    const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    ctx.clearRect(0,0,side,side);
    for(const p of beads){
      const d=p.z*ca-p.x*sa;
      p.depth=p.y*st+d*ct;
      const f=5.53*(1+p.depth*.002);
      p.u=260+(p.x*ca+p.z*sa)*f; p.v=260+(p.y*ct-d*st)*f;
      if(p.joint)sites.set(p.id,p);
    }
    beads.sort((a,b)=>a.depth-b.depth);
    for(const p of beads){
      const l=Math.max(.12,Math.min(1,.52+p.depth*.019));
      ctx.globalAlpha=l;
      const r=(p.joint?10.5:5.6)*(.84+l*.22);
      ctx.drawImage(art[p.group],p.u-r,p.v-r,2*r,2*r);
    }
    // Keep selected positions legible even on the far side of the fold.
    ctx.globalAlpha=1;
    const anchor=sites.get(scene.site);
    const highlight=scene.near[mode].map(i=>sites.get(i));
    ctx.strokeStyle='#ffe3a4a0'; ctx.lineWidth=1.3; ctx.setLineDash([3,4]);
    for(const p of highlight){
      ctx.beginPath(); ctx.moveTo(anchor.u,anchor.v); ctx.lineTo(p.u,p.v);ctx.stroke();
    }
    ctx.setLineDash([]);
    for(const p of [...highlight,anchor]){
      const center=p===anchor;
      const r=center?15:11.75;
      const aura=ctx.createRadialGradient(p.u,p.v,3,p.u,p.v,23);
      aura.addColorStop(0,center?'#efffffba':'#ffb0439e');aura.addColorStop(1,'#ffbf3300');
      ctx.fillStyle=aura;ctx.fillRect(p.u-23,p.v-23,46,46);
      ctx.drawImage(art[center?3:2],p.u-r,p.v-r,2*r,2*r);
    }
    ctx.strokeStyle='#ffffffda';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(anchor.u,anchor.v,16,0,tau);ctx.stroke();
  }
  function resize(){
    const w=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio||1));
    if(!w)return;
    if(w!==canvas.width){canvas.width=canvas.height=w;ctx.setTransform(w/side,0,0,w/side,0,0);}
    paint();
  }
  function tick(t){
    if(!last)last=t;
    const dt=t-last;
    if(dt>=32){angle+=Math.min(dt,68)*.000123; last=t;paint();}
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    pause.setAttribute('aria-label',play?pause.dataset.pause:pause.dataset.resume);
    pause.classList.toggle('paused',!play);
    if(scene&&visible&&play&&!drag&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function load(){
    if(loading||scene)return;
    loading=fetch('projects/pafa/trace.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
      .then(prepare).catch(()=>{loading=null;root.classList.remove('paReady')});
  }
  const observe=new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    if(visible)load();
    else drag=null;
    sync();
  });
  observe.observe(canvas);
  // On a deep link, load even if the text above the model fills the viewport.
  function arrive(){if(location.hash==='#pafa')load()}
  arrive();
  window.addEventListener('hashchange',arrive);
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{play=!reduce.matches;sync()});
  pause.addEventListener('click',()=>{play=!play;sync()});
  buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!scene)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,t:tilt};sync();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(e.pointerType==='touch'&&!drag.horizontal){
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
      if(Math.max(dx,dy)<8)return;
      if(dy>=dx){endDrag(e);return;}
      drag.horizontal=true;
    }
    angle=drag.a+(e.clientX-drag.x)*5/canvas.clientWidth;
    tilt=drag.t-(e.clientY-drag.y)*4/canvas.clientWidth;paint();
  });
  function endDrag(e){
    if(drag?.id===e.pointerId){drag=null;sync();}
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endDrag);
  canvas.addEventListener('keydown',e=>{
    if(!scene||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    angle+=e.key==='ArrowRight' ? .17 : e.key==='ArrowLeft' ? -.17 : 0;
    tilt+=e.key==='ArrowDown' ? -.17 : e.key==='ArrowUp' ? .17 : 0;
    paint();
  });
})();
