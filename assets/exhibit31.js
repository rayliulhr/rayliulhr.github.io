(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function group(sel,change){
  const bar=document.querySelector(sel);if(!bar)return;
  const buttons=[...bar.querySelectorAll('button')];
  function select(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));change(i)}
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  select(buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));bar.hidden=false;
 }
 group('.awtabs31',i=>document.querySelectorAll('.prize31').forEach((p,j)=>p.hidden=i!==j));
 group('.frames31',i=>{
  const s=document.querySelector('.orbs31').style;
  document.querySelector('.trace31 rect').style.transform='translateX('+[36,130,224,318][i]+'px)';
  s.setProperty('--shine',i===0?1:.26);s.setProperty('--second',[1,.26,.85,.26][i]);
 });
 const v=document.querySelector('.vault31');
 if(v){v.onpointermove=e=>{if(!reduced.matches)v.style.setProperty('--tilt',((e.clientX-v.getBoundingClientRect().left)/v.clientWidth-.5)*55+'deg')};v.onpointerleave=()=>v.style.removeProperty('--tilt')}
 if(!reduced.matches&&window.IntersectionObserver){
  const view=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('grow31');view.unobserve(e.target)}}));
  document.querySelectorAll('.leafTitle svg,.eventPair article,.honorList article,.scienceArt figure,.lightLink,.ai-science article,.panelStory figure').forEach(el=>view.observe(el))
 }
})();
(()=>{
 const d=document.querySelector('.dropDemo');
 if(d){
  const slider=d.querySelector('input'),dots=[...d.querySelectorAll('[data-size]')];
  slider.oninput=()=>{
   let n=0;
   dots.forEach(dot=>{const on=+dot.dataset.size>=+slider.value;n+=Number(on);dot.querySelector('.ring31').style.opacity=Number(on)});
   d.querySelector('output').textContent=slider.value+' px';
   d.querySelector('b').textContent=n+' / '+dots.length;
  };slider.oninput();
 }
 const book=document.querySelector('#career-chats .leaves');
 if(book){
  const names=['Full stories','Takeaways'];
  if(document.documentElement.lang.startsWith('zh'))names.splice(0,2,...(location.pathname.includes('hant')?['讀完整故事','只讀感想']:['读完整故事','只读感想']));
  else if(!document.documentElement.lang.startsWith('en'))return;
  const bar=document.createElement('div');bar.className='read31';
  names.forEach((text,i)=>{let b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed',String(!i));bar.append(b);b.onclick=()=>{book.classList.toggle('short31',!!i);[...bar.children].forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))}});
  book.before(bar);
  book.querySelectorAll('.leaf').forEach(el=>{let b=document.createElement('button');b.className='expand31';b.textContent=names[0];b.setAttribute('aria-expanded','false');b.onclick=()=>{let open=el.classList.toggle('open31');b.setAttribute('aria-expanded',String(open));b.textContent=names[open?1:0]};el.append(b)});
 }
})();
