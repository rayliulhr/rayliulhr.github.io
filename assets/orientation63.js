(()=>{
const root=document.querySelector('#orientation-control');
if(!root)return;
const pick=k=>root.querySelector(k);
const rad=d=>d*Math.PI/180;
function contact(r,t,cross){
 const x=Math.abs(Math.cos(rad(t))),y=Math.abs(Math.sin(rad(t)));
 if(!cross)return 2/Math.hypot(x/r,y);
 let lo=0,hi=Math.PI/2,u,v;
 for(let i=0;i<45;i++){
  let mid=(lo+hi)/2,c=Math.cos(mid),s=Math.sin(mid),h=Math.hypot(r*c,s),k=Math.hypot(c,r*s);
  u=c*(r*r/h+1/k);v=s*(1/h+r*r/k);
  if(v*x<u*y)lo=mid;else hi=mid;
 }
 return Math.hypot(u,v);
}
function limit(r,t,b){return Math.max(contact(r,t,false),contact(r,t+90,false),Math.SQRT2*contact(r,t+45,b),Math.SQRT2*contact(r,t+135,b))}
const bins={};
function counts(r,p){if(!bins[r])bins[r]=[false,true].map(b=>Array.from({length:360},(_,i)=>limit(r,i/2,b)));
 return bins[r].map(v=>v.filter(x=>x<=p+1e-10).length)}

const spacing=pick('[data-spacing]'), bearing=pick('[data-bearing]');
const buttons=root.querySelectorAll('[data-step]');
function render(){
 const p=spacing.value/100,t=Number(bearing.value),r=1.5,vals=counts(r,p);
 spacing.nextElementSibling.textContent=p.toFixed(2);
 bearing.nextElementSibling.textContent=t+"°";
 buttons.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.step===spacing.value));
 for(let i=0;i<2;i++){
 let a=24*p/2,ok=limit(r,t,!!i)<=p+1e-10,U='<svg viewBox="-121 -121 242 242" aria-hidden="true"><rect x="'+(-a)+'" y="'+(-a)+'" width="'+(2*a)+'" height="'+(2*a)+'" fill="#f2f8ff" stroke="#718ca4" stroke-dasharray="3 3"/>';
 for(let [x,y] of [[a,a],[a,-a],[-a,-a],[-a,a],[0,0]]){
 let mid=x===0,color=mid?(ok?"#008787":"#d7532d"):"#3564ad";
 U+='<g transform="translate('+x+' '+y+') rotate('+(t+(mid?90*i:0))+')"><ellipse rx="'+(r*24)+'" ry="24" fill="'+color+'" fill-opacity=".25" stroke="'+color+'" stroke-width="1.7"/>'+(r>1?'<path d="M-'+(r*16)+' 0H'+(r*16)+'" stroke="'+color+'" stroke-width="1.6"/>':'')+'</g>';
 }

 const field=k=>pick('[data-'+k+'="'+i+'"]');
 field('ellipse').innerHTML=U+'</svg>';
 const message=field('result');
 message.textContent=ok?root.dataset.ok:root.dataset.fail;
 message.classList.toggle('cross63',!ok);
 field('fit').textContent=vals[i];
 field('level').style.width=100*vals[i]/360+'%';
 }
}
buttons.forEach(b=>b.addEventListener('click',()=>{spacing.value=b.dataset.step;render()}));
[spacing,bearing].forEach(el=>el.addEventListener('input',render));
render();
pick('.switch63').hidden=false;
pick('.diagram63').hidden=false;
})();
