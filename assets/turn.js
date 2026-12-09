// One experimental model, two representations, one shared viewing angle.
(() => {
  const plate = document.querySelector('.moleculePlate');
  if (!plate) return;
  const stage = plate.querySelector('.twoViews');
  const words = {
    en:['Play rotation','Pause','Viewing angle','Drag to rotate'],
    zh:['播放旋转','暂停','观察角度','左右拖动可旋转'],
    'zh-hant':['播放旋轉','暫停','觀察角度','左右拖曳可旋轉'],
    ja:['回転を再生','一時停止','表示角度','左右にドラッグして回転'],
    ko:['회전 재생','일시 정지','보기 각도','좌우로 드래그하여 회전'],
    es:['Girar','Pausa','Ángulo de visión','Arrastra para girar'],
    fr:['Faire tourner','Pause','Angle de vue','Glissez pour tourner'],
    de:['Drehung starten','Pause','Blickwinkel','Zum Drehen ziehen'],
    it:['Ruota','Pausa','Angolo di vista','Trascina per ruotare'],
    pt:['Girar','Pausar','Ângulo de visão','Arraste para girar'],
    ru:['Вращать','Пауза','Угол обзора','Проведите для вращения'],
    ar:['بدء الدوران','إيقاف مؤقت','زاوية الرؤية','اسحب للتدوير'],
    hi:['घुमाएँ','रोकें','देखने का कोण','घुमाने के लिए खींचें'],
    id:['Putar','Jeda','Sudut pandang','Geser untuk memutar'],
    vi:['Xoay','Tạm dừng','Góc nhìn','Kéo để xoay'],
    tr:['Döndür','Duraklat','Bakış açısı','Döndürmek için sürükleyin']
  };
  const [play,pause,angle,hint] = words[document.documentElement.lang.toLowerCase().split('-hans')[0].replace('pt-br','pt')] || words.en;
  const controls=document.createElement('div');
  controls.className='orbit';
  controls.innerHTML='<div dir="ltr"><button type="button"></button><input type="range" min="0" max="360" value="0" step="2.5"><bdi aria-hidden="true">0°</bdi></div><small></small>';
  plate.querySelector('fieldset').after(controls);
  const button=controls.querySelector('button'),range=controls.querySelector('input'),read=controls.querySelector('bdi');
  const hintNode=controls.querySelector('small');
  range.setAttribute('aria-label',angle);
  hintNode.textContent=hint;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const modes={}, selected=()=>plate.querySelector('input[name=view]:checked').value;
  const videoType='video/mp4; codecs="avc1.4D401F"';
  let coarse=!!navigator.connection?.saveData || !document.createElement('video').canPlayType(videoType);
  let mode=selected(),deg=0,playing=false,raf=0,drag=null,start=0,failed=false;
  // Keep the user's playback choice separate from temporary suspension.
  let wanted=!reduced.matches&&!coarse,visible=false;
  const clamp=n=>Math.max(0,Math.min(360,n));
  function label(){
    button.setAttribute('aria-label',playing?pause:play);
    button.title=playing?pause:play;
    button.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="currentColor"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 3.5v17l14-8.5z')+'"/></svg>';
  }
  function display(value){
    const step=coarse?30:2.5;
    deg=clamp(Math.round(value/step)*step);
    if(range.step===String(step)&&read.textContent===deg+'°')return;
    range.step=String(step);range.value=String(deg);
    read.textContent=deg+'°';range.setAttribute('aria-valuetext',read.textContent);
    range.style.setProperty('--turn',deg/3.6+'%');
  }
  function suspend(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;playing=false;
    Object.values(modes).forEach(x=>x.video?.pause());
    label();
  }
  function stop(){wanted=false;suspend()}
  function reveal(node){
    for(const n of stage.querySelectorAll('.spinLayer'))n.classList.toggle('shown',n===node);
    stage.classList.toggle('rotating',!!node);
  }
  function unavailable(){
    stop();failed=true;reveal(null);controls.hidden=true;stage.classList.remove('canTurn');
  }
  function simplified(){
    if(coarse||failed)return;
    suspend();coarse=true;display(deg);reveal(null);seek();sync();
  }
  function sheet(){
    const key=mode,entry=modes[key] ||= {};
    if(!entry.sheet){
      const n=document.createElement('div'),im=new Image();
      n.className='spinLayer stillAngles';n.setAttribute('aria-hidden','true');
      stage.append(n);entry.sheet=n;
      im.onload=()=>{n.style.backgroundImage='url("'+im.src+'")';if(mode===key&&coarse&&!failed)sheet()};
      im.onerror=unavailable;im.src='assets/turn-'+key+'.webp';
    }
    const i=(deg/30)%12;
    entry.sheet.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%';
    if(entry.sheet.style.backgroundImage)reveal(i?entry.sheet:null);
  }
  function film(){
    const key=mode,entry=modes[key] ||= {};
    if(entry.video)return entry.video;
    const v=document.createElement('video');
    entry.video=v;v.className='spinLayer';v.muted=true;v.playsInline=true;v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
    const current=()=>mode===key&&!coarse&&!failed;
    v.onloadedmetadata=()=>{if(current())v.currentTime=deg/60};
    v.onseeked=v.onloadeddata=()=>{if(current()&&v.readyState>=2&&!v.seeking)reveal(v)};
    v.loop=true;
    v.onerror=simplified;
    stage.append(v);v.src='assets/turn-'+key+'.mp4';
    return v;
  }
  function seek(){
    if(failed)return;
    if(coarse){sheet();return}
    const v=film();
    if(v.readyState>=1){
      if(Math.abs(v.currentTime-deg/60)>.001)v.currentTime=deg/60;
      else if(v.readyState>=2&&!v.seeking)reveal(v);
    }
  }
  function tick(t){
    if(!playing)return;
    if(coarse){
      display((t-start)*.06);sheet();
      if(deg===360){start=t;display(0);sheet()}
    }else{
      const v=film();
      if(v.readyState>=2&&!v.seeking){display(v.currentTime*60);if(!v.classList.contains('shown'))reveal(v)}
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    if(!wanted||!visible||document.hidden||failed){if(playing)suspend();return}
    if(playing)return;
    if(deg>=360)display(0);
    seek();playing=true;label();start=performance.now()-deg/.06;
    if(!coarse)film().play().catch(e=>{if(playing&&e.name!=='AbortError'){if(e.name==='NotAllowedError')stop();else simplified()}});
    raf=requestAnimationFrame(tick);
  };
  button.onclick=()=>{wanted=!playing;sync()};
  range.oninput=()=>{stop();display(Number(range.value));seek()};
  plate.querySelector('fieldset').addEventListener('change',()=>{
    suspend();mode=selected();reveal(null);
    if(deg>0&&deg<360)seek();
    sync();
  });
  stage.classList.add('canTurn');
  stage.addEventListener('dragstart',e=>e.preventDefault());
  stage.onpointerdown=e=>{
    if(failed||!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,base:deg,id:e.pointerId};
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(e.pointerType==='touch'&&!drag.moved){
      const dy=Math.abs(e.clientY-drag.y);
      if(Math.max(Math.abs(dx),dy)<8)return;
      if(dy>=Math.abs(dx)){drag=null;return}
    }
    if(Math.abs(dx)<3&&!drag.moved)return;
    if(!drag.moved){stop();drag.moved=true}
    const next=drag.base+dx*360/stage.clientWidth;
    display((next%360+360)%360);seek();
  };
  stage.onlostpointercapture=()=>{drag=null};
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{if(mode!==selected()){mode=selected();reveal(null);if(deg)seek()}display(deg);sync()});
  reduced.addEventListener('change',stop);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;sync()
  }).observe(stage);
  else visible=true;
  display(0);label();sync();
})();
