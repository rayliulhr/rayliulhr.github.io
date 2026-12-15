/* Two deposited structures. The orientation and distance between them
   change together. The coordinates inside either structure stay fixed. */
(() => {
  'use strict';
  const box = document.querySelector('.pair52');
  if(!box)return;
  const source=new URL('pair52.json',document.currentScript.src);
  const get=q=>box.querySelector(q), canvas=get('canvas');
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
  function sweep(a,spans,col) {
    const sides=16, steps=8, vertices=[], indices=[], stroke=[];
    const strandAxes=a.map((p,i)=>{
      const n=unit(sub(at(a,i+1),at(a,i-1)));
      return mul(perp(sub(p,mix(at(a,i-1),at(a,i+1),.5)),n),i%2?-1:1);
    });
    let frame=[0,1,0],prev,normal;
    for(let k=0;k<=(a.length-1)*steps;k++){
      const x=k/steps, res=x;
      const p=spline(a,x);
      const tangent=unit(sub(spline(a,x+.03),spline(a,x-.03)));
      if(Math.abs(dot(tangent,frame))>.998) frame=Math.abs(tangent[0])<.8?[1,0,0]:[0,0,1];
      frame=perp(frame,tangent);
      let w=.52,h=w;
      {
        const ss=spans.find(([lo,hi])=>res>lo-.8&&res<hi+.8);
        if(ss){
          const [lo,hi,sheet]=ss;
          const amount=clamp((res-lo+.8)/1.1)*clamp((hi+.8-res)/1.1);
          let axis=perp(sheet?spline(strandAxes,x):sub(spline(a,x+2),spline(a,x-2)),tangent);
          if(dot(axis,frame)<0) axis=mul(axis,-1);
          frame=unit(mix(frame,axis,.48*amount));
          w+=(sheet?1.32:1.43)*amount;
          if(sheet&&res>hi-1.3) w+=1.02*clamp((res-hi+1.3)*5)*clamp((hi+.5-res)/1.4);
          h-=.19*amount;
        }
      }
      const cap=clamp(Math.min(k,(a.length-1)*steps-k)/2);
      w*=.05+.95*Math.sqrt(cap);h*=.05+.95*Math.sqrt(cap);
      const bin=unit(cross(tangent,frame)), start=vertices.length/9;
      const c=mix(col,[1,1,1],.12*(1+Math.sin(x*.077)));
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
      if(prev) stroke.push([prev,p,w,c]);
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
      uniform float dx;
      uniform mat3 R;
      uniform vec2 zoom;
      varying vec3 N,C;
      varying float Z;
      void main(){
        vec3 v=R*p;
        N=R*n; C=c; Z=v.z;
        gl_Position=vec4(v.xy*zoom+vec2(dx,0.),-v.z/75.,1.);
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
        vec3 lit=C*(.25+.88*key+.42*fill)+vec3(.6*spec)+mix(C,vec3(1.),.6)*.44*rim;
        gl_FragColor=vec4(mix(vec3(.015,.05,.14),lit,.39+.61*smoothstep(-18.,11.,Z)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const offset=gl.getUniformLocation(program,'dx');
    const loc=['p','n','c'].map(name=>gl.getAttribLocation(program,name));
    loc.forEach(i=>gl.enableVertexAttribArray(i));
    const rot=gl.getUniformLocation(program,'R'), mag=gl.getUniformLocation(program,'zoom');
    function buffer(t,arr) {const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,arr,gl.STATIC_DRAW);return b;}
    return {
      make(mesh){
        return {v:buffer(gl.ARRAY_BUFFER,new Float32Array(mesh.vertices)),
          i:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.indices)),count:mesh.indices.length};
      },
      draw(parts,axes,scale,sep){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix3fv(rot,false,[0,1,2].flatMap(i=>axes.map(a=>a[i])));
        gl.uniform2f(mag,2*scale/canvas.width,2*scale/canvas.height);
        parts.forEach((part,index)=>{
          gl.uniform1f(offset,index?sep:-sep);
          gl.bindBuffer(gl.ARRAY_BUFFER,part.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.i);
          loc.forEach((l,i)=>gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12));
          gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0);
        });
      }
    };
  }
  function cpu(ctx){
    return {
      make:mesh=>mesh.stroke,
      draw(parts,axes,scale,sep){
        const strokes=[];
        parts.forEach((lines,i)=>{
          const offset=(i?1:-1)*sep*canvas.width/(2*scale);
          const project=p=>[dot(axes[0],p)+offset,dot(axes[1],p),dot(axes[2],p)];
          for(const [a,b,w,c] of lines)strokes.push([project(a),project(b),w,c]);
        });
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale,-scale);
        ctx.lineCap='round';
        strokes.sort(([a],[b])=>a[2]-b[2]);
        for(const [a,b,w,c] of strokes){
          const z=.43+.73*clamp(.5+a[2]/30);
          ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
          ctx.lineWidth=w*1.78;
          ctx.strokeStyle='rgb('+c.map(v=>Math.round(z*v*255)).join(',')+')';ctx.stroke();
          ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=w*.54;ctx.stroke();
        }
        ctx.restore();
      }
    };
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const bar=get('.pair52Toolbar'), spin=get('.pair52Spin'), range=get('input');
  const modes=[...box.querySelectorAll('.pair52Switch button')], play=get('.pair52Play');
  const radians=Math.PI/180;
  let angle=25,overlap=0,target=0,playing=!reduced.matches;
  let visible=false,frame=0,prev=0,drag=null,renderer,parts,mesh,gl;
  function draw(){
    const a=angle*radians,u=Math.cos(a),v=Math.sin(a);
    const t=-.20,c=Math.cos(t),s=Math.sin(t);
    const axes=[[c*u,-s,c*v],[s*u,c,s*v],[-v,0,u]];
    renderer.draw(parts,axes,Math.min(canvas.width/93,canvas.height/50),.495*(1-overlap));
    if(document.activeElement!==range)range.value=Math.round(angle);
  }
  function tick(t){
    frame=0;
    if(!visible||document.hidden||!renderer)return;
    const dt=prev?Math.min(t-prev,60):0;
    if(playing)angle=(angle+dt*.008)%360;
    if(reduced.matches||Math.abs(overlap-target)<.001)overlap=target;
    else overlap+=(target-overlap)*(1-Math.exp(-dt/95));
    draw();prev=t;
    if(playing||overlap!==target)frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(frame)cancelAnimationFrame(frame);
    prev=frame=0;
    if(renderer&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function setPlay(on){
    playing=on;
    play.setAttribute('aria-label',on?play.dataset.on:play.dataset.off);
    play.dataset.playing=String(on);wake();
  }
  play.onclick=()=>setPlay(!playing);
  reduced.addEventListener('change',()=>reduced.matches?setPlay(false):wake());
  modes.forEach((m,i)=>m.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===m)));
    target=i;wake();
  });
  range.oninput=()=>{angle=Number(range.value);setPlay(false)};
  range.onfocus=()=>{range.value=Math.round(angle);setPlay(false)};
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:angle,active:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.active){
      if(Math.max(Math.abs(x),Math.abs(y))<(e.pointerType==='touch'?8:3))return;
      if(Math.abs(y)>=Math.abs(x)){drag=null;return}
      drag.active=true;
    }
    angle=((drag.start+260*x/canvas.clientWidth)%360+360)%360;
    range.value=Math.round(angle);setPlay(false);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  function resize(){
    const dpr=Math.min(2,devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
    if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h;wake()}
  }
  function show(){
    renderer=gl?webgl(gl):cpu(canvas.getContext('2d'));
    parts=mesh.map(renderer.make);
    resize();draw();
    box.classList.add('loaded52');bar.hidden=spin.hidden=false;
    setPlay(playing);
  }
  function fallback(){
    renderer=null;wake();
    box.classList.remove('loaded52');bar.hidden=spin.hidden=true;
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{try{show()}catch{fallback()}});
  document.addEventListener('visibilitychange',wake);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  async function load(){
    try{
      const resp=await fetch(source);
      if(!resp.ok)return;
      const data=await resp.json();
      if(data.length!==2||data[0].id!=='1LYZ'||data[1].id!=='1F6S')return;
      mesh=data.map(({ca,ss},i)=>sweep(ca,ss,i?[1,.57,.22]:[.08,.83,.91]));
      gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
      show();
    }catch{fallback()}
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){observer.disconnect();load()}
    },{rootMargin:'420px 0px'}).observe(box);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas);
  }else{visible=true;load()}
})();
