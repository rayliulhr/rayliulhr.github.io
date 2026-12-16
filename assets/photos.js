// Open event photographs at their original aspect ratio. Linked cards retain
// their usual destinations and also appear when paging through the collection.
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const names = /\/(talk29-(?:questions|room|guests)\.jpg|migeon\.webp|forum-(?:wide|dialogue)\.webp|hopstart-team\.webp|lectern\.jpg|faseb-award\.jpg|pitch\.jpg|tsinghua-graduation\.jpg|discovery-panel\.jpg|igem-(?:team|ceremony)\.webp|health-panel\.jpg)$/;
  const originals = [...document.querySelectorAll('main img')].filter(im => names.test(im.src) || im.closest('.history37') || im.hasAttribute('data-icfp') || im.hasAttribute('data-portfolio'));
  setup(originals, false);
  setup([...document.querySelectorAll('main img[data-deck]')], true);
  function setup(originals, isDeck){
  if (!originals.length || !originals.some(im => !im.closest('a,button'))) return;
  const items=[];
  const register=(src,alt,caption)=>{
    const url=new URL(src,document.baseURI).href;
    const found=items.findIndex(item=>item.src===url);
    return found>=0?found:items.push({src:url,alt,caption})-1;
  };
  // Keep each photograph once, including alternate views selected later.
  if(!isDeck)document.addEventListener('album:register',e=>register(...e.detail));
  const lang = document.documentElement.lang.toLowerCase();
  const labels = {
    en:['View photo','Previous photo','Next photo','Close','Photos'],
    zh:['放大照片','上一张','下一张','关闭','照片'],
    'zh-hant':['放大照片','上一張','下一張','關閉','照片'],
    ja:['写真を拡大','前の写真','次の写真','閉じる','写真'],
    ko:['사진 확대','이전 사진','다음 사진','닫기','사진'],
    es:['Ampliar foto','Foto anterior','Foto siguiente','Cerrar','Fotos'],
    fr:['Agrandir la photo','Photo précédente','Photo suivante','Fermer','Photos'],
    de:['Foto vergrößern','Vorheriges Foto','Nächstes Foto','Schließen','Fotos'],
    it:['Ingrandisci foto','Foto precedente','Foto successiva','Chiudi','Foto'],
    pt:['Ampliar foto','Foto anterior','Próxima foto','Fechar','Fotos'],
    ru:['Увеличить фото','Предыдущее фото','Следующее фото','Закрыть','Фотографии'],
    ar:['تكبير الصورة','الصورة السابقة','الصورة التالية','إغلاق','الصور'],
    hi:['फ़ोटो बड़ी करें','पिछली फ़ोटो','अगली फ़ोटो','बंद करें','फ़ोटो'],
    id:['Perbesar foto','Foto sebelumnya','Foto berikutnya','Tutup','Foto'],
    vi:['Phóng to ảnh','Ảnh trước','Ảnh tiếp theo','Đóng','Ảnh'],
    tr:['Fotoğrafı büyüt','Önceki fotoğraf','Sonraki fotoğraf','Kapat','Fotoğraflar']
  };
  const [view,prev,next,close,title] = labels[lang] || labels[lang.split('-')[0]] || labels.en;
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl' ? -1 : 1;
  const fmt = new Intl.NumberFormat(lang);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const create = (tag, cls) => Object.assign(document.createElement(tag), {className:cls});
  const control = (cls, label, path) => {
    const button = create('button',cls);
    button.type='button';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
    return button;
  };
  const box=create('dialog','album'), head=create('div','albumHead'), stage=create('div','albumStage'),
    foot=create('div','albumFoot'), caption=create('div','albumCaption'), count=create('bdi','albumCount'),
    quit=control('albumClose',close,'M6 6l12 12M6 18L18 6'),
    back=control('albumStep',prev,'M14.5 5l-7 7 7 7'), forward=control('albumStep',next,'M9.5 5l7 7-7 7');
  if (isDeck) {
    box.classList.add('deckZoom56');
    stage.addEventListener('click',e=>{
      if(e.target!==photo)return;
      if(stage.classList.toggle('wide56')){
        stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
        stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
      }
    });
  }
  box.setAttribute('aria-label',isDeck?'BrightCheck':title);
  quit.autofocus=true;
  count.dir='ltr';
  caption.dir='auto';
  caption.setAttribute('role','status');
  caption.setAttribute('aria-atomic','true');
  if(originals.length>1){head.append(count);foot.append(back,caption,forward)}
  else foot.append(caption);
  head.append(quit);
  box.append(head,stage,foot);
  document.body.append(box);
  const captionFor = im => {
    if(isDeck)return document.querySelectorAll('#brightcheck .blurb56 p')[originals.indexOf(im)].textContent;
    if(im.hasAttribute('data-icfp'))return im.alt+' · '+im.closest('#icfp').querySelector('.icfpSource bdi').textContent;
    if(im.closest('.honorHome'))return im.closest('.honorHome').querySelector('h3').textContent;
    if(im.closest('.prizes'))return im.alt+'  '+im.closest('figure').querySelector('figcaption').textContent;
    return im.alt;
  };
  originals.forEach(im=>register(im.src,im.alt,captionFor(im)));
  let index=0, origin, opening, photo, ticket=0, closing=false, swipe, ignoreMarginUntil=0;
  const animate=(node,frames,duration)=>{
    if(motion.matches || !node.animate)return;
    node.getAnimations().forEach(a=>a.cancel());
    return node.animate(frames,{duration,easing:'cubic-bezier(.2,.76,.24,1)'});
  };
  function originFrame(){
    const a=origin.getBoundingClientRect(), b=photo.getBoundingClientRect();
    if(items[index].src!==origin.src || a.top>=innerHeight || a.bottom<=0 || !a.width || !b.width)return {opacity:0,transform:'scale(.975)'};
    const dx=a.left+a.width/2-b.left-b.width/2, dy=a.top+a.height/2-b.top-b.height/2;
    return {opacity:.45,transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(a.width/b.width,a.height/b.height,1)+')'};
  }
  const rest={opacity:1,transform:'none'};
  async function show(n,direction){
    if(closing || !box.open)return;
    index=(n+items.length)%items.length;
    const id=++ticket, im=items[index], full=new Image();
    full.alt=im.alt;
    full.draggable=false;
    full.src=im.currentSrc || im.src;
    stage.setAttribute('aria-busy','true');
    try{await full.decode()}catch{} // A failed asset still exposes its alternative text.
    if(id!==ticket || closing || !box.open)return;
    stage.removeAttribute('aria-busy');
    if (isDeck)stage.classList.remove('wide56');
    const prior=photo;
    photo=full;
    stage.replaceChildren(photo);
    const position=fmt.format(index+1)+' / '+fmt.format(items.length);
    count.textContent=position;
    const context=create('span','albumSR');
    context.textContent=items.length>1?position+' ':'';
    caption.replaceChildren(context,im.caption);
    caption.scrollTop=0;
    animate(photo,[direction && prior ? {opacity:.25,transform:'translateX('+rtl*direction*32+'px)'} : originFrame(),rest],direction?245:340);
  }
  function finish(){
    if(box.open)box.close();
    stage.replaceChildren();
    photo=swipe=null;
    closing=false;
    box.classList.remove('albumLeaving');
    opening?.focus({preventScroll:true});
  }
  function dismiss(){
    if(closing || !box.open)return;
    closing=true;ticket++;
    box.classList.add('albumLeaving');
    photo?.getAnimations().forEach(a=>a.cancel());
    const end=photo && animate(photo,[rest,originFrame()],190);
    if(end)end.finished.then(finish,finish);else finish();
  }
  quit.onclick=dismiss;
  back.onclick=()=>show(index-1,-1);
  forward.onclick=()=>show(index+1,1);
  box.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()});
  box.addEventListener('click',ev=>{if(performance.now()>ignoreMarginUntil && [box,head,stage].includes(ev.target))dismiss()});
  box.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'){ev.preventDefault();dismiss();return}
    if(ev.altKey||ev.ctrlKey||ev.metaKey||items.length<2)return;
    if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){
      ev.preventDefault();
      const step=rtl*(ev.key==='ArrowRight'?1:-1);
      show(index+step,step);
    }
  });
  // Reserve vertical gestures and pinch zoom for the browser.
  if(items.length>1){
    stage.classList.add('swipeAlbum');
    stage.addEventListener('pointerdown',e=>{
      swipe=!stage.classList.contains('wide56') && e.isPrimary && e.button===0 ? {id:e.pointerId,x:e.clientX,y:e.clientY} : null;
    });
    stage.addEventListener('pointercancel',()=>{swipe=null});
    box.addEventListener('pointerup',e=>{
      const start=swipe;swipe=null;
      if(!start || start.id!==e.pointerId)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(Math.abs(dx)<42 || Math.abs(dx)<Math.abs(dy)*1.35)return;
      const step=rtl*(dx>0?-1:1);
      // A swipe ending in the margin can synthesize a backdrop click.
      ignoreMarginUntil=performance.now()+280;
      show(index+step,step);
    });
  }
  originals.forEach(im=>{
    if(im.closest('a,button'))return;
    let mount=im.parentElement;
    if(!im.closest('#forum .forumMain,#organizing,#pitch,#health')){
      mount=create('span','albumMount');
      im.replaceWith(mount);
      mount.append(im);
    }
    mount.classList.add('albumMount');
    const button=control('albumOpen',view+' '+im.alt,'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5');
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=()=>{
      if(box.open)return;
      origin=im;opening=button;
      box.showModal();
      show(register(im.src,im.alt,captionFor(im)),0);
    };
    mount.append(button);
  });
  }
})();
