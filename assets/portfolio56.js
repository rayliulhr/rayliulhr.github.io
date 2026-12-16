// Leave every panel readable when scripting is disabled.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  function chooser(root, barSelector, panels, swipeArea) {
    if (!root) return;
    const bar = root.querySelector(barSelector);
    const buttons = [...bar.querySelectorAll('button')];
    const groups = panels.map(sel => [...root.querySelectorAll(sel)]);
    if (groups.some(g => g.length !== buttons.length)) return;
    let active = 0;
    function pick(n, focus = false, animate = true) {
      active = (n + buttons.length) % buttons.length;
      buttons.forEach((button,i) => {
        const selected = i === active;
        button.setAttribute('aria-pressed', String(selected));
        groups.forEach(list => {
          const panel = list[i];
          panel.hidden = !selected;
          if(selected && animate && !reduced.matches && panel.animate) {
            panel.getAnimations().forEach(a => a.cancel());
            panel.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
              {duration:260,easing:'ease-out'});
          }
        });
      });
      if(focus)buttons[active].focus({preventScroll:true});
    }
    buttons.forEach((button,i) => button.addEventListener('click', () => pick(i)));
    bar.addEventListener('keydown', e => {
      const targets = {ArrowLeft:active-rtl,ArrowRight:active+rtl,Home:0,End:buttons.length-1};
      if(e.altKey || e.ctrlKey || e.metaKey || !(e.key in targets))return;
      e.preventDefault();
      pick(targets[e.key],true);
    });
    if(swipeArea){
      const area=root.querySelector(swipeArea);
      let start, swiped=0;
      area.addEventListener('pointerdown', e => {
        start=e.isPrimary && e.button===0 ? {x:e.clientX,y:e.clientY,id:e.pointerId} : null;
      });
      area.addEventListener('pointercancel',()=>start=null);
      area.addEventListener('pointerup',e => {
        const from=start;
        start=null;
        if(!from || from.id!==e.pointerId)return;
        const diff=e.clientX-from.x;
        if(Math.abs(diff)<38 || Math.abs(diff)<Math.abs(e.clientY-from.y)*1.35)return;
        swiped=performance.now()+320;
        pick(active - Math.sign(diff)*rtl);
      });
      area.addEventListener('click',e=>{
        if(e.detail && performance.now()<swiped){e.preventDefault();e.stopPropagation()}
      },true);
    }
    pick(0,false,false);
    bar.hidden=false;
    root.classList.add('ready56');
  }
  chooser(document.querySelector('#brightcheck'),'.strip56',['.slide56','.blurb56'],'.projector56');
  chooser(document.querySelector('#glasgow'),'.controls56',['.panel56']);
  const toggle=document.getElementById('double56');
  if(toggle){
    const panel=toggle.closest('.panel56');
    const [first,second]=panel.querySelectorAll('.explain56 p');
    const update=()=>{
      panel.classList.toggle('both56',toggle.checked);
      panel.querySelector('.barSet56:last-child .run56:last-child b:last-child').textContent=toggle.checked?'2×':'1×';
      first.hidden=toggle.checked;
      second.hidden=!first.hidden;
    };
    toggle.closest('label').hidden=false;
    toggle.addEventListener('change',update);
    update();
  }
})();
