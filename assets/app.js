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
const language=document.querySelector('.lang');
const alternatePage=language.getAttribute("href");
function matchSection(){language.setAttribute("href",alternatePage+location.hash)}
matchSection();window.addEventListener('hashchange',matchSection);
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
