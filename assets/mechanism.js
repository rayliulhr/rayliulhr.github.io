// A scrollable, repeating illustration. Positions come from the same
// drawings as the static page. Interpolation and playback speed are artistic.
(() => {
  const box = document.querySelector('.mechanism');
  if (!box) return;
  const tabs = box.querySelector('.stageControls');
  const steps = [...tabs.querySelectorAll('[data-step]')];
  const panels = [...box.querySelectorAll('.stage')];
  const rtl = document.documentElement.dir === 'rtl';
  const language = document.documentElement.lang.toLowerCase();
  const words = ({
    en:['Play','Pause','Replay'], 'zh-hans':['播放','暂停','重播'], 'zh-hant':['播放','暫停','重播'],
    ar:['تشغيل','إيقاف مؤقت','إعادة التشغيل'], de:['Start','Pause','Wiederholen'],
    es:['Reproducir','Pausa','Repetir'], fr:['Lire','Pause','Revoir'],
    hi:['चलाएँ','रोकें','फिर चलाएँ'], id:['Putar','Jeda','Ulangi'],
    it:['Riproduci','Pausa','Rivedi'], ja:['再生','一時停止','もう一度'],
    ko:['재생','일시 정지','다시 재생'], 'pt-br':['Reproduzir','Pausar','Repetir'],
    ru:['Пуск','Пауза','Повторить'], tr:['Oynat','Duraklat','Tekrarla'],
    vi:['Phát','Tạm dừng','Phát lại']
  })[language] || ['Play','Pause','Replay'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const selected = () => Math.max(0,steps.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  tabs.addEventListener('keydown', e => {
    if (!steps.includes(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = steps.indexOf(e.target), d = rtl ? -1 : 1;
    const to = {ArrowLeft:n-d,ArrowRight:n+d,Home:0,End:2}[e.key];
    if (to == null) return;
    e.preventDefault();
    const target = steps[Math.max(0,Math.min(2,to))];
    target.focus(); target.click();
  });
  if (!window.Path2D || !window.ResizeObserver || !window.fetch) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'assemblyFilm';
  canvas.setAttribute('aria-hidden','true');
  const opening=box.closest('.discovery');
  if(opening&&!motion.matches&&innerHeight>620&&opening.querySelector('.spread').offsetHeight+96<=innerHeight)
    opening.classList.add('pinned');
  let loading = false, nearby = false, refresh = null;
  function prepare() {
    if (refresh) { refresh(); return; }
    if (motion.matches) opening?.classList.remove('pinned');
    if (loading || motion.matches || !nearby) return;
    loading = true;
    Promise.all(panels.slice(0,2).map(async panel => {
      const r = await fetch(panel.querySelector('img').src);
      if (!r.ok) throw Error('drawing unavailable');
      return new DOMParser().parseFromString(await r.text(),'image/svg+xml');
    })).then(([start,end]) => {
      // Read only numeric coordinates and path geometry. Never insert fetched markup.
      const pose = el => {
        const [x,y,a] = el.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
        if (![x,y,a].every(Number.isFinite)) throw Error('invalid pose');
        return {x,y,a:a*Math.PI/180};
      };
      const symbols = new Map([...start.querySelectorAll('defs g')].map(g=>
        ['#'+g.id,new Path2D(g.querySelector('path').getAttribute('d'))]));
      const targets = end.querySelectorAll('use');
      const dots = [...start.querySelectorAll('use')].map((el,i) => ({
        from:pose(el), to:pose(targets[i]), alpha:Number(el.getAttribute('opacity')),
        line:symbols.get(el.getAttribute('href')), seed:Math.sin(31*i+1.8)
      }));
      const chains = [...end.querySelectorAll('svg > path')].map(el=>({
        ...pose(el),line:new Path2D(el.getAttribute('d'))
      }));
      if (!dots.length || dots.length !== targets.length || !chains.length ||
          dots.some(p=>!p.line)) throw Error('unsupported drawing');
      install(dots,chains);
    }).catch(() => {
      // Local files, offline cache misses and old browsers retain all three originals.
      box.classList.remove('assemblyReady');opening?.classList.remove('pinned');
    });
  }
  if ('IntersectionObserver' in window) {
    const lazy = new IntersectionObserver(entries => {
      if (entries.some(e=>e.isIntersecting)) { nearby = true; lazy.disconnect(); prepare(); }
    }, {rootMargin:'440px'});
    lazy.observe(box);
    const card=document.querySelector('.tile.research');if(card)lazy.observe(card);
  } else { nearby = true; prepare(); }
  motion.addEventListener?.('change',prepare);

  // The large story and the small card use the same protein positions and paths.
  function drawAssembly(ctx,dots,chains,t,drift,smooth,par){
      const gathering=smooth((t-.12)/.88);
      // A soft field of light behind the drawing has no membrane or hard edge.
      const light=ctx.createRadialGradient(400,190,0,400,190,203);
      light.addColorStop(0,'rgba(154,121,255,'+(.11*gathering)+')');
      light.addColorStop(1,'rgba(154,121,255,0)');
      ctx.fillStyle=light;ctx.fillRect(0,0,800,380);
      ctx.lineWidth=2.25;ctx.strokeStyle='#cdaaff';ctx.fillStyle='#d9bdff';
      for (const {from:a,to:b,alpha,line,seed} of dots) {
        // Small bends soften the trajectories. Each protein lands on its original mark.
        const u=smooth((t-.12-.07*seed)/.8);
        const turn=u*(1-u)*seed;
        const dx=b.x-a.x,dy=b.y-a.y;
        ctx.save();ctx.globalAlpha=alpha;
        ctx.translate(a.x+u*dx-.21*turn*dy+3*Math.sin(drift+seed*9),a.y+u*dy+.21*turn*dx+2.6*Math.cos(drift*.8+seed*17));
        ctx.rotate(a.a+2*turn+.1*Math.sin(drift+seed*13));
        ctx.stroke(line);
        ctx.beginPath();ctx.ellipse(0,0,4.3,3.2,0,0,2*Math.PI);ctx.fill();
        ctx.restore();
      }
      if (par>0) {
        ctx.save();ctx.setLineDash([.1,5.5]);
        for (const q of chains) {
          ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);
          ctx.globalAlpha=par*.7;ctx.lineWidth=8;ctx.strokeStyle='#082835';ctx.stroke(q.line);
          ctx.globalAlpha=par;ctx.lineWidth=5;ctx.strokeStyle='#53f7ed';ctx.stroke(q.line);
          ctx.restore();
        }
        ctx.restore();
      }
  }
  function preview(dots,chains,smooth){
    const card=document.querySelector('.tile.research');
    if(!card)return;
    const film=document.createElement('canvas');
    film.className='fusLoop';film.setAttribute('aria-hidden','true');
    film.width=800;film.height=560;
    const c=film.getContext('2d');if(!c)return;
    let frame=0,clock=3.8,last=0;
    function render(now){
      if(!last||now-last>=42){
        if(last)clock=(clock+Math.min(100,now-last)/1000)%10;
        last=now;
        const t=Math.min(2,Math.max(0,(clock-.55)/3.35));
        const par=smooth((t-.035)/.37)*(1-smooth((t-1.17)/.78));
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,800,560);
        c.save();c.translate(-35,38);c.scale(1.09,1.09);c.lineCap='round';
        drawAssembly(c,dots,chains,t,clock,smooth,par);c.restore();
        const opacity=Math.min(1,(10-clock)*2.5,clock*2.5);
        film.style.opacity=String(opacity);
        card.style.setProperty('--poster',String(1-opacity));
      }
      frame=requestAnimationFrame(render);
    }
    function sync(){
      const play=card.hasAttribute('data-playing')&&!document.hidden&&!motion.matches;
      if(!play){cancelAnimationFrame(frame);last=frame=0}
      else if(!frame)render(performance.now());
    }
    card.append(film);card.classList.add('hasLoop');
    new MutationObserver(sync).observe(card,{attributes:true,attributeFilter:['data-playing']});
    motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);render(performance.now());sync();
  }
  function install(dots,chains) {
    const transport = document.createElement('div');
    transport.className = 'assemblyTransport';
    transport.innerHTML = '<button type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path/></svg><span></span></button><div class="assemblyRail"><input type="range" min="0" max="200" step="1" value="0"></div>';
    const play = transport.querySelector('button');
    const scrub = transport.querySelector('input');
    scrub.setAttribute('aria-label',tabs.getAttribute('aria-label'));
    const icons = [
      'M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z',
      'M5 4H10V20H5ZM14 4H19V20H14Z',
      'M12 3A9 9 0 1 1 3 13H6A6 6 0 1 0 8 7.5L11 11H2V2L6 5.5Q8 3 12 3Z'
    ];
    let t = selected(), frame = 0, mode = -1, syncing = false, active = false;
    const smooth = x => { x=Math.max(0,Math.min(1,x));return x*x*(3-2*x); };
    preview(dots,chains,smooth);
    const phase = x => x<.22 ? 0 : x<1.62 ? 1 : 2;
    const label = play.querySelector('span');
    for (const word of words) {
      const el=document.createElement('span');el.textContent=word;label.append(el);
    }
    function button(m) {
      if (mode===m) return;
      mode=m;
      play.querySelector('path').setAttribute('d',icons[m]);
      [...label.children].forEach((el,i)=>{el.style.visibility=i===m?'visible':'hidden';});
      play.setAttribute('aria-label',words[m]);
    }
    function paint() {
      const scale = canvas.width/800;
      const drift = running ? performance.now()/1250 : still;
      still=drift;
      ctx.setTransform(scale,0,0,canvas.height/380,0,0);
      ctx.clearRect(0,0,800,380);
      ctx.lineCap='round';
      const par=smooth((t-.035)/.37)*(1-smooth((t-1.17)/.78));
      drawAssembly(ctx,dots,chains,t,drift,smooth,par);
      const tick=Math.round(t*100), label=steps[phase(t)].textContent;
      scrub.value=String(tick);
      if (scrub.getAttribute('aria-valuetext')!==label) scrub.setAttribute('aria-valuetext',label);
      scrub.style.setProperty('--elapsed',tick/2+'%');
    }
    function fit() {
      if (!active || !canvas.clientWidth) return;
      const width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2.5));
      if (canvas.width!==width) {canvas.width=width;canvas.height=Math.round(width*380/800);}
      paint();
    }
    function mark(i) {
      if (selected()===i) return;
      syncing=true;
      try { steps[i].click(); } finally { syncing=false; }
    }

    const story=box.closest('.discovery'), scene=story?.querySelector('.scene');
    let manual=false,inView=false,running=false,still=0,offset=0,previous=0,lastScroll=0;
    // The dark interval separates the end of one explanation from the next.
    // Never play the biology backwards to manufacture a seamless loop.
    function show(x,alpha=1){
      t=Math.max(0,Math.min(2,x));mark(phase(t));
      canvas.style.opacity=String(alpha);paint();
    }
    const position=x=>x<=0?0:x>=2?10:x*4+1.25;
    function freeze(){
      cancelAnimationFrame(frame);frame=0;running=false;previous=0;button(0);
    }
    function tick(now){
      if(!running)return;
      if(previous && now-previous<30){frame=requestAnimationFrame(tick);return}
      const dt=previous?Math.min(80,now-previous):0;
      previous=now;
      if(now-lastScroll>1050)offset=(offset+dt/1000)%13;
      const x=offset<12?Math.min(2,Math.max(0,(offset-1.25)/4)):0;
      const alpha=offset<11.45?1:offset<12?1-smooth((offset-11.45)/.55):smooth((offset-12)/.65);
      show(x,alpha);frame=requestAnimationFrame(tick);
    }
    function update(){
      if(!active||manual||!inView||document.hidden){freeze();return}
      if(!running){running=true;button(1);frame=requestAnimationFrame(tick)}
    }
    function hold(){
      manual=true;freeze();canvas.style.opacity='1';
    }
    function jump(x){hold();show(x);offset=position(t)}
    tabs.addEventListener('click',e=>{
      if(syncing){e.stopPropagation();return}
      const target=e.target.closest('[data-step]');
      if(!target||!active||syncing)return;
      hold();
      const origin=t,dest=steps.indexOf(target),start=performance.now();
      const tween=now=>{
        const f=Math.min(1,(now-start)/680);
        t=origin+(dest-origin)*smooth(f);paint();
        frame=f<1?requestAnimationFrame(tween):0;
      };
      frame=requestAnimationFrame(tween);
    });
    play.addEventListener('click',()=>{
      if(running){hold();return}
      freeze();manual=false;offset=position(t);lastScroll=0;update();
    });
    scrub.addEventListener('pointerdown',hold);
    scrub.addEventListener('input',()=>jump(scrub.valueAsNumber/100));
    scrub.addEventListener('keydown',e=>{
      if(['Home','End'].includes(e.key)){e.preventDefault();jump(e.key==='Home'?0:2);return}
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const forward=e.key==='ArrowUp'||e.key===(rtl?'ArrowLeft':'ArrowRight');
      jump(forward?Math.floor(t+.001)+1:Math.ceil(t-.001)-1);
    });
    const syncScroll=()=>{
      if(!story||!active||manual||!inView||!story.classList.contains('pinned'))return;
      const r=story.getBoundingClientRect(),top=parseFloat(getComputedStyle(scene).top);
      const span=r.height-scene.offsetHeight;
      if(!Number.isFinite(top)||span<1||r.top>top+4||r.bottom<scene.offsetHeight+top-4)return;
      const progress=Math.max(0,Math.min(1,(top-r.top)/span));
      lastScroll=performance.now();offset=1.25+8*progress;
      show(progress*2);
    };
    if(story){
      const pin=()=>story.classList.toggle('pinned',active&&scene.firstElementChild.offsetHeight+96<=innerHeight&&innerHeight>620);
      new ResizeObserver(pin).observe(scene.firstElementChild);
      addEventListener('resize',pin,{passive:true});
      addEventListener('scroll',syncScroll,{passive:true});
    }
    document.addEventListener('visibilitychange',update);
    window.addEventListener('pagehide',freeze);window.addEventListener('pageshow',update);
    if(window.IntersectionObserver)new IntersectionObserver(([e])=>{
      inView=e.isIntersecting;update();if(inView)syncScroll();
    }).observe(box);else inView=true;
    tabs.after(canvas,transport);
    // Reserve the longest caption so scrubbing never moves the following controls.
    const captions=panels[0].parentElement;
    const reserve=document.createElement('div');
    reserve.className='assemblyReserve';
    reserve.setAttribute('aria-hidden','true');reserve.inert=true;
    for (const p of panels) reserve.append(p.querySelector('p').cloneNode(true));
    captions.before(reserve);
    new ResizeObserver(fit).observe(canvas);
    refresh=()=>{
      freeze();
      if (motion.matches && transport.contains(document.activeElement)) steps[selected()].focus();
      active=!motion.matches;
      box.classList.toggle('assemblyReady',active);
      if (active) {t=selected();offset=position(t);canvas.style.opacity='1';fit();update()}
      else story?.classList.remove('pinned');
    };
    refresh();
  }
})();
