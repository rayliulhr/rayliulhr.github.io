const menu=document.querySelector('.toggle'), nav=document.querySelector('#nav');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',event=>{
  const opening=!nav.classList.contains('open');
  setMenu(opening);
  if(opening && event.detail===0)nav.querySelector('a').focus();
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.glass'))setMenu(false)});
function scrollState(){document.body.classList.toggle('scrolled',window.scrollY>24)}
scrollState();window.addEventListener('scroll',scrollState,{passive:true});
const filters=document.querySelector('.filters');
if(filters){
 filters.hidden=false;
 filters.addEventListener('click',e=>{
  const tab=e.target.closest('button');if(!tab)return;
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
  document.querySelectorAll('[data-group]').forEach(el=>el.hidden=tab.dataset.cat!=='0'&&el.dataset.group!==tab.dataset.cat);
 });
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}
 }),{threshold:.12});
 document.querySelectorAll('.enter').forEach(el=>observer.observe(el));
}
const languages=document.querySelector('.languages');
function matchSection(){document.querySelectorAll('.choices a').forEach(a=>a.hash=location.hash)}
matchSection();window.addEventListener('hashchange',matchSection);
languages.addEventListener('toggle',()=>{if(languages.open)setMenu(false)});
document.addEventListener('click',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('focusin',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&languages.open){languages.open=false;languages.querySelector('summary').focus()}});
document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelectorAll('.stage').forEach((panel,i)=>panel.hidden=i!==Number(button.dataset.step));
}));
const lab=document.querySelector('.lab');
if(lab){
 const el=id=>document.getElementById(id);
 function measure(){
  const key=[el('filter').value,el('size').value,el('round').value].join('-');
  const [n,d,w,path]=window.measurements[key];
  const fmt=v=>v.toLocaleString(document.documentElement.lang,{minimumFractionDigits:2,maximumFractionDigits:2});
  el('outlines').setAttribute('d',el('show').checked?path:'');
  el('count').textContent=n;el('diam').textContent=fmt(d);el('weighted').textContent=fmt(w)+' µm';
 }
 lab.addEventListener('change',measure);measure();
}
