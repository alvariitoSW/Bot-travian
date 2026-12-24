const $=s=>document.getElementById(s),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=(x,y,d)=>V(x,y,-d);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t,pi=Math.PI;
const world=new T.Scene(),camera=new T.PerspectiveCamera(49,16/9,.025,231),groups=Array.from({length:8},()=>new T.Group());
world.add(...groups);
let renderer,body,skin,frames=[],rain,lamp,glow,keys=new Set(),last=0,t=0,ambience,phase=0,played=0,started=false,manual=false,foot=0;
const state={};
let reduced=true;
function reset(){
 Object.assign(state,{x:0,d:0,h:0,yaw:0,pitch:-.048,rotation:0,walk:0,clip:0,zoom:.957,zoomNow:.957,lit:true,beat:0,seen:false});
 keys.clear();phase=0;played=0;groups[5].visible=true;groups[5].position.set(0,0,0);groups[5].rotation.y=0;
 noche=new Noche();state.primera=false;ultimaFase=-1;proxLatido=0;foot=0
}
reset();
function heightAt(d){return db.stairs.reduce((y,[s,n,w,h])=>y+clamp(Math.floor((d-s)/w)+1,0,n)*h,0)}
function free(x,d,r=.258){
 const [x0,x1,d0,d1]=db.limits;
 if(x<x0+r||x>x1-r||d<d0+r||d>d1-r)return false;
 if(Math.hypot(x-2.46,d-43.32)<.56+r)return false;
 const [wx,wd,wr]=db.well;
 return Math.hypot(x-wx,d-wd)>wr+r&&!db.boxes.some(([u,v,a,b])=>Math.abs(x-u)<a+r&&Math.abs(d-v)<b+r)
}
function resize(){
 const w=innerWidth,h=innerHeight;camera.aspect=w/h;
 renderer.setPixelRatio(Math.min(devicePixelRatio,reduced?1:1.25,Math.sqrt((reduced?520000:1440000)/(w*h))));
 renderer.setSize(w,h,false);camera.updateProjectionMatrix()
}
async function initialize(){
 renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'low-power',alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 resize();addEventListener('resize',resize);
 world.background=new T.Color(0x243b52);world.fog=new T.FogExp2(0x466481,.014);
 const loader=new T.TextureLoader(),tex={};
 let str=atob(binary);binary='';
 const raw=new Uint8Array(str.length);
 for(let i=0;i<raw.length;i++)raw[i]=str.charCodeAt(i);
 str='';
 const decompressed=new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 for(const name of Object.keys(images)){
  const m=await loader.loadAsync(images[name]);m.flipY=false;delete images[name];
  if(!name.endsWith('_N'))m.colorSpace=T.SRGBColorSpace;
  m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=2;tex[name]=m
 }
 const env=new T.PMREMGenerator(renderer);
 const small=document.createElement('canvas');small.width=512;small.height=256;
 small.getContext('2d').drawImage(tex.cielo.image,0,0,512,256);
 const eq=new T.CanvasTexture(small);eq.colorSpace=T.SRGBColorSpace;eq.mapping=T.EquirectangularReflectionMapping;
 world.environment=env.fromEquirectangular(eq).texture;world.environmentIntensity=1.38;eq.dispose();env.dispose();
 const mats=db.materials.map(([name,pattern,rough,metal,emission])=>{
  const props={map:tex[pattern]||null,vertexColors:true,side:T.DoubleSide};
  if(emission){
   const b=new T.MeshBasicMaterial({...props,fog:name!=='Cielo',toneMapped:name!=='Cielo',depthWrite:name!=='Cielo',color:new T.Color().setScalar(emission)});
   return b
  }
  const opts={...props,roughness:rough,metalness:metal,normalMap:tex[pattern+'_N']||null,normalScale:new T.Vector2(.71,.71)};
  if(name==='Agua'||name==='PiedraMojada')opts.normalScale.set(.42,.42);
  if(name==='Roca'||name==='Madera'||name==='Cobre'||name==='Teja')opts.normalScale.set(1.34,1.34);
  const m=new T.MeshStandardMaterial(opts);
  if(name==='PiedraMojada'||name==='Agua')m.envMapIntensity=2.2;
  return m
 });
 const buf=await decompressed,view=new DataView(buf);let ptr=4;
 const next=()=>{ptr+=4;return view.getUint32(ptr-4,true)};
 const sections=next();
 for(let i=0;i<sections;i++){
  const id=next(),tag=next(),nv=next(),ni=next(),geo=new T.BufferGeometry();
  const pos=new Float32Array(nv*3),norm=new Float32Array(nv*3),uv=new Float32Array(nv*2),rgb=new Float32Array(nv*3),c=new T.Color();
  for(let j=0;j<nv;j++,ptr+=36){
   for(let axis=0;axis<3;axis++){pos[j*3+axis]=view.getFloat32(ptr+4*axis,true);norm[j*3+axis]=view.getFloat32(ptr+12+4*axis,true)}
   uv[j*2]=view.getFloat32(ptr+24,true);uv[j*2+1]=view.getFloat32(ptr+28,true);
   c.setRGB(view.getUint8(ptr+32)/255,view.getUint8(ptr+33)/255,view.getUint8(ptr+34)/255,T.SRGBColorSpace);c.toArray(rgb,j*3)
  }
  for(const [key,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new T.BufferAttribute(a,n));
  const source=new Uint32Array(buf,ptr,ni);ptr+=ni*4;
  geo.setIndex(new T.BufferAttribute(nv<65536?new Uint16Array(source):source.slice(),1));
  const mesh=new T.Mesh(geo,mats[id]);groups[tag].add(mesh);
  if(tag===6)mesh.renderOrder=-2;
  if(tag===1){body=geo;mesh.frustumCulled=false}
  mesh.receiveShadow=tag!==6;mesh.castShadow=tag===0&&![4,13,16,10].includes(id)
 }
 const frameCount=next(),verts=next();
 if(verts!==body.attributes.position.count)throw Error('Malla incompatible');
 for(let i=0;i<frameCount;i++){
  let anchors=new Float32Array(buf,ptr,9);ptr+=36;let points=new Int16Array(buf,ptr,verts*6);ptr+=verts*12;
  frames.push({anchors:anchors.slice(),points:points.slice()})
 }
 if(ptr!==buf.byteLength)throw Error('Lectura incompleta');
 world.add(new T.HemisphereLight(0x92b5e9,0x645165,1.27));
 const moon=new T.DirectionalLight(0xa6ceff,2.1);moon.position.set(17,21,-40);moon.target.position.set(0,0,-13);
 moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);
 Object.assign(moon.shadow.camera,{left:-25,right:25,bottom:-26,top:26,near:.2,far:78});moon.shadow.camera.updateProjectionMatrix();
 moon.shadow.normalBias=.021;moon.shadow.bias=-.00015;world.add(moon,moon.target);renderer.shadowMap.needsUpdate=true;
 lamp=new T.PointLight(0xff9f4f,5,5,1.7);world.add(lamp);
 for(let i=0;i<4;i++){const l=new T.PointLight(0xff9742,4,6,2);world.add(l);near.push(l)}
 function mist(){
  const cn=document.createElement('canvas');cn.width=cn.height=128;
  const ctx=cn.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [o,c] of [[0,'#fff'],[.067,'rgba(255,255,255,.82)'],[.16,'rgba(255,255,255,.27)'],[.43,'rgba(255,255,255,.055)'],[1,'rgba(255,255,255,0)']])g.addColorStop(o,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(cn)
 }
 const mistMap=mist();
 function sprite(x,y,d,s,color,opacity){
  const m=new T.Sprite(new T.SpriteMaterial({map:mistMap,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
  m.position.set(x,y,-d);m.scale.set(s,s,1);world.add(m);return m
 }
 for(const [x,y,d,k,r,c] of db.lights)if(Math.abs(x)>1.95)sprite(x,y,d,2.95,c,.46);
 glow=sprite(0,0,0,.68,0xff963c,.74);
 utileria(sprite);
 const g=new T.BufferGeometry(),lines=new Float32Array(670*6);for(let j=0;j<lines.length;j+=6){
   let x=Math.random()*14-7,y=Math.random()*10,z=Math.random()*17-11;lines.set([x,y,z,x+.018,y+.083+Math.random()*.133,z+.006],j)
 }
 g.setAttribute('position',new T.BufferAttribute(lines,3));
 rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xbacfea,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending}));world.add(rain);rain.frustumCulled=false;
 const shadow=new T.Mesh(new T.PlaneGeometry(1.33,1.1).rotateX(-pi/2),new T.MeshBasicMaterial({color:0x020304,transparent:true,opacity:.91,map:mistMap,depthWrite:false}));
 groups[1].add(shadow);shadow.position.y=.023;
 $('credits').innerText='TARENTO · EL POZO\nVista previa local con Three.js. Pulsa L para volver.\n\n'+licenses;
 $('load').hidden=true;$('help').className='';$('place').className='';setTimeout(()=>{$('place').className='off';if(!manual)$('help').className='off'},6800);
 update(0);draw();window.ready=true;requestAnimationFrame(step)
}
const near=[];
function animate(){
 const s=state,[base,n,duration]=db.clips[s.clip];
 const f=(s.walk%duration)*n/duration,idx=Math.floor(f),p=frames[base+idx],q=frames[base+(idx+1)%n],alpha=f-idx;
 const pos=body.attributes.position,norm=body.attributes.normal;
 for(let j=0;j<pos.count;j++){
  const i=j*6;
  for(let k=0;k<3;k++){
   pos.array[j*3+k]=mix(p.points[i+k],q.points[i+k],alpha)*.0001;
   norm.array[j*3+k]=mix(p.points[i+k+3],q.points[i+k+3],alpha)/30000
  }
 }
 norm.needsUpdate=pos.needsUpdate=true;
 const rot=-s.rotation;
 groups[1].position.set(s.x,s.h,-s.d);groups[1].rotation.y=rot;
 for(let [tag,i] of [[2,0],[3,3],[4,3],[7,6]]){
  const g=groups[tag],a=p.anchors,b=q.anchors;
  g.position.set(mix(a[i],b[i],alpha),mix(a[i+1],b[i+1],alpha),mix(a[i+2],b[i+2],alpha)).applyAxisAngle(V(0,1,0),rot).add(groups[1].position);g.rotation.y=rot
 }
 groups[4].visible=s.lit;
 const anchor=groups[4].localToWorld(V(.125,.109,-.073));
 lamp.position.copy(anchor).add(V(0,.039,0));glow.position.copy(anchor);glow.visible=s.lit;
 lamp.intensity=s.lit?1.67+.1*Math.sin(t*21)+.065*Math.sin(t*13):0;
 const score=l=>Math.hypot(s.x-l[0],s.d-l[2])+.5*Math.abs(s.h+1.6-l[1])+Math.max(0,Math.sin(s.yaw)*(s.x-l[0])+Math.cos(s.yaw)*(s.d-l[2]))*.92+(Math.abs(l[0])>3.1?1.8:0);
 const spots=db.lights.slice().sort((a,b)=>score(a)-score(b));
 if(noche.final===1)spots.unshift([2.46,6.12,43.32,22,10,0xff8e36]);
 near.forEach((l,i)=>{const [x,y,d,p,r,c]=spots[i];l.position.set(x,y,-d);l.intensity=p*1.5;l.distance=r;l.color.set(c)});
}
function move(dx,dd){
 if(free(state.x+dx,state.d))state.x+=dx;
 if(free(state.x,state.d+dd))state.d+=dd
}
function update(dt){
 const s=state,k=n=>Number(keys.has(n));
 const vx=k('KeyD')-k('KeyA'),vz=k('KeyW')-k('KeyS'),moving=!!(vx||vz),run=noche.carrera(moving&&(k('ShiftLeft')||k('ShiftRight')),dt);
 s.yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*1.82;s.pitch=clamp(s.pitch+(k('ArrowUp')-k('ArrowDown'))*dt*.94,-.85,.54);
 if(moving){
  const a=s.yaw+Math.atan2(vx,vz),v=run?4.1:2.08;
  const angle=a-s.rotation;s.rotation+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*11);
  move(Math.sin(a)*dt*v,Math.cos(a)*dt*v);
  foot-=dt;if(foot<=0){noise(Math.random()>.5?'paso1':'paso2',.21);foot=run?.31:.49}
 }
 s.h=mix(s.h,heightAt(s.d),1-Math.exp(-dt*17));s.clip=moving?run?2:1:0;s.walk+=dt*(moving?1.13:1);
 const desired=moving?Math.max(s.zoom,run?3.12:2.43):s.zoom;
 s.zoomNow=mix(s.zoomNow,desired,1-Math.exp(-dt*4));
 const close=clamp((s.zoomNow-1.09)/1.46,0,1);
 const offset=.443+close*.222,eye=1.355+.305*close;
 let cx=s.x,cd=s.d;
 for(let i=1;i<=38;i++){
  const a=i/38,x=s.x+a*(Math.cos(s.yaw)*offset-Math.sin(s.yaw)*s.zoomNow),d=s.d-a*(Math.sin(s.yaw)*offset+Math.cos(s.yaw)*s.zoomNow);
  if(!free(x,d,.056))break;cx=x;cd=d
 }
 const dist=Math.hypot(cx-s.x,cd-s.d),pitch=s.pitch-.136*close;
 camera.position.set(cx,s.h+eye+dist*.083-pitch*dist*.48,-cd);camera.rotation.order='YXZ';camera.rotation.set(pitch,-s.yaw,0);
 animate();
 for(let tag of [1,2,3,7])groups[tag].visible=dist>.51;
 groups[4].visible=dist>.51&&s.lit;groups[6].position.copy(camera.position);
 if(s.primera){
  camera.position.set(s.x,s.h+1.605+(moving?.018*Math.sin(s.walk*10):0),-s.d);camera.rotation.set(s.pitch,-s.yaw,0);
  for(let tag of [1,2,3,4,7])groups[tag].visible=false;
  groups[6].position.copy(camera.position);glow.visible=false;
  lamp.position.copy(camera.position).add(V(.19,-.24,-.24).applyQuaternion(camera.quaternion))
 }else if(dist<=.51)glow.visible=false;
 const a=rain.geometry.attributes.position;
 for(let j=0;j<a.count;j+=2){
  const y=a.getY(j)-dt*7.9;
  for(let k=j;k<=j+1;k++)a.setXYZ(k,a.getX(k)-dt*.85+(y<0?1.076:0),a.getY(k)-dt*7.9+(y<0?10:0),a.getZ(k))
 }
 a.needsUpdate=true;rain.position.set(s.x,s.h,-s.d);
 if(s.beat>0){
  s.beat-=dt;groups[5].position.y=-2.2*clamp((2.55-s.beat)/1.39,0,1);
  if(s.beat<=0)groups[5].visible=false
 }else if(!s.seen)groups[5].position.y=Math.sin(t*1.17)*.034;
 noche.avanzar(s,dt);ambiente();marcar()
}
let lastLine='';
function draw(){renderer.render(world,camera)}
function step(now){
 requestAnimationFrame(step);
 if(document.hidden||noche.pausa||!$('credits').hidden){last=now;return}
 const quieto=!keys.size&&!drag&&noche.fase<2&&!state.beat;
 const limite=reduced?(quieto?12:24):36;
 if(now-last<1000/limite-2)return;
 const dt=clamp((now-last)/1000,0,.12);last=now;
 t+=dt;update(dt);draw()
}
let drag=null,mute=false;
function noise(key,volume){
 if(mute||!started)return;const s=new Audio(sound[key]);s.volume=volume;s.play().catch(()=>{})
}
function begin(){
 if(started)return;started=true;ambience=new Audio(sound.viento1);ambience.volume=.26;ambience.loop=true;ambience.play().catch(()=>{})
}
addEventListener('keydown',e=>{
 if(e.repeat||!window.ready)return;begin();
 const k=e.code;
 if(k==='KeyM'){mute=!mute;ambience.muted=mute;return}
 if(k==='KeyL'&&!noche.pausa){$('credits').hidden=!$('credits').hidden;keys.clear();audioEstado();return}
 if(!$('credits').hidden)return;
 if(noche.pausa||['KeyJ','Escape','KeyR','KeyE','KeyF','KeyV'].includes(k)){
  if(k==='Enter'&&e.target.tagName==='BUTTON')return;
  accion(k);return
 }
 keys.add(k);
 if(k==='KeyQ'){
  reduced=!reduced;resize();
  $('quality').textContent=reduced?'Modo ligero':'Resolución alta';
  $('help').className='';manual=true
 }
 if(k==='KeyH'){manual=true;$('help').classList.toggle('off')}
 if(k==='KeyP'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();drag=null});
document.addEventListener('visibilitychange',()=>{
 keys.clear();drag=null;last=performance.now();audioEstado()
});
const view=$('view');
view.onpointerdown=e=>{begin();view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
view.onpointermove=e=>{if(!drag)return;state.yaw+=(e.clientX-drag[0])*.0044;state.pitch=clamp(state.pitch-(e.clientY-drag[1])*.0036,-.85,.54);drag=[e.clientX,e.clientY]};
view.onlostpointercapture=()=>drag=null;
view.onwheel=e=>{state.zoom=clamp(state.zoom+e.deltaY*.0027,.81,4.2)};
function iniciarPartida(){
 if($('jugar').disabled)return;
 $('jugar').disabled=true;$('jugar').textContent='Entrando…';
 $('state').textContent='Preparando las calles de Tarento…';
 requestAnimationFrame(()=>setTimeout(()=>initialize().catch(e=>{
  console.error(e);$('state').textContent='No se pudo cargar la escena. Abre el archivo en Chrome o Edge con WebGL 2. '+e.message;
  $('jugar').textContent='Recargar';$('jugar').disabled=false;$('jugar').onclick=()=>location.reload()
 }),20))
}
$('jugar').onclick=iniciarPartida;
addEventListener('keydown',e=>{if(!window.ready&&e.code==='Enter')$('jugar').click()});
