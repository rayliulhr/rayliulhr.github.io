/* Original drawing from PDB 6SNJ. Rotation changes the camera only. */
(() => {
  'use strict';
  const source = new URL('viewer28.json', document.currentScript.src);
  document.querySelectorAll('.fv28').forEach(mount);
  function mount(box) {
  const section = box.closest('[data-scores]');
  const scores = section && JSON.parse(section.dataset.scores);
  const pin = box.querySelector('.fsMarker');
  const cutoff = box.querySelector('#fsCut'), mask = box.querySelector('.fsMask input');
  const position = section && section.querySelector('#fsPosition');
  const get = q => box.querySelector(q), canvas = get('canvas'), stage = get('.fvStage');
  const selected = box.dataset.models.split(',').map(Number);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const add = (a,b) => a.map((v,i)=>v+b[i]), mul = (a,t) => a.map(v=>v*t);
  const sub = (a,b) => add(a,mul(b,-1)), dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const unit = a => mul(a,1/(Math.hypot(...a)||1)), perp = (a,n) => unit(sub(a,mul(n,dot(a,n))));
  const mix = (a,b,t) => add(mul(a,1-t),mul(b,t)), clamp = x=>Math.max(0,Math.min(1,x));
  const at = (a,i)=>a[Math.min(a.length-1,Math.max(0,i))];
  const colors = [[.24,.79,.94],[.34,.94,.73],[.56,.59,1]];
  // Secondary structure spans supplied in the PDB HELIX and SHEET records.
  const spans = [[266,270],[272,276],[297,306],[343,355],[371,375],
    [322,326,1],[333,340,1],[286,290,1],[365,368,1]];
  function spline(a,x) {
    const i=Math.floor(x), t=x-i;
    const p=at(a,i-1),q=at(a,i),r=at(a,i+1),s=at(a,i+2);
    return p.map((v,j)=>(v*(1-t)**3+q[j]*(4-6*t*t+3*t**3)+r[j]*(1+3*t+3*t*t-3*t**3)+s[j]*t**3)/6);
  }
  // Parallel transport a local frame along each backbone. Flatten the central
  // trace in helices and strands. Tube widths are graphical, never occupancies.
  function sweep(a,kind,col) {
    const ribbon=kind==='ribbon', fine=kind==='fine', spoke=kind==='spoke';
    const sides=fine?7:12, steps=fine?3:7, vertices=[], indices=[], stroke=[];
    const strandAxes=a.map((p,i)=>{
      const n=unit(sub(at(a,i+1),at(a,i-1)));
      return mul(perp(sub(p,mix(at(a,i-1),at(a,i+1),.5)),n),i%2?-1:1);
    });
    let frame=[0,1,0],prev,normal;
    for(let k=0;k<=(a.length-1)*steps;k++){
      const x=k/steps, res=x+260;
      const p=spoke?mix(a[0],a[1],x):spline(a,x);
      const tangent=unit(spoke?sub(a[1],a[0]):sub(spline(a,x+.03),spline(a,x-.03)));
      if(Math.abs(dot(tangent,frame))>.998) frame=Math.abs(tangent[0])<.8?[1,0,0]:[0,0,1];
      frame=perp(frame,tangent);
      let w=fine?.145:spoke?.34:ribbon?.48:.68,h=w;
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
      const cap=clamp(Math.min(k,(a.length-1)*steps-k)/2);
      w*=.05+.95*Math.sqrt(cap);h*=.05+.95*Math.sqrt(cap);
      const bin=unit(cross(tangent,frame)), start=vertices.length/10;
      const c=ribbon?mix(col,[.48,.98,.9],.15*(1+Math.sin(x*.053))):col;
      // Store the per-residue confidence once, allowing interactive cutoffs without rebuilding meshes.
      const confidence=scores&&(ribbon||fine)?scores[Math.round(x)][1]:-1;
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides, u=Math.cos(angle),v=Math.sin(angle);
        const pt=add(p,add(mul(frame,w*u),mul(bin,h*v)));
        normal=unit(add(mul(frame,u/w),mul(bin,v/h)));
        vertices.push(...pt,...normal,...c,confidence);
        if(k){
          const a1=start+j,a2=start+(j+1)%sides;
          indices.push(a1-sides,a2-sides,a1,a1,a2-sides,a2);
        }
      }
      if(prev) stroke.push([prev,p,w,c,confidence]);
      prev=p;
    }
    return {vertices,indices,stroke};
  }
  function webgl(gl) {
    const program=gl.createProgram();
    const shader=(type,src)=>{
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    };
    shader(gl.VERTEX_SHADER,`
      attribute vec3 p,n,c;
      attribute float confidence;
      varying float score;
      uniform mat3 R;
      uniform vec2 zoom;
      varying vec3 N,C;
      varying float Z;
      void main(){
        vec3 v=R*(p-vec3(0.,-3.,12.));
        N=R*n; C=c; Z=v.z; score=confidence;
        gl_Position=vec4(v.xy*zoom,-v.z/75.,1.);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying float score;
      uniform float cut;
      uniform bool masked;
      varying vec3 N,C;
      varying float Z;
      void main(){
        vec3 n=normalize(N);
        vec3 l=normalize(vec3(-.45,.72,.58));
        float key=max(0.,dot(n,l));
        float fill=max(0.,dot(n,normalize(vec3(.8,-.4,.28))));
        float spec=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),28.);
        float rim=pow(1.-abs(n.z),2.);
        vec3 tint=C;
        if(score>=0.){
          if(masked && score<cut) discard;
          tint=score>=cut?vec3(.36,.92,.81):vec3(.63,.61,1.);
        }
        vec3 lit=tint*(.28+.83*key+.30*fill)+vec3(.43*spec)+tint*.19*rim;
        gl_FragColor=vec4(mix(vec3(.03,.09,.14),lit,.41+.59*smoothstep(-34.,13.,Z)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const cutLoc=gl.getUniformLocation(program,'cut'), maskedLoc=gl.getUniformLocation(program,'masked');
    const loc=['p','n','c','confidence'].map(name=>gl.getAttribLocation(program,name));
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
        if(scores){
          gl.uniform1f(cutLoc,+cutoff.value);
          gl.uniform1i(maskedLoc,mask.checked?1:0);
        }
        for(const part of parts){
          gl.bindBuffer(gl.ARRAY_BUFFER,part.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.i);
          loc.forEach((l,i)=>gl.vertexAttribPointer(l,i===3?1:3,gl.FLOAT,false,40,i*12));
          gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0);
        }
      }
    };
  }
  // CPU fallback for browsers without WebGL, using the same depth-sorted 3D traces.
  function cpu(ctx) {
    return {make:m=>m.stroke,draw(parts,axes,s){
      const project=p=>axes.map(a=>dot(a,sub(p,[0,-3,12])));
      ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
      ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(s,-s);ctx.lineCap='round';
      const lines=[];
      const limit=scores?+cutoff.value:0, hide=scores&&mask.checked;
      for(const part of parts)for(const [a,b,w,c,value] of part){
        if(hide&&value>=0&&value<limit)continue;
        lines.push([project(a),project(b),w,value<0?c:value>=limit?[.36,.92,.81]:[.63,.61,1]]);
      }
      lines.sort((a,b)=>a[0][2]-b[0][2]);
      for(const [a,b,w,c] of lines){
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
        for(const j of [0,1]){
          const light=(.49+.42*clamp((a[2]+25)/45))*(j?1.22:.74);
          ctx.strokeStyle='rgb('+c.map(x=>Math.round(x*255*light+j*8)).join(',')+')';
          ctx.lineWidth=Math.max(.08,w*(j?.91:1.75));ctx.stroke();
        }
      }
      ctx.restore();
    }};
  }
  let engine,data,parts=[],cache=new Map(),visible=false,playing=!reduce.matches,drag;
  let yaw=-.83,pitch=-.45,roll=-.15,zoom=1,mode=scores?'one':'all',frame=0,last=0,phase=0;
  const solo=get('.fvSingle input'),play=get('.fvPlay'),rna=get('.fvRNA');
  function build(){
    if(!engine)return;
    function mesh(key,points,style,color){
      if(!cache.has(key))cache.set(key,engine.make(sweep(points,style,color)));
      return cache.get(key);
    }
    const ids=mode==='all'?data.protein.map((_,i)=>i+1):mode==='three'?selected:[+solo.value];
    parts=ids.map((id,i)=>{
      const style=i===0||mode!=='all'?'ribbon':'fine';
      const c=mode==='three'?colors[i]:i===0?colors[0]:mix([.10,.55,.82],[.51,.92,1],id/18);
      return mesh(mode+id,data.protein[id-1],style,c);
    });
    if(rna.getAttribute('aria-pressed')==='true'){
      parts.push(mesh('rna',data.rna,'rna',[1,.71,.31]));
      data.rna.forEach((p,i)=>parts.push(mesh('base'+i,[spline(data.rna,i),data.bases[i]],'spoke',[1,.82,.53])));
    }
    get('.fvSingle').hidden=mode!=='one';get('.fvSubset').hidden=mode!=='three';
    get('.fvSingle bdi').textContent=solo.value+' / 18';
    box.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    request();
  }
  function request(){if(!frame&&engine&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
  function draw(t){
    frame=0;if(!visible||document.hidden)return;
    if(playing&&last)phase+=Math.min(80,t-last)*.00026;
    last=t;
    const a=yaw+.30*Math.sin(phase),b=pitch+.085*(1-Math.cos(phase));
    const x=[Math.sin(a),0,Math.cos(a)],z=[-Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];
    const y=cross(z,x),xx=add(mul(x,Math.cos(roll)),mul(y,Math.sin(roll))),yy=cross(z,xx);
    const scale=Math.min(canvas.width/69,canvas.height/61)*zoom;
    engine.draw(parts,[xx,yy,z],scale);
    if(scores){
      const i=+position.value-260;
      const point=sub(spline(data.protein[mode==='all'?0:+solo.value-1],i),[0,-3,12]);
      const u=.5+dot(xx,point)*scale/canvas.width,v=.5-dot(yy,point)*scale/canvas.height;
      pin.hidden=(mask.checked&&scores[i][1]<+cutoff.value)||u<0||v<0||u>1||v>1;
      pin.style.left=(100*u)+'%';pin.style.top=(100*v)+'%';
      pin.dataset.pos=scores[i][0];
      pin.classList.toggle('fsFlip',u>.72);pin.classList.toggle('fsDown',v<.12);
    }
    if(playing)request();
  }
  function setPlay(on){
    playing=on;last=0;
    play.setAttribute('aria-label',playing?play.dataset.pause:play.dataset.play);
    play.title=play.getAttribute('aria-label');
    play.dataset.running=String(playing);request();
  }
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.75:2.25);
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr));canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr));request();
  }
  function rotate(dx,dy){
    if(playing){yaw+=.30*Math.sin(phase);pitch+=.085*(1-Math.cos(phase));phase=0;setPlay(false);}
    yaw+=dx;pitch+=dy;request();
  }
  function reset(){yaw=-.83;pitch=-.45;roll=-.15;phase=0;zoom=1;request();}
  function magnify(d){zoom=Math.max(.72,Math.min(2.2,zoom*d));request();}
  // Reserve space using the actual translated controls. A failed fetch
  // returns to the compact static figure. No geometry is guessed.
  const reserve=box.querySelectorAll('.fvLive:not(canvas)'+(scores?',.fvSingle':''));
  function pending(on){
    reserve.forEach(el=>{
      if(on)el.hidden=false;
      el.style.visibility=on?'hidden':'';
    });
    get('.fvStatic').hidden=on;
  }
  pending(true);
  function fail(){
    pending(false);
    box.classList.remove('fvReady');engine=null;if(pin)pin.hidden=true;
    box.querySelectorAll('.fvLive,.fvSubset,.fvSingle').forEach(el=>el.hidden=true);
  }
  async function start(){
    try{
      const response=await fetch(source);if(!response.ok)throw Error();
      data=await response.json();
      const unpack=a=>a.map(p=>mul(p,.01));
      data.protein=data.protein.map(unpack);data.rna=unpack(data.rna);data.bases=unpack(data.bases);
      const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true});
      engine=gl?webgl(gl):cpu(canvas.getContext('2d'));
      canvas.addEventListener('webglcontextlost',fail);
      build();pending(false);box.classList.add('fvReady');
      box.querySelectorAll('.fvLive').forEach(el=>el.hidden=false);
      resize();new ResizeObserver(resize).observe(stage);setPlay(playing);
    }catch(_){fail();}
  }
  box.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;build();}));
  solo.addEventListener('input',build);
  if(section)section.addEventListener('fus-scores-change',request);
  play.addEventListener('click',()=>setPlay(!playing));
  get('.fvReset').addEventListener('click',reset);
  get('.fvIn').addEventListener('click',()=>magnify(1.16));get('.fvOut').addEventListener('click',()=>magnify(1/1.16));
  rna.addEventListener('click',()=>{rna.setAttribute('aria-pressed',rna.getAttribute('aria-pressed')!=='true');build();});
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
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
    rotate((drag[0]-e.clientX)*.011,(e.clientY-drag[1])*.011);drag[0]=e.clientX;drag[1]=e.clientY;
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('keydown',e=>{
    const moves={ArrowLeft:[.13,0],ArrowRight:[-.13,0],ArrowUp:[0,-.13],ArrowDown:[0,.13]};
    if(moves[e.key])rotate(...moves[e.key]);
    else if(e.key==='Home')reset();else if(e.key==='+')magnify(1.16);else if(e.key==='-')magnify(1/1.16);else return;
    e.preventDefault();
  });
  reduce.addEventListener('change',e=>{if(e.matches)setPlay(false);});
  // Warm the data near the card. Its controls may remain visible well after
  // the stage leaves the screen, so only the stage can keep drawing frames.
  const preload=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){preload.disconnect();start();}
  },{rootMargin:'100px'});
  preload.observe(box);
  function sync(){
    last=0;
    if(!visible||document.hidden){
      cancelAnimationFrame(frame);frame=0;
    }else request();
  }
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    sync();
  }).observe(stage);
  }
})();
