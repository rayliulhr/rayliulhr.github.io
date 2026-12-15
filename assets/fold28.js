// Render the same reference in every tab. The experimental measurements
// switch independently. No spin or camera motion without direct input.
(() => {
  const fig=document.querySelector('.fold28');
  if(!fig)return;
  const canvas=fig.querySelector('canvas'), controls=fig.querySelector('.fold28Controls');
  const slider=controls.querySelector('input'), reset=controls.querySelector('button');
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true});
  if(!gl)return;
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,t)=>a.map(v=>v*t), norm=a=>mul(a,1/(Math.hypot(...a)||1));
  const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
  const ring=(p,u,v,t)=>add(p,add(mul(u,Math.cos(t)),mul(v,Math.sin(t))));
  const colors={H:[.19,.78,.74],S:[.42,.67,1],L:[.65,.82,.86],F:[1,.72,.12]};
  const tau=Math.PI*2;
  function mesh({rings,fmn,bonds}){
    const vertices=[];
    // Smooth per-vertex normals from both tangents of each sweep.
    function sweep(rows,shades){
      const count=rows[0].length;
      const grid=rows.map((row,i)=>row.map((p,j)=>{
        const along=sub(rows[Math.min(rows.length-1,i+1)][j],rows[Math.max(0,i-1)][j]);
        const around=sub(row[(j+1)%count],row[(j+count-1)%count]);
        return [...p,...norm(cross(around,along)),...colors[shades[i]]];
      }));
      for(let i=1;i<grid.length;i++)for(let j=0;j<count;j++){
        const k=(j+1)%count, a=grid[i-1][j],b=grid[i-1][k],c=grid[i][j],d=grid[i][k];
        vertices.push(...a,...b,...c,...b,...d,...c);
      }
    }
    const circle=(p,u,v)=>Array.from({length:18},(_,j)=>ring(p,u,v,tau*j/18));
    sweep(rings.map(r=>circle(r.slice(0,3),r.slice(3,6),r.slice(6,9))),rings.map(r=>r[9]));
    for(const [a,b] of bonds){
      const t=norm(sub(fmn[b],fmn[a])),u=mul(norm(cross(t,Math.abs(t[0])<.9?[1,0,0]:[0,1,0])),.27),v=cross(t,u);
      sweep([circle(fmn[a],u,v),circle(fmn[b],u,v)],['F','F']);
    }
    for(const p of fmn){
      const rows=Array.from({length:13},(_,i)=>{
        const t=(i-6)*(Math.PI-.001)/12,r=.44*Math.cos(t);
        return circle(add(p,[0,0,.44*Math.sin(t)]),[r,0,0],[0,r,0]);
      });
      sweep(rows,rows.map(()=>'F'));
    }
    return new Float32Array(vertices);
  }
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader');
    return s;
  }
  const title=fig.querySelector('figcaption strong'), rotate=controls.querySelector('#fold28Rotate');
  const tilt=slider.cloneNode(false), angle=controls.querySelector('output'), elevation=angle.cloneNode(false);
  tilt.min=-180;tilt.max=180;
  reset.before(tilt,elevation);
  // Both axes can be set with taps or keys, even without a drag gesture.
  for(const [input,axis,symbol] of [[slider,'Y','↔'],[tilt,'X','↕']]){
    const mark=document.createElement('span');
    mark.textContent=symbol;mark.setAttribute('aria-hidden','true');input.before(mark);
    input.removeAttribute('aria-labelledby');
    input.setAttribute('aria-label',rotate.textContent+' ('+axis+' '+symbol+')');
  }
  // Reserve the final control area while the model is loading. Leave the
  // poster and caption alone if WebGL or the local coordinate file fails.
  controls.style.visibility='hidden';
  controls.hidden=false;
  function fallback(){fig.classList.remove('live');controls.hidden=true}
  function start(data){
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,`
      attribute vec3 point, normal, color;
      uniform vec2 angle;uniform vec3 frame;
      varying vec3 n, tint;
      varying float depth;
      void main(){
        vec2 c=cos(angle),s=sin(angle);
        mat3 rot=mat3(1.,0.,0.,0.,c.y,s.y,0.,-s.y,c.y)*mat3(c.x,0.,-s.x,0.,1.,0.,s.x,0.,c.x);
        vec3 p=rot*point;
        n=rot*normal;tint=color;depth=p.z;
        gl_Position=vec4((p.x-frame.x)/(frame.z*1.230769),(p.y-frame.y)/frame.z,-p.z/38.,1.);
      }`));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 n,tint;
      varying float depth;
      void main(){
        vec3 q=normalize(n); if(q.z<0.)q=-q;
        vec3 key=normalize(vec3(-.55,.74,.57)), fill=normalize(vec3(.8,.1,.32));
        float light=.33+.64*max(dot(q,key),0.)+.22*max(dot(q,fill),0.);
        float rim=pow(1.-max(q.z,0.),3.);
        float gloss=pow(max(dot(q,normalize(key+vec3(0.,0.,1.))),0.),24.);
        float gold=step(.95,tint.r);
        vec3 rgb=tint*(light+.18*gold)+.26*gloss+.15*rim*vec3(.5,.95,1.);
        gl_FragColor=vec4(rgb*mix(clamp(.91+depth*.011,.62,1.13),1.15,gold),1.);
      }`));
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
    gl.useProgram(program);
    const vertices=mesh(data),buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for(const [i,key] of ['point','normal','color'].entries()){
      const at=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at,3,gl.FLOAT,false,36,i*12);
    }
    gl.enable(gl.DEPTH_TEST);
    const uniform=gl.getUniformLocation(program,'angle'),frame=gl.getUniformLocation(program,'frame');
    let yaw=0,pitch=0,drag=null;
    title.id='fold28Name';
    canvas.removeAttribute('aria-hidden');
    canvas.tabIndex=0;canvas.setAttribute('role','img');
    canvas.setAttribute('aria-labelledby',title.id);
    canvas.setAttribute('aria-describedby',rotate.id);
    canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home');
    function readout(input,output,value){
      const degrees=Math.round(value);
      input.value=degrees;input.setAttribute('aria-valuetext',degrees+'°');
      if(output.textContent!==degrees+'°')output.textContent=degrees+'°';
    }
    const wrap=a=>((a%360)+360)%360;
    const signed=a=>a>=-180&&a<=180?a:wrap(a+180)-180;
    function draw(){
      const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
      for(const [x,y,z] of data.rings){
        const X=ca*x+sa*z,Y=cb*y-sb*(ca*z-sa*x);
        left=Math.min(left,X);right=Math.max(right,X);top=Math.max(top,Y);bottom=Math.min(bottom,Y);
      }
      gl.uniform3f(frame,(left+right)/2,(top+bottom)/2,Math.max((right-left)*13/32,(top-bottom)/2)+3.5);
      gl.uniform2f(uniform,a,b);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,vertices.length/9);
      readout(slider,angle,yaw);readout(tilt,elevation,pitch);
    }
    function home(){yaw=pitch=0;draw()}
    slider.addEventListener('input',()=>{yaw=Number(slider.value);draw()});
    tilt.addEventListener('input',()=>{pitch=Number(tilt.value);draw()});
    reset.addEventListener('click',home);
    canvas.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      switch(e.key){
        case 'ArrowLeft':yaw=wrap(yaw-12);break;
        case 'ArrowRight':yaw=wrap(yaw+12);break;
        case 'ArrowUp':pitch=signed(pitch-12);break;
        case 'ArrowDown':pitch=signed(pitch+12);break;
        case 'Home':yaw=pitch=0;break;
        default:return;
      }
      e.preventDefault();draw();
    });
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    });
    function endDrag(e){if(drag?.id===e.pointerId)drag=null}
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endDrag);
    canvas.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId||!canvas.hasPointerCapture(e.pointerId))return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(e.pointerType==='touch'&&!drag.horizontal){
        if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
        if(Math.abs(dy)>=Math.abs(dx)){endDrag(e);return}
        drag.horizontal=true;
      }
      yaw=wrap(drag.yaw+dx*.56);
      pitch=signed(drag.pitch+dy*.56);draw();
    });
    canvas.addEventListener('webglcontextlost',fallback);
    draw();fig.classList.add('live');controls.style.removeProperty('visibility');
  }
  const load=()=>fetch('assets/fold28.json').then(r=>r.json()).then(start).catch(fallback);
  if(window.IntersectionObserver){
    const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){observer.disconnect();load()}},{rootMargin:'300px'});
    observer.observe(fig);
  }else load();
})();
