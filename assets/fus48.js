/* Compare two scores along a shared canonical residue axis. The 3D renderer
   listens for changes but owns its camera and playback state independently. */
(() => {
  const section = document.querySelector('#fus-scores');
  if (!section) return;
  const get = selector => section.querySelector(selector);
  const rows = JSON.parse(section.dataset.scores);
  const cut = get('#fsCut'), pos = get('#fsPosition'), mask = get('.fsMask input');
  const picks = get('.fsPicks'), tracks = section.querySelectorAll('.fsTrack');
  const locale = document.documentElement.lang;
  const number = (n,d) => n.toLocaleString(locale,{minimumFractionDigits:d,maximumFractionDigits:d});
  function update(){
    const index = +pos.value-260, [res,af,dr,spread] = rows[index];
    const limit = +cut.value, high = rows.filter(r => r[1]>=limit).length;
    get('[data-above]').textContent=high;
    get('[data-below]').textContent=rows.length-high;
    get('label[for="fsCut"] bdi').textContent=limit;
    get('.fsRead>bdi').textContent=res;
    get('.fsRead span bdi').textContent=number(spread,2)+' Å';
    pos.setAttribute('aria-valuetext',res+', pLDDT '+number(af,2)+', DR-BERT '+number(dr,3)+', '+number(spread,2)+' Å');
    cut.setAttribute('aria-valuetext',limit+' · '+high+' / '+rows.length);
    section.querySelectorAll('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cut===cut.value));
    section.querySelectorAll('[data-res]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.res===pos.value));
    for(const track of tracks){
      const key=+track.dataset.track, cursor=track.querySelector('.fsCursor');
      track.querySelector('bdi').textContent=number(rows[index][key],key+1);
      cursor.setAttribute('x1',index);cursor.setAttribute('x2',index);
      if(key===1){
        const dashed=track.querySelector('.fsLimit');
        dashed.setAttribute('y1',100-limit);dashed.setAttribute('y2',100-limit);
      }
    }
    section.dispatchEvent(new Event('fus-scores-change'));
  }
  picks.addEventListener('click',e=>{
    if(!e.target.dataset.res)return;
    pos.value=e.target.dataset.res; mask.checked=false; cut.value=70; update();
  });
  get('.fsPresets').addEventListener('click',e=>{
    if(!e.target.dataset.cut)return;
    cut.value=e.target.dataset.cut;update();
  });
  for(const track of tracks)track.addEventListener('click',e=>{
    const {left,width}=track.getBoundingClientRect();
    pos.value=260+Math.round(130*(e.clientX-left)/width);update();
  });
  for(const input of [pos,mask,cut])input.addEventListener('input',update);
  picks.hidden=false;pos.hidden=false;update();
})();
