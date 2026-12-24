/* Paso del Ática. El mismo frente y los mismos hombres desde las tres cámaras. */
import {THREE as T} from '../gfx/models.js';
import {firmamento,vigilia} from './vigilia.js';
import {loadUnit,instancedGeometry,unitMaterialReal,frameOf,UNIT_SCALE} from '../gfx/units.js';
import {preloadStatic,staticMesh,staticInstances} from '../gfx/statics.js';
import {crearFiguras} from '../batalla/figuras.js';
import {crearHoplitas} from '../../gobierno/maquetas/muro/soldados.js';
import {crearVida} from '../../gobierno/maquetas/muro/vida.js';
import {crearPolvo} from '../../gobierno/maquetas/muro/polvo.js';
import {crearChispas} from '../../gobierno/maquetas/muro/chispas.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function altura(x,z){
  const r=Math.hypot(x,z);
  if(r<17)return 0;
  const f=Math.min(1,(r-17)/30)*clamp((Math.abs(z-10)-2)/6,0,1);
  return f*(.65*Math.cos(x*.18)+.58*Math.sin(z*.27)+f*(3.3+2*Math.sin(x*.068+z*.088)))+Math.max(0,r-54)*(.15+.07*Math.sin(x*.091)*Math.cos(z*.132));
}
function cielo(scene,sol){
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sol:{value:sol}},
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform vec3 sol;void main(){
      vec3 v=normalize(dir);float l=max(dot(v,sol),0.0);
      vec3 c=mix(vec3(1.,.68,.37),vec3(.11,.34,.59),smoothstep(.0,.68,v.y));
      c+=vec3(1.0,.62,.22)*(.28*pow(l,6.)+1.4*pow(l,96.)+9.*smoothstep(.99965,.99987,l));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=new T.Mesh(new T.SphereGeometry(235,36,22),mat);scene.add(m);
}
function huellas(n,scene){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),d=g.createRadialGradient(32,32,1,32,32,32);
  d.addColorStop(0,'#160d08da');d.addColorStop(.64,'#20150588');d.addColorStop(1,'#29180400');
  g.fillStyle=d;g.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.54,depthWrite:false,toneMapped:false,side:T.DoubleSide,fog:false}),n);
  m.frustumCulled=false;scene.add(m);return m;
}
function campo(scene,noche){
  let seed=105;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const geo=new T.PlaneGeometry(320,320,180,180).rotateX(-Math.PI/2),p=geo.attributes.position;
  const col=new T.Color(),cols=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);p.setY(i,altura(x,z)-.014);
    col.set('#cfb384').lerp(new T.Color('#859053'),Math.min(1,Math.max(0,(Math.abs(x)-4)*.32))*(.5+.47*rnd()));
    if(Math.abs(z-10)<1.9)col.set('#f1d6ae');
    col.multiplyScalar(.78+.36*rnd());cols.push(col.r,col.g,col.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
  const suelo=new T.TextureLoader().load('assets/static/terr_dirt.webp');suelo.colorSpace=T.SRGBColorSpace;
  suelo.wrapT=suelo.wrapS=T.RepeatWrapping;suelo.repeat.set(56,56);suelo.anisotropy=4;
  scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:suelo,vertexColors:true})));
  const mat=new T.Object3D();
  function planta(k,x,z,t,r=rnd()*Math.PI*2){
    const hundir=k==='templo'?1.5:k==='casa'?1:0;
    mat.position.set(x,altura(x,z)-hundir,z);mat.rotation.set(0,r,0);mat.scale.setScalar(t);mat.updateMatrix();
    return mat.matrix.clone();
  }
  const todo={cipres:[],olivo:[],pino:[],grie_templo:[planta('templo',-26,-40,.68,.37)],grie_casa:[]};
  for(let i=0;i<136;i++){
    const x=(6+rnd()*72)*(rnd()<.5?1:-1),z=rnd()*82-65;
    if(Math.abs(z-10)<4||Math.hypot(x,z)<21)continue;
    const k=i%4===0?'pino':i%3===0?'olivo':'cipres';
    todo[k].push(planta(k,x,z,.28+rnd()*.41));
  }
  for(let i=0;i<9;i++)todo.grie_casa.push(planta('casa',i*6-18,-58-rnd()*19,.5));
  for(const [k,ar] of Object.entries(todo)){const g=staticInstances(k,ar,'#29567a');if(g)scene.add(g);}
  const hierba=[],tinte=[];
  for(let i=0;i<24000;i++){
    const x=(rnd()-.5)*48,z=(rnd()-.57)*46;
    if(Math.abs(z-10)<1.75||Math.abs(x)<4.4&&rnd()<.94)continue;
    const y=altura(x,z)-.035,h=(.09+rnd()*.3)*(Math.abs(x)<4.4?.4:1),u=.005+rnd()*.021;
    hierba.push(x-u,y,z,x+u,y,z+.03,x+h*.32,y+h,z-.02);
    const v=.46+.53*rnd();tinte.push(.1,.09,.027,.1,.09,.027,v*.72,v*.62,v*.17);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(hierba,3));g.setAttribute('color',new T.Float32BufferAttribute(tinte,3));
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:noche?'#bdad96':'#ffffff',side:T.DoubleSide,vertexColors:true})));
  const carros=[];
  for(let i=0;i<12;i++){
    const m=staticMesh('prop_carreta'),saco=staticMesh('prop_sacos');
    if(!m)continue;
    if(saco){saco.position.y=1.02;m.add(saco);}
    m.scale.setScalar(.81);scene.add(m);carros.push(m);
  }
  return carros;
}
export async function vista3D(canvas,e){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.08,320);
  const sol=new T.Vector3(-.36,.32,-1).normalize();
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
  scene.fog=new T.FogExp2(e.noche?'#36567a':'#efd3ad',e.noche?.022:.021);
  const direc=new T.DirectionalLight(e.noche?'#92beff':'#ffdfaa',e.noche?2.45:3.2);direc.position.set(-16,17,-22);
  const relleno=new T.DirectionalLight(e.noche?'#839edf':'#ffe9ca',e.noche?.52:1.25);relleno.position.set(6,5,9);
  scene.add(direc,relleno,e.noche?new T.HemisphereLight('#90beef','#79525d',.87):new T.HemisphereLight('#fff5df','#d4a476',1.55));
  if(e.noche)firmamento(scene);else cielo(scene,sol);
  const clasico=e.cfg.convoy&&e.a.tropa.modelo==='hoplita'&&e.b.tropa.modelo==='hoplita';
  const [ho,guia]=await Promise.all([clasico?crearHoplitas({escena:scene,cap:52}):crearFiguras(scene,e),e.cfg.convoy?loadUnit('ciudadana'):null,preloadStatic(['cipres','olivo','grie_templo','grie_casa','pino','prop_carreta','prop_sacos'])]);
  const carros=campo(scene,e.noche),mancha=huellas(2*(e.B.hombres.length+carros.length),scene),obj=new T.Object3D(),vida=crearVida();
  const marcas=[];
  if(!e.cfg.convoy){
    for(const c of carros)scene.remove(c);
    carros.length=0;
  }
  if(e.metaZ!=null){
    const oro=new T.MeshBasicMaterial({color:'#ffdc73',transparent:true,opacity:.91});
    const linea=new T.Mesh(new T.PlaneGeometry(10.5,.075).rotateX(-Math.PI/2),oro);
    linea.position.set(0,.035,e.metaZ);scene.add(linea);
    for(const x of [-5.25,5.25]){
      const asta=new T.Mesh(new T.CylinderGeometry(.026,.046,2.4,8),new T.MeshStandardMaterial({color:'#693f1d'}));
      asta.position.set(x,1.2,e.metaZ);scene.add(asta);
      const marca=new T.Mesh(new T.OctahedronGeometry(.15),oro);
      marca.scale.y=1.7;marca.position.set(x,2.54,e.metaZ);scene.add(marca);marcas.push(asta,marca);
    }
  }
  const ambiente=vigilia(scene,e),suave=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // La portada se congela hasta que el jugador arranque. Esperar también a las hojas y al suelo.
  const pendientes=new Set();
  scene.traverse(m=>{for(const t of Object.values(m.material||{}))if(t?.isTexture&&!t.image)pendientes.add(t);});
  const limite=performance.now()+2400;
  while(pendientes.size&&performance.now()<limite){
    await new Promise(resolve=>setTimeout(resolve,25));
    for(const t of pendientes)if(t.image)pendientes.delete(t);
  }
  const gente=guia&&new T.InstancedMesh(instancedGeometry(guia,12),unitMaterialReal(guia,'#c89446'),12);
  if(gente){gente.frustumCulled=false;scene.add(gente);}
  const polvo=crearPolvo(scene,{sol,cap:135}),chispas=crearChispas(scene);
  let alto=0,ancho=0,primero=true,viejo=-1,ultimo=0,orden=-10,sacudida=0,guardia=-1;
  const blanco=new T.Vector3(),ojo=new T.Vector3(),destino=new T.Vector3();
  function pintar(vista,giro,zoom,dt,ev){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    if(w!==ancho||h!==alto){
      alto=h;ancho=w;cam.aspect=w/h;
      r.setPixelRatio(Math.min(1.45,devicePixelRatio,Math.sqrt(1500000/(w*h))));
      r.setSize(w,h,false);cam.updateProjectionMatrix();chispas.px=r.getPixelRatio();
    }
    const medio=(e.a.z+e.b.z)*.5,t=e.B.t,movil=w/h<.85;
    for(const m of marcas)m.visible=vista===0||vista===2;
    if(e.cfg.duelo){
      const x=(e.yo.x+e.rival.x)*.5,z=(e.yo.z+e.rival.z)*.5;
      const d=Math.hypot(e.yo.x-e.rival.x,e.yo.z-e.rival.z);
      const a=giro+[.56,1.05,0,.24][vista]+(suave||vista!==3?0:.32*Math.sin(t*.59));
      const radio=zoom*[6.4,2.45,1.9,3.55][vista]*(movil?1.48:1)*Math.max(1,(d+1.6)/(movil?2.54:4.7));
      ojo.set(x+Math.cos(a)*radio,zoom*[4.6,1.62,8,1.34][vista],z+Math.sin(a)*radio);
      destino.set(x,vista===2?0:1.04,z);
    }else if(vista===0){
      const radio=(movil?clamp(11.9*alto/ancho,16,30):13.6)*zoom;
      ojo.set(Math.sin(giro+.81)*radio,(movil?13.5:6.7)*zoom,medio+Math.cos(giro+.81)*radio);
      destino.set(0,.35,medio+.24);
    }else if(vista===1){
      const radio=zoom*(movil?3.7:3.1);
      ojo.set(Math.cos(giro+.28)*radio+3.15,1.68+zoom*.69,medio+Math.sin(giro+.28)*radio);
      destino.set(1.67,1.26,medio);
    }else if(vista===3){
      // Travelling a la altura de los escudos. Sigue la unión entre los dos frentes.
      const radio=zoom*(movil?10.3:8.1),ang=giro+(e.cfg.convoy?.49:.27)+(suave?0:.32*Math.sin(.31*t));
      ojo.set(Math.cos(ang)*radio,1.15+.46*zoom+.23*Math.cos(.72*t),medio+Math.sin(ang)*radio);
      destino.set(.53,e.cfg.convoy?2.13:1.66,medio);
    }else{
      const radio=zoom*(e.cfg.convoy?(movil?30:26):(movil?25:17));
      if(!e.cfg.convoy){
        const z=(medio+e.metaZ)/2;
        ojo.set(Math.sin(giro)*radio*.38,radio,z+Math.cos(giro)*radio*.32);
        destino.set(0,0,z);
      }else{
      ojo.set(Math.sin(giro)*radio*.51,radio,3+Math.cos(giro)*radio*.38);
      destino.set(0,.2,movil?3:3.75);
      }
    }
    const mezcla=primero||suave?1:1-Math.exp(-dt*7);
    if(!suave){
      if(ev.some(x=>x.tipo==='salva'))sacudida=.074;
      else if(ev.some(x=>x.tipo==='cae'))sacudida=.033;
      destino.y+=sacudida*Math.sin(t*46);sacudida*=Math.exp(-dt*9);
    }
    cam.position.lerp(ojo,mezcla);blanco.lerp(destino,mezcla);cam.lookAt(blanco);cam.updateMatrixWorld();
    primero=false;
    const paso=Math.max(0,Math.min(.13,t-ultimo));ultimo=t;
    if(orden!==e.ultimaOrden){orden=e.ultimaOrden;vida.orden(t,'a');}
    if(e.flechas&&e.ala===e.sector&&e.tramo>=4.37&&guardia!==e.oleada&&(e.accion==='resistir'||(e.a.postura!=='normal'&&e.a.habilidad.cubre))){
      guardia=e.oleada;vida.orden(t,'a',{ola0:0,porFila:.073,pico:.23});
    }
    ambiente(t,cam,vista);
    for(const a of ev){
      if(a.tipo==='salva'){
        const x={izq:-2.4,centro:0,der:2.4}[a.sector];
        for(let i=0;i<9;i++)chispas.salta(x+Math.sin(i*37),1.32,e.a.z+i%3,.12,.17,.85);
        continue;
      }
      vida.evento(a,t);
      const h=e.B.porId(a.a||a.id);
      if(!h)continue;
      if(a.tipo==='golpe'&&(a.res==='parada'||a.res==='bloqueo'))chispas.salta(h.x,1.26,h.z+(h.bando==='a'?-.43:.43),0,h.bando==='a'?-1:1,.52);
      if(a.tipo==='cae')polvo.sopla(h.x,.08,h.z,.8);
    }
    let n=0;
    for(const h of e.B.hombres){
      if(h.fuera)continue;
      obj.position.set(h.x,.014,h.z);obj.rotation.y=.62;obj.scale.set(1.04,1,1.08);obj.updateMatrix();mancha.setMatrixAt(n++,obj.matrix);
      obj.position.set(h.x+.65,.021,h.z+.94);obj.scale.set(.93,1,h.vivo?3.5:1.55);obj.updateMatrix();mancha.setMatrixAt(n++,obj.matrix);
      if(h.vivo&&viejo!==e.paso&&(e.paso+n*4)%19===0&&Math.hypot(h.vx,h.vz)>.25)polvo.pisa(h.x,0,h.z,.23);
    }
    let guias=0;
    for(let i=0;i<carros.length;i++){
      const c=carros[i],x=6+(t/e.total*12-i)*4.5;
      c.visible=Math.abs(x)<36;
      if(!c.visible)continue;
      c.position.set(x,0,10);c.rotation.x=Math.sin(t*6+i)*.017;
      obj.position.set(x,.023,10);obj.scale.set(4,1,2.4);obj.rotation.y=0;obj.updateMatrix();mancha.setMatrixAt(n++,obj.matrix);
      if(!gente)continue;
      obj.position.set(x+1.58,0,10);obj.rotation.y=Math.PI/2;obj.scale.setScalar(UNIT_SCALE);obj.updateMatrix();
      gente.setMatrixAt(guias,obj.matrix);gente.geometry.attributes.aFrame.setX(guias++,frameOf(guia.clips.walk,t*48/e.total+i*.17));
      obj.position.set(x+2,.018,10.6);obj.rotation.y=.62;obj.scale.set(.86,1,2.9);obj.updateMatrix();mancha.setMatrixAt(n++,obj.matrix);
    }
    if(gente){gente.count=guias;gente.geometry.attributes.aFrame.needsUpdate=true;gente.instanceMatrix.needsUpdate=true;}
    mancha.count=n;mancha.instanceMatrix.needsUpdate=true;
    polvo.paso(paso,cam);chispas.paso(paso);
    ho.pinta(e.B.hombres,cam,t,{ev,lejosCam:0,H:altura,vida,vidaCtx:{crisis:{a:e.embate?e.sector:null,b:null}}});
    r.render(scene,cam);viejo=e.paso;
  }
  return {pintar,cerrar(){
    ho.cerrar?.();
    scene.traverse(m=>{m.geometry?.dispose();if(m.material){for(const p of Object.values(m.material))if(p?.isTexture)p.dispose();m.material.dispose?.();}});
    r.dispose();r.forceContextLoss();
  }};
}
