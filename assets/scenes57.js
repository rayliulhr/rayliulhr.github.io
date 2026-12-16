// Tap a chapter to study a still. The video isn't requested until someone presses play or scrubs.
(()=>{
 const root=document.querySelector('#interactome');
 if(!root)return;
 const all=(el,s)=>[...el.querySelectorAll(s)];
 const one=(el,s)=>el.querySelector(s);
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const movies=[];
 for (const fig of all(root,'.film57')){
   const frames=one(fig,'.frames57'),stills=all(frames,'img'),labels=all(frames,'span');
   const pane=one(fig,'.player57'),vid=one(pane,'video'),poster=one(pane,'img'),play=one(pane,'.play57');
   const strip=one(pane,'.strip57'),slider=one(strip,'input'),clock=one(strip,'time'),steps=all(pane,'.cue57');
   const captions=one(pane,'.captions57');
   labels.forEach(el=>captions.append(el));
   let still=true,current=-1,requested=0;
   movies.push(vid);
   function show(n){
     if(n===current)return;
     current=n;
     steps.forEach((el,i)=>{
       el.setAttribute('aria-pressed',i===n?'true':'false');
       labels[i].style.visibility=i===n?'visible':'hidden';
       labels[i].setAttribute('aria-hidden',i===n?'false':'true');
     });
   }
   function display(t){
     const s=Math.min(12,Math.max(0,t));
     slider.value=s;
     clock.textContent='0:'+String(Math.floor(s)).padStart(2,'0')+' / 0:12';
     slider.setAttribute('aria-valuetext',clock.textContent);
     show(Math.min(2,Math.floor(s/4)));
   }
   function refresh(){
      const state=vid.ended?'replay':vid.paused?'play':'pause';
      play.setAttribute('aria-label',play.dataset[state]);
      play.title=play.dataset[state];
      one(play,'path').setAttribute('d',state==='pause'?'M5 4h5v16H5z M14 4h5v16h-5z':state==='replay'?'M3 3v8h8L7.5 7.5a6.5 6.5 0 1 1-1 7.3l-2.7 1.4A9.5 9.5 0 1 0 5.5 5.3Z':'M6 3 L21 12 6 21Z');
   }
   function select(i,initial=false){
     still=true;
     vid.pause();
     requested=initial?0:[74,155,282][i]/24;
     poster.src=stills[i].src;
     poster.hidden=false;
     display(requested);
     refresh();
   }
   function load(t){
     still=false;requested=t;
     if(!vid.hasAttribute('src'))vid.src=vid.dataset.url;
     if(vid.readyState>=1)vid.currentTime=t;
     display(t);
   }
   steps.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
   vid.addEventListener('loadedmetadata',()=>{if(!still)vid.currentTime=requested});
   for(const event of ['playing','seeked','loadeddata']){
     vid.addEventListener(event,()=>{if(!still&&vid.readyState>=2)poster.hidden=true});
   }
   vid.addEventListener('timeupdate',()=>{if(!still&&!vid.seeking)display(vid.currentTime)});
   for(const e of ['play','pause','ended'])vid.addEventListener(e,refresh);
   vid.addEventListener('error',()=>{select(current);strip.hidden=true});
   play.addEventListener('click',async()=>{
     if(!vid.paused){vid.pause();return}
     movies.filter(v=>v!==vid).forEach(v=>v.pause());
     if(still||vid.ended)load(vid.ended&&!still?0:requested);
     try{await vid.play()}catch(e){refresh();if(e.name!=='AbortError'){select(current);strip.hidden=true}}
   });
   slider.addEventListener('input',()=>{vid.pause();load(Math.min(11.99,Number(slider.value)))});
   if('IntersectionObserver' in window){
    new IntersectionObserver(es=>{if(!es[0].isIntersecting)vid.pause()}).observe(fig);
   }
   select(0,true);frames.hidden=true;pane.hidden=false;
   if(!vid.canPlayType('video/mp4'))strip.hidden=true;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)movies.forEach(v=>v.pause())});
 const peptide=one(root,'#peptide'),toggle=one(peptide,'input[type=checkbox]'),readout=one(peptide,'output');
 const answers=all(peptide,'.answer57'),gap=one(peptide,'.runs57 span:nth-child(3) b');
 function mean(){
   const fill=toggle.checked;
   gap.textContent=fill?'0':'–';
   peptide.classList.toggle('imputed57',fill);
   const values=all(peptide,'.runs57 b').map(b=>Number(b.textContent)).filter(Number.isFinite);
   readout.textContent=String(values.reduce((a,b)=>a+b,0)/values.length);
   answers.forEach((el,i)=>el.hidden=i!==Number(fill));
   if(!reduce.matches && readout.animate)readout.animate([{opacity:.25,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:270});
 }
 toggle.addEventListener('change',mean);
 toggle.parentElement.hidden=false;mean();
 const choices=all(root,'.protein57'),remarks=all(root,'.take57 p');
 function highlight(i){
   choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
   remarks.forEach((el,j)=>{el.style.visibility=i===j?'visible':'hidden';el.setAttribute('aria-hidden',String(i!==j))});
 }
 choices.forEach((el,i)=>{
   el.disabled=false;
   el.addEventListener('click',()=>highlight(i));
   el.addEventListener('keydown',e=>{
     if(!['ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();
     const k=(i+(e.key==='ArrowUp'?2:1))%3;choices[k].focus();choices[k].click();
   })
 });
 highlight(0);root.classList.add('ready57');
})();
(()=>{
 const chart=document.getElementById('pca57');
 if(!chart)return;
 const controls=chart.querySelectorAll('button'),dots=chart.querySelectorAll('g[data-group]'),text=chart.querySelectorAll('.ex57 span');
 function reveal(idx){
  controls.forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===idx));text[i].style.visibility=i===idx?'visible':'hidden'});
  dots.forEach(g=>{
   const key=g.dataset[idx?'day':'group'];
   g.querySelector('text').textContent=key;
   g.classList.toggle('gold57',key==='B'||key==='2');
  })
 }
 controls.forEach((el,i)=>el.addEventListener('click',()=>reveal(i)));
 reveal(0);chart.hidden=false;
})();
// The interactive sections above shrink as they initialize. Restore only a fresh
// incoming fragment, once the layout settles and only before the reader moves.
(()=>{
 const hash=location.hash;
 if(!['#screen','#interactome','#rna','#peptide','#halloween','#wizard','#training','#brightcheck','#glasgow','#pitch'].includes(hash))return;
 const target=document.getElementById(hash.slice(1));
 if(!target||performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;
 const inputs=['wheel','pointerdown','touchstart','keydown','hashchange'];
 let stopped=false;
 const stop=()=>{
   stopped=true;
   for(const evt of inputs)removeEventListener(evt,stop,true);
 };
 const fit=()=>{
   if(stopped||location.hash!==hash)return;
   const y=target.getBoundingClientRect().top;
   if(y<75||y>155)target.scrollIntoView({block:'start',behavior:'instant'});
 };
 for(const evt of inputs)addEventListener(evt,stop,{passive:true,capture:true});
 addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  fit();setTimeout(()=>{fit();stop()},350);
 })),{once:true});
 setTimeout(stop,5500);
})();
