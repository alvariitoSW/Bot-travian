/* Vistas civiles de la guarnición. Solo leen el censo, nunca un encuentro táctico. */
const coloresMil=['#ba3420','#1683a0','#738b27'];
const modeloMil=k=>Recursos.getUnit(({hoplita:'hoplitas',galo:'galos',hastatus:'hastati',triario:'triarii'})[k]);
function patrullas(mundo){
  const estado=mundo.s,calles=mundo.caminos;
  if(!calles.length)return;
  for(let i=0;i<3;i++){
    if(estado.liga.mundo.guardia?.i===i)continue;
    const c=estado.liga.ejercito.cuerpos[i],fuera=estado.liga.expedicion?.destacamento.ids||[];
    const n=c.filas.filter(h=>!h.reserva&&!h.cura&&!fuera.includes(h.id)).length;
    const u=modeloMil(c.tropa);
    if(!u||!n)continue;
    const im=new THREE.InstancedMesh(Recursos.instancedGeometry(u,n),Recursos.unitMaterialReal(u,coloresMil[i]),n);
    im.frustumCulled=false;mundo.ciudad.add(im);
    const senderos=[];
    for(let j=0;j<n;j++){
      const grupo=Math.floor(j/6);
      const [x,z,xf,zf]=calles[(grupo*7+i*13+1)%calles.length];
      senderos.push({x,z,u:xf,v:zf,f:grupo*.73+i*.234+Math.floor((j%6)/2)*.098,vv:.121,lado:j%2?.052:-.052});
    }
    mundo.rutas.push({u,im,senderos});
  }
}
let renderMil=null;
function revista3D(x){
  const T=THREE;
  const u=modeloMil(x.c.tropa);
  const fila=x.c.filas.filter(h=>!h.cura&&!h.reserva).sort((a,b)=>b.xp-a.xp||a.id-b.id);
  if(!u||!fila.length)return;
  modal('revista3d',x.nombre,x.mando.nombre+' · '+Liga.tropa[x.c.tropa][0]+' · '+fila.length+' aptos',
    '<div id="patioMil"><div class="guiarMil">Arrastra para girar · Toca un soldado</div>'+
    '<div id="lentesMil">'+icono('alejarMil','menos','Alejar')+icono('centrarMil','centro','Ver a toda la compañía')+icono('acercarMil','mas','Acercar')+'</div></div>'+
    '<div class="baseMil"><div id="detalleMil"></div>'+btn('ejercito',ico('atras',16)+'Volver al cuartel','secundario')+'</div>','','revista3d');
  const host=$('patioMil');
  if(!renderMil){
    renderMil=new T.WebGLRenderer({antialias:true,alpha:true});
    renderMil.setPixelRatio(Math.min(1.7,devicePixelRatio));
    renderMil.toneMapping=T.ACESFilmicToneMapping;renderMil.toneMappingExposure=1.19;
  }
  const renderer=renderMil,canvas=renderer.domElement;
  host.prepend(canvas);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,110);
  sc.background=new T.Color('#152935');sc.fog=new T.FogExp2('#1b3440',.016);
  const luz=new T.DirectionalLight('#fff0ce',3.3);
  luz.position.set(-5,9,6);sc.add(luz,new T.HemisphereLight('#fff8e6','#927556',1.64));
  const borde=new T.DirectionalLight('#ffd395',2);
  borde.position.set(6,4,-7);sc.add(borde);
  const piso=document.createElement('canvas');piso.width=piso.height=1024;
  const ctx=piso.getContext('2d');
  ctx.fillStyle='#594c40';ctx.fillRect(0,0,1024,1024);
  for(let z=0;z<32;z++){
    for(let j=-1;j<16;j++){
      ctx.fillStyle='hsl(35 22% '+(46+Math.sin(j*3.1+z*13)*4)+'%)';
      ctx.fillRect(j*64+32*(z%2),z*32,63,31);
    }
  }
  for(let j=0;j<80000;j++){
    ctx.fillStyle=j%2?'#f4dfaa22':'#271d181f';
    ctx.fillRect((j*333.77)%1024,(Math.sin(j*32)+1)*510,1.4,1.4);
  }
  ctx.translate(512,512);
  for(const [radio,ancho,tinta] of [[462,54,'#584134'],[462,46,coloresMil[x.i]],[462,38,'#c8af7c'],[462,34,'#5c4639'],[413,4,'#cea970'],[203,2,'#ac8c63']]){
    ctx.beginPath();ctx.arc(0,0,radio,0,2*Math.PI);ctx.strokeStyle=tinta;ctx.lineWidth=ancho;ctx.stroke();
  }
  for(let j=0;j<96;j++){
    ctx.rotate(Math.PI/48);ctx.fillStyle='#dbc28d';
    ctx.fillRect(-12,449,24,5);ctx.fillRect(-12,449,5,21);ctx.fillRect(-12,466,19,5);
    ctx.fillRect(7,458,5,18);ctx.fillRect(7,472,19,5);
  }
  const textura=new T.CanvasTexture(piso);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=4;
  const objetos=[];
  function pieza(geo,mat,px,py,pz){
    const o=new T.Mesh(geo,mat);o.position.set(px,py,pz);sc.add(o);objetos.push(o);return o;
  }
  pieza(new T.CircleGeometry(9.4,96),new T.MeshLambertMaterial({map:textura}),0,0,0).rotation.x=-Math.PI/2;
  pieza(new T.CylinderGeometry(9.4,9.58,.36,96),new T.MeshLambertMaterial({color:'#937356'}),0,-.19,0);
  for(const k of [-1,1]){
    const a=6.55*k;
    pieza(new T.CylinderGeometry(.036,.054,4.2,12),new T.MeshLambertMaterial({color:'#785134'}),a,2.1,-2.5);
    pieza(new T.ConeGeometry(.115,.36,8),new T.MeshLambertMaterial({color:'#eeba55'}),a,4.34,-2.5);
    pieza(new T.BoxGeometry(1.27,.065,.07),new T.MeshLambertMaterial({color:'#e1b572'}),a,3.98,-2.5);
    pieza(new T.BoxGeometry(1.09,1.63,.036),new T.MeshLambertMaterial({color:coloresMil[x.i]}),a,3.14,-2.42);
    for(const dy of [2.41,3.85])pieza(new T.BoxGeometry(1.12,.065,.05),new T.MeshLambertMaterial({color:'#f9ce70'}),a,dy,-2.4);
    pieza(new T.TorusGeometry(.305,.033,6,40),new T.MeshLambertMaterial({color:'#ffc867'}),a,3.15,-2.38);
  }
  const n=fila.length,rows=Math.ceil(n/8),modelos=new T.InstancedMesh(Recursos.instancedGeometry(u,n),Recursos.unitMaterialReal(u,coloresMil[x.i]),n);
  modelos.frustumCulled=false;sc.add(modelos);
  const centros=[],matriz=new T.Matrix4(),v=new T.Vector3(),vector=new T.Vector3();
  const sombra=new T.MeshBasicMaterial({color:'#251a13',transparent:true,opacity:.38,depthWrite:false});
  for(let j=0;j<n;j++){
    const row=Math.floor(j/8),col=j%8,ancho=Math.min(8,n-row*8);
    const px=(col-(ancho-1)*.5)*1.26,pz=((rows-1)*.5-row)*1.52;
    centros.push(new T.Vector3(px,.95,pz));
    const disco=pieza(new T.CircleGeometry(.65,22),sombra,px+.12,.012,pz-.12);
    disco.rotation.x=-Math.PI/2;disco.scale.y=.74;
    matriz.makeRotationY(0).scale(v.setScalar(.486));matriz.setPosition(px,.017,pz);modelos.setMatrixAt(j,matriz);
  }
  const sello=pieza(new T.RingGeometry(.56,.64,34),new T.MeshBasicMaterial({color:'#ffe983',side:T.DoubleSide}),0,.03,0);
  sello.rotation.x=-Math.PI/2;
  let radio=15,zoom=1,angulo=.22,inclinacion=.47,foco=false,sel=0,arrastre=null,w=0,h=0;
  const centro=new T.Vector3(0,.84,0);
  function marcar(j){
    sel=j;elegidoMil=fila[sel].id;
    sello.position.set(centros[sel].x,.03,centros[sel].z);
    $('detalleMil').innerHTML=fichaSoldado(fila[sel]);
  }
  marcar(Math.max(0,fila.findIndex(h=>h.id===elegidoMil)));
  function acercar(factor){zoom=Math.max(.68,Math.min(5,zoom*factor));foco=zoom>1.3}
  for(const [k,f] of [['acercarMil',1.45],['alejarMil',1/1.45],['centrarMil',0]]){
    const boton=host.querySelector('[data-a="'+k+'"]');
    boton.onclick=ev=>{ev.stopPropagation();if(f)acercar(f);else{zoom=1;angulo=.22;inclinacion=.47;foco=false}};
  }
  canvas.onwheel=ev=>{ev.preventDefault();acercar(ev.deltaY<0?1.14:1/1.14)};
  canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);arrastre={x:ev.clientX,y:ev.clientY,a:angulo,i:inclinacion}};
  canvas.onpointermove=ev=>{
    if(!arrastre)return;
    angulo=arrastre.a-(ev.clientX-arrastre.x)*.008;
    inclinacion=Math.min(1.35,Math.max(.09,arrastre.i+(ev.clientY-arrastre.y)*.006));
  };
  canvas.onpointercancel=()=>{arrastre=null};
  canvas.onpointerup=ev=>{
    const a=arrastre;arrastre=null;
    if(!a||Math.hypot(ev.clientX-a.x,ev.clientY-a.y)>6)return;
    const bounds=canvas.getBoundingClientRect();
    let mejor=w*.17,actual=-1;
    centros.forEach((v,j)=>{
      vector.copy(v).project(cam);if(Math.abs(vector.z)>1)return;
      const d=Math.hypot((vector.x+1)*w/2-ev.clientX+bounds.left,(1-vector.y)*h/2-ev.clientY+bounds.top);
      if(d<mejor){actual=j;mejor=d}
    });
    if(actual>=0){marcar(actual);foco=true;zoom=Math.max(2.4,zoom)}
  };
  function pintar(t){
    if(!host.isConnected||!$ventana.open||canvas.parentNode!==host){
      objetos.forEach(o=>{o.geometry.dispose();o.material.dispose()});
      modelos.dispose();modelos.geometry.dispose();textura.dispose();
      if(canvas.parentNode===host)canvas.onwheel=canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null;
      return;
    }
    requestAnimationFrame(pintar);
    if(document.hidden||!host.clientWidth)return;
    if(w!==host.clientWidth||h!==host.clientHeight){
      w=host.clientWidth;h=host.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
      cam.updateProjectionMatrix();radio=Math.max(12.8,18/cam.aspect+3);
    }
    const fr=modelos.geometry.attributes.aFrame;
    for(let j=0;j<n;j++)fr.array[j]=Recursos.frameOf(u.clips.idle,t*.001+fila[j].id*.43);
    fr.needsUpdate=true;
    centro.lerp(foco?centros[sel]:v.set(0,.85,0),.15);
    const dist=Math.max(3,radio/zoom),r=dist*Math.cos(inclinacion);
    cam.position.set(Math.sin(angulo)*r,dist*Math.sin(inclinacion),Math.cos(angulo)*r).add(centro);
    cam.lookAt(centro);renderer.render(sc,cam);
  }
  pintar(performance.now());
}
