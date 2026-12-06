(() => {
  const $=s=>document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const appear=node=>{
    if(!reduce.matches&&node.animate)node.animate([{opacity:.52,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
  };
  function choices(labels,initial,select){
    const list=document.createElement('div');list.className='chapterChoices';
    labels.forEach((label,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.setAttribute('aria-pressed',String(i===initial));
      b.onclick=()=>{
        for(const item of list.children)item.setAttribute('aria-pressed',String(b===item));
        select(i);
      };
      list.append(b);
    });
    return list;
  }
  const channels=$('.channelPlate');
  if(channels){
    const buttons=choices(['A','B','A + B'],2,i=>{channels.dataset.layer=['a','b','both'][i]});
    buttons.dir='ltr';channels.after(buttons);
  }
  const venture=$('.enterprise'), pitch=$('#pitch');
  if(venture&&pitch){
    const paragraphs=[...pitch.querySelectorAll('p:not(.eyebrow)')];
    const labels=venture.dataset.choices.split('|');
    if(paragraphs.length===labels.length){
      const stack=document.createElement('div');stack.className='decisionStack';
      paragraphs[0].before(stack);
      stack.append(...paragraphs);
      const select=i=>{
        paragraphs.forEach((p,n)=>p.classList.toggle('chosen',i===n));
        appear(paragraphs[i]);
      };
      stack.before(choices(labels,0,select));select(0);
    }
  }
  // Change the photograph in place, retaining the gallery trigger and its position.
  function photoOptions(im,labels,files,alts,initial,place,caption){
    files.forEach((f,i)=>document.dispatchEvent(new CustomEvent('album:register',{detail:['assets/'+f,alts[i],alts[i]+(caption?'  '+caption.text[i]:'')]})));
    let request=0;
    const opener=im.closest('.albumMount')?.querySelector('button');
    const prefix=opener?.getAttribute('aria-label').split(im.alt)[0]||'';
    const list=choices(labels,initial,async i=>{
      const id=++request, next=new Image();next.src='assets/'+files[i];
      try{await next.decode()}catch{
        if(id===request)[...list.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(im.src.endsWith(files[n]))));
        return;
      }
      if(id!==request)return;
      im.src=next.src;im.alt=alts[i];
      if(opener)opener.setAttribute('aria-label',prefix+im.alt);
      if(caption)caption.node.textContent=caption.text[i];
      appear(im);
    });
    place.after(list);
  }
  const awards=$('#awards');
  if(awards){
    const im=$('.prizes figure img'),fig=im.closest('figure');
    const caption=fig.querySelector('figcaption');
    const descriptions=['Johns Hopkins Medicine　2026',caption.textContent,$('.education figcaption').textContent,'Tsinghua iGEM　2019'];
    photoOptions(im,['Migeon','FASEB','Tsinghua','iGEM'],['migeon.webp','faseb-award.jpg','tsinghua-graduation.jpg','igem-ceremony.webp'],
      [$('.aboutTop img').alt,im.alt,$('.education img').alt,'Tsinghua iGEM 2019'],1,caption,{node:caption,text:descriptions});
    fig.classList.add('awardAlbum');
    const frame=$('#organizing .frame'),labels=awards.dataset.views.split('|');
    const photo=frame.querySelector('img');
    const wrapper=document.createElement('div');wrapper.className='panelViews';
    frame.before(wrapper);wrapper.append(frame);
    photoOptions(photo,labels,['forum-wide.webp','forum-dialogue.webp'],labels.map(x=>x+', SAPA-DC 2026'),0,frame);
  }
  // The page always scrolls natively. Only animate surfaces near the viewport.
  if(!window.IntersectionObserver)return;
  const subjects=[...document.querySelectorAll('.heroPhoto,.discovery,.forumMain figure,.scienceArt figure,.whale figure,.publicPaths,.honorHome,.conversations .duo,.wideArt,.aboutTop figure,.showTop figure')];
  const active=new Set();let raf=0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function paint(){
    raf=0;
    if(reduce.matches)return;
    const h=innerHeight;
    for(const el of active){
      const r=el.getBoundingClientRect();
      const f=clamp((h-r.top)/(h+Math.min(h,r.height)));
      el.style.setProperty('--pass',f.toFixed(4));
    }
  }
  function queue(){if(!raf&&!reduce.matches)raf=requestAnimationFrame(paint)}
  const watch=new IntersectionObserver(entries=>{
    for(const e of entries)e.isIntersecting?active.add(e.target):active.delete(e.target);
    queue();
  },{rootMargin:'160px'});
  subjects.forEach(el=>watch.observe(el));
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
  reduce.addEventListener('change',queue);
})();
