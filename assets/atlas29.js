/* Three deposited model-1 structures. Adapted from the site's viewer28
 * ribbon renderer. The camera and visibility controls only affect the drawing.
 * The original quarter-turn PyMOL plates remain the static and print fallback. */
(() => {
  'use strict';
  const atlas=document.querySelector('#structures');
  if(!atlas)return;
  const source=new URL('atlas29.json',document.currentScript.src);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const add = (a,b) => a.map((v,i)=>v+b[i]), mul = (a,t) => a.map(v=>v*t);
  const sub = (a,b) => add(a,mul(b,-1)), dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const unit = a => mul(a,1/(Math.hypot(...a)||1)), perp = (a,n) => unit(sub(a,mul(n,dot(a,n))));
  const mix = (a,b,t) => add(mul(a,1-t),mul(b,t)), clamp = x=>Math.max(0,Math.min(1,x));
  const at = (a,i)=>a[Math.min(a.length-1,Math.max(0,i))];
  function spline(a,x) {
    const i=Math.floor(x), t=x-i;
    const p=at(a,i-1),q=at(a,i),r=at(a,i+1),s=at(a,i+2);
    return p.map((v,j)=>(v*(1-t)**3+q[j]*(4-6*t*t+3*t**3)+r[j]*(1+3*t+3*t*t-3*t**3)+s[j]*t**3)/6);
  }
  // Parallel transport a local frame along each backbone. Flatten the central
  // trace in helices and strands. Tube widths are graphical, never occupancies.
  function sweep(a,kind,col,spans=[]) {
    const ribbon=kind==='ribbon', spoke=kind==='spoke';
    const sides=spoke?8:14, steps=spoke?4:8, vertices=[], indices=[];
    const strandAxes=a.map((p,i)=>{
      const n=unit(sub(at(a,i+1),at(a,i-1)));
      return mul(perp(sub(p,mix(at(a,i-1),at(a,i+1),.5)),n),i%2?-1:1);
    });
    let frame=[0,1,0],normal;
    for(let k=0;k<=(a.length-1)*steps;k++){
      const x=k/steps, res=x;
      const p=spoke?mix(a[0],a[1],x*1.08-.04):spline(a,x);
      const tangent=unit(spoke?sub(a[1],a[0]):sub(spline(a,x+.03),spline(a,x-.03)));
      if(Math.abs(dot(tangent,frame))>.998) frame=Math.abs(tangent[0])<.8?[1,0,0]:[0,0,1];
      frame=perp(frame,tangent);
      let w=spoke ? .155 : ribbon ? .50 : .70,h=w;
      if(ribbon){
        const ss=spans.find(([lo,hi])=>res>lo-.8&&res<hi+.8);
        if(ss){
          const [lo,hi,sheet]=ss;
          const amount=clamp((res-lo+.8)/1.1)*clamp((hi+.8-res)/1.1);
          let axis=perp(sheet?spline(strandAxes,x):sub(spline(a,x+2),spline(a,x-2)),tangent);
          if(dot(axis,frame)<0) axis=mul(axis,-1);
          frame=unit(mix(frame,axis,.48*amount));
          w+=(sheet?1.19:1.26)*amount;
          if(sheet&&res>hi-1.3) w+=1.02*clamp((res-hi+1.3)*5)*clamp((hi+.5-res)/1.4);
          h-=.19*amount;
        }
      }
      const cap=spoke?1:clamp(Math.min(k,(a.length-1)*steps-k)/2);
      w*=.05+.95*Math.sqrt(cap);h*=.05+.95*Math.sqrt(cap);
      const bin=unit(cross(tangent,frame)), start=vertices.length/9;
      const c=ribbon?mix(col,[.57,.89,1],.28*(1+Math.sin(x*.053))):col;
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides, u=Math.cos(angle),v=Math.sin(angle);
        const pt=add(p,add(mul(frame,w*u),mul(bin,h*v)));
        normal=unit(add(mul(frame,u/w),mul(bin,v/h)));
        vertices.push(...pt,...normal,...c);
        if(k){
          const a1=start+j,a2=start+(j+1)%sides;
          indices.push(a1-sides,a2-sides,a1,a1,a2-sides,a2);
        }
      }
    }
    return {vertices,indices};
  }
  function webgl(gl,canvas) {
    const program=gl.createProgram();
    const shader=(type,src)=>{
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    };
    shader(gl.VERTEX_SHADER,`
      attribute vec3 p,n,c;
      uniform mat3 R;
      uniform vec2 zoom;
      varying vec3 N,C;
      varying float Z;
      void main(){
        vec3 v=R*p;
        N=R*n; C=c; Z=v.z;
        gl_Position=vec4(v.xy*zoom,-v.z/110.,1.);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 N,C;
      varying float Z;
      void main(){
        vec3 n=normalize(N);
        vec3 l=normalize(vec3(-.45,.72,.58));
        float key=max(0.,dot(n,l));
        float fill=max(0.,dot(n,normalize(vec3(.8,-.4,.28))));
        float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),28.);
        float rim=pow(1.-abs(n.z),2.);
        vec3 lit=C*(.28+.83*key+.30*fill)+vec3(.43*spec)+C*.19*rim;
        gl_FragColor=vec4(mix(vec3(.03,.09,.14),lit,.53+.47*smoothstep(-31.,14.,Z)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const loc=['p','n','c'].map(name=>gl.getAttribLocation(program,name));
    loc.forEach(i=>gl.enableVertexAttribArray(i));
    const rot=gl.getUniformLocation(program,'R'), mag=gl.getUniformLocation(program,'zoom');
    function buffer(t,arr) {const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,arr,gl.STATIC_DRAW);return b;}
    return {
      make(mesh){
        return {v:buffer(gl.ARRAY_BUFFER,new Float32Array(mesh.vertices)),
          i:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.indices)),count:mesh.indices.length};
      },
      draw(parts,axes,scale){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix3fv(rot,false,[0,1,2].flatMap(i=>axes.map(a=>a[i])));
        gl.uniform2f(mag,2*scale/canvas.width,2*scale/canvas.height);
        for(const part of parts){
          gl.bindBuffer(gl.ARRAY_BUFFER,part.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.i);
          loc.forEach((l,i)=>gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12));
          gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0);
        }
      }
    };
  }
  function join(items){
    const vertices=[],indices=[];
    for(const item of items){
      const base=vertices.length/9;
      if(base+item.vertices.length/9>65535)throw Error('Drawing exceeds index buffer');
      for(const n of item.vertices)vertices.push(n);
      for(const n of item.indices)indices.push(base+n);
    }
    return {vertices,indices};
  }
  function meshes(engine,data){
    const decode=p=>mul(p,.01);
    const protein=data.p.map(decode),bases=data.b.map(r=>r.map(decode)),back=bases.map(r=>r[0]);
    const rings=[];
    function stick(a,b){rings.push(sweep([a,b],'spoke',[1,.82,.46]));}
    bases.forEach((ring,i)=>{
      stick(spline(back,i),ring[1]);
      for(let j=2;j<ring.length;j++)stick(ring[j-1],ring[j]);
      if(ring.length===12)stick(ring[5],ring[10]);
    });
    const bounds=[...protein,...back];
    return {protein:engine.make(sweep(protein,'ribbon',[.24,.63,1],data.s)),
      rna:[engine.make(sweep(back,'rna',[1,.65,.16])),engine.make(join(rings))],bounds};
  }
  const eye=[[1,0,0],[0,1,0],[0,0,1]];
  function turn(R,x,y,z=0){
    let [a,b,c]=R;
    const pair=(v,w,t)=>[add(mul(v,Math.cos(t)),mul(w,Math.sin(t))),add(mul(w,Math.cos(t)),mul(v,-Math.sin(t)))];
    [a,c]=pair(a,c,x);[b,c]=pair(b,c,y);[a,b]=pair(a,b,z);
    return [a,b,c];
  }
  // Initial camera angles are chosen separately so each RNA is visible.
  const angles={'6SNJ':[-.75,-.75,.04],'4BS2':[3.15,.75,-.06],'5MPG':[-.29,-.42,.33]};
  function camera(points,R){
    const projection=R.slice(0,2).map(a=>points.map(p=>dot(a,p)));
    return projection.map(xs=>2*Math.max(...xs.map(Math.abs))+7);
  }
  const icon=(path)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  function button(label,content,run){
    const b=document.createElement('button');b.type='button';
    b.title=label;b.setAttribute('aria-label',label);
    if(content)b.innerHTML=content;else b.textContent=label;
    b.addEventListener('click',run);return b;
  }
  function install(panel,data,labels){
    const frame=panel.querySelector('.modelImage'),image=frame.querySelector('img');
    const plate=panel.querySelector('figure'),caption=plate.querySelector('figcaption');
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true});
    if(!gl)return;
    const engine=webgl(gl,canvas),geometry=meshes(engine,data);
    const [hint,pause,play,reset,plus,minus,scope]=labels;
    const initial=turn(eye,...angles[panel.dataset.complex]);
    const limits=Array.from({length:32},(_,i)=>{
      const phase=i*Math.PI/16;
      return camera(geometry.bounds,turn(initial,.32*Math.sin(phase),.12*(1-Math.cos(phase))));
    });
    const width=Math.max(...limits.map(v=>v[0])),height=Math.max(...limits.map(v=>v[1]));
    const opt={protein:true,rna:true};
    let R=initial,scale=1,running=!reduce.matches,visible=true,drag=null,last=0,frameId=0,phase=0;
    const toolbar=document.createElement('div'),layers=document.createElement('div'),controls=document.createElement('div');
    const note=document.createElement('small');
    toolbar.className='a29bar';layers.className='a29layers';controls.className='a29controls';controls.dir='ltr';
    note.className='a29note';note.textContent=hint+' '+scope;
    canvas.tabIndex=0;canvas.role='img';canvas.setAttribute('aria-label',image.alt+'. '+hint);
    canvas.className='a29canvas';
    function request(){if(visible&&!document.hidden&&!frameId)frameId=requestAnimationFrame(draw);}
    function draw(t){
      frameId=0;
      if(!visible||document.hidden||panel.hidden)return;
      if(running&&last)phase+=Math.min(65,t-last)*.00034;
      last=t;
      const view=turn(R,.32*Math.sin(phase),.12*(1-Math.cos(phase)));
      const parts=[...(opt.protein?[geometry.protein]:[]),...(opt.rna?geometry.rna:[])];
      engine.draw(parts,view,Math.min(canvas.width/width,canvas.height/height)*scale);
      if(running)request();
    }
    function tilt(x,y){
      if(running)setPlay(false);
      R=turn(R,x,y);request();
    }
    function magnify(r){scale=Math.min(2.6,Math.max(.68,scale*r));request();}
    function home(){R=initial;scale=1;phase=0;request();}
    function setPlay(on){
      if(!on){R=turn(R,.32*Math.sin(phase),.12*(1-Math.cos(phase)));phase=0;}
      running=on;last=0;
      orbit.title=running?pause:play;orbit.setAttribute('aria-label',orbit.title);
      orbit.innerHTML=icon(running?'M8 6v12M16 6v12':'M8 5v14l11-7z');
      request();
    }
    const orbit=button(play,null,()=>setPlay(!running));
    const names=[...caption.querySelectorAll('.mLegend span')].map(s=>s.textContent);
    ['protein','rna'].forEach((key,i)=>{
      const b=button(names[i],null,()=>{
        opt[key]=!opt[key];
        if(!opt.protein&&!opt.rna)opt[key==='protein'?'rna':'protein']=true;
        for(const other of layers.children)other.setAttribute('aria-pressed',String(opt[other.dataset.layer]));
        request();
      });
      b.dataset.layer=key;b.setAttribute('aria-pressed','true');layers.append(b);
    });
    controls.append(button(minus,icon('M5 12h14'),()=>magnify(1/1.18)),
      button(plus,icon('M5 12h14M12 5v14'),()=>magnify(1.18)),
      button(reset,icon('M4 4v6h6M4.4 10a8 8 0 1 1 .9 7'),home),orbit);
    toolbar.append(layers,controls);
    frame.append(canvas);caption.append(toolbar,note);plate.classList.add('a29ready');
    function resize(){
      const d=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.75:2.25);
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*d));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*d));request();
    }
    const size=new ResizeObserver(resize);size.observe(canvas);
    const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;request();});
    io.observe(canvas);
    function reduced(e){if(e.matches)setPlay(false);}
    document.addEventListener('visibilitychange',request);
    reduce.addEventListener('change',reduced);
    canvas.addEventListener('webglcontextlost',()=>{
      visible=false;size.disconnect();io.disconnect();
      document.removeEventListener('visibilitychange',request);reduce.removeEventListener('change',reduced);
      canvas.remove();toolbar.remove();note.remove();plate.classList.remove('a29ready');
    });
    // Stop only the old quarter-turn swipe listener while this canvas is active.
    canvas.addEventListener('pointerdown',e=>{
      e.stopPropagation();if(!e.isPrimary||e.button!==0)return;
      drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||!e.isPrimary)return;
    if(e.pointerType==='touch'&&!drag.horizontal){
      const dx=Math.abs(e.clientX-drag[0]),dy=Math.abs(e.clientY-drag[1]);
      if(Math.max(dx,dy)<8)return;
      if(dy>=dx){drag=null;return}
      drag.horizontal=true;
    }
      tilt((e.clientX-drag[0])*.011,(drag[1]-e.clientY)*.011);drag[0]=e.clientX;drag[1]=e.clientY;
    });
    canvas.addEventListener('pointerup',e=>e.stopPropagation());
    canvas.addEventListener('lostpointercapture',()=>drag=null);
    canvas.addEventListener('keydown',e=>{
      const directions={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]};
      if(directions[e.key])tilt(...directions[e.key]);
      else if(e.key==='Home')home();
      else if(e.key==='+')magnify(1.18);
      else if(e.key==='-')magnify(1/1.18);
      else return;
      e.preventDefault();
    });
    setPlay(running);resize();
  }
  let data;
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const panel=entry.target;io.unobserve(panel);
      data ||= fetch(source).then(r=>{if(!r.ok)throw Error();return r.json();});
      data.then(d=>{
        const lang=document.documentElement.lang.replace('zh-Hans','zh').replace('pt-BR','pt');
        install(panel,d[panel.dataset.complex],d.labels[lang]||d.labels.en);
      }).catch(()=>{/* The original PyMOL plate and its controls remain usable. */});
    }
  },{rootMargin:'260px'});
  atlas.querySelectorAll('[data-complex]').forEach(panel=>io.observe(panel));
})();
